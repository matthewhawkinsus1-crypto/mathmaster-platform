// TEAMS's Email Parents driver (extensions/teams-sync/lib/teamsEmailDriver.js),
// built from the read-only map (docs/plans/2026-12-04-teams-email-parents-map.md),
// run by the real email runner against the server's own queue and a fake of
// TEAMS's two steps (helpers/fakeTeamsEmailSteps.mjs). Nothing reaches TEAMS.

import assert from 'node:assert/strict';
import test from 'node:test';
import { createTeamsEmailDriver } from '../../extensions/teams-sync/lib/teamsEmailDriver.js';
import { runTeamsEmails } from '../../extensions/teams-sync/lib/teamsEmailRunner.js';
import { createTeamsNoticeBridge } from '../../src/platform/teacher/teamsNoticeBridge.js';
import { createFakeTeamsEmail, DROPPED } from './helpers/fakeTeamsEmailSteps.mjs';
import { at, contactsIn, jobsIn, outbox, queue, SECTION, serverTimestamp, TEACHER, world } from './helpers/teamsNoticeWorld.mjs';
import { standInClaimNotRequired } from './helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
test.after(standInClaimNotRequired());

const mathmasterFor = (db, nowMs) => createTeamsNoticeBridge({ api: { teamsNoticeOutbox: async (payload) => {
  const base = { db, teacherEmail: TEACHER, nowMs };
  if (payload.action === 'status') return outbox.teamsNoticeStatus(base);
  if (payload.action === 'claim') return outbox.claimNextTeamsNotice({ ...base, runnerId: payload.runnerId });
  if (payload.action === 'start') return outbox.startTeamsNotice({ ...base, jobId: payload.jobId, attemptId: payload.attemptId });
  if (payload.action === 'release') return outbox.releaseTeamsNotice({ ...base, jobId: payload.jobId, attemptId: payload.attemptId, reason: payload.reason });
  return outbox.reportTeamsNotice({ ...base, ...payload, serverTimestamp });
} } });
const driverFor = (fake, extra = {}) => createTeamsEmailDriver({ ...fake, wait: async () => {}, timeoutMs: 50, afterSendMs: 5, ...extra });
const ROWS = [
  { sis: '1500101', parent: 'Lovelace, Ann', failing: true },
  { sis: '1500101', parent: 'Lovelace, Bob', failing: true },
  { sis: '1500102', parent: 'Ortiz, Cy' },
  { sis: '1500103', parent: 'Reyes, Di', failing: true },
  { sis: '1500103', parent: 'Reyes, Ed', email: false, failing: true },
  { sis: '1500999', parent: 'Gone, Fay', group: DROPPED, failing: true },
  { sis: '1500998', parent: 'Other, Gus', failing: true },
];
const sendOne = async ({ rows = ROWS, studentIds = ['u-ada', 'u-cal'], fakeOptions = {}, queueOptions = {} } = {}) => {
  const db = world({ sections: [SECTION] });
  await queue(db, { studentIds, familyCount: studentIds.length, ...queueOptions });
  const fake = createFakeTeamsEmail({ section: SECTION, rows, ...fakeOptions });
  const result = await runTeamsEmails({ mathmaster: mathmasterFor(db, at('09:05')), teams: driverFor(fake), runnerId: 'ext-runner-1', wait: async () => {} });
  return { db, fake, result };
};

test('Select Parents: exactly every emailable parent row of the approved students; TEAMS\'s own failing preselection is cleared', async () => {
  const { fake, result } = await sendOne();
  assert.equal(fake.state.sent.length, 1, 'Send pressed once');
  const [email] = fake.state.sent;
  assert.deepEqual(email.to, ['1500101', '1500101', '1500103'], 'both of Ada\'s parents; Cal\'s parent with an email; not 1500998 that TEAMS preselected');
  assert.deepEqual(email.parents.sort(), ['Lovelace, Ann', 'Lovelace, Bob', 'Reyes, Di']);
  assert.equal(email.report, 'Individual Progress Report (Secondary)', 'each student\'s own report attached');
  assert.equal(email.subject, 'Algebra I: your child\'s grade is below 70', 'the subject queued (the test\'s own)');
  // Owner 2026-12-04: Yes sends the teacher one copy per parent email, which floods the inbox.
  assert.equal(email.copyTeacher, 'N', 'the teacher is not copied on every parent email');
  assert.deepEqual(fake.state.closed.length, 1, 'the extension\'s Email Parents tab is closed');
  // TEAMS answered "Email was sent!": sent.
  assert.equal(result.counts.sent, 1);
});

test('"Email was sent!" on TEAMS\'s answer page: sent, one Parent Contacts record per student, and Send is never pressed again', async () => {
  const { db, fake, result } = await sendOne();
  const [job] = jobsIn(db);
  assert.equal(job.state, 'sent');
  assert.deepEqual(job.recipients.sort(), ['u-ada', 'u-cal']);
  assert.deepEqual(contactsIn(db).map((c) => c.studentId).sort(), ['u-ada', 'u-cal']);
  // TEAMS leaves Send enabled on its answer page; the run sent once and closed the tab.
  assert.equal(fake.state.sent.length, 1);
  assert.equal(fake.state.tabs.size, 0);
  assert.equal(result.stopped, false);
});

for (const [afterSend, reason] of [
  ['error', /TEAMS showed an error after Send/],
  ['sentWithError', /TEAMS showed an error after Send/],
  ['stays', /TEAMS did not answer the Send within a minute/],
  ['other', /TEAMS did not say "Email was sent!" after Send/],
]) {
  test(`TEAMS answers Send with ${afterSend}: unknown, no record, the run stops, Send pressed once`, async () => {
    const { db, fake, result } = await sendOne({ fakeOptions: { afterSend } });
    assert.equal(fake.state.sent.length, 1);
    assert.equal(result.counts.unknown, 1);
    assert.equal(result.stopped, true);
    const [job] = jobsIn(db);
    assert.equal(job.state, 'unknown');
    assert.match(job.reason, reason);
    assert.equal(contactsIn(db).length, 0);
    // The teacher checks TEAMS and says It was sent: then the records.
    await outbox.resolveTeamsNotice({ db, teacherEmail: TEACHER, jobId: job.id, action: 'markSent', nowMs: at('09:30'), serverTimestamp });
    assert.deepEqual(contactsIn(db).map((c) => c.studentId).sort(), ['u-ada', 'u-cal']);
  });
}

test('an approved student with no parent email in TEAMS is skipped; the rest are sent to, and the student named', async () => {
  const rows = ROWS.map((row) => (row.sis === '1500103' ? { ...row, email: false } : row));
  const { fake, db, result } = await sendOne({ rows });
  assert.equal(fake.state.sent.length, 1);
  assert.deepEqual(fake.state.sent[0].to, ['1500101', '1500101'], 'both of Ada\'s parents, nobody else');
  assert.equal(result.counts.sent, 1);
  assert.deepEqual(contactsIn(db).map((c) => c.studentId), ['u-ada']);
  assert.equal(jobsIn(db)[0].reason, 'Not sent to 1 student: Cal Reyes (no parent email in TEAMS). Call that family.');
});

test('an approved student TEAMS lists only as dropped is skipped as not on its roster; nobody left fails before typing', async () => {
  const dropped = ROWS.map((row) => (row.sis === '1500103' ? { ...row, group: DROPPED } : row));
  const partial = await sendOne({ rows: dropped });
  assert.match(jobsIn(partial.db)[0].reason, /Cal Reyes \(not on TEAMS's roster\)/);
  const { fake, db, result } = await sendOne({ rows: dropped, studentIds: ['u-cal'] });
  assert.equal(fake.state.sent.length, 0);
  assert.equal(result.counts.failed, 1);
  assert.match(jobsIn(db)[0].reason, /TEAMS cannot email the family of any chosen student.*Cal Reyes \(not on TEAMS's roster\)/);
  assert.equal(fake.state.closed.length, 1);
});

test('a row TEAMS will not select: refused before Continue, nothing sent', async () => {
  const { fake, db } = await sendOne({ fakeOptions: { ignoreToggles: ['1500103'] } });
  assert.equal(fake.state.sent.length, 0);
  assert.match(jobsIn(db)[0].reason, /did not select exactly the chosen parents/);
});

test('Submit Email lists different parents than were selected: not sent', async () => {
  const { fake, db } = await sendOne({ fakeOptions: { dropParentName: true } });
  assert.equal(fake.state.sent.length, 0);
  assert.equal(jobsIn(db)[0].state, 'failed');
  assert.match(jobsIn(db)[0].reason, /The parents TEAMS lists on Submit Email are not the ones selected/);
});

test('no subject in MathMaster: TEAMS\'s own is left in place and read back', async () => {
  const { fake, db } = await sendOne({ queueOptions: { subject: '' } });
  assert.equal(fake.state.sent[0].subject, `From: teacher Course:${SECTION}`, 'TEAMS\'s default subject, untouched');
  assert.equal(jobsIn(db)[0].teamsSubject, `From: teacher Course:${SECTION}`);
});

test('Stop before Send: the tab closes, nothing is sent and the email stays queued', async () => {
  const db = world({ sections: [SECTION] });
  await queue(db, { studentIds: ['u-ada'], familyCount: 1 });
  const fake = createFakeTeamsEmail({ section: SECTION, rows: ROWS });
  let checks = 0;
  const result = await runTeamsEmails({ mathmaster: mathmasterFor(db, at('09:05')), teams: driverFor(fake), runnerId: 'ext-runner-1', shouldStop: () => { checks += 1; return checks > 1; } });
  assert.equal(fake.state.sent.length, 0);
  assert.equal(result.counts.released, 1);
  assert.equal(fake.state.closed.length, 1);
  assert.equal(jobsIn(db)[0].state, 'queued');
});

test('a class-wide message goes with No Report', async () => {
  const db = world({ sections: [SECTION] });
  await queue(db, { kind: 'classWide', studentIds: ['u-ben'], familyCount: 1, subject: 'Test Friday', body: 'The unit test is Friday.\n\nThank you,\nMr. Hawkins' });
  const fake = createFakeTeamsEmail({ section: SECTION, rows: ROWS });
  await runTeamsEmails({ mathmaster: mathmasterFor(db, at('09:05')), teams: driverFor(fake), runnerId: 'ext-runner-1' });
  assert.equal(fake.state.sent[0].report, 'No Report');
  assert.deepEqual(fake.state.sent[0].to, ['1500102']);
});

test('signed out: the run stops before claiming', async () => {
  const db = world({ sections: [SECTION] });
  await queue(db, { studentIds: ['u-ada'], familyCount: 1 });
  const fake = createFakeTeamsEmail({ section: SECTION, rows: ROWS, signedIn: false });
  const result = await runTeamsEmails({ mathmaster: mathmasterFor(db, at('09:05')), teams: driverFor(fake), runnerId: 'ext-runner-1' });
  assert.match(result.reason, /signed out/);
  assert.equal(jobsIn(db)[0].state, 'queued');
});

test('Chrome loses the answer after Send, with the compose page still up: Send is never pressed again; unknown', async () => {
  const { fake, db, result } = await sendOne({ fakeOptions: { afterSend: 'stays', loseAnswerAfterSend: true } });
  assert.equal(fake.state.sent.length, 1, 'one press, however the answer was lost');
  assert.equal(result.counts.unknown, 1);
  assert.equal(jobsIn(db)[0].state, 'unknown');
  assert.equal(contactsIn(db).length, 0);
});
