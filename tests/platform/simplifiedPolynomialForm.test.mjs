/*
 * SIMPLEST FORM FOR A TYPED POLYNOMIAL (Algebra II Honors, operations on
 * polynomials).
 *
 * A typed answer is graded by its value, so on "Simplify (3c³ + 6c − 8) −
 * (2c³ − 4c + 1)" a student who distributed and stopped — 3c³ + 6c − 8 − 2c³ +
 * 4c − 1 — was marked right for c³ + 10c − 9, and a retyped product
 * (3c²d)(2c⁴d) was marked right for 6c⁶d². A field that asks for simplest form
 * (answerForm: 'simplifiedPolynomial') now takes only an answer with nothing
 * left to do, on the device and on the server alike, and a refused answer with
 * the right value is told why. A field that does not ask keeps the old
 * grading exactly.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SIMPLIFIED_POLYNOMIAL_FORM,
  SIMPLIFIED_POLYNOMIAL_PROBLEMS as P,
  simplifiedPolynomialProblem,
} from '../../functions/shared/simplifiedPolynomialForm.mjs';
import { matchesFieldAnswer } from '../../functions/shared/answerUtils.mjs';
import { gradeMultiAnswerResponse } from '../../functions/shared/ordinaryResponseGrading.mjs';
import { gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { classifyMisconceptions } from '../../functions/shared/misconceptionClassifiers.mjs';
import {
  POLYNOMIAL_NOT_SIMPLIFIED_MESSAGES,
  polynomialNotSimplifiedMessage,
  studentMisconceptionMessage,
} from '../../functions/shared/misconceptionStudentMessages.mjs';
import { diagnoseMiss } from '../../src/platform/supports/feedback/missDiagnosis.js';
import { displayGradingSurface } from '../../src/platform/grading/displayGradingSurface.js';
import { validateQuestionGradingContracts } from '../../src/platform/grading/gradingContract.js';
import { fieldsResponse } from './helpers/misconceptionFixtures.mjs';

test('what counts as simplest form', () => {
  const simplified = [
    'c^3+10c-9', 'c^{3}+10c-9', '10c+c^3-9', // order is not checked
    '-5w^3-3w^2+2w', '0.004x+13.6', '0',
    '-0.002x^2+3x-400', '-\\frac{1}{500}x^2+3x-400', '-x^2/500+3x-400', '3x-400-.002x^2',
    '10x^3y-15x^3y^2+5x^4y^3', '6c^6d^2', '6d^2c^6', 'm^3-2m^2n-2mn^2+n^3',
    '\\frac{3}{2}x', '\\frac{x}{2}', '\\frac{3x}{2}', '\\frac{-1}{2}x^2', '2x\\cdot y',
  ];
  simplified.forEach((answer) => assert.equal(simplifiedPolynomialProblem(answer), null, answer));
  const notSimplified = [
    ['3c^3+6c-8-2c^3+4c-1', P.LIKE_TERMS], ['3x^2y+2yx^2', P.LIKE_TERMS], ['3+5', P.LIKE_TERMS],
    ['(3c^3+6c-8)-(2c^3-4c+1)', P.GROUPING], ['-w(5w^2+3w-2)', P.GROUPING], ['(c^2+4c-3)(c+5)', P.GROUPING],
    ['(3c^2d)(2c^4d)', P.PRODUCT], ['3c^2d\\cdot2c^4d', P.PRODUCT], ['x\\cdot x^2', P.PRODUCT], ['2^3x', P.PRODUCT],
    ['(2+3)x', P.PRODUCT], ['2*-3x', P.PRODUCT], ['\\left(x\\right)^{2}', P.PRODUCT],
    ['1x^2+3', P.UNIT_COEFFICIENT], ['-1x^2+x+2', P.UNIT_COEFFICIENT], ['\\frac{6}{4}x', P.LOWEST_TERMS],
    ['x^1+2', P.POWER], ['x^0', P.POWER], ['0x+3', P.ZERO_TERM],
    ['x^{-2}', P.NOT_POLYNOMIAL], ['y^4/(81x^4)', P.NOT_POLYNOMIAL],
    ['x=2', P.UNREADABLE], ['', P.UNREADABLE], ['(x+1', P.UNREADABLE],
  ];
  notSimplified.forEach(([answer, problem]) => assert.equal(simplifiedPolynomialProblem(answer), problem, answer));
});

const field = (answer, extra = {}) => ({ id: 'simplified', label: 'Simplified polynomial', answer, answerForm: SIMPLIFIED_POLYNOMIAL_FORM, ...extra });

// Review (PR #514): a bracket the student typed around a letter, and a sign
// under the bar or written twice, were read as simplified.
test('a typed bracket around a letter is grouping, and a term has one sign, never under the bar', () => {
  [
    ['(x)(y)', P.GROUPING], ['(x)', P.GROUPING], ['-(x)', P.GROUPING], ['x(y)', P.GROUPING], ['2(x)', P.GROUPING],
    ['\\left(x\\right)\\left(y\\right)', P.GROUPING],
    ['\\frac{-3x}{-2}', P.PRODUCT], ['\\frac{3x}{-2}', P.PRODUCT], ['-\\frac{-3x}{2}', P.PRODUCT],
    ['x+\\frac{-1}{2}', P.PRODUCT], ['-(-x)', P.PRODUCT],
  ].forEach(([answer, problem]) => assert.equal(simplifiedPolynomialProblem(answer), problem, answer));
  // A fraction's own grouping is not a typed bracket, and one sign may sit
  // in front of the fraction or inside its numerator.
  ['\\frac{x}{2}', '\\frac{-3x}{2}', '-\\frac{3x}{2}', 'x-\\frac{1}{2}', '\\left(\\frac{1}{2}\\right)x', 'x^{(2)}']
    .forEach((answer) => assert.equal(simplifiedPolynomialProblem(answer), null, answer));
  assert.equal(matchesFieldAnswer('(x)(y)', field('xy')), false);
  assert.equal(matchesFieldAnswer('xy', field('xy')), true);
  assert.equal(matchesFieldAnswer('\\frac{-3x}{-2}', field('1.5x')), false);
  assert.equal(matchesFieldAnswer('\\frac{3x}{2}', field('1.5x')), true);
});

test('a field that asks for simplest form takes the value only when it is simplified', () => {
  const key = field('c^3+10c-9');
  assert.equal(matchesFieldAnswer('c^3+10c-9', key), true);
  assert.equal(matchesFieldAnswer('10c+c^3-9', key), true, 'term order is free');
  assert.equal(matchesFieldAnswer('c^{3}+10c-9', key), true, 'MathLive braces');
  assert.equal(matchesFieldAnswer('3c^3+6c-8-2c^3+4c-1', key), false, 'distributed and stopped');
  assert.equal(matchesFieldAnswer('c^3+2c-7', key), false, 'a wrong value is still wrong');
  // A retyped product has the key's value and is still not an answer.
  const monomial = field('6c^6d^2');
  assert.equal(matchesFieldAnswer('(3c^2d)(2c^4d)', monomial), false);
  assert.equal(matchesFieldAnswer('6c^6d^2', monomial), true);
  // Decimals, fractions and several letters still grade by value.
  assert.equal(matchesFieldAnswer('-\\frac{1}{500}x^2+3x-400', field('-0.002x^2+3x-400')), true);
  assert.equal(matchesFieldAnswer('10yx^3-15y^2x^3+5y^3x^4', field('10x^3y-15x^3y^2+5x^4y^3')), true);
});

test('a field that does not ask keeps the old grading exactly', () => {
  const plain = { id: 'simplified', label: 'Simplified polynomial', answer: 'c^3+10c-9' };
  assert.equal(matchesFieldAnswer('3c^3+6c-8-2c^3+4c-1', plain), true, 'unchanged: value only');
  assert.equal(matchesFieldAnswer('(3c^2d)(2c^4d)', { ...plain, answer: '6c^6d^2' }), true, 'unchanged: value only');
});

const QUESTION = {
  type: 'multiAnswer',
  prompt: 'Simplify (3c³ + 6c − 8) − (2c³ − 4c + 1).',
  answerFields: [field('c^3+10c-9')],
};
const UNSIMPLIFIED = '3c^3+6c-8-2c^3+4c-1';

test('the server and the device give the same verdict', () => {
  const device = gradeMultiAnswerResponse(QUESTION, { simplified: UNSIMPLIFIED });
  const server = gradeServerResponse({ question: QUESTION, response: fieldsResponse({ simplified: UNSIMPLIFIED }) });
  assert.equal(device.isCorrect, false);
  assert.equal(server.graded, true);
  assert.equal(server.isCorrect, false);
  const right = gradeServerResponse({ question: QUESTION, response: fieldsResponse({ simplified: 'c^3+10c-9' }) });
  assert.equal(right.isCorrect, true);
});

test('the right value, not simplified, is told why — and recorded as evidence', () => {
  const graded = gradeMultiAnswerResponse(QUESTION, { simplified: UNSIMPLIFIED });
  const grading = { graded: true, isCorrect: graded.isCorrect, parts: graded.parts.map((part) => ({ ...part })), ...displayGradingSurface(QUESTION) };
  const diagnosis = diagnoseMiss({ question: QUESTION, grading, response: null, attemptsLeft: true });
  assert.equal(diagnosis?.code, 'polynomial-not-simplified');
  // Only like terms are left, so that is what it says (TL31): a subtraction
  // has no product to multiply out.
  assert.equal(diagnosis?.message, 'Equal, but not simplified: combine like terms, so each kind of term appears only once.');

  const server = gradeServerResponse({ question: QUESTION, response: fieldsResponse({ simplified: UNSIMPLIFIED }) });
  const evidence = classifyMisconceptions({ question: QUESTION, response: fieldsResponse({ simplified: UNSIMPLIFIED }), grading: server });
  assert.deepEqual(evidence.findings.map((entry) => entry.code), ['polynomial-not-simplified']);

  // A wrong value is not "not simplified" — even written unsimplified: here
  // only the first term of 2c³ − 4c + 1 was subtracted (a common error).
  ['c^3+2c-7', '3c^3+6c-8-2c^3-4c+1'].forEach((typed) => {
    const wrong = gradeMultiAnswerResponse(QUESTION, { simplified: typed });
    assert.equal(diagnoseMiss({ question: QUESTION, grading: { graded: true, isCorrect: false, parts: wrong.parts, ...displayGradingSurface(QUESTION) }, attemptsLeft: true }), null, typed);
  });
});

/*
 * TL31 (walkthrough 2026-10-22): "multiply out every
 * product and combine like terms" was said for every unsimplified answer,
 * including subtraction answers with no product in them. What is left in the
 * student's own answer now chooses the sentence: a kind of work, never a term
 * or a value.
 */
const notSimplifiedSaid = (key, typed) => {
  const question = { type: 'multiAnswer', prompt: 'Simplify.', answerFields: [field(key)] };
  const graded = gradeMultiAnswerResponse(question, { simplified: typed });
  assert.equal(graded.isCorrect, false, typed);
  const grading = { graded: true, isCorrect: false, parts: graded.parts.map((part) => ({ ...part })), ...displayGradingSurface(question) };
  const diagnosis = diagnoseMiss({ question, grading, response: null, attemptsLeft: true });
  assert.equal(diagnosis?.code, 'polynomial-not-simplified', typed);
  return diagnosis.message;
};

test('an unsimplified answer is told what is left in it, and only that (TL31)', () => {
  const said = {
    // Subtraction items: like terms or parentheses, never a product.
    likeTerms: notSimplifiedSaid('c^3+10c-9', '3c^3+6c-8-2c^3+4c-1'),
    likeTermsAgain: notSimplifiedSaid('-x^2+x+4', '2x^2+3x-4-3x^2-2x+8'),
    bracketedTerms: notSimplifiedSaid('x^2+5', '(3x^2)-(2x^2)+5'),
    grouping: notSimplifiedSaid('x^2+2x', '(x^2)+2x'),
    // Multiplication items: the product.
    product: notSimplifiedSaid('6c^6d^2', '(3c^2d)(2c^4d)'),
    bracketedFactor: notSimplifiedSaid('2x', '2(x)'),
    power: notSimplifiedSaid('x+2', 'x^1+2'),
    zero: notSimplifiedSaid('x^2+x', 'x^2+0x+x'),
  };
  assert.equal(said.likeTerms, POLYNOMIAL_NOT_SIMPLIFIED_MESSAGES.likeTerms);
  assert.equal(said.likeTermsAgain, POLYNOMIAL_NOT_SIMPLIFIED_MESSAGES.likeTerms);
  // Brackets left around single terms: the like terms are the work left.
  assert.equal(said.bracketedTerms, POLYNOMIAL_NOT_SIMPLIFIED_MESSAGES.likeTerms);
  assert.equal(said.grouping, POLYNOMIAL_NOT_SIMPLIFIED_MESSAGES.grouping);
  assert.equal(said.product, POLYNOMIAL_NOT_SIMPLIFIED_MESSAGES.product);
  assert.equal(said.bracketedFactor, POLYNOMIAL_NOT_SIMPLIFIED_MESSAGES.grouping);
  assert.equal(said.power, POLYNOMIAL_NOT_SIMPLIFIED_MESSAGES.power);
  assert.equal(said.zero, POLYNOMIAL_NOT_SIMPLIFIED_MESSAGES.zeroTerm);
  // An answer with no product in it is never told to multiply one out.
  [said.likeTerms, said.likeTermsAgain, said.bracketedTerms, said.grouping].forEach((message) => assert.doesNotMatch(message, /product|multiply/i, message));
  assert.match(said.product, /multiply out every product/);

  // Every sentence is fixed text for a real problem of the check: no number,
  // no letter of the item, short, and in the Spanish pack (readAloudAndTranslate).
  const problems = new Set(Object.values(P));
  Object.entries(POLYNOMIAL_NOT_SIMPLIFIED_MESSAGES).forEach(([problem, message]) => {
    assert.ok(problems.has(problem), `${problem} is a problem simplifiedPolynomialForm reports`);
    assert.doesNotMatch(message, /\d|\^|\b[xyz]\b/, message);
    assert.ok(message.length > 40 && message.length < 160, message);
  });
  // A written 1 keeps its own code and sentence, and with no answer to read
  // (a Test Cycle skill, across items) the code's own message is said.
  assert.equal(polynomialNotSimplifiedMessage(P.UNIT_COEFFICIENT), null);
  assert.equal(polynomialNotSimplifiedMessage('constructor'), null);
  assert.equal(studentMisconceptionMessage('polynomial-not-simplified'), 'Equal, but not simplified: multiply out any product, then combine any like terms.');
});

test('Pre-Flight: the key must itself be simplified, and only the known form is accepted', () => {
  assert.deepEqual(validateQuestionGradingContracts(QUESTION).errors, []);
  const badKey = { ...QUESTION, answerFields: [field('3c^3+6c-8-2c^3+4c-1')] };
  assert.ok(validateQuestionGradingContracts(badKey).errors.some((message) => /is not one: combine like terms/.test(message)));
  const unknown = { ...QUESTION, answerFields: [field('c^3+10c-9', { answerForm: 'standardForm' })] };
  assert.ok(validateQuestionGradingContracts(unknown).errors.some((message) => /unsupported answerForm "standardForm"/.test(message)));
});

/*
 * A CORRECT ANSWER PASTED AS PLAIN TEXT (live classwork, 2026-11-02).
 *
 * The math box turns a TYPED superscript into `^{2}`, but keeps PASTED text
 * as written: `6y²+5y+8`, `−4x⁴ + 3x² − 7x`, with any zero-width characters
 * copied text carries. The value grader reads those as the key's spelling
 * (answerEquivalence asEditorSpelling, GR35c); the simplest-form reader called
 * them unreadable. So a correct answer in simplest form was refused with
 * "Equal, but not simplified".
 */
const PASTED = Object.freeze([
  // [as the student's box held it, the key]
  ['6y²+5y+8', '6y^2+5y+8'],
  ['6y² + 5y + 8', '6y^2+5y+8'],
  ['−4x⁴ + 3x² − 7x', '-4x^4+3x^2-7x'],
  ['c³+9c²+17c−15', 'c^3+9c^2+17c-15'],
  ['10x³y − 15x³y² + 5x⁴y³', '10x^3y-15x^3y^2+5x^4y^3'],
  ['6y^2+5y+8​', '6y^2+5y+8'],
  ['6​y​^​2​+​5y+8', '6y^2+5y+8'],
  ['6y^2⁠+5y﻿+8', '6y^2+5y+8'],
  ['6·y^2+5y+8', '6y^2+5y+8'],
  ['6⋅y²+5y+8', '6y^2+5y+8'],
  ['6×y^2+5y+8', '6y^2+5y+8'],
  ['6\\mathbf{y}^2+5y+8', '6y^2+5y+8'],
  ['−0.002x² + 3x − 400', '-0.002x^2+3x-400'],
]);

test('a correct answer pasted as plain text is in simplest form, and graded right', () => {
  PASTED.forEach(([typed, key]) => {
    assert.equal(simplifiedPolynomialProblem(typed), null, typed);
    assert.equal(matchesFieldAnswer(typed, field(key)), true, typed);
  });
  // The device and the server agree, and nothing is said about simplifying.
  const question = { type: 'multiAnswer', prompt: 'Simplify.', answerFields: [field('6y^2+5y+8')] };
  const device = gradeMultiAnswerResponse(question, { simplified: '6y² + 5y + 8' });
  assert.equal(device.isCorrect, true);
  assert.equal(gradeServerResponse({ question, response: fieldsResponse({ simplified: '6y² + 5y + 8' }) }).isCorrect, true);
  const evidence = classifyMisconceptions({ question, response: fieldsResponse({ simplified: '6y² + 5y + 8' }), grading: { graded: true, isCorrect: false, parts: device.parts.map((part) => ({ ...part, isCorrect: false })) } });
  assert.deepEqual(evidence.findings.map((entry) => entry.code).filter((code) => /polynomial-(not-simplified|unit-coefficient)/.test(code)), []);
});

test('pasted plain text still shows the work left in it: only the spelling is read differently', () => {
  [
    ['(3c²d)(2c⁴d)', P.PRODUCT], ['2·3x', P.PRODUCT], ['x·x²', P.PRODUCT], ['2³x', P.PRODUCT],
    ['3c³+6c−8−2c³+4c−1', P.LIKE_TERMS], ['3x²y+2yx²', P.LIKE_TERMS],
    ['−w(5w²+3w−2)', P.GROUPING],
    ['x¹+2', P.POWER], ['x⁰', P.POWER], ['x⁻²', P.NOT_POLYNOMIAL],
    ['1x²+3', P.UNIT_COEFFICIENT], ['−1x²+x+2', P.UNIT_COEFFICIENT], ['0x²+3', P.ZERO_TERM],
    ['​', P.UNREADABLE],
  ].forEach(([typed, problem]) => assert.equal(simplifiedPolynomialProblem(typed), problem, typed));
  assert.equal(matchesFieldAnswer('(3c²d)(2c⁴d)', field('6c^6d^2')), false);
  assert.equal(matchesFieldAnswer('8y²−2y+9−2y²+7y−1', field('6y^2+5y+8')), false);
  assert.equal(matchesFieldAnswer('6y²+5y+9', field('6y^2+5y+8')), false, 'a wrong value is still wrong');
});
