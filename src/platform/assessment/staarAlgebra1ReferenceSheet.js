/*
 * MATHMASTER'S ALGEBRA I REFERENCE SHEET, FOR STAAR MODE (TL07, owner decision 1).
 *
 * The owner decided (2026-12-04, docs/plans/2026-12-04-staar-mode-and-dol5-review.md,
 * section 5, decision 1): MathMaster's OWN sheet, with the same formulas in the
 * same order and the same sections as the STAAR Algebra I reference materials
 * (section 3, "Tools"), typed as text so a screen reader can read it, with no
 * TEA logo or STAAR artwork. That decision is this sheet's clearance.
 *
 * Every formula is LaTeX for the eye and plain words for the ear. Order matters
 * (a student who learns where a formula sits finds it there on test day):
 * tests/platform/staarReferenceSheet.test.mjs holds the sections and items to
 * this order.
 */

export const STAAR_ALGEBRA1_SHEET_ID = 'staarAlgebra1';

const item = (id, label, latex, spoken) => Object.freeze({ id, label, latex, spoken });
const section = (id, title, items) => Object.freeze({ id, title, items: Object.freeze(items) });

export const STAAR_ALGEBRA1_REFERENCE_SHEET = Object.freeze({
  id: STAAR_ALGEBRA1_SHEET_ID,
  title: 'Algebra I Reference Sheet',
  subtitle: 'The formulas of the STAAR Algebra I reference materials, in the same order',
  buttonLabel: 'References',
  source: Object.freeze({
    name: 'MathMaster, written to match the formulas, sections and order of the STAAR Algebra I reference materials',
    edition: '2026',
  }),
  clearance: Object.freeze({
    by: 'The MathMaster owner (STAAR mode plan, decision 1)',
    on: '2026-12-04',
    note: 'MathMaster\'s own typed sheet with the same formulas in the same order and sections; no TEA logo or artwork.',
  }),
  sections: Object.freeze([
    section('factoring', 'Factoring', [
      item('perfect-square-sum', 'Perfect square trinomial', 'a^2+2ab+b^2=(a+b)^2', 'a squared plus 2 a b plus b squared equals the quantity a plus b, squared'),
      item('perfect-square-difference', 'Perfect square trinomial', 'a^2-2ab+b^2=(a-b)^2', 'a squared minus 2 a b plus b squared equals the quantity a minus b, squared'),
      item('difference-of-squares', 'Difference of squares', 'a^2-b^2=(a+b)(a-b)', 'a squared minus b squared equals the quantity a plus b times the quantity a minus b'),
    ]),
    section('exponents', 'Properties of Exponents', [
      item('product', 'Product of powers', 'a^m\\cdot a^n=a^{m+n}', 'a to the m times a to the n equals a to the m plus n'),
      item('quotient', 'Quotient of powers', '\\frac{a^m}{a^n}=a^{m-n}', 'a to the m over a to the n equals a to the m minus n'),
      item('power-of-power', 'Power of a power', '\\left(a^m\\right)^n=a^{mn}', 'the quantity a to the m, to the n, equals a to the m times n'),
      item('rational-exponent', 'Rational exponent', 'a^{\\frac{m}{n}}=\\left(\\sqrt[n]{a}\\right)^m=\\sqrt[n]{a^m}', 'a to the m over n equals the n-th root of a, to the m, which equals the n-th root of a to the m'),
      item('negative-exponent', 'Negative exponent', 'a^{-n}=\\frac{1}{a^n}', 'a to the negative n equals 1 over a to the n'),
    ]),
    section('linear', 'Linear Equations', [
      item('standard-form', 'Standard form', 'Ax+By=C', 'A x plus B y equals C'),
      item('slope-intercept', 'Slope-intercept form', 'y=mx+b', 'y equals m x plus b'),
      item('point-slope', 'Point-slope form', 'y-y_1=m(x-x_1)', 'y minus y sub 1 equals m times the quantity x minus x sub 1'),
      item('slope', 'Slope', 'm=\\frac{y_2-y_1}{x_2-x_1}', 'm equals y sub 2 minus y sub 1, over x sub 2 minus x sub 1'),
    ]),
    section('quadratic', 'Quadratic Equations', [
      item('quadratic-standard', 'Standard form', 'f(x)=ax^2+bx+c', 'f of x equals a x squared plus b x plus c'),
      item('vertex-form', 'Vertex form', 'f(x)=a(x-h)^2+k', 'f of x equals a times the quantity x minus h, squared, plus k'),
      item('quadratic-formula', 'Quadratic formula', 'x=\\frac{-b\\pm\\sqrt{b^2-4ac}}{2a}', 'x equals negative b plus or minus the square root of b squared minus 4 a c, all over 2 a'),
      item('axis-of-symmetry', 'Axis of symmetry', 'x=\\frac{-b}{2a}', 'x equals negative b over 2 a'),
    ]),
  ]),
});

export default STAAR_ALGEBRA1_REFERENCE_SHEET;
