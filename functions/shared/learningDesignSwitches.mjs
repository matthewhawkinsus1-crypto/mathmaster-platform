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

/*
 * MOVING_EXPLANATIONS: the steps of a worked example the tool itself plays move
 * (docs/plans/2026-12-22-moving-mini-explanations-design.md). OFF as shipped.
 * Only the browser reads it: vite.config.js defines
 * globalThis.__MOVING_EXPLANATIONS__ from it, so off, no line of it is in the
 * build. Off, an example is drawn as the still lines it has always been.
 * tests/platform/movingExplanations.test.mjs holds both states.
 */
export const MOVING_EXPLANATIONS = false;

/*
 * CLASSWORK_NOTES: a teacher may open Classwork with fill-in-the-word note
 * cards (docs/plans/2026-12-22-guided-notes-design.md). OFF as shipped. Only
 * the browser reads it: vite.config.js defines globalThis.__CLASSWORK_NOTES__
 * from it. Off, Pre-Flight does not offer them, nothing about them is saved,
 * and a student sees none, whatever an assignment says. Turning it on turns
 * no notes on: that is each teacher's choice, assignment by assignment.
 * tests/platform/classworkNotes.test.mjs holds both states.
 */
export const CLASSWORK_NOTES = false;

/*
 * NOTES_FIXED_EXAMPLE: a note card's example is drawn clear of every version of
 * every question in the lesson, so a question whose numbers are each student's
 * own can have one too (src/platform/supports/workedExample/fixedExample.js,
 * docs/plans/2026-12-30-same-numbers-for-watch-it.md). OFF as shipped, and
 * nothing asks it yet: the line that does belongs to the note cards. Only the
 * browser reads it; vite.config.js defines globalThis.__NOTES_FIXED_EXAMPLE__.
 * tests/platform/fixedExample.test.mjs holds what is drawn, and the switch.
 */
export const NOTES_FIXED_EXAMPLE = false;

/*
 * HELD_RESULTS_WAIT: the evidence record of an answer to a Quiz or Test
 * question whose results the teacher still holds waits for the release, then
 * counts (functions/lib/heldResults.js; the owner's Q482, 2026-12-24). OFF as
 * shipped. The server asks heldResultsWaitOn; the teacher's pages, which then
 * read the waiting records too, ask globalThis.__HELD_RESULTS_WAIT__, which
 * vite.config.js defines from it. Off, no answer waits and no page reads more
 * than it did. Records already written are never moved by turning it on.
 * tests/platform/heldResults.test.mjs and tests/integration/heldResults.test.mjs
 * hold both states.
 */
export const HELD_RESULTS_WAIT = false;
export const heldResultsWaitOn = () => (globalThis.__HELD_RESULTS_WAIT__ ?? HELD_RESULTS_WAIT) === true;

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
