// STUDENT GOALS AT AN ACCOUNT MERGE (the goal-setting build, slice S1b; the integrator's rulings Q1 (b) and Q2),
// against a real Firestore and Auth (the emulators): npm run test:account-merge:emulator.
//
// The retired account's goals STAY with it and are never re-keyed to the kept account. In the merge's own
// transaction, each goal still running is ended as switched and EVERY studentGoalWords document of the retired id is
// deleted: after a merge none is left. The kept account's goals and words are untouched. The dry run names the goal
// collections among what stays only when goals are on for the caller's district: off, its list is today's exactly.

import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../..');
const require = createRequire(import.meta.url);
const fromFunctions = (specifier) => require(require.resolve(specifier, { paths: [path.join(repo, 'functions')] }));

const SKIP = process.env.FIRESTORE_EMULATOR_HOST && process.env.FIREBASE_AUTH_EMULATOR_HOST
  ? false
  : 'needs the Firestore and Auth emulators: npm run test:account-merge:emulator';

const KEEP = 'goal.keep';
const RETIRE = '5550102';
const DISTRICT = '5550102';
const CLASS = 'class-goals-a';
const OTHER_CLASS = 'class-goals-b';
const TEACHER = 'teacher.goals@example.test';
const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.now();

let fns;
let db;
let Timestamp;
let ROOT_ADMIN_EMAIL;
let merge;
let gate;
let features;

const rootRequest = (data) => ({
  auth: { uid: 'uid-root', token: { role: 'teacher', admin: true, rootAdmin: true, email: ROOT_ADMIN_EMAIL, email_verified: true } },
  data,
  rawRequest: { headers: {} },
});
const call = (data) => fns.combineStudentAccounts.run(rootRequest({ keepStudentId: KEEP, retireStudentId: RETIRE, districtId: DISTRICT, ...data }));

const goal = (studentId, classId, status, startDaysAgo) => ({
  schemaVersion: 1, studentId, classId, authorizedTeacherEmails: [TEACHER], standard: '8.5I', kind: 'skill',
  start: { status: 'Developing', estimate: 60 }, target: 'oneLevel', plan: { when: 'getOneWrong', will: 'askMyTeacher' },
  hasOwnWords: true, suggestedBy: 'student', startsAt: NOW - startDaysAgo * DAY, endsAt: NOW + (21 - startDaysAgo) * DAY,
  status, verdictWeek: null, createdAt: NOW - startDaysAgo * DAY, updatedAt: NOW - startDaysAgo * DAY,
});
const words = (goalId, studentId, classId) => ({
  schemaVersion: 1, goalId, studentId, classId, authorizedTeacherEmails: [TEACHER], text: 'I want to get faster at this.',
  hidden: null, expireAt: Timestamp.fromMillis(NOW + 10 * DAY),
});
const GOALS = {
  'g-retire-running-a': () => goal(RETIRE, CLASS, 'active', 3),
  'g-retire-running-b': () => goal(RETIRE, OTHER_CLASS, 'active', 5),
  'g-retire-ended': () => ({ ...goal(RETIRE, CLASS, 'reached', 40), hasOwnWords: false, verdictWeek: '2026-11-09' }),
  'g-keep-running': () => goal(KEEP, CLASS, 'active', 2),
};
const WORDS = {
  'g-retire-running-a': () => words('g-retire-running-a', RETIRE, CLASS),
  'g-retire-running-b': () => words('g-retire-running-b', RETIRE, OTHER_CLASS),
  // Words whose goal is no longer running (left by a settle that did not reach them): the merge deletes these too.
  'g-retire-stray': () => words('g-retire-stray', RETIRE, CLASS),
  'g-keep-running': () => words('g-keep-running', KEEP, CLASS),
};
const CHECK_IN = 'g-retire-running-a__2026-12-14';

async function seedWorld({ withGoals = true } = {}) {
  for (const name of ['grades', 'studentAccountMerges', 'adminAuditLog', 'studentGoals', 'studentGoalWords', 'studentGoalCheckIns']) {
    // eslint-disable-next-line no-await-in-loop
    await db.recursiveDelete(db.collection(name));
  }
  await db.collection('classes').doc(CLASS).set({ name: 'Math 8', period: 'Period 1', teacherOfRecord: TEACHER, status: 'active' });
  await db.collection('classes').doc(OTHER_CLASS).set({ name: 'Math 8', period: 'Period 3', teacherOfRecord: TEACHER, status: 'active' });
  await db.collection('grades').doc(KEEP).set({ firstName: 'Riley', lastName: 'Example', sisStudentId: '5550101', classId: CLASS, assignedTeacherEmail: TEACHER, status: 'active', profile: {} });
  await db.collection('grades').doc(RETIRE).set({ firstName: 'Riley', lastName: 'Example', sisStudentId: RETIRE, classId: OTHER_CLASS, assignedTeacherEmail: TEACHER, status: 'active', profile: {} });
  if (!withGoals) return;
  for (const [id, make] of Object.entries(GOALS)) {
    // eslint-disable-next-line no-await-in-loop
    await db.collection('studentGoals').doc(id).set(make());
  }
  for (const [id, make] of Object.entries(WORDS)) {
    // eslint-disable-next-line no-await-in-loop
    await db.collection('studentGoalWords').doc(id).set(make());
  }
  await db.collection('studentGoalCheckIns').doc(CHECK_IN).set({ schemaVersion: 1, goalId: 'g-retire-running-a', studentId: RETIRE, classId: CLASS, weekKey: '2026-12-14', answer: 'some' });
}

const everything = async () => {
  const out = {};
  for (const name of ['grades', 'studentAccountMerges', 'adminAuditLog', 'studentGoals', 'studentGoalWords', 'studentGoalCheckIns']) {
    // eslint-disable-next-line no-await-in-loop
    out[name] = Object.fromEntries((await db.collection(name).get()).docs.map((doc) => [doc.id, doc.data()]));
  }
  return out;
};
const wordsOf = async (studentId) => (await db.collection('studentGoalWords').where('studentId', '==', studentId).get()).docs.map((doc) => doc.id).sort();
const goalsOf = async (studentId) => Object.fromEntries((await db.collection('studentGoals').where('studentId', '==', studentId).get()).docs.map((doc) => [doc.id, doc.data()]));

before(async () => {
  if (SKIP) return;
  fns = require(path.join(repo, 'functions/index.js'));
  db = fromFunctions('firebase-admin').firestore();
  ({ Timestamp } = fromFunctions('firebase-admin/firestore'));
  ({ ROOT_ADMIN_EMAIL } = require(path.join(repo, 'functions/shared/rolePolicyIdentity.cjs')));
  merge = await import('../../../functions/shared/studentAccountMerge.mjs');
  gate = await import('../../../functions/shared/districtFeatureGate.mjs');
  features = await import('../../../functions/shared/districtFeatures.mjs');
});

after(async () => {
  if (!SKIP) await db.terminate();
});

test('the dry run names the goal collections among what stays only when goals are on for the caller\'s district', { skip: SKIP }, async () => {
  await seedWorld();
  const off = await call({});
  assert.equal(off.ok, true, off.blocking.join('\n'));
  assert.equal(JSON.stringify(off.collectionsThatStay), JSON.stringify(merge.COLLECTIONS_THAT_STAY), 'off (as shipped): today\'s list, byte for byte');
  const restore = gate.standInDistrictFeaturesForTest({ ...features.currentDistrictFeatures(), studentGoals: true });
  let on;
  try { on = await call({}); } finally { restore(); }
  assert.equal(on.collectionsThatStay.length, merge.COLLECTIONS_THAT_STAY.length + 1);
  assert.deepEqual(on.collectionsThatStay.at(-1), { ...merge.GOAL_COLLECTIONS_THAT_STAY });
  assert.equal(on.planDigest, off.planDigest, 'the reviewed plan is the same plan');
});

test('the owner\'s condition on Q76: the dry run counts the retired account\'s goal words, whatever the switch, and with none its answer has no such field', { skip: SKIP }, async () => {
  await seedWorld();
  const dry = await call({});
  assert.equal(dry.retiredAccount.stays.goalWords, 3, 'three word documents of the retired id, a stray one included; the kept account\'s are not counted');
  await seedWorld({ withGoals: false });
  const none = await call({});
  assert.equal('goalWords' in none.retiredAccount.stays, false, 'no goal words: the field is absent, so the answer is as before');
  assert.deepEqual(Object.keys(none.retiredAccount.stays).sort(), ['classroomRosterLinks', 'googleSignIn', 'pinSet', 'signInAliases', 'unfinishedAnswers']);
});

test('words that appear after the dry run, never shown, refuse the merge and nothing is written; so does a plan made before the count existed', { skip: SKIP }, async () => {
  await seedWorld({ withGoals: false });
  // A dry run with no goal words: its digest is the plan's alone, exactly what a dry run made before this change gave.
  const dry = await call({});
  assert.equal(dry.ok, true, dry.blocking.join('\n'));
  await db.collection('studentGoalWords').doc('g-late').set(words('g-late', RETIRE, CLASS));
  const before = await everything();
  const refused = await call({ dryRun: false, planDigest: dry.planDigest }).then(() => null, (error) => error);
  assert.equal(refused?.code, 'failed-precondition');
  assert.match(String(refused?.message), /changed since the dry run/);
  assert.deepEqual(await everything(), before, 'nothing written');
  assert.deepEqual(await wordsOf(RETIRE), ['g-late'], 'the words are still there');
  // A new dry run shows them, and its plan combines.
  const again = await call({});
  assert.equal(again.retiredAccount.stays.goalWords, 1);
  const done = await call({ dryRun: false, planDigest: again.planDigest });
  assert.equal(done.combined, true);
  assert.deepEqual(await wordsOf(RETIRE), []);
});

test('the plan holds HOW MANY word documents, not only that there are some: one more, or one fewer, after the dry run refuses the merge with nothing written', { skip: SKIP }, async () => {
  const refusedUnchanged = async (planDigest, why) => {
    const before = await everything();
    const refused = await call({ dryRun: false, planDigest }).then(() => null, (error) => error);
    assert.equal(refused?.code, 'failed-precondition', why);
    assert.match(String(refused?.message), /changed since the dry run/, why);
    assert.deepEqual(await everything(), before, `${why}: nothing written`);
  };
  await seedWorld();
  const three = await call({});
  assert.equal(three.retiredAccount.stays.goalWords, 3);
  await db.collection('studentGoalWords').doc('g-fourth').set(words('g-fourth', RETIRE, CLASS));
  await refusedUnchanged(three.planDigest, '3 shown, 4 there');
  const four = await call({});
  assert.equal(four.retiredAccount.stays.goalWords, 4);
  await db.collection('studentGoalWords').doc('g-fourth').delete();
  await refusedUnchanged(four.planDigest, '4 shown, 3 there');
});

test('50 or more word documents: the dry run says nothing can be combined, states no number, and the merge refuses with nothing written', { skip: SKIP }, async () => {
  await seedWorld({ withGoals: false });
  for (let n = 0; n < 50; n += 1) {
    // eslint-disable-next-line no-await-in-loop
    await db.collection('studentGoalWords').doc(`g-many-${String(n).padStart(2, '0')}`).set(words(`g-many-${n}`, RETIRE, CLASS));
  }
  const dry = await call({});
  assert.equal(dry.ok, false);
  assert.ok(dry.blocking.some((line) => /50 or more goals/.test(line)), dry.blocking.join('\n'));
  assert.equal('goalWords' in dry.retiredAccount.stays, false, 'no number that could be wrong');
  const before = await everything();
  const refused = await call({ dryRun: false, planDigest: dry.planDigest }).then(() => null, (error) => error);
  assert.equal(refused?.code, 'failed-precondition');
  assert.deepEqual(await everything(), before, 'nothing written');
  assert.equal((await wordsOf(RETIRE)).length, 50, 'no word deleted');
});

test('a merge: the retired account\'s running goals end as switched and none of its typed words is left; nothing is re-keyed; the kept account is untouched', { skip: SKIP }, async () => {
  await seedWorld();
  const keepGoalsBefore = await goalsOf(KEEP);
  const dry = await call({});
  assert.equal(dry.ok, true, dry.blocking.join('\n'));
  const done = await call({ dryRun: false, planDigest: dry.planDigest });
  assert.equal(done.combined, true);

  assert.deepEqual(await wordsOf(RETIRE), [], 'no studentGoalWords document of the retired id is left');
  assert.deepEqual(await wordsOf(KEEP), ['g-keep-running'], 'the kept account\'s words stay');

  const retired = await goalsOf(RETIRE);
  assert.deepEqual(Object.keys(retired).sort(), ['g-retire-ended', 'g-retire-running-a', 'g-retire-running-b'], 'the goals stay with the retired id: none re-keyed');
  assert.equal(retired['g-retire-running-a'].status, 'switched');
  assert.equal(retired['g-retire-running-b'].status, 'switched');
  assert.equal(retired['g-retire-running-a'].verdictWeek, null);
  assert.deepEqual(retired['g-retire-ended'], GOALS['g-retire-ended'](), 'an ended goal is left as it is');
  assert.deepEqual(await goalsOf(KEEP), keepGoalsBefore, 'the kept account\'s goals are untouched');
  assert.equal((await db.collection('studentGoalCheckIns').doc(CHECK_IN).get()).data().studentId, RETIRE, 'the look-backs stay with the retired id');

  const record = (await db.collection(merge.ACCOUNT_MERGE_COLLECTION).doc(done.mergeId).get()).data();
  assert.deepEqual(record.goalsAtMerge, { goalsSwitched: 2, goalWordsDeleted: 3 }, 'the merge record says what it did to goals');

  // Combining again (it finishes the steps after the commit) changes nothing more.
  const again = await call({ dryRun: false, planDigest: dry.planDigest });
  assert.equal(again.alreadyCombined, true);
  assert.deepEqual(await wordsOf(RETIRE), []);
});

test('a merge of accounts with no goals records nothing about goals: the merge record is what it was before goals', { skip: SKIP }, async () => {
  await seedWorld({ withGoals: false });
  const dry = await call({});
  const done = await call({ dryRun: false, planDigest: dry.planDigest });
  assert.equal(done.combined, true);
  const record = (await db.collection(merge.ACCOUNT_MERGE_COLLECTION).doc(done.mergeId).get()).data();
  assert.equal('goalsAtMerge' in record, false);
  assert.equal('goalsAtMerge' in done, false, 'nor does the answer');
});
