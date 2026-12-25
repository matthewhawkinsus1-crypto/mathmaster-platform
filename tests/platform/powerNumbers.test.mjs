// One number, however it is written, in an answer with a power (polish row 573):
// `(.5)^t` was refused for `(0.5)^t`. Read through the assignment grader, the
// server's grader and My Math Path's server function.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { gradeQuestionResponse } from '../../functions/shared/serverGrading/questionResponseGrading.mjs';
import { gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { numbersOfPowers } from '../../functions/shared/powerNumbers.mjs';

const { gradeResponse } = createRequire(import.meta.url)('../../functions/lib/mathPath.js');

const verdict = async (key, typed, type = 'expression') => {
  const question = { type: 'multiAnswer', prompt: 'p', answerFields: [{ id: 'a', label: 'a', type, answer: key, acceptedAnswers: [key] }] };
  const response = { kind: 'fields', type: 'multiAnswer', value: '', fields: [{ id: 'a', value: typed, isComplete: true }] };
  const browser = gradeQuestionResponse({ question, response });
  const server = gradeServerResponse({ question, response });
  const path = await gradeResponse({ fields: [{ id: 'a', type, inputProfile: type, expected: key, accepted: [key] }] }, { responses: { a: typed } });
  assert.equal(browser.graded, true);
  assert.deepEqual([server.isCorrect, path.isCorrect], [browser.isCorrect, browser.isCorrect], `${typed} for ${key}: every surface agrees`);
  return browser.isCorrect;
};
const all = async (expected, rows) => { for (const [key, ...typed] of rows) for (const answer of typed) assert.equal(await verdict(key, answer), expected, `${answer} for ${key}`); };

test('a base written another way is the same number', async () => {
  await all(true, [
    ['(0.5)^t', '(.5)^t', '.5^t', '0.5^t', '(0.50)^t', '(50/100)^t', '(1/2)^t', '\\left(\\frac{1}{2}\\right)^{t}', '\\left(\\frac12\\right)^t', '\\left(.5\\right)^{t}'],
    ['80(0.5)^t', '80(.5)^t', '80*.5^t', '80(1/2)^t', '80\\cdot0.5^{t}', '80\\left(\\frac{1}{2}\\right)^{t}'],
    ['y=80(0.5)^t', 'y=80(.5)^t', 'y=80\\left(\\frac{1}{2}\\right)^t'],
    ['(1/2)^t', '(0.5)^t', '.5^t', '(2/4)^t'],
    ['1.5^n', '(3/2)^n', '(6/4)^n', '1.50^n'],
    ['2^t', '(4/2)^t', '(2.0)^t'],
    ['(-0.5)^n', '(-.5)^n', '(-1/2)^n'],
    ['(-2)^n', '(-4/2)^n'],
    ['(0.5)^(t/2)', '(.5)^{\\frac{t}{2}}', '(1/2)^(t/2)'],
    ['5+80(0.5)^t', '80(.5)^t+5'],
  ]);
});

test('a decimal in the power, or beside it, and the opposite of a letter', async () => {
  await all(true, [
    ['e^(0.5t)', 'e^(.5t)', 'e^{.50t}'],
    ['x^0.5', 'x^.5', 'x^{.5}'],
    ['0.5e^t', '.5e^t', '0.50e^{t}'],
    ['e^(-t)', 'e^{-t}'],
    ['3e^(-x)+1', '3e^{-x}+1', '1+3e^{-x}'],
    ['2^{-n}', '2^(-n)', '2^\\left(-n\\right)'],
  ]);
});

test('another number, letter, sign or form is still refused', async () => {
  await all(false, [
    ['(0.5)^t', '(.05)^t', '(5)^t', '(2/1)^t', '(0.5)^x', '(5/10)t', '(1/5)^t', '-(.5)^t', '(-.5)^t', '(.5)^{-t}', '(.5)^{2t}'],
    ['(1/3)^t', '(0.33)^t', '(0.333333)^t'],
    ['(-0.5)^n', '-.5^n', '-(1/2)^n', '(0.5)^n'],
    ['(-4/2)^n', '-2^n', '2^n'],
    ['80(0.5)^t', '40^t', '80^t(.5)', '(80/2)^t'],
    ['(1.05)^t', '(1+.05)^t'],
    ['e^(-t)', 'e^t', 'e^{-x}', '-e^t'],
    // The owner kept the drawn reading, e to the -t/2 (GR04).
    ['e^(-t)/2', 'e^{-t}/2'], ['e^{-t}/2', 'e^(-t)/2', 'e^\\left(-t\\right) /2'],
    ['x^0.5', 'x^5', 'x^.05'],
  ]);
});

test('what is rewritten, and what is left as it came', () => {
  for (const text of ['Lesson 1.10', '.5x+2', '(1/2)', '3.0', '', '1.10']) assert.equal(numbersOfPowers(text), text);
  assert.equal(numbersOfPowers('x^.50+2.0'), 'x^0.5+2');
  assert.equal(numbersOfPowers('100^t+10.05'), '100^t+10.05');
  assert.equal(numbersOfPowers('(-2/4)^n'), '(-\\frac{1}{2})^n');
  assert.equal(numbersOfPowers('(0.5)^2x'), '(0.5)^2x', 'a number power is worked out by the readers');
  assert.equal(numbersOfPowers('(0.5)^{\\frac{1}{2}}'), '(0.5)^{\\frac{1}{2}}', 'a command is no letter');
  assert.equal(numbersOfPowers('0.5^t'), '(\\frac{1}{2})^t');
  assert.equal(numbersOfPowers(numbersOfPowers('(50/100)^t')), numbersOfPowers('(1/2)^t'));
  assert.equal(numbersOfPowers('(1/0)^t'), '(1/0)^t');
  assert.equal(numbersOfPowers('(0.1234567891)^t'), '(0.1234567891)^t', 'too long to trust');
  assert.equal(numbersOfPowers(undefined), '');
});

test('the question\'s own rules still hold on the second reading', async () => {
  const { sameValue } = await import('../../functions/shared/answerEquivalence.mjs');
  const kept = { typed: true, sidesAsKeyed: true };
  assert.equal(sameValue('y=.5^t', 'y=(0.5)^t', 1e-6, kept), true);
  assert.equal(sameValue('.5^t=y', 'y=(0.5)^t', 1e-6, { typed: true }), true);
  assert.equal(sameValue('.5^t=y', 'y=(0.5)^t', 1e-6, kept), false, 'a field that keeps the key\'s sides');
  const swapped = ['15\\ge|(.5)^t|', '|(0.5)^t|\\le15', 1e-6];
  assert.equal(sameValue(...swapped, { typed: true }), true);
  assert.equal(sameValue(...swapped, { typed: true, swappedAbsoluteInequality: true }), false);
});
