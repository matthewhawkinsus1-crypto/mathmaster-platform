/*
 * planeSpace, "Turn the planes": SERVER-AUTHORITATIVE GRADING.
 *
 * The work is a list of moves. The shared grader
 * (functions/shared/serverGrading/tools/planeSpace.mjs) holds its own copy of
 * the system (the question's), replays the moves on it in whole numbers,
 * refuses an illegal move, and checks the last form. These tests pin:
 *
 *   - a solving list of moves is right, for the lesson's kind of system and
 *     for hundreds of generated ones, each solved a different way;
 *   - a list that stops early earns a part for each letter already alone;
 *   - an illegal move anywhere in the list is refused, and with it the answer;
 *   - nothing the browser says about the system is read: a claimed last form,
 *     a claimed verdict, or a different system sent with the work change nothing;
 *   - no move is not an answer; more than 40 moves is refused;
 *   - View Student Work is given the moves in order and the last form;
 *   - the browser path and the server path agree exactly.
 */
import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.__PLANE_SPACE__ = true;

const { planeSpaceGrader } = await import('../../functions/shared/serverGrading/tools/planeSpace.mjs');
const { gradeServerResponse } = await import('../../functions/shared/serverGrading/serverResponseGrading.mjs');
const { attemptInputsFromGrading } = await import('../../functions/shared/serverGrading/gradingResult.mjs');
const { gradeToolCheck } = await import('../../src/tools/shared/sharedToolGrading.js');
const {
  TURN_LIMITS, applyMove, commonPointExact, gcdOf, isSolvedForm, planeSpaceQuestionProblems, replayMoves, tidyDivisor,
} = await import('../../functions/shared/toolMath/planeSpace/planeSpaceMath.mjs');

const SYSTEM = [[1, 1, 1, 6], [2, -1, 1, 3], [1, 2, -1, 2]];
const item = (system = SYSTEM) => ({ questionId: 'q-turn', type: 'planeSpace', toolId: 'planeSpace', mode: 'turn', prompt: 'Turn the planes.', system });
const add = (target, source, k) => ({ type: 'add', target, source, k });
const scale = (target, k) => ({ type: 'scale', target, k });
const divide = (target, k) => ({ type: 'divide', target, k });
// Solves SYSTEM: x = 1 (A), z = 3 (B), y = 2 (C).
const SOLVING = [add(1, 0, -2), add(2, 0, -1), add(1, 2, 3), divide(1, -7), add(2, 1, 2), add(0, 1, -1), add(0, 2, -1)];

const grade = (question, work) => {
  const browser = gradeToolCheck(planeSpaceGrader(), question, work);
  assert.ok(browser.toolResponse, 'the browser path always produces the response it would send');
  const server = gradeServerResponse({ question, response: JSON.parse(JSON.stringify(browser.toolResponse)) });
  assert.equal(server.graded, browser.graded, 'graded');
  assert.equal(server.isComplete === true, browser.isComplete, 'isComplete');
  assert.equal(server.isCorrect === true, browser.isCorrect, 'isCorrect');
  assert.equal(server.graded ? server.score : 0, browser.score, 'score');
  assert.deepEqual(server.graded ? server.parts : [], browser.parts, 'parts');
  return browser;
};
const part = (result, id) => result.parts.find((entry) => entry.id === id);
const letters = (result) => ['alone-x', 'alone-y', 'alone-z'].map((id) => part(result, id).isCorrect);

/** A list of moves that solves a system, made the way a student would: clear a letter from the other two equations, tidy, repeat. Null when a multiplier would be out of reach. */
const solveByMoves = (system, order) => {
  let rows = system.map((row) => row.slice());
  const moves = [];
  const push = (move) => {
    const done = applyMove(rows, move);
    if (!done.ok) return false;
    rows = done.rows;
    moves.push(move);
    return true;
  };
  const used = [];
  for (const column of order) {
    const pivot = [0, 1, 2].find((row) => !used.includes(row) && rows[row][column] !== 0);
    if (pivot === undefined) return null;
    used.push(pivot);
    for (const target of [0, 1, 2]) {
      if (target === pivot || rows[target][column] === 0) continue;
      const common = gcdOf([rows[pivot][column], rows[target][column]]);
      const grow = rows[pivot][column] / common;
      if (grow !== 1 && !push(scale(target, grow))) return null;
      if (!push(add(target, pivot, -rows[target][column] / rows[pivot][column]))) return null;
      const tidy = tidyDivisor(rows[target]);
      if (tidy !== 1 && !push(divide(target, tidy))) return null;
    }
  }
  for (const row of [0, 1, 2]) {
    const tidy = tidyDivisor(rows[row]);
    if (tidy !== 1 && !push(divide(row, tidy))) return null;
  }
  return moves.length <= TURN_LIMITS.moves ? { moves, rows } : null;
};

test('there is no key: the question holds the system and nothing else, and a solving list of moves is right', () => {
  const question = item();
  assert.deepEqual(planeSpaceQuestionProblems(question), []);
  assert.deepEqual(Object.keys(question).filter((key) => /answer|solution|expected|correct|key/i.test(key)), []);
  const result = grade(question, { moves: SOLVING });
  assert.equal(result.isCorrect, true);
  assert.equal(result.score, 1);
  assert.deepEqual(letters(result), [true, true, true]);
  assert.equal(part(result, 'alone-x').response, 'A: x = 1');
  assert.equal(part(result, 'alone-y').response, 'C: y = 2');
  assert.equal(part(result, 'alone-z').response, 'B: z = 3');
});

test('many ways are right: generated systems, each solved in six different orders, are all marked right', () => {
  let seed = 3;
  const random = (limit) => { seed = (seed * 1103515245 + 12345) % 2147483648; return (seed % (2 * limit + 1)) - limit; };
  const orders = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  let systems = 0;
  let solved = 0;
  while (systems < 120) {
    const point = [random(6), random(6), random(6)];
    const system = [0, 1, 2].map(() => { const row = [random(4), random(4), random(4)]; return [...row, row[0] * point[0] + row[1] * point[1] + row[2] * point[2]]; });
    const question = item(system);
    if (planeSpaceQuestionProblems(question).length) continue;
    systems += 1;
    for (const order of orders) {
      const way = solveByMoves(system, order);
      if (!way) continue;
      assert.equal(isSolvedForm(way.rows), true);
      const result = grade(question, { moves: way.moves });
      assert.equal(result.isCorrect, true, `${JSON.stringify(system)} by ${order}`);
      // The letters stand alone with the system's own solution, which the grader never looked up.
      const exact = commonPointExact(system).map((value) => value.numerator);
      ['x', 'y', 'z'].forEach((letter, index) => assert.match(part(result, `alone-${letter}`).response, new RegExp(`: ${letter} = ${String(exact[index]).replace('-', '\u2212')}$`)));
      solved += 1;
    }
  }
  assert.ok(solved > 400, `the sweep solved enough systems (${solved})`);
});

test('a list that stops early earns a part for each letter already alone', () => {
  const question = item();
  const none = grade(question, { moves: SOLVING.slice(0, 2) });
  assert.equal(none.isComplete, true);
  assert.deepEqual(letters(none), [false, false, false]);
  assert.equal(none.score, 0);
  const one = grade(question, { moves: SOLVING.slice(0, 4) });
  assert.deepEqual(letters(one), [false, false, true]);
  assert.equal(attemptInputsFromGrading(one).partialCreditPercent, 33);
  const two = grade(question, { moves: SOLVING.slice(0, 5) });
  assert.deepEqual(letters(two), [false, true, true]);
  assert.equal(two.isCorrect, false);
  assert.equal(part(two, 'alone-x').response, 'x is not alone in any equation.');
});

test('an illegal move anywhere in the list is refused, and with it the answer', () => {
  const question = item();
  const refused = [
    [add(0, 0, 1), /a plane can only be added to a different plane/],
    [scale(1, 0), /cannot be multiplied by 0/],
    [divide(1, 0), /cannot be divided by 0/],
    [divide(0, 2), /does not come out even/],
    [add(1, 0, 0.5), /whole number that is not 0/],
    [add(1, 0, 13), /whole number that is not 0/],
    [{ type: 'swap', target: 0, source: 1 }, /not a move/],
    [{ type: 'add', target: 3, source: 0, k: 1 }, /not a move/],
    ['B minus 2A', /not a move/],
    [null, /not a move/],
  ];
  for (const [bad, why] of refused) {
    // The illegal move is slipped in after a legal start and followed by the rest of a solving list.
    const result = grade(question, { moves: [SOLVING[0], bad, ...SOLVING.slice(1)] });
    assert.equal(result.isCorrect, false, JSON.stringify(bad));
    assert.equal(result.score, 0, JSON.stringify(bad));
    assert.deepEqual(letters(result), [false, false, false], JSON.stringify(bad));
    assert.equal(part(result, 'legal').isCorrect, false);
    assert.match(part(result, 'legal').response, /^Move 2 was refused: /);
    assert.match(part(result, 'legal').response, why);
    // Only what was done before the refusal is listed as done.
    assert.equal(part(result, 'moves-1').response, '1. B \u2192 B \u2212 2\u00b7A');
    assert.equal(part(result, 'last-form').response, 'A: x + y + z = 6; B: \u22123y \u2212 z = \u22129; C: x + 2y \u2212 z = 2');
  }
  // Even when the legal moves before the refusal had already solved it.
  const after = grade(question, { moves: [...SOLVING, scale(0, 0)] });
  assert.equal(after.isCorrect, false);
  assert.deepEqual(letters(after), [false, false, false]);
});

test('nothing the browser says about the system is read: only the moves, replayed on the question\'s own system', () => {
  const question = item();
  const solvedRows = [[1, 0, 0, 1], [0, 0, 1, 3], [0, 1, 0, 2]];
  // A claimed last form with no solving moves.
  const claimed = grade(question, { moves: [scale(0, 2), divide(0, 2)], rows: solvedRows, system: solvedRows, planes: solvedRows, solved: true, isCorrect: true, score: 1 });
  assert.equal(claimed.isCorrect, false);
  assert.deepEqual(letters(claimed), [false, false, false]);
  assert.deepEqual(claimed.parts, grade(question, { moves: [scale(0, 2), divide(0, 2)] }).parts);
  // Moves that solve a DIFFERENT system do not solve this one.
  const other = [[1, 0, 0, 1], [0, 1, 1, 5], [0, 1, 0, 2]];
  assert.equal(isSolvedForm(replayMoves(other, [add(1, 2, -1)]).rows), true);
  assert.equal(grade(question, { moves: [add(1, 2, -1)], system: other }).isCorrect, false);
  // A move carrying extra claims is the same move.
  const dressed = SOLVING.map((move) => ({ ...move, result: [1, 0, 0, 1], legal: true }));
  assert.equal(grade(question, { moves: dressed }).isCorrect, true);
});

test('no move is not an answer, and more than forty moves is refused', () => {
  const question = item();
  for (const work of [{ moves: [] }, {}, null, { moves: 'none' }, { moves: {} }]) {
    const result = grade(question, work);
    assert.equal(result.isComplete, false, JSON.stringify(work));
    assert.equal(result.isCorrect, false);
    assert.equal(result.score, 0);
  }
  // Forty moves that end solved are taken; the same with two more on the front are not.
  const padding = Array.from({ length: 16 }, () => [scale(0, 2), divide(0, 2)]).flat();
  const forty = [...padding, ...SOLVING, scale(0, -1)];
  assert.equal(forty.length, TURN_LIMITS.moves);
  const taken = grade(question, { moves: forty });
  assert.deepEqual(letters(taken), [false, true, true], 'A ends as -x = -1: x is not alone with 1 in front');
  const fortyRight = [...padding, ...SOLVING.slice(0, 6), SOLVING[6], scale(1, 1)].slice(0, 40);
  assert.equal(grade(question, { moves: fortyRight }).isCorrect, true);
  const tooMany = grade(question, { moves: [scale(0, 2), divide(0, 2), ...fortyRight] });
  assert.equal(tooMany.isCorrect, false);
  assert.match(part(tooMany, 'legal').response, /more than 40 moves/);
});

test('View Student Work is given the moves in order and the last form, in parts that earn no credit and fit', () => {
  const question = item();
  const padding = Array.from({ length: 16 }, () => [scale(0, 2), divide(0, 2)]).flat();
  const result = grade(question, { moves: [...padding, ...SOLVING] });
  assert.equal(result.isCorrect, true);
  const evidence = result.parts.filter((entry) => entry.graded === false);
  assert.deepEqual(evidence.map((entry) => entry.id), ['legal', 'last-form', 'moves-1', 'moves-2', 'moves-3', 'moves-4']);
  assert.equal(part(result, 'legal').response, '39 moves, each a legal one.');
  assert.equal(part(result, 'last-form').response, 'A: x = 1; B: z = 3; C: y = 2');
  assert.equal(part(result, 'moves-3').response.split('; ').at(-1), '36. B \u2192 B \u00f7 (\u22127)');
  assert.equal(part(result, 'moves-4').response, '37. C \u2192 C + 2\u00b7B; 38. A \u2192 A \u2212 B; 39. A \u2192 A \u2212 C');
  assert.equal(part(result, 'moves-4').label, 'The student\'s moves 37 to 39');
  // Nothing is cut off: every part's words are whole.
  for (const entry of result.parts) assert.ok(entry.response.length < 240, `${entry.id}: ${entry.response.length} characters`);
  assert.ok(result.parts.length <= 40);
  // The score comes from the three letters alone.
  assert.deepEqual(result.parts.filter((entry) => entry.graded !== false).map((entry) => entry.id), ['alone-x', 'alone-y', 'alone-z']);
});

test('a question that cannot be given is not marked', () => {
  for (const system of [[[1, 1, 1, 6], [2, 2, 2, 12], [1, 2, -1, 2]], [[2, 0, 0, 1], [0, 1, 0, 2], [0, 0, 1, 3]], 'x = 1']) {
    const result = gradeToolCheck(planeSpaceGrader(), item(system), { moves: SOLVING });
    assert.equal(result.graded, false);
    assert.equal(result.reason, 'invalid-question');
  }
});
