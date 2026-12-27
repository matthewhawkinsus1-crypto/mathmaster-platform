// AN ABSOLUTE-VALUE INEQUALITY WITH ITS SIDES SWAPPED IS THE SAME INEQUALITY
// (Q30b; the owner, 2026-12-19; docs/plans/2026-12-19-answer-checker-survey.md,
// B9). `15 \ge |5x+10|` is `|5x+10| \le 15`. A linear inequality with its
// sides swapped was always right; with an absolute value it was refused on
// three Algebra II questions (A2.6F). Now it is right wherever the unswapped
// one is, in every spelling the math editor sends, and a wrong direction or
// strict for non-strict is still wrong.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { sameValue } from '../../functions/shared/answerEquivalence.mjs';
import { gradeMultiAnswerResponse, normalizeOrdinaryResponse } from '../../functions/shared/ordinaryResponseGrading.mjs';
import { gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { deliveredQuestionForGrading } from '../../functions/shared/serverGrading/deliveredQuestion.mjs';

const require = createRequire(import.meta.url);
const mathPath = require('../../functions/lib/mathPath.js');

const RIGHT = ['15\\ge|5x+10|', '15\\ge\\left|5x+10\\right|', '15\\ge\\left\\vert5x+10\\right\\vert', '15 \\geq \\lvert 5x+10\\rvert', '15>=|5x+10|', '15≥|5x+10|'];
const WRONG = ['15>|5x+10|', '15\\le|5x+10|', '15\\ge|5x+11|', '16\\ge|5x+10|'];

test('the comparison takes the swapped absolute-value inequality in every spelling, and nothing else', () => {
  for (const value of RIGHT) assert.equal(sameValue(value, 'abs(5x+ 10)<=15'), true, value);
  for (const value of WRONG) assert.equal(sameValue(value, 'abs(5x+ 10)<=15'), false, value);
  // A strict key: the swapped strict inequality is right, the non-strict one is not.
  assert.equal(sameValue('4<|4x-4|', 'abs(4x- 4)>4'), true);
  assert.equal(sameValue('4\\le|4x-4|', 'abs(4x- 4)>4'), false);
  assert.equal(sameValue('4>|4x-4|', 'abs(4x- 4)>4'), false);
});

test('the three Path questions\' shape: a Path inequality box marks it right', async () => {
  const plan = await mathPath.buildIssuePlan({ id: 'q', prompt: 'Solve $-2|5x+ 10|+ 3\\ge -27$. Isolate the absolute value.', questionType: 'response', responseFields: [{ id: 'f', label: 'Isolated absolute-value inequality', inputProfile: 'inequality', expected: 'abs(5x+ 10)<=15' }] });
  const grade = async (value) => (await mathPath.gradePathToolResponse(plan.privateGrading, { responses: { f: value } })).isCorrect;
  for (const value of RIGHT) assert.equal(await grade(value), true, value);
  for (const value of WRONG) assert.equal(await grade(value), false, value);
});

test('a lesson box: the screen and the server agree', () => {
  const question = deliveredQuestionForGrading({ type: 'multiAnswer', prompt: 'Isolate the absolute value.', answerFields: [{ id: 'iso', label: 'Inequality', answer: '|x-3|<5', inputProfile: 'inequality' }] });
  for (const [value, right] of [['5>|x-3|', true], ['5>\\left|x-3\\right|', true], ['5\\ge|x-3|', false], ['5<|x-3|', false]]) {
    const screen = gradeMultiAnswerResponse(question, { iso: value });
    const response = JSON.parse(JSON.stringify(normalizeOrdinaryResponse({ question, answerState: { parts: screen.parts } })));
    const server = gradeServerResponse({ question, response });
    assert.equal(screen.parts.find((part) => part.id === 'iso').isCorrect, right, `screen ${value}`);
    assert.equal(server.parts.find((part) => part.id === 'iso').isCorrect, right, `server ${value}`);
  }
});
