// A GOAL NEEDS A LEVEL TO START FROM, through the deployed callables on a real Firestore (S1-GOAL-NEEDS-EVIDENCE).
// Run through `npm run test:challenge-finish`. The rule, for every pair of levels: tests/platform/studentGoalsNeedEvidence.test.mjs.
//
// A student misses two MODIFIED questions on a skill. Modified work carries no weight, so the skill has no level yet, though
// it has recent misses. The answers are scored by the real mastery trigger.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'Run through npm run test:challenge-finish.');
const functionsRequire = createRequire(path.join(repo, 'functions/index.js'));
// The backend starts the admin app itself, on the emulator's project.
const backend = functionsRequire('./platformEntry.js');
const { getFirestore } = functionsRequire('firebase-admin/firestore');
const db = getFirestore();
const tenancy = await import('../../functions/shared/districtTenancy.mjs');
const { standInDistrictFeaturesForTest } = await import('../../functions/shared/districtFeatureGate.mjs');
const { currentDistrictFeatures } = await import('../../functions/shared/districtFeatures.mjs');
const { resolveDistrictProfile } = await import('../../functions/shared/districtProfile.mjs');

const DISTRICT = resolveDistrictProfile().id;
const STUDENT = 'gne-student';
const DAY = 86_400_000;
const auth = { uid: `student:${STUDENT}`, token: { role: 'student', studentId: STUDENT, [tenancy.DISTRICT_FIELD]: DISTRICT } };
const call = async (name, data = {}) => {
  const restoreFeatures = standInDistrictFeaturesForTest({ ...currentDistrictFeatures(), studentGoals: true });
  const restoreTenancy = tenancy.standInDistrictTenancyForTest({ ...tenancy.DISTRICT_TENANCY, stampNewWrites: true });
  try { return await backend[name].run({ auth, data }); } finally { restoreTenancy(); restoreFeatures(); }
};
const put = (at, data) => db.doc(at).set({ [tenancy.DISTRICT_FIELD]: DISTRICT, ...data });
let answers = 0;
const missQuestion = async ({ modified }) => {
  answers += 1;
  const ref = db.doc(`grades/${STUDENT}/evidenceEvents/gne-${answers}`);
  await ref.set({
    eventKey: ref.id, studentId: STUDENT, occurredAt: Date.now() - DAY + answers, alignmentKeys: ['texas:8.5I'], performance: { score: 0, isCorrect: false, attemptNumber: 1 },
    source: { kind: 'assignment', activityRole: 'practice' }, supportUsage: modified ? { modified: true } : {}, [tenancy.DISTRICT_FIELD]: DISTRICT,
  });
  await backend.updateMyMathPathMasteryFromEvidence.run({ params: { studentId: STUDENT, eventId: ref.id }, data: await ref.get() });
};
const GOAL = { standard: '8.5I', kind: 'keepMissing', target: 'oneLevel', plan: { when: 'getOneWrong', will: 'askMyTeacher' } };
const goalsOnRecord = async () => (await db.collection('studentGoals').where('studentId', '==', STUDENT).get()).docs.map((doc) => doc.data());

test('a skill with misses and no level is neither offered nor accepted, and nothing is written; at Needs Attention it is both', async () => {
  await put('classes/gne-class', { classId: 'gne-class', teacherOfRecord: 'gne.teacher@example.test', status: 'active' });
  await put(`grades/${STUDENT}`, { classId: 'gne-class', status: 'active', displayName: 'Made Up' });
  await missQuestion({ modified: true });
  await missQuestion({ modified: true });

  const none = await call('suggestMyGoals');
  assert.deepEqual([none.skills, none.keepMissing], [[], null]);
  await assert.rejects(call('setMyGoal', GOAL), (error) => error.code === 'invalid-argument' && error.message === 'Answer a few more questions on that skill first, or choose another.');
  assert.deepEqual(await goalsOnRecord(), []);

  // Two ordinary misses give the skill a level: the student can now choose it, and one level up is Developing.
  await missQuestion({ modified: false });
  await missQuestion({ modified: false });
  const some = await call('suggestMyGoals');
  assert.deepEqual([some.keepMissing.standard, some.keepMissing.status], ['8.5I', 'Needs Attention']);
  const { goal } = await call('setMyGoal', GOAL);
  assert.equal(goal.start.status, 'Needs Attention');
  assert.equal((await goalsOnRecord()).length, 1);
});
