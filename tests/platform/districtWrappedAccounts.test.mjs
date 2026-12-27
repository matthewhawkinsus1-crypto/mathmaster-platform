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

import { ROOT_ADMIN_EMAIL } from '../support/standInAdministrator.mjs';
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { documentDb, runOnce } from './helpers/wrappedFunctionsHarness.mjs';
import { AS_SHIPPED_DIFFERENCES, AS_SHIPPED_RUNS, CALLERS, CURRENT, NOT_IN_A_DISTRICT, RAN, REFUSED_WROTE_NOTHING, TEACHER, UNKNOWN, WROTE, asShippedSummaryOf, callerRequest, compareCase, isUnknownDistrictCase, modulesOf, proveIdentical, runAsShipped, standInR2SwitchesOff, stateAfter, studentAccount, tableOf, uidOf, unknownDistrictCasesAsShipped, unknownDistrictCasesNotRefused } from './helpers/wrappedFunctionsProof.mjs';

// "Exactly as before" is the module before R2: R2's two switches (issueDistrictClaim, requestDistrictFromAccount)
// stood in as off for every test here, whatever ships. Each case is also run once more, wrapped, with them as
// shipped; the last test pins what that changes (wrappedFunctionsProof.mjs AS_SHIPPED_DIFFERENCES).
let restoreR2Switches = () => {};
before(() => { restoreR2Switches = standInR2SwitchesOff(); });
after(() => { restoreR2Switches(); });

const require = createRequire(import.meta.url);
// The words a student whose class names no district is refused with (functions/lib/districtRequest.js studentRecordFromClass).
const { STUDENT_CLASS_HAS_NO_DISTRICT } = require('../../functions/lib/districtRequest.js');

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

/** Sign-in account calls with the district label added to every claims written or token minted (R2's issueDistrictClaim). */
const withDistrictLabel = (calls) => calls.map((call) => {
  const [method, uid, claims, ...rest] = call;
  const labelled = ['setCustomUserClaims', 'createCustomToken'].includes(method) && claims && Object.keys(claims).length;
  return labelled ? [method, uid, { ...claims, [DISTRICT_FIELD]: CURRENT }, ...rest] : call;
});

/*
 * Every other callable of this module run for the student signed in with no label (STUDENTS, above): with the class
 * here naming no district, the wrapper's own read of their roster row is refused in the class's words before the
 * handler runs (studentRecordFromClass, through withCallerDistrict: audit four). Before, each was refused for the
 * caller's role. Pinned by name.
 */
const STUDENT_REFUSED_AT_THE_WRAPPER = Object.freeze([
    'resetStudentPasscode the student, the student, signed in',
    'resetStudentPasscode no student, the student, signed in',
    'unlinkStudentAccount the student, the student, signed in',
    'unlinkStudentAccount no student, the student, signed in',
    'issueClassJoinCode the class, the student, signed in',
    'issueClassJoinCode a missing class, the student, signed in',
    'listClassJoinCodes codes, the student, signed in',
    'listSignInAccess access, the student, signed in',
    'createStudentAccount a new student, the student, signed in',
    'createStudentAccount no student, the student, signed in',
    'assignStudentToTeacher the student, the student, signed in',
    'assignStudentToTeacher no student, the student, signed in',
    'listClasses all, the student, signed in',
    'listClasses one class, the student, signed in',
    'saveClass the class renamed, the student, signed in',
    'saveClass no class, the student, signed in',
    'setClassStatus archive, the student, signed in',
    'setClassStatus an unknown action, the student, signed in',
    'migrateClassesFromPeriods a dry run, the student, signed in',
    'backfillRecordAuthorization a dry run, the student, signed in',
    'migrateAssignmentPrivacy a dry run, the student, signed in',
    'setAssignmentReadScope scoped, the student, signed in',
    'setAssignmentReadScope nothing chosen, the student, signed in',
    'setStudentAssignmentControls a late due date, the student, signed in',
    'setStudentAssignmentControls no change, the student, signed in',
    'migrateStudentAssignmentOverrides a dry run, the student, signed in',
    'migrateStudentAssignmentOverrides no mode, the student, signed in',
    'setAssignmentOverrideStorage status, the student, signed in',
    'setAssignmentOverrideStorage an unknown action, the student, signed in',
    'setStudentClass out of a class, the student, signed in',
    'setStudentClass no student, the student, signed in',
    'setStudentAccountStatus deactivate, the student, signed in',
    'setStudentAccountStatus no student, the student, signed in',
    'setTeacherAccess turn off, the student, signed in',
    'setTeacherAccess no email, the student, signed in',
    'setAssignmentRepairerAccess give it, the student, signed in',
    'setAssignmentRepairerAccess no email, the student, signed in',
    'listAdminAuditLog recent, the student, signed in',
    'resetPreproductionTestData a dry run, the student, signed in',
    'resetPreproductionTestData unconfirmed, the student, signed in',
    'lockPreproductionResetForProduction unconfirmed, the student, signed in',
    'permanentlyDeleteStudent unconfirmed, the student, signed in',
    'setStudentSisId a district ID, the student, signed in',
    'setStudentSisId no student, the student, signed in',
    'setStudentName a new name, the student, signed in',
    'setStudentName no student, the student, signed in',
    'combineStudentAccounts a dry run, the student, signed in',
    'combineStudentAccounts nothing named, the student, signed in',
]);

test('accountsFunctions as shipped (R2 on), one district: every case above answers the same for the same callers, the district label added', async () => {
  // Every case above was also run wrapped with R2's switches as shipped, on the same database, and compared with
  // its wrapped run as before (wrappedFunctionsProof.mjs compareCase). What differs is pinned here, each with what
  // it does now; every other case is the same.
  assert.deepEqual(Object.fromEntries(AS_SHIPPED_DIFFERENCES), {
    ...Object.fromEntries(STUDENT_REFUSED_AT_THE_WRAPPER.map((where) => [where, ['answer']])),
    // A student's district is their class's (the lead's ruling on R2, studentRecordFromClass), and the class here
    // carries none (it is stamped below): every PIN sign-in of this student, whoever calls it, is now refused, and
    // a signed-in student with no label is a request in no district.
    'studentSignIn first time, with the class code, no sign-in': ['answer', 'database', 'sign-in accounts', 'touches'],
    'studentSignIn first time, with the class code, student': ['answer', 'database', 'sign-in accounts', 'touches'],
    'studentSignIn first time, with the class code, student, unknown district': ['answer', 'touches'],
    'studentSignIn first time, with the class code, teacher': ['answer', 'database', 'sign-in accounts', 'touches'],
    'studentSignIn first time, with the class code, teacher, unknown district': ['answer', 'touches'],
    'studentSignIn first time, with the class code, teacher, this district': ['answer', 'database', 'sign-in accounts', 'touches'],
    'studentSignIn first time, with the class code, another teacher': ['answer', 'database', 'sign-in accounts', 'touches'],
    'studentSignIn first time, with the class code, root administrator': ['answer', 'database', 'sign-in accounts', 'touches'],
    'studentSignIn first time, with the class code, root administrator, unknown district': ['answer', 'touches'],
    'studentSignIn first time, with the class code, the student, signed in': ['answer', 'database', 'sign-in accounts', 'requests', 'touches'],
    'studentSignIn first time, with the class code, the student, unknown district': ['answer', 'touches'],
    'studentSignIn first time, a wrong class code, no sign-in': ['answer', 'database', 'touches'],
    'studentSignIn first time, a wrong class code, student': ['answer', 'database', 'touches'],
    'studentSignIn first time, a wrong class code, student, unknown district': ['answer', 'touches'],
    'studentSignIn first time, a wrong class code, teacher': ['answer', 'database', 'touches'],
    'studentSignIn first time, a wrong class code, teacher, unknown district': ['answer', 'touches'],
    'studentSignIn first time, a wrong class code, teacher, this district': ['answer', 'database', 'touches'],
    'studentSignIn first time, a wrong class code, another teacher': ['answer', 'database', 'touches'],
    'studentSignIn first time, a wrong class code, root administrator': ['answer', 'database', 'touches'],
    'studentSignIn first time, a wrong class code, root administrator, unknown district': ['answer', 'touches'],
    'studentSignIn first time, a wrong class code, the student, signed in': ['answer', 'database', 'requests', 'touches'],
    'studentSignIn first time, a wrong class code, the student, unknown district': ['answer', 'touches'],
    'studentSignIn again, with the PIN, no sign-in': ['answer', 'sign-in accounts', 'touches'],
    'studentSignIn again, with the PIN, student': ['answer', 'sign-in accounts', 'touches'],
    'studentSignIn again, with the PIN, student, unknown district': ['answer'],
    'studentSignIn again, with the PIN, teacher': ['answer', 'sign-in accounts', 'touches'],
    'studentSignIn again, with the PIN, teacher, unknown district': ['answer'],
    'studentSignIn again, with the PIN, teacher, this district': ['answer', 'sign-in accounts', 'touches'],
    'studentSignIn again, with the PIN, another teacher': ['answer', 'sign-in accounts', 'touches'],
    'studentSignIn again, with the PIN, root administrator': ['answer', 'sign-in accounts', 'touches'],
    'studentSignIn again, with the PIN, root administrator, unknown district': ['answer'],
    'studentSignIn again, with the PIN, the student, signed in': ['answer', 'sign-in accounts', 'requests', 'touches'],
    'studentSignIn again, with the PIN, the student, unknown district': ['answer'],
    'studentSignIn again, a wrong PIN, no sign-in': ['answer', 'database', 'touches'],
    'studentSignIn again, a wrong PIN, student': ['answer', 'database', 'touches'],
    'studentSignIn again, a wrong PIN, student, unknown district': ['answer'],
    'studentSignIn again, a wrong PIN, teacher': ['answer', 'database', 'touches'],
    'studentSignIn again, a wrong PIN, teacher, unknown district': ['answer'],
    'studentSignIn again, a wrong PIN, teacher, this district': ['answer', 'database', 'touches'],
    'studentSignIn again, a wrong PIN, another teacher': ['answer', 'database', 'touches'],
    'studentSignIn again, a wrong PIN, root administrator': ['answer', 'database', 'touches'],
    'studentSignIn again, a wrong PIN, root administrator, unknown district': ['answer'],
    'studentSignIn again, a wrong PIN, the student, signed in': ['answer', 'database', 'requests', 'touches'],
    'studentSignIn again, a wrong PIN, the student, unknown district': ['answer'],
    'studentSignIn no student ID, the student, signed in': ['answer', 'requests'],
    'resolveSignedInRole resolve, student': ['requests'],
    'resolveSignedInRole resolve, teacher': ['sign-in accounts', 'touches'],
    'resolveSignedInRole resolve, root administrator': ['sign-in accounts', 'touches'],
    'resolveSignedInRole resolve, the student, signed in': ['answer', 'requests', 'touches'],
    'resolveSignedInRole, the teacher': ['sign-in accounts', 'requests'],
    // The sign-in list, the class codes and the administrators' log ask by the caller's district as listClasses does
    // (Q40): the records here carry none, and a caller whose label is unknown is refused.
    'listSignInAccess access, teacher': ['answer'],
    'listSignInAccess access, teacher, this district': ['answer'],
    'listSignInAccess access, teacher, unknown district': ['answer', 'touches'],
    'listSignInAccess access, root administrator': ['answer'],
    'listSignInAccess access, root administrator, unknown district': ['answer', 'touches'],
    'listClassJoinCodes codes, teacher, unknown district': ['answer', 'touches'],
    'listClassJoinCodes codes, root administrator, unknown district': ['answer', 'touches'],
    'listAdminAuditLog recent, root administrator, unknown district': ['answer', 'requests', 'touches'],
    'listClasses all, teacher': ['answer'],
    'listClasses all, teacher, unknown district': ['answer', 'touches'],
    'listClasses all, teacher, this district': ['answer'],
    'listClasses all, another teacher': ['answer'],
    'listClasses all, root administrator': ['answer'],
    'listClasses all, root administrator, unknown district': ['answer', 'touches'],
    'listClasses one class, teacher': ['answer'],
    'listClasses one class, teacher, unknown district': ['answer', 'touches'],
    'listClasses one class, teacher, this district': ['answer'],
    'listClasses one class, another teacher': ['answer'],
    'listClasses one class, root administrator': ['answer'],
    'listClasses one class, root administrator, unknown district': ['answer', 'touches'],
    // #839 (refuseUnissuedDistrict, accountsFunctions.js, right after requireRootAdmin): with request districts on, a
    // district the platform never issued is refused up front, before anything is read, written or logged. The dry
    // run that recorded its run before is refused there, with no log line (before #839 it failed later, at the
    // stamp, as "could not be saved", and logged it); the run refused for its mode before is refused there first.
    'migrateStudentAssignmentOverrides a dry run, root administrator, unknown district': ['answer', 'requests'],
    'migrateStudentAssignmentOverrides no mode, root administrator, unknown district': ['answer', 'database', 'requests', 'touches'],
    'absorbSharedStudentControls, the backfill stamps it (another district)': ['log', 'requests'],
    'absorbSharedStudentControls, the backfill stamps it (another district) (observed)': ['log', 'requests'],
  });
  const differing = [...AS_SHIPPED_DIFFERENCES.keys()];

  // The student's sign-in, as shipped, with the class carrying no district (R2's precondition is every class stamped,
  // readiness lines 3, 12 and 14): refused for every caller, in the class's words, before anything is written or any
  // sign-in account is touched. It reads the student's roster record first (studentAliases, the roster, grades/<id>:
  // three reads on a first sign-in, two with the PIN), then the class through the district's own anchor reader (not
  // counted: it is the district machinery's read, outside the handler), and stops there.
  // (Before the ruling: the same answers as before, the district label added, the roster row naming none.)
  const signIns = differing.filter((where) => where.startsWith('studentSignIn ') && !where.startsWith('studentSignIn no student ID'));
  assert.equal(signIns.length, 44);
  signIns.forEach((where) => {
    const { shipped } = AS_SHIPPED_RUNS.get(where);
    assert.deepEqual(shipped.outcome.failed && [shipped.outcome.failed.code, shipped.outcome.failed.message], ['permission-denied', STUDENT_CLASS_HAS_NO_DISTRICT], where);
    assert.equal(shipped.wrote, false, where);
    assert.deepEqual(shipped.auth.calls, [], where);
    // The student signed in with no label is refused by the wrapper, before the handler reads anything (audit four).
    const reads = where.endsWith(', the student, signed in') ? 0 : (where.startsWith('studentSignIn first time') ? 3 : 2);
    assert.deepEqual(shipped.touched, { reads, writes: 0, auth: 0, network: 0 }, where);
  });
  // The student signed in with no label: their own roster row decides their request's district, as its class says;
  // the class names none, so the wrapper refuses the request in the class's words before the handler runs (audit
  // four: the refusal reaches the caller as it is), whatever the callable.
  ['resolveSignedInRole resolve, the student, signed in', 'studentSignIn no student ID, the student, signed in', ...STUDENT_REFUSED_AT_THE_WRAPPER].forEach((where) => {
    const { before, shipped } = AS_SHIPPED_RUNS.get(where);
    assert.deepEqual([shipped.outcome.failed?.code, shipped.outcome.failed?.message], ['permission-denied', STUDENT_CLASS_HAS_NO_DISTRICT], where);
    assert.equal(shipped.wrote, false, where);
    assert.deepEqual(shipped.requests, [], `${where}: the handler never ran`);
    assert.deepEqual(shipped.auth.calls, [], where);
    if (where.startsWith('resolveSignedInRole') || where.startsWith('studentSignIn')) return;
    assert.ok(before.outcome.failed, `${where}: refused before too, for the caller's role`);
    assert.deepEqual(shipped.touched, before.touched, `${where}: it touched nothing, as before`);
  });

  // The class stamped with the current district, as the backfill leaves it: the student's sign-in answers as before,
  // for the same callers, with the district label (the class's), as R2 shipped before the ruling: the same token and
  // claims with the label, and the roster record's reads first.
  const stampedClass = { ...BASE, 'classes/c1': { ...BASE['classes/c1'], [DISTRICT_FIELD]: CURRENT } };
  const issuedStamped = await stateAfter(ACCOUNTS, 'issueClassJoinCode', { data: { classId: 'c1' }, auth: CALLERS.teacher }, stampedClass);
  const stampedCode = issuedStamped.outcome.answered.code;
  const firstStamped = await stateAfter(ACCOUNTS, 'studentSignIn', { data: { studentId: STUDENT_ID, classCode: stampedCode, passcode: '4826' } }, issuedStamped.seed);
  const beforeRun = (name, request, options) => runOnce(modulesOf(ACCOUNTS).wrapped, name, request, { dump: (db) => db.dump(), nowMs: NOW, users: USERS, ...options });
  for (const [label, data, seed, moreReads] of [
    ['first time, with the class code', { studentId: STUDENT_ID, classCode: stampedCode, passcode: '4826' }, issuedStamped.seed, 3],
    ['again, with the PIN', { studentId: STUDENT_ID, passcode: '4826' }, firstStamped.seed, 2],
    ['again, a wrong PIN', { studentId: STUDENT_ID, passcode: '9999' }, firstStamped.seed, 2],
  ]) {
    for (const auth of [null, CALLERS.teacher, STUDENTS['the student, signed in']]) {
      const request = { data, ...(auth ? { auth } : {}), rawRequest: { headers: {} } };
      // eslint-disable-next-line no-await-in-loop
      const before = await beforeRun('studentSignIn', request, { makeDb: at(seed) });
      // eslint-disable-next-line no-await-in-loop
      const shipped = await runAsShipped(ACCOUNTS, 'studentSignIn', request, { makeDb: at(seed) });
      const where = `${label}, ${auth ? auth.uid : 'no sign-in'}, the class stamped`;
      assert.deepEqual(shipped.auth.calls, withDistrictLabel(before.auth.calls), where);
      if (before.outcome.answered) {
        const claims = { role: 'student', studentId: STUDENT_ID, [DISTRICT_FIELD]: CURRENT };
        assert.deepEqual(shipped.outcome.answered, { ...before.outcome.answered, token: `custom-token:student:${STUDENT_ID}:${JSON.stringify(claims)}` }, where);
      } else {
        assert.ok(before.outcome.failed, where);
        assert.deepEqual(shipped.outcome, before.outcome, where);
      }
      assert.equal(label.includes('wrong') || Boolean(shipped.outcome.answered), true, `${where}: the right PIN signs in`);
      assert.deepEqual(shipped.touched, { ...before.touched, reads: before.touched.reads + moreReads }, where);
      assert.deepEqual(shipped.after, before.after, `${where}: the same database after`);
    }
    // A caller whose sign-in names a district the platform does not have: refused as before, writing nothing.
    const request = { data, auth: CALLERS['teacher, unknown district'], rawRequest: { headers: {} } };
    // eslint-disable-next-line no-await-in-loop
    const before = await beforeRun('studentSignIn', request, { makeDb: at(seed) });
    // eslint-disable-next-line no-await-in-loop
    const shipped = await runAsShipped(ACCOUNTS, 'studentSignIn', request, { makeDb: at(seed) });
    assert.equal(shipped.outcome.failed?.message, NOT_IN_A_DISTRICT, `${label}, unknown district, the class stamped`);
    assert.deepEqual([shipped.outcome, shipped.wrote], [before.outcome, false], `${label}, unknown district, the class stamped`);
  }

  // A teacher's (or the root administrator's) resolve: the same answer; their claims are now written, with the
  // district label (the token they signed in with has none). A sign-in whose record cannot be found from it (a
  // student's Google account, a teacher's first Google sign-in) awaits its district until the staff record or
  // roster row settles it (KG14).
  ['resolveSignedInRole resolve, teacher', 'resolveSignedInRole resolve, root administrator', 'resolveSignedInRole, the teacher'].forEach((where) => {
    const { before, shipped } = AS_SHIPPED_RUNS.get(where);
    assert.deepEqual(shipped.outcome, before.outcome, where);
    const written = shipped.auth.calls.filter(([method]) => method === 'setCustomUserClaims');
    assert.equal(written.length, 1, where);
    assert.equal(written[0][2][DISTRICT_FIELD], CURRENT, where);
  });
  ['resolveSignedInRole resolve, student', 'resolveSignedInRole, the teacher'].forEach((where) => {
    assert.deepEqual(new Set(AS_SHIPPED_RUNS.get(where).shipped.requests.map((seen) => seen?.awaitingDistrict)), new Set([true]), where);
  });

  // The class list, as shipped, is scoped to the request's district by a where on `district`
  // (tests/platform/listClassesInCallerDistrict.test.mjs): the class here carries no district, so it is not listed.
  // By the time R2 is on the backfill has stamped every class (readiness line 3); stamped, it is listed, as before.
  const lists = differing.filter((where) => where.startsWith('listClasses ') && !isUnknownDistrictCase(where) && !STUDENT_REFUSED_AT_THE_WRAPPER.includes(where));
  assert.equal(lists.length, 8);
  lists.forEach((where) => assert.deepEqual(AS_SHIPPED_RUNS.get(where).shipped.outcome, { answered: { classes: [] } }, where));
  const listed = async (run, seed) => (await run('listClasses', { data: {}, auth: CALLERS.teacher, rawRequest: { headers: {} } }, { makeDb: at(seed) })).outcome;
  const stamped = { ...BASE, 'classes/c1': { ...BASE['classes/c1'], [DISTRICT_FIELD]: CURRENT } };
  const listedBefore = await listed((name, request, options) => runOnce(modulesOf(ACCOUNTS).wrapped, name, request, { dump: (db) => db.dump(), nowMs: NOW, users: USERS, ...options }), stamped);
  const listedNow = await listed((name, request, options) => runAsShipped(ACCOUNTS, name, request, options), stamped);
  assert.deepEqual(listedNow, listedBefore, 'a stamped class: listed as before');
  assert.deepEqual(listedNow.answered.classes.map(({ classId }) => classId), ['c1']);

  // The sign-in list, the class codes and the administrators' log, the same way: every record stamped, each answers
  // as before; the records here carry none, so every student is still listed, and no class (a class list is asked by district).
  const accessLists = differing.filter((where) => /^(listSignInAccess|listClassJoinCodes|listAdminAuditLog) /.test(where) && !STUDENT_REFUSED_AT_THE_WRAPPER.includes(where));
  assert.equal(accessLists.length, 8);
  accessLists.filter(isUnknownDistrictCase).forEach((where) => assert.equal(unknownDistrictCasesAsShipped()[where], REFUSED_WROTE_NOTHING, where));
  accessLists.filter((where) => !isUnknownDistrictCase(where)).forEach((where) => {
    const { shipped, before } = AS_SHIPPED_RUNS.get(where);
    assert.deepEqual(shipped.outcome.answered, { ...before.outcome.answered, classes: [] }, where);
  });
  const allStamped = Object.fromEntries(Object.entries(BASE).map(([docPath, data]) => [docPath, { ...data, [DISTRICT_FIELD]: CURRENT }]));
  for (const [name, auth] of [['listSignInAccess', CALLERS.teacher], ['listSignInAccess', CALLERS['root administrator']], ['listClassJoinCodes', CALLERS.teacher], ['listAdminAuditLog', CALLERS['root administrator']]]) {
    const request = { data: {}, auth, rawRequest: { headers: {} } };
    // eslint-disable-next-line no-await-in-loop
    const [before, now] = [await beforeRun(name, request, { makeDb: at(allStamped) }), await runAsShipped(ACCOUNTS, name, request, { makeDb: at(allStamped) })];
    assert.ok(before.outcome.answered, `${name} answers`);
    assert.deepEqual(now.outcome, before.outcome, `${name}, every record stamped: as before`);
  }

  // A caller with a district the platform does not have: the class list is now refused with the district's
  // refusal, writing nothing (before, it listed every class). The root administrator's migration is refused with
  // the district's refusal up front (#839, refuseUnissuedDistrict), reading, recording and logging nothing: the one
  // that answered and recorded its run before, and the one refused for its mode before.
  // A student's sign-in for such a caller is refused, writing nothing, as before; with this class (no district) the
  // class's refusal comes first (with the class stamped, below, it is the district's refusal as before).
  const classRefusals = Object.fromEntries(signIns.filter(isUnknownDistrictCase).map((where) => [where, `${STUDENT_CLASS_HAS_NO_DISTRICT} Wrote nothing.`]));
  assert.equal(Object.keys(classRefusals).length, 16);
  assert.deepEqual(unknownDistrictCasesNotRefused(), classRefusals);
  ['migrateStudentAssignmentOverrides a dry run, root administrator, unknown district', 'migrateStudentAssignmentOverrides no mode, root administrator, unknown district'].forEach((where) => {
    assert.deepEqual(asShippedSummaryOf(where), { answer: NOT_IN_A_DISTRICT, wrote: false, logged: [], districts: [] }, where);
    assert.equal(AS_SHIPPED_RUNS.get(where).shipped.outcome.failed.code, 'permission-denied', where);
    assert.deepEqual(AS_SHIPPED_RUNS.get(where).shipped.touched, { reads: 0, writes: 0, auth: 0, network: 0 }, `${where}: nothing read or written`);
  });
  assert.deepEqual(Object.values(Object.fromEntries(differing.filter((where) => where.startsWith('listClasses ') && isUnknownDistrictCase(where)).map((where) => [where, unknownDistrictCasesAsShipped()[where]]))), Array(4).fill(REFUSED_WROTE_NOTHING));
  // The shared-controls trigger on an assignment stamped with a district the platform does not have: refused, logged.
  ['absorbSharedStudentControls, the backfill stamps it (another district)', 'absorbSharedStudentControls, the backfill stamps it (another district) (observed)'].forEach((where) => {
    assert.deepEqual(asShippedSummaryOf(where), {
      answer: 'answered',
      wrote: false,
      logged: [['error', 'absorbSharedStudentControls: the record names "north-district", which is not a known active district; the trigger did not run.']],
      // The refusal is logged by the wrapper, outside any request: the handler never runs.
      districts: [null],
    }, where);
  });
  // Nothing else differs.
  assert.equal(signIns.length + 2 + STUDENT_REFUSED_AT_THE_WRAPPER.length + 4 + accessLists.length + lists.length + 4 + 2 + 2, AS_SHIPPED_DIFFERENCES.size);
});
