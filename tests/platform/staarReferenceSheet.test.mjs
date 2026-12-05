/*
 * MATHMASTER'S ALGEBRA I REFERENCE SHEET FOR STAAR MODE (owner decision 1).
 *
 * The same formulas in the same order and sections as the STAAR Algebra I
 * reference materials (plan section 3, "Tools"), typed with the words a screen
 * reader says, no artwork, registered as `staarAlgebra1` with the owner's
 * approval as its clearance. A formula dropped, added or moved fails here.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { REFERENCE_SHEETS, resolveReferenceSheet, validateReferenceSheet } from '../../src/platform/assessment/referenceSheets.js';
import { STAAR_ALGEBRA1_REFERENCE_SHEET as SHEET } from '../../src/platform/assessment/staarAlgebra1ReferenceSheet.js';

test('it is registered, complete and cleared, and a question can name it', () => {
  assert.equal(REFERENCE_SHEETS.staarAlgebra1, SHEET);
  assert.deepEqual(validateReferenceSheet(SHEET).errors, []);
  assert.equal(resolveReferenceSheet({ referenceSheet: 'staarAlgebra1' }), SHEET);
  assert.equal(SHEET.clearance.on, '2026-12-04');
  assert.match(SHEET.clearance.by, /owner/i);
  assert.match(SHEET.source.name, /^MathMaster/, 'it says it is MathMaster\'s own sheet');
});

test('the sections and formulas are the reference materials\', in their order', () => {
  assert.deepEqual(SHEET.sections.map((section) => section.title), ['Factoring', 'Properties of Exponents', 'Linear Equations', 'Quadratic Equations']);
  assert.deepEqual(SHEET.sections.map((section) => section.items.map((item) => item.label)), [
    ['Perfect square trinomial', 'Perfect square trinomial', 'Difference of squares'],
    ['Product of powers', 'Quotient of powers', 'Power of a power', 'Rational exponent', 'Negative exponent'],
    ['Standard form', 'Slope-intercept form', 'Point-slope form', 'Slope'],
    ['Standard form', 'Vertex form', 'Quadratic formula', 'Axis of symmetry'],
  ]);
  const latex = Object.fromEntries(SHEET.sections.flatMap((section) => section.items.map((item) => [item.id, item.latex])));
  assert.equal(latex['difference-of-squares'], 'a^2-b^2=(a+b)(a-b)');
  assert.equal(latex['standard-form'], 'Ax+By=C');
  assert.equal(latex['slope-intercept'], 'y=mx+b');
  assert.equal(latex['point-slope'], 'y-y_1=m(x-x_1)');
  assert.equal(latex.slope, 'm=\\frac{y_2-y_1}{x_2-x_1}');
  assert.equal(latex['vertex-form'], 'f(x)=a(x-h)^2+k');
  assert.equal(latex['quadratic-formula'], 'x=\\frac{-b\\pm\\sqrt{b^2-4ac}}{2a}');
  assert.equal(latex['axis-of-symmetry'], 'x=\\frac{-b}{2a}');
});

test('every formula has words for a screen reader, and the sheet carries no artwork', () => {
  SHEET.sections.flatMap((section) => section.items).forEach((item) => {
    assert.ok(item.spoken.length > 8, `${item.id} has spoken words`);
    assert.doesNotMatch(item.spoken, /[\\^{}_]/, `${item.id}: words, not LaTeX`);
  });
  assert.equal('figures' in SHEET, false);
  assert.doesNotMatch(JSON.stringify(SHEET.sections), /logo|\.png|\.svg|<svg/i);
});
