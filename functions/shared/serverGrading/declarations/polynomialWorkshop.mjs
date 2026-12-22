/*
 * Grading declaration for the `polynomialWorkshop` registry tool.
 *
 * Every view is a few typed numbers or coefficient lists and/or <select>
 * choices, checked against values the server recomputes from the question's
 * own coefficients, binomials, dividend/divisor, roots and target — nothing
 * the browser holds that the server does not.
 *
 * Light by design: imported into the grading manifest, which the student
 * app's main bundle, Pre-Flight and the checkpoint writer all read. Never
 * import grading mathematics here — that belongs in ../tools/polynomialWorkshop.mjs.
 */
import { SHARED, declareTool } from '../toolGraderDefinition.mjs';

// The views PolynomialWorkshop.jsx routes to by exact `mode` match; anything
// else (missing, unknown, mis-cased, padded, not a string) renders FactorZero.
const ROUTED_VIEWS = Object.freeze(['multiplyArea', 'addSubtract', 'factorQuadratic', 'division', 'longDivision', 'syntheticDivision', 'graphConnection', 'rationalFeatures', 'synthetic']);

export default declareTool({
  // Work shape v1 — per mode, exactly the state the workshop's inputs hold:
  //   factorZero        { value, factorChoice: 'yes'|'no' }
  //   multiplyArea      { cells: [4 typed coefficients], expanded: 'a, b, c' }
  //                     — or, for a question written with leftFactor /
  //                     rightFactor (any size, any letters):
  //                     { terms: [one typed term per cell, row by row], product }
  //   addSubtract       { opposites: [one typed term per column] (subtracting
  //                     only), sums: [one per column], result }
  //   factorQuadratic   { p, q }
  //   division          { quotient: 'a, b, …', remainder: 'r, …' }
  //   longDivision      { terms: [one typed term per round], products: [one
  //                     typed polynomial per round], differences: [one per
  //                     round], quotient, remainder }
  //   syntheticDivision { r, coefficients: [one per column], products: [one
  //                     per column after the first], sums: [one per column],
  //                     quotient, remainder (a divisor ax + b with a ≠ 1 only) }
  //   graphConnection   { behavior: 'crosses'|'touches', end: <one of four end-behaviour labels> }
  //   rationalFeatures  { choice: 'hole'|'verticalAsymptote'|'zero'|'none' }
  //   synthetic         { root, top: [typed], middle: [typed], bottom: [typed],
  //                       value, quotient: 'x^2+7x+6', factorChoice: 'yes'|'no' }
  //   (both also carry choicesOpenUnanswered: true from a workshop whose
  //   selects open unanswered — judgmentChoices.mjs OWN_CHOICES; older work
  //   has none)
  contractVersion: 1,
  // The flag only says the choices opened unanswered.
  blank: { ignore: ['choicesOpenUnanswered'] },
  // PolynomialWorkshop.jsx: `questionData.mode || 'factorZero'`, then strict
  // `===` against each routed view, falling through to FactorZero. The
  // manifest's generic fallback trims and stringifies the mode, so a padded
  // ' division ' would resolve to division there while the screen shows
  // FactorZero; this reproduces the screen exactly.
  defaultMode: 'factorZero',
  resolveMode: (question) => {
    const mode = question?.mode || 'factorZero';
    return ROUTED_VIEWS.includes(mode) ? mode : 'factorZero';
  },
  modes: {
    factorZero: SHARED,
    multiplyArea: SHARED,
    addSubtract: SHARED,
    factorQuadratic: SHARED,
    division: SHARED,
    longDivision: SHARED,
    syntheticDivision: SHARED,
    graphConnection: SHARED,
    rationalFeatures: SHARED,
    synthetic: SHARED,
  },
});
