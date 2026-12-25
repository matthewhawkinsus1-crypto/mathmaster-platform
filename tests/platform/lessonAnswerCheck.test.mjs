// WOULD MATHMASTER MARK THE KEYED ANSWER RIGHT? (slice A5, part 1, of docs/plans/2026-12-22-built-in-ai-design.md.)
//
// functions/shared/lessonAnswerCheck.mjs reads each question of a lesson and says "checked", "needs your look" or "could not
// be used". The rule that matters most: it never says "checked" about a question it did not solve itself.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

import { parseAssignmentBlueprintText } from '../../src/assignmentBlueprint.js';
import { VERSIONS_TRIED, checkLessonAnswers, checkQuestionAnswer, typedNumber } from '../../functions/shared/lessonAnswerCheck.mjs';
import { checkSolveEquation, checkSolveLinearSystem } from '../../functions/shared/lessonKeyChecks.mjs';

const says = (question, status, answer, reason = /./) => {
  const row = checkQuestionAnswer(question);
  assert.equal(row.status, status, JSON.stringify(row));
  if (answer !== undefined) assert.equal(row.answer, answer);
  assert.match(row.reason, reason);
};
/** The question as the import stores it. */
const imported = (question) => parseAssignmentBlueprintText(JSON.stringify({
  schemaVersion: 5,
  assignment: { title: 'Keys', courseId: 'algebra1', instructionalPurpose: 'lesson', gradingPurpose: 'classwork' },
  sections: [{ role: 'classwork', title: 'Classwork', questions: [{ primaryStandard: 'A.5A', dok: 2, difficultyBand: 2, ...question }] }],
})).questions[0];
const boxes = (...answerFields) => ({ type: 'multiAnswer', prompt: 'Answer each part.', answerFields });
const solve = (equation, prompt = 'Solve for x.', rest = {}) => ({ type: 'stepAlgebra', equation, prompt, ...rest });
const algebraic = (equations, rest = {}) => ({ type: 'systemsWorkspace', mode: 'algebraic', prompt: 'Solve the system.', equations, ...rest });
const graphed = (m1, b1, m2, b2, rest = {}) => ({ type: 'systemsWorkspace', mode: 'linear', prompt: 'Solve the system.', system: { m1, b1, m2, b2 }, ...rest });

test('a linear equation: MathMaster solves it, and the step solver\'s own marking takes the answer', () => {
  says(solve('3x + 6 = 21'), 'checked', 'x = 5');
  says(solve('5 - 2x = 9'), 'checked', 'x = -2');
  says(solve('3x + 1 = 8'), 'checked', 'x = 7/3');
  says(solve('\\frac{x}{4} + 2 = 5'), 'checked', 'x = 12');
  says(imported({ prompt: 'Solve 2(x − 3) = 10.', studentActions: ['solveEquation'], equation: '2(x-3)=10' }), 'checked', 'x = 8');
});

test('an equation it cannot solve is never called checked', () => {
  says(solve('x*x = 9'), 'needsYourLook', '', /more than one solution/);
  says(solve('x^2 = 9'), 'needsYourLook', '', /straight-line/);
  says(solve('x + 1 = x + 2'), 'needsYourLook', '', /no value solves/);
  says(solve('2x + 2 = 2(x + 1)'), 'needsYourLook', '', /every value solves/);
  says(solve('x*x*x - 3x*x + 3x = 5'), 'needsYourLook', '', /not linear/);
  // A straight line with a hole in it: 7 makes the denominator zero, so x = 7 is no solution.
  says(solve('(x^2 - 49)/(x - 7) = 14'), 'needsYourLook', '', /straight-line/);
  says(solve('(x*x - 49)/(x - 7) = 14'), 'needsYourLook', '', /straight-line/);
  says(relation('(x^2 - 49)/(x - 7) >= 3'), 'needsYourLook', '', /straight-line/);
  says(solve(''), 'needsYourLook');
  says({ ...solve('3x + 6 = 21'), algebraPrompts: [{ id: 'a', prompt: 'What is 3x?', acceptedExpressions: ['15'] }] }, 'needsYourLook', '', /more than the solution/);
  says({ ...solve('y = 2(x + 3)'), objective: { kind: 'rewriteLinearForm' } }, 'needsYourLook');
  says({ ...solve('3x + 6 = 21'), objective: { kind: 'slopeIntercept' } }, 'needsYourLook', '', /new form/);
});

test('the words of a question must have the same answer as its mathematics', () => {
  says(solve('3x + 6 = 21', 'Solve 3x + 6 = 24.'), 'couldNotBeUsed', 'x = 5', /do not have the same answer/);
  says(solve('3x + 6 = 21', 'Solve $3x + 6 = 24$ for x.'), 'couldNotBeUsed', 'x = 5');
  says(solve('3x + 6 = 21', 'Solve 3x + 6 = 21.'), 'checked');
  says(solve('3x + 6 = 21', 'Solve 6x + 12 = 42 in your own order.'), 'needsYourLook', 'x = 5');
  says(solve('3x + 6 = 21', 'Solve 6x + 12 = 42.'), 'checked', 'x = 5');
  says(solve('3x + 6 = 21', 'Let n = 4 be the number of tickets. Solve for x.'), 'needsYourLook', 'x = 5');
});

test('the words are read as written: a fraction in dollar signs, and a claim that is not the equation', () => {
  const [equation, words] = ['(1/4)(x + 12) + (5/2)x = 4x + 8', '$\\frac{1}{4}\\left(x + 12\\right) + \\frac{5}{2}x = 4x + 8$'];
  says(solve(equation, `Solve ${words}.`), 'checked', 'x = -4');
  says(solve(equation, `Solve ${words.replace('+ 8$', '+ 9$')}.`), 'couldNotBeUsed', 'x = -4', /do not have the same answer/);
  // Someone else's equation is not a mistake in the question. It is not a plain "solve" either.
  for (const claim of ['Dana says x = 7. Solve 3x + 6 = 21.', 'Dana says $x = 7$. Solve $3x + 6 = 21$.', 'Dana writes 3x = 27. Solve 3x + 6 = 21.', 'Dana says x = 7. Is Dana right?']) says(solve('3x + 6 = 21', claim), 'needsYourLook', 'x = 5', /read them/);
  says(solve('3x + 1 = 28', 'Solve 3 \\cdot x + 1 = 28.'), 'needsYourLook', 'x = 9'); // No dollar signs: not cut up, or it would read x + 1 = 28.
});

test('a question that differs for each student: versions are built, and the worst one speaks for all', () => {
  const family = (id, rest = {}) => ({ type: 'stepAlgebra', prompt: 'Solve.', questionFamily: { id, version: 1 }, ...rest });
  says(family('linear.twoStepEquation'), 'checked', undefined, new RegExp(`solved ${VERSIONS_TRIED} versions a second way.*It did not try the others`));
  // The words are the same for every student, and their answer is never a version's own.
  says(family('linear.twoStepEquation', { prompt: 'Solve 5x + 1 = 100001.' }), 'couldNotBeUsed', undefined, new RegExp(`tried ${VERSIONS_TRIED} versions. In ${VERSIONS_TRIED} of them: The words`));
  says(family('no.such.family'), 'couldNotBeUsed', '', /could not build/);
});

test('an answer written on the question must be the solution, though the workspace never reads it', () => {
  says({ ...solve('3x + 6 = 21'), answer: 5 }, 'checked', 'x = 5');
  says({ ...solve('3x + 6 = 21'), answer: 'x = 7' }, 'couldNotBeUsed', 'x = 5', /came with the answer x = 7.*different one/);
  says({ ...solve('3x + 6 = 21'), answer: 'five' }, 'needsYourLook', 'x = 5', /could not read/);
  says(algebraic(['x + 2y = 8', '3x - 2y = 0'], { solution: { x: 2, y: 3 } }), 'checked');
  says(algebraic(['x + 2y = 8', '3x - 2y = 0'], { solution: [2, 3] }), 'checked');
  says(algebraic(['x + 2y = 8', '3x - 2y = 0'], { solution: [3, 2] }), 'couldNotBeUsed', 'x = 2, y = 3', /different one/);
});

test('MathMaster\'s own solution, refused by the marking: the question cannot be used', () => {
  says({ ...solve('2x + 4 = 10'), solveFor: 'y' }, 'couldNotBeUsed', 'x = 3', /solved this, and the marking did not take/);
  says({ ...solve('2x + 4 = 10'), generatedAnswer: 4 }, 'couldNotBeUsed', 'x = 3', /solved this, and the marking did not take/);
  says(algebraic(['a + b = 2', 'a - b = 0'], { variables: ['x', 'y'] }), 'couldNotBeUsed', 'a = 1, b = 1', /solved this, and the marking did not take/);
});

test('a system of two linear equations, on the algebra screen and on the graph screen', () => {
  says(algebraic(['x + 2y = 8', '3x - 2y = 0']), 'checked', 'x = 2, y = 3');
  says(algebraic(['2x + y = 5', 'x - 3y = 1']), 'checked', 'x = 16/7, y = 3/7');
  says(algebraic(['x + 2y = 8', '3x - 2y = 0'], { requireVerification: false }), 'checked', 'x = 2, y = 3');
  says(graphed(2, 0, -1, 6), 'checked', '(2, 4)');
  says(graphed(2, 0, 2, 6), 'checked', 'no solution');
  says(graphed(2, 6, 2, 6), 'checked', 'infinitely many solutions');
  says(graphed(2, 0, -1, 6, { interaction: 'construct' }), 'checked', '(2, 4)');
});

test('a system the tool would fill in from its own sample is never called checked', () => {
  says({ type: 'systemsWorkspace', mode: 'linear', prompt: 'Solve the system.' }, 'needsYourLook', '', /four numbers/);
  says(graphed(2, null, -1, 6), 'needsYourLook', '', /four numbers/);
  says(algebraic(undefined), 'needsYourLook');
  says(algebraic(['x + y = 2']), 'needsYourLook', '', /two or three equations/);
  says(algebraic(['x + y + z = 2', 'x - y = 1']), 'needsYourLook', '', /2 equations and 3 unknowns/);
  says(algebraic(['x*y = 2', 'x + y = 3']), 'needsYourLook', '', /not linear/);
});

test('a sentence that asks for something else is never called checked', () => {
  const asks = (prompt) => solve('2x + 3 = 7', prompt);
  for (const prompt of ['Solve.', 'Solve 2x + 3 = 7.', 'Solve $2x + 3 = 7$ for $x$. Keep the answer exact.', 'Hey, I remember this! Solve 2x + 3 = 7. Clear the fractions first if you like.']) says(asks(prompt), 'checked', 'x = 2');
  for (const prompt of [
    '', 'If 2x + 3 = 7, what is x + 10?', 'Is x = 2 a solution of 2x + 3 = 7?', 'Solve 2y + 3 = 9 for y.', 'Solve 2x + 3 = 7 for a.', 'Solve 2x + 3 = 7. Then give x + 10.', 'Solve $2x + 3 = 7$. Then give $5x$.',
    'Solve 2x + 3 = 7. Then double the answer.', 'Solve 2x + 3 = 7, then solve 3y = 6.', 'Solve 2x + 3 = 7. Give the answer times 4.', 'Write 2x + 3 = 7 in words.',
    'A pen costs 2 dollars. Solve 2x + 3 = 7 to find how many pens Ana buys.', 'Dana says x = 7. Is Dana right?', 'Solve $2x + 3 = 7$ and y = 4.',
    'Solve 2x + 3 = 7. Have you one solution or two?', 'Solve $2$x + 3 = 7.',
  ]) says(asks(prompt), 'needsYourLook', undefined, /read them/);
  says(asks('Solve 2x + 3 < 9.'), 'couldNotBeUsed', undefined, /do not have the same answer/);
});

test('plain words can make a sentence that is not plain: whole phrases are read', () => {
  const asks = (rest) => solve('2x + 3 = 7', `Solve 2x + 3 = 7${rest}`);
  for (const rest of [
    '.', '. Clear the fractions first if you like.', '. Distribute first, or divide both sides first — your choice.', ' and check your solution.', '. If no value of x makes the equation true, or every value does, say so.',
    ', then give the solution.', '. Do the same thing to both sides, one step at a time.', ' for x. Keep the answer exact.',
  ]) says(asks(rest), 'checked', 'x = 2');
  for (const rest of [
    ', then divide the answer by three.', '. Give the absolute value of the solution.', '. Triple the answer.', '. Reduce the answer by one.', '. Write the first step.', '. Write a different equation with the same solution.',
    '. Split the answer into two.', '. Give the answer to the system.', '. Give a fraction with the same answer.', '. Give 3 solutions.', '. Give x', '. Write x.', ' and choose the equation.', ' in two steps', ' or not.', '. No.', '. Clear.',
    '. Multiply both sides first.', '; give the opposite.', ' (give the opposite).', '. Give the solution to both.', '. Halve it and check your solution.', '. Then graph 2x + 3 = 7, then divide.',
  ]) says(asks(rest), 'needsYourLook', 'x = 2', /read them/);
  const lines = (prompt) => graphed(1, 2, -1, 4, { prompt });
  says(lines('Graph the system.'), 'checked', '(1, 3)');
  says(lines('Graph the system, then divide y by x.'), 'needsYourLook', '(1, 3)', /read them/);
  says(solve('2x + 3 = 7', 'Explain how to solve 2x + 3 = 7.'), 'needsYourLook', 'x = 2', /read them/);
  says(algebraic(['x + y = 5', 'x - y = 1'], { prompt: 'Graph the system.' }), 'needsYourLook', 'x = 3, y = 2', /read them/);
  // A graph alone does not ask to solve, and to solve does not ask for a graph.
  says(solve('2x + 3 = 7', 'Graph 2x + 3 = 7.'), 'needsYourLook', 'x = 2', /read them/);
  says({ type: 'intervalNumberLine', ask: ['graph'], prompt: 'Solve x ≥ −2.', intervals: [{ min: -2, max: null, minClosed: true, maxClosed: false }] }, 'needsYourLook', 'x ≥ -2', /read them/);
});

test('what else the question carries is read, or named', () => {
  const holds = (rest) => solve('2x + 3 = 7', 'Solve 2x + 3 = 7.', rest);
  says(holds({ context: 'Find x + 10.' }), 'needsYourLook', 'x = 2', /read them/);
  says(holds({ context: { scenario: 'A pen costs x dollars.' } }), 'needsYourLook', 'x = 2', /read them/);
  says(holds({ directions: 'Show your work.', context: '' }), 'checked');
  for (const key of ['instructions', 'directions', 'taskDirections']) says(holds({ [key]: 'Double it.' }), 'needsYourLook', 'x = 2', /read them/);
  says(holds({ directions: 'Solve 9x = 9.' }), 'needsYourLook', 'x = 2', /read them/);
  says(holds({ followUp: 'Now find x + 10.' }), 'needsYourLook', 'x = 2', /also has "followUp"/);
  says(graphed(1, 2, -1, 4, { context: 'Find y + 10.' }), 'needsYourLook', '(1, 3)', /read them/);
  says({ type: 'intervalNumberLine', ask: ['graph'], prompt: 'Graph x ≥ −2.', context: 'Double it.', intervals: [{ min: -2, max: null, minClosed: true, maxClosed: false }] }, 'needsYourLook', 'x ≥ -2', /read them/);
  says(holds({ followUp: '', other: [], more: null }), 'checked');
  // A hint or a worked step that ends in another value.
  for (const rest of [{ hints: ['Undo the adding.', 'So x = 5.'] }, { solutionReview: { steps: ['2x = 4', 'x = 5'] } }, { solutionReview: { reasoning: 'Divide by 2: $x = 5$.' } }, { attemptFeedback: ['x = 5 is right.'] }]) says(holds(rest), 'needsYourLook', 'x = 2', /says x = 5\. That is not the solution/);
  says(holds({ solutionReview: { finalAnswer: 'x = 5' } }), 'couldNotBeUsed', 'x = 2', /got a different one/);
  says(holds({ hints: ['2x = 4, so x = 2.', '3 + x = 9'], solutionReview: { finalAnswer: 'x = 2', steps: ['2x + 3 = 7', '2x = 4', 'x = 2'], commonError: 'Adding 3: x = 5.' } }), 'checked');
  says(algebraic(['x + y = 5', 'x - y = 1'], { hints: ['Add: 2x = 6, so x = 3.', 'x + y = 5 gives y = 2.'] }), 'checked');
  says(algebraic(['x + y = 5', 'x - y = 1'], { hints: ['So y = 3.'] }), 'needsYourLook', undefined, /says y = 3/);
  // For an inequality a hint may try a value. The side it gives must be the solution's.
  const below = (hint) => ({ type: 'stepAlgebra', relationWorkspace: true, prompt: 'Solve.', equation: '2x + 3 < 9', hints: [hint] });
  says(below('Try x = 1. Then x < 3.'), 'checked', 'x < 3');
  for (const hint of ['So x > 3.', 'So x ≤ 3.', 'So x < 4.']) says(below(hint), 'needsYourLook', 'x < 3', /That is not the solution/);
});

test('a hint that names a wrong answer is found, in whatever words it says it', () => {
  const holds = (rest) => solve('2x + 3 = 7', 'Solve 2x + 3 = 7.', rest);
  for (const hint of ['The answer is 5.', 'x is 5', 'x equals 5', 'x = 10/2 = 5', 'x = 5 (check it)', 'x = 5 because 10 ÷ 2 is 5', 'X = 5', 'The solution is x = 5.', 'x = 3 + 3', 'x = 2 · 3', 'x must be 5', 'x has to be 5', 'x comes out to 5', 'x = 2 or 5', 'x = 2 and 5', '$x = \\frac{10}{2}$', 'Answer: 5']) {
    says(holds({ hints: [hint] }), 'needsYourLook', 'x = 2', /A hint or a worked step says x = (5|6)\. That is not the solution/);
  }
  for (const hint of ['The answer is 2.', 'x is 2', 'x = 4/2 = 2', 'x = 2 (check it)', 'X = 2', 'x is multiplied by 2, so divide.', 'x is alone when you divide.', '$x = \\frac{4}{2}$', 'x = 2 · 1', 'x must be 2', 'x = 2 or 5 − 3']) says(holds({ hints: [hint] }), 'checked', 'x = 2');
  // How many solutions there are is an answer too. A line that teaches the cases is not.
  for (const hint of ['There is no solution.', 'So 3 = 5 is false, which means no solution.', 'It has infinitely many solutions.', 'Every value of x works.']) says(holds({ hints: [hint] }), 'needsYourLook', 'x = 2', /Please read it/);
  const cases = 'A false statement (like 3 = 8) means no solution; a true one (like 6 = 6) means infinitely many solutions.';
  says(holds({ hints: [cases, 'Parallel lines, no solution. The same line, infinitely many solutions.', 'A false statement means no solution.'] }), 'checked', 'x = 2');
  says(solve('x + 1 = x + 2', 'Solve x + 1 = x + 2.', { relationWorkspace: true, hints: ['1 = 2 is false, so there is no solution.'] }), 'checked', 'no solution');
  says(algebraic(['x + y = 2', 'x + y = 5'], { hints: ['There is no solution.'] }), 'checked', 'no solution');
  says(algebraic(['x + y = 2', 'x + y = 5'], { hints: ['Infinitely many solutions.'] }), 'needsYourLook', 'no solution', /Please read it/);
});

test('guided steps are read like hints; a worked example with a problem of its own is not', () => {
  const holds = (...steps) => solve('2x + 3 = 7', 'Solve 2x + 3 = 7.', { guidedNotes: { steps } });
  const step = (title, instruction) => ({ title, instruction });
  says(holds(step('Divide', 'So x = 5.')), 'needsYourLook', 'x = 2', /says x = 5/);
  says(holds(step('Divide', '2x = 4, so x = 2.')), 'checked');
  says(solve('2x + 3 = 7', 'Solve 2x + 3 = 7.', { guidedSteps: ['So x = 5.'] }), 'needsYourLook', 'x = 2', /says x = 5/);
  // An example that opens with its whole problem is held against that problem.
  const example = (instruction) => holds(step('Worked example', instruction));
  says(example('Solve 3x − 1 = 14. Add 1: 3x = 15, so x = 5.'), 'checked');
  says(example('Solve the equation: 3y = 12. Divide by 3: y = 4.'), 'checked');
  says(example('Solve 3x = 9. x = 4.'), 'needsYourLook', 'x = 2', /^A worked example says x = 4\. That is not the solution/);
  says(example('Solve 3y = 12. So y = 5.'), 'needsYourLook', 'x = 2', /^A worked example says y = 5/);
  says(example('Solve 3x = 9. There is no solution.'), 'needsYourLook', 'x = 2', /^A worked example says "/);
  says(example('Solve x + 1 = x + 3. 1 = 3 is false, so there is no solution.'), 'checked');
  says(example('Solve 2x + 3 = 7. Subtract 3: 2x = 10, so x = 5.'), 'needsYourLook', 'x = 2', /says x = 5/);
  // Any other step called an example may be a wrong step of this question.
  for (const wrong of ['Subtract 3: 2x = 10. Divide: x = 5.', 'So x = 5.', '2x = 10: divide by 2 to get x = 5.', 'Solve it: x = 5.', 'Subtract 3. Now solve 2x = 10. So x = 5.']) says(example(wrong), 'needsYourLook', 'x = 2', /^A worked example says x = 5\. MathMaster could not tell which problem it solves/);
  says(example('Subtract 3: 2x = 4. Divide: x = 2.'), 'checked');
  says(holds(step('Divide', 'Solve 3x = 15. x = 5.')), 'needsYourLook', 'x = 2', /^A hint or a worked step says x = 5/);
  const pair = (instruction) => algebraic(['x + y = 5', 'x - y = 1'], { guidedNotes: { steps: [step('Worked example', instruction)] } });
  says(pair('Solve x + y = 9 and x − y = 5 by elimination. Add: 2x = 14, so x = 7.'), 'checked');
  says(pair('Solve x + y = 9 and x − y = 5 by elimination. Add: 2x = 14, so x = 8.'), 'needsYourLook', undefined, /^A worked example says x = 8/);
  says(pair('Solve x + y = 5 and x − y = 1. Add: 2x = 14, so x = 7.'), 'needsYourLook', undefined, /says x = 7/);
  const none = (instruction) => algebraic(['x + y = 2', 'x + y = 5'], { guidedNotes: { steps: [step('Worked example', instruction)] } });
  says(none('Solve x + y = 3 and x − y = 1. Add: 2x = 4, so x = 2.'), 'checked', 'no solution');
  says(none('Solve x + y = 2 and x + y = 5. So x = 2.'), 'needsYourLook', 'no solution', /says x = 2/);
  const line = (instruction) => ({ type: 'intervalNumberLine', ask: ['graph'], prompt: 'Graph x ≥ −2.', intervals: [{ min: -2, max: null, minClosed: true, maxClosed: false }], guidedNotes: { steps: [step('Worked example', instruction)] } });
  says(line('Graph x < 3. Open circle at 3.'), 'checked', 'x ≥ -2');
  says(line('Graph x ≤ −1 or x > 4 and write it in interval notation. x > 4: open circle at 4.'), 'checked', 'x ≥ -2');
  says(line('Graph x < 3. So x > 3.'), 'needsYourLook', 'x ≥ -2', /^A worked example says x > 3/);
  says(line('Graph x ≥ −2. So x > −2.'), 'needsYourLook', 'x ≥ -2', /says x > -2/);
});

test('"no solution" in the words is an outcome to choose from, not an answer', () => {
  for (const words of ['Solve 2x + 3 = 7. No solution.', 'Solve 2x + 3 = 7. Infinitely many solutions.', 'Solve 2x + 3 = 7. Every value does.']) says(solve('2x + 3 = 7', words), 'needsYourLook', 'x = 2', /read them/);
  says(solve('2x + 3 = 7', 'Solve 2x + 3 = 7. If no value of x makes the equation true, or every value does, say so.'), 'checked', 'x = 2');
});

test('a value called extraneous must not be a solution', () => {
  const holds = (answer) => solve('2x + 3 = 7', 'Solve 2x + 3 = 7.', { answer });
  says(holds('x = 2 (x = 9 is extraneous)'), 'checked', 'x = 2');
  says(holds('x = 2 (x = 2 is extraneous)'), 'couldNotBeUsed', 'x = 2', /got a different one/);
});

test('the label beside a line is that line\'s own equation', () => {
  const lines = (...equationLabels) => graphed(1, 2, -1, 4, { equationLabels });
  says(lines('y = x + 2', 'y = −x + 4'), 'checked', '(1, 3)');
  says(lines('$y = x + 2$', 'x + y = 4'), 'checked', '(1, 3)');
  for (const labels of [['y = x + 2', 'y = −x + 6'], ['y = −x + 4', 'y = x + 2'], ['y = x + 2', 'the second line']]) says(lines(...labels), 'needsYourLook', '(1, 3)', /could not match the label/);
});

test('the words of a system must be its equations', () => {
  const system = (prompt, rest = {}) => algebraic(['x + y = 5', 'x - y = 1'], { prompt, ...rest });
  for (const prompt of ['Solve the system.', 'Solve the system x + y = 5 and x − y = 1 by elimination.', 'Solve $2x + 2y = 10$ and $x - y = 1$.']) says(system(prompt), 'checked', 'x = 3, y = 2');
  says(system('Solve x + y = 9 and x − y = 1.'), 'couldNotBeUsed', undefined, /do not have the same answer/);
  says(system('Solve the system x + y = 5, x − y = 1 and x + y = 9.'), 'needsYourLook', undefined, /read them/);
  says(system('Solve the system x + y = 5.'), 'needsYourLook', undefined, /read them/);
  says(system('Solve the system. Dana says x = 1 and y = 4.'), 'needsYourLook', undefined, /read them/);
  says(system('Solve the system. Then give x + y.'), 'needsYourLook', undefined, /read them/);
});

test('every answer written on the question is read, wherever it is written', () => {
  for (const place of ['answer', 'solution', 'correctAnswer', 'expectedAnswer']) says(solve('2x + 3 = 7', 'Solve.', { [place]: '5' }), 'couldNotBeUsed', 'x = 2', /got a different one/);
  says(solve('2x + 3 = 7', 'Solve.', { acceptedAnswers: ['2', '5'] }), 'couldNotBeUsed');
  says(solve('2x + 3 = 7', 'Solve.', { solutionReview: { answerSummary: 'x = 5' } }), 'couldNotBeUsed');
  says(solve('2x + 3 = 7', 'Solve.', { solutionKey: { display: '5' } }), 'couldNotBeUsed');
  says(solve('2x + 3 = 7', 'Solve.', { answer: 'two', acceptedAnswers: ['5'] }), 'couldNotBeUsed'); // The worse of the two speaks.
  says(solve('2x + 3 = 7', 'Solve.', { answer: 'two' }), 'needsYourLook', undefined, /could not read/);
  says(solve('2x + 3 = 7', 'Solve.', { answer: 2, acceptedAnswers: ['2', 'x = 2'], solutionReview: { answerSummary: 'x = 2 (check it)' } }), 'checked');
  const lines = (rest) => ({ type: 'systemsWorkspace', mode: 'linear', prompt: 'Graph both equations of the system y = x + 2 and y = −x + 4.', system: { m1: 1, b1: 2, m2: -1, b2: 4 }, ...rest });
  says(lines({ answer: { x: 1, y: 3 } }), 'checked', '(1, 3)');
  says(lines({ answer: { x: 9, y: 9 } }), 'couldNotBeUsed', '(1, 3)', /got a different one/);
  says(lines({ solutionReview: { answerSummary: 'no solution' } }), 'couldNotBeUsed');
  says(lines({ prompt: 'Graph y = x + 2 and y = −x + 6.' }), 'couldNotBeUsed', undefined, /do not have the same answer/);
});

test('a system with no solution, with many, and with three unknowns', () => {
  says(algebraic(['x + y = 2', 'x + y = 5']), 'checked', 'no solution');
  says(algebraic(['y = 2x - 9', '8x - 4y = 36']), 'checked', 'infinitely many solutions');
  says(algebraic(['x + y + z = 6', 'x - y + z = 2', 'x + y - z = 0'], { variables: ['x', 'y', 'z'], method: 'elimination' }), 'checked', 'x = 1, y = 2, z = 3');
  says(algebraic(['3x - y - 2z = 4', '6x - 2y - 4z = 11', '9x - 3y - 6z = 12'], { variables: ['x', 'y', 'z'], method: 'elimination' }), 'needsYourLook', 'no solution', /planes/);
  says(algebraic(['x + y = 2', 'x + y = 5'], { answer: '(1, 1)' }), 'couldNotBeUsed', 'no solution', /got a different one/);
  says(algebraic(['x + y = 2', 'x + y = 5'], { answer: 'No solution' }), 'checked');
});

const relation = (inequalityText, rest = {}) => ({ type: 'stepAlgebra', relationWorkspace: true, solveFor: 'x', prompt: 'Solve.', equation: inequalityText, ...rest });
test('an inequality, and an absolute value, in the step solver', () => {
  says(relation('x - 4 < 3'), 'checked', 'x < 7');
  says(relation('-4(x - 6) <= 22'), 'checked', 'x ≥ 1/2'); // Dividing by −4 turns the sign.
  says(relation('-2|x - 4| + 7 > -3'), 'checked', '-1 < x < 9'); // |x − 4| < 5
  says(relation('|x + 1| >= 5'), 'checked', 'x ≤ -6 or x ≥ 4');
  says(relation('2|x + 1| - 3 = 7'), 'checked', 'x = -6 or x = 4');
  says(relation('|x| = -3'), 'checked', 'no solution');
  says(relation('3(x - 2) + 2 = x + 2(x - 2)'), 'checked', 'all real numbers');
  // One root is solved (lessonRadicals.test.mjs). Two roots, or a square, are not read.
  says(relation('\\sqrt{x + 4} + 2 = x'), 'checked', 'x = 5 (x = 0 is extraneous)');
  for (const unread of ['\\sqrt{x + 4} + \\sqrt{x} = 4', 'x^2 = 9']) says(relation(unread), 'needsYourLook', '', /straight-line/);
  says(relation('x - 4 < 3', { prompt: 'Solve $x - 4 \\le 3$.' }), 'couldNotBeUsed', 'x < 7', /do not have the same answer/);
  says(relation('x - 4 < 3', { prompt: 'Solve x − 4 < 3. Then graph its solution.' }), 'checked');
  says(relation('x - 4 < 3', { answer: 'x < 8' }), 'couldNotBeUsed', 'x < 7', /got a different one/);
  says(relation('x - 4 < 3', { answer: '(−∞, 7)', solution: 'x < 7, written (−∞, 7)' }), 'checked');
  says(relation('|x + 1| = 5', { answer: 'x = 4 and x = −6' }), 'checked');
  says(relation('|x + 1| = 5', { answer: 'x = 4' }), 'couldNotBeUsed');
  for (const answer of ['x = 4, or x = -6', 'x = 4, x = -6', '$x = 4$ or $x = -6$', 'x = -6, and x = 4']) says(relation('|x + 1| = 5', { answer }), 'checked');
  says(relation('2x + 3 < 9', { answer: 'x < 3, or x > 10' }), 'couldNotBeUsed', 'x < 3', /got a different one/);
  // Said twice: both are compared. A remark nobody can place is not passed over.
  says(relation('2x + 3 < 9', { answer: 'x < 3, or (−∞, 3)' }), 'checked');
  for (const answer of ['x < 3, written (−∞, 8)', 'x < 8, written (−∞, 3)']) says(relation('2x + 3 < 9', { answer }), 'couldNotBeUsed', 'x < 3');
  says(relation('|x + 1| = 5', { answer: 'x = 4 or x = -6 (x = 9 is extraneous)' }), 'checked');
  says(relation('2x + 3 < 9', { answer: 'x < 3 (or x > 10)' }), 'needsYourLook', 'x < 3', /could not read/);
  says(relation('x - 4 < 3', { answer: 'all of them' }), 'needsYourLook', undefined, /could not read/);
  says(relation('x - 4 < 3', { algebraPrompts: [{ id: 'a' }] }), 'needsYourLook', '', /more than the solution/);
});

test('an inequality to graph: the words are solved, and the key must be that graph', () => {
  const line = (prompt, intervals, rest = {}) => ({ type: 'intervalNumberLine', ask: ['graph', 'interval'], prompt, intervals, ...rest });
  const from = (min, minClosed, max = null, maxClosed = false) => ({ min, max, minClosed, maxClosed });
  says(line('Graph x ≥ −2 on the number line.', [from(-2, true)]), 'checked', 'x ≥ -2');
  says(line('Graph $x \\ge -2$ on the number line.', [from(-2, false)]), 'couldNotBeUsed', 'x ≥ -2', /did not take the answer/);
  says(line('Graph −3 ≤ x < 5 and write the interval.', [from(-3, true, 5, false)]), 'checked', '-3 ≤ x < 5');
  says(line('Graph x < −1 or 2 ≤ x ≤ 5, then write it.', [from(null, false, -1, false), from(2, true, 5, true)]), 'checked', 'x < -1 or 2 ≤ x ≤ 5');
  says(line('Graph x ≥ −2.', [from(-2, true)], { solutionReview: { answerSummary: '[−2, ∞)' } }), 'checked');
  says(line('Graph x ≥ −2.', [from(-2, true)], { answer: '(−2, ∞)' }), 'couldNotBeUsed', undefined, /got a different one/);
  says(line('Graph the boxes Elijah could sell.', [from(0, true, 420, true)], { inequalityText: '0 ≤ x ≤ 420' }), 'needsYourLook', '', /one inequality in the words/);
  says(line('Graph x > 2. Dana graphs x < 2.', [from(2, false)]), 'needsYourLook', '', /one inequality in the words/);
});

test('answer boxes: the key is played back, and that alone is never called checked', () => {
  says(boxes({ id: 'a', label: 'Slope', answer: '3' }), 'needsYourLook', '3', /takes this answer.*did not solve/);
  says(boxes({ id: 'a', label: 'Slope', answer: '3' }, { id: 'b', label: 'Start', answer: '-2' }), 'needsYourLook', 'Slope: 3; Start: -2');
  says(boxes({ id: 'a', label: 'Slope', answer: '3', acceptedAnswers: ['3', '6/2'] }), 'needsYourLook', '3', /did not solve/);
});

test('a key the marking refuses, a missing key, and a box that takes anything cannot be used', () => {
  says(boxes({ id: 'a', label: 'Slope' }), 'couldNotBeUsed', '', /"Slope" came with no answer/);
  says(boxes(), 'couldNotBeUsed', '', /no answer/);
  says(boxes({ id: 'a', label: 'Sum', answer: '2x + 3x', answerForm: 'simplifiedPolynomial' }), 'couldNotBeUsed', '2x + 3x', /did not take.*"Sum"/);
  says(boxes({ id: 'a', label: 'Start', answer: '4' }, { id: 'b', label: 'Rate', answer: '1 1/4', mixedNumbers: false }), 'couldNotBeUsed', 'Start: 4; Rate: 1 1/4', /, in "Rate"\.$/);
  says(boxes({ id: 'a', label: 'Slope', answer: 'qqzzq' }), 'couldNotBeUsed', 'qqzzq', /any answer/);
  says({ type: 'literal', prompt: 'Solve.', acceptedAnswers: ['qqzzq'] }, 'couldNotBeUsed', 'qqzzq', /any answer/);
});

test('an extra accepted answer the marking refuses is named', () => {
  says(boxes({ id: 'a', label: 'Sum', answer: '5x', acceptedAnswers: ['2x + 3x'], answerForm: 'simplifiedPolynomial' }), 'needsYourLook', '5x', /every answer it was told to take: 2x \+ 3x/);
});

test('a list to pick from: the right answer must be one of the choices, and not every choice', () => {
  const pick = (options, rest) => boxes({ id: 'a', label: 'Kind', type: 'choice', options, ...rest });
  says(pick(['linear', 'quadratic'], { answer: 'linear' }), 'needsYourLook', 'linear', /did not solve/);
  says(pick([{ id: 'l', label: 'linear' }, { id: 'q', label: 'quadratic' }], { answer: 'q' }), 'needsYourLook', 'q', /did not solve/);
  says(pick(['linear', 'quadratic'], { answer: 'exponential' }), 'couldNotBeUsed', 'exponential', /"Kind" is not one of its choices/);
  says(pick(['linear', 'quadratic'], { answer: 'linear', acceptedAnswers: ['quadratic'] }), 'couldNotBeUsed', '', /any answer/);
  says(pick(['linear', 'quadratic', 'neither'], { answer: 'linear', acceptedAnswers: ['neither'] }), 'needsYourLook', 'linear', /more than one choice for "Kind": linear, neither/);
});

test('a table, a pair, a typed system and a formula', () => {
  says({ type: 'table', prompt: 'Complete it.', table: { answers: { '0:y': 4, '1:y': '7' } } }, 'needsYourLook', 'table box 0:y: 4; table box 1:y: 7');
  says({ type: 'orderedPair', prompt: 'Name the point.', answer: [-3, 7] }, 'needsYourLook', '(-3, 7)');
  says({ type: 'orderedPair', prompt: 'Name the point.' }, 'couldNotBeUsed', '', /no answer/);
  says({ type: 'system', prompt: 'Solve.', equations: ['y=x', 'y=-x+2'], answer: { x: 1, y: 1 } }, 'needsYourLook', '(1, 1)');
  says({ type: 'literal', prompt: 'Solve A = bh for h.', solveFor: 'h', acceptedAnswers: ['A/b'] }, 'needsYourLook', 'A/b');
});

test('a formula whose answer is written where the marking does not read it cannot be used', () => {
  // The marking of a formula reads acceptedAnswers. On 22 December 2026 the import kept `answer` only, so every student was wrong.
  says({ type: 'literal', prompt: 'Solve A = lw for w.', solveFor: 'w', answer: 'A/l' }, 'couldNotBeUsed', '', /no answer that the marking can read/);
});

test('what it cannot read says so: another kind of question, a version for each student, and a question that breaks it', () => {
  says({ type: 'dataModelingLab', mode: 'lineFit', points: [[1, 2], [2, 4]] }, 'needsYourLook', '', /kind of question yet/);
  says({ ...solve('3x + 6 = 21'), variants: [{ id: 'v1' }] }, 'needsYourLook', '', /different version.*did not check them here/);
  for (const broken of [null, undefined, 7, [], {}, { type: 'multiAnswer', answerFields: [null] }]) assert.notEqual(checkQuestionAnswer(broken).status, 'checked');
  says({ get type() { throw new Error('broken'); } }, 'needsYourLook', '', /could not check/);
});

test('a lesson: every question is listed, in order, and counted; and the lesson is not changed', () => {
  const lesson = [solve('3x + 6 = 21'), boxes({ id: 'a', label: 'Slope' }), { type: 'matrixLab' }].map((question, index) => ({ ...question, questionId: `q${index + 1}` }));
  const before = structuredClone(lesson);
  const { rows, counts } = checkLessonAnswers(lesson);
  assert.deepEqual(rows.map((row) => [row.number, row.questionId, row.status]), [[1, 'q1', 'checked'], [2, 'q2', 'couldNotBeUsed'], [3, 'q3', 'needsYourLook']]);
  assert.deepEqual(counts, { checked: 1, needsYourLook: 1, couldNotBeUsed: 1 });
  assert.deepEqual(lesson, before);
  assert.deepEqual(checkLessonAnswers(undefined), { rows: [], counts: { checked: 0, needsYourLook: 0, couldNotBeUsed: 0 } });
});

test('the lesson files in the repository: no question is refused its own answer', () => {
  const folder = new URL('../../teacher-import-jsons/', import.meta.url);
  const files = readdirSync(folder, { recursive: true }).filter((file) => file.endsWith('.json'));
  const refused = [];
  let checked = 0;
  for (const file of files) {
    const source = readFileSync(new URL(file, folder), 'utf8');
    if (!/"schemaVersion":\s*5/.test(source)) continue;
    const { rows, counts } = checkLessonAnswers(parseAssignmentBlueprintText(source).questions);
    checked += counts.checked;
    refused.push(...rows.filter((row) => row.status === 'couldNotBeUsed').map((row) => `${file}, question ${row.number}: ${row.reason}`));
  }
  assert.deepEqual(refused, []);
  assert.ok(checked > 40, `${checked} questions solved a second way`);
});

test('a number is written the way a student types it', () => {
  assert.deepEqual([4, -2.5, 7 / 3, 0, 1e-12, -16 / 7].map(typedNumber), ['4', '-5/2', '7/3', '0', '0', '-16/7']);
});

test('the engine under it: a curve that passes through a line at 0, 1 and 2 is not a line', () => {
  // x³ − 3x² + 3x − 5 sits on x − 5 at 0, 1 and 2. The old reading took it for a line.
  const answer = '5';
  assert.equal(checkSolveEquation({ equation: 'x^3 - 3x^2 + 3x - 5 = 0', answer }).status, 'unchecked');
  assert.equal(checkSolveLinearSystem({ equations: ['x + y + x*(x-1)*(x-2) = 5', 'x - y = 1'], answer: 'x=3, y=2' }).status, 'unchecked');
  assert.equal(checkSolveLinearSystem({ equations: ['x + y + x*y*(x+y-2) = 5', 'x - y = 1'], answer: 'x=3, y=2' }).status, 'unchecked');
  assert.equal(checkSolveLinearSystem({ equations: ['x + y = 5', 'x - y = 1'], answer: 'x=3, y=2' }).status, 'checked');
});
