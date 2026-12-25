// The Path Simulator's Question bench opens today's lessons, whose questions are
// in their sections, and never a secure Test's.
import test from 'node:test';
import assert from 'node:assert/strict';

import { assignmentHasOwnRetest } from '../../functions/shared/recoveryContentPlan.mjs';
import { benchAssignments, benchQuestionIndices } from '../../src/platform/simulation/benchAssignments.js';
import { getStoredAssignmentQuestions } from '../../src/platform/contract/storedAssignmentV5.js';
import { applySimulationOutcome, createSimulatedLearner, evaluateSimulation } from '../../src/platform/simulation/simulatedLearner.js';

const question = (id, extra = {}) => ({ questionId: id, type: 'freeResponse', prompt: `Prompt ${id}`, expected: '4', ...extra });
const section = (role, questions) => ({ id: role, role, title: role, questions });
const lesson = (id, sections, extra = {}) => ({ id, title: id, schemaVersion: 5, sections, ...extra });
const LESSON = lesson('lesson', [section('warmup', [question('w1')]), section('classwork', [question('c1', { teacherExcluded: true }), question('c2')])]);

test('a lesson with its questions in sections opens, each question at the place its grade is stored', () => {
  const [opened] = benchAssignments([LESSON]);
  assert.equal(opened?.id, 'lesson');
  assert.deepEqual(opened.questions, getStoredAssignmentQuestions(LESSON));
  assert.deepEqual(benchQuestionIndices(opened), [0, 2], 'a question the teacher took out is not offered, and the next keeps its place');
  assert.equal(LESSON.questions, undefined, 'the lesson itself is not changed');
});

test('an older flat assignment still opens, and one with nothing to show does not', () => {
  const flat = { id: 'flat', title: 'Flat', questions: [question('f1')] };
  assert.deepEqual(benchAssignments([flat]).map((item) => item.id), ['flat']);
  assert.deepEqual(benchAssignments([lesson('empty', []), lesson('allOut', [section('practice', [question('x', { teacherExcluded: true })])]), null, {}]), []);
  assert.deepEqual(benchAssignments(null), []);
});

test('no secure Test question is offered', () => {
  const review = section('review', [question('r1')]);
  const cycle = lesson('cycle', [review], { assessmentPolicy: { mode: 'testCycle' } });
  const earlierCycle = lesson('earlierCycle', [review, section('test', [question('t0')])], { assignment: { gradingPurpose: 'test' }, deliveryPolicy: { sectionGating: 'rolePolicy' } });
  const secure = lesson('secure', [section('practice', [question('s1')])], { secure: true });
  const onlyTest = lesson('onlyTest', [section('test', [question('t1')])]);
  assert.deepEqual(benchAssignments([cycle, earlierCycle, secure, onlyTest]), []);
  ['test', 'retest', 'corrections', 'Test', ' test '].forEach((role) => {
    const [mixed] = benchAssignments([lesson('mixed', [section('practice', [question('p1')]), section(role, [question('t2')])])]);
    assert.deepEqual(benchQuestionIndices(mixed).map((index) => mixed.questions[index].questionId), ['p1'], role);
  });
  // The role on the question itself counts as well as its section's.
  const [own] = benchAssignments([lesson('own', [section('practice', [question('p1'), question('t3', { activityRole: 'test' })])])]);
  assert.deepEqual(benchQuestionIndices(own), [0]);
  // A question that says it is something else is still in the Test's section.
  assert.deepEqual(benchAssignments([lesson('disguised', [section('test', [question('t4', { activityRole: 'practice' })])])]), []);
});

test('no question the server treats as secure is offered, however it is marked', () => {
  const practice = [section('practice', [question('p1')])];
  // The assignment's own mode, as the server's retest rule reads it (functions/shared/recoveryContentPlan.mjs).
  [{ secureMode: 'secure' }, { assessmentMode: 'secure' }, { secureMode: ' Secure ' }].forEach((mode) => {
    assert.deepEqual(benchAssignments([lesson('marked', practice, mode)]), [], JSON.stringify(mode));
    assert.deepEqual(benchAssignments([{ id: 'flat', title: 'Flat', questions: [question('f1')], ...mode }]), [], `flat ${JSON.stringify(mode)}`);
  });
  // Every mark there is, together and apart: the bench lists exactly what the server's rule does not call secure.
  for (const secure of [undefined, false, true]) for (const secureMode of [undefined, '', 'secure', 'SECURE ', 'open']) for (const assessmentMode of [undefined, 'secure', 'practice']) for (const assessmentPolicy of [undefined, { mode: 'testCycle' }, { mode: 'standard' }]) {
    const marks = { secure, secureMode, assessmentMode, assessmentPolicy };
    const assignment = lesson('marks', practice, marks);
    assert.equal(benchAssignments([assignment]).length === 1, !assignmentHasOwnRetest(assignment), JSON.stringify(marks));
  }
  // One question marked secure, which the server refuses to grade as ordinary work.
  const marked = [question('s1', { secure: true }), question('p1')];
  const [opened] = benchAssignments([lesson('oneSecure', [section('practice', marked)])]);
  assert.deepEqual(benchQuestionIndices(opened), [1]);
  assert.deepEqual(benchQuestionIndices(benchAssignments([{ id: 'flat', title: 'Flat', questions: marked }])[0]), [1]);
});

test('an answer on such a lesson reaches the simulated student', () => {
  const [opened] = benchAssignments([lesson('graded', [section('practice', [question('p1', { standards: ['A.5A'] })])])]);
  const { learner } = createSimulatedLearner({ profileId: 'fresh', teksCodes: [] });
  const before = evaluateSimulation({ learner, assignments: [opened], question: opened.questions[0] });
  const applied = applySimulationOutcome({ learner, assignmentId: opened.id, questionIndex: 0, outcomeId: 'forceCorrect' });
  const after = evaluateSimulation({ learner: applied.learner, assignments: [opened], question: opened.questions[0] });
  assert.notDeepEqual(after.profile, before.profile);
});
