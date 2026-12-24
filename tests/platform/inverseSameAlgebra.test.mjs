/*
 * INVERSE-SAME-ALGEBRA: an answer that is the key's inverse function is right
 * however its rule is written, on the device, the server and a Math Path, and
 * nothing else is.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { sameInverseFunctionEquation } from '../../functions/shared/answerEquivalence.mjs';
import { matchesFieldAnswer } from '../../functions/shared/answerUtils.mjs';
import { gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';

const { gradeResponse } = createRequire(import.meta.url)('../../functions/lib/mathPath.js');
const marked = async (key, typed) => {
  const field = { id: 'a', answer: key };
  const device = matchesFieldAnswer(typed, field);
  const server = gradeServerResponse({ question: { type: 'multiAnswer', answerFields: [field] }, response: { kind: 'fields', fields: [{ id: 'a', value: typed }] } });
  const path = await gradeResponse({ fields: [{ id: 'a', expected: key }] }, { responses: { a: typed } });
  assert.deepEqual([server.graded, server.isCorrect, path.isCorrect], [true, device, device], `device, server and Path: ${typed} for ${key}`);
  return device;
};
const HEAD = 'f^{-1}(x)=';

const CASES = [
  ['2/x+1', ['1+2/x', '\\frac{2}{x}+1', '\\frac{x+2}{x}', '(2+x)/x', '1+2x^{-1}'], ['2/x-1', '2/(x+1)', '\\frac{2}{x+1}', '1-2/x', '1+x/2', '2/x', '1+4/x', '1.0001+2/x']],
  ['(x-3)^2-3', ['x^2-6x+6', '-3+(x-3)^2', '(3-x)^2-3', 'x(x-6)+6'], ['x^2-6x+9', 'x^2+6x+6', 'x^2-6x-6', '(x-3)^2', '(x+3)^2-3', 'x^2-3', 'x^2-6x+6.0000001']],
  ['\\frac{3x+1}{x-2}', ['\\frac{1+3x}{x-2}', '3+\\frac{7}{x-2}', '\\frac{-3x-1}{2-x}'], ['\\frac{3x+1}{2-x}', '\\frac{3x-1}{x-2}', '\\frac{x-2}{3x+1}', '3+\\frac{1}{x-2}']],
  ['\\sqrt{x+3}+2', ['2+\\sqrt{x+3}', '√(x+3)+2', '(x+3)^{1/2}+2'], ['\\sqrt{x+5}', '-\\sqrt{x+3}+2', '\\sqrt{x+3}-2', '\\sqrt{x}+3+2']],
  ['\\sqrt[3]{x-1}', ['(x-1)^{1/3}', '\\sqrt[3]{-1+x}'], ['\\sqrt{x-1}', '\\sqrt[3]{x}-1', '\\sqrt[3]{x+1}']],
  ['\\frac{x-3}{2}', ['x/2-3/2', '0.5x-1.5'], ['x-3/2', '\\frac{x+3}{2}', '\\frac{2}{x-3}']],
];

test('an equal inverse is right, and a near miss is wrong', async () => {
  for (const [rule, right, wrong] of CASES) {
    for (const typed of [rule, ...right]) assert.equal(await marked(HEAD + rule, HEAD + typed), true, `${typed} for ${rule}`);
    for (const typed of wrong) assert.equal(await marked(HEAD + rule, HEAD + typed), false, `${typed} for ${rule}`);
  }
});

test('the function is still the one the key names, and capitals count for nothing', async () => {
  const key = `${HEAD}2/x+1`;
  assert.equal(await marked(key, 'F^{-1}(X)=1+2/X'), true);
  assert.equal(await marked('r^{-1}(x)=x^2/r', 'r^{-1}(x)=(x*x)/r'), true, 'the function letter may be a quantity too');
  for (const typed of ['g^{-1}(x)=1+2/x', 'f(x)=1+2/x', 'f^{-1}(t)=1+2/t', 'f^{-1}(x)=1+2/t', 'f^{-1}(x)=1+2/x+f-f', 'f^{-1}(x)=', 'f^{-1}(x)=1+2/x=y', 'y=1+2/x']) {
    assert.equal(await marked(key, typed), false, typed);
  }
});

test('the root of a square is not the number, and what cannot be read is refused', async () => {
  assert.equal(await marked(`${HEAD}\\sqrt{x^2}`, `${HEAD}x`), false);
  assert.equal(await marked(`${HEAD}x^2/2x`, `${HEAD}x/2`), false, 'x^2/2x reads two ways');
  assert.equal(await marked(`${HEAD}\\log_2(x)+1`, `${HEAD}\\log_2(2x)`), false, 'logarithms are read as before');
  assert.equal(await marked(`${HEAD}\\log_2(x)+1`, `${HEAD}1+\\log_2(x)`), true);
});

test('a rule that is not an inverse keeps the form it is keyed in', async () => {
  assert.equal(await marked('f(x)=(x-3)^2-3', 'f(x)=x^2-6x+6'), false);
  assert.equal(await marked('y=(x-3)^2-3', 'y=x^2-6x+6'), false);
});

test('a line keeps the rounding it was allowed', () => {
  assert.equal(matchesFieldAnswer(`${HEAD}0.3333333x`, { answer: `${HEAD}x/3` }), true);
  assert.equal(sameInverseFunctionEquation(`${HEAD}0.3333333x`, `${HEAD}x/3`), true);
  assert.equal(sameInverseFunctionEquation(`${HEAD}0.3333333x^2`, `${HEAD}x^2/3`), false, 'a curve gets none here');
  assert.equal(matchesFieldAnswer(`${HEAD}0.33x`, { answer: `${HEAD}x/3` }), false);
});
