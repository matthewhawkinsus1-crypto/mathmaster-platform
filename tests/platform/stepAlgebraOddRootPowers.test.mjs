/*
 * A ROOT WRITTEN AS A POWER, IN THE STEP SOLVER'S MARKING.
 *
 * x^(1/3) = -2 has the solution -8. The marking read (-8)^(1/3) as a number that is not real, so -8 was wrong and "No
 * solution" was right. Every power p/q with q odd is a real root now, in both workspaces.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { buildToolResponse } from '../../functions/shared/serverGrading/toolResponseContract.mjs';
import { equationMatchesOriginal } from '../../functions/shared/serverGrading/stepAlgebraEquivalence.mjs';
import { workspacePristineEquation } from '../../functions/shared/serverGrading/stepAlgebraWorkspaceGrading.mjs';
// The browser's own copy of the relation rules: it must be the one the server uses.
import * as inBrowser from '../../src/algebraRelationFoundation.js';
import * as onServer from '../../functions/shared/toolMath/algebra-relations/algebraRelationFoundation.mjs';

const NONE = 'no solution';
const ALL = 'all real numbers';
const relationOf = (answer) => {
  if (answer === NONE) return { special: 'noSolution', connective: null, branches: [] };
  if (answer === ALL) return { special: 'allReals', connective: null, branches: [] };
  return { special: null, connective: answer.length > 1 ? 'OR' : null, branches: answer.map((value) => ({ expressions: ['x', value], relations: ['='] })) };
};
const questionOf = (equation) => ({ type: 'stepAlgebra', solveFor: 'x', prompt: `Solve $${equation}$.`, equationLatex: equation });
const inRelation = (equation, answer, candidateChecks = []) => {
  const question = { ...questionOf(equation), relationWorkspace: true };
  const work = { relation: relationOf(answer), awaitingSymbolDecision: false, candidateChecks, representation: null };
  const verdict = gradeServerResponse({ question, response: buildToolResponse({ question, toolId: 'stepAlgebra', contractVersion: 1, work }) });
  assert.equal(verdict.graded, true, equation);
  return verdict.isCorrect;
};
const onBalance = (equation, value, variable = 'x') => {
  const original = workspacePristineEquation({ ...questionOf(equation), solveFor: variable });
  return equationMatchesOriginal({ original, final: { left: variable, right: value }, objective: original.objective, variable });
};

test('an odd root of a negative number is a real solution, and "No solution" is wrong', () => {
  for (const [equation, answer, wrong] of [
    ['x^{\\frac{1}{3}} = -2', '-8', '8'],
    ['x^(1/3) = -2', '-8', '8'],
    ['(x + 6)^{\\frac{1}{3}} = -2', '-14', '2'],
    ['2x^{\\frac{1}{3}} + 1 = -5', '-27', '27'],
    ['x^{\\frac{1}{5}} = -2', '-32', '32'],
    ['x^{0.2} = -1', '-1', '1'],
    ['x^{-\\frac{1}{3}} = -\\frac{1}{2}', '-8', '8'],
    ['x^{\\frac{1}{3}} = 2', '8', '-8'],
  ]) {
    assert.equal(inRelation(equation, [answer]), true, `${equation}: ${answer}`);
    assert.equal(inRelation(equation, [wrong]), false, `${equation}: ${wrong}`);
    assert.equal(inRelation(equation, NONE), false, `${equation}: ${NONE}`);
    assert.equal(inRelation(equation, ALL), false, `${equation}: ${ALL}`);
    assert.equal(onBalance(equation, answer), true, `balance, ${equation}: ${answer}`);
    assert.equal(onBalance(equation, wrong), false, `balance, ${equation}: ${wrong}`);
  }
});

test('an even power of an odd root has both solutions, and one alone is not the whole answer', () => {
  const equation = 'x^{\\frac{2}{3}} = 25';
  assert.equal(inRelation(equation, ['125', '-125']), true);
  assert.equal(inRelation(equation, ['125']), false);
  assert.equal(inRelation(equation, ['-125']), false);
  assert.equal(inRelation('x^{\\frac{2}{3}} = -25', NONE), true);
});

test('an even root of a negative number is still not real', () => {
  assert.equal(inRelation('x^{\\frac{1}{2}} = -3', NONE), true);
  assert.equal(inRelation('x^{\\frac{1}{2}} = -3', ['9']), false);
  assert.equal(inRelation('x^{\\frac{1}{2}} = 3', ['9']), true);
  assert.equal(inRelation('x^{\\frac{3}{2}} = 1000', ['100']), true);
  assert.equal(inRelation('x^{\\frac{3}{2}} = -1000', NONE), true);
  assert.equal(onBalance('x^{\\frac{1}{2}} = -3', '9'), false);
});

test('an answer may be written as an odd root of a negative number', () => {
  assert.equal(inRelation('x^3 = -8', ['(-8)^(1/3)']), true);
  assert.equal(inRelation('x^3 = -8', ['(8)^(1/3)']), false);
  assert.equal(inRelation('x^3 = -8', ['-2']), true);
});

test('an inequality with an odd root is judged on both sides of zero', () => {
  const state = (text) => onServer.parseRelationSource(text, 'x');
  assert.equal(onServer.verifyRelationCandidate(state('x^(1/3) > -2'), -1), true);
  assert.equal(onServer.verifyRelationCandidate(state('x^(1/3) > -2'), -27), false);
  assert.equal(onServer.verifyRelationCandidate(state('x^(1/2) > -2'), -1), null);
});

test('a formula keeps every answer it had', () => {
  // True only where y is not negative, which is all the original asks.
  assert.equal(onBalance('x^{\\frac{3}{2}} = y', 'y^(2/3)'), true);
  assert.equal(onBalance('x^{\\frac{1}{3}} = y', 'y^3'), true);
  assert.equal(onBalance('s^3 = V', 'V^(1/3)', 's'), true);
  assert.equal(onBalance('s^3 = V', '-V^(1/3)', 's'), false);
});

test('the browser checks a candidate by the same rule', () => {
  assert.equal(inBrowser.verifyRelationCandidates, onServer.verifyRelationCandidates);
  const state = inBrowser.parseRelationSource('|x^(1/3)| = 2', 'x');
  assert.deepEqual(inBrowser.verifyRelationCandidates(state, [8, -8, 1]).map(({ valid }) => valid), [true, true, false]);
  const checks = (choice) => [{ candidate: '8', choice: 'valid' }, { candidate: '-8', choice }];
  assert.equal(inRelation('|x^{\\frac{1}{3}}| = 2', ['8', '-8'], checks('valid')), true);
  assert.equal(inRelation('|x^{\\frac{1}{3}}| = 2', ['8', '-8'], checks('extraneous')), false);
});

test('an expression without an odd root comes back as it was given', () => {
  for (const text of ['x^2 + 1/3', 'x^(1/2)', '(x + 1)/3', 'x^(3)', 'sqrt(x) + 0.5', 'x^(6/3)', 'x^y', 'x^(y/3)', 'x^', 'x^(1/3']) {
    assert.equal(onServer.withRealOddRoots(text), text);
  }
  assert.equal(onServer.withRealOddRoots('x^(2/6)'), 'nthRoot(x, 3) ^ (1)');
});
