// AN ADMINISTRATOR WITH NO DISTRICT IS REFUSED BEFORE ANYTHING IS WRITTEN, ONCE claimRequired IS ON AND A SECOND
// DISTRICT IS KNOWN. While one district is known they are that district's, and do the work.
//
// THE FAULT THIS PINS (found cutting release R5, 2026-12-20). Six root-administrator callables write
// before their first stamp: setStudentAccountStatus ends the student's sessions and disables their linked
// accounts, then stamps the roster row; resetPreproductionTestData deletes, then stamps its audit line;
// permanentlyDeleteStudent marks and deletes, then stamps; setClassStatus deletes the class, then stamps its
// audit line; setTeacherAccess and setAssignmentRepairerAccess change the teacher's sign-in account, then
// stamp the staff record. With claimRequired on, a stamp refuses a caller whose sign-in carries no district
// label and whose own record names none. So such an administrator was refused with part of the work done
// and left: sessions ended with the roster row still active, a class or test data deleted with no audit
// line, a teacher's account disabled with the staff record still active. Each now asks first
// (refuseUnissuedDistrict with onlyWhenClaimRequired, functions/lib/districtStamp.js).
//
// With claimRequired off nothing is asked, and every call is as before, including the one case that is
// left as it is: a sign-in whose label names a district the platform does not have (no sign-in the platform
// issues is one) is still refused only at the stamp.
//
// Every switch is stood in by name, so this file says the same thing whichever switches are on as shipped.

import test from 'node:test';
import assert from 'node:assert/strict';

import { SECOND_DISTRICT_ACTIVE } from './helpers/knownDistricts.mjs';

import { DISTRICT_FIELD, standInDistrictTenancyForTest } from '../../functions/shared/districtTenancy.mjs';
import { documentDb, runOnce } from './helpers/wrappedFunctionsHarness.mjs';
import { CALLERS, CURRENT, TEACHER, UNKNOWN, modulesOf, uidOf } from './helpers/wrappedFunctionsProof.mjs';

const NOW = Date.parse('2026-12-04T15:00:00.000Z');
const STUDENT_ID = '1500101';
const USERS = {
  [`student:${STUDENT_ID}`]: { customClaims: { role: 'student', studentId: STUDENT_ID } },
  'student:1500102': {},
  [uidOf('root administrator')]: { email: CALLERS['root administrator'].token.email },
  [uidOf('teacher')]: { email: TEACHER, customClaims: { role: 'teacher' } },
};
const ACCOUNTS = { file: 'accountsFunctions.js', nowMs: NOW, fresh: true, users: USERS };
const SEED = Object.freeze({
  'classes/c1': { name: 'Period 1', period: '1', teacherOfRecord: TEACHER, course: 'algebra1', [DISTRICT_FIELD]: CURRENT },
  [`grades/${STUDENT_ID}`]: { classId: 'c1', classPeriod: '1', firstName: 'Ada', lastName: 'Lovelace', assignedTeacherEmail: TEACHER, sisStudentId: STUDENT_ID, [DISTRICT_FIELD]: CURRENT },
  'grades/1500102': { classId: 'c1', classPeriod: '1', firstName: 'Bo', lastName: 'Byron', assignedTeacherEmail: TEACHER, sisStudentId: '1500102', [DISTRICT_FIELD]: CURRENT },
  [`teacherDirectory/${TEACHER}`]: { email: TEACHER, active: true, uid: uidOf('teacher'), [DISTRICT_FIELD]: CURRENT },
  // A class nobody is in, and a teacher who is no longer active.
  'classes/c9': { name: 'Period 9', period: '9', teacherOfRecord: TEACHER, course: 'algebra1', [DISTRICT_FIELD]: CURRENT },
  'teacherDirectory/gone@example.com': { email: 'gone@example.com', active: false, [DISTRICT_FIELD]: CURRENT },
});

const ALL_OFF = { stampNewWrites: false, dualWriteDistrictSettings: false, issueDistrictClaim: false, requestDistrictFromAccount: false, claimRequired: false };
const EARLIER = { stampNewWrites: true, dualWriteDistrictSettings: true, issueDistrictClaim: true, requestDistrictFromAccount: true };
const R1_AND_R2 = { ...EARLIER, claimRequired: false };
const WITH_R5 = { ...EARLIER, claimRequired: true };

// The root administrator as signed in today (no district label; this database holds no staff record of theirs),
// with this district's label, and with a label naming a district the platform does not have.
const ROOT = CALLERS['root administrator'];
const ROOT_LABELLED = { ...ROOT, token: { ...ROOT.token, [DISTRICT_FIELD]: CURRENT } };
const ROOT_UNKNOWN = CALLERS['root administrator, unknown district'];
assert.equal(ROOT.token[DISTRICT_FIELD], undefined);
assert.equal(ROOT_UNKNOWN.token[DISTRICT_FIELD], UNKNOWN);

const CALLS = Object.freeze({
  setStudentAccountStatus: { studentId: STUDENT_ID, active: false },
  resetPreproductionTestData: { confirmation: 'RESET TEST DATA' },
  permanentlyDeleteStudent: { studentId: '1500102', confirmation: 'DELETE 1500102' },
  setClassStatus: { classId: 'c9', action: 'delete' },
  setTeacherAccess: { email: TEACHER, active: false },
  setAssignmentRepairerAccess: { email: TEACHER, enabled: true },
});
const NO_DISTRICT = 'permission-denied: This account is not assigned to a district.';

// `beside`: records kept beside SEED. SECOND_DISTRICT_ACTIVE makes a second district known.
const call = async (switches, name, auth, data = CALLS[name], beside = {}) => {
  const seed = { ...SEED, ...beside };
  const restore = standInDistrictTenancyForTest(switches);
  try {
    const before = JSON.stringify(documentDb(seed).dump());
    const ran = await runOnce(modulesOf(ACCOUNTS).wrapped, name, { data, auth, rawRequest: { headers: {} } }, {
      makeDb: () => documentDb(seed), dump: (db) => db.dump(), nowMs: NOW, users: USERS,
    });
    return {
      answer: ran.outcome.failed ? `${ran.outcome.failed.code}: ${ran.outcome.failed.message}` : 'answered',
      databaseChanged: JSON.stringify(ran.after) !== before,
      accountWrites: ran.auth.calls.filter(([method]) => !/^(get|list)/.test(method)).map(([method]) => method),
      writes: ran.touched.writes,
    };
  } finally {
    restore();
  }
};
const wroteSomething = (ran) => ran.databaseChanged || ran.accountWrites.length > 0;

for (const name of Object.keys(CALLS)) {
  test(`${name}: with claimRequired on, an administrator with no district is refused before anything is written once a second district is known`, async () => {
    const ran = await call(WITH_R5, name, ROOT, CALLS[name], SECOND_DISTRICT_ACTIVE);
    assert.equal(ran.answer, NO_DISTRICT);
    assert.deepEqual({ databaseChanged: ran.databaseChanged, accountWrites: ran.accountWrites, writes: ran.writes }, { databaseChanged: false, accountWrites: [], writes: 0 });
  });

  test(`${name}: with claimRequired on, while one district is known, an administrator with no district does the work`, async () => {
    const ran = await call(WITH_R5, name, ROOT);
    assert.equal(ran.answer, 'answered');
    assert.ok(wroteSomething(ran), 'the work is done');
  });

  test(`${name}: an administrator of this district does the work, claimRequired on or off; and with it off, so does one with no label`, async () => {
    for (const [label, switches, auth] of [
      ['every switch off', ALL_OFF, ROOT],
      ['R1 and R2 on', R1_AND_R2, ROOT],
      ['claimRequired on, this district\'s label', WITH_R5, ROOT_LABELLED],
    ]) {
      const ran = await call(switches, name, auth);
      assert.equal(ran.answer, 'answered', label);
      assert.ok(wroteSomething(ran), `${label}: the work is done`);
    }
  });

  test(`${name}: the callable's own refusals still come first, in their own words, for an administrator with no district`, async () => {
    const OWN = {
      setStudentAccountStatus: [{ studentId: '1599999', active: false }, 'not-found: That student account is not present in MathMaster.'],
      resetPreproductionTestData: [{ confirmation: 'no' }, 'failed-precondition: Pre-production reset requires the exact confirmation RESET TEST DATA.'],
      permanentlyDeleteStudent: [{ studentId: '1500102', confirmation: 'no' }, 'failed-precondition: Permanent deletion requires the exact confirmation DELETE 1500102.'],
      setClassStatus: [{ classId: 'c1', action: 'delete' }, 'failed-precondition: 2 students are still in this class. Move them to another class first, or archive this one instead — archiving keeps the record and the history.'],
      setTeacherAccess: [{ email: ROOT.token.email, active: false }, 'failed-precondition: The root administrator cannot be revoked or changed from the teacher access list.'],
      setAssignmentRepairerAccess: [{ email: 'gone@example.com', enabled: true }, 'failed-precondition: Assignment Repairer access can only be changed for an active teacher.'],
    };
    const [data, words] = OWN[name];
    for (const switches of [ALL_OFF, R1_AND_R2, WITH_R5]) {
      for (const beside of [{}, SECOND_DISTRICT_ACTIVE]) {
        const ran = await call(switches, name, ROOT, data, beside);
        assert.equal(ran.answer, words);
        assert.equal(wroteSomething(ran), false);
      }
    }
  });

  test(`${name}: left as it is with claimRequired off, a label naming a district the platform does not have is refused only at the stamp`, async () => {
    const before = await call(R1_AND_R2, name, ROOT_UNKNOWN);
    assert.equal(before.answer, NO_DISTRICT);
    assert.ok(wroteSomething(before), 'part of the work is done before the refusal, as it was before this change');
    const required = await call(WITH_R5, name, ROOT_UNKNOWN);
    assert.equal(required.answer, NO_DISTRICT);
    assert.equal(wroteSomething(required), false, 'with claimRequired on, refused before anything is written');
  });
}

test('the dry runs: the reset\'s is answered as before; the deletion\'s is answered while one district is known, and once a second is, refused before its stamp', async () => {
  const reset = { before: await call(R1_AND_R2, 'resetPreproductionTestData', ROOT, { dryRun: true }), after: await call(WITH_R5, 'resetPreproductionTestData', ROOT, { dryRun: true }) };
  assert.equal(reset.before.answer, 'answered');
  assert.deepEqual(reset.after, reset.before);
  assert.equal(wroteSomething(reset.after), false);
  const deletion = { before: await call(R1_AND_R2, 'permanentlyDeleteStudent', ROOT, { studentId: '1500102', dryRun: true }), after: await call(WITH_R5, 'permanentlyDeleteStudent', ROOT, { studentId: '1500102', dryRun: true }) };
  assert.equal(deletion.before.answer, 'answered');
  assert.deepEqual(deletion.after, deletion.before, 'while one district is known');
  const second = await call(WITH_R5, 'permanentlyDeleteStudent', ROOT, { studentId: '1500102', dryRun: true }, SECOND_DISTRICT_ACTIVE);
  assert.equal(second.answer, NO_DISTRICT);
  assert.equal(wroteSomething(second), false);
  assert.equal(second.writes, 0);
});
