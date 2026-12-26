/*
 * planeSpace, "Turn the planes": NO SYSTEM IS GIVEN UNLESS A WAY TO FINISH IT IS KNOWN.
 *
 * An answer holds at most 40 moves, with multipliers up to 12. A system with
 * large numbers may need more than that, and a student could then never
 * finish. So Pre-Flight asks the tool's own route finder for a way through,
 * and refuses a system it finds none for.
 *
 * These tests pin that every route found is legal, ends solved and fits the
 * limit; that the lesson's system and small systems are passed; that a system
 * with no known route is refused in words a teacher can act on; and that the
 * finder holds no answer the grader reads.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

globalThis.__PLANE_SPACE__ = true;

const { TURN_LIMITS, findTurnRoute, isSolvedForm, planeSpaceQuestionProblems, replayMoves } = await import('../../functions/shared/toolMath/planeSpace/planeSpaceMath.mjs');
const { planeSpaceQuestionErrors } = await import('../../src/platform/preflight/planeSpacePreflight.js');

const LESSON = [[2, 3, -1, 9], [3, -2, 2, -3], [1, 4, 3, 6]];
const TOO_LONG = [[39, -25, 47, -58], [21, -49, -73, -4], [-36, 45, -44, 98]];
const turn = (system) => ({ type: 'planeSpace', toolId: 'planeSpace', mode: 'turn', system: { A: system[0], B: system[1], C: system[2] }, activityRole: 'practice' });

// A fixed run of whole numbers, so the same systems are tried every time.
const numbers = (seed) => {
  let state = seed;
  return (count) => { state = (state * 1103515245 + 12345) % 2147483648; return state % count; };
};
const systems = (limit, howMany, seed) => {
  const next = numbers(seed);
  const found = [];
  while (found.length < howMany) {
    const point = [0, 1, 2].map(() => next(13) - 6);
    const system = [0, 1, 2].map(() => {
      const row = [0, 1, 2].map(() => next(2 * limit + 1) - limit);
      return [...row, row[0] * point[0] + row[1] * point[1] + row[2] * point[2]];
    });
    if (system.every((row) => Math.abs(row[3]) <= 99) && !planeSpaceQuestionProblems({ mode: 'turn', system }).some((problem) => !/could not be finished/.test(problem))) found.push(system);
  }
  return found;
};

test('the lesson\'s system has a known route, and it is legal, solved and inside the limit', () => {
  const route = findTurnRoute(LESSON);
  assert.ok(route && route.length > 0 && route.length <= TURN_LIMITS.moves);
  const replay = replayMoves(LESSON, route);
  assert.equal(replay.legal, true);
  assert.equal(isSolvedForm(replay.rows), true);
  assert.deepEqual([...replay.rows].sort((a, b) => b[0] - a[0] || b[1] - a[1]), [[1, 0, 0, 1], [0, 1, 0, 2], [0, 0, 1, -1]]);
  assert.deepEqual(planeSpaceQuestionErrors(turn(LESSON)), []);
});

test('every route found, on 1,200 systems of every size, is legal, ends solved and fits the limit', () => {
  let found = 0;
  let refused = 0;
  for (const [limit, seed] of [[3, 3], [5, 5], [9, 9], [20, 20], [50, 50], [99, 99]]) {
    for (const system of systems(limit, 200, seed)) {
      const route = findTurnRoute(system);
      const problems = planeSpaceQuestionProblems({ mode: 'turn', system });
      if (!route) {
        refused += 1;
        assert.equal(problems.length, 1);
        assert.match(problems[0], /could not be finished in 40 moves/);
        continue;
      }
      found += 1;
      assert.deepEqual(problems, [], JSON.stringify(system));
      assert.ok(route.length <= TURN_LIMITS.moves, `${route.length} moves`);
      assert.ok(route.every((move) => move.type === 'divide' || Math.abs(move.k) <= TURN_LIMITS.multiplier));
      const replay = replayMoves(system, route);
      assert.equal(replay.legal, true, JSON.stringify(system));
      assert.equal(isSolvedForm(replay.rows), true, JSON.stringify(system));
    }
  }
  assert.ok(found > 600 && refused > 100, `${found} found, ${refused} refused: both sides are tried`);
});

test('small systems, the size a lesson uses, are all passed', () => {
  for (const system of systems(5, 300, 41)) assert.ok(findTurnRoute(system), JSON.stringify(system));
});

test('Pre-Flight refuses a system with no known route, and tells the teacher what to do', () => {
  assert.equal(findTurnRoute(TOO_LONG), null);
  assert.deepEqual(planeSpaceQuestionErrors(turn(TOO_LONG), { questionNumber: 4 }), ['Question 4: planeSpace system could not be finished in 40 moves by any route the tool knows. Use a system with smaller numbers.']);
});

test('Pre-Flight refuses a system that opens with a letter already alone: that part would be marked right for nothing', () => {
  // x = 1 is given. The other two still need work, so the system is not solved.
  const given = [[1, 0, 0, 1], [3, -2, 2, -3], [1, 4, 3, 6]];
  assert.deepEqual(planeSpaceQuestionErrors(turn(given), { questionNumber: 2 }), ['Question 2: planeSpace system must not start with a letter already alone in an equation (such as x = 4): that part of the answer would be given away. Use a system where every equation has at least two letters.']);
  // One letter with a number in front (2x = 2) is not yet alone, and is allowed.
  assert.deepEqual(planeSpaceQuestionErrors(turn([[2, 0, 0, 2], [3, -2, 2, -3], [1, 4, 3, 6]])), []);
  assert.deepEqual(planeSpaceQuestionErrors(turn(LESSON)), []);
});

test('an already solved system needs no moves, and something that is not a system has no route', () => {
  assert.deepEqual(findTurnRoute([[1, 0, 0, 1], [0, 1, 0, 2], [0, 0, 1, -1]]), []);
  assert.equal(findTurnRoute([[1, 0, 0, 1]]), null);
  // Two planes parallel: no single solution, so no route.
  assert.equal(findTurnRoute([[1, 1, 1, 1], [1, 1, 1, 2], [0, 0, 1, 3]]), null);
});

test('the route is for Pre-Flight only: the grader and the screen never read it', () => {
  for (const file of ['functions/shared/serverGrading/tools/planeSpace.mjs', 'functions/shared/serverGrading/declarations/planeSpace.mjs', 'src/tools/planeSpace/PlaneSpace.jsx', 'src/tools/planeSpace/planeSpaceControls.jsx']) {
    assert.doesNotMatch(readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8'), /findTurnRoute/, file);
  }
});
