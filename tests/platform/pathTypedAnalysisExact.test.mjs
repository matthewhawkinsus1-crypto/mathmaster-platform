// A TYPED NUMBER INSIDE A GRAPH QUESTION IS COMPARED AS A TYPED NUMBER (Q30e,
// typed numbers; the owner, 2026-12-19;
// docs/plans/2026-12-19-answer-checker-survey.md B8).
//
// A Function Investigation question compared the slope, axis, intercept or
// domain a student TYPES with the plotting tolerance, 0.28 by default, so
// 4.25 was right for a slope of 4 on 24 Path questions. A typed analysis
// answer is now compared at the typed boxes' own 1e-6: equivalent spellings
// (4, 4.0, 8/2) are right and 0.25 off is wrong. Plotted points keep 0.28.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const mathPath = require('../../functions/lib/mathPath.js');

const question = {
  id: 'f', type: 'functionInvestigation', prompt: 'Graph $y=4x+5$ using the points at $x=0$ and $x=3$, then give the slope.',
  functionSpec: { type: 'linear', m: 4, b: 5 },
  pointTasks: [{ id: 'p0', label: 'Plot x = 0', x: 0, expected: [0, 5] }, { id: 'p3', label: 'Plot x = 3', x: 3, expected: [3, 17] }],
  analysisRequests: [
    { id: 'slope', label: 'Slope', kind: 'value', responseMode: 'text', expected: [4] },
    { id: 'axis', label: 'Axis', kind: 'value', responseMode: 'text', expected: [-2.5] },
  ],
};
const placements = { p0: [0, 5], p3: [3, 17] };

const part = async (answers, place = placements) => {
  const plan = await mathPath.buildIssuePlan(question);
  const result = await mathPath.gradePathToolResponse(plan.privateGrading, { raw: { placements: place, answers } });
  return Object.fromEntries(result.parts.map((entry) => [entry.id, entry.isCorrect]));
};

test('a typed slope 0.25 off is wrong; the slope in any equivalent spelling is right', async () => {
  for (const value of ['4', '4.0', '8/2', '\\frac{8}{2}']) assert.equal((await part({ slope: value, axis: '-2.5' })).slope, true, value);
  for (const value of ['4.25', '3.75', '4.1']) assert.equal((await part({ slope: value, axis: '-2.5' })).slope, false, value);
  assert.equal((await part({ slope: '4', axis: '-5/2' })).axis, true);
  assert.equal((await part({ slope: '4', axis: '-2.25' })).axis, false);
});

test('a plotted point keeps the plotting tolerance', async () => {
  const parts = await part({ slope: '4', axis: '-2.5' }, { p0: [0, 5.25], p3: [3, 17] });
  assert.equal(parts.p0, true);
});
