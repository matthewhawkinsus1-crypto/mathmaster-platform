/*
 * POINTS OF INTEREST — THE GRAY POINTS A DESMOS-STYLE CALCULATOR SHOWS ON A
 * LINE, AND THE COORDINATES A STUDENT READS BY TAPPING ONE (Desmos-like
 * calculator, phase 1: docs/plans/2026-12-05-desmos-like-calculator.md).
 *
 * The STAAR technique for A.5A, A.5C, A.3C and A.3F/G is: graph it, tap the
 * point, read the coordinates. Select a line (tap it, or click into its box)
 * and its points on screen appear:
 *
 *   x-intercept   where it crosses the x-axis (a zero)
 *   y-intercept   where it crosses the y-axis
 *   minimum, maximum   its turning points
 *   intersection  where it meets each other line
 *   solution      for an equation in x (2x + 3 = 7), where its two sides meet
 *
 * ON ASSESSMENT WORK, NO SOLUTION HINTS (PR #705 review). The last two —
 * where it meets another line, an equation's solution — and the words "no
 * solution" / "every x is a solution" are the answer to a question that asks
 * for them. Every function here that computes one takes `solutions`
 * (calculatorPolicy.js solutionHintsAllowed: never on an exit ticket, quiz,
 * test, secure exam or anything graded as an assessment) and, without it,
 * computes none of them: the gray points, the caption, the hint under the
 * graph and every announcement made from them cannot say what was never
 * computed. Off unless a host says otherwise. Intercepts, minimum and maximum
 * of the one selected line stay wherever key points are on.
 *
 * Every number comes from graphingCalculatorModel.js (findGraphFeatures,
 * findIntersections), which reads only the lines the student typed. Like the
 * handheld commands it stands for, it finds what is ON SCREEN: a crossing off
 * screen is not listed until the student moves or zooms the graph to it.
 *
 * Pure and bounded: no DOM, at most MAX_POINTS points.
 */
import { ENTRY_KINDS, GRAPHING_LIMITS, findGraphFeatures, findIntersections, formatNumber } from './graphingCalculatorModel.js';

export const POINT_KINDS = Object.freeze({
  X_INTERCEPT: 'x-intercept',
  Y_INTERCEPT: 'y-intercept',
  MINIMUM: 'minimum',
  MAXIMUM: 'maximum',
  INTERSECTION: 'intersection',
  SOLUTION: 'solution',
});

/** What a point is called, in words a student reads beside its coordinates. */
export const POINT_KIND_NAMES = Object.freeze({
  [POINT_KINDS.X_INTERCEPT]: 'x-intercept',
  [POINT_KINDS.Y_INTERCEPT]: 'y-intercept',
  [POINT_KINDS.MINIMUM]: 'minimum',
  [POINT_KINDS.MAXIMUM]: 'maximum',
  [POINT_KINDS.INTERSECTION]: 'intersection',
  [POINT_KINDS.SOLUTION]: 'solution',
});

export const MAX_POINTS = 24;

const LINE_KINDS = new Set([ENTRY_KINDS.FUNCTION, ENTRY_KINDS.VERTICAL]);

// An inequality's line is its boundary: its intercepts, its turns and where it meets other lines are a line's.
const asLine = (entry) => (entry?.kind === ENTRY_KINDS.INEQUALITY ? entry.boundary : entry);

/** The graphs a line draws: one, an equation's two sides, or an inequality's boundary. */
export const graphsOf = (entry) => {
  if (!entry) return [];
  if (entry.kind === ENTRY_KINDS.INEQUALITY) return [entry.boundary];
  if (LINE_KINDS.has(entry.kind)) return [entry];
  if (entry.kind === ENTRY_KINDS.EQUATION && Array.isArray(entry.sides)) return entry.sides;
  return [];
};

const tidy = (value) => {
  const rounded = Number(Number(value).toPrecision(12));
  return rounded === 0 ? 0 : rounded;
};

/**
 * @param entries   parsed lines (parseGraphEntries)
 * @param selected  the index of the selected line
 * @param view      [left, top, right, bottom], as the board's bounding box
 * @param solutions where it meets other lines, and an equation's solution:
 *                  only when true (calculatorPolicy.js solutionHintsAllowed)
 * @returns {{ x, y, kinds: string[], lines: number[] }[]} sorted by x; [] when
 *   the selected line draws nothing
 */
export const pointsOfInterest = (entries, selected, view, { solutions = false } = {}) => {
  const list = (Array.isArray(entries) ? entries : []).map(asLine);
  const entry = list[selected];
  if (!entry || !Array.isArray(view) || view.length !== 4) return [];
  const [left, top, right, bottom] = view.map(Number);
  if (![left, top, right, bottom].every(Number.isFinite) || right <= left || top <= bottom) return [];
  const range = { xMin: left, xMax: right, yMin: bottom, yMax: top };
  const found = [];
  const add = (x, y, kind, lines = [selected]) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    found.push({ x: tidy(x), y: tidy(y), kinds: [kind], lines });
  };

  if (entry.kind === ENTRY_KINDS.FUNCTION) {
    const features = findGraphFeatures(entry, { xMin: left, xMax: right });
    features?.zeros.forEach((x) => add(x, 0, POINT_KINDS.X_INTERCEPT));
    if (left <= 0 && right >= 0) {
      const y = entry.evaluate(0);
      if (y !== null) add(0, y, POINT_KINDS.Y_INTERCEPT);
    }
    features?.minima.forEach(({ x, y }) => add(x, y, POINT_KINDS.MINIMUM));
    features?.maxima.forEach(({ x, y }) => add(x, y, POINT_KINDS.MAXIMUM));
  } else if (entry.kind === ENTRY_KINDS.VERTICAL) {
    if (entry.x >= left && entry.x <= right && (!entry.includes || entry.includes(0))) add(entry.x, 0, POINT_KINDS.X_INTERCEPT);
  } else if (entry.kind === ENTRY_KINDS.EQUATION) {
    // An equation's only point is its solution.
    if (solutions !== true) return [];
    const [first, second] = graphsOf(entry);
    const meeting = findIntersections(first, second, range);
    meeting?.points.forEach(({ x, y }) => add(x, y, POINT_KINDS.SOLUTION));
  } else {
    return [];
  }

  // Where the selected line meets every other line on screen.
  if (solutions === true && LINE_KINDS.has(entry.kind)) {
    list.slice(0, GRAPHING_LIMITS.maxEntries).forEach((other, index) => {
      if (index === selected || !LINE_KINDS.has(other?.kind)) return;
      const meeting = findIntersections(entry, other, range);
      meeting?.points
        // A piece of a vertical line (x = 3 {0 ≤ y ≤ 5}) meets a line only where the piece is.
        .filter(({ y }) => [entry, other].every((line) => !line.includes || line.includes(y)))
        .forEach(({ x, y }) => add(x, y, POINT_KINDS.INTERSECTION, [selected, index].sort((a, b) => a - b)));
    });
  }

  // On screen only, and one point where two kinds land together (a line
  // through the origin: its x- and y-intercept are one point).
  const near = Math.max(right - left, top - bottom) / 2000;
  const merged = [];
  found
    .filter(({ x, y }) => x >= left && x <= right && y >= bottom && y <= top)
    .forEach((point) => {
      const same = merged.find((known) => Math.abs(known.x - point.x) <= near && Math.abs(known.y - point.y) <= near);
      if (!same) {
        merged.push({ ...point, kinds: [...point.kinds], lines: [...point.lines] });
        return;
      }
      point.kinds.forEach((kind) => { if (!same.kinds.includes(kind)) same.kinds.push(kind); });
      point.lines.forEach((line) => { if (!same.lines.includes(line)) same.lines.push(line); });
      same.lines.sort((a, b) => a - b);
    });
  return merged.sort((a, b) => a.x - b.x || a.y - b.y).slice(0, MAX_POINTS);
};

/*
 * AN EQUATION IN x WHOSE SIDES NEVER MEET, OR ARE ONE LINE (A.5A: "no
 * solution" and "infinitely many solutions"). Its sides differ by the same
 * amount at every x: 0 means they are one line (every x is a solution), any
 * other number means they never meet (no solution). Read at x across a wide
 * range, not only on screen, because the answer does not depend on where the
 * student is looking. 'same' | 'never-meet' | null (anything else, including
 * one or more crossings, and anything that is not an equation in x).
 */
const RELATION_XS = Object.freeze(Array.from({ length: 41 }, (unused, index) => (index - 20) * 50 + 0.37 * (index % 7)));
export const equationSidesRelation = (entry) => {
  if (entry?.kind !== ENTRY_KINDS.EQUATION || !Array.isArray(entry.sides) || entry.sides.length !== 2) return null;
  const [left, right] = entry.sides;
  const gaps = [];
  for (const x of RELATION_XS) {
    const a = left.evaluate(x);
    const b = right.evaluate(x);
    if (a === null || b === null || !Number.isFinite(a) || !Number.isFinite(b)) continue;
    gaps.push({ gap: a - b, size: Math.max(1, Math.abs(a), Math.abs(b)) });
  }
  if (gaps.length < 10) return null;
  const tolerance = (size) => 1e-9 * size;
  const first = gaps[0].gap;
  if (!gaps.every(({ gap, size }) => Math.abs(gap - first) <= tolerance(size))) return null;
  return gaps.every(({ gap, size }) => Math.abs(gap) <= tolerance(size)) ? 'same' : 'never-meet';
};

/*
 * THE CAPTION UNDER AN EQUATION'S BOX, also read aloud as the student types
 * (aria-live). It says how many solutions there are only with both keyPoints
 * and solutions on (practice, classwork); otherwise (an exit ticket, a quiz, a
 * test, a secure exam) it says the same words for every equation, so neither
 * the caption nor the announcement gives the answer away.
 */
export const equationCaption = (entry, lineName, { keyPoints = false, solutions = false } = {}) => {
  const graphed = `Both sides graphed as the ${lineName}.`;
  if (keyPoints !== true || solutions !== true) return graphed;
  const relation = equationSidesRelation(entry);
  if (relation === 'never-meet') return `${graphed} They never meet: no solution.`;
  if (relation === 'same') return `${graphed} They are the same line: every x is a solution.`;
  return `${graphed} They cross at the solution.`;
};

/*
 * THE SENTENCE UNDER THE GRAPH while key points are on: what tapping does, or
 * (with solutions only) that an equation has no solution or every x. Without
 * solutions an equation's sides are not compared at all.
 *
 * @param points  pointsOfInterest for the selected line, with the same `solutions`
 */
export const pointHint = (entries, selected, points, { solutions = false } = {}) => {
  const entry = Array.isArray(entries) ? entries[selected] : null;
  if (!entry || graphsOf(entry).length === 0) return 'Tap a line to see its points.';
  const line = selected + 1;
  if (solutions === true) {
    // No solution / every x (A.5A): true wherever the student looks.
    const relation = equationSidesRelation(entry);
    if (relation === 'never-meet') return `The two sides of line ${line} never meet, wherever you look: the equation has no solution.`;
    if (relation === 'same') return `The two sides of line ${line} are the same line: every x is a solution (infinitely many solutions).`;
  }
  if (Array.isArray(points) && points.length) return `Tap a gray point on line ${line} to see its coordinates.`;
  if (solutions !== true && entry.kind === ENTRY_KINDS.EQUATION) return `Both sides of line ${line} are graphed. Make each side its own line to see its intercepts.`;
  return solutions === true
    ? `Line ${line} has no intercepts, turns or crossings on screen. Move or zoom to look somewhere else.`
    : `Line ${line} has no intercepts or turns on screen. Move or zoom to look somewhere else.`;
};

/*
 * "WHERE TWO LINES MEET", the panel's list of the crossings of two chosen
 * lines on screen. '' (the section is not drawn) without solutions.
 *
 * @param first, second  { index, entry } of two lines (functions or vertical)
 * @param view           [left, top, right, bottom]
 */
export const whereLinesMeet = (first, second, view, { solutions = false } = {}) => {
  if (solutions !== true || !first || !second || !Array.isArray(view) || view.length !== 4) return '';
  if (first === second) return 'Choose two different lines.';
  const meeting = findIntersections(first.entry, second.entry, { xMin: view[0], xMax: view[2], yMin: view[3], yMax: view[1] });
  if (!meeting) return '';
  const names = `Lines ${first.index + 1} and ${second.index + 1}`;
  if (meeting.together === 'all') return `${names} are the same line on screen.`;
  const point = ({ x, y }) => `(${formatNumber(x)}, ${formatNumber(y)})`;
  const crossings = meeting.points.length ? `${meeting.points.map(point).join('; ')}${meeting.more ? '; and more' : ''}` : '';
  const overlap = meeting.together === 'part' ? `${names} lie on top of each other on part of the screen.` : '';
  if (!crossings) return overlap || `${names} don't meet on screen.`;
  return overlap ? `${crossings}. ${overlap}` : crossings;
};

/** A coordinate as the label beside a point shows it: at most 4 decimals. */
export const labelNumber = (value) => {
  const rounded = Number(Number(value).toFixed(4));
  return formatNumber(rounded === 0 ? 0 : rounded);
};

/** "(2, 7)" — the label a tapped point shows. */
export const pointLabel = ({ x, y }) => `(${labelNumber(x)}, ${labelNumber(y)})`;

/** The point in words, for its button and for a screen reader. */
export const describePoint = (point) => {
  const names = point.kinds.map((kind) => {
    if (kind === POINT_KINDS.INTERSECTION && point.lines.length > 1) return `intersection of lines ${point.lines.map((line) => line + 1).join(' and ')}`;
    return POINT_KIND_NAMES[kind] || kind;
  });
  const words = names.join(' and ');
  return `${words.charAt(0).toUpperCase()}${words.slice(1)}: ${pointLabel(point)}`;
};

// The distance from the origin (the tap) to the segment from a to b.
const distanceToSegment = ([ax, ay], [bx, by]) => {
  const dx = bx - ax;
  const dy = by - ay;
  const length = dx * dx + dy * dy;
  const t = length === 0 ? 0 : Math.max(0, Math.min(1, -(ax * dx + ay * dy) / length));
  return Math.hypot(ax + t * dx, ay + t * dy);
};

/**
 * THE LINE A TAP LANDED ON, within `radius` pixels, or null. A tap means a
 * place on screen, so distance is measured in pixels: along a steep line the
 * nearest part of it is beside the tap, not above it, so each graph is
 * sampled a pixel at a time across the tap's reach.
 *
 * @param entries  parsed lines
 * @param tap      { x, y } in graph units
 * @param scale    { unitsPerPixelX, unitsPerPixelY }
 */
export const nearestLine = (entries, tap, { unitsPerPixelX, unitsPerPixelY, radius = 14 } = {}) => {
  const ux = Number(unitsPerPixelX);
  const uy = Number(unitsPerPixelY);
  if (!(ux > 0) || !(uy > 0) || !Number.isFinite(tap?.x) || !Number.isFinite(tap?.y)) return null;
  let best = null;
  (Array.isArray(entries) ? entries : []).slice(0, GRAPHING_LIMITS.maxEntries).forEach((entry, index) => {
    graphsOf(entry).forEach((graph) => {
      let distance = Infinity;
      if (graph.kind === ENTRY_KINDS.VERTICAL) {
        distance = Math.abs(graph.x - tap.x) / ux;
      } else {
        // In pixels from the tap: each sample, and each piece of line between
        // two samples, since a steep line crosses many pixels between two
        // (Codex review, #705).
        let previous = null;
        for (let step = -radius; step <= radius; step += 1) {
          const y = graph.evaluate(tap.x + step * ux);
          const here = y === null ? null : [step, (y - tap.y) / uy];
          if (here) distance = Math.min(distance, Math.hypot(here[0], here[1]));
          if (here && previous) distance = Math.min(distance, distanceToSegment(previous, here));
          previous = here;
        }
      }
      if (distance <= radius && (!best || distance < best.distance)) best = { index, distance };
    });
  });
  return best ? best.index : null;
};

/*
 * WHERE A LINE'S NUMBER SITS ON THE GRAPH (phase 2). Colour is never the only
 * cue: each line carries the number of its row. The tag sits on the line, on
 * screen, at a place of its own (rows take turns along the width) so two tags
 * rarely land together. null when none of the line is on screen.
 *
 * @param entry  a parsed line
 * @param view   [left, top, right, bottom]
 * @param index  the row's place in the list
 * @returns {{ x, y } | null}
 */
const TAG_PLACES = Object.freeze([0.82, 0.62, 0.42, 0.22, 0.72, 0.52, 0.32, 0.12, 0.92]);
export const lineTagPosition = (entry, view, index = 0) => {
  if (!Array.isArray(view) || view.length !== 4) return null;
  const [left, top, right, bottom] = view.map(Number);
  if (![left, top, right, bottom].every(Number.isFinite) || right <= left || top <= bottom) return null;
  // Plotted points: the tag sits beside the first one on screen.
  if (entry?.kind === ENTRY_KINDS.POINTS) {
    const first = entry.points.find(({ x, y }) => x >= left && x <= right && y >= bottom && y <= top);
    return first ? { x: first.x + (right - left) * 0.035, y: first.y + (top - bottom) * 0.035 } : null;
  }
  const graph = graphsOf(entry)[0];
  if (!graph) return null;
  const place = TAG_PLACES[Math.abs(index) % TAG_PLACES.length];
  if (graph.kind === ENTRY_KINDS.VERTICAL) {
    return graph.x >= left && graph.x <= right ? { x: graph.x, y: top - (top - bottom) * (0.12 + 0.76 * (1 - place)) } : null;
  }
  const inset = (top - bottom) * 0.04;
  // The place of its own first, then outwards from it across the screen.
  for (let step = 0; step <= 48; step += 1) {
    for (const side of step === 0 ? [0] : [1, -1]) {
      const fraction = place + (side * step) / 50;
      if (fraction < 0.03 || fraction > 0.97) continue;
      const x = left + (right - left) * fraction;
      const y = graph.evaluate(x);
      if (y !== null && y <= top - inset && y >= bottom + inset) return { x, y };
    }
  }
  return null;
};

/**
 * THE PLOTTED POINT A TAP LANDED ON (phase 3), within `radius` pixels, or
 * null: { index, point }. A point a student plotted shows its coordinates
 * when tapped, wherever the calculator is: they are the numbers the student
 * typed.
 */
export const nearestPlottedPoint = (entries, tap, { unitsPerPixelX, unitsPerPixelY, radius = 16 } = {}) => {
  const ux = Number(unitsPerPixelX);
  const uy = Number(unitsPerPixelY);
  if (!(ux > 0) || !(uy > 0) || !Number.isFinite(tap?.x) || !Number.isFinite(tap?.y)) return null;
  let best = null;
  (Array.isArray(entries) ? entries : []).slice(0, GRAPHING_LIMITS.maxEntries).forEach((entry, index) => {
    if (entry?.kind !== ENTRY_KINDS.POINTS) return;
    entry.points.forEach((point) => {
      const distance = Math.hypot((point.x - tap.x) / ux, (point.y - tap.y) / uy);
      if (distance <= radius && (!best || distance < best.distance)) best = { index, point, distance };
    });
  });
  return best ? { index: best.index, point: best.point } : null;
};
