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
// THE SWITCH is the family messages' own (disciplineStatus/familyMessaging:
// off / test / live, set by the root administrator; owner 2026-12-04, plan
// Q1). In test mode only students on the test list are sent to.

import { normalizeMessagingSettings } from './familyMessages.mjs';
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

/** The switch's mode: 'off', 'test' or 'live' (anything unknown is off). */
export const teamsNoticeMode = (settings) => normalizeMessagingSettings(settings).mode;

/** May a TEAMS email to this student's family go out under the switch? */
export const teamsNoticeGate = (settings, sis) => {
  const { mode, testDistrictIds } = normalizeMessagingSettings(settings);
  if (mode === 'off') return { allowed: false, reason: 'Sending to families is turned off in MathMaster.' };
  if (!isValidDistrictStudentId(sis)) return { allowed: false, reason: 'No district ID on file, so TEAMS cannot find the student.' };
  if (mode === 'test' && !testDistrictIds.some((id) => sameDistrictStudentId(id, sis))) {
    return { allowed: false, reason: 'Test mode: only the test students can be sent to.' };
  }
  return { allowed: true, mode };
};

/* ------------------------------------------------------------ the text */

// The built-in text, until a teacher saves their own. It names no course (the
// owner teaches more than one) and says what TEAMS adds: TEAMS ends each
// parent's email with a link to that student's own progress report, their
// current TEAMS grade assignment by assignment (seen on a real send,
// 2026-12-04; docs/plans/2026-12-04-teams-email-parents-map.md).
export const DEFAULT_TEAMS_NOTICE_TEXT = Object.freeze({
  failure: Object.freeze({
    subject: 'Your child\'s grade in my class is below 70',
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
    subject: 'A note for families',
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
  if (own && text(own.subject) && text(own.body)) return { subject: String(own.subject), body: String(own.body), saved: true };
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
 * `roster` = [{ name, sis }].
 */
export const normalizeTeamsNoticeText = ({ subject, body } = {}, { roster = [] } = {}) => {
  const cleanSubject = String(subject ?? '').replace(/\s+/g, ' ').trim();
  const cleanBody = String(body ?? '').replace(/\r\n?/g, '\n').replace(/[ \t]+$/gm, '').trim();
  if (!cleanSubject) refuse('Write a subject.', 'invalid-argument');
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
 * Returns { jobs: [{ sectionRef, students }], testModeSkipped: [studentId] }
 * or throws a TeamsNoticeError the teacher can read.
 */
export const planTeamsNoticeQueue = ({ kind, approvedStudentIds = [], candidates, settings, activeJobs = [], familyCount }) => {
  if (!TEAMS_NOTICE_KINDS.includes(kind)) refuse('Choose a failure notice or a class-wide message.', 'invalid-argument');
  const { mode } = normalizeMessagingSettings(settings);
  if (mode === 'off') refuse('Sending to families is turned off in MathMaster. The root administrator turns it on.');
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
  const testModeSkipped = [];
  const sending = [];
  wanted.forEach((id) => {
    const student = byId.get(id);
    if (teamsNoticeGate(settings, student.sis).allowed) sending.push(student);
    else testModeSkipped.push(id);
  });
  if (!sending.length) refuse('Test mode: none of the ticked students is a test student, so nothing was sent.');
  if (Number(familyCount) !== sending.length) {
    refuse(`You confirmed ${Number(familyCount) || 0} famil${Number(familyCount) === 1 ? 'y' : 'ies'}, but ${sending.length} would be sent to. Look again before sending.`);
  }
  const bySection = new Map();
  sending.forEach((student) => {
    if (!bySection.has(student.sectionRef)) bySection.set(student.sectionRef, []);
    bySection.get(student.sectionRef).push(student);
  });
  return { mode, jobs: [...bySection].map(([sectionRef, students]) => ({ sectionRef, students })), testModeSkipped };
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

const REPORTS = Object.freeze({
  sent: ['sending', 'unknown'],
  unknown: ['sending'],
  failed: ['claimed', 'sending', 'unknown'],
});

const districtList = (value) => [...new Set((Array.isArray(value) ? value : []).map(text).filter(isValidDistrictStudentId))].slice(0, 200);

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
  if (outcome === 'failed' && !cleanReason) refuse('Say why it failed.', 'invalid-argument');
  if (outcome === 'sent') {
    const selectedAtSend = districtList(confirmation?.selectedAtSend);
    const sentTo = Array.isArray(confirmation?.sentTo) ? districtList(confirmation.sentTo) : null;
    if (!selectedAtSend.length) refuse('A sent report must say which students TEAMS had selected at Send.', 'invalid-argument');
    const { recipients, unexpected, notSent } = teamsNoticeRecipients(job, { selectedAtSend, sentTo });
    if (!recipients.length) refuse('TEAMS sent to none of the approved students. Report failed or unknown.', 'invalid-argument');
    const familyCount = Number.isFinite(Number(confirmation?.familyCount)) && confirmation?.familyCount !== null && confirmation?.familyCount !== undefined
      ? Math.max(0, Math.min(500, Math.floor(Number(confirmation.familyCount)))) : null;
    const warnings = [
      unexpected.length ? `TEAMS also emailed ${unexpected.length} famil${unexpected.length === 1 ? 'y' : 'ies'} you did not choose (district ID ${unexpected.join(', ')}). Record that contact yourself.` : '',
      notSent.length ? `${notSent.length} approved student${notSent.length === 1 ? ' was' : 's were'} not sent to.` : '',
    ].filter(Boolean).join(' ');
    return {
      update: {
        state: 'sent', sentAtMs: nowMs, unknownFromLease: false,
        reason: warnings || null,
        confirmation: { selectedAtSend, sentTo, familyCount, note: text(confirmation?.note).slice(0, 200), confirmedBy: 'extension' },
        recipients: recipients.map((student) => student.studentId),
        unexpectedDistrictIds: unexpected,
        notSentStudentIds: notSent.map((student) => student.studentId),
        history: withHistory(job, { state: 'sent', atMs: nowMs, by }),
      },
      logContacts: { recipients, sentAtMs: nowMs, confirmedBy: 'extension' },
    };
  }
  return {
    update: {
      state: outcome, unknownFromLease: false,
      reason: cleanReason || 'The extension could not see whether TEAMS sent it. Check TEAMS.',
      history: withHistory(job, { state: outcome, atMs: nowMs, by, reason: cleanReason }),
    },
    logContacts: null,
  };
};

/**
 * The teacher decides: cancel a job not yet sending, send again a failed,
 * cancelled or unknown one, or record that an unknown one did go (which writes
 * Parent Contacts for every approved student, as the teacher checked TEAMS).
 */
export const teacherTeamsNoticeAction = (stored, { action, nowMs, by }) => {
  const job = effectiveTeamsNotice(stored, nowMs);
  const entry = (state, reason) => withHistory(job, { state, atMs: nowMs, by, ...(reason ? { reason } : {}) });
  if (action === 'cancel') {
    if (!['queued', 'claimed'].includes(job.state)) refuse(job.state === 'sending' ? 'It is being sent right now.' : `An email that is ${job.state} cannot be cancelled.`);
    return { update: { state: 'cancelled', attempt: null, reason: 'Cancelled by the teacher', history: entry('cancelled', 'teacher') }, logContacts: null };
  }
  if (action === 'requeue') {
    if (!['failed', 'cancelled', 'unknown'].includes(job.state)) refuse(`An email that is ${job.state} cannot be sent again.`);
    return { update: { state: 'queued', attempt: null, reason: null, unknownFromLease: false, queuedAtMs: nowMs, queuedByEmail: by, history: entry('queued', 'teacher') }, logContacts: null };
  }
  if (action === 'markSent') {
    if (job.state !== 'unknown') refuse('Only an email that may have been sent can be marked as sent.');
    return {
      update: {
        state: 'sent', reason: 'Marked as sent by the teacher', sentAtMs: nowMs, unknownFromLease: false,
        confirmation: { selectedAtSend: [], sentTo: null, familyCount: null, note: 'Teacher checked TEAMS', confirmedBy: 'teacher' },
        recipients: studentIdsOf(job), unexpectedDistrictIds: [], notSentStudentIds: [],
        history: entry('sent', 'teacher'),
      },
      logContacts: { recipients: job.students || [], sentAtMs: nowMs, confirmedBy: 'teacher' },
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
  const test = job.mode === 'test';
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
        notes: `${test ? 'TEST EMAIL. ' : ''}${how}${confirmed}.${averageLine} Subject: ${text(job.subject)}\n\n${String(job.body || '')}`.slice(0, 2000),
        outcome: `${failure ? 'Failure notice' : 'Class message'} sent through TEAMS${test ? ' (test mode)' : ''}`,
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
        emailSubject: text(job.subject),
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
    subject: job.subject || '',
    mode: job.mode || 'live',
    state: job.state,
    reason: job.reason || null,
    queuedAtMs: job.queuedAtMs || null,
    sentAtMs: job.sentAtMs || null,
    recipients: job.recipients || [],
    notSentStudentIds: job.notSentStudentIds || [],
    unexpectedCount: (job.unexpectedDistrictIds || []).length,
  };
};

/**
 * Students who already got a failure notice within the window, from the
 * class's jobs (sent, or possibly sent): { [studentId]: sentAtMs }.
 */
export const recentTeamsNotices = (jobs = [], nowMs, days = TEAMS_NOTICE_LIMITS.recentNoticeDays) => {
  const since = nowMs - days * 24 * 60 * 60 * 1000;
  const recent = {};
  (jobs || []).map((job) => effectiveTeamsNotice(job, nowMs)).forEach((job) => {
    if (job.kind === 'classWide') return;
    const sent = job.state === 'sent' ? (job.recipients || []) : ['sending', 'unknown'].includes(job.state) ? studentIdsOf(job) : [];
    const atMs = Number(job.sentAtMs || job.attempt?.sendingAtMs || job.queuedAtMs || 0);
    if (atMs < since) return;
    sent.forEach((id) => { recent[id] = Math.max(recent[id] || 0, atMs); });
  });
  return recent;
};
