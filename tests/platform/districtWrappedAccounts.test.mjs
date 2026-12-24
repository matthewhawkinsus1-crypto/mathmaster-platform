// functions/accountsFunctions.js UNDER THE REQUEST WRAPPER behaves exactly as
// before (functions/lib/districtRequest.js; the lead's standard: the module
// run wrapped and as it was, on the same inputs, for nine callers,
// tests/platform/helpers/wrappedFunctionsProof.mjs). Thirty callables and the
// shared-controls trigger on `assignments`.
//
// The sign-in functions run before or without a sign-in. For them the proof
// is the lead's: for a caller with no sign-in (and every other), the token
// minted and the claims written are byte for byte the same wrapped and
// unwrapped. Firebase Auth is stood in for by one that records every call
// (tests/platform/helpers/wrappedFunctionsHarness.mjs fakeAdminAuth), and
// every call is compared side by side in every case of this file.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { documentDb, runOnce } from './helpers/wrappedFunctionsHarness.mjs';
import { CALLERS, CURRENT, RAN, TEACHER, UNKNOWN, WROTE, callerRequest, compareCase, modulesOf, proveIdentical, stateAfter, studentAccount, tableOf, uidOf } from './helpers/wrappedFunctionsProof.mjs';

const require = createRequire(import.meta.url);
const { ROOT_ADMIN_EMAIL } = require('../../functions/shared/rolePolicyIdentity.cjs');

const NOW = Date.parse('2026-12-04T15:00:00.000Z');
const STUDENT_ID = '1500101';
// The sign-in accounts that exist: the student's (after a first sign-in), the teacher's and the root administrator's.
const USERS = {
  [`student:${STUDENT_ID}`]: { customClaims: { role: 'student', studentId: STUDENT_ID } },
  [uidOf('teacher')]: { email: TEACHER },
  [uidOf('root administrator')]: { email: ROOT_ADMIN_EMAIL },
};
const ACCOUNTS = { file: 'accountsFunctions.js', nowMs: NOW, fresh: true, users: USERS };
const STUDENTS = {
  'the student, signed in': studentAccount(STUDENT_ID),
  'the student, unknown district': studentAccount(STUDENT_ID, { [DISTRICT_FIELD]: UNKNOWN }),
};
const BASE = Object.freeze({
  'classes/c1': { name: 'Period 1', period: '1', teacherOfRecord: TEACHER, course: 'algebra1' },
  [`grades/${STUDENT_ID}`]: { classId: 'c1', classPeriod: '1', firstName: 'Ada', lastName: 'Lovelace', assignedTeacherEmail: TEACHER, sisStudentId: STUDENT_ID },
  [`teacherDirectory/${TEACHER}`]: { email: TEACHER, active: true },
  'assignments/a1': { schemaVersion: 5, title: 'Lines', assignedClassIds: ['c1'], sections: [] },
});
const at = (seed) => () => documentDb(seed);

test('accountsFunctions: the sign-in functions, wrapped, mint the same token and write the same claims, byte for byte, signed in or not', async () => {
  // The teacher issues a class code, and the student signs in for the first time with it: both by the platform itself.
  const issued = await stateAfter(ACCOUNTS, 'issueClassJoinCode', { data: { classId: 'c1' }, auth: CALLERS.teacher }, BASE);
  const classCode = issued.outcome.answered?.code;
  assert.equal(typeof classCode, 'string');
  const firstSignIn = await stateAfter(ACCOUNTS, 'studentSignIn', { data: { studentId: STUDENT_ID, classCode, passcode: '4826' } }, issued.seed);
  assert.match(firstSignIn.outcome.answered?.token ?? '', /^custom-token:student:1500101:/);
  const callers = { ...CALLERS, ...STUDENTS };
  const signIn = {
    'first time, with the class code': [{ studentId: STUDENT_ID, classCode, passcode: '4826' }, issued.seed],
    'first time, a wrong class code': [{ studentId: STUDENT_ID, classCode: 'ZZZZZZ', passcode: '4826' }, issued.seed],
    'again, with the PIN': [{ studentId: STUDENT_ID, passcode: '4826' }, firstSignIn.seed],
    'again, a wrong PIN': [{ studentId: STUDENT_ID, passcode: '9999' }, firstSignIn.seed],
    'no student ID': [{ passcode: '4826' }, firstSignIn.seed],
  };
  const tables = {};
  for (const [label, [data, seed]] of Object.entries(signIn)) {
    // eslint-disable-next-line no-await-in-loop
    Object.assign(tables, tableOf({ [label]: data }, await proveIdentical(ACCOUNTS, 'studentSignIn', { [label]: data }, at(seed), { extraCallers: STUDENTS }), STUDENTS));
  }
  // The role a signed-in account resolves to, and the claims it is given.
  const resolved = tableOf({ resolve: {} }, await proveIdentical(ACCOUNTS, 'resolveSignedInRole', { resolve: {} }, at(firstSignIn.seed), { extraCallers: STUDENTS }), STUDENTS);
  // Per case, one letter per caller in the order of CALLERS (no sign-in,
  // student, student unknown district, teacher, teacher unknown district,
  // teacher this district, another teacher, root administrator, root unknown
  // district), then the student signed in, and with an unknown district. A
  // answered; U unauthenticated; P permission-denied; I invalid-argument.
  // Signing in stamps what it writes, and the stamp refuses a sign-in that
  // names an unknown district, exactly as before; the student's own sign-in
  // resolves before anything is stamped.
  assert.deepEqual({ ...tables, ...resolved }, {
    'first time, with the class code': 'A A P A P A A A P A P',
    'first time, a wrong class code': 'P P P P P P P P P P P',
    'again, with the PIN': 'A A P A P A A A P A P',
    'again, a wrong PIN': 'P P P P P P P P P P P',
    'no student ID': 'I I I I I I I I I I I',
    resolve: 'U A P A P A A A P A A',
  });
  assert.equal(Object.keys(callers).length, 11);

  // With no sign-in at all: a token is minted and claims are written, and
  // both are the same, byte for byte, wrapped and unwrapped (compareCase
  // compares every call made to Firebase Auth).
  const noSignIn = { district: null, name: 'studentSignIn', unknownDistrict: false };
  for (const [label, [data, seed]] of Object.entries(signIn).slice(0, 3)) {
    if (label.includes('wrong')) continue;
    // eslint-disable-next-line no-await-in-loop
    const ran = await compareCase(ACCOUNTS, 'studentSignIn', { data, rawRequest: { headers: {} } }, at(seed), noSignIn, `studentSignIn ${label}, no sign-in`);
    const minted = ran.auth.calls.filter(([method]) => method === 'createCustomToken');
    assert.deepEqual(minted, [['createCustomToken', `student:${STUDENT_ID}`, { role: 'student', studentId: STUDENT_ID }]], label);
    assert.equal(ran.outcome.answered.token, `custom-token:student:${STUDENT_ID}:${JSON.stringify({ role: 'student', studentId: STUDENT_ID })}`, label);
  }
  // A teacher's first resolve, straight from a Google sign-in with no claims yet, writes the teacher's claims; the same claims either way.
  const googleSignIn = { uid: uidOf('teacher'), token: { email: TEACHER, email_verified: true } };
  const teacherResolve = await compareCase(ACCOUNTS, 'resolveSignedInRole', { data: {}, auth: googleSignIn, rawRequest: { headers: {} } }, at(firstSignIn.seed), { district: CURRENT, name: 'resolveSignedInRole', unknownDistrict: false }, 'resolveSignedInRole, the teacher');
  assert.ok(teacherResolve.auth.calls.some(([method, uid]) => method === 'setCustomUserClaims' && uid === uidOf('teacher')), 'the teacher\'s claims are written');
});

test('accountsFunctions: the other twenty-eight callables, wrapped, behave exactly as before', async () => {
  const cases = [
    ['resetStudentPasscode', { 'the student': { studentId: STUDENT_ID }, 'no student': {} }],
    ['unlinkStudentAccount', { 'the student': { studentId: STUDENT_ID }, 'no student': {} }],
    ['issueClassJoinCode', { 'the class': { classId: 'c1' }, 'a missing class': { classId: 'nope' } }],
    ['listClassJoinCodes', { codes: {} }],
    ['listSignInAccess', { access: {} }],
    ['createStudentAccount', { 'a new student': { studentId: '1500102', firstName: 'Ben', lastName: 'Ortiz' }, 'no student': {} }],
    ['assignStudentToTeacher', { 'the student': { studentId: STUDENT_ID, teacherEmail: TEACHER }, 'no student': {} }],
    ['listClasses', { all: {}, 'one class': { classId: 'c1' } }],
    ['saveClass', { 'the class renamed': { classId: 'c1', name: 'Period 1 (A)', period: '1', teacherOfRecord: TEACHER, course: 'algebra1' }, 'no class': {} }],
    ['setClassStatus', { archive: { classId: 'c1', action: 'archive' }, 'an unknown action': { classId: 'c1', action: 'explode' } }],
    ['migrateClassesFromPeriods', { 'a dry run': { dryRun: true } }],
    ['backfillRecordAuthorization', { 'a dry run': { dryRun: true } }],
    ['migrateAssignmentPrivacy', { 'a dry run': { dryRun: true } }],
    ['setAssignmentReadScope', { scoped: { studentGetScoped: true, studentListScoped: true }, 'nothing chosen': {} }],
    ['setStudentAssignmentControls', { 'a late due date': { assignmentId: 'a1', classId: 'c1', studentIds: [STUDENT_ID], change: { kind: 'lateDue', lateDueAt: '2026-12-11T05:00:00.000Z' } }, 'no change': { assignmentId: 'a1', classId: 'c1', studentIds: [STUDENT_ID] } }],
    ['migrateStudentAssignmentOverrides', { 'a dry run': { dryRun: true, mode: 'copy' }, 'no mode': {} }],
    ['setAssignmentOverrideStorage', { status: { action: 'status' }, 'an unknown action': { action: 'explode' } }],
    ['setStudentClass', { 'out of a class': { studentId: STUDENT_ID, classId: null }, 'no student': {} }],
    ['setStudentAccountStatus', { deactivate: { studentId: STUDENT_ID, active: false }, 'no student': {} }],
    ['setTeacherAccess', { 'turn off': { email: TEACHER, active: false }, 'no email': {} }],
    ['setAssignmentRepairerAccess', { 'give it': { email: TEACHER, enabled: true }, 'no email': {} }],
    ['listAdminAuditLog', { recent: { limit: 10 } }],
    ['resetPreproductionTestData', { 'a dry run': { dryRun: true }, 'unconfirmed': {} }],
    ['lockPreproductionResetForProduction', { unconfirmed: {} }],
    ['permanentlyDeleteStudent', { unconfirmed: { studentId: STUDENT_ID } }],
    ['setStudentSisId', { 'a district ID': { studentId: STUDENT_ID, sisStudentId: '1500199' }, 'no student': {} }],
    ['setStudentName', { 'a new name': { studentId: STUDENT_ID, firstName: 'Ada', lastName: 'King' }, 'no student': {} }],
    ['combineStudentAccounts', { 'a dry run': { dryRun: true, keepStudentId: STUDENT_ID, retireStudentId: '1500102' }, 'nothing named': {} }],
  ];
  // Letters as above; F failed-precondition; N not-found; ? an error with no
  // code. saveClass called its stamp before declaring it until the spine's
  // fix (0097d4808): its cells read '? ?' (a ReferenceError, the same on both
  // sides). Fixed, the root administrator saves the class; the root
  // administrator of an unknown district is refused by the function's own
  // check, as before.
  const expected = {
    resetStudentPasscode: { 'the student': 'U P P A P A P A P P P', 'no student': 'U P P I I I I I I P P' },
    unlinkStudentAccount: { 'the student': 'U P P A A A P A A P P', 'no student': 'U P P I I I I I I P P' },
    issueClassJoinCode: { 'the class': 'U P P A P A P A P P P', 'a missing class': 'U P P N N N N N N P P' },
    listClassJoinCodes: { codes: 'U P P A A A A A A P P' },
    listSignInAccess: { access: 'U P P A A A A A A P P' },
    createStudentAccount: { 'a new student': 'U P P P P P P A P P P', 'no student': 'U P P P P P P I I P P' },
    // Refused for a student in a class: the class sets the teacher.
    assignStudentToTeacher: { 'the student': 'U P P P P P P F F P P', 'no student': 'U P P P P P P I I P P' },
    listClasses: { all: 'U P P A A A A A A P P', 'one class': 'U P P A A A A A A P P' },
    saveClass: { 'the class renamed': 'U P P P P P P A P P P', 'no class': 'U P P P P P P I I P P' },
    setClassStatus: { archive: 'U P P P P P P A P P P', 'an unknown action': 'U P P P P P P A P P P' },
    migrateClassesFromPeriods: { 'a dry run': 'U P P P P P P A P P P' },
    backfillRecordAuthorization: { 'a dry run': 'U P P P P P P A P P P' },
    migrateAssignmentPrivacy: { 'a dry run': 'U P P P P P P A P P P' },
    setAssignmentReadScope: { scoped: 'U P P P P P P A P P P', 'nothing chosen': 'U P P P P P P A P P P' },
    setStudentAssignmentControls: { 'a late due date': 'U P P I I I I I I P P', 'no change': 'U P P I I I I I I P P' },
    migrateStudentAssignmentOverrides: { 'a dry run': 'U P P P P P P I I P P', 'no mode': 'U P P P P P P A A P P' },
    setAssignmentOverrideStorage: { status: 'U P P P P P P A A P P', 'an unknown action': 'U P P P P P P I P P P' },
    setStudentClass: { 'out of a class': 'U P P P P P P A P P P', 'no student': 'U P P P P P P I I P P' },
    setStudentAccountStatus: { deactivate: 'U P P P P P P A P P P', 'no student': 'U P P P P P P I I P P' },
    setTeacherAccess: { 'turn off': 'U P P P P P P A P P P', 'no email': 'U P P P P P P I I P P' },
    setAssignmentRepairerAccess: { 'give it': 'U P P P P P P A P P P', 'no email': 'U P P P P P P I I P P' },
    listAdminAuditLog: { recent: 'U P P P P P P A A P P' },
    resetPreproductionTestData: { 'a dry run': 'U P P P P P P A A P P', unconfirmed: 'U P P P P P P F F P P' },
    lockPreproductionResetForProduction: { unconfirmed: 'U P P P P P P F F P P' },
    permanentlyDeleteStudent: { unconfirmed: 'U P P P P P P F F P P' },
    setStudentSisId: { 'a district ID': 'U P P A P A P A P P P', 'no student': 'U P P I I I I I I P P' },
    setStudentName: { 'a new name': 'U P P A P A P A P P P', 'no student': 'U P P I I I I I I P P' },
    combineStudentAccounts: { 'a dry run': 'U P P P P P P I I P P', 'nothing named': 'U P P P P P P I I P P' },
  };
  for (const [name, inputs] of cases) {
    // eslint-disable-next-line no-await-in-loop
    assert.deepEqual(tableOf(inputs, await proveIdentical(ACCOUNTS, name, inputs, at(BASE), { extraCallers: STUDENTS }), STUDENTS), expected[name], name);
  }
});

// Whose request the trigger's handler is entered as: the wrapper is the real
// one, observed at the moment it hands over (it may touch nothing after).
const entered = [];
const OBSERVED = {
  ...ACCOUNTS,
  load: {
    standIns: {
      './lib/districtRequest': (real) => ({
        ...real,
        withRecordDistrict: (name, handler) => real.withRecordDistrict(name, function observed(...args) {
          entered.push(real.currentDistrictRequest());
          return handler.apply(this, args);
        }),
      }),
    },
  },
};

test('accountsFunctions: the shared-controls trigger on assignments, wrapped, behaves exactly as before; a backfill stamp runs as the district in after and changes nothing', async () => {
  const name = 'absorbSharedStudentControls';
  const assignment = BASE['assignments/a1'];
  const withControls = { ...assignment, studentOverrides: { [STUDENT_ID]: { lateDueAt: '2026-12-11T05:00:00.000Z' } } };
  const snapshot = (data) => ({ exists: data !== null, data: () => (data === null ? undefined : structuredClone(data)) });
  const written = (before, after) => ({ params: { assignmentId: 'a1' }, data: { before: snapshot(before), after: snapshot(after) } });
  const stamped = (record, district) => ({ ...record, [DISTRICT_FIELD]: district });
  const cases = [
    ['a shared control written onto the assignment', written(assignment, withControls), () => documentDb({ ...BASE, 'assignments/a1': withControls }), CURRENT],
    ['nothing that counts changed', written(assignment, { ...assignment, title: 'Lines 2' }), () => documentDb(BASE), CURRENT],
    ['the backfill stamps it (another district)', written(assignment, stamped(assignment, 'north-district')), () => documentDb({ ...BASE, 'assignments/a1': stamped(assignment, 'north-district') }), 'north-district'],
    ['the backfill stamps it (this district)', written(assignment, stamped(assignment, CURRENT)), () => documentDb({ ...BASE, 'assignments/a1': stamped(assignment, CURRENT) }), CURRENT],
  ];
  const outcomes = [];
  for (const [label, event, setup, district] of cases) {
    // eslint-disable-next-line no-await-in-loop
    const ran = await compareCase(ACCOUNTS, name, event, setup, { district, name, unknownDistrict: false }, `${name}, ${label}`);
    // The same write again, with the real wrapper observed as it hands over.
    entered.length = 0;
    // eslint-disable-next-line no-await-in-loop
    const observed = await compareCase(OBSERVED, name, event, setup, { district, name, unknownDistrict: false }, `${name}, ${label} (observed)`);
    assert.deepEqual(observed.after, ran.after, label);
    const before = setup().dump();
    outcomes.push([label, entered[0]?.district ?? null, JSON.stringify(ran.after) === JSON.stringify(before) ? 'nothing changed' : 'changed', ran.logged.length]);
  }
  // A real control is absorbed (and logged); a stamp-only write, as the
  // backfill makes, runs as the district it stamps (the record after) and
  // changes nothing. tests/platform/districtStampTriggers.test.mjs runs this
  // trigger, wrapped, on a database that refuses every touch.
  assert.deepEqual(outcomes, [
    ['a shared control written onto the assignment', CURRENT, 'changed', 1],
    ['nothing that counts changed', CURRENT, 'nothing changed', 0],
    ['the backfill stamps it (another district)', 'north-district', 'nothing changed', 0],
    ['the backfill stamps it (this district)', CURRENT, 'nothing changed', 0],
  ]);
});

// EVERY WRITER DRIVEN TO A WRITE (the lead, 2026-12-10): the dry runs and the
// confirmations above stop short of writing; here each writer is given what it
// asks for (a confirmation, a reviewed plan's digest, the change itself) and
// proven, wrapped and as it was, on a database it can change.
test('accountsFunctions: every writer, driven to a write, wrapped, behaves exactly as before', async () => {
  const WRITERS = {
    ...BASE,
    [`grades/${STUDENT_ID}`]: { ...BASE[`grades/${STUDENT_ID}`] },
    'grades/1500102': { classId: 'c1', classPeriod: '1', firstName: 'Ada', lastName: 'Lovelace', assignedTeacherEmail: TEACHER, sisStudentId: STUDENT_ID },
    'grades/legacy1': { classPeriod: '3', firstName: 'Cy', lastName: 'Old', assignedTeacherEmail: TEACHER },
    'assignments/a1': { ...BASE['assignments/a1'], assignedClassPeriods: ['1'], studentOverrides: { [STUDENT_ID]: { lateDueAt: '2026-12-11' } } },
  };
  const SPEC = { ...ACCOUNTS, users: { ...USERS, 'student:1500102': {} } };
  const ROOT = CALLERS['root administrator'];
  const prove = async (name, auth, data, from = WRITERS) => {
    const ran = await compareCase(SPEC, name, { data, auth, rawRequest: { headers: {} } }, () => documentDb(from), callerRequest(name, auth), `${name}, its success path`);
    assert.ok(ran.outcome.answered && ran.wrote, `${name} reaches a write: ${JSON.stringify(ran.outcome.failed ?? null)}`);
    return ran.outcome.answered;
  };
  await prove('backfillRecordAuthorization', ROOT, { dryRun: false });
  await prove('migrateAssignmentPrivacy', ROOT, { dryRun: false });
  await prove('migrateClassesFromPeriods', ROOT, { dryRun: false });
  await prove('setAssignmentOverrideStorage', ROOT, { sharedRetired: false });
  await prove('setStudentAssignmentControls', CALLERS.teacher, { assignmentId: 'a1', classId: 'c1', studentIds: [STUDENT_ID], change: { kind: 'excused', value: true } });
  await prove('lockPreproductionResetForProduction', ROOT, { confirmation: 'LOCK FOR PRODUCTION' });
  await prove('resetPreproductionTestData', ROOT, { confirmation: 'RESET TEST DATA' });
  await prove('permanentlyDeleteStudent', ROOT, { studentId: '1500102', confirmation: 'DELETE 1500102' });
  // Combining two accounts: the dry run's plan, reviewed, then combined with its digest.
  const plan = await stateAfter(SPEC, 'combineStudentAccounts', { data: { dryRun: true, districtId: STUDENT_ID, keepStudentId: STUDENT_ID, retireStudentId: '1500102' }, auth: ROOT }, WRITERS);
  await prove('combineStudentAccounts', ROOT, { dryRun: false, districtId: STUDENT_ID, keepStudentId: STUDENT_ID, retireStudentId: '1500102', planDigest: plan.outcome.answered.planDigest });
});

test('setAssignmentReadScope: the read-scope flag never changes without its audit entry (written in the same transaction)', async () => {
  const FLAG = 'platformFlags/assignmentReadScope';
  const scope = (auditRefused) => runOnce(modulesOf(ACCOUNTS).wrapped, 'setAssignmentReadScope', { auth: CALLERS['root administrator'], data: { studentListScoped: true } }, {
    nowMs: NOW,
    users: USERS,
    dump: (db) => db.dump(),
    makeDb: () => {
      const db = documentDb({});
      if (!auditRefused) return db;
      // A database that refuses the audit log's writes, however they are made.
      const refuse = (path) => { if (String(path).startsWith('adminAuditLog/')) throw new Error('the audit log is unavailable'); };
      const collection = (name) => {
        const real = db.collection(name);
        if (name !== 'adminAuditLog') return real;
        return { ...real, add: async () => refuse('adminAuditLog/new'), doc: (id) => ({ ...real.doc(id), set: async () => refuse('adminAuditLog/new') }) };
      };
      const runTransaction = (work) => db.runTransaction((transaction) => work({ ...transaction, set: (ref, ...rest) => { refuse(ref.path); return transaction.set(ref, ...rest); } }));
      return { ...db, collection, runTransaction };
    },
  });
  const stored = (ran) => Object.fromEntries(ran.after.filter(([path]) => path === FLAG || path.startsWith('adminAuditLog/')).map(([path, data]) => [path.split('/')[0], data.studentListScoped ?? data.details?.studentListScoped]));
  const served = await scope(false);
  assert.equal(served.outcome.failed, undefined, JSON.stringify(served.outcome));
  assert.deepEqual(stored(served), { platformFlags: true, adminAuditLog: true }, 'the flag and its entry');
  const refused = await scope(true);
  assert.notEqual(refused.outcome.failed, undefined, 'the call fails');
  assert.deepEqual(stored(refused), {}, 'and the flag did not change: no entry, no change');
});

test('accountsFunctions: which functions reached a write in this proof, and why the others do not write', () => {
  // Reads by design: their success path is an answer, which their tables show.
  // (saveClass, which threw before the spine's fix 0097d4808, now writes.)
  // assignStudentToTeacher refuses this student, who is in a class; it writes
  // for one who is not in tests/integration/accessMoves.test.mjs.
  assert.deepEqual([...RAN].filter((name) => !WROTE.has(name)).sort(), [
    'assignStudentToTeacher',
    'listAdminAuditLog', 'listClassJoinCodes', 'listClasses', 'listSignInAccess',
  ]);
});
