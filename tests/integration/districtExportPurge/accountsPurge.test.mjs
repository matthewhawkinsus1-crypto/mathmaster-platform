// THE SIGN-IN ACCOUNTS AND STORED FILES OF AN ENDED DISTRICT, PURGED END TO END,
// IN THE EMULATORS (gap 18 of the two-district rehearsal: the accounts purge had
// no practice path, so a rehearsal could run its dry run but not the deletion).
//
// The real scripts, as an operator types them, against the Firestore, Auth and
// Storage emulators through the real Admin SDK (scripts/lib/districtDataCli.mjs
// openAdminServices opens the three emulators, with no credentials, only when all
// three are set and the project is a demo- project):
//
//   1. two made-up districts, both stamped: "south-test" ended long enough ago to
//      be purged, "north-test" active; each with sign-in accounts and a stored
//      file, plus an account and a file that are nobody's;
//   2. south exported, the export read back;
//   3. the accounts purge: its dry run, then --execute;
//   4. every account and file the export proves is south's is gone; north's, the
//      unproven one and the stranger are all still there; the database is exactly
//      what it was (this step writes nothing to it); the certificate says complete.
//
//   npm run test:district-export-purge:emulator   (Firestore, Auth and Storage)
//
// EMULATOR ONLY: it stops at once unless all three emulators are set and the
// project is a demo- project.

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { DEFAULT_PURGE_AFTER_END_DAYS } from '../../../functions/shared/districtRecord.mjs';
import { encodeFirestoreValue } from '../../../scripts/lib/districtExport.mjs';
import { ACCOUNT_CERTIFICATE_FILE } from '../../../scripts/lib/districtAccountPurge.mjs';
import { adminServicesAreEmulated } from '../../../scripts/lib/districtDataCli.mjs';
import { isEmulatorOnlyProject, seedEmulator, testDistrictFixture } from '../../../scripts/lib/districtTestFixture.mjs';
import { assertBackendRefused, mixedBackendCases } from '../support/backendRefusal.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PROJECT = process.env.GCLOUD_PROJECT || 'demo-district-export-purge';
const { FIRESTORE_EMULATOR_HOST: HOST, FIREBASE_AUTH_EMULATOR_HOST: AUTH_HOST, FIREBASE_STORAGE_EMULATOR_HOST: STORAGE_HOST } = process.env;
assert.ok(HOST && AUTH_HOST && STORAGE_HOST, 'This test runs only inside the Firestore, Auth and Storage emulators (npm run test:district-export-purge:emulator).');
assert.ok(isEmulatorOnlyProject(PROJECT), `"${PROJECT}" is not a demo- project.`);
assert.ok(adminServicesAreEmulated(PROJECT), 'the tool would open the emulators for this project');
const BUCKET = `${PROJECT}.appspot.com`;

const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));
const { initializeApp } = functionsRequire('firebase-admin/app');
const { getFirestore, Timestamp, GeoPoint } = functionsRequire('firebase-admin/firestore');
const { getAuth } = functionsRequire('firebase-admin/auth');
const { getStorage } = functionsRequire('firebase-admin/storage');
const app = initializeApp({ projectId: PROJECT, storageBucket: BUCKET }, 'accounts-purge-emulator-test');
const db = getFirestore(app);
const auth = getAuth(app);
const bucket = getStorage(app).bucket(BUCKET);
const values = {
  timestamp: (iso) => Timestamp.fromDate(new Date(iso)),
  reference: (documentPath) => db.doc(documentPath),
  bytes: (text) => Buffer.from(text),
  geopoint: (latitude, longitude) => new GeoPoint(latitude, longitude),
};

const workDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'district-accounts-e2e-'));
test.after(() => fs.rmSync(workDirectory, { recursive: true, force: true }));
let directoryCount = 0;
const newDirectory = (name) => path.join(workDirectory, `${name}-${directoryCount += 1}`);
const daysAgo = (days) => new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
const script = (name, args) => spawnSync(process.execPath, [`scripts/${name}`, ...args], { cwd: repoRoot, encoding: 'utf8', env: { ...process.env } });

const everything = async () => {
  const found = {};
  const walk = async (collection) => {
    for (const ref of await collection.listDocuments()) {
      const snapshot = await ref.get();
      if (snapshot.exists) found[ref.path] = encodeFirestoreValue(snapshot.data());
      for (const sub of await ref.listCollections()) await walk(sub);
    }
  };
  for (const collection of await db.listCollections()) await walk(collection);
  return found;
};
const accounts = async () => (await auth.listUsers(1000)).users.map((user) => user.uid).sort();
const files = async () => (await bucket.getFiles())[0].map((file) => file.name).sort();

// Each district: a teacher directory record as the platform keeps one (keyed by the email, with the account's uid),
// the fixture's students, and a sign-in account per person; a file of its assignment, labelled as the backend labels one.
const teacherOf = (district) => ({ email: `teacher@${district}.example.org`, uid: `t-${district}` });
const seedDistrict = async (district, record) => {
  const documents = testDistrictFixture({ district, students: 2, stamped: true, values, record });
  const { email, uid } = teacherOf(district);
  documents[`teacherDirectory/${email}`] = { email, uid, name: 'T. Example', district };
  return documents;
};
const accountsOf = async (district) => {
  const { email, uid } = teacherOf(district);
  await auth.createUser({ uid, email });
  await auth.setCustomUserClaims(uid, { role: 'teacher' });
  for (const index of [1, 2]) {
    const studentId = `${district}-stu-${index}`;
    const studentUid = `student:${studentId.toUpperCase()}`;
    await auth.createUser({ uid: studentUid });
    await auth.setCustomUserClaims(studentUid, { role: 'student', studentId });
  }
  const assignmentId = `${district}-assignment-1`;
  await bucket.file(`classroomResources/${uid}/${assignmentId}/handout.txt`).save('a made-up handout', {
    metadata: { metadata: { mathMasterAssignmentId: assignmentId, mathMasterTeacherUid: uid } },
  });
};

test('the sign-in accounts and stored files the export proves are an ended district\'s are deleted, and nothing else', async () => {
  // A clean start in all three emulators.
  assert.equal((await fetch(`http://${HOST}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' })).status, 200);
  assert.equal((await fetch(`http://${AUTH_HOST}/emulator/v1/projects/${PROJECT}/accounts`, { method: 'DELETE' })).status, 200);
  await bucket.deleteFiles({ force: true }).catch(() => {});

  // 1. Two districts: south ended long enough ago, north active.
  await seedEmulator(db, {
    ...await seedDistrict('south-test', { status: 'ended', endedAt: daysAgo(DEFAULT_PURGE_AFTER_END_DAYS + 1) }),
    ...await seedDistrict('north-test', {}),
  }, { project: PROJECT });
  await accountsOf('south-test');
  await accountsOf('north-test');
  // South's second student also signs in with Google, linked as linkGoogleAccount leaves it.
  const googleEmail = 'kid.two@south-test.example.org';
  await db.doc(`studentDirectory/${googleEmail}`).set({ email: googleEmail, uid: 'g-south-kid', studentId: 'south-test-stu-2', district: 'south-test' });
  await auth.createUser({ uid: 'g-south-kid', email: googleEmail });
  await auth.setCustomUserClaims('g-south-kid', { role: 'student', studentId: 'south-test-stu-2' });
  // An account that names one of south's students in its claims but is not that student's sign-in: unproven, left.
  await auth.createUser({ uid: 'stray-account' });
  await auth.setCustomUserClaims('stray-account', { role: 'student', studentId: 'south-test-stu-1' });
  await auth.createUser({ uid: 'nobody', email: 'nobody@example.org' });
  await bucket.file('elsewhere/notes.txt').save('not a classroom resource');
  const databaseBefore = await everything();
  const southAccounts = ['g-south-kid', 'student:SOUTH-TEST-STU-1', 'student:SOUTH-TEST-STU-2', 't-south-test'];
  const southFile = 'classroomResources/t-south-test/south-test-assignment-1/handout.txt';
  const accountsBefore = await accounts();
  const filesBefore = await files();
  assert.ok(southAccounts.every((uid) => accountsBefore.includes(uid)) && filesBefore.includes(southFile), 'seeded');

  // 2. South exported.
  const exportDir = newDirectory('export');
  const exported = script('export-district-data.mjs', ['--district', 'south-test', '--execute', '--project', PROJECT, '--out', exportDir]);
  assert.equal(exported.status, 0, exported.stdout + exported.stderr);

  // 3. The dry run, then the deletion.
  const base = ['--district', 'south-test', '--export', exportDir];
  const dry = script('purge-district-accounts.mjs', base);
  assert.equal(dry.status, 0, dry.stdout + dry.stderr);
  assert.match(dry.stdout, /DRY RUN/);
  assert.deepEqual([await accounts(), await files()], [accountsBefore, filesBefore], 'a dry run deletes nothing');

  const out = newDirectory('certificate');
  const execute = [...base, '--execute', '--project', PROJECT, '--bucket', BUCKET,
    '--i-understand-this-deletes', '--delete-sign-in-accounts-and-files', '--operator', 'Test Operator', '--out', out];
  // Audit finding 6: --execute without --plan writes the list for review, names nobody on the terminal, and deletes nothing.
  const planning = script('purge-district-accounts.mjs', execute);
  assert.equal(planning.status, 0, planning.stdout + planning.stderr);
  assert.match(planning.stdout, /^PLAN WRITTEN\. Nothing was deleted\.\n\nWould delete 3 student and 1 teacher sign-in accounts and 1 stored files of district "south-test"\./);
  const planSha256 = /--plan ([0-9a-f]{64})/.exec(planning.stdout)[1];
  assert.match(planning.stdout, /--acknowledge-unlabelled-accounts 4\n/);
  assert.ok(!southAccounts.some((uid) => (planning.stdout + planning.stderr).includes(uid)), 'no account is named on the terminal');
  assert.deepEqual([await accounts(), await files()], [accountsBefore, filesBefore], 'planning deletes nothing');
  const plan = JSON.parse(fs.readFileSync(path.join(out, 'account-purge-plan.json'), 'utf8'));
  assert.deepEqual([...plan.accounts].sort(), [...southAccounts].sort());
  assert.deepEqual(plan.files, [southFile]);
  // A wrong plan: refused, nothing deleted.
  const wrong = script('purge-district-accounts.mjs', [...execute, '--plan', '0'.repeat(64)]);
  assert.equal(wrong.status, 1);
  assert.match(wrong.stderr, /is not the list --plan was printed for[\s\S]*Nothing was deleted\./);
  assert.deepEqual([await accounts(), await files()], [accountsBefore, filesBefore]);
  // R6, the audit's case: one student taken out of the reviewed file, the printed sha256 typed. Refused, nothing deleted.
  const planFile = path.join(out, 'account-purge-plan.json');
  const original = fs.readFileSync(planFile, 'utf8');
  const spared = JSON.parse(original);
  const sparedUid = spared.accounts.find((uid) => uid.startsWith('student:'));
  spared.accounts = spared.accounts.filter((uid) => uid !== sparedUid);
  fs.writeFileSync(planFile, `${JSON.stringify(spared, null, 2)}\n`);
  const edited = script('purge-district-accounts.mjs', [...execute, '--plan', planSha256]);
  assert.equal(edited.status, 1, edited.stdout + edited.stderr);
  assert.match(edited.stderr, /was edited, reordered or cut after it was written\. Nothing was deleted\./);
  assert.deepEqual([await accounts(), await files()], [accountsBefore, filesBefore], 'the spared student, and everyone else, is still there');
  fs.writeFileSync(planFile, original);
  // Unlabelled accounts not acknowledged: refused.
  const unacknowledged = script('purge-district-accounts.mjs', [...execute, '--plan', planSha256]);
  assert.equal(unacknowledged.status, 1, unacknowledged.stdout + unacknowledged.stderr);
  assert.match(unacknowledged.stderr, /carry no district label[\s\S]*Nothing was deleted\./);
  assert.deepEqual([await accounts(), await files()], [accountsBefore, filesBefore]);
  // The reviewed plan: deleted.
  const run = script('purge-district-accounts.mjs', [...execute, '--plan', planSha256, '--acknowledge-unlabelled-accounts', '4']);
  assert.equal(run.status, 0, run.stdout + run.stderr);
  assert.match(run.stderr, new RegExp(`^Backend: the EMULATORS \\(Firestore at [^,]+, Auth at [^,]+, Storage at [^)]+\\) for ${PROJECT}, not a real project\\.$`, 'm'));

  // 4. South's accounts and file are gone; everything else is still there.
  assert.deepEqual(await accounts(), accountsBefore.filter((uid) => !southAccounts.includes(uid)));
  assert.ok((await accounts()).includes('stray-account') && (await accounts()).includes('t-north-test') && (await accounts()).includes('student:NORTH-TEST-STU-1'));
  assert.deepEqual(await files(), filesBefore.filter((name) => name !== southFile));
  assert.deepEqual(await everything(), databaseBefore, 'this step writes nothing to the database');
  const certificate = JSON.parse(fs.readFileSync(path.join(out, ACCOUNT_CERTIFICATE_FILE), 'utf8'));
  assert.equal(certificate.complete, true);
  assert.deepEqual([certificate.deleted.studentAccounts, certificate.deleted.teacherAccounts, certificate.deleted.files, certificate.remaining], [3, 1, 1, []]);
  assert.ok(certificate.notDeleted.unproven.some((entry) => /stray-account/.test(entry.what)), 'the account that only looks like the district\'s is named, not deleted');
});

test('a mixed backend is refused before anything opens: the accounts purge never deletes real accounts after checking the emulator (audit finding 1)', async () => {
  const before = [await accounts(), await files(), await everything()];
  const hosts = { firestore: process.env.FIRESTORE_EMULATOR_HOST, auth: process.env.FIREBASE_AUTH_EMULATOR_HOST, storage: process.env.FIREBASE_STORAGE_EMULATOR_HOST };
  const cases = mixedBackendCases({ services: ['firestore', 'auth', 'storage'], demoProject: PROJECT, hosts });
  assert.ok(cases.length >= 9, `the mixed states were built (${cases.length})`);
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'mixed-accounts-'));
  for (const testCase of cases) {
    assertBackendRefused({
      tool: 'scripts/purge-district-accounts.mjs',
      testCase,
      args: (project) => ['--district', 'south-test', '--export', path.join(work, 'export'), '--execute', '--project', project, '--bucket', `${project}.appspot.com`,
        '--i-understand-this-deletes', '--delete-sign-in-accounts-and-files', '--operator', 'Test Operator', '--out', path.join(work, 'out')],
    });
  }
  assert.deepEqual(fs.readdirSync(work), [], 'no file was written');
  fs.rmSync(work, { recursive: true, force: true });
  assert.deepEqual([await accounts(), await files(), await everything()], before, 'no account, file or record changed');
});
