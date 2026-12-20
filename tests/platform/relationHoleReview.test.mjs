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

/*
 *   2. An OR whose other branch covers the hole: x/x = 1 OR x = 0 holds at every real number (at 0
 *      the second branch is true). The hole check flattened the branches and refused it. The rule:
 *      a point is a hole only when some branch is undefined there AND no defined branch is TRUE
 *      there. (The looser "no branch is defined there" would accept x/x = 1 OR x = 1, which fails
 *      at 0: main accepted that wrongly, and it stays refused.)
 */
test('2. a hole in one branch is covered when another branch is true there', () => {
  // (sqrt(x)^2 = x OR x < 0 is also true everywhere, but main refuses it too: the far scan's
  // rounding of sqrt(x)^2 against x near 1e12, the known residual family, not the hole check.)
  for (const source of ['x/x = 1 OR x = 0', 'x/x = 1 or x = 0', '(1/x)*x = 1 OR x = 0', '\\frac{x}{x} = 1 OR x = 0']) {
    assert.equal(allReals(source), true, `All real numbers refused for ${source}`);
  }
  for (const source of ['x/x = 1', 'x/x = 1 OR x = 1', 'x/x = 1 OR x > 0', 'sqrt(x)^2 = x OR x < -1']) {
    assert.equal(allReals(source), false, `All real numbers accepted for ${source}`);
  }
});
