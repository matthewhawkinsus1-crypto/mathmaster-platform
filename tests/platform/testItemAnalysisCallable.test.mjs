// getTestItemAnalysis: whose results, and only read (functions/testCycleFunctions.js;
// the recommendations design, 8.1 item 7 and section 10).
//
// The deployed backend, on a small database that answers the reads this
// callable makes and refuses (and counts) any write. Proves:
//   - off (as shipped), every caller is refused before the database;
//   - the root administrator and a non-teacher are refused;
//   - only the caller's own classes in the Test's audience are read, and a
//     classId of another teacher's class is refused;
//   - with the district switch on, a record of another district is never
//     counted, and a stranger's sign-in is refused;
//   - the listing offers the analysis only with the switch on, and is
//     otherwise exactly as before;
//   - nothing is written.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { DISTRICT_FEATURE_OFF_MESSAGE, standInDistrictFeaturesForTest } from '../../functions/shared/districtFeatureGate.mjs';
import { currentDistrictFeatures } from '../../functions/shared/districtFeatures.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { DISTRICT_FIELD, standInDistrictTenancyForTest } from '../../functions/shared/districtTenancy.mjs';
import { TEST_CYCLE_CONTRACT } from '../integration/callableIsolation/callableIsolationWorld.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(import.meta.url);

// ---- a database of plain documents: reads answered, writes refused and counted ----
const store = new Map();
const log = { reads: [], writes: 0 };
const valueAt = (data, field) => field.split('.').reduce((value, key) => (value == null ? undefined : value[key]), data);
const snapshotOf = (collection, id) => {
  const data = store.get(`${collection}/${id}`);
  return { id, exists: data !== undefined, data: () => (data === undefined ? undefined : structuredClone(data)), ref: { id, path: `${collection}/${id}` } };
};
const refuseWrite = () => { log.writes += 1; throw new Error('a write was attempted'); };
const query = (collection, filters = [], cap = Infinity) => ({
  where: (field, op, value) => query(collection, [...filters, { field, op, value }], cap),
  limit: (count) => query(collection, filters, count),
  doc: (id) => ({
    id,
    get: async () => { log.reads.push(`${collection}/${id}`); return snapshotOf(collection, id); },
    set: refuseWrite, update: refuseWrite, delete: refuseWrite, create: refuseWrite,
  }),
  add: refuseWrite,
  get: async () => {
    log.reads.push(`${collection}?${filters.map(({ field, op, value }) => `${field} ${op} ${JSON.stringify(value)}`).join(' & ')}`);
    const docs = [...store.keys()].filter((key) => key.startsWith(`${collection}/`)).map((key) => snapshotOf(collection, key.slice(collection.length + 1)))
      .filter((snapshot) => filters.every(({ field, op, value }) => {
        const found = valueAt(snapshot.data(), field);
        if (op === '==') return found === value;
        if (op === 'in') return value.includes(found);
        throw new Error(`the fake has no ${op}`);
      }))
      .slice(0, cap);
    return { docs, empty: docs.length === 0, size: docs.length };
  },
});
const db = {
  collection: (name) => query(name),
  doc: (fullPath) => { const [collection, id] = fullPath.split('/'); return query(collection).doc(id); },
  getAll: async (...refs) => refs.map((ref) => snapshotOf(...ref.path.split('/'))),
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
const { ROOT_ADMIN_EMAIL } = functionsRequire('./lib/auth.js');

// ---- the world: one Test given to two of Ms Ruiz's classes and one of Mr Vo's ----
const CURRENT = resolveDistrictProfile().id;
const RUIZ = 'ruiz@example.org';
const VO = 'vo@example.org';
const teacher = (email) => ({ uid: `uid-${email}`, token: { role: 'teacher', email, email_verified: true } });
const withClaim = (auth, district) => ({ ...auth, token: { ...auth.token, [DISTRICT_FIELD]: district } });
const TEST = 'alg1-unit3-test';
const SLOT = 'a2a#1';

const seed = () => {
  store.clear();
  store.set(`assignments/${TEST}`, { title: 'Unit 3 Test', teacherEmail: RUIZ, status: 'published', assignedClassIds: ['ruiz-p1', 'ruiz-p2', 'vo-p4'], ...structuredClone(TEST_CYCLE_CONTRACT) });
  store.set('classes/ruiz-p1', { teacherOfRecord: RUIZ, name: 'Algebra 1, 1st' });
  store.set('classes/ruiz-p2', { teacherOfRecord: RUIZ, name: 'Algebra 1, 2nd' });
  store.set('classes/ruiz-p9', { teacherOfRecord: RUIZ, name: 'Geometry, 9th' }); // not given this Test
  store.set('classes/vo-p4', { teacherOfRecord: VO, name: 'Algebra 1, 4th' });
  let n = 0;
  const sit = (classId, isCorrect, extra = {}) => {
    n += 1;
    store.set(`examSessions/sit-${n}`, {
      studentId: `stu-${n}`, classId, status: 'submitted', feedbackReleased: true,
      courseTest: { assignmentId: TEST, cycleStage: 'test' },
      responses: { q1: { slotId: SLOT, alignmentKeys: ['texas:A.2A'], responsePayload: { value: `x${n}` }, grading: { score: isCorrect ? 1 : 0, isCorrect } } },
      ...extra,
    });
  };
  [true, true, true, false, false].forEach((right) => sit('ruiz-p1', right));
  [true, true, true, true].forEach((right) => sit('ruiz-p2', right));
  [false, false, false].forEach((right) => sit('vo-p4', right));
  sit('ruiz-p9', false); // a class outside the Test's audience
  sit('ruiz-p1', false, { feedbackReleased: false }); // not yet released
};

const recommendationsOn = { ...currentDistrictFeatures(), recommendations: true };
const call = async (name, auth, data, { switches = recommendationsOn, tenancy = null } = {}) => {
  const restoreSwitches = standInDistrictFeaturesForTest(switches);
  const restoreTenancy = standInDistrictTenancyForTest(tenancy);
  log.reads = [];
  log.writes = 0;
  try {
    return { result: await backend[name].run({ auth, data }), error: null, reads: log.reads, writes: log.writes };
  } catch (error) {
    return { result: null, error, reads: log.reads, writes: log.writes };
  } finally {
    restoreTenancy();
    restoreSwitches();
  }
};
const analysis = (auth, data = {}, options) => call('getTestItemAnalysis', auth, { assignmentId: TEST, ...data }, options);

test.beforeEach(seed);

test('as shipped (recommendations off), every caller is refused before the database is read', async () => {
  assert.notEqual(currentDistrictFeatures().recommendations, true);
  for (const auth of [teacher(RUIZ), teacher(VO)]) {
    const off = await analysis(auth, {}, { switches: null });
    assert.equal(off.error?.code, 'failed-precondition');
    assert.equal(off.error.message, DISTRICT_FEATURE_OFF_MESSAGE);
    assert.deepEqual(off.reads, []);
  }
});

test('the teacher of record sees her own classes\' released results, counted; nothing else is read or written', async () => {
  const { result, error, reads, writes } = await analysis(teacher(RUIZ));
  assert.equal(error, null);
  assert.equal(writes, 0);
  assert.equal(result.released, true);
  assert.equal(result.students, 9, 'five in period 1 and four in period 2; not Mr Vo\'s, not period 9, not the unreleased one');
  assert.equal(result.notYetReleased, 1);
  assert.deepEqual(result.classes, [{ classId: 'ruiz-p1', name: 'Algebra 1, 1st', students: 5 }, { classId: 'ruiz-p2', name: 'Algebra 1, 2nd', students: 4 }]);
  assert.deepEqual(result.items.map(({ item, number, answered, correct, percentCorrect }) => ({ item, number, answered, correct, percentCorrect })), [
    { item: SLOT, number: 1, answered: 9, correct: 7, percentCorrect: 78 },
  ]);
  // Sessions read only for her own classes in this Test's audience.
  const sessionReads = reads.filter((read) => read.startsWith('examSessions'));
  assert.deepEqual(sessionReads, [`examSessions?courseTest.assignmentId == "${TEST}" & classId in ["ruiz-p1","ruiz-p2"]`]);
  assert.doesNotMatch(JSON.stringify(result), /stu-\d|studentId|responsePayload|"x\d/);
});

test('a classId narrows to that class; another teacher\'s class, or one outside the Test, is refused before any session is read', async () => {
  const one = await analysis(teacher(RUIZ), { classId: 'ruiz-p2' });
  assert.equal(one.result.students, 4);
  assert.equal(one.result.items[0].percentCorrect, null, 'four students: below the minimum, the counts alone');
  for (const classId of ['vo-p4', 'ruiz-p9', 'nobody-p7']) {
    const refused = await analysis(teacher(RUIZ), { classId });
    assert.equal(refused.error?.code, 'permission-denied', classId);
    assert.equal(refused.reads.some((read) => read.startsWith('examSessions')), false, classId);
  }
  const vo = await analysis(teacher(VO));
  assert.equal(vo.result.students, 3);
});

test('a teacher with no class in the Test\'s audience is refused; so are the root administrator and a student', async () => {
  const stranger = await analysis(teacher('nobody@example.org'));
  assert.equal(stranger.error?.code, 'permission-denied');
  assert.equal(stranger.reads.some((read) => read.startsWith('examSessions')), false);
  const root = await analysis(teacher(ROOT_ADMIN_EMAIL));
  assert.equal(root.error?.code, 'permission-denied');
  assert.equal(root.reads.length, 0);
  const student = await analysis({ uid: 'uid-s', token: { role: 'student', studentId: 'stu-1' } });
  assert.equal(student.error?.code, 'permission-denied');
  assert.equal(student.reads.length, 0);
  const anonymous = await analysis(undefined);
  assert.equal(anonymous.error?.code, 'unauthenticated');
});

test('the stage is the test or the retest; anything else is refused', async () => {
  const retest = await analysis(teacher(RUIZ), { stage: 'retest' });
  assert.deepEqual(retest.result, { assignmentId: TEST, title: 'Unit 3 Test', released: false, stage: 'retest', students: 0, notYetReleased: 0 });
  const wrong = await analysis(teacher(RUIZ), { stage: 'review' });
  assert.equal(wrong.error?.code, 'invalid-argument');
});

test('with the district switch on: a stranger\'s sign-in is refused, and another district\'s class or session is never counted', async () => {
  const tenancy = { requestDistrictFromAccount: true };
  const stranger = await analysis(withClaim(teacher(RUIZ), 'tx-nowhere'), {}, { tenancy });
  assert.equal(stranger.error?.code, 'permission-denied');
  assert.deepEqual(stranger.reads, []);
  // Stamp every record with the current district, then hand one class and one session to another.
  [...store.keys()].forEach((key) => store.set(key, { ...store.get(key), [DISTRICT_FIELD]: CURRENT }));
  store.set('classes/ruiz-p2', { ...store.get('classes/ruiz-p2'), [DISTRICT_FIELD]: 'tx-other' });
  store.set('examSessions/sit-1', { ...store.get('examSessions/sit-1'), [DISTRICT_FIELD]: 'tx-other' });
  const own = await analysis(withClaim(teacher(RUIZ), CURRENT), {}, { tenancy });
  assert.equal(own.error, null);
  assert.deepEqual(own.result.classes.map(({ classId, students }) => [classId, students]), [['ruiz-p1', 4]]);
  assert.ok(own.reads.includes(`classes?teacherOfRecord == "${RUIZ}" & ${DISTRICT_FIELD} == "${CURRENT}"`));
  const otherClass = await analysis(withClaim(teacher(RUIZ), CURRENT), { classId: 'ruiz-p2' }, { tenancy });
  assert.equal(otherClass.error?.code, 'permission-denied');
  // Another district's Test is not found at all.
  store.set(`assignments/${TEST}`, { ...store.get(`assignments/${TEST}`), [DISTRICT_FIELD]: 'tx-other' });
  const otherTest = await analysis(withClaim(teacher(RUIZ), CURRENT), {}, { tenancy });
  assert.equal(otherTest.error?.code, 'not-found');
  assert.equal(otherTest.reads.some((read) => read.startsWith('classes') || read.startsWith('examSessions')), false);
});

test('the Test\'s listing offers the analysis only with recommendations on, and never to the root administrator', async () => {
  const source = (await import('node:fs')).readFileSync(path.join(repoRoot, 'functions/testCycleFunctions.js'), 'utf8');
  // The one line the listing gains, and only behind the check.
  assert.match(source, /\.\.\.\(await itemAnalysisOffered\(request\) \? \{ itemAnalysis: true \} : \{\}\),/);
  const offered = source.slice(source.indexOf('async function itemAnalysisOffered('), source.indexOf('exports.listTeacherTestCycleRecords = onCall('));
  assert.match(offered, /isRootAdminEmail\(callerEmail\(request\)\)\) return false/);
  assert.match(offered, /districtFeatureEnabled\("recommendations", request\.auth\)\) === true/);
  assert.match(offered, /catch \{\n\s+return false;/);
});
