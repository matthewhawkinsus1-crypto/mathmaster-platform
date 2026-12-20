/*
 * THE PULL REQUEST'S REVIEW FINDINGS ON THE HOLE CHECK (#856), each a right "All real numbers"
 * that main accepted and the hole check refused. Each test was red on 8aaa2e6d9 (the pull
 * request's head) and on nothing of main's: main accepted every one of these.
 *
 *   1. Nested odd roots: (x^(1/3))^(1/3) = x^(1/9). The real-root rewrite did not reach a power
 *      inside a power it had rewritten, so the inner x^(1/3) went complex over the negatives.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { relationMatchesOriginal } from '../../functions/shared/serverGrading/stepAlgebraEquivalence.mjs';
import { parseRelationSource } from '../../functions/shared/toolMath/algebra-relations/algebraRelationFoundation.mjs';

const allReals = (source) => {
  const original = parseRelationSource(source, 'x');
  const final = { ...original, branches: [], connective: null, special: 'allReals' };
  return relationMatchesOriginal({ original, final, summary: { kind: 'special', special: 'allReals', solved: true } });
};

test('1. nested odd roots are read as real roots all the way in', () => {
  for (const source of [
    '(x^(1/3))^(1/3) = x^(1/9)', '\\left(x^{\\frac{1}{3}}\\right)^{\\frac{1}{3}} = x^{\\frac{1}{9}}',
    '((x^3)^(1/3))^(1/3) = cbrt(x)', '\\left(\\left(x^{3}\\right)^{\\frac{1}{3}}\\right)^{\\frac{1}{3}} = \\sqrt[3]{x}',
  ]) assert.equal(allReals(source), true, `All real numbers refused for ${source}`);
  // Still refused: an even root inside, or a false identity.
  assert.equal(allReals('(x^(1/2))^(1/3) = x^(1/6)'), false);
  assert.equal(allReals('((x^3)^(1/3))^(1/3) = abs(x)^(1/3)'), false);
});
