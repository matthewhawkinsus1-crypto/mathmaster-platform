/*
 * WHEN GRAPHING SHOWS "YOUR LINE: y = …" (Thanksgiving packet check,
 * 2026-11-21).
 *
 * The readout turns the student's two points back into an equation. Beside a
 * task that states the target — "Graph y = 2x + 3" — it was a free answer
 * check before any Check: a student could drag a point until the readout
 * matched the prompt. Where the task does not state the equation (a story, a
 * table, two given points, a line parallel or perpendicular to another) the
 * readout is what the student has made, and it teaches.
 *
 *   - hints withheld (a DOL, quiz or secure Test): never shown, as before;
 *   - switched off by the item (`lineReadout: "hidden"`) or the assignment
 *     (`lessonSupports.lineReadout: "hidden"`): never shown;
 *   - the task states the target line: shown only once the student has
 *     pressed Check at least once on the item (a miss is a Check);
 *   - otherwise: shown as soon as two points are placed.
 *
 * No React here: tests/platform/graphingLineReadoutPolicy.test.mjs runs it in node.
 */
import { referenceLineOf } from './graphingMath.js';

export const LINE_READOUT = Object.freeze({ AUTO: 'auto', HIDDEN: 'hidden' });
export const LINE_READOUT_VALUES = Object.freeze(Object.values(LINE_READOUT));

// The modes whose own task sentence states the line ("Graph y = 2x + 3",
// "Graph 2x + 3y = 12", "Graph x = 4", "Graph y = 2(x − 3)"), or its point
// and slope ("…through (1, −3) with slope 2"), which is the same thing.
const STATING_MODES = Object.freeze(['slopeIntercept', 'factoredLinear', 'standardForm', 'verticalHorizontal', 'pointSlope']);

// An equation in the item's own words: "=" between two things. A story or a
// table rarely has one; where it does
// ("Let y = the cost"), the readout waits for the first Check, which costs
// the student nothing.
const STATES_AN_EQUATION = /\S\s*[=＝]\s*\S/;
// A point-slope item that names the slope as a number ("with slope 2",
// "slope of −3/4") gives the line as surely as its equation.
const NAMES_A_SLOPE = /\bslope\b(?:\s+of)?\s*[−-]?\s*\(?\d/i;

/**
 * Whether the task the student reads states the line they must graph. The
 * authored prompt is what they read; without one, the tool's own task
 * sentence, which states it in every mode listed above.
 */
export const taskStatesTargetLine = (question = {}) => {
  const mode = question?.mode || 'slopeIntercept';
  if (!STATING_MODES.includes(mode)) return false;
  // Parallel or perpendicular: the task gives another line; finding this
  // one's slope is the question, and the readout shows what was found.
  if (mode === 'pointSlope' && referenceLineOf(question)) return false;
  const prompt = String(question?.prompt ?? '').trim();
  if (!prompt) return true;
  if (STATES_AN_EQUATION.test(prompt)) return true;
  return mode === 'pointSlope' && NAMES_A_SLOPE.test(prompt);
};

/** The switch, from the item first and then the assignment: "hidden" or "auto". */
export const lineReadoutSwitch = (question = {}, assignmentSwitch = null) => (
  question?.lineReadout === LINE_READOUT.HIDDEN || assignmentSwitch === LINE_READOUT.HIDDEN
    ? LINE_READOUT.HIDDEN
    : LINE_READOUT.AUTO
);

/**
 * Whether "Your line: y = …" is on screen. `checked` is whether the student
 * has pressed Check on this item at least once.
 */
export const lineReadoutShown = ({ hintsAllowed = true, question = {}, assignmentSwitch = null, checked = false } = {}) => {
  if (!hintsAllowed) return false;
  if (lineReadoutSwitch(question, assignmentSwitch) === LINE_READOUT.HIDDEN) return false;
  return !taskStatesTargetLine(question) || checked === true;
};
