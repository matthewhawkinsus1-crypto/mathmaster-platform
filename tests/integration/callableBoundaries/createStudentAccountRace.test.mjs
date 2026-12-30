/*
 * CREATE STUDENT ACCOUNT: TWO CALLS FOR ONE ID, AT ONCE.
 *
 * HOW TO RUN: npm run test:callable-boundaries:emulator.
 *
 * createStudentAccount checks that an ID is free with plain reads, then writes
 * one atomic batch: the roster record grades/{id}, the sign-in key
 * studentAliases/{KEY} and an audit line. Two calls for the same ID at the
 * same moment (two tabs, or a resend after an unknown outcome while the first
 * call is still running) can both pass the reads. The sign-in key is the lock:
 * it is CREATED, so the second commit fails and none of its three documents is
 * written, and the caller hears the checks' own already-exists.
 *
 * The race is made certain, not likely: every batch commit in this process is
 * held until both calls have reached theirs, so both have passed every check
 * before either writes. Every caller is a real Auth emulator account calling
 * over the callable protocol (callableHost.mjs).
 */
import { ROOT_ADMIN_EMAIL } from '../../support/standInAdministrator.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';

import {
  NOTHING_CHANGED,
  adminAuth,
  changesBetween,
  db,
  projectSnapshot,
  refusalOf,
  repo,
  shutdown,
  signedIn,
} from './callableHost.mjs';
import { standInClaimNotRequired } from '../../platform/helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
// Not undone: this file runs as its own process, and a hook that undoes it can run before tests registered
// after a top-level await.
standInClaimNotRequired();

const requireFromFunctions = createRequire(path.join(repo, 'functions/package.json'));
const { WriteBatch } = requireFromFunctions('@google-cloud/firestore');

const TAKEN = 'That student ID already exists in MathMaster. Refresh the account list before creating it again.';

/*
 * Hold the next `count` batch commits until all of them have arrived, then let
 * them go together. `arrived()` says how many are waiting.
 */
const originalCommit = WriteBatch.prototype.commit;
let gate = null;
const holdCommits = (count) => {
  let release;
  const open = new Promise((resolve) => { release = resolve; });
  gate = { count, waiting: 0, open, release };
  return { arrived: () => gate?.waiting ?? count };
};
WriteBatch.prototype.commit = async function heldCommit(...args) {
  if (gate) {
    const current = gate;
    current.waiting += 1;
    if (current.waiting >= current.count) {
      gate = null;
      current.release();
    }
    const timeout = setTimeout(() => current.release(), 10_000);
    await current.open;
    clearTimeout(timeout);
  }
  return originalCommit.apply(this, args);
};
const waitFor = async (condition, label) => {
  for (let tries = 0; tries < 400; tries += 1) {
    if (condition()) return;
    // eslint-disable-next-line no-await-in-loop
    await new Promise((resolve) => setTimeout(resolve, 5));
  }
  assert.fail(`timed out waiting for ${label}`);
};

// Another file in this emulator may have made the administrator's account
// already (pathBankWithdrawal.test.mjs does the same): it is removed before
// and after, so this file signs in as a fresh one.
const removeAdmin = () => adminAuth.getUserByEmail(ROOT_ADMIN_EMAIL).then((user) => adminAuth.deleteUser(user.uid), () => null);

let admin;
test.before(async () => {
  await removeAdmin();
  admin = await signedIn({ label: 'root-administrator', email: ROOT_ADMIN_EMAIL });
  assert.equal(admin.claims.rootAdmin, true);
});
test.after(async () => {
  WriteBatch.prototype.commit = originalCommit;
  await removeAdmin();
  await shutdown();
});

const request = (studentId, firstName = 'Rowan') => ({ studentId, firstName, lastName: 'Okafor', displayName: '', classId: '', classPeriod: 'Unassigned', teacherEmail: '' });
const auditLinesFor = async (studentId) => (await db.collection('adminAuditLog').where('target', '==', studentId).get()).docs;

/** What the project gained: the three documents of one created account, and nothing else. */
const assertOneAccount = async (before, studentId, firstName) => {
  const after = await projectSnapshot();
  const { added, removed, changed } = changesBetween(before, after);
  assert.deepEqual(removed, []);
  assert.deepEqual(changed, []);
  const audit = added.filter((docPath) => docPath.startsWith('adminAuditLog/'));
  assert.deepEqual(added.filter((docPath) => !docPath.startsWith('adminAuditLog/')), [`grades/${studentId}`, `studentAliases/${studentId}`]);
  assert.equal(audit.length, 1, 'one audit line');
  assert.equal(after.get(`grades/${studentId}`).data.firstName, firstName);
  assert.deepEqual(
    { key: after.get(`studentAliases/${studentId}`).data.key, studentId: after.get(`studentAliases/${studentId}`).data.studentId },
    { key: studentId, studentId },
  );
  assert.equal((await auditLinesFor(studentId)).length, 1);
  return after;
};

test('two calls for one ID at the same moment: both pass the checks, exactly one is created, the other hears already-exists, nothing partial', async () => {
  const studentId = '8800001';
  const before = await projectSnapshot();
  const held = holdCommits(2);
  const calls = [
    refusalOf(admin.call('createStudentAccount', request(studentId, 'Rowan'))),
    refusalOf(admin.call('createStudentAccount', request(studentId, 'Remy'))),
  ];
  const refusals = await Promise.all(calls);
  assert.equal(held.arrived(), 2, 'both calls passed every check and reached their commit');
  const winners = refusals.filter((refusal) => refusal === null);
  const losers = refusals.filter(Boolean);
  assert.equal(winners.length, 1, 'exactly one created');
  assert.deepEqual(losers, [{ code: 'functions/already-exists', message: TAKEN }], 'the other: the checks\' own code and words');
  const record = (await db.doc(`grades/${studentId}`).get()).data();
  await assertOneAccount(before, studentId, record.firstName);
  assert.ok(['Rowan', 'Remy'].includes(record.firstName));
});

test('a resend while the first call is still running (the first answer never arrived): one account, the resend hears already-exists', async () => {
  const studentId = '8800002';
  const before = await projectSnapshot();
  const held = holdCommits(2);
  // The first call reaches its commit and is held there, still running.
  const first = refusalOf(admin.call('createStudentAccount', request(studentId)));
  await waitFor(() => held.arrived() === 1, 'the first call to reach its commit');
  // The browser gave up on it and the person sends the row again.
  const resend = refusalOf(admin.call('createStudentAccount', request(studentId)));
  const [firstRefusal, resendRefusal] = await Promise.all([first, resend]);
  assert.deepEqual([firstRefusal, resendRefusal].filter(Boolean), [{ code: 'functions/already-exists', message: TAKEN }]);
  await assertOneAccount(before, studentId, 'Rowan');
});

test('a retry after a dropped response (the first call finished): already-exists, and nothing is written or duplicated', async () => {
  const studentId = '8800003';
  const before = await projectSnapshot();
  // The account is created; the browser never hears the answer.
  assert.equal(await refusalOf(admin.call('createStudentAccount', request(studentId))), null);
  const afterFirst = await assertOneAccount(before, studentId, 'Rowan');
  const retry = await refusalOf(admin.call('createStudentAccount', request(studentId)));
  assert.deepEqual(retry, { code: 'functions/already-exists', message: TAKEN });
  assert.deepEqual(changesBetween(afterFirst, await projectSnapshot()), NOTHING_CHANGED);
});

test('one call alone is created exactly as before: the three documents, the same response', async () => {
  const studentId = '8800004';
  const before = await projectSnapshot();
  const created = await admin.call('createStudentAccount', request(studentId, 'Ines'));
  assert.deepEqual(created, {
    studentId, firstName: 'Ines', lastName: 'Okafor', displayName: 'Ines Okafor', classId: null, classPeriod: 'Unassigned', assignedTeacherEmail: null, signInSetupRequired: true,
  });
  await assertOneAccount(before, studentId, 'Ines');
});
