// SOLVING A LESSON'S QUESTION A SECOND WAY (functions/shared/lessonSecondWay.mjs; slice A5 of
// docs/plans/2026-12-22-built-in-ai-design.md). Every answer here is worked out by hand. The rule: a right answer or a reason,
// never a wrong answer.
import test from 'node:test';
import assert from 'node:assert/strict';
import { sameSolutionSet, solveLinearSystem, solveRelation } from '../../functions/shared/lessonSecondWay.mjs';

const piece = (min, minClosed, max, maxClosed) => ({ min, max, minClosed, maxClosed });
const at = (value) => piece(value, true, value, true);
const ALL = [piece(null, false, null, false)];
const gives = (source, pieces, unknown = 'x') => {
  const solved = solveRelation(source);
  assert.equal(solved.unknown, unknown, `${source}: ${solved.reason}`);
  assert.ok(sameSolutionSet(solved.pieces, pieces), `${source}: ${JSON.stringify(solved.pieces)}`);
};
const cannot = (source, reason) => assert.match(solveRelation(source).reason || '', reason, source);

test('inequalities and equations made of straight lines', () => {
  gives('x - 4 < 3', [piece(null, false, 7, false)]);
  gives('-4(x - 6) <= 22', [piece(0.5, true, null, false)]);
  gives('(2/3)x - 4 >= (1/6)x + 5', [piece(18, true, null, false)]);
  gives('−3 ≤ x < 5', [piece(-3, true, 5, false)]);
  gives('5 > n', [piece(null, false, 5, false)], 'n');
  gives('x < −1 or 2 ≤ x ≤ 5', [piece(null, false, -1, false), piece(2, true, 5, true)]);
  gives('x \\ge 0 and x < 2', [piece(0, true, 2, false)]);
  gives('x < 0 and x > 2', []);
  gives('3x + 6 = 21', [at(5)]);
  gives('2x + 2 = 2(x + 1)', ALL);
  gives('x + 1 = x + 2', []);
  gives('0.001x > 5', [piece(5000, false, null, false)]);
});

test('absolute values, with false solutions left out', () => {
  gives('2|x + 1| - 3 = 7', [at(-6), at(4)]);
  gives('|2x - 1| = |x + 4|', [at(-1), at(5)]);
  gives('|x - 1| = 2x', [at(1 / 3)]); // x = −1 is false: 2 is not −2.
  gives('-2|x - 4| + 7 > -3', [piece(-1, false, 9, false)]);
  gives('|x| > 0', [piece(null, false, 0, false), piece(0, false, null, false)]);
  gives('|x - 3| <= 0', [at(3)]);
  gives('|x| >= 0', ALL);
  gives('x/2 + (x + 1)^1/4 < 1', [piece(null, false, 1, false)]);
  gives('|x| + |x - 1| = 1', [piece(0, true, 1, true)]); // Equal along a whole stretch.
  gives('|x| = x', [piece(0, true, null, false)]);
  gives('|x| = -3', []);
  gives('abs(abs(x) - 3) = 1', [at(-4), at(-2), at(2), at(4)]);
});

test('what it cannot solve has a reason, and no answer', () => {
  cannot('x^2 < 4', /straight-line/);
  cannot('x^3 - 3x^2 + 3x = 5', /straight-line/);
  cannot('1/x > 2', /straight-line/);
  cannot('sqrt(x) = 2', /straight-line/);
  for (const hole of ['(x^2 - 49)/(x - 7) >= 3', 'x*(x - 7)/(x - 7) = 7', '(x - 7)*(x - 7)^(-1) + x = 8', '(x - 7)^0 + x = 8', 'x + 1^x = 3', '|x|/|x| + x = 1']) cannot(hole, /straight-line/); // Nothing at all at one value.
  cannot('x + 3! = 7', /straight-line/);
  cannot('||x| - 3| = 1', /straight-line/); // Bars inside bars are not read.
  cannot('y = 2x + 1', /more than one unknown/);
  cannot('3 < 5', /no unknown/);
  cannot('x + 3', /could not be read/);
  cannot('', /could not be read/);
  cannot('x < ', /straight-line/);
});

test('solution sets are the same only when every end is', () => {
  assert.ok(sameSolutionSet([piece(1, true, 2, false)], [piece(1, true, 2, false)]));
  for (const other of [[], [piece(1, false, 2, false)], [piece(1, true, 2, true)], [piece(1, true, 3, false)], [piece(null, true, 2, false)], [piece(1, true, 2, false), at(9)]]) {
    assert.ok(!sameSolutionSet([piece(1, true, 2, false)], other), JSON.stringify(other));
  }
});

test('systems of two and of three', () => {
  const near = (solution, expected) => Object.entries(expected).forEach(([name, value]) => assert.ok(Math.abs(solution[name] - value) < 1e-9, JSON.stringify(solution)));
  near(solveLinearSystem(['x + 2y = 8', '3x - 2y = 0']).solution, { x: 2, y: 3 });
  near(solveLinearSystem(['x + y + z = 6', 'x - y + z = 2', 'x + y - z = 0']).solution, { x: 1, y: 2, z: 3 });
  near(solveLinearSystem(['y = 3', '2x + y + z = 4', 'z = 1']).solution, { x: 0, y: 3, z: 1 });
  assert.equal(solveLinearSystem(['x + y = 2', '2x + 2y = 5']).kind, 'none');
  assert.equal(solveLinearSystem(['x + y = 2', '2x + 2y = 4']).kind, 'infinite');
  assert.equal(solveLinearSystem(['3x - y - 2z = 4', '6x - 2y - 4z = 11', '9x - 3y - 6z = 12']).kind, 'none');
  assert.equal(solveLinearSystem(['2x + y - 3z = 5', 'x + 2y - 4z = 7', '6x + 3y - 9z = 15']).kind, 'infinite');
  assert.match(solveLinearSystem(['x*y = 2', 'x + y = 3']).reason, /not linear/);
  assert.match(solveLinearSystem(['x + y + x*(x-1)*y*(y-1) = 2', 'x - y = 3']).reason, /not linear/);
  assert.match(solveLinearSystem(['x + y = 2', 'x + z = 3']).reason, /3 unknowns/);
  assert.match(solveLinearSystem(['x + y < 2', 'x - y = 3']).reason, /could not be read/);
});
