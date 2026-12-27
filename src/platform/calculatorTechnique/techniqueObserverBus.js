/*
 * HOW A TECHNIQUE ITEM WATCHES THE QUESTION'S GRAPHING CALCULATOR
 * (docs/plans/2026-12-17-staar-calculator-technique-trainings.md, 2.1).
 *
 * The technique item never draws a calculator of its own: the student uses
 * the question's graphing calculator, the one QuestionEngine already offers
 * by the calculator policy (calculatorPolicy.js). So the course rule for
 * grades 6 and 7, an assignment set to "no calculator", an assessment context
 * and every gray-point guard apply exactly as they do today: where the policy
 * gives no graphing calculator there is nothing to watch, and the item's
 * technique stages cannot be done.
 *
 * The calculator (GraphingCalculatorPanel.jsx) talks to this bus only inside
 * `if (globalThis.__CALCULATOR_TECHNIQUES__)`, so with the switch off the
 * panel's chunk is byte for byte today's and this module is in no build.
 * While on, the panel tells it two things, and nothing else:
 *
 *   emitTechniqueEvent(event)    a named action (techniqueRecord.mjs), or
 *                                { type: 'state', ... } when a step closes:
 *                                the student left a line, or added, split,
 *                                hid or removed one. Never a key press inside
 *                                a line.
 *   setTechniqueSnapshotSource   how to read the calculator's state now (at
 *                                submit); set on every render and never
 *                                cleared (readTechniqueSnapshot).
 *
 * Only an open technique item listens (setTechniqueListener). With no
 * listener, an event goes nowhere: an ordinary question's calculator is
 * unchanged.
 */
let listener = null;
let snapshotSource = null;

export const setTechniqueListener = (next) => {
  listener = typeof next === 'function' ? next : null;
  return () => {
    if (listener === next) listener = null;
  };
};

export const emitTechniqueEvent = (event) => {
  if (!listener || !event || typeof event !== 'object') return;
  try {
    listener(event);
  } catch {
    // A listener's fault never reaches the calculator.
  }
};

export const setTechniqueSnapshotSource = (source) => {
  snapshotSource = typeof source === 'function' ? source : null;
};

/**
 * The calculator's state now, or, once it has closed, as it last showed it:
 * the panel sets its source on every render and never clears it, so its last
 * source still answers (a student often closes the calculator before
 * answering, and it keeps its lines for the rest of the assignment anyway,
 * graphingLineMemory.js). The next calculator to open replaces it, so a reader
 * asks only when it knows this question's calculator was used: the technique
 * item once it has heard from it, G9 only when calculatorUsed is true. Null
 * when none has opened.
 */
export const readTechniqueSnapshot = () => {
  try {
    return snapshotSource ? snapshotSource() : null;
  } catch {
    return null;
  }
};

/*
 * The calculator's state as the technique record keeps it (techniqueRecord.mjs):
 * its lines and tables from the panel's rows, its window from the board's
 * bounding box [left, top, right, bottom].
 */
export const techniqueSnapshot = (rows = [], view = null, angleMode = 'radians') => {
  const box = Array.isArray(view) && view.length === 4 ? view.map(Number) : null;
  const list = Array.isArray(rows) ? rows : [];
  return {
    lines: list.filter((row) => row && row.type !== 'table').map((row) => ({ id: row.id, text: String(row.text ?? ''), hidden: row.hidden === true })),
    tables: list.filter((row) => row?.type === 'table').map((row) => ({ id: row.id, formula: String(row.formula ?? ''), x: Array.isArray(row.x) ? row.x : [] })),
    window: box ? { xMin: box[0], xMax: box[2], yMin: box[3], yMax: box[1] } : null,
    angleMode: angleMode === 'degrees' ? 'degrees' : 'radians',
  };
};
