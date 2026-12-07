/*
 * ON ASSESSMENT WORK THE GRAPHING CALCULATOR NEVER SAYS HOW MANY SOLUTIONS,
 * WHERE THE SOLUTION IS, OR WHERE TWO LINES MEET (PR #705 review).
 *
 * The Desmos-like calculator said "They never meet: no solution." or "...every
 * x is a solution.", offered a tappable solution point, and listed "Where two
 * lines meet" wherever key points were on: an exit ticket, quiz or test item
 * that authored calculatorPolicy "graphing" (calculatorPolicy.js
 * keyPointsAllowed), and every secure practice test (SecureExamContainer
 * keyPoints={!courseTest}). On a question asking how many solutions, or for the
 * solution of a system, that is the answer.
 *
 * The decision: calculatorPolicy.js solutionHintsAllowed — false for the
 * roles dol, quiz and test, for anything graded as an assessment (outcome
 * feedback that waits), and for any assessment context (a secure exam).
 * Enforced where the hints are computed (graphingCalculatorPoints.js
 * `solutions`), so the gray points, the caption, the hint under the graph and
 * every aria-live announcement made from them follow it. Graph, table, zoom
 * and one line's intercepts stay; practice and classwork keep everything.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getEffectiveActivityPolicy } from '../../src/platform/policies/activityPolicies.js';
import {
  CALCULATOR_MODES, calculatorKeyPointsShown, calculatorSolutionHintsShown, resolveCalculatorPolicy, solutionHintsAllowedFor,
} from '../../src/platform/policies/calculatorPolicy.js';
import { DEFAULT_VIEWPORT, parseGraphEntries, parseGraphEntry, tableOfValues } from '../../src/platform/assessment/graphingCalculatorModel.js';
import {
  POINT_KINDS, equationCaption, pointHint, pointsOfInterest, whereLinesMeet,
} from '../../src/platform/assessment/graphingCalculatorPoints.js';
import { executableSource, region } from './helpers/sourceContract.mjs';

const source = (relative) => readFileSync(new URL(`../../${relative}`, import.meta.url), 'utf8');
const VIEW = [...DEFAULT_VIEWPORT];
const { GRAPHING } = CALCULATOR_MODES;

// An item that authors a graphing calculator: on assessment work this is what
// turns key points (intercepts, minimum, maximum) on.
const GRAPHING_ITEM = Object.freeze({ calculatorPolicy: GRAPHING });

// Our own examples: one with no solution, one with every x, one with x = 3;
// and a system that meets at (2, 7).
const NO_SOLUTION = '2x + 1 = 2x + 3';
const EVERY_X = '2(x + 1) = 2x + 2';
const ONE_SOLUTION = '3x - 4 = 5';
const SYSTEM = ['y = 2x + 3', 'y = -x + 9'];
const SOLUTION_WORDS = /no solution|every x|never meet|same line|solution|cross/i;

/*
 * Everything the calculator would show or announce, computed the way the
 * panel computes it from the two flags the hosts pass (keyPoints,
 * solutionHints): the panel's `solutions` is keyPoints && solutionHints.
 */
const whatTheCalculatorSays = ({ keyPoints, solutionHints }) => {
  const solutions = keyPoints === true && solutionHints === true;
  const say = {};
  for (const text of [NO_SOLUTION, EVERY_X, ONE_SOLUTION]) {
    const entries = parseGraphEntries([text]);
    const points = keyPoints ? pointsOfInterest(entries, 0, VIEW, { solutions }) : [];
    say[text] = {
      caption: equationCaption(entries[0], 'blue solid line', { keyPoints, solutions }),
      points,
      hint: keyPoints ? pointHint(entries, 0, points, { solutions }) : '',
    };
  }
  const system = parseGraphEntries(SYSTEM);
  say.system = {
    points: keyPoints ? pointsOfInterest(system, 0, VIEW, { solutions }) : [],
    meet: whereLinesMeet({ index: 0, entry: system[0] }, { index: 1, entry: system[1] }, VIEW, { solutions }),
  };
  return say;
};

const kindsOf = (points) => points.flatMap((point) => point.kinds);

const assertNoSolutionHints = (say, label) => {
  for (const text of [NO_SOLUTION, EVERY_X, ONE_SOLUTION]) {
    assert.equal(say[text].caption, 'Both sides graphed as the blue solid line.', `${label}, ${text}: the caption (and its aria-live announcement)`);
    assert.doesNotMatch(say[text].hint, /no solution|every x|never meet/i, `${label}, ${text}: the hint under the graph`);
    assert.deepEqual(say[text].points, [], `${label}, ${text}: no tappable solution point`);
  }
  assert.ok(!kindsOf(say.system.points).includes(POINT_KINDS.INTERSECTION), `${label}: no tappable intersection`);
  assert.ok(!kindsOf(say.system.points).includes(POINT_KINDS.SOLUTION), `${label}: no solution point`);
  assert.ok(!say.system.points.some(({ x, y }) => x === 2 && y === 7), `${label}: (2, 7) is not offered`);
  assert.equal(say.system.meet, '', `${label}: no "where two lines meet"`);
};

const assertFullHints = (say, label) => {
  assert.match(say[NO_SOLUTION].caption, /They never meet: no solution\./, `${label}: no-solution caption`);
  assert.match(say[EVERY_X].caption, /every x is a solution/, `${label}: every-x caption`);
  assert.match(say[NO_SOLUTION].hint, /the equation has no solution/, `${label}: no-solution hint`);
  assert.deepEqual(say[ONE_SOLUTION].points.filter((point) => point.kinds.includes(POINT_KINDS.SOLUTION)).map(({ x, y }) => [x, y]), [[3, 5]], `${label}: the solution point`);
  assert.ok(say.system.points.some((point) => point.kinds.includes(POINT_KINDS.INTERSECTION) && point.x === 2 && point.y === 7), `${label}: the intersection`);
  assert.equal(say.system.meet, '(2, 7)', `${label}: where two lines meet`);
};

// What QuestionEngine passes the calculator for an item on this activity.
const engineFlags = (activityPolicy, { questionSpec = GRAPHING_ITEM, assessmentReviewReleased = false } = {}) => {
  const policy = resolveCalculatorPolicy({ questionSpec, activityPolicy });
  return {
    policy,
    keyPoints: calculatorKeyPointsShown({ policy, assessmentReviewReleased }),
    solutionHints: calculatorSolutionHintsShown({ policy, assessmentReviewReleased }),
  };
};

const ASSESSMENTS = [
  ['an exit ticket (DOL)', getEffectiveActivityPolicy('dol')],
  ['a quiz', getEffectiveActivityPolicy('quiz')],
  ['a test', getEffectiveActivityPolicy('test')],
  ['work graded as an assessment (feedback waits)', { role: 'practice', feedback: 'teacherRelease' }],
  ['work graded as an assessment (enforced shape, feedbackMode)', { role: 'classwork', feedbackMode: 'afterAssignmentSubmit' }],
];

test('exit ticket, DOL, quiz, test and graded-as-assessment work: no solution count, solution point or intersection, even where the item authors graphing', () => {
  for (const [label, activityPolicy] of ASSESSMENTS) {
    const flags = engineFlags(activityPolicy);
    assert.equal(flags.policy.mode, GRAPHING, `${label}: the graphing calculator is still offered`);
    assert.equal(flags.policy.solutionHintsAllowed, false, `${label}: the policy`);
    assert.equal(flags.solutionHints, false, `${label}: what QuestionEngine passes`);
    assertNoSolutionHints(whatTheCalculatorSays(flags), label);
    // Released or not: the assessment's review does not turn them on.
    assert.equal(engineFlags(activityPolicy, { assessmentReviewReleased: true }).solutionHints, false, `${label}, released`);
  }
});

test('assessment work keeps graph, table and one line\'s intercepts where key points are on', () => {
  const flags = engineFlags(getEffectiveActivityPolicy('quiz'));
  assert.equal(flags.keyPoints, true, 'the item authored graphing: key points on');
  const points = pointsOfInterest(parseGraphEntries(SYSTEM), 0, VIEW, { solutions: flags.keyPoints && flags.solutionHints });
  assert.deepEqual(points.map(({ x, y, kinds }) => [x, y, kinds.join(' ')]), [[-1.5, 0, 'x-intercept'], [0, 3, 'y-intercept']]);
  assert.deepEqual(tableOfValues(parseGraphEntry('y = 2x + 3'), { start: 0, step: 1, rows: 3 }).map(({ x, y }) => [x, y]), [[0, 3], [1, 5], [2, 7]], 'the table still reads the line');
  assert.match(pointHint(parseGraphEntries(SYSTEM), 0, points, { solutions: false }), /^Tap a gray point on line 1/);
  assert.equal(pointHint(parseGraphEntries([NO_SOLUTION]), 0, [], { solutions: false }), 'Both sides of line 1 are graphed. Make each side its own line to see its intercepts.', 'an equation: no hint at its solution count');
});

test('a secure exam (practice test or course Test): no solution hints, from the policy and from the container', () => {
  // The policy: any assessment context, whatever the activity says.
  for (const assessmentContext of ['sat', 'digitalSat', { mode: GRAPHING, forceAvailable: true }]) {
    const policy = resolveCalculatorPolicy({ questionSpec: GRAPHING_ITEM, activityPolicy: getEffectiveActivityPolicy('practice'), assessmentContext });
    assert.equal(policy.mode, GRAPHING);
    assert.equal(calculatorSolutionHintsShown({ policy }), false, `context ${JSON.stringify(assessmentContext)}`);
    assert.equal(solutionHintsAllowedFor({ activityPolicy: getEffectiveActivityPolicy('practice'), assessmentContext }), false);
  }
  // The container: keyPoints on a practice test (intercepts, turns), never solutionHints.
  const container = source('src/components/assessment/SecureExamContainer.jsx');
  const element = executableSource(region(container, '<GraphingCalculatorPanel', '/>', 'secure exam panel'));
  assert.match(element, /keyPoints=\{!courseTest\}/);
  assert.doesNotMatch(element, /solutionHints/, 'the secure exam never passes solutionHints');
  // ...and the panel's default is off, so passing nothing is no hints.
  const panel = source('src/components/assessment/GraphingCalculatorPanel.jsx');
  const props = region(panel, 'export default function GraphingCalculatorPanel({', '}) {', 'panel props');
  assert.match(props, /\n\s*solutionHints = false,\n/);
  // What the secure practice test's panel computes: key points on, solution hints off.
  assertNoSolutionHints(whatTheCalculatorSays({ keyPoints: true, solutionHints: undefined }), 'secure practice test');
});

test('practice, classwork and warm-ups keep the full hints', () => {
  for (const role of ['practice', 'classwork', 'warmup']) {
    const flags = engineFlags(getEffectiveActivityPolicy(role));
    assert.equal(flags.policy.solutionHintsAllowed, true, role);
    assert.equal(flags.keyPoints && flags.solutionHints, true, role);
    assertFullHints(whatTheCalculatorSays(flags), role);
  }
  // With an assignment-level "graphing" setting and no setting on the item.
  const policy = resolveCalculatorPolicy({ questionSpec: {}, activityPolicy: getEffectiveActivityPolicy('practice'), assignmentCalculatorMode: GRAPHING });
  assert.equal(policy.mode, GRAPHING);
  assert.equal(calculatorSolutionHintsShown({ policy }), true, 'practice via toolPolicy.calculator');
});

test('fails closed: the hint functions compute no solution hints unless told to', () => {
  const entries = parseGraphEntries([ONE_SOLUTION]);
  assert.deepEqual(pointsOfInterest(entries, 0, VIEW), [], 'pointsOfInterest with no options');
  assert.ok(!kindsOf(pointsOfInterest(parseGraphEntries(SYSTEM), 0, VIEW)).includes(POINT_KINDS.INTERSECTION));
  assert.equal(equationCaption(parseGraphEntry(NO_SOLUTION), 'blue solid line', { keyPoints: true }), 'Both sides graphed as the blue solid line.');
  assert.doesNotMatch(pointHint(parseGraphEntries([NO_SOLUTION]), 0, []), SOLUTION_WORDS);
  const system = parseGraphEntries(SYSTEM);
  assert.equal(whereLinesMeet({ index: 0, entry: system[0] }, { index: 1, entry: system[1] }, VIEW), '');
  assert.equal(calculatorSolutionHintsShown({}), false, 'no policy: none');
  assert.equal(calculatorSolutionHintsShown({ policy: { keyPointsAllowed: true } }), false, 'key points alone are not enough');
});

test('the panel gets every solution hint from the gated functions, and the hosts pass the policy', () => {
  const panel = executableSource(source('src/components/assessment/GraphingCalculatorPanel.jsx'));
  assert.match(panel, /const solutions = keyPoints === true && solutionHints === true;/);
  // Nothing in the panel reaches the ungated maths directly.
  assert.doesNotMatch(panel, /\bfindIntersections\(|\bequationSidesRelation\(/, 'no direct crossing or solution-count maths in the panel');
  assert.match(panel, /pointsOfInterest\(shown, selectedIndex, view, \{ solutions \}\)/);
  // Phase 2: the list of where two lines meet is gone (the gray points say it); every call that could
  // state a crossing or a solution count passes `solutions`.
  assert.doesNotMatch(panel, /\bwhereLinesMeet\(/);
  for (const call of panel.match(/\b(?:pointsOfInterest|pointHint|equationCaption)\([^;]*;?/g)) assert.match(call, /\bsolutions\b/, call);
  assert.match(panel, /return equationCaption\(entry, `\$\{color\} line`, \{ keyPoints, solutions \}\);/);
  assert.match(panel, /pointHint\(shown, selectedDraws \? selectedIndex : -1, points, \{ solutions \}\)/);

  const host = source('src/components/calculator/AssignmentGraphingCalculator.jsx');
  assert.match(region(host, '<GraphingCalculatorPanel', '/>', 'panel element'), /solutionHints=\{solutionHints\}/);
  const engine = source('src/QuestionEngine.jsx');
  const mount = executableSource(region(engine, '<AssignmentGraphingCalculator\n', '/>', 'host element'));
  assert.match(mount, /solutionHints=\{calculatorSolutionHintsShown\(\{ policy: calculatorPolicy \}\)\}/, 'the policy decides, not the release');
});
