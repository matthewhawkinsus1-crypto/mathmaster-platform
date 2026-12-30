// THE TEACHER'S GOAL EVIDENCE REPORT: WHO MAY ASK, AND WHAT IS READ (getGoalEvidenceReport in
// functions/mathPathFunctions.js, functions/lib/goalEvidenceStore.js; the owner's Q125 and Q140).
//
// The deployed backend, on a small database that records every read and refuses (and counts) any write. Proves:
//   - as shipped (studentGoals off) every caller is refused before anything is read;
//   - only the class's teacher of record, by a verified email, is answered: root, another teacher, a co-teacher, a
//     teacher the student's goal still names, and anyone for a class with no teacher are refused having read the
//     class and nothing else;
//   - the district must be known and the class's, by the rule a student's goals are given by (goalContext): with stamping
//     off, none on the sign-in, or the class another district's, it is refused; while ONE district is known, a class that
//     names none is that district's (the integrator's ruling of 2026-12-27); once a second is known, refused;
//   - the reads, by name and bound, and never studentGoalWords; at each limit the report is whole, one past it says so.
import { DISTRICTS_FROM_THE_LIST } from './helpers/districtsFromTheList.mjs';
import { SECOND_DISTRICT, noDistrictRecords, withActiveRecords, withSecondDistrict, withStaffDistricts } from './helpers/knownDistricts.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DISTRICT_FEATURE_FUNCTIONS, DISTRICT_FEATURE_OFF_MESSAGE, standInDistrictFeaturesForTest } from '../../functions/shared/districtFeatureGate.mjs';
import { currentDistrictFeatures } from '../../functions/shared/districtFeatures.mjs';
import { DISTRICT_FIELD, DISTRICT_TENANCY, standInDistrictTenancyForTest } from '../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { goalEndsAt } from '../../functions/shared/studentGoals.mjs';

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));

// ---- a database of plain documents: reads answered and recorded, writes refused and counted ----
const store = new Map();
const log = { reads: [], writes: 0 };
const refuseWrite = () => { log.writes += 1; throw new Error('a write was attempted'); };
const snapshotOf = (fullPath) => {
  const data = store.get(fullPath);
  return { id: fullPath.split('/').pop(), exists: data !== undefined, data: () => (data === undefined ? undefined : structuredClone(data)) };
};
const queryOn = (name, filters = [], cap = Infinity, masked = false) => {
  const matching = () => {
    log.reads.push(`${name}?${filters.map(({ field, op, value }) => `${field} ${op} ${value}`).join(' & ')} limit ${cap}${masked ? ' masked' : ''}`);
    return [...store.keys()].filter((key) => key.startsWith(`${name}/`)).sort().map(snapshotOf)
      .filter((snapshot) => filters.every(({ field, op, value }) => (op === '==' ? snapshot.data()[field] === value : (snapshot.data()[field] || []).includes(value))))
      .slice(0, cap);
  };
  return {
    where: (field, op, value) => {
      assert.ok(['==', 'array-contains'].includes(op), `${op} may need an index`);
      return queryOn(name, [...filters, { field, op, value }], cap, masked);
    },
    select: () => queryOn(name, filters, cap, true),
    limit: (count) => queryOn(name, filters, count, masked),
    get: async () => { const docs = matching(); return { docs, empty: !docs.length, size: docs.length }; },
    async* stream() { yield* matching(); },
    add: refuseWrite,
    doc: (id) => docAt(`${name}/${id}`),
  };
};
const docAt = (fullPath) => ({
  id: fullPath.split('/').pop(), path: fullPath,
  get: async () => { log.reads.push(fullPath); return snapshotOf(fullPath); },
  set: refuseWrite, update: refuseWrite, delete: refuseWrite, create: refuseWrite,
});
const db = {
  collection: (name) => queryOn(name),
  doc: docAt,
  getAll: async (...refs) => refs.map((ref) => { log.reads.push(ref.path); return snapshotOf(ref.path); }),
  runTransaction: refuseWrite, batch: refuseWrite, bulkWriter: refuseWrite, recursiveDelete: refuseWrite, collectionGroup: refuseWrite,
};

const Module = functionsRequire('node:module');
const adminFirestore = functionsRequire('firebase-admin/firestore');
const loadModule = Module._load;
Module._load = function load(request, ...rest) {
  if (request === 'firebase-admin/firestore') return { ...adminFirestore, getFirestore: () => db };
  return loadModule.call(this, request, ...rest);
};
const backend = functionsRequire('./platformEntry.js');
Module._load = loadModule;
// The root administrator, who is held as a fingerprint: a made-up address stands in, for this file only, so each case
// below that names root is asked by an account the server really takes as root.
const rootIdentity = functionsRequire('./shared/rolePolicyIdentity.cjs');
const { isRootAdminEmail } = functionsRequire('./lib/auth');
const { standInAccountRecordReaderForTest } = functionsRequire('./lib/districtRequest.js');
const ROOT_ADMIN_EMAIL = 'the.administrator@example.test';
const REAL_ROOT = rootIdentity.ROOT_ADMIN_FINGERPRINT;
rootIdentity.ROOT_ADMIN_FINGERPRINT = createHash('sha256').update(ROOT_ADMIN_EMAIL).digest('hex');
test.after(() => { rootIdentity.ROOT_ADMIN_FINGERPRINT = REAL_ROOT; });
assert.ok(isRootAdminEmail(ROOT_ADMIN_EMAIL) && !isRootAdminEmail('teacher@example.test'), 'the stand-in is root, and the teacher is not');
// The request wrapper asks which districts' records are active (claimRequired on): none, unless a case says otherwise.
test.after(noDistrictRecords());

// ---- the world: one class of the current district, two students, one ended goal and one running ----
const CURRENT = resolveDistrictProfile().id;
const TEACHER = 'teacher@example.test';
const NOW = Date.now();
const DAY = 24 * 60 * 60 * 1000;
const goal = (studentId, daysAgo, extra = {}) => ({
  studentId, classId: 'c1', standard: '8.5I', target: 'oneLevel', start: { status: 'Developing', estimate: 61 }, startsAt: NOW - daysAgo * DAY,
  endsAt: goalEndsAt(NOW - daysAgo * DAY), status: 'active', hasOwnWords: true, authorizedTeacherEmails: ['before@example.test'], [DISTRICT_FIELD]: CURRENT, ...extra,
});
const lesson = { title: 'Slope', assignedClassIds: ['c1'], createdAt: NOW - 30 * DAY, sections: [{ questions: [{ standards: { primary: ['8.5I'] } }] }] };
const seed = (classRecord = {}) => {
  store.clear();
  store.set('classes/c1', { teacherOfRecord: TEACHER, coTeacherEmails: ['co@example.test'], [DISTRICT_FIELD]: CURRENT, ...classRecord });
  store.set('grades/s1', { classId: 'c1', status: 'active', firstName: 'Rosa', lastName: 'Made' });
  store.set('grades/s2', { classId: 'c1', status: 'active', firstName: 'Dev', lastName: 'Up' });
  store.set('studentGoals/g1', goal('s1', 40));
  store.set('studentGoals/g2', goal('s2', 5));
  store.set('studentGoalWords/g1', { studentId: 's1', classId: 'c1', text: 'private words' });
  store.set('assignments/a1', lesson);
};
const auth = ({ email = TEACHER, verified = true, role = 'teacher', district = CURRENT } = {}) => ({
  uid: 'uid-t', token: { role, ...(email === null ? {} : { email }), ...(verified === null ? {} : { email_verified: verified }), ...(district ? { [DISTRICT_FIELD]: district } : {}) },
});
const GOALS_ON = { ...currentDistrictFeatures(), studentGoals: true };
const KNOWN = { ...DISTRICT_TENANCY, stampNewWrites: true };
const call = async (caller, { data = { classId: 'c1' }, switches = GOALS_ON, tenancy = KNOWN } = {}) => {
  const restoreSwitches = standInDistrictFeaturesForTest(switches);
  // This database holds no district record: the list of districts is the program's own (R7 stood in as off), or the
  // wrapper would open a real database for the records.
  const restoreTenancy = standInDistrictTenancyForTest({ ...tenancy, ...DISTRICTS_FROM_THE_LIST });
  log.reads = [];
  log.writes = 0;
  try {
    const result = await backend.getGoalEvidenceReport.run({ auth: caller, data });
    return { result, code: null, reads: log.reads, writes: log.writes };
  } catch (error) {
    return { result: null, code: error.code, message: error.message, reads: log.reads, writes: log.writes };
  } finally {
    restoreTenancy();
    restoreSwitches();
  }
};
const CLASS_ONLY = ['classes/c1'];
const UNAVAILABLE = 'Goals are not available for your class yet.';
const seedMany = (name, count, record) => { for (let i = 0; i < count; i += 1) store.set(`${name}/m${String(i).padStart(4, '0')}`, record(i)); };

test.beforeEach(() => seed());

test('as shipped (studentGoals off) the class\'s own teacher and root are refused before anything is read', async () => {
  for (const caller of [auth(), auth({ email: ROOT_ADMIN_EMAIL })]) {
    const off = await call(caller, { switches: null });
    assert.deepEqual([off.code, off.message, off.reads, off.writes], ['failed-precondition', DISTRICT_FEATURE_OFF_MESSAGE, [], 0]);
  }
  assert.ok(DISTRICT_FEATURE_FUNCTIONS.studentGoals.includes('getGoalEvidenceReport'), 'and it is on the switch\'s own list');
});

test('signed out and a student are refused before anything is read', async () => {
  assert.deepEqual([(await call(null)).code, log.reads], ['unauthenticated', []]);
  const student = await call({ uid: 'student:s1', token: { role: 'student', studentId: 's1', email: TEACHER, email_verified: true, [DISTRICT_FIELD]: CURRENT } });
  assert.deepEqual([student.code, student.reads], ['permission-denied', []]);
});

test('a class not named, or dates that are not days, are refused before anything is read', async () => {
  for (const data of [{}, { classId: '' }, { classId: 'c1/x/y' }, { classId: 'x'.repeat(201) }, { classId: 'c1', from: '2027-02-31' }]) {
    const refused = await call(auth(), { data });
    assert.deepEqual([refused.code, refused.reads], ['invalid-argument', []], JSON.stringify(data));
  }
  const gone = await call(auth(), { data: { classId: 'none' } });
  assert.deepEqual([gone.code, gone.reads], ['not-found', ['classes/none']]);
});

test('anyone but the class\'s teacher of record is refused having read the class and nothing else: root, another, a co-teacher, one the goals still name', async () => {
  for (const email of [ROOT_ADMIN_EMAIL, 'another@example.test', 'co@example.test', 'before@example.test']) {
    const refused = await call(auth({ email }));
    assert.deepEqual([refused.code, refused.reads, refused.writes], ['permission-denied', CLASS_ONLY, 0], email);
  }
});

test('an email that is missing, empty or not verified never matches, a class with no teacher included', async () => {
  for (const caller of [{ email: null }, { email: '' }, { verified: false }, { verified: null }]) {
    const refused = await call(auth(caller));
    assert.deepEqual([refused.code, refused.reads], ['permission-denied', CLASS_ONLY], JSON.stringify(caller));
  }
  for (const teacherOfRecord of ['', '   ', null, undefined]) {
    seed({ teacherOfRecord });
    for (const caller of [{}, { email: null }, { email: '' }, { email: ROOT_ADMIN_EMAIL }]) {
      const refused = await call(auth(caller));
      assert.deepEqual([refused.code, refused.reads], ['permission-denied', CLASS_ONLY], JSON.stringify([teacherOfRecord, caller]));
    }
  }
});

test('the district must be known and the class\'s: stamping off, or a class of another district, each refused having read the class only', async () => {
  const refusals = [await call(auth(), { tenancy: { ...DISTRICT_TENANCY, stampNewWrites: false } })];
  seed({ [DISTRICT_FIELD]: 'some-other-district' });
  refusals.push(await call(auth()));
  refusals.forEach((refused, i) => assert.deepEqual([refused.code, refused.message, refused.reads], ['failed-precondition', UNAVAILABLE, CLASS_ONLY], `refusal ${i}`));
});

// The rule a student of such a class is given goals by (goalContext, studentGoalsCallables.test.mjs), so a goal is never
// set in a class whose own teacher is then refused it.
test('a class that names no district: while one is known its own teacher is answered, and nobody else; once a second is, or its teacher\'s staff record names another, refused having read the class only', async () => {
  for (const none of [null, '', undefined]) {
    seed({ [DISTRICT_FIELD]: none });
    const alone = (caller, staff = {}) => withStaffDistricts(staff, () => withActiveRecords([], () => call(caller)));
    const own = await alone(auth());
    assert.deepEqual([own.message, own.result?.totals?.students, own.writes], [undefined, 2, 0], `${none}: its own teacher`);
    for (const email of [ROOT_ADMIN_EMAIL, 'another@example.test', 'co@example.test', 'before@example.test']) {
      const other = await alone(auth({ email }));
      assert.deepEqual([other.code, other.reads], ['permission-denied', CLASS_ONLY], `${none}: ${email}`);
    }
    const refusals = [await withStaffDistricts({}, () => withSecondDistrict(() => call(auth()))), await alone(auth(), { [TEACHER]: SECOND_DISTRICT })];
    refusals.forEach((refused, i) => assert.deepEqual([refused.code, refused.message, refused.reads, refused.writes], ['failed-precondition', UNAVAILABLE, CLASS_ONLY, 0], `${none}: refusal ${i}`));
  }
});

// The ruling of 2026-12-27 lets such a caller in (the request wrapper takes them as the one known district's), and leaves
// this check as it was: a goal and its page need the district the SIGN-IN names, known and not assumed, exactly as
// goalContext asks of a student. A sign-in is given its district (issueDistrictClaim), so signing in again settles it.
test('none on the sign-in: refused having read the class only, whether the class names its district or not; once a second district is known, refused with nothing read', async (t) => {
  // No staff record names one either: this database holds none.
  t.after(standInAccountRecordReaderForTest(async () => null));
  for (const classRecord of [{}, { [DISTRICT_FIELD]: null }, { [DISTRICT_FIELD]: undefined }]) {
    seed(classRecord);
    const one = await withStaffDistricts({}, () => withActiveRecords([], () => call(auth({ district: null }))));
    assert.deepEqual([one.code, one.message, one.reads, one.writes], ['failed-precondition', UNAVAILABLE, CLASS_ONLY, 0]);
    const second = await withStaffDistricts({}, () => withSecondDistrict(() => call(auth({ district: null }))));
    assert.deepEqual([second.code, second.reads, second.writes], ['permission-denied', [], 0]);
  }
});

test('the class\'s teacher is answered, root too when root is that teacher; the reads are these and no others, each bounded; nothing is written', async () => {
  const { result, reads, writes, message } = await call(auth({ email: 'Teacher@Example.test' }));
  assert.equal(message, undefined);
  assert.equal(writes, 0);
  assert.deepEqual([result.success, result.classId, result.totals], [true, 'c1', { students: 2, reached: 0, movedUp: 0, notYet: 1, running: 1 }]);
  assert.deepEqual(result.students.map((row) => row.name), ['Rosa Made', 'Dev Up']);
  assert.deepEqual([...reads].sort(), [
    'assignments?assignedClassIds array-contains c1 limit 201 masked',
    'classes/c1',
    'grades?classId == c1 limit 101 masked',
    'studentGoals?classId == c1 limit 501',
    'studentMasteryHistory/s1',
    'studentMasteryProfiles/s2',
    'studentPathInterventionAudit?classId == c1 limit 501',
  ]);
  assert.equal(JSON.stringify(result).includes('private words'), false);
  seed({ teacherOfRecord: ROOT_ADMIN_EMAIL });
  assert.equal((await call(auth({ email: ROOT_ADMIN_EMAIL }))).result?.success, true);
  assert.equal((await call(auth())).code, 'permission-denied', 'and the teacher before them is not');
});

test('with no goal in the dates nothing more is read than the class, its students and its goals', async () => {
  const { result, reads } = await call(auth(), { data: { classId: 'c1', from: '2001-01-01', to: '2001-02-01' } });
  assert.deepEqual([result.totals.students, result.skills, result.students], [0, [], []]);
  assert.equal(reads.length, 3);
});

test('100 students are shown; 101 are refused with a plain message, before their goals are read', async () => {
  const student = () => ({ classId: 'c1', status: 'active' });
  seedMany('grades', 98, student);
  assert.equal((await call(auth())).result.studentsInClass, 100);
  seedMany('grades', 99, student);
  const refused = await call(auth());
  assert.equal(refused.code, 'failed-precondition');
  assert.match(refused.message, /more than 100 student accounts, turned-off ones included/);
  assert.equal(refused.reads.length, 2);
});

test('500 goals are counted; 501 give no totals, no skills and no students, and nothing more is read', async () => {
  seedMany('studentGoals', 498, () => goal('s1', 60));
  const whole = (await call(auth())).result;
  assert.deepEqual([whole.limits.goals, whole.students.length, whole.totals.students], [false, 500, 2]);
  seedMany('studentGoals', 499, () => goal('s1', 60));
  const past = await call(auth());
  assert.deepEqual([past.result.limits.goals, past.result.totals, past.result.skills, past.result.students], [true, null, null, null]);
  assert.equal(past.reads.length, 3);
});

test('500 recommendations are listed; 501 are not listed at all, and it says so', async () => {
  const row = () => ({ classId: 'c1', studentId: 's1', teacherEmail: TEACHER, action: 'recommend', teksCode: '8.5I', createdAt: NOW - 3 * DAY });
  const mine = (result) => result.skills[0].classWork.filter((entry) => entry.kind === 'myRecommendation').length;
  seedMany('studentPathInterventionAudit', 500, row);
  const whole = (await call(auth())).result;
  assert.deepEqual([whole.limits.recommendations, mine(whole)], [false, 1]);
  seedMany('studentPathInterventionAudit', 501, row);
  const past = (await call(auth())).result;
  assert.deepEqual([past.limits.recommendations, mine(past), past.totals.students], [true, 0, 2]);
});

test('200 assignments are listed; past them 200 are, and it says the class work may be incomplete', async () => {
  const listed = (result) => result.skills[0].classWork.length;
  seedMany('assignments', 199, () => lesson);
  const whole = (await call(auth())).result;
  assert.deepEqual([whole.limits.assignments, listed(whole)], [false, 200]);
  seedMany('assignments', 200, () => lesson);
  const past = (await call(auth())).result;
  assert.deepEqual([past.limits.assignments, listed(past)], [true, 200]);
});
