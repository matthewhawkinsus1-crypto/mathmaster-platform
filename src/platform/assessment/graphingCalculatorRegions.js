/*
 * THE SHADED SIDE OF AN INEQUALITY (Desmos-like calculator, phase 4).
 *
 * y < 2x + 1 is drawn as its boundary (dashed, because the line itself is not
 * part of the region; solid for ≤ and ≥) and the region below it, shaded in
 * the row's colour. Two inequalities shade two regions, and where both hold
 * the two shadings lie on top of each other and read darker: the region the
 * system's solutions are in. It is a picture of what the student typed,
 * exactly as a line is; nothing here says whether a point is a solution.
 *
 * This module turns an inequality (graphingCalculatorModel.js readInequality)
 * and the view on screen into polygons to fill. The panel hands their
 * corners to JSXGraph as numbers.
 *
 * Pure and bounded: REGION_SAMPLES + 1 corners along a boundary, and a few more at each restriction's end and each
 * asymptote.
 */
import { ENTRY_KINDS } from './graphingCalculatorModel.js';

export const REGION_SAMPLES = 160;
const MAX_EDGES = 8;

/**
 * @param entry  an INEQUALITY entry
 * @param view   [left, top, right, bottom], the board's bounding box
 * @returns {{ xs: number[], ys: number[] }[]}  closed polygons (the last corner joins the first);
 *   [] for anything that is not an inequality, or with none of its region on screen
 */
export const inequalityRegions = (entry, view) => {
  if (entry?.kind !== ENTRY_KINDS.INEQUALITY || !Array.isArray(view) || view.length !== 4) return [];
  const [left, top, right, bottom] = view.map(Number);
  if (![left, top, right, bottom].every(Number.isFinite) || right <= left || top <= bottom) return [];
  // A little past every edge, so the shading's own edge is never on screen.
  const padX = (right - left) * 0.05;
  const padY = (top - bottom) * 0.05;
  const [x0, x1, y0, y1] = [left - padX, right + padX, bottom - padY, top + padY];
  const { boundary, side } = entry;

  if (boundary.kind === ENTRY_KINDS.VERTICAL) {
    const from = side === 'left' ? x0 : Math.max(x0, boundary.x);
    const to = side === 'left' ? Math.min(x1, boundary.x) : x1;
    return to > from ? [{ xs: [from, to, to, from], ys: [y0, y0, y1, y1] }] : [];
  }

  // Along the boundary wherever it is defined: each stretch closes against the bottom (below) or the top (above).
  const edge = side === 'below' ? y0 : y1;
  const clamp = (y) => Math.min(y1, Math.max(y0, y));
  const regions = [];
  let run = null;
  const close = () => {
    if (run && run.xs.length > 1) {
      const onScreen = side === 'below' ? run.ys.some((y) => y > y0) : run.ys.some((y) => y < y1);
      if (onScreen) regions.push({ xs: [...run.xs, run.xs[run.xs.length - 1], run.xs[0]], ys: [...run.ys, edge, edge] });
    }
    run = null;
  };
  // Evenly across the view, and just either side of each number a restriction stops at.
  const nudge = (x1 - x0) * 1e-7;
  const xs = Array.from({ length: REGION_SAMPLES + 1 }, (unused, index) => x0 + ((x1 - x0) * index) / REGION_SAMPLES);
  (Array.isArray(boundary.edges) ? boundary.edges : []).slice(0, MAX_EDGES).forEach((at) => {
    if (Number.isFinite(at) && at > x0 && at < x1) xs.push(at - nudge, at, at + nudge);
  });
  xs.sort((a, b) => a - b);
  const tall = y1 - y0;
  let before = null;
  xs.forEach((x) => {
    const y = boundary.evaluate(x);
    if (y === null) {
      close();
      before = null;
      return;
    }
    // A change taller than the view between two samples is a steep slope or an asymptote (y < 1/(x − 1) at 1).
    // Halving the gap tells them apart: a slope's change shrinks with it, an asymptote's does not. At an
    // asymptote the shading stops on one side and starts again on the other; it is never joined across.
    if (run && before && Math.abs(y - before.y) > tall) {
      let [a, b] = [before, { x, y }];
      for (let step = 0; step < 40 && Math.abs(b.y - a.y) > tall; step += 1) {
        const mid = (a.x + b.x) / 2;
        const at = boundary.evaluate(mid);
        if (at === null || mid === a.x || mid === b.x) break;
        if (Math.abs(at - a.y) >= Math.abs(b.y - at)) b = { x: mid, y: at };
        else a = { x: mid, y: at };
      }
      if (Math.abs(b.y - a.y) > tall) {
        run.xs.push(a.x);
        run.ys.push(clamp(a.y));
        close();
        run = { xs: [b.x], ys: [clamp(b.y)] };
      }
    }
    if (!run) run = { xs: [], ys: [] };
    run.xs.push(x);
    run.ys.push(clamp(y));
    before = { x, y };
  });
  close();
  return regions;
};

/** In words, for the row and a screen reader: "below", "above", "left of", "right of". */
export const regionWords = (entry) => {
  if (entry?.kind !== ENTRY_KINDS.INEQUALITY) return '';
  const where = { below: 'below', above: 'above', left: 'left of', right: 'right of' }[entry.side];
  return `Shaded ${where} the ${entry.strict ? 'dashed' : 'solid'} line${entry.strict ? ' (the line is not part of it)' : ''}`;
};
