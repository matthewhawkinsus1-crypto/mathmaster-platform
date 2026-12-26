/*
 * THE POLYNOMIAL READER KNOWS A FUNCTION'S NAME (functions/shared/algebraicForm.mjs).
 * `sin(2x)` was read as s·i·n·2x, so `2sin(x)` was right for it. Read through
 * the assignment grader, the server's grader and My Math Path's server function.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { gradeQuestionResponse } from '../../functions/shared/serverGrading/questionResponseGrading.mjs';
import { gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { parsePolynomial, polynomialDegree, samePolynomial } from '../../functions/shared/algebraicForm.mjs';
import { sameEquivalentExpression } from '../../functions/shared/equivalentExpression.mjs';
import { sameFactoredPolynomialExpression } from '../../functions/shared/factoredPolynomialExpressionEquivalence.mjs';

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
const same = (left, right) => samePolynomial(parsePolynomial(left), parsePolynomial(right));

const TRIG = ['sin', 'cos', 'tan', 'csc', 'sec', 'cot'];
const NAMES = [...TRIG, ...TRIG.map((name) => `arc${name}`), 'log', 'ln', 'abs', 'exp'];

for (const name of NAMES) {
  test(`${name}: a number or a letter does not pass through its brackets`, async () => {
    // |2x| is 2|x|, the one function here that lets a positive number out.
    const lets = name === 'abs';
    await all(lets, [[`${name}(2x)`, `2${name}(x)`]]);
    await all(false, [[`${name}(xy)`, `y${name}(x)`], [`${name}(x)`, [...`${name}x`].reverse().join(' ')], [`${name}(2x)`, `-2${name}(-x)+1`]]);
    await all(true, [[`2${name}(x)+1`, `1+2${name}(x)`, `2*${name}(x)+1`], [`x${name}(x)`, `${name}(x)*x`], [`y=2${name}(x)+1`, `y=1+2${name}(x)`]]);
    assert.equal(same(`${name}((x+1)(x+2))`, `(x+1)${name}(x+2)`), false);
    assert.equal(same(`0.5${name}(3x)`, `${name}(x*3)/2`), true);
    assert.equal(sameEquivalentExpression(`2${name}(x)`, `${name}(2x)`), lets);
    assert.equal(sameFactoredPolynomialExpression(`2${name}(x)`, `${name}(2x)`), lets);
    assert.equal(sameFactoredPolynomialExpression(`x*2${name}(3x)`, `2x*${name}(3x)`), true);
  });
}

test('without brackets the argument is the product written next to the name', async () => {
  for (const name of [...TRIG, 'log', 'ln']) {
    await all(false, [[`${name}(2x)`, `2${name}x`, `2${name} x`], [`x${name}(2x)`, `2x${name}x`]]);
    assert.equal(same(`${name}2x`, `${name}(2x)`), true);
    assert.equal(same(`${name}xy`, `${name}(xy)`), true);
    assert.equal(same(`${name}x^2`, `${name}(x^2)`), true);
    assert.equal(same(`${name}x^2`, `${name}(x)^2`), false);
    assert.equal(same(`${name}x/2`, `0.5${name}(x)`), true);
    assert.equal(same(`${name}x${name}y`, `${name}(y)${name}(x)`), true);
  }
});

test('powers, inverses, signs and zero', () => {
  assert.equal(same('sin^2(x)', 'sin(x)^2'), true);
  assert.equal(same('sin^2(x)', 'sin(x^2)'), false);
  assert.equal(same('sin^2x', 'sin(x)^2'), true);
  assert.equal(same('sin^-1(x)', 'arcsin(x)'), true);
  assert.equal(parsePolynomial('sin^12x'), null, 'sin^12 x, or sin^1 of 2x');
  assert.equal(parsePolynomial('ln^-1(x)'), null);
  for (const odd of ['sin', 'tan', 'csc', 'cot', 'arcsin', 'arctan', 'arccsc']) assert.equal(same(`${odd}(-x)`, `-${odd}(x)`), true, odd);
  for (const other of ['cos', 'sec', 'arccos', 'log', 'ln', 'exp', 'abs']) assert.equal(same(`${other}(-x)`, `-${other}(x)`), false, other);
  assert.equal(same('abs(-2x)', '-2abs(x)'), false);
  assert.equal(same('abs(2x-6)', '2abs(x-3)'), true);
  assert.equal(same('sin(0)', '0'), true);
  assert.equal(same('cos(0)', '0'), false);
  assert.equal(same('exp(0)', '0'), false);
  assert.equal(same('sin(sin(2x))', 'sin(2sin(x))'), false);
  assert.equal(same('sin(sin(x)+1)', 'sin(1+sin(x))'), true);
});

test('one function is not another, and a lone one is a factored answer, as it was', () => {
  for (const [index, name] of NAMES.entries()) assert.equal(same(`${name}(x)`, `${NAMES[(index + 1) % NAMES.length]}(x)`), false, name);
  assert.equal(sameFactoredPolynomialExpression('sin(x)', 'sin(x)'), true);
});

test('letters side by side, and words, are read as they were', async () => {
  const letters = (text) => JSON.stringify([...parsePolynomial(text)]);
  assert.equal(letters('xy'), '[["xy",1]]');
  assert.equal(letters('2ab'), '[["ab",2]]');
  assert.equal(letters('4ba^2'), '[["a^2b",4]]');
  assert.equal(letters('2ln'), '[["ln",2]]');
  assert.equal(letters('tan'), '[["ant",1]]');
  assert.equal(letters('f(x)'), '[["fx",1]]');
  assert.equal(letters('sinh(x)'), '[["hinsx",1]]', 'a name the list does not hold');
  await all(true, [['fee cost', 'cost fee'], ['5cost', 'cost*5'], ['2xy+3ab', '3ba+2yx'], ['x^2y', 'yx^2']]);
});

test('sqrt and cbrt, which only reach the reader with a bracket inside', async () => {
  for (const name of ['sqrt', 'cbrt']) {
    await all(false, [[`${name}((x+1)(x+2))`, `(x+1)${name}((x+2)(1))`], [`${name}(2(x+1))`, `2${name}((x+1)(1))`]]);
    await all(true, [[`2${name}((x+1)(x+2))+1`, `1+2${name}((x+1)(x+2))`]]);
    assert.equal(same(`${name}(2(x+1))`, `2${name}((x+1)1)`), false);
    assert.equal(same(`3${name}(2(x+1))`, `${name}(2(1+x))*3`), true);
  }
});

test('no equation with a function in it is a line', () => {
  assert.equal(polynomialDegree(parsePolynomial('2sin(x)+1')) > 1, true);
  assert.equal(polynomialDegree(parsePolynomial('ln(5)')) > 1, true);
});

/* Five faults the audit planted in the reader that no test above saw. Each would have changed marks. */
test('a letter\'s power counts in the factored form, one factor a power', () => {
  for (const [left, right] of [['x(x+1)', 'x^2(x+1)'], ['2x', '2x^3'], ['(x)(x+1)', '(x^2)(x+1)'], ['x(x+1)', '(x^2)(x+1)'], ['2x', '2(x^3)'], ['sin(x)(x+1)', 'sin^2(x)(x+1)'], ['xsin(x)', 'x^2sin(x)'], ['sin(x)(x+1)', 'sin(x)^2(x+1)']]) {
    assert.equal(sameFactoredPolynomialExpression(left, right), false, `${left} for ${right}`);
    assert.equal(sameFactoredPolynomialExpression(right, left), false, `${right} for ${left}`);
  }
  assert.equal(sameFactoredPolynomialExpression('x*x(x+1)', 'x^2(1+x)'), true);
  assert.equal(sameFactoredPolynomialExpression('2x*x^2', '2x^3'), true);
});

test('a function inside a function, times something, is still two factors', () => {
  for (const [left, right] of [['ysin(cos(x))', 'sin(cos(x))y'], ['ln(sin(cos(x)))*z*y', 'y*z*ln(sin(cos(x)))'], ['cos(x)sin(ln(x))', 'sin(ln(x))cos(x)']]) {
    assert.equal(same(left, right), true, `${left} for ${right}`);
    assert.equal(sameFactoredPolynomialExpression(left, right), true, `${left} for ${right}, factored`);
  }
  assert.equal(same('y^2sin(cos(x))', 'ysin(cos(x))'), false);
  assert.equal(same('ysin(12cos(x))', 'ysin(21cos(x))'), false);
  assert.equal(same('ysin(cos(x)+12)', 'ysin(cos(x)+21)'), false);
  assert.equal(same('ysin(cos(x))*y', 'y^2sin(cos(x))'), true);
  assert.equal(same('sin(cos(x))sin(cos(x))', 'sin(cos(x))^2'), true);
});

test('close numbers inside a function are two numbers', async () => {
  await all(false, [['sin(2.01x)', 'sin(2.02x)'], ['ln(1.0001x)', 'ln(1.0002x)']]);
  assert.equal(same('sin(1000001x)', 'sin(1000002x)'), false);
  assert.equal(same('sin(x/3)', 'sin(2x/6)'), true);
});

test('ln(0) and log(0) are not 0', async () => {
  await all(false, [['0', 'ln(0)', 'log(0)'], ['x+1', 'x+1+ln(0)']]);
  for (const name of ['ln', 'log', 'arccos', 'sec']) assert.equal(same(`${name}(0)`, '0'), false, name);
});

test('capital letters name the same function', async () => {
  await all(true, [['2sin(x)+1', '2SIN(x)+1', '1+2Sin(x)'], ['ln(x)*3', '3LN(x)']]);
  assert.equal(same('SIN(x)', 'sin(x)'), true);
  assert.equal(same('SIN(2x)', '2sin(x)'), false);
});

/* The audit's finding on the second cut: these were right on main and this reader made them wrong. */
test('capital letters name the same function without brackets too', async () => {
  for (const name of [...TRIG, 'log', 'ln']) {
    const [Name, NAME] = [name[0].toUpperCase() + name.slice(1), name.toUpperCase()];
    await all(true, [[`${name}(x)`, `${Name} x`, `${NAME} x`, `${Name}x`], [`${name}(2x)`, `${Name} 2x`, `${NAME} 2x`], [`y=2${name}(x)`, `y=2 ${Name} x`], [`${name}(A)`, `${name} A`, `${name}A`, `${Name} A`]]);
    await all(false, [[`${name}(2x)`, `2 ${Name} x`, `2${NAME}x`], [`x${name}(2x)`, `2x ${Name} x`]]);
    for (const reader of [sameEquivalentExpression, sameFactoredPolynomialExpression]) {
      for (const typed of [`${name} A`, `${name}A`, `${Name} a`, `${NAME}a`]) assert.equal(reader(typed, `${name}(A)`), true, `${typed} for ${name}(A)`);
      assert.equal(reader(`3x${Name} x${NAME} y`, `3x${name}(x)${name}(y)`), true, `${Name}: two in a row, after a letter`);
      assert.equal(reader(`2${Name} x`, `${name}(2x)`), false);
    }
  }
});

test('exp, abs and a root are read without brackets too, and letters on both sides are still letters', async () => {
  for (const name of ['exp', 'abs']) await all(true, [[`${name}(x)`, `${name} x`, `${name[0].toUpperCase()}${name.slice(1)} x`], [`5${name}(3x)`, `5 ${name} 3x`]]);
  await all(false, [['exp(2x)', '2 exp x'], ['abs(xy)+1', '1+x abs y+1']]);
  await all(true, [['xsqrt(3)', 'x sqrt 3', 'x Sqrt 3'], ['xysin(xy)', 'xy sin xy', 'xy Sin xy'], ['ablog(xy)', 'ab log xy']]);
  await all(false, [['xysin(xy)', 'xy sin x', 'x sin xy']]);
  await all(true, [['xsin(abc)', 'x sin abc'], ['cost fee', 'fee cost'], ['sin(6^2)', 'sin 6^2', 'sin 36']]);
  assert.equal(same('sin 6^2', 'sin(6)^2'), false);
  // A bracket after a name with no brackets multiplies it. Only the two opt-in readers take this, as before.
  for (const reader of [sameEquivalentExpression, sameFactoredPolynomialExpression]) {
    for (const typed of ['cos x(2x+1)', '(2x+1) cos x', 'Cos x (1+2x)']) assert.equal(reader(typed, 'cos(x)(2x+1)'), true, typed);
    for (const typed of ['2cos x(x+1)', 'cos x(2x+1)']) assert.equal(reader(typed, 'cos(2x)(x+1)'), false, typed);
  }
  // A root after a letter, in a factored answer.
  assert.equal(sameFactoredPolynomialExpression('(x+1)xsqrt(2)', 'xsqrt(2)(1+x)'), true);
  assert.equal(sameFactoredPolynomialExpression('(x+1)xsqrt(3)', 'xsqrt(2)(x+1)'), false);
});
