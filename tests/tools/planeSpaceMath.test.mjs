/*
 * PLANE SPACE'S EXACT ARITHMETIC (functions/shared/toolMath/planeSpace/planeSpaceMath.mjs).
 *
 * The file decides how three planes meet and whether a move is legal, for the
 * browser's picture and the server's mark alike. Here it is held against a
 * second method that shares none of its code (determinants and minors in
 * BigInt, below), over every small system and thousands of seeded ones.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  BUILD_GOALS, BUILD_LIMITS, DEFAULT_BUILD_START, PLANE_SPACE_BOX, TURN_LIMITS,
  applyMove, axisNote, buildStartOf, commonPointExact, describeMeeting, equationText, exactRank, gcdOf,
  isBuildablePlane, isPlane, isPlaneTriple, isSolvedForm, judgeBuild, meetingSentences, moveText, planeSitsWords,
  planeSpaceQuestionProblems, planeThroughPoint, planesIdentical, planesParallel, refusalWords, replayMoves,
  samePlaneNumbers, soloCount, soloVariable, systemText, tidyDivisor, turnSystemOf,
} from '../../functions/shared/toolMath/planeSpace/planeSpaceMath.mjs';

/* ---- the second method: rank from minors, nothing shared with exactRank ---- */
const big = (rows) => rows.map((row) => row.map(BigInt));
const det2 = (a, b, c, d) => a * d - b * c;
const det3 = (m) => m[0][0] * det2(m[1][1], m[1][2], m[2][1], m[2][2])
  - m[0][1] * det2(m[1][0], m[1][2], m[2][0], m[2][2])
  + m[0][2] * det2(m[1][0], m[1][1], m[2][0], m[2][1]);
const pick = (items, size) => (size === 0 ? [[]] : items.flatMap((item, index) => pick(items.slice(index + 1), size - 1).map((rest) => [item, ...rest])));
const minorRank = (rows) => {
  const m = big(rows);
  const columns = [...m[0].keys()];
  const rowIds = [...m.keys()];
  if (m.length >= 3 && pick(columns, 3).some((cols) => pick(rowIds, 3).some((ids) => det3(ids.map((id) => cols.map((col) => m[id][col]))) !== 0n))) return 3;
  if (m.length >= 2 && pick(columns, 2).some(([c1, c2]) => pick(rowIds, 2).some(([r1, r2]) => det2(m[r1][c1], m[r1][c2], m[r2][c1], m[r2][c2]) !== 0n))) return 2;
  return m.some((row) => row.some((value) => value !== 0n)) ? 1 : 0;
};

// A small seeded generator (mulberry32): the same systems on every machine.
const seeded = (seed) => () => {
  let t = (seed += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const wholeBetween = (random, low, high) => low + Math.floor(random() * (high - low + 1));

test('rank agrees with the rank found from minors: every 2-row case with small numbers, and 6,000 seeded 3-row systems', () => {
  let checked = 0;
  const values = [-2, -1, 0, 1, 2];
  for (const a of values) for (const b of values) for (const c of values) for (const d of values) for (const e of values) for (const f of values) {
    const rows = [[a, b, c], [d, e, f]];
    assert.equal(exactRank(rows), minorRank(rows), JSON.stringify(rows));
    checked += 1;
  }
  const random = seeded(20261222);
  for (let index = 0; index < 6000; index += 1) {
    // Half are made dependent on purpose, or nearly every system would have rank 3.
    const first = [0, 0, 0, 0].map(() => wholeBetween(random, -4, 4));
    const second = [0, 0, 0, 0].map(() => wholeBetween(random, -4, 4));
    const mix = [wholeBetween(random, -3, 3), wholeBetween(random, -3, 3)];
    const third = index % 2
      ? first.map((value, column) => mix[0] * value + mix[1] * second[column] + (column === 3 && index % 4 === 1 ? wholeBetween(random, 0, 2) : 0))
      : [0, 0, 0, 0].map(() => wholeBetween(random, -4, 4));
    const rows = [first, second, third];
    assert.equal(exactRank(rows), minorRank(rows), JSON.stringify(rows));
    assert.equal(exactRank(rows.map((row) => row.slice(0, 3))), minorRank(rows.map((row) => row.slice(0, 3))), JSON.stringify(rows));
    checked += 1;
  }
  assert.equal(checked, 5 ** 6 + 6000);
});

test('rank does not lose a digit where ordinary numbers would', () => {
  // The determinant of this matrix is exactly 1, from products near 10^18: beyond what a double holds.
  const n = 999_999;
  assert.equal(exactRank([[n, n + 1, 0], [n - 1, n, 0], [0, 0, 1]]), 3);
  assert.equal(exactRank([[n, n + 1, 5], [2 * n, 2 * n + 2, 10], [3 * n, 3 * n + 3, 15]]), 1);
  // n^2 * 1 - n * n = 0 exactly: rank 1, where a rounded product could say 2.
  assert.equal(exactRank([[n * n, n], [n, 1]]), 1);
});

test('how three planes meet: each of the eight pictures, named', () => {
  const picture = (planes) => { const m = describeMeeting(planes); return [m.pairs.map((pair) => pair.relation).join(','), m.all]; };
  assert.deepEqual(picture([[1, 0, 0, 2], [0, 1, 0, 1], [0, 0, 1, 3]]), ['line,line,line', 'point']);
  assert.deepEqual(picture([[0, 0, 1, -3], [0, 0, 1, 0], [0, 0, 1, 3]]), ['parallel,parallel,parallel', 'none']);
  assert.deepEqual(picture([[0, 0, 1, 0], [0, 0, 1, 3], [1, 0, 0, 1]]), ['parallel,line,line', 'none']);
  // A prism: every pair meets, the three lines never do.
  assert.deepEqual(picture([[1, 0, 0, 2], [0, 1, 0, 1], [1, 1, 0, 6]]), ['line,line,line', 'none']);
  // A book: three pages on one spine.
  assert.deepEqual(picture([[1, 0, 0, 2], [0, 1, 0, 1], [1, 1, 0, 3]]), ['line,line,line', 'line']);
  assert.deepEqual(picture([[1, 1, 1, 3], [2, 2, 2, 6], [1, 0, 0, 1]]), ['same,line,line', 'line']);
  assert.deepEqual(picture([[1, 1, 1, 3], [2, 2, 2, 6], [1, 1, 1, 5]]), ['same,parallel,parallel', 'none']);
  assert.deepEqual(picture([[1, 1, 1, 3], [2, 2, 2, 6], [-1, -1, -1, -3]]), ['same,same,same', 'plane']);
  assert.equal(planesParallel([1, 2, 3, 4], [2, 4, 6, 9]), true);
  assert.equal(planesIdentical([1, 2, 3, 4], [2, 4, 6, 9]), false);
  assert.equal(planesIdentical([1, 2, 3, 4], [-2, -4, -6, -8]), true);
});

test('the words say the same picture, pair by pair and then all three', () => {
  assert.deepEqual(meetingSentences([[0, 0, 1, 0], [0, 0, 1, 3], [1, 0, 0, 1]]), [
    'A and B are parallel and never meet.', 'A and C meet in a line.', 'B and C meet in a line.', 'No point is on all three.',
  ]);
  assert.deepEqual(meetingSentences([[1, 0, 0, 2], [0, 1, 0, 1], [0, 0, 1, 3]]).at(-1), 'All three meet in one point.');
  assert.equal(meetingSentences([[1, 1, 1, 3], [2, 2, 2, 6], [1, 0, 0, 1]])[0], 'A and B are the same plane.');
});

test('the one common point is exact, and is on all three planes; none when the planes do not meet in one', () => {
  assert.deepEqual(commonPointExact([[1, 1, 1, 6], [2, -1, 1, 3], [1, 2, -1, 2]]), [
    { numerator: 1, denominator: 1 }, { numerator: 2, denominator: 1 }, { numerator: 3, denominator: 1 },
  ]);
  assert.deepEqual(commonPointExact([[2, 0, 0, 1], [0, -3, 0, 2], [0, 0, 1, 0]]), [
    { numerator: 1, denominator: 2 }, { numerator: -2, denominator: 3 }, { numerator: 0, denominator: 1 },
  ]);
  assert.equal(commonPointExact([[1, 0, 0, 2], [0, 1, 0, 1], [1, 1, 0, 6]]), null);
  const random = seeded(7);
  let withPoint = 0;
  for (let index = 0; index < 2000; index += 1) {
    const planes = [0, 1, 2].map(() => [0, 0, 0, 0].map(() => wholeBetween(random, -5, 5)));
    const point = commonPointExact(planes);
    assert.equal(point !== null, minorRank(planes.map((plane) => plane.slice(0, 3))) === 3);
    if (!point) continue;
    withPoint += 1;
    // Substituted back with whole numbers only: a·(n/d) summed over a common denominator.
    planes.forEach((plane) => {
      const common = point.reduce((product, coordinate) => product * BigInt(coordinate.denominator), 1n);
      const left = point.reduce((sum, coordinate, axis) => sum + BigInt(plane[axis]) * BigInt(coordinate.numerator) * (common / BigInt(coordinate.denominator)), 0n);
      assert.equal(left, BigInt(plane[3]) * common, JSON.stringify(planes));
    });
    point.forEach((coordinate) => assert.equal(gcdOf([coordinate.numerator, coordinate.denominator]), 1));
  }
  assert.ok(withPoint > 1500);
});

test('what counts as a plane, and as one the build controls can reach', () => {
  assert.equal(isPlane([1, 0, 0, 5]), true);
  assert.equal(isPlane([0, 0, 0, 5]), false, 'no letter at all is not a plane');
  assert.equal(isPlane([1, 0, 0]), false);
  assert.equal(isPlane([1, 0.5, 0, 5]), false);
  assert.equal(isPlane(['1', 0, 0, 5]), false, 'a number in quotes is not a whole number');
  assert.equal(isPlane([1, 0, 0, NaN]), false);
  assert.equal(isPlane([1, 0, 0, TURN_LIMITS.entry + 1]), false);
  assert.equal(isPlane(null), false);
  assert.equal(isPlaneTriple([[1, 0, 0, 5], [0, 1, 0, 5]]), false);
  assert.equal(isBuildablePlane([BUILD_LIMITS.coefficient, -BUILD_LIMITS.coefficient, 0, BUILD_LIMITS.constant]), true);
  assert.equal(isBuildablePlane([BUILD_LIMITS.coefficient + 1, 0, 0, 0]), false);
  assert.equal(isBuildablePlane([1, 0, 0, BUILD_LIMITS.constant + 1]), false);
  assert.equal(samePlaneNumbers([[1, 2, 3, 4]], [[1, 2, 3, 4]]), true);
  assert.equal(samePlaneNumbers([[1, 2, 3, 4]], [[1, 2, 3, 5]]), false);
  assert.equal(samePlaneNumbers([[1, 2, 3, 4]], null), false);
});

test('equations and moves are written the way a student writes them', () => {
  assert.equal(equationText([2, -1, 1, 3]), '2x \u2212 y + z = 3');
  assert.equal(equationText([-1, 0, 4, -7]), '\u2212x + 4z = \u22127');
  assert.equal(equationText([0, 0, 1, 3]), 'z = 3');
  assert.equal(equationText([0, -3, -1, -9]), '\u22123y \u2212 z = \u22129');
  assert.equal(systemText([[1, 0, 0, 1], [0, 1, 0, 2], [0, 0, 1, 3]]), 'A: x = 1; B: y = 2; C: z = 3');
  assert.equal(moveText({ type: 'add', target: 1, source: 0, k: -2 }), 'B \u2192 B \u2212 2\u00b7A');
  assert.equal(moveText({ type: 'add', target: 2, source: 1, k: 1 }), 'C \u2192 C + B');
  assert.equal(moveText({ type: 'scale', target: 2, k: -1 }), 'C \u2192 (\u22121)\u00b7C');
  assert.equal(moveText({ type: 'divide', target: 2, k: -7 }), 'C \u2192 C \u00f7 (\u22127)');
  assert.equal(axisNote([0, -3, -1, -9]), 'No x: this plane runs parallel to the x-axis.');
  assert.equal(axisNote([0, 0, 1, 3]), 'Only z is left: this plane cuts straight across the z-axis.');
  assert.equal(axisNote([1, 1, 1, 6]), '');
  assert.equal(tidyDivisor([0, 0, -7, -21]), -7);
  assert.equal(tidyDivisor([2, 4, 6, 8]), 2);
  assert.equal(tidyDivisor([1, 2, 3, 4]), 1);
});

test('a build is judged from its numbers, goal by goal, and many different builds are right', () => {
  const met = (question, planes) => judgeBuild(question, planes).map((requirement) => requirement.met);
  // onePoint: three quite different right answers.
  for (const planes of [[[1, 0, 0, 2], [0, 1, 0, 1], [0, 0, 1, 3]], [[1, 1, 1, 0], [1, -1, 0, 0], [0, 1, 2, 0]], [[3, -2, 1, 15], [-1, 3, 2, -7], [2, 2, -3, 4]]]) {
    assert.deepEqual(met({ goal: 'onePoint' }, planes), [true], JSON.stringify(planes));
  }
  assert.deepEqual(met({ goal: 'onePoint' }, [[1, 0, 0, 2], [0, 1, 0, 1], [1, 1, 0, 6]]), [false]);
  // throughPoint: each plane answered for by name, then "only that point".
  const star = { goal: 'throughPoint', throughPoint: [2, 1, 3] };
  assert.deepEqual(met(star, [[1, 1, 1, 6], [1, -1, 0, 1], [0, 1, 2, 7]]), [true, true, true, true]);
  assert.deepEqual(met(star, [[1, 1, 1, 6], [1, -1, 0, 0], [0, 1, 2, 7]]), [true, false, true, true]);
  // All three through the star, but sharing a whole line through it.
  assert.deepEqual(met(star, [[1, 0, 0, 2], [0, 1, 0, 1], [1, 1, 0, 3]]), [true, true, true, false]);
  assert.equal(judgeBuild({ goal: 'throughPoint' }, DEFAULT_BUILD_START.map((plane) => [...plane])), null, 'no point named: not a question this can judge');
  // noSolutionNoParallel: the prism is right; parallel planes are not the challenge.
  const prism = { goal: 'noSolutionNoParallel' };
  assert.deepEqual(met(prism, [[1, 0, 0, 2], [0, 1, 0, 1], [1, 1, 0, 6]]), [true, true]);
  assert.deepEqual(met(prism, [[0, 0, 1, -3], [0, 0, 1, 0], [1, 0, 0, 3]]), [false, true]);
  assert.deepEqual(met(prism, [[1, 0, 0, 2], [0, 1, 0, 1], [0, 0, 1, 3]]), [true, false]);
  // sharedLine: the book is right; the same plane twice is not three planes.
  const book = { goal: 'sharedLine' };
  assert.deepEqual(met(book, [[1, 0, 0, 2], [0, 1, 0, 1], [1, 1, 0, 3]]), [true, true]);
  assert.deepEqual(met(book, [[1, 1, 1, 3], [2, 2, 2, 6], [1, 0, 0, 1]]), [false, false]);
  assert.deepEqual(met(book, [[1, 0, 0, 2], [0, 1, 0, 1], [1, 1, 0, 6]]), [true, false]);
  assert.deepEqual(BUILD_GOALS, ['onePoint', 'throughPoint', 'noSolutionNoParallel', 'sharedLine']);
  assert.equal(planeThroughPoint([1, 1, 1, 6], [2, 1, 3]), true);
  assert.equal(planeThroughPoint([1, 1, 1, 6], [2, 1, 4]), false);
});

test('a build opens on the question\'s planes, or on three level floors', () => {
  assert.deepEqual(buildStartOf({}), [[0, 0, 1, -3], [0, 0, 1, 0], [0, 0, 1, 3]]);
  assert.deepEqual(buildStartOf({ startPlanes: [[1, 0, 0, 2], [0, 1, 0, 1], [1, 1, 1, 4]] }), [[1, 0, 0, 2], [0, 1, 0, 1], [1, 1, 1, 4]]);
  assert.deepEqual(buildStartOf({ startPlanes: [[9, 0, 0, 2], [0, 1, 0, 1], [1, 1, 1, 4]] }), [[0, 0, 1, -3], [0, 0, 1, 0], [0, 0, 1, 3]], 'planes the controls cannot reach are not a start');
  const start = buildStartOf({});
  start[0][3] = 99;
  assert.equal(DEFAULT_BUILD_START[0][3], -3, 'a copy: the shared start cannot be changed through it');
});

const SYSTEM = [[1, 1, 1, 6], [2, -1, 1, 3], [1, 2, -1, 2]];
// One solving path for SYSTEM (the point is (1, 2, 3)).
const PATH = [
  { type: 'add', target: 1, source: 0, k: -2 }, // B: -3y - z = -9
  { type: 'add', target: 2, source: 0, k: -1 }, // C: y - 2z = -4
  { type: 'add', target: 1, source: 2, k: 3 }, // B: -7z = -21
  { type: 'divide', target: 1, k: -7 }, // B: z = 3
  { type: 'add', target: 2, source: 1, k: 2 }, // C: y = 2
  { type: 'add', target: 0, source: 1, k: -1 }, // A: x + y = 3
  { type: 'add', target: 0, source: 2, k: -1 }, // A: x = 1
];

test('a legal move changes one equation and leaves the others, and the first system, alone', () => {
  const before = structuredClone(SYSTEM);
  const step = applyMove(SYSTEM, PATH[0]);
  assert.deepEqual(step, { ok: true, rows: [[1, 1, 1, 6], [0, -3, -1, -9], [1, 2, -1, 2]] });
  assert.deepEqual(SYSTEM, before);
  assert.notEqual(step.rows[0], SYSTEM[0], 'new rows, not the old ones handed back');
  assert.deepEqual(applyMove([[2, 4, 6, 8], [0, 1, 0, 0], [0, 0, 1, 0]], { type: 'divide', target: 0, k: 2 }).rows[0], [1, 2, 3, 4]);
  assert.deepEqual(applyMove([[1, 2, 3, 4], [0, 1, 0, 0], [0, 0, 1, 0]], { type: 'scale', target: 0, k: -3 }).rows[0], [-3, -6, -9, -12]);
  // A division that leaves a zero leaves 0, never -0 (which would not equal 0 in a strict comparison of work).
  const divided = applyMove([[0, 0, -7, -21], [0, 1, 0, 0], [1, 0, 0, 0]], { type: 'divide', target: 0, k: -7 }).rows[0];
  assert.deepEqual(divided, [0, 0, 1, 3]);
  assert.ok(divided.every((value) => !Object.is(value, -0)));
});

test('an illegal move is refused, with the reason, and nothing changes', () => {
  const refused = (move, reason, rows = SYSTEM) => assert.deepEqual(applyMove(rows, move), { ok: false, reason }, JSON.stringify(move));
  refused({ type: 'add', target: 0, source: 0, k: 2 }, 'needs-another-plane');
  refused({ type: 'add', target: 0, k: 2 }, 'needs-another-plane');
  refused({ type: 'add', target: 0, source: 1, k: 0 }, 'bad-multiplier');
  refused({ type: 'add', target: 0, source: 1, k: 1.5 }, 'bad-multiplier');
  refused({ type: 'add', target: 0, source: 1, k: '2' }, 'bad-multiplier');
  refused({ type: 'add', target: 0, source: 1, k: TURN_LIMITS.multiplier + 1 }, 'bad-multiplier');
  refused({ type: 'scale', target: 0, k: 0 }, 'times-zero');
  refused({ type: 'scale', target: 0, k: 1 / 3 }, 'bad-multiplier');
  refused({ type: 'divide', target: 0, k: 0 }, 'divide-by-zero');
  refused({ type: 'divide', target: 0, k: 2 }, 'not-even');
  refused({ type: 'divide', target: 0, k: 0.5 }, 'bad-multiplier');
  refused({ type: 'swap', target: 0, source: 1 }, 'not-a-move');
  refused({ type: 'add', target: 3, source: 1, k: 1 }, 'not-a-move');
  refused({ type: 'add', target: '0', source: 1, k: 1 }, 'not-a-move');
  refused(null, 'not-a-move');
  refused('B → B − 2·A', 'not-a-move');
  refused({ type: 'scale', target: 0, k: 12 }, 'too-large', [[90_000, 0, 0, 1], [0, 1, 0, 0], [0, 0, 1, 0]]);
  // Adding the opposite of a parallel plane would leave "0 = something": no plane.
  refused({ type: 'add', target: 0, source: 1, k: -1 }, 'not-a-plane', [[1, 1, 1, 6], [1, 1, 1, 2], [0, 0, 1, 0]]);
  for (const reason of ['not-a-move', 'needs-another-plane', 'bad-multiplier', 'times-zero', 'divide-by-zero', 'not-even', 'too-large', 'not-a-plane', 'too-many']) {
    assert.ok(refusalWords(reason).length > 8, reason);
  }
  assert.match(refusalWords('too-many'), new RegExp(`more than ${TURN_LIMITS.moves} moves`));
  assert.equal(refusalWords('something else'), refusalWords('not-a-move'));
});

test('replaying a path reaches the solved form; an illegal move stops the replay where it is', () => {
  const solved = replayMoves(SYSTEM, PATH);
  assert.deepEqual(solved, { legal: true, rows: [[1, 0, 0, 1], [0, 0, 1, 3], [0, 1, 0, 2]], applied: 7, refusedAt: null, reason: null });
  assert.equal(isSolvedForm(solved.rows), true);
  const broken = replayMoves(SYSTEM, [PATH[0], { type: 'divide', target: 1, k: 2 }, PATH[1]]);
  assert.deepEqual(broken, { legal: false, rows: [[1, 1, 1, 6], [0, -3, -1, -9], [1, 2, -1, 2]], applied: 1, refusedAt: 2, reason: 'not-even' });
  assert.deepEqual(replayMoves(SYSTEM, []), { legal: true, rows: SYSTEM, applied: 0, refusedAt: null, reason: null });
  assert.deepEqual(replayMoves(SYSTEM, 'moves').applied, 0);
  const tooMany = replayMoves(SYSTEM, Array.from({ length: TURN_LIMITS.moves + 1 }, () => ({ type: 'scale', target: 0, k: -1 })));
  assert.equal(tooMany.legal, false);
  assert.equal(tooMany.reason, 'too-many');
  assert.deepEqual(tooMany.rows, SYSTEM, 'nothing is applied from a list that is too long');
});

test('every legal move keeps the solution: 3,000 seeded moves on systems with one whole-number point', () => {
  const random = seeded(99);
  let legalMoves = 0;
  for (let round = 0; round < 300; round += 1) {
    // A system built from a known point, so the point is whole.
    const point = [0, 1, 2].map(() => wholeBetween(random, -PLANE_SPACE_BOX, PLANE_SPACE_BOX));
    let rows;
    do {
      rows = [0, 1, 2].map(() => { const normal = [0, 1, 2].map(() => wholeBetween(random, -3, 3)); return [...normal, normal.reduce((sum, value, axis) => sum + value * point[axis], 0)]; });
    } while (!isPlaneTriple(rows) || minorRank(rows.map((row) => row.slice(0, 3))) !== 3);
    for (let step = 0; step < 10; step += 1) {
      const type = ['add', 'add', 'add', 'scale', 'divide'][wholeBetween(random, 0, 4)];
      const target = wholeBetween(random, 0, 2);
      const move = type === 'add'
        ? { type, target, source: (target + wholeBetween(random, 1, 2)) % 3, k: wholeBetween(random, 1, 4) * (random() < 0.5 ? -1 : 1) }
        : { type, target, k: type === 'divide' ? tidyDivisor(rows[target]) : wholeBetween(random, 2, 3) * (random() < 0.5 ? -1 : 1) };
      const result = applyMove(rows, move);
      if (!result.ok) { assert.equal(result.reason, 'too-large', JSON.stringify(move)); continue; }
      legalMoves += 1;
      rows = result.rows;
      rows.forEach((row) => assert.equal(planeThroughPoint(row, point), true, 'the meeting point never moves'));
      assert.equal(minorRank(rows.map((row) => row.slice(0, 3))), 3);
    }
  }
  assert.ok(legalMoves > 2900, String(legalMoves));
});

test('the solved form is each letter alone, once each, with 1 in front', () => {
  assert.equal(isSolvedForm([[1, 0, 0, 1], [0, 1, 0, 2], [0, 0, 1, 3]]), true);
  assert.equal(isSolvedForm([[0, 0, 1, 3], [1, 0, 0, 1], [0, 1, 0, 2]]), true, 'in any order');
  assert.equal(isSolvedForm([[2, 0, 0, 2], [0, 1, 0, 2], [0, 0, 1, 3]]), false, '2x = 2 is not yet x = 1');
  assert.equal(isSolvedForm([[-1, 0, 0, -1], [0, 1, 0, 2], [0, 0, 1, 3]]), false);
  assert.equal(isSolvedForm([[1, 0, 0, 1], [1, 0, 0, 1], [0, 0, 1, 3]]), false, 'x twice and no y');
  assert.equal(isSolvedForm([[1, 1, 0, 3], [0, 1, 0, 2], [0, 0, 1, 3]]), false);
  assert.equal(soloVariable([0, 1, 0, 2]), 1);
  assert.equal(soloVariable([0, 2, 0, 4]), -1);
  assert.equal(soloCount([[1, 1, 0, 3], [0, 1, 0, 2], [0, 0, 1, 3]]), 2);
});

test('a question is checked before a student can meet it', () => {
  assert.deepEqual(planeSpaceQuestionProblems({ mode: 'build', goal: 'onePoint' }), []);
  assert.deepEqual(planeSpaceQuestionProblems({ mode: 'build', goal: 'throughPoint', throughPoint: [2, 1, 3], startPlanes: [[1, 1, 1, 0], [1, -1, 0, 0], [0, 1, 2, 0]] }), []);
  assert.deepEqual(planeSpaceQuestionProblems({ mode: 'turn', system: SYSTEM }), []);
  assert.equal(planeSpaceQuestionProblems({}).length, 1);
  assert.match(planeSpaceQuestionProblems({ mode: 'build', goal: 'throughPoint', throughPoint: [2, 1, 30] })[0], /throughPoint must be three whole numbers from -6 to 6/);
  assert.match(planeSpaceQuestionProblems({ mode: 'turn', system: [[1, 1, 1, 6], [2, -1, 1, 3], [100, 2, -1, 2]] })[0], /no larger than 99/);
  assert.deepEqual(turnSystemOf({ system: SYSTEM }), SYSTEM);
  assert.equal(turnSystemOf({ system: [[1, 1, 1, 6]] }), null);
  assert.equal(turnSystemOf({}), null);
});

test('a question may name its planes A, B, C (the form Firestore can store) or list them', async () => {
  const { namedPlanes, planesByName, buildStartOf, turnSystemOf, planeSpaceQuestionProblems } = await import('../../functions/shared/toolMath/planeSpace/planeSpaceMath.mjs');
  const rows = [[1, 1, 1, 6], [2, -1, 1, 3], [1, 2, -1, 2]];
  const byName = { A: rows[0], B: rows[1], C: rows[2] };
  assert.deepEqual(namedPlanes(byName), rows);
  assert.deepEqual(namedPlanes(rows), rows);
  assert.deepEqual(planesByName(rows), byName);
  assert.deepEqual(turnSystemOf({ system: byName }), rows);
  assert.deepEqual(turnSystemOf({ system: byName }), turnSystemOf({ system: rows }));
  assert.deepEqual(buildStartOf({ startPlanes: { A: [1, 0, 0, 1], B: [0, 1, 0, 2], C: [0, 0, 1, 3] } }), [[1, 0, 0, 1], [0, 1, 0, 2], [0, 0, 1, 3]]);
  assert.deepEqual(planeSpaceQuestionProblems({ mode: 'turn', system: byName }), []);
  // Not three named planes: refused, never guessed at.
  for (const bad of [{ A: rows[0], B: rows[1] }, { A: rows[0], B: rows[1], C: rows[2], D: rows[0] }, { A: rows[0], B: rows[1], C: 'x' }, { a: rows[0], b: rows[1], c: rows[2] }, 'planes', 7, null]) {
    assert.equal(turnSystemOf({ system: bad }), null, JSON.stringify(bad));
    assert.equal(planeSpaceQuestionProblems({ mode: 'turn', system: bad }).length, 1);
    assert.equal(planeSpaceQuestionProblems({ mode: 'build', goal: 'onePoint', startPlanes: bad ?? 'x' }).length, 1);
  }
});

/*
 * Where one plane sits (the owner, Q226): the picture of a plane, in words, for a reader who cannot see
 * it. Each sentence is about one plane only, so it may be said where verdicts are withheld.
 */
test('where a plane sits: the axes it crosses and where, and the axes it does not cross', () => {
  assert.equal(planeSitsWords([1, 1, 1, 6]), 'It crosses the x-axis at 6, the y-axis at 6 and the z-axis at 6.');
  assert.equal(planeSitsWords([1, 0, 1, -3]), 'It crosses the x-axis at \u22123 and the z-axis at \u22123. It does not cross the y-axis.');
  assert.equal(planeSitsWords([0, 0, 1, 3]), 'It crosses the z-axis at 3. It does not cross the x-axis or the y-axis.');
  assert.equal(planeSitsWords([2, -1, 1, 3]), 'It crosses the x-axis at 1.5, the y-axis at \u22123 and the z-axis at 3.');
  assert.equal(planeSitsWords([3, 3, 3, 1]), 'It crosses the x-axis at about 0.33, the y-axis at about 0.33 and the z-axis at about 0.33.');
});

test('where a plane sits: crossings past the edge of the box are named in a sentence of their own, one, two or three (the owner, Q767)', () => {
  assert.equal(planeSitsWords([1, 0, 0, 15]), 'It crosses the x-axis at 15. The x-axis crossing is outside the box. It does not cross the y-axis or the z-axis.');
  assert.equal(planeSitsWords([1, -1, 2, 7]), 'It crosses the x-axis at 7, the y-axis at \u22127 and the z-axis at 3.5. The x-axis and y-axis crossings are outside the box.');
  assert.equal(planeSitsWords([1, 1, 1, 40]), 'It crosses the x-axis at 40, the y-axis at 40 and the z-axis at 40. The x-axis, y-axis and z-axis crossings are outside the box.');
  assert.equal(planeSitsWords([0, 3, 1, -9]), 'It crosses the y-axis at \u22123 and the z-axis at \u22129. The z-axis crossing is outside the box. It does not cross the x-axis.');
  // At the edge is inside; and no sentence carries the words in its middle any more.
  assert.equal(planeSitsWords([1, 1, 1, 6]), 'It crosses the x-axis at 6, the y-axis at 6 and the z-axis at 6.');
  for (const plane of [[1, 0, 0, 15], [1, -1, 2, 7], [1, 1, 1, 40], [2, 5, -3, 31], [1, 2, 0, 12]]) {
    const words = planeSitsWords(plane);
    assert.doesNotMatch(words, /, outside the box/, words);
    assert.equal((words.match(/outside the box/g) || []).length, 1, words);
  }
});

test('where a plane sits: a plane through the centre names the axes it holds and a point or two more', () => {
  assert.equal(planeSitsWords([1, 0, 0, 0]), 'It passes through the centre of the box and holds the whole of the y-axis and z-axis.');
  assert.equal(planeSitsWords([1, -1, 0, 0]), 'It passes through the centre of the box and the point (1, 1, 0), and holds the whole of the z-axis.');
  assert.equal(planeSitsWords([2, 3, -1, 0]), 'It passes through the centre of the box and the points (3, \u22122, 0) and (0, 1, 3).');
  assert.equal(planeSitsWords([0, 0, 0, 1]), '', 'a row that is no plane has no picture');
});

test('where a plane sits: every place it names is on the plane, for every plane the build controls reach', () => {
  const numbers = (words) => [...words.matchAll(/\((\u2212?\d+), (\u2212?\d+), (\u2212?\d+)\)/g)].map((found) => found.slice(1).map((n) => Number(n.replace('\u2212', '-'))));
  let checked = 0;
  for (let a = -3; a <= 3; a += 1) for (let b = -3; b <= 3; b += 1) for (let c = -3; c <= 3; c += 1) for (const d of [-15, -4, 0, 1, 6]) {
    if (!a && !b && !c) continue;
    const plane = [a, b, c, d];
    const words = planeSitsWords(plane);
    assert.ok(words, JSON.stringify(plane));
    for (const point of numbers(words)) {
      assert.equal(a * point[0] + b * point[1] + c * point[2], d, `${JSON.stringify(plane)}: ${words}`);
      assert.ok(point.some((value) => value !== 0), 'a point named beside the centre is not the centre');
      checked += 1;
    }
    for (const [, letter, about, place] of words.matchAll(/the ([xyz])-axis at (about )?(\u2212?\d+(?:\.\d+)?)/g)) {
      const value = Number(place.replace('\u2212', '-'));
      const exact = d / plane['xyz'.indexOf(letter)];
      assert.ok(Math.abs(value - exact) <= (about ? 0.005 : 1e-9), `${JSON.stringify(plane)}: ${words}`);
      checked += 1;
    }
  }
  assert.ok(checked > 3000, `places checked: ${checked}`);
});

test('where a plane sits: the words are about one plane, and tell nothing of how planes lie against each other', () => {
  // The same list of telling words the screen check refuses where verdicts are withheld (tests/browser/planeSpaceScreen.mjs).
  const TELLS = /meet|parallel|same plane|in a line|one point|no point|never/i;
  for (let a = -3; a <= 3; a += 1) for (let b = -3; b <= 3; b += 1) for (let c = -3; c <= 3; c += 1) for (const d of [-15, 0, 4]) {
    assert.doesNotMatch(planeSitsWords([a, b, c, d]), TELLS);
    assert.doesNotMatch(planeSitsWords([a, b, c, d]), /Plane [ABC]|\b[ABC]\b/, 'no other plane is named');
  }
});
