/*
 * WITHDRAWING A QUESTION FROM THE SHARED MATH PATH BANK IS THE ROOT ADMINISTRATOR'S.
 *
 * HOW TO RUN: npm run test:callable-boundaries:emulator
 *
 * The bank is one for every class and every district. Every other change to
 * it (seeding, the refreshes, the coverage rebuild) is already the root
 * administrator's; withdrawQuestionFromPathBank was open to any teacher
 * (docs/plans/2026-12-11-server-enforcement-work-list.md), and the owner
 * approved making it the administrator's (2026-12-11). A withdrawal that would
 * leave a skill with fewer question families than a session needs is refused,
 * naming the skill and the count, unless confirmed on purpose; every
 * withdrawal writes an administrator audit entry. Signed in for real, called
 * over the real protocol. Synthetic identities only.
 */
import { ROOT_ADMIN_EMAIL } from '../../support/standInAdministrator.mjs';
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { standInClaimNotRequired } from '../../platform/helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
// Not undone: this file runs as its own process, and a hook that undoes it can run before tests registered
// after a top-level await.
standInClaimNotRequired();

const { NOTHING_CHANGED, adminAuth, changesBetween, db, projectSnapshot, refusalOf, shutdown, signedIn } = await import('./callableHost.mjs');
const requireHere = createRequire(import.meta.url);
const { compilePathRecordForStorage } = requireHere('../../../functions/lib/pathFirestoreShape.js');

// A question no skill depends on, and the five A.2A families a session needs (stored as seedPathQuestionBank stores them).
const LONE_ID = 'withdrawal-boundary-item';
const LONE = { alignmentKeys: ['texas:withdrawal-only'], courseId: 'algebra1', questionType: 'response', active: true, prompt: 'A boundary question.' };
const A2A = requireHere('../../../functions/seeds/pathQuestionBank/algebra1_pathQuestionBank_seed.json').documents
  .filter((item) => (item.alignmentKeys || []).includes('texas:A.2A'))
  .map((item) => {
    const { id, ...fields } = compilePathRecordForStorage({ ...item, active: true }).document;
    return [id, fields];
  });
const EMAILS = ['withdrawal.teacher@example.test', 'withdrawal.student@example.test', ROOT_ADMIN_EMAIL];
let teacher;
let student;
let administrator;

// The suite's files share one Auth emulator: an account another file made for the same address is removed first,
// and this file's own are removed after, so no file finds another's.
const removeAccounts = () => Promise.all(EMAILS.map((email) => adminAuth.getUserByEmail(email).then((user) => adminAuth.deleteUser(user.uid), () => null)));
const seedBank = () => Promise.all([
  db.collection('pathQuestionBank').doc(LONE_ID).set(LONE),
  ...A2A.map(([id, fields]) => db.collection('pathQuestionBank').doc(id).set(fields)),
]);
const auditsFor = async (bankId) => (await db.collection('adminAuditLog').where('action', '==', 'path_bank_question_withdrawn').get()).docs
  .map((entry) => entry.data()).filter((entry) => entry.details?.bankId === bankId);

before(async () => {
  assert.equal(A2A.length, 5, 'A.2A has exactly the five families a session needs');
  await removeAccounts();
  teacher = await signedIn({ label: 'withdrawal-teacher', email: EMAILS[0], claims: { role: 'teacher' } });
  student = await signedIn({ label: 'withdrawal-student', email: EMAILS[1], claims: { role: 'student', studentId: 'withdrawal-student' } });
  administrator = await signedIn({ label: 'withdrawal-administrator', email: ROOT_ADMIN_EMAIL, claims: { role: 'teacher', admin: true, rootAdmin: true } });
});

after(async () => {
  await Promise.all([LONE_ID, ...A2A.map(([id]) => id)].map((id) => db.collection('pathQuestionBank').doc(id).delete()));
  await removeAccounts();
  await shutdown();
});

test('a teacher, any teacher, and a student are refused, and nothing is written', async () => {
  await seedBank();
  for (const [who, caller] of [['a teacher', teacher], ['a student', student]]) {
    const before = await projectSnapshot();
    // eslint-disable-next-line no-await-in-loop
    const refused = await refusalOf(caller.call('withdrawQuestionFromPathBank', { bankId: LONE_ID }));
    assert.equal(refused?.code, 'functions/permission-denied', `${who} is refused`);
    // eslint-disable-next-line no-await-in-loop
    assert.deepEqual(changesBetween(before, await projectSnapshot()), NOTHING_CHANGED, `${who}: nothing written`);
  }
  assert.equal((await db.collection('pathQuestionBank').doc(LONE_ID).get()).data().active, true);
});

test('the root administrator withdraws a question no skill depends on: kept, inactive, audited', async () => {
  await seedBank();
  const answer = await administrator.call('withdrawQuestionFromPathBank', { bankId: LONE_ID });
  assert.deepEqual(answer, { bankId: LONE_ID, active: false, leftShort: [] });
  const stored = (await db.collection('pathQuestionBank').doc(LONE_ID).get()).data();
  assert.equal(stored.active, false);
  assert.ok(Number(stored.withdrawnAt) > 0);
  const [audit] = await auditsFor(LONE_ID);
  assert.equal(audit?.actorUid, administrator.uid, 'the audit entry names who');
  assert.deepEqual(audit?.details, { bankId: LONE_ID, leftShort: [], confirmedShortSkills: false });
});

test('a withdrawal that would leave a skill short is refused, naming the skill and the count, and writes nothing', async () => {
  await seedBank();
  const [bankId] = A2A[0];
  const before = await projectSnapshot();
  const refused = await refusalOf(administrator.call('withdrawQuestionFromPathBank', { bankId }));
  assert.equal(refused?.code, 'functions/failed-precondition');
  assert.match(refused.message, /A\.2A would have 4 of the 5 practice question families a session needs/);
  assert.deepEqual(changesBetween(before, await projectSnapshot()), NOTHING_CHANGED);
  assert.equal((await db.collection('pathQuestionBank').doc(bankId).get()).data().active, true);
});

test('confirmed on purpose, it goes ahead, and the audit entry says it was confirmed', async () => {
  await seedBank();
  const [bankId] = A2A[1];
  const answer = await administrator.call('withdrawQuestionFromPathBank', { bankId, confirmShortSkills: true });
  assert.deepEqual(answer.leftShort, [{ skill: 'A.2A', familiesAfter: 4, familiesNeeded: 5 }]);
  assert.equal((await db.collection('pathQuestionBank').doc(bankId).get()).data().active, false);
  const [audit] = await auditsFor(bankId);
  assert.equal(audit?.details?.confirmedShortSkills, true);
  assert.deepEqual(audit?.details?.leftShort, [{ skill: 'A.2A', familiesAfter: 4, familiesNeeded: 5 }]);
});
