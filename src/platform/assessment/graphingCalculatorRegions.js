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
 * Pure and bounded: at most REGION_SAMPLES + 1 corners along a boundary.
 */
import { ENTRY_KINDS } from './graphingCalculatorModel.js';

export const REGION_SAMPLES = 160;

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
  for (let index = 0; index <= REGION_SAMPLES; index += 1) {
    const x = x0 + ((x1 - x0) * index) / REGION_SAMPLES;
    const y = boundary.evaluate(x);
    if (y === null) {
      close();
      continue;
    }
    if (!run) run = { xs: [], ys: [] };
    run.xs.push(x);
    run.ys.push(clamp(y));
  }
  close();
  return regions;
};

/** In words, for the row and a screen reader: "below", "above", "left of", "right of". */
export const regionWords = (entry) => {
  if (entry?.kind !== ENTRY_KINDS.INEQUALITY) return '';
  const where = { below: 'below', above: 'above', left: 'left of', right: 'right of' }[entry.side];
  return `Shaded ${where} the ${entry.strict ? 'dashed' : 'solid'} line${entry.strict ? ' (the line is not part of it)' : ''}`;
};
