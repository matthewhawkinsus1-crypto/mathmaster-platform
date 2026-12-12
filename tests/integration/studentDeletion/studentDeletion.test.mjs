// WHAT A PERMANENT STUDENT DELETION LEAVES BEHIND, MEASURED IN THE EMULATORS.
//
//   npm run test:student-deletion:emulator
//
// The public site says "a student's records can be deleted when the district
// asks" (docs/commercial/2026-12-11-site-claims-ledger.md, P9). This seeds ONE
// made-up student everywhere the code writes about one student
// (studentDeletionSeed.json: 104 documents, one per collection a writer stores
// a student in, built from each writer's own shape), and a sign-in account and
// a linked Google account. It then runs the real permanentlyDeleteStudent as
// the root administrator, and reads back everything in Firestore and Auth, and
// every line the functions logged, for any trace of that student: the id (in
// any case), the first and last name, the email, the district number, the
// Google uid and the Live Challenge player key.
//
// LEFTOVERS PINS TODAY'S FINDINGS, ranked by how identifying they are
// (docs/plans/2026-12-11-student-deletion-trace.md). It is not the target. When
// a fix closes one, this fails and names it: take it off the list, and off the
// trace document. A new leftover fails it too. Nothing here changes product
// code.
//
// EMULATOR ONLY: a demo- project, and it stops at once without the emulators.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../..');
const require = createRequire(import.meta.url);
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'This suite runs only inside the Firestore emulator (npm run test:student-deletion:emulator).');
assert.ok(process.env.FIREBASE_AUTH_EMULATOR_HOST, 'This suite runs only inside the Auth emulator (npm run test:student-deletion:emulator).');
assert.match(String(process.env.GCLOUD_PROJECT || ''), /^demo-/, 'a demo- project, which no real project can be');

const SEED = JSON.parse(fs.readFileSync(path.join(here, 'studentDeletionSeed.json'), 'utf8'));
const STUDENT = 'zz-probe-7731';
const GOOGLE_UID = 'g-zzprobe7731';
const GOOGLE_EMAIL = 'quillon.vantress@student.example.test';
/** Everything that names this student: id, names, email, district number, Google uid, player key. */
const TRACES = [STUDENT, 'Quillon', 'Vantress', 'quillon.vantress', '990077311', GOOGLE_UID, 'pk-zzprobe7731'];
const tracesIn = (text) => TRACES.filter((trace) => String(text).toLowerCase().includes(trace.toLowerCase()));

/**
 * TODAY'S LEFTOVERS: each collection that still names the student after the deletion,
 * with how identifying it is. 'name': the student's name (and id) with what they did;
 * 'record': the student id with their work, grades, conduct or plans; 'id': the id
 * (or district number) in a list or a queue.
 */
export const LEFTOVERS = Object.freeze({
  parentContactLogs: 'name',
  familyMessages: 'name',
  teamsNoticeJobs: 'name',
  gradeTransferSnapshots: 'name',
  studentAccountMerges: 'name',
  adminAuditLog: 'name',
  'liveChallengeRooms/standings': 'name',
  'liveChallengeRooms/rounds': 'name',
  'liveChallengeRooms/hostRounds': 'name',
  'classes/classPointAnnouncements': 'name',
  disciplineIncidents: 'record',
  testCycleRecords: 'record',
  testCycleCorrectionPlans: 'record',
  testCycleRetestPlans: 'record',
  'teamsSyncClasses/gradebook': 'record',
  'teamsSyncClasses/reportCard': 'record',
  'teamsSyncClasses/mirror': 'record',
  teamsSyncLedger: 'record',
  'studentAccountMerges/parts': 'record',
  weeklyPathGoalSnapshots: 'record',
  latePassUses: 'record',
  testCycleOperations: 'id',
  testCycleAnswerReleases: 'id',
  teamsSyncClasses: 'id',
  teamsSyncTargets: 'id',
  weeklyPathClassroomSyncs: 'id',
  classroomPushQueue: 'id',
  classroomGradeCheckpointState: 'id',
  classroomSectionGradeCheckpointState: 'id',
  disciplineSettings: 'id',
  'districts/status': 'id',
  outsideIds: 'id',
});
/** Shared documents that keep existing, with the student taken out of them: no trace may remain. */
const SCRUBBED = Object.freeze(['assignments', 'assignmentOverrideArchives', 'liveChallengeMatchResults', 'liveChallengeReports', 'liveChallengePrivate/rounds', 'disciplineStatus']);

const logged = [];
for (const level of ['log', 'info', 'warn', 'error', 'debug']) {
  const original = console[level].bind(console);
  console[level] = (...args) => { logged.push(args.map((arg) => (typeof arg === 'string' ? arg : JSON.stringify(arg))).join(' ')); original(...args); };
}

const fns = require(path.join(repo, 'functions/index.js'));
const admin = require(path.join(repo, 'functions/node_modules/firebase-admin'));
const db = admin.firestore();
const auth = admin.auth();
const { ROOT_ADMIN_EMAIL } = require(path.join(repo, 'functions/shared/rolePolicyIdentity.cjs'));
const rootRequest = (data) => ({
  auth: { uid: 'student-deletion-root', token: { role: 'teacher', admin: true, rootAdmin: true, email: ROOT_ADMIN_EMAIL, email_verified: true } },
  data,
  rawRequest: { headers: {} },
});

const everything = async () => {
  const found = {};
  const walk = async (collection) => {
    for (const ref of await collection.listDocuments()) {
      const snapshot = await ref.get();
      if (snapshot.exists) found[ref.path] = snapshot.data();
      for (const sub of await ref.listCollections()) await walk(sub);
    }
  };
  for (const collection of await db.listCollections()) await walk(collection);
  return found;
};

test('a permanent deletion of a student who used everything: what is left, ranked', async () => {
  for (const [documentPath, { data }] of Object.entries(SEED)) await db.doc(documentPath).set(data);
  const studentUid = `student:${STUDENT.toUpperCase()}`;
  await auth.createUser({ uid: studentUid });
  await auth.setCustomUserClaims(studentUid, { role: 'student', studentId: STUDENT });
  await auth.createUser({ uid: GOOGLE_UID, email: GOOGLE_EMAIL, displayName: 'Quillon Vantress' });
  const before = await everything();
  assert.equal(Object.keys(SEED).filter((place) => Object.hasOwn(before, place)).length, Object.keys(SEED).length, 'every seeded document is there');

  logged.length = 0;
  const result = await fns.permanentlyDeleteStudent.run(rootRequest({ studentId: STUDENT, confirmation: `DELETE ${STUDENT}` }));
  assert.equal(result.success, true);
  const after = await everything();

  // The sign-in account and the linked Google account are gone, and nothing the functions logged names the student.
  const accountsLeft = (await auth.listUsers(1000)).users.filter((user) => tracesIn(`${user.uid} ${user.email ?? ''} ${user.displayName ?? ''}`).length);
  assert.deepEqual(accountsLeft.map((user) => user.uid), [], 'no sign-in account of the student is left');
  assert.deepEqual(logged.filter((line) => tracesIn(line).length), [], 'the deletion logs no trace of the student');

  // What the deletion itself writes: one audit entry, with a hashed receipt and no trace.
  const written = Object.keys(after).filter((place) => !Object.hasOwn(before, place));
  assert.equal(written.length, 1, `the deletion writes one record (${written.join(', ')})`);
  assert.match(written[0], /^adminAuditLog\//);
  assert.deepEqual(tracesIn(JSON.stringify(after[written[0]])), [], 'the deletion receipt names nobody');

  // Shared documents that stay: the student is taken out of each.
  for (const [place, { collection }] of Object.entries(SEED)) {
    if (SCRUBBED.includes(collection)) {
      assert.ok(Object.hasOwn(after, place), `${collection} is shared and stays`);
      assert.deepEqual(tracesIn(place + JSON.stringify(after[place])), [], `${collection}: the student is taken out of it`);
    }
  }

  // Every document left that still names the student, by collection: today's findings.
  const left = {};
  for (const [place, data] of Object.entries(after)) {
    const traces = tracesIn(place + JSON.stringify(data));
    if (!traces.length) continue;
    const collection = SEED[place]?.collection ?? `(not seeded) ${place}`;
    left[collection] = [...new Set([...(left[collection] ?? []), ...traces])];
  }
  const found = Object.keys(left).sort();
  const pinned = Object.keys(LEFTOVERS).sort();
  assert.deepEqual(found.filter((collection) => !pinned.includes(collection)), [], 'a NEW leftover: the deletion leaves a trace in a collection not on the list');
  assert.deepEqual(pinned.filter((collection) => !found.includes(collection)), [], 'a leftover is FIXED: take it off LEFTOVERS and off the deletion trace document');
  // A leftover ranked 'name' still holds the student's name; one ranked lower does not.
  for (const [collection, rank] of Object.entries(LEFTOVERS)) {
    const named = left[collection].some((trace) => ['Quillon', 'Vantress', 'quillon.vantress'].includes(trace));
    assert.equal(named, rank === 'name', `${collection}: ranked "${rank}", and it ${named ? 'does' : 'does not'} hold the name (${left[collection].join(', ')})`);
  }
});
