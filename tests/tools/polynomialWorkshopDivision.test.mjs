import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import polynomialGrader from '../../functions/shared/serverGrading/tools/polynomialWorkshop.mjs';
import declaration from '../../functions/shared/serverGrading/declarations/polynomialWorkshop.mjs';
import { resolveToolMode } from '../../functions/shared/serverGrading/toolGraderDefinition.mjs';
import { gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import {
  divisionKeyWork,
  exactPolynomialPlainText,
  longDivisionKey,
  polynomialWorkshopAnswerLines,
  ratioPlainText,
  readWorkingLine,
  syntheticDivisionKey,
} from '../../functions/shared/toolMath/polynomialWorkshop/polynomialMath.mjs';
import { readTypedPolynomial, simplifiedPolynomialProblem } from '../../functions/shared/simplifiedPolynomialForm.mjs';
import { estimateQuestionValue } from '../../functions/shared/questionValue.mjs';
import { gradeToolCheck } from '../../src/tools/shared/sharedToolGrading.js';
import { validateToolQuestion } from '../../src/tools/toolSchemas.js';
import { buildPolynomialWorkshopReview } from '../../src/tools/shared/reviews/polynomialWorkshopReview.js';
import { compileTeacherImport } from '../../scripts/check-teacher-import.mjs';
import { executableSource, region } from '../platform/helpers/sourceContract.mjs';

/*
 * POLYNOMIAL WORKSHOP: LONG DIVISION AND SYNTHETIC DIVISION (Algebra II
 * Honors, A2.7C).
 *
 * The `division` view asked for the quotient and the remainder as coefficient
 * lists — exactly what a solver prints. These two views ask for the work:
 *
 *   longDivision       each round's quotient term, the product it makes with
 *                      the divisor, and the line left after subtracting it
 *                      (with the next term brought down); then the quotient
 *                      and the remainder.
 *   syntheticDivision  r, the coefficient row (a 0 for every missing power),
 *                      the products row and the bottom row; then the
 *                      quotient — and, for a divisor ax + b with a ≠ 1 (the
 *                      lesson divides through by a first), the remainder over
 *                      the original divisor.
 *
 * Every box is a graded part, in the browser and on the server alike, so a
 * quotient and remainder copied from a solver earn only their own share.
 * Every key here is checked against plain arithmetic: dividend = divisor ×
 * quotient + remainder at several values, never against the module's own
 * reading of itself.
 */

const TYPE = 'polynomialWorkshop';
const long = (dividend, divisor) => ({ type: TYPE, mode: 'longDivision', dividend, divisor });
const synthetic = (dividend, divisor) => ({ type: TYPE, mode: 'syntheticDivision', dividend, divisor });

/** Grade through the browser path and the server path; assert they agree exactly. */
const grade = (question, work) => {
  const browser = gradeToolCheck(polynomialGrader, question, work);
  assert.ok(browser.toolResponse, 'the browser path produces a tool response');
  const server = gradeServerResponse({ question, response: JSON.parse(JSON.stringify(browser.toolResponse)) });
  for (const field of ['graded', 'isCorrect', 'isComplete', 'score']) assert.equal(server[field], browser[field], field);
  assert.deepEqual(server.parts, browser.parts, 'parts');
  return server;
};
const wrongIds = (result) => result.parts.filter((part) => !part.isCorrect).map((part) => part.id);

// Plain arithmetic: "2x^3+6x-5" as a function of its one letter.
const valueAt = (text, x) => Function('v', `return ${String(text)
  .replace(/[−–]/g, '-')
  .replace(/\s+/g, '')
  .replace(/([a-z])\^(\d+)/g, '(v**$2)')
  .replace(/(\d|\))(?=[a-z(])/g, '$1*')
  .replace(/[a-z]/g, 'v')};`)(x);
const POINTS = [-2.5, -1.25, 0.75, 1.5, 3.25];
const divides = (dividend, divisor, quotient, remainder) => POINTS.every((x) => {
  const expected = valueAt(dividend, x);
  const rebuilt = valueAt(divisor, x) * valueAt(quotient, x) + valueAt(remainder, x);
  return Math.abs(expected - rebuilt) <= 1e-9 * Math.max(1, Math.abs(expected));
});

/* ------------------------------------------------------------ the keys */

// Our own lesson's divisions, and two small ones for a fraction and for a missing power, each worked out by hand.
const LONG = [
  ['x^2-3x-28', 'x-7', 'x + 4', '0'],
  ['2x^3+6x-5', 'x+2', '2x² − 4x + 14', '−33'],
  ['-2r^2+11r-9', '-r+4', '2r − 3', '3'],
  ['2y^4-3y^3+3y^2+13y-7', 'y^2-2y+4', '2y² + y − 3', '3y + 5'],
  ['6t^2+7t-8', '3t-1', '2t + 3', '−5'],
  ['4x^2+3x+2', '2x+1', '2x + 1/2', '3/2'],
  ['x^4+3x^2+2', 'x^2+1', 'x² + 2', '0'],
];

test('long division: the quotient and remainder are the ones worked by hand, and divisor × quotient + remainder is the dividend', () => {
  for (const [dividend, divisor, quotient, remainder] of LONG) {
    const key = longDivisionKey(long(dividend, divisor));
    assert.ok(key, `${dividend} ÷ ${divisor} can be drawn`);
    assert.equal(exactPolynomialPlainText(key.quotient, key.letter), quotient, `${dividend} ÷ ${divisor}: quotient`);
    assert.equal(exactPolynomialPlainText(key.remainder, key.letter), remainder, `${dividend} ÷ ${divisor}: remainder`);
    const work = divisionKeyWork(long(dividend, divisor));
    assert.ok(divides(dividend, divisor, work.quotient, work.remainder), `${dividend} = (${divisor})(${work.quotient}) + ${work.remainder}`);
  }
});

test('long division: one round per nonzero quotient term — divide, multiply back, subtract and bring down one term', () => {
  const work = divisionKeyWork(long('2x^3+6x-5', 'x+2'));
  // The lines written with the missing power held: 2x³ + 0x² + 6x − 5.
  assert.deepEqual(work, {
    terms: ['2x^2', '-4x', '14'],
    products: ['2x^3+4x^2', '-4x^2-8x', '14x+28'],
    differences: ['-4x^2+6x', '14x-5', '-33'],
    quotient: '2x^2-4x+14',
    remainder: '-33',
  });
  // A power with nothing left in it adds no round: x⁴ + 3x² + 2 has no x³ to divide.
  assert.equal(longDivisionKey(long('x^4+3x^2+2', 'x^2+1')).rounds.length, 2);
});

const SYNTHETIC = [
  // dividend, divisor, r, coefficient row, bottom row, quotient, remainder over the divisor
  ['2x^3-7x^2-10x+24', 'x-4', '4', '2, −7, −10, 24', '2, 1, −6, 0', '2x² + x − 6', '0'],
  ['5y^2+13y-6', 'y+3', '−3', '5, 13, −6', '5, −2, 0', '5y − 2', '0'],
  ['g^4-12g^2+20', 'g+3', '−3', '1, 0, −12, 0, 20', '1, −3, −3, 9, −7', 'g³ − 3g² − 3g + 9', '−7'],
  // Divide through by the divisor's first coefficient first: 2, then 3.
  ['4k^3+10k^2-14k+4', '2k-1', '1/2', '2, 5, −7, 2', '2, 6, −4, 0', '2k² + 6k − 4', '0'],
  ['9w^3-3w^2+12w+27', '3w+2', '−2/3', '3, −1, 4, 9', '3, −3, 6, 5', '3w² − 3w + 6', '15'],
  // A coefficient that becomes a fraction: (2x² + 5x + 4) ÷ (2x + 1) = x + 2 + 2/(2x + 1).
  ['2x^2+5x+4', '2x+1', '−1/2', '1, 5/2, 2', '1, 2, 1', 'x + 2', '2'],
  // A whole-number r after dividing through: (6x² + 10x + 8) ÷ (2x + 2) = 3x + 2 + 2/(x + 1) = 3x + 2 + 4/(2x + 2).
  ['6x^2+10x+8', '2x+2', '−1', '3, 5, 4', '3, 2, 2', '3x + 2', '4'],
];

test('synthetic division: r, the coefficient row with its zeros, the bottom row, the quotient and the remainder over the divisor', () => {
  for (const [dividend, divisor, r, coefficients, bottom, quotient, remainder] of SYNTHETIC) {
    const key = syntheticDivisionKey(synthetic(dividend, divisor));
    assert.ok(key, `${dividend} ÷ ${divisor} can be drawn`);
    assert.equal(ratioPlainText(key.r), r, `${dividend} ÷ ${divisor}: r`);
    assert.equal(key.coefficients.map(ratioPlainText).join(', '), coefficients, `${dividend} ÷ ${divisor}: coefficients`);
    assert.equal(key.bottom.map(ratioPlainText).join(', '), bottom, `${dividend} ÷ ${divisor}: bottom row`);
    assert.equal(exactPolynomialPlainText(key.quotient, key.letter), quotient, `${dividend} ÷ ${divisor}: quotient`);
    assert.equal(ratioPlainText(key.remainderOverDivisor), remainder, `${dividend} ÷ ${divisor}: remainder`);
    const work = divisionKeyWork(synthetic(dividend, divisor));
    assert.ok(divides(dividend, divisor, work.quotient, key.scaled ? work.remainder : work.sums.at(-1)), `${dividend} = (${divisor})(${work.quotient}) + remainder`);
    // Synthetic and long division agree.
    const longKey = longDivisionKey(long(dividend, divisor));
    assert.equal(exactPolynomialPlainText(longKey.quotient, longKey.letter), quotient);
    assert.equal(exactPolynomialPlainText(longKey.remainder, longKey.letter), remainder);
  }
});

/* ------------------------------------------------------- the grading */

test('long division: the key work is right, and every box is a part — a pasted quotient and remainder earn 2 of 11', () => {
  const question = long('2x^3+6x-5', 'x+2');
  const work = divisionKeyWork(question);
  const right = grade(question, work);
  assert.deepEqual([right.graded, right.isCorrect, right.isComplete, right.score], [true, true, true, 1]);
  assert.deepEqual(right.parts.map((part) => part.id), [
    'round-1-term', 'round-1-product', 'round-1-difference',
    'round-2-term', 'round-2-product', 'round-2-difference',
    'round-3-term', 'round-3-product', 'round-3-difference',
    'quotient', 'remainder',
  ]);
  const pasted = grade(question, { quotient: work.quotient, remainder: work.remainder });
  assert.equal(pasted.isCorrect, false);
  assert.equal(pasted.isComplete, false, 'a deadline never submits the answer alone as finished work');
  assert.ok(Math.abs(pasted.score - 2 / 11) < 1e-9, `the answer alone scores ${pasted.score}`);
});

test('long division: a slip is marked where it happens', () => {
  const question = long('2x^3+6x-5', 'x+2');
  const work = divisionKeyWork(question);
  // Subtracting −8x as −8x (only the first sign changed): 6x − 8x.
  const slip = grade(question, { ...work, differences: ['-4x^2+6x', '-2x-5', '-33'] });
  assert.deepEqual(wrongIds(slip), ['round-2-difference']);
  // A product left as a product has not been multiplied back.
  assert.deepEqual(wrongIds(grade(question, { ...work, products: ['2x^2(x+2)', ...work.products.slice(1)] })), ['round-1-product']);
  // The quotient and remainder are answers: simplest form, no placeholder.
  assert.deepEqual(wrongIds(grade(question, { ...work, quotient: '2x^2+0x-4x+14' })), ['quotient']);
});

test('long division: bring down one term as on paper, or more — but not none — and a 0 may hold a place', () => {
  const question = long('x^3-27', 'x-3');
  const work = divisionKeyWork(question);
  assert.deepEqual(work.differences, ['3x^2', '9x-27', '0']);
  const id = 'round-1-difference';
  const verdict = (line) => grade(question, { ...work, differences: [line, ...work.differences.slice(1)] }).parts.find((part) => part.id === id).isCorrect;
  assert.equal(verdict('3x^2+0x'), true, 'the 0x brought down holds its place');
  assert.equal(verdict('3x^2-27'), true, 'everything brought down');
  assert.equal(verdict('3x^2+0x-27'), true);
  assert.equal(verdict('3x^2-3x'), false);
  // 2x³ + 0x² + 6x − 5 ÷ (x + 2): bringing nothing down leaves −4x², which the next round cannot use.
  const missing = long('2x^3+6x-5', 'x+2');
  const missingWork = divisionKeyWork(missing);
  const line = (value) => grade(missing, { ...missingWork, differences: [value, ...missingWork.differences.slice(1)] }).parts.find((part) => part.id === id).isCorrect;
  assert.equal(line('-4x^2+6x'), true);
  assert.equal(line('-4x^2+6x-5'), true);
  assert.equal(line('-4x^2'), false, 'nothing brought down');
});

test('a working line may hold a 0 in a power’s place; an answer may not', () => {
  assert.equal(readWorkingLine('2x^2+0x').length, 1);
  assert.equal(readWorkingLine('x^2(x+3)'), null);
  assert.equal(readWorkingLine('2x+3x'), null, 'like terms not combined');
  assert.equal(simplifiedPolynomialProblem('2x^2+0x'), 'zeroTerm', 'the typed-answer reader is unchanged');
  assert.equal(readTypedPolynomial('0x^2+3x', { allowZeroTerms: true }).problem, null);
  assert.equal(readTypedPolynomial('0x^2+2*3x', { allowZeroTerms: true }).problem, 'product', 'a placeholder excuses only itself');
});

test('synthetic division: the key work is right, every number is a part, and the usual errors are marked where they happen', () => {
  const question = synthetic('g^4-12g^2+20', 'g+3');
  const work = divisionKeyWork(question);
  const right = grade(question, work);
  assert.deepEqual([right.isCorrect, right.isComplete, right.score], [true, true, 1]);
  assert.equal(right.parts.length, 1 + 5 + 4 + 5 + 1);
  assert.equal(right.parts.some((part) => part.id === 'remainder'), false, 'x − r: the last bottom number is the remainder');
  const pasted = grade(question, { quotient: work.quotient });
  assert.ok(Math.abs(pasted.score - 1 / 16) < 1e-9, `the quotient alone scores ${pasted.score}`);
  // Leaving out the zeros: 1, −12, 20 in the first three columns.
  const noZeros = grade(question, { ...work, coefficients: ['1', '-12', '20', '', ''] });
  assert.deepEqual(wrongIds(noZeros).filter((id) => id.startsWith('coefficient')), ['coefficient-2', 'coefficient-3', 'coefficient-4', 'coefficient-5']);
  // Error analysis (our lesson's Practice 7): r = 3 for x + 3 divides by x − 3.
  const friend = synthetic('x^3+2x^2-5x+4', 'x+3');
  const omar = grade(friend, { ...divisionKeyWork(synthetic('x^3+2x^2-5x+4', 'x-3')), quotient: divisionKeyWork(friend).quotient });
  assert.ok(wrongIds(omar).includes('r'));
  assert.equal(divisionKeyWork(friend).sums.at(-1), '10');
});

test('synthetic division with a divisor ax + b: divide through by a, and the remainder goes back over ax + b', () => {
  const question = synthetic('9w^3-3w^2+12w+27', '3w+2');
  const work = divisionKeyWork(question);
  assert.deepEqual(work, { r: '-2/3', coefficients: ['3', '-1', '4', '9'], products: ['-2', '2', '-4'], sums: ['3', '-3', '6', '5'], quotient: '3w^2-3w+6', remainder: '15' });
  assert.equal(grade(question, work).isCorrect, true);
  // Fractions and decimals both read: 0.5 is 1/2, and −0.5 is −1/2.
  for (const [half, typed] of [[synthetic('4k^3+10k^2-14k+4', '2k-1'), '0.5'], [synthetic('2x^2+5x+4', '2x+1'), '-0.5']]) {
    assert.equal(grade(half, { ...divisionKeyWork(half), r: typed }).isCorrect, true, typed);
  }
  // The table's remainder, 5, is over w + 2/3 — not over 3w + 2.
  assert.deepEqual(wrongIds(grade(question, { ...work, remainder: '5' })), ['remainder']);
});

test('a question the workshop cannot draw is not graded against the student', () => {
  for (const question of [
    long('x^3+y', 'x+1'), // two letters
    long('x^2+1', 'x^3+1'), // the divisor's degree is higher
    long('x^7+1', 'x+1'), // past the degree the view draws
    long('x^2+0.5x', 'x+1'), // not whole-number coefficients
    long('x^2+1', '3'), // a constant divisor
    synthetic('2x^3+6x-5', 'x^2+3'), // synthetic division needs a linear divisor
    { type: TYPE, mode: 'longDivision' },
  ]) {
    const result = grade(question, { quotient: 'x' });
    assert.equal(result.graded, false, `${question.dividend} ÷ ${question.divisor}`);
    assert.ok(validateToolQuestion(question).errors.length > 0, `Pre-Flight refuses ${question.dividend} ÷ ${question.divisor}`);
  }
});

test('Pre-Flight accepts the new modes; the existing coefficient-list division view is unchanged', () => {
  assert.deepEqual(validateToolQuestion(long('2x^3+6x-5', 'x+2')).errors, []);
  assert.deepEqual(validateToolQuestion(synthetic('4k^3+10k^2-14k+4', '2k-1')).errors, []);
  const old = { type: TYPE, mode: 'division', dividend: [1, -4, -7, 10], divisor: [1, -2] };
  assert.deepEqual(validateToolQuestion(old).errors, []);
  assert.equal(grade(old, { quotient: '1, -2, -11', remainder: '-12' }).isCorrect, true);
  assert.equal(resolveToolMode(declaration, long('x^2-1', 'x-1')), 'longDivision');
  assert.equal(resolveToolMode(declaration, synthetic('x^2-1', 'x-1')), 'syntheticDivision');
});

test('a V5 lesson compiles the new actions with the dividend and divisor as written', () => {
  const lesson = {
    schemaVersion: 5,
    assignment: { title: 'Division check', courseId: 'algebra2', folder: 'Algebra II/Test', instructionalPurpose: 'lesson', gradingPurpose: 'classwork' },
    sections: [{
      id: 'classwork', role: 'classwork', title: 'Classwork', recommendedMinutes: 10, feedbackMode: 'immediate', hintsAllowed: true, attemptsAllowed: 3,
      questions: [
        { questionId: 'long', standard: 'A2.7C', studentActions: ['longDivision'], dok: 2, difficultyBand: 2, prompt: 'Use long division to find $(2x^3 + 6x - 5) \\div (x + 2)$.', polynomial: { dividend: '2x^3+6x-5', divisor: 'x+2' }, hints: ['Divide the leading terms.', 'Multiply back and subtract.'] },
        { questionId: 'synthetic', standard: 'A2.7C', studentActions: ['synthetic division'], dok: 2, difficultyBand: 2, prompt: 'Use synthetic division to find $(2x^3 - 7x^2 - 10x + 24) \\div (x - 4)$.', polynomial: { dividend: '2x^3-7x^2-10x+24', divisor: 'x-4' }, hints: ['r = 4.', 'Bring down, multiply, add.'] },
      ],
    }],
  };
  const { model, questions } = compileTeacherImport(JSON.stringify(lesson));
  assert.deepEqual(model.errors, []);
  const byId = Object.fromEntries(questions.map((question) => [question.questionId, question]));
  assert.deepEqual([byId.long.type, byId.long.mode, byId.long.dividend, byId.long.divisor], [TYPE, 'longDivision', '2x^3+6x-5', 'x+2']);
  assert.deepEqual([byId.synthetic.mode, byId.synthetic.dividend, byId.synthetic.divisor], ['syntheticDivision', '2x^3-7x^2-10x+24', 'x-4']);
});

test('the worked solution after the last try states the key the grader accepts, and the answer key prints every step', () => {
  for (const question of [long('2x^3+6x-5', 'x+2'), long('2y^4-3y^3+3y^2+13y-7', 'y^2-2y+4'), synthetic('9w^3-3w^2+12w+27', '3w+2'), synthetic('g^4-12g^2+20', 'g+3')]) {
    const review = buildPolynomialWorkshopReview(question);
    assert.ok(review, `${question.dividend} ÷ ${question.divisor} has a worked solution`);
    assert.ok(review.steps.length >= 3 && review.steps.length <= 12);
    assert.ok(review.why.length > 0);
    const lines = polynomialWorkshopAnswerLines(question);
    assert.ok(lines.length >= 4, `${question.dividend} ÷ ${question.divisor} prints its steps`);
  }
  const review = buildPolynomialWorkshopReview(long('2x^3+6x-5', 'x+2'));
  assert.match(review.steps[0], /2x\^\{3\}\+0x\^\{2\}\+6x-5/, 'the placeholder is written out');
  assert.match(review.steps[1], /\(2x\^\{3\}\+0x\^\{2\}\) - \(2x\^\{3\}\+4x\^\{2\}\) = -4x\^\{2\}/);
  assert.deepEqual(polynomialWorkshopAnswerLines(synthetic('9w^3-3w^2+12w+27', '3w+2')), [
    'r = −2/3 (dividend and divisor divided by 3 first)',
    'Coefficient row: 3, −1, 4, 9',
    'Products row: −2, 2, −4',
    'Bottom row: 3, −3, 6, 5 (remainder 5)',
    'Quotient: 3w² − 3w + 6',
    'Remainder over 3w + 2: 15',
  ]);
});

test('the workload: long division counts its rounds, synthetic division its columns', () => {
  const units = (question) => estimateQuestionValue(question).units;
  assert.ok(units(long('2x^3+6x-5', 'x+2')) > units({ type: TYPE, mode: 'division', dividend: [2, 0, 6, -5], divisor: [1, 2] }), 'more than the answer-only view');
  assert.ok(units(synthetic('g^4-12g^2+20', 'g+3')) >= units(synthetic('5y^2+13y-6', 'y+3')));
});

// TL10: a full degree-6 dividend has seven terms, but the six-term text cap
// refused it; and x^100000000 laid out a coefficient per power (and the
// workload an item per round) before any limit refused it, freezing
// Pre-Flight for seconds.
test('a dense degree-6 dividend is drawn; a huge exponent is refused at once', () => {
  const dense = { mode: 'longDivision', dividend: 'x^6+x^5+x^4+x^3+x^2+x+1', divisor: 'x-1' };
  assert.ok(longDivisionKey(dense), 'seven terms, degree 6: long division');
  assert.ok(syntheticDivisionKey({ ...dense, mode: 'syntheticDivision' }), 'and synthetic');
  assert.equal(longDivisionKey({ ...dense, dividend: 'x^7+x^6+x^5+x^4+x^3+x^2+x+1' }), null, 'degree 7 is still past the limit');
  assert.equal(longDivisionKey({ ...dense, divisor: 'x^4-1' }), null, 'a divisor past degree 3 too');
  for (const dividend of ['x^20000000+1', 'x^100000000']) {
    const started = Date.now();
    assert.equal(longDivisionKey({ ...dense, dividend }), null);
    assert.equal(syntheticDivisionKey({ ...dense, mode: 'syntheticDivision', dividend }), null);
    const units = estimateQuestionValue(long(dividend, 'x-1')).units;
    assert.ok(Number.isFinite(units), 'a workload all the same');
    assert.ok(Date.now() - started < 1000, `${dividend}: refused in ${Date.now() - started} ms`);
  }
});

/* --------------------------------------------------------- the screen */

const code = executableSource(fs.readFileSync(new URL('../../src/tools/polynomialWorkshop/PolynomialWorkshop.jsx', import.meta.url), 'utf8'));

test('the screen routes both modes, sends the work the grader reads, and marks only a visible verdict', () => {
  const router = region(code, 'export default function PolynomialWorkshop', '\nfunction ', 'router');
  assert.match(router, /if \(mode === 'longDivision'\) return <LongDivision /);
  assert.match(router, /if \(mode === 'syntheticDivision'\) return <SyntheticDivision /);
  const longView = region(code, 'function LongDivision({', '\nfunction SyntheticDivision', 'long division view');
  assert.match(longView, /const work=\{terms,products,differences,quotient,remainder\};/);
  assert.match(longView, /submit\(\{ isCorrect: result\.isCorrect, score: result\.score \},work,\{mode:'longDivision',parts:result\.parts\}\);/);
  const syntheticView = region(code, 'function SyntheticDivision({', '\nfunction GraphConnection', 'synthetic division view');
  assert.match(syntheticView, /const work = scaled \? \{r,coefficients,products,sums,quotient,remainder\} : \{r,coefficients,products,sums,quotient\};/);
  // Marks come from a verdict the student was shown; an exit ticket shows none.
  assert.match(code, /const wrongPartIds = \(feedback\) => new Set\(feedback && !feedback\.isCorrect/);
  // Every box clears the verdict it would contradict.
  assert.match(longView, /const at = \(setter\) => \(index, value\) => \{ clearFeedback\(\); setter/);
  assert.match(syntheticView, /const at = \(setter, length\) => \(index, value\) => \{ clearFeedback\(\); setter/);
});
