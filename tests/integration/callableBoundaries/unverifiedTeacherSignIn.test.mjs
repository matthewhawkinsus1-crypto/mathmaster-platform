/*
 * A TEACHER WHOSE ADDRESS WAS NEVER VERIFIED IS GIVEN NO ROLE AT SIGN-IN.
 *
 * HOW TO RUN: npm run test:callable-boundaries:emulator
 *
 * The question (docs/plans/2026-12-17-live-build-against-main-rules.md, step
 * B): the rules read a teacher's address only when it is verified (#779), so
 * a teacher sign-in on an unverified address will see empty rosters once
 * those rules are deployed. Can such an account use the teacher screens
 * TODAY? If it already cannot, deploying the rules takes nothing from it.
 *
 * Measured here through the real callable, with real sign-in tokens:
 *
 *   - a password account on a staff address that was never verified asks for
 *     its role, as the app does after every sign-in: it is answered "no role,
 *     link an account" and its token carries no role;
 *   - the same when the account ALREADY carries the teacher role from an
 *     earlier time: the answer is still "no role, link an account". (The old
 *     claim is not taken off the token: the app does not look at it, because
 *     it re-asks on every start and goes to the linking screen on this
 *     answer; tests/platform/unverifiedTeacherSignInsReport.test.mjs holds
 *     that the browser does so.)
 *   - the control: the same address, verified, is given the teacher role.
 *
 * So an unverified teacher sign-in does not reach the teacher screens today,
 * with or without an old claim. Synthetic identities only.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { standInClaimNotRequired } from '../../platform/helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
// Not undone: this file runs as its own process, and a hook that undoes it can run before tests registered
// after a top-level await.
standInClaimNotRequired();

const { adminAuth, db, shutdown, signedIn } = await import('./callableHost.mjs');

const STAFF = {
  never: 'unverified.signin.never@example.test',
  earlier: 'unverified.signin.earlier@example.test',
  proven: 'unverified.signin.proven@example.test',
};
const uids = [];

before(async () => {
  for (const email of Object.values(STAFF)) {
    await db.collection('teacherDirectory').doc(email).set({ email, active: true, displayName: 'A Made-Up Teacher' }); // eslint-disable-line no-await-in-loop
  }
});

after(async () => {
  if (uids.length) await adminAuth.deleteUsers(uids);
  for (const email of Object.values(STAFF)) await db.collection('teacherDirectory').doc(email).delete(); // eslint-disable-line no-await-in-loop
  await shutdown();
});

test('the control: a staff address that is verified is given the teacher role', async () => {
  const account = await signedIn({ label: 'proven', email: STAFF.proven, emailVerified: true });
  uids.push(account.uid);
  assert.equal(account.role.role, 'teacher');
  assert.equal(account.claims.role, 'teacher');
  assert.equal(account.claims.email_verified, true);
});

test('a staff address that was never verified is answered "no role, link an account", and its token carries no role', async () => {
  const account = await signedIn({ label: 'never', email: STAFF.never, emailVerified: false });
  uids.push(account.uid);
  assert.equal(account.claims.email_verified, false);
  assert.equal(account.role.role, null);
  assert.equal(account.role.needsLink, true);
  assert.equal(account.claims.role, undefined, 'no role was put on the sign-in');
  assert.equal((await adminAuth.getUser(account.uid)).customClaims?.role, undefined);
});

test('an account that already carries the teacher role, on an unverified address, is still answered "no role, link an account"', async () => {
  const account = await signedIn({ label: 'earlier', email: STAFF.earlier, emailVerified: false, claims: { role: 'teacher' } });
  uids.push(account.uid);
  assert.equal(account.claims.role, 'teacher', 'the old claim is on the token');
  assert.equal(account.claims.email_verified, false);
  const answer = await account.call('resolveSignedInRole', {});
  assert.equal(answer.role, null);
  assert.equal(answer.needsLink, true);
  // As it is today: the answer withholds the role, and the old claim is left where it was.
  assert.equal((await adminAuth.getUser(account.uid)).customClaims?.role, 'teacher');
});
