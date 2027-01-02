// A CLASS'S GOAL CYCLE against a real Firestore (getClassGoalCycle, saveClassGoalCycle).
// Run through `npm run test:challenge-finish` (every tests/integration/*.test.mjs, in the Firestore emulator).
//
// The deployed callables and a made-up class. The rule is unit tested in tests/platform/goalCycles.test.mjs. This holds:
//   * as shipped (the goal cycles switch off) the class's own teacher is refused and nothing is written, even with the
//     district's studentGoals switch on;
//   * with both on, the class's teacher of record starts a cycle in one call, and it is stored with its district;
//   * a second start is refused while one runs; a change is checked and moves the last day; a close ends it; the next
//     cycle keeps the last one's settings;
//   * everyone else is refused and changes nothing: a student, another teacher of the district, a teacher of another
//     district, the root administrator, a district administrator, a coordinator, the class's teacher with an address
//     that is not verified, and a former teacher of the class.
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

const DISTRICT = resolveDistrictProfile().id;
const TEACHER = 'goal.cycle@example.test';
const FORMER = 'goal.cycle.former@example.test';
const CLASS = 'gc-class';
const OTHER_CLASS = 'gc-other-class';

const switched = async ({ goals = true, goalCycles = true }, run) => {
  const restoreFeatures = standInDistrictFeaturesForTest({ ...currentDistrictFeatures(), studentGoals: goals });
  const restoreTenancy = tenancy.standInDistrictTenancyForTest({ ...tenancy.DISTRICT_TENANCY, stampNewWrites: true });
  const restoreCycles = cycles.standInGoalCyclesForTest({ on: goalCycles });
  try { return await run(); } finally { restoreCycles(); restoreTenancy(); restoreFeatures(); }
};
const teacher = (email = TEACHER, extra = {}) => ({ uid: `gc-${email}`, token: { role: 'teacher', email, email_verified: true, [tenancy.DISTRICT_FIELD]: DISTRICT, ...extra } });
const call = (name, auth, data, switches = {}) => switched(switches, () => backend[name].run({ auth, data }));
const refusal = async (run) => { try { await run(); return null; } catch (error) { return error; } };
const put = (at, data) => db.doc(at).set({ [tenancy.DISTRICT_FIELD]: DISTRICT, ...data });
const cycleDocs = async () => (await db.collection(cycles.GOAL_CYCLES_COLLECTION).where('classId', '==', CLASS).get()).docs
  .map((doc) => ({ id: doc.id, ...doc.data() })).sort((a, b) => a.number - b.number);

test('seed: a made-up class with its teacher, and another teacher\'s class', async () => {
  await put(`classes/${CLASS}`, { teacherOfRecord: TEACHER, formerTeachers: [FORMER], status: 'active', name: 'Made-up Algebra' });
  await put(`classes/${OTHER_CLASS}`, { teacherOfRecord: 'goal.cycle.other@example.test', status: 'active' });
  await put('grades/gc-student', { classId: CLASS, status: 'active', firstName: 'Made', lastName: 'Up', assignedTeacherEmail: TEACHER });
});

test('as shipped, the goal cycles switch is off: the class\'s own teacher is refused and nothing is written', async () => {
  for (const name of ['getClassGoalCycle', 'saveClassGoalCycle']) {
    // eslint-disable-next-line no-await-in-loop
    const error = await refusal(() => call(name, teacher(), { classId: CLASS, action: 'start' }, { goalCycles: false }));
    assert.equal(error?.code, 'failed-precondition', name);
    // eslint-disable-next-line no-await-in-loop
    const off = await refusal(() => call(name, teacher(), { classId: CLASS, action: 'start' }, { goals: false }));
    assert.equal(off?.code, 'failed-precondition', name);
    assert.equal(off?.details?.districtFeatureOff, 'studentGoals', `${name}: refused as the district's switch`);
  }
  assert.deepEqual(await cycleDocs(), []);
});

test('everyone but the class\'s teacher of record is refused, and nothing is written', async () => {
  const callers = {
    'a student of the class': { uid: 'student:gc-student', token: { role: 'student', studentId: 'gc-student', [tenancy.DISTRICT_FIELD]: DISTRICT } },
    'another teacher of the district': teacher('goal.cycle.other@example.test'),
    'a teacher of another district': teacher('goal.cycle.elsewhere@example.test', { [tenancy.DISTRICT_FIELD]: SECOND_DISTRICT }),
    'the root administrator': teacher('goal.cycle.root@example.test', { admin: true, rootAdmin: true }),
    'a district administrator': teacher('goal.cycle.district@example.test', { districtAdmin: true }),
    'a coordinator': { uid: 'gc-coordinator', token: { role: 'coordinator', coordinator: true, email: 'goal.cycle.coordinator@example.test', email_verified: true, [tenancy.DISTRICT_FIELD]: DISTRICT } },
    'the class\'s teacher, address not verified': teacher(TEACHER, { email_verified: false }),
    'a former teacher of the class': teacher(FORMER),
    'someone signed out': null,
  };
  for (const [who, auth] of Object.entries(callers)) {
    for (const [name, data] of [['getClassGoalCycle', { classId: CLASS }], ['saveClassGoalCycle', { classId: CLASS, action: 'start' }]]) {
      // eslint-disable-next-line no-await-in-loop
      const error = await refusal(() => withSecondDistrict(() => call(name, auth, data)));
      assert.ok(error, `${who} was answered by ${name}`);
      assert.equal(error.code, auth ? 'permission-denied' : 'unauthenticated', `${who}, ${name}: ${error.code} ${error.message}`);
    }
  }
  assert.deepEqual(await cycleDocs(), []);
  // The same teacher of another district, naming themselves the teacher of a class of this one, is still refused:
  // the class carries this district.
  await put('classes/gc-claimed', { teacherOfRecord: 'goal.cycle.elsewhere@example.test', status: 'active' });
  const crossed = await refusal(() => withSecondDistrict(() => call('saveClassGoalCycle', callers['a teacher of another district'], { classId: 'gc-claimed', action: 'start' })));
  assert.ok(['permission-denied', 'failed-precondition'].includes(crossed?.code), `${crossed?.code} ${crossed?.message}`);
  assert.equal((await db.collection(cycles.GOAL_CYCLES_COLLECTION).where('classId', '==', 'gc-claimed').get()).size, 0);
});

test('the class\'s teacher starts a cycle in one call; it is stored with its district and the default settings', async () => {
  const before = await call('getClassGoalCycle', teacher(), { classId: CLASS });
  assert.equal(before.cycle, null);
  assert.deepEqual(before.nextSettings, cycles.defaultCycleSettings());
  assert.deepEqual(before.settingsList.map((entry) => entry.key), Object.keys(cycles.GOAL_CYCLE_SETTINGS));

  const started = await call('saveClassGoalCycle', teacher(), { classId: CLASS, action: 'start' });
  assert.equal(started.cycle.number, 1);
  assert.equal(started.cycle.state, 'running');
  assert.deepEqual(started.cycle.settings, cycles.defaultCycleSettings());
  const [stored] = await cycleDocs();
  assert.equal(stored.id, `${CLASS}__1`);
  assert.equal(stored[tenancy.DISTRICT_FIELD], DISTRICT);
  assert.equal(stored.teacherEmail, TEACHER);
  assert.equal(stored.endsAt, cycles.cycleEndsAt(stored.startsAt, 4));
  // What the teacher is sent carries no address and no district label.
  assert.equal(JSON.stringify(started).includes('example.test'), false);
});

test('a second start is refused while one runs; a change is checked and moves the last day', async () => {
  const again = await refusal(() => call('saveClassGoalCycle', teacher(), { classId: CLASS, action: 'start' }));
  assert.equal(again?.code, 'failed-precondition');
  assert.match(again.message, /already has a goal cycle running/);

  const bad = await refusal(() => call('saveClassGoalCycle', teacher(), { classId: CLASS, action: 'change', changes: [{ key: 'weeks', value: 40 }] }));
  assert.equal(bad?.code, 'invalid-argument');
  const unknown = await refusal(() => call('saveClassGoalCycle', teacher(), { classId: CLASS, action: 'erase' }));
  assert.equal(unknown?.code, 'invalid-argument');
  const [unchanged] = await cycleDocs();
  assert.equal(unchanged.settings.weeks, 4);

  const changed = await call('saveClassGoalCycle', teacher(), { classId: CLASS, action: 'change', changes: [{ key: 'weeks', value: 6 }, { key: 'kinds', value: ['skill', 'testScore'] }] });
  assert.equal(changed.cycle.settings.weeks, 6);
  assert.deepEqual(changed.cycle.settings.kinds, ['skill', 'testScore']);
  const [stored] = await cycleDocs();
  assert.equal(stored.endsAt, cycles.cycleEndsAt(stored.startsAt, 6));
  assert.equal(changed.cycle.endsAt, stored.endsAt);
});

test('a close ends the cycle; the next one keeps the last one\'s settings, and the closed one is listed as past', async () => {
  const closed = await call('saveClassGoalCycle', teacher(), { classId: CLASS, action: 'close' });
  assert.equal(closed.cycle, null);
  assert.equal(closed.past.length, 1);
  assert.equal(closed.past[0].state, 'ended');
  assert.ok(closed.past[0].closedAt);
  const none = await refusal(() => call('saveClassGoalCycle', teacher(), { classId: CLASS, action: 'close' }));
  assert.equal(none?.code, 'failed-precondition');

  const next = await call('saveClassGoalCycle', teacher(), { classId: CLASS, action: 'start', changes: [{ key: 'studentMayChangeAlone', value: true }] });
  assert.equal(next.cycle.number, 2);
  assert.equal(next.cycle.settings.weeks, 6);
  assert.deepEqual(next.cycle.settings.kinds, ['skill', 'testScore']);
  assert.equal(next.cycle.settings.studentMayChangeAlone, true);
  assert.deepEqual((await cycleDocs()).map((doc) => [doc.id, doc.status]), [[`${CLASS}__1`, 'closed'], [`${CLASS}__2`, 'open']]);
});

test('two starts at the same moment leave one cycle', async () => {
  await call('saveClassGoalCycle', teacher(), { classId: CLASS, action: 'close' });
  const results = await Promise.allSettled([1, 2, 3].map(() => call('saveClassGoalCycle', teacher(), { classId: CLASS, action: 'start' })));
  assert.equal(results.filter((entry) => entry.status === 'fulfilled').length >= 1, true);
  const open = (await cycleDocs()).filter((doc) => doc.status === 'open');
  assert.deepEqual(open.map((doc) => doc.id), [`${CLASS}__3`]);
});
