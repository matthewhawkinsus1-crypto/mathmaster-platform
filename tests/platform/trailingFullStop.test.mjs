// ONE TRAILING FULL STOP IS NOT PART OF THE ANSWER (Q30a; the owner,
// 2026-12-19; docs/plans/2026-12-19-answer-checker-survey.md, B2).
//
// `y=2x+3.` is the right answer `y=2x+3` ended as a sentence ends. The math
// editor sends the full stop as typed, and every typed-answer grader marked
// it wrong (835 typed boxes in the banks and lessons). Now each grader reads
// the entry through typedEntryGuard.mjs withoutTrailingFullStop first, so:
//   - exactly one `.` at the end (after any trailing spaces) is dropped;
//   - a decimal point is never eaten: `3.5`, `.5`, `3..` and `3.x` are read
//     as typed, and `3.` / `0.` are the numbers 3 / 0;
//   - no other trailing character is forgiven;
//   - the screen (gradeMultiAnswerResponse) and the server
//     (gradeServerResponse, mathPath) give the same verdict.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import * as guard from '../../functions/shared/typedEntryGuard.mjs';
import { sameValue } from '../../functions/shared/answerEquivalence.mjs';
import { matchesFieldAnswer } from '../../functions/shared/answerUtils.mjs';
import {
  gradeFractionResponse, gradeLiteralResponse, gradeMultiAnswerResponse, gradeOrderedPairResponse, gradeSystemResponse, gradeTableResponse, normalizeOrdinaryResponse,
} from '../../functions/shared/ordinaryResponseGrading.mjs';
import { numericSetCredit } from '../../functions/shared/numericSetCredit.mjs';
import { gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { deliveredQuestionForGrading } from '../../functions/shared/serverGrading/deliveredQuestion.mjs';
import { formatProblemForResponse, fractionFormProblemForResponse } from '../../src/platform/interaction/answerShapeGuard.js';
import { unfinishedReviewNote } from '../../src/platform/assessment/unfinishedAnswer.js';

const require = createRequire(import.meta.url);
const mathPath = require('../../functions/lib/mathPath.js');

test('the guard drops exactly one trailing full stop, and never a decimal point', () => {
  const drop = guard.withoutTrailingFullStop;
  assert.equal(typeof drop, 'function');
  assert.equal(drop('y=2x+3.'), 'y=2x+3');
  assert.equal(drop('y=2x+3.  '), 'y=2x+3');
  assert.equal(drop('3.'), '3');
  assert.equal(drop('0.'), '0');
  for (const kept of ['3.5', '.5', '3..', '3.x', '.', 'y=2x+3', 'y=2x+3!', 'y=2x+3,', 'y=2x+3;', '']) {
    assert.equal(drop(kept), kept, kept);
  }
  // A key that itself ends with a full stop keeps the entry as typed.
  assert.equal(drop('etc.', ['etc.']), 'etc.');
  assert.equal(drop(7), 7);
});

test('a Path equation, inequality and expression box takes the answer with one full stop', async () => {
  const grade = async (expected, value, inputProfile = 'equation') => {
    const plan = await mathPath.buildIssuePlan({ id: 'q', prompt: 'Write it.', questionType: 'response', responseFields: [{ id: 'f', label: 'Answer', inputProfile, expected }] });
    return (await mathPath.gradePathToolResponse(plan.privateGrading, { responses: { f: value } })).isCorrect;
  };
  assert.equal(await grade('3x+5=20', '3x+5=20.'), true);
  assert.equal(await grade('y=2x+3', 'y=2x+3 .'), true);
  assert.equal(await grade('x<5', 'x<5.', 'inequality'), true);
  assert.equal(await grade('(x+2)(x+3)', '(x+2)(x+3).', 'expression'), true);
  assert.equal(await grade('3', '3.', 'number'), true);
  assert.equal(await grade('0', '0.', 'number'), true);
  // Not helped: two full stops, another trailing mark, a wrong answer.
  assert.equal(await grade('3x+5=20', '3x+5=20..'), false);
  assert.equal(await grade('3x+5=20', '3x+5=20!'), false);
  assert.equal(await grade('3x+5=20', '3x+5=20,'), false);
  assert.equal(await grade('3x+5=20', '3x+5=21.'), false);
  // A decimal point is never eaten: 3.5 is not 3, .5 is a half.
  assert.equal(await grade('3', '3.5', 'number'), false);
  assert.equal(await grade('0.5', '.5', 'number'), true);
  assert.equal(await grade('3', '3.x', 'expression'), false);
});

test('every Path comparison reads it, not only the general one: a model equation, an interval, a case-sensitive word, a factored form', async () => {
  const grade = async (field, value) => {
    const plan = await mathPath.buildIssuePlan({ id: 'q', prompt: 'Write it.', questionType: 'response', responseFields: [{ id: 'f', label: 'Answer', ...field }] });
    return (await mathPath.gradePathToolResponse(plan.privateGrading, { responses: { f: value } })).isCorrect;
  };
  assert.equal(await grade({ inputProfile: 'equation', expected: '3x+5=20', equivalence: 'modelEquation' }, '3x+5=20.'), true);
  assert.equal(await grade({ inputProfile: 'interval', expected: '(2,5]' }, '(2,5].'), true);
  assert.equal(await grade({ inputProfile: 'text', expected: 'Increasing', caseSensitive: true }, 'Increasing.'), true);
  assert.equal(await grade({ inputProfile: 'expression', expected: '(x+2)(x+3)', equivalence: 'factoredForm' }, '(x+3)(x+2).'), true);
  assert.equal(await grade({ inputProfile: 'interval', expected: '(2,5]' }, '(2,5]..'), false);
});

test('the shared comparisons read one trailing full stop away', () => {
  assert.equal(sameValue('y=2x+3.', 'y=2x+3'), true);
  assert.equal(sameValue('y=2x+3..', 'y=2x+3'), false);
  assert.equal(matchesFieldAnswer('x^8.', { id: 'f', answer: 'x^8', inputProfile: 'expression' }), true);
  assert.equal(matchesFieldAnswer('x^8!', { id: 'f', answer: 'x^8', inputProfile: 'expression' }), false);
  assert.equal(gradeLiteralResponse({ acceptedAnswers: ['2x+6'] }, '2x+6.').isCorrect, true);
  assert.equal(gradeLiteralResponse({ acceptedAnswers: ['increasing'] }, 'increasing.').isCorrect, true);
  assert.equal(gradeLiteralResponse({ acceptedAnswers: ['(2,5]'] }, '(2,5].').isCorrect, true);
  assert.equal(matchesFieldAnswer('increasing.', { id: 'f', answer: 'increasing', type: 'text' }), true);
  assert.equal(matchesFieldAnswer('(2,5].', { id: 'f', answer: '(2,5]', inputProfile: 'interval' }), true);
  assert.equal(matchesFieldAnswer('x^2+5x+6.', { id: 'f', answer: 'x^2+5x+6', answerForm: 'simplifiedPolynomial' }), true);
  assert.equal(gradeOrderedPairResponse({ answer: [2, 3] }, '(2,3).').isCorrect, true);
  assert.equal(gradeSystemResponse({ solution: { x: 2, y: 3 } }, '(2,3).').isCorrect, true);
  assert.equal(gradeSystemResponse({ solution: { x: 2, y: 3 } }, '(2,3)..').isCorrect, false);
  assert.equal(gradeTableResponse({ table: { answers: { a: '2x' }, blanks: ['a'] } }, { a: '2x.' }).parts[0].isCorrect, true);
  assert.equal(numericSetCredit('{1, 2}.', '{1, 2}'), 1);
  assert.equal(gradeFractionResponse({ answer: '3/4', ansNum: 3, ansDen: 4 }, '3/4.').isCorrect, true);
});

test('a lesson box: the screen and the server agree, right with one full stop and wrong with two', () => {
  const question = deliveredQuestionForGrading({
    type: 'multiAnswer',
    prompt: 'Write the equation.',
    answerFields: [{ id: 'eq', label: 'Equation', answer: 'y=2x+3', inputProfile: 'equation' }],
  });
  for (const [value, right] of [['y=2x+3.', true], ['y=2x+3..', false], ['y = 2x + 3 .', true], ['y=2x+4.', false]]) {
    const screen = gradeMultiAnswerResponse(question, { eq: value });
    const response = JSON.parse(JSON.stringify(normalizeOrdinaryResponse({ question, answerState: { parts: screen.parts } })));
    const server = gradeServerResponse({ question, response });
    assert.equal(screen.parts.find((part) => part.id === 'eq').isCorrect, right, `screen ${value}`);
    assert.equal(server.parts.find((part) => part.id === 'eq').isCorrect, right, `server ${value}`);
  }
});

test('an over-long entry is never stripped: the wire\'s 241 characters ending `+0.` stay refused (#558)', async () => {
  // The audit's case: 239 `+`, then a key of 0.0009... at tolerance 0.002.
  // The wire keeps 241 characters, `...+0.`; stripped to 240 it would no
  // longer be over-long and its cut-off prefix would grade as 0, right.
  const wire = `${'+'.repeat(239)}0.`;
  assert.equal(wire.length, guard.TYPED_ANSWER_WIRE_LENGTH);
  assert.equal(guard.withoutTrailingFullStop(wire), wire);
  const plan = await mathPath.buildIssuePlan({ id: 'q', prompt: 'Give the residual.', questionType: 'response', numericTolerance: 0.002, responseFields: [{ id: 'f', label: 'Residual', inputProfile: 'number', expected: 0.0009165902841452578, numericTolerance: 0.002 }] });
  assert.equal((await mathPath.gradePathToolResponse(plan.privateGrading, { responses: { f: wire } })).isCorrect, false);
  assert.equal((await mathPath.gradePathToolResponse(plan.privateGrading, { responses: { f: '0.' } })).isCorrect, true);
  assert.equal(sameValue(wire, '0', 0.002), false);
});

test('the device reads the entry as the grader does: the shape guard, the fraction-form guard, the unfinished notice', () => {
  // `2 1/2.` in a number box keyed 5/2: held back on the screen, right on the server.
  assert.equal(formatProblemForResponse({ id: 'f', answer: '5/2', inputProfile: 'number' }, '2 1/2.'), '');
  // The SAT's mixed-number rule is not got round by a full stop.
  const sat = { id: 'f', answer: '7/2', inputProfile: 'number', numberRules: 'digitalSAT' };
  assert.equal(formatProblemForResponse(sat, '3 1/2.'), formatProblemForResponse(sat, '3 1/2'));
  assert.notEqual(formatProblemForResponse(sat, '3 1/2.'), '');
  // A mixed number not in lowest terms is named with or without the full stop.
  const lowest = { answer: '7/2', ansNum: 7, ansDen: 2, requireLowestTerms: true, simplify: true };
  assert.equal(fractionFormProblemForResponse(lowest, '3 2/4.'), fractionFormProblemForResponse(lowest, '3 2/4'));
  // `12+.` is the unfinished `12+`, on the screen as on the server.
  assert.match(guard.typedEntryNotice('12+.'), /not finished/);
  assert.match(unfinishedReviewNote('12+.', { inputProfile: 'number' }), /not finished/);
  assert.equal(sameValue('12+.', '12'), false);
});

test('with #848 (a trailing backslash is bookkeeping in the unfinished check only): neither fix makes the other accept anything', async () => {
  const grade = async (expected, value, inputProfile = 'number') => {
    const plan = await mathPath.buildIssuePlan({ id: 'q', prompt: 'Give it.', questionType: 'response', responseFields: [{ id: 'f', label: 'Answer', inputProfile, expected }] });
    return (await mathPath.gradePathToolResponse(plan.privateGrading, { responses: { f: value } })).isCorrect;
  };
  // `3.\`: the full stop is not last, so nothing is dropped; sent, and wrong.
  assert.equal(guard.withoutTrailingFullStop('3.\\'), '3.\\');
  assert.equal(await grade('3', '3.\\'), false);
  assert.equal(sameValue('3.\\', '3'), false);
  // `3\.`: the full stop is dropped and `3\` is left, which is not 3.
  assert.equal(guard.withoutTrailingFullStop('3\\.'), '3\\');
  assert.equal(await grade('3', '3\\.'), false);
  assert.equal(sameValue('3\\.', '3'), false);
  // `12+\.`: `12+\` with its backslash as bookkeeping is the unfinished `12+`,
  // on the screen as on the server; never the number 12.
  assert.match(guard.typedEntryNotice('12+\\.'), /not finished/);
  assert.match(unfinishedReviewNote('12+\\.', { inputProfile: 'number' }), /not finished/);
  assert.equal(await grade('12', '12+\\.'), false);
  assert.equal(sameValue('12+\\.', '12'), false);
  // 241 characters ending `+0\.`: over-long, so never stripped, and refused.
  const wire = `${'+'.repeat(238)}0\\.`;
  assert.equal(wire.length, guard.TYPED_ANSWER_WIRE_LENGTH);
  assert.equal(guard.withoutTrailingFullStop(wire), wire);
  const plan = await mathPath.buildIssuePlan({ id: 'q', prompt: 'Give the residual.', questionType: 'response', numericTolerance: 0.002, responseFields: [{ id: 'f', label: 'Residual', inputProfile: 'number', expected: 0.0009165902841452578, numericTolerance: 0.002 }] });
  assert.equal((await mathPath.gradePathToolResponse(plan.privateGrading, { responses: { f: wire } })).isCorrect, false);
  assert.equal(sameValue(wire, '0', 0.002), false);
});
