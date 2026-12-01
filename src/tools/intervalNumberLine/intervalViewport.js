/*
 * THE WINDOW THE NUMBER LINE OPENS ON.
 *
 * It used to be fitted around the answer: padded by a third of the spread and
 * rounded to a "nice" step, so x > 3 opened on a line centred near 3 and could
 * be labelled every 2.5 (Thanksgiving packet tool check, 2026-11-21). A line
 * centred on the answer says where the answer is before the student has
 * worked anything out.
 *
 * Now it opens on −10 to 10, labelled by ones, whenever every finite endpoint
 * is on that line. When one is not, it opens on the first plain window that
 * holds them all with a label to spare on each side: twenty labels of 1, 2 or
 * 5 × 10ⁿ, from 0 or symmetric about it (−20 to 20 by 2s, 0 to 20 by 1s,
 * 0 to 1000 by 50s). Every window shows 0, so where the answer sits on it is
 * decided by the numbers, never by centring on it. An item whose numbers are
 * far from 0 and close together (1000 < x < 1050) should author its window.
 *
 * An authored window (min and max on the item) is kept as written whenever
 * the answer is on it, and always under `"autoViewport": false`.
 */
const tidy = (value) => Number(Number(value).toFixed(10));

export const DEFAULT_NUMBER_LINE_WINDOW = Object.freeze({ min: -10, max: 10, labelStep: 1 });

const LABELS = 20;

// Only reached when an end is outside −10 to 10, so never finer than 1.
const plainSteps = function* plainSteps() {
  for (let power = 0; power <= 12; power += 1) {
    for (const factor of [1, 2, 5]) yield tidy(factor * 10 ** power);
  }
};

/** The plain window that holds every value: { min, max, labelStep }. */
export const plainNumberLineWindow = (values = []) => {
  const finite = values.map(Number).filter(Number.isFinite);
  if (!finite.length) return { ...DEFAULT_NUMBER_LINE_WINDOW };
  const low = Math.min(...finite);
  const high = Math.max(...finite);
  if (low >= DEFAULT_NUMBER_LINE_WINDOW.min && high <= DEFAULT_NUMBER_LINE_WINDOW.max) {
    return { ...DEFAULT_NUMBER_LINE_WINDOW };
  }
  // An answer all on one side of 0 starts or ends there; one across it is
  // symmetric about 0.
  const sides = low >= 0 ? [0] : high <= 0 ? [-LABELS] : [-LABELS / 2];
  for (const step of plainSteps()) {
    const fits = (start) => low - step >= start - 1e-9 && high + step <= start + LABELS * step + 1e-9;
    const start = sides.map((labels) => tidy(labels * step)).find(fits);
    if (start !== undefined) return { min: start, max: tidy(start + LABELS * step), labelStep: step };
  }
  return { min: low - 2, max: high + 2, labelStep: null };
};

// An authored window of at most twenty integers is labelled by ones, like the
// default; any other keeps the ticks its span and step give (intervalTicks.js).
const authoredWindow = (min, max) => ({
  min,
  max,
  labelStep: Number.isInteger(min) && Number.isInteger(max) && max - min <= 20 ? 1 : null,
});

/**
 * The window the line opens on, for the authored item and its expected
 * intervals. An authored min and max win: as written under
 * `"autoViewport": false`, and otherwise whenever every finite end of the
 * answer is on them. With none (or one the answer is off), the plain window.
 */
export const deriveInitialViewport = (questionData = {}, expected = []) => {
  const read = (value) => (value === null || value === undefined || value === '' || !Number.isFinite(Number(value)) ? null : Number(value));
  const authoredMin = read(questionData.min);
  const authoredMax = read(questionData.max);
  const authored = authoredMin !== null && authoredMax !== null && authoredMax > authoredMin;

  if (questionData.autoViewport === false) {
    return authored ? authoredWindow(authoredMin, authoredMax) : { ...DEFAULT_NUMBER_LINE_WINDOW };
  }

  const ends = expected.flatMap((interval) => [interval.min, interval.max]).filter(Number.isFinite);
  if (authored && ends.every((end) => end >= authoredMin && end <= authoredMax)) {
    return authoredWindow(authoredMin, authoredMax);
  }
  return plainNumberLineWindow(ends);
};

/**
 * The tick labels' size and spacing for the width the line is shown at. On a
 * phone the line is drawn about half size, so its labels were about 6 px tall;
 * there they are drawn larger, and where twenty-one of them would then touch,
 * every other tick is labelled (the ticks stay).
 */
export const PHONE_LABEL_WIDTH = 620;
export const tickLabelLayout = (viewportWidth, majorTickCount) => {
  const phone = Number.isFinite(viewportWidth) && viewportWidth > 0 && viewportWidth < PHONE_LABEL_WIDTH;
  // SVG user units inside the line's viewBox, like the file's fontSize="12"
  // labels: they scale with the drawing, not with CSS px.
  if (!phone) return { fontSize: 12, labelEvery: 1 }; // px-to-rem-ignore: SVG user units
  return { fontSize: 18, labelEvery: majorTickCount > 11 ? 2 : 1 }; // px-to-rem-ignore: SVG user units
};
