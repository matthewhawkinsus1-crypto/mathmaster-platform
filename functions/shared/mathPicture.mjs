/*
 * A PICTURE A QUESTION GIVES THE STUDENT TO READ, beside the data displays
 * (dataDisplay.mjs) and by the same road: `stimulus.display`, checked before
 * the server issues it, drawn in the browser from the same numbers, and told
 * to a screen reader in words and a table made here. It says what is drawn and
 * never works out an answer.
 *
 *   setDiagram         { axisLabel, rings: [{ label, region }], beside: [{ label, region }] }   rings run from the inside out
 *   numberLine         { min, max, step, endsOnly, points: [{ value, label }] }
 *   shadedGrid         { across, down, shaded }
 *   chips              { positive, negative }
 *   squaresOnTriangle  { squares: [{ place, area or label }], sides: [{ place, label }] }
 */
export const PICTURE_KINDS = Object.freeze(['setDiagram', 'numberLine', 'shadedGrid', 'chips', 'squaresOnTriangle']);
export const TRIANGLE_PLACES = Object.freeze(['left', 'bottom', 'slanted']);

const PLACE_NAMES = Object.freeze({ left: 'left leg', bottom: 'bottom leg', slanted: 'longest side' });
// What still reads, and can still be counted, on a 390-pixel phone.
const MOST = Object.freeze({ rings: 3, marks: 21, points: 3, across: 10, down: 10, chips: 10, setLabel: 18, squareLabel: 4 });

// Regions and points are P to T: the app may letter the options A to E.
const LETTER = /^[P-T]$/;

const list = (value) => (Array.isArray(value) ? value : []);
const words = (value, most) => typeof value === 'string' && value.trim() !== '' && !value.includes('{{') && value.length <= most;
const finite = (value) => typeof value === 'number' && Number.isFinite(value);
const from = (least, most) => (value) => Number.isInteger(value) && value >= least && value <= most;
const onStep = (value, start, step) => Math.abs((value - start) / step - Math.round((value - start) / step)) < 1e-9;
const distinct = (values) => new Set(values).size === values.length;

const FAULTS = {
  setDiagram: ({ axisLabel, rings, beside }) => {
    const sets = [...list(rings), ...list(beside)];
    if (list(rings).length < 2 || list(rings).length > MOST.rings || list(beside).length > 1) return 'sets';
    if (!sets.every((set) => words(set?.label, MOST.setLabel) && LETTER.test(set?.region))) return 'set_labels';
    if (!distinct(sets.map((set) => set.label)) || !distinct(sets.map((set) => set.region))) return 'set_twice';
    return words(axisLabel, 30) ? null : 'axis_label';
  },
  numberLine: ({ min, max, step, endsOnly, points }) => {
    if (![min, max, step].every(finite) || step <= 0 || max <= min) return 'axis';
    if (!onStep(max, min, step)) return 'axis_does_not_end_on_a_step';
    if ((max - min) / step + 1 > MOST.marks) return 'axis_too_crowded';
    const held = list(points);
    if (held.length < 1 || held.length > MOST.points || !held.every((point) => finite(point?.value))) return 'points';
    if (held.some((point) => point.value < min || point.value > max)) return 'value_off_the_axis';
    const named = held.filter((point) => point.label !== undefined);
    if (named.length && (named.length < held.length || !held.every((point) => LETTER.test(point.label)) || !distinct(held.map((point) => point.label)))) return 'point_labels';
    // A point with a letter is told by its letter. Any other is read from the marks, so it is on one.
    if (held.some((point) => !onStep(point.value, min, named.length ? step / 10 : step))) return 'value_cannot_be_read';
// Apart enough to see: half a mark, and with letters a tenth of the line, so the letters stand apart on a phone.
    const apart = Math.max(step / 2, named.length ? (max - min) / 10 : 0);
    if (held.some((point, index) => held.some((other, at) => at > index && Math.abs(point.value - other.value) < apart - 1e-9))) return 'points_touch';
    return endsOnly && named.length ? 'points' : null;
  },
  shadedGrid: ({ across, down, shaded }) => {
    if (!from(2, MOST.across)(across) || !from(1, MOST.down)(down)) return 'grid';
    return from(0, across * down)(shaded) ? null : 'shaded';
  },
  chips: ({ positive, negative }) => (from(0, MOST.chips)(positive) && from(0, MOST.chips)(negative) && positive + negative > 0 ? null : 'chips'),
  squaresOnTriangle: ({ squares, sides }) => {
    const [areas, lengths] = [list(squares), list(sides)];
    const all = [...areas, ...lengths];
    if (areas.length < 2 || areas.length > 3 || lengths.length > 1) return 'squares';
    const marked = (entry) => (entry.area === undefined ? words(entry.label, MOST.squareLabel) : entry.label === undefined && from(1, 9999)(entry.area));
    if (!all.every((entry) => TRIANGLE_PLACES.includes(entry?.place) && marked(entry)) || !distinct(areas.map((entry) => entry.place))) return 'square_labels';
    if (all.filter((entry) => entry.label === '?').length > 1) return 'two_unknowns';
    const at = Object.fromEntries(areas.map((entry) => [entry.place, entry.area]));
    if (TRIANGLE_PLACES.every((place) => finite(at[place])) && Math.abs(at.left + at.bottom - at.slanted) > 1e-9) return 'not_a_right_triangle';
    if ([at.left, at.bottom].some((leg) => leg >= at.slanted)) return 'not_a_right_triangle';
    // Only a leg has room for a mark beside it.
    return lengths.some((entry) => entry.place === 'slanted' || entry.area !== undefined) ? 'square_labels' : null;
  },
};

/** Why this picture cannot be given to a student, in one word; null when it can. */
export const pictureFault = (picture) => FAULTS[picture.kind](picture);

/** What is written in a square: its area, or a letter or question mark. */
export const squareMark = (entry) => (entry ? entry.area ?? entry.label : '');
const marksOf = ({ min, max, step }) => Math.round((max - min) / step);
/** Where a point is, as the marks show it: at a number, or between two. */
const whereabouts = ({ min, step }, value) => {
  if (onStep(value, min, step)) return String(value);
  const before = min + Math.floor((value - min) / step) * step;
  return `between ${before} and ${before + step}`;
};

/** What the picture is, for someone who cannot see it. */
export const pictureWords = (picture) => {
  switch (picture.kind) {
    case 'setDiagram': return `Set diagram: ${picture.axisLabel}. Each set is a box with a name. Each region has a letter.`;
    case 'numberLine': return picture.endsOnly
      ? `Number line from ${picture.min} to ${picture.max}, cut into ${marksOf(picture)} equal parts. Only the ends have numbers.`
      : `Number line from ${picture.min} to ${picture.max}.`;
    case 'shadedGrid': return `A whole cut into ${picture.across * picture.down} equal parts. Some parts are shaded.`;
    case 'chips': return 'Chips. Each plus chip is 1. Each minus chip is negative 1.';
    default: return 'A right triangle with a square on each side. The number or letter in a square is its area. Not to scale.';
  }
};

/** The same picture as a table: { headers, rows }. */
export const pictureTable = (picture) => {
  switch (picture.kind) {
    case 'setDiagram': return {
      headers: ['Region', 'Where it is'],
      rows: [
        ...picture.rings.map((ring, index) => [ring.region, index ? `Inside ${ring.label}, outside ${picture.rings[index - 1].label}` : `Inside ${ring.label}`]),
        ...list(picture.beside).map((set) => [set.region, `Inside ${set.label}, apart from ${picture.rings.at(-1).label}`]),
      ],
    };
    case 'numberLine': return {
      headers: ['Point', 'Where it is'],
      rows: picture.points.map((point, index) => [point.label || (picture.points.length > 1 ? `Point ${index + 1}` : 'Point'), picture.endsOnly
        ? `At mark ${Math.round((point.value - picture.min) / picture.step)}, counting from ${picture.min}`
        : whereabouts(picture, point.value)]),
    };
    case 'shadedGrid': return { headers: ['Parts', 'How many'], rows: [['Shaded', picture.shaded], ['Not shaded', picture.across * picture.down - picture.shaded]] };
    case 'chips': return { headers: ['Chips', 'How many'], rows: [['Plus', picture.positive], ['Minus', picture.negative]] };
    default: return {
      headers: ['Part', 'What it shows'],
      rows: [
        ...TRIANGLE_PLACES.map((place) => [`Square on the ${PLACE_NAMES[place]}`, squareMark(picture.squares.find((entry) => entry.place === place)) || 'nothing']),
        ...list(picture.sides).map((entry) => [`Length of the ${PLACE_NAMES[entry.place]}`, entry.label]),
      ],
    };
  }
};
