// The pure rules of failure notices through TEAMS (functions/shared/teamsNotices.mjs):
// who is failing, the switch, the text, the queue plan, every state change,
// and the Parent Contacts records. Plan: docs/plans/2026-12-04-teams-failure-notices.md.

import assert from 'node:assert/strict';
import test from 'node:test';
import { LOW_GRADE_BELOW } from '../../functions/shared/myTeamsGrades.mjs';
import {
  claimTeamsNotice, effectiveTeamsNotice, FAILING_BELOW, normalizeTeamsNoticeText, parentContactsForTeamsNotice, planTeamsNoticeQueue,
  recentTeamsNotices, releaseTeamsNotice, reportTeamsNotice, startTeamsNoticeSend, teacherTeamsNoticeAction, TEAMS_NOTICE_LIMITS,
  teamsNoticeCandidates, teamsNoticeContactId, teamsNoticeDefaultText, teamsNoticeGate, teamsNoticeMode, teamsNoticeRecipients, teamsNoticeView,
} from '../../functions/shared/teamsNotices.mjs';

const T0 = Date.parse('2026-12-04T15:00:00Z');
const LIVE = { mode: 'live' };
const TEST = { mode: 'test', testDistrictIds: ['1500101'] };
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

test('the switch: off sends nothing; test only the test list; anything unknown is off', () => {
  assert.equal(teamsNoticeGate({}, '1500101').allowed, false);
  assert.equal(teamsNoticeGate({ mode: 'loud' }, '1500101').allowed, false);
  assert.equal(teamsNoticeMode({ mode: 'loud' }), 'off');
  assert.equal(teamsNoticeGate(TEST, '1500101').allowed, true);
  assert.equal(teamsNoticeGate(TEST, '01500101').allowed, true, 'leading zeros');
  assert.match(teamsNoticeGate(TEST, '1500102').reason, /Test mode/);
  assert.equal(teamsNoticeGate(LIVE, '').allowed, false);
  assert.equal(teamsNoticeGate(LIVE, '1500102').mode, 'live');
});

test('the text: trimmed, limited, plain, and naming nobody in the class', () => {
  assert.deepEqual(normalizeTeamsNoticeText({ subject: ' A  B ', body: 'Hi \r\nthere\r\n' }), { subject: 'A B', body: 'Hi\nthere' });
  assert.throws(() => normalizeTeamsNoticeText({ subject: '', body: 'x' }), /Write a subject/);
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

test('plan: refuses off, nobody ticked, a student no longer listed, an active job, and test mode with no test student', () => {
  const base = { kind: 'failure', candidates, settings: LIVE, familyCount: 1 };
  assert.throws(() => planTeamsNoticeQueue({ ...base, settings: {}, approvedStudentIds: ['a'] }), /turned off/);
  assert.throws(() => planTeamsNoticeQueue({ ...base, approvedStudentIds: [] }), /Tick at least one/);
  assert.throws(() => planTeamsNoticeQueue({ ...base, approvedStudentIds: ['b'] }), /no longer below 70/);
  assert.throws(() => planTeamsNoticeQueue({ ...base, approvedStudentIds: ['a'], activeJobs: [{ state: 'queued' }] }), /still being sent/);
  assert.throws(() => planTeamsNoticeQueue({ ...base, approvedStudentIds: ['a'], activeJobs: [{ state: 'unknown' }] }), /check TEAMS first/);
  assert.throws(() => planTeamsNoticeQueue({ ...base, settings: TEST, approvedStudentIds: ['c'] }), /none of the ticked students is a test student/);
  assert.deepEqual(planTeamsNoticeQueue({ ...base, settings: TEST, approvedStudentIds: ['a', 'c'] }).testModeSkipped, ['c']);
  assert.throws(() => planTeamsNoticeQueue({ ...base, kind: 'other', approvedStudentIds: ['a'] }), /Choose a failure notice/);
});

const job = (extra = {}) => ({
  id: 'j1', kind: 'failure', teacherOfRecord: 't@x.org', classId: 'k', classLabel: 'Algebra I', classPeriod: 'Period 3', sectionRef: 'S1',
  students: [{ studentId: 'a', name: 'Ada Lovelace', sis: '1500101', average: 60, readAt: '2026-12-04T14:00:00Z' }, { studentId: 'c', name: 'Cal Reyes', sis: '1500103', average: 50, readAt: null }],
  attachGrade: true, subject: 'S', body: 'B', mode: 'live', state: 'queued', queuedAtMs: T0, history: [], ...extra,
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
  const held = run({ settings: TEST });
  assert.equal(held.update, null);
  assert.match(held.held, /Test mode/);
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
  assert.throws(() => reportTeamsNotice(sending(), { attemptId: 'att-00001', outcome: 'failed', nowMs: T0 + 3000 }), /Say why/);
  assert.equal(reportTeamsNotice(sending(), { attemptId: 'att-00001', outcome: 'unknown', nowMs: T0 + 3000 }).logContacts, null);
  assert.throws(() => reportTeamsNotice(sending(), { attemptId: 'att-00001', outcome: 'maybe', nowMs: T0 + 3000 }), /Report sent, failed or unknown/);
  assert.throws(() => reportTeamsNotice(sending(), { attemptId: 'att-other1', outcome: 'unknown', nowMs: T0 + 3000 }), /no longer holds/);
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
  assert.equal(teacherTeamsNoticeAction(job({ state: 'unknown' }), { action: 'requeue', nowMs: T0, by: 't' }).update.state, 'queued');
  const marked = teacherTeamsNoticeAction(job({ state: 'unknown' }), { action: 'markSent', nowMs: T0, by: 't' });
  assert.equal(marked.update.state, 'sent');
  assert.equal(marked.logContacts.confirmedBy, 'teacher');
  assert.equal(marked.logContacts.recipients.length, 2);
  assert.throws(() => teacherTeamsNoticeAction(job({ state: 'failed' }), { action: 'markSent', nowMs: T0, by: 't' }), /may have been sent/);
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

test('the screen\'s view has no district IDs or lease internals', () => {
  const view = teamsNoticeView(sending(), T0 + 3000);
  assert.equal(view.state, 'sending');
  assert.ok(!JSON.stringify(view).includes('1500101'));
  assert.ok(!('attempt' in view));
});
