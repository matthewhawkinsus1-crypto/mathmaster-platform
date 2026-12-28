// STUDENT GOALS: THE CALLABLES' GATES (suggestMyGoals, setMyGoal, getMyGoal in functions/mathPathFunctions.js;
// the goal-setting design, 5.2 and 5.3; the owner's Q48: built switched off).
//
// The deployed backend, on a small database that answers reads and refuses (and counts) any write. Proves:
//   - as shipped (studentGoals off), every caller is refused before the database is read, and nothing is written;
//   - a teacher is refused as the wrong role, switch on or off;
//   - with the switch on, the district must be KNOWN, not assumed: with stamping off (as it shipped before R1), with no
//     district on the sign-in, or with a class of another district, each call is refused and nothing is written;
//   - with the switch on and the district known, the suggestions are read from the student's own records only,
//     with the bounded read of their evidence (the last six weeks, at most 200), and nothing is written.
// What the records hold and how a goal is set, settled and deleted is the emulator suite,
// tests/integration/studentGoals.test.mjs.
import { DISTRICTS_FROM_THE_LIST } from './helpers/districtsFromTheList.mjs';
import { noDistrictRecords, withActiveRecords, withSecondDistrict, withStaffDistricts } from './helpers/knownDistricts.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DISTRICT_FEATURE_OFF_MESSAGE, standInDistrictFeaturesForTest } from '../../functions/shared/districtFeatureGate.mjs';
import { currentDistrictFeatures } from '../../functions/shared/districtFeatures.mjs';
import { DISTRICT_FIELD, DISTRICT_TENANCY, standInDistrictTenancyForTest } from '../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(import.meta.url);

// ---- a database of plain documents at any depth: reads answered and logged, writes refused and counted ----
const store = new Map();
const log = { reads: [], writes: 0 };
const refuseWrite = () => { log.writes += 1; throw new Error('a write was attempted'); };
const snapshotOf = (fullPath) => {
  const data = store.get(fullPath);
  const id = fullPath.split('/').pop();
  return { id, exists: data !== undefined, data: () => (data === undefined ? undefined : structuredClone(data)), ref: { id, path: fullPath } };
};
const collectionAt = (collectionPath, filters = [], order = null, cap = Infinity) => ({
  where: (field, op, value) => collectionAt(collectionPath, [...filters, { field, op, value }], order, cap),
  orderBy: (field, direction = 'asc') => collectionAt(collectionPath, filters, { field, direction }, cap),
  limit: (count) => collectionAt(collectionPath, filters, order, count),
  doc: (id) => docAt(`${collectionPath}/${id}`),
  add: refuseWrite,
  get: async () => {
    log.reads.push(`${collectionPath}?${filters.map(({ field, op, value }) => `${field} ${op} ${value}`).join(' & ')}${order ? ` by ${order.field} ${order.direction}` : ''}${cap === Infinity ? '' : ` limit ${cap}`}`);
    const depth = collectionPath.split('/').length + 1;
    let docs = [...store.keys()].filter((key) => key.startsWith(`${collectionPath}/`) && key.split('/').length === depth).sort().map(snapshotOf)
      .filter((snapshot) => filters.every(({ field, op, value }) => {
        const found = snapshot.data()?.[field];
        if (op === '==') return found === value;
        if (op === '>=') return found >= value;
        throw new Error(`the fake has no ${op}`);
      }));
    if (order) docs = docs.sort((a, b) => (order.direction === 'desc' ? -1 : 1) * (a.data()[order.field] - b.data()[order.field]));
    docs = docs.slice(0, cap);
    return { docs, empty: docs.length === 0, size: docs.length };
  },
});
const docAt = (fullPath) => ({
  id: fullPath.split('/').pop(),
  path: fullPath,
  collection: (name) => collectionAt(`${fullPath}/${name}`),
  get: async () => { log.reads.push(fullPath); return snapshotOf(fullPath); },
  set: refuseWrite, update: refuseWrite, delete: refuseWrite, create: refuseWrite,
});
const db = {
  collection: (name) => collectionAt(name),
  doc: (fullPath) => docAt(fullPath),
  getAll: async (...refs) => refs.map((ref) => snapshotOf(ref.path)),
  runTransaction: refuseWrite, batch: refuseWrite, bulkWriter: refuseWrite, recursiveDelete: refuseWrite, collectionGroup: refuseWrite,
};

const Module = require('node:module');
const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));
const adminFirestore = functionsRequire('firebase-admin/firestore');
const loadModule = Module._load;
Module._load = function load(request, ...rest) {
  if (request === 'firebase-admin/firestore') return { ...adminFirestore, getFirestore: () => db };
  return loadModule.call(this, request, ...rest);
};
const backend = functionsRequire('./platformEntry.js');
Module._load = loadModule;

// ---- the world: one student in one class of the current district, with a little recent work ----
const CURRENT = resolveDistrictProfile().id;
// The request wrapper asks which districts' records are active (claimRequired on): none, unless a case says otherwise.
test.after(noDistrictRecords());
const STUDENT = 'S-GOAL-1';
const NOW = Date.now();
const DAY = 24 * 60 * 60 * 1000;
const student = (district = CURRENT) => ({ uid: `student:${STUDENT}`, token: { role: 'student', studentId: STUDENT, ...(district ? { [DISTRICT_FIELD]: district } : {}) } });
const teacher = { uid: 'uid-t', token: { role: 'teacher', email: 't@example.org', email_verified: true, [DISTRICT_FIELD]: CURRENT } };
const event = (n, code, { daysAgo = 1, correct = true } = {}) => [`grades/${STUDENT}/evidenceEvents/e${String(n).padStart(4, '0')}`, {
  eventKey: `e${n}`, occurredAt: NOW - daysAgo * DAY, alignmentKeys: [`texas:${code}`],
  performance: { score: correct ? 1 : 0, isCorrect: correct, attemptNumber: 1 }, source: { kind: 'assignment', activityRole: 'practice' }, supportUsage: {},
}];
const seed = ({ classDistrict = CURRENT } = {}) => {
  store.clear();
  store.set(`grades/${STUDENT}`, { classId: 'class-1', assignedTeacherEmail: 't@example.org', status: 'active', [DISTRICT_FIELD]: CURRENT });
  store.set('classes/class-1', { teacherOfRecord: 't@example.org', status: 'active', ...(classDistrict ? { [DISTRICT_FIELD]: classDistrict } : {}) });
  store.set(`studentMasteryProfiles/${STUDENT}`, { profiles: {
    '8.5I': { mastery: { estimate: 60 }, dimensions: { eligibleGradeLevelEvents: 4, independentSuccesses: 1, dokRepresented: [1, 2] }, accumulator: { effectiveWeight: 4 } },
  } });
  [event(1, '8.5I'), event(2, '8.5I', { correct: false }), event(3, '8.5I'), event(4, '8.5I', { daysAgo: 60 })].forEach(([key, value]) => store.set(key, value));
};

const GOALS_ON = { ...currentDistrictFeatures(), studentGoals: true };
const KNOWN = { ...DISTRICT_TENANCY, stampNewWrites: true };
const call = async (name, auth, data = {}, { switches = null, tenancy = null } = {}) => {
  const restoreSwitches = standInDistrictFeaturesForTest(switches);
  // This database holds no district record: the list of districts is the program's own (R7 stood in as off), or the
  // wrapper would open a real database for the records.
  const restoreTenancy = standInDistrictTenancyForTest({ ...(tenancy ?? DISTRICT_TENANCY), ...DISTRICTS_FROM_THE_LIST });
  log.reads = [];
  log.writes = 0;
  try {
    return { result: await backend[name].run({ auth, data }), error: null, reads: [...log.reads], writes: log.writes };
  } catch (error) {
    return { result: null, error, reads: [...log.reads], writes: log.writes };
  } finally {
    restoreTenancy();
    restoreSwitches();
  }
};
const NAMES = ['suggestMyGoals', 'setMyGoal', 'getMyGoal'];
const GOAL = { standard: '8.5I', kind: 'skill', target: 'oneLevel', plan: { when: 'getOneWrong', will: 'askMyTeacher' } };

test.beforeEach(() => seed());

test('as shipped (studentGoals off), every caller is refused before the database is read, and nothing is written', async () => {
  assert.notEqual(currentDistrictFeatures().studentGoals, true, 'off for the current district');
  for (const name of NAMES) {
    for (const tenancy of [null, KNOWN]) {
      const off = await call(name, student(), GOAL, { switches: null, tenancy });
      assert.equal(off.error?.code, 'failed-precondition', name);
      assert.equal(off.error?.message, DISTRICT_FEATURE_OFF_MESSAGE, name);
      assert.deepEqual([off.reads, off.writes], [[], 0], `${name} read or wrote with its switch off`);
    }
  }
});

test('a teacher is refused as the wrong role, with the switch on or off', async () => {
  for (const name of NAMES) {
    for (const switches of [null, GOALS_ON]) {
      const refused = await call(name, teacher, GOAL, { switches, tenancy: KNOWN });
      assert.equal(refused.error?.code, 'permission-denied', name);
      assert.equal(refused.writes, 0);
    }
  }
});

test('switch on, district not known: stamping off, no district on the sign-in, or a class of another district, each refused with nothing written', async () => {
  const unavailable = 'Goals are not available for your class yet.';
  for (const name of NAMES) {
    const stampingOff = await call(name, student(), GOAL, { switches: GOALS_ON, tenancy: { stampNewWrites: false } });
    assert.deepEqual([stampingOff.error?.code, stampingOff.error?.message, stampingOff.writes], ['failed-precondition', unavailable, 0], `${name}: stamping off`);
    // The goals' own check, with R2's two switches off: on, the request wrapper reads this student's own record first
    // (tests/platform/studentDistrictFromClass.test.mjs).
    const noClaim = await call(name, student(null), GOAL, { switches: GOALS_ON, tenancy: { ...KNOWN, issueDistrictClaim: false, requestDistrictFromAccount: false } });
    assert.deepEqual([noClaim.error?.code, noClaim.error?.message, noClaim.writes], ['failed-precondition', unavailable, 0], `${name}: no district on the sign-in`);
    seed({ classDistrict: null });
    const classUnstamped = await withSecondDistrict(() => call(name, student(), GOAL, { switches: GOALS_ON, tenancy: KNOWN }));
    assert.deepEqual([classUnstamped.error?.code, classUnstamped.writes], ['failed-precondition', 0], `${name}: a class that names no district, once a second is known`);
    const alone = (staff) => withStaffDistricts(staff, () => withActiveRecords([], () => call(name, student(), GOAL, { switches: GOALS_ON, tenancy: KNOWN })));
    const one = await alone({});
    // (Setting a goal is served as far as its write, which this database refuses.)
    assert.equal(one.error?.message ?? null, name === 'setMyGoal' ? 'a write was attempted' : null, `${name}: while one district is known, such a class is that district's`);
    const ofAnother = await alone({ 't@example.org': 'a-second-district' });
    assert.deepEqual([ofAnother.error?.code, ofAnother.writes], ['failed-precondition', 0], `${name}: unless its teacher's staff record names another`);
    seed({ classDistrict: null });
    seed({ classDistrict: 'some-other-district' });
    const otherClass = await call(name, student(), GOAL, { switches: GOALS_ON, tenancy: KNOWN });
    assert.deepEqual([otherClass.error?.code, otherClass.writes], ['failed-precondition', 0], `${name}: a class of another district`);
    seed();
  }
});

test('switch on, district known: the suggestions come from the student\'s own records, by the bounded read, and nothing is written', async () => {
  const { result, error, reads, writes } = await call('suggestMyGoals', student(), {}, { switches: GOALS_ON, tenancy: KNOWN });
  assert.equal(error, null, error?.message);
  assert.equal(writes, 0);
  assert.deepEqual(result.skills.map((skill) => [skill.standard, skill.tries, skill.right]), [['8.5I', 3, 2]], 'the 60-day-old try is outside the six weeks');
  assert.equal(result.hasActiveGoal, false);
  assert.equal(result.ownWordsAllowed, false, 'typed words are off for the current district');
  const evidence = reads.filter((read) => read.includes('evidenceEvents'));
  assert.equal(evidence.length, 1);
  assert.match(evidence[0], new RegExp(`^grades/${STUDENT}/evidenceEvents\\?occurredAt >= \\d+ by occurredAt desc limit 200$`));
  const sixWeeks = Number(evidence[0].match(/>= (\d+)/)[1]);
  assert.ok(Math.abs(NOW - sixWeeks - 42 * DAY) < 60 * 1000, 'the window is six weeks');
  assert.ok(reads.every((read) => read.includes(STUDENT) || read === 'classes/class-1'), `only the student's own records and their class: ${reads.join(', ')}`);
});

test('a deactivated student is refused by every goal callable, with nothing written, even with a token still valid', async () => {
  // A deactivated account's sessions are revoked, but a token issued before stays valid up to an hour and a callable
  // does not ask the sign-in service again: requireStudent reads only the token, so the roster row decides.
  for (const name of NAMES) {
    seed();
    store.set(`grades/${STUDENT}`, { ...store.get(`grades/${STUDENT}`), status: 'disabled' });
    const refused = await call(name, student(), GOAL, { switches: GOALS_ON, tenancy: KNOWN });
    assert.deepEqual([refused.error?.code, refused.error?.message, refused.writes], ['permission-denied', 'Your account is turned off. Ask your teacher.', 0], name);
  }
});

test('setMyGoal goes past the write lock now that merges and resets handle goal records (GOAL_WRITES_UNLOCKED, S1b): switch on and district known, it reaches its one transaction', async () => {
  const { GOAL_WRITES_UNLOCKED } = await import('../../functions/shared/studentGoals.mjs');
  assert.equal(GOAL_WRITES_UNLOCKED, true, 'unlocked by slice S1b');
  // This fake refuses every write, the transaction included: reaching it (one write attempted) is going past the lock.
  const reached = await call('setMyGoal', student(), GOAL, { switches: GOALS_ON, tenancy: KNOWN });
  assert.notEqual(reached.error?.message, 'Goals are not available for your class yet.');
  assert.equal(reached.writes, 1, 'the transaction was reached');
  // Off, it is still refused before anything is read (the switch guards it, whatever the lock).
  const off = await call('setMyGoal', student(), GOAL, { tenancy: KNOWN });
  assert.deepEqual([off.error?.code, off.reads.length, off.writes], ['failed-precondition', 0, 0]);
});
