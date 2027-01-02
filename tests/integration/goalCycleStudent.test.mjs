// A STUDENT'S GOAL IN THEIR CLASS'S CYCLE against a real Firestore (getMyGoalCycle, setMyCycleGoal).
// Run through `npm run test:challenge-finish` (every tests/integration/*.test.mjs, in the Firestore emulator).
//
// The deployed callables, a made-up class and made-up students. The rules are unit tested in
// tests/platform/goalCycles.test.mjs and goalKinds.test.mjs. This holds:
//   * as shipped (the goal cycles switch off) a student is refused and nothing is written;
//   * a student sees only their own class's cycle and their own goal; a teacher, a student of another district and
//     someone signed out are refused;
//   * a goal of a kind the teacher left off is refused; one goal at a time; a change alone only where the teacher
//     allows it, and then once;
//   * each figure is counted from the records the platform already keeps: work on time (due time, extra time, an
//     excused piece, a late finish), weekly Path weeks, the next Test (never a held score), a skill's level;
//   * when the cycle stops, a goal is ended once: its result and last figure are stored and never worked out again;
//   * the earlier goal functions leave cycle goals alone, and combining accounts ends one like any other goal.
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
const studentGoalStore = functionsRequire('./lib/studentGoalStore.js');
const db = getFirestore();
const tenancy = await import('../../functions/shared/districtTenancy.mjs');
const { standInDistrictFeaturesForTest } = await import('../../functions/shared/districtFeatureGate.mjs');
const { currentDistrictFeatures } = await import('../../functions/shared/districtFeatures.mjs');
const { resolveDistrictProfile } = await import('../../functions/shared/districtProfile.mjs');
const cycles = await import('../../functions/shared/goalCycles.mjs');
const kinds = await import('../../functions/shared/goalKinds.mjs');
const { weekStartInstant } = await import('../../functions/shared/studentGoals.mjs');
const { shiftWeekKey, weekKeyFor } = await import('../../functions/shared/weeklyPathGrade.mjs');
const { studentAssignmentOverrideId } = await import('../../functions/shared/studentAssignmentOverrides.mjs');
const { MASTERY_STATUS_CODE } = await import('../../functions/shared/masteryHistory.mjs');

const DISTRICT = resolveDistrictProfile().id;
const TEACHER = 'goal.student.teacher@example.test';
const CLASS = 'gs-class';
const ENDED_CLASS = 'gs-ended-class';
const DAY = 86_400_000;
const NOW = Date.now();
const PLAN = { when: 'feelStuck', will: 'askMyTeacher' };

const switched = async ({ goals = true, goalCycles = true }, run) => {
  const restoreFeatures = standInDistrictFeaturesForTest({ ...currentDistrictFeatures(), studentGoals: goals });
  const restoreTenancy = tenancy.standInDistrictTenancyForTest({ ...tenancy.DISTRICT_TENANCY, stampNewWrites: true });
  const restoreCycles = cycles.standInGoalCyclesForTest({ on: goalCycles });
  try { return await run(); } finally { restoreCycles(); restoreTenancy(); restoreFeatures(); }
};
const studentAuth = (studentId, district = DISTRICT) => ({ uid: `student:${studentId}`, token: { role: 'student', studentId, [tenancy.DISTRICT_FIELD]: district } });
const teacherAuth = { uid: 'gs-teacher', token: { role: 'teacher', email: TEACHER, email_verified: true, [tenancy.DISTRICT_FIELD]: DISTRICT } };
const call = (name, auth, data = {}, switches = {}) => switched(switches, () => backend[name].run({ auth, data }));
const refusal = async (run) => { try { await run(); return null; } catch (error) { return error; } };
const put = (at, data) => db.doc(at).set({ [tenancy.DISTRICT_FIELD]: DISTRICT, ...data });
const seedStudent = (studentId, classId = CLASS, extra = {}) => put(`grades/${studentId}`, { classId, status: 'active', firstName: studentId, lastName: 'Madeup', assignedTeacherEmail: TEACHER, ...extra });
const goalsOf = async (studentId) => (await db.collection('studentGoals').where('studentId', '==', studentId).get()).docs
  .map((doc) => ({ id: doc.id, ...doc.data() })).sort((a, b) => a.startsAt - b.startsAt);
/** A cycle record written as the store writes it, started `daysAgo` days ago. */
const seedCycle = async (classId, { daysAgo = 10, number = 1, settings = {}, weeks = 4 } = {}) => {
  const record = cycles.buildCycleRecord({ classId, teacherEmail: TEACHER, number, settings: { ...cycles.defaultCycleSettings(), kinds: [...cycles.GOAL_KINDS_OFFERED], weeks, ...settings }, now: NOW - daysAgo * DAY });
  await put(`classGoalCycles/${classId}__${number}`, record);
  return { id: `${classId}__${number}`, record };
};
/** A goal record written as the store writes it, set `daysAgo` days ago in the cycle. */
const seedGoal = async (studentId, cycle, choice, { daysAgo = 9, classId = CLASS, start = null } = {}) => {
  const record = kinds.buildCycleGoalRecord({ studentId, classId, cycleId: cycle.id, choice: { plan: PLAN, ...choice }, start, now: NOW - daysAgo * DAY, endsAt: cycle.record.endsAt, teacherEmails: [TEACHER] });
  await put(`studentGoals/${studentId}-goal`, record);
  return record;
};
const question = (role = 'classwork') => ({ id: `q-${role}`, activityRole: role, prompt: 'made up' });
const seedAssignment = (id, { dueDaysAgo, questions = 2, classId = CLASS, extra = {} }) => put(`assignments/${id}`, {
  schemaVersion: 5, title: id, assignedClassIds: [classId], dueAt: new Date(NOW - dueDaysAgo * DAY).toISOString(),
  sections: [{ id: 's1', role: 'classwork', questions: Array.from({ length: questions }, () => question()) }], ...extra,
});
const finished = (daysAgo, count = 2) => Object.fromEntries(Array.from({ length: count }, (_, index) => [index, { status: index ? 'expired' : 'correct', totalAttempts: 1, lastAttemptAt: new Date(NOW - daysAgo * DAY - index * 1000).toISOString() }]));

test('seed: a made-up class with a running cycle that offers every kind, and a class whose cycle has ended', async () => {
  await put(`classes/${CLASS}`, { teacherOfRecord: TEACHER, status: 'active', classId: CLASS });
  await put(`classes/${ENDED_CLASS}`, { teacherOfRecord: TEACHER, status: 'active', classId: ENDED_CLASS });
  await put('classes/gs-no-cycle', { teacherOfRecord: TEACHER, status: 'active', classId: 'gs-no-cycle' });
  await Promise.all(['gs-a', 'gs-b', 'gs-c', 'gs-d', 'gs-setter'].map((id) => seedStudent(id)));
  await seedStudent('gs-lonely', 'gs-no-cycle');
});

test('as shipped, the goal cycles switch is off: a student is refused and nothing is written', async () => {
  for (const name of ['getMyGoalCycle', 'setMyCycleGoal']) {
    // eslint-disable-next-line no-await-in-loop
    const error = await refusal(() => call(name, studentAuth('gs-setter'), { kind: 'onTime', aim: 'all', plan: PLAN }, { goalCycles: false }));
    assert.equal(error?.code, 'failed-precondition', name);
    // eslint-disable-next-line no-await-in-loop
    const off = await refusal(() => call(name, studentAuth('gs-setter'), {}, { goals: false }));
    assert.equal(off?.details?.districtFeatureOff, 'studentGoals', name);
  }
  assert.deepEqual(await goalsOf('gs-setter'), []);
});

test('a class with no cycle: nothing to show and nothing can be set', async () => {
  assert.deepEqual(await call('getMyGoalCycle', studentAuth('gs-lonely')), { success: true, cycle: null, goal: null, earlier: [], choices: null });
  const error = await refusal(() => call('setMyCycleGoal', studentAuth('gs-lonely'), { kind: 'onTime', aim: 'all', plan: PLAN }));
  assert.equal(error?.code, 'failed-precondition');
  assert.match(error.message, /Your teacher starts it/);
});

test('who is refused: a teacher, a student of another district, a student whose account is off, someone signed out', async () => {
  await seedCycle(CLASS);
  await seedStudent('gs-off', CLASS, { status: 'disabled' });
  const callers = {
    'the class\'s own teacher': [teacherAuth, 'permission-denied'],
    'a student of another district': [studentAuth('gs-a', SECOND_DISTRICT), 'permission-denied'],
    'a student whose account is turned off': [studentAuth('gs-off'), 'permission-denied'],
    'someone signed out': [null, 'unauthenticated'],
  };
  for (const [who, [auth, code]] of Object.entries(callers)) {
    for (const name of ['getMyGoalCycle', 'setMyCycleGoal']) {
      // eslint-disable-next-line no-await-in-loop
      const error = await refusal(() => withSecondDistrict(() => call(name, auth, { kind: 'onTime', aim: 'all', plan: PLAN })));
      assert.equal(error?.code, code, `${who}, ${name}: ${error?.code} ${error?.message}`);
    }
  }
  assert.deepEqual(await goalsOf('gs-a'), []);
  assert.deepEqual(await goalsOf('gs-off'), []);
});

test('setting a goal: the kinds offered, one at a time, stored with its district and its cycle', async () => {
  // The teacher turns the Test-score kind off for this class.
  await db.doc(`classGoalCycles/${CLASS}__1`).update({ 'settings.kinds': ['skill', 'onTime', 'pathWeeks'] });
  const view = await call('getMyGoalCycle', studentAuth('gs-setter'));
  assert.equal(view.cycle.state, 'running');
  assert.deepEqual(view.choices.kinds, ['skill', 'onTime', 'pathWeeks']);
  assert.deepEqual(view.choices.aims, { onTime: ['all', 'allButOne'], pathWeeks: ['all', 'allButOne'] });
  assert.deepEqual(view.choices.skills, []);
  assert.equal(view.goal, null);
  assert.equal(JSON.stringify(view).includes('example.test'), false);

  const off = await refusal(() => call('setMyCycleGoal', studentAuth('gs-setter'), { kind: 'testScore', aim: 80, plan: PLAN }));
  assert.equal(off?.code, 'invalid-argument');
  assert.match(off.message, /has not turned that kind/);
  const noRecord = await refusal(() => call('setMyCycleGoal', studentAuth('gs-setter'), { kind: 'skill', standard: 'A.3C', target: 'oneLevel', plan: PLAN }));
  assert.equal(noRecord?.code, 'invalid-argument');
  assert.deepEqual(await goalsOf('gs-setter'), []);

  const set = await call('setMyCycleGoal', studentAuth('gs-setter'), { kind: 'onTime', aim: 'all', plan: PLAN });
  assert.equal(set.goal.kind, 'onTime');
  const [stored] = await goalsOf('gs-setter');
  assert.equal(stored[tenancy.DISTRICT_FIELD], DISTRICT);
  assert.equal(stored.cycleId, `${CLASS}__1`);
  assert.equal(stored.classId, CLASS);
  assert.equal(stored.hasOwnWords, false);
  assert.deepEqual(stored.authorizedTeacherEmails, [TEACHER]);

  const second = await refusal(() => call('setMyCycleGoal', studentAuth('gs-setter'), { kind: 'pathWeeks', aim: 'all', plan: PLAN }));
  assert.equal(second?.code, 'failed-precondition');
  assert.match(second.message, /Talk with your teacher/);
  assert.equal((await goalsOf('gs-setter')).length, 1);
  assert.equal((await call('getMyGoalCycle', studentAuth('gs-setter'))).choices, null, 'with a goal running, nothing more is offered');
});

test('a change alone: only where the teacher allows it, and once; the first goal is ended with its figure kept', async () => {
  await db.doc(`classGoalCycles/${CLASS}__1`).update({ 'settings.studentMayChangeAlone': true });
  const offered = await call('getMyGoalCycle', studentAuth('gs-setter'));
  assert.equal(offered.goal.status, 'active');
  assert.deepEqual(offered.choices.kinds, ['skill', 'onTime', 'pathWeeks'], 'the one change is offered while the goal runs');
  const changed = await call('setMyCycleGoal', studentAuth('gs-setter'), { kind: 'pathWeeks', aim: 'all', plan: PLAN });
  assert.equal(changed.goal.kind, 'pathWeeks');
  const [first, second] = await goalsOf('gs-setter');
  assert.equal(first.status, 'ended');
  assert.equal(first.endedBy, 'student');
  assert.equal(first.finalFigure.kind, 'onTime');
  assert.equal(second.status, 'active');
  const third = await refusal(() => call('setMyCycleGoal', studentAuth('gs-setter'), { kind: 'onTime', aim: 'all', plan: PLAN }));
  assert.equal(third?.code, 'failed-precondition');
  const view = await call('getMyGoalCycle', studentAuth('gs-setter'));
  assert.equal(view.goal.kind, 'pathWeeks');
  assert.deepEqual(view.earlier.map((goal) => [goal.kind, goal.status]), [['onTime', 'ended']]);
  assert.equal(view.choices, null);
  await db.doc(`classGoalCycles/${CLASS}__1`).update({ 'settings.studentMayChangeAlone': false, 'settings.kinds': [...cycles.GOAL_KINDS_OFFERED] });
});

test('work turned in on time: counted from the class\'s assignments and the student\'s own record', async () => {
  const cycle = { id: `${CLASS}__1`, record: (await db.doc(`classGoalCycles/${CLASS}__1`).get()).data() };
  await seedGoal('gs-a', cycle, { kind: 'onTime', aim: 'all' });
  await seedAssignment('gs-on-time', { dueDaysAgo: 6 });
  await seedAssignment('gs-late', { dueDaysAgo: 5 });
  await seedAssignment('gs-unfinished', { dueDaysAgo: 4 });
  await seedAssignment('gs-excused', { dueDaysAgo: 3 });
  await seedAssignment('gs-before-the-goal', { dueDaysAgo: 12 });
  await seedAssignment('gs-not-due-yet', { dueDaysAgo: -3 });
  await seedAssignment('gs-unpublished', { dueDaysAgo: 2, extra: { unpublished: true } });
  await seedAssignment('gs-another-class', { dueDaysAgo: 2, classId: 'gs-no-cycle' });
  await db.doc(`studentAssignmentOverrides/${studentAssignmentOverrideId('gs-a', 'gs-excused')}`).set({ studentId: 'gs-a', assignmentId: 'gs-excused', excused: true, [tenancy.DISTRICT_FIELD]: DISTRICT });
  await db.doc('grades/gs-a').update({ gradesByAssignment: {
    'gs-on-time': finished(7),
    'gs-late': finished(4.5),
    'gs-unfinished': { 0: { status: 'correct', totalAttempts: 1, lastAttemptAt: new Date(NOW - 5 * DAY).toISOString() }, 1: { status: 'attempted', totalAttempts: 1, lastAttemptAt: new Date(NOW - 5 * DAY).toISOString() } },
  } });
  const view = await call('getMyGoalCycle', studentAuth('gs-a'));
  assert.deepEqual(view.goal.figure, { kind: 'onTime', due: 3, onTime: 1, late: 1, notFinished: 1, source: kinds.FIGURE_SOURCE.onTime });
  assert.equal(view.goal.status, 'active');
  // Another student of the class, with no goal, is shown no figure and none of this student's goal.
  const other = await call('getMyGoalCycle', studentAuth('gs-d'));
  assert.equal(other.goal, null);
  assert.equal(JSON.stringify(other).includes('gs-a'), false);
});

test('the excused piece really was read as excused: without its record it counts as not finished', async () => {
  const excusedId = studentAssignmentOverrideId('gs-a', 'gs-excused');
  await db.doc(`studentAssignmentOverrides/${excusedId}`).delete();
  const without = await call('getMyGoalCycle', studentAuth('gs-a'));
  assert.deepEqual([without.goal.figure.due, without.goal.figure.notFinished], [4, 2]);
  await db.doc(`studentAssignmentOverrides/${excusedId}`).set({ studentId: 'gs-a', assignmentId: 'gs-excused', excused: true, [tenancy.DISTRICT_FIELD]: DISTRICT });
});

test('weekly Path: the weeks inside the goal that had a Path to do, and how many were finished', async () => {
  const cycle = await seedCycle(CLASS, { daysAgo: 20, number: 1, weeks: 6 });
  await seedGoal('gs-b', cycle, { kind: 'pathWeeks', aim: 'allButOne' }, { daysAgo: 19 });
  const thisWeek = weekKeyFor(NOW);
  const slot = (n, teks) => ({ slot: n, weeklySlotKey: `${n}|skill-${teks}|${teks}|current|course|2|3`, teksCode: teks, purpose: 'current', context: 'course', dok: 2, difficultyBand: 3, status: 'notStarted' });
  const frozen = (weekKey) => ({ schemaVersion: 1, studentId: 'gs-b', classId: CLASS, courseId: 'algebra1', weekKey, dueAt: weekStartInstant(weekKey) + 6 * DAY, goalSessions: 2, sessions: [slot(1, 'A.5A'), slot(2, 'A.2C')], assignmentState: 'assigned' });
  const session = (id, weekKey, slotNumber, completedAt) => put(`pathSessions/${id}`, {
    studentId: 'gs-b', status: 'completed', completedAt, updatedAt: completedAt, weekKey, weeklySlotKey: frozen(weekKey).sessions[slotNumber - 1].weeklySlotKey, weeklySlot: slotNumber,
    requiredQuestions: 5, target: { alignmentKey: `texas:${frozen(weekKey).sessions[slotNumber - 1].teksCode}` }, summary: { completedQuestions: 5, correctQuestions: 4 },
  });
  const lastWeek = shiftWeekKey(thisWeek, -1);
  const twoAgo = shiftWeekKey(thisWeek, -2);
  await put(`weeklyPathGoalSnapshots/gs-b__${lastWeek}`, frozen(lastWeek));
  await put(`weeklyPathGoalSnapshots/gs-b__${twoAgo}`, frozen(twoAgo));
  // Two weeks ago: both sessions done in the week. Last week: one of two.
  await session('gs-p1', twoAgo, 1, weekStartInstant(twoAgo) + DAY);
  await session('gs-p2', twoAgo, 2, weekStartInstant(twoAgo) + 2 * DAY);
  await session('gs-p3', lastWeek, 1, weekStartInstant(lastWeek) + DAY);
  const view = await call('getMyGoalCycle', studentAuth('gs-b'));
  assert.deepEqual(view.goal.figure, { kind: 'pathWeeks', weeks: 2, hit: 1, source: kinds.FIGURE_SOURCE.pathWeeks });
});

test('the next Test: never a score the teacher still holds; the first Test turned in after the goal was set', async () => {
  const cycle = { id: `${CLASS}__1`, record: (await db.doc(`classGoalCycles/${CLASS}__1`).get()).data() };
  await seedGoal('gs-c', cycle, { kind: 'testScore', aim: 80 }, { daysAgo: 9 });
  const record = (assignmentId, test) => put(`testCycleRecords/${assignmentId}__gs-c`, { assignmentId, studentId: 'gs-c', classId: CLASS, test });
  await record('gs-test-before', { state: 'released', rawScore: 99, submittedAt: NOW - 12 * DAY, releasedAt: NOW - 11 * DAY });
  await record('gs-test-next', { state: 'submitted', rawScore: 41, submittedAt: NOW - 5 * DAY, releasedAt: null });
  await record('gs-test-later', { state: 'released', rawScore: 97, submittedAt: NOW - 2 * DAY, releasedAt: NOW - DAY });
  const held = await call('getMyGoalCycle', studentAuth('gs-c'));
  assert.deepEqual(held.goal.figure, { kind: 'testScore', score: null, source: kinds.FIGURE_SOURCE.testScore });
  assert.equal(JSON.stringify(held).includes('41'), false);
  await db.doc('testCycleRecords/gs-test-next__gs-c').update({ 'test.state': 'released', 'test.releasedAt': NOW - 3 * DAY, 'test.rawScore': 84 });
  const given = await call('getMyGoalCycle', studentAuth('gs-c'));
  assert.equal(given.goal.figure.score, 84);
});

test('a skill: set only on a skill with a level and recent work; its figure is the level then and the level now', async () => {
  await db.doc('studentMasteryProfiles/gs-d').set({ profiles: {
    'A.3C': { mastery: { estimate: 60 }, dimensions: { eligibleGradeLevelEvents: 4, independentSuccesses: 1, dokRepresented: [1, 2] }, accumulator: { effectiveWeight: 4 } },
  } });
  const batch = db.batch();
  for (let n = 0; n < 4; n += 1) {
    batch.set(db.collection('grades').doc('gs-d').collection('evidenceEvents').doc(`e${n}`), {
      eventKey: `e${n}`, occurredAt: NOW - DAY - n, alignmentKeys: ['texas:A.3C'],
      performance: { score: 1, isCorrect: true, attemptNumber: 1 }, source: { kind: 'assignment', activityRole: 'practice' }, supportUsage: {},
    });
  }
  await batch.commit();
  const before = await call('getMyGoalCycle', studentAuth('gs-d'));
  assert.deepEqual(before.choices.skills.map((skill) => [skill.standard, skill.status]), [['A.3C', 'Developing']]);
  const unreachable = await refusal(() => call('setMyCycleGoal', studentAuth('gs-d'), { kind: 'skill', standard: 'A.3C', target: 'mastered', plan: PLAN }));
  assert.equal(unreachable?.code, 'invalid-argument');
  const set = await call('setMyCycleGoal', studentAuth('gs-d'), { kind: 'skill', standard: 'A.3C', target: 'oneLevel', plan: PLAN });
  assert.deepEqual(set.goal.start, { status: 'Developing', estimate: 60 });
  const view = await call('getMyGoalCycle', studentAuth('gs-d'));
  assert.deepEqual(view.goal.figure, { kind: 'skill', started: 'Developing', now: 'Developing', source: kinds.FIGURE_SOURCE.skill });
});

test('when the cycle stops, each goal is ended once: the result and the last figure are stored, and later work changes nothing', async () => {
  // A cycle of two weeks that started five weeks ago: it has ended by its dates.
  const cycle = await seedCycle(ENDED_CLASS, { daysAgo: 35, weeks: 2 });
  assert.ok(cycle.record.endsAt < NOW);
  await Promise.all(['gs-e-on', 'gs-e-skill', 'gs-e-test'].map((id) => seedStudent(id, ENDED_CLASS)));
  const stop = cycle.record.endsAt;
  // On time: two pieces due inside the goal, both finished in time; one due after the cycle stopped, never done.
  await seedGoal('gs-e-on', cycle, { kind: 'onTime', aim: 'all' }, { daysAgo: 34, classId: ENDED_CLASS });
  const dueDaysAgo = (at) => (NOW - at) / DAY;
  await seedAssignment('gs-e-1', { dueDaysAgo: dueDaysAgo(stop - 5 * DAY), classId: ENDED_CLASS });
  await seedAssignment('gs-e-2', { dueDaysAgo: dueDaysAgo(stop - 2 * DAY), classId: ENDED_CLASS });
  await seedAssignment('gs-e-after', { dueDaysAgo: dueDaysAgo(stop + 2 * DAY), classId: ENDED_CLASS });
  await db.doc('grades/gs-e-on').update({ gradesByAssignment: { 'gs-e-1': finished(dueDaysAgo(stop - 6 * DAY)), 'gs-e-2': finished(dueDaysAgo(stop - 3 * DAY)) } });
  // A skill: Developing at the start, Secure in the cycle's last whole week.
  await seedGoal('gs-e-skill', cycle, { kind: 'skill', standard: 'A.3C', target: 'oneLevel' }, { daysAgo: 34, classId: ENDED_CLASS, start: { status: 'Developing', estimate: 60 } });
  await db.doc('studentMasteryHistory/gs-e-skill').set({ weeks: {
    [shiftWeekKey(weekKeyFor(stop), -1)]: { skills: { 'A.3C': [72, MASTERY_STATUS_CODE.Secure] }, updatedAt: NOW },
    [weekKeyFor(stop)]: { skills: { 'A.3C': [10, MASTERY_STATUS_CODE['Needs Attention']] }, updatedAt: NOW },
  } });
  // A Test score: no Test was given back before the cycle stopped.
  await seedGoal('gs-e-test', cycle, { kind: 'testScore', aim: 80 }, { daysAgo: 34, classId: ENDED_CLASS });
  await put('testCycleRecords/gs-e-test-late__gs-e-test', { assignmentId: 'gs-e-test-late', studentId: 'gs-e-test', classId: ENDED_CLASS, test: { state: 'released', rawScore: 90, submittedAt: stop - DAY, releasedAt: stop + DAY } });

  const onTime = await call('getMyGoalCycle', studentAuth('gs-e-on'));
  assert.equal(onTime.cycle.state, 'ended');
  assert.equal(onTime.goal.status, 'reached');
  assert.deepEqual([onTime.goal.figure.due, onTime.goal.figure.onTime], [2, 2]);
  assert.equal(onTime.choices, null);
  const skill = await call('getMyGoalCycle', studentAuth('gs-e-skill'));
  assert.equal(skill.goal.status, 'reached');
  assert.deepEqual([skill.goal.figure.started, skill.goal.figure.now], ['Developing', 'Secure']);
  const testGoal = await call('getMyGoalCycle', studentAuth('gs-e-test'));
  assert.equal(testGoal.goal.status, 'nothingToCount');
  assert.equal(testGoal.goal.figure.score, null);

  const [stored] = await goalsOf('gs-e-on');
  assert.equal(stored.status, 'reached');
  assert.equal(stored.finalFigure.onTime, 2);
  // Later, a piece of work is reopened and its record changes: the ended goal says what it said.
  await db.doc('grades/gs-e-on').update({ 'gradesByAssignment.gs-e-1': {} });
  const again = await call('getMyGoalCycle', studentAuth('gs-e-on'));
  assert.deepEqual(again.goal, onTime.goal);
  assert.deepEqual((await goalsOf('gs-e-on'))[0].updatedAt, stored.updatedAt);
  // Nothing can be set in a cycle that has ended.
  const late = await refusal(() => call('setMyCycleGoal', studentAuth('gs-e-on'), { kind: 'onTime', aim: 'all', plan: PLAN }));
  assert.equal(late?.code, 'failed-precondition');
});

test('the earlier goal functions leave cycle goals alone; combining accounts ends one as it ends any goal', async () => {
  const earlier = await call('getMyGoal', studentAuth('gs-a'));
  assert.deepEqual([earlier.active, earlier.past], [null, []]);
  assert.equal((await goalsOf('gs-a'))[0].status, 'active', 'the earlier function did not settle the cycle goal');
  const old = await refusal(() => call('setMyGoal', studentAuth('gs-a'), { standard: 'A.3C', kind: 'skill', target: 'oneLevel', plan: PLAN }));
  assert.equal(old?.code, 'failed-precondition');
  assert.match(old.message, /goal cycle/);
  const report = await call('getGoalEvidenceReport', teacherAuth, { classId: CLASS });
  assert.equal(report.totals.students, 0, 'the earlier report counts no cycle goal');

  const merged = await db.runTransaction(async (transaction) => {
    const atMerge = await studentGoalStore.goalsAtMerge(db, transaction, { retireId: 'gs-a', now: NOW });
    atMerge.apply();
    return atMerge.goalsSwitched;
  });
  assert.equal(merged, 1);
  assert.equal((await goalsOf('gs-a'))[0].status, 'switched');
});
