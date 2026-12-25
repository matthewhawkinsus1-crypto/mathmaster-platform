// THE READER UNDER THE ANSWER CHECK FOR BOXES (slice A5, part 8, of docs/plans/2026-12-22-built-in-ai-design.md.)
//
// functions/shared/lessonBoxes.mjs reads one expression, works it out and compares it with a key. It shares no code with the
// marking. The rule that matters most: what has two readings is not read.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { asTyped, asksToFactor, judge, knowsTheSentences, problemOf, readMath, saidPositive, shownAndNotAsked, unfinished, wrongEquality } from '../../functions/shared/lessonBoxes.mjs';

const value = (source, values = {}) => readMath(source)?.at(values);
const near = (one, other) => assert.ok(Math.abs(one - other) < 1e-9, `${one} and ${other}`);

test('what a teacher types and LaTeX are worked out the same', () => {
  near(value('√63'), Math.sqrt(63));
  near(value('\\sqrt[3]{-54}'), -Math.cbrt(54));
  near(value('⁴√(x⁴)', { x: -3 }), 3);
  near(value('−3²'), -9);
  near(value('(−3)²'), 9);
  near(value('2x³ − |x − 4|', { x: -1 }), -7);
  near(value('\\dfrac{2\\sqrt{3} - \\sqrt{2}}{\\sqrt{3} + \\sqrt{2}}'), 8 - 3 * Math.sqrt(6));
  near(value('(−8)^(2/3)'), 4);
  near(value('3cbrt(2)'), 3 * Math.cbrt(2));
  near(value('1,000 ÷ 8'), 125);
  assert.ok(Number.isNaN(value('√(−4)')));
  assert.ok(Number.isNaN(value('1/(x − 2)', { x: 2 })));
});

test('two readings, a unit, a word or a name for a rule: not read', () => {
  for (const source of ['(−8)^(2/6)', 'x^(2/4)', '1/2x', '3\\frac{1}{2}', '√xy', '√63x', 'x^1/2', '2^3^2', 'y⁵√y', '2 3', '6/3/2', 'a₅', 'f(2)', 'f(x)', '2i', 'e^x', 'log(x)', '5 miles', 'x +', '', '±3', '3 or 4', '{-1, 3}', '(2, 3)', 'x = 4', '3 ≤ x', '50%', '$5.00 each']) {
    assert.equal(readMath(source), null, source);
  }
});

test('the same, the same above zero, close, different, or cannot say', () => {
  const says = (one, other, positive) => judge(readMath(one), readMath(other), positive);
  assert.equal(says('(x + 1)²', 'x^2+2x+1'), 'same');
  assert.equal(says('√(x²)', '|x|'), 'same');
  assert.equal(says('√(x²)', 'x'), 'aboveZero');
  assert.equal(says('√(x²)', 'x', ['x']), 'same');
  assert.equal(says('√(x²y²)', 'xy', ['x']), 'aboveZero');
  assert.equal(says('√((x + 8)²)', 'x+8'), 'aboveZero');
  assert.equal(says('√((x − 100)²)', 'x-100'), 'different');
  assert.equal(says('√10', '3.16'), 'close');
  assert.equal(says('√10', '10'), 'different');
  assert.equal(says('x − 4', '7'), null);
  assert.equal(says('√(−4)', '2'), null);
  assert.equal(says('√2', '1.41421356237309504880'), null);
  // A value at two or three places only is not enough to go by.
  assert.equal(says('√(9 − 4x)√(4x − 7)', '√(9-4x)√(4x-7)'), null);
  assert.equal(says('√(−x²)', '5x'), null);
  assert.equal(says('√2 · 10^13 + 1', '√2 · 10^13'), null);
  assert.equal(says('√2 · √2 − 2', '0'), 'same');
  // The sign changes very near zero, or in a narrow place that no list of numbers is sure to reach.
  for (const [one, other] of [['√((3x − 1)²)', '3x-1'], ['√((100x − 1)²)', '100x-1'], ['√((x − 1/4)²)', 'x-1/4'], ['√((9x² − 1)²)', '9x^2-1'], ['√((x² − 1/9)²)', 'x^2-1/9'], ['√((x² − 0.01)²)', 'x^2-0.01']]) assert.notEqual(says(one, other), 'same', one);
  assert.equal(says('√((100x − 1)²)', '100x-1'), 'different');
  assert.equal(says('√((x − 100)²(x − 101)²)', '(x-100)(x-101)'), null);
  assert.equal(says('√((x − 100)²(x − 101)²)', '|(x-100)(x-101)|'), 'same');
  // A half is a square root, written either way.
  assert.equal(says('((x − 100)²(x − 101)²)^(0.5)', 'x^2-201x+10100'), null);
  assert.equal(says('((x − 100)²(x − 101)²)^(1/2)', 'x^2-201x+10100'), null);
  // With five letters, two of them would always be tried with the same sign.
  assert.equal(says('√(a²b⁴c⁴d⁴f²)', 'ab^2c^2d^2f'), null);
  assert.equal(says('√(a²b²c²d²f²)', 'af|bcd|'), null);
  assert.equal(says('√(a²b⁴c⁴d²)', 'ab^2c^2d'), 'aboveZero');
  assert.equal(says('√((q³ + 5)⁴)', '(q^3+5)^2'), 'same');
  assert.equal(says('9999999x', '9999999x'), null);
  assert.equal(says('|x − 1| + |x − 3|', '|2x-4|'), 'different');
  assert.equal(says('|x − 100| + |x − 300|', '|2x-400|'), 'different');
});

test('finished, or not', () => {
  const left = (source, options) => unfinished(readMath(source), options);
  for (const done of ['3√7', '-6', '7/3', 'x^(2/3)', 'x√(xy)/y^4', '2∛(9y)/(3y)', '6√3-6+9√5', '1/(8a^6)', '|x+8|', '(√3-1)/2', '10x^3-x^2+4x']) assert.equal(left(done), null, done);
  for (const more of ['√8', '√(x³)', '∛16', '⁴√4', '√(1/2)', '6/4', '1/√3', 'x^(-2)', '2^3', '(3x)^2', 'x·x²', '√2·√3', '2x+3x', '4+1', '2(x+1)', '5+(-3)', 'x+(-3)', '2x·(-y)', 'x-(-3)', '2(-3)', 'x/2+x/3', '(1/2)(1/3)', '(√3-1)/2+1', 'x^2/x', '(2x+4)/6', '16^(2/4)', '|2x|', '|-x|', '1.50', '1x', 'x+0', '7/1', '|-3|']) assert.ok(left(more), more);
  const factor = { factor: true };
  for (const done of ['(x-2)(x+3)', '2(x+1)(2x+3)', '(x+6)^2', '3ab^2(1+5a+9b)', '(r+2s)(r+4s^2)', '(2c-g)(4c^2+2cg+g^2)', 'x^2+1']) assert.equal(left(done, factor), null, done);
  for (const more of ['2(x^2-4)', '(2x+2)(x+3)', '(x^2-9)(x+1)', '(x^3-8)(x+1)', 'x(x^2+x)', '(x^2-y^2)(x+y)', 'x^2-9', '(x^4+4)(x+1)', '(x+2)(x+3)·1']) assert.ok(left(more, factor), more);
});

test('what a box asks', () => {
  assert.equal(problemOf('√63 =', '', 3), '√63');
  assert.equal(problemOf('(a) 2⁻³ =', '', 3), '2⁻³');
  assert.equal(problemOf('Coefficients: 2 · 4 =', '', 3), '2 · 4');
  for (const label of ['x =', 'So −k =', 'a = b =', 'The slope', '=']) assert.equal(readMath(problemOf(label, '', 3) ?? ''), null, label);
  assert.equal(problemOf('Simplified', 'Simplify $\\sqrt{63}$. Show your work.', 1), '\\sqrt{63}');
  assert.equal(problemOf('Simplified', 'Simplify $\\sqrt{63}$.', 2), null);
  for (const prompt of ['Simplify $\\sqrt{63}$, then double it.', 'Simplify $\\sqrt{63}$. Then add $5$.', 'Simplify $\\sqrt{63}$ and $\\sqrt{12}$.', 'Which is not equal to $\\sqrt{63}$?', 'Simplify $\\sqrt{63}$. Leave out the coefficient.']) {
    assert.ok(problemOf('Simplified', prompt, 1) === null || !knowsTheSentences(prompt), prompt);
  }
  for (const label of ['Conjugate: 2 + √3 =', 'Reciprocal: 3/4 =', 'Double it: 2 · 3 =']) assert.equal(problemOf(label, '', 3), null, label);
  for (const prompt of ['', 'Write $x$ in vertex form.', 'Find the opposite of $5$.', 'Evaluate $5$ and round.', 'Simplify the reciprocal of $5$.']) assert.equal(knowsTheSentences(prompt), false, prompt);
  assert.equal(asksToFactor('Factor each.', readMath('x² − 9')), true);
  assert.equal(asksToFactor('Factor each.', readMath('√63')), false);
});

test('which letters the words call positive', () => {
  assert.deepEqual(saidPositive('Assume $x$ is positive.', ['x', 'y']), ['x']);
  assert.deepEqual(saidPositive('For $x, y > 0$, simplify.', ['x', 'y']), ['x', 'y']);
  assert.deepEqual(saidPositive('Assume every variable is positive.', ['x', 'y']), ['x', 'y']);
  for (const words of ['Use positive exponents.', 'The variable is not positive.', 'The variable $x$ can be any real number.', 'For $x > 0.5$', '$y \\ne 0$']) assert.deepEqual(saidPositive(words, ['x', 'y']), [], words);
});

test('what the sentence shows and no box works out', () => {
  const boxes = ['√36', '5²'].map(readMath);
  assert.equal(shownAndNotAsked('Evaluate $\\sqrt{36}$ and $5^2$.', boxes), null);
  assert.equal(shownAndNotAsked('Evaluate $\\sqrt{36}$ for $x \\ne 0$.', boxes), null);
  assert.equal(shownAndNotAsked('Evaluate $\\sqrt{64}$.', boxes), '\\sqrt{64}');
  for (const words of ['Evaluate √64.', 'Add 2 + 3.', 'Take 25 away.', 'Double 3x.']) assert.ok(shownAndNotAsked(words, boxes), words);
});

test('a line of work that is not so', () => {
  assert.equal(wrongEquality('6 · 6 = 36, so √36 = 6.'), null);
  assert.equal(wrongEquality('√36 = 18, because it is half.'), '√36 = 18');
  assert.equal(wrongEquality('$\\sqrt{12} = 2\\sqrt{3} = 3\\sqrt{2}$'), '2\\sqrt{3} = 3\\sqrt{2}');
  assert.equal(wrongEquality('x + 3 = 7, so x = 4'), null);
  assert.equal(wrongEquality('√(16x⁴y¹¹) = 4x²y⁵√y'), null);
});

test('the expression as a student types it is read as the same expression', () => {
  for (const source of ['3√(12x³)', '(2x³ − 3x²) ÷ (x − 3)', '−3²', '|x − 4|', '⁵√(x²) − (x + 1)²']) {
    const read = readMath(source);
    assert.equal(judge(read, readMath(asTyped(read))), 'same', asTyped(read));
  }
});

test('it shares no code with the marking', () => {
  assert.doesNotMatch(readFileSync(new URL('../../functions/shared/lessonBoxes.mjs', import.meta.url), 'utf8'), /^\s*import\b|\bimport\(/m);
});
