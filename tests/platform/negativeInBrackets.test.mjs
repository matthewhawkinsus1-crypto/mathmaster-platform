// Brackets round a negative number: `-2^n` was right for `(-2)^n`, and `x-5` for
// `x(-5)`. Read through the assignment grader, the server's grader and My Math
// Path's server function.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { gradeQuestionResponse } from '../../functions/shared/serverGrading/questionResponseGrading.mjs';
import { gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';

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

test('a negative number under a power keeps its brackets', async () => {
  await all(false, [
    ['(-2)^n', '-2^n', '-2^{n}'],
    ['-2^n', '(-2)^n'],
    ['(-2)^2', '-2^2', '-2^{2}', '-4'],
    ['(-2)^12', '-2^{12}'],
    ['3(-2)^n', '3*-2^n', '3-2^n'],
    ['5+(-2)^n', '5-2^n'],
    ['y=(-3)^x', 'y=-3^x'],
    ['(-0.5)^t', '-.5^t'],
  ]);
  await all(true, [
    ['(-2)^n', '\\left(-2\\right)^{n}', '(-2)^{n}'],
    ['3*(-2)^(n-1)', '3(-2)^{n-1}', '3\\left(-2\\right)^{n-1}', '3\\cdot(-2)^{n-1}'],
    ['3(2)^n', '3*2^n', '3\\cdot2^{n}'],
    ['(-2)^2', '4'],
  ]);
});

test('an odd whole power is the same without them', async () => {
  await all(true, [['(-2)^3', '-2^3', '-8'], ['x+(-2)^3', 'x-2^3', 'x-2^{3}', 'x-2^(3)'], ['y+(-2)^13', 'y-2^{13}'], ['x-2^3', 'x+(-2)^{3}', 'x+(-2)^(3)']]);
  await all(false, [['x+(-2)^3.2', 'x-2^3.2'], ['x+(-2)^{32}', 'x-2^{32}']]);
});

test('a negative number in brackets after a factor is multiplied', async () => {
  await all(false, [
    ['x(-5)', 'x-5'], ['x-5', 'x(-5)'], ['3(-5)', '3-5'], ['3x-5', '3x(-5)'], ['xy(-5)', 'xy-5'],
    ['(x+1)(-5)', '(x+1)-5'], ['x^2(-4)', 'x^2-4'], ['\\sqrt{2}(-3)', '\\sqrt{2}-3'], ['pi(-2)', 'pi-2'],
    ['x(-2)^3', 'x-2^3'], ['y=x(-5)', 'y=x-5'],
  ]);
  await all(true, [
    ['x(-5)', '-5x', 'x*(-5)', 'x\\cdot(-5)', 'x\\left(-5\\right)'],
    ['3(-5)', '-15', '3\\cdot(-5)', '3*-5'],
    ['(x+1)(-5)', '(x+1)*(-5)'],
    // …and it still changes places with the other terms and factors.
    ['5(x+1)(-5)+y^x', 'y^x+5(x+1)(-5)'], ['x(-5)+y^x', 'y^x+x(-5)', 'y^x+x\\cdot(-5)'],
  ]);
});

test('brackets that only hold a sign still go', async () => {
  await all(true, [
    ['x+(-5)', 'x-5'], ['x-(-5)', 'x+5'], ['x-(5)', 'x-5'], ['x!=(-5)', 'x\\ne-5', 'x\\ne(-5)'],
    ['3*-5+y', 'y+3(-5)', '3\\cdot(-5)+y'], ['x^(-2)', 'x^{-2}'], ['sin(-2)', '\\sin(-2)', 'sin -2'],
    ['x=5 or (-5)', 'x=5 or -5'], ['x=5\\text{ or }(-5)', 'x=5\\text{ or }-5'],
  ]);
});

const bothWays = (pairs) => pairs.flatMap(([a, b]) => [[a, b], [b, a]]);

test('a root round kept brackets is one root, typed or from the editor', async () => {
  await all(true, bothWays([
    ['\\sqrt{(-3)^2+4^2}', 'sqrt((-3)^2+4^2)'],
    ['d=\\sqrt{(-3)^2+4^2}', 'd=sqrt((-3)^2+4^2)'],
    ['\\frac{-(-5)+\\sqrt{(-5)^2-4(2)(-3)}}{2(2)}', '(-(-5)+sqrt((-5)^2-4(2)(-3)))/(2(2))'],
    ['\\sqrt{(-2)^n}', 'sqrt((-2)^n)'], ['\\sqrt{(-2)^n}', '√((-2)^n)'], ['3\\sqrt{(-2)^4}', '3sqrt((-2)^4)'],
    ['\\sqrt[3]{(-2)^n}', 'cbrt((-2)^n)'], ['\\sqrt[3]{(-2)^n}', '∛((-2)^n)'], ['\\sqrt[4]{(-2)^n}', '∜((-2)^n)'], ['\\sqrt{\\sqrt{(-2)^n}+8}', 'sqrt(sqrt((-2)^n)+8)'],
    ['\\sqrt{(-2)^n}\\cdot\\sqrt{x}', 'sqrt((-2)^n)sqrt(x)'],
  ]));
  await all(false, [['\\sqrt{(-2)^n}', 'sqrt(-2^n)'], ['sqrt((-3)^2+x)', '\\sqrt{-3^2+x}'], ['\\sqrt{x(-5)}', 'sqrt(x-5)']]);
});

test('an odd negative power is the same without its brackets, an even one is not', async () => {
  await all(true, bothWays([['(-2)^{-1}', '-2^{-1}'], ['(-2)^{-3}', '-2^{-3}'], ['x+(-2)^(-3)', 'x-2^{-3}']]));
  await all(false, [['(-2)^{-2}', '-2^{-2}'], ['(-2)^{-n}', '-2^{-n}'], ['x+(-2)^{-2}', 'x-2^{-2}']]);
});

test('a word before a negative number is no factor', async () => {
  await all(true, bothWays([['x is -5', 'x is (-5)'], ['3 to -1', '3 to (-1)'], ['x is at -5', 'x is at (-5)'], ['x is -5', 'x is(-5)'], ['3\\text{ to }-1', '3\\text{ to }(-1)']]));
  await all(false, [['x (-5)', 'x -5'], ['ab(-5)', 'ab-5']]);
});

test('kept brackets beside a fraction, a power or bars', async () => {
  await all(true, bothWays([
    ['x+\\frac{(-4)^2n}{5}', 'x+\\frac{(-4)^2\\cdot n}{5}'],
    ['x+\\frac{(-4)^tn}{2}', 'x+\\frac{(-4)^t\\cdot n}{2}'], ['x+\\frac{(-4)^tn}{2}', 'x+((-4)^t*n)/2'],
    ['x+\\frac{(-5)^{n-1}2}{7}', 'x+((-5)^(n-1)2)/7'],
    ['\\frac{5^{n-1}(-12)^2}{t}', '(5^(n-1)(-12)^2)/t'],
    ['x_1(-1)x+x', 'x+x_1(-1)x'], ['-2(-4)^n', '(-4)^n(-2)'], ['5-2(-4)^{n-1}', '5+(-4)^{n-1}(-2)'],
    ['\\left|x\\right|(-5)+y^x', 'abs(x)(-5)+y^x'],
  ]));
  await all(false, [['-2(-4)^n', '(-4)^n-2'], ['2(-4)^n', '(-4)^n(-2)'], ['x_1(-1)x+x', 'x+x_1x'], ['\\left|x\\right|(-5)+y^x', '\\left|x\\right|-5+y^x']]);
});

test('a long minus or a space inside the brackets changes nothing', async () => {
  await all(true, bothWays([
    ['sqrt((−3)^2+4^2)', '\\sqrt{(-3)^2+4^2}'], ['sqrt((−3)^2+4^2)', '\\sqrt{(−3)^2+4^2}'],
    ['\\sqrt{(-3)^2+4^2}', 'sqrt((- 3)^2 + 4^2)'], ['(-2)^n', '( −2 )^n'], ['x(-5)+y^x', 'x( - 5 )+y^x'], ['|x|(-5)+y^x', '|x|(− 5)+y^x'],
    ['y(-2)^{-1}', 'y(−2)^(− 1)'], ['\\frac{-2}{x+1}', '(−2)/(x+1)'], ['x\\sqrt[3]{-7}', 'x*cbrt(− 7)'],
  ]));
  await all(false, [['(−2)^n', '−2^n'], ['(- 2)^n', '-2^n'], ['x(−5)', 'x−5'], ['x−5', 'x(−5)'], ['|x|(− 5)+y^x', '|x|-5+y^x'], ['3|x|(− 5)', '3|x|-5'], ['(-3)^n\\cdot(- 2)', '(-3)^n+(-2)'], ['(-3)^{n-1}', '(-3)^{n\\cdot (− 1)}']]);
});

test("a factor's own minus turns its term's sign", async () => {
  await all(true, bothWays([['5+2x^y', '5-x^y*-2'], ['7+(-4)^n(-3)', '7-3(-4)^n'], ['7+(n-1)(-3)', '7-3(n-1)'], ['5+2(-4)^n', '5-(-4)^n(-2)']]));
  await all(false, [['5-2x', '5-x*-2'], ['5+2x', '5+x*-2'], ['5-2(-4)^n', '5-(-4)^n(-2)'], ['5+2(-4)^n', '5+(-4)^n(-2)']]);
});
