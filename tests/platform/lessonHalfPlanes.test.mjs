// INEQUALITIES TO GRAPH IN X AND Y, IN THE ANSWER CHECK (slice A5, part 6, of docs/plans/2026-12-22-built-in-ai-design.md.)
//
// functions/shared/lessonHalfPlanes.mjs solves them a second way and holds the words against the graph. The rule that matters
// most is lessonAnswerCheck's: it never says "checked" about something it did not solve or could not read.
import test from 'node:test';
import assert from 'node:assert/strict';

import { checkQuestionAnswer } from '../../functions/shared/lessonAnswerCheck.mjs';
import { halfPlane, regionOf, sameHalfPlane } from '../../functions/shared/lessonHalfPlanes.mjs';

const says = (question, status, answer, reason = /./) => {
  const row = checkQuestionAnswer(question);
  assert.equal(row.status, status, JSON.stringify([row, question.prompt, question.hints, question.solutionReview]));
  if (answer !== undefined) assert.equal(row.answer, answer);
  assert.match(row.reason, reason);
};
const parts = { rewrite: false, boundary: true, lineStyle: true, shading: true };
const graph = (relations, expectedConstraints, rest = {}) => ({
  type: 'systemsWorkspace', mode: 'inequalities', prompt: `Graph ${relations.length > 1 ? 'the system ' : ''}${relations.map((one) => `$${one}$`).join(' and ')}.`,
  sourceConstraints: relations, expectedConstraints, studentBuild: parts, ...rest,
});
const one = (rest) => graph(['y > 2x + 1'], [{ m: 2, b: 1, relation: '>' }], rest);
const two = (rest) => graph(['y >= x - 2', 'y < -x + 4'], [{ m: 1, b: -2, relation: '>=' }, { m: -1, b: 4, relation: '<' }], rest);
const ONE = 'y > 2x + 1: dashed line, shaded above';

test('one inequality: the line, its style and the side, however it is written', () => {
  const read = (relation) => { const { style, side } = halfPlane(relation); return [style, side]; };
  assert.deepEqual(read('y > 2x + 1'), ['dashed', 'above']);
  assert.deepEqual(read('2x − y ≥ 4'), ['solid', 'below']);
  assert.deepEqual(read('6 - x < y'), ['dashed', 'above']);
  assert.deepEqual(read('y \\le -\\frac{1}{3}x + 4'), ['solid', 'below']);
  assert.deepEqual(read('x ≥ −2'), ['solid', 'right']);
  assert.deepEqual(read('5 > x'), ['dashed', 'left']);
  assert.ok(sameHalfPlane(halfPlane('2x - y < 4'), halfPlane('y > 2x - 4')));
  assert.ok(sameHalfPlane(halfPlane('4x - 2y < 8'), halfPlane('y > 2x - 4')));
  assert.ok(!sameHalfPlane(halfPlane('y >= 2x - 4'), halfPlane('y > 2x - 4')));
  assert.ok(!sameHalfPlane(halfPlane('y < 2x - 4'), halfPlane('y > 2x - 4')));
  for (const unread of ['x^2 < y', 'xy > 3', '3 < 5', 'a < 4', '|x| < y', '1 < x < 3', 'y']) assert.equal(halfPlane(unread), null, unread);
});

test('where they overlap: its kind and its corners', () => {
  const region = (...relations) => { const { kind, corners, reason } = regionOf(relations.map(halfPlane)); return reason ? 'reason' : [kind, corners.map(({ x, y, included }) => [Number(x.toFixed(6)), Number(y.toFixed(6)), included])]; };
  assert.deepEqual(region('y <= -x + 6', 'y >= 0', 'x >= 0'), ['bounded', [[6, 0, true], [0, 6, true], [0, 0, true]]]);
  assert.deepEqual(region('y > x - 2', 'y <= -x + 4'), ['unbounded', [[3, 1, false]]]);
  assert.deepEqual(region('y > 5x + 3', 'y < 5x - 3'), ['empty', []]);
  assert.deepEqual(region('y < 5x + 3', 'y > 5x - 3'), ['unbounded', []]);
  assert.deepEqual(region('x >= -5', 'x >= 1'), ['unbounded', []]);
  // Two of these lines meet at (0, 0), outside the region.
  assert.deepEqual(region('x >= 0', 'y >= 0', 'x + y >= 4'), ['unbounded', [[0, 4, true], [4, 0, true]]]);
  // Three that overlap two at a time, and never all together.
  assert.deepEqual(region('y < x', 'y > -x + 10', 'x < 2')[0], 'empty');
  assert.deepEqual(region('x >= 0', 'y >= 0', 'x + y <= 400')[0], 'bounded');
  for (const far of [['5x - 9y < -9984', '-11x + 20y <= -12606'], ['-16x + 15y < 7066', '-8x + 2y <= 13785', '7x - 2y <= 18061'], ['y < x', 'y > 1.0000001x + 5']]) assert.equal(region(...far), 'reason', far.join(' and '));
  for (const thin of [['x <= 1', 'x >= 1'], ['y < 2x', 'y >= 2x'], ['x <= 0', 'y <= 0', 'x + y >= 0']]) assert.equal(region(...thin), 'reason', thin.join(' and '));
});

test('the check solves it from the words, and the marking takes the work', () => {
  says(one(), 'checked', ONE);
  says(graph(['2x - y <= 4'], [{ A: 2, B: -1, C: -4, relation: '<=' }], { studentBuild: { ...parts, rewrite: true }, prompt: 'Graph $2x - y \\le 4$. Rewrite it with y alone in the tool first.' }), 'checked', '2x - y ≤ 4: solid line, shaded above');
  says(graph(['x < 3'], [{ orientation: 'vertical', x: 3, relation: '<' }]), 'checked', 'x < 3: dashed line, shaded to the left');
  says(two(), 'checked', 'y >= x - 2: solid line, shaded above; y < -x + 4: dashed line, shaded below; unbounded region'.replace('>=', '≥'));
  // The tool may list them in the other order.
  says(two({ expectedConstraints: [{ m: -1, b: 4, relation: '<' }, { m: 1, b: -2, relation: '>=' }] }), 'checked');
  const triangle = { reasoning: { classifyRegion: true, vertices: true }, prompt: 'Graph the system $y \\le -x + 6$, $y \\ge 0$ and $x \\ge 0$. Then classify the solution region and find its corners.' };
  says(graph(['y <= -x + 6', 'y >= 0', 'x >= 0'], [{ m: -1, b: 6, relation: '<=' }, { orientation: 'horizontal', y: 0, relation: '>=' }, { orientation: 'vertical', x: 0, relation: '>=' }], triangle), 'checked', undefined);
  says(graph(['y > 5x + 3', 'y < 5x - 3'], [{ m: 5, b: 3, relation: '>' }, { m: 5, b: -3, relation: '<' }], { reasoning: { classifyRegion: true } }), 'checked', 'y > 5x + 3: dashed line, shaded above; y < 5x - 3: dashed line, shaded below; no solution');
  says(two({ testPoint: { x: 0, y: 0 }, allowStudentTestPoint: true, prompt: 'Graph the system $y \\ge x - 2$ and $y < -x + 4$. Test the point (0, 0). Then choose a point of your own.' }), 'checked');
  // On a boundary, where the tool also asks whether the line counts.
  says(two({ testPoint: { x: 3, y: 1 }, reasoning: { testPoint: true, boundaryProbe: true }, prompt: 'Graph the system $y \\ge x - 2$ and $y < -x + 4$. Test the point (3, 1).' }), 'checked');
});

test('the words, the screen and the marking must hold the same inequalities', () => {
  for (const expected of [{ m: 2, b: 1, relation: '>=' }, { m: 2, b: 1, relation: '<' }, { m: 2, b: 2, relation: '>' }]) says(one({ expectedConstraints: [expected] }), 'couldNotBeUsed', ONE, /do not have the same answer/);
  says(one({ sourceConstraints: ['y < 2x + 1'] }), 'couldNotBeUsed', ONE);
  says(two({ expectedConstraints: [{ m: 1, b: -2, relation: '>=' }] }), 'couldNotBeUsed');
  says(graph(['y > 2x + 1', '2y > 4x + 2'], [{ m: 2, b: 1, relation: '>' }, { m: 1, b: 0, relation: '<' }]), 'couldNotBeUsed');
  says(one({ prompt: 'Graph the inequality.' }), 'checked', ONE);
  // With none of its own, the tool shows a sample.
  says(one({ expectedConstraints: undefined }), 'needsYourLook', '');
  says(one({ modeling: { expectedConstraints: [{ A: 2, B: 1, C: -10, relation: '<=' }] } }), 'needsYourLook', '', /story/);
  says(one({ studentBuild: { boundary: true, lineStyle: true } }), 'needsYourLook', '', /drawn for the student/);
  says(one({ graph: { xMin: 0, xMax: 5, yMin: 20, yMax: 30 } }), 'needsYourLook', ONE, /outside the graph/);
  says(one({ testPoint: { x: 40, y: 0 } }), 'needsYourLook', ONE, /outside the graph/);
  says(graph(['x >= 0', 'y >= 0', 'x <= 5', 'y <= 5'], [{ A: 1, B: 0, C: 0, relation: '>=' }, { A: 0, B: 1, C: 0, relation: '>=' }, { A: 1, B: 0, C: -5, relation: '<=' }, { A: 0, B: 1, C: -5, relation: '<=' }], { prompt: 'Graph the system.' }), 'needsYourLook', '', /could not read the inequalities/);
  says(two({ graph: { xMin: -2, xMax: 2, yMin: -5, yMax: 5 } }), 'needsYourLook', undefined, /outside the graph/);
});

test('words that ask for something the tool does not ask need a person', () => {
  const asked = (words, rest) => one({ prompt: `Graph $y > 2x + 1$. ${words}`, ...rest });
  says(asked('Build the boundary line, choose solid or dashed, and shade.'), 'checked');
  for (const words of ['Write its slope.', 'Test the point (0, 0).', 'Classify the solution region.', 'Find its corners.', 'What is the y-intercept?']) says(asked(words), 'needsYourLook', ONE, /words may ask for something more/);
  says(asked('Test the point (0, 0).', { testPoint: { x: 0, y: 0 } }), 'checked');
  says(asked('Test the point (0, 0).', { testPoint: { x: 0, y: 1 } }), 'needsYourLook');
  says(asked('', { directionSteps: ['Build the boundary line.', 'Shade the half-plane of solutions.'] }), 'checked');
  for (const step of ['Shade below the line.', 'Test the point.', 'Draw y < 2x + 1.', 'Graph y < 2x + 1.']) says(asked('', { directionSteps: [step] }), 'needsYourLook', ONE, /every step/);
});

test('a written answer is read whole, and a wrong one is refused', () => {
  const answered = (answerSummary, question = one) => question({ solutionReview: { answerSummary } });
  for (const right of ['dashed, above', 'y > 2x + 1', 'dashed line y = 2x + 1, shaded above', 'y > 2x + 1: dashed, above', '(y > 2x + 1)', '(y > 2x + 1, dashed)', 'dashed (y > 2x + 1), above', '\\(y > 2x + 1\\)', '(y > 2(x) + 1)', 'dashed, shaded to the left', 'dashed, left side']) says(answered(right), 'checked', ONE);
  for (const wrong of ['solid, above', 'dashed, below', 'y ≥ 2x + 1', 'no solution', 'bounded', 'dashed, right side', '(y < 2x + 1)']) says(answered(wrong), 'couldNotBeUsed', ONE, /got a different one/);
  for (const unread of ['not dashed, above', 'above, not below', '(0, 5)', 'line, region', 'dashed or above', 'dashed, above, slope 3', 'see the graph', 'not bounded', 'no solid line: dashed, above', 'y = 2x + 1', 'unbounded', 'dashed', 'above', 'the line y = 2x + 1, dashed', 'y > x^2', 'dashed line y = 2x − 1, shaded above']) says(answered(unread), 'needsYourLook', ONE, /could not read/);
  says(answered('no solution', two), 'couldNotBeUsed');
  const triangle = graph(['x >= 0', 'y >= 0', 'x + y <= 4'], [{ A: 1, B: 0, C: 0, relation: '>=' }, { A: 0, B: 1, C: 0, relation: '>=' }, { A: 1, B: 1, C: -4, relation: '<=' }], { solutionReview: { answerSummary: 'unbounded' } });
  const triangleSays = (answerSummary) => ({ ...triangle, prompt: 'Graph the system $x \\ge 0$, $y \\ge 0$ and $x + y \\le 4$.', solutionReview: { answerSummary } });
  says(triangleSays('bounded; corners (0, 0), (4, 0) and (0, 4)'), 'checked');
  for (const part of ['bounded', 'bounded; corners (0, 0), (4, 0)']) says(triangleSays(part), 'needsYourLook');
  for (const wrong of ['unbounded', 'bounded; corners (0, 0), (4, 0) and (0, 5)']) says(triangleSays(wrong), 'couldNotBeUsed', undefined, /got a different one/);
  says(graph(['y > 5x + 3', 'y < 5x - 3'], [{ m: 5, b: 3, relation: '>' }, { m: 5, b: -3, relation: '<' }], { solutionReview: { answerSummary: 'No solution' } }), 'checked');
  says(answered('y > 1', two), 'needsYourLook');
  for (const right of ['solid y = x - 2, shaded above; dashed y = -x + 4, shaded below', 'y ≥ x − 2 and y < −x + 4', 'y ≥ x − 2 (solid, above) and y < −x + 4 (dashed, below)']) says(answered(right, two), 'checked');
  says(answered('above the line y = x − 2 and below the line y = −x + 4', two), 'needsYourLook');
  says(answered('above the solid line y = x − 2 and below the dashed line y = −x + 4', two), 'checked');
  says(answered('below the solid line y = x − 2 and below the dashed line y = −x + 4', two), 'couldNotBeUsed');
  says(answered('y = x - 2 is solid; all points on or above it; y = -x + 4 is dashed; all points below it', two), 'needsYourLook');
  // True, and only part of the answer.
  for (const part of ['unbounded', 'corner (3, 1)', 'y ≥ x − 2', 'y = x - 2 and y = -x + 4', 'solid y = x - 2, dashed y = -x + 4', 'solid y = x - 2 and dashed y = -x + 4']) says(answered(part, two), 'needsYourLook', undefined, /could not read/);
  for (const wrong of ['dashed y = x - 2, solid y = -x + 4', 'The solid line is y = -x + 4', 'shaded to the right of both lines']) says(answered(wrong, two), 'couldNotBeUsed');
  says(answered('above both lines', two), 'couldNotBeUsed');
});

test('a hint that says something else about the graph is read by a person', () => {
  const hinted = (words, question = one, rest = {}) => question({ hints: [words], ...rest });
  for (const right of ['Does > include the line? Is it solid or dashed?', '≥ or ≤: solid. > or <: dashed.', 'Solid for ≤ or ≥, dashed for < or >.', 'Plot (0, 1) and (1, 3).', 'The line is y = 2x + 1.', 'Rewrite it: y > 2x + 1 (dividing by 2).', '0 > 2(0) + 1 is false, so shade the side without (0, 0): above the line.',
    'Its slope is 2 and its y-intercept is 1.', 'Where is y when x = 0?', 'Find y when x = 0.', 'Choose solid or dashed for the line.', '(0, 0) is not a solution.', 'If it is false, shade below.', 'The line is not included.', '(0, 0) does not work.', '(0, 5) works.', 'The line crosses the y-axis at 1.', 'It crosses the y-axis at (0, 1).', 'The y-intercept is (0, 1).', 'Above or below? Above.', 'y is greater than 2x + 1.', 'Shade the left side.', '> shades to the right when x is alone.', 'The point (0, 0) is below the line.']) says(hinted(right), 'checked', ONE);
  for (const wrong of ['> means solid.', 'Solid for < or >.', 'Dashed for ≤.', '≥ is dashed.', 'So the line is solid.', 'Shade below the line.', 'Shade under the line.', 'Shade the right side.', 'The line is included.', 'The points on the line are solutions.', '(0, 0) works.', '(0, 0) makes it true.', '(0, 5) does not satisfy it.', 'The line crosses the y-axis at 2.', 'It crosses the y-axis at (0, 2).', 'The y-intercept is (0, 2).', 'Above or below? Below.', 'y is less than 2x + 1.', 'Rewrite it as y < 2x + 1.', 'The line is y = 2x − 1.', 'Plot (0, 2) and (1, 3).', '(0, 0) is a solution.', 'Shade the side with (0, 0).',
    '0 > 2(0) + 1 is true.', 'Its slope is 1.', 'The y-intercept is 2.', 'The line is not dashed.', 'Do not use a dashed line.', 'There is no solution.', 'The region is bounded.', 'Dashed, shaded below.']) says(hinted(wrong), 'needsYourLook', ONE, /could not match that to the graph/);
  for (const right of ['y ≥ x − 2 is solid and shades above; y < −x + 4 is dashed and shades below.', 'The lines meet at (3, 1).', 'Shade above y = x − 2 and below y = −x + 4.', '(0, 0) is in the overlap.', 'The first line is solid.', 'The second line is dashed.', 'The lines cross at (3, 1).', '(0, 0) satisfies both.', 'y ≥ x − 2 (solid, above)']) says(hinted(right, two), 'checked');
  for (const wrong of ['y ≥ x − 2 is dashed.', 'Both lines are dashed.', 'Every line is solid.', 'The lines meet at (3, 2).', 'Shade below y = x − 2.', '(3, 1) is a solution.', 'The first line is dashed.', 'The second line is included.', 'The lines cross at (1, 3).', '(9, 9) satisfies both.', 'The corner (1, 3) is included.']) says(hinted(wrong, two), 'needsYourLook', undefined, /could not match/);
  const corner = (hint) => ({ ...graph(['y <= -x + 6', 'y >= 0', 'x >= 0'], [{ m: -1, b: 6, relation: '<=' }, { orientation: 'horizontal', y: 0, relation: '>=' }, { orientation: 'vertical', x: 0, relation: '>=' }], { hints: [hint] }), prompt: 'Graph the system $y \\le -x + 6$, $y \\ge 0$ and $x \\ge 0$.' });
  says(corner('Shade below y = -x + 6, above y = 0 and to the right of x = 0.'), 'checked');
  for (const wrong of ['Shade below y = -x + 6, above y = 0 and to the left of x = 0.', 'Shade to the left of x = 0.', 'Shade below y = -x + 6, below y = 0 and to the right of x = 0.']) says(corner(wrong), 'needsYourLook', undefined, /could not match/);
  const step = (title, instruction) => one({ guidedNotes: { steps: [{ title, instruction }] } });
  says(step('Worked example', 'Graph y < x. Dashed line, shaded below.'), 'checked', ONE);
  says(step('Worked example', 'Graph y < x. Solid line, shaded below.'), 'needsYourLook', ONE, /^A worked example says/);
  says(step('Worked example', 'Dashed line, shaded below.'), 'needsYourLook', ONE, /could not tell which problem/);
});
