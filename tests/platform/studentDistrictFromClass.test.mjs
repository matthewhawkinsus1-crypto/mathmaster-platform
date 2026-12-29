// A STUDENT'S DISTRICT IS THEIR CLASS'S (the lead's ruling of 2026-12-19 on
// release R2; functions/lib/districtRequest.js studentRecordFromClass).
//
// An auditor found R2 trusted a student's roster row field `grades/{id}.district`,
// which the student's teacher can write from a browser
// (tests/rules/districtStampRules.test.mjs, "KNOWN GAP"). A class's `district`
// only the server writes (tests/rules/classDistrictServerOnly.test.mjs). So,
// with R2 as shipped (issueDistrictClaim and requestDistrictFromAccount on),
// everywhere a student's own record decides a district:
//
//   - the class stamped: the district is the CLASS's, whatever the row names
//     (none, or the same);
//   - the row naming ANOTHER district than its class (the auditor's attack: a
//     teacher writes the row's district): refused, STUDENT_ROSTER_DISAGREES,
//     before anything is written;
//   - a class naming no district, or a class missing, once a second district is
//     known (until then that one district's, the integrator's ruling of 2026-12-27):
//     refused, STUDENT_CLASS_HAS_NO_DISTRICT (the request wrapper: a request in
//     no district);
//   - a class naming a district the platform does not know: refused exactly as
//     a record naming one is ("This account is not assigned to a district.",
//     functions/shared/districtTenancy.mjs accountDistrictId), not as a class
//     with none;
//   - the row naming a class whose teacher is not the teacher the row names
//     (audit four's gap: any teacher can create a row, and the rule does not
//     check its class, so a teacher in district A can name district B's
//     class): "unavailable", STUDENT_CLASS_TAUGHT_BY_ANOTHER, before anything
//     is written and before anything is said of the class's district. A row
//     naming no class is refused STUDENT_IN_NO_CLASS;
//   - a student in no class, or whose class and row do not name the same teacher
//     (one or both none included), WHILE ONE DISTRICT IS KNOWN: that district,
//     unless a teacher named has a staff record naming another (the integrator's
//     rulings of 2026-12-27). Refused once a second is listed, or active by its
//     record; knownDistrictsFromRecords on or off. Every shape against the sign-in before R2:
//     tests/platform/studentsServedAsBeforeR2.test.mjs;
//   - both R2 switches off: the record as read, and no class is read.
//
// Held for the PIN sign-in, the linked Google sign-in (resolveSignedInRole),
// the Google link (linkGoogleAccount) and any callable through
// withCallerDistrict, run as written (tests/platform/helpers/serverCallableHarness.mjs).

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { FakeFirestore, authLib, fakeAdminAuth, runServerCallable } from './helpers/serverCallableHarness.mjs';
import { CURRENT_DISTRICT_ID, DISTRICT_PROFILE_DATA } from '../../functions/shared/districtProfileData.mjs';
import { DISTRICT_FIELD, DISTRICT_TENANCY, districtTenancy, requestDistrict, standInDistrictProfilesForTest, standInDistrictTenancyForTest } from '../../functions/shared/districtTenancy.mjs';
import { buildDistrictProfile, programDistrictIds, resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { standInOver } from './helpers/claimNotRequired.mjs';

const require = createRequire(import.meta.url);
const {
  DISTRICTS_UNAVAILABLE, STUDENT_CLASS_HAS_NO_DISTRICT, STUDENT_CLASS_HAS_NO_TEACHER, STUDENT_IN_NO_CLASS, STUDENT_CLASS_TAUGHT_BY_ANOTHER, STUDENT_ROSTER_DISAGREES, standInAccountRecordReaderForTest, standInActiveRecordIdsForTest, standInDistrictAnswerReaderForTest, standInProgramDistrictIdsForTest, standInRecordAnchorReaderForTest,
  studentDistrictFromClassOn, studentRecordFromClass, withCallerDistrict,
} = require('../../functions/lib/districtRequest.js');
const signIn = require('../../functions/lib/districtSignIn.js');

const HERE = CURRENT_DISTRICT_ID;
const B = 'district-b-of-the-rule';
const UNKNOWN = 'no-such-district';
const TEACHER = 'teacher.rivera@school.example';
const STUDENT = '555101';
const STUDENT_EMAIL = 'ada.class@students.example';
const PIN = '2580';
const JOIN = 'ALG1P2';
// A class with no `district` (the default parameter would take an undefined for the current district).
const NONE = Symbol('no district');
// (claimRequired, on as shipped since release R5, is stood in as off with them: R5's undo comes before R2's.)
const BOTH_OFF = Object.freeze({ issueDistrictClaim: false, requestDistrictFromAccount: false, claimRequired: false });
const CLASS_HAS_NONE = `permission-denied: ${STUDENT_CLASS_HAS_NO_DISTRICT}`;
const IN_NO_CLASS = `permission-denied: ${STUDENT_IN_NO_CLASS}`;
const NO_TEACHER = `unavailable: ${STUDENT_CLASS_HAS_NO_TEACHER}`;
const DISAGREES = `permission-denied: ${STUDENT_ROSTER_DISAGREES}`;
const TAUGHT_BY_ANOTHER = `unavailable: ${STUDENT_CLASS_TAUGHT_BY_ANOTHER}`;
// District B's teacher, who teaches B's class (the audit's cross-district row names that class, and a teacher of here).
const B_TEACHER = 'teacher.okafor@district-b.example';
// A row naming its class's teacher, as the server writes it (classModel membershipFieldsFor), and that class.
const TAUGHT = Object.freeze({ assignedTeacherEmail: TEACHER });
const TEACHES = Object.freeze({ teacherOfRecord: TEACHER });
// A class naming a district the platform does not know: the refusal any record naming one is given (accountDistrictId).
const UNKNOWN_DISTRICT = 'permission-denied: This account is not assigned to a district.';
const NOT_ON_ROSTER = /^failed-precondition: That student ID is not on the MathMaster roster yet/;

const refusal = async (promise) => {
  try { await promise; return null; } catch (error) { return `${error.code}: ${error.message}`; }
};
/** R2 as shipped, with a second district the platform knows (B), stood in for the run. */
const asShipped = async (run) => {
  assert.equal(DISTRICT_TENANCY.issueDistrictClaim, true, 'R2 ships the district claim on');
  assert.equal(DISTRICT_TENANCY.requestDistrictFromAccount, true, 'R2 ships the request\'s district from the account on');
  const restore = standInDistrictProfilesForTest({ [B]: { ...DISTRICT_PROFILE_DATA[HERE], name: 'District B of the rule', shortName: 'B' } });
  const restoreListed = standInProgramDistrictIdsForTest(async () => [HERE, B]);
  try { return await run(); } finally { restoreListed(); restore(); }
};
/** R2 as shipped, with the one district the program lists; `active`: the ids whose records say active. */
const oneDistrict = async (run, { active = [HERE], switches = null } = {}) => {
  const restoreListed = standInProgramDistrictIdsForTest(async () => [HERE]);
  const restoreActive = standInActiveRecordIdsForTest(typeof active === 'function' ? active : async () => active);
  const restore = switches ? standInDistrictTenancyForTest({ ...DISTRICT_TENANCY, ...switches }) : () => {};
  try { return await run(); } finally { restore(); restoreActive(); restoreListed(); }
};

/**
 * One student, Ada, in class-1. `row`: the district her roster row names (undefined: none). `klass`: her class's
 * (NONE: none; null: the class is missing). `classId`: her row's class (null: in no class). `classTeacher`: her
 * class's teacher of record (null: none); `rowTeacher`: the teacher her row names (null: none). Both TEACHER unless given.
 */
const school = ({ row, klass = HERE, classId = 'class-1', classTeacher = TEACHER, rowTeacher = TEACHER } = {}) => new FakeFirestore({
  classes: klass === null ? {} : {
    'class-1': { name: 'Algebra 1', period: 'Period 2', ...(classTeacher === null ? {} : { teacherOfRecord: classTeacher }), status: 'active', ...(klass === NONE ? {} : { [DISTRICT_FIELD]: klass }) },
  },
  classJoinCodes: { [JOIN]: { classId: 'class-1', classPeriod: 'Period 2', active: true, ...(typeof klass === 'string' ? { [DISTRICT_FIELD]: klass } : {}) } },
  teacherDirectory: { [TEACHER]: { email: TEACHER, active: true, [DISTRICT_FIELD]: HERE } },
  grades: {
    [STUDENT]: {
      firstName: 'Ada', lastName: 'Classen', ...(classId === null ? {} : { classId }), classPeriod: 'Period 2', status: 'active', ...(rowTeacher === null ? {} : { assignedTeacherEmail: rowTeacher }),
      ...(row === undefined ? {} : { [DISTRICT_FIELD]: row }),
    },
  },
  studentCredentials: { [STUDENT]: { studentIdKey: STUDENT, ...authLib.hashPasscode(PIN, 'fixed-test-salt'), resetRequired: false } },
});
const linkedSchool = (options) => {
  const db = school(options);
  db.docsOf('grades').get(STUDENT).linkedEmail = STUDENT_EMAIL;
  db.docsOf('studentDirectory').set(STUDENT_EMAIL, { email: STUDENT_EMAIL, studentId: STUDENT, uid: 'google-uid-ada' });
  return db;
};
const pinSignIn = (db, auth) => runServerCallable('studentSignIn', { db, auth, request: { data: { studentId: STUDENT, passcode: PIN } } });
const tokenClaims = (result) => JSON.parse(result.token.slice(`custom-token:student:${STUDENT}:`.length));
const resolveGoogle = (db, auth) => runServerCallable('resolveSignedInRole', { db, auth, request: { auth: { uid: 'google-uid-ada', token: { email: STUDENT_EMAIL, email_verified: true } }, data: {} } });
const link = (db, auth) => runServerCallable('linkGoogleAccount', {
  db, auth, request: { auth: { uid: 'google-uid-ada', token: { email: STUDENT_EMAIL, email_verified: true } }, data: { studentId: STUDENT, classCode: JOIN, passcode: PIN } },
});
const writesBut = (db, ...kept) => db.writes.filter((entry) => !kept.some((prefix) => String(entry.collection).startsWith(prefix)));
const claimsOf = (district) => ({ role: 'student', studentId: STUDENT, [DISTRICT_FIELD]: district });

test('the rule itself: the record with its class\'s district, refused when the class has none or the row names another; off, the record as read and no class read', async () => {
  const classes = {
    'classes/c-here': { ...TEACHES, [DISTRICT_FIELD]: HERE }, 'classes/c-b': { ...TEACHES, [DISTRICT_FIELD]: B },
    'classes/c-none': { ...TEACHES, name: 'no district' }, 'classes/c-unknown': { ...TEACHES, [DISTRICT_FIELD]: UNKNOWN }, 'classes/c-malformed': { ...TEACHES, [DISTRICT_FIELD]: 42 },
  };
  const asked = [];
  const restoreReader = standInRecordAnchorReaderForTest(async (place) => { asked.push(place); return classes[place] ?? null; });
  try {
    await asShipped(async () => {
      assert.equal(await studentDistrictFromClassOn(), true);
      const row = Object.freeze({ classId: 'c-b', ...TAUGHT, firstName: 'Ada' });
      assert.deepEqual(await studentRecordFromClass(row), { classId: 'c-b', ...TAUGHT, firstName: 'Ada', [DISTRICT_FIELD]: B }, 'the row naming none: the class\'s');
      assert.deepEqual(row, { classId: 'c-b', ...TAUGHT, firstName: 'Ada' }, 'what it was given is not changed');
      assert.deepEqual(await studentRecordFromClass({ classId: 'c-b', ...TAUGHT, [DISTRICT_FIELD]: B }), { classId: 'c-b', ...TAUGHT, [DISTRICT_FIELD]: B }, 'the row naming the same');
      for (const [record, expected] of [
        [{ classId: 'c-here', ...TAUGHT, [DISTRICT_FIELD]: B }, DISAGREES],
        [{ classId: 'c-b', ...TAUGHT, [DISTRICT_FIELD]: HERE }, DISAGREES],
        [{ classId: 'c-here', ...TAUGHT, [DISTRICT_FIELD]: UNKNOWN }, DISAGREES],
        [{ classId: 'c-none', ...TAUGHT, [DISTRICT_FIELD]: HERE }, CLASS_HAS_NONE],
        [{ classId: 'c-unknown', ...TAUGHT }, UNKNOWN_DISTRICT],
        [{ classId: 'c-malformed', ...TAUGHT }, CLASS_HAS_NONE],
        [{ classId: 'c-missing', ...TAUGHT, [DISTRICT_FIELD]: HERE }, CLASS_HAS_NONE],
        [{ ...TAUGHT, [DISTRICT_FIELD]: HERE }, IN_NO_CLASS],
        [{}, IN_NO_CLASS],
      ]) {
        // eslint-disable-next-line no-await-in-loop
        assert.equal(await refusal(studentRecordFromClass(record)), expected, JSON.stringify(record));
      }
      // Re-exported for the sign-in handlers.
      assert.equal(signIn.studentRecordFromClass, studentRecordFromClass);
      assert.equal(signIn.studentDistrictFromClassOn, studentDistrictFromClassOn);
    });
    assert.ok(asked.length > 0);
    // Both R2 switches off: the very record, and nothing read (whatever the row says).
    asked.length = 0;
    const restoreOff = standInDistrictTenancyForTest(BOTH_OFF);
    try {
      assert.equal(await studentDistrictFromClassOn(), false);
      for (const record of [{ classId: 'c-here', [DISTRICT_FIELD]: B }, { classId: 'c-none' }, {}, null]) {
        // eslint-disable-next-line no-await-in-loop
        assert.equal(await studentRecordFromClass(record), record, JSON.stringify(record));
      }
    } finally { restoreOff(); }
    assert.deepEqual(asked, [], 'off: no class is read');
    // Either switch on alone decides.
    for (const switches of [{ issueDistrictClaim: true, requestDistrictFromAccount: false }, { issueDistrictClaim: false, requestDistrictFromAccount: true }]) {
      const restore = standInDistrictTenancyForTest(switches);
      try {
        // eslint-disable-next-line no-await-in-loop
        assert.equal(await refusal(studentRecordFromClass({ classId: 'c-here', ...TAUGHT, [DISTRICT_FIELD]: B })), DISAGREES, JSON.stringify(switches));
      } finally { restore(); }
    }
  } finally { restoreReader(); }
});

test('gap 12, refuseInactiveDistrict on: a class whose district is not active is refused as such, before a district the platform does not know (signInClaimsFor\'s order); off, no district answer is read', async () => {
  const INACTIVE = 'permission-denied: Your district cannot use MathMaster right now. Please contact your school.';
  const classes = { 'classes/c-b': { ...TEACHES, [DISTRICT_FIELD]: B }, 'classes/c-unknown': { ...TEACHES, [DISTRICT_FIELD]: UNKNOWN }, 'classes/c-malformed': { ...TEACHES, [DISTRICT_FIELD]: 42 }, 'classes/c-here': { ...TEACHES, [DISTRICT_FIELD]: HERE } };
  const restoreReader = standInRecordAnchorReaderForTest(async (place) => classes[place] ?? null);
  const answered = [];
  const restoreAnswers = standInDistrictAnswerReaderForTest(async (district) => { answered.push(district); return { code: district === HERE ? 'active' : 'suspended' }; });
  try {
    await asShipped(async () => {
      const restoreOn = standInDistrictTenancyForTest({ refuseInactiveDistrict: true });
      try {
        assert.equal(await refusal(studentRecordFromClass({ classId: 'c-b', ...TAUGHT })), INACTIVE, 'a known district, suspended');
        assert.equal(await refusal(studentRecordFromClass({ classId: 'c-unknown', ...TAUGHT })), INACTIVE, 'a district not known here, whose record says suspended');
        assert.deepEqual(await studentRecordFromClass({ classId: 'c-here', ...TAUGHT }), { classId: 'c-here', ...TAUGHT, [DISTRICT_FIELD]: HERE }, 'an active district is served');
        // A class taught by another than the row names: told so, before (and without) asking whether its district is active.
        answered.length = 0;
        assert.equal(await refusal(studentRecordFromClass({ classId: 'c-b', assignedTeacherEmail: B_TEACHER })), TAUGHT_BY_ANOTHER, 'a suspended district\'s class, taught by another');
        assert.deepEqual(answered, [], 'nothing is asked of that district');
      } finally { restoreOn(); }
      answered.length = 0;
      // refuseInactiveDistrict off (as shipped): no district answer is read; a known district is served, an unknown one is "not assigned".
      assert.equal(DISTRICT_TENANCY.refuseInactiveDistrict, false);
      assert.deepEqual(await studentRecordFromClass({ classId: 'c-b', ...TAUGHT }), { classId: 'c-b', ...TAUGHT, [DISTRICT_FIELD]: B });
      assert.equal(await refusal(studentRecordFromClass({ classId: 'c-unknown', ...TAUGHT })), UNKNOWN_DISTRICT);
      assert.deepEqual(answered, [], 'off: no district answer is read');
    });
  } finally { restoreAnswers(); restoreReader(); }
});

test('PIN sign-in, as shipped: the class stamped, the token and the account carry the CLASS\'s district', async () => {
  await asShipped(async () => {
    for (const [row, klass] of [[undefined, HERE], [HERE, HERE], [undefined, B], [B, B]]) {
      const db = school({ row, klass });
      const auth = fakeAdminAuth();
      // eslint-disable-next-line no-await-in-loop
      const signedIn = await pinSignIn(db, auth);
      const where = `row ${row}, class ${klass}`;
      assert.deepEqual(tokenClaims(signedIn), claimsOf(klass), where);
      assert.deepEqual(auth.claims.get(`student:${STUDENT}`), claimsOf(klass), where);
      // What the sign-in writes is in the class's district too.
      const written = writesBut(db, 'authThrottle').filter((entry) => db.docsOf(entry.collection).get(entry.id));
      assert.ok(written.length > 0, `${where}: the sign-in writes`);
      for (const entry of written) {
        assert.equal(db.docsOf(entry.collection).get(entry.id)[DISTRICT_FIELD], klass, `${where}: ${entry.collection}/${entry.id}`);
      }
    }
  });
});

test('PIN sign-in, as shipped: a roster row naming ANOTHER district than its class (a teacher wrote it) is refused before anything is written', async () => {
  await asShipped(async () => {
    for (const [row, klass] of [[B, HERE], [HERE, B], [UNKNOWN, HERE]]) {
      const db = school({ row, klass });
      const auth = fakeAdminAuth();
      // eslint-disable-next-line no-await-in-loop
      assert.equal(await refusal(pinSignIn(db, auth)), DISAGREES, `row ${row}, class ${klass}`);
      assert.deepEqual(db.writes, [], 'nothing is written, not even a count of wrong PINs');
      assert.equal(auth.claims.size, 0, 'no claims');
      assert.equal(auth.users.size, 0, 'no sign-in account made');
    }
  });
});

test('PIN sign-in, as shipped: a class with no district, a class naming no known district, a missing class, no class: refused before anything is written', async () => {
  await asShipped(async () => {
    for (const [options, expected] of [
      [{ klass: NONE }, CLASS_HAS_NONE], [{ klass: NONE, row: HERE }, CLASS_HAS_NONE], [{ klass: UNKNOWN }, UNKNOWN_DISTRICT],
      [{ klass: null, row: HERE }, CLASS_HAS_NONE], [{ classId: null, row: HERE }, IN_NO_CLASS],
    ]) {
      const db = school(options);
      const auth = fakeAdminAuth();
      // eslint-disable-next-line no-await-in-loop
      assert.equal(await refusal(pinSignIn(db, auth)), expected, JSON.stringify(options));
      assert.deepEqual(db.writes, [], 'nothing is written');
      assert.equal(auth.claims.size, 0, 'no claims');
    }
  });
});

test('both R2 switches off: the record as read (a row naming another district signs in as before), the roster read as before, and no class is read', async () => {
  const asked = [];
  // Count every read of a class (the harness's anchor reader reads through docsOf, as the handler does).
  const counting = (db) => {
    const original = db.docsOf.bind(db);
    db.docsOf = (name) => { if (name === 'classes') asked.push(name); return original(name); };
    return db;
  };
  const db = counting(school({ row: B, klass: NONE }));
  const linked = counting(linkedSchool({ row: B, klass: NONE }));
  const restore = standInDistrictTenancyForTest(BOTH_OFF);
  try {
    const auth = fakeAdminAuth();
    const signedIn = await pinSignIn(db, auth);
    assert.deepEqual(tokenClaims(signedIn), { role: 'student', studentId: STUDENT }, 'the claims of before R2');
    assert.deepEqual(auth.claims.get(`student:${STUDENT}`), { role: 'student', studentId: STUDENT });
    assert.deepEqual(await resolveGoogle(linked, auth), { role: 'student', studentId: STUDENT, classPeriod: 'Period 2' });
    assert.deepEqual(auth.claims.get('google-uid-ada'), { role: 'student', studentId: STUDENT });
  } finally { restore(); }
  assert.deepEqual(asked, [], 'no class is read');
  // The roster check (readStudentRosterPresence) asked for exactly the fields it always did: no classId.
  const rosterReads = linked.reads.filter((entry) => entry.collection === 'grades' && entry.id === STUDENT);
  assert.deepEqual(rosterReads.map((entry) => entry.fields), [['classPeriod', 'status', 'district']]);
});

test('the linked Google sign-in (resolveSignedInRole), as shipped: the class\'s district; a row naming another refused, no claims written', async () => {
  await asShipped(async () => {
    for (const klass of [HERE, B]) {
      const db = linkedSchool({ klass });
      const auth = fakeAdminAuth();
      // eslint-disable-next-line no-await-in-loop
      assert.deepEqual(await resolveGoogle(db, auth), { role: 'student', studentId: STUDENT, classPeriod: 'Period 2' });
      assert.deepEqual(auth.claims.get('google-uid-ada'), claimsOf(klass), `class ${klass}`);
      // With R2 on, the roster check reads the row's class too, and the teacher the row names (whose class it trusts).
      assert.deepEqual(db.reads.filter((entry) => entry.collection === 'grades' && entry.id === STUDENT).map((entry) => entry.fields), [['classPeriod', 'status', 'district', 'classId', 'assignedTeacherEmail']]);
    }
    for (const [options, expected] of [[{ row: B, klass: HERE }, DISAGREES], [{ klass: NONE }, CLASS_HAS_NONE], [{ classId: null }, IN_NO_CLASS]]) {
      const db = linkedSchool(options);
      const auth = fakeAdminAuth();
      // eslint-disable-next-line no-await-in-loop
      assert.equal(await refusal(resolveGoogle(db, auth)), expected, JSON.stringify(options));
      assert.equal(auth.claims.size, 0, 'no claims');
      assert.deepEqual(db.writes, [], 'nothing written');
    }
  });
});

test('the Google link (linkGoogleAccount), as shipped: linked in the class\'s district; a row naming another, or a class naming none, refused with no alias written', async () => {
  await asShipped(async () => {
    for (const klass of [HERE, B]) {
      const db = school({ klass });
      const auth = fakeAdminAuth();
      // eslint-disable-next-line no-await-in-loop
      assert.equal((await link(db, auth)).studentId, STUDENT);
      assert.deepEqual(auth.claims.get('google-uid-ada'), claimsOf(klass), `class ${klass}`);
      assert.equal(db.docsOf('studentAliases').get(STUDENT)?.[DISTRICT_FIELD], klass, 'the alias, in the class\'s district');
    }
    // The row naming another district than its class: answered as an id not on the roster (the audit's SI2b: a
    // guess learns nothing of another district), or refused in the class's words; either way nothing is linked.
    // Since release R5 (claimRequired on as shipped) the last of these, a row that names this district in a class
    // that names none, is answered as an id not on the roster too: under claimRequired the link is judged by the
    // class, which names no district, before the row is looked at. Refused either way, with nothing linked; what
    // changed is the words. With claimRequired stood in as off (R5's undo) it is the class's refusal, as R2 shipped.
    const refusedLinks = async (expectedForStampedRowInUnstampedClass) => {
      for (const [options, expected] of [[{ row: B, klass: HERE }, NOT_ON_ROSTER], [{ row: HERE, klass: B }, NOT_ON_ROSTER], [{ klass: NONE }, CLASS_HAS_NONE], [{ klass: NONE, row: HERE }, expectedForStampedRowInUnstampedClass]]) {
        const db = school(options);
        const auth = fakeAdminAuth();
        // eslint-disable-next-line no-await-in-loop
        const answer = await refusal(link(db, auth));
        if (expected instanceof RegExp) assert.match(answer ?? '', expected, JSON.stringify(options));
        else assert.equal(answer, expected, JSON.stringify(options));
        assert.equal(auth.claims.size, 0, 'no claims');
        assert.deepEqual(writesBut(db, 'authThrottle'), [], 'nothing but the guess throttle is written');
      }
    };
    assert.equal(DISTRICT_TENANCY.claimRequired, true, 'R5 ships claimRequired on');
    await refusedLinks(NOT_ON_ROSTER);
    const restoreBeforeR5 = standInOver({ claimRequired: false });
    try { await refusedLinks(CLASS_HAS_NONE); } finally { restoreBeforeR5(); }
  });
});

test('a callable through withCallerDistrict, as shipped: a signed-in student with no label is in their class\'s district; a disagreeing row or a class naming none is refused before the handler runs', async () => {
  const records = {
    'grades/s-b': { classId: 'c-b', ...TAUGHT },
    'grades/s-here': { classId: 'c-here', ...TAUGHT, [DISTRICT_FIELD]: HERE },
    'grades/s-attack': { classId: 'c-here', ...TAUGHT, [DISTRICT_FIELD]: B },
    'grades/s-none': { classId: 'c-none', ...TAUGHT, [DISTRICT_FIELD]: HERE },
    'grades/s-classless': { ...TAUGHT, [DISTRICT_FIELD]: HERE },
  };
  const classes = { 'classes/c-here': { ...TEACHES, [DISTRICT_FIELD]: HERE }, 'classes/c-b': { ...TEACHES, [DISTRICT_FIELD]: B }, 'classes/c-none': { ...TEACHES } };
  const restoreAccounts = standInAccountRecordReaderForTest(async (place) => records[place] ?? null);
  const restoreAnchors = standInRecordAnchorReaderForTest(async (place) => classes[place] ?? null);
  const probe = withCallerDistrict('probe', (request) => refusal(Promise.resolve().then(() => requestDistrict(request.auth))));
  const student = (studentId) => ({ auth: { uid: `student:${studentId}`, token: { role: 'student', studentId } }, data: {} });
  try {
    await asShipped(async () => {
      assert.equal(await probe(student('s-b')), null, 'in its class\'s district: served');
      // The refusal is studentRecordFromClass's own, through the wrapper (audit four), not "not assigned".
      for (const [studentId, expected] of [['s-attack', DISAGREES], ['s-none', CLASS_HAS_NONE], ['s-classless', IN_NO_CLASS]]) {
        // eslint-disable-next-line no-await-in-loop
        assert.equal(await refusal(probe(student(studentId))), expected, studentId);
      }
    });
  } finally { restoreAnchors(); restoreAccounts(); }
});

test('a callable through withCallerDistrict, as shipped: the district each student\'s request runs as', async () => {
  const records = { 'grades/s-b': { classId: 'c-b', ...TAUGHT }, 'grades/s-here': { classId: 'c-here', ...TAUGHT, [DISTRICT_FIELD]: HERE } };
  const classes = { 'classes/c-here': { ...TEACHES, [DISTRICT_FIELD]: HERE }, 'classes/c-b': { ...TEACHES, [DISTRICT_FIELD]: B } };
  const restoreAccounts = standInAccountRecordReaderForTest(async (place) => records[place] ?? null);
  const restoreAnchors = standInRecordAnchorReaderForTest(async (place) => classes[place] ?? null);
  const asked = (studentId) => withCallerDistrict('probe', (request) => requestDistrict(request.auth))({ auth: { uid: `student:${studentId}`, token: { role: 'student', studentId } }, data: {} });
  try {
    await asShipped(async () => {
      assert.equal(await asked('s-b'), B, 'the row names none: the class\'s district, B');
      assert.equal(await asked('s-here'), HERE);
    });
  } finally { restoreAnchors(); restoreAccounts(); }
});

// AUDIT FOUR'S CROSS-DISTRICT ROW (the lead's ruling, option (b)). Any teacher can create a roster row, and the
// grades create rule does not check the class it names (proved in the rules emulator). So a teacher here (TEACHER,
// district HERE) creates Ada's row naming district B's class, taught by B's teacher, and names themselves on the row,
// so that resetStudentPasscode would accept them. The class gives that row no district: "unavailable", in words a
// campus administrator can act on, before anything is written, wherever the row decides a district.
const CROSS_DISTRICT = Object.freeze({ klass: B, classTeacher: B_TEACHER, rowTeacher: TEACHER });

test('audit four\'s cross-district row, as shipped: a teacher here naming district B\'s class (taught by B\'s teacher) is "unavailable", told so, and nothing is written: the PIN sign-in, the linked Google sign-in, the Google link', async () => {
  assert.match(STUDENT_CLASS_TAUGHT_BY_ANOTHER, /class taught by a different teacher/);
  assert.match(STUDENT_CLASS_TAUGHT_BY_ANOTHER, /campus administrator must check that the student belongs in that class and correct the roster record/);
  assert.doesNotMatch(STUDENT_CLASS_TAUGHT_BY_ANOTHER, new RegExp(B), 'the class\'s district is not named');
  await asShipped(async () => {
    // Whatever district the row itself names (none, the class's, or here), the answer is the same.
    for (const row of [undefined, B, HERE]) {
      const where = `row ${row}`;
      const pinDb = school({ ...CROSS_DISTRICT, row });
      const pinAuth = fakeAdminAuth();
      // eslint-disable-next-line no-await-in-loop
      assert.equal(await refusal(pinSignIn(pinDb, pinAuth)), TAUGHT_BY_ANOTHER, `PIN sign-in, ${where}`);
      assert.deepEqual(pinDb.writes, [], `PIN sign-in, ${where}: nothing is written, not even a count of wrong PINs`);
      assert.equal(pinAuth.claims.size, 0, 'no claims');
      assert.equal(pinAuth.users.size, 0, 'no sign-in account made');

      const googleDb = linkedSchool({ ...CROSS_DISTRICT, row });
      const googleAuth = fakeAdminAuth();
      // eslint-disable-next-line no-await-in-loop
      assert.equal(await refusal(resolveGoogle(googleDb, googleAuth)), TAUGHT_BY_ANOTHER, `linked Google sign-in, ${where}`);
      assert.deepEqual(googleDb.writes, [], 'nothing written');
      assert.equal(googleAuth.claims.size, 0, 'no claims');

      const linkDb = school({ ...CROSS_DISTRICT, row });
      const linkAuth = fakeAdminAuth();
      // eslint-disable-next-line no-await-in-loop
      const linked = await refusal(link(linkDb, linkAuth));
      // A row naming here, another district than its class, is answered before as an id not on the roster (the
      // audit's SI2b, as above); otherwise the class's teacher is not the row's. Either way, never linked.
      if (row === HERE) assert.match(linked ?? '', NOT_ON_ROSTER, `Google link, ${where}`);
      else assert.equal(linked, TAUGHT_BY_ANOTHER, `Google link, ${where}`);
      assert.equal(linkAuth.claims.size, 0, 'no claims');
      assert.deepEqual(writesBut(linkDb, 'authThrottle'), [], 'no alias, no link: nothing but the guess throttle is written');
    }
  });
});

// THE WINDOW: R2's server half ships on, while the RULES' district switch (platformFlags/districtTenancy `enforced`,
// firestore.rules districtEnforced()) may still be absent or false. In that window the browser rules
// let a teacher create a grades row naming another teacher's class (tests/rules/rosterCreateClassDistrictRules.test.mjs
// proves that side). So the server alone must refuse the row, and must not depend on the rules' switch to do it:
// whatever that document says (absent, false, or true), the same refusal, nothing written, and it is never read.
const RULES_SWITCH = Object.freeze({ collection: 'platformFlags', id: 'districtTenancy' });
/** `db` with every read of the platformFlags collection recorded: a document asked for by id, or the whole listed. */
const watchingRulesSwitch = (db) => {
  const touched = [];
  const flags = db.docsOf(RULES_SWITCH.collection);
  for (const method of ['get', 'has']) {
    const original = flags[method].bind(flags);
    flags[method] = (id) => { touched.push(`${method}:${id}`); return original(id); };
  }
  for (const method of ['entries', 'keys', 'values', 'forEach', Symbol.iterator]) {
    const original = flags[method].bind(flags);
    flags[method] = (...args) => { touched.push(`${String(method)}:*`); return original(...args); };
  }
  const rulesSwitchRead = () => [
    ...touched.filter((entry) => entry.endsWith(`:${RULES_SWITCH.id}`) || entry.endsWith(':*')),
    ...db.reads.filter((entry) => entry.collection === RULES_SWITCH.collection && (entry.id === RULES_SWITCH.id || entry.id === null))
      .map((entry) => `${entry.via}:${entry.id}`),
  ];
  return { db, rulesSwitchRead };
};
const RULES_SWITCH_CASES = Object.freeze([
  ['the rules switch absent', undefined],
  ['the rules switch off (enforced: false)', { enforced: false }],
  ['the rules switch on (enforced: true)', { enforced: true }],
]);
const withRulesSwitch = (db, flag) => {
  if (flag !== undefined) db.docsOf(RULES_SWITCH.collection).set(RULES_SWITCH.id, structuredClone(flag));
  return watchingRulesSwitch(db);
};

test('the window: R2 on, the rules switch off (absent, false) or on: a grades row a teacher created naming another teacher\'s class (district B\'s, taught by B\'s teacher) is refused by the server, \'unavailable\', nothing written; the server never reads the rules switch', async () => {
  // The probe sees a read of the switch: without this, "never read" could be a watcher that sees nothing.
  const probe = withRulesSwitch(school(), { enforced: false });
  probe.db.docsOf(RULES_SWITCH.collection).get(RULES_SWITCH.id);
  assert.deepEqual(probe.rulesSwitchRead(), [`get:${RULES_SWITCH.id}`], 'the watcher records a read of the rules switch');
  await asShipped(async () => {
    for (const [why, flag] of RULES_SWITCH_CASES) {
      const pin = withRulesSwitch(school(CROSS_DISTRICT), flag);
      const pinAuth = fakeAdminAuth();
      // eslint-disable-next-line no-await-in-loop
      assert.equal(await refusal(pinSignIn(pin.db, pinAuth)), TAUGHT_BY_ANOTHER, `PIN sign-in, ${why}`);
      assert.deepEqual(pin.db.writes, [], `PIN sign-in, ${why}: nothing is written, not even a count of wrong PINs`);
      assert.equal(pinAuth.claims.size, 0, `PIN sign-in, ${why}: no claims`);
      assert.equal(pinAuth.users.size, 0, `PIN sign-in, ${why}: no sign-in account made`);
      assert.deepEqual(pin.rulesSwitchRead(), [], `PIN sign-in, ${why}: the rules switch is never read`);

      const google = withRulesSwitch(linkedSchool(CROSS_DISTRICT), flag);
      const googleAuth = fakeAdminAuth();
      // eslint-disable-next-line no-await-in-loop
      assert.equal(await refusal(resolveGoogle(google.db, googleAuth)), TAUGHT_BY_ANOTHER, `linked Google sign-in, ${why}`);
      assert.deepEqual(google.db.writes, [], `linked Google sign-in, ${why}: nothing written`);
      assert.equal(googleAuth.claims.size, 0, `linked Google sign-in, ${why}: no claims`);
      assert.equal(googleAuth.users.size, 0, `linked Google sign-in, ${why}: no sign-in account made`);
      assert.deepEqual(google.rulesSwitchRead(), [], `linked Google sign-in, ${why}: the rules switch is never read`);

      const linking = withRulesSwitch(school(CROSS_DISTRICT), flag);
      const linkAuth = fakeAdminAuth();
      // eslint-disable-next-line no-await-in-loop
      assert.equal(await refusal(link(linking.db, linkAuth)), TAUGHT_BY_ANOTHER, `Google link, ${why}`);
      assert.equal(linkAuth.claims.size, 0, `Google link, ${why}: no claims`);
      assert.equal(linkAuth.users.size, 0, `Google link, ${why}: no sign-in account made`);
      assert.deepEqual(writesBut(linking.db, 'authThrottle'), [], `Google link, ${why}: no alias, no link: nothing but the guess throttle is written`);
      assert.deepEqual(linking.rulesSwitchRead(), [], `Google link, ${why}: the rules switch is never read`);
    }
  });
});

test('a row\'s class is trusted only when its teacher is the row\'s: a rightful row reads its class\'s district (the emails compared trimmed and lower-cased); a row naming no teacher, or a class with none, is "unavailable"; the class is read once', async () => {
  const classes = {
    'classes/c-b': { teacherOfRecord: B_TEACHER, [DISTRICT_FIELD]: B },
    'classes/c-b-untaught': { [DISTRICT_FIELD]: B },
  };
  const asked = [];
  const restoreReader = standInRecordAnchorReaderForTest(async (place) => { asked.push(place); return classes[place] ?? null; });
  try {
    await asShipped(async () => {
      assert.deepEqual(await studentRecordFromClass({ classId: 'c-b', assignedTeacherEmail: B_TEACHER }), { classId: 'c-b', assignedTeacherEmail: B_TEACHER, [DISTRICT_FIELD]: B }, 'the rightful row: B');
      assert.deepEqual(asked, ['classes/c-b'], 'one read of the class gives its district and its teacher');
      const shouted = ` ${B_TEACHER.toUpperCase()} `;
      assert.deepEqual(await studentRecordFromClass({ classId: 'c-b', assignedTeacherEmail: shouted }), { classId: 'c-b', assignedTeacherEmail: shouted, [DISTRICT_FIELD]: B }, 'the same email, differently written');
      assert.deepEqual(asked, ['classes/c-b'], 'kept: not read again');
      for (const [record, why, expected = NO_TEACHER] of [
        [{ classId: 'c-b', assignedTeacherEmail: TEACHER }, 'the audit\'s row: a teacher of another district', TAUGHT_BY_ANOTHER],
        [{ classId: 'c-b' }, 'a row naming no teacher'],
        [{ classId: 'c-b', assignedTeacherEmail: '' }, 'a row naming an empty teacher'],
        [{ classId: 'c-b', assignedTeacherEmail: null }, 'a row naming a null teacher'],
        [{ classId: 'c-b-untaught', assignedTeacherEmail: B_TEACHER }, 'a class with no teacher of record'],
        [{ classId: 'c-b-untaught' }, 'neither names a teacher, and two districts are known'],
        [{ classId: 'c-b', assignedTeacherEmail: TEACHER, [DISTRICT_FIELD]: B }, 'the audit\'s row, naming B itself', TAUGHT_BY_ANOTHER],
      ]) {
        // eslint-disable-next-line no-await-in-loop
        assert.equal(await refusal(studentRecordFromClass(record)), expected, why);
      }
    });
  } finally { restoreReader(); }
});

test('ONE DISTRICT KNOWN (the integrator\'s ruling of 2026-12-27): a student in no class, one whose class and row do not name the same teacher, and one whose class names no district, are in it; not when the row, its teacher or the class\'s names another, not once a second district is active by its record, with knownDistrictsFromRecords on or off, and a failed read refuses for now', async () => {
  const anchors = {
    'classes/c-untaught': { [DISTRICT_FIELD]: HERE }, 'classes/c-b-untaught': { [DISTRICT_FIELD]: B }, 'classes/c-none': { name: 'no district' },
    'classes/c-here': { ...TEACHES, [DISTRICT_FIELD]: HERE }, 'classes/c-unknown': { ...TEACHES, [DISTRICT_FIELD]: UNKNOWN }, 'classes/c-malformed': { ...TEACHES, [DISTRICT_FIELD]: 42 },
    'classes/c-none-taught': { ...TEACHES }, 'classes/c-none-no-staff-record': { teacherOfRecord: 'no.staff.record@school.example' }, 'classes/c-none-of-b': { teacherOfRecord: B_TEACHER },
    [`teacherDirectory/${TEACHER}`]: { [DISTRICT_FIELD]: HERE }, [`teacherDirectory/${B_TEACHER}`]: { [DISTRICT_FIELD]: B },
  };
  const restoreReader = standInRecordAnchorReaderForTest(async (place) => anchors[place] ?? null);
  const accepted = [{}, { classId: '' }, { ...TAUGHT }, { [DISTRICT_FIELD]: HERE }, { assignedTeacherEmail: 'no.staff.record@school.example' }, { classId: 'c-untaught' }, { classId: 'c-untaught', assignedTeacherEmail: null, [DISTRICT_FIELD]: HERE },
    // A class naming no district, or no longer there.
    { classId: 'c-none' }, { classId: 'c-none', [DISTRICT_FIELD]: HERE }, { classId: 'c-missing' }, { classId: 'c-missing', ...TAUGHT }, { classId: 'c-missing', ...TAUGHT, [DISTRICT_FIELD]: HERE }, { classId: 'c-none-taught', ...TAUGHT }, { classId: 'c-none-no-staff-record', assignedTeacherEmail: 'no.staff.record@school.example' },
    // Only one of the two names a teacher, or they name different ones.
    { classId: 'c-untaught', ...TAUGHT }, { classId: 'c-here' }, { classId: 'c-here', [DISTRICT_FIELD]: '' }, { classId: 'c-none-taught' }, { classId: 'c-here', assignedTeacherEmail: 'no.staff.record@school.example' }];
  try {
    await oneDistrict(async () => {
      for (const record of accepted) {
        // eslint-disable-next-line no-await-in-loop
        assert.deepEqual(await studentRecordFromClass(record), { ...record, [DISTRICT_FIELD]: HERE }, JSON.stringify(record));
      }
      for (const [record, expected] of [
        [{ [DISTRICT_FIELD]: B }, IN_NO_CLASS],
        [{ assignedTeacherEmail: B_TEACHER }, IN_NO_CLASS],
        [{ classId: 'c-untaught', [DISTRICT_FIELD]: B }, DISAGREES],
        [{ classId: 'c-b-untaught' }, NO_TEACHER],
        [{ classId: 'c-untaught', assignedTeacherEmail: B_TEACHER }, NO_TEACHER],
        [{ classId: 'c-here', assignedTeacherEmail: B_TEACHER }, TAUGHT_BY_ANOTHER],
        // A label that names another is refused as before, and so is a class whose teacher's staff record does.
        [{ classId: 'c-none', [DISTRICT_FIELD]: B }, DISAGREES],
        [{ classId: 'c-unknown', ...TAUGHT }, UNKNOWN_DISTRICT],
        [{ classId: 'c-malformed', ...TAUGHT }, CLASS_HAS_NONE],
        [{ classId: 'c-none-of-b', assignedTeacherEmail: B_TEACHER }, CLASS_HAS_NONE],
        [{ classId: 'c-missing', assignedTeacherEmail: B_TEACHER }, NO_TEACHER],
        [{ classId: 'c-none-taught', assignedTeacherEmail: B_TEACHER }, TAUGHT_BY_ANOTHER],
      ]) {
        // eslint-disable-next-line no-await-in-loop
        assert.equal(await refusal(studentRecordFromClass(record)), expected, JSON.stringify(record));
      }
    });
    // The one listed district has no record yet: still the one known.
    await oneDistrict(async () => assert.equal((await studentRecordFromClass({}))[DISTRICT_FIELD], HERE), { active: [] });
    const refusedAll = async () => {
      for (const record of accepted) {
        // eslint-disable-next-line no-await-in-loop
        assert.equal(await refusal(studentRecordFromClass(record)), /^c-(none|missing)/.test(record.classId) ? CLASS_HAS_NONE : !record.classId ? IN_NO_CLASS : record.classId === 'c-here' && record.assignedTeacherEmail ? TAUGHT_BY_ANOTHER : NO_TEACHER, JSON.stringify(record));
      }
    };
    await oneDistrict(refusedAll, { active: [HERE, B] });
    await oneDistrict(refusedAll, { active: [B] });
    await oneDistrict(refusedAll, { active: [HERE, B], switches: { knownDistrictsFromRecords: true } });
    // The switch on and one district known: served in it, as with the switch off (release R7).
    await oneDistrict(async () => {
      for (const record of accepted) {
        // eslint-disable-next-line no-await-in-loop
        assert.deepEqual(await studentRecordFromClass(record), { ...record, [DISTRICT_FIELD]: HERE }, `switch on: ${JSON.stringify(record)}`);
      }
    }, { switches: { knownDistrictsFromRecords: true } });
    await asShipped(refusedAll);
    await oneDistrict(async () => {
      assert.equal(await refusal(studentRecordFromClass({})), `unavailable: ${DISTRICTS_UNAVAILABLE}`);
      // Nothing is asked of the records for a student whose class and teacher agree.
      assert.equal((await studentRecordFromClass({ classId: 'c-here', ...TAUGHT }))[DISTRICT_FIELD], HERE);
    }, { active: async () => { throw new Error('no answer'); } });
  } finally { restoreReader(); }
});

test('ONE DISTRICT KNOWN, the sign-ins themselves: PIN, linked Google and the Google link serve a student in no class, in a class with no teacher, or in one naming no district; with a second active record the PIN sign-in is refused, nothing written', async () => {
  for (const options of [{ classId: null, rowTeacher: null }, { classId: null }, { classTeacher: null, rowTeacher: null }, { klass: NONE }, { klass: NONE, row: HERE }]) {
    // eslint-disable-next-line no-await-in-loop
    await oneDistrict(async () => {
      const pinAuth = fakeAdminAuth();
      assert.deepEqual(tokenClaims(await pinSignIn(school(options), pinAuth)), claimsOf(HERE), JSON.stringify(options));
      assert.deepEqual(pinAuth.claims.get(`student:${STUDENT}`), claimsOf(HERE));
      const googleAuth = fakeAdminAuth();
      assert.equal((await resolveGoogle(linkedSchool(options), googleAuth)).role, 'student');
      assert.deepEqual(googleAuth.claims.get('google-uid-ada'), claimsOf(HERE));
      if (options.classId !== null) {
        const linkAuth = fakeAdminAuth();
        await link(school(options), linkAuth);
        assert.deepEqual(linkAuth.claims.get('google-uid-ada'), claimsOf(HERE));
      }
    });
    // eslint-disable-next-line no-await-in-loop
    await oneDistrict(async () => {
      const db = school(options);
      assert.equal(await refusal(pinSignIn(db, fakeAdminAuth())), options.klass === NONE ? CLASS_HAS_NONE : options.classId === null ? IN_NO_CLASS : NO_TEACHER);
      assert.deepEqual(db.writes, []);
    }, { active: [HERE, B] });
  }
});

test('a class given to another teacher: the class kept from before is read once more before the row naming the new teacher is refused, and a refusal that stands reads nothing twice', async () => {
  const NEW_TEACHER = 'new.teacher@district-b.test';
  const classes = { 'classes/c-b': { teacherOfRecord: B_TEACHER, [DISTRICT_FIELD]: B } };
  const asked = [];
  const restoreReader = standInRecordAnchorReaderForTest(async (place) => { asked.push(place); return classes[place] ?? null; });
  try {
    await asShipped(async () => {
      await studentRecordFromClass({ classId: 'c-b', assignedTeacherEmail: B_TEACHER });
      classes['classes/c-b'] = { teacherOfRecord: NEW_TEACHER, [DISTRICT_FIELD]: B };
      const moved = { classId: 'c-b', assignedTeacherEmail: NEW_TEACHER };
      assert.deepEqual(await studentRecordFromClass(moved), { ...moved, [DISTRICT_FIELD]: B }, 'the new teacher\'s row, inside the minute');
      assert.equal(asked.length, 2, 'read once more');
      await studentRecordFromClass(moved);
      assert.equal(asked.length, 2, 'and kept again');
      // A row that names neither is refused after that one more read; a class just read is not read again.
      assert.equal(await refusal(studentRecordFromClass({ classId: 'c-b', assignedTeacherEmail: TEACHER })), TAUGHT_BY_ANOTHER);
      assert.equal(asked.length, 3);
      classes['classes/c-new'] = classes['classes/c-b'];
      assert.equal(await refusal(studentRecordFromClass({ classId: 'c-new', assignedTeacherEmail: TEACHER })), TAUGHT_BY_ANOTHER);
      assert.equal(asked.length, 4);
      // The class read again no longer gives a district: refused as any such class is.
      await studentRecordFromClass(moved);
      classes['classes/c-b'] = { teacherOfRecord: B_TEACHER };
      assert.equal(await refusal(studentRecordFromClass({ classId: 'c-b', assignedTeacherEmail: B_TEACHER })), `permission-denied: ${STUDENT_CLASS_HAS_NO_DISTRICT}`);
    });
  } finally { restoreReader(); }
});

test('a rightful row, as shipped: a student whose row names district B\'s class and that class\'s own teacher signs in in district B', async () => {
  await asShipped(async () => {
    const db = school({ klass: B, classTeacher: B_TEACHER, rowTeacher: B_TEACHER });
    const auth = fakeAdminAuth();
    const signedIn = await pinSignIn(db, auth);
    assert.deepEqual(tokenClaims(signedIn), claimsOf(B));
    assert.deepEqual(auth.claims.get(`student:${STUDENT}`), claimsOf(B));
    const linked = linkedSchool({ klass: B, classTeacher: B_TEACHER, rowTeacher: B_TEACHER });
    const linkedAuth = fakeAdminAuth();
    assert.deepEqual(await resolveGoogle(linked, linkedAuth), { role: 'student', studentId: STUDENT, classPeriod: 'Period 2' });
    assert.deepEqual(linkedAuth.claims.get('google-uid-ada'), claimsOf(B));
  });
});

test('a row with NO classId, two districts known: refused whatever teacher it names, permission-denied, STUDENT_IN_NO_CLASS (not "unavailable")', async () => {
  const restoreReader = standInRecordAnchorReaderForTest(async () => { throw new Error('no class to read'); });
  try {
    await asShipped(async () => {
      for (const record of [{ assignedTeacherEmail: TEACHER }, { assignedTeacherEmail: B_TEACHER, [DISTRICT_FIELD]: B }, {}]) {
        // eslint-disable-next-line no-await-in-loop
        assert.equal(await refusal(studentRecordFromClass(record)), IN_NO_CLASS, JSON.stringify(record));
      }
    });
  } finally { restoreReader(); }
  await asShipped(async () => {
    for (const rowTeacher of [TEACHER, null]) {
      const db = school({ classId: null, rowTeacher });
      // eslint-disable-next-line no-await-in-loop
      assert.equal(await refusal(pinSignIn(db, fakeAdminAuth())), IN_NO_CLASS, `PIN sign-in, row teacher ${rowTeacher}`);
      assert.deepEqual(db.writes, []);
    }
  });
});

test('a callable through withCallerDistrict, as shipped: the audit\'s cross-district row is "unavailable" before the handler runs, and nothing is kept; the rightful row is served in B', async () => {
  const records = {
    'grades/s-cross': { classId: 'c-b', assignedTeacherEmail: TEACHER },
    'grades/s-rightful': { classId: 'c-b', assignedTeacherEmail: B_TEACHER },
  };
  const classes = { 'classes/c-b': { teacherOfRecord: B_TEACHER, [DISTRICT_FIELD]: B } };
  const restoreAccounts = standInAccountRecordReaderForTest(async (place) => records[place] ?? null);
  const restoreAnchors = standInRecordAnchorReaderForTest(async (place) => classes[place] ?? null);
  let handled = 0;
  const probe = withCallerDistrict('probe', (request) => { handled += 1; return requestDistrict(request.auth); });
  const student = (studentId) => ({ auth: { uid: `student:${studentId}`, token: { role: 'student', studentId } }, data: {} });
  try {
    await asShipped(async () => {
      assert.equal(await refusal(probe(student('s-cross'))), TAUGHT_BY_ANOTHER);
      assert.equal(handled, 0, 'the handler never ran');
      assert.equal(accountRecordsKeptForTest(), 0, 'nothing is kept: a corrected row is read at the next call');
      assert.equal(await probe(student('s-rightful')), B);
    });
  } finally { restoreAnchors(); restoreAccounts(); }
});

test('both R2 switches off: the audit\'s cross-district row signs in exactly as before, the roster read as before, and no class is read', async () => {
  const asked = [];
  const counting = (db) => {
    const original = db.docsOf.bind(db);
    db.docsOf = (name) => { if (name === 'classes') asked.push(name); return original(name); };
    return db;
  };
  const db = counting(school(CROSS_DISTRICT));
  const linked = counting(linkedSchool(CROSS_DISTRICT));
  const anchorsAsked = [];
  const restoreAnchors = standInRecordAnchorReaderForTest(async (place) => { anchorsAsked.push(place); throw new Error('never'); });
  const restore = standInDistrictTenancyForTest(BOTH_OFF);
  try {
    const auth = fakeAdminAuth();
    assert.deepEqual(tokenClaims(await pinSignIn(db, auth)), { role: 'student', studentId: STUDENT }, 'the claims of before R2');
    assert.deepEqual(await resolveGoogle(linked, auth), { role: 'student', studentId: STUDENT, classPeriod: 'Period 2' });
    assert.deepEqual(auth.claims.get('google-uid-ada'), { role: 'student', studentId: STUDENT });
    // The rule itself, off: the very record, nothing read.
    const record = { classId: 'c-b', assignedTeacherEmail: TEACHER };
    assert.equal(await studentRecordFromClass(record), record);
  } finally { restore(); restoreAnchors(); }
  assert.deepEqual(asked, [], 'no class is read');
  assert.deepEqual(anchorsAsked, [], 'no anchor is read');
  const rosterReads = linked.reads.filter((entry) => entry.collection === 'grades' && entry.id === STUDENT);
  assert.deepEqual(rosterReads.map((entry) => entry.fields), [['classPeriod', 'status', 'district']], 'no classId, no teacher');
});

// AUDIT FOUR, ON THE WRAPPER: the caller's own record is read in its own step. A read that fails is "unavailable"
// (a transient error, nothing kept: the next call reads again), never "not assigned to a district"; a refusal of
// studentRecordFromClass reaches the caller as it is; only the decision itself throwing is a request in no district.
const { ACCOUNT_RECORD_UNAVAILABLE, accountRecordsKeptForTest, standInDistrictRecordProfilesForTest } = require('../../functions/lib/districtRequest.js');

test('the wrapper, as shipped: a failing read of the caller\'s own record is "unavailable", nothing kept, and the next call with a working read is served', async () => {
  const teacher = { auth: { uid: 'uid-t', token: { role: 'teacher', email: TEACHER, email_verified: true } }, data: {} };
  let handled = 0;
  const probe = withCallerDistrict('resolveSignedInRole', (request) => { handled += 1; return requestDistrict(request.auth); });
  let failing = true;
  const reads = [];
  const restore = standInAccountRecordReaderForTest(async (place) => {
    reads.push(place);
    if (failing) throw Object.assign(new Error('14 UNAVAILABLE: the database did not answer'), { code: 14 });
    return { [DISTRICT_FIELD]: HERE };
  });
  try {
    await asShipped(async () => {
      assert.equal(await refusal(probe(teacher)), `unavailable: ${ACCOUNT_RECORD_UNAVAILABLE}`);
      assert.equal(handled, 0, 'the handler never ran');
      assert.equal(accountRecordsKeptForTest(), 0, 'nothing is kept');
      failing = false;
      assert.equal(await probe(teacher), HERE, 'the next call reads again, and is served');
      assert.deepEqual(reads, [`teacherDirectory/${TEACHER}`, `teacherDirectory/${TEACHER}`]);
    });
  } finally { restore(); }
});

test('the wrapper, as shipped: a student whose class names no district, or whose row disagrees with it, is told so, not "not assigned"', async () => {
  const records = { 'grades/s-none': { classId: 'c-none', ...TAUGHT }, 'grades/s-attack': { classId: 'c-here', ...TAUGHT, [DISTRICT_FIELD]: B } };
  const classes = { 'classes/c-here': { ...TEACHES, [DISTRICT_FIELD]: HERE }, 'classes/c-none': { ...TEACHES } };
  const restoreAccounts = standInAccountRecordReaderForTest(async (place) => records[place] ?? null);
  const restoreAnchors = standInRecordAnchorReaderForTest(async (place) => classes[place] ?? null);
  const probe = withCallerDistrict('probe', (request) => requestDistrict(request.auth));
  const student = (studentId) => ({ auth: { uid: `student:${studentId}`, token: { role: 'student', studentId } }, data: {} });
  try {
    await asShipped(async () => {
      assert.equal(await refusal(probe(student('s-none'))), CLASS_HAS_NONE);
      assert.equal(await refusal(probe(student('s-attack'))), DISAGREES);
    });
  } finally { restoreAnchors(); restoreAccounts(); }
});

test('the wrapper, both R2 switches off: a throwing reader is never asked', async () => {
  const asked = [];
  const restoreAccounts = standInAccountRecordReaderForTest(async (place) => { asked.push(place); throw new Error('never'); });
  const restoreAnchors = standInRecordAnchorReaderForTest(async (place) => { asked.push(place); throw new Error('never'); });
  const restore = standInDistrictTenancyForTest(BOTH_OFF);
  try {
    const probe = withCallerDistrict('probe', (request) => requestDistrict(request.auth));
    assert.equal(await probe({ auth: { uid: 'uid-t', token: { role: 'teacher', email: TEACHER, email_verified: true } }, data: {} }), HERE);
    assert.equal(await probe({ auth: { uid: 'student:s', token: { role: 'student', studentId: 's' } }, data: {} }), HERE);
  } finally { restore(); restoreAnchors(); restoreAccounts(); }
  assert.deepEqual(asked, []);
});

// AUDIT FOUR'S FORGED ROW, WITHOUT A SECOND DISTRICT STOOD IN (the lead's ruling on F1, part 2). A teacher of here
// creates a row naming district B's class AND B's own teacher, so the class trusts it (option (b)). The probe the
// audit ran signed the student into B only because the test stood B in as a district the platform knows
// (asShipped: standInDistrictProfilesForTest). As shipped, with knownDistrictsFromRecords off, the server knows only
// the checked-in list, which is one district: the profile's (resolveDistrictProfile). A class naming any other is
// refused as a record naming one is (accountDistrictId, through studentRecordFromClass), before any claim is set,
// any token minted or anything written. Not one district other than the profile's is ever issued.
const FORGED = Object.freeze({ klass: B, classTeacher: B_TEACHER, rowTeacher: B_TEACHER });

test('audit four\'s forged row, as shipped and with NO district stood in: naming district B\'s class and B\'s teacher, the PIN sign-in, the linked Google sign-in and the Google link are refused "not assigned to a district", nothing written, no claims, never district B', async () => {
  assert.equal(DISTRICT_TENANCY.issueDistrictClaim, true, 'R2 ships the district claim on');
  assert.equal(DISTRICT_TENANCY.requestDistrictFromAccount, true, 'R2 ships the request\'s district from the account on');
  // Release R7: the server learns the districts from their ACTIVE records as well as the program's own list. B has
  // no record here (the records reader answers none), so B is as unknown as it was before R7, and the forged row
  // is refused exactly as before. What R7 changes is held at the end of this case.
  assert.equal(DISTRICT_TENANCY.knownDistrictsFromRecords, true, 'release R7 ships the districts known from their records on');
  const restoreNoRecords = standInDistrictRecordProfilesForTest(async () => ({}));
  try {
  assert.deepEqual(programDistrictIds(), [HERE], 'the program\'s own list is one district, the profile\'s');
  assert.equal(resolveDistrictProfile().id, HERE);
  assert.notEqual(B, HERE);
  // No district is stood in, and no record makes one known: the switches in force are the shipped ones.
  assert.deepEqual(districtTenancy(), DISTRICT_TENANCY);
  for (const row of [undefined, B]) {
    const where = `row ${row}`;
    const pinDb = school({ ...FORGED, row });
    const pinAuth = fakeAdminAuth();
    // eslint-disable-next-line no-await-in-loop
    assert.equal(await refusal(pinSignIn(pinDb, pinAuth)), UNKNOWN_DISTRICT, `PIN sign-in, ${where}`);
    assert.deepEqual(pinDb.writes, [], `PIN sign-in, ${where}: nothing is written`);
    assert.equal(pinAuth.claims.size, 0, `PIN sign-in, ${where}: no claims`);
    assert.equal(pinAuth.users.size, 0, `PIN sign-in, ${where}: no sign-in account made`);

    const googleDb = linkedSchool({ ...FORGED, row });
    const googleAuth = fakeAdminAuth();
    // eslint-disable-next-line no-await-in-loop
    assert.equal(await refusal(resolveGoogle(googleDb, googleAuth)), UNKNOWN_DISTRICT, `linked Google sign-in, ${where}`);
    assert.deepEqual(googleDb.writes, [], `linked Google sign-in, ${where}: nothing written`);
    assert.equal(googleAuth.claims.size, 0, `linked Google sign-in, ${where}: no claims`);
    assert.equal(googleAuth.users.size, 0, `linked Google sign-in, ${where}: no sign-in account made`);

    const linkDb = school({ ...FORGED, row });
    const linkAuth = fakeAdminAuth();
    // eslint-disable-next-line no-await-in-loop
    const linked = await refusal(link(linkDb, linkAuth));
    // A row naming B itself is answered before as an id not on the roster (the audit's SI2b: a guess learns nothing of
    // another district); a row naming none, by its class, as above. Either way, never linked.
    if (row === B) assert.match(linked ?? '', NOT_ON_ROSTER, `Google link, ${where}`);
    else assert.equal(linked, UNKNOWN_DISTRICT, `Google link, ${where}`);
    assert.equal(linkAuth.claims.size, 0, `Google link, ${where}: no claims`);
    assert.deepEqual(writesBut(linkDb, 'authThrottle'), [], `Google link, ${where}: nothing but the guess throttle is written`);
  }
  // The same forged row with B stood in (the audit's probe) IS signed into B: the refusal above is the known list's.
  await asShipped(async () => {
    const auth = fakeAdminAuth();
    assert.deepEqual(tokenClaims(await pinSignIn(school(FORGED), auth)), claimsOf(B), 'the audit\'s probe, with B stood in');
  });
  } finally {
    restoreNoRecords();
  }
  // WHAT RELEASE R7 CHANGES HERE, held so that nobody reads the refusal above as R7's: once B's RECORD is active,
  // the server knows B with nothing stood in, and the same forged row IS signed into B. From R7 on, the forged row
  // is closed by the lead's second ruling alone (docs/plans/switch-ledger/notes/r2-sign-in-district.md): no second
  // district's record is made active while the rules' flag does not read enforced (the record writer and the end
  // mark's undo refuse it, scripts/lib/districtSecondActive.mjs; readiness line 20).
  const restoreRecordOfB = standInDistrictRecordProfilesForTest(async () => ({ [B]: buildDistrictProfile(B, { name: 'District B of the rule', shortName: 'B', state: 'TX' }) }));
  try {
    assert.deepEqual(districtTenancy(), DISTRICT_TENANCY);
    assert.deepEqual(tokenClaims(await pinSignIn(school(FORGED), fakeAdminAuth())), claimsOf(B), 'release R7, B\'s record active: the forged row is signed into B');
  } finally {
    restoreRecordOfB();
  }
});
