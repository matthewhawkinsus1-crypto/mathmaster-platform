// The pure rules of failure notices through TEAMS (functions/shared/teamsNotices.mjs):
// who is failing, the switch, the text, the queue plan, every state change,
// and the Parent Contacts records. Plan: docs/plans/2026-12-04-teams-failure-notices.md.

import assert from 'node:assert/strict';
import test from 'node:test';
import { LOW_GRADE_BELOW } from '../../functions/shared/myTeamsGrades.mjs';
import {
  claimTeamsNotice, effectiveTeamsNotice, FAILING_BELOW, isFailureNoticeContact, normalizeTeamsNoticeText, parentContactsForTeamsNotice, planTeamsNoticeQueue,
  recentTeamsNotices, releaseTeamsNotice, reportTeamsNotice, startTeamsNoticeSend, teacherTeamsNoticeAction, TEAMS_NOTICE_LIMITS,
  teamsNoticeCandidates, teamsNoticeContactId, teamsNoticeDefaultText, teamsNoticeGate, teamsNoticeMode, teamsNoticeRecipients, teamsNoticeRequeueWarning,
  teamsNoticeView, validateTeamsNoticeSwitch,
} from '../../functions/shared/teamsNotices.mjs';

const T0 = Date.parse('2026-12-04T15:00:00Z');
// TEAMS notices' own switch (disciplineStatus/teamsNotices): off or on.
const LIVE = { mode: 'on' };
const roster = [
  { studentId: 'a', name: 'Ada Lovelace', sis: '1500101' },
  { studentId: 'b', name: 'Ben Ortiz', sis: '1500102' },
  { studentId: 'c', name: 'Cal Reyes', sis: '1500103' },
];
const copy = (students, extra = {}) => ({ version: 1, sectionRef: 'S1', readAt: '2026-12-04T14:00:00Z', averagesRead: true, columns: [], students, ...extra });

test('failing is below 70, the same number as the student\'s TEAMS card', () => {
  assert.equal(FAILING_BELOW, 70);
  assert.equal(FAILING_BELOW, LOW_GRADE_BELOW);
});

test('candidates: below 70 only, exactly 70 is not failing, codes and blanks are not averages', () => {
  const { students, skipped } = teamsNoticeCandidates({
    roster,
    copies: [{ sectionRef: 'S1', copy: copy([{ sis: '1500101', average: 69.5 }, { sis: '1500102', average: 70 }, { sis: '1500103', average: 'NG' }]) }],
  });
  assert.deepEqual(students.map((s) => [s.studentId, s.average, s.sectionRef]), [['a', 69.5, 'S1']]);
  assert.deepEqual(skipped, [{ studentId: 'c', name: 'Cal Reyes', why: 'noAverage' }]);
});

test('candidates: a district ID two students share, or one in two sections, is not guessed', () => {
  const shared = teamsNoticeCandidates({
    roster: [...roster, { studentId: 'a2', name: 'Ada Twin', sis: '01500101' }],
    copies: [{ sectionRef: 'S1', copy: copy([{ sis: '1500101', average: 50 }]) }],
  });
  assert.deepEqual(shared.students, []);
  assert.deepEqual(shared.skipped.filter((s) => s.why === 'sharedDistrictId').map((s) => s.studentId), ['a', 'a2']);
  const twice = teamsNoticeCandidates({
    roster: [roster[0]],
    copies: [{ sectionRef: 'S1', copy: copy([{ sis: '1500101', average: 50 }]) }, { sectionRef: 'S2', copy: copy([{ sis: '1500101', average: 50 }]) }],
  });
  assert.deepEqual(twice.skipped.map((s) => s.why), ['severalTeamsRows']);
});

test('candidates: leading zeros are the same student; a hidden Avg column lists nobody', () => {
  const zeros = teamsNoticeCandidates({ roster: [roster[0]], copies: [{ sectionRef: 'S1', copy: copy([{ sis: '001500101', average: 40 }]) }] });
  assert.equal(zeros.students[0].studentId, 'a');
  const hidden = teamsNoticeCandidates({ roster: [roster[0]], copies: [{ sectionRef: 'S1', copy: copy([{ sis: '1500101', average: 40 }], { averagesRead: false }) }] });
  assert.deepEqual(hidden.students, []);
  assert.equal(hidden.averagesRead, false);
  const none = teamsNoticeCandidates({ roster: [roster[0]], copies: [] });
  assert.deepEqual(none.skipped.map((s) => s.why), ['notRead']);
});

test('the switch: its own, off or on; missing or anything unknown is off; no test mode', () => {
  assert.equal(teamsNoticeMode(undefined), 'off');
  assert.equal(teamsNoticeMode({}), 'off', 'the document does not exist in production: off');
  assert.equal(teamsNoticeGate({}, '1500101').allowed, false);
  assert.match(teamsNoticeGate({}, '1500101').reason, /turned off/);
  // SchoolStatus's values do not turn TEAMS notices on: they are different switches.
  for (const mode of ['live', 'test', 'loud', 'ON', true]) assert.equal(teamsNoticeMode({ mode, testDistrictIds: ['1500101'] }), 'off', String(mode));
  assert.equal(teamsNoticeGate({ mode: 'test', testDistrictIds: ['1500101'] }, '1500101').allowed, false, 'no test mode');
  assert.equal(teamsNoticeGate(LIVE, '').allowed, false);
  assert.deepEqual(teamsNoticeGate(LIVE, '1500102'), { allowed: true, mode: 'on' });
  assert.deepEqual(validateTeamsNoticeSwitch({ mode: 'on' }), { mode: 'on' });
  assert.throws(() => validateTeamsNoticeSwitch({ mode: 'test' }), /off or on/);
  assert.throws(() => validateTeamsNoticeSwitch({ mode: 'live' }), /off or on/);
});

test('the text: trimmed, limited, plain, and naming nobody in the class', () => {
  assert.deepEqual(normalizeTeamsNoticeText({ subject: ' A  B ', body: 'Hi \r\nthere\r\n' }), { subject: 'A B', body: 'Hi\nthere' });
  // An empty subject keeps TEAMS's own (the owner kept it on every real send).
  assert.deepEqual(normalizeTeamsNoticeText({ subject: '  ', body: 'x' }), { subject: '', body: 'x' });
  assert.throws(() => normalizeTeamsNoticeText({ subject: '', body: ' ' }), /Write the message/);
  assert.throws(() => normalizeTeamsNoticeText({ subject: 'x', body: 'y'.repeat(TEAMS_NOTICE_LIMITS.bodyMax + 1) }), /at most 4000/);
  assert.throws(() => normalizeTeamsNoticeText({ subject: 'x', body: 'bell\u0007' }), /not text/);
  assert.throws(() => normalizeTeamsNoticeText({ subject: 'x', body: 'About ada LOVELACE.' }, { roster }), /names a student/);
  assert.throws(() => normalizeTeamsNoticeText({ subject: 'x', body: 'ID 001500102' }, { roster }), /names a student/);
  // A first name alone, or a number that only contains an ID's digits, is not a student.
  assert.doesNotThrow(() => normalizeTeamsNoticeText({ subject: 'x', body: 'Ada, Ben: 15001019 points' }, { roster }));
});

test('the default text: the teacher\'s saved one, else the built-in one signed with their name', () => {
  assert.equal(teamsNoticeDefaultText('failure', null, 'Mr. Hawkins').body.split('\n').at(-1), 'Mr. Hawkins');
  // TEAMS ends each email with a link to that student's progress report (a real send, 2026-12-04).
  assert.match(teamsNoticeDefaultText('failure').body, /A link to their TEAMS progress report, with their current grade assignment by assignment, is at the end of this email\./);
  assert.doesNotMatch(`${teamsNoticeDefaultText('failure').subject} ${teamsNoticeDefaultText('failure').body}`, /Algebra/, 'no course named: the owner teaches more than one');
  assert.doesNotMatch(teamsNoticeDefaultText('failure').body, /\d{2}%|\bscore\b/, 'no grade in the text');
  assert.deepEqual(teamsNoticeDefaultText('failure', { failure: { subject: 'S', body: 'B' } }), { subject: 'S', body: 'B', saved: true });
  // The built-in subject is empty: TEAMS's own subject stays unless the teacher writes one.
  assert.equal(teamsNoticeDefaultText('failure').subject, '');
  assert.equal(teamsNoticeDefaultText('classWide').subject, '');
  assert.deepEqual(teamsNoticeDefaultText('failure', { failure: { subject: '', body: 'B' } }), { subject: '', body: 'B', saved: true });
  assert.equal(teamsNoticeDefaultText('classWide', { failure: { subject: 'S', body: 'B' } }).saved, false);
});

const candidates = {
  students: [
    { studentId: 'a', name: 'Ada', sis: '1500101', sectionRef: 'S1', average: 60 },
    { studentId: 'c', name: 'Cal', sis: '1500103', sectionRef: 'S2', average: 50 },
  ],
};

test('plan: one job per section, in the order ticked; the confirmed count must match', () => {
  const plan = planTeamsNoticeQueue({ kind: 'failure', approvedStudentIds: ['a', 'c', 'a'], candidates, settings: LIVE, familyCount: 2 });
  assert.deepEqual(plan.jobs.map((job) => [job.sectionRef, job.students.map((s) => s.studentId)]), [['S1', ['a']], ['S2', ['c']]]);
  assert.throws(() => planTeamsNoticeQueue({ kind: 'failure', approvedStudentIds: ['a', 'c'], candidates, settings: LIVE, familyCount: 3 }), /confirmed 3 families, but 2/);
});

test('plan: refuses off (SchoolStatus\'s live too), nobody ticked, a student no longer listed, an active job', () => {
  const base = { kind: 'failure', candidates, settings: LIVE, familyCount: 1 };
  assert.throws(() => planTeamsNoticeQueue({ ...base, settings: {}, approvedStudentIds: ['a'] }), /turned off/);
  assert.throws(() => planTeamsNoticeQueue({ ...base, settings: { mode: 'live' }, approvedStudentIds: ['a'] }), /turned off/);
  assert.throws(() => planTeamsNoticeQueue({ ...base, approvedStudentIds: [] }), /Tick at least one/);
  assert.throws(() => planTeamsNoticeQueue({ ...base, approvedStudentIds: ['b'] }), /no longer below 70/);
  assert.throws(() => planTeamsNoticeQueue({ ...base, approvedStudentIds: ['a'], activeJobs: [{ state: 'queued' }] }), /still being sent/);
  assert.throws(() => planTeamsNoticeQueue({ ...base, approvedStudentIds: ['a'], activeJobs: [{ state: 'unknown' }] }), /check TEAMS first/);
  assert.equal(planTeamsNoticeQueue({ ...base, approvedStudentIds: ['a'] }).mode, 'on');
  assert.ok(!('testModeSkipped' in planTeamsNoticeQueue({ ...base, approvedStudentIds: ['a'] })), 'no test mode');
  assert.throws(() => planTeamsNoticeQueue({ ...base, kind: 'other', approvedStudentIds: ['a'] }), /Choose a failure notice/);
});

const job = (extra = {}) => ({
  id: 'j1', kind: 'failure', teacherOfRecord: 't@x.org', classId: 'k', classLabel: 'Algebra I', classPeriod: 'Period 3', sectionRef: 'S1',
  students: [{ studentId: 'a', name: 'Ada Lovelace', sis: '1500101', average: 60, readAt: '2026-12-04T14:00:00Z' }, { studentId: 'c', name: 'Cal Reyes', sis: '1500103', average: 50, readAt: null }],
  attachGrade: true, subject: 'S', body: 'B', mode: 'on', state: 'queued', queuedAtMs: T0, history: [], ...extra,
});
const current = (extra = {}) => ({ settings: LIVE, callerEmail: 'T@x.org', teacherOfRecord: 't@x.org', onRoster: ['a', 'c'], districtIdOf: { a: '1500101', c: '01500103' }, ...extra });
const claimed = () => {
  const { update } = claimTeamsNotice(job(), { runnerId: 'ext-1', attemptId: 'att-00001', nowMs: T0 + 1000, current: current() });
  return { ...job(), ...update };
};
const sending = () => ({ ...claimed(), ...startTeamsNoticeSend(claimed(), { attemptId: 'att-00001', nowMs: T0 + 2000 }) });

test('claim: hands out district IDs and the text only, with a lease', () => {
  const { update, handout } = claimTeamsNotice(job(), { runnerId: 'ext-1', attemptId: 'att-00001', nowMs: T0 + 1000, current: current() });
  assert.equal(update.state, 'claimed');
  assert.equal(update.attempt.leaseUntilMs, T0 + 1000 + TEAMS_NOTICE_LIMITS.claimLeaseMs);
  assert.deepEqual(handout.districtIds, ['1500101', '1500103']);
  assert.equal(handout.attachGrade, true);
  assert.ok(!JSON.stringify(handout).includes('Lovelace'));
});

test('claim: another teacher gets nothing; a changed teacher, a student gone, or too old cancels; the switch holds', () => {
  const run = (extra, stored = job()) => claimTeamsNotice(stored, { runnerId: 'ext-1', attemptId: 'att-00001', nowMs: T0 + 1000, current: current(extra) });
  assert.deepEqual(run({ callerEmail: 'other@x.org' }), { update: null, handout: null });
  assert.equal(run({ teacherOfRecord: 'new@x.org' }).update.state, 'cancelled');
  assert.match(run({ onRoster: ['a'] }).update.reason, /1 student is no longer in this class/);
  assert.match(run({ districtIdOf: { a: '1500101', c: '1500999' } }).update.reason, /district ID changed/);
  assert.equal(run({}, job({ queuedAtMs: T0 - TEAMS_NOTICE_LIMITS.queuedExpiryMs - 2000 })).update.state, 'cancelled');
  const held = run({ settings: {} });
  assert.equal(held.update, null, 'switched off after queueing: held, not lost');
  assert.match(held.held, /turned off/);
  assert.equal(run({}, job({ state: 'sending' })).handout, null);
});

test('start: only the attempt holding a live claim; release only before start', () => {
  assert.throws(() => startTeamsNoticeSend(claimed(), { attemptId: 'att-other1', nowMs: T0 + 2000 }), /no longer yours/);
  assert.throws(() => startTeamsNoticeSend(claimed(), { attemptId: 'att-00001', nowMs: T0 + 1000 + TEAMS_NOTICE_LIMITS.claimLeaseMs + 1 }), /no longer yours/);
  assert.equal(sending().state, 'sending');
  // A second start (a retried call) cannot renew the lease of a job already sending.
  assert.throws(() => startTeamsNoticeSend(sending(), { attemptId: 'att-00001', nowMs: T0 + 2500 }), /the email is sending/);
  assert.equal(releaseTeamsNotice(sending(), { attemptId: 'att-00001', nowMs: T0 + 3000 }), null, 'a started job is never given back');
  assert.equal(releaseTeamsNotice(claimed(), { attemptId: 'att-00001', nowMs: T0 + 3000 }).state, 'queued');
});

test('a lapsed claim is queued again; a lapsed send is unknown, never queued', () => {
  assert.equal(effectiveTeamsNotice(claimed(), T0 + 1000 + TEAMS_NOTICE_LIMITS.claimLeaseMs + 1).state, 'queued');
  const lapsed = effectiveTeamsNotice(sending(), T0 + 2000 + TEAMS_NOTICE_LIMITS.sendingLeaseMs + 1);
  assert.equal(lapsed.state, 'unknown');
  assert.equal(lapsed.unknownFromLease, true);
  assert.equal(claimTeamsNotice(sending(), { runnerId: 'ext-2', attemptId: 'att-00002', nowMs: T0 + 10 * 60 * 1000, current: current() }).handout, null);
});

test('report: sent writes records for recipients only; failed needs a reason; the state must allow it', () => {
  const sent = reportTeamsNotice(sending(), { attemptId: 'att-00001', outcome: 'sent', confirmation: { selectedAtSend: ['1500101', '1500103'], familyCount: 2 }, nowMs: T0 + 3000 });
  assert.equal(sent.update.state, 'sent');
  assert.deepEqual(sent.update.recipients, ['a', 'c']);
  assert.equal(sent.update.reason, null);
  assert.deepEqual(sent.logContacts.recipients.map((s) => s.studentId), ['a', 'c']);
  assert.throws(() => reportTeamsNotice(claimed(), { attemptId: 'att-00001', outcome: 'sent', confirmation: { selectedAtSend: ['1500101'] }, nowMs: T0 + 3000 }), /claimed cannot be reported sent/);
  assert.throws(() => reportTeamsNotice(claimed(), { attemptId: 'att-00001', outcome: 'failed', nowMs: T0 + 3000 }), /Say why/);
  // Failed means certainly not sent: only before start. Once sending, Send may have been pressed.
  assert.equal(reportTeamsNotice(claimed(), { attemptId: 'att-00001', outcome: 'failed', reason: 'TEAMS refused', nowMs: T0 + 3000 }).update.state, 'failed');
  assert.throws(() => reportTeamsNotice(sending(), { attemptId: 'att-00001', outcome: 'failed', reason: 'x', nowMs: T0 + 3000 }), /sending cannot be reported failed/);
  const unknownJob = { ...sending(), ...reportTeamsNotice(sending(), { attemptId: 'att-00001', outcome: 'unknown', reason: 'x', nowMs: T0 + 3000 }).update };
  assert.throws(() => reportTeamsNotice(unknownJob, { attemptId: 'att-00001', outcome: 'failed', reason: 'x', nowMs: T0 + 4000 }), /unknown cannot be reported failed/);
  assert.equal(reportTeamsNotice(sending(), { attemptId: 'att-00001', outcome: 'unknown', nowMs: T0 + 3000 }).logContacts, null);
  assert.throws(() => reportTeamsNotice(sending(), { attemptId: 'att-00001', outcome: 'maybe', nowMs: T0 + 3000 }), /Report sent, failed or unknown/);
  assert.throws(() => reportTeamsNotice(sending(), { attemptId: 'att-other1', outcome: 'unknown', nowMs: T0 + 3000 }), /no longer holds/);
});

test('sent: the contact is dated when Send was pressed, even when the report comes late', () => {
  const late = reportTeamsNotice(sending(), { attemptId: 'att-00001', outcome: 'sent', confirmation: { selectedAtSend: ['1500101', '1500103'] }, nowMs: T0 + 60 * 60 * 1000 });
  assert.equal(late.update.sentAtMs, T0 + 2000);
  assert.equal(late.logContacts.sentAtMs, T0 + 2000);
  assert.equal(late.update.confirmation.reportedAtMs, T0 + 60 * 60 * 1000);
});

test('sent with students TEAMS could not email: records for the rest only, the skipped named with why', () => {
  const sent = reportTeamsNotice(sending(), {
    attemptId: 'att-00001', outcome: 'sent', nowMs: T0 + 3000,
    confirmation: { selectedAtSend: ['1500101'], skipped: [{ sis: '01500103', why: 'noParentEmail' }], subject: 'From: Hawkins Course:15001/03 - ALG I' },
  });
  assert.deepEqual(sent.update.recipients, ['a']);
  assert.deepEqual(sent.logContacts.recipients.map((s) => s.studentId), ['a']);
  assert.deepEqual(sent.update.skippedStudents, [{ studentId: 'c', name: 'Cal Reyes', why: 'noParentEmail' }]);
  assert.equal(sent.update.reason, 'Not sent to 1 student: Cal Reyes (no parent email in TEAMS). Call that family.');
  assert.equal(sent.update.teamsSubject, 'From: Hawkins Course:15001/03 - ALG I');
  const view = teamsNoticeView({ ...sending(), ...sent.update }, T0 + 3000);
  assert.deepEqual(view.skippedStudents, [{ studentId: 'c', name: 'Cal Reyes', why: 'noParentEmail' }]);
  assert.ok(!JSON.stringify(view).includes('1500103'), 'the screen gets names, not district IDs');
  // Every chosen student skipped: failed, with names.
  const failed = reportTeamsNotice(claimed(), {
    attemptId: 'att-00001', outcome: 'failed', reason: 'TEAMS cannot email the family of any chosen student.', nowMs: T0 + 3000,
    confirmation: { skipped: [{ sis: '1500101', why: 'notOnRoster' }, { sis: '1500103', why: 'noParentEmail' }] },
  });
  assert.match(failed.update.reason, /Ada Lovelace \(not on TEAMS's roster\), Cal Reyes \(no parent email in TEAMS\)\. Call those families\.$/);
  // TEAMS's own subject goes into the Parent Contacts record when MathMaster had none.
  const [record] = parentContactsForTeamsNotice({ ...sending(), ...sent.update, subject: '' }, { ...sent.logContacts, nowMs: T0 + 3000 });
  assert.equal(record.record.emailSubject, 'From: Hawkins Course:15001/03 - ALG I');
  assert.match(record.record.notes, /Subject: From: Hawkins Course:15001\/03 - ALG I\n/);
});

test('recipients: TEAMS\'s own list wins; extras and misses are named', () => {
  const result = teamsNoticeRecipients(job(), { selectedAtSend: ['1500101', '1500103'], sentTo: ['01500101', '1500999'] });
  assert.deepEqual(result.recipients.map((s) => s.studentId), ['a']);
  assert.deepEqual(result.unexpected, ['1500999']);
  assert.deepEqual(result.notSent.map((s) => s.studentId), ['c']);
});

test('teacher: cancel before Send only; Send again from failed, cancelled or unknown; It was sent from unknown only', () => {
  assert.equal(teacherTeamsNoticeAction(job(), { action: 'cancel', nowMs: T0, by: 't' }).update.state, 'cancelled');
  assert.throws(() => teacherTeamsNoticeAction(sending(), { action: 'cancel', nowMs: T0 + 3000, by: 't' }), /being sent right now/);
  assert.throws(() => teacherTeamsNoticeAction(job({ state: 'sent' }), { action: 'requeue', nowMs: T0, by: 't' }), /sent cannot be sent again/);
  // Send again on an unknown job could email the same families twice: only after the confirm.
  assert.throws(() => teacherTeamsNoticeAction(job({ state: 'unknown' }), { action: 'requeue', nowMs: T0, by: 't' }), /If TEAMS already sent it, these 2 families get it twice\. Confirm Send again/);
  assert.equal(teacherTeamsNoticeAction(job({ state: 'unknown' }), { action: 'requeue', nowMs: T0, by: 't', acknowledged: true }).update.state, 'queued');
  assert.equal(teacherTeamsNoticeAction(job({ state: 'failed' }), { action: 'requeue', nowMs: T0, by: 't' }).update.state, 'queued', 'a failed one with no newer send needs no confirm');
  const marked = teacherTeamsNoticeAction(job({ state: 'unknown' }), { action: 'markSent', nowMs: T0 + 30 * 60 * 1000, by: 't' });
  assert.equal(marked.update.state, 'sent');
  assert.equal(marked.logContacts.confirmedBy, 'teacher');
  assert.equal(marked.logContacts.recipients.length, 2);
  // It was sent: dated when Send was pressed, not when the teacher checked TEAMS.
  const pressed = { ...sending(), state: 'unknown' };
  const late = teacherTeamsNoticeAction(pressed, { action: 'markSent', nowMs: T0 + 30 * 60 * 1000, by: 't' });
  assert.equal(late.logContacts.sentAtMs, T0 + 2000);
  assert.equal(late.update.sentAtMs, T0 + 2000);
  assert.equal(marked.logContacts.sentAtMs, T0 + 30 * 60 * 1000, 'no Send time on record: now');
  // Students skipped before Send were never emailed: It was sent writes none for them.
  const skipped = teacherTeamsNoticeAction({ ...pressed, skippedStudents: [{ studentId: 'c', name: 'Cal Reyes', why: 'notOnRoster' }] }, { action: 'markSent', nowMs: T0 + 5000, by: 't' });
  assert.deepEqual(skipped.logContacts.recipients.map((s) => s.studentId), ['a']);
  assert.throws(() => teacherTeamsNoticeAction(job({ state: 'failed' }), { action: 'markSent', nowMs: T0, by: 't' }), /may have been sent/);
});

test('Send again on a failed or cancelled email warns when a newer email for the class already went to the same families', () => {
  const old = job({ state: 'failed', queuedAtMs: T0 });
  const newer = { id: 'j9', state: 'sent', sentAtMs: T0 + 1000, recipients: ['a', 'zz'] };
  assert.match(teamsNoticeRequeueWarning(old, [newer]), /already went to 1 of these families/);
  assert.equal(teamsNoticeRequeueWarning(old, [{ ...newer, sentAtMs: T0 - 1000 }]), null, 'an older send is not a repeat');
  assert.equal(teamsNoticeRequeueWarning(old, [{ ...newer, recipients: ['zz'] }]), null, 'other families');
  assert.equal(teamsNoticeRequeueWarning(old, [{ ...newer, state: 'failed' }]), null);
  assert.throws(() => teacherTeamsNoticeAction(old, { action: 'requeue', nowMs: T0 + 5000, by: 't', classJobs: [newer] }), /already went to 1 of these families/);
  assert.equal(teacherTeamsNoticeAction(old, { action: 'requeue', nowMs: T0 + 5000, by: 't', classJobs: [newer], acknowledged: true }).update.state, 'queued');
});

test('Parent Contacts: one record per recipient, a stable id per student, the standard fields', () => {
  const records = parentContactsForTeamsNotice(job(), { recipients: [job().students[1]], sentAtMs: T0, nowMs: T0 });
  assert.equal(records.length, 1);
  assert.equal(records[0].id, teamsNoticeContactId('j1', 1));
  const { record } = records[0];
  assert.deepEqual(Object.keys(record).slice(0, 17), [
    'schemaVersion', 'studentId', 'studentName', 'classId', 'classPeriod', 'occurredAt', 'method', 'category', 'notes', 'outcome',
    'followUpDate', 'recordType', 'parentContactId', 'createdByEmail', 'originTeacherEmail', 'originClassId', 'authorizedTeacherEmails',
  ]);
  assert.equal(record.method, 'email');
  assert.equal(record.category, 'failingGrade');
  assert.equal(record.teamsAverage, 50);
  assert.match(record.notes, /^Sent through TEAMS with the student's grade attached\. TEAMS average 50\. Subject: S\n\nB$/);
  assert.equal(record.outcome, 'Failure notice sent through TEAMS');
  assert.equal(record.createdByEmail, 't@x.org');
  assert.equal(parentContactsForTeamsNotice(job(), { recipients: [{ studentId: 'zz' }], sentAtMs: T0, nowMs: T0 }).length, 0, 'only students of the job');
});

test('the 7-day warning comes from sent (or possibly sent) failure notices only', () => {
  const day = 24 * 60 * 60 * 1000;
  const recent = recentTeamsNotices([
    job({ state: 'sent', recipients: ['a'], sentAtMs: T0 - day }),
    job({ id: 'j2', state: 'failed', queuedAtMs: T0 }),
    job({ id: 'j3', state: 'sent', kind: 'classWide', recipients: ['c'], sentAtMs: T0 }),
    job({ id: 'j4', state: 'sent', recipients: ['c'], sentAtMs: T0 - 8 * day }),
  ], T0);
  assert.deepEqual(recent, { a: T0 - day });
});

test('the 7-day warning also counts failure notices logged by hand (the owner\'s sends of 2026-12-04)', () => {
  const day = 24 * 60 * 60 * 1000;
  const byHand = { studentId: 'c', occurredAt: new Date(T0 - day).toISOString(), category: 'academics', outcome: 'Failure notice sent', method: 'email', source: 'teamsFailureNotice', recordType: 'contact' };
  assert.equal(isFailureNoticeContact(byHand), true);
  assert.equal(isFailureNoticeContact({ ...byHand, outcome: 'Emailed through TEAMS' }), true, 'the source alone is enough');
  assert.equal(isFailureNoticeContact({ ...byHand, source: undefined }), true, 'academics + "Failure notice" in the outcome');
  assert.equal(isFailureNoticeContact({ ...byHand, source: undefined, outcome: '', notes: 'Sent the failure notice by email.' }), true, 'or in the notes');
  assert.equal(isFailureNoticeContact({ ...byHand, source: undefined, outcome: 'Talked about the test' }), false, 'an academics call is not a notice');
  assert.equal(isFailureNoticeContact({ ...byHand, category: 'behavior', source: undefined }), false);
  assert.equal(isFailureNoticeContact({ ...byHand, recordType: 'followUpResolution' }), false);
  assert.equal(isFailureNoticeContact({ category: 'academics', source: 'teamsNotice', noticeKind: 'classWide' }), false, 'a class-wide message is not a failure notice');
  const recent = recentTeamsNotices([job({ state: 'sent', recipients: ['a'], sentAtMs: T0 - 2 * day })], T0, undefined, [
    byHand,
    { ...byHand, studentId: 'b', occurredAt: new Date(T0 - 9 * day).toISOString() },
  ]);
  assert.deepEqual(recent, { a: T0 - 2 * day, c: T0 - day });
});

test('the screen\'s view has no district IDs or lease internals', () => {
  const view = teamsNoticeView(sending(), T0 + 3000);
  assert.equal(view.state, 'sending');
  assert.ok(!JSON.stringify(view).includes('1500101'));
  assert.ok(!('attempt' in view));
});

test('a student deleted since is a placeholder: never sent to again, and no contact is logged for them', () => {
  // The deletion (functions/lib/studentSharedRecordScrub.js) keeps the job's count with a placeholder.
  const placeholder = { studentId: 'deleted-student-0123456789abcdef', name: 'A deleted student', sis: '', average: null, deletedStudent: true };
  const withDeleted = job({ state: 'cancelled', students: [job().students[0], placeholder] });
  const again = teacherTeamsNoticeAction(withDeleted, { action: 'requeue', nowMs: T0, by: 't' });
  assert.deepEqual(again.update.students.map((student) => student.studentId), ['a'], 'send again goes to the others only');
  assert.throws(() => teacherTeamsNoticeAction(job({ state: 'cancelled', students: [placeholder] }), { action: 'requeue', nowMs: T0, by: 't' }), /Every student in this email was deleted/);
  const unknown = job({ state: 'unknown', students: [job().students[0], placeholder], attempt: { sendingAtMs: T0 } });
  const marked = teacherTeamsNoticeAction(unknown, { action: 'markSent', nowMs: T0 + 5000, by: 't' });
  assert.deepEqual(marked.logContacts.recipients.map((student) => student.studentId), ['a'], 'no Parent Contact is written for the placeholder');
  assert.deepEqual(marked.update.recipients, ['a']);
});
