/*
 * LITERAL-SAME-ALGEBRA: an answer to solveLiteral that is the same formula as
 * the key is right however it is written, on the device and the server, and
 * nothing else is. Every question goes through the real import.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { gradeLiteralResponse } from '../../functions/shared/ordinaryResponseGrading.mjs';
import { gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { sameLiteralFormula } from '../../functions/shared/literalFormulaEquivalence.mjs';
import { parseAssignmentBlueprintText } from '../../src/assignmentBlueprint.js';

const imported = (equation, solveFor, answer) => parseAssignmentBlueprintText(JSON.stringify({
  schemaVersion: 5, assignment: { title: 'P', courseId: 'algebra1' },
  sections: [{ role: 'classwork', title: 'C', questions: [{ prompt: `Solve for ${solveFor}.`, primaryStandard: 'A.12E', studentActions: ['solveLiteral'], equation, solveFor, answer }] }],
})).questions[0];
const marked = (question, typed) => {
  const device = gradeLiteralResponse(question, typed).isCorrect;
  const server = gradeServerResponse({ question, response: { value: typed } });
  assert.deepEqual([server.graded, server.isCorrect], [true, device], `device and server: ${typed}`);
  return device;
};

const CASES = [
  { ask: ['A = l*w', 'w'], keys: ['A/l', 'w = A/l', 'A/l = w'],
    right: ['A/l', 'w = A/l', 'w=A/l', 'A/l = w', 'A÷l', 'A \\div l', '\\frac{A}{l}', 'w=\\frac{A}{l}', 'A*(1/l)', '\\frac{1}{l}A', 'Al^{-1}', '(2A)/(2l)', '-A/(-l)'],
    wrong: ['l/A', '-A/l', 'A-l', 'A*l', 'l = A/w', 'A = lw', 'A/w', '(2A)/l', 'A/(l+w)', '(A+w-w)/l', 'w', 'w = w', 'A/l = A/l', 'w = A/l = 2', 'A/l + h - h', 'w: A/l', 'A/', '3'] },
  { ask: ['F = 9/5*C + 32', 'C'], keys: ['5/9*(F-32)', 'C = 5(F-32)/9', '\\frac{5}{9}(F-32)'],
    right: ['5/9*(F-32)', '5(F-32)/9', '5/9(F-32)', '\\frac{5}{9}(F-32)', '\\frac{5}{9}\\left(F-32\\right)', '\\frac{5(F-32)}{9}', '(5F-160)/9', '(F-32)/(9/5)', 'C = 5/9(F−32)', '10(F-32)/18'],
    wrong: ['5(F+32)/9', '9(F-32)/5', '5F-32/9', '5(F-32)/18', '10(F-32)/9', '0.56(F-32)', '0.5555556(F-32)', '-5(F-32)/9', '5/9(32-F)', 'F = 9/5C+32'] },
  { ask: ['P = 2*l + 2*w', 'w'], keys: ['(P-2l)/2'],
    right: ['P/2-l', '\\frac{P}{2}-l', '\\frac{P-2l}{2}', '-l+P/2', 'w = 0.5P - l'],
    wrong: ['P-l', 'P-2l/2', '(P-2l)', '(2l-P)/2', '\\frac{P-l}{2}', 'P/2+l', '(P-2w)/2'] },
  { ask: ['A = 1/2*h*(b_1+b_2)', 'h'], keys: ['2A/(b_1+b_2)'],
    right: ['\\frac{2A}{b_1+b_2}', '\\frac{2A}{b_{2}+b_{1}}', 'A/(0.5(b_1+b_2))'],
    wrong: ['2A/b_1+b_2', '2A/(b_1+b_1)', '2A/(b_1-b_2)', '2A/(b+b)', 'A/(b_1+b_2)'] },
  { ask: ['A = π*r^2', 'r'], keys: ['sqrt(A/π)'],
    right: ['√(A/π)', '\\sqrt{\\frac{A}{\\pi}}', '\\frac{\\sqrt{A}}{\\sqrt{\\pi}}'],
    wrong: ['A/π', '-√(A/π)', '\\sqrt{A}/\\pi', '√(A/3.14)', '√(π/A)'] },
];

test('an equal formula is right against the key written any way, and a near miss is wrong', () => {
  for (const { ask: [equation, solveFor], keys, right, wrong } of CASES) {
    for (const key of keys) {
      const question = imported(equation, solveFor, key);
      for (const typed of right) assert.equal(marked(question, typed), true, `key ${key}: ${typed}`);
      for (const typed of wrong) assert.equal(marked(question, typed), false, `key ${key}: ${typed}`);
    }
  }
});

test('what can be read two ways is not read, in an answer or in a key', () => {
  const question = imported('A = 1/2*b*h', 'h', '2A/b');
  assert.equal(marked(question, 'A/(b/2)'), true);
  for (const typed of ['1/2bA', '4A/2b', '2A/b(1)']) assert.equal(marked(question, typed), false, typed);
  // An author's `A/2l` is never taken for (A/2)l, nor for A/(2l).
  for (const typed of ['A*l/2', '(A/2)*l', 'A/(2l)']) assert.equal(sameLiteralFormula(typed, 'A/2l', 'w'), false, typed);
});

test('letters are letters: a capital is another quantity, and a function name is not a product', () => {
  assert.equal(sameLiteralFormula('R-r+0', 'R-r', 'd'), true);
  assert.equal(sameLiteralFormula('r-R', 'R-r', 'd'), false);
  assert.equal(sameLiteralFormula('R-R', 'R-r', 'd'), false);
  assert.equal(sameLiteralFormula('b*a*s', 'abs', 'd'), false);
  assert.equal(sameLiteralFormula('\\sqrt{x^2}', 'x', 'y'), false, 'the root of a square is not always the number');
  assert.equal(sameLiteralFormula('\\sqrt[3]{x^3}', 'x', 'y'), true);
  // Whichever letter is squared under the root, beside whichever others.
  for (const [typed, key] of [['\\sqrt{a^2c}', 'a\\sqrt{c}'], ['\\sqrt{a^2c}*b', 'ab\\sqrt{c}'], ['a\\sqrt{b^2c}', 'ab\\sqrt{c}'], ['a*b*\\sqrt{c^2}', 'abc']]) {
    assert.equal(sameLiteralFormula(typed, key, 'y'), false, `${typed} for ${key}`);
  }
  assert.equal(sameLiteralFormula('x/(x-x)', 'x', 'y'), false);
});

test('an unfinished, unreadable or never-defined formula is not the same as anything', () => {
  const refused = [
    ['l*w', 'w*l', 'w'], ['w = l*w', 'l*w', 'w'], // the letter solved for is still there
    ['A/l*h^0', 'A/l', 'w'], // a letter the key does not have, even to no effect
    ['A/l)', 'A/l', 'w'], ['A/l = 2 = w', 'A/l', 'w'], ['x^2^3', 'x^6', 'y'], ['A/5 5', 'A*5/5', 'w'],
    ['\\sqrt{-x^2-1}', '\\sqrt{-x^2-2}', 'y'], // no value anywhere
    ['\\sqrt{x-4}^2', 'x-4', 'y'], // no value where the key has one
  ];
  for (const [typed, key, letter] of refused) assert.equal(sameLiteralFormula(typed, key, letter), false, `${typed} for ${key}`);
});

test('a key that is a number, and a question that names no letter, are marked as before', () => {
  const number = { type: 'literal', acceptedAnswers: ['3'], solveFor: 'x' };
  assert.deepEqual(['3', 'x=3', '2+1', '3=x', '4', '3y'].map((typed) => marked(number, typed)), [true, true, true, false, false, false]);
  const unnamed = { type: 'literal', acceptedAnswers: ['A/l'] };
  assert.deepEqual(['A/l', 'A÷l'].map((typed) => marked(unnamed, typed)), [true, false]);
  assert.equal(sameLiteralFormula('x'.repeat(300), 'x', 'y'), false);
});

test('the import keeps a key with two equals signs whole, and the letter as the author typeset it', () => {
  const question = imported('A = l*w', 'w', 'w = A/l = 5');
  assert.deepEqual(question.acceptedAnswers, ['w = A/l = 5'], 'never cut short to one side');
  const typeset = parseAssignmentBlueprintText(JSON.stringify({
    schemaVersion: 5, assignment: { title: 'P', courseId: 'algebra1' },
    sections: [{ role: 'classwork', title: 'C', questions: [{ prompt: 'Solve.', primaryStandard: 'A.12E', studentActions: ['solveLiteral'], equation: 'A = l*w', solveFor: 'w', solveForLatex: '\\mathbf{w}', answer: 'A/l' }] }],
  })).questions[0];
  assert.equal(typeset.solveForLatex, '\\mathbf{w}');
});
