/*
 * PRE-FLIGHT SAYS "WRITE IT AS A ROOT" (src/platform/contract/fractionPowerEquations.js).
 *
 * The step solver has no tool that undoes a power written as a fraction, so a student given x^(1/3) = -2 gets stuck. The root is
 * offered only when the step solver can really finish it: each one offered here is imported and its tools are asked for.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { fractionPowerProblem } from '../../src/platform/contract/fractionPowerEquations.js';
import { validateQuestionSemantics } from '../../src/platform/contract/semanticValidation.js';
import { relationToolsOffered } from '../../functions/shared/serverGrading/stepAlgebraStepVerification.mjs';
import { parseRelationSource } from '../../functions/shared/toolMath/algebra-relations/algebraRelationFoundation.mjs';
import { compileTeacherImport } from '../../scripts/check-teacher-import.mjs';

const ask = (equationLatex, more = {}) => ({ type: 'stepAlgebra', prompt: 'Solve.', equationLatex, solveFor: 'x', ...more });
const warningsFor = (question) => validateQuestionSemantics(question, { label: 'Question 3' }).warnings.filter((warning) => /power written as a fraction/.test(warning));

// As a teacher writes it, and the root that can be finished.
const ROOTS = [
  ['x^{\\frac{1}{3}} = -2', '\\sqrt[3]{x} = -2'],
  ['x^{\\frac{1}{2}} = 5', '\\sqrt{x} = 5'],
  ['x^{1/3} = -2', '\\sqrt[3]{x} = -2'],
  ['x^(1/4) = 3', '\\sqrt[4]{x} = 3'],
  ['x^{0.5} = 5', '\\sqrt{x} = 5'],
  ['x^{\\frac12} = 5', '\\sqrt{x} = 5'],
  ['x^\\frac{1}{5} = 2', '\\sqrt[5]{x} = 2'],
  ['x^{\\frac{2}{4}} = 5', '\\sqrt{x} = 5'],
  ['2(x - 1)^{\\frac{1}{3}} + 1 = 7', '2\\sqrt[3]{x - 1} + 1 = 7'],
  ['2\\left(x - 1\\right)^{\\frac{1}{3}} + 1 = 7', '2\\sqrt[3]{x - 1} + 1 = 7'],
  ['7 = (3x + 1)^{\\frac{1}{2}}', '7 = \\sqrt{3x + 1}'],
];
// Stuck as a root too: the step solver undoes one square, cube, 4th or 5th root of a simple expression.
const NO_ROOT = ['x^{\\frac{2}{3}} = 25', 'x^{\\frac{3}{2}} = 1000', 'x^{-\\frac{1}{2}} = 4', 'x^{\\frac{-1}{2}} = 4', 'x^{\\frac{1}{6}} = 2', 'x^{\\frac{1}{3}} = x', '(x^2 + 1)^{\\frac{1}{2}} = 5', 'x^{\\frac{1}{2}} + x^{\\frac{1}{3}} = 6'];

test('the warning names the equation and the root to write', () => {
  assert.deepEqual(warningsFor(ask('x^{\\frac{1}{3}} = -2')), [
    'Question 3 (stepAlgebra) has a power written as a fraction in its equation, "x^{\\frac{1}{3}} = -2". The step solver has no tool that undoes such a power, so a student can get stuck. Write it as a root instead: "\\sqrt[3]{x} = -2". Then import the lesson again, or add "relationWorkspace": true.',
  ]);
  for (const [equation, root] of ROOTS) assert.equal(fractionPowerProblem(ask(equation))?.root, root, equation);
});

test('each root it offers opens the tool that undoes it, and the power does not', () => {
  const tools = (equation) => relationToolsOffered(ask(equation), parseRelationSource(equation, 'x')).map(({ id }) => id);
  for (const [equation, root] of ROOTS) {
    assert.ok(tools(root).includes('raisePower'), root);
    assert.deepEqual(tools(equation), [], equation);
  }
});

test('where a root would be stuck too, it says to ask another way', () => {
  for (const equation of NO_ROOT) {
    const [warning] = warningsFor(ask(equation));
    assert.match(warning || '', /Writing it as a root would not help with this one\. Ask it another way, such as with an answer box\.$/, equation);
  }
});

test('nothing is said where no student is stuck on a fraction power', () => {
  for (const question of [
    ask('\\sqrt[3]{x} = -2', { relationWorkspace: true }),
    ask('x^2 = 25'), ask('x^{2} = 25'), ask('x^{\\frac{4}{2}} = 25'), ask('x^{2.0} = 25'),
    ask('x^1/3 = 2'), // (x^1)/3
    ask('\\frac{1}{3}x + 2 = 7'),
    ask('8^{\\frac{1}{3}} + x = 7'), // a number, which the student simplifies
    ask('2^{\\frac{x}{3}} = 8'), // the letter is in the power
    ask('x^{\\frac{1}{2}} - x^{\\frac{1}{2}} + x = 4'), // it cancels
    ask('x^{\\frac{1}{2}} < 5'), ask('x^{1/2} <= 5'), ask('x^{\\frac{1}{2}} \\le 5'), ask('|x^{\\frac{1}{2}}| = 5'),
    ask('x^{\\frac{1}{{{n}}}} = 5'),
    ask('V = s^{\\frac{3}{2}}', { solveFor: 's' }), ask('s^{\\frac{3}{2}} = V', { solveFor: 's' }), // a formula
    ask('x^{\\frac{1}{2}} = 5', { targetForm: 'slopeIntercept' }),
    ask('x^{\\frac{1}{2}} = 5', { questionFamily: { id: 'any' } }),
    { type: 'multiAnswer', prompt: 'Solve $x^{\\frac{1}{3}} = -2$.', equationLatex: 'x^{\\frac{1}{3}} = -2', answerFields: [{ id: 'a', label: 'x', answer: '-8' }] },
  ]) assert.deepEqual(warningsFor(question), [], JSON.stringify(question));
  // A generated question's own equation is not known here.
  assert.equal(fractionPowerProblem(ask('x^{\\frac{1}{2}} = 5', { questionFamily: { id: 'any' } })), null);
  assert.equal(fractionPowerProblem(ask('x^{\\frac{1}{2}} = 5', { generator: { id: 'any' } })), null);
});

test('a teacher\'s import is warned once and still imports; written as the root, it opens where it can be finished', () => {
  const base = JSON.parse(readFileSync(new URL('../../teacher-import-jsons/algebra1-module3/T1_L1_Solving_Linear_Equations.json', import.meta.url), 'utf8'));
  const practice = base.sections.find((section) => section.role === 'practice');
  base.sections = [practice];
  const lesson = (equation) => {
    practice.questions = [{
      questionId: 'typed-power', standard: 'A.5A', alignments: [{ framework: 'teks', code: 'A.5A', role: 'primary' }], dok: 2, difficultyBand: 2,
      studentActions: ['solveStepByStep'], prompt: `Solve $${equation}$.`, equation,
    }];
    const { model, questions } = compileTeacherImport(JSON.stringify(base));
    return { model, question: questions[0], said: model.warnings.filter((warning) => /power written as a fraction/.test(warning)) };
  };
  const power = lesson('x^{\\frac{1}{3}} = -2');
  assert.equal(power.model.isValid, true, power.model.errors.join('\n'));
  assert.equal(power.said.length, 1);
  const root = lesson('\\sqrt[3]{x} = -2');
  assert.deepEqual([root.model.isValid, root.said, root.question.relationWorkspace], [true, [], true]);
});
