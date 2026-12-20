/*
 * "ALL REAL NUMBERS" IS JUDGED THE SAME FOR x^2 AND x^{2} (job 2 of lane relation-square-root).
 *
 * The server checks a relation-workspace answer against the original with relationMatchesOriginal
 * (functions/shared/serverGrading/stepAlgebraEquivalence.mjs). For "All real numbers" on an
 * equation between polynomials it decides exactly (polynomialIdentity), but only when
 * isPolynomialIn accepts both sides. isPolynomialIn read an exponent only when it was a bare
 * number, so a LaTeX-authored square (x^{2} -> x ^ (2)) made the side "not a polynomial", and the
 * floating-point region scan judged it instead: (x+1)^2 = x^2 + 2x + 1 was then marked WRONG in its
 * LaTeX form and right in its ASCII form. The exponent is now read through its brackets, as
 * isNaturalExponent in the same file already reads it.
 *
 * NOT FIXED HERE (named, its own finding): an "All real numbers" that is not a polynomial EQUATION,
 * for example (x+1)^2 >= x^2 + 2x + 1, is judged by the region scan in both forms and marked wrong:
 * the scan's widest window (±1e12) sees rounding noise of about ±1e8 in (x+1)^2 - (x^2+2x+1) and
 * reads it as crossings. The last test pins that it is unchanged by this fix. Nor is the region
 * scan's acceptance of an identity whose sides are undefined somewhere (x^(1/2) = sqrt(x)).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { relationMatchesOriginal } from '../../functions/shared/serverGrading/stepAlgebraEquivalence.mjs';
import { parseRelationSource } from '../../functions/shared/toolMath/algebra-relations/algebraRelationFoundation.mjs';
import { latexExponentIdentities } from './helpers/latexExponentIdentities.mjs';

const allRealsVerdict = (source) => {
  const original = parseRelationSource(source, 'x');
  const final = { ...original, branches: [], connective: null, special: 'allReals' };
  return relationMatchesOriginal({ original, final, summary: { kind: 'special', special: 'allReals', solved: true } });
};

test('the three audited identities count as All real numbers in both authored forms', () => {
  for (const [ascii, latex] of [
    ['(x+1)^2 = x^2+2x+1', '(x+1)^{2} = x^{2}+2x+1'],
    ['(5/3)x^2 - (5/4)x^2 = (5/12)x^2', '\\frac{5}{3}x^{2} - \\frac{5}{4}x^{2} = \\frac{5}{12}x^{2}'],
    ['(1/3)(x+1)^2 = (1/3)x^2 + (2/3)x + 1/3', '\\frac{1}{3}(x+1)^{2} = \\frac{1}{3}x^{2} + \\frac{2}{3}x + \\frac{1}{3}'],
  ]) {
    assert.equal(allRealsVerdict(ascii), true, `ASCII ${ascii}`);
    assert.equal(allRealsVerdict(latex), true, `LaTeX ${latex}`);
  }
  // An exponent in two brackets (LaTeX x^{(2)} reads as x ^ ((2))): every bracket is looked through.
  assert.equal(allRealsVerdict('(x+1)^{(2)} = x^{2}+2x+1'), true, 'doubly bracketed exponent');
  // Control: not an identity, in both forms.
  assert.equal(allRealsVerdict('x^2 = x^2+1'), false);
  assert.equal(allRealsVerdict('x^{2} = x^{2}+1'), false);
});

test('a generated set of identities and non-identities (degrees 1 to 4, fractions, nested squares): the same, right verdict in ASCII and in LaTeX', () => {
  const items = latexExponentIdentities();
  assert.ok(items.length >= 200 && items.some((item) => item.identity) && items.some((item) => !item.identity));
  const wrong = [];
  for (const item of items) {
    const ascii = allRealsVerdict(item.ascii);
    const latex = allRealsVerdict(item.latex);
    if (ascii !== item.identity || latex !== item.identity) wrong.push(`${item.identity ? 'identity' : 'not'}: ASCII ${ascii} "${item.ascii}" | LaTeX ${latex} "${item.latex}"`);
  }
  assert.deepEqual(wrong, []);
});

test('a power that is not a whole number from 0 to 10 is not read as a polynomial, bracketed or not: verdicts unchanged', () => {
  // These never reach the exact polynomial check, before or after this fix, in either form. They
  // are judged by the region scan, which today ACCEPTS "All real numbers" for both, although
  // neither side is defined for x < 0 (or at x = 0): the scan skips the points where the original
  // is undefined. That is its own finding (named in the lane's status), not changed here; pinned
  // so that a fix of it shows up as a deliberate change.
  for (const [ascii, latex] of [
    ['x^(1/2) = sqrt(x)', 'x^{\\frac{1}{2}} = \\sqrt{x}'],
    ['x^(-1) = 1/x', 'x^{-1} = \\frac{1}{x}'],
  ]) {
    assert.equal(allRealsVerdict(latex), allRealsVerdict(ascii), `${latex} judged as ${ascii} is`);
    assert.equal(allRealsVerdict(ascii), true, `today's verdict for ${ascii}`);
  }
});

test('not fixed here: an All real numbers that is an inequality is still judged by the region scan in both forms (its own finding)', () => {
  // Pinned as it is today so a later fix of the scan shows up as a deliberate change.
  assert.equal(allRealsVerdict('(x+1)^2 >= x^2+2x+1'), false);
  assert.equal(allRealsVerdict('(x+1)^{2} \\ge x^{2}+2x+1'), false);
});
