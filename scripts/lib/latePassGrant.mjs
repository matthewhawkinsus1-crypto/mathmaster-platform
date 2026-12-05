/*
 * THE OWNER'S LATE PASS GRANT: WHAT TO WRITE (pure; the script does the I/O).
 *
 * Plan: docs/plans/2026-12-04-late-pass.md, question Q2. "I want students to
 * be given 4 of these now, and they expire at the end of marking period 3."
 *
 *   every student with a class of record, an active account and a class that
 *   exists and is not archived gets `count` Late Passes (rewardGrants), in
 *   that class, expiring at 11:59:59 pm school time on the day given;
 *
 *   each pass has a fixed id from (campaign, student, slot): a second run
 *   writes nothing, and a run after new students joined writes only theirs;
 *
 *   the id does not name the class, so a student never holds two sets. A
 *   student who moved class since an earlier run has their UNUSED passes
 *   moved with them (class and teachers rewritten, one history entry). A
 *   used, taken back or expired pass is never touched;
 *
 *   a pass already granted with another end date is REPORTED
 *   (`passesExpiryDiffers`, and the dates found). Only with `--fix-expiry`
 *   is it corrected to the date given, and only an unused pass of this
 *   campaign (review finding S7, 2026-12-05).
 *
 * Nothing here writes a grade, an extension or a ledger entry.
 */
import { createHash } from 'node:crypto';
import { buildRewardGrant, REWARD_GRANT_STATUS, REWARD_SOURCE } from '../../functions/shared/rewardGrants.mjs';
import { LATE_PASS_GRANT_DEFAULTS, LATE_PASS_REWARD_CODE, latePassExpiryInstant } from '../../functions/shared/latePass.mjs';

export const USAGE = `Usage:
  node scripts/grant-late-passes.mjs --project <id> --expires-on <YYYY-MM-DD> [--count 4] [--campaign <id>] [--fix-expiry] [--execute] [--yes] [--report <path>]

  --project <id>          Firebase project (required; there is no default)
  --expires-on <day>      the last day the passes can be used: the end of marking period 3 (required;
                          2026-12-18 for 2026-27). Not a day already past.
                          The dry run prints the marking period 3 end dates TEAMS shows, to check it.
  --fix-expiry            also correct passes of this campaign already granted with another end date
                          (unused ones only). Without it they are only reported.
  --count <n>             passes per student, 1 to 10 (default ${LATE_PASS_GRANT_DEFAULTS.count})
  --campaign <id>         names this grant; the same campaign never grants twice (default ${LATE_PASS_GRANT_DEFAULTS.campaign})
  --execute               write (default: a dry run that reads and prints counts only)
  --yes                   skip the typed project id; refused unless FIRESTORE_EMULATOR_HOST is set
  --report <path>         where to write the JSON report (default release-reports/)`;

export const parseArgs = (argv = [], env = process.env, nowMs = Date.now()) => {
  const options = {};
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (!arg.startsWith('--')) throw new Error(`Unexpected argument ${arg}. See --help.`);
    const name = arg.slice(2);
    if (['execute', 'yes', 'help', 'fix-expiry'].includes(name)) options[name] = true;
    else if (['project', 'expires-on', 'count', 'campaign', 'report'].includes(name)) {
      const value = argv[index + 1];
      if (!value || value.startsWith('--')) throw new Error(`--${name} needs a value.`);
      options[name] = value;
      index += 1;
    } else throw new Error(`Unknown option --${name}. See --help.`);
  }
  if (options.help) return { help: true };
  if (!options.project) throw new Error('--project <id> is required. Nothing has been read.');
  if (!options['expires-on']) throw new Error('--expires-on <YYYY-MM-DD> is required: the end of marking period 3. Nothing has been read.');
  const expiresAt = latePassExpiryInstant(options['expires-on']);
  // A pass that is already over would be given and gone at once.
  if (Date.parse(expiresAt) <= nowMs) throw new Error(`--expires-on ${options['expires-on']} is already past. Give the last day of the marking period. Nothing has been read.`);
  const count = options.count === undefined ? LATE_PASS_GRANT_DEFAULTS.count : Number(options.count);
  if (!Number.isInteger(count) || count < 1 || count > 10) throw new Error('--count is a whole number from 1 to 10.');
  const campaign = String(options.campaign ?? LATE_PASS_GRANT_DEFAULTS.campaign).trim();
  if (!/^[a-z0-9][a-z0-9-]{2,60}$/.test(campaign)) throw new Error('--campaign is 3 to 61 lowercase letters, digits and dashes.');
  if (options.yes && !options.execute) throw new Error('--yes only makes sense with --execute.');
  if (options.yes && !env.FIRESTORE_EMULATOR_HOST) {
    throw new Error('refusing --yes: it skips the typed project id, which is allowed only against the Firestore emulator (FIRESTORE_EMULATOR_HOST). Against a real project, type the id.');
  }
  return {
    help: false,
    project: options.project,
    expiresOn: options['expires-on'],
    expiresAt,
    count,
    campaign,
    execute: Boolean(options.execute),
    fixExpiry: Boolean(options['fix-expiry']),
    yes: Boolean(options.yes),
    reportPath: options.report || null,
  };
};

const text = (value) => String(value ?? '').trim();
const email = (value) => text(value).toLowerCase();

/** The fixed id of one pass: `lpg_` + sha256(campaign, student, slot). The class is left out on purpose. */
export const latePassProgramGrantId = ({ campaign, studentId, slot }) => {
  if (!text(campaign) || !text(studentId) || !Number.isInteger(slot) || slot < 1) throw new TypeError('A Late Pass grant id needs a campaign, a student and a slot.');
  return `lpg_${createHash('sha256').update(`${text(campaign)}\u0000${text(studentId)}\u0000${slot}`).digest('hex').slice(0, 40)}`;
};

export const SKIP = Object.freeze({
  NO_CLASS: 'no-class-of-record',
  CLASS_MISSING: 'class-missing',
  CLASS_ARCHIVED: 'class-archived',
  NO_TEACHER: 'class-has-no-teacher-of-record',
  ACCOUNT_DISABLED: 'account-disabled',
});

/** Why a student gets no passes, or null when they get them. */
export const skipReason = ({ student = {}, classRecord = undefined } = {}) => {
  if (text(student.status) === 'disabled') return SKIP.ACCOUNT_DISABLED;
  if (!text(student.classId)) return SKIP.NO_CLASS;
  if (!classRecord) return SKIP.CLASS_MISSING;
  if (text(classRecord.status) === 'archived') return SKIP.CLASS_ARCHIVED;
  if (!email(classRecord.teacherOfRecord)) return SKIP.NO_TEACHER;
  return null;
};

const teachersFor = (classRecord, existing = null) => {
  const teacher = email(classRecord?.teacherOfRecord);
  const origin = email(existing?.originTeacherEmail) || teacher;
  const list = [...(Array.isArray(existing?.authorizedTeacherEmails) ? existing.authorizedTeacherEmails : []), origin, teacher]
    .map(email).filter(Boolean);
  return { originTeacherEmail: origin || null, authorizedTeacherEmails: [...new Set(list)] };
};

/** A new pass for one slot. */
export const buildLatePassProgramGrant = ({ campaign, studentId, slot, classId, classRecord, expiresAt, nowIso }) => {
  const grantId = latePassProgramGrantId({ campaign, studentId, slot });
  const teachers = teachersFor(classRecord);
  return buildRewardGrant({
    grantId,
    rewardCode: LATE_PASS_REWARD_CODE,
    studentId,
    classId,
    source: { type: REWARD_SOURCE.PROGRAM, id: campaign, identity: `${campaign}|${studentId}|${slot}` },
    awardedAt: nowIso,
    expiresAt,
    originTeacherEmail: teachers.originTeacherEmail,
    authorizedTeacherEmails: teachers.authorizedTeacherEmails,
    actor: { type: 'system' },
    note: 'Given to every student',
  });
};

const instant = (value) => {
  const ms = Date.parse(text(value));
  return Number.isFinite(ms) ? ms : null;
};

/**
 * What happens to one slot, given the pass already stored under its id (or
 * null). Only an AVAILABLE pass in another class moves; anything else stored
 * is left exactly as it is, except, with `fixExpiry`, the end date of an
 * AVAILABLE pass of this campaign granted with another one.
 *
 * `expiryDiffers`: the stored pass ends on another date than `expiresAt`
 * (reported whatever happens to it).
 */
export const planSlot = ({ existing = null, studentId, classId, classRecord, nowIso, nowMs, campaign = null, expiresAt = null, fixExpiry = false }) => {
  if (!existing) return { action: 'create' };
  if (text(existing.rewardCode) !== LATE_PASS_REWARD_CODE || text(existing.studentId) !== text(studentId)) {
    // A fixed id belongs to one student's pass; anything else is not ours to touch.
    return { action: 'conflict' };
  }
  const expiryDiffers = expiresAt !== null && instant(existing.expiresAt) !== instant(expiresAt);
  const available = text(existing.status) === REWARD_GRANT_STATUS.AVAILABLE;
  const ours = text(existing.source?.type) === REWARD_SOURCE.PROGRAM && text(existing.source?.id) === text(campaign);
  const fix = Boolean(fixExpiry) && expiryDiffers && available && ours;
  const expired = Date.parse(existing.expiresAt || '') <= nowMs;
  if (!available || (expired && !fix)) return { action: 'keep', expiryDiffers };
  const moving = text(existing.classId) !== text(classId);
  if (!moving && !fix) return { action: 'keep', expiryDiffers };
  const history = [...(Array.isArray(existing.history) ? existing.history : [])];
  const update = {};
  if (moving) {
    const teachers = teachersFor(classRecord, existing);
    update.classId = text(classId);
    update.authorizedTeacherEmails = teachers.authorizedTeacherEmails;
    history.push({
      status: REWARD_GRANT_STATUS.AVAILABLE,
      at: nowIso,
      actorType: 'system',
      reason: 'moved with the student',
      fromClassId: text(existing.classId) || null,
    });
  }
  if (fix) {
    update.expiresAt = expiresAt;
    history.push({
      status: REWARD_GRANT_STATUS.AVAILABLE,
      at: nowIso,
      actorType: 'system',
      reason: 'end date corrected',
      fromExpiresAt: text(existing.expiresAt) || null,
    });
  }
  update.history = history;
  return { action: moving ? 'move' : 'fixExpiry', update, expiryDiffers, fixesExpiry: fix };
};

export const emptyCounts = () => ({
  studentsRead: 0,
  studentsGranted: 0,
  studentsSkipped: 0,
  passesToCreate: 0,
  passesAlreadyGranted: 0,
  passesToMove: 0,
  passesExpiryDiffers: 0,
  passesToFixExpiry: 0,
  passesConflict: 0,
  written: 0,
  changedSinceReport: 0,
  failed: 0,
});

/**
 * The whole plan. `students`: [{ studentId, classId, status }];
 * `classesById`: Map classId -> class data or null; `existingById`: Map
 * grantId -> stored grant. Returns counts, skips by reason, by class, and the
 * writes.
 */
export const planLatePassGrant = ({
  students = [], classesById = new Map(), existingById = new Map(), campaign, count, expiresAt, nowMs, fixExpiry = false,
}) => {
  const nowIso = new Date(nowMs).toISOString();
  const counts = emptyCounts();
  const skipped = {};
  const byClass = {};
  const writes = [];
  // The end dates already-granted passes carry that differ from `expiresAt`: date -> passes.
  const otherExpiries = {};
  for (const student of students) {
    counts.studentsRead += 1;
    const studentId = text(student.studentId);
    const classId = text(student.classId);
    const classRecord = classId ? classesById.get(classId) ?? null : null;
    const reason = studentId ? skipReason({ student, classRecord }) : 'no-student-id';
    if (reason) {
      counts.studentsSkipped += 1;
      skipped[reason] = (skipped[reason] || 0) + 1;
      continue;
    }
    counts.studentsGranted += 1;
    const tally = byClass[classId] || (byClass[classId] = { students: 0, create: 0, move: 0, already: 0 });
    tally.students += 1;
    for (let slot = 1; slot <= count; slot += 1) {
      const grantId = latePassProgramGrantId({ campaign, studentId, slot });
      const existing = existingById.get(grantId) ?? null;
      const plan = planSlot({ existing, studentId, classId, classRecord, nowIso, nowMs, campaign, expiresAt, fixExpiry });
      if (plan.expiryDiffers) {
        counts.passesExpiryDiffers += 1;
        const stored = text(existing?.expiresAt) || 'none';
        otherExpiries[stored] = (otherExpiries[stored] || 0) + 1;
      }
      if (plan.fixesExpiry) counts.passesToFixExpiry += 1;
      if (plan.action === 'create') {
        counts.passesToCreate += 1;
        tally.create += 1;
        writes.push({ op: 'create', grantId, studentId, classId, grant: buildLatePassProgramGrant({ campaign, studentId, slot, classId, classRecord, expiresAt, nowIso }) });
      } else if (plan.action === 'move') {
        counts.passesToMove += 1;
        tally.move += 1;
        writes.push({ op: 'move', grantId, studentId, classId, update: plan.update });
      } else if (plan.action === 'fixExpiry') {
        counts.passesAlreadyGranted += 1;
        tally.already += 1;
        writes.push({ op: 'fixExpiry', grantId, studentId, classId, update: plan.update });
      } else if (plan.action === 'conflict') {
        counts.passesConflict += 1;
      } else {
        counts.passesAlreadyGranted += 1;
        tally.already += 1;
      }
    }
  }
  return { counts, skipped, byClass, writes, otherExpiries };
};

/** A marking period 3 by its TEAMS id: "MP3", "mp 3", "3". */
export const isMarkingPeriodThree = (id) => /^(mp|marking\s*period)?\s*0*3$/i.test(text(id));

/**
 * The marking period 3 end dates TEAMS showed, from each class's TEAMS sync
 * record (`teamsColumns[sectionRef].markingPeriods`). Days only, with how many
 * sections showed each. The owner checks `--expires-on` against these.
 */
export const markingPeriodThreeEnds = (syncRecords = []) => {
  const ends = {};
  for (const record of syncRecords) {
    const sections = record?.teamsColumns && typeof record.teamsColumns === 'object' ? Object.values(record.teamsColumns) : [];
    for (const section of sections) {
      for (const period of Array.isArray(section?.markingPeriods) ? section.markingPeriods : []) {
        if (!isMarkingPeriodThree(period?.id)) continue;
        const end = text(period?.end).slice(0, 10);
        if (end) ends[end] = (ends[end] || 0) + 1;
      }
    }
  }
  return ends;
};

/** Still exactly what the report planned, read again inside the writing transaction. */
export const stillPlanned = ({ planned, current, studentId, classId, classRecord, nowMs, campaign = null, expiresAt = null, fixExpiry = false }) => {
  const plan = planSlot({ existing: current, studentId, classId, classRecord, nowIso: new Date(nowMs).toISOString(), nowMs, campaign, expiresAt, fixExpiry });
  return plan.action === planned.op ? plan : null;
};
