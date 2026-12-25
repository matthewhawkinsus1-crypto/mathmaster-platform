// WOULD MATHMASTER MARK THE KEYED ANSWER RIGHT? (slice A5, part 1, of docs/plans/2026-12-22-built-in-ai-design.md.)
//
// functions/shared/lessonAnswerCheck.mjs reads each question of a lesson and says "checked", "needs your look" or "could not
// be used". The rule that matters most: it never says "checked" about a question it did not solve itself.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

import { parseAssignmentBlueprintText } from '../../src/assignmentBlueprint.js';
import { checkLessonAnswers, checkQuestionAnswer, typedNumber } from '../../functions/shared/lessonAnswerCheck.mjs';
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
const solve = (equation, prompt = 'Solve for x.') => ({ type: 'stepAlgebra', equation, prompt });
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
  says(solve('x^2 = 9'), 'needsYourLook', '', /kind of question yet/);
  says(solve('x + 1 = x + 2'), 'needsYourLook', '', /no value solves/);
  says(solve('2x + 2 = 2(x + 1)'), 'needsYourLook', '', /every value solves/);
  says(solve('x*x*x - 3x*x + 3x = 5'), 'needsYourLook', '', /not linear/);
  says(solve(''), 'needsYourLook');
  says({ ...solve('3x + 6 = 21'), algebraPrompts: [{ id: 'a', prompt: 'What is 3x?', acceptedExpressions: ['15'] }] }, 'needsYourLook', '', /more than the solution/);
  says({ ...solve('y = 2(x + 3)'), objective: { kind: 'rewriteLinearForm' } }, 'needsYourLook');
  says({ ...solve('3x + 6 = 21'), objective: { kind: 'slopeIntercept' } }, 'needsYourLook', '', /new form/);
});

test('the words of a question must have the same answer as its mathematics', () => {
  says(solve('3x + 6 = 21', 'Solve 3x + 6 = 24.'), 'couldNotBeUsed', 'x = 5', /do not have the same answer/);
  says(solve('3x + 6 = 21', 'Solve $3x + 6 = 24$ for x.'), 'couldNotBeUsed', 'x = 5');
  says(solve('3x + 6 = 21', 'Solve 3x + 6 = 21.'), 'checked');
  says(solve('3x + 6 = 21', 'Solve 6x + 12 = 42 in any order.'), 'checked', 'x = 5');
  says(solve('3x + 6 = 21', 'Let n = 4 be the number of tickets. Solve for x.'), 'checked');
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
  says(algebraic(['x + y = 2', 'x + y = 5']), 'needsYourLook', '', /exactly one solution/);
  says(algebraic(['x + y + z = 2', 'x - y = 1', 'y + z = 4']), 'needsYourLook');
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
  says({ ...solve('3x + 6 = 21'), questionFamily: { id: 'linear.twoStepEquation', version: 1 } }, 'needsYourLook', '', /different version.*did not check them here/);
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
