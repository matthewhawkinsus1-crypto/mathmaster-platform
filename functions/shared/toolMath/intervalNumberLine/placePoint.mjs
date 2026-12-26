/*
 * PLACE A POINT ON THE NUMBER LINE: the question, the answer, and the one rule
 * that marks it, for the browser, the classroom grader and My Math Path.
 *
 *   question  { min, max, labelStep, snapStep, pointTolerance,
 *               points: [{ label: 'A', value: -2.5 }] }       value: the key
 *   answer    { points: [{ label: 'A', value: -2.5 }] }       what was placed
 *
 * THE RULE. A point is right when it is placed within `pointTolerance` of its
 * value, the edge included. With no tolerance it is exact: the very place. A
 * tolerance is for a value the line has no mark for (a square root), and the
 * tool tells the student what it is. Every point must be right.
 */
const EXACT = 1e-9;
const MOST_POINTS = 4;
// On a phone each place is still about 8 pixels wide, and the buttons move by one.
const MOST_PLACES = 40;

const list = (value) => (Array.isArray(value) ? value : []);
// A number, or one written as text. Number(' ') and Number([]) are 0, so a blank key would be marked against 0.
const number = (value) => (typeof value === 'number' || (typeof value === 'string' && value.trim() !== '') ? Number(value) : NaN);
const whole = (value) => Math.abs(value - Math.round(value)) < 1e-6;

/** The line and the points to place, without where they belong: what a student may have. */
export const publicPlacePoint = (question = {}) => ({
  mode: 'placePoint',
  min: number(question.min),
  max: number(question.max),
  labelStep: number(question.labelStep ?? 1),
  snapStep: number(question.snapStep ?? question.step ?? 1),
  pointTolerance: Math.max(0, number(question.pointTolerance ?? 0)),
  points: list(question.points).map((point) => ({ label: String(point?.label ?? '').trim() })),
});

/** The key: what a grader holds. */
export const placePointKey = (question = {}) => ({
  points: list(question.points).map((point) => ({ label: String(point?.label ?? '').trim(), value: number(point?.value) })),
  tolerance: publicPlacePoint(question).pointTolerance,
});

/** Why this question cannot be asked, in a word; null when it can. */
export const placePointFault = (question = {}) => {
  const { min, max, labelStep, snapStep, pointTolerance } = publicPlacePoint(question);
  const { points } = placePointKey(question);
  if (![min, max, labelStep, snapStep, pointTolerance].every(Number.isFinite) || snapStep <= 0 || labelStep <= 0 || max <= min) return 'line';
  if (![min / labelStep, max / labelStep, labelStep / snapStep].every(whole)) return 'line_marks';
  if ((max - min) / snapStep > MOST_PLACES + EXACT) return 'line_too_crowded';
  if (points.length < 1 || points.length > MOST_POINTS) return 'points';
  if (points.some((point) => !/^[A-Z]$/.test(point.label)) || new Set(points.map((point) => point.label)).size < points.length) return 'point_labels';
  if (points.some((point) => !Number.isFinite(point.value))) return 'no_key';
  if (points.some((point) => point.value < min || point.value > max)) return 'point_off_the_line';
  // The marker starts at the left end, so a point that belongs there would be given.
  if (points.some((point) => Math.abs(point.value - min) <= pointTolerance + EXACT)) return 'point_at_the_start';
  // A place the student can reach has to be right.
  if (points.some((point) => Math.abs(point.value - Math.round(point.value / snapStep) * snapStep) > pointTolerance + 1e-6)) return 'point_between_places';
  // A tolerance that takes the next labelled number would mark a misreading right.
  return pointTolerance >= labelStep / 2 ? 'tolerance_too_wide' : null;
};

/** One line per point asked for: was it placed, and is it right? */
export const gradePlacedPoints = (key, work) => {
  const placed = list(work?.points);
  return list(key?.points).map(({ label, value }) => {
    const found = placed.filter((point) => point && typeof point === 'object' && point.label === label);
    const at = found.length === 1 && typeof found[0].value === 'number' ? found[0].value : NaN;
    return {
      label,
      at: Number.isFinite(at) ? at : null,
      isCorrect: Number.isFinite(value) && Math.abs(at - value) <= Math.max(0, Number(key.tolerance) || 0) + EXACT,
    };
  });
};

const say = (value) => String(Number(Number(value).toFixed(6))).replace('-', '−');

/**
 * Where a place is, in the words of someone looking at the line: beside which
 * printed number, and how many marks past it. Never its value where no number
 * is printed, because reading that is the question.
 */
export const placeInWords = (value, { min, labelStep, snapStep }) => {
  const below = min + Math.floor((value - min) / labelStep + 1e-6) * labelStep;
  const marks = Math.round((value - below) / snapStep);
  return marks === 0 ? `at ${say(below)}` : `${marks} ${marks === 1 ? 'mark' : 'marks'} to the right of ${say(below)}`;
};

/** The line itself, in words. */
export const lineInWords = ({ min, max, labelStep, snapStep }) => {
  const spaces = Math.round(labelStep / snapStep);
  const between = spaces === 1 ? '' : ` There are ${spaces} equal spaces from one number to the next.`;
  return `Number line from ${say(min)} to ${say(max)}. The numbers go up by ${say(labelStep)}.${between}`;
};
