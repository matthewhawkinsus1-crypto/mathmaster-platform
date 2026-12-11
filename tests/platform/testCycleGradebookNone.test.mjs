// A TEST CYCLE KEPT OUT OF THE GRADEBOOK (`gradebook: "none"`): the pilot
// report's start and end checks (docs/plans/2026-12-11-pilot-results-report-design.md,
// section 3 and slices 4a; decided by the owner 2026-12-11).
//
// Run through the platform's own functions on the Test Cycle certification
// fixture, as tests/platform/districtWrappedTestCycle.test.mjs builds its states:
//
//   - with the district's pilotReport switch OFF (as shipped), updateTestCyclePolicy
//     refuses the option and changes nothing;
//   - with it on, the option is stored; Ada sits the Test (13 of 25) and the
//     teacher releases it: her record keeps the grade and her test card says
//     52%, while her grade document's projection carries no grade at all (so
//     Classroom, Grade Transfer, the district gradebook and the gradebook
//     have nothing to post or show) and still carries the stage;
//   - after a release the option cannot be changed;
//   - without the option, the same run projects 52 as before;
//   - Grade Transfer and the district gradebook leave such a test out.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { standInDistrictFeaturesForTest } from '../../functions/shared/districtFeatureGate.mjs';
import { normalizeTestCyclePolicy, testCycleKeepsOutOfGradebook } from '../../functions/shared/testCyclePolicy.mjs';
import { createGradeTransferProjection } from '../../src/platform/gradeTransfer/gradeTransferProjection.js';
import { CALLERS, TEACHER, stateAfter, studentAccount } from './helpers/wrappedFunctionsProof.mjs';
import { executableSource } from './helpers/sourceContract.mjs';
import {
  CERT_ASSIGNMENT_ID as A, CERT_CLASS_ID as C, certAnswerFromPrompt, certAssignment, certFamilies,
} from '../fixtures/testCycleCertificationFixture.mjs';

const NOW = Date.parse('2026-12-04T15:00:00.000Z');
const TEST_CYCLE = { file: 'testCycleFunctions.js', nowMs: NOW, fresh: true, firstDraw: (db) => db.dump().length * 1000 };
const ADA = studentAccount('u-ada');
const BASE = Object.freeze({
  [`classes/${C}`]: { name: 'Period 1', period: '1', course: 'algebra1', teacherOfRecord: TEACHER, status: 'active' },
  'grades/u-ada': { classId: C, firstName: 'Ada', lastName: 'Lovelace', displayName: 'Ada Lovelace', assignedTeacherEmail: TEACHER, status: 'active', gradesByAssignment: {} },
  [`assignments/${A}`]: certAssignment(),
  ...Object.fromEntries(certFamilies().map((family) => [`pathQuestionBank/${family.id}`, family])),
});

const run = (name, data, auth, from) => stateAfter(TEST_CYCLE, name, { data, auth }, from);
const step = async (name, data, auth, from) => {
  const ran = await run(name, data, auth, from);
  assert.ok(ran.outcome.answered, `${name} answered: ${JSON.stringify(ran.outcome.failed)}`);
  return ran;
};

/** Ada sits the Test (13 of 25 right) and the teacher releases it. */
const sitAndRelease = async (from) => {
  const opened = await step('assignTestCycleSessions', { assignmentId: A, classId: C }, CALLERS.teacher, from);
  const examSessionId = opened.outcome.answered.students.find((entry) => entry.studentId === 'u-ada').examSessionId;
  const waived = await step('teacherTestCycleAction', { assignmentId: A, studentId: 'u-ada', action: 'waiveReview' }, CALLERS.teacher, opened.seed);
  let { seed } = await step('startSecureExamSession', { examSessionId }, ADA, waived.seed);
  for (let index = 0; index < 25; index += 1) {
    // eslint-disable-next-line no-await-in-loop
    const issued = await step('issueSecureExamQuestion', { examSessionId }, ADA, seed);
    const question = issued.outcome.answered.questionInstance;
    // eslint-disable-next-line no-await-in-loop
    const answered = await step('submitSecureExamResponse', {
      examSessionId, questionInstanceId: question.questionInstanceId, submissionId: `submission-${index}`,
      responsePayload: { responses: { answer: index < 13 ? certAnswerFromPrompt(question.prompt) : '-999999' } },
    }, ADA, issued.seed);
    seed = answered.seed;
  }
  const finalized = await step('finalizeSecureExam', { examSessionId }, ADA, seed);
  return step('releaseTestCycleResults', { assignmentId: A, stage: 'test', studentIds: ['u-ada'] }, CALLERS.teacher, finalized.seed);
};

test('the policy carries `gradebook` only when it is "none": every other policy keeps its shape', () => {
  const plain = normalizeTestCyclePolicy({ mode: 'testCycle' });
  assert.ok(!Object.hasOwn(plain, 'gradebook'));
  assert.equal(testCycleKeepsOutOfGradebook(plain), false);
  assert.ok(!Object.hasOwn(normalizeTestCyclePolicy({ mode: 'testCycle', gradebook: 'normal' }), 'gradebook'));
  assert.ok(!Object.hasOwn(normalizeTestCyclePolicy({ mode: 'testCycle', gradebook: 'nowhere' }), 'gradebook'));
  const none = normalizeTestCyclePolicy({ mode: 'testCycle', gradebook: 'none' });
  assert.equal(none.gradebook, 'none');
  assert.equal(testCycleKeepsOutOfGradebook(none), true);
});

test('switch off (as shipped): updateTestCyclePolicy refuses "none" and changes nothing', async () => {
  const refused = await run('updateTestCyclePolicy', { assignmentId: A, policy: { gradebook: 'none' } }, CALLERS.teacher, BASE);
  assert.equal(refused.outcome.failed?.code, 'failed-precondition', JSON.stringify(refused.outcome));
  assert.deepEqual(refused.seed[`assignments/${A}`].assessmentPolicy, BASE[`assignments/${A}`].assessmentPolicy);
  // A value that is not a choice is refused whatever the switch says.
  const nonsense = await run('updateTestCyclePolicy', { assignmentId: A, policy: { gradebook: 'elsewhere' } }, CALLERS.teacher, BASE);
  assert.equal(nonsense.outcome.failed?.code, 'invalid-argument');
});

test('switch on: the grade is recorded and shown on the card, and reaches no gradebook; after release it cannot be changed', async () => {
  const restore = standInDistrictFeaturesForTest({ pilotReport: true });
  try {
    const set = await step('updateTestCyclePolicy', { assignmentId: A, policy: { gradebook: 'none' } }, CALLERS.teacher, BASE);
    assert.equal(set.outcome.answered.changed, true);
    const stored = set.seed[`assignments/${A}`].assessmentPolicy;
    assert.equal(stored.gradebook, 'none');
    assert.deepEqual({ ...stored, gradebook: undefined }, { ...BASE[`assignments/${A}`].assessmentPolicy, gradebook: undefined }, 'nothing else in the policy moved');

    const released = await sitAndRelease(set.seed);
    const record = released.seed[`testCycleRecords/${A}__u-ada`];
    assert.equal(record.test.state, 'released');
    assert.equal(record.recordedGrade, 52, 'the record keeps the grade');
    const projection = released.seed['grades/u-ada'].testCycleGrades[A];
    for (const field of ['recordedGrade', 'originalTestGrade', 'rawRetestGrade', 'retestCappedContribution', 'gradeReplacement']) {
      assert.equal(projection[field], null, `${field} stays off the grade document`);
    }
    assert.equal(projection.gradebook, 'none');
    assert.equal(projection.testState, 'released', 'the stage and states still reach the student\'s list');
    const card = await step('getStudentTestCycle', { assignmentId: A }, ADA, released.seed);
    assert.match(card.outcome.answered.detail, /Your test was 52%/, 'the student\'s own card shows the score');

    const back = await run('updateTestCyclePolicy', { assignmentId: A, policy: { gradebook: 'normal' } }, CALLERS.teacher, released.seed);
    assert.equal(back.outcome.failed?.code, 'failed-precondition');
    assert.match(back.outcome.failed?.message || '', /already been released/);
    assert.equal(back.seed[`assignments/${A}`].assessmentPolicy.gradebook, 'none');
  } finally {
    restore();
  }
});

test('without the option, the same run projects the grade as it always has', async () => {
  const released = await sitAndRelease(BASE);
  const projection = released.seed['grades/u-ada'].testCycleGrades[A];
  assert.equal(projection.recordedGrade, 52);
  assert.equal(projection.originalTestGrade, 52);
  assert.ok(!Object.hasOwn(projection, 'gradebook'));
});

test('Grade Transfer and the district gradebook leave out a test cycle kept out of the gradebook, Review included', () => {
  const classes = [{ classId: C, period: '1', teacherOfRecord: TEACHER, name: 'Period 1', status: 'active' }];
  const students = [{ id: 'u-ada', classId: C, classPeriod: '1', assignedTeacherEmail: TEACHER, firstName: 'Ada', lastName: 'Lovelace', status: 'active', gradesByAssignment: {} }];
  const base = { ...certAssignment(), id: A, assignedClassIds: [C], classIds: [C] };
  const kept = { ...base, assessmentPolicy: { ...base.assessmentPolicy, gradebook: 'none' } };
  const pairsFor = (assignment) => createGradeTransferProjection({ teacherEmail: TEACHER, isRootAdmin: true, classes, students, assignments: [assignment], snapshots: [] }).pairs;
  assert.equal(pairsFor(base).length, 1, 'an ordinary test cycle is in the grade file');
  assert.equal(pairsFor(kept).length, 0, 'one kept out of the gradebook is not');
});

test('the Classroom grade trigger posts nothing for such a test, not even a teacher\'s override', () => {
  const source = executableSource(readFileSync(new URL('../../functions/classroomFunctions.js', import.meta.url), 'utf8'));
  const start = source.indexOf('const isTestCycleAssignment = String(assignment?.assessmentPolicy?.mode || "") === "testCycle";');
  assert.ok(start > 0);
  const region = source.slice(start, source.indexOf('let questionIndices', start));
  const skip = region.search(/if \(isTestCycleAssignment && String\(assignment\?\.assessmentPolicy\?\.gradebook \|\| ""\)\.trim\(\) === "none"\) continue;/);
  const override = region.indexOf('activeAssignmentGradeOverride');
  assert.ok(skip > 0 && skip < override, 'the skip comes before any override is read');
});
