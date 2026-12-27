/*
 * AN ODD ROOT OF A NEGATIVE IS A REAL NUMBER, NOT A HOLE.
 *
 * The hole check (tests/platform/relationHoles.test.mjs) refused "All real numbers" for
 * (x^3)^(1/3) = x: mathjs takes (-8)^(1/3) as the complex principal root (1 + 1.73i), which is not
 * a real number and read as a hole. In school mathematics it is the real cube root, -2. For
 * "All real numbers" the original is now judged with every constant rational power p/q with q ODD
 * written as nthRoot(base, q)^p, the real root, in the hole check AND in the region scan's values;
 * an even q (x^(1/2)) is left as it is, a hole over the negatives.
 *
 * Why not "a complex value with a negligible imaginary part is real": ((-8)^3)^(1/3) is 4 + 6.93i,
 * not nearly real, so that rule would not make (x^3)^(1/3) = x right at all.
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

test('an odd root identity is "All real numbers", in both authored forms', () => {
  for (const source of [
    '(x^3)^(1/3) = x', '\\left(x^{3}\\right)^{\\frac{1}{3}} = x',
    'x^(1/3) = cbrt(x)', 'x^{\\frac{1}{3}} = \\sqrt[3]{x}',
    '(x^5)^(1/5) = x', '(x^{5})^{\\frac{1}{5}} = x',
    'x^(2/3) = cbrt(x^2)',
  ]) assert.equal(allReals(source), true, `All real numbers refused for ${source}`);
});

test('not fixed here: two spellings of the same root that differ in their last bit are refused by the far scan (its own finding)', () => {
  // nthRoot(x^2, 3) and cbrt(x)^2 are equal but round differently (3.9999999999999996 against 4);
  // at x near 1e12 that gap is larger than the scan's absolute tolerance (1e-8). The same family as
  // (x^2+1)^6 > x^12 and 2^x > 0. Pinned as it is, so a fix of the far scan shows up on purpose.
  assert.equal(allReals('x^{\\frac{2}{3}} = \\sqrt[3]{x^{2}}'), false);
  assert.equal(allReals('cbrt(x)^2 = cbrt(x^2)'), false);
});

test('an even root of a negative is still a hole, and a false identity is still false on the negatives', () => {
  for (const source of [
    'x^(1/2) = sqrt(x)', 'x^{\\frac{1}{2}} = \\sqrt{x}',
    '(x^2)^(1/2) = x', '\\left(x^{2}\\right)^{\\frac{1}{2}} = x',
    // True for x >= 0 only: the real cube root is compared by VALUE on the negatives.
    '(x^3)^(1/3) = abs(x)', '\\left(x^{3}\\right)^{\\frac{1}{3}} = \\left|x\\right|',
    // A hole at 0 stays a hole.
    'x^(-1/3) = 1/cbrt(x)',
  ]) assert.equal(allReals(source), false, `All real numbers accepted for ${source}`);
});
