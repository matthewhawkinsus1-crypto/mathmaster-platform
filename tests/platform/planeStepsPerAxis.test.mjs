// EACH AXIS MAY HAVE ITS OWN PLOTTING STEP.
//
// Content review, row 43 (Algebra I, Module 3 Topic 2 Lesson 1): x in weeks and
// y in dollars shared one step of 5, so a press on (1, 35), a correct point,
// landed on (0, 35) and was marked wrong. The graph now says a step for x and a
// step for y; a plane that says neither behaves as it did.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { keyboardGridPoint, pressPicksUpPoint, snapInsideWindow } from '../../src/tools/shared/planeTouch.js';
import { describeCoordinatePlane } from '../../src/platform/language/graphDescription.js';
import systemsWorkspaceGrader from '../../functions/shared/serverGrading/tools/systemsWorkspace.mjs';

const questionsOf = (node) => (Array.isArray(node) ? node.flatMap(questionsOf)
  : !node || typeof node !== 'object' ? []
    : [...(node.graph?.xSnapStep ? [node] : []), ...Object.values(node).flatMap(questionsOf)]);
const questions = ['', '_Honors'].flatMap((suffix) => questionsOf(JSON.parse(readFileSync(
  new URL(`../../teacher-import-jsons/algebra1-module3/T2_L1_Solving_Systems_by_Graphing${suffix}.json`, import.meta.url), 'utf8',
))));
const near = (a, b) => Math.abs(a - b) < 1e-9;
const onStep = (value, step) => near(value / step, Math.round(value / step));

test('ten questions with two scales say a step for each axis', () => {
  assert.deepEqual(questions.map((question) => question.questionId), [
    'm3t2l1-cw-7', 'm3t2l1-cw-10', 'm3t2l1-cw-11', 'm3t2l1-cw-12', 'm3t2l1-pr-8',
    'm3t2l1h-cw-6', 'm3t2l1h-cw-10', 'm3t2l1h-cw-11', 'm3t2l1h-cw-12', 'm3t2l1h-pr-8',
  ]);
});

questions.forEach(({ questionId, system, graph, ...rest }) => {
  const lines = [[system.m1, system.b1], [system.m2, system.b2]];
  const xs = [];
  for (let x = graph.xMin; x <= graph.xMax; x += graph.xSnapStep) xs.push(x);
  const reachable = lines.map(([m, b]) => xs.map((x) => [x, m * x + b])
    .filter(([, y]) => y >= graph.yMin && y <= graph.yMax && onStep(y, graph.ySnapStep)));

  test(`${questionId}: every whole step along each line that is in the window can be pressed`, () => {
    lines.forEach(([m, b], index) => {
      const inWindow = xs.map((x) => m * x + b).filter((y) => y >= graph.yMin && y <= graph.yMax);
      // Company A gains $2.50 every 10 miles: every second point is a whole dollar.
      const share = questionId === 'm3t2l1h-pr-8' && index === 0 ? 2 : 1;
      assert.equal(reachable[index].length, Math.ceil(inWindow.length / share), `line ${index + 1}`);
    });
    const steps = [graph.xSnapStep, graph.ySnapStep];
    reachable.flat().forEach(([x, y]) => {
      assert.deepEqual([snapInsideWindow(x, steps[0], graph.xMin, graph.xMax), snapInsideWindow(y, steps[1], graph.yMin, graph.yMax)].map(Number), [x, Number(y.toFixed(6))]);
      assert.deepEqual(keyboardGridPoint([x, y], steps, graph), [x, Number(y.toFixed(6))]);
    });
    // The lines the plane draws tell the truth: both steps are fine enough to draw.
    assert.ok((graph.xMax - graph.xMin) / steps[0] <= 90 && (graph.yMax - graph.yMin) / steps[1] <= 90);
  });

  test(`${questionId}: any two of those points on each line are graded right`, () => {
    const question = { type: 'systemsWorkspace', questionId, system, graph, ...rest };
    const work = (points) => ({ construction: points.map((pair) => ({ points: pair.map(([x, y]) => ({ x, y })) })) });
    const right = (points) => systemsWorkspaceGrader.grade(question, work(points)).parts.filter((part) => part.id.startsWith('line-')).every((part) => part.isCorrect);
    assert.equal(right(reachable.map((points) => [points[0], points[1]])), true);
    assert.equal(right(reachable.map((points) => [points.at(-2), points.at(-1)])), true);
    // One step up, one step across, and the same point twice stay wrong.
    assert.equal(right(reachable.map((points) => [points[0], [points[1][0], points[1][1] + graph.ySnapStep]])), false);
    assert.equal(right(reachable.map((points) => [points[0], [points[1][0] + graph.xSnapStep, points[1][1]]])), false);
    assert.equal(right(reachable.map((points) => [points[0], points[0]])), false);
  });
});

test('one step still means both axes, and a pair is read across then up', () => {
  const view = { xMin: 0, xMax: 10, yMin: 0, yMax: 160 };
  assert.deepEqual(keyboardGridPoint([1.2, 33], 5, view), [0, 35]);
  assert.deepEqual(keyboardGridPoint([1.2, 33], [1, 5], view), [1, 35]);
  assert.equal(pressPicksUpPoint([1, 35], [0, 35], 5), true);
  assert.equal(pressPicksUpPoint([1, 35], [0, 35], [1, 5]), false);
  assert.equal(pressPicksUpPoint([0, 35], [0, 35], [1, 5]), true);
  const plane = { ...view, xTickStep: 1, yTickStep: 10, snapStep: 5, minorGridDrawn: true };
  assert.deepEqual(describeCoordinatePlane({ ...plane, xSnapStep: null, ySnapStep: null }), describeCoordinatePlane(plane));
});
