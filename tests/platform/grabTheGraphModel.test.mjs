// GRAB THE GRAPH: what the handles do to a, h and k, held to the grader the
// server runs (functions/shared/serverGrading/tools/transformationsLab.mjs).
//
// The one promise: for every question that offers handles, dragging can reach a
// graph the grader marks right, and what is sent is what the boxes would send.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  armHandle, armsPath, arrowSteps, boxText, canGrab, drawnValues, equationText, equationWords, moveArm, moveVertex, nudgeArm, nudgeVertex,
} from '../../src/tools/transformations/grabTheGraphModel.js';
import { evaluateTransformedFunction } from '../../functions/shared/toolMath/transformations/transformationsMath.mjs';
import { gradeToolCheck } from '../../src/tools/shared/sharedToolGrading.js';
import grader from '../../functions/shared/serverGrading/tools/transformationsLab.mjs';
import { matchAbsoluteValueFamily } from '../../functions/shared/questionFamiliesTransformationLanguage.mjs';

const BOUNDS = { xMin: -8, xMax: 8, yMin: -8, yMax: 8 };
const START = { a: '1', h: '0', k: '0' };
const question = (target, more = {}) => ({ type: 'transformationsLab', mode: 'match', family: 'absolute', target, initial: { a: 1, h: 0, k: 0 }, graphBounds: BOUNDS, ...more });
const isHalf = (value) => Number.isInteger(Number(value) * 2);

const allTargets = () => {
  const targets = [];
  for (const n of [2, 3, 4]) for (let h = -5; h <= 5; h += 1) for (let k = -5; k <= 5; k += 1) if (h && k) targets.push({ n, h, k });
  return targets;
};

test('every generated A2.6C match item can be dragged to, and the grader marks it right', () => {
  const targets = allTargets();
  assert.equal(targets.length, 300);
  for (const values of targets) {
    const item = matchAbsoluteValueFamily.tools.transformationsLab(values);
    assert.equal(canGrab(item), true, JSON.stringify(values));
    const vertex = moveVertex([values.h, values.k], item.graphBounds);
    // The arm to the first grid point its target passes through: n across and 1 up.
    const side = values.h + values.n <= 8 ? 1 : -1;
    const arm = moveArm([values.h + side * values.n, values.k + 1], { ...START, ...vertex }, item.graphBounds, 1);
    const work = { a: arm.a, ...vertex };
    const verdict = gradeToolCheck(grader, item, work);
    assert.equal(verdict.isCorrect, true, `${JSON.stringify(values)} sent ${JSON.stringify(work)}`);
    assert.equal(verdict.score, 1);
  }
});

test('a near miss is still refused: one grid step off with either handle, or a rounded slope', () => {
  const right = { 2: '0.5', 3: '0.3333', 4: '0.25' };
  for (const n of [2, 3, 4]) {
    const item = matchAbsoluteValueFamily.tools.transformationsLab({ n, h: 3, k: -2 });
    const marked = (work) => gradeToolCheck(grader, item, work).isCorrect;
    const vertex = { h: '3', k: '-2' };
    assert.equal(marked({ a: right[n], ...vertex }), true);
    // The arm one grid step from its place, each way, and flipped.
    const place = [3 + n, -1];
    for (const [dx, dy] of [[0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5], [0, -2]]) {
      const { a } = moveArm([place[0] + dx, place[1] + dy], { ...START, ...vertex }, item.graphBounds, 1);
      assert.notEqual(a, right[n]);
      assert.equal(marked({ a, ...vertex }), false, `1/${n}: a ${a}`);
    }
    // The vertex one grid step off, each way.
    for (const [dx, dy] of [[0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]]) {
      assert.equal(marked({ a: right[n], ...moveVertex([3 + dx, -2 + dy], item.graphBounds) }), false, `1/${n}: vertex off by ${dx}, ${dy}`);
    }
  }
  const third = matchAbsoluteValueFamily.tools.transformationsLab({ n: 3, h: 3, k: -2 });
  for (const a of ['0.3', '0.33', '0.34', '-0.3333']) assert.equal(gradeToolCheck(grader, third, { a, h: '3', k: '-2' }).isCorrect, false, a);
});

test('the arrow keys alone reach every generated item too', () => {
  for (const { n, h, k } of allTargets()) {
    const item = matchAbsoluteValueFamily.tools.transformationsLab({ n, h, k });
    let work = { ...START };
    const press = (key) => { work = { ...work, ...nudgeVertex(work, arrowSteps(key), BOUNDS) }; };
    for (let i = 0; i < Math.abs(h) * 2; i += 1) press(h > 0 ? 'ArrowRight' : 'ArrowLeft');
    for (let i = 0; i < Math.abs(k) * 2; i += 1) press(k > 0 ? 'ArrowUp' : 'ArrowDown');
    assert.deepEqual(work, { a: '1', h: String(h), k: String(k) });
    let run = null;
    const pressArm = (key) => { const next = nudgeArm(work, arrowSteps(key), BOUNDS, run); run = next.run; work = { ...work, a: next.a }; };
    // The handle opens 1 across and 1 up. Every key moves it one grid step.
    const across = h + n <= 8 ? 1 : -1;
    // To the left it steps over the vertex's column, where no arm can stand.
    const presses = across > 0 ? (n - 1) * 2 : n * 2 + 1;
    for (let i = 0; i < presses; i += 1) pressArm(across > 0 ? 'ArrowRight' : 'ArrowLeft');
    assert.equal(gradeToolCheck(grader, item, work).isCorrect, true, `${JSON.stringify({ n, h, k })} sent ${JSON.stringify(work)}`);
  }
});

test('a handle always lands on the half-unit grid inside the window', () => {
  for (let i = 0; i < 4000; i += 1) {
    // A fixed scatter, inside and well outside the window.
    const point = [((i * 37) % 401) / 401 * 26 - 13, ((i * 91) % 397) / 397 * 26 - 13];
    const vertex = moveVertex(point, BOUNDS);
    assert.ok(isHalf(vertex.h) && isHalf(vertex.k), JSON.stringify(vertex));
    assert.ok(Math.abs(vertex.h) <= 8 && Math.abs(vertex.k) <= 8);
    assert.deepEqual(Object.keys(vertex), ['h', 'k'], 'the vertex never changes a');
    const at = [((i * 53) % 389) / 389 * 26 - 13, ((i * 71) % 383) / 383 * 26 - 13];
    const arm = moveArm(at, { a: '1', ...vertex }, BOUNDS, 1);
    assert.deepEqual(Object.keys(arm), ['a', 'run'], 'the arm never changes h or k');
    assert.ok(Number(arm.a) !== 0 && Number.isFinite(Number(arm.a)), `never flat, never upright: ${arm.a}`);
    assert.ok(isHalf(arm.run) && arm.run !== 0);
    const rise = Number(arm.a) * Math.abs(arm.run);
    assert.ok(Math.abs(rise * 2 - Math.round(rise * 2)) < 0.01, `on a grid line: ${rise}`);
  }
});

test('the arm flips below the vertex and skips flat, by hand and by key', () => {
  assert.deepEqual(moveArm([2, -4], START, BOUNDS), { a: '-2', run: 2 });
  assert.deepEqual(moveArm([-2, 1], START, BOUNDS), { a: '0.5', run: -2 });
  assert.equal(moveArm([1, 0.1], START, BOUNDS).a, '0.5');
  assert.equal(moveArm([1, -0.1], START, BOUNDS).a, '-0.5');
  const keys = (list) => list.reduce(({ a, run }, key) => nudgeArm({ ...START, a }, arrowSteps(key), BOUNDS, run), { a: '1', run: 1 });
  assert.equal(keys(['ArrowDown']).a, '0.5');
  assert.equal(keys(['ArrowDown', 'ArrowDown']).a, '-0.5');
  assert.equal(keys(['ArrowDown', 'ArrowDown', 'ArrowUp']).a, '0.5');
  assert.equal(keys(['ArrowLeft', 'ArrowLeft']).run, -0.5, 'over the vertex to the other arm');
  // The vertex on the window's floor: down has nowhere to go, and changes nothing.
  const floor = { a: '0.5', h: '0', k: '-8' };
  assert.deepEqual(nudgeArm(floor, arrowSteps('ArrowDown'), BOUNDS, 1), { a: '0.5', run: 1 });
});

test('the vertex by key: one coordinate at a time, five steps with Shift, stopped at the window', () => {
  assert.deepEqual(nudgeVertex(START, arrowSteps('ArrowRight'), BOUNDS), { h: '0.5' });
  assert.deepEqual(nudgeVertex(START, arrowSteps('ArrowDown', true), BOUNDS), { k: '-2.5' });
  assert.deepEqual(nudgeVertex({ ...START, h: '8' }, arrowSteps('ArrowRight'), BOUNDS), { h: '8' });
  assert.deepEqual(nudgeVertex({ ...START, h: '0.3' }, arrowSteps('ArrowRight'), BOUNDS), { h: '0.5' }, 'off the grid, the next line that way');
  assert.deepEqual(nudgeVertex({ ...START, h: '0.3' }, arrowSteps('ArrowLeft'), BOUNDS), { h: '0' });
  assert.equal(arrowSteps('Enter'), null);
});

test('the arm\'s handle is always on the curve and in the window', () => {
  for (const a of ['3', '-3', '0.5', '0.3333', '0.25', '-0.7', '12', '-40']) {
    for (const h of ['0', '7.5', '8', '-8', '2.2']) {
      for (const k of ['0', '8', '-8', '7.5']) {
        const numbers = drawnValues({ a, h, k });
        const opensOut = (numbers.k === 8 && numbers.a > 0) || (numbers.k === -8 && numbers.a < 0);
        const handle = armHandle(numbers, BOUNDS);
        assert.ok(Math.abs(handle.y - (numbers.k + numbers.a * Math.abs(handle.run))) < 0.002, `on the curve: ${JSON.stringify({ a, h, k, handle })}`);
        if (!opensOut) assert.ok(Math.abs(handle.x) <= 8.001 && Math.abs(handle.y) <= 8.001, `in the window: ${JSON.stringify({ a, h, k, handle })}`);
      }
    }
  }
  assert.equal(armHandle(drawnValues(START), BOUNDS, 3).x, 3, 'it stays where it was left');
});

test('the equation, written and said', () => {
  const cases = [
    [START, 'y = |x|', 'y equals the absolute value of x'],
    [{ a: '-1', h: '-3', k: '0.5' }, 'y = −|x + 3| + 0.5', 'y equals negative the absolute value of x plus 3, plus 0.5'],
    [{ a: '0.3333', h: '2', k: '-1' }, 'y = (1/3)|x − 2| − 1', 'y equals 1 over 3, times the absolute value of x minus 2, minus 1'],
    [{ a: '-0.5', h: '0', k: '0' }, 'y = −(1/2)|x|', 'y equals negative 1 over 2, times the absolute value of x'],
    [{ a: '2', h: '0.5', k: '0' }, 'y = 2|x − 0.5|', 'y equals 2 times the absolute value of x minus 0.5'],
    [{ a: '', h: '', k: '' }, 'y = 0|x|', 'y equals 0 times the absolute value of x'],
  ];
  for (const [values, written, said] of cases) {
    assert.equal(equationText(values), written);
    assert.equal(equationWords(values), said);
  }
});

test('the boxes hold plain numbers, never "-0" or sixteen decimals', () => {
  assert.equal(boxText(-0), '0');
  assert.equal(boxText(1 / 3), '0.3333');
  assert.equal(boxText(-2.5), '-2.5');
});

test('the arms a press takes hold of are the student\'s own curve', () => {
  for (const values of [START, { a: '-2', h: '3', k: '1.5' }]) {
    const spec = { type: 'absolute', ...drawnValues(values) };
    for (const [x, y] of armsPath(values, BOUNDS)) assert.equal(y, evaluateTransformedFunction(spec, x));
  }
});

test('handles are offered only where they can reach the target', () => {
  assert.equal(canGrab(question({ a: 0.5, h: 3, k: -2 })), true);
  assert.equal(canGrab({ ...question({ a: 0.5, h: 3, k: -2 }), mode: undefined }), true, 'no mode is match, as in the lab');
  assert.equal(canGrab(question({ a: 0.5, h: 0.3, k: 0 })), false, 'a vertex between the grid lines');
  assert.equal(canGrab(question({ a: 0.5, h: 0, k: 0.25 })), false, 'a vertex between the grid lines, whose arms do cross grid points');
  assert.equal(canGrab(question({ a: 0.37, h: 0, k: 0 })), false, 'a slope no grid point is on');
  assert.equal(canGrab(question({ a: 0, h: 0, k: 0 })), false);
  assert.equal(canGrab(question({ a: 1, h: 9, k: 0 })), false, 'a vertex off the grid drawn');
  assert.equal(canGrab(question({ a: 1, b: 2, h: 0, k: 0 })), false, 'a b box');
  assert.equal(canGrab(question({ a: 1, h: 0, k: 0 }, { family: 'quadratic' })), false);
  for (const mode of ['identify', 'pointMap', 'plotTransform', 'describe', 'anchor']) {
    assert.equal(canGrab(question({ a: 1, h: 0, k: 0 }, { mode, function: { type: 'absolute', a: 1, h: 0, k: 0 } })), false, mode);
  }
  assert.equal(canGrab(question({ a: 1, h: 0, k: 0 }, { graphBounds: { xMin: 0, xMax: 0, yMin: 0, yMax: 1 } })), false);
  assert.equal(canGrab(undefined), false);
});
