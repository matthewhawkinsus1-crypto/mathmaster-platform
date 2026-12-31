// functions/rewardsFunctions.js UNDER THE REQUEST WRAPPER behaves exactly as
// before (functions/lib/districtRequest.js; the lead's standard: the module
// run wrapped and as it was, on the same inputs, for nine callers,
// tests/platform/helpers/wrappedFunctionsProof.mjs). Eighteen callables; the
// five a student calls are also run for a student of the class, as the app
// signs one in (with and without a district the platform does not have).

import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { documentDb } from './helpers/wrappedFunctionsHarness.mjs';
import { OWN_SETTINGS_RUNS, AS_SHIPPED_DIFFERENCES, asShippedWithClassUnstamped, CALLERS, CURRENT, NOT_IN_A_DISTRICT, RAN, TEACHER, UNKNOWN, WROTE, callerRequest, compareCase, proveIdentical, standInR2SwitchesOff, stateAfter, studentAccount, tableOf, unknownDistrictCasesAsShipped, unknownDistrictCasesNotRefused } from './helpers/wrappedFunctionsProof.mjs';
// The words a student whose class names no district is refused with (functions/lib/districtRequest.js studentRecordFromClass).
const { STUDENT_CLASS_HAS_NO_DISTRICT } = createRequire(import.meta.url)('../../functions/lib/districtRequest.js');

// "Exactly as before" is the module before R2: R2's two switches (issueDistrictClaim, requestDistrictFromAccount)
// stood in as off for every test here, whatever ships. Each case is also run once more, wrapped, with them as
// shipped; the last test pins what that changes (wrappedFunctionsProof.mjs AS_SHIPPED_DIFFERENCES).
let restoreR2Switches = () => {};
before(() => { restoreR2Switches = standInR2SwitchesOff(); });
after(() => { restoreR2Switches(); });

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
  // Stamped, as the backfill stamps every class before R2 ships: a student's district is their class's
  // (studentRecordFromClass). The as-shipped test runs a student's case with it unstamped too.
  'classes/c1': { name: 'Period 1', period: '1', teacherOfRecord: TEACHER, [DISTRICT_FIELD]: CURRENT },
  // The roster agrees with the class: the student's stored teacher is its teacher of record, as the server writes it
  // (classModel membershipFieldsFor). A row naming another teacher than its class's gives no district as shipped
  // (studentRecordFromClass; studentDistrictFromClass.test.mjs), so a student of the class here names the class's.
  'grades/u-ada': { classId: 'c1', assignedTeacherEmail: TEACHER, firstName: 'Ada', lastName: 'Lovelace', sisStudentId: '1500101', gradesByAssignment: {} },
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
  // before. (The roster row names its class's teacher, so the teacher's roster checks pass: before option (b) of
  // audit four the row named none, and awardClassPoints, awardRewardGrant, allowLatePassAfterSolutions,
  // getStudentRewards and checkLatePassUse answered F, "out of sync".)
  const expected = {
    awardClassPoints: { 'a point': 'U P P A P A P A P P P', 'no class': 'U P P I I I I I I P P' },
    reverseClassPointAward: { 'a missing award': 'U P P N P N N N P P P', 'nothing named': 'U P P I I I I I I P P' },
    awardRewardGrant: { 'a practice pass': 'U P P A A A P A A P P', 'nothing named': 'U P P I I I I I I P P' },
    revokeRewardGrant: { 'a missing grant': 'U P P N N N N N N P P', 'nothing named': 'U P P I I I I I I P P' },
    undoPracticePassRedemption: { 'a missing redemption': 'U P P N N N N N N P P', 'nothing named': 'U P P I I I I I I P P' },
    undoLatePassUse: { 'a missing use': 'U P P N N N N N N P P', 'nothing named': 'U P P I I I I I I P P' },
    allowLatePassAfterSolutions: { 'the assignment': 'U P P A A A P A A P P', 'nothing named': 'U P P I I I I I I P P' },
    setLatePassClassPolicy: { 'two a week': 'U P P A A A P A A P P', 'nothing named': 'U P P I I I I I I P P' },
    getLatePassClassSummary: { 'the class': 'U P P A A A P A A P P', 'nothing named': 'U P P I I I I I I P P' },
    getStudentRewards: { 'the student': 'U P P A A A P A A P P', 'nothing named': 'U P P I I I I I I P P' },
    saveClassRewardCatalog: { 'one reward': 'U P P A A A P A A P P', 'a field it does not know': 'U P P I I I I I I P P' },
    resolveClassRewardRequest: { 'a missing request': 'U P P N N N N N N P P', 'nothing named': 'U P P I I I I I I P P' },
    redeemPracticePass: { 'the assignment': 'U P P P P P P P P F F', 'nothing named': 'U P P P P P P P P I I' },
    checkPracticePassUse: { 'the assignment': 'U P P P P P P P P A A', 'nothing named': 'U P P P P P P P P I I' },
    checkLatePassUse: { 'the assignment': 'U P P P P P P P P A A', 'nothing named': 'U P P P P P P P P I I' },
    useLatePass: { 'the assignment': 'U P P P P P P P P F F', 'nothing named': 'U P P P P P P P P I I' },
    redeemClassReward: { 'a reward not on the list': 'U P P P P P P P P I I', 'nothing named': 'U P P P P P P P P I I' },
    syncStudentGrowthRewards: { 'the student': 'U P P P P P P P P A P', 'a class': 'U P P P P P P P P A P' },
  };
  for (const [name, inputs] of cases) {
    // eslint-disable-next-line no-await-in-loop
    assert.deepEqual(tableOf(inputs, await proveIdentical(REWARDS, name, inputs, rewardsDb, { extraCallers: STUDENTS }), STUDENTS), expected[name], name);
  }
});

// EVERY WRITER DRIVEN TO A WRITE (the lead, 2026-12-10): a function that only
// ever refuses in its proof could hide a defect its success path reaches. The
// states are built by the platform's own functions, one after another, and
// each writer is then proven, wrapped and as it was, from the state it needs.
const SYNCED = Object.freeze({
  // Stamped, as the backfill stamps every class before R2 ships: a student's district is their class's
  // (studentRecordFromClass). The as-shipped test runs a student's case with it unstamped too.
  'classes/c1': { name: 'Period 1', period: '1', teacherOfRecord: TEACHER, [DISTRICT_FIELD]: CURRENT },
  // The roster agrees with the class: the student's stored teacher is its teacher of record.
  'grades/u-ada': { classId: 'c1', classPeriod: '1', assignedTeacherEmail: TEACHER, firstName: 'Ada', lastName: 'Lovelace', sisStudentId: '1500101', gradesByAssignment: {} },
  'assignments/a1': assignment({
    sections: [
      { id: 'classwork', role: 'classwork', title: 'Classwork', questions: [{ id: 'q1', type: 'numeric', prompt: '2 + 2', answer: '4' }] },
      { id: 'practice', role: 'practice', title: 'Practice', questions: [{ id: 'p1', type: 'numeric', prompt: '3 + 3', answer: '6' }] },
    ],
  }),
});
const ADA = STUDENTS['student of the class'];

test('rewardsFunctions: every writer, driven to a write, wrapped, behaves exactly as before', async () => {
  let seed = SYNCED;
  const step = async (name, auth, data) => {
    const ran = await stateAfter(REWARDS, name, { data, auth }, seed);
    assert.ok(ran.outcome.answered, `${name} answered while building the state: ${JSON.stringify(ran.outcome.failed)}`);
    seed = ran.seed;
    return ran.outcome.answered;
  };
  const prove = async (name, auth, data, from) => {
    const ran = await compareCase(REWARDS, name, { data, auth, rawRequest: { headers: {} } }, () => documentDb(from), callerRequest(name, auth), `${name}, its success path`);
    assert.ok(ran.outcome.answered, `${name} reaches its success path: ${JSON.stringify(ran.outcome.failed)}`);
    return ran;
  };
  // Class Points: five awards (one award is at most 20), then one reversed.
  let award = null;
  for (let index = 1; index <= 5; index += 1) {
    // eslint-disable-next-line no-await-in-loop
    award = await step('awardClassPoints', CALLERS.teacher, { classId: 'c1', studentId: 'u-ada', amount: 20, reasonCode: 'participation', requestId: `award-${index}` });
  }
  const withPoints = seed;
  await prove('reverseClassPointAward', CALLERS.teacher, { transactionId: award.transactionId, requestId: 'reverse-1' }, withPoints);
  // A Practice Pass: awarded, then revoked; awarded again, redeemed, and the redemption undone.
  const grant = await step('awardRewardGrant', CALLERS.teacher, { classId: 'c1', studentId: 'u-ada', rewardCode: 'practicePass', requestId: 'grant-1' });
  await prove('revokeRewardGrant', CALLERS.teacher, { grantId: grant.grantId, reason: 'Given by mistake' }, seed);
  const redeemed = await prove('redeemPracticePass', ADA, { assignmentId: 'a1', sectionId: 'practice' }, seed);
  await step('redeemPracticePass', ADA, { assignmentId: 'a1', sectionId: 'practice' });
  await prove('undoPracticePassRedemption', CALLERS.teacher, { redemptionId: redeemed.outcome.answered.redemptionId, reason: 'Wrong assignment' }, seed);
  // A Late Pass: awarded with an end, the class's policy on, used, and the use undone.
  seed = withPoints;
  await step('awardRewardGrant', CALLERS.teacher, { classId: 'c1', studentId: 'u-ada', rewardCode: 'latePass', expiresInDays: 14, requestId: 'grant-2' });
  await step('setLatePassClassPolicy', CALLERS.teacher, { classId: 'c1', enabled: true, openAtOnce: 1, perWeek: 2 });
  const used = await prove('useLatePass', ADA, { assignmentId: 'a1' }, seed);
  await step('useLatePass', ADA, { assignmentId: 'a1' });
  await prove('undoLatePassUse', CALLERS.teacher, { useId: used.outcome.answered.useId, reason: 'Used by mistake' }, seed);
  // Solutions seen locked the Late Pass; the teacher allows it anyway.
  await prove('allowLatePassAfterSolutions', CALLERS.teacher, { classId: 'c1', studentId: 'u-ada', assignmentId: 'a1' }, { ...SYNCED, 'grades/u-ada/reviewMyWorkOpens/a1': { assignmentId: 'a1', openedAtMs: NOW - 60_000 } });
  // A class reward: the catalog saved, a reward requested with points, the request fulfilled.
  seed = withPoints;
  await step('saveClassRewardCatalog', CALLERS.teacher, { classId: 'c1', items: [{ itemId: 'seat', label: 'Choose your seat for a day', description: 'Sit anywhere for one class period.', cost: 10, active: true, weeklyLimitPerStudent: 1 }], baseRevision: null });
  const requested = await prove('redeemClassReward', ADA, { classId: 'c1', itemId: 'seat', requestId: 'reward-1' }, seed);
  await step('redeemClassReward', ADA, { classId: 'c1', itemId: 'seat', requestId: 'reward-1' });
  await prove('resolveClassRewardRequest', CALLERS.teacher, { requestDocId: requested.outcome.answered.requestDocId, resolution: 'fulfilled' }, seed);
});

test('rewardsFunctions: which functions reached a write in this proof, and why the others do not write', () => {
  // Reads by design: their success path is an answer, which their tables show.
  const READS = ['checkLatePassUse', 'checkPracticePassUse', 'getLatePassClassSummary', 'getStudentRewards'];
  assert.deepEqual([...RAN].filter((name) => !WROTE.has(name)).sort(), READS);
  assert.deepEqual([...WROTE].sort(), [
    'allowLatePassAfterSolutions', 'awardClassPoints', 'awardRewardGrant', 'redeemClassReward', 'redeemPracticePass', 'resolveClassRewardRequest',
    'reverseClassPointAward', 'revokeRewardGrant', 'saveClassRewardCatalog', 'setLatePassClassPolicy', 'syncStudentGrowthRewards', 'undoLatePassUse',
    'undoPracticePassRedemption', 'useLatePass',
  ]);
});

test('rewardsFunctions as shipped (R2 on), one district: every case above answers the same for every caller of the district', async () => {
  // A student is a caller of the district because their class is stamped (as the backfill stamps every class
  // before R2 ships): a student's district is their class's (studentRecordFromClass). With the class unstamped
  // the answer is the same while one district is known (functions/lib/oneKnownDistrict.js); once a second is,
  // the same student is refused, in the class's words, before anything is written.
  assert.deepEqual(await asShippedWithClassUnstamped(REWARDS, 'syncStudentGrowthRewards', {}, STUDENTS['student of the class'], rewardsDb().snapshot(), 'classes/c1'), { oneKnown: { answer: 'answered', wrote: true }, secondKnown: { answer: STUDENT_CLASS_HAS_NO_DISTRICT, wrote: false } });
  // Every case above was also run wrapped with R2's switches as shipped, on the same database, and compared with its
  // wrapped run as before. For every caller of the district (signed in or not, teacher, administrator, student)
  // nothing differs: the same answer, database, log, requests and touches. What differs is only a caller whose sign-
  // in names a district the platform does not have: now refused with the district's refusal, writing nothing (before,
  // refused later by another check, or answered).
  assert.deepEqual(Object.fromEntries(AS_SHIPPED_DIFFERENCES), {
    // 'database': before R2 this teacher's grant is written (the roster agrees with the class), as shipped it is refused.
    'awardRewardGrant a practice pass, teacher, unknown district': ['answer', 'database', 'touches'],
    'awardRewardGrant a practice pass, root administrator, unknown district': ['answer', 'database', 'touches'],
    'revokeRewardGrant a missing grant, teacher, unknown district': ['answer', 'touches'],
    'revokeRewardGrant a missing grant, root administrator, unknown district': ['answer', 'touches'],
    'undoPracticePassRedemption a missing redemption, teacher, unknown district': ['answer', 'touches'],
    'undoPracticePassRedemption a missing redemption, root administrator, unknown district': ['answer', 'touches'],
    'undoLatePassUse a missing use, teacher, unknown district': ['answer', 'touches'],
    'undoLatePassUse a missing use, root administrator, unknown district': ['answer', 'touches'],
    'allowLatePassAfterSolutions the assignment, teacher, unknown district': ['answer', 'touches'],
    'allowLatePassAfterSolutions the assignment, root administrator, unknown district': ['answer', 'touches'],
    'setLatePassClassPolicy two a week, teacher, unknown district': ['answer', 'database', 'touches'],
    'setLatePassClassPolicy two a week, root administrator, unknown district': ['answer', 'database', 'touches'],
    'saveClassRewardCatalog one reward, teacher, unknown district': ['answer', 'database', 'touches'],
    'saveClassRewardCatalog one reward, root administrator, unknown district': ['answer', 'database', 'touches'],
    'resolveClassRewardRequest a missing request, teacher, unknown district': ['answer', 'touches'],
    'resolveClassRewardRequest a missing request, root administrator, unknown district': ['answer', 'touches'],
    'redeemPracticePass the assignment, student of the class, unknown district': ['answer', 'touches'],
    'checkPracticePassUse the assignment, student of the class, unknown district': ['answer', 'touches'],
    'checkLatePassUse the assignment, student of the class, unknown district': ['answer', 'touches'],
    'useLatePass the assignment, student of the class, unknown district': ['answer', 'touches'],
  });
  assert.deepEqual(unknownDistrictCasesNotRefused(), {}, `each is refused with "${NOT_IN_A_DISTRICT}" and writes nothing`);
  assert.equal(Object.keys(unknownDistrictCasesAsShipped()).length, AS_SHIPPED_DIFFERENCES.size, 'every difference is such a caller');
});

test('the same cases with the district\'s own settings read (the second settings release): each the same, and only a caller whose district is unknown is newly refused', () => {
  // compareCase holds each case to it (wrappedFunctionsProof.mjs sameWithTheDistrictsOwnSettings).
  assert.ok(OWN_SETTINGS_RUNS.same > 0);
  assert.deepEqual([...OWN_SETTINGS_RUNS.refused].sort(), [
    'getLatePassClassSummary the class, root administrator, unknown district',
    'getLatePassClassSummary the class, teacher, unknown district',
  ]);
});
