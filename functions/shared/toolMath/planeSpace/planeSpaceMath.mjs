/*
 * PLANE SPACE: THE EXACT ARITHMETIC OF THREE PLANES
 * (docs/plans/2026-12-22-tools-reimagined.md, concept 1).
 *
 * A plane is four whole numbers [a, b, c, d], meaning ax + by + cz = d.
 *
 * Two things a student does, and one file that decides both:
 *
 *   build   the student tilts and slides three planes. The work is the twelve
 *           whole numbers. How the planes meet is worked out here from those
 *           numbers alone. There is no stored answer: many builds are right.
 *   turn    the student adds a multiple of one equation to another, or
 *           multiplies or divides one. The work is the list of moves. They are
 *           replayed here on the question's own system, an illegal move is
 *           refused, and the last form is checked.
 *
 * Whole numbers only, with no rounding: every product is a BigInt, so a
 * determinant can never lose a digit. The browser draws from this file and
 * the server grades from it.
 *
 * Pure: no React, no page, no clock, nothing random.
 *
 * Every top-level table is marked pure: src/tools/toolSchemas.js imports this
 * file for its question check, and a build with the switch off must drop all
 * of it (tests/platform/planeSpaceSwitch.test.mjs; the off build is byte for
 * byte the build without the tool).
 */

export const PLANE_NAMES = /* @__PURE__ */ Object.freeze(['A', 'B', 'C']);
export const PLANE_VARIABLES = /* @__PURE__ */ Object.freeze(['x', 'y', 'z']);

/** The box the planes are drawn in is [-BOX, BOX] on every axis. */
export const PLANE_SPACE_BOX = 6;

/** What the build controls can reach: x, y and z numbers, and the right side. */
export const BUILD_LIMITS = /* @__PURE__ */ Object.freeze({ coefficient: 3, constant: 15 });

/** What a turn may hold: moves in one answer, the size of a multiplier, the size of any number. */
export const TURN_LIMITS = /* @__PURE__ */ Object.freeze({ moves: 40, multiplier: 12, entry: 1_000_000 });

/** A question's own planes may be a little larger than what the build controls reach. */
const QUESTION_ENTRY_LIMIT = 99;

/**
 * Is the tool fit for a graded check with one try (an Exit Ticket, a Quiz, a Test, a Section Recovery)?
 * Not yet (the owner, Q226): it stays out until its screen-reader words describe the picture without saying
 * how the planes meet. Those words are planeSitsWords below, said where verdicts are withheld; this stays
 * false until the screen audit has judged them, and changes in a patch of its own. Pre-Flight reads this, and a
 * test holds the tool's declared capability (toolCapabilities.js, supportsAssessmentMode) equal to it.
 */
export const PLANE_SPACE_FIT_FOR_GRADED_CHECKS = false;

export const BUILD_GOALS = /* @__PURE__ */ Object.freeze(['onePoint', 'throughPoint', 'noSolutionNoParallel', 'sharedLine']);
export const PLANE_SPACE_MODES = /* @__PURE__ */ Object.freeze(['build', 'turn']);

/** The planes a build opens on when the question names none: three level floors that never meet. */
export const DEFAULT_BUILD_START = /* @__PURE__ */ Object.freeze([
  /* @__PURE__ */ Object.freeze([0, 0, 1, -3]),
  /* @__PURE__ */ Object.freeze([0, 0, 1, 0]),
  /* @__PURE__ */ Object.freeze([0, 0, 1, 3]),
]);

const isWhole = (value) => typeof value === 'number' && Number.isSafeInteger(value);

/** Four whole numbers, not all of a, b, c zero, each no larger than `limit`. */
export const isPlane = (plane, limit = TURN_LIMITS.entry) => Array.isArray(plane)
  && plane.length === 4
  && plane.every((value) => isWhole(value) && Math.abs(value) <= limit)
  && (plane[0] !== 0 || plane[1] !== 0 || plane[2] !== 0);

export const isPlaneTriple = (planes, limit = TURN_LIMITS.entry) => Array.isArray(planes)
  && planes.length === 3
  && planes.every((plane) => isPlane(plane, limit));

/** A plane the build controls can reach. */
export const isBuildablePlane = (plane) => isPlane(plane)
  && Math.abs(plane[0]) <= BUILD_LIMITS.coefficient
  && Math.abs(plane[1]) <= BUILD_LIMITS.coefficient
  && Math.abs(plane[2]) <= BUILD_LIMITS.coefficient
  && Math.abs(plane[3]) <= BUILD_LIMITS.constant;

export const copyPlanes = (planes) => planes.map((plane) => plane.slice(0, 4));

export const samePlaneNumbers = (first, second) => Array.isArray(first) && Array.isArray(second)
  && first.length === second.length
  && first.every((plane, index) => Array.isArray(plane) && Array.isArray(second[index])
    && plane.length === second[index].length
    && plane.every((value, column) => value === second[index][column]));

const absBig = (value) => (value < 0n ? -value : value);
const gcdBig = (first, second) => {
  let a = absBig(first);
  let b = absBig(second);
  while (b) [a, b] = [b, a % b];
  return a;
};

/** Greatest common divisor of whole numbers (0 for all zeros). */
export const gcdOf = (values) => Number(values.reduce((found, value) => gcdBig(found, BigInt(value)), 0n));

/**
 * Rank of a small whole-number matrix, by fraction-free elimination: rows are
 * only ever multiplied and subtracted, then divided by their common divisor,
 * so nothing is rounded.
 */
export const exactRank = (rows) => {
  const matrix = rows.map((row) => row.map((value) => BigInt(value)));
  const columns = matrix[0]?.length || 0;
  let rank = 0;
  for (let column = 0; column < columns && rank < matrix.length; column += 1) {
    let pivot = -1;
    for (let row = rank; row < matrix.length; row += 1) {
      if (matrix[row][column] !== 0n) { pivot = row; break; }
    }
    if (pivot < 0) continue;
    [matrix[rank], matrix[pivot]] = [matrix[pivot], matrix[rank]];
    for (let row = rank + 1; row < matrix.length; row += 1) {
      if (matrix[row][column] === 0n) continue;
      const keep = matrix[rank][column];
      const drop = matrix[row][column];
      matrix[row] = matrix[row].map((value, index) => value * keep - matrix[rank][index] * drop);
      const divisor = matrix[row].reduce(gcdBig, 0n);
      if (divisor > 1n) matrix[row] = matrix[row].map((value) => value / divisor);
    }
    rank += 1;
  }
  return rank;
};

const normalOf = (plane) => plane.slice(0, 3);

/** Do two planes face the same way (parallel, or the same plane)? */
export const planesParallel = (first, second) => exactRank([normalOf(first), normalOf(second)]) < 2;

/** Are two equations names for one plane? */
export const planesIdentical = (first, second) => exactRank([first, second]) < 2;

export const PLANE_PAIRS = /* @__PURE__ */ Object.freeze([
  /* @__PURE__ */ Object.freeze([0, 1]),
  /* @__PURE__ */ Object.freeze([0, 2]),
  /* @__PURE__ */ Object.freeze([1, 2]),
]);

/**
 * How three planes meet.
 *
 *   pairs  for A-B, A-C, B-C: 'same' | 'parallel' | 'line'
 *   all    'point'  one point is on all three
 *          'none'   no point is on all three
 *          'line'   all three share a whole line
 *          'plane'  all three are one plane
 */
export const describeMeeting = (planes) => {
  const pairs = PLANE_PAIRS.map(([first, second]) => ({
    first,
    second,
    relation: planesIdentical(planes[first], planes[second])
      ? 'same'
      : planesParallel(planes[first], planes[second]) ? 'parallel' : 'line',
  }));
  const normalRank = exactRank(planes.map(normalOf));
  const fullRank = exactRank(planes);
  const all = normalRank === 3 ? 'point' : fullRank > normalRank ? 'none' : normalRank === 2 ? 'line' : 'plane';
  return {
    pairs,
    all,
    normalRank,
    fullRank,
    anyParallel: pairs.some((pair) => pair.relation !== 'line'),
    anySame: pairs.some((pair) => pair.relation === 'same'),
  };
};

const det3 = (m) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1])
  - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0])
  + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);

/**
 * The one point on all three planes, as exact fractions, or null when there is
 * not exactly one. Each coordinate is { numerator, denominator } in lowest
 * terms with a positive denominator (Cramer's rule in BigInt).
 */
export const commonPointExact = (planes) => {
  const rows = planes.map((plane) => plane.map((value) => BigInt(value)));
  const normals = rows.map((row) => row.slice(0, 3));
  const determinant = det3(normals);
  if (determinant === 0n) return null;
  return [0, 1, 2].map((column) => {
    const swapped = rows.map((row) => row.slice(0, 3).map((value, index) => (index === column ? row[3] : value)));
    let numerator = det3(swapped);
    let denominator = determinant;
    if (denominator < 0n) { numerator = -numerator; denominator = -denominator; }
    const divisor = gcdBig(numerator, denominator) || 1n;
    return { numerator: Number(numerator / divisor), denominator: Number(denominator / divisor) };
  });
};

/** Is the point (whole numbers) on the plane? */
export const planeThroughPoint = (plane, point) => (
  BigInt(plane[0]) * BigInt(point[0]) + BigInt(plane[1]) * BigInt(point[1]) + BigInt(plane[2]) * BigInt(point[2]) === BigInt(plane[3])
);

const isWholePoint = (point) => Array.isArray(point) && point.length === 3
  && point.every((value) => isWhole(value) && Math.abs(value) <= PLANE_SPACE_BOX);

/* ------------------------------------------------------------------ words */

const MINUS = '\u2212';
const signed = (value) => (value < 0 ? `${MINUS}${Math.abs(value)}` : String(value));

/** "2x − y + z = 3" from [2, -1, 1, 3]. */
export const equationText = (plane) => {
  let left = '';
  normalOf(plane).forEach((value, index) => {
    if (value === 0) return;
    const size = Math.abs(value) === 1 ? '' : String(Math.abs(value));
    if (left === '') left = `${value < 0 ? MINUS : ''}${size}${PLANE_VARIABLES[index]}`;
    else left += ` ${value < 0 ? MINUS : '+'} ${size}${PLANE_VARIABLES[index]}`;
  });
  return `${left || '0'} = ${signed(plane[3])}`;
};

/** "A: x + y + z = 6; B: ...; C: ..." */
export const systemText = (planes) => planes.map((plane, index) => `${PLANE_NAMES[index]}: ${equationText(plane)}`).join('; ');

const PAIR_WORDS = /* @__PURE__ */ Object.freeze({
  same: 'are the same plane',
  parallel: 'are parallel and never meet',
  line: 'meet in a line',
});
const ALL_WORDS = /* @__PURE__ */ Object.freeze({
  point: 'All three meet in one point.',
  none: 'No point is on all three.',
  line: 'All three share a whole line.',
  plane: 'All three are the same plane.',
});

/** The picture in words: one sentence for each pair, then one for all three. */
export const meetingSentences = (planes) => {
  const meeting = describeMeeting(planes);
  return [
    ...meeting.pairs.map((pair) => `${PLANE_NAMES[pair.first]} and ${PLANE_NAMES[pair.second]} ${PAIR_WORDS[pair.relation]}.`),
    ALL_WORDS[meeting.all],
  ];
};

/** What an equation with a missing letter means for its plane, or ''. */
export const axisNote = (plane) => {
  const missing = [0, 1, 2].filter((index) => plane[index] === 0);
  if (missing.length === 2) {
    const kept = [0, 1, 2].find((index) => plane[index] !== 0);
    return `Only ${PLANE_VARIABLES[kept]} is left: this plane cuts straight across the ${PLANE_VARIABLES[kept]}-axis.`;
  }
  if (missing.length === 1) return `No ${PLANE_VARIABLES[missing[0]]}: this plane runs parallel to the ${PLANE_VARIABLES[missing[0]]}-axis.`;
  return '';
};

const listed = (items) => (items.length < 3 ? items.join(' and ') : `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`);
const axesText = (indexes) => `the ${listed(indexes.map((index) => `${PLANE_VARIABLES[index]}-axis`))}`;
/** A place on an axis as it is said aloud: a whole number, a short decimal, or "about" one. */
const placeText = (numerator, denominator) => {
  const value = numerator / denominator;
  const rounded = Math.round(Math.abs(value) * 100) / 100;
  const exact = (Math.abs(numerator) * 100) % Math.abs(denominator) === 0;
  return `${exact ? '' : 'about '}${value < 0 ? MINUS : ''}${rounded}`;
};
/** A whole-number point in lowest terms, its first number that is not 0 made positive. */
const tidyPoint = (point) => {
  const shared = gcdOf(point) || 1;
  const sign = point.find((value) => value !== 0) < 0 ? -1 : 1;
  return point.map((value) => (value / shared) * sign || 0);
};

/**
 * Where one plane sits in the box, in words: the picture of that plane alone, for a reader who cannot
 * see it. It says where the plane crosses each axis, which axes it does not cross, and, for a plane
 * through the centre, a point or two more that it passes through. It is about one plane only, so it
 * tells nothing of how two or three of them lie against each other (the owner, Q226): the same words
 * are right where verdicts are withheld. '' for a row that is no plane.
 */
export const planeSitsWords = (plane) => {
  const normal = normalOf(plane);
  const constant = plane[3];
  const present = [0, 1, 2].filter((index) => normal[index] !== 0);
  const absent = [0, 1, 2].filter((index) => normal[index] === 0);
  if (!present.length) return '';
  if (constant !== 0) {
    const crossings = present.map((index) => `the ${PLANE_VARIABLES[index]}-axis at ${placeText(constant, normal[index])}`);
    // Which crossings lie past the edge of the box is a sentence of its own, so it is heard as one (the owner, Q767).
    const outside = present.filter((index) => Math.abs(constant / normal[index]) > PLANE_SPACE_BOX);
    const outsideWords = outside.length ? ` The ${listed(outside.map((index) => `${PLANE_VARIABLES[index]}-axis`))} ${outside.length === 1 ? 'crossing is' : 'crossings are'} outside the box.` : '';
    return `It crosses ${listed(crossings)}.${outsideWords}${absent.length ? ` It does not cross ${axesText(absent).replace(' and ', ' or the ')}.` : ''}`;
  }
  const [a, b, c] = normal;
  if (absent.length === 2) return `It passes through the centre of the box and holds the whole of ${axesText(absent)}.`;
  if (absent.length === 1) {
    const [first, second] = present;
    const point = [0, 0, 0];
    point[first] = normal[second];
    point[second] = -normal[first];
    return `It passes through the centre of the box and the point ${pointText(tidyPoint(point))}, and holds the whole of ${axesText(absent)}.`;
  }
  return `It passes through the centre of the box and the points ${pointText(tidyPoint([b, -a, 0]))} and ${pointText(tidyPoint([0, c, -b]))}.`;
};

/* --------------------------------------------------- planes on a question */

/**
 * Three planes as a question holds them. A stored assignment is a Firestore
 * document, and Firestore holds no array directly inside an array, so a
 * question names its planes: `{ A: [a, b, c, d], B: [...], C: [...] }`. A list
 * of three is read as well (the student's own work, which travels as text, and
 * a question built in memory). Anything else is null.
 */
export const namedPlanes = (value) => {
  if (Array.isArray(value)) return value;
  if (value && typeof value === 'object') {
    const keys = Object.keys(value);
    if (keys.length === PLANE_NAMES.length && PLANE_NAMES.every((name) => Array.isArray(value[name]))) return PLANE_NAMES.map((name) => value[name]);
  }
  return null;
};

/** Three planes in the form a stored question holds them. */
export const planesByName = (planes) => Object.fromEntries(PLANE_NAMES.map((name, index) => [name, planes[index].slice(0, 4)]));

/* ------------------------------------------------------------------ build */

// The question's own starting planes when they are ones the controls can reach, or null.
const startPlanesOf = (question = {}) => {
  const planes = namedPlanes(question.startPlanes);
  return isPlaneTriple(planes) && planes.every(isBuildablePlane) ? copyPlanes(planes) : null;
};

/** The planes a build question opens on. */
export const buildStartOf = (question = {}) => (
  startPlanesOf(question) || copyPlanes(DEFAULT_BUILD_START)
);

export const buildGoalOf = (question = {}) => (BUILD_GOALS.includes(question.goal) ? question.goal : 'onePoint');

/** The point a 'throughPoint' build must pass through, or null. */
export const throughPointOf = (question = {}) => (isWholePoint(question.throughPoint) ? question.throughPoint.slice(0, 3) : null);

export const pointText = (point) => `(${point.map(signed).join(', ')})`;

/**
 * Judge a build against its goal. Returns the requirements one by one:
 *   [{ id, label, met, words }]
 * `planes` must already be three buildable planes.
 */
export const judgeBuild = (question, planes) => {
  const goal = buildGoalOf(question);
  const meeting = describeMeeting(planes);
  const picture = meetingSentences(planes).join(' ');
  if (goal === 'throughPoint') {
    const point = throughPointOf(question);
    if (!point) return null;
    return [
      ...planes.map((plane, index) => {
        const met = planeThroughPoint(plane, point);
        return {
          id: `through-${PLANE_NAMES[index]}`,
          label: `Plane ${PLANE_NAMES[index]} passes through ${pointText(point)}`,
          met,
          words: `${equationText(plane)}: ${met ? 'passes through the point' : 'misses the point'}.`,
        };
      }),
      { id: 'only-point', label: 'The planes share only that point', met: meeting.all === 'point', words: picture },
    ];
  }
  if (goal === 'noSolutionNoParallel') {
    return [
      { id: 'no-parallel', label: 'No two planes are parallel', met: !meeting.anyParallel, words: meetingSentences(planes).slice(0, 3).join(' ') },
      { id: 'no-point', label: 'No point is on all three planes', met: meeting.all === 'none', words: ALL_WORDS[meeting.all] },
    ];
  }
  if (goal === 'sharedLine') {
    return [
      { id: 'three-planes', label: 'Three different planes, no two parallel', met: !meeting.anyParallel, words: meetingSentences(planes).slice(0, 3).join(' ') },
      { id: 'one-line', label: 'All three share one line', met: meeting.all === 'line' && !meeting.anySame, words: ALL_WORDS[meeting.all] },
    ];
  }
  return [{ id: 'one-point', label: 'All three planes meet in exactly one point', met: meeting.all === 'point', words: picture }];
};

/* ------------------------------------------------------------------- turn */

/** The system a turn question starts from, or null when the question has none. */
export const turnSystemOf = (question = {}) => {
  const planes = namedPlanes(question.system);
  return isPlaneTriple(planes, QUESTION_ENTRY_LIMIT) ? copyPlanes(planes) : null;
};

const isIndex = (value) => value === 0 || value === 1 || value === 2;
const isMultiplier = (value) => isWhole(value) && value !== 0 && Math.abs(value) <= TURN_LIMITS.multiplier;

/**
 * Apply one move to three rows. Returns { ok: true, rows } with new rows, or
 * { ok: false, reason } and changes nothing.
 *
 *   { type: 'add', target, source, k }   target becomes target + k · source
 *   { type: 'scale', target, k }         target becomes k · target
 *   { type: 'divide', target, k }        target becomes target ÷ k, only when it comes out even
 */
export const applyMove = (rows, move) => {
  if (!move || typeof move !== 'object' || !isIndex(move.target)) return { ok: false, reason: 'not-a-move' };
  const target = rows[move.target];
  let next;
  if (move.type === 'add') {
    if (!isIndex(move.source) || move.source === move.target) return { ok: false, reason: 'needs-another-plane' };
    if (!isMultiplier(move.k)) return { ok: false, reason: 'bad-multiplier' };
    const source = rows[move.source];
    next = target.map((value, index) => value + move.k * source[index]);
  } else if (move.type === 'scale') {
    if (move.k === 0) return { ok: false, reason: 'times-zero' };
    if (!isMultiplier(move.k)) return { ok: false, reason: 'bad-multiplier' };
    next = target.map((value) => value * move.k);
  } else if (move.type === 'divide') {
    if (move.k === 0) return { ok: false, reason: 'divide-by-zero' };
    if (!isWhole(move.k) || Math.abs(move.k) > TURN_LIMITS.entry) return { ok: false, reason: 'bad-multiplier' };
    if (target.some((value) => value % move.k !== 0)) return { ok: false, reason: 'not-even' };
    // `+ 0` turns a -0 from the division back into 0.
    next = target.map((value) => value / move.k + 0);
  } else {
    return { ok: false, reason: 'not-a-move' };
  }
  if (next.some((value) => Math.abs(value) > TURN_LIMITS.entry)) return { ok: false, reason: 'too-large' };
  // Cannot happen from a system with one solution and a legal move; refused all the same.
  if (next[0] === 0 && next[1] === 0 && next[2] === 0) return { ok: false, reason: 'not-a-plane' };
  return { ok: true, rows: rows.map((row, index) => (index === move.target ? next : row.slice(0, 4))) };
};

const REFUSAL_WORDS = /* @__PURE__ */ Object.freeze({
  'not-a-move': 'that is not a move',
  'needs-another-plane': 'a plane can only be added to a different plane',
  'bad-multiplier': 'the multiplier must be a whole number that is not 0',
  'times-zero': 'an equation cannot be multiplied by 0',
  'divide-by-zero': 'an equation cannot be divided by 0',
  'not-even': 'that division does not come out even',
  'too-large': 'the numbers got too large',
  'not-a-plane': 'that would leave no plane',
});
export const refusalWords = (reason) => (reason === 'too-many'
  ? `more than ${TURN_LIMITS.moves} moves`
  : REFUSAL_WORDS[reason] || REFUSAL_WORDS['not-a-move']);

/**
 * Replay a list of moves on a system. Stops at the first illegal move.
 * Returns { legal, rows, applied, refusedAt, reason }: `rows` is the system
 * after the last legal move, `refusedAt` the 1-based number of the refused move.
 */
export const replayMoves = (system, moves) => {
  let rows = copyPlanes(system);
  const list = Array.isArray(moves) ? moves : [];
  if (list.length > TURN_LIMITS.moves) return { legal: false, rows, applied: 0, refusedAt: TURN_LIMITS.moves + 1, reason: 'too-many' };
  for (let index = 0; index < list.length; index += 1) {
    const step = applyMove(rows, list[index]);
    if (!step.ok) return { legal: false, rows, applied: index, refusedAt: index + 1, reason: step.reason };
    rows = step.rows;
  }
  return { legal: true, rows, applied: list.length, refusedAt: null, reason: null };
};

/** Does this equation name one letter alone, with 1 in front (x = 4)? Returns the letter's index, or -1. */
export const soloVariable = (row) => {
  const kept = [0, 1, 2].filter((index) => row[index] !== 0);
  return kept.length === 1 && row[kept[0]] === 1 ? kept[0] : -1;
};

/** How many of the three equations name one letter alone. */
export const soloCount = (rows) => rows.filter((row) => soloVariable(row) >= 0).length;

/** Solved: each equation names one letter alone, and x, y and z each appear once. */
export const isSolvedForm = (rows) => {
  const letters = rows.map(soloVariable);
  return letters.every((letter) => letter >= 0) && new Set(letters).size === 3;
};

const multiplierText = (k) => (k < 0 ? `(${MINUS}${Math.abs(k)})` : String(k));

/** "B → B − 2·A", "C → (−1)·C", "C → C ÷ (−7)". */
export const moveText = (move) => {
  const target = PLANE_NAMES[move.target] ?? '?';
  if (move.type === 'add') {
    const size = Math.abs(move.k) === 1 ? '' : `${Math.abs(move.k)}\u00b7`;
    return `${target} \u2192 ${target} ${move.k < 0 ? MINUS : '+'} ${size}${PLANE_NAMES[move.source] ?? '?'}`;
  }
  if (move.type === 'scale') return `${target} \u2192 ${multiplierText(move.k)}\u00b7${target}`;
  if (move.type === 'divide') return `${target} \u2192 ${target} \u00f7 ${multiplierText(move.k)}`;
  return '?';
};

/** The number that divides an equation down to its smallest whole numbers, signed so its first letter comes out positive. */
export const tidyDivisor = (row) => {
  const divisor = gcdOf(row);
  const lead = normalOf(row).find((value) => value !== 0) || 1;
  return (lead < 0 ? -1 : 1) * (divisor || 1);
};

/* ------------------------------------------------------------ a known route */

const PIVOT_ORDERS = /* @__PURE__ */ Object.freeze([[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]);

/** One way through, clearing the letters in the order given. Returns the moves, or null when a move was refused or it ran long. */
const routeByOrder = (system, order, cap) => {
  let rows = copyPlanes(system);
  const moves = [];
  const play = (move) => {
    const step = applyMove(rows, move);
    if (!step.ok || moves.length >= cap) return false;
    rows = step.rows;
    moves.push(move);
    return true;
  };
  // target becomes target + k·source, in steps no larger than the multiplier limit.
  const addTimes = (target, source, k) => {
    let left = k;
    while (left !== 0) {
      const step = Math.sign(left) * Math.min(Math.abs(left), TURN_LIMITS.multiplier);
      if (!play({ type: 'add', target, source, k: step })) return false;
      left -= step;
    }
    return true;
  };
  const tidy = (row) => {
    const divisor = tidyDivisor(rows[row]);
    return divisor === 1 || play({ type: 'divide', target: row, k: divisor });
  };
  const free = [0, 1, 2];
  const pivots = [];
  // Down: for each letter, subtract equations from each other until one of the free equations holds it alone among them.
  for (const letter of order) {
    for (;;) {
      const holding = free.filter((row) => rows[row][letter] !== 0);
      if (!holding.length) return null;
      if (holding.length === 1) break;
      const pivot = holding.reduce((best, row) => (Math.abs(rows[row][letter]) < Math.abs(rows[best][letter]) ? row : best));
      for (const row of holding) {
        if (row === pivot) continue;
        // The nearest whole number of times the pivot goes into this entry.
        const times = Math.round(rows[row][letter] / rows[pivot][letter]);
        if (!addTimes(row, pivot, -times)) return null;
      }
    }
    const pivot = free.find((row) => rows[row][letter] !== 0);
    if (!tidy(pivot)) return null;
    free.splice(free.indexOf(pivot), 1);
    pivots.push([pivot, letter]);
  }
  // Back up: the last equation holds one letter; clear that letter from the others, and so on.
  for (let at = pivots.length - 1; at >= 0; at -= 1) {
    const [pivot, letter] = pivots[at];
    if (!tidy(pivot) || rows[pivot][letter] !== 1) return null;
    for (const row of [0, 1, 2]) {
      if (row !== pivot && rows[row][letter] !== 0 && !addTimes(row, pivot, -rows[row][letter])) return null;
    }
  }
  return isSolvedForm(rows) ? moves : null;
};

/**
 * A list of legal moves that takes a turn system to its solved form, or null
 * when none was found within the move limit. It is the shortest of six plain
 * routes (one for each order of clearing x, y and z), not the shortest there
 * is. Pre-Flight uses it so that no system is given unless a way to finish it
 * inside the limit is known. A null is not proof that there is no way.
 */
export const findTurnRoute = (system, cap = TURN_LIMITS.moves) => {
  if (!isPlaneTriple(system)) return null;
  if (isSolvedForm(system)) return [];
  let best = null;
  for (const order of PIVOT_ORDERS) {
    const route = routeByOrder(system, order, best ? best.length - 1 : cap);
    if (route && (!best || route.length < best.length)) best = route;
  }
  return best;
};

/* -------------------------------------------------------------- authoring */

/** Why a Plane Space question cannot be given to a student, as a list of sentences (empty when it can). */
export const planeSpaceQuestionProblems = (question = {}) => {
  const problems = [];
  const mode = question.mode;
  if (!PLANE_SPACE_MODES.includes(mode)) return [`planeSpace mode must be one of: ${PLANE_SPACE_MODES.join(', ')}.`];
  if (mode === 'build') {
    if (!BUILD_GOALS.includes(question.goal)) problems.push(`planeSpace build goal must be one of: ${BUILD_GOALS.join(', ')}.`);
    if (question.startPlanes != null && !startPlanesOf(question)) {
      problems.push(`planeSpace startPlanes must be three planes, { A: [a, b, c, d], B: [...], C: [...] }, of whole numbers, a, b, c from ${-BUILD_LIMITS.coefficient} to ${BUILD_LIMITS.coefficient} and not all 0, d from ${-BUILD_LIMITS.constant} to ${BUILD_LIMITS.constant}.`);
    }
    if (question.goal === 'throughPoint' && !throughPointOf(question)) {
      problems.push(`planeSpace throughPoint must be three whole numbers from ${-PLANE_SPACE_BOX} to ${PLANE_SPACE_BOX}.`);
    }
    if (!problems.length) {
      const judged = judgeBuild(question, buildStartOf(question));
      if (judged && judged.every((requirement) => requirement.met)) problems.push('planeSpace startPlanes already meet the goal: the student would have nothing to build.');
    }
    return problems;
  }
  const system = turnSystemOf(question);
  if (!system) return [`planeSpace system must be three planes, { A: [a, b, c, d], B: [...], C: [...] }, of whole numbers no larger than ${QUESTION_ENTRY_LIMIT}, a, b, c not all 0.`];
  const point = commonPointExact(system);
  if (!point) return ['planeSpace system must have exactly one solution.'];
  if (point.some((coordinate) => coordinate.denominator !== 1)) problems.push('planeSpace system must have a whole-number solution, so the last form can be written with whole numbers.');
  else if (point.some((coordinate) => Math.abs(coordinate.numerator) > PLANE_SPACE_BOX)) problems.push(`planeSpace system's solution must be inside the picture (each of x, y, z from ${-PLANE_SPACE_BOX} to ${PLANE_SPACE_BOX}).`);
  if (isSolvedForm(system)) problems.push('planeSpace system is already solved: the student would have nothing to turn.');
  // Each equation that names one letter alone is a part of the answer, so one given at the start would be marked right for nothing.
  else if (soloCount(system) > 0) problems.push('planeSpace system must not start with a letter already alone in an equation (such as x = 4): that part of the answer would be given away. Use a system where every equation has at least two letters.');
  if (!problems.length && !findTurnRoute(system)) problems.push(`planeSpace system could not be finished in ${TURN_LIMITS.moves} moves by any route the tool knows. Use a system with smaller numbers.`);
  return problems;
};
