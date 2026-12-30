// A TEST HOLDS ONLY QUESTIONS MATHMASTER MARKS ITSELF (the owner's Q262): the same shared rule as a DOL and a Quiz
// (functions/shared/serverGrading/serverMarkedSections.mjs), with one difference. The secure Test is given from its blueprint,
// never from a section, so a question called secure inside a Test section is marked by nobody but the device.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { serverCanRegradeEnvelope } from '../../functions/shared/submissionIngestion.mjs';
import { buildAssignmentV5PreflightModel } from '../../src/platform/preflight/assignmentV5PreflightModel.js';
import { auditAssignmentQuestionGeneration } from '../../src/platform/preflight/questionGenerationPreflight.js';

const OTHER_TYPE = 'Use another question type, or move this question to Classwork or Practice.';
const GENERATED = 'Use a Question Family, write one question with its answer, or move this question to Classwork or Practice.';
const marked = { type: 'literal', prompt: 'Solve A = lw for w.', equation: 'A = lw', solveFor: 'w', acceptedAnswers: ['A/l'] };
const refused = {
  'a number line': [{ type: 'numberLine', prompt: 'Plot the point.', choices: ['1', '2'] }, OTHER_TYPE],
  'a fraction': [{ type: 'fraction', prompt: 'Add the fractions.' }, OTHER_TYPE],
  'no key': [{ type: 'literal', prompt: 'Solve A = lw for w.', solveFor: 'w', answer: 'A/l' }, OTHER_TYPE],
  'an unknown type': [{ type: 'notAType', prompt: 'Do it.', answer: '2' }, OTHER_TYPE],
  'generated in the browser': [{ ...marked, generator: { kind: 'literalLinear' } }, GENERATED],
  'variants': [{ ...marked, variants: [{ prompt: 'one' }, { prompt: 'two' }] }, GENERATED],
  'called secure, and one the server could mark': [{ ...marked, secure: true }, OTHER_TYPE],
  'called secure, and one it could not': [{ type: 'fraction', prompt: 'Add.', secure: true }, OTHER_TYPE],
};
const about = (entries) => entries.filter((entry) => /student's device/.test(entry));
const inSection = (role, question) => auditAssignmentQuestionGeneration({ id: 'A1' }, [{ ...marked, questionId: 'q1', activityRole: role }, { ...question, questionId: 'q2', activityRole: role }], { deliveredOnly: true });

test('a Test question MathMaster cannot mark is refused, with why and what to use instead', () => {
  for (const [kind, [question, fix]] of Object.entries(refused)) {
    const { errors, notes, warnings } = inSection('test', question);
    const sentence = `Question 2 (Test Q2) cannot be in a Test: MathMaster cannot check its answer, so the score would come from the student's device. ${fix}`;
    assert.deepEqual(about(errors), [sentence], kind);
    assert.deepEqual(about([...notes, ...warnings]), [], `${kind}: said once`);
    // It is true: the server would keep the device's verdict, and says it is the question, not the work sent.
    const { regrade, reason } = serverCanRegradeEnvelope({ envelope: { kind: 'ordinarySubmission', response: { kind: 'scalar', type: 'literal', value: 'A/l', fields: [] } }, question });
    assert.equal(regrade, false, kind);
    assert.doesNotMatch(reason, /^(kind:|no-raw-response)/, kind);
  }
});

test('one MathMaster marks, and one the teacher left out, are let by', () => {
  assert.equal(serverCanRegradeEnvelope({ envelope: { kind: 'ordinarySubmission', response: { kind: 'scalar', type: 'literal', value: 'A/l', fields: [] } }, question: marked }).regrade, true);
  assert.deepEqual(inSection('test', marked).errors, []);
  assert.deepEqual(inSection('test', { ...refused['a fraction'][0], teacherExcluded: true }).errors, []);
  // Also when every question is looked at, not only those a student is given.
  const left = { ...refused['a fraction'][0], teacherExcluded: true, questionId: 'q1', activityRole: 'test' };
  assert.deepEqual(about(auditAssignmentQuestionGeneration({ id: 'A1' }, [left]).errors), []);
});

test('outside a Test, a question called secure is judged as before', () => {
  for (const role of ['dol', 'quiz', 'classwork', 'practice', 'warmup', 'review', 'corrections']) {
    assert.deepEqual(about(inSection(role, { ...marked, secure: true }).errors), [], role);
  }
  assert.deepEqual(about(inSection('review', refused['a fraction'][0]).errors), [], 'the Review before a secure Test is practice');
});

test('the refusal reaches the review: the assignment cannot be published until the question is changed', () => {
  const sample = JSON.parse(readFileSync(new URL('../../SAMPLE_QUESTION_FAMILY_RECOVERY.json', import.meta.url), 'utf8'));
  const withTest = (question) => buildAssignmentV5PreflightModel({ ...structuredClone(sample), sections: [{ id: 't', role: 'test', title: 'Test', questions: [{ ...question, questionId: 'q1' }] }] }, { classSize: 30 });
  assert.equal(withTest({ type: 'algebra', prompt: 'Solve x + 1 = 4.', equation: 'x + 1 = 4', answer: '3' }).isValid, true);
  const model = withTest(refused['a fraction'][0]);
  assert.equal(model.isValid, false);
  assert.match(model.errors.join('\n'), /Question 1 \(Test Q1\) cannot be in a Test: MathMaster cannot check its answer/);
});
