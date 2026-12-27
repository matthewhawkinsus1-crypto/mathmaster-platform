// DEACTIVATING A STUDENT, against a real Firestore and Auth (the emulators): slice DEACT, items 1, 4(a) and 4(b).
//
// HOW TO RUN: it rides with the account merge, in the same emulators:
//   npm run test:account-merge:emulator
// It SKIPS when the emulators are not set. Its student, addresses and accounts are its own, so it does not touch
// the merge's story.
//
// WHY. tests/platform/studentDeactivationTruth.test.mjs proves the rules with a stand-in for Auth. Only the real
// Auth can prove what its answers are: what getUsers gives for an address, what "no such account" looks like, and
// that a revoke ends sessions without disabling the account.
//
// THE STORY (invented names): Rosa Example linked Google as google-uid-rosa-old. The sign-in accounts were lost (a
// restore without them) and she signed in with Google again: a new account, google-uid-rosa-new, with the same
// address. The directory still names the old one. She also has an ID-and-PIN account. She is deactivated, then
// reactivated.

import { ROOT_ADMIN_EMAIL } from '../../support/standInAdministrator.mjs';
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { standInClaimNotRequired } from '../../platform/helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
// Not undone: this file runs as its own process, and a hook that undoes it can run before tests registered
// after a top-level await.
standInClaimNotRequired();

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../..');
const require = createRequire(import.meta.url);
const fromFunctions = (specifier) => require(require.resolve(specifier, { paths: [path.join(repo, 'functions')] }));

const SKIP = process.env.FIRESTORE_EMULATOR_HOST && process.env.FIREBASE_AUTH_EMULATOR_HOST
  ? false
  : 'needs the Firestore and Auth emulators: npm run test:account-merge:emulator';

const STUDENT = '905518';
const EMAIL = 'rosa.example@students.example.test';
const OLD_UID = 'google-uid-rosa-old';
const NEW_UID = 'google-uid-rosa-new';
const TEACHER_EMAIL = 'rosa.teacher@school.example.test';
const TEACHER_UID = 'google-uid-teacher-at-student-address';

let fns;
let db;
let auth;
let authLib;

const rootRequest = (data) => ({
  auth: { uid: 'uid-root', token: { role: 'teacher', admin: true, rootAdmin: true, email: ROOT_ADMIN_EMAIL, email_verified: true } },
  data,
  rawRequest: { headers: {} },
});
const setStatus = (active, studentId = STUDENT) => fns.setStudentAccountStatus.run(rootRequest({ studentId, active }));
const removeUser = (uid) => auth.deleteUser(uid).catch(() => {});

before(async () => {
  if (SKIP) return;
  fns = require(path.join(repo, 'functions/index.js'));
  db = fromFunctions('firebase-admin').firestore();
  auth = fromFunctions('firebase-admin/auth').getAuth();
  authLib = require(path.join(repo, 'functions/lib/auth.js'));
});

after(async () => {
  if (!SKIP) await db.terminate();
});

test('a Google account found by its address after the accounts were lost: turned off, its sessions ended, turned on again', { skip: SKIP }, async () => {
  const pinUid = `student:${authLib.studentIdKey(STUDENT)}`;
  for (const uid of [OLD_UID, NEW_UID, pinUid]) await removeUser(uid); // eslint-disable-line no-await-in-loop
  await db.collection('grades').doc(STUDENT).set({ studentId: STUDENT, firstName: 'Rosa', lastName: 'Example', classPeriod: '3', status: 'active' });
  await db.collection(authLib.DIRECTORY_COLLECTION).doc(EMAIL).set({ email: EMAIL, studentId: STUDENT, uid: OLD_UID });
  // The old account is gone; the one in use has the same address, verified, with the student label it was given.
  await auth.createUser({ uid: NEW_UID, email: EMAIL, emailVerified: true });
  await auth.setCustomUserClaims(NEW_UID, { role: 'student', studentId: STUDENT });
  await auth.createUser({ uid: pinUid });
  const before = await auth.getUser(NEW_UID);
  const pinBefore = await auth.getUser(pinUid);
  await new Promise((resolve) => { setTimeout(resolve, 1100); }); // a revoke moves tokensValidAfterTime by whole seconds

  const off = await setStatus(false);
  assert.equal(off.status, 'disabled');
  assert.equal(off.sessionsRevoked, 2, 'the account found by address and the PIN account');
  assert.deepEqual(off.accountsNotChanged, []);
  const found = await auth.getUser(NEW_UID);
  assert.equal(found.disabled, true, 'the account in use is turned off');
  assert.notEqual(found.tokensValidAfterTime, before.tokensValidAfterTime, 'and its sessions ended');
  const pin = await auth.getUser(pinUid);
  assert.equal(pin.disabled, false, 'the PIN account is never disabled');
  assert.notEqual(pin.tokensValidAfterTime, pinBefore.tokensValidAfterTime, 'its sessions ended');
  assert.equal((await db.collection(authLib.DIRECTORY_COLLECTION).doc(EMAIL).get()).data().uid, OLD_UID, 'the directory row is not rewritten');

  const offSince = (await db.collection('grades').doc(STUDENT).get()).data().deactivatedAt;
  await setStatus(false); // a second press while it is off keeps the first day
  // Two presses at once keep one time away (Q475).
  const [on] = await Promise.all([setStatus(true), setStatus(true)]);
  const backOn = (await db.collection('grades').doc(STUDENT).get()).data();
  assert.equal(backOn.signInOff.length, 1);
  assert.ok(backOn.signInOff[0].from.isEqual(offSince), 'from the day it was first turned off');
  assert.ok(backOn.signInOff[0].to.toMillis() >= offSince.toMillis(), 'to the time it was turned on');
  assert.equal(backOn.deactivatedAt, null);
  assert.equal(on.status, 'active');
  assert.deepEqual(on.accountsNotChanged, []);
  assert.equal((await auth.getUser(NEW_UID)).disabled, false, 'reactivation turns on what deactivation turned off');
  assert.equal((await auth.getUser(pinUid)).disabled, false);
  for (const uid of [NEW_UID, pinUid]) await removeUser(uid); // eslint-disable-line no-await-in-loop
});

test('the account at the address is not the student\'s (a teacher\'s, or nobody\'s): nothing is changed, and it is named', { skip: SKIP }, async () => {
  const studentId = '905519';
  await removeUser(TEACHER_UID);
  await db.collection('grades').doc(studentId).set({ studentId, firstName: 'Sam', lastName: 'Example', classPeriod: '3', status: 'active' });
  await db.collection(authLib.DIRECTORY_COLLECTION).doc(TEACHER_EMAIL).set({ email: TEACHER_EMAIL, studentId, uid: 'google-uid-gone' });

  // Nobody has the address: the real Auth answers with no account, which is "nothing to change".
  const nobody = await setStatus(false, studentId);
  assert.deepEqual(nobody.accountsNotChanged, [
    { account: 'google', step: 'disable', notFound: true, byAddress: true },
    { account: 'pin', step: 'endSessions', notFound: true },
  ]);

  // A teacher's account has it: left alone.
  await auth.createUser({ uid: TEACHER_UID, email: TEACHER_EMAIL, emailVerified: true });
  await auth.setCustomUserClaims(TEACHER_UID, { role: 'teacher' });
  const teacher = await setStatus(false, studentId);
  assert.equal(teacher.sessionsRevoked, 0);
  assert.deepEqual(teacher.accountsNotChanged[0], { account: 'google', step: 'disable', notFound: false, byAddress: true, code: 'not a student\'s account' });
  assert.equal((await auth.getUser(TEACHER_UID)).disabled, false, 'the teacher can still sign in');
  await removeUser(TEACHER_UID);
});
