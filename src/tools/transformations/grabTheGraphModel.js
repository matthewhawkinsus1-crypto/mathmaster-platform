/*
 * GRAB THE GRAPH: WHERE THE HANDLES ARE, AND WHAT MOVING ONE DOES TO a, h, k.
 *
 * No React, no page. The student's graph is y = a|x − h| + k, held as the same
 * three numbers the parameter boxes hold. Two handles stand on it:
 *
 *   the vertex   at (h, k). Moving it changes h and k only.
 *   the arm      at (h + run, k + a·|run|). Moving it changes a only, to the
 *                rise over the run from the vertex to where the handle is put.
 *
 * Both are put down on the half-unit grid. That is why a is a rise over a run
 * and not itself a half: 1/3 (3 across, 1 up) is a point on the grid, and the
 * lab's generated A2.6C items ask for 1/3 and 1/4.
 *
 * The run is where the handle stands, not part of the answer. It is never
 * saved or sent; without one the handle stands on the nearest grid point of
 * its arm (armHandle).
 */
import { evaluateTransformedFunction, normalizeTransformationSpec, resolveTransformationsQuestion } from './transformationsMath.js';

export const GRAB_STEP = 0.5;
/** Shift with an arrow key: the grid's own large step (CoordinatePlane.jsx). */
export const GRAB_LARGE = 5;

const EPS = 1e-6;
const tidy = (value) => Number(Number(value).toFixed(6)) + 0;
const snap = (value) => tidy(Math.round(value / GRAB_STEP) * GRAB_STEP);
const onGrid = (value) => Math.abs(value - snap(value)) < EPS;
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const inWindow = ([x, y], bounds) => x >= bounds.xMin - EPS && x <= bounds.xMax + EPS && y >= bounds.yMin - EPS && y <= bounds.yMax + EPS;

/** The grid point nearest `value` that is inside the window drawn. */
const snapInside = (value, low, high) => clamp(
  snap(value),
  tidy(Math.ceil((low - EPS) / GRAB_STEP) * GRAB_STEP),
  tidy(Math.floor((high + EPS) / GRAB_STEP) * GRAB_STEP),
);
export const gridPoint = ([x, y], bounds) => [snapInside(x, bounds.xMin, bounds.xMax), snapInside(y, bounds.yMin, bounds.yMax)];

/** What a box holds, as the number the lab draws: an empty box draws as 0. */
const drawn = (text) => (Number.isFinite(Number(text)) ? Number(text) : 0);
export const drawnValues = ({ a, h, k }) => ({ a: drawn(a), h: drawn(h), k: drawn(k) });

/** A value as a box holds it: four decimals at most, so 1/3 is "0.3333". */
export const boxText = (value) => String(Number(Number(value).toFixed(4)) + 0);

const armPoint = ({ a, h, k }, run) => [h + run, k + a * Math.abs(run)];
// a comes back from a box as 0.3333, so a point three across is a hair off the
// grid: within the box's own rounding it stands on it.
const nearGrid = (value) => Math.abs(value - snap(value)) <= 0.001;
const halfSteps = (bounds) => {
  const runs = [];
  for (let run = GRAB_STEP; run <= bounds.xMax - bounds.xMin && runs.length < 400; run = tidy(run + GRAB_STEP)) runs.push(run);
  return runs;
};

/**
 * Where the arm's handle stands: [x, y] and its run from the vertex. The run
 * the student left it at while that is inside the window; otherwise a grid
 * point of an arm (one unit out if it can, then the nearest beyond, then the
 * half before, right before left); otherwise where the arm leaves the window.
 */
export const armHandle = (values, bounds, run = null) => {
  const at = (candidate) => {
    const [x, y] = armPoint(values, candidate);
    return { x: nearGrid(x) ? snap(x) : x, y: nearGrid(y) ? snap(y) : y, run: candidate };
  };
  const shows = (candidate) => inWindow(armPoint(values, candidate), bounds);
  if (run && shows(run)) return at(run);
  const runs = halfSteps(bounds);
  const ordered = [...runs.filter((value) => value >= 1), ...runs.filter((value) => value < 1)].flatMap((value) => [value, -value]);
  const best = ordered.find((candidate) => shows(candidate) && armPoint(values, candidate).every(nearGrid));
  if (best) return at(best);
  const visible = [1, -1, GRAB_STEP, -GRAB_STEP].find(shows);
  if (visible) return at(visible);
  const side = values.h + GRAB_STEP <= bounds.xMax ? 1 : -1;
  const edge = values.a > 0 ? bounds.yMax : bounds.yMin;
  const room = values.a ? (edge - values.k) / values.a : 0;
  // A vertex on the window's edge with its arms opening out of it: just outside, where it can still be pulled in.
  return at(side * (room > EPS ? Math.min(room, GRAB_STEP) : GRAB_STEP));
};

/** The vertex put down at `point` (any point): h and k, and nothing else. */
export const moveVertex = (point, bounds) => {
  const [h, k] = gridPoint(point, bounds);
  return { h: boxText(h), k: boxText(k) };
};

/**
 * The arm's handle put down at `point` (any point): a, and where the handle
 * now stands. Straight above or below the vertex there is no slope, and level
 * with it the V is flat: the handle stops a half unit short of both, on the
 * side it came from (`lastRun`) and the side the pointer is on.
 */
export const moveArm = (point, values, bounds, lastRun = 1) => {
  const { a, h, k } = drawnValues(values);
  const [x, y] = gridPoint(point, bounds);
  let run = tidy(x - h);
  if (Math.abs(run) < GRAB_STEP - EPS) {
    const side = Math.abs(point[0] - h) > EPS ? Math.sign(point[0] - h) : Math.sign(lastRun) || 1;
    run = side * GRAB_STEP;
    if (h + run > bounds.xMax + EPS || h + run < bounds.xMin - EPS) run = -run;
  }
  let rise = tidy(y - k);
  if (Math.abs(rise) < GRAB_STEP - EPS) {
    const side = Math.abs(point[1] - k) > EPS ? Math.sign(point[1] - k) : Math.sign(a) || 1;
    rise = side * GRAB_STEP;
    if (k + rise > bounds.yMax + EPS || k + rise < bounds.yMin - EPS) rise = -rise;
  }
  return { a: boxText(rise / Math.abs(run)), run };
};

const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };

/** An arrow key as steps on the grid, or null for any other key. */
export const arrowSteps = (key, large = false) => {
  const steps = ARROWS[key];
  return steps ? steps.map((step) => step * GRAB_STEP * (large ? GRAB_LARGE : 1)) : null;
};

/** The next grid value from `from` in a step's direction: off the grid, the first grid line that way. */
const stepFrom = (from, step) => {
  if (!step || onGrid(from) || nearGrid(from)) return tidy((nearGrid(from) ? snap(from) : from) + step);
  const next = step > 0 ? Math.ceil(from / GRAB_STEP) * GRAB_STEP : Math.floor(from / GRAB_STEP) * GRAB_STEP;
  return tidy(next + step - Math.sign(step) * GRAB_STEP);
};

/** An arrow key on the vertex. Only the coordinate it moves is rewritten. */
export const nudgeVertex = (values, [dx, dy], bounds) => {
  const { h, k } = drawnValues(values);
  const moved = moveVertex([stepFrom(h, dx), stepFrom(k, dy)], bounds);
  return dx ? { h: moved.h } : { k: moved.k };
};

/** An arrow key on the arm's handle, over the vertex's column or row in one press. */
export const nudgeArm = (values, [dx, dy], bounds, run = null) => {
  const { a, h, k } = drawnValues(values);
  const handle = armHandle({ a, h, k }, bounds, run);
  let x = stepFrom(handle.x, dx);
  let y = stepFrom(handle.y, dy);
  if (dx && Math.abs(x - h) < EPS) x = tidy(x + Math.sign(dx) * GRAB_STEP);
  if (dy && Math.abs(y - k) < EPS) y = tidy(y + Math.sign(dy) * GRAB_STEP);
  // At an edge with no grid point past the vertex, the handle stays where it is.
  if (!inWindow([x, y], bounds)) {
    const [insideX, insideY] = gridPoint([x, y], bounds);
    if (Math.abs(insideX - h) < EPS || Math.abs(insideY - k) < EPS) return { a: String(values.a), run: handle.run };
    x = insideX; y = insideY;
  }
  return moveArm([x, y], values, bounds, handle.run);
};

/* ------------------------------------------------------------------ words */

const MINUS = '\u2212';

/** 0.3333 as { top: 1, bottom: 3 }: a rise over a run in half units; null when it is neither. */
export const asFraction = (value) => {
  const size = Math.abs(value);
  for (let bottom = 1; bottom <= 40; bottom += 1) {
    const top = Math.round(size * bottom);
    if (top > 0 && Math.abs(size - top / bottom) <= 0.00005 + EPS) return { top, bottom };
  }
  return null;
};
// h and k as the axes show them (2.5); a as a rise over a run (1/2).
const plain = (value) => String(tidy(Math.abs(value)));
const slope = (value) => {
  const fraction = asFraction(value);
  return fraction && fraction.bottom > 1 ? `${fraction.top}/${fraction.bottom}` : plain(value);
};

/** The student's equation as it is written: "y = (1/3)|x − 2| + 1". */
export const equationText = (values) => {
  const { a, h, k } = drawnValues(values);
  const size = slope(a);
  const front = `${a < 0 ? MINUS : ''}${size === '1' ? '' : size.includes('/') ? `(${size})` : size}`;
  const inside = Math.abs(h) < EPS ? 'x' : `x ${h > 0 ? MINUS : '+'} ${plain(h)}`;
  const end = Math.abs(k) < EPS ? '' : ` ${k > 0 ? '+' : MINUS} ${plain(k)}`;
  return `y = ${front}|${inside}|${end}`;
};

/** The same equation in words a screen reader says whole. */
export const equationWords = (values) => {
  const { a, h, k } = drawnValues(values);
  const size = slope(a);
  const front = `${a < 0 ? 'negative ' : ''}${size === '1' ? '' : `${size.replace('/', ' over ')}${size.includes('/') ? ',' : ''} times `}`;
  const inside = Math.abs(h) < EPS ? 'x' : `x ${h > 0 ? 'minus' : 'plus'} ${plain(h)}`;
  const end = Math.abs(k) < EPS ? '' : `, ${k > 0 ? 'plus' : 'minus'} ${plain(k)}`;
  return `y equals ${front}the absolute value of ${inside}${end}`;
};

export const pointWords = ([x, y]) => `(${tidy(Number(x).toFixed(2))}, ${tidy(Number(y).toFixed(2))})`;

/* ------------------------------------------------------------- where it is */

/**
 * Whether this question's graph can be grabbed: a "match" of an absolute value
 * with no b box, whose target the handles can reach. A target between the grid
 * lines keeps the boxes alone: handles that can never land on it would send a
 * student round in circles.
 */
export const canGrab = (questionData = {}) => {
  const { mode = 'match' } = questionData || {};
  if ((mode || 'match') !== 'match') return false;
  const { family, showB, targetSpec, graphBounds } = resolveTransformationsQuestion(questionData);
  if (family !== 'absolute' || showB) return false;
  const { a, h, k } = targetSpec;
  const window = ['xMin', 'xMax', 'yMin', 'yMax'].map((key) => Number(graphBounds?.[key]));
  if (![a, h, k, ...window].every(Number.isFinite) || Math.abs(a) < EPS || window[0] >= window[1] || window[2] >= window[3]) return false;
  const bounds = { xMin: window[0], xMax: window[1], yMin: window[2], yMax: window[3] };
  if (!inWindow([h, k], bounds) || !onGrid(h) || !onGrid(k)) return false;
  return halfSteps(bounds).flatMap((run) => [run, -run]).some((run) => {
    const point = armPoint({ a, h, k }, run);
    return inWindow(point, bounds) && onGrid(point[1]);
  });
};

/** The arms, from the vertex to the window's edges, as graph points (what a press may take hold of). */
export const armsPath = (values, bounds) => {
  const spec = normalizeTransformationSpec({ type: 'absolute', ...drawnValues(values) }, 'absolute');
  return [bounds.xMin, clamp(spec.h, bounds.xMin, bounds.xMax), bounds.xMax].map((x) => [x, evaluateTransformedFunction(spec, x)]);
};
