// THE UNVERIFIED-TEACHER REPORT, IN THE EMULATORS (scripts/report-unverified-teacher-sign-ins.mjs).
//
// The real command, as an operator types it, against the Firestore and Auth
// emulators through the real Admin SDK, on made-up accounts:
//
//   1. who is found: an unverified password teacher is; a verified teacher, an
//      unverified account with no teacher role and a Google-only teacher are not;
//   2. the second count: a sign-in carrying the claim districtAdmin is counted;
//   3. the screen shows counts and no address; the private file (0600, in a new
//      directory) holds the found accounts' addresses, providers and role
//      sources, and nothing else: no account id, no hash, nobody not found;
//   4. IT WRITES NOTHING: every account (its claims, whether its address is
//      verified, its providers, when it was last changed) and every document
//      is as it was after every run.
//
//   npm run test:unverified-teacher-sign-ins:emulator
//
// EMULATOR ONLY: refuses anything but the emulators and a demo- project.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { isEmulatorOnlyProject } from '../../../scripts/lib/districtTestFixture.mjs';
import { REPORT_FILE } from '../../../scripts/lib/unverifiedTeacherSignIns.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PROJECT = process.env.GCLOUD_PROJECT || 'demo-unverified-teacher-sign-ins';
assert.ok(process.env.FIRESTORE_EMULATOR_HOST && process.env.FIREBASE_AUTH_EMULATOR_HOST, 'This test runs only inside the emulators (npm run test:unverified-teacher-sign-ins:emulator).');
assert.ok(isEmulatorOnlyProject(PROJECT), `"${PROJECT}" is not a demo- project.`);

const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));
const { initializeApp } = functionsRequire('firebase-admin/app');
const { getFirestore } = functionsRequire('firebase-admin/firestore');
const { getAuth } = functionsRequire('firebase-admin/auth');
const app = initializeApp({ projectId: PROJECT }, 'unverified-teacher-sign-ins-emulator-test');
const db = getFirestore(app);
const auth = getAuth(app);

const PASSWORD = 'a-made-up-password-1';
const PEOPLE = {
  provenTeacher: { uid: 'uid-proven-teacher', email: 'proven.teacher@example.test', verified: true, claims: { role: 'teacher' }, staff: true },
  unverifiedTeacher: { uid: 'uid-unverified-teacher', email: 'unverified.teacher@example.test', verified: false, claims: { role: 'teacher' }, staff: true },
  unverifiedNobody: { uid: 'uid-unverified-nobody', email: 'unverified.nobody@example.test', verified: false, claims: null, staff: false },
  googleTeacher: { uid: 'uid-google-teacher', email: 'google.teacher@example.test', verified: true, claims: { role: 'teacher' }, staff: true, google: true },
  districtAdmin: { uid: 'uid-district-admin', email: 'district.admin@example.test', verified: true, claims: { role: 'teacher', districtAdmin: true }, staff: true },
};

const run = (args) => spawnSync(process.execPath, ['scripts/report-unverified-teacher-sign-ins.mjs', ...args], { cwd: repoRoot, encoding: 'utf8', env: process.env });
const typed = ['--project', PROJECT, '--confirm-project', PROJECT];

/** Every account and every document, as they are now: what a write would change. */
const world = async () => {
  const accounts = {};
  let token;
  do {
    const page = await auth.listUsers(1000, token); // eslint-disable-line no-await-in-loop
    for (const user of page.users) {
      accounts[user.uid] = {
        email: user.email ?? null, emailVerified: user.emailVerified, disabled: user.disabled, customClaims: user.customClaims ?? null,
        providers: user.providerData.map((entry) => entry.providerId).sort(), passwordHash: user.passwordHash ?? null,
        tokensValidAfterTime: user.tokensValidAfterTime ?? null, lastRefreshTime: user.metadata.lastRefreshTime ?? null, lastSignInTime: user.metadata.lastSignInTime ?? null,
      };
    }
    token = page.pageToken;
  } while (token);
  const documents = {};
  for (const collection of await db.listCollections()) {
    for (const snapshot of (await collection.get()).docs) documents[snapshot.ref.path] = snapshot.data(); // eslint-disable-line no-await-in-loop
  }
  return { accounts, documents };
};

const temporary = [];
const newDirectory = () => {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'unverified-teacher-emulator-'));
  temporary.push(parent);
  return path.join(parent, 'out');
};

test.before(async () => {
  for (const person of Object.values(PEOPLE)) {
    if (person.google) {
      // A Google-only account: no password, Google as its one provider, the address proved by Google.
      await auth.importUsers([{ uid: person.uid, email: person.email, emailVerified: true, providerData: [{ uid: `google-${person.uid}`, providerId: 'google.com', email: person.email }] }]); // eslint-disable-line no-await-in-loop
    } else {
      await auth.createUser({ uid: person.uid, email: person.email, password: PASSWORD, emailVerified: person.verified }); // eslint-disable-line no-await-in-loop
    }
    if (person.claims) await auth.setCustomUserClaims(person.uid, person.claims); // eslint-disable-line no-await-in-loop
    if (person.staff) await db.doc(`teacherDirectory/${person.email}`).set({ email: person.email, displayName: 'A Made-Up Teacher' }); // eslint-disable-line no-await-in-loop
  }
});

test.after(async () => {
  await auth.deleteUsers(Object.values(PEOPLE).map((person) => person.uid));
  for (const person of Object.values(PEOPLE)) await db.doc(`teacherDirectory/${person.email}`).delete(); // eslint-disable-line no-await-in-loop
  temporary.forEach((directory) => fs.rmSync(directory, { recursive: true, force: true }));
});

test('the seed is what it claims: one Google-only account, one unverified teacher, one claim-carrying account', async () => {
  const { accounts } = await world();
  assert.deepEqual(accounts[PEOPLE.googleTeacher.uid].providers, ['google.com']);
  assert.equal(accounts[PEOPLE.googleTeacher.uid].emailVerified, true);
  assert.deepEqual(accounts[PEOPLE.unverifiedTeacher.uid].providers, ['password']);
  assert.equal(accounts[PEOPLE.unverifiedTeacher.uid].emailVerified, false);
  assert.equal(accounts[PEOPLE.districtAdmin.uid].customClaims.districtAdmin, true);
});

test('the screen: counts only, the one unverified teacher, the one claim, and nothing written', async () => {
  const before = await world();
  const result = run(typed);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /READ ONLY\./);
  assert.match(result.stdout, /Sign-in accounts read: 5\./);
  assert.match(result.stdout, /Teacher sign-ins whose address is NOT verified: 1\./);
  assert.match(result.stdout, /with a password sign-in: 1;/);
  assert.match(result.stdout, /carrying the teacher role on the sign-in itself \(the ones the rules will refuse\): 1\./);
  assert.match(result.stdout, /Accounts whose address is not verified, teacher or not: 2\./);
  assert.match(result.stdout, /"districtAdmin": 1 \(expected 0\)/);
  assert.match(result.stdout, /"platformAdmin": 0 \(expected 0\)/);
  const shown = `${result.stdout}${result.stderr}`;
  assert.doesNotMatch(shown, /@/, 'no address on the screen');
  for (const person of Object.values(PEOPLE)) assert.ok(!shown.includes(person.uid), 'no account id on the screen');
  assert.deepEqual(await world(), before, 'an account or a document changed');
});

test('the private file: the found account only, with its providers and role source; private; nothing written elsewhere', async () => {
  const before = await world();
  const out = newDirectory();
  const result = run([...typed, '--out', out, '--page-size', '2']);
  assert.equal(result.status, 0, result.stderr);
  assert.doesNotMatch(result.stdout.replace(out, ''), /@/, 'no address on the screen');
  assert.deepEqual(fs.readdirSync(out), [REPORT_FILE]);
  assert.equal(fs.statSync(path.join(out, REPORT_FILE)).mode & 0o777, 0o600);
  assert.equal(fs.statSync(out).mode & 0o077, 0, 'the directory is the operator\'s alone');
  const list = fs.readFileSync(path.join(out, REPORT_FILE), 'utf8');
  assert.match(list, /^unverified\.teacher@example\.test \| sign-in: password \| teacher because: the sign-in carries the teacher role; a staff record names this address$/m);
  assert.equal(list.split('\n').filter((line) => line.includes(' | sign-in: ')).length, 1);
  // Nobody who was not found, and nothing of an account but what the line holds.
  for (const key of ['provenTeacher', 'unverifiedNobody', 'googleTeacher', 'districtAdmin']) assert.ok(!list.includes(PEOPLE[key].email), `${key} is not a finding`);
  for (const person of Object.values(PEOPLE)) assert.ok(!list.includes(person.uid), 'no account id in the file');
  for (const hash of Object.values(before.accounts).map((entry) => entry.passwordHash).filter(Boolean)) assert.ok(!list.includes(hash), 'no password hash in the file');
  assert.ok(Object.values(before.accounts).some((entry) => entry.passwordHash), 'the emulator returned password hashes, so the check above checked something');
  assert.deepEqual(await world(), before, 'an account or a document changed');
  // The same directory a second time is refused, and nothing is written over.
  const again = run([...typed, '--out', out]);
  assert.equal(again.status, 2);
  assert.equal(fs.readFileSync(path.join(out, REPORT_FILE), 'utf8'), list);
});

test('once the address is verified the account is no longer found', async () => {
  await auth.updateUser(PEOPLE.unverifiedTeacher.uid, { emailVerified: true });
  try {
    const result = run(typed);
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /Teacher sign-ins whose address is NOT verified: 0\./);
  } finally {
    await auth.updateUser(PEOPLE.unverifiedTeacher.uid, { emailVerified: false });
  }
});
