// A STUDENT WHO CAN SIGN IN AND WORK BEFORE R2 STILL CAN THE DAY IT IS LIVE, WHILE ONE DISTRICT IS KNOWN (the
// integrator's measure of 2026-12-27). Every shape of roster row, class and teacher below is run through every way in,
// as written (helpers/serverCallableHarness.mjs), once with R2's two switches off and once as shipped, and must be
// answered the same, but for the district label R2 adds. What R2 still refuses is in the second test, by name: each has
// something that names another district.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';

import { CURRENT_DISTRICT_ID } from '../../functions/shared/districtProfileData.mjs';
import { DISTRICT_FIELD, DISTRICT_TENANCY, requestDistrict, standInDistrictTenancyForTest } from '../../functions/shared/districtTenancy.mjs';
import { FakeFirestore, authLib, fakeAdminAuth, runServerCallable } from './helpers/serverCallableHarness.mjs';
import { SECOND_DISTRICT, oneKnownDistrict, withSecondDistrict } from './helpers/knownDistricts.mjs';

const { standInAccountRecordReaderForTest, standInRecordAnchorReaderForTest, withCallerDistrict } = createRequire(import.meta.url)('../../functions/lib/districtRequest.js');

const logger = createRequire(new URL('../../functions/index.js', import.meta.url))('firebase-functions/logger');

const HERE = CURRENT_DISTRICT_ID;
const STUDENT = '555202';
const EMAIL = 'bo.class@students.example';
const PIN = '2580';
const CODE = 'ALG1P3';
const RIVERA = 'rivera@school.example';
const OKAFOR = 'okafor@school.example';
const BEFORE_R2 = Object.freeze({ ...DISTRICT_TENANCY, issueDistrictClaim: false, requestDistrictFromAccount: false, claimRequired: false, knownDistrictsFromRecords: false });

const ABSENT = undefined;
const GONE = Symbol('the class was deleted');
const NO_CLASS = Symbol('in no class');
const label = (value) => (value === ABSENT ? {} : { [DISTRICT_FIELD]: value });
const credential = authLib.hashPasscode(PIN, 'fixed-test-salt');

/** One student: `row`, `klass`, `code`: the labels on the roster row, class and class code; the teachers each names. */
const school = ({ row, klass, code = klass, classId = 'c1', oldTeacherField, classTeacher, rowTeacher, staff = {}, pin = true }) => new FakeFirestore({
  classes: klass === GONE || klass === NO_CLASS ? {} : { c1: { name: 'Algebra 1', period: '3', status: 'active', ...(classTeacher ? { teacherOfRecord: classTeacher } : {}), ...(oldTeacherField ? { teacherEmail: oldTeacherField } : {}), ...label(klass) } },
  classJoinCodes: { [CODE]: { classId: 'c1', classPeriod: '3', active: true, ...(typeof code === 'string' ? label(code) : {}) } },
  teacherDirectory: staff,
  grades: { [STUDENT]: { firstName: 'Bo', lastName: 'Classen', classPeriod: '3', status: 'active', ...(klass === NO_CLASS ? {} : { classId }), ...(rowTeacher ? { assignedTeacherEmail: rowTeacher } : {}), ...label(row) } },
  studentCredentials: pin ? { [STUDENT]: { studentIdKey: STUDENT, ...credential, resetRequired: false } } : {},
});
const linked = (options) => {
  const db = school(options);
  db.docsOf('grades').get(STUDENT).linkedEmail = EMAIL;
  db.docsOf('studentDirectory').set(EMAIL, { email: EMAIL, studentId: STUDENT, uid: 'google-bo' });
  return db;
};
const google = (extra = {}) => ({ uid: 'google-bo', token: { email: EMAIL, email_verified: true, ...extra } });
// A session from before R2: a student's account whose sign-in carries no district.
const OLD_SESSION = { uid: `student:${STUDENT}`, token: { role: 'student', studentId: STUDENT } };
const heldSession = async (db) => {
  const read = async (place) => { const [collection, id, ...more] = place.split('/'); if (more.length || /^(\.\.?|__.*__)$/.test(id)) throw new Error(`no document can be at ${place}`); return db.docsOf(collection).get(id) ?? null; };
  const restore = [standInAccountRecordReaderForTest(read), standInRecordAnchorReaderForTest(read)];
  try { return await withCallerDistrict('anyCallable', async (request) => ({ served: request.auth.uid, district: requestDistrict(request.auth) }))({ auth: OLD_SESSION, data: {} }); } finally { restore.forEach((undo) => undo()); }
};
const WAYS_IN = {
  'the student ID and PIN': (shape, auth) => runServerCallable('studentSignIn', { db: school(shape), auth, request: { data: { studentId: STUDENT, passcode: PIN } } }),
  'a first sign-in with the class code': (shape, auth) => runServerCallable('studentSignIn', { db: school({ ...shape, pin: false }), auth, request: { data: { studentId: STUDENT, classCode: CODE, passcode: PIN } } }),
  'Google, already linked': (shape, auth) => runServerCallable('resolveSignedInRole', { db: linked(shape), auth, request: { auth: google(), data: {} } }),
  'Google, linked before R2 and labelled a student': (shape, auth) => runServerCallable('resolveSignedInRole', { db: linked(shape), auth, request: { auth: google({ role: 'student', studentId: STUDENT }), data: {} } }),
  'linking Google with the class code': (shape, auth) => runServerCallable('linkGoogleAccount', { db: school(shape), auth, request: { auth: google(), data: { studentId: STUDENT, classCode: CODE } } }),
  'a session from before R2': (shape) => heldSession(school(shape)),
};
const unlabelled = (value) => JSON.parse(JSON.stringify(value).replaceAll(`,\\"${DISTRICT_FIELD}\\":\\"${HERE}\\"`, '').replaceAll(`,"${DISTRICT_FIELD}":"${HERE}"`, ''));
const answerOf = async (way, shape) => {
  const auth = fakeAdminAuth();
  try {
    return unlabelled({ answered: await WAYS_IN[way](shape, auth), claims: [...auth.claims] });
  } catch (error) {
    return { refused: `${error.code}: ${error.message}`, claims: unlabelled([...auth.claims]) };
  }
};
const beforeR2 = async (run) => { const restore = standInDistrictTenancyForTest(BEFORE_R2); try { return await run(); } finally { restore(); } };
const said = (shape) => Object.entries(shape).map(([key, value]) => `${key}=${typeof value === 'symbol' ? value.description : JSON.stringify(value)}`).join(' ');

// Rivera's staff record, as each could stand: labelled, not yet, switched off, or gone (a retired teacher).
const STAFF = {
  labelled: { [RIVERA]: { active: true, [DISTRICT_FIELD]: HERE }, [OKAFOR]: { active: true, [DISTRICT_FIELD]: HERE } },
  'not labelled': { [RIVERA]: { active: true }, [OKAFOR]: { active: true } },
  'empty labels': { [RIVERA]: { active: true, [DISTRICT_FIELD]: '' }, [OKAFOR]: { active: true, [DISTRICT_FIELD]: null } },
  retired: { [RIVERA]: { active: false, [DISTRICT_FIELD]: HERE } },
  gone: {},
};

test('one district known: every shape of row, class and teacher is answered as before R2, by every way in', async (t) => {
  assert.deepEqual([DISTRICT_TENANCY.issueDistrictClaim, DISTRICT_TENANCY.requestDistrictFromAccount], [true, true], 'R2 as shipped');
  // And a class naming its teacher only in the old field; and an id that no class can have, typed into a row.
  const odd = [
    { klass: HERE, oldTeacherField: RIVERA, rowTeacher: RIVERA }, { klass: ABSENT, oldTeacherField: RIVERA, rowTeacher: RIVERA }, { klass: ABSENT, oldTeacherField: RIVERA },
    ...['Period 1/A', 'a/b/c', '.', '..', '__x__', ' c1 ', 'x'.repeat(1600)].map((classId) => ({ klass: HERE, classId, classTeacher: RIVERA, rowTeacher: RIVERA })),
  ];
  let compared = 0;
  let served = 0;
  const differ = [];
  for (const way of Object.keys(WAYS_IN)) {
    for (const klass of [ABSENT, '', null, HERE, GONE, NO_CLASS]) {
      for (const row of [ABSENT, '', null, HERE]) {
        for (const [classTeacher, rowTeacher] of [[RIVERA, RIVERA], [RIVERA, null], [null, RIVERA], [null, null], [RIVERA, OKAFOR]]) {
          // The staff records matter only where a teacher is named and asked about: all four there, one otherwise.
          for (const staff of (classTeacher || rowTeacher) && row === ABSENT ? Object.keys(STAFF) : ['labelled']) {
            const shape = { row, klass, classTeacher, rowTeacher, staff: STAFF[staff] };
            /* eslint-disable no-await-in-loop */
            const before = await beforeR2(() => answerOf(way, shape));
            const now = await answerOf(way, shape);
            /* eslint-enable no-await-in-loop */
            compared += 1;
            if (before.answered) served += 1;
            if (JSON.stringify(before) !== JSON.stringify(now)) differ.push(`${way}: ${said({ ...shape, staff })}: ${before.refused ?? 'served'} -> ${now.refused ?? JSON.stringify(now)}`);
          }
        }
      }
    }
  }
  for (const way of Object.keys(WAYS_IN)) {
    for (const shape of odd) {
      // eslint-disable-next-line no-await-in-loop
      const [before, now] = [await beforeR2(() => answerOf(way, { ...shape, staff: STAFF.labelled })), await answerOf(way, { ...shape, staff: STAFF.labelled })];
      if (JSON.stringify(before) !== JSON.stringify(now)) differ.push(`${way}: ${said({ ...shape, classId: shape.classId?.slice(0, 20) })}: ${before.refused ?? 'served'} -> ${now.refused ?? JSON.stringify(now)}`);
    }
  }
  t.diagnostic(`${compared} compared, ${served} of them served before R2`);
  assert.deepEqual(differ, []);
  assert.ok(served > 500, `most are students who sign in today (${served} of ${compared})`);
});

test('one district known: what R2 refuses that was served before, each because something names another district; and beside a second district a missing label or teacher refuses', async () => {
  const taught = { klass: HERE, classTeacher: RIVERA, rowTeacher: RIVERA, staff: STAFF.labelled };
  const elsewhere = { [RIVERA]: { active: true, [DISTRICT_FIELD]: SECOND_DISTRICT }, [OKAFOR]: { active: true, [DISTRICT_FIELD]: HERE } };
  const REFUSED = {
    'the row names another district': { ...taught, row: SECOND_DISTRICT },
    'the class names another district': { ...taught, klass: SECOND_DISTRICT },
    'the class\'s label is no text': { ...taught, klass: 42 },
    'an unlabelled class of another district\'s teacher': { ...taught, klass: ABSENT, staff: elsewhere },
    'the class names another district\'s teacher, the row none': { ...taught, rowTeacher: null, staff: elsewhere },
    'the row names another district\'s teacher, the class none': { ...taught, classTeacher: null, staff: elsewhere },
    'the row names another district\'s teacher than the class': { ...taught, classTeacher: OKAFOR, staff: elsewhere },
    'in no class, the row naming another district\'s teacher': { ...taught, klass: NO_CLASS, staff: elsewhere },
    'the class deleted, the row naming another district\'s teacher': { ...taught, klass: GONE, staff: elsewhere },
  };
  const BESIDE_A_SECOND = {
    'an unlabelled class': { ...taught, klass: ABSENT },
    'a deleted class': { ...taught, klass: GONE },
    'no class': { ...taught, klass: NO_CLASS },
    'the row names no teacher': { ...taught, rowTeacher: null },
    'the class names no teacher': { ...taught, classTeacher: null },
    'neither names a teacher': { ...taught, classTeacher: null, rowTeacher: null },
    'they name different teachers': { ...taught, rowTeacher: OKAFOR },
  };
  for (const way of ['the student ID and PIN', 'Google, already linked', 'a session from before R2']) {
    for (const [name, shape] of Object.entries(REFUSED)) {
      /* eslint-disable no-await-in-loop */
      assert.ok((await beforeR2(() => answerOf(way, shape))).answered, `${way}, ${name}: served before R2`);
      const now = await answerOf(way, shape);
      assert.match(now.refused ?? 'served', /^(permission-denied|unavailable): /, `${way}, ${name}`);
      assert.deepEqual(now.claims, [], `${way}, ${name}: no claims given`);
    }
    for (const [name, shape] of Object.entries(BESIDE_A_SECOND)) {
      assert.ok((await answerOf(way, shape)).answered, `${way}, ${name}: served while one district is known`);
      const beside = await withSecondDistrict(() => answerOf(way, shape));
      assert.match(beside.refused ?? 'served', /^(permission-denied|unavailable): /, `${way}, ${name}, two known`);
      assert.deepEqual(beside.claims, [], `${way}, ${name}, two known: no claims given`);
      /* eslint-enable no-await-in-loop */
    }
    // The student whose row, class and teacher agree is served beside a second too.
    // eslint-disable-next-line no-await-in-loop
    assert.ok((await withSecondDistrict(() => answerOf(way, taught))).answered, way);
  }
});

test('a session held open while a second district becomes active: an old one is refused within a minute, a labelled one stays in its district, and a new sign-in is refused; the sign-in labels the account and not the class', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.UTC(2027, 0, 12, 15) });
  const db = school({ klass: ABSENT, classTeacher: RIVERA, rowTeacher: RIVERA, staff: STAFF['not labelled'] });
  const read = async (place) => { const [collection, id] = place.split('/'); return db.docsOf(collection).get(id) ?? null; };
  let active = [HERE];
  const lines = [];
  const restore = [standInAccountRecordReaderForTest(read), standInRecordAnchorReaderForTest(read), oneKnownDistrict.standInActiveRecordIdsForTest(async () => active)];
  t.mock.method(logger, 'warn', (...line) => { lines.push(JSON.stringify(line)); });
  oneKnownDistrict.forgetUnlabelledClassesForTest();
  const asks = withCallerDistrict('anyCallable', async (request) => requestDistrict(request.auth));
  const refusal = async (promise) => { try { await promise; return null; } catch (error) { return error.code; } };
  const signIn = (auth) => runServerCallable('studentSignIn', { db, auth, request: { data: { studentId: STUDENT, passcode: PIN } } });
  try {
    const auth = fakeAdminAuth();
    const classBefore = structuredClone(db.docsOf('classes').get('c1'));
    await signIn(auth);
    const claims = auth.claims.get(`student:${STUDENT}`);
    assert.equal(claims[DISTRICT_FIELD], HERE, 'the account keeps the label');
    assert.deepEqual(db.docsOf('classes').get('c1'), classBefore, 'the class is not written');
    assert.equal(await asks({ auth: OLD_SESSION, data: {} }), HERE);
    const labelled = { uid: OLD_SESSION.uid, token: { ...OLD_SESSION.token, [DISTRICT_FIELD]: HERE } };

    active = [HERE, SECOND_DISTRICT];
    t.mock.timers.setTime(Date.UTC(2027, 0, 12, 15, 1, 1));
    assert.equal(await refusal(asks({ auth: OLD_SESSION, data: {} })), 'permission-denied', 'a minute later the old session is asked about again');
    assert.equal(await asks({ auth: labelled, data: {} }), HERE, 'a session that carries its district keeps it');
    assert.equal(await refusal(signIn(fakeAdminAuth())), 'permission-denied', 'and no new sign-in is given');

    for (const line of lines) for (const secret of [STUDENT, 'Bo', 'Classen', RIVERA, EMAIL]) assert.ok(!line.includes(secret), `a log line names ${secret}: ${line}`);
    assert.ok(lines.some((line) => line.includes('classes/c1')), 'the class is named');
  } finally { restore.forEach((undo) => undo()); }
});
