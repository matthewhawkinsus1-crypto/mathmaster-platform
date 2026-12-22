import test from 'node:test';
import assert from 'node:assert/strict';

import { createTeacherPathRuntime } from '../../src/platform/simulation/teacherPathRuntime.js';

const fieldQuestion = ({ id, expected, equivalence, inputProfile = 'expression' }) => ({
  id,
  active: true,
  alignmentKeys: ['texas:A.2A'],
  courseId: 'algebra1',
  familyId: 'mathmaster:A.2A:sim-parity:' + id,
  familyVersion: 1,
  questionType: 'response',
  activityRole: 'practice',
  calculatorPolicy: 'inherit',
  assessedConstruct: 'A.2A',
  representation: 'symbolic',
  difficultyBand: 3,
  dok: 2,
  taskType: 'procedural',
  prompt: 'Simulator grading parity check',
  responseFields: [{
    id: 'answer',
    label: 'Answer',
    inputProfile,
    equivalence,
    expected,
  }],
});

const runOne = async (question, answer) => {
  const runtime = createTeacherPathRuntime({
    pathBankQuestions: [question],
    courseId: 'algebra1',
    requiredQuestions: 1,
  });
  const started = await runtime.startOrResumePathSession({
    targetAlignmentKey: 'texas:A.2A',
    requiredQuestions: 1,
  });
  const issued = await runtime.fetchNextSanitizedQuestion({
    sessionId: started.session.sessionId,
  });
  assert.equal(JSON.stringify(issued.questionInstance).includes('expected'), false);
  return runtime.submitStudentResponse({
    sessionId: started.session.sessionId,
    questionInstanceId: issued.questionInstance.questionInstanceId,
    submissionId: 'submission-1',
    responsePayload: { responses: { answer } },
  });
};

test('Teacher Simulator accepts semantic set-builder equivalence like production', async () => {
  const result = await runOne(
    fieldQuestion({
      id: 'set-builder',
      expected: '{x|x!=3}',
      equivalence: 'setBuilder',
    }),
    '{x ∈ R : x ≠ 3}',
  );
  assert.equal(result.grading.isCorrect, true);
  assert.equal(result.grading.questionFinalized, true);
});

test('Teacher Simulator accepts reduced rational-expression equivalence like production', async () => {
  const result = await runOne(
    fieldQuestion({
      id: 'rational-expression',
      expected: '(x+1)/(x+2)',
      equivalence: 'rationalExpression',
    }),
    '(2*x+2)/(2*x+4)',
  );
  assert.equal(result.grading.isCorrect, true);
  assert.equal(result.grading.questionFinalized, true);
});

test('Teacher Simulator keeps primary expected answer when accepted alternatives exist', async () => {
  const question = fieldQuestion({
    id: 'accepted-supplements',
    expected: 'x+1',
    equivalence: null,
  });
  question.responseFields[0].accepted = ['1+x'];
  const result = await runOne(question, 'x+1');
  assert.equal(result.grading.isCorrect, true);
});

// A grouped number (#496) is one number in a number box and two values in a
// list, in the simulation exactly as in production (mathPath valuesEquivalent).
test('Teacher Simulator reads 1,250 as production does: one number, but two values in a list', async () => {
  const number = await runOne(fieldQuestion({ id: 'grouped-number', expected: '1250', inputProfile: 'number' }), '1,250');
  assert.equal(number.grading.isCorrect, true);
  const listed = await runOne(fieldQuestion({ id: 'grouped-list', expected: '1250', inputProfile: 'list' }), '1,250');
  assert.equal(listed.grading.isCorrect, false);
});

test('Teacher Simulator counts nothing for an empty answer, like production', async () => {
  for (const answer of ['', '  ']) {
    const result = await runOne(fieldQuestion({ id: 'empty', expected: '4', equivalence: 'numeric', inputProfile: 'number' }), answer);
    assert.equal(result.rejected, true);
    assert.equal(result.reason, 'blank-response');
    assert.equal(result.grading.attemptNumber, 0);
    assert.equal(result.grading.questionFinalized, false);
  }
  const zero = await runOne(fieldQuestion({ id: 'zero', expected: '4', equivalence: 'numeric', inputProfile: 'number' }), '0');
  assert.equal(zero.rejected, undefined, 'a zero is an answer');
  assert.equal(zero.grading.isCorrect, false);
});
