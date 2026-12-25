// The transformations lab allowed 0.01 either way however small the value, so 0 was right for a shift of 0.008.
import assert from 'node:assert/strict';
import test from 'node:test';
import grader from '../../functions/shared/serverGrading/tools/transformationsLab.mjs';
import { gradeWorkWithGrader } from '../../functions/shared/serverGrading/toolWorkGrading.mjs';
import { mappedPointIsCorrect } from '../../functions/shared/toolMath/transformations/transformationsMath.mjs';
import { buildTransformationsLabReview } from '../../src/tools/shared/reviews/transformationsLabReview.js';

const marks = (question, work) => Object.fromEntries(gradeWorkWithGrader({ grader, question: { type: 'transformationsLab', ...question }, work }).parts.map((part) => [part.id, part.isCorrect]));

const curve = (more) => ({ type: 'quadratic', a: 1, b: 1, h: 0, k: 0, ...more });

test('a small anchor coordinate is right within a twentieth of it, and never as 0', () => {
  for (const k of [0.008, -0.008]) {
    const minus = k < 0 ? '-' : '';
    const mark = (typed) => marks({ mode: 'anchor', function: curve({ k }) }, { anchorX: '0', anchorY: minus + typed })['anchor-y'];
    for (const typed of ['0.008', '1/125', '0.0084', '0.0076']) assert.equal(mark(typed), true, typed);
    for (const typed of ['0', '0.01', '0.0085']) assert.equal(mark(typed), false, typed);
  }
});

test('the typed parameters read a small value the same way, also through another form of the same graph', () => {
  const question = { mode: 'identify', function: curve({ a: 4, h: 0.008, k: 0.008 }) };
  const typed = (a, b, h, k) => marks(question, { a, b, h, k });
  assert.deepEqual(typed('4', '1', '0.008', '0.008'), { a: true, b: true, h: true, k: true });
  assert.deepEqual(typed('4', '1', '0', '0'), { a: true, b: true, h: false, k: false });
  // 4(x − h)² drawn as (2(x − h))²: right with the shifts, not with zeros.
  assert.ok(Object.values(typed('1', '2', '0.008', '0.008')).every(Boolean));
  assert.ok(!Object.values(typed('1', '2', '0', '0')).every(Boolean));
});

test('a mapped point and a description read a small value the same way', () => {
  const map = { mode: 'pointMap', function: curve({ h: 0.008, k: 0.008 }), parentPoint: [0, 0] };
  assert.deepEqual(marks(map, { mappedX: '0.008', mappedY: '0.008' }), { 'mapped-x': true, 'mapped-y': true });
  assert.deepEqual(marks(map, { mappedX: '0', mappedY: '0' }), { 'mapped-x': false, 'mapped-y': false });
  const describe = { mode: 'describe', function: curve({ k: 0.008 }) };
  const words = (direction, distance) => marks(describe, {
    reflection: 'no', scaleKind: 'unchanged', scaleFactor: '1', horizontalReflection: 'no', horizontalScaleKind: 'unchanged', horizontalScaleFactor: '1',
    horizontalDirection: 'none', horizontalDistance: '0', verticalDirection: direction, verticalDistance: distance,
  });
  assert.ok(Object.values(words('up', '0.008')).every(Boolean));
  assert.equal(words('none', '0')['vertical-distance'], false);
  assert.equal(words('none', '0')['vertical-direction'], false);
});

test('each number of a description, and each coordinate of a mapped point, is read that way on its own', () => {
  const describe = (fn, more) => Object.values(marks({ mode: 'describe', function: curve(fn) }, {
    reflection: 'no', scaleKind: 'unchanged', scaleFactor: '1', horizontalReflection: 'no', horizontalScaleKind: 'unchanged', horizontalScaleFactor: '1',
    horizontalDirection: 'none', horizontalDistance: '0', verticalDirection: 'none', verticalDistance: '0', ...more,
  })).every(Boolean);
  // 0.108 for 0.1 is within the old 0.01 and more than a twentieth off.
  const cases = [
    [{ a: 0.1 }, (typed) => ({ scaleKind: 'compression', scaleFactor: typed }), '0.1', '0.108'],
    [{ b: 10 }, (typed) => ({ horizontalScaleKind: 'compression', horizontalScaleFactor: typed }), '0.1', '0.108'],
    // An exponential cannot trade a horizontal factor for a vertical one.
    [{ type: 'exponential', base: 2, b: 10 }, (typed) => ({ horizontalScaleKind: 'compression', horizontalScaleFactor: typed }), '0.1', '0.108'],
    [{ h: 0.1 }, (typed) => ({ horizontalDirection: 'right', horizontalDistance: typed }), '0.1', '0.108'],
    [{ k: 0.1 }, (typed) => ({ verticalDirection: 'up', verticalDistance: typed }), '0.1', '0.108'],
  ];
  for (const [fn, more, right, wrong] of cases) assert.deepEqual([describe(fn, more(right)), describe(fn, more(wrong))], [true, false], JSON.stringify(fn));
  const point = (x, y) => mappedPointIsCorrect([x, y], [0, 0], curve({ h: 0.008, k: 0.008 }), 0.01);
  assert.deepEqual([point(0.008, 0.008), point(0, 0.008), point(0.008, 0)], [true, false, false]);
});

test('a value that is zero still takes 0, and from 0.2 up nothing changes', () => {
  const mark = (k, typed) => marks({ mode: 'anchor', function: curve({ k }) }, { anchorX: '0', anchorY: typed })['anchor-y'];
  assert.equal(mark(0, '0'), true);
  assert.equal(mark(0, '0.005'), true);
  for (const [typed, right] of [['0.33', true], ['0.34', true], ['0.32', false]]) assert.equal(mark(1 / 3, typed), right, typed);
});

test('the worked solution never rounds a small value to one marked wrong', () => {
  for (const [k, answer] of [[1 / 130, '1/130'], [1 / 700, '1/700'], [1 / 15, '1/15']]) {
    const question = { type: 'transformationsLab', mode: 'anchor', function: curve({ k }) };
    const review = buildTransformationsLabReview(question);
    assert.ok(review, answer);
    const text = JSON.stringify(review);
    for (const [, stated] of text.matchAll(/≈ (0(?:\.\d+)?)/g)) assert.equal(marks(question, { anchorX: '0', anchorY: stated })['anchor-y'], true, `${answer} ≈ ${stated}`);
  }
});
