/*
 * DAY 1 3×3 SYSTEMS — V5 FINAL ASSIGNMENT (ISSUE #388).
 *
 * The repo copy of the Day 1 lesson students receive. It is the live Day 1
 * content (captured in tests/browser/day1SystemsJourneyQuestions.json) with
 * the FINAL authoring corrections: a 3D representation question opened early
 * must not hand a student the numeric answer to the solve it follows.
 *   - CW3 no longer prints CW2's (3, 1, 5) and cannot reveal the point.
 *   - PR4 stands alone and cannot reveal PR3's point.
 *   - DOL2 asks where a given point is, never naming DOL1's (1, −2, 4).
 * Since 2026-12-22 (content review V13, V19, V32): the right choice is not first,
 * the elimination questions have hints and a worked example of the lesson's own,
 * and no prompt carries a note to the author.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildAssignmentV5PreflightModel } from '../../src/platform/preflight/assignmentV5PreflightModel.js';
import { gradeToolWork } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { WRITING_KIND, writingFaults } from '../../scripts/lib/writingStandard.mjs';
import { authoredExampleVerdict } from '../../src/platform/supports/workedExample/examplePlayer.js';
import { classifyLinearSystem, linearEquationForm } from '../../src/tools/systemsWorkspace/algebraicSystemsEngine.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const lesson = JSON.parse(fs.readFileSync(path.resolve(here, '../../docs/assignments/Algebra_II_Honors_3x3_Systems_Day1_V5_FINAL.json'), 'utf8'));
const questions = lesson.sections.flatMap((section) => section.questions);
const byId = (id) => questions.find((question) => question.questionId === id);
const solutionOf = (question) => classifyLinearSystem(
  question.equations.map((equation) => linearEquationForm(equation, question.variables)),
  question.variables,
);
// The triple as a student could read it: "(3, 1, 5)", "3,1,5", "(1, −2, 4)".
const plainMath = (text) => text.replace(/\$/g, '').replace(/−/g, '-');
// Left side minus right side of "3x + 2y = 26" with numbers in for the letters.
const gapAt = (line, point) => {
  const [left, right] = line.split('=').map((side) => side.replace(/\s+/g, '').split(/(?=[+-])/).reduce((sum, term) => {
    const [, sign, digits, letter] = term.match(/^([+-]?)(\d*)([xyz]?)$/);
    return sum + (sign === '-' ? -1 : 1) * Number(digits || 1) * (letter ? point[letter] : 1);
  }, 0));
  return left - right;
};
const holdsAt = (line, point) => gapAt(line, point) === 0;
const signed = (n) => (n < 0 ? `[-−]\\s*${-n}` : `${n}`);
const tripleText = ({ x, y, z }) => new RegExp(`${signed(x)}\\s*,\\s*${signed(y)}\\s*,\\s*${signed(z)}`);

test('Day 1 FINAL passes Assignment V5 preflight with zero blocking errors', () => {
  const preflight = buildAssignmentV5PreflightModel(lesson);
  assert.deepEqual(preflight.errors, []);
  assert.equal(preflight.isValid, true);
});

test('Day 1 keeps its 13-question, 8/20/48/12-minute structure', () => {
  assert.deepEqual(lesson.sections.map((section) => section.role), ['warmup', 'classwork', 'practice', 'dol']);
  assert.deepEqual(lesson.sections.map((section) => section.questions.length), [2, 3, 6, 2]);
  assert.deepEqual(lesson.sections.map((section) => section.recommendedMinutes), [8, 20, 48, 12]);
  const dol = lesson.sections[3];
  assert.equal(dol.attemptsAllowed, 1);
  assert.equal(dol.hintsAllowed, false);
});

test('Warm-Up is 2×2 prerequisite work; DOL1 is the independent 3×3 elimination solve; the CCMR bridge stays', () => {
  for (const question of lesson.sections[0].questions) assert.deepEqual(question.variables, ['x', 'y']);
  const dol1 = byId('3x3-d1-dol-1');
  assert.equal(dol1.mode, 'algebraic');
  assert.equal(dol1.method, 'elimination');
  assert.equal(dol1.requireVerification, true);
  assert.deepEqual(solutionOf(dol1).solution, { x: 1, y: -2, z: 4 });
  assert.ok(byId('3x3-d1-pr-6-ccmr-bridge'), 'the CCMR bridge question is present');
});

for (const [spatialId, solveId] of [['3x3-d1-cw-3', '3x3-d1-cw-2'], ['3x3-d1-pr-4', '3x3-d1-pr-3'], ['3x3-d1-dol-2', '3x3-d1-dol-1']]) {
  test(`${spatialId} cannot leak ${solveId}'s answer: no reveal and no printed triple`, () => {
    const spatial = byId(spatialId);
    const solution = solutionOf(byId(solveId));
    assert.equal(solution.type, 'unique');
    assert.equal(spatial.mode, 'spatial');
    assert.equal(spatial.spatialModel.allowSolutionReveal, false);
    assert.notEqual(spatial.spatialModel.revealSolution, true);
    assert.doesNotMatch(JSON.stringify(spatial), tripleText(solution.solution));
  });
}

test('PR4 stands alone; DOL2 tests a point that is on planes 1 and 2 only', () => {
  assert.doesNotMatch(byId('3x3-d1-pr-4').prompt, /just solved|previous|PR ?3/i);
  const dol2 = byId('3x3-d1-dol-2');
  const [, x, y, z] = /\((\d), −(\d), (\d)\)/.exec(dol2.prompt);
  const point = { x: Number(x), y: -Number(y), z: Number(z) };
  const on = dol2.equations.map((equation) => {
    const form = linearEquationForm(equation, dol2.variables);
    return dol2.variables.reduce((sum, name) => sum + form.coefficients[name] * point[name], 0) === form.constant;
  });
  assert.deepEqual(on, [true, true, false]);
  const [field] = dol2.answerFields;
  assert.equal(field.answer, 'On planes 1 and 2 only, so it is not a solution.');
  // Something new: no Classwork question asks it.
  lesson.sections[1].questions.forEach((question) => assert.doesNotMatch(JSON.stringify(question.answerFields || []), /planes 1 and 2 only/));
});

const PLANE_ITEMS = ['3x3-d1-cw-1', '3x3-d1-cw-3', '3x3-d1-pr-4', '3x3-d1-dol-2'];
test('the plane questions: the right choice is never the first, and the server marks it right and the others wrong', () => {
  PLANE_ITEMS.forEach((id) => {
    const question = byId(id);
    const [field] = question.answerFields;
    assert.equal(new Set(field.options).size, 4, id);
    assert.ok(field.options.indexOf(field.answer) > 0, `${id}: the key is not the first choice`);
    field.options.forEach((option) => assert.equal(gradeToolWork({ toolId: 'systemsWorkspace', question, work: { responses: [{ id: field.id, value: option }] } }).isCorrect, option === field.answer, `${id}: ${option}`));
  });
  assert.ok(new Set(PLANE_ITEMS.map((id) => byId(id).answerFields[0].options.indexOf(byId(id).answerFields[0].answer))).size >= 3, 'no one place is always right');
});

test('each elimination question on Classwork and Practice has a hint and an example that plays, and neither gives its answer', () => {
  const solving = [...lesson.sections[1].questions, ...lesson.sections[2].questions].filter((question) => question.mode === 'algebraic');
  assert.equal(solving.length, 6);
  solving.forEach((question) => {
    const [hint] = question.supportHints;
    assert.ok(hint.length > 20, question.questionId);
    const { solution } = solutionOf(question);
    Object.entries(solution).forEach(([name, value]) => assert.doesNotMatch(hint.replace(/−/g, '-'), new RegExp(`${name} ?= ?${value}\\b`), question.questionId));
    const verdict = authoredExampleVerdict(question, { lessonSupports: lesson.lessonSupports, sectionRole: 'practice', coveringExample: 'ex-elimination-3x3' });
    assert.equal(verdict.shown, true, `${question.questionId}: ${JSON.stringify(verdict.refusal)}`);
  });
  lesson.sections[3].questions.forEach((question) => assert.deepEqual([question.example, question.supportHints], [undefined, undefined]));
});

test('the worked examples are right, line by line, and are no question of this lesson', () => {
  const three = ['x + y + z = 19', '2x + y - z = 7', 'x + 3y + z = 33'];
  const two = ['x + y = 9', '3x - y = 19'];
  const solve = (equations, variables) => classifyLinearSystem(equations.map((equation) => linearEquationForm(equation, variables)), variables).solution;
  assert.deepEqual(solve(three, ['x', 'y', 'z']), { x: 4, y: 7, z: 8 });
  assert.deepEqual(solve(two, ['x', 'y']), { x: 7, y: 2 });
  const [big, small] = lesson.lessonSupports.examples;
  [[big, three], [small, two]].forEach(([example, equations]) => {
    equations.forEach((equation) => assert.ok(plainMath(example.problem).includes(equation), equation));
    questions.forEach((question) => assert.notDeepEqual(question.equations, equations));
  });
  // Every equation printed in a step is true at the solution, and every point is the solution.
  [[big, { x: 4, y: 7, z: 8 }, 10], [small, { x: 7, y: 2 }, 5]].forEach(([example, solution, equationCount]) => {
    const printed = example.steps.flatMap((step) => [...step.show.matchAll(/\$([^$]+)\$/g)].map((match) => plainMath(match[1])));
    const equations = printed.filter((line) => line.includes('='));
    assert.equal(equations.length, equationCount, example.id);
    equations.forEach((line) => assert.ok(holdsAt(line, solution), line));
    assert.deepEqual(printed.filter((line) => !line.includes('=')), [`(${Object.values(solution).join(', ')})`]);
  });
  // The combined lines are the sums and differences the steps name.
  [
    [big, 'Add (1) and (2): 3x + 2y = 26.', three[0], three[1], 1],
    [big, 'Add (2) and (3): 3x + 4y = 40.', three[1], three[2], 1],
    [big, 'Subtract A from B: 2y = 14,', '3x + 4y = 40', '3x + 2y = 26', -1],
    [small, 'Add (1) and (2): 4x = 28.', two[0], two[1], 1],
  ].forEach(([example, words, first, second, sign]) => {
    assert.ok(example.steps.some((step) => plainMath(step.show).startsWith(words)), words);
    [{ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }, { x: 0, y: 0, z: 1 }].forEach((point) => {
      assert.equal(gapAt(words.replace(/^.*: |[.,]$/g, ''), point), gapAt(first, point) + sign * gapAt(second, point), words);
    });
  });
  // A hint that quotes a term quotes the one in the equation it names.
  [
    ['3x3-d1-pr-2', 'The z-terms are 2z, -z and 2z.', ['+ 2z =', '- z =', '+ 2z =']],
    ['3x3-d1-pr-3', 'Equation 1 has -z. Multiply it so its z-term cancels with the 2z in equation 2.', ['- z =', '+ 2z =']],
    ['3x3-d1-pr-5', 'Equation 3 has -z.', ['', '', '- z =']],
    ['3x3-d1-pr-6-ccmr-bridge', 'One equation has +y and the other has -y.', ['+ y =', '- y =']],
  ].forEach(([id, words, terms]) => {
    assert.ok(byId(id).supportHints.some((hint) => plainMath(hint).startsWith(words)), id);
    terms.forEach((term, index) => assert.ok(byId(id).equations[index].includes(term), `${id}: ${term}`));
  });
  // Both keep the writing standard.
  lesson.lessonSupports.examples.forEach((example) => assert.deepEqual(writingFaults(WRITING_KIND.EXAMPLE, '', { screens: example.steps.length }), [], example.id));
  lesson.lessonSupports.examples.flatMap((example) => example.steps).forEach((step) => {
    assert.deepEqual(writingFaults(WRITING_KIND.STEP, step.show), [], step.show);
    assert.deepEqual(writingFaults(WRITING_KIND.WHY, step.why), [], step.why);
  });
  questions.flatMap((question) => question.supportHints || []).forEach((hint) => assert.deepEqual(writingFaults(WRITING_KIND.HINT, hint), [], hint));
});

test('no prompt carries a note to the author', () => {
  questions.forEach((question) => assert.doesNotMatch(question.prompt, /college-readiness|transfer:|thoughtful scaling|prescribed pair|elimination path instead/i, question.questionId));
});

test('the no-leak check can fail: a printed triple is caught', () => {
  assert.match('reveal the solution point (1, -2, 4)', tripleText({ x: 1, y: -2, z: 4 }));
  assert.match('how the point (3, 1, 5) connects', tripleText({ x: 3, y: 1, z: 5 }));
  assert.match('the point (1, −2, 4)', tripleText({ x: 1, y: -2, z: 4 }));
});
