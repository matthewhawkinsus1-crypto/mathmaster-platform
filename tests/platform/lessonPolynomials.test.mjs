// THE POLYNOMIAL WORKSHOP UNDER THE ANSWER CHECK (slice A5, part 9, of docs/plans/2026-12-22-built-in-ai-design.md.)
//
// The workshop has no answer key: it works from the numbers it holds, and the student reads a sentence. "Checked" must mean that the
// two are one problem, that the tool has a box for all that is asked, and that the marking takes the answer.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { checkQuestionAnswer } from '../../functions/shared/lessonAnswerCheck.mjs';
import { workshopProblem } from '../../functions/shared/lessonPolynomials.mjs';

const check = (question) => checkQuestionAnswer({ type: 'polynomialWorkshop', ...question });
const long = (prompt, dividend, divisor, more) => check({ mode: 'longDivision', prompt, dividend, divisor, ...more });
const short = (prompt, dividend, divisor, more) => check({ mode: 'syntheticDivision', prompt, dividend, divisor, ...more });
const table = (prompt, dividend, candidateRoot, ask, more) => check({ mode: 'synthetic', prompt, dividend, candidateRoot, ...(ask ? { ask } : {}), ...more });
const adds = (prompt, operation, firstPolynomial, secondPolynomial, more) => check({ mode: 'addSubtract', prompt, operation, firstPolynomial, secondPolynomial, ...more });
const multiplies = (prompt, leftFactor, rightFactor, more) => check({ mode: 'multiplyArea', prompt, leftFactor, rightFactor, ...more });
const factors = (prompt, coefficients, more) => check({ mode: 'factorQuadratic', prompt, coefficients, ...more });
const summary = (answerSummary) => ({ solutionReview: { answerSummary } });

const isChecked = (row, answer) => { assert.equal(row.status, 'checked', row.reason); if (answer) assert.equal(row.answer, answer); };
const needsALook = (row, reason) => { assert.equal(row.status, 'needsYourLook', row.answer); if (reason) assert.match(row.reason, reason); };
const isRefused = (row, reason) => { assert.equal(row.status, 'couldNotBeUsed', row.reason); if (reason) assert.match(row.reason, reason); };

const SEVEN = ['x^2+7x+10', 'x+2'];
const DIVIDE = 'Find $(x^2+7x+10) \\div (x+2)$.';

test('each kind is worked out, and the marking takes the answer', () => {
  isChecked(adds('Simplify $(5x^2 - 2x + 7) - (2x^2 + 4x - 3)$.', 'subtract', '5x^2-2x+7', '2x^2+4x-3'), '3x² − 6x + 10');
  isChecked(adds('Subtract $x^2+3$ from $5x^2-x$.', 'subtract', '5x^2-x', 'x^2+3'), '4x² − x − 3');
  isChecked(adds('Let $f(x)=x^2+3$ and $g(x)=2x$. Find $(f+g)(x)$ by adding like terms.', 'add', 'x^2+3', '2x'), 'x² + 2x + 3');
  isChecked(adds('Simplify $(x^2+3)-(x^2+3)$.', 'subtract', 'x^2+3', 'x^2+3'), '0');
  isChecked(adds('Simplify $(y^3-xy^2)+(x^2y+x^3)$.', 'add', 'y^3-xy^2', 'x^2y+x^3'), 'x³ + x²y − xy² + y³');
  isChecked(multiplies('Simplify $3x(2x^2 - x + 4)$ with the area model. Fill in every cell, then write the product.', '3x', '2x^2-x+4'), '6x³ − 3x² + 12x');
  isChecked(multiplies('Find $-y(4y^2+2y-3)$.', '-y', '4y^2+2y-3'), '−4y³ − 2y² + 3y');
  isChecked(check({ mode: 'multiplyArea', prompt: 'Multiply $(2x+3)(x-4)$.', leftBinomial: [2, 3], rightBinomial: [1, -4] }), '2x² − 5x − 12');
  isChecked(long('Divide $a^2-5a+3$ by $2-a$ using long division.', 'a^2-5a+3', '-a+2'), 'quotient −a + 3, remainder −3');
  isChecked(long('Use long division to find $(x^2+1) \\div (3x-1)$.', 'x^2+1', '3x-1'), 'quotient (1/3)x + 1/9, remainder 10/9');
  isChecked(long('Find $\\frac{y^4-3y^3+2y^2-20}{y^2+y-5}$.', 'y^4-3y^3+2y^2-20', 'y^2+y-5'), 'quotient y² − 4y + 11, remainder −31y + 35');
  isChecked(short('Use synthetic division to find $(4y^3-6y^2+4y-1) \\div (2y-1)$.', '4y^3-6y^2+4y-1', '2y-1'), 'quotient 2y² − 2y + 1, remainder 0');
  isChecked(short('Use synthetic division to find $(4y^2+1) \\div (2y-1)$.', '4y^2+1', '2y-1'), 'quotient 2y + 1, remainder 2');
  isChecked(check({ mode: 'division', prompt: 'Divide $2x^4-x^3-2x-2$ by $x^2-x+2$. There is no $x^2$ term in the dividend.', dividend: [2, -1, 0, -2, -2], divisor: [1, -1, 2] }), 'quotient 2x² + x − 3, remainder −7x + 4');
  isChecked(table('Use synthetic division to find $P(\\frac{1}{2})$ for $P(x)=2x^2+x+1$.', [2, 1, 1], '1/2', ['value']), 'P(1/2) = 2');
  isChecked(check({ mode: 'synthetic', prompt: 'Is $2x-1$ a factor of $2x^2+x-1$? Use synthetic division to find the quotient.', dividend: [2, 1, -1], divisor: [2, -1] }), 'P(1/2) = 0; quotient x + 1; 2x − 1 is a factor');
  isChecked(check({ mode: 'factorZero', prompt: 'If $P(x)=x^3-8$, find $P(3)$. Is $x-3$ a factor?', coefficients: [1, 0, 0, -8], candidateRoot: 3 }), 'P(3) = 19; x − 3 is not a factor');
  isChecked(factors('Factor $x^2 - 2x - 15$. Find two numbers that multiply to $-15$ and add to $-2$.', [1, -2, -15]), '(x + 3)(x − 5)');
  isChecked(factors('Factor $x^2-6x+9$.', [1, -6, 9], summary('(x − 3)²')));
});

test('hundreds of problems made up here: the arithmetic and the marking agree on every one', () => {
  let seed = 11;
  const from = (low, high) => { seed = (seed * 1103515245 + 12345) % 2147483648; return low + Math.floor((seed / 2147483648) * (high - low + 1)); };
  const list = (degree, most = 9) => [from(1, most) * (from(0, 1) ? 1 : -1), ...Array.from({ length: degree }, () => from(-most, most))];
  const written = (values, letter) => values.map((value, index) => [value, values.length - 1 - index]).filter(([value]) => value)
    .map(([value, power], index) => `${index && value > 0 ? '+' : ''}${power && Math.abs(value) === 1 ? (value < 0 ? '-' : '') : value}${power ? letter : ''}${power > 1 ? `^${power}` : ''}`).join('');
  for (let round = 0; round < 80; round += 1) {
    const letter = 'xyatmn'[from(0, 5)];
    const [one, two] = [written(list(from(2, 5)), letter), written(list(from(1, 2), 4), letter)];
    const [linear, numbers, root] = [written(list(1, 5), letter), list(from(2, 5)), from(-6, 6)];
    isChecked(long(`Find $(${one}) \\div (${two})$.`, one, two));
    isChecked(short(`Find $(${one}) \\div (${linear})$.`, one, linear));
    isChecked(adds(`Simplify $(${one}) - (${two})$.`, 'subtract', one, two));
    isChecked(adds(`Simplify $(${one}) + (${two})$.`, 'add', one, two));
    isChecked(multiplies(`Multiply $(${two})(${linear})$.`, two, linear));
    isChecked(table(`Use synthetic division to find $P(${root}/3)$ and the quotient for $P(x) = ${written(numbers, 'x')}$.`, numbers, `${root}/3`));
    isChecked(check({ mode: 'factorZero', prompt: `Find $P(${root})$ for $P(x) = ${written(numbers, 'x')}$.`, coefficients: numbers, candidateRoot: root }));
    const quadratic = [1, root + round - 40, root * (round - 40)];
    isChecked(factors(`Factor $${written(quadratic, 'x')}$.`, quadratic));
  }
});

test('the sentence and the tool are about two problems: a person reads it', () => {
  needsALook(long('Find $(x^2+7x+10) \\div (x-2)$.', ...SEVEN), /could not match that to the problem in the tool/);
  needsALook(long('Find $(x^2+7x+11) \\div (x+2)$.', ...SEVEN), /could not match/);
  needsALook(adds('Simplify $(x^2+3)+(3x)$.', 'add', 'x^2+3', '2x'), /could not match/);
  needsALook(multiplies('Multiply $(x+4)(x-3)$.', 'x+3', 'x-3'), /could not match/);
  needsALook(table('Find $P(2)$ for $P(x)=x^2-5$.', [1, 0, -4], 2), /could not match/);
  needsALook(table('Find $P(2)$ for $P(y)=x^2-4$.', [1, 0, -4], 2), /could not match/);
  needsALook(adds('Let $f(x)=x^2+3$ and $f(x)=2x$. Simplify $(x^2+3)+(2x)$.', 'add', 'x^2+3', '2x'), /could not match/);
  needsALook(long('Divide $x+2$ by $x^2+7x+10$.', ...SEVEN));
  needsALook(long('Use synthetic division to find $(x^2+7x+10) \\div (x+2)$.', ...SEVEN));
  needsALook(short('Use long division to find $(x^2+7x+10) \\div (x+2)$.', ...SEVEN));
  needsALook(adds('Subtract $5x^2-x$ from $x^2+3$.', 'subtract', '5x^2-x', 'x^2+3'));
  needsALook(adds('Simplify $(5x^2-x)+(x^2+3)$.', 'subtract', '5x^2-x', 'x^2+3'));
  needsALook(adds('Let $f(x)=x^2+3$ and $g(x)=2x$. Find $(g-f)(x)$.', 'subtract', 'x^2+3', '2x'));
  needsALook(multiplies('Multiply $(2x+2)(x+3)$.', 'x+1', '2x+6'), /could not match/);
  needsALook(table('Use synthetic division to find $P(3)$ for $P(x)=x^2-4$.', [1, 0, -4], 2));
  needsALook(table('Use synthetic division to find $Q(2)$ for $P(x)=x^2-4$.', [1, 0, -4], 2));
  needsALook(table('Use synthetic division to find $P(2)$ for $P(y)=y^2-4$.', [1, 0, -4], 2));
  needsALook(table('Find $P(2)$ for $P(x)=x^2-4$.', [1, 0, -4], 2, null, { divisor: [1, -3] }), /cannot check this kind/);
  needsALook(factors('Factor $x^2+7x+12$. Find two numbers that multiply to 7 and add to 12.', [1, 7, 12]), /does not fit the problem/);
});

test('the sentence asks for more than the tool has a box for, or says what is not so', () => {
  needsALook(table('Use synthetic division to find $P(2)$ for $P(x)=x^2-4$.', [1, 0, -4], 2, ['factor']), /ask for the value, and the tool has no box/);
  needsALook(table('Is $x-2$ a factor of $x^2-4$?', [1, 0, -4], 2, ['value']), /ask for the factor/);
  needsALook(table('Divide $x^2-4$ by $x-2$.', [1, 0, -4], 2, ['value']), /ask for the quotient/);
  needsALook(table('Show that $x-3$ is a factor of $x^2-4$.', [1, 0, -4], 3), /"show that x − 3 is a factor of x² − 4", and that does not fit/);
  isChecked(table('Show that $x-2$ is a factor of $x^2-4$.', [1, 0, -4], 2));
  needsALook(long(`${DIVIDE} This one has a remainder.`, ...SEVEN), /does not fit/);
  needsALook(long(`${DIVIDE} One power of $x$ is missing.`, ...SEVEN), /does not fit/);
  needsALook(long(`${DIVIDE} Then triple it.`, ...SEVEN), /may ask for something more/);
  needsALook(long('Use long division to find the quotient. The dividend is big.', ...SEVEN));
  needsALook(long('Use long division to find the quotient of $x^2+7x+10$.', ...SEVEN));
  needsALook(long('$x^2+7x+10$ and $x+2$. Use long division to find the remainder of (x+5).', ...SEVEN), /not marked as mathematics/);
  needsALook(long('Find (x^2+7x+10) ÷ (x+2).', ...SEVEN), /could not find the mathematics/);
  needsALook(long('Use long division.', ...SEVEN));
  needsALook(adds('Let $f(x)=x^2+3$ and $g(x)=2x$. Combine like terms.', 'add', 'x^2+3', '2x'), /may ask for something more/);
  needsALook(table('Is $x-2$ a factor?', [1, 0, -4], 2), /do not show the whole problem/);
  needsALook(long('$(x^2+7x+10) \\div (x+2)$', ...SEVEN));
});

test('the sentence must show the problem written out, as the tool does', () => {
  needsALook(factors('Factor $(x+3)(x+4)$.', [1, 7, 12]), /could not match/);
  needsALook(factors('Factor $x^2+3x+4x+12$.', [1, 7, 12]), /could not match/);
  needsALook(long('Find $\\frac{(x+5)(x+2)}{x+2}$.', ...SEVEN), /could not match/);
  needsALook(table('Find $P(2)$ for $P(x)=(x-2)(x+2)$.', [1, 0, -4], 2), /could not match/);
  needsALook(multiplies('Multiply $(x+x+3)(x-3)$.', '2x+3', 'x-3'), /could not match/);
  needsALook(adds('Simplify $(x^2+3)-(2x)$.', 'add', 'x^2+3', '-2x'), /could not match/);
  needsALook(adds('Simplify $(x^2+3)+(2x)$.', 'subtract', 'x^2+3', '2x'), /could not match/);
  needsALook(adds('Simplify $(x^2+3)+(x)^2$.', 'subtract', 'x^2+3', 'x'), /could not match/);
  isChecked(adds('Simplify $(x^2+3)+(-2x)$.', 'add', 'x^2+3', '-2x'));
  // Nor may the tool hold one that is not.
  needsALook(multiplies('Multiply $(3x)(x-3)$.', 'x+2x', 'x-3'), /cannot check this kind/);
  needsALook(long('Find $(x+2) \\div (x^2+7x+10)$.', 'x+2', 'x^2+7x+10'), /cannot check this kind/);
  needsALook(check({ mode: 'division', prompt: 'Find $(x+2) \\div (x^2+7x+10)$.', dividend: [1, 2], divisor: [1, 7, 10] }), /cannot check this kind/);
});

test('a second polynomial is never just added, and a title that turns the problem goes to the teacher', () => {
  const subtract = ['subtract', 'x^2+3', '2x'];
  isChecked(adds('Simplify $(x^2+3)-(2x)$. Write the opposite of every term of the second polynomial, then add.', ...subtract));
  needsALook(adds('Simplify $(x^2+3)-(2x)$. Add.', ...subtract));
  needsALook(adds('Simplify $(x^2+3)-(2x)$.', ...subtract, { sectionTitle: 'Opposites' }), /title/);
  isChecked(long(DIVIDE, ...SEVEN, { sectionTitle: 'The Quotient and the Remainder' }));
});

test('an answer written beside it is compared, and one that cannot be read is not passed over', () => {
  isChecked(long(DIVIDE, ...SEVEN, summary('Quotient x + 5, remainder 0')));
  isChecked(long(DIVIDE, ...SEVEN, summary('x + 5')));
  isRefused(long(DIVIDE, ...SEVEN, summary('Quotient x + 4, remainder 0')), /got a different one/);
  isRefused(long(DIVIDE, ...SEVEN, summary('Quotient x + 5, remainder 1')));
  const left = ['Find $(2x^2+3x-4) \\div (x-2)$.', '2x^2+3x-4', 'x-2'];
  isChecked(long(...left, summary('2x + 7 + 10/(x − 2)')));
  isRefused(long(...left, summary('2x + 7 + 9/(x − 2)')));
  needsALook(long(...left, summary('2x + 7')), /could not read/);
  isRefused(table('Is $x-2$ a factor of $x^2-4$?', [1, 0, -4], 2, ['factor'], summary('x − 2 is not a factor')));
  isRefused(table('Find $P(2)$ for $P(x)=x^2-4$.', [1, 0, -4], 2, null, summary('P(2) = 1')));
  needsALook(table('Find $P(2)$ for $P(x)=x^2-4$.', [1, 0, -4], 2, null, summary('P(3) = 5')));
  isRefused(adds('Simplify $(x^2+3)+(2x)$.', 'add', 'x^2+3', '2x', summary('x² + 2x − 3')));
  needsALook(adds('Simplify $(x^2+3)+(2x^2)$.', 'add', 'x^2+3', '2x^2', summary('x² + 2x² + 3')), /could not read/);
  needsALook(multiplies('Multiply $(x+3)(x-3)$.', 'x+3', 'x-3', summary('(x + 3)(x − 3)')));
  isRefused(factors('Factor $x^2+7x+12$.', [1, 7, 12], summary('(x + 2)(x + 6)')));
  isRefused(factors('Factor $x^2+7x+12$.', [1, 7, 12], summary('2 and 6')));
  needsALook(factors('Factor $x^2+7x+12$.', [1, 7, 12], summary('x² + 7x + 12')));
});

test('a hint or a worked step that is not so goes to the teacher, and a worked example is held against its own problem', () => {
  for (const hint of ['The quotient is x + 4.', 'The remainder is 3.', 'The answer is $x+4$.', 'The quotient is x + 5 + 1/(x + 2).', 'The quotient will be $x+4$.', 'The remainder equals 3.', 'Remainder = 3', 'Remainder: 3', 'The quotient comes out to x + 4.', 'Quotient x + 4', 'The remainder of the division is 3.', 'So x + 2 is not a factor.', '5(x + 2) = 5x + 7']) needsALook(long(DIVIDE, ...SEVEN, { hints: [hint] }), /hint or a worked step/);
  for (const hint of ['The quotient is x + 5.', 'The answer is $x+5$.', 'Remainder = 0', 'When the remainder is 3, x + 2 is no factor.', 'The remainder is a number.', 'Is x + 2 a factor?', 'Decide whether x + 2 is a factor.', 'x + 3 is not a factor.', 'y + 5 is not a factor.', '5(x + 2) = 5x + 10']) isChecked(long(DIVIDE, ...SEVEN, { hints: [hint] }));
  const example = (instruction) => ({ guidedNotes: { steps: [{ title: 'Worked example', instruction }] } });
  isChecked(long(DIVIDE, ...SEVEN, example('Divide (x² + 6x + 8) ÷ (x + 2). → Quotient x + 4, remainder 0')));
  needsALook(long(DIVIDE, ...SEVEN, example('Divide (x² + 6x + 8) ÷ (x + 2). → Quotient x + 5, remainder 0')));
  const value = ['Find $P(1)$ for $P(x)=x^2-4$.', [1, 0, -4], 1, null];
  isChecked(table(...value, example('For P(x) = x³ + x² − 4x + 1, find P(2). P(2) = 8 + 4 − 8 + 1 = 5 → The remainder of P(x) ÷ (x − 2) is 5')));
  needsALook(table(...value, example('For P(x) = x³ + x² − 4x + 1, find P(2). P(2) = 6')));
  needsALook(adds('Simplify $(x^2+3)+(2x)$.', 'add', 'x^2+3', '2x', { hints: ['The sum is x² + 2x + 4.'] }));
  needsALook(adds('Simplify $(x^2+3)+(2x)$.', 'add', 'x^2+3', '2x', { hints: ['The total is $x^2+2x+4$.'] }));
  needsALook(factors('Factor $x^2+7x+12$.', [1, 7, 12], { hints: ['The numbers are 2 and 6.'] }));
  needsALook(factors('Factor $x^2+7x+12$.', [1, 7, 12], { hints: ['The two numbers you need are 2 and 6.'] }));
  needsALook(factors('Factor $x^2+7x+12$.', [1, 7, 12], { hints: ['The answer is (x + 2)(x + 6).'] }));
  isChecked(factors('Factor $x^2+7x+12$.', [1, 7, 12], { hints: ['The two numbers you need are 4 and 3.', 'The answer is (x + 4)(x + 3).'] }));
});

test('what the tool cannot do is said', () => {
  isRefused(factors('Factor $x^2+x+1$.', [1, 1, 1]), /No two whole numbers/);
  isRefused(factors('Factor $x^2+3x+1$.', [1, 3, 1]), /No two whole numbers/);
  needsALook(factors('Factor $2x^2+5x+3$.', [2, 5, 3]), /cannot check this kind/);
  // Its coefficient boxes skip a fraction, so 3/2 is marked wrong and 1.5 right.
  needsALook(check({ mode: 'division', prompt: 'Divide $3x^2+x+1$ by $2x+1$.', dividend: [3, 1, 1], divisor: [2, 1] }), /marks 3\/2 wrong and 1\.5 right/);
  needsALook(long(DIVIDE, ...SEVEN, { targetRoot: 3 }), /targetRoot/);
  // With no numbers of its own the workshop shows its sample, which nobody wrote for this question.
  for (const mode of ['addSubtract', 'multiplyArea', 'longDivision', 'syntheticDivision', 'division', 'synthetic', 'factorZero', 'factorQuadratic', 'graphConnection', 'rationalFeatures', 'constructor', 'toString', undefined]) {
    assert.equal(workshopProblem({ mode }), null, mode);
    needsALook(check({ mode, prompt: 'Factor $x^2-6x+9$.' }));
  }
});

test('it shares no code with the marking', () => {
  const source = readFileSync(new URL('../../functions/shared/lessonPolynomials.mjs', import.meta.url), 'utf8');
  assert.deepEqual([...source.matchAll(/^import .* from '(.*)';$/gm)].map(([, from]) => from), ['./lessonBoxes.mjs']);
});
