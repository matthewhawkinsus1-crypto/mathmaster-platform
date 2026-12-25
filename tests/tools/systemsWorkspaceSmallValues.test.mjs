// The systems workspace allows 0.05 either way. 0 is not a rounding of 0.04, so it is no longer right for it.
import assert from 'node:assert/strict';
import test from 'node:test';
import grader from '../../functions/shared/serverGrading/tools/systemsWorkspace.mjs';
import { gradeWorkWithGrader } from '../../functions/shared/serverGrading/toolWorkGrading.mjs';
import { buildSystemsWorkspaceReview } from '../../src/tools/shared/reviews/systemsWorkspaceReview.js';

const marks = (question, work) => Object.fromEntries(gradeWorkWithGrader({ grader, question: { type: 'systemsWorkspace', ...question }, work }).parts.map((part) => [part.id, part.isCorrect]));

const lines = (m1, x) => ({ mode: 'linear', system: { m1, b1: -m1 * x, m2: 0, b2: 0 } });
const solution = (x, typed) => marks(lines(1, x), { classification: 'one', x: typed, y: '0' }).solution;

test('0 is not right for a coordinate that is not 0', () => {
  for (const x of [0.04, -0.04, 0.05, 1 / 30]) for (const typed of ['0', '0.00', '-0', '0/3']) assert.equal(solution(x, typed), false, `${typed} for ${x}`);
  for (const typed of ['0.04', '1/25', '0.02', '0.08', '0.001']) assert.equal(solution(0.04, typed), true, `${typed}: the 0.05 allowance stays`);
});

test('0 is still right where the coordinate is 0, or the screen itself prints 0', () => {
  assert.equal(solution(0, '0'), true);
  assert.equal(solution(0, '0.03'), true);
  // 0.3 − 0.1 − 0.2 is meant as 0; the reduced matrix prints four places.
  assert.equal(solution(0.3 - 0.1 - 0.2, '0'), true);
  assert.equal(solution(0.00004, '0'), true);
});

test('y and z are read the same way as x, one at a time', () => {
  const line = { mode: 'linear', system: { m1: 1, b1: 0.04, m2: 0, b2: 0.04 } };
  const two = { mode: 'matrix', matrix: { a11: 1, a12: 0, b1: 2, a21: 0, a22: 25, b2: 1 } };
  const three = { mode: 'matrix3', matrix: { rows: [[1, 0, 0, 2], [0, 25, 0, 1], [0, 0, 25, 1]] } };
  const mark = (question, typed) => marks(question, { classification: 'one', technologyUsed: true, ...typed }).solution;
  assert.deepEqual([mark(line, { x: '0', y: '0.04' }), mark(line, { x: '0', y: '0' })], [true, false]);
  assert.deepEqual([mark(two, { x: '2', y: '0.04' }), mark(two, { x: '2', y: '0' })], [true, false]);
  assert.deepEqual([mark(three, { x: '2', y: '0.04', z: '0.04' }), mark(three, { x: '2', y: '0', z: '0.04' }), mark(three, { x: '2', y: '0.04', z: '0' })], [true, false, false]);
});

test('ordinary answers are read exactly as before', () => {
  for (const [typed, right] of [['0.3', true], ['0.33', true], ['0.37', true], ['0.39', false]]) assert.equal(solution(1 / 3, typed), right, typed);
  assert.equal(solution(1, '0'), false);
});

test('the worked solution never states 0 for a coordinate that is not 0', () => {
  for (const x of [1 / 300, 1 / 130, -1 / 700]) {
    const question = { type: 'systemsWorkspace', ...lines(300, x) };
    const review = buildSystemsWorkspaceReview(question);
    assert.ok(review, String(x));
    const [, stated] = JSON.stringify(review.items).match(/\(([−-]?[\d.]+), 0\)/) || [];
    assert.ok(stated, JSON.stringify(review.items));
    assert.equal(marks(question, { classification: 'one', x: stated, y: '0' }).solution, true, stated);
  }
});

test('the matrix view and the substitution and elimination views read it the same way', () => {
  const matrix = { mode: 'matrix', matrix: { a11: 25, a12: 0, b1: 1, a21: 0, a22: 1, b2: 2 } };
  const algebraic = { mode: 'algebraic', method: 'substitution', equations: ['25x + y = 3', 'y = 2'], variables: ['x', 'y'], requireVerification: false };
  const seen = [];
  for (const typed of ['0.04', '0']) {
    seen.push(Object.fromEntries(Object.entries(marks(matrix, { classification: 'one', x: typed, y: '2' })).filter(([id]) => id === 'solution')));
    seen.push(marks(algebraic, { values: { x: Number(typed), y: 2 } }));
  }
  assert.deepEqual(seen, [{ solution: true }, { 'value-x': true, 'value-y': true }, { solution: false }, { 'value-x': false, 'value-y': true }]);
});

test('0 is right only as far as the reduced matrix prints 0', () => {
  assert.deepEqual([0.00004, -0.00004, 0.00006, 0.0004].map((x) => solution(x, '0')), [true, true, false, false]);
});
