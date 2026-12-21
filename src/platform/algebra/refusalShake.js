/**
 * WHICH REFUSED STEP SHAKES THE SOLVER.
 *
 * The step solver shakes when a student's step is refused (triggerShake in
 * StepByStepAlgebraCore.jsx), and a shake reads as "you were wrong": inside
 * Show the Step it is also counted as a refusal (onSlip). A step can be refused
 * for reasons that are not mistakes at all: an empty box, an entry that could
 * not be read, a tool not finished, the equation having changed underneath.
 * Those keep the plain message each has, and do not shake.
 *
 * The rule is one list of the reasons that are NOT mistakes. Every other
 * reason, including one added later and one not known here, still shakes, so a
 * wrong step is never left without its shake (a wrong simplification `notEqual`,
 * a wrong factorisation `notEquivalent`, wrong quotients `quotients`).
 *
 * Reasons, by where they come from:
 *   Simplify (simplifyEngine.js commitSimplifyPart / checkRegionRewrite):
 *     empty, unreadable, unreadableSide, signsMissing, stale, unchanged
 *   The structure tools (algebraStructureTools.js commitStructureTool and the
 *   Factor, Split, Reduce and Arrange models):
 *     closed, stale, unknown, incomplete, noPairs, unchanged
 */
export const REFUSALS_THAT_ARE_NOT_MISTAKES = Object.freeze([
  // Nothing typed yet, or not yet readable as mathematics.
  'empty',
  'unreadable',
  'unreadableSide',
  // Simplify: a sign not yet chosen for every term inside the parentheses.
  'signsMissing',
  // The equation changed underneath the tool, or the tool was closed.
  'stale',
  'closed',
  'unknown',
  // A tool not finished: a split not complete, a reduction with no pair chosen.
  'incomplete',
  'noPairs',
  // The step would change nothing.
  'unchanged',
]);

/** Does a step refused for this reason shake the solver? */
export const refusalShakes = (reason) => !REFUSALS_THAT_ARE_NOT_MISTAKES.includes(String(reason ?? ''));

export default refusalShakes;
