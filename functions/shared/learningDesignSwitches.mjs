/*
 * THE LEARNING DESIGNS' SWITCHES: ONE CONSTANT, READ BY THE SERVER AND BY THE
 * BUILD (docs/plans/2026-12-17-staar-calculator-technique-trainings.md,
 * section 8).
 *
 * CALCULATOR_TECHNIQUES is the switch for calculator technique items (the
 * `calculatorTechnique` registry tool). OFF as shipped. Flipping it is this
 * one line.
 *
 *   The server imports it (calculatorTechniquesOn below). While off, the
 *   tool's grader answers "ungraded: calculator-techniques-off" for every
 *   technique item, so ingestion holds the work for the teacher and the bell
 *   path closes it as unsupported: nothing is credited on the browser's word.
 *
 *   The build reads the same constant: vite.config.js defines
 *   globalThis.__CALCULATOR_TECHNIQUES__ from it. Browser code asks that
 *   constant, so off the minifier drops every technique branch, and the
 *   tool is not in the build's registry at all (not one first-load byte).
 *
 * Every registration of the tool (catalog, registry, schema, grading manifest,
 * graders) asks `(globalThis.__CALCULATOR_TECHNIQUES__ ?? CALCULATOR_TECHNIQUES)`:
 * in a build that is the build's constant, on the server and in tests this
 * module's. Off, the tool is registered nowhere: an item naming it is refused
 * by the tool schema as an unknown tool (so it cannot be assigned), and the
 * server holds any submission of one for the teacher (submissionIngestion.mjs,
 * 'calculator-techniques-off') instead of taking the browser's verdict.
 *
 * tests/platform/calculatorTechniqueSwitch.test.mjs holds the build's define
 * equal to this constant, and both states.
 */
export const CALCULATOR_TECHNIQUES = false;

/** For server code and tests (never folded by a build): is the feature on? */
export const calculatorTechniquesOn = () => (globalThis.__CALCULATOR_TECHNIQUES__ ?? CALCULATOR_TECHNIQUES) === true;

/*
 * MASTERED NEEDS A HARDER QUESTION RIGHT (the owner, 2026-12-22;
 * docs/handoffs/lanes/mastered-needs-right.md). Two switches, both OFF as
 * shipped, each one line, read by the server and (vite.config.js) by the build.
 *
 *   RECORD_RIGHT_BY_DOK   the scorer also records how many questions were
 *                         answered right at each DOK level. No level, number
 *                         or screen changes.
 *   MASTERED_NEEDS_HARDER_RIGHT   Mastered needs a DOK-3 question RIGHT, not
 *                         only answered (masteryRule.mjs). It does nothing
 *                         unless RECORD_RIGHT_BY_DOK is on too.
 */
export const RECORD_RIGHT_BY_DOK = false;
export const MASTERED_NEEDS_HARDER_RIGHT = false;

/** Is the scorer recording right answers by DOK level? */
export const recordRightByDokOn = () => (globalThis.__RECORD_RIGHT_BY_DOK__ ?? RECORD_RIGHT_BY_DOK) === true;

/** Does Mastered need a DOK-3 question right? Only ever with the recording on. */
export const masteredNeedsHarderRightOn = () => (globalThis.__RECORD_RIGHT_BY_DOK__ ?? RECORD_RIGHT_BY_DOK) === true
  && (globalThis.__MASTERED_NEEDS_HARDER_RIGHT__ ?? MASTERED_NEEDS_HARDER_RIGHT) === true;

export const CALCULATOR_TECHNIQUE_TOOL = 'calculatorTechnique';

/** Is this question a calculator technique item, whatever else it says? */
export const isCalculatorTechniqueItem = (question) => Boolean(question) && typeof question === 'object' && (
  question.toolId === CALCULATOR_TECHNIQUE_TOOL
  || question.type === CALCULATOR_TECHNIQUE_TOOL
  || (Boolean(question.calculatorTechnique) && typeof question.calculatorTechnique === 'object')
);
