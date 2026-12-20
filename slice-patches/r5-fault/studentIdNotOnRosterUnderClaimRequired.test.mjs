// A FAULT IN CODE ON MAIN THAT claimRequired SHOWS (found cutting release R5).
// This test FAILS on main e281c2f33. It is not part of any patch.
//
// To run it, from the repository root:
//   cp slice-patches/r5-fault/studentIdNotOnRosterUnderClaimRequired.test.mjs tests/platform/
//   node --test tests/platform/studentIdNotOnRosterUnderClaimRequired.test.mjs
//   rm tests/platform/studentIdNotOnRosterUnderClaimRequired.test.mjs
//
// What a student sees today, typing a student ID that is NOT on the roster
// (a mistyped ID, or a student their teacher has not added yet):
//   - with no class code: the sign-in screen opens its first-time fields and
//     says "First time here? Enter your class code and choose a PIN."
//     (src/LoginScreen.jsx:100-108 does this on the server's needs-setup answer);
//   - with a class code: "That student ID is not on the MathMaster roster yet.
//     Ask your teacher to add your district student ID before first sign-in."
//
// With claimRequired on (and R1 and R2 on, as R5 assumes), both become
//   "This account is not assigned to a district."
// and the first-time fields never open.
//
// Why: studentSignIn (functions/accountsFunctions.js:465-469) decides the
// request's district from the typed ID's roster record, and for an ID with no
// roster record decides nothing ("the sign-in refuses such an ID itself,
// further on"). But line 483, `const stamp = await districtStampFor(request.auth)`,
// comes before those refusals, and with claimRequired on it refuses a request
// that has no district. The sign-in never gets "further on".
//
// The switches are stood in by name, so this runs on main with every switch
// still off as shipped.

import test from 'node:test';
import assert from 'node:assert/strict';

import { standInDistrictTenancyForTest } from '../../functions/shared/districtTenancy.mjs';
import { documentDb, runOnce } from './helpers/wrappedFunctionsHarness.mjs';
import { CALLERS, TEACHER, modulesOf, stateAfter } from './helpers/wrappedFunctionsProof.mjs';

const NOW = Date.parse('2026-12-04T15:00:00.000Z');
const ON_ROSTER = '1500101';
const NOT_ON_ROSTER = '1599999';
const ACCOUNTS = { file: 'accountsFunctions.js', nowMs: NOW, fresh: true };
const BASE = Object.freeze({
  'classes/c1': { name: 'Period 1', period: '1', teacherOfRecord: TEACHER, course: 'algebra1' },
  [`grades/${ON_ROSTER}`]: { classId: 'c1', classPeriod: '1', firstName: 'Ada', lastName: 'Lovelace', assignedTeacherEmail: TEACHER, sisStudentId: ON_ROSTER },
  [`teacherDirectory/${TEACHER}`]: { email: TEACHER, active: true },
});

// Releases R1 and R2 on, as R5 assumes; then R5's own switch off, and on.
const EARLIER = { stampNewWrites: true, dualWriteDistrictSettings: true, issueDistrictClaim: true, requestDistrictFromAccount: true };
const BEFORE_R5 = { ...EARLIER, claimRequired: false };
const WITH_R5 = { ...EARLIER, claimRequired: true };

const withSwitches = async (switches, run) => {
  const restore = standInDistrictTenancyForTest(switches);
  try { return await run(); } finally { restore(); }
};
const signIn = async (data, seed) => {
  const ran = await runOnce(modulesOf(ACCOUNTS).wrapped, 'studentSignIn', { data, rawRequest: { headers: {} } }, {
    makeDb: () => documentDb(seed), dump: (db) => db.dump(), nowMs: NOW, users: {},
  });
  return ran.outcome.failed ? `${ran.outcome.failed.code}: ${ran.outcome.failed.message}` : 'signed in';
};

test('a student ID that is not on the roster is answered the same with claimRequired on as with it off', async () => {
  // A class code the platform itself issued, before R5.
  const issued = await withSwitches(BEFORE_R5, () => stateAfter(ACCOUNTS, 'issueClassJoinCode', { data: { classId: 'c1' }, auth: CALLERS.teacher }, BASE));
  const classCode = issued.outcome.answered?.code;
  assert.equal(typeof classCode, 'string');
  const tries = {
    'no class code': { studentId: NOT_ON_ROSTER, passcode: '4826' },
    'with the class code': { studentId: NOT_ON_ROSTER, classCode, passcode: '4826' },
  };
  const answers = async (switches) => withSwitches(switches, async () => Object.fromEntries(await Promise.all(
    Object.entries(tries).map(async ([label, data]) => [label, await signIn(data, issued.seed)]),
  )));
  const before = await answers(BEFORE_R5);
  assert.deepEqual(before, {
    'no class code': 'failed-precondition: First time here? Enter your class code and choose a PIN.',
    'with the class code': 'failed-precondition: That student ID is not on the MathMaster roster yet. Ask your teacher to add your district student ID before first sign-in.',
  }, 'what a student sees today (claimRequired off)');
  assert.deepEqual(await answers(WITH_R5), before, 'and with claimRequired on');
});
