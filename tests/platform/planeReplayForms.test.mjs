/*
 * WE-E2: THE PLANE REPLAYS WE-E LEFT OUT
 * (docs/platform/WORKED_EXAMPLES.md, slice E; planeReplay.js).
 *
 * What is proved here:
 *   1. a line in point-slope form, standard form, or x = a / y = b plays as
 *      the Graphing tool records it (its two plotted points), and the record
 *      is marked correct by the tool's own grader, under the item's own
 *      construction rules; a record with one thing wrong is not;
 *   2. an inequality whose boundary is x = a or y = b plays as the builder
 *      records it (its constant), solid or dashed and its side from the sign;
 *   3. a system of three inequalities plays, with the overlap of all three;
 *      four are not played;
 *   4. the sibling keeps the item's form and sign, and keeps clear of the
 *      item's answer;
 *   5. the published lessons' items of these kinds now get a replay, and each
 *      passes the example guard.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { parseAssignmentBlueprintText } from '../../src/assignmentBlueprint.js';
import { asQuestionEngineReceivesIt } from '../../scripts/lib/classworkExampleCoverageReport.mjs';
import graphing2Grader from '../../functions/shared/serverGrading/tools/graphing2.mjs';
import systemsWorkspaceGrader from '../../functions/shared/serverGrading/tools/systemsWorkspace.mjs';
import { similarExampleIsSafe } from '../../src/platform/supports/workedExample/similarProblem.js';
import { workedExampleFor } from '../../src/platform/supports/workedExample/examplePlayer.js';
import { PLANE_BOUNDS, planeSiblingFor, replayPlaneExample } from '../../src/platform/supports/workedExample/planeReplay.js';
import { executableSource, region } from './helpers/sourceContract.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..');
const ops = (replay) => replay.steps.map((step) => step.board.operation);
const grade = (grader, question, work) => grader.grade(question, work).isCorrect === true;
const FORM_AWARE = (requiredAnchor) => ({ strategy: 'formAware', requiredAnchor });
const graph = (extra) => ({ type: 'graphing2', graphBounds: { ...PLANE_BOUNDS }, ...extra });
const inequalities = (expectedConstraints, extra = {}) => ({
  type: 'systemsWorkspace',
  mode: 'inequalities',
  expectedConstraints,
  sourceConstraints: expectedConstraints.map(() => ''),
  studentBuild: { rewrite: false, boundary: true, lineStyle: true, shading: true },
  graph: { ...PLANE_BOUNDS },
  ...extra,
});

// ------------------------------------------------------------ 1. lines

test('point-slope: the given point, rise and run, the line, a check; the Graphing tool marks the record', () => {
  const question = graph({ mode: 'pointSlope', point: [-2, 1], slope: 1.5, constructionPolicy: FORM_AWARE('givenPoint') });
  const replay = replayPlaneExample(question);
  assert.equal(replay.ok, true, replay.error);
  assert.deepEqual(ops(replay), ['plotGivenPoint', 'riseAndRun', 'drawLine', 'check']);
  assert.deepEqual(replay.record, { points: [[-2, 1], [0, 4]] }, 'the given point, then rise 3 and run 2');
  assert.equal(grade(graphing2Grader, question, replay.record), true);
  assert.match(replay.prompt, /y - 1 = \\frac\{3\}\{2\}\(x \+ 2\)/);
  // One thing wrong is not the line: the second point off by one, or the given point left out.
  assert.equal(grade(graphing2Grader, question, { points: [[-2, 1], [0, 5]] }), false);
  assert.equal(grade(graphing2Grader, question, { points: [[0, 4], [2, 7]] }), false, 'form-aware: the given point must be plotted');
  assert.equal(replay.fadeLimit, 2);
  // A slope that is not a small fraction, or a point not on the grid, is not played.
  assert.equal(replayPlaneExample(graph({ mode: 'pointSlope', point: [0.5, 1], slope: 2 })).ok, false);
  assert.equal(replayPlaneExample(graph({ mode: 'pointSlope', point: [1, 1], slope: Math.PI })).ok, false);
  // A reference-line item (parallel or perpendicular, no slope printed) is not this kind.
  assert.equal(replayPlaneExample(graph({ mode: 'pointSlope', point: [1, -3], slope: 2, referenceLine: { m: 2, b: 5, relation: 'parallel' } })).ok, false);
});

test('standard form: the x-intercept, the y-intercept, the line, a check; marked under the item\'s rule for intercepts', () => {
  const question = graph({ mode: 'standardForm', standard: { A: 2, B: -5, C: 10 }, constructionPolicy: FORM_AWARE('intercepts') });
  const replay = replayPlaneExample(question);
  assert.equal(replay.ok, true, replay.error);
  assert.deepEqual(ops(replay), ['plotXIntercept', 'plotYIntercept', 'drawLine', 'check']);
  assert.deepEqual(replay.record, { points: [[5, 0], [0, -2]] });
  assert.equal(grade(graphing2Grader, question, replay.record), true);
  assert.match(replay.prompt, /2x - 5y = 10/);
  // The same line through two other points is not marked: the intercepts are what the item asks.
  assert.equal(grade(graphing2Grader, question, { points: [[-5, -4], [10, 2]] }), false);
  assert.match(replay.steps[3].board.lines[1].latex, /2\(5\) - 5\(0\)/);
  // Intercepts off the plane, a fraction, or a zero coefficient: not played.
  assert.equal(replayPlaneExample(graph({ mode: 'standardForm', standard: { A: 5, B: 10, C: 3000 } })).ok, false);
  assert.equal(replayPlaneExample(graph({ mode: 'standardForm', standard: { A: 3, B: 2, C: 5 } })).ok, false);
  assert.equal(replayPlaneExample(graph({ mode: 'standardForm', standard: { A: 0, B: 2, C: 4 } })).ok, false);
});

test('x = a and y = b: two points with that coordinate, the line, a check; a vertical line is drawn as one', () => {
  for (const [orientation, value, record] of [['vertical', 3, [[3, 0], [3, 3]]], ['horizontal', -2, [[0, -2], [3, -2]]]]) {
    const question = graph({ mode: 'verticalHorizontal', orientation, value });
    const replay = replayPlaneExample(question);
    assert.equal(replay.ok, true, replay.error);
    assert.deepEqual(ops(replay), ['plotOnAxis', 'plotSameCoordinate', 'drawLine', 'check']);
    assert.deepEqual(replay.record.points, record);
    assert.equal(grade(graphing2Grader, question, replay.record), true);
    const drawn = replay.steps[2].board.plane.lines[0];
    if (orientation === 'vertical') assert.equal(drawn.x, 3); else assert.deepEqual([drawn.m, drawn.b], [0, -2]);
  }
  assert.equal(grade(graphing2Grader, graph({ mode: 'verticalHorizontal', orientation: 'vertical', value: 3 }), { points: [[3, 0], [4, 3]] }), false);
  // The player draws a vertical line from its x.
  const player = executableSource(readFileSync(path.join(ROOT, 'src/platform/supports/workedExample/WorkedExamplePlayer.jsx'), 'utf8'));
  const figure = region(player, 'function PlaneFigure(', '\n}\n', 'the plane figure');
  assert.match(figure, /x1=\{Number\.isFinite\(drawn\.x\) \? px\(drawn\.x\) : px\(xMin\)\}/);
  assert.match(figure, /x2=\{Number\.isFinite\(drawn\.x\) \? px\(drawn\.x\) : px\(xMax\)\}/);
});

// -------------------------------------------------------- 2. axis boundaries

test('a boundary x = a or y = b: the builder\'s record is its constant, solid or dashed and the side from the sign', () => {
  const right = inequalities([{ orientation: 'vertical', x: -2, relation: '>=' }]);
  const replay = replayPlaneExample(right);
  assert.equal(replay.ok, true, replay.error);
  assert.deepEqual(ops(replay), ['plotOnAxis', 'drawLine', 'testPoint', 'shade']);
  assert.deepEqual(replay.record.build.map(({ method, constant, style }) => [method, constant, style]), [['vertical', '-2', 'solid']]);
  assert.equal(grade(systemsWorkspaceGrader, right, replay.record), true);
  assert.match(replay.answer, /solid line, to the right of it/);
  const below = inequalities([{ orientation: 'horizontal', y: 0, relation: '<' }]);
  const under = replayPlaneExample(below);
  assert.equal(under.ok, true, under.error);
  assert.deepEqual(under.record.build.map(({ method, constant, style }) => [method, constant, style]), [['horizontal', '0', 'dashed']]);
  assert.match(under.steps[2].show, /Test \$\(1, 1\)\$/, 'the origin is on y = 0, so the test point is (1, 1)');
  assert.match(under.answer, /dashed line, below it/);
  assert.equal(grade(systemsWorkspaceGrader, below, under.record), true);
  // One thing wrong is not marked: the style, or the side.
  const wrongStyle = { ...replay.record, build: [{ ...replay.record.build[0], style: 'dashed' }] };
  const wrongSide = { ...replay.record, build: [{ ...replay.record.build[0], shadePoint: [-5, 1] }] };
  assert.equal(grade(systemsWorkspaceGrader, right, wrongStyle), false);
  assert.equal(grade(systemsWorkspaceGrader, right, wrongSide), false);
  assert.equal(replay.fadeLimit, 1, 'a faded example stops before the line is drawn');
  // Axes stay axes in a sibling, so a system of axes alone has none: it would be the item itself.
  const quadrant = inequalities([{ orientation: 'vertical', x: 0, relation: '>=' }, { orientation: 'horizontal', y: 0, relation: '>=' }]);
  for (const seed of [0, 1, 2, 7]) assert.equal(planeSiblingFor(quadrant, { seed }), null, `seed ${seed}`);
  const withALine = inequalities([{ orientation: 'vertical', x: 0, relation: '>=' }, { m: -1, b: 4, relation: '<=' }]);
  const sibling = planeSiblingFor(withALine, { seed: 0 });
  assert.ok(sibling, 'one axis beside a line still has a sibling');
  assert.deepEqual(sibling.expectedConstraints[0], { orientation: 'vertical', x: 0, relation: '>=' });
  assert.notDeepEqual(sibling.expectedConstraints[1], withALine.expectedConstraints[1]);
});

// ----------------------------------------------------- 3. three inequalities

test('three inequalities: each boundary, the overlap of all three, a marked point checked in each; four are not played', () => {
  const question = inequalities([
    { m: -1, b: 6, relation: '<=' },
    { orientation: 'horizontal', y: 0, relation: '>=' },
    { orientation: 'vertical', x: 0, relation: '>=' },
  ], { testPoint: { x: 2, y: 1 }, reasoning: { testPoint: true, classifyRegion: false, vertices: false } });
  const replay = replayPlaneExample(question);
  assert.equal(replay.ok, true, replay.error);
  assert.equal(grade(systemsWorkspaceGrader, question, replay.record), true);
  assert.equal(replay.record.build.length, 3);
  assert.deepEqual(ops(replay).slice(-2), ['overlap', 'check']);
  assert.match(replay.steps.at(-2).show, /shaded for all three inequalities/);
  assert.deepEqual(replay.record.teacherPointResponse, { perInequality: ['yes', 'yes', 'yes'], overall: 'yes' });
  assert.match(replay.prompt, /\$y \\le -x \+ 6\$, \$y \\ge 0\$ and \$x \\ge 0\$/);
  const four = inequalities([{ m: 1, b: 1, relation: '>' }, { m: -1, b: 4, relation: '<' }, { orientation: 'vertical', x: 1, relation: '>=' }, { orientation: 'horizontal', y: 2, relation: '<=' }]);
  assert.equal(replayPlaneExample(four).ok, false);
  // Shaded sides that never meet are not played.
  assert.equal(replayPlaneExample(inequalities([{ orientation: 'vertical', x: 3, relation: '>' }, { orientation: 'vertical', x: -3, relation: '<' }])).ok, false);
});

// ------------------------------------------------------------- 4. siblings

test('the sibling keeps the item\'s form and sign, and keeps clear of the item\'s answer', () => {
  for (const seed of [0, 1, 2, 3]) {
    const pointSlope = graph({ mode: 'pointSlope', point: [-2, 4], slope: -0.5 });
    const sibling = planeSiblingFor(pointSlope, { seed });
    assert.equal(sibling.mode, 'pointSlope');
    assert.ok(sibling.slope < 0 && !Number.isInteger(sibling.slope), 'a negative fraction stays one');
    // The item's line crosses at (0, 3) and (6, 0): the example shows neither number.
    const replay = replayPlaneExample(sibling);
    const shown = [...sibling.point, ...replay.record.points.flat()].map(Math.abs);
    assert.ok(!shown.includes(3) && !shown.includes(6), JSON.stringify(sibling));

    const standard = planeSiblingFor(graph({ mode: 'standardForm', standard: { A: 2, B: -5, C: 10 }, constructionPolicy: FORM_AWARE('intercepts') }), { seed });
    assert.deepEqual(['A', 'B', 'C'].map((key) => Math.sign(standard.standard[key])), [1, -1, 1]);
    assert.deepEqual(standard.constructionPolicy, FORM_AWARE('intercepts'), 'the item\'s rule travels with it');

    const vertical = planeSiblingFor(graph({ mode: 'verticalHorizontal', orientation: 'vertical', value: 3 }), { seed });
    assert.equal(vertical.orientation, 'vertical');
    assert.ok(vertical.value > 0 && vertical.value !== 3);

    const axis = planeSiblingFor(inequalities([{ orientation: 'vertical', x: -2, relation: '>=' }, { orientation: 'horizontal', y: 0, relation: '<' }]), { seed });
    assert.deepEqual(axis.expectedConstraints.map(({ orientation, relation }) => [orientation, relation]), [['vertical', '>='], ['horizontal', '<']]);
    assert.ok(axis.expectedConstraints[0].x < 0 && axis.expectedConstraints[0].x !== -2);
    assert.equal(axis.expectedConstraints[1].y, 0, 'y < 0 is an axis: it stays one');
  }
});

// --------------------------------------------------------- 5. the lessons

const lessonItems = (() => {
  const files = [];
  const walk = (dir) => readdirSync(dir).forEach((name) => {
    const file = path.join(dir, name);
    if (statSync(file).isDirectory()) walk(file);
    else if (name.endsWith('.json')) files.push(file);
  });
  walk(path.join(ROOT, 'teacher-import-jsons'));
  return files.flatMap((file) => {
    let assignment;
    try { assignment = parseAssignmentBlueprintText(readFileSync(file, 'utf8')); } catch { return []; }
    return (assignment.questions || []).map((question) => {
      try { return { file: path.basename(file), question: asQuestionEngineReceivesIt(question) }; } catch { return null; }
    }).filter(Boolean);
  });
})();

test('the published lessons\' items of these kinds now get a replay, and each passes the example guard', () => {
  const kinds = { pointSlope: 0, standardForm: 0, verticalHorizontal: 0, axisBoundary: 0, threeInequalities: 0 };
  for (const { file, question } of lessonItems) {
    const where = `${file} ${question.questionId}`;
    const type = String(question.type || '').toLowerCase();
    const constraints = question.expectedConstraints || [];
    let kind = null;
    if (type === 'graphing2' && ['pointSlope', 'standardForm', 'verticalHorizontal'].includes(question.mode) && !question.referenceLine) kind = question.mode;
    else if (type === 'systemsworkspace' && String(question.mode).toLowerCase() === 'inequalities' && !question.modeling && constraints.length) {
      kind = constraints.length === 3 ? 'threeInequalities' : constraints.some((constraint) => constraint.orientation) ? 'axisBoundary' : null;
    }
    if (!kind) continue;
    const example = workedExampleFor(question, { sectionRole: 'classwork' });
    assert.equal(example?.format, 'replay', `${where}: ${kind} is played as a replay`);
    assert.equal(similarExampleIsSafe(question, { prompt: example.prompt, steps: example.steps.map((step) => `${step.show} ${step.why}`), answer: example.answer }), true, where);
    kinds[kind] += 1;
  }
  assert.ok(kinds.pointSlope >= 2, JSON.stringify(kinds));
  assert.ok(kinds.standardForm >= 6, JSON.stringify(kinds));
  assert.ok(kinds.verticalHorizontal >= 8, JSON.stringify(kinds));
  assert.ok(kinds.axisBoundary >= 4, JSON.stringify(kinds));
  assert.ok(kinds.threeInequalities >= 3, JSON.stringify(kinds));
});
