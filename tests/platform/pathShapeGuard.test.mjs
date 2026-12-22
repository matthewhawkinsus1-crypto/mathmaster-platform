// THE PATH TYPED BOX HOLDS `f(x)=…` BACK, AS A LESSON BOX DOES (the owner,
// Q53, 2026-12-20; docs/plans/2026-12-19-answer-checker-survey.md, Rule 3).
//
// On My Math Path `f(x)=2(x+2)(x-1)(x-4)` in an expression box was sent and
// marked wrong, a try spent; the lesson box holds it back first with "Write
// only the expression, without an equals sign." The Path entry rule now uses
// the lesson guard's equals-sign part (answerShapeGuard.js
// equalsSignProblemForResponse). No key is on the device, so only a bare `=`
// counts and an equation box is never asked for one. No grading changes.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';

import { pathEntryProblem, pathResponseComplete } from '../../src/platform/path/pathResponseEntry.js';
import { equalsSignProblemForResponse, formatProblemForResponse } from '../../src/platform/interaction/answerShapeGuard.js';

const require = createRequire(import.meta.url);
const mathPath = require('../../functions/lib/mathPath.js');

const EXPRESSION_SENTENCE = 'Write only the expression, without an equals sign. Leave out the part before "=".';
const NUMBER_SENTENCE = 'Write only the number, without an equals sign. Leave out the part before "=".';

test('an expression box: a named prefix, any name, and `y=` are held back with the lesson box\'s own sentence', () => {
  const field = { id: 'f', label: 'f(x) =', inputProfile: 'expression' };
  for (const value of ['f(x)=2(x+2)(x-1)(x-4)', 'g(x)=2(x+2)(x-1)(x-4)', 'P(t)=t^2', 'y=2x+3', 'f\\left(x\\right)=x+1', 'x=5', 'f(x)=x+1.']) {
    assert.equal(pathEntryProblem(field, value), EXPRESSION_SENTENCE, value);
    assert.equal(pathResponseComplete([field], { f: value }), false, value);
  }
  // The same sentence a lesson box shows.
  assert.equal(formatProblemForResponse({ id: 'f', label: 'f(x) =', answer: '2(x+2)(x-1)(x-4)', inputProfile: 'expression' }, 'f(x)=2(x+2)(x-1)(x-4)'), EXPRESSION_SENTENCE);
  for (const value of ['2(x+2)(x-1)(x-4)', 'x+1', 'y\\ge -4x-1', 'y>=-4x-1', 'x<=3', '\\{x|x!=1\\}', '\\{x|x\\ne1\\}']) {
    assert.equal(pathEntryProblem(field, value), '', value);
    assert.equal(pathResponseComplete([field], { f: value }), true, value);
  }
});

test('a Path number box is not held for an equals sign: the Path server credits `x = 3` keyed 3 (the audit of Q53)', async () => {
  const field = { id: 'm', label: 'Slope', inputProfile: 'number' };
  for (const value of ['m=-2/3', 'b = 4', 'x=3', '-2/3', '4', '0.5']) {
    assert.equal(pathEntryProblem(field, value), '', value);
    assert.equal(pathResponseComplete([field], { m: value }), true, value);
  }
  // Sent and credited, as today.
  for (const [expected, value] of [['3', 'x=3'], ['3', 'x = 3'], ['-2/3', 'm = -2/3']]) {
    const question = { id: 'q', prompt: 'Give it.', questionType: 'response', responseFields: [{ id: 'f', label: 'Value', inputProfile: 'number', expected }] };
    const plan = await mathPath.buildIssuePlan(question);
    assert.equal((await mathPath.gradePathToolResponse(plan.privateGrading, { responses: { f: value } })).isCorrect, true, value);
  }
  // An expression box is held: `f(x)=2x+1`.
  assert.equal(pathEntryProblem({ id: 'e', label: 'Expression', inputProfile: 'expression' }, 'f(x)=2x+1'), EXPRESSION_SENTENCE);
  // A lesson number box, which has its keys, still holds it (unchanged).
  assert.equal(formatProblemForResponse({ answer: '4', inputProfile: 'number' }, 'b = 4'), NUMBER_SENTENCE);
  assert.equal(equalsSignProblemForResponse({ inputProfile: 'number' }, 'm=-2/3', { noKeys: true }), '');
});

test('a box that asks for an equation or an inequality is never held back for its equals sign, with or without one', () => {
  for (const field of [
    { id: 'e', label: 'Equation', inputProfile: 'equation' },
    { id: 'l', label: 'Line', inputProfile: 'equation', answerFormat: 'equation' },
    { id: 'i', label: 'Inequality', inputProfile: 'inequality' },
    { id: 't', label: 'Explain', inputProfile: 'text' },
    { id: 's', label: 'Solution set', inputProfile: 'set' },
  ]) {
    for (const value of ['y=2x+3', '2x+3', 'x>=3', 'x\\ge3', 'y = mx + b']) assert.equal(pathEntryProblem(field, value), '', `${field.id} ${value}`);
  }
});

test('the lesson guard is unchanged: its keys still decide, and a key with an equals sign steps it aside', () => {
  assert.equal(formatProblemForResponse({ answer: 'y=2x+3', inputProfile: 'expression' }, 'y=2x+3'), '');
  assert.equal(formatProblemForResponse({ answer: '2x+3', inputProfile: 'expression' }, 'y=2x+3'), EXPRESSION_SENTENCE);
  assert.equal(formatProblemForResponse({ answer: 'y=2x+3', inputProfile: 'equation' }, '2x+3'), 'Write the full equation, including the equals sign.');
  assert.equal(formatProblemForResponse({ answer: '2x+3', inputProfile: 'expression' }, 'y>=2x+3'), EXPRESSION_SENTENCE);
  // Without keys the equation rule never applies, and only a bare `=` counts.
  assert.equal(equalsSignProblemForResponse({ inputProfile: 'equation' }, '2x+3', { noKeys: true }), '');
  assert.equal(equalsSignProblemForResponse({ inputProfile: 'expression' }, 'y>=2x+3', { noKeys: true }), '');
  assert.equal(equalsSignProblemForResponse({ inputProfile: 'expression' }, 'y=2x+3', { noKeys: true }), EXPRESSION_SENTENCE);
});

test('a real Path item: an Algebra I expression box holds `f(x)=…` back, and that entry is the one its grader marks wrong', async () => {
  const seed = JSON.parse(fs.readFileSync(new URL('../../functions/seeds/pathQuestionBank/algebra1_pathQuestionBank_seed.json', import.meta.url), 'utf8'));
  let found = null;
  for (const document of seed.documents) {
    if (!(document.responseFields || []).some((field) => field.inputProfile === 'expression')) continue;
    const { question } = await mathPath.instantiateQuestion(document, 'path-shape-guard-0');
    const field = (question?.responseFields || []).find((entry) => entry.inputProfile === 'expression' && /^[^{}=<>]+$/.test(String(entry.expected ?? '')));
    if (field) { found = { question, field }; break; }
  }
  assert.ok(found, 'an Algebra I Path family with an expression box');
  const { question, field } = found;
  const key = String(field.expected);
  const publicField = mathPath.buildSanitizedQuestion(question).responseFields.find((entry) => entry.id === field.id);
  assert.equal(pathEntryProblem(publicField, key), '');
  assert.equal(pathEntryProblem(publicField, `f(x)=${key}`), EXPRESSION_SENTENCE);
  assert.equal(pathEntryProblem(publicField, `y=${key}`), EXPRESSION_SENTENCE);
  const plan = await mathPath.buildIssuePlan(question);
  const grade = async (value) => (await mathPath.gradePathToolResponse(plan.privateGrading, { responses: { [field.id]: value } })).fieldResults?.find((entry) => entry.id === field.id)?.isCorrect;
  assert.equal(await grade(key), true);
  assert.equal(await grade(`f(x)=${key}`), false);
});
