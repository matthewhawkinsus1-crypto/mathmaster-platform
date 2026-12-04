// The TEAMS email queue (functions/lib/teamsNoticeOutbox.js) against a
// Firestore stand-in. It plays the extension's side (claim, start, report)
// the way the real one will from the teacher's TEAMS Email Parents screen.
// Nothing here reaches TEAMS: there, every send is a real family's inbox.
// Plan: docs/plans/2026-12-04-teams-failure-notices.md.

import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { DEFAULT_TEAMS_NOTICE_TEXT, TEAMS_NOTICE_LIMITS } from '../../functions/shared/teamsNotices.mjs';
import {
  at, CLASS_ID, contactsIn, copyOf, extension, INCLUSION, jobsIn, outbox, queue, SECTION, serverTimestamp, TEACHER, TEXT, world,
} from './helpers/teamsNoticeWorld.mjs';

const prepare = (db, overrides = {}) => outbox.prepareTeamsNotices({ db, teacherEmail: TEACHER, classId: CLASS_ID, kind: 'failure', nowMs: at('08:00'), ...overrides });
const sentReport = (handout, extra = {}) => ({ confirmation: { selectedAtSend: handout.districtIds, familyCount: handout.districtIds.length, ...extra } });

test('the gradebook copy read is the one gradingFunctions.js writes (same document id)', () => {
  const grading = readFileSync(new URL('../../functions/gradingFunctions.js', import.meta.url), 'utf8');
  assert.match(grading, /const teamsSyncDocId = \(classId, key\) => `\$\{classId\}~\$\{require\("node:crypto"\)\.createHash\("sha256"\)\.update\(`\$\{classId\}\|\$\{key\}`\)\.digest\("hex"\)\.slice\(0, 40\)\}`;/);
  assert.match(grading, /const teamsGradebookCopyDoc = \(classRef, classId, sectionRef\) => classRef\.collection\("gradebook"\)\.doc\(teamsSyncDocId\(classId, sectionRef\)\);/);
  assert.equal(outbox.teamsSyncDocId('c1', '15001/03'), `c1~${createHash('sha256').update('c1|15001/03').digest('hex').slice(0, 40)}`);
});

test('prepare: the students below 70 in TEAMS, with average, read time, section, and why others are not listed', async () => {
  const db = world();
  const prepared = await prepare(db);
  assert.equal(prepared.mode, 'test');
  assert.equal(prepared.failingBelow, 70);
  assert.deepEqual(prepared.students.map((s) => [s.name, s.average, s.sectionRef]), [
    ['Ada Lovelace', 64, SECTION], ['Cal Reyes', 52, SECTION], ['Dee Nguyen', 69.4, INCLUSION],
  ]);
  assert.ok(!prepared.students.some((s) => s.name === 'Ben Ortiz'), '88 is not failing');
  assert.deepEqual(prepared.skipped.map((s) => [s.name, s.why]), [['Eve Stone', 'noDistrictId']]);
  assert.equal(prepared.readAt, '2026-12-04T14:10:00.000Z');
  assert.equal(prepared.text.subject, DEFAULT_TEAMS_NOTICE_TEXT.failure.subject);
  assert.match(prepared.text.body, /Thank you,\nMr\. Hawkins$/, 'signed with the Discipline Tracker name');
  assert.equal(prepared.text.saved, false);
  assert.ok(prepared.students.every((s) => !('sis' in s)), 'district IDs stay on the server');
});

test('prepare: a class-wide message lists every student TEAMS has, average or not', async () => {
  const db = world();
  const prepared = await prepare(db, { kind: 'classWide' });
  assert.deepEqual(prepared.students.map((s) => s.name), ['Ada Lovelace', 'Ben Ortiz', 'Cal Reyes', 'Dee Nguyen']);
});

test('off: nothing is queued and the extension is given nothing', async () => {
  const db = world({ mode: null });
  await assert.rejects(queue(db), /turned off/);
  assert.equal(jobsIn(db).length, 0);
  assert.deepEqual(await extension(db).claim(at('09:05')), { mode: 'off', job: null, held: 0 });
});

test('queue: one job per TEAMS section, the server\'s own averages, the text checked, nothing sent yet', async () => {
  const db = world();
  const result = await queue(db);
  assert.equal(result.mode, 'test');
  assert.equal(result.familyCount, 3);
  const jobs = [SECTION, INCLUSION].map((ref) => jobsIn(db).find((job) => job.sectionRef === ref));
  assert.equal(jobs.length, 2);
  assert.deepEqual(jobs.map((job) => [job.sectionRef, job.students.map((s) => s.studentId), job.state]), [
    [SECTION, ['u-ada', 'u-cal'], 'queued'], [INCLUSION, ['u-dee'], 'queued'],
  ]);
  assert.equal(jobs[0].batchId, jobs[1].batchId, 'one press');
  assert.equal(jobs[0].attachGrade, true);
  assert.deepEqual(jobs[0].students.map((s) => s.average), [64, 52]);
  assert.equal(jobs[0].teacherOfRecord, TEACHER);
  assert.equal(contactsIn(db).length, 0);
});

test('queue: test mode sends only test students and says who was left out', async () => {
  const db = world({ testDistrictIds: ['1500101'] });
  await assert.rejects(queue(db), /confirmed 3 families, but 1 would be sent to/);
  const result = await queue(db, { familyCount: 1 });
  assert.deepEqual(result.testModeSkipped, ['u-cal', 'u-dee']);
  assert.deepEqual(jobsIn(db).flatMap((job) => job.students.map((s) => s.studentId)), ['u-ada']);
});

test('queue: a ticked student not below 70 (or no longer) is refused, nothing queued', async () => {
  const db = world({ mode: 'live' });
  await assert.rejects(queue(db, { studentIds: ['u-ada', 'u-ben'], familyCount: 2 }), /list changed: 1 ticked student is no longer below 70/);
  assert.equal(jobsIn(db).length, 0);
});

test('queue: the family count the teacher confirmed must match', async () => {
  const db = world({ mode: 'live' });
  await assert.rejects(queue(db, { familyCount: 2 }), /You confirmed 2 families, but 3 would be sent to/);
  assert.equal(jobsIn(db).length, 0);
});

test('queue: the text may not name a student of the class, by name or district ID', async () => {
  const db = world({ mode: 'live' });
  await assert.rejects(queue(db, { body: 'Ben Ortiz is doing great.' }), /names a student in this class/);
  await assert.rejects(queue(db, { subject: 'About 1500102' }), /names a student in this class/);
  await assert.rejects(queue(db, { body: '' }), /Write the message/);
  assert.equal(jobsIn(db).length, 0);
});

test('queue: one active job per class; a second press is refused until the first is done', async () => {
  const db = world({ mode: 'live' });
  await queue(db);
  await assert.rejects(queue(db, { nowMs: at('09:01') }), /still being sent/);
  assert.equal(jobsIn(db).length, 2);
});

test('claim → start → sent: one record per student TEAMS sent to, in the same write; never handed out again', async () => {
  const db = world();
  await queue(db);
  const ext = extension(db);
  const { job: handout, mode } = await ext.claim(at('09:05'));
  assert.equal(mode, 'test');
  assert.equal(handout.sectionRef, SECTION, 'oldest first, then the section order it was created in');
  assert.deepEqual(handout.districtIds, ['1500101', '1500103']);
  assert.equal(handout.attachGrade, true);
  assert.equal(handout.subject, TEXT.subject);
  assert.ok(!JSON.stringify(handout).includes('Lovelace'), 'the extension is given no names');
  assert.equal((await ext.start(handout, at('09:06'))).state, 'sending');
  const reported = await ext.report(handout, 'sent', at('09:07'), sentReport(handout));
  assert.equal(reported.state, 'sent');
  assert.equal(reported.recipients, 2);
  const stored = jobsIn(db).find((job) => job.id === handout.jobId);
  assert.equal(stored.state, 'sent');
  assert.deepEqual(stored.recipients, ['u-ada', 'u-cal']);
  const contacts = contactsIn(db).sort((a, b) => a.id.localeCompare(b.id));
  assert.deepEqual(contacts.map((c) => c.id), [`teamsNotice_${handout.jobId}_0`, `teamsNotice_${handout.jobId}_1`]);
  assert.deepEqual(stored.parentContactIds, contacts.map((c) => c.id));
  const [ada] = contacts;
  assert.equal(ada.studentId, 'u-ada');
  assert.equal(ada.studentName, 'Ada Lovelace');
  assert.equal(ada.method, 'email');
  assert.equal(ada.category, 'failingGrade');
  assert.equal(ada.classPeriod, 'Period 3');
  assert.equal(ada.teamsAverage, 64);
  assert.equal(ada.emailSubject, TEXT.subject);
  assert.equal(ada.emailBody, TEXT.body);
  assert.match(ada.notes, /^TEST EMAIL\. Sent through TEAMS with the student's grade attached\. TEAMS average 64 \(read Fri, 12\/4, 8:10 AM\)\. Subject: /);
  assert.equal(ada.outcome, 'Failure notice sent through TEAMS (test mode)');
  assert.deepEqual(ada.authorizedTeacherEmails, [TEACHER]);
  assert.equal(ada.createdAtServer, 'SERVER_TIME');
  assert.equal(ada.occurredAt, new Date(at('09:07')).toISOString());
  // The next claim is the other section's job; this one never comes back.
  const next = await ext.claim(at('09:08'));
  assert.equal(next.job.sectionRef, INCLUSION);
  await ext.release(next.job, at('09:08'));
  const again = await ext.claim(at('09:09'));
  assert.notEqual(again.job.jobId, handout.jobId);
});

test('a replayed sent report is refused and writes nothing twice', async () => {
  const db = world();
  await queue(db);
  const ext = extension(db);
  const { job } = await ext.claim(at('09:05'));
  await ext.start(job, at('09:06'));
  await ext.report(job, 'sent', at('09:07'), sentReport(job));
  await assert.rejects(ext.report(job, 'sent', at('09:08'), sentReport(job)), /cannot be reported sent/);
  assert.equal(contactsIn(db).length, 2);
});

test('a sent report must say what TEAMS had selected; records only for approved students it went to', async () => {
  const db = world({ mode: 'live' });
  await queue(db);
  const ext = extension(db);
  const { job } = await ext.claim(at('09:05'));
  await ext.start(job, at('09:06'));
  await assert.rejects(ext.report(job, 'sent', at('09:07'), { confirmation: {} }), /which students TEAMS had selected/);
  await assert.rejects(ext.report(job, 'sent', at('09:07'), { confirmation: { selectedAtSend: ['1500999'] } }), /none of the approved students/);
  // TEAMS's own recipient list wins over the selection: Cal had no email.
  const reported = await ext.report(job, 'sent', at('09:07'), { confirmation: { selectedAtSend: ['1500101', '1500103'], sentTo: ['1500101', '1500999'] } });
  assert.equal(reported.recipients, 1);
  assert.match(reported.reason, /TEAMS also emailed 1 family you did not choose \(district ID 1500999\)\. Record that contact yourself\. 1 approved student was not sent to\./);
  assert.deepEqual(contactsIn(db).map((c) => c.studentId), ['u-ada']);
  const stored = jobsIn(db).find((entry) => entry.id === job.jobId);
  assert.deepEqual(stored.notSentStudentIds, ['u-cal']);
  assert.deepEqual(stored.unexpectedDistrictIds, ['1500999']);
});

test('failed and unknown write no record; unknown is never handed out again by itself', async () => {
  const db = world();
  await queue(db);
  const ext = extension(db);
  const first = (await ext.claim(at('09:05'))).job;
  await ext.report(first, 'failed', at('09:05'), { reason: 'Not in TEAMS: 1500103' });
  const second = (await ext.claim(at('09:06'))).job;
  await ext.start(second, at('09:06'));
  await ext.report(second, 'unknown', at('09:07'), { reason: 'TEAMS showed nothing after Send.' });
  assert.equal(contactsIn(db).length, 0);
  assert.equal((await ext.claim(at('10:00'))).job, null);
  assert.deepEqual(jobsIn(db).map((job) => job.state).sort(), ['failed', 'unknown']);
});

test('a lapsed claim returns to the queue; a lapsed send becomes unknown and stays out', async () => {
  const db = world({ mode: 'live' });
  await queue(db, { studentIds: ['u-ada'], familyCount: 1 });
  const ext = extension(db);
  const first = (await ext.claim(at('09:00'))).job;
  const later = at('09:00') + TEAMS_NOTICE_LIMITS.claimLeaseMs + 1000;
  await assert.rejects(ext.start(first, later), /no longer yours to send/);
  const second = (await ext.claim(later)).job;
  assert.equal(second.jobId, first.jobId);
  await ext.start(second, later);
  const afterSending = later + TEAMS_NOTICE_LIMITS.sendingLeaseMs + 1000;
  assert.equal((await ext.claim(afterSending)).job, null, 'a job that reached Send is never handed out again by itself');
  const [view] = await outbox.listTeamsNotices({ db, teacherEmail: TEACHER, nowMs: afterSending });
  assert.equal(view.state, 'unknown');
  // A late report from the same attempt is still taken: better than not knowing.
  const late = await ext.report(second, 'sent', afterSending, sentReport(second));
  assert.equal(late.state, 'sent');
});

test('start refuses when the switch was turned off after the claim: Send is never pressed', async () => {
  const db = world({ mode: 'live' });
  await queue(db, { studentIds: ['u-ada'], familyCount: 1 });
  const ext = extension(db);
  const { job } = await ext.claim(at('09:05'));
  db.store.set('disciplineStatus/familyMessaging', { mode: 'off' });
  await assert.rejects(ext.start(job, at('09:06')), /Do not send: Sending to families is turned off/);
  assert.equal(jobsIn(db)[0].state, 'claimed');
});

test('test mode at claim: a job with a student taken off the test list is held, not lost', async () => {
  const db = world();
  await queue(db);
  db.store.set('disciplineStatus/familyMessaging', { mode: 'test', testDistrictIds: ['1500104'] });
  const claimed = await extension(db).claim(at('09:05'));
  assert.equal(claimed.held, 1);
  assert.equal(claimed.job.sectionRef, INCLUSION);
  assert.equal(jobsIn(db).find((job) => job.sectionRef === SECTION).state, 'queued');
});

test('claim cancels a job whose student left the class, or whose class changed teacher', async () => {
  const db = world({ mode: 'live' });
  await queue(db, { studentIds: ['u-ada', 'u-cal'], familyCount: 2 });
  db.store.set('grades/u-cal', { ...db.store.get('grades/u-cal'), classId: 'other' });
  assert.equal((await extension(db).claim(at('09:05'))).job, null);
  assert.match(jobsIn(db)[0].reason, /1 student is no longer in this class/);
  assert.equal(jobsIn(db)[0].state, 'cancelled');
});

test('a job waiting more than 3 days is cancelled, not sent late', async () => {
  const db = world({ mode: 'live' });
  await queue(db, { studentIds: ['u-ada'], familyCount: 1 });
  assert.equal((await extension(db).claim(at('09:01', '2026-12-08'))).job, null);
  assert.equal(jobsIn(db)[0].state, 'cancelled');
});

test('only the teacher who queued it: another teacher\'s extension is given nothing and cannot report', async () => {
  const db = world({ mode: 'live' });
  await queue(db, { studentIds: ['u-ada'], familyCount: 1 });
  const other = await outbox.claimNextTeamsNotice({ db, teacherEmail: 'other@desotoisd.org', runnerId: 'ext-other', nowMs: at('09:05') });
  assert.equal(other.job, null);
  const { job } = await extension(db).claim(at('09:05'));
  await assert.rejects(outbox.reportTeamsNotice({ db, teacherEmail: 'other@desotoisd.org', jobId: job.jobId, attemptId: job.attemptId, outcome: 'failed', reason: 'x', nowMs: at('09:06'), serverTimestamp }), /Only the teacher who queued/);
});

test('teacher: It was sent writes a record for every approved student; Send again re-queues; cancel only before Send', async () => {
  const db = world({ mode: 'live' });
  await queue(db, { studentIds: ['u-ada', 'u-cal'], familyCount: 2 });
  const ext = extension(db);
  const { job } = await ext.claim(at('09:05'));
  await assert.rejects(outbox.resolveTeamsNotice({ db, teacherEmail: TEACHER, jobId: job.jobId, action: 'markSent', nowMs: at('09:05'), serverTimestamp }), /Only an email that may have been sent/);
  await ext.start(job, at('09:06'));
  await assert.rejects(outbox.resolveTeamsNotice({ db, teacherEmail: TEACHER, jobId: job.jobId, action: 'cancel', nowMs: at('09:06'), serverTimestamp }), /being sent right now/);
  await ext.report(job, 'unknown', at('09:07'), { reason: 'Page reloaded after Send.' });
  const marked = await outbox.resolveTeamsNotice({ db, teacherEmail: TEACHER, jobId: job.jobId, action: 'markSent', nowMs: at('09:30'), serverTimestamp });
  assert.equal(marked.state, 'sent');
  const contacts = contactsIn(db);
  assert.deepEqual(contacts.map((c) => c.studentId).sort(), ['u-ada', 'u-cal']);
  assert.match(contacts[0].notes, /\(the teacher confirmed it in TEAMS\)/);
});

test('teacher: Send again after failed queues the same job; a new press for the class waits for it', async () => {
  const db = world({ mode: 'live' });
  await queue(db, { studentIds: ['u-ada'], familyCount: 1 });
  const ext = extension(db);
  const { job } = await ext.claim(at('09:05'));
  await ext.report(job, 'failed', at('09:05'), { reason: 'Not in TEAMS: 1500101' });
  await queue(db, { studentIds: ['u-cal'], familyCount: 1, nowMs: at('09:10') });
  await assert.rejects(outbox.resolveTeamsNotice({ db, teacherEmail: TEACHER, jobId: job.jobId, action: 'requeue', nowMs: at('09:11'), serverTimestamp }), /Another message for this class is still being sent/);
});

test('prepare shows the 7-day warning for a student a failure notice went to', async () => {
  const db = world({ mode: 'live' });
  await queue(db, { studentIds: ['u-ada'], familyCount: 1 });
  const ext = extension(db);
  const { job } = await ext.claim(at('09:05'));
  await ext.start(job, at('09:06'));
  await ext.report(job, 'sent', at('09:07'), sentReport(job));
  const prepared = await prepare(db, { nowMs: at('10:00') });
  assert.equal(prepared.students.find((s) => s.studentId === 'u-ada').recentNoticeAtMs, at('09:07'));
  assert.equal(prepared.students.find((s) => s.studentId === 'u-cal').recentNoticeAtMs, null);
  const eightDaysOn = await prepare(db, { nowMs: at('10:00', '2026-12-12') });
  assert.equal(eightDaysOn.students.find((s) => s.studentId === 'u-ada').recentNoticeAtMs, null);
});

test('a class-wide message: no grade attached, every family ticked, recorded under Academics', async () => {
  const db = world({ mode: 'live' });
  await outbox.queueTeamsNotices({
    db, teacherEmail: TEACHER, classId: CLASS_ID, classData: { name: 'Algebra I', period: 'Period 3' }, kind: 'classWide',
    studentIds: ['u-ben'], familyCount: 1, subject: 'Algebra I: test Friday', body: 'Dear Parents and Guardians,\n\nThe unit test is Friday.', nowMs: at('09:00'),
  });
  const ext = extension(db);
  const { job } = await ext.claim(at('09:05'));
  assert.equal(job.attachGrade, false);
  await ext.start(job, at('09:06'));
  await ext.report(job, 'sent', at('09:07'), sentReport(job));
  const [contact] = contactsIn(db);
  assert.equal(contact.category, 'academics');
  assert.equal(contact.teamsAverage, 88);
  assert.match(contact.notes, /^Sent through TEAMS to every family in the class \(no grade attached\)\. Subject: Algebra I: test Friday/);
  assert.equal(contact.outcome, 'Class message sent through TEAMS');
});

test('saved default text is the teacher\'s own and checked', async () => {
  const db = world();
  const saved = await outbox.saveTeamsNoticeDefault({ db, teacherEmail: TEACHER, kind: 'failure', subject: '  Grades  ', body: 'Hello\r\nthere  ', nowMs: at('08:00') });
  assert.deepEqual(saved, { kind: 'failure', subject: 'Grades', body: 'Hello\nthere', saved: true });
  const prepared = await prepare(db);
  assert.deepEqual(prepared.text, { subject: 'Grades', body: 'Hello\nthere', saved: true });
  await assert.rejects(outbox.saveTeamsNoticeDefault({ db, teacherEmail: TEACHER, kind: 'failure', subject: 'x'.repeat(151), body: 'b', nowMs: 0 }), /at most 150/);
});

test('no averages read (the Avg column hidden): nobody is listed as failing, and the screen can say why', async () => {
  const db = world({ copies: { [SECTION]: copyOf(SECTION, [{ sis: '1500101', average: null, grades: {} }], { averagesRead: false }) }, sections: [SECTION] });
  const prepared = await prepare(db);
  assert.equal(prepared.averagesRead, false);
  assert.deepEqual(prepared.students, []);
  assert.ok(prepared.skipped.some((s) => s.studentId === 'u-ada' && s.why === 'noAverage'));
});

test('a district ID corrected after queueing cancels the job: the old number is never handed out', async () => {
  const db = world({ mode: 'live' });
  await queue(db, { studentIds: ['u-ada', 'u-cal'], familyCount: 2 });
  db.store.set('grades/u-cal', { ...db.store.get('grades/u-cal'), sisStudentId: '1500333' });
  assert.equal((await extension(db).claim(at('09:05'))).job, null);
  assert.equal(jobsIn(db)[0].state, 'cancelled');
  assert.match(jobsIn(db)[0].reason, /1 student's district ID changed since this was queued/);
});
