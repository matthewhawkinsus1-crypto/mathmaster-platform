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

export const CALCULATOR_TECHNIQUE_TOOL = 'calculatorTechnique';

/** Is this question a calculator technique item, whatever else it says? */
export const isCalculatorTechniqueItem = (question) => Boolean(question) && typeof question === 'object' && (
  question.toolId === CALCULATOR_TECHNIQUE_TOOL
  || question.type === CALCULATOR_TECHNIQUE_TOOL
  || (Boolean(question.calculatorTechnique) && typeof question.calculatorTechnique === 'object')
);

/*
 * PLANE_SPACE is the switch for Plane Space (the `planeSpace` registry tool:
 * "Build it" and "Turn the planes", docs/plans/2026-12-22-tools-reimagined.md,
 * concept 1; the owner's yes of 22 December 2026). OFF as shipped. It is read
 * exactly as CALCULATOR_TECHNIQUES above is: the server imports it, the build
 * defines globalThis.__PLANE_SPACE__ from it (vite.config.js), and every
 * registration of the tool asks `(globalThis.__PLANE_SPACE__ ?? PLANE_SPACE)`.
 * Off, the tool is registered nowhere and is in no file of the build; an item
 * naming it is refused by the tool schema as an unknown tool, and the server
 * holds any submission of one for the teacher ('plane-space-off') instead of
 * taking the browser's verdict.
 *
 * tests/platform/planeSpaceSwitch.test.mjs holds the build's define equal to
 * this constant, and the off state; planeSpaceRegistration.test.mjs the on state.
 */
export const PLANE_SPACE = false;

/** For server code and tests (never folded by a build): is Plane Space on? */
export const planeSpaceOn = () => (globalThis.__PLANE_SPACE__ ?? PLANE_SPACE) === true;

export const PLANE_SPACE_TOOL = 'planeSpace';

/** Is this question a Plane Space item, by its tool id or its type? */
export const isPlaneSpaceItem = (question) => Boolean(question) && typeof question === 'object' && (
  question.toolId === PLANE_SPACE_TOOL
  || question.type === PLANE_SPACE_TOOL
);
