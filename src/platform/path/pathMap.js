// The nearby learning map a student actually sees.
//
// The engine returns every skill in the course, classified — roughly fifty rows
// for Algebra I. A dependency graph of fifty nodes is not a learning path; it is
// a diagram. This file selects the handful around where the student is standing
// and arranges them into the four things a student needs to know:
//
//   what am I working on now
//   what else can I choose right now
//   what is coming, and when
//   what is blocked, and what would unblock it
//
// It NEVER re-ranks and never re-classifies. Every status, score, day count and
// sentence comes from the engine output it is handed, which is the same object
// Recommended for You is built from — that is what makes it impossible for the
// panel and the map to disagree about the same skill.

// The standards' official wording, which this shows (platform/path/standardsText.js).
import '../../texasStandards.js';
import { STATUS, explainForStudent, explainRecommendationEvidence } from './recommendationEngine.js';
import { describeSkill, teksCodeFromSkillId, teksSkillId } from './skillGraph.js';
import { RETENTION_CHECK_ACTION_LABEL } from './pathSessionLaunch.js';
import { districtUnitForSkill } from './districtUnits.js';
import { toDisplayCode } from '../../utils/teksUtils.js';

// The Path map's words for a skill with no published practice yet; the weekly
// cards say the same (WeeklyPathGoalPanel.jsx).
export const PRACTICE_BEING_PREPARED = 'Practice for this skill is being prepared. Your teacher can see when it is ready.';
// And for when the check of what is published failed: nothing is known to be missing.
export const PRACTICE_NOT_CHECKED = 'We could not check which practice is ready. Open this page again.';

export const PATH_MARK = Object.freeze({
  [STATUS.REQUIRED]: { symbol: '★', label: 'Assigned', tone: '#a50e0e' },
  [STATUS.PRIORITY]: { symbol: '★', label: 'Teacher priority', tone: '#b06000' },
  [STATUS.RECOMMENDED]: { symbol: '★', label: 'Recommended', tone: '#137333' },
  [STATUS.REMEDIATION]: { symbol: '↑', label: 'Strengthen', tone: '#b06000' },
  [STATUS.AVAILABLE]: { symbol: '●', label: 'Ready', tone: '#1a73e8' },
  [STATUS.EXTENSION]: { symbol: '◆', label: 'Challenge', tone: '#8430ce' },
  [STATUS.MASTERED]: { symbol: '✓', label: 'Mastered', tone: '#1e8e3e' },
  // FUTURE is a CALENDAR statement and LOCKED is a MATHEMATICAL one. They used
  // to share a tone, which made "your class gets here in three weeks" look
  // exactly like "you cannot do this yet" — the one confusion this palette
  // exists to prevent.
  [STATUS.FUTURE]: { symbol: '🗓', label: 'Coming up', tone: '#1967d2' },
  [STATUS.LOCKED]: { symbol: '🔒', label: 'Needs support first', tone: '#b06000' },
});

// A skill MathMaster does not have practice content for yet.
//
// Shown rather than hidden, deliberately: a student seeing the shape of the
// course is worth something, and half a wheel reading "Coming soon" is how an
// administrator discovers a content problem the same day rather than in March.
// It is not a door, and it never shows the student a bank error.
export const CONTENT_PENDING_MARK = Object.freeze({
  symbol: '◌', label: 'Coming soon', tone: '#7a4f00',
});
const NOT_CHECKED_LABEL = 'Not checked';

// A skill already mastered, offered again briefly because retention is due.
// Its own mark, because "do this again" after "you have mastered this" needs a
// reason attached or it reads as the platform forgetting.
export const RETENTION_MARK = Object.freeze({
  symbol: '↻', label: 'Quick retention check', tone: '#1e8e3e',
});

// Why a retention check is on the map, in the student's words. A concern (a
// check that was missed, or recent slips on a skill that was secure) says so
// plainly; neither sentence is a verdict, and both end on what the check is for.
export const RETENTION_REASON = Object.freeze({
  due: 'You learned this a while ago. A couple of questions is enough to check it has stayed with you.',
  concern: 'Some recent answers on this one were off. A couple of questions will check it has stayed with you.',
});

// The retention scheduler's priority for a concern (retentionScheduler.js).
const CONCERN_PRIORITY = 1;

const ENGINE_BUCKETS = ['required', 'remediation', 'priority', 'recommended', 'available', 'extension', 'future', 'locked', 'mastered'];

const mark = (status) => PATH_MARK[status] || { symbol: '●', label: 'Available', tone: '#5f6368' };

const list = (value) => (Array.isArray(value) ? value : []);

/**
 * Why a locked skill is locked, in a sentence a student can act on.
 *
 * Deliberately not the graph language. "prerequisite_severe_gap on
 * texas:A.5A" is true and useless; "Strengthen A.5A first" is the same fact
 * expressed as the next thing to do.
 */
export const explainLock = (row) => {
  const target = row?.remediationTarget || list(row?.unmetPrerequisites)[0] || null;
  if (target) {
    const described = describeSkill(target);
    return `Strengthen ${described.studentLabel || described.shortLabel || target} first — this skill builds on it.`;
  }
  // No prerequisite target means this skill was closed by a teacher decision,
  // not by the mathematics. "This is not open yet." used to be the whole
  // message, which reads as a mathematical verdict on the student and gives
  // them nothing to do about it. Say who closed it and what the move is.
  return 'Your teacher has this one closed for now. Everything else on your path is still open, and your teacher can reopen it.';
};

/**
 * Whether a locked row is closed by mathematics or by a person.
 *
 * The distinction matters to the student: one is repairable by working, the
 * other is not repairable by working at all, and telling a student to practise
 * their way out of a teacher's decision wastes their afternoon.
 */
export const lockKind = (row) => (
  row?.remediationTarget || list(row?.unmetPrerequisites)[0] ? 'prerequisite' : 'teacher'
);

/**
 * The calendar sentence for a skill the class has not reached. A pacing
 * restriction is a date, so it says the date; and it says nothing is wrong,
 * because "not open yet" with no number reads as a verdict on the student.
 */
export const explainPacing = (node) => {
  const days = Math.max(0, Number(node?.calendarDaysUntilStart) || 0);
  return days > 0
    ? `Your class reaches this in about ${days} ${days === 1 ? 'day' : 'days'}. Nothing is wrong — this one is simply later in the course.`
    : 'Your class reaches this later in the course. Nothing is wrong — this one is simply not open yet.';
};

/**
 * The heading over a card's evidence list. A mastered card is not being
 * suggested to anyone: its list says what the Mastered rests on, so it was
 * wrong to head it "Why this is suggested" (MP17, a verifier minor of push D).
 */
export const evidenceHeadingFor = (status) => (
  status === STATUS.MASTERED ? 'What this is based on' : 'Why this is suggested'
);

// The line over a repair button. The button names a DIFFERENT skill from the
// card it sits on, and with nothing to link the two it read as a mistake
// (MP17). A locked card opens once the repair holds; a Strengthen card is
// already open, and the repair only makes it easier.
const STRENGTHEN_LEAD_IN = Object.freeze({
  locked: 'To open this skill, practise this first:',
  open: 'Practising this first will make this skill easier:',
});

const toPathNode = (row, extra = {}, { profile = null } = {}) => {
  if (!row) return null;
  const described = describeSkill(row.skillId);
  return {
    skillId: row.skillId,
    code: described.code || null,
    // The student reads the name of the mathematics. The TEKS code travels
    // beside it on `code` for teacher tooling, and is never rendered by the
    // student surfaces.
    title: described.studentLabel || described.shortLabel || row.skillId,
    description: described.description || (described.label || '').split(' — ').slice(1).join(' — '),
    status: row.status,
    symbol: mark(row.status).symbol,
    statusLabel: mark(row.status).label,
    tone: mark(row.status).tone,
    // Straight from the engine: the countdown, the "your class is working on
    // this now", the review wording. No screen writes its own.
    reason: explainForStudent(row),
    // The same decision with its evidence named — the score and the questions
    // behind it, the class unit, what it builds on. A card shows this list in
    // place of `reason` when it has one.
    evidence: explainRecommendationEvidence(row, profile),
    evidenceHeading: evidenceHeadingFor(row.status),
    // The district unit the class calls it by ("Module 2: Exploring Constant
    // Rate of Change"). The calendar window's own title is "Topic 1", which is
    // why that one was carried but never shown.
    unitTitle: districtUnitForSkill(row.skillId)?.title || null,
    mastery: row.mastery,
    calendarTiming: row.calendarTiming || null,
    instructionalDaysUntilStart: row.instructionalDaysUntilStart ?? 0,
    calendarDaysUntilStart: row.calendarDaysUntilStart ?? 0,
    curriculumTitle: row.curriculumTitle || null,
    pacingIsProvisional: Boolean(row.pacingIsProvisional),
    teacherPriority: Boolean(row.teacherPriority),
    // A student may open anything they are permitted to work on. Future and
    // locked skills are shown so the path has shape, but they are not doors.
    selectable: ![STATUS.FUTURE, STATUS.LOCKED].includes(row.status),
    // Why this one is not a door — a calendar fact, a mathematical one, or a
    // content one. A screen must be able to tell these apart without parsing
    // the sentence.
    blockedBy: row.status === STATUS.FUTURE ? 'pacing'
      : row.status === STATUS.LOCKED ? lockKind(row)
        : null,
    supportingSkillGaps: list(row.supportingSkillGaps),
    ...extra,
  };
};

/**
 * Overlay content availability onto a node.
 *
 * Availability is a separate axis from where the student is in the course: a
 * skill can be recommended, unlocked and still have nothing to practise. So it
 * is applied after the pedagogy rather than mixed into it, and it can only ever
 * close a door — it never opens one that prerequisites had locked. `isCovered`
 * answers null when the check itself failed: closed too, and said as that.
 */
const withCoverage = (node, isCovered) => {
  if (typeof isCovered !== 'function') return node;
  const covered = isCovered(node.skillId);
  if (covered) return node;
  return {
    ...node,
    selectable: false,
    contentPending: true,
    symbol: CONTENT_PENDING_MARK.symbol,
    statusLabel: covered === null ? NOT_CHECKED_LABEL : CONTENT_PENDING_MARK.label,
    tone: CONTENT_PENDING_MARK.tone,
    reason: covered === null ? PRACTICE_NOT_CHECKED : PRACTICE_BEING_PREPARED,
    // Nothing to practise means nothing is being recommended, so no evidence
    // for a recommendation either.
    evidence: [],
  };
};

// Ready early, but the class has not arrived. Selectable, and shown under
// "coming up" rather than as a headline recommendation — being ahead is not the
// same as being told this is the best use of the next twenty minutes.
const isEarly = (row) => row.calendarTiming === 'upcoming';

// A blocked skill is shown WITH the repair that opens it, because the skill
// itself is not something the student can act on.
const supportFields = (row) => {
  const targetId = row.remediationTarget || list(row.unmetPrerequisites)[0] || null;
  const described = targetId ? describeSkill(targetId) : null;
  return {
    lockedExplanation: explainLock(row),
    // REMEDIATION is startable; LOCKED is not. Labelling both "Why is this
    // locked?" told a student that the skill with a Start button in front
    // of it was locked.
    blockedBy: row.status === STATUS.LOCKED ? lockKind(row) : null,
    strengthen: described ? {
      skillId: targetId,
      code: described.code || null,
      title: described.studentLabel || described.shortLabel || targetId,
      symbol: PATH_MARK[STATUS.REMEDIATION].symbol,
      statusLabel: PATH_MARK[STATUS.REMEDIATION].label,
      tone: PATH_MARK[STATUS.REMEDIATION].tone,
      selectable: true,
      leadIn: row.status === STATUS.LOCKED ? STRENGTHEN_LEAD_IN.locked : STRENGTHEN_LEAD_IN.open,
    } : null,
  };
};

export const DEFAULT_LIMITS = Object.freeze({
  current: 3, branches: 4, comingUp: 3, needsSupport: 3, challenge: 2,
  // Every mastered skill. The section previews six and offers the rest behind
  // "Show all N" (masteredSection.js) — a count of eight above six cards was
  // two finished skills the student could not reach.
  mastered: Infinity, retention: 2,
});

// A retention check on a skill the student has already shown. It is always a
// door — a skill mastered ahead of the class is still worth checking — and it
// launches a two-question check rather than practice (`isRetentionCheck`).
const retentionCheckNode = (row, { concern = false } = {}) => ({
  ...toPathNode(row),
  selectable: true,
  blockedBy: null,
  symbol: RETENTION_MARK.symbol,
  statusLabel: RETENTION_MARK.label,
  tone: RETENTION_MARK.tone,
  reason: concern ? RETENTION_REASON.concern : RETENTION_REASON.due,
  isRetentionCheck: true,
  retentionConcern: Boolean(concern),
  actionLabel: RETENTION_CHECK_ACTION_LABEL,
});

/**
 * The retention checks the map offers.
 *
 * `retentionDue` is the retention scheduler's `pendingProbes`
 * (evaluateStudentRetentionSchedule) — the list the Overview banner reads, in
 * its order: concerns first, then the most overdue. Nothing used to feed this
 * section at all: it read a `retentionDue` flag on the engine's rows that no
 * code ever set, so "Quick retention check" was always empty while the banner
 * said a check was due.
 *
 * A check is offered only for a skill this course's engine returned, and the
 * card is built from that row, so its name matches every other screen. A row an
 * older caller flagged `retentionDue` / `retentionConcern` is still honoured,
 * after the scheduler's. Content coverage is applied last and can only close
 * the door, as everywhere else on the map.
 *
 * One card per skill: a skill the map already draws as practice (focus,
 * branches, coming up, needs support, challenge) or that the engine locked is
 * never also offered as a check. The scheduler due-lists only Mastered skills,
 * and those sit in the engine's "mastered" bucket unless a teacher assigned
 * them — then the assignment is the card.
 */
const buildRetentionChecks = (rowsFor, {
  retentionDue = [],
  cap = DEFAULT_LIMITS.retention,
  isCovered = null,
  shownIds = new Set(),
} = {}) => {
  const rowBySkill = new Map();
  ENGINE_BUCKETS.forEach((key) => rowsFor(key).forEach((row) => {
    if (row?.skillId && !rowBySkill.has(row.skillId)) rowBySkill.set(row.skillId, row);
  }));

  // One card per skill. A skill the map already shows as something to
  // practise (or as locked) is not also "already shown — check it stayed".
  const seen = new Set(shownIds);
  rowBySkill.forEach((row, skillId) => { if (row.status === STATUS.LOCKED) seen.add(skillId); });
  const checks = [];
  list(retentionDue).forEach((probe) => {
    const code = toDisplayCode(probe?.teksCode);
    const row = code ? rowBySkill.get(teksSkillId(code)) : null;
    if (!row || seen.has(row.skillId)) return;
    seen.add(row.skillId);
    checks.push(retentionCheckNode(row, { concern: Number(probe?.priority) === CONCERN_PRIORITY }));
  });
  rowsFor('mastered')
    .filter((row) => row.retentionDue || row.retentionConcern)
    .forEach((row) => {
      if (seen.has(row.skillId)) return;
      seen.add(row.skillId);
      checks.push(retentionCheckNode(row, { concern: Boolean(row.retentionConcern) }));
    });

  return checks.slice(0, cap).map((node) => withCoverage(node, isCovered));
};

/**
 * Build the map.
 *
 * `options` is exactly what getStudentPathOptions returned. Returns null when
 * there is nothing to draw, so the caller can say why rather than render an
 * empty diagram. `retentionDue` is the retention scheduler's pending checks;
 * see buildRetentionChecks.
 */
export const buildPathMap = (options, { limits = {}, isCovered = null, retentionDue = [], masteryProfilesByTEKS = null } = {}) => {
  if (!options || typeof options !== 'object') return null;
  const cap = { ...DEFAULT_LIMITS, ...limits };
  const rows = (key) => list(options[key]);
  // The unified mastery profiles the wheel and the skill card read, so a
  // card's "58% from 6 questions" is the number on the card the student opens.
  const profileFor = (row) => masteryProfilesByTEKS?.[teksCodeFromSkillId(row?.skillId)] || null;
  const toNode = (row, extra) => withCoverage(toPathNode(row, extra, { profile: profileFor(row) }), isCovered);

  // Required work outranks everything and suspends free choice, so it leads.
  const focus = [...rows('required'), ...rows('priority'), ...rows('recommended')]
    .filter((row) => !isEarly(row))
    .slice(0, cap.current)
    .map((row) => toNode(row));

  const focusIds = new Set(focus.map((node) => node.skillId));

  // The branches. These are the "one weakness does not shut down the course"
  // guarantee made visible: they stay open regardless of what is locked.
  const branches = rows('available')
    .filter((row) => !focusIds.has(row.skillId) && !isEarly(row))
    .slice(0, cap.branches)
    .map((row) => toNode(row));

  const earlyRows = [...rows('recommended'), ...rows('available'), ...rows('extension')].filter(isEarly);
  const comingUp = [...earlyRows, ...rows('future')]
    .filter((row) => !focusIds.has(row.skillId))
    .slice(0, cap.comingUp)
    .map((row) => toNode(row));

  // A blocked skill is shown WITH the repair that opens it.
  const needsSupport = [...rows('remediation'), ...rows('locked')]
    .slice(0, cap.needsSupport)
    .map((row) => ({ ...toNode(row), ...supportFields(row) }));

  const challenge = rows('extension')
    .filter((row) => !isEarly(row))
    .slice(0, cap.challenge)
    .map((row) => toNode(row));

  const mastered = rows('mastered');
  // Section 9 names "Mastered" and "Retention check" as states of the map, not
  // as a number in a sentence. A student who has finished eight skills should
  // be able to see the eight.
  const masteredNodes = mastered.slice(0, cap.mastered).map((row) => toNode(row));
  const shownIds = new Set([...focus, ...branches, ...comingUp, ...needsSupport, ...challenge].map((node) => node.skillId));
  const retentionChecks = buildRetentionChecks(rows, { retentionDue, cap: cap.retention, isCovered, shownIds });

  return {
    courseId: options.courseId || null,
    pacingIsProvisional: Boolean(options.pacingIsProvisional),
    focus,
    branches,
    comingUp,
    needsSupport,
    challenge,
    mastered: masteredNodes,
    retentionDue: retentionChecks,
    masteredCount: mastered.length,
    // What the whole course looks like, so a screen can say "8 of 48" without
    // counting rows itself.
    totalSkills: ENGINE_BUCKETS.reduce((sum, key) => sum + rows(key).length, 0),
    // A due retention check is something to do, so a map holding only that is
    // not empty.
    isEmpty: !focus.length && !branches.length && !comingUp.length && !needsSupport.length && !challenge.length
      && !retentionChecks.length,
  };
};

/**
 * The status a given skill has on the path, for cross-checking against another
 * surface. Two screens built from the same options must agree, and this makes
 * that checkable rather than assumed.
 */
export const statusForSkill = (options, skillId) => {
  if (!options || !skillId) return null;
  for (const key of ENGINE_BUCKETS) {
    const found = list(options[key]).find((row) => row.skillId === skillId);
    if (found) return found.status;
  }
  return null;
};

/**
 * One skill drawn exactly as the map would draw it, wherever it sits in the
 * course. The topic browser lists every skill; building each one through the
 * map's own node builder is what keeps a skill's door — selectable or not, the
 * coverage overlay, the lock sentence, the repair — identical on both screens.
 */
export const pathNodeForRow = (row, { isCovered = null, profile = null } = {}) => {
  if (!row || typeof row !== 'object' || !row.skillId) return null;
  const node = withCoverage(toPathNode(row, {}, { profile }), isCovered);
  return [STATUS.LOCKED, STATUS.REMEDIATION].includes(row.status) ? { ...node, ...supportFields(row) } : node;
};
