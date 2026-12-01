/*
 * GRAPHING'S "YOUR LINE: y = …" AND THE GIVEN POINT (Thanksgiving packet
 * check, 2026-11-21).
 *
 *   - On "Graph y = 2x + 3" the readout appeared as soon as two points were
 *     placed: a student could drag a point until it read the prompt. Where the
 *     task states the line it now waits for the first Check; where it does not
 *     (a story, a table, given points, a parallel line) it is still shown as
 *     the points are placed, because there it teaches.
 *   - An item (`lineReadout: "hidden"`) or an assignment
 *     (`lessonSupports.lineReadout: "hidden"`) can switch it off.
 *   - A DOL, quiz or secure Test never shows it (hints withheld), as before.
 *   - A parallel or perpendicular item rings and names the point the line
 *     must pass through; the student still plots it.
 *   - No Live Challenge round reads any of this.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import {
  LINE_READOUT,
  LINE_READOUT_VALUES,
  lineReadoutShown,
  lineReadoutSwitch,
  taskStatesTargetLine,
} from '../../src/tools/graphing2/lineReadoutPolicy.js';
import { GIVEN_POINT_LABEL_PLACE, givenThroughPoint } from '../../src/tools/graphing2/givenPointMark.js';
import { LINE_READOUT_SETTINGS, validateLessonSupportsV5 } from '../../src/platform/contract/lessonSupportsV5.js';
import { validateToolQuestion } from '../../src/tools/toolSchemas.js';
import { compileAuthoringIntentV5 } from '../../src/platform/contract/authoringIntentV5.js';
import { componentSource, executableSource, region } from './helpers/sourceContract.mjs';

// The packet's graphing items, as authored (Algebra I, units 2 and 5).
const STATED = {
  'tg-u2-q3': { mode: 'slopeIntercept', prompt: 'Graph y = 2x − 3. Plot the y-intercept first. Then use the slope to plot a second point.', line: { m: 2, b: -3 } },
  'tg-u5-q1': { mode: 'verticalHorizontal', prompt: 'Graph the horizontal line y = 4.', orientation: 'horizontal', value: 4 },
  'tg-u5-q2': { mode: 'verticalHorizontal', prompt: 'Graph the vertical line x = −5.', orientation: 'vertical', value: -5 },
  'intercepts': { mode: 'standardForm', prompt: 'Use the intercepts to graph 2x + 3y = 12.', standard: { A: 2, B: 3, C: 12 } },
  'point and slope': { mode: 'pointSlope', prompt: 'Graph the line through (1, −3) with slope 2.', point: [1, -3], slope: 2 },
  'slope of a fraction': { mode: 'pointSlope', prompt: 'Graph the line through (0, 1) that has a slope of −3/4.', point: [0, 1], slope: -0.75 },
  'factored': { mode: 'factoredLinear', prompt: 'Graph $y = 2(x - 3)$.', factored: { a: 2, c: 3 } },
  'no prompt': { mode: 'slopeIntercept', line: { m: 1, b: 0 } },
};
const NOT_STATED = {
  'tg-u5-q3 (parallel)': { mode: 'pointSlope', prompt: 'Line p is parallel to y = 2x + 5 and passes through the point (1, −3). Graph line p.', point: [1, -3], slope: 2, referenceLine: { m: 2, b: 5, relation: 'parallel' } },
  'tg-u5-q4 (perpendicular)': { mode: 'pointSlope', prompt: 'Line k is perpendicular to y = −(1/3)x + 2 and passes through the point (−1, −2). Graph line k.', point: [-1, -2], slope: 3, referenceLine: { m: -1 / 3, b: 2, relation: 'perpendicular' } },
  'a story': { mode: 'slopeIntercept', prompt: 'A plumber charges a $50 visit fee plus $30 for each hour of work. Graph the total cost for x hours.', line: { m: 30, b: 50 } },
  'a table': { mode: 'slopeIntercept', prompt: 'The table shows a linear function: x 0, 1, 2 and y 1, 3, 5. Graph the line.', line: { m: 2, b: 1 } },
  'two given points': { mode: 'throughPoints', prompt: 'Graph the line through the two purple points.', givenPoints: [[0, 1], [2, 5]] },
  'a story in point-slope form': { mode: 'pointSlope', prompt: 'A candle 10 inches tall burns down at a steady rate; after 2 hours it is 6 inches tall. Graph its height.', point: [2, 6], slope: -2 },
};

test('the task states the line: the readout waits for the first Check', () => {
  for (const [name, question] of Object.entries(STATED)) {
    assert.equal(taskStatesTargetLine(question), true, name);
    assert.equal(lineReadoutShown({ question }), false, `${name}: not before a Check`);
    assert.equal(lineReadoutShown({ question, checked: true }), true, `${name}: after the first Check (or a miss)`);
  }
});

test('the task does not state the line: the readout is shown as the points are placed', () => {
  for (const [name, question] of Object.entries(NOT_STATED)) {
    assert.equal(taskStatesTargetLine(question), false, name);
    assert.equal(lineReadoutShown({ question }), true, `${name}: before any Check`);
    assert.equal(lineReadoutShown({ question, checked: true }), true, name);
  }
});

test('a DOL, quiz or secure Test never shows it; an item or an assignment can switch it off', () => {
  for (const question of [...Object.values(STATED), ...Object.values(NOT_STATED)]) {
    assert.equal(lineReadoutShown({ hintsAllowed: false, question, checked: true }), false, 'hints withheld');
    assert.equal(lineReadoutShown({ question: { ...question, lineReadout: 'hidden' }, checked: true }), false, 'the item hides it');
    assert.equal(lineReadoutShown({ question, assignmentSwitch: 'hidden', checked: true }), false, 'the assignment hides it');
    assert.equal(lineReadoutShown({ question: { ...question, lineReadout: 'auto' }, checked: true }), true, '"auto" is the rule');
  }
  assert.equal(lineReadoutSwitch({}, null), LINE_READOUT.AUTO);
  assert.equal(lineReadoutSwitch({ lineReadout: 'shown' }, 'anything'), LINE_READOUT.AUTO, 'only "hidden" hides');
});

test('the switch is checked where it is authored: the item by the Graphing schema, the assignment by lessonSupports', () => {
  assert.deepEqual([...LINE_READOUT_SETTINGS], [...LINE_READOUT_VALUES], 'the contract and the tool name the same settings');
  const item = { toolId: 'graphing2', type: 'graphing2', ...STATED['tg-u2-q3'] };
  const itemErrors = (lineReadout) => validateToolQuestion({ ...item, lineReadout }).errors.filter((error) => /lineReadout/.test(error));
  assert.deepEqual(itemErrors('hidden'), []);
  assert.deepEqual(itemErrors('auto'), []);
  assert.deepEqual(itemErrors('off'), ['graphing2 lineReadout must be "auto" or "hidden".']);
  const assignment = (lineReadout) => ({ sections: [], lessonSupports: { lineReadout } });
  const assignmentErrors = (lineReadout) => validateLessonSupportsV5(assignment(lineReadout)).errors;
  assert.deepEqual(assignmentErrors('hidden'), []);
  assert.deepEqual(assignmentErrors('auto'), []);
  assert.equal(assignmentErrors(false).length, 1);
  assert.match(assignmentErrors(false)[0], /^lessonSupports\.lineReadout false is not a setting\. Use "auto" or "hidden"/);
});

test('a V5 graphing question keeps its switch through the compiler, and one without it gains nothing', () => {
  const compile = (question) => compileAuthoringIntentV5({
    schemaVersion: 5,
    assignment: { title: 'Graphing lines', courseId: 'algebra1' },
    sections: [{ role: 'practice', questions: [{ standard: 'A.3C', prompt: 'Graph y = 2x − 3.', studentActions: ['constructLine'], ...question }] }],
  }).package.sections[0].questions[0];
  const lineIntent = { mode: 'slopeIntercept', m: 2, b: -3 };
  assert.equal(compile({ lineIntent, lineReadout: 'hidden' }).lineReadout, 'hidden');
  assert.equal(compile({ lineIntent: { ...lineIntent, lineReadout: 'hidden' } }).lineReadout, 'hidden', 'or on its line intent');
  const plain = compile({ lineIntent });
  assert.equal(plain.type, 'graphing2');
  assert.equal('lineReadout' in plain, false, 'existing content compiles exactly as before');
});

test('a parallel or perpendicular item rings and names its given point; other items do not', () => {
  assert.deepEqual(givenThroughPoint(NOT_STATED['tg-u5-q3 (parallel)']), { x: 1, y: -3, label: 'given point (1, -3)' });
  assert.deepEqual(givenThroughPoint(NOT_STATED['tg-u5-q4 (perpendicular)']), { x: -1, y: -2, label: 'given point (-1, -2)' });
  // A plain point-slope item: the point is the anchor the student must find and plot.
  assert.equal(givenThroughPoint(STATED['point and slope']), null);
  assert.equal(givenThroughPoint(STATED['tg-u2-q3']), null);
  assert.equal(givenThroughPoint({ ...NOT_STATED['tg-u5-q3 (parallel)'], point: ['a', 1] }), null);
  // Its name sits below and to the left, clear of the student's "P1" (above and right).
  assert.ok(GIVEN_POINT_LABEL_PLACE.dx < 0 && GIVEN_POINT_LABEL_PLACE.dy > 0 && GIVEN_POINT_LABEL_PLACE.anchor === 'end');
});

// ------------------------------------------------------- the screen is held to it
const graphing = executableSource(componentSource('src/tools/graphing2/Graphing2.jsx'));

test('Graphing asks the policy, counts a Check before it records one, and keeps that with the draft', () => {
  assert.match(graphing, /const showLineReadout = lineReadoutShown\(\{ hintsAllowed, question: questionData, assignmentSwitch: assignmentReadoutSwitch, checked: checkedOnce \}\);/);
  assert.match(graphing, /const \[checkedOnce, setCheckedOnce\] = usePersistentToolState\('checkedOnce', false, \{ normalize: normalizeChecked \}\);/);
  assert.match(graphing, /const \{ lineReadout: assignmentReadoutSwitch \} = useToolRuntimeContext\(\);/);
  const check = region(graphing, 'const check = () => {', '\n  };', 'check');
  const graded = check.indexOf('if (!result.graded) return;');
  const counted = check.indexOf('setCheckedOnce(true);');
  assert.ok(graded > -1 && counted > graded && counted < check.indexOf('submit('), 'a Check that grades counts, before it is submitted');
  // Both places the readout is said follow the policy: the panel and Work View's rail.
  assert.match(graphing, /equationInput: \{ label: studentLine && showLineReadout \?/);
  assert.match(graphing, /\{showLineReadout \? \(/);
});

test('the assignment\'s switch reaches every registry tool through the runtime', () => {
  const engine = executableSource(componentSource('src/QuestionEngine.jsx'));
  const registry = region(engine, 'if (missingToolDefinition) {', '<ToolDraftScopeProvider', 'the registry tool provider');
  assert.match(registry, /lineReadout=\{lessonSupports\?\.lineReadout\}/);
  const runtime = executableSource(componentSource('src/tools/shared/ToolRuntimeContext.jsx'));
  assert.match(runtime, /lineReadout: lineReadout === 'hidden' \? 'hidden' : null,/, 'only "hidden" is carried');
});

test('the given point is drawn by the tool, never plotted for the student', () => {
  const plotted = region(graphing, 'const plottedPoints = [', '\n  ];', 'plotted points');
  assert.doesNotMatch(plotted, /givenThrough/, 'not one of the plane\'s points, so it cannot be picked up or block a plot');
  assert.match(graphing, /\{planeDrawing\}\n\s*<\/CoordinatePlane>/);
  assert.match(graphing, /\? \(frame\) => \[verticalStudentLine\?\.\(frame\), givenThroughMark\?\.\(frame\)\]\.filter\(Boolean\)/);
  assert.match(graphing, /toolLabels=\{givenThroughLabels\}/, 'the plane keeps its line names clear of the point\'s');
  assert.match(graphing, /toolMarks=\{givenThrough \? \{ kinds: `The \$\{givenThrough\.label\} is circled\.` \} : null\}/, 'and a screen reader hears it');
});

test('no Live Challenge round reads the readout, the given point or the story-symbol message', () => {
  const roots = ['src/components/liveChallenge', 'src/platform/liveChallenge'];
  const files = roots.flatMap((root) => readdirSync(root, { recursive: true })
    .filter((name) => /\.(m?js|jsx)$/.test(name))
    .map((name) => `${root}/${name}`));
  assert.ok(files.length > 20, `${files.length} Live Challenge files read`);
  for (const file of files) {
    const source = readFileSync(file, 'utf8');
    assert.doesNotMatch(source, /graphing2\/|lineReadoutPolicy|givenPointMark|inequalityModelCheck|tools\/systemsWorkspace\//, file);
  }
});
