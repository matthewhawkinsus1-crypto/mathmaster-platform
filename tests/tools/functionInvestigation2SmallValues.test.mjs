// Function investigation allowed 0.01 either way however small the value, so 0 was right for a vertex at x = 0.008.
import assert from 'node:assert/strict';
import test from 'node:test';
import grader from '../../functions/shared/serverGrading/tools/functionInvestigation2.mjs';
import { gradeWorkWithGrader } from '../../functions/shared/serverGrading/toolWorkGrading.mjs';

const marks = (question, work) => Object.fromEntries(gradeWorkWithGrader({ grader, question: { type: 'functionInvestigation2', ...question }, work }).parts.map((part) => [part.id, part.isCorrect]));
const vertex = (h, k) => ({ mode: 'features', function: { type: 'quadratic', a: 1, h, k } });

test('a small coordinate or asymptote is right within a twentieth of it, and never as 0', () => {
  for (const sign of [1, -1]) {
    const minus = sign < 0 ? '-' : '';
    for (const typed of ['0.008', '0.0084', '0.0076']) assert.deepEqual(marks(vertex(sign * 0.008, sign * 0.008), { anchorX: minus + typed, anchorY: minus + typed }), { 'anchor-x': true, 'anchor-y': true }, typed);
    for (const typed of ['0', '0.01', '0.0085']) assert.deepEqual(marks(vertex(sign * 0.008, sign * 0.008), { anchorX: minus + typed, anchorY: minus + typed }), { 'anchor-x': false, 'anchor-y': false }, typed);
  }
  const rational = { mode: 'features', function: { type: 'rational', a: 1, h: 0.008, k: 0.008 } };
  const typed = (text) => marks(rational, { anchorX: text, anchorY: text, verticalAsymptote: text, horizontalAsymptote: text });
  assert.ok(Object.values(typed('0.008')).every(Boolean));
  assert.ok(Object.values(typed('0')).every((mark) => !mark));
});

test('a small intercept is read the same way, and one at zero still takes 0', () => {
  // y = x² − 0.0001: x = ±0.01, y = −0.0001.
  const small = { mode: 'intercepts', function: { type: 'quadratic', a: 1, h: 0, k: -0.0001 } };
  assert.deepEqual(marks(small, { xIntercepts: '-0.01, 0.01', yIntercept: '-0.0001' }), { 'x-intercepts': true, 'y-intercept': true });
  assert.deepEqual(marks(small, { xIntercepts: '-0.002, 0.002', yIntercept: '0' }), { 'x-intercepts': false, 'y-intercept': false });
  const origin = { mode: 'intercepts', function: { type: 'linear', a: 1, h: 0, k: 0 } };
  assert.deepEqual(marks(origin, { xIntercepts: '0', yIntercept: '0' }), { 'x-intercepts': true, 'y-intercept': true });
});

test('from 0.2 up nothing changes', () => {
  for (const [typed, right] of [['0.33', true], ['0.34', true], ['0.32', false]]) assert.equal(marks(vertex(1 / 3, 0), { anchorX: typed, anchorY: '0' })['anchor-x'], right, typed);
  assert.equal(marks(vertex(0, 0), { anchorX: '0.005', anchorY: '0' })['anchor-x'], true, 'a value that is zero keeps its 0.01');
});
