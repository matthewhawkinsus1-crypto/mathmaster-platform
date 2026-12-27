/*
 * "ALL REAL NUMBERS" IS NOT THE ANSWER WHEN THE ORIGINAL HAS A HOLE.
 *
 * x/x = 1 holds for every x except 0, where neither side exists; x^(1/2) = sqrt(x) holds for no
 * negative x. The server's region scan skips the points where the original is undefined, so it
 * ACCEPTED "All real numbers" for these, while it refused (x^2 - 1)/(x - 1) = x + 1 and
 * sqrt(x)^2 = x: inconsistent. "All real numbers" is now refused when the original is undefined at
 * any point of the scan's FINE window (±50, 4,001 points, step 0.025); never the far windows,
 * where large values overflow (2^x = 2^x stays right). An isolated infinite value (1/x at 0) is a
 * hole; a run of infinite values that reaches the window's edge is overflow, not a hole.
 *
 * Limits, by design (named in the lane status): a hole outside ±50, or between the window's grid
 * points (1/(x - 0.3)*(x - 0.3) = 1, where 0.3 is not hit exactly), is not seen; such an answer is
 * still judged as before.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { relationMatchesOriginal } from '../../functions/shared/serverGrading/stepAlgebraEquivalence.mjs';
import { parseRelationSource } from '../../functions/shared/toolMath/algebra-relations/algebraRelationFoundation.mjs';
import { constantDifferenceRelations } from './helpers/constantDifferenceRelations.mjs';
import { latexExponentIdentities } from './helpers/latexExponentIdentities.mjs';

const verdict = (source, special = 'allReals') => {
  const original = parseRelationSource(source, 'x');
  const final = { ...original, branches: [], connective: null, special };
  return relationMatchesOriginal({ original, final, summary: { kind: 'special', special, solved: true } });
};

test('an identity with a hole is not "All real numbers"', () => {
  for (const source of [
    'x^(1/2) = sqrt(x)', 'x^(-1) = 1/x', 'x/x = 1', '\\frac{x+3}{x+3} = 1', '\\frac{2x}{x} = 2',
    '\\frac{1}{x}\\cdot x = 1', '\\frac{x}{x} > 0', 'x^{-2} = \\frac{1}{x^{2}}',
  ]) assert.equal(verdict(source), false, `All real numbers accepted for ${source}`);
});

test('the ones already refused stay refused', () => {
  for (const source of ['(x^2-1)/(x-1) = x+1', '\\sqrt{x}^{2} = x']) assert.equal(verdict(source), false, source);
});

test('true identities defined everywhere stay right, including ones whose values overflow far out', () => {
  for (const source of [
    '\\sqrt{x^{2}} = |x|', 'x^0 = 1', '|x| >= 0', 'x^2 >= 0', '2^x = 2^x', '10^(x^2) = 10^(x^2)',
    'x^2 + 1 > 0', '(x+1)^2 = x^2+2x+1', '\\frac{x^{2}+1}{x^{2}+1} = 1',
  ]) assert.equal(verdict(source), true, `All real numbers refused for ${source}`);
});

test('"No solution" is not touched: a relation with a hole that holds nowhere', () => {
  assert.equal(verdict('x/x = 2', 'noSolution'), true);
  assert.equal(verdict('x/x = 1', 'noSolution'), false);
});

test('the generated identity sets keep their verdicts (every one is defined everywhere)', () => {
  const wrong = [];
  for (const item of latexExponentIdentities()) for (const form of ['ascii', 'latex']) {
    if (verdict(item[form]) !== item.identity) wrong.push(`${form}: ${item[form]}`);
  }
  for (const item of constantDifferenceRelations()) for (const form of ['ascii', 'latex']) {
    if (verdict(item[form]) !== item.allReals) wrong.push(`${form}: ${item[form]}`);
  }
  assert.deepEqual(wrong, []);
});
