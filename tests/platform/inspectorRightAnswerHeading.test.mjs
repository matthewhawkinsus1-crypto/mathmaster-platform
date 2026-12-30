// INSPECT RESPONSE NEVER ASKS WHY A RIGHT ANSWER WAS WRONG.
//
// The heading over the reasons was "Why was this marked wrong?" on every
// attempt, a right one included, over "The stored submitted response matches
// the accepted answer." And the lesson's database id followed its title.
// The whole inspector is rendered with the real model (responseInspector.mjs);
// only the callable that fetches it is stood in for.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';

import { buildInspectorModel, captureAutomaticGradingEvidence } from '../../functions/shared/responseInspector.mjs';
import { gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { RERENDERING_SHIM, findElement, startRerenderingLoader } from './helpers/rerenderingComponent.mjs';

const WRONG = 'Why was this marked wrong?';
const RIGHT = 'Automatic Result';
const LESSON_ID = 'lesson-8f3k2';

let loader = null;
let Inspector = null;
let mount = null;
let model = null;
before(async () => {
  globalThis.__inspectedForTest = async () => model;
  loader = await startRerenderingLoader({ plugins: [{
    name: 'stand-in-for-the-inspector-callables',
    enforce: 'pre',
    load: (id) => (id.endsWith('/services/responseInspectorService.js')
      ? 'export const inspectStudentResponse = (...args) => globalThis.__inspectedForTest(...args); export const overrideStudentResponseGrade = async () => ({});'
      : null),
  }] });
  Inspector = (await loader.ssrLoadModule('/src/components/teacher/StudentResponseInspector.jsx')).default;
  ({ mount } = await loader.ssrLoadModule(RERENDERING_SHIM));
});
after(async () => { delete globalThis.__inspectedForTest; await loader?.close(); });

const question = {
  questionId: 'q-1', type: 'multiAnswer', prompt: 'Answer each part.',
  answerFields: [{ id: 'a', label: 'a', answer: 2 }, { id: 'b', label: 'b', answer: 3 }],
};
const modelFor = (values, { override = null, record = {}, evidence = true } = {}) => {
  const response = { kind: 'fields', type: 'multiAnswer', value: '', fields: Object.entries(values).map(([id, value]) => ({ id, value, isComplete: true })) };
  const grading = gradeServerResponse({ question, response });
  return buildInspectorModel({
    assignment: { id: LESSON_ID, title: 'Lesson 3: Elimination' },
    section: { title: 'Classwork', role: 'classwork' },
    student: { id: '910003', name: 'Made-up Student' },
    question,
    record: { status: grading.isCorrect ? 'correct' : 'expired', attemptCount: 1, totalAttempts: 1, partialCredit: grading.isCorrect ? 100 : 50, bestPartialCredit: grading.isCorrect ? 100 : 50, partGrades: grading.parts, ...record },
    gradingEvidence: evidence ? captureAutomaticGradingEvidence({ response, grading, question }) : null,
    override,
  });
};

const textOf = (node) => {
  if (node == null || typeof node === 'boolean') return '';
  if (Array.isArray(node)) return node.map(textOf).join('');
  return typeof node === 'object' ? textOf(node.props?.children) : String(node);
};
const drawn = async (next) => {
  model = next;
  const view = mount(Inspector, { studentId: '910003', assignmentId: LESSON_ID, questionIndex: 0, onClose: () => {} });
  await new Promise((resolve) => { setImmediate(resolve); });
  const at = (id) => findElement(view.output, (element) => element.props?.id === id);
  assert.ok(at('inspector-why'), 'the model is drawn');
  return {
    heading: textOf(at('inspector-why')),
    section: findElement(view.output, (element) => element.props?.['aria-labelledby'] === 'inspector-why'),
    summary: findElement(view.output, (element) => element.props?.['aria-labelledby'] === 'inspector-summary'),
  };
};

test('a right answer is not asked why it was wrong', async () => {
  const right = modelFor({ a: '2', b: '3' });
  assert.equal(right.automaticResult.isCorrect, true, 'the case is a right answer');
  assert.equal((await drawn(right)).heading, RIGHT);
});

test('an answer marked wrong, or partly right, still is', async () => {
  const wrong = modelFor({ a: '7', b: '8' });
  const partial = modelFor({ a: '2', b: '8' });
  assert.equal(wrong.automaticResult.isCorrect, false);
  assert.equal(partial.automaticResult.isCorrect, false);
  assert.equal((await drawn(wrong)).heading, WRONG);
  assert.equal((await drawn(partial)).heading, WRONG);
});

test('the heading follows the platform\'s own mark, not the grade a teacher assigned since', async () => {
  const wrong = modelFor({ a: '7', b: '8' });
  assert.equal((await drawn({ ...wrong, assignedScore: 100, effectiveStatus: { status: 'correct' }, override: { score: 100 } })).heading, WRONG, 'credit a teacher gave does not make the mark right');
  const right = modelFor({ a: '2', b: '3' });
  assert.equal((await drawn({ ...right, assignedScore: 0, effectiveStatus: { status: 'incorrect' }, override: { score: 0 } })).heading, RIGHT, 'credit a teacher took away does not make the mark wrong');
});

test('an old attempt with no saved snapshot goes by its recorded status', async () => {
  assert.equal((await drawn(modelFor({ a: '2', b: '3' }, { evidence: false }))).heading, RIGHT);
  assert.equal((await drawn(modelFor({ a: '7', b: '8' }, { evidence: false }))).heading, WRONG);
});

test('the lesson\'s id is not beside its title, and support can still read it under the technical details', async () => {
  const { summary, section } = await drawn(modelFor({ a: '2', b: '3' }));
  assert.match(textOf(summary), /Lesson 3: Elimination/);
  assert.doesNotMatch(textOf(summary), new RegExp(LESSON_ID));
  const details = findElement(section, (element) => element.type === 'details');
  assert.match(textOf(details), new RegExp(LESSON_ID));
});
