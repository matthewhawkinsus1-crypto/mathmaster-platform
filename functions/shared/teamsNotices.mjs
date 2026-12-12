// FAILURE NOTICES TO PARENTS, SENT THROUGH TEAMS (owner 2026-12-04).
// Plan: docs/plans/2026-12-04-teams-failure-notices.md.
//
// The teacher picks a class. MathMaster lists the students whose TEAMS
// average (as last read, the number on the student's own TEAMS card) is below
// 70, all ticked; the teacher unticks anyone, edits one general message, and
// presses Send through TEAMS. The MathMaster TEAMS Sync extension, in the
// teacher's own signed-in TEAMS, opens the section's Email Parents screen,
// selects exactly the approved students, turns on TEAMS's "attach the
// student's grade", fills the text and presses Send once. MathMaster never
// puts a grade, or anything about another student, in the text: TEAMS
// attaches each family's own grade.
//
// A class-wide message (every family, no grade attached) uses the same queue.
//
// Pure: no Firestore, no network, no clock except what is passed in. The
// Firestore side is functions/lib/teamsNoticeOutbox.js, the callables
// functions/parentNoticeFunctions.js.
//
// THE STATES are the family messages' (shared/familyMessages.mjs), for one
// job = one press of TEAMS's Send for one TEAMS section:
//
//   queued    the teacher pressed Send through TEAMS
//   claimed   the extension took it; nothing that could go out has been
//             pressed. Unused within its lease, it returns to the queue
//   sending   the extension is about to press Send. From here on it may have
//             reached families, so it is NEVER handed out again by itself
//   sent      TEAMS confirmed it. One Parent Contacts record per student it
//             went to, in the same transaction
//   failed    certainly not sent (a student not in TEAMS, TEAMS refused)
//   unknown   Send may have been pressed and the result was not seen. The
//             teacher checks TEAMS and chooses It was sent or Send again
//   cancelled the teacher cancelled it before Send, a student left the
//             class, the class changed teacher, or it waited too long
//
// THE SWITCH is TEAMS notices' own (disciplineStatus/teamsNotices: `off` or
// `on`, set by the root administrator on the Failure notices screen; default
// and anything unknown is off). It used to be SchoolStatus's family-messaging
// switch, but that document does not exist in production, and turning it on
// for one would have turned on the other (review of #701, 2026-12-05). There
// is NO test mode: TEAMS has no test recipients, so a "test" send emails the
// real parents on file. A test mode can come back only with a real test
// student whose family email is the owner's (plan Q2, still open).
import { canonicalDistrictStudentId, isValidDistrictStudentId, sameDistrictStudentId } from './studentDistrictId.mjs';
import { DEFAULT_PASSING_SCORE } from './testCyclePolicy.mjs';

const text = (value) => String(value ?? '').trim();
const isNumber = (value) => typeof value === 'number' && Number.isFinite(value);

export const TEAMS_NOTICE_KINDS = Object.freeze(['failure', 'classWide']);
export const TEAMS_NOTICE_STATES = Object.freeze(['queued', 'claimed', 'sending', 'sent', 'failed', 'unknown', 'cancelled']);
/** A job in one of these holds its class: no second job is queued beside it. */
export const TEAMS_NOTICE_ACTIVE_STATES = Object.freeze(['queued', 'claimed', 'sending', 'unknown']);

/**
 * "Failing" (owner 2026-12-04): a TEAMS average below 70, the number the
 * student's own TEAMS card calls low (myTeamsGrades.mjs LOW_GRADE_BELOW, which
 * is this same constant; teamsNotices.test.mjs holds them equal).
 */
export const FAILING_BELOW = DEFAULT_PASSING_SCORE;

export const TEAMS_NOTICE_LIMITS = Object.freeze({
  claimLeaseMs: 5 * 60 * 1000,
  /** After "about to press Send", the extension has this long to say what happened. */
  sendingLeaseMs: 5 * 60 * 1000,
  /** A job nobody sent within this is cancelled rather than sent late. */
  queuedExpiryMs: 3 * 24 * 60 * 60 * 1000,
  /** "Already got a failure notice" looks back this far. */
  recentNoticeDays: 7,
  /** A TEAMS reading older than this gets a note (not a block). */
  staleReadMs: 3 * 24 * 60 * 60 * 1000,
  subjectMax: 150,
  bodyMax: 4000,
  studentsMax: 80,
  historyMax: 20,
  listDays: 14,
});

export class TeamsNoticeError extends Error {
  constructor(message, code = 'failed-precondition') {
    super(message);
    this.name = 'TeamsNoticeError';
    this.code = code;
  }
}
const refuse = (message, code) => { throw new TeamsNoticeError(message, code); };

export const PARENT_CONTACT_CATEGORY = Object.freeze({ failure: 'failingGrade', classWide: 'academics' });

/* ------------------------------------------------------------ the switch */

export const TEAMS_NOTICE_MODES = Object.freeze(['off', 'on']);
export const TEAMS_NOTICES_OFF = 'Emails to families through TEAMS are turned off in MathMaster. The root administrator turns them on in Parent Contact → Failure notices.';

/** The switch's mode: 'on' only when the stored document says exactly that; anything else is 'off'. */
export const teamsNoticeMode = (settings) => (settings && typeof settings === 'object' && settings.mode === 'on' ? 'on' : 'off');

/** What the root administrator chose, checked. */
export const validateTeamsNoticeSwitch = ({ mode } = {}) => {
  if (!TEAMS_NOTICE_MODES.includes(mode)) refuse('Choose off or on.', 'invalid-argument');
  return { mode };
};

/** May a TEAMS email to this student's family go out under the switch? */
export const teamsNoticeGate = (settings, sis) => {
  if (teamsNoticeMode(settings) !== 'on') return { allowed: false, reason: TEAMS_NOTICES_OFF };
  if (!isValidDistrictStudentId(sis)) return { allowed: false, reason: 'No district ID on file, so TEAMS cannot find the student.' };
  return { allowed: true, mode: 'on' };
};

/* ------------------------------------------------------------ the text */

// The built-in text, until a teacher saves their own. It names no course (the
// owner teaches more than one) and says what TEAMS adds: TEAMS ends each
// parent's email with a link to that student's own progress report, their
// current TEAMS grade assignment by assignment (seen on a real send,
// 2026-12-04; docs/plans/2026-12-04-teams-email-parents-map.md).
//
// The SUBJECT is empty: TEAMS fills its own ("From: <teacher> Course:<course>/
// <section> - <title>"), which names the teacher, the course and the section,
// and the owner kept it on every real send (2026-12-04). An empty subject
// means "keep TEAMS's"; the extension types a subject only when the teacher
// wrote one in MathMaster.
export const DEFAULT_TEAMS_NOTICE_TEXT = Object.freeze({
  failure: Object.freeze({
    subject: '',
    body: [
      'Dear Parent or Guardian,',
      '',
      'I am writing because your child currently has a failing average (below 70) in my class. A link to their TEAMS progress report, with their current grade assignment by assignment, is at the end of this email.',
      '',
      'Here is how your child can raise it:',
      '- On the Grades page in MathMaster they can see their TEAMS grade and their next steps: the assignments that would raise it the most.',
      '- Come to tutoring. Ask me for the times.',
      '- Ask questions in class when something is unclear.',
      '',
      'Please look at the progress report with your child. Reply to this email with any questions.',
      '',
      'Thank you,',
    ].join('\n'),
  }),
  classWide: Object.freeze({
    subject: '',
    body: [
      'Dear Parents and Guardians,',
      '',
      '',
      '',
      'Please reply to this email with any questions.',
      '',
      'Thank you,',
    ].join('\n'),
  }),
});

/** The default text for a teacher: saved, or the built-in one signed with their name. */
export const teamsNoticeDefaultText = (kind, saved = null, teacherName = '') => {
  const own = saved && typeof saved === 'object' ? saved[kind] : null;
  if (own && text(own.body)) return { subject: String(own.subject || ''), body: String(own.body), saved: true };
  const builtIn = DEFAULT_TEAMS_NOTICE_TEXT[kind] || DEFAULT_TEAMS_NOTICE_TEXT.failure;
  return { subject: builtIn.subject, body: text(teacherName) ? `${builtIn.body}\n${text(teacherName)}` : builtIn.body, saved: false };
};

// Control characters other than a line break or a tab.
// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;

/**
 * The subject and body a teacher typed, checked: plain text, within limits,
 * and naming no student of this class (full name or district ID). The text
 * goes to every family selected, so it must be about nobody in particular.
 * An empty subject is allowed: it keeps TEAMS's own subject.
 * `roster` = [{ name, sis }].
 */
export const normalizeTeamsNoticeText = ({ subject, body } = {}, { roster = [] } = {}) => {
  const cleanSubject = String(subject ?? '').replace(/\s+/g, ' ').trim();
  const cleanBody = String(body ?? '').replace(/\r\n?/g, '\n').replace(/[ \t]+$/gm, '').trim();
  if (!cleanBody) refuse('Write the message.', 'invalid-argument');
  if (cleanSubject.length > TEAMS_NOTICE_LIMITS.subjectMax) refuse(`The subject is ${cleanSubject.length} characters; at most ${TEAMS_NOTICE_LIMITS.subjectMax}.`, 'invalid-argument');
  if (cleanBody.length > TEAMS_NOTICE_LIMITS.bodyMax) refuse(`The message is ${cleanBody.length} characters; at most ${TEAMS_NOTICE_LIMITS.bodyMax}.`, 'invalid-argument');
  if (CONTROL.test(cleanSubject) || CONTROL.test(cleanBody)) refuse('The message has characters that are not text.', 'invalid-argument');
  const words = (value) => ` ${String(value).toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim()} `;
  const haystack = words(`${cleanSubject} ${cleanBody}`);
  const named = (roster || []).filter((student) => {
    const name = words(student?.name || '');
    const sis = canonicalDistrictStudentId(student?.sis);
    return (name.trim().split(' ').length >= 2 && haystack.includes(name))
      || (sis && sis.length >= 4 && new RegExp(`(^|\\D)0*${sis}(\\D|$)`).test(`${cleanSubject} ${cleanBody}`));
  });
  if (named.length) {
    refuse('The message names a student in this class (a name or a district ID). It goes to every family selected, so keep it general: TEAMS attaches each family\'s own grade.', 'invalid-argument');
  }
  return { subject: cleanSubject, body: cleanBody };
};

/* ------------------------------------------------------------ who is failing */

/**
 * The class's students as TEAMS last showed them, for one kind of notice.
 *
 * `roster`: [{ studentId, name, sis }] (the class's MathMaster students;
 * sis = effectiveDistrictStudentId). `copies`: [{ sectionRef, copy }] the
 * class's linked sections' gradebook copies (teamsGradebookCopy.mjs).
 *
 * Returns { students: [{ studentId, name, sis, sectionRef, average, readAt }],
 *           skipped: [{ studentId, name, why }], readAt, averagesRead }.
 * A student is listed for `failure` only with a numeric TEAMS average below
 * 70; for `classWide`, whenever TEAMS lists them.
 */
export const teamsNoticeCandidates = ({ kind = 'failure', roster = [], copies = [] } = {}) => {
  const read = (copies || []).filter((entry) => entry?.copy && Array.isArray(entry.copy.students));
  const counts = new Map();
  (roster || []).forEach((student) => {
    const key = canonicalDistrictStudentId(student?.sis);
    if (key) counts.set(key, (counts.get(key) || 0) + 1);
  });
  const students = [];
  const skipped = [];
  const skip = (student, why) => skipped.push({ studentId: text(student.studentId), name: text(student.name), why });
  for (const student of roster || []) {
    const sis = text(student?.sis);
    if (!isValidDistrictStudentId(sis)) { skip(student, 'noDistrictId'); continue; }
    if ((counts.get(canonicalDistrictStudentId(sis)) || 0) > 1) { skip(student, 'sharedDistrictId'); continue; }
    const homes = read.flatMap(({ sectionRef, copy }) => copy.students
      .filter((row) => sameDistrictStudentId(row?.sis, sis))
      .map((row) => ({ sectionRef: text(sectionRef), row, copy })));
    if (!homes.length) { skip(student, read.length ? 'notInTeams' : 'notRead'); continue; }
    if (homes.length > 1) { skip(student, 'severalTeamsRows'); continue; }
    const [{ sectionRef, row, copy }] = homes;
    const average = copy.averagesRead === true && isNumber(row.average) ? row.average : null;
    if (kind === 'failure') {
      if (average === null) { skip(student, 'noAverage'); continue; }
      if (!(average < FAILING_BELOW)) continue;
    }
    students.push({ studentId: text(student.studentId), name: text(student.name), sis, sectionRef, average, readAt: text(copy.readAt) || null });
  }
  const readTimes = read.map(({ copy }) => text(copy.readAt)).filter(Boolean).sort();
  return {
    students,
    skipped,
    readAt: readTimes[0] || null,
    averagesRead: read.length > 0 && read.every(({ copy }) => copy.averagesRead === true),
  };
};

/* ------------------------------------------------------------ queueing */

/**
 * What one press of Send through TEAMS queues. Everything is decided here from
 * the server's own reading; the browser sends only which students it ticked,
 * and how many families its confirm named.
 *
 * Returns { mode, jobs: [{ sectionRef, students }] } or throws a
 * TeamsNoticeError the teacher can read.
 */
export const planTeamsNoticeQueue = ({ kind, approvedStudentIds = [], candidates, settings, activeJobs = [], familyCount }) => {
  if (!TEAMS_NOTICE_KINDS.includes(kind)) refuse('Choose a failure notice or a class-wide message.', 'invalid-argument');
  const mode = teamsNoticeMode(settings);
  if (mode !== 'on') refuse(TEAMS_NOTICES_OFF);
  if (activeJobs.length) {
    refuse(activeJobs.some((job) => job.state === 'unknown')
      ? 'A message for this class may have been sent and needs you to check TEAMS first (It was sent, or Send again).'
      : 'A message for this class is still being sent. Wait for it, or cancel it.');
  }
  const wanted = [...new Set((approvedStudentIds || []).map(text).filter(Boolean))];
  if (!wanted.length) refuse('Tick at least one student.', 'invalid-argument');
  if (wanted.length > TEAMS_NOTICE_LIMITS.studentsMax) refuse(`At most ${TEAMS_NOTICE_LIMITS.studentsMax} students at once.`, 'invalid-argument');
  const byId = new Map((candidates?.students || []).map((student) => [student.studentId, student]));
  const missing = wanted.filter((id) => !byId.has(id));
  if (missing.length) {
    refuse(kind === 'failure'
      ? `The list changed: ${missing.length} ticked student${missing.length === 1 ? ' is' : 's are'} no longer below ${FAILING_BELOW} in TEAMS, or not in TEAMS. Look again before sending.`
      : `The list changed: ${missing.length} ticked student${missing.length === 1 ? ' is' : 's are'} not in TEAMS. Look again before sending.`);
  }
  const sending = wanted.map((id) => byId.get(id));
  const blocked = sending.map((student) => teamsNoticeGate(settings, student.sis)).find((gate) => !gate.allowed);
  if (blocked) refuse(blocked.reason);
  if (Number(familyCount) !== sending.length) {
    refuse(`You confirmed ${Number(familyCount) || 0} famil${Number(familyCount) === 1 ? 'y' : 'ies'}, but ${sending.length} would be sent to. Look again before sending.`);
  }
  const bySection = new Map();
  sending.forEach((student) => {
    if (!bySection.has(student.sectionRef)) bySection.set(student.sectionRef, []);
    bySection.get(student.sectionRef).push(student);
  });
  return { mode, jobs: [...bySection].map(([sectionRef, students]) => ({ sectionRef, students })) };
};

/* ------------------------------------------------------------ where a job is */

const lease = (job) => Number(job?.attempt?.leaseUntilMs || 0);

/**
 * The job as it stands at `nowMs`. A lapsed claim is back in the queue
 * (nothing could have gone out); a lapsed send is `unknown` (it may have).
 */
export const effectiveTeamsNotice = (job = {}, nowMs) => {
  if (job.state === 'claimed' && nowMs > lease(job)) return { ...job, state: 'queued', attempt: null, reason: null };
  if (job.state === 'sending' && nowMs > lease(job)) {
    return {
      ...job,
      state: 'unknown',
      reason: 'The extension stopped after it began sending, so this email may or may not have gone. Check TEAMS.',
      unknownFromLease: true,
    };
  }
  return job;
};

const withHistory = (job, entry) => [...(job.history || []), entry].slice(-TEAMS_NOTICE_LIMITS.historyMax);
const studentIdsOf = (job) => (job.students || []).map((student) => student.studentId);

/**
 * The extension asks for the next job. Checked again here: the age, the
 * class's teacher, the roster, the switch.
 *
 * `current` = { settings, callerEmail, teacherOfRecord, onRoster: [studentId], districtIdOf: { [studentId]: sis } }
 * Returns { update, handout, held? }.
 */
export const claimTeamsNotice = (stored, { runnerId, attemptId, nowMs, current }) => {
  const job = effectiveTeamsNotice(stored, nowMs);
  if (job.state !== 'queued') return { update: null, handout: null };
  const stop = (state, reason) => ({
    update: { state, reason, attempt: null, history: withHistory(job, { state, atMs: nowMs, by: 'extension-claim', reason }) },
    handout: null,
  });
  if (nowMs - Number(job.queuedAtMs || 0) > TEAMS_NOTICE_LIMITS.queuedExpiryMs) {
    return stop('cancelled', 'It waited more than 3 days without being sent. Send it again if it should still go.');
  }
  // Sent only from the teacher's own TEAMS, under their own name.
  if (text(current.callerEmail).toLowerCase() !== text(job.teacherOfRecord).toLowerCase()) return { update: null, handout: null };
  if (text(current.teacherOfRecord).toLowerCase() !== text(job.teacherOfRecord).toLowerCase()) {
    return stop('cancelled', 'The class has a different teacher of record now.');
  }
  const onRoster = new Set(current.onRoster || []);
  const gone = studentIdsOf(job).filter((id) => !onRoster.has(id));
  if (gone.length) {
    return stop('cancelled', `${gone.length} student${gone.length === 1 ? ' is' : 's are'} no longer in this class. Send again to check the list.`);
  }
  // A district ID corrected since queueing: the approved number may now be
  // another student's. Send again re-checks everyone.
  if (current.districtIdOf) {
    const changed = (job.students || []).filter((student) => !sameDistrictStudentId(current.districtIdOf[student.studentId], student.sis));
    if (changed.length) {
      return stop('cancelled', `${changed.length} student${changed.length === 1 ? '\'s' : 's\''} district ID changed since this was queued. Look again and send it again.`);
    }
  }
  const blocked = (job.students || []).map((student) => teamsNoticeGate(current.settings, student.sis)).find((gate) => !gate.allowed);
  // The switch can change after queueing; a held job waits, it is not lost.
  if (blocked) return { update: null, handout: null, held: blocked.reason };
  const gate = teamsNoticeGate(current.settings, job.students[0].sis);
  const attempt = { attemptId: text(attemptId), runnerId: text(runnerId).slice(0, 80), claimedAtMs: nowMs, leaseUntilMs: nowMs + TEAMS_NOTICE_LIMITS.claimLeaseMs };
  return {
    update: { state: 'claimed', reason: null, attempt, history: withHistory(job, { state: 'claimed', atMs: nowMs, by: attempt.runnerId }) },
    handout: {
      jobId: job.id,
      attemptId: attempt.attemptId,
      mode: gate.mode,
      kind: job.kind,
      sectionRef: job.sectionRef,
      // District IDs only: the extension's log and TEAMS need nothing else.
      districtIds: (job.students || []).map((student) => student.sis),
      attachGrade: job.attachGrade === true,
      subject: job.subject,
      body: job.body,
      classLabel: job.classLabel || '',
      leaseUntilMs: attempt.leaseUntilMs,
    },
  };
};

const sameAttempt = (job, attemptId) => Boolean(text(attemptId)) && job.attempt?.attemptId === text(attemptId);

/** The extension is about to press Send. Only the attempt holding a live claim may. */
export const startTeamsNoticeSend = (stored, { attemptId, nowMs }) => {
  const job = effectiveTeamsNotice(stored, nowMs);
  if (!sameAttempt(job, attemptId)) refuse('Do not send: this email is no longer yours to send (another tab took it, or the claim lapsed).');
  if (job.state !== 'claimed') refuse(`Do not send: the email is ${job.state}.`);
  return {
    state: 'sending',
    attempt: { ...job.attempt, sendingAtMs: nowMs, leaseUntilMs: nowMs + TEAMS_NOTICE_LIMITS.sendingLeaseMs },
    history: withHistory(job, { state: 'sending', atMs: nowMs, by: job.attempt.runnerId }),
  };
};

/** The extension gives back a claim it did not use. Only before Send. */
export const releaseTeamsNotice = (stored, { attemptId, nowMs, reason = '' }) => {
  const job = effectiveTeamsNotice(stored, nowMs);
  if (job.state !== 'claimed' || !sameAttempt(job, attemptId)) return null;
  return { state: 'queued', attempt: null, reason: null, history: withHistory(job, { state: 'queued', atMs: nowMs, by: job.attempt.runnerId, reason: text(reason).slice(0, 200) || 'released' }) };
};

// `failed` means certainly not sent, which only an attempt that never reached
// `start` can say: once `sending`, Send may have been pressed (review of #701).
// `sent` is taken from `unknown` too: a confirmed send whose report was late
// (the extension retries it, and replays it from its own storage).
const REPORTS = Object.freeze({
  sent: ['sending', 'unknown'],
  unknown: ['sending'],
  failed: ['claimed'],
});

const districtList = (value) => [...new Set((Array.isArray(value) ? value : []).map(text).filter(isValidDistrictStudentId))].slice(0, 200);

/**
 * Why TEAMS could not email a chosen student's family, as the extension saw
 * it on Select Parents (owner's real sends, 2026-12-04: a student who dropped
 * the class, or with no parent email, is not among TEAMS's emailable rows).
 */
export const TEAMS_SKIP_REASONS = Object.freeze({
  notOnRoster: 'not on TEAMS\'s roster',
  noParentEmail: 'no parent email in TEAMS',
  notSelected: 'TEAMS did not select them',
});

/**
 * The extension reports skipped students by district ID only; the server
 * names them from the job, so the teacher can call those families.
 * Returns [{ studentId, name, why }] in the job's order.
 */
export const teamsNoticeSkipped = (job, skipped = []) => {
  const list = Array.isArray(skipped) ? skipped : [];
  return (job.students || []).flatMap((student) => {
    const entry = list.find((item) => sameDistrictStudentId(item?.sis, student.sis));
    if (!entry) return [];
    const why = Object.hasOwn(TEAMS_SKIP_REASONS, entry.why) && entry.why !== 'notSelected' ? entry.why : 'notOnRoster';
    return [{ studentId: student.studentId, name: text(student.name), why }];
  });
};

/** "Ada Lovelace (not on TEAMS's roster), Cal Reyes (no parent email in TEAMS)". */
export const teamsSkippedWords = (entries = []) => entries.map((entry) => `${entry.name || 'A student'} (${TEAMS_SKIP_REASONS[entry.why] || TEAMS_SKIP_REASONS.notSelected})`).join(', ');

/**
 * Who the email went to: the approved students TEAMS reported. TEAMS's own
 * recipient list when it shows one, otherwise what it had selected at Send.
 */
export const teamsNoticeRecipients = (job, { selectedAtSend = [], sentTo = null } = {}) => {
  const reported = Array.isArray(sentTo) ? sentTo : selectedAtSend;
  const recipients = (job.students || []).filter((student) => reported.some((sis) => sameDistrictStudentId(sis, student.sis)));
  const unexpected = reported.filter((sis) => !(job.students || []).some((student) => sameDistrictStudentId(sis, student.sis)));
  const notSent = (job.students || []).filter((student) => !recipients.includes(student));
  return { recipients, unexpected, notSent };
};

/**
 * What the extension saw. `sent` needs TEAMS's own confirmation and the
 * selection TEAMS had at Send; it is the only outcome that writes Parent
 * Contacts. A late report from the attempt whose lease lapsed is still taken.
 */
export const reportTeamsNotice = (stored, { attemptId, outcome, reason = '', confirmation = {}, nowMs }) => {
  const job = effectiveTeamsNotice(stored, nowMs);
  if (!REPORTS[outcome]) refuse('Report sent, failed or unknown.', 'invalid-argument');
  if (!sameAttempt(job, attemptId)) refuse('This report is for an attempt that no longer holds the email.');
  if (!REPORTS[outcome].includes(job.state)) refuse(`An email that is ${job.state} cannot be reported ${outcome}.`);
  const cleanReason = text(reason).slice(0, 300);
  const by = job.attempt?.runnerId || 'extension';
  const skipped = teamsNoticeSkipped(job, confirmation?.skipped);
  if (outcome === 'failed' && !cleanReason) refuse('Say why it failed.', 'invalid-argument');
  if (outcome === 'sent') {
    const selectedAtSend = districtList(confirmation?.selectedAtSend);
    const sentTo = Array.isArray(confirmation?.sentTo) ? districtList(confirmation.sentTo) : null;
    if (!selectedAtSend.length) refuse('A sent report must say which students TEAMS had selected at Send.', 'invalid-argument');
    const { recipients, unexpected, notSent } = teamsNoticeRecipients(job, { selectedAtSend, sentTo });
    if (!recipients.length) refuse('TEAMS sent to none of the approved students. Report failed or unknown.', 'invalid-argument');
    const familyCount = Number.isFinite(Number(confirmation?.familyCount)) && confirmation?.familyCount !== null && confirmation?.familyCount !== undefined
      ? Math.max(0, Math.min(500, Math.floor(Number(confirmation.familyCount)))) : null;
    // Every approved student it did not go to, by name and why.
    const notSentNamed = notSent.map((student) => skipped.find((entry) => entry.studentId === student.studentId)
      || { studentId: student.studentId, name: text(student.name), why: 'notSelected' });
    const warnings = [
      unexpected.length ? `TEAMS also emailed ${unexpected.length} famil${unexpected.length === 1 ? 'y' : 'ies'} you did not choose (district ID ${unexpected.join(', ')}). Record that contact yourself.` : '',
      notSentNamed.length ? `Not sent to ${notSentNamed.length} student${notSentNamed.length === 1 ? '' : 's'}: ${teamsSkippedWords(notSentNamed)}. Call ${notSentNamed.length === 1 ? 'that family' : 'those families'}.` : '',
    ].filter(Boolean).join(' ');
    // The contact happened when Send was pressed, not when the report arrived
    // (it can be late: retried, or replayed from the extension's storage).
    const sentAtMs = Number(job.attempt?.sendingAtMs) || nowMs;
    // TEAMS's own subject when the teacher left MathMaster's empty: as read back before Send.
    const teamsSubject = text(confirmation?.subject).replace(/\s+/g, ' ').slice(0, 200) || null;
    return {
      update: {
        state: 'sent', sentAtMs, unknownFromLease: false,
        reason: warnings.slice(0, 1500) || null,
        confirmation: { selectedAtSend, sentTo, familyCount, note: text(confirmation?.note).slice(0, 200), confirmedBy: 'extension', reportedAtMs: nowMs },
        recipients: recipients.map((student) => student.studentId),
        unexpectedDistrictIds: unexpected,
        notSentStudentIds: notSent.map((student) => student.studentId),
        skippedStudents: notSentNamed,
        ...(teamsSubject ? { teamsSubject } : {}),
        history: withHistory(job, { state: 'sent', atMs: nowMs, by }),
      },
      logContacts: { recipients, sentAtMs, confirmedBy: 'extension' },
    };
  }
  const named = skipped.length ? ` ${teamsSkippedWords(skipped)}. Call ${skipped.length === 1 ? 'that family' : 'those families'}.` : '';
  return {
    update: {
      state: outcome, unknownFromLease: false,
      reason: `${cleanReason || 'The extension could not see whether TEAMS sent it. Check TEAMS.'}${named}`.slice(0, 1500),
      ...(skipped.length ? { skippedStudents: skipped } : {}),
      history: withHistory(job, { state: outcome, atMs: nowMs, by, reason: cleanReason }),
    },
    logContacts: null,
  };
};

const familiesWord = (count) => `${count} famil${count === 1 ? 'y' : 'ies'}`;

/**
 * Why "Send again" could email a family twice, or null. An `unknown` job may
 * already have gone; a failed or cancelled one is a repeat when a newer email
 * for the class already went to some of the same students. `classJobs` are
 * the class's other jobs (views or stored). The screen shows this in a
 * confirm, and the server refuses Send again without `acknowledged`.
 */
export const teamsNoticeRequeueWarning = (job, classJobs = []) => {
  if (job?.state === 'unknown') {
    return `If TEAMS already sent it, these ${familiesWord((job.students || []).length)} get it twice.`;
  }
  if (!['failed', 'cancelled'].includes(job?.state)) return null;
  const mine = new Set(studentIdsOf(job));
  const since = Number(job.queuedAtMs || 0);
  const newer = (classJobs || []).filter((other) => other && other.id !== job.id && other.state === 'sent' && Number(other.sentAtMs || 0) > since);
  const twice = new Set(newer.flatMap((other) => (other.recipients || []).filter((id) => mine.has(id))));
  if (!twice.size) return null;
  return `A newer message for this class already went to ${twice.size} of these families. Sending this one again emails ${twice.size === 1 ? 'that family' : 'them'} a second time.`;
};

/**
 * The teacher decides: cancel a job not yet sending, send again a failed,
 * cancelled or unknown one, or record that an unknown one did go (which writes
 * Parent Contacts for every approved student, as the teacher checked TEAMS).
 * Send again that could repeat an email (teamsNoticeRequeueWarning) needs
 * `acknowledged`: the teacher saw the warning and confirmed.
 */
export const teacherTeamsNoticeAction = (stored, { action, nowMs, by, acknowledged = false, classJobs = [] }) => {
  const job = effectiveTeamsNotice(stored, nowMs);
  const entry = (state, reason) => withHistory(job, { state, atMs: nowMs, by, ...(reason ? { reason } : {}) });
  if (action === 'cancel') {
    if (!['queued', 'claimed'].includes(job.state)) refuse(job.state === 'sending' ? 'It is being sent right now.' : `An email that is ${job.state} cannot be cancelled.`);
    return { update: { state: 'cancelled', attempt: null, reason: 'Cancelled by the teacher', history: entry('cancelled', 'teacher') }, logContacts: null };
  }
  if (action === 'requeue') {
    if (!['failed', 'cancelled', 'unknown'].includes(job.state)) refuse(`An email that is ${job.state} cannot be sent again.`);
    const warning = teamsNoticeRequeueWarning(job, (classJobs || []).map((other) => effectiveTeamsNotice(other, nowMs)));
    if (warning && acknowledged !== true) refuse(`${warning} Confirm Send again to send it anyway.`);
    // A student deleted since (studentSharedRecordScrub.js) is a placeholder: never sent to.
    const deletedCount = (job.students || []).filter((student) => student?.deletedStudent === true).length;
    if (deletedCount && deletedCount === (job.students || []).length) refuse('Every student in this email was deleted. There is no one to send it to.');
    return {
      update: {
        ...(deletedCount ? { students: job.students.filter((student) => student?.deletedStudent !== true) } : {}),
        state: 'queued', attempt: null, reason: null, unknownFromLease: false, queuedAtMs: nowMs, queuedByEmail: by,
        history: entry('queued', warning ? 'teacher, after the repeat warning' : 'teacher'),
      },
      logContacts: null,
    };
  }
  if (action === 'markSent') {
    if (job.state !== 'unknown') refuse('Only an email that may have been sent can be marked as sent.');
    // The contact is dated when Send was pressed, not when the teacher checked TEAMS.
    const sentAtMs = Number(job.attempt?.sendingAtMs) || nowMs;
    // Students the extension skipped before Send (not on TEAMS's roster, no
    // parent email) were never selected: no record for them.
    const skippedIds = new Set((job.skippedStudents || []).map((entry) => entry.studentId));
    const reached = (job.students || []).filter((student) => !skippedIds.has(student.studentId) && student?.deletedStudent !== true);
    return {
      update: {
        state: 'sent', reason: 'Marked as sent by the teacher', sentAtMs, unknownFromLease: false,
        confirmation: { selectedAtSend: [], sentTo: null, familyCount: null, note: 'Teacher checked TEAMS', confirmedBy: 'teacher', reportedAtMs: nowMs },
        recipients: reached.map((student) => student.studentId),
        unexpectedDistrictIds: [],
        notSentStudentIds: skippedIds.size ? studentIdsOf(job).filter((id) => skippedIds.has(id)) : [],
        history: entry('sent', 'teacher'),
      },
      logContacts: { recipients: reached, sentAtMs, confirmedBy: 'teacher' },
    };
  }
  return refuse('Choose cancel, requeue or markSent.', 'invalid-argument');
};

/* ------------------------------------------------------------ Parent Contacts */

/** One record per student: the job's id and the student's place in it, so a replay writes the same document. */
export const teamsNoticeContactId = (jobId, index) => `teamsNotice_${text(jobId)}_${Number(index)}`;

const shortTime = (iso, timeZone = 'America/Chicago') => {
  const ms = Date.parse(text(iso));
  if (!Number.isFinite(ms)) return '';
  return new Intl.DateTimeFormat('en-US', { timeZone, weekday: 'short', month: 'numeric', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(new Date(ms));
};

/**
 * The Parent Contacts records a sent job leaves: [{ id, record }], one per
 * recipient, with the fields a teacher's own record has
 * (parentContactStore.recordParentContact), so the list, its export and the
 * principal report read it as any other, plus what the email was.
 * `createdAtServer` is added by the caller (a server timestamp).
 */
export const parentContactsForTeamsNotice = (job, { recipients = [], sentAtMs, confirmedBy = 'extension', nowMs }) => {
  const teacher = text(job.teacherOfRecord).toLowerCase();
  const failure = job.kind !== 'classWide';
  // TEAMS's own subject (read back before Send) when the teacher left MathMaster's empty.
  const subject = text(job.subject) || text(job.teamsSubject) || 'TEAMS\'s own subject';
  const how = failure ? 'Sent through TEAMS with the student\'s grade attached' : 'Sent through TEAMS to every family in the class (no grade attached)';
  const confirmed = confirmedBy === 'teacher' ? ' (the teacher confirmed it in TEAMS)' : '';
  const index = new Map((job.students || []).map((student, place) => [student.studentId, place]));
  return (recipients || []).filter((student) => index.has(student.studentId)).map((student) => {
    const average = isNumber(student.average) ? student.average : null;
    const read = shortTime(student.readAt);
    const averageLine = failure && average !== null ? ` TEAMS average ${average}${read ? ` (read ${read})` : ''}.` : '';
    return {
      id: teamsNoticeContactId(job.id, index.get(student.studentId)),
      record: {
        schemaVersion: 1,
        studentId: text(student.studentId),
        studentName: text(student.name),
        classId: text(job.classId) || null,
        classPeriod: text(job.classPeriod) || null,
        occurredAt: new Date(sentAtMs).toISOString(),
        method: 'email',
        category: PARENT_CONTACT_CATEGORY[failure ? 'failure' : 'classWide'],
        notes: `${how}${confirmed}.${averageLine} Subject: ${subject}\n\n${String(job.body || '')}`.slice(0, 2000),
        outcome: `${failure ? 'Failure notice' : 'Class message'} sent through TEAMS`,
        followUpDate: null,
        recordType: 'contact',
        parentContactId: null,
        createdByEmail: teacher,
        originTeacherEmail: teacher,
        originClassId: text(job.classId) || null,
        authorizedTeacherEmails: [teacher],
        createdAt: new Date(nowMs).toISOString(),
        source: 'teamsNotice',
        noticeJobId: text(job.id),
        noticeKind: failure ? 'failure' : 'classWide',
        teamsAverage: average,
        teamsReadAt: text(student.readAt) || null,
        emailSubject: subject,
        emailBody: String(job.body || '').slice(0, TEAMS_NOTICE_LIMITS.bodyMax),
      },
    };
  });
};

/* ------------------------------------------------------------ what the screen sees */

/** A job as the teacher's screen needs it: no lease internals, no district IDs. */
export const teamsNoticeView = (stored, nowMs) => {
  const job = effectiveTeamsNotice(stored, nowMs);
  return {
    id: job.id,
    batchId: job.batchId || job.id,
    kind: job.kind,
    classId: job.classId,
    classLabel: job.classLabel || '',
    sectionRef: job.sectionRef || '',
    students: (job.students || []).map((student) => ({ studentId: student.studentId, name: student.name, average: isNumber(student.average) ? student.average : null })),
    subject: job.subject || job.teamsSubject || '',
    state: job.state,
    reason: job.reason || null,
    queuedAtMs: job.queuedAtMs || null,
    sentAtMs: job.sentAtMs || null,
    recipients: job.recipients || [],
    notSentStudentIds: job.notSentStudentIds || [],
    // Who TEAMS could not email, by name and why: the teacher calls them.
    skippedStudents: (job.skippedStudents || []).map(({ studentId, name, why }) => ({ studentId, name, why })),
    unexpectedCount: (job.unexpectedDistrictIds || []).length,
  };
};

const contactTime = (value) => (typeof value === 'number' ? value : Date.parse(text(value)) || 0);

/**
 * Is this Parent Contacts record a failure notice? This feature's own records
 * (category failingGrade, source teamsNotice), and the ones logged by hand for
 * the owner's sends of 2026-12-04 (86 of them: category academics, outcome
 * "Failure notice sent", source teamsFailureNotice). The screen
 * (teamsNoticeModel.js) uses this same test.
 */
export const isFailureNoticeContact = (contact) => {
  if (!contact || typeof contact !== 'object') return false;
  if (contact.recordType && contact.recordType !== 'contact') return false;
  if (contact.category === 'failingGrade') return true;
  if (contact.source === 'teamsFailureNotice') return true;
  if (contact.source === 'teamsNotice' && contact.noticeKind !== 'classWide') return true;
  return contact.category === 'academics' && /failure notice/i.test(`${text(contact.outcome)} ${text(contact.notes)}`);
};

/** Failure notices in Parent Contacts within the window: { [studentId]: atMs }. */
export const recentFailureNoticeContacts = (contacts = [], nowMs, days = TEAMS_NOTICE_LIMITS.recentNoticeDays) => {
  const since = nowMs - days * 24 * 60 * 60 * 1000;
  const recent = {};
  (contacts || []).forEach((contact) => {
    if (!isFailureNoticeContact(contact)) return;
    const id = text(contact.studentId);
    const atMs = contactTime(contact.occurredAt);
    if (id && atMs >= since) recent[id] = Math.max(recent[id] || 0, atMs);
  });
  return recent;
};

/**
 * Students who already got a failure notice within the window, from the
 * class's jobs (sent, or possibly sent) and from Parent Contacts (`contacts`:
 * the students' records, hand-logged ones included): { [studentId]: atMs }.
 */
export const recentTeamsNotices = (jobs = [], nowMs, days = TEAMS_NOTICE_LIMITS.recentNoticeDays, contacts = []) => {
  const since = nowMs - days * 24 * 60 * 60 * 1000;
  const recent = recentFailureNoticeContacts(contacts, nowMs, days);
  (jobs || []).map((job) => effectiveTeamsNotice(job, nowMs)).forEach((job) => {
    if (job.kind === 'classWide') return;
    const sent = job.state === 'sent' ? (job.recipients || []) : ['sending', 'unknown'].includes(job.state) ? studentIdsOf(job) : [];
    const atMs = Number(job.sentAtMs || job.attempt?.sendingAtMs || job.queuedAtMs || 0);
    if (atMs < since) return;
    sent.forEach((id) => { recent[id] = Math.max(recent[id] || 0, atMs); });
  });
  return recent;
};
