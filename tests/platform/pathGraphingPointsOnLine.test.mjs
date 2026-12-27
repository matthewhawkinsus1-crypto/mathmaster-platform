// A GRAPHED LINE IS RIGHT ONLY THROUGH POINTS ON IT (Q30e, lines; the owner,
// 2026-12-19; docs/plans/2026-12-19-answer-checker-survey.md, B8).
//
// The Path Graphing grader compared the student's line with the key line at
// 0.12 on the slope and 0.24 on the intercept, and nothing else. So
// (-2,-4) and (7,-5) passed for y = -4 (slope -1/9, intercept -4.22), and on
// four Algebra I questions (A.2G, A.3C) placeable pairs off the line were
// marked right. The student's points snap to the grid: when the key line
// passes through two grid points in the window, every right construction has
// both points exactly on it, so both must be on it (to floating point). A line
// no two grid points lie on keeps the line comparison alone.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const mathPath = require('../../functions/lib/mathPath.js');

const grader = async (question) => {
  const plan = await mathPath.buildIssuePlan({ id: 'g', type: 'graphing2', prompt: 'Graph it.', ...question });
  assert.equal(plan.issuable, true);
  return async (points) => (await mathPath.gradePathToolResponse(plan.privateGrading, { raw: { points } })).isCorrect;
};

test('a horizontal line: a pair off it is wrong, every pair on it is right', async () => {
  const grade = await grader({ mode: 'verticalHorizontal', orientation: 'horizontal', value: -4, graphBounds: { xMin: -8, xMax: 8, yMin: -7, yMax: 7 } });
  assert.equal(await grade([[-2, -4], [7, -5]]), false);
  assert.equal(await grade([[-8, -4], [8, -3]]), false);
  for (let x = -8; x <= 8; x += 1) if (x !== 0) assert.equal(await grade([[0, -4], [x, -4]]), true, `(0,-4) and (${x},-4)`);
});

test('a slope-intercept line: a pair near it but off it is wrong', async () => {
  const grade = await grader({ mode: 'slopeIntercept', line: { m: 1, b: 3 } });
  assert.equal(await grade([[-2, 1], [7, 9]]), false);
  assert.equal(await grade([[-2, 1], [4, 7]]), true);
});

test('a fractional slope: a grid point 0.1 from the line is not on it; a point on it read from a rounded slope is', async () => {
  const fractional = await grader({ mode: 'standardForm', standard: { A: 3, B: 5, C: 0 }, graphBounds: { xMin: -8, xMax: 8, yMin: -8, yMax: 8 } });
  assert.equal(await fractional([[-7.5, 4.5], [-4, 2.5]]), false);
  assert.equal(await fractional([[-5, 3], [5, -3]]), true);
  // 5x + 3y = -3 is stored with the slope rounded, -1.66666667; (-4.5, 6.5) is on it.
  const rounded = await grader({ mode: 'standardForm', standard: { A: 5, B: 3, C: -3 }, graphBounds: { xMin: -8, xMax: 8, yMin: -8, yMax: 8 } });
  assert.equal(await rounded([[0, -1], [-4.5, 6.5]]), true);
});

test('a line no two grid points lie on keeps the line comparison alone, so it still has a right answer', async () => {
  // y = 2.2 on a whole-number grid: no placeable point is on it, and the
  // nearest grid line, y = 2, is the answer the tolerance has always taken.
  const grade = await grader({ mode: 'verticalHorizontal', orientation: 'horizontal', value: 2.2, snapStep: 1 });
  assert.equal(await grade([[0, 2], [3, 2]]), true);
  assert.equal(await grade([[0, 3], [3, 3]]), false);
});

test('a line within the tolerance of grid points but on none of them keeps the line comparison: y = 2.1 on a 0.5 grid', async () => {
  const grade = await grader({ mode: 'verticalHorizontal', orientation: 'horizontal', value: 2.1, snapStep: 0.5 });
  assert.equal(await grade([[0, 2], [3, 2]]), true);
  assert.equal(await grade([[0, 2.5], [3, 2.5]]), false);
});
