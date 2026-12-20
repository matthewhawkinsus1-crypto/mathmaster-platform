/*
 * SIDES THAT DIFFER BY A CONSTANT: "ALL REAL NUMBERS" OR "NO SOLUTION", JUDGED EXACTLY.
 *
 * (x + 3)^2 >= x^2 + 6x + 9 is 0 >= 0 for every x; (x + 1)^2 < x^2 + 2x + 1 is 0 < 0 for none.
 * The server (relationMatchesOriginal) judged these by its region scan, whose widest window (±1e12)
 * sees the sides' rounding difference (about ±1e8) as crossings: every true "All real numbers" for
 * such an inequality, and every right "No solution" for such a relation (an equation included,
 * (x+1)^2 = x^2 + 2x + 2), was REFUSED, in ASCII and in LaTeX alike. One relation between two
 * polynomials whose difference is identically a constant k is now decided exactly, as "k op 0".
 * Anything else still goes to the scan (tests/platform/relationLatexExponentIdentity.test.mjs and
 * the relation suites hold that).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { relationMatchesOriginal } from '../../functions/shared/serverGrading/stepAlgebraEquivalence.mjs';
import { parseRelationSource } from '../../functions/shared/toolMath/algebra-relations/algebraRelationFoundation.mjs';
import { constantDifferenceRelations } from './helpers/constantDifferenceRelations.mjs';

const verdict = (source, special) => {
  const original = parseRelationSource(source, 'x');
  const final = { ...original, branches: [], connective: null, special };
  return relationMatchesOriginal({ original, final, summary: { kind: 'special', special, solved: true } });
};

test('the family (x+h)^2 op x^2+2hx+c and its products: the right special answer counts and the wrong one does not, in both forms', () => {
  const items = constantDifferenceRelations();
  assert.ok(items.filter((item) => item.allReals && item.op !== '=').length >= 120, 'true-for-all inequalities are in the set');
  assert.ok(items.some((item) => !item.allReals), 'false twins are in the set');
  const wrong = [];
  for (const item of items) {
    for (const form of ['ascii', 'latex']) {
      const allReals = verdict(item[form], 'allReals');
      const noSolution = verdict(item[form], 'noSolution');
      if (allReals !== item.allReals) wrong.push(`All real numbers judged ${allReals}: ${item[form]} (k = ${item.k})`);
      if (noSolution !== !item.allReals) wrong.push(`No solution judged ${noSolution}: ${item[form]} (k = ${item.k})`);
    }
  }
  assert.deepEqual(wrong, []);
});

test('the audited examples', () => {
  for (const source of ['x*(x+2) > x^2+2x-1', '(x+2)*(x-2) < x^2', '(x+1)^2 > x^2+2x', '(x+3)^{2} \\ge x^{2}+6x+9']) {
    assert.equal(verdict(source, 'allReals'), true, `All real numbers for ${source}`);
    assert.equal(verdict(source, 'noSolution'), false, `No solution for ${source}`);
  }
  for (const source of ['(x+1)^2 < x^2+2x+1', '(x+1)^2 = x^2+2x+2', '\\left(x+1\\right)^{2} < x^{2}+2x+1']) {
    assert.equal(verdict(source, 'noSolution'), true, `No solution for ${source}`);
    assert.equal(verdict(source, 'allReals'), false, `All real numbers for ${source}`);
  }
  // A constant difference of exactly zero, with fractions: 0 >= 0 holds, 0 > 0 does not.
  assert.equal(verdict('(x+1/3)^2 >= x^2 + (2/3)x + 1/9', 'allReals'), true);
  assert.equal(verdict('(x+1/3)^2 > x^2 + (2/3)x + 1/9', 'noSolution'), true);
});

test('a difference that is not a constant is left to the scan: verdicts as before', () => {
  assert.equal(verdict('x^2 + 1 > 0', 'allReals'), true);
  assert.equal(verdict('x^2 < -1', 'noSolution'), true);
  assert.equal(verdict('(x+1)^2 > x^2', 'allReals'), false, '(x+1)^2 - x^2 = 2x + 1 is not a constant');
  assert.equal(verdict('(x+1)^2 > x^2', 'noSolution'), false);
  // A difference that is 0 at x = 0, 1 and -1 but is not a constant (x^3 - x): the exact check
  // must look at one point more than the degree, and count a product's degree as a sum.
  assert.equal(verdict('x^3 >= x', 'allReals'), false, 'x^3 - x is not a constant');
  assert.equal(verdict('x*(x-1)*(x+1) >= 0', 'allReals'), false, 'x(x - 1)(x + 1) is not a constant');
});

test('not fixed here: x(x+2) with no sign is read as a call of a function x, so no verdict on it can count (its own finding)', () => {
  // Pinned as it is today; the written product x*(x+2) is judged right (above).
  assert.equal(verdict('x(x+2) > x^2+2x-1', 'allReals'), false);
  const original = parseRelationSource('x(x+2) = 3', 'x');
  assert.equal(relationMatchesOriginal({ original, final: parseRelationSource('x = 1 OR x = -3', 'x'), summary: { kind: 'values', values: [-3, 1], solved: true } }), false);
});
