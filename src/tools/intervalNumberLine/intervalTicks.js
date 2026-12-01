/*
 * WHERE THE NUMBER LINE PUTS ITS TICKS.
 *
 * A "nice" step (1, 2, 2.5, 5 × 10ⁿ) labels about six intervals, with a minor
 * tick halfway. An item can also author the step a click or drag moves by.
 * When that step does not fall on those ticks — 0 to 600 by 60 drew ticks at
 * every 50 and labels at every 100, so a click landed on 60, 120, … 420 with
 * no tick under any of them (walkthrough 2026-10-23, Modeling and Solving
 * Linear Inequalities CW 5) — the ticks follow the step instead: one at every
 * step, labelled at a multiple of it that fits. When the nice labels already
 * fall on the step (−10 to 10 by 1, labelled at 5s), they stay, and the minor
 * ticks move to every step instead of halfway between labels.
 */
const tidy = (value) => Number(Number(value).toFixed(10));

export const niceTickStep = (span, targetIntervals = 6) => {
  const safeSpan = Math.max(Math.abs(span), 1e-9);
  const rough = safeSpan / Math.max(1, targetIntervals);
  const power = 10 ** Math.floor(Math.log10(rough));
  const normalized = rough / power;
  const factor = normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 2.5 ? 2.5 : normalized <= 5 ? 5 : 10;
  return tidy(factor * power);
};

const isMultiple = (value, step) => Math.abs(value / step - Math.round(value / step)) < 1e-9;

/**
 * { major, minor } for a line of this span; `snapStep` only when the item
 * authored one. `labelStep` is the step a plain window was chosen by
 * (intervalViewport.js: −10 to 10 by ones): it is labelled at that step, with a
 * tick at every snap step between labels, unless the snap step does not fall
 * on those labels.
 */
export const intervalTickSteps = (span, snapStep = null, labelStep = null) => {
  if (labelStep > 0 && span > 0 && span / labelStep <= 40) {
    const snap = snapStep > 0 ? snapStep : null;
    if (!snap || isMultiple(labelStep, snap)) {
      const minor = snap && snap < labelStep && span / snap <= 40 ? tidy(snap) : tidy(labelStep);
      return { major: tidy(labelStep), minor };
    }
  }
  const major = niceTickStep(span);
  const nice = { major, minor: tidy(major / 2) };
  if (!(snapStep > 0) || !(span > 0) || isMultiple(nice.minor, snapStep)) return nice;
  const count = span / snapStep;
  // Too fine to tick every step (more than 40 on the line): keep the nice ticks.
  if (count > 40) return nice;
  if (isMultiple(major, snapStep)) return { major, minor: tidy(snapStep) };
  const factor = [1, 2, 5, 10].find((candidate) => count / candidate <= 12) ?? 10;
  const labelled = tidy(snapStep * factor);
  return { major: labelled, minor: factor > 1 ? tidy(snapStep) : labelled };
};

/*
 * The tick values from min to max at a step. intervalTickSteps never chooses a
 * step with more than 40 intervals on the line, so at most 41 ticks: the cap is
 * only a guard. (It was 18 for the labelled ticks, which cut −10..10 by ones
 * off at 7: the line's right end had no labels.)
 */
export const MAX_TICKS = 41;
export const ticksFor = (min, max, step, limit = MAX_TICKS) => {
  if (!(step > 0) || !(max > min)) return [];
  const start = Math.ceil((min - 1e-10) / step) * step;
  const out = [];
  for (let value = start; value <= max + 1e-10 && out.length < limit; value += step) {
    out.push(Number(Number(value).toFixed(10)));
  }
  return out;
};
