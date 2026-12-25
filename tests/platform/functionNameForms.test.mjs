/*
 * ONE FUNCTION, HOWEVER ITS NAME IS WRITTEN (functions/shared/functionNameForms.mjs).
 * The answer box's `\sin x` and `\frac{\ln3}{\ln2}` are the keys sin(x) and
 * ln(3)/ln(2). Read through the assignment grader, the server's grader and My
 * Math Path's server function. Nothing here is right that is not the key's own answer.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { gradeQuestionResponse } from '../../functions/shared/serverGrading/questionResponseGrading.mjs';
import { gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { sameValue } from '../../functions/shared/answerEquivalence.mjs';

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

const NAMES = ['sin', 'cos', 'tan', 'csc', 'sec', 'cot', 'arcsin', 'arccos', 'arctan', 'log', 'ln'];

test('every name the answer box writes, with brackets and without, is the key\'s', async () => {
  for (const name of NAMES) {
    const editor = [`\\${name}\\left(x\\right)`, `\\${name}(x)`, `\\${name} x`, `\\operatorname{${name}}\\left(x\\right)`];
    await all(true, [[`${name}(x)`, ...editor], [`\\${name}(x)`, `${name}(x)`, ...editor], [`${name} x`, ...editor], [`2${name}(3x)+1`, `2\\${name} 3x+1`, `1+2\\${name}\\left(3x\\right)`]]);
  }
  await all(true, [['sqrt(x)', '\\sqrt{x}', '\\sqrt x', '\\sqrt{\\left(x\\right)}'], ['sqrt(sin(x))', '\\sqrt{\\sin x}']]);
});

test('an inverse, a power, a base and an argument are read as they are written', async () => {
  await all(true, [
    ['arcsin(x)', '\\sin^{-1}\\left(x\\right)', '\\sin^{-1}x'],
    ['cos^-1(x)', '\\arccos x', '\\cos^{-1}\\left(x\\right)'],
    ['sin^2(x)', '\\sin^{2}x', '\\left(\\sin x\\right)^{2}', '\\sin^2\\left(x\\right)'],
    ['log_2(x)', '\\log_{2}x', '\\log_2\\left(x\\right)'],
    ['log_2(3x)', '\\log_{2}3x', '\\log_23x'],
    ['log(100)=2', '\\log_{10}100=2', '\\log100=2', '2=\\log100'],
    ['sin(pi/6)', '\\sin\\frac{\\pi}{6}'],
    ['sin(x+1)', '\\sin\\left(1+x\\right)'],
    ['sin(cos(x))', '\\sin\\left(\\cos x\\right)'],
    ['sin(x)cos(x)', '\\sin x\\cos x'],
  ]);
});

test('the bank\'s own keys: ln(3)/ln(2) and the decibel model, as the fraction key builds them', async () => {
  await all(true, [
    ['ln(3)/ln(2)', '\\frac{\\ln3}{\\ln2}', '\\frac{\\ln 3}{\\ln 2}', '\\frac{\\ln\\left(3\\right)}{\\ln\\left(2\\right)}'],
    ['ln(7)=t', '\\ln7=t', 't=\\ln7'],
  ]);
  assert.equal(await verdict('L=10log_10(I/25)', 'L=10\\log_{10}\\frac{I}{25}', 'equation'), true);
});

test('a wrong answer stays wrong', async () => {
  await all(false, [
    ['sin(2x)', '2\\sin x', '2\\sin\\left(x\\right)', '\\sin x', '\\cos 2x', '\\sin 3x'],
    ['sin(x)', '\\cos x', '\\arcsin x', '\\sin^{-1}x', '2\\sin x', '-\\sin x', '\\sin', 'x\\sin', '\\sin -x'],
    ['arcsin(x)', '\\frac{1}{\\sin x}', '\\sin\\left(x\\right)^{-1}', '\\csc x'],
    ['sin^2(x)', '\\sin\\left(x^{2}\\right)', '\\sin 2x'],
    ['sin(x^2)', '\\sin^{2}x'],
    ['cos(x+1)', '\\cos x+1'],
    ['log(2x)', '2\\log x', '\\log2+\\log x'],
    ['log_2(8)', '\\log_{8}2', '\\log28', '\\log8', '\\ln8'],
    ['log(x)', '\\ln x', '\\log_{2}x'],
    ['ln(3)/ln(2)', '\\frac{\\ln2}{\\ln3}', '\\ln\\frac32', '\\ln3-\\ln2'],
    ['ln(x)+ln(y)', '\\ln\\left(x+y\\right)'],
    ['sin(x)cos(y)', '\\sin y\\cos x'],
  ]);
});

test('an argument in doubt is not guessed at: refused, as before', async () => {
  await all(false, [
    ['sin(x^2)', '\\sin x^2'], ['sin(x)^2', '\\sin x^2'],
    ['sin(xy)', '\\sin xy'], ['sin(x)y', '\\sin xy'],
    ['ln(x)/2', '\\ln x/2'], ['ln(x/2)', '\\ln x/2'],
    ['sin(x)*y', '\\sin x\\cdot y'],
  ]);
});

test('an option picked from a list is still compared as it is written', () => {
  assert.equal(sameValue('\\sin^{-1}(x)', 'arcsin(x)', 1e-6, { typed: true }), true);
  assert.equal(sameValue('\\sin^{-1}(x)', 'arcsin(x)', 1e-6), false);
});

test('a box that keeps the key\'s sides keeps them', () => {
  assert.equal(sameValue('t=\\ln7', 'ln(7)=t', 1e-6, { typed: true, sidesAsKeyed: true }), false);
  assert.equal(sameValue('\\ln7=t', 'ln(7)=t', 1e-6, { typed: true, sidesAsKeyed: true }), true);
});

test('a power over a power on a function is refused, whichever it means', async () => {
  await all(false, [['sin(x)^6', '\\sin^2(x)^3'], ['sin^2(x^3)', '\\sin^2(x)^3']]);
});

test('an answer that already has the letter a function is read as', async () => {
  for (const letter of ['q', 'w', 'u', 'v', 'z']) {
    await all(true, [[`sin(x)+${letter}`, `\\sin x+${letter}`, `${letter}+\\sin x`]]);
    await all(false, [[`sin(x)+${letter}`, `2${letter}`, `2\\sin x`, `\\sin ${letter}+x`]]);
    // Read as the same letter, these two would each be right.
    await all(false, [[`sin(x)/${letter}`, `\\frac{${letter}}{\\sin x}`], ['ln(x)-ln(x)', `\\ln x-${letter}`]]);
  }
});
