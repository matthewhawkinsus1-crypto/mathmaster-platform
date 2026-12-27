/*
 * G1. SOLVE AN EQUATION BY GRAPHING EACH SIDE
 * (docs/plans/2026-12-17-staar-calculator-technique-trainings.md, 2.2 and 3).
 * TEKS A.5A, to be checked against TEA's text.
 *
 * The item names one equation in x with exactly one solution, each side a
 * linear expression in x (`0.4x + 15 = 55`). Five stages, each recomputed here
 * from the technique record and never from anything the browser concluded:
 *
 *   left-graphed           a visible line is y = an expression equivalent to the left side
 *   right-graphed          a visible line is y = an expression equivalent to the right side
 *   window-shows-crossing  the window at submit, or at a window change or a tap, contains the crossing
 *   crossing-read          the crossing was read on those two lines (below)
 *   answer-from-point      the answer box holds the crossing's x (with the units, when the item asks)
 *
 * READING THE CROSSING, BY ANY OF THREE ROUTES (decision D3, accepted
 * alternatives, listed in the catalog):
 *
 *   tap     a gray point tapped (or chosen by its keyboard button) whose two
 *           lines are the left and right lines and whose coordinates are the
 *           crossing the server computes. A tapped point that is not on those
 *           lines, or not where they cross, is refused: the server recomputes
 *           it, so a forged record fails this stage.
 *   trace   the trace (arrow keys, or a tap on a line) landing on the
 *           crossing, on the left or the right line: the keyboard's way.
 *   table   a table of the left or the right side's rule with a row at the
 *           crossing's x: the table shows where the two sides are equal.
 *
 * What this verifies is that the record is CONSISTENT with the routine: the
 * lines, the window and the tapped point are reported by the browser
 * (section 2.2 of the design says so plainly).
 *
 * Pure.
 */
import { parsePolynomial, samePolynomial } from '../algebraicForm.mjs';
import { sanitizeTechniqueRecord, techniqueNumber } from './techniqueRecord.mjs';

export const SOLVE_BY_GRAPHING_EACH_SIDE = 'solveByGraphingEachSide';

export const SOLVE_BY_GRAPHING_STAGES = /* @__PURE__ */ Object.freeze([
  /* @__PURE__ */ Object.freeze({ id: 'left-graphed', label: 'Left side graphed', coach: 'Graph the left side as its own line: type y = and the left side, or type the whole equation and choose "Make each side its own line".' }),
  /* @__PURE__ */ Object.freeze({ id: 'right-graphed', label: 'Right side graphed', coach: 'Graph the right side as its own line: y = the right side.' }),
  /* @__PURE__ */ Object.freeze({ id: 'window-shows-crossing', label: 'Window shows the crossing', coach: 'The crossing is off the screen. Set the Window (or zoom out) until the two lines cross on the graph.' }),
  /* @__PURE__ */ Object.freeze({ id: 'crossing-read', label: 'Crossing point read', coach: 'Select one of the two lines and choose the gray point where they cross (or trace to it, or read it from a table).' }),
  /* @__PURE__ */ Object.freeze({ id: 'answer-from-point', label: 'Answer from the point', coach: 'The solution is the x-coordinate of the crossing point. Type it in the answer box.' }),
]);

/** The routes a stage may be passed by (decision D3). */
export const SOLVE_BY_GRAPHING_ALTERNATIVES = /* @__PURE__ */ Object.freeze({
  'crossing-read': /* @__PURE__ */ Object.freeze(['tap', 'trace', 'table']),
  'left-graphed': /* @__PURE__ */ Object.freeze(['y = left side', 'the left side alone', 'Make each side its own line']),
  'right-graphed': /* @__PURE__ */ Object.freeze(['y = right side', 'the right side alone', 'Make each side its own line']),
});

/** The largest crossing a student can reasonably bring onto the screen. */
export const SOLVE_BY_GRAPHING_MAX_COORDINATE = 1_000_000;

const text = (value) => String(value ?? '');
const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
/*
 * A typed number: a decimal (12, -2.5, .5) or a fraction (3/4, -7/2). Read
 * here rather than through answerEquivalence.mjs, whose module has effects at
 * load: this file is reached from the tool schema, which a build with the
 * switch off must not change by a byte.
 */
export const readTypedNumber = (value) => {
  const typed = text(value).trim().replace(/[−–]/g, '-').replace(/\s+/g, '');
  const decimal = /^[-+]?(?:\d+\.?\d*|\.\d+)$/;
  if (decimal.test(typed)) return Number(typed);
  const fraction = typed.match(/^([-+]?\d+(?:\.\d+)?)\/(\d+(?:\.\d+)?)$/);
  if (fraction && Number(fraction[2]) !== 0) return Number(fraction[1]) / Number(fraction[2]);
  return Number.NaN;
};

const near = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));

const linearSide = (value) => {
  const polynomial = parsePolynomial(text(value));
  if (!polynomial) return null;
  if ([...polynomial.keys()].some((key) => key !== '' && key !== 'x')) return null;
  return polynomial;
};
const valueAt = (polynomial, x) => (polynomial.get('') || 0) + (polynomial.get('x') || 0) * x;

/**
 * The item's equation, read: its two sides and where they cross. `ok: false`
 * with a reason a teacher can read when the item cannot be a G1 item.
 */
export const readSolveByGraphingItem = (question = {}) => {
  const spec = isObject(question?.calculatorTechnique) ? question.calculatorTechnique : {};
  const equation = text(spec.equation).trim();
  const sides = equation.split('=');
  if (sides.length !== 2 || !sides[0].trim() || !sides[1].trim()) return { ok: false, reason: 'The equation must have exactly one equals sign, with something on each side.' };
  const left = linearSide(sides[0]);
  const right = linearSide(sides[1]);
  if (!left || !right) return { ok: false, reason: 'Each side of the equation must be a linear expression in x (for example 0.4x + 15 = 55).' };
  const slope = (left.get('x') || 0) - (right.get('x') || 0);
  if (Math.abs(slope) < 1e-12) return { ok: false, reason: 'The two sides never cross at one point (no solution, or every x is a solution), so the crossing cannot be read.' };
  const x = techniqueNumber(((right.get('') || 0) - (left.get('') || 0)) / slope);
  const y = techniqueNumber(valueAt(left, x));
  if (x === null || y === null) return { ok: false, reason: 'The crossing could not be computed.' };
  if (Math.abs(x) > SOLVE_BY_GRAPHING_MAX_COORDINATE || Math.abs(y) > SOLVE_BY_GRAPHING_MAX_COORDINATE) {
    return { ok: false, reason: `The crossing (${x}, ${y}) is too far from the origin for a student to bring onto the screen.` };
  }
  const units = text(spec.units).trim().slice(0, 40);
  return {
    ok: true,
    equation,
    leftText: sides[0].trim(),
    rightText: sides[1].trim(),
    left,
    right,
    crossing: { x, y },
    units,
    requireUnits: spec.requireUnits === true && Boolean(units),
  };
};

/** A calculator line as a function of x: `y = expr`, or `expr` alone. null when it is anything else. */
export const lineAsFunction = (lineText) => {
  const raw = text(lineText).replace(/\s+/g, '');
  if (!raw) return null;
  const parts = raw.split('=');
  if (parts.length === 1) return linearSide(parts[0]);
  if (parts.length !== 2) return null;
  if (parts[0] === 'y') return linearSide(parts[1]);
  if (parts[1] === 'y') return linearSide(parts[0]);
  return null;
};

const windowContains = (window, { x, y }) => Boolean(window)
  && x >= window.xMin && x <= window.xMax && y >= window.yMin && y <= window.yMax;

const answerValue = (answer, item) => {
  let typed = text(answer).trim();
  let unitsTyped = false;
  if (item.units) {
    const lower = typed.toLowerCase();
    const unit = item.units.toLowerCase();
    if (lower.endsWith(unit)) {
      typed = typed.slice(0, typed.length - unit.length).trim();
      unitsTyped = true;
    }
  }
  const value = readTypedNumber(typed.replace(/^x\s*=\s*/i, ''));
  return { value: Number.isFinite(value) ? value : null, unitsTyped };
};

/**
 * Each stage's verdict for one record. `{ id, passed, response, route? }` per
 * stage, in SOLVE_BY_GRAPHING_STAGES order. The record is read through
 * sanitizeTechniqueRecord, whatever the browser sent.
 */
export const solveByGraphingStages = (item, work = {}) => {
  const record = sanitizeTechniqueRecord(work?.techniqueRecord) || { state: { lines: [], tables: [], window: null }, actions: [] };
  const visible = record.state.lines.filter((line) => !line.hidden).map((line) => ({ ...line, fn: lineAsFunction(line.text) })).filter((line) => line.fn);
  const leftLines = visible.filter((line) => samePolynomial(line.fn, item.left));
  const rightLines = visible.filter((line) => samePolynomial(line.fn, item.right));
  const leftIds = /* @__PURE__ */ new Set(leftLines.map((line) => line.id));
  const rightIds = /* @__PURE__ */ new Set(rightLines.map((line) => line.id));
  const byId = new Map(visible.map((line) => [line.id, line]));
  const { crossing } = item;

  const windows = [record.state.window, ...record.actions.map((action) => action.window || null)].filter(Boolean);
  const windowShown = windows.some((window) => windowContains(window, crossing));

  // Route 1: a gray point on the two lines, at the true crossing, on both of them.
  const tapped = record.actions.find((action) => action.type === 'point-tapped' && action.via === 'tap'
    && ['intersection', 'solution'].includes(action.kind)
    && action.lineIds.length === 2
    && action.lineIds.some((id) => leftIds.has(id)) && action.lineIds.some((id) => rightIds.has(id))
    && action.lineIds.every((id) => byId.has(id) && near(valueAt(byId.get(id).fn, action.x), action.y))
    && near(action.x, crossing.x) && near(action.y, crossing.y));
  // Route 2: the trace landing on the crossing, on one of the two lines.
  const traced = tapped ? null : record.actions.find((action) => action.type === 'point-tapped' && action.via === 'trace'
    && action.lineIds.length === 1 && (leftIds.has(action.lineIds[0]) || rightIds.has(action.lineIds[0]))
    && near(valueAt(byId.get(action.lineIds[0]).fn, action.x), action.y)
    && near(action.x, crossing.x) && near(action.y, crossing.y));
  // Route 3: a table of either side's rule with a row at the crossing's x.
  const tabled = tapped || traced ? null : record.state.tables.find((table) => {
    const rule = lineAsFunction(table.formula);
    if (!rule || !(samePolynomial(rule, item.left) || samePolynomial(rule, item.right))) return false;
    return table.x.some((cell) => {
      const x = readTypedNumber(cell);
      return Number.isFinite(x) && near(x, crossing.x);
    });
  });
  const readRoute = tapped ? 'tap' : traced ? 'trace' : tabled ? 'table' : null;
  const readAt = tapped || traced;

  const answer = answerValue(work?.answer, item);
  const answerRight = answer.value !== null && near(answer.value, crossing.x) && (!item.requireUnits || answer.unitsTyped);

  return [
    { id: 'left-graphed', passed: leftLines.length > 0, response: leftLines[0]?.text || '' },
    { id: 'right-graphed', passed: rightLines.length > 0, response: rightLines[0]?.text || '' },
    { id: 'window-shows-crossing', passed: windowShown, response: record.state.window ? `x ${record.state.window.xMin} to ${record.state.window.xMax}, y ${record.state.window.yMin} to ${record.state.window.yMax}` : '' },
    { id: 'crossing-read', passed: Boolean(readRoute), route: readRoute, response: readAt ? `(${readAt.x}, ${readAt.y}) by ${readRoute}` : (tabled ? `table of ${tabled.formula}` : '') },
    { id: 'answer-from-point', passed: answerRight, response: text(work?.answer).slice(0, 64), isComplete: text(work?.answer).trim() !== '' },
  ];
};

/**
 * The work a model student produces (Pre-Flight's reference routine): the
 * equation split into its two sides, a window around the crossing, the
 * crossing tapped, its x typed.
 */
export const solveByGraphingReferenceWork = (item) => {
  const { x, y } = item.crossing;
  const spanX = Math.max(10, Math.abs(x) * 0.5);
  const spanY = Math.max(10, Math.abs(y) * 0.5);
  const window = { xMin: x - spanX, xMax: x + spanX, yMin: y - spanY, yMax: y + spanY };
  return {
    answer: item.requireUnits ? `${x} ${item.units}` : String(x),
    techniqueRecord: {
      v: 1,
      techniqueId: SOLVE_BY_GRAPHING_EACH_SIDE,
      state: {
        lines: [{ id: 1, text: `y=${item.leftText}`, hidden: false }, { id: 2, text: `y=${item.rightText}`, hidden: false }],
        tables: [],
        window,
        angleMode: 'radians',
      },
      actions: [
        { type: 'line-added', t: 1000, lineId: 1 },
        { type: 'line-split', t: 2000, lineIds: [1, 2] },
        { type: 'window-set', t: 3000, window },
        { type: 'point-tapped', t: 4000, kind: 'intersection', lineIds: [1, 2], x, y, via: 'tap', window },
      ],
    },
  };
};
