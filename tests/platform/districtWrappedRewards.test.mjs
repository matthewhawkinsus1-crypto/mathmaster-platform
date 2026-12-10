// functions/rewardsFunctions.js UNDER THE REQUEST WRAPPER behaves exactly as
// before (functions/lib/districtRequest.js; the lead's standard: the module
// run wrapped and as it was, on the same inputs, for nine callers,
// tests/platform/helpers/wrappedFunctionsProof.mjs). Eighteen callables; the
// five a student calls are also run for a student of the class, as the app
// signs one in (with and without a district the platform does not have).

import test from 'node:test';
import assert from 'node:assert/strict';

import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { documentDb } from './helpers/wrappedFunctionsHarness.mjs';
import { TEACHER, UNKNOWN, proveIdentical, studentAccount, tableOf } from './helpers/wrappedFunctionsProof.mjs';

const NOW = Date.parse('2026-12-04T15:00:00.000Z');
const REWARDS = { file: 'rewardsFunctions.js', nowMs: NOW, fresh: true };
const STUDENTS = {
  'student of the class': studentAccount('u-ada'),
  'student of the class, unknown district': studentAccount('u-ada', { [DISTRICT_FIELD]: UNKNOWN }),
};
const assignment = (extra = {}) => ({
  schemaVersion: 5, title: 'Lines', assignedClassIds: ['c1'], revision: 1,
  dueAt: new Date(NOW - 3_600_000).toISOString(),
  sections: [{ id: 'classwork', role: 'classwork', title: 'Classwork', questions: [{ id: 'q1', type: 'numeric', prompt: '2 + 2', answer: '4' }] }],
  ...extra,
});
/** The teacher's class with one student, an assignment past due, the student's reward balances. */
const rewardsDb = () => documentDb({
  'classes/c1': { name: 'Period 1', period: '1', teacherOfRecord: TEACHER },
  'grades/u-ada': { classId: 'c1', firstName: 'Ada', lastName: 'Lovelace', sisStudentId: '1500101', gradesByAssignment: {} },
  'assignments/a1': assignment(),
});

test('rewardsFunctions: the eighteen callables, wrapped, behave exactly as before', async () => {
  const cases = [
    ['awardClassPoints', { 'a point': { classId: 'c1', studentId: 'u-ada', amount: 1, reasonCode: 'participation', requestId: 'request-1' }, 'no class': {} }],
    ['reverseClassPointAward', { 'a missing award': { transactionId: 'nope', requestId: 'request-2' }, 'nothing named': {} }],
    ['awardRewardGrant', { 'a practice pass': { classId: 'c1', studentId: 'u-ada', rewardCode: 'practicePass', requestId: 'request-4' }, 'nothing named': {} }],
    ['revokeRewardGrant', { 'a missing grant': { grantId: 'nope', reason: 'mistake' }, 'nothing named': {} }],
    ['undoPracticePassRedemption', { 'a missing redemption': { redemptionId: 'nope', reason: 'mistake' }, 'nothing named': {} }],
    ['undoLatePassUse', { 'a missing use': { useId: 'nope', reason: 'mistake' }, 'nothing named': {} }],
    ['allowLatePassAfterSolutions', { 'the assignment': { classId: 'c1', studentId: 'u-ada', assignmentId: 'a1' }, 'nothing named': {} }],
    ['setLatePassClassPolicy', { 'two a week': { classId: 'c1', enabled: true, openAtOnce: 1, perWeek: 2 }, 'nothing named': {} }],
    ['getLatePassClassSummary', { 'the class': { classId: 'c1' }, 'nothing named': {} }],
    ['getStudentRewards', { 'the student': { classId: 'c1', studentId: 'u-ada' }, 'nothing named': {} }],
    ['saveClassRewardCatalog', { 'one reward': { classId: 'c1', items: [{ itemId: 'seat', label: 'Choose your seat for a day', description: 'Sit anywhere for one class period.', cost: 50, active: true, weeklyLimitPerStudent: 1 }], baseRevision: null }, 'a field it does not know': { classId: 'c1', items: [{ id: 'r1', label: 'Pick a seat' }], baseRevision: null } }],
    ['resolveClassRewardRequest', { 'a missing request': { requestDocId: 'nope', resolution: 'fulfilled' }, 'nothing named': {} }],
    ['redeemPracticePass', { 'the assignment': { assignmentId: 'a1', sectionId: 'classwork' }, 'nothing named': {} }],
    ['checkPracticePassUse', { 'the assignment': { assignmentId: 'a1', sectionId: 'classwork' }, 'nothing named': {} }],
    ['checkLatePassUse', { 'the assignment': { assignmentId: 'a1' }, 'nothing named': {} }],
    ['useLatePass', { 'the assignment': { assignmentId: 'a1' }, 'nothing named': {} }],
    ['redeemClassReward', { 'a reward not on the list': { classId: 'c1', itemId: 'r1', requestId: 'request-3' }, 'nothing named': {} }],
    ['syncStudentGrowthRewards', { 'the student': {}, 'a class': { classId: 'c1' } }],
  ];
  // Per input, one letter per caller in the order of CALLERS (no sign-in,
  // student, student unknown district, teacher, teacher unknown district,
  // teacher this district, another teacher, root administrator, root unknown
  // district), then a student of the class and that student with an unknown
  // district. A answered; U unauthenticated; P permission-denied; I
  // invalid-argument; N not-found; F failed-precondition. An unknown district
  // is answered, or refused by the function's own stamp or check, exactly as
  // before.
  const expected = {
    awardClassPoints: { 'a point': 'U P P F P F P A P P P', 'no class': 'U P P I I I I I I P P' },
    reverseClassPointAward: { 'a missing award': 'U P P N P N N N P P P', 'nothing named': 'U P P I I I I I I P P' },
    awardRewardGrant: { 'a practice pass': 'U P P F F F P A A P P', 'nothing named': 'U P P I I I I I I P P' },
    revokeRewardGrant: { 'a missing grant': 'U P P N N N N N N P P', 'nothing named': 'U P P I I I I I I P P' },
    undoPracticePassRedemption: { 'a missing redemption': 'U P P N N N N N N P P', 'nothing named': 'U P P I I I I I I P P' },
    undoLatePassUse: { 'a missing use': 'U P P N N N N N N P P', 'nothing named': 'U P P I I I I I I P P' },
    allowLatePassAfterSolutions: { 'the assignment': 'U P P F F F P A A P P', 'nothing named': 'U P P I I I I I I P P' },
    setLatePassClassPolicy: { 'two a week': 'U P P A A A P A A P P', 'nothing named': 'U P P I I I I I I P P' },
    getLatePassClassSummary: { 'the class': 'U P P A A A P A A P P', 'nothing named': 'U P P I I I I I I P P' },
    getStudentRewards: { 'the student': 'U P P F F F P A A P P', 'nothing named': 'U P P I I I I I I P P' },
    saveClassRewardCatalog: { 'one reward': 'U P P A A A P A A P P', 'a field it does not know': 'U P P I I I I I I P P' },
    resolveClassRewardRequest: { 'a missing request': 'U P P N N N N N N P P', 'nothing named': 'U P P I I I I I I P P' },
    redeemPracticePass: { 'the assignment': 'U P P P P P P P P F F', 'nothing named': 'U P P P P P P P P I I' },
    checkPracticePassUse: { 'the assignment': 'U P P P P P P P P A A', 'nothing named': 'U P P P P P P P P I I' },
    checkLatePassUse: { 'the assignment': 'U P P P P P P P P F F', 'nothing named': 'U P P P P P P P P I I' },
    useLatePass: { 'the assignment': 'U P P P P P P P P F F', 'nothing named': 'U P P P P P P P P I I' },
    redeemClassReward: { 'a reward not on the list': 'U P P P P P P P P I I', 'nothing named': 'U P P P P P P P P I I' },
    syncStudentGrowthRewards: { 'the student': 'U P P P P P P P P A P', 'a class': 'U P P P P P P P P A P' },
  };
  for (const [name, inputs] of cases) {
    // eslint-disable-next-line no-await-in-loop
    assert.deepEqual(tableOf(inputs, await proveIdentical(REWARDS, name, inputs, rewardsDb, { extraCallers: STUDENTS }), STUDENTS), expected[name], name);
  }
});
