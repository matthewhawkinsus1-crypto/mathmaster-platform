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

/*
 *   3. Overflow is not a hole: 10^(x^2) - 10^(x^2) = 0 holds everywhere, but for |x| > 17.56
 *      10^(x^2) is Infinity in floating point and Infinity - Infinity is not a number. The rule:
 *      a point is a hole when some part of the expression is undefined or infinite although
 *      every input to that part is finite (0/0, sqrt(-1), 1/0, log(0), 0^(-1)); a value that is
 *      not a number only because an input to it overflowed (Infinity - Infinity, 0 * Infinity)
 *      is not. Where overflow starts for the shapes we author: 10^(x^2) at |x| > 17.557,
 *      e^(x^2) at 26.642, 2^(x^2) at 32; 10^x, e^x and 2^x never inside ±50.
 */
test('3. a value that is not a number only because something overflowed is not a hole', () => {
  for (const source of [
    '10^(x^2) - 10^(x^2) = 0', '0 * 10^(x^2) = 0', '2^(x^2) - 2^(x^2) = 0', 'e^(x^2) - e^(x^2) = 0',
    '10^{x^{2}} - 10^{x^{2}} = 0', '10^(x^2) = 10^(x^2)', '10^(x^2)/10^(x^2) = 1',
  ]) assert.equal(allReals(source), true, `All real numbers refused for ${source}`);
  // A real hole stays a hole, overflow or not around it.
  // (Not caught, before or after, and not by this rule: sqrt(x)^2 = sqrt(x)^2, whose complex
  // middle comes back real at the top, -4 + 0i; a known residual.)
  // A pole of a power: 0 to a negative power is infinite from finite inputs, a hole.
  for (const source of ['x/x = 1', '1/x * x = 1', 'x^(-1) = 1/x', 'log(x^2) = 2*log(abs(x))', '(10^(x^2)*x)/x = 10^(x^2)',
    'x^(-2) - x^(-2) = 0', '(x-3)^(-1) - (x-3)^(-1) = 0', 'x^(-2) * x^2 = 1']) {
    assert.equal(allReals(source), false, `All real numbers accepted for ${source}`);
  }
});

/*
 * Coverage across branches is for an OR only (the lanes lead's ruling on the audit). For any other
 * connective every branch's hole counts, as before: x/x = 1 AND x + 1 > x fails at 0. The
 * workspace never builds an AND original (parseRelationSource sets OR or none), so this is a guard,
 * built here by hand.
 */
test('2b. a hole is covered only across the branches of an OR', () => {
  const judge = (original) => relationMatchesOriginal({
    original, final: { ...original, branches: [], connective: null, special: 'allReals' },
    summary: { kind: 'special', special: 'allReals', solved: true },
  });
  const left = parseRelationSource('x/x = 1', 'x');
  const right = parseRelationSource('x + 1 > x', 'x');
  assert.equal(judge({ ...left, branches: [...left.branches, ...right.branches], connective: 'AND' }), false, 'x/x = 1 AND x + 1 > x');
  assert.equal(allReals('x/x = 1 OR x = 0'), true);
});
