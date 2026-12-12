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
  teamsNoticeJobs: 'name',
  gradeTransferSnapshots: 'name',
  'liveChallengeRooms/standings': 'name',
  'liveChallengeRooms/rounds': 'name',
  'liveChallengeRooms/hostRounds': 'name',
  'classes/classPointAnnouncements': 'name',
  'teamsSyncClasses/gradebook': 'record',
  'teamsSyncClasses/reportCard': 'record',
  'teamsSyncClasses/mirror': 'record',
  teamsSyncClasses: 'id',
  disciplineSettings: 'id',
  'districts/status': 'id',
  // Not group 2: the outside-ids lookup, which nothing writes yet. By the lead's
  // decision (O8 of the outside-ids design) the deletion learns it in the change that
  // writes the first entry, when its lifecycle test turns red; only its store may
  // name the collection (O4).
  outsideIds: 'id',
});
/**
 * KEPT BY DEFAULT (the owner's deletion rule, 2026-12-12, group 3): records about the
 * student a district may be required to keep. A deletion keeps them and says so
 * (`keptRecords`, by collection); the district's request deletes them too (and takes
 * the student out of the audit entries); the district purge takes them at contract end.
 */
export const KEPT = Object.freeze({
  parentContactLogs: 'name',
  familyMessages: 'name',
  adminAuditLog: 'name',
  studentAccountMerges: 'name',
  disciplineIncidents: 'record',
  'studentAccountMerges/parts': 'record',
});
/** What `keptRecords` counts: the top-level collections of KEPT (a merge's parts go with it). */
const KEPT_COUNTED = Object.freeze(['adminAuditLog', 'disciplineIncidents', 'familyMessages', 'parentContactLogs', 'studentAccountMerges']);
/** Shared documents that keep existing, with the student taken out of them: no trace may remain. */
const SCRUBBED = Object.freeze([
  'assignments', 'assignmentOverrideArchives', 'liveChallengeMatchResults', 'liveChallengeReports', 'liveChallengePrivate/rounds', 'disciplineStatus',
  // Group 1 of the owner's deletion rule (2026-12-12): the student's entry inside a record that is not theirs alone.
  'classroomGradeCheckpointState', 'classroomSectionGradeCheckpointState', 'weeklyPathClassroomSyncs', 'testCycleOperations',
  'testCycleAnswerReleases', 'teamsSyncTargets', 'teamsSyncLedger',
]);

/**
 * A CLASSMATE beside the student in every shared record group 1 scrubs: their entry must
 * come through the deletion exactly as it was. Added to the seed's own documents.
 */
const CLASSMATE = 'zz-classmate-4410';
const CLASSMATE_ENTRIES = Object.freeze({
  'classroomGradeCheckpointState/zzp-assign-1': (data) => ({ ...data, pendingStudentDueAt: { ...data.pendingStudentDueAt, [CLASSMATE]: '2026-12-12T05:59:00.000Z' } }),
  'classroomSectionGradeCheckpointState/zzp-assign-1': (data) => ({ ...data, pendingStudentFinalAt: { ...data.pendingStudentFinalAt, [CLASSMATE]: '2026-12-13T05:59:00.000Z' } }),
  'weeklyPathClassroomSyncs/zzp-class-1__2026-12-07': (data) => ({ ...data, publishedByStudentId: { ...data.publishedByStudentId, [CLASSMATE]: { at: 1765400000000, points: 70, score: 0.7 } } }),
  'testCycleAnswerReleases/zzp-assign-1': (data) => ({ ...data, test: { ...data.test, coveredKeys: [...data.test.coveredKeys, `${CLASSMATE}#1.0`] } }),
  'teamsSyncLedger/zzp-class-1~SHA40': (data) => ({ ...data, entry: { ...data.entry, cells: { ...data.entry.cells, [CLASSMATE]: { pending: null, written: { value: 77 } } } } }),
  'teamsSyncTargets/zzp-class-1~SHA40': (data) => ({ ...data, target: { ...data.target, rows: [...data.target.rows, { grade: 77, sisStudentId: '880044101', studentId: CLASSMATE }] } }),
});
const operationPath = (seed) => Object.keys(seed).find((place) => place.startsWith('testCycleOperations/'));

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

const clearEmulators = async () => {
  const project = process.env.GCLOUD_PROJECT;
  assert.equal((await fetch(`http://${process.env.FIRESTORE_EMULATOR_HOST}/emulator/v1/projects/${project}/databases/(default)/documents`, { method: 'DELETE' })).status, 200);
  assert.equal((await fetch(`http://${process.env.FIREBASE_AUTH_EMULATOR_HOST}/emulator/v1/projects/${project}/accounts`, { method: 'DELETE' })).status, 200);
};

/** Seeds the student and the classmate, runs the real deletion with `request`, and checks what every deletion must hold. */
const deleteAndRead = async (request) => {
  await clearEmulators();
  const operation = operationPath(SEED);
  const withClassmate = (place, data) => {
    if (CLASSMATE_ENTRIES[place]) return CLASSMATE_ENTRIES[place](data);
    if (place === operation) return { ...data, targetStudentIds: [...data.targetStudentIds, CLASSMATE], results: { ...data.results, [CLASSMATE]: { at: 1765400000000, outcome: 'applied' } } };
    return data;
  };
  for (const [documentPath, { data }] of Object.entries(SEED)) await db.doc(documentPath).set(withClassmate(documentPath, data));
  const studentUid = `student:${STUDENT.toUpperCase()}`;
  await auth.createUser({ uid: studentUid });
  await auth.setCustomUserClaims(studentUid, { role: 'student', studentId: STUDENT });
  await auth.createUser({ uid: GOOGLE_UID, email: GOOGLE_EMAIL, displayName: 'Quillon Vantress' });
  const before = await everything();
  assert.equal(Object.keys(SEED).filter((place) => Object.hasOwn(before, place)).length, Object.keys(SEED).length, 'every seeded document is there');

  logged.length = 0;
  const result = await fns.permanentlyDeleteStudent.run(rootRequest({ studentId: STUDENT, confirmation: `DELETE ${STUDENT}`, ...request }));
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

  // The classmate beside them in each record group 1 scrubs is untouched: entry for entry, field for field.
  for (const place of [...Object.keys(CLASSMATE_ENTRIES), operation]) {
    const kept = JSON.stringify(after[place]);
    assert.ok(kept.includes(CLASSMATE), `${place}: the classmate's entry is still there`);
    const expected = withClassmate(place, SEED[place].data);
    const strip = (value) => JSON.parse(JSON.stringify(value, (key, item) => {
      if (Array.isArray(item)) return item.filter((entry) => !String(JSON.stringify(entry)).includes(STUDENT));
      if (item && typeof item === 'object') return Object.fromEntries(Object.entries(item).filter(([name]) => name !== STUDENT));
      return item;
    }));
    assert.deepEqual(after[place], strip(expected), `${place}: only the student's entry is gone; everything else is as it was`);
  }

  // Every document left that still names the student, by collection.
  const left = {};
  for (const [place, data] of Object.entries(after)) {
    const traces = tracesIn(place + JSON.stringify(data));
    if (!traces.length) continue;
    const collection = SEED[place]?.collection ?? `(not seeded) ${place}`;
    left[collection] = [...new Set([...(left[collection] ?? []), ...traces])];
  }
  return { result, left, before, after };
};

/** The collections still naming the student are exactly `expected`, each ranked as it says. */
const assertLeft = (left, expected) => {
  const found = Object.keys(left).sort();
  const pinned = Object.keys(expected).sort();
  assert.deepEqual(found.filter((collection) => !pinned.includes(collection)), [], 'a NEW leftover: the deletion leaves a trace in a collection not on the list');
  assert.deepEqual(pinned.filter((collection) => !found.includes(collection)), [], 'a leftover is FIXED: take it off LEFTOVERS and off the deletion trace document');
  // One ranked 'name' still holds the student's name; one ranked lower does not.
  for (const [collection, rank] of Object.entries(expected)) {
    const named = left[collection].some((trace) => ['Quillon', 'Vantress', 'quillon.vantress'].includes(trace));
    assert.equal(named, rank === 'name', `${collection}: ranked "${rank}", and it ${named ? 'does' : 'does not'} hold the name (${left[collection].join(', ')})`);
  }
};

test('a permanent deletion of a student who used everything: what is left, ranked, and what is kept and said to be kept', async () => {
  const { result, left } = await deleteAndRead({});
  assertLeft(left, { ...KEPT, ...LEFTOVERS });
  assert.deepEqual(Object.keys(result.keptRecords).sort(), KEPT_COUNTED, 'the result says what was kept, by collection');
  Object.values(result.keptRecords).forEach((count) => assert.ok(count >= 1));
});

test('the district asks for the kept records too: they go, and the audit entries stay without the student', async () => {
  // A wrong confirmation is refused before anything is written.
  await clearEmulators();
  for (const [documentPath, { data }] of Object.entries(SEED)) await db.doc(documentPath).set(data);
  const seeded = await everything();
  await assert.rejects(
    fns.permanentlyDeleteStudent.run(rootRequest({ studentId: STUDENT, confirmation: `DELETE ${STUDENT}`, deleteKeptRecords: true, keptRecordsConfirmation: `DELETE ${STUDENT}` })),
    /Deleting the kept records too requires the exact confirmation/,
  );
  assert.deepEqual(await everything(), seeded, 'a refused request writes nothing');

  const { result, left, after } = await deleteAndRead({ deleteKeptRecords: true, keptRecordsConfirmation: `DELETE THE KEPT RECORDS OF ${STUDENT}` });
  assertLeft(left, LEFTOVERS);
  assert.deepEqual(result.keptRecords, {}, 'nothing kept');
  const audits = Object.entries(SEED).filter(([, { collection }]) => collection === 'adminAuditLog').map(([place]) => place);
  assert.ok(audits.length >= 1);
  audits.forEach((place) => {
    assert.ok(Object.hasOwn(after, place), 'the audit entry itself stays');
    assert.equal(after[place].action, SEED[place].data.action, 'what was done stays');
    assert.match(after[place].target, /^deleted-student:[0-9a-f]{16}$/, 'the student is replaced by the deletion receipt');
  });
});
