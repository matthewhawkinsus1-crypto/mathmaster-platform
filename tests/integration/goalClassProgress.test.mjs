// A CLASS'S GOAL CYCLE AS ITS TEACHER SEES IT against a real Firestore (getClassGoalProgress), and the record the
// teacher prints or saves from it (functions/shared/goalCycleRecord.mjs).
// Run through `npm run test:challenge-finish` (every tests/integration/*.test.mjs, in the Firestore emulator).
//
// The deployed callable, a made-up class and made-up students. This holds:
//   * as shipped (the goal cycles switch off) it is refused;
//   * only the class's teacher of record is answered: a student, another teacher, a teacher of another district,
//     the root administrator, a district administrator and someone signed out are refused;
//   * the rows are the class's students today, each with their own goals, figures, conferences and look back, and
//     nothing of a student who has left the class or of another class;
//   * a goal whose cycle has stopped is ended once by the teacher's read, as by the student's;
//   * the record made from the answer names no student unless the teacher chooses to.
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
const record = await import('../../functions/shared/goalCycleRecord.mjs');
const { PLAN_WHEN, PLAN_WILL } = await import('../../functions/shared/studentGoals.mjs');

const DISTRICT = resolveDistrictProfile().id;
const TEACHER = 'goal.class.teacher@example.test';
const OTHER_TEACHER = 'goal.class.other@example.test';
const CLASS = 'gp-class';
const DAY = 86_400_000;
const NOW = Date.now();
const PLAN = { when: PLAN_WHEN[1], will: PLAN_WILL[2] };

const switched = async ({ goals = true, goalCycles = true }, run) => {
  const restoreFeatures = standInDistrictFeaturesForTest({ ...currentDistrictFeatures(), studentGoals: goals });
  const restoreTenancy = tenancy.standInDistrictTenancyForTest({ ...tenancy.DISTRICT_TENANCY, stampNewWrites: true });
  const restoreCycles = cycles.standInGoalCyclesForTest({ on: goalCycles });
  try { return await run(); } finally { restoreCycles(); restoreTenancy(); restoreFeatures(); }
};
const studentAuth = (studentId) => ({ uid: `student:${studentId}`, token: { role: 'student', studentId, [tenancy.DISTRICT_FIELD]: DISTRICT } });
const teacherAuth = (email = TEACHER, extra = {}) => ({ uid: `uid-${email}`, token: { role: 'teacher', email, email_verified: true, [tenancy.DISTRICT_FIELD]: DISTRICT, ...extra } });
const call = (name, auth, data = {}, switches = {}) => switched(switches, () => backend[name].run({ auth, data }));
const refusal = async (run) => { try { await run(); return null; } catch (error) { return error; } };
const put = (at, data) => db.doc(at).set({ [tenancy.DISTRICT_FIELD]: DISTRICT, ...data });
const seedStudent = (studentId, firstName, classId = CLASS, extra = {}) => put(`grades/${studentId}`, { classId, status: 'active', firstName, lastName: 'Madeup', assignedTeacherEmail: TEACHER, ...extra });
const seedCycle = async (classId, number, { daysAgo, weeks = 4 }) => {
  const cycle = cycles.buildCycleRecord({ classId, teacherEmail: TEACHER, number, settings: { ...cycles.defaultCycleSettings(), kinds: [...cycles.GOAL_KINDS_OFFERED], weeks }, now: NOW - daysAgo * DAY });
  await put(`classGoalCycles/${classId}__${number}`, cycle);
  return { id: `${classId}__${number}`, record: cycle };
};
const seedGoal = async (studentId, cycle, choice, { classId = CLASS, daysAgo } = {}) => {
  const goal = kinds.buildCycleGoalRecord({ studentId, classId, cycleId: cycle.id, choice: { plan: PLAN, ...choice }, start: null, now: NOW - daysAgo * DAY, endsAt: cycle.record.endsAt, teacherEmails: [TEACHER] });
  await put(`studentGoals/${studentId}-${cycle.id}`, goal);
};
const progress = (auth = teacherAuth(), data = {}, switches) => call('getClassGoalProgress', auth, { classId: CLASS, ...data }, switches);

test('seed: a made-up class with a past cycle and a running one', async () => {
  await put(`classes/${CLASS}`, { teacherOfRecord: TEACHER, status: 'active', classId: CLASS });
  await put('classes/gp-other-class', { teacherOfRecord: OTHER_TEACHER, status: 'active', classId: 'gp-other-class' });
  await seedStudent('gp-zed', 'Zed');
  await seedStudent('gp-amy', 'Amy');
  await seedStudent('gp-bo', 'Bo');
  await seedStudent('gp-cy', 'Cy');
  await seedStudent('gp-off', 'Off', CLASS, { status: 'disabled' });
  await seedStudent('gp-left', 'Left', 'gp-other-class');
  const past = await seedCycle(CLASS, 1, { daysAgo: 60, weeks: 2 });
  const running = await seedCycle(CLASS, 2, { daysAgo: 10 });
  await seedCycle('gp-other-class', 1, { daysAgo: 10 });
  await seedGoal('gp-amy', past, { kind: 'onTime', aim: 'all' }, { daysAgo: 59 });
  await seedGoal('gp-amy', running, { kind: 'onTime', aim: 'all' }, { daysAgo: 9 });
  await seedGoal('gp-bo', running, { kind: 'testScore', aim: 80 }, { daysAgo: 9 });
  await seedGoal('gp-zed', running, { kind: 'pathWeeks', aim: 'all' }, { daysAgo: 8 });
  // A student who set a goal here and has since moved to another class.
  await seedGoal('gp-left', running, { kind: 'onTime', aim: 'all' }, { daysAgo: 9 });
});

test('as shipped, the goal cycles switch is off: the class view is refused', async () => {
  assert.equal((await refusal(() => progress(teacherAuth(), {}, { goalCycles: false })))?.code, 'failed-precondition');
  assert.equal((await refusal(() => progress(teacherAuth(), {}, { goals: false })))?.details?.districtFeatureOff, 'studentGoals');
});

test('only the class\'s own teacher is answered', async () => {
  const callers = {
    'a student of the class': [studentAuth('gp-amy'), 'permission-denied'],
    'another teacher of the district': [teacherAuth(OTHER_TEACHER), 'permission-denied'],
    'a teacher of another district': [teacherAuth(TEACHER, { [tenancy.DISTRICT_FIELD]: SECOND_DISTRICT }), 'permission-denied'],
    'the root administrator': [{ uid: 'root', token: { role: 'teacher', admin: true, email: 'goal.root@example.test', email_verified: true, [tenancy.DISTRICT_FIELD]: DISTRICT } }, 'permission-denied'],
    'a district administrator': [{ uid: 'da', token: { role: 'teacher', districtAdmin: true, email: 'goal.district.admin@example.test', email_verified: true, [tenancy.DISTRICT_FIELD]: DISTRICT } }, 'permission-denied'],
    'the teacher, address not verified': [teacherAuth(TEACHER, { email_verified: false }), 'permission-denied'],
    'someone signed out': [null, 'unauthenticated'],
  };
  for (const [who, [auth, code]] of Object.entries(callers)) {
    // eslint-disable-next-line no-await-in-loop
    const error = await refusal(() => withSecondDistrict(() => progress(auth)));
    assert.equal(error?.code, code, `${who}: ${error?.code} ${error?.message}`);
  }
});

test('the rows: the class\'s students today by name, each with their own goals, figures, conferences and look back', async () => {
  await call('conferOnClassGoal', teacherAuth(), { classId: CLASS, studentId: 'gp-amy', agreed: 'keepGoing', note: 'Sits at the front now.' });
  await call('conferOnClassGoal', teacherAuth(), { classId: CLASS, studentId: 'gp-zed', agreed: 'newGoal' });
  await call('reflectOnMyGoal', studentAuth('gp-zed'), { helped: 'pathSessions', gotInTheWay: 'ranOutOfTime', next: 'newGoal' });

  const view = await progress();
  assert.equal(view.cycle.id, `${CLASS}__2`);
  assert.equal(view.cycle.state, 'running');
  assert.equal(view.studentsInClass, 4);
  assert.deepEqual(view.students.map((student) => [student.studentId, student.name, student.goals.length]), [
    ['gp-amy', 'Amy Madeup', 1], ['gp-bo', 'Bo Madeup', 1], ['gp-cy', 'Cy Madeup', 0], ['gp-zed', 'Zed Madeup', 1],
  ]);
  assert.equal(view.goalsOfStudentsNotInClass, 1);
  assert.equal(view.incomplete, false);
  const [amy, bo, , zed] = view.students;
  assert.deepEqual(amy.goals[0].figure, { kind: 'onTime', due: 0, onTime: 0, late: 0, notFinished: 0, source: kinds.FIGURE_SOURCE.onTime });
  assert.deepEqual(amy.goals[0].conferences.map((conference) => [conference.number, conference.agreed, conference.note]), [[1, 'keepGoing', 'Sits at the front now.']]);
  assert.equal(amy.goals[0].lookBack, null);
  assert.deepEqual(bo.goals[0].figure, { kind: 'testScore', score: null, source: kinds.FIGURE_SOURCE.testScore });
  assert.deepEqual([zed.goals[0].status, zed.goals[0].endedBy], ['ended', 'teacher']);
  assert.equal(zed.goals[0].lookBack.helped.label, 'Doing my Path sessions');
  const text = JSON.stringify(view);
  assert.equal(text.includes('example.test'), false, 'no address is sent');
  assert.equal(/gp-left|gp-off|Left Madeup|Off Madeup/.test(text), false, 'nothing of a student who left or whose account is off');
});

test('a past cycle by its id; a cycle of another class is not found', async () => {
  const past = await progress(teacherAuth(), { cycleId: `${CLASS}__1` });
  assert.equal(past.cycle.state, 'ended');
  assert.deepEqual(past.students.filter((student) => student.goals.length).map((student) => student.studentId), ['gp-amy']);
  // The past cycle's goal is ended once, by this read, and stored.
  assert.equal(past.students[0].goals[0].status, 'nothingToCount');
  const stored = (await db.doc(`studentGoals/gp-amy-${CLASS}__1`).get()).data();
  assert.equal(stored.status, 'nothingToCount');
  const again = await progress(teacherAuth(), { cycleId: `${CLASS}__1` });
  assert.deepEqual(again.students, past.students);
  assert.equal((await db.doc(`studentGoals/gp-amy-${CLASS}__1`).get()).data().updatedAt, stored.updatedAt);

  const other = await refusal(() => progress(teacherAuth(), { cycleId: 'gp-other-class__1' }));
  assert.equal(other?.code, 'not-found');
  assert.equal((await refusal(() => progress(teacherAuth(), { cycleId: 'a/b' })))?.code, 'invalid-argument');
  assert.equal((await refusal(() => progress(teacherAuth(), { cycleId: 7 })))?.code, 'invalid-argument');
});

test('the record made from the answer: no student and no note unless the teacher chooses; a small class has no numbers', async () => {
  const view = await progress();
  const plain = record.cycleRecord(view, { classLabel: 'Made-up class' });
  assert.equal(plain.withoutNumbers, 'Too few students to show numbers without names.');
  assert.equal(/Madeup|front/.test(record.recordAsText(plain)), false);
  const named = record.recordAsText(record.cycleRecord(view, { classLabel: 'Made-up class', include: 'names', withNotes: true }));
  for (const part of ['Amy Madeup', 'Turn in all my work on time', 'No work has come due yet.', 'Note: Sits at the front now.', 'I held 2 conferences, with 2 students.', 'Ended at a conference', kinds.FIGURE_SOURCE.onTime]) {
    assert.ok(named.includes(part), part);
  }
  assert.equal(named.includes('Cy Madeup'), false, 'a student with no goal is not listed');
});

test('a class with no cycle yet: nothing to show, and still only its students are counted', async () => {
  await put('classes/gp-empty', { teacherOfRecord: TEACHER, status: 'active', classId: 'gp-empty' });
  await seedStudent('gp-solo', 'Solo', 'gp-empty');
  const view = await call('getClassGoalProgress', teacherAuth(), { classId: 'gp-empty' });
  assert.deepEqual(Object.keys(view.conferring), ['agreed', 'planWhen', 'planWill', 'noteMax']);
  assert.deepEqual(view.conferring.agreed.map((choice) => choice.value), ['keepGoing', 'changePlan', 'newGoal']);
  assert.equal(view.conferring.noteMax, 200);
  const { conferring, ...rest } = view;
  assert.deepEqual(rest, { success: true, classId: 'gp-empty', cycle: null, studentsInClass: 1, students: [], goalsOfStudentsNotInClass: 0, incomplete: false });
  // What the screen is offered is what the server accepts.
  for (const { value } of conferring.agreed) {
    const sent = { agreed: value, ...(value === 'changePlan' ? { plan: { when: conferring.planWhen[0], will: conferring.planWill[0] } } : {}) };
    assert.equal((await import('../../functions/shared/goalConferring.mjs')).validateConference(sent, { notesOn: true }).ok, true, value);
  }
});
