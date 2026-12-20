// THE PRE-PRODUCTION RESET CLEARS THE GOAL COLLECTIONS, MEASURED IN THE EMULATORS (the goal-setting build, slice S1c;
// the S1b audit's note: the reset had been read and tested on the platform only).
//
//   npm run test:student-deletion:emulator   (CI: full-platform-suite.yml, job firestore-certifications-classes)
//
// It seeds the three goal collections (studentGoals, studentGoalCheckIns, studentGoalWords), a student roster row, and
// configuration the reset must keep (a class, a setting, a question-bank item, the grades connection-test sentinel).
// A teacher who is not the root administrator is refused and nothing is deleted. The root administrator's dry run
// counts exactly what was seeded; the real resetPreproductionTestData then leaves the three goal collections empty,
// reports the same counts as deleted, and leaves the configuration as it was.
//
// It starts by emptying both emulators, as studentDeletion.test.mjs does before each of its worlds, so it reads nothing
// another file left and its result does not depend on file order; the other file in this glob does the same, so the
// reset here wipes nothing it relies on.
//
// EMULATOR ONLY: a demo- project, and it stops at once without the emulators.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../..');
const require = createRequire(import.meta.url);
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'This suite runs only inside the Firestore emulator (npm run test:student-deletion:emulator).');
assert.ok(process.env.FIREBASE_AUTH_EMULATOR_HOST, 'This suite runs only inside the Auth emulator (npm run test:student-deletion:emulator).');
assert.match(String(process.env.GCLOUD_PROJECT || ''), /^demo-/, 'a demo- project, which no real project can be');

const fns = require(path.join(repo, 'functions/index.js'));
const admin = require(path.join(repo, 'functions/node_modules/firebase-admin'));
const db = admin.firestore();
const { ROOT_ADMIN_EMAIL } = require(path.join(repo, 'functions/shared/rolePolicyIdentity.cjs'));

const rootRequest = (data) => ({
  auth: { uid: 'goals-reset-root', token: { role: 'teacher', admin: true, rootAdmin: true, email: ROOT_ADMIN_EMAIL, email_verified: true } },
  data,
  rawRequest: { headers: {} },
});
const teacherRequest = (data) => ({
  auth: { uid: 'goals-reset-teacher', token: { role: 'teacher', email: 'teacher.goals@example.test', email_verified: true } },
  data,
  rawRequest: { headers: {} },
});

const clearEmulators = async () => {
  const project = process.env.GCLOUD_PROJECT;
  assert.equal((await fetch(`http://${process.env.FIRESTORE_EMULATOR_HOST}/emulator/v1/projects/${project}/databases/(default)/documents`, { method: 'DELETE' })).status, 200);
  assert.equal((await fetch(`http://${process.env.FIREBASE_AUTH_EMULATOR_HOST}/emulator/v1/projects/${project}/accounts`, { method: 'DELETE' })).status, 200);
};

const GOAL_SEED = {
  studentGoals: { 'g-1': { studentId: 'zz-goal-1', classId: 'class-goals', status: 'active' }, 'g-2': { studentId: 'zz-goal-2', classId: 'class-goals', status: 'switched' } },
  studentGoalCheckIns: { 'g-1__2026-12-14': { goalId: 'g-1', studentId: 'zz-goal-1', weekKey: '2026-12-14' } },
  studentGoalWords: { 'g-1': { goalId: 'g-1', studentId: 'zz-goal-1', text: 'Faster at slope.' }, 'g-3': { goalId: 'g-3', studentId: 'zz-goal-2', text: 'Ask sooner.' }, 'g-4': { goalId: 'g-4', studentId: 'zz-goal-2', text: 'Check my signs.' } },
};
const KEPT = {
  'classes/class-goals': { name: 'Math 8', teacherOfRecord: 'teacher.goals@example.test', status: 'active' },
  'settings/goals-reset-probe': { value: 'kept' },
  'pathQuestionBank/goals-reset-probe': { courseId: 'grade8', active: true },
  'grades/test_connection': { probe: true },
};
const GOAL_COLLECTIONS = Object.keys(GOAL_SEED);

const ids = async (name) => (await db.collection(name).get()).docs.map((doc) => doc.id).sort();
const kept = async () => Object.fromEntries(await Promise.all(Object.keys(KEPT).map(async (key) => [key, (await db.doc(key).get()).data() ?? null])));
const goalIds = async () => Object.fromEntries(await Promise.all(GOAL_COLLECTIONS.map(async (name) => [name, await ids(name)])));
const seededIds = () => Object.fromEntries(GOAL_COLLECTIONS.map((name) => [name, Object.keys(GOAL_SEED[name]).sort()]));

test('the pre-production reset: a teacher is refused with nothing deleted; the root administrator\'s preview counts the goal collections, and the reset empties them and keeps the configuration', async () => {
  await clearEmulators();
  for (const [name, docs] of Object.entries(GOAL_SEED)) {
    for (const [id, data] of Object.entries(docs)) {
      // eslint-disable-next-line no-await-in-loop
      await db.collection(name).doc(id).set(data);
    }
  }
  for (const [key, data] of Object.entries(KEPT)) {
    // eslint-disable-next-line no-await-in-loop
    await db.doc(key).set(data);
  }
  await db.doc('grades/zz-goal-1').set({ firstName: 'Probe', lastName: 'Goal', classId: 'class-goals', status: 'active' });

  // Not the root administrator: refused, and nothing is deleted.
  const refused = await fns.resetPreproductionTestData.run(teacherRequest({ confirmation: 'RESET TEST DATA' })).then(() => null, (error) => error);
  assert.equal(refused?.code, 'permission-denied', String(refused?.message || 'not refused'));
  assert.deepEqual(await goalIds(), seededIds(), 'a refused caller deletes nothing');
  assert.deepEqual(await kept(), KEPT);

  // The preview counts exactly what is there, and changes nothing.
  const preview = await fns.resetPreproductionTestData.run(rootRequest({ dryRun: true }));
  assert.equal(preview.dryRun, true);
  for (const name of GOAL_COLLECTIONS) assert.equal(preview.collections[name], Object.keys(GOAL_SEED[name]).length, `the preview counts ${name}`);
  assert.deepEqual(await goalIds(), seededIds(), 'the preview deletes nothing');

  // The reset.
  const done = await fns.resetPreproductionTestData.run(rootRequest({ confirmation: 'RESET TEST DATA' }));
  assert.equal(done.success, true);
  assert.deepEqual(await goalIds(), Object.fromEntries(GOAL_COLLECTIONS.map((name) => [name, []])), 'the three goal collections are empty');
  for (const name of GOAL_COLLECTIONS) assert.equal(done.deletedRecords[name], preview.collections[name], `the reset deleted what the preview counted in ${name}`);
  assert.deepEqual(await kept(), KEPT, 'the configuration and the connection-test sentinel are kept');
  assert.equal((await db.doc('grades/zz-goal-1').get()).exists, false, 'the student roster row is test data, and goes');
});
