// CONFERRING ON A GOAL AND LOOKING BACK ON IT against a real Firestore (conferOnClassGoal, reflectOnMyGoal).
// Run through `npm run test:challenge-finish` (every tests/integration/*.test.mjs, in the Firestore emulator).
//
// The deployed callables, a made-up class and made-up students. The rule is unit tested in
// tests/platform/goalConferring.test.mjs. This holds:
//   * as shipped (the goal cycles switch off) both are refused and nothing is written;
//   * only the class's teacher of record confers: a student, another teacher, a teacher of another district, the
//     root administrator, a district administrator and someone signed out are refused, and nothing is written;
//   * a conference keeps the figure as it stood; "change the plan" changes the plan; "set a new goal" ends the
//     goal with its figure, and the student may then set another;
//   * the teacher's note is kept only where the class keeps notes, and is never sent to the student;
//   * a student looks back only on their own goal, only once it is open, only with the fixed choices; the look back
//     of one student is never sent to another.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { SECOND_DISTRICT, withSecondDistrict } from '../platform/helpers/knownDistricts.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'Run through npm run test:challenge-finish.');
const functionsRequire = createRequire(path.join(repo, 'functions/index.js'));
const backend = functionsRequire('./platformEntry.js');
const { getFirestore } = functionsRequire('firebase-admin/firestore');
const db = getFirestore();
const tenancy = await import('../../functions/shared/districtTenancy.mjs');
const { standInDistrictFeaturesForTest } = await import('../../functions/shared/districtFeatureGate.mjs');
const { currentDistrictFeatures } = await import('../../functions/shared/districtFeatures.mjs');
const { resolveDistrictProfile } = await import('../../functions/shared/districtProfile.mjs');
const cycles = await import('../../functions/shared/goalCycles.mjs');
const kinds = await import('../../functions/shared/goalKinds.mjs');
const { PLAN_WHEN, PLAN_WILL } = await import('../../functions/shared/studentGoals.mjs');

const DISTRICT = resolveDistrictProfile().id;
const TEACHER = 'goal.confer.teacher@example.test';
const OTHER_TEACHER = 'goal.confer.other@example.test';
const CLASS = 'gc-class';
const DAY = 86_400_000;
const NOW = Date.now();
const PLAN = { when: PLAN_WHEN[1], will: PLAN_WILL[2] };
const NEW_PLAN = { when: PLAN_WHEN[0], will: PLAN_WILL[1] };
const LOOK_BACK = { helped: 'corrections', gotInTheWay: 'wantTeacherHelp', next: 'talkWithMyTeacher' };

const switched = async ({ goals = true, goalCycles = true }, run) => {
  const restoreFeatures = standInDistrictFeaturesForTest({ ...currentDistrictFeatures(), studentGoals: goals });
  const restoreTenancy = tenancy.standInDistrictTenancyForTest({ ...tenancy.DISTRICT_TENANCY, stampNewWrites: true });
  const restoreCycles = cycles.standInGoalCyclesForTest({ on: goalCycles });
  try { return await run(); } finally { restoreCycles(); restoreTenancy(); restoreFeatures(); }
};
const studentAuth = (studentId, district = DISTRICT) => ({ uid: `student:${studentId}`, token: { role: 'student', studentId, [tenancy.DISTRICT_FIELD]: district } });
const teacherAuth = (email = TEACHER, extra = {}) => ({ uid: `uid-${email}`, token: { role: 'teacher', email, email_verified: true, [tenancy.DISTRICT_FIELD]: DISTRICT, ...extra } });
const call = (name, auth, data = {}, switches = {}) => switched(switches, () => backend[name].run({ auth, data }));
const refusal = async (run) => { try { await run(); return null; } catch (error) { return error; } };
const put = (at, data) => db.doc(at).set({ [tenancy.DISTRICT_FIELD]: DISTRICT, ...data });
const seedStudent = (studentId, classId = CLASS) => put(`grades/${studentId}`, { classId, status: 'active', firstName: studentId, lastName: 'Madeup', assignedTeacherEmail: TEACHER });
const checkIns = async (studentId) => (await db.collection('studentGoalCheckIns').where('studentId', '==', studentId).get()).docs
  .map((doc) => ({ id: doc.id, ...doc.data() })).sort((a, b) => a.id.localeCompare(b.id));
const goalsOf = async (studentId) => (await db.collection('studentGoals').where('studentId', '==', studentId).get()).docs
  .map((doc) => ({ id: doc.id, ...doc.data() })).sort((a, b) => a.startsAt - b.startsAt);
const seedCycle = async (classId, { daysAgo = 10, weeks = 4, settings = {} } = {}) => {
  const record = cycles.buildCycleRecord({ classId, teacherEmail: TEACHER, number: 1, settings: { ...cycles.defaultCycleSettings(), kinds: [...cycles.GOAL_KINDS_OFFERED], weeks, ...settings }, now: NOW - daysAgo * DAY });
  await put(`classGoalCycles/${classId}__1`, record);
  return { id: `${classId}__1`, record };
};
const seedGoal = async (studentId, cycle, { classId = CLASS, daysAgo = 9 } = {}) => {
  const record = kinds.buildCycleGoalRecord({ studentId, classId, cycleId: cycle.id, choice: { kind: 'onTime', aim: 'all', plan: PLAN }, start: null, now: NOW - daysAgo * DAY, endsAt: cycle.record.endsAt, teacherEmails: [TEACHER] });
  await put(`studentGoals/${studentId}-goal`, record);
};
const confer = (auth, data, switches) => call('conferOnClassGoal', auth, { classId: CLASS, studentId: 'gc-a', agreed: 'keepGoing', ...data }, switches);

test('seed: a made-up class in a running cycle, three students with a goal, one without', async () => {
  await put(`classes/${CLASS}`, { teacherOfRecord: TEACHER, status: 'active', classId: CLASS });
  await put('classes/gc-other-class', { teacherOfRecord: OTHER_TEACHER, status: 'active', classId: 'gc-other-class' });
  await put(`teachers/${TEACHER}`, { email: TEACHER, status: 'active', role: 'teacher' });
  await put(`teachers/${OTHER_TEACHER}`, { email: OTHER_TEACHER, status: 'active', role: 'teacher' });
  await Promise.all(['gc-a', 'gc-b', 'gc-c', 'gc-none'].map((id) => seedStudent(id)));
  await seedStudent('gc-elsewhere', 'gc-other-class');
  const cycle = await seedCycle(CLASS);
  await Promise.all(['gc-a', 'gc-b', 'gc-c'].map((id) => seedGoal(id, cycle)));
});

test('as shipped, the goal cycles switch is off: conferring and looking back are refused and nothing is written', async () => {
  const teacher = await refusal(() => confer(teacherAuth(), {}, { goalCycles: false }));
  assert.equal(teacher?.code, 'failed-precondition');
  const student = await refusal(() => call('reflectOnMyGoal', studentAuth('gc-a'), LOOK_BACK, { goalCycles: false }));
  assert.equal(student?.code, 'failed-precondition');
  const goalsOff = await refusal(() => confer(teacherAuth(), {}, { goals: false }));
  assert.equal(goalsOff?.details?.districtFeatureOff, 'studentGoals');
  assert.deepEqual(await checkIns('gc-a'), []);
});

test('only the class\'s own teacher confers: everyone else is refused and nothing is written', async () => {
  const callers = {
    'a student of the class': [studentAuth('gc-a'), 'permission-denied'],
    'another teacher of the district': [teacherAuth(OTHER_TEACHER), 'permission-denied'],
    'a teacher of another district': [teacherAuth(TEACHER, { [tenancy.DISTRICT_FIELD]: SECOND_DISTRICT }), 'permission-denied'],
    'the root administrator': [{ uid: 'root', token: { role: 'teacher', admin: true, email: 'goal.root@example.test', email_verified: true, [tenancy.DISTRICT_FIELD]: DISTRICT } }, 'permission-denied'],
    'a district administrator': [{ uid: 'da', token: { role: 'teacher', districtAdmin: true, email: 'goal.district.admin@example.test', email_verified: true, [tenancy.DISTRICT_FIELD]: DISTRICT } }, 'permission-denied'],
    'the teacher, address not verified': [teacherAuth(TEACHER, { email_verified: false }), 'permission-denied'],
    'someone signed out': [null, 'unauthenticated'],
  };
  for (const [who, [auth, code]] of Object.entries(callers)) {
    // eslint-disable-next-line no-await-in-loop
    const error = await refusal(() => withSecondDistrict(() => confer(auth, {})));
    assert.equal(error?.code, code, `${who}: ${error?.code} ${error?.message}`);
  }
  assert.deepEqual(await checkIns('gc-a'), []);
});

test('the teacher may confer only with a student of this class who has a goal running', async () => {
  const elsewhere = await refusal(() => confer(teacherAuth(), { studentId: 'gc-elsewhere' }));
  assert.equal(elsewhere?.code, 'not-found');
  const unknown = await refusal(() => confer(teacherAuth(), { studentId: 'gc-nobody' }));
  assert.equal(unknown?.code, 'not-found');
  const noGoal = await refusal(() => confer(teacherAuth(), { studentId: 'gc-none' }));
  assert.equal(noGoal?.code, 'failed-precondition');
  assert.match(noGoal.message, /no goal running/);
  const nothingAgreed = await refusal(() => confer(teacherAuth(), { agreed: 'other' }));
  assert.equal(nothingAgreed?.code, 'invalid-argument');
  assert.deepEqual(await checkIns('gc-a'), []);
});

test('a conference keeps what was agreed, the figure as it stood and the teacher\'s note; the student is never sent the note', async () => {
  const done = await confer(teacherAuth(), { note: '  Will come in at lunch on Tuesdays. ' });
  assert.deepEqual(done.conference, {
    number: 1, at: done.conference.at, agreed: 'keepGoing', agreedLabel: 'Keep going with this goal', plan: null,
    note: 'Will come in at lunch on Tuesdays.', figure: { kind: 'onTime', due: 0, onTime: 0, late: 0, notFinished: 0, source: kinds.FIGURE_SOURCE.onTime },
  });
  const [stored] = await checkIns('gc-a');
  assert.equal(stored.id, 'gc-a-goal__c1');
  assert.equal(stored[tenancy.DISTRICT_FIELD], DISTRICT);
  assert.equal(stored.teacherEmail, TEACHER);
  assert.equal(stored.cycleId, `${CLASS}__1`);
  const mine = await call('getMyGoalCycle', studentAuth('gc-a'));
  assert.deepEqual(mine.goal.conferences, [{ number: 1, at: done.conference.at, agreed: 'keepGoing', agreedLabel: 'Keep going with this goal', plan: null }]);
  assert.equal(JSON.stringify(mine).includes('lunch'), false);
  assert.equal(JSON.stringify(mine).includes('example.test'), false);
  // Another student of the class is sent none of it.
  const other = await call('getMyGoalCycle', studentAuth('gc-b'));
  assert.deepEqual(other.goal.conferences, []);
});

test('where the class keeps no notes, a note is refused and nothing is written', async () => {
  await db.doc(`classGoalCycles/${CLASS}__1`).update({ 'settings.conferenceNotes': false });
  const error = await refusal(() => confer(teacherAuth(), { studentId: 'gc-b', note: 'A note.' }));
  assert.equal(error?.code, 'invalid-argument');
  assert.deepEqual(await checkIns('gc-b'), []);
  const plain = await confer(teacherAuth(), { studentId: 'gc-b' });
  assert.equal(plain.conference.note, null);
  await db.doc(`classGoalCycles/${CLASS}__1`).update({ 'settings.conferenceNotes': true });
});

test('"change the plan" changes the goal\'s plan and the goal keeps running', async () => {
  const done = await confer(teacherAuth(), { agreed: 'changePlan', plan: NEW_PLAN });
  assert.equal(done.conference.number, 2);
  assert.deepEqual(done.conference.plan, NEW_PLAN);
  const [goal] = await goalsOf('gc-a');
  assert.deepEqual(goal.plan, NEW_PLAN);
  assert.equal(goal.status, 'active');
  assert.deepEqual((await call('getMyGoalCycle', studentAuth('gc-a'))).goal.plan, NEW_PLAN);
});

test('"set a new goal" ends the goal with its figure kept; the student may look back on it and set another', async () => {
  const before = await refusal(() => call('reflectOnMyGoal', studentAuth('gc-c'), LOOK_BACK));
  assert.equal(before?.code, 'failed-precondition', 'the look back is closed while the goal runs');
  assert.equal((await call('getMyGoalCycle', studentAuth('gc-c'))).goal.lookBack.open, false);

  await confer(teacherAuth(), { studentId: 'gc-c', agreed: 'newGoal' });
  const [ended] = await goalsOf('gc-c');
  assert.deepEqual([ended.status, ended.endedBy, ended.finalFigure.kind], ['ended', 'teacher', 'onTime']);
  const again = await refusal(() => confer(teacherAuth(), { studentId: 'gc-c' }));
  assert.equal(again?.code, 'failed-precondition', 'no goal is running to confer on');

  const view = await call('getMyGoalCycle', studentAuth('gc-c'));
  assert.equal(view.goal.status, 'ended');
  assert.equal(view.goal.lookBack.open, true);
  assert.deepEqual(Object.keys(view.goal.lookBack.choices), ['helped', 'gotInTheWay', 'next']);
  assert.ok(view.choices, 'a new goal may be chosen');

  const looked = await call('reflectOnMyGoal', studentAuth('gc-c'), LOOK_BACK);
  assert.equal(looked.goalId, 'gc-c-goal');
  assert.equal(looked.reflection.gotInTheWay.label, 'I want help from my teacher');
  const set = await call('setMyCycleGoal', studentAuth('gc-c'), { kind: 'pathWeeks', aim: 'all', plan: PLAN });
  assert.equal(set.goal.kind, 'pathWeeks');
  const after = await call('getMyGoalCycle', studentAuth('gc-c'));
  assert.equal(after.goal.kind, 'pathWeeks');
  assert.equal(after.earlier[0].lookBack.mine.next.value, 'talkWithMyTeacher');
});

test('a look back: fixed choices only, the student\'s own goal only, replaced when chosen again, stamped', async () => {
  for (const bad of [{ ...LOOK_BACK, helped: 'I typed this' }, { ...LOOK_BACK, words: 'typed' }, { helped: 'corrections' }]) {
    // eslint-disable-next-line no-await-in-loop
    const error = await refusal(() => call('reflectOnMyGoal', studentAuth('gc-c'), { ...bad, goalId: 'gc-c-goal' }));
    assert.equal(error?.code, 'invalid-argument', JSON.stringify(bad));
  }
  // Another student names this student's goal: it is not theirs to look back on.
  const notMine = await refusal(() => call('reflectOnMyGoal', studentAuth('gc-a'), { ...LOOK_BACK, goalId: 'gc-c-goal' }));
  assert.equal(notMine?.code, 'failed-precondition');
  const none = await refusal(() => call('reflectOnMyGoal', studentAuth('gc-none'), LOOK_BACK));
  assert.equal(none?.code, 'failed-precondition');
  assert.match(none.message, /no goal/);
  const teacher = await refusal(() => call('reflectOnMyGoal', teacherAuth(), LOOK_BACK));
  assert.equal(teacher?.code, 'permission-denied');

  await call('reflectOnMyGoal', studentAuth('gc-c'), { ...LOOK_BACK, next: 'newGoal', goalId: 'gc-c-goal' });
  const stored = (await checkIns('gc-c')).filter((record) => record.type === 'reflection');
  assert.equal(stored.length, 1);
  assert.equal(stored[0].id, 'gc-c-goal__r');
  assert.equal(stored[0].next, 'newGoal');
  assert.equal(stored[0][tenancy.DISTRICT_FIELD], DISTRICT);
  assert.deepEqual(Object.keys(stored[0]).filter((key) => /word|text|note/i.test(key)), []);
  // Nothing of it reaches another student.
  assert.equal(JSON.stringify(await call('getMyGoalCycle', studentAuth('gc-b'))).includes('newGoal'), false);
});

test('in the cycle\'s looking-back days a running goal may be looked back on', async () => {
  // Two-week cycle started 12 days ago with the look back opening 7 days before the end: it is open now.
  await put('classes/gc-late-class', { teacherOfRecord: TEACHER, status: 'active', classId: 'gc-late-class' });
  await seedStudent('gc-late', 'gc-late-class');
  const cycle = await seedCycle('gc-late-class', { daysAgo: 12, weeks: 2, settings: { reflectionOpensDaysBefore: 7 } });
  await seedGoal('gc-late', cycle, { classId: 'gc-late-class', daysAgo: 11 });
  const view = await call('getMyGoalCycle', studentAuth('gc-late'));
  assert.equal(view.cycle.state, 'lookingBack');
  assert.equal(view.goal.status, 'active');
  assert.equal(view.goal.lookBack.open, true);
  const looked = await call('reflectOnMyGoal', studentAuth('gc-late'), LOOK_BACK);
  assert.equal(looked.goalId, 'gc-late-goal');
});
