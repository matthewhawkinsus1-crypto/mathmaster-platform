// EQUATIONS WITH ONE ROOT, IN THE ANSWER CHECK (slice A5, part 7, of docs/plans/2026-12-22-built-in-ai-design.md.)
//
// functions/shared/lessonRadicals.mjs solves them a second way and holds the hints against the equation. The rule that matters
// most is lessonAnswerCheck's: it never says "checked" about something it did not solve or could not read.
import test from 'node:test';
import assert from 'node:assert/strict';

import { checkQuestionAnswer } from '../../functions/shared/lessonAnswerCheck.mjs';
import { readRadical, sameWritten } from '../../functions/shared/lessonRadicals.mjs';

const says = (question, status, answer, reason = /./) => {
  const row = checkQuestionAnswer(question);
  assert.equal(row.status, status, JSON.stringify([row, question.prompt, question.hints, question.solutionReview]));
  if (answer !== undefined) assert.equal(row.answer, answer);
  assert.match(row.reason, reason);
};
const inSteps = (rest) => ({ type: 'stepAlgebra', relationWorkspace: true, solveFor: 'x', prompt: 'Solve $\\sqrt{x + 4} + 2 = x$.', equationLatex: 'sqrt(x + 4) + 2 = x', ...rest });
const inStages = (rest) => ({ type: 'signSolutionAnalyzer', mode: 'radicalSolve', prompt: 'Solve $\\sqrt{x + 4} + 2 = x$.', radicalEquation: { radicand: { m: 1, b: 4 }, outside: 2, rhs: { m: 1, b: 0 } }, ...rest });
const BOTH_TOOLS = [inSteps, inStages];
const FIVE = 'x = 5 (x = 0 is extraneous)';

test('solved from the equation as written, and every candidate put back into it', () => {
  const solve = (source) => { const { candidates, solutions, reason } = readRadical(source); return reason ? 'reason' : [candidates, solutions]; };
  assert.deepEqual(solve('\\sqrt{x + 4} + 2 = x'), [[0, 5], [5]]);
  assert.deepEqual(solve('√(5x − 1) = 2x − 1'), [[0.25, 2], [2]]);
  assert.deepEqual(solve('x = sqrt(x)'), [[0, 1], [0, 1]]);
  assert.deepEqual(solve('-\\sqrt{x + 4} + 2 = x'), [[0, 5], [0]]);
  assert.deepEqual(solve('sqrt(x + 1) + 5 = 2'), [[8], []]);
  assert.deepEqual(solve('9\\sqrt[3]{3h + 3} - 4 = 77'), [[242], [242]]);
  assert.deepEqual(solve('(x + 3)^{\\frac{1}{3}} = -2'), [[-11], [-11]]);
  assert.deepEqual(solve('2\\sqrt[4]{x - 3} + 1 = 7'), [[84], [84]]);
  assert.deepEqual(solve('\\sqrt[4]{x - 3} = -2'), [[19], []]);
  assert.deepEqual(solve('√(4x) = x + 1'), [[1], [1]]);
  assert.deepEqual(readRadical('sqrt(x + 4) + 2 = x').sides, [[4, 0], [5, 5]]);
  for (const unread of ['sqrt(x) + sqrt(x + 1) = 3', 'sqrt(x) = sqrt(5)', 'sqrt(x^2 + 1) = 3', '0*sqrt(x - 10) = x', 'sqrt(x) - sqrt(x) = 0', 'x + 2 = 5', 'sqrt(x) > 3', 'sqrt(x) = y', 'x*sqrt(x) = 8', 'cbrt(x) = x', 'sqrt(x + 1) = x', 'sqrt(x) = x + 5', 'sqrt(x)', 'x^(2/3) = 4', 'sqrt(sqrt(x)) = 2', '\\sqrt[9]{x} = 1', 'sqrt(0*x + 4) = x']) assert.equal(solve(unread), 'reason', unread);
  assert.ok(sameWritten(readRadical('x = 2 + sqrt(4 + x)'), readRadical('sqrt(x + 4) + 2 = x')));
  assert.ok(!sameWritten(readRadical('sqrt(x + 4) = 2'), readRadical('cbrt(x + 4) = 2')));
  assert.ok(!sameWritten(readRadical('sqrt(x + 4) = x - 2'), readRadical('sqrt(x + 4) + 2 = x')));
});

test('both tools: solved, and the marking takes the whole work', () => {
  BOTH_TOOLS.forEach((make) => says(make(), 'checked', FIVE));
  says(inSteps({ prompt: 'Solve $\\sqrt{x + 1} + 5 = 2$.', equationLatex: 'sqrt(x + 1) + 5 = 2' }), 'checked', 'no solution (x = 8 is extraneous)');
  says(inStages({ prompt: 'Solve $\\sqrt{x + 1} + 5 = 2$.', radicalEquation: { radicand: { m: 1, b: 1 }, outside: 5, rhs: { m: 0, b: 2 } } }), 'checked', 'no solution (x = 8 is extraneous)');
  says(inStages({ prompt: 'Solve $7\\sqrt[6]{5m + 4} - 4 = 10$.', radicalEquation: { variable: 'm', index: 6, coefficient: 7, radicand: { m: 5, b: 4 }, outside: -4, rhs: { m: 0, b: 10 } } }), 'checked', 'm = 12');
  says(inStages({ prompt: 'Solve $\\sqrt{5x - 1} = 2x - 1$. One candidate is a fraction — check both.', radicalEquation: { radicand: { m: 5, b: -1 }, rhs: { m: 2, b: -1 } } }), 'checked', 'x = 2 (x = 1/4 is extraneous)');
  // The step solver marks these as ordinary equations and asks for no check of the candidates. The other tool asks.
  for (const [equation, answer] of [['(x + 9)^{\\frac{1}{2}} = 4', 'x = 7'], ['(x + 4)^{\\frac{1}{2}} + 2 = x', FIVE], ['\\sqrt[6]{x + 1} = 1', 'x = 0']]) says(inSteps({ prompt: `Solve $${equation}$.`, equationLatex: equation }), 'needsYourLook', answer, /does not ask the student to check/);
  says(inStages({ prompt: 'Solve $(x + 9)^{\\frac{1}{2}} = 4$.', radicalEquation: { radicand: { m: 1, b: 9 }, rhs: { m: 0, b: 4 }, notation: 'exponent' } }), 'checked', 'x = 7');
  // A large answer is not rounded to a whole number.
  says(inStages({ prompt: 'Solve $\\sqrt[8]{4x + 1} = 14$.', radicalEquation: { index: 8, radicand: { m: 4, b: 1 }, rhs: { m: 0, b: 14 } } }), 'checked', 'x = 1475789055/4');
  // Candidates one apart: the wrong answers this check tries must not be the right one by accident.
  says(inSteps({ prompt: 'Solve $\\sqrt{3x - 5} = 3x - 7$.', equationLatex: 'sqrt(3x - 5) = 3x - 7' }), 'checked', 'x = 3 (x = 2 is extraneous)');
  says(inStages({ prompt: 'Solve $\\sqrt{3x - 5} = 3x - 7$.', radicalEquation: { radicand: { m: 3, b: -5 }, rhs: { m: 3, b: -7 } } }), 'checked', 'x = 3 (x = 2 is extraneous)');
  // The answer is about 1.6: the tools round, so a person decides.
  says(inStages({ prompt: 'Solve $\\sqrt{x + 1} = x$.', radicalEquation: { radicand: { m: 1, b: 1 }, rhs: { m: 1, b: 0 } } }), 'needsYourLook', '', /not whole numbers or fractions/);
  // With no equation of its own, the tool shows a sample.
  says(inStages({ radicalEquation: undefined }), 'needsYourLook', '', /cannot check this kind/);
  says(inStages({ mode: 'radicalCheck', candidates: [0, 5] }), 'needsYourLook', '');
  says(inSteps({ algebraPrompts: [{ prompt: 'What is x + 1?' }] }), 'needsYourLook', '');
});

test('the words and the tool must hold the same equation', () => {
  BOTH_TOOLS.forEach((make) => {
    says(make({ prompt: 'Solve $x = \\sqrt{x + 4} + 2$.' }), 'checked', FIVE);
    says(make({ prompt: 'Solve $\\sqrt{x + 1} + 1 = x$.' }), 'couldNotBeUsed', FIVE, /do not have the same answer/);
    says(make({ prompt: 'Solve $\\sqrt{y + 4} + 2 = y$.' }), 'couldNotBeUsed', FIVE);
    // The same answer, and not the same work.
    says(make({ prompt: 'Solve $\\sqrt{x + 4} = x - 2$.' }), 'needsYourLook', FIVE, /words may ask for something more/);
  });
  says(inStages({ radicalEquation: { radicand: { m: 1, b: 4 }, outside: 0, rhs: { m: 1, b: -2 } } }), 'needsYourLook', FIVE);
});

test('the words may tell the student how to work, when that is how it works', () => {
  const told = (words) => BOTH_TOOLS.map((make) => make({ prompt: `Solve $\\sqrt{x + 4} + 2 = x$. ${words}` }));
  for (const words of ['Isolate the radical, square, solve the quadratic, and check both candidates in the original equation.', 'Get the square root alone first.', 'Check every candidate.', 'Square both sides and check your solution.']) told(words).forEach((question) => says(question, 'checked', FIVE));
  for (const words of ['Cube both sides.', 'One candidate is a fraction.', 'Isolate the cube root.', 'What is the extraneous value?', 'Write the sum of the candidates.', 'Raise both sides to the fourth power.']) told(words).forEach((question) => says(question, 'needsYourLook', FIVE, /words may ask for something more/));
  const once = (words) => inSteps({ prompt: `Solve $\\sqrt{4x} = x + 1$. ${words}`, equationLatex: 'sqrt(4x) = x + 1' });
  says(once('Solve the quadratic.'), 'checked', 'x = 1');
  says(once('Squaring gives a quadratic with two candidates.'), 'needsYourLook', 'x = 1');
  const cube = (words) => inSteps({ prompt: `Solve $\\sqrt[3]{x + 1} = 2$. ${words}`, equationLatex: '\\sqrt[3]{x + 1} = 2' });
  says(cube('Cube both sides.'), 'checked', 'x = 7');
  for (const words of ['Square both sides.', 'Isolate the square root.', 'Check both candidates.', 'Solve the quadratic.', 'Squaring gives a quadratic with two candidates.']) says(cube(words), 'needsYourLook', 'x = 7');
});

test('a wrong written answer is refused, and so is a wrong word about the extraneous one', () => {
  BOTH_TOOLS.forEach((make) => {
    const answered = (answerSummary) => make({ solutionReview: { answerSummary } });
    for (const right of ['x = 5', '5', FIVE]) says(answered(right), 'checked', FIVE);
    for (const wrong of ['x = 0', 'x = 0 or x = 5', 'x = 0 (x = 5 is extraneous)', 'x = 5 (x = 7 is extraneous)', 'no solution', '6']) says(answered(wrong), 'couldNotBeUsed', FIVE, /got a different one/);
    for (const unread of ['x = 5; 0 is extraneous', 'five', '5 feet']) says(answered(unread), 'needsYourLook', FIVE, /could not read/);
  });
});

test('a hint or a step that says something untrue is read by a person', () => {
  const hinted = (words) => inSteps({ hints: [words] });
  for (const right of ['Square both sides: x + 4 = (x − 2)² = x² − 4x + 4.', '√(x + 4) = x − 2', '$\\sqrt{x + 4} = x - 2$', '0 = x² − 5x = x(x − 5), so x = 0 or x = 5.', 'x = 0: √4 + 2 = 4, but the right side is 0, so 0 is extraneous.', 'x = 5: √9 + 2 = 5, and the right side is 5, so 5 works.',
    'Test x = 0 and x = 5 in the original equation.', 'The candidates are 0 and 5.', 'Only 5 works.', 'x = 0 or x − 5 = 0', 'Reject 0.', 'A square root is never negative.', '0 is not a solution.', 'Accept 5.', 'The extraneous solution is 0.', 'There is one solution.', 'There may be two solutions.', '5 is the answer.', 'x = 0: √4 + 2 = 4.', 'If no candidate works, there is no solution.']) says(hinted(right), 'checked', FIVE);
  for (const wrong of ['Square both sides: x + 4 = x² + 4.', '√(x + 4) = x + 2', '$\\sqrt{x + 4} = x + 2$', 'so x = 0 or x = 6', 'So x = 0.', 'x equals 0', 'The solutions are x = 0 and x = 5.', 'The answer is 0.', 'Both candidates work.', 'Both are right.', '0 is a solution.', '0 works.', '5 is extraneous.',
    'So 5 does not work.', 'Reject 5.', 'There is no solution.', '√16 = 8', 'x = 0: √4 + 2 = 0', 'The candidates are 1 and 5.', 'Neither candidate works.', '0 is the answer.', 'The extraneous solution is 5.', 'Extraneous: 5', 'Throw away 5.', 'Accept 0.', 'Keep both.', 'There are two solutions.', 'Cube both sides.', 'x + 4 = y', 'y=x + 4', 'Check x = 6.', 'Its solutions: x = 0 or x = 5.', 'Its solutions (x = 0 or x = 5) come next.']) says(hinted(wrong), 'needsYourLook', FIVE, /could not match that to the equation/);
  // Nothing solves it, so nothing said to solve it is true.
  const none = (words) => inSteps({ prompt: 'Solve $\\sqrt{x + 1} + 5 = 2$.', equationLatex: 'sqrt(x + 1) + 5 = 2', hints: [words] });
  says(none('√(x + 1) = −3, so x + 1 = 9 and the candidate is x = 8. It has no solution.'), 'checked');
  says(none('√(x + 1) = −3'), 'checked');
  says(none('(√(x + 1))² = 9'), 'checked');
  for (const wrong of ['√(x + 1) = 3', '√(x + 1) = −4', '√(x + 1) + 5 = 8', 'There is one solution.', 'So x = 8.', 'x + 1 = 6', '8 works.']) says(none(wrong), 'needsYourLook');
  says(inSteps({ prompt: 'Solve $\\sqrt[3]{x + 1} = 2$.', equationLatex: '\\sqrt[3]{x + 1} = 2', hints: ['Square both sides.'] }), 'needsYourLook', 'x = 7');
  const example = (instruction) => inSteps({ guidedNotes: { steps: [{ title: 'Worked example', instruction }] } });
  says(example('Solve √(x + 5) = 3. Square: x + 5 = 9, so x = 4.'), 'checked', FIVE);
  says(example('Solve √(x + 5) = 3. Square: x + 5 = 9, so x = 5.'), 'needsYourLook', FIVE, /^A worked example says/);
  says(example('Square: x + 5 = 9, so x = 4.'), 'needsYourLook', FIVE, /could not tell which problem/);
});
