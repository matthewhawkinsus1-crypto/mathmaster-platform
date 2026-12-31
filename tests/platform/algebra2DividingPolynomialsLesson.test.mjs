/*
 * DIVIDING POLYNOMIALS (A2.7C), A WHOLE LESSON AS A TEACHER IMPORTS IT.
 *
 * The lesson is our own set of test questions
 * (tests/fixtures/lessons/Polynomial_Division.json), so the import, the
 * shared graders and the worked steps are tested on a full 90-minute file.
 *
 * Everything reads the file through the same chain a teacher's import uses
 * (scripts/check-teacher-import.mjs), and every verdict comes from the shared
 * graders the server runs. Each key is re-derived here by EVALUATING the
 * original expression and the key at several points with plain JavaScript —
 * never with the platform's polynomial reader — so a key cannot pass by
 * agreeing with itself.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compileTeacherImport } from '../../scripts/check-teacher-import.mjs';
import { gradeMultiAnswerResponse } from '../../functions/shared/ordinaryResponseGrading.mjs';
import { gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { buildToolResponse } from '../../functions/shared/serverGrading/toolResponseContract.mjs';
import { divisionKeyWork } from '../../functions/shared/toolMath/polynomialWorkshop/polynomialMath.mjs';
import { validateToolQuestion } from '../../src/tools/toolSchemas.js';
import { buildToolSolutionReviewModel } from '../../src/tools/shared/toolSolutionReview.js';
import { answerLinesFromResolvedQuestion } from '../../src/platform/resources/assignmentWorksheetPdfModel.js';
import { workedSolutionDepth } from '../../src/platform/preflight/solutionReviewPreflight.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const FILE = path.resolve(here, '../fixtures/lessons/Polynomial_Division.json');
const TEXT = fs.readFileSync(FILE, 'utf8');
const LESSON = { raw: JSON.parse(TEXT), ...compileTeacherImport(TEXT) };
const compiled = (id) => {
  const question = LESSON.questions.find((candidate) => candidate.questionId === id);
  assert.ok(question, `the import compiles ${id}`);
  return question;
};
const field = (id, fieldId) => compiled(id).answerFields.find((entry) => entry.id === fieldId);
const workshop = (question, work) => gradeServerResponse({ question, response: buildToolResponse({ question, toolId: 'polynomialWorkshop', work }) });

/* -------------------------------------------- independent arithmetic */

// "c^3+2c-9", "−3x/(2 − c)", "(x^2+4)(x+y)" → a JavaScript function of its
// letters. Unicode minus and powers are read; implicit products written out;
// a power is parenthesized (JavaScript refuses -x**2).
const toJs = (text) => String(text)
  .replace(/[−–]/g, '-')
  .replace(/\s+/g, '')
  .replace(/([a-z]|\))\^(\d+)/g, '($1**$2)')
  .replace(/(\d|\))(?=[a-z(])/g, '$1*')
  .replace(/([a-z])(?=[a-z(\d])/g, '$1*');
const LETTERS = 'abcgkmnprtwxyz';
const POINTS = [-3, -1.5, 0.5, 2, 3.25].map((value, index) => Object.fromEntries(LETTERS.split('').map((letter, k) => [letter, value + k * 0.37 + index * 0.11])));
const evaluate = (text, point) => Function(...LETTERS, `return ${toJs(text)};`)(...LETTERS.split('').map((letter) => point[letter] ?? 0));
const sameEverywhere = (original, key) => POINTS.every((point) => Math.abs(evaluate(original, point) - evaluate(key, point)) <= 1e-6 * Math.max(1, Math.abs(evaluate(original, point))));
// Plain-text choices and labels ("4m² + 9n³", "x + 6 + 5/(x − 2)") as expressions.
const SUPERSCRIPT = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9' };
const ascii = (text) => String(text).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (run) => `^${[...run].map((character) => SUPERSCRIPT[character]).join('')}`);

/* ------------------------------------------------------------ shape */

test('the lesson passes the teacher import with no errors and no warnings', () => {
  assert.deepEqual(LESSON.model.errors, []);
  assert.equal(LESSON.model.isValid, true);
  assert.deepEqual(LESSON.semantic.errors, []);
  assert.deepEqual(LESSON.semantic.warnings, []);
  assert.deepEqual(LESSON.model.warnings, []);
});

test('one 90-minute lesson in the four sections; the DOL is an exit ticket', () => {
  const sections = LESSON.raw.sections;
  assert.deepEqual(sections.map((section) => section.role), ['warmup', 'classwork', 'practice', 'dol']);
  assert.equal(sections.reduce((total, section) => total + section.recommendedMinutes, 0), 90);
  assert.deepEqual(sections.map((section) => section.questions.length), [3, 11, 16, 3]);
  const dol = sections[3];
  assert.equal(dol.attemptsAllowed, 1);
  assert.equal(dol.hintsAllowed, false);
  assert.equal(dol.feedbackMode, 'afterAssignmentSubmit');
  for (const question of dol.questions) {
    assert.equal(question.hints, undefined, `${question.questionId}: no hints on the DOL`);
    assert.equal(question.guidedNotes, undefined, `${question.questionId}: no guided notes on the DOL`);
  }
  // The term-by-term division writes its own worked steps
  // (kSteps_lessonWorkedSteps); the long and the synthetic division show their
  // tools'. The section shows them only once the exit ticket is submitted.
  assert.deepEqual(dol.questions.filter((question) => question.solutionReview).map((question) => question.questionId), ['polydiv-dol-1']);
  for (const question of sections.slice(0, 3).flatMap((section) => section.questions)) {
    assert.ok(question.hints?.length >= 2, `${question.questionId} offers hints`);
    assert.doesNotMatch(question.hints.join(' '), /\$|\\[a-z]+/, `${question.questionId}: hints are plain Unicode, not LaTeX`);
  }
  assert.equal(LESSON.questions.length, 33, 'every question survives the import');
  assert.ok(LESSON.questions.every((question) => question.standard === 'A2.7C'));
});

/* ------------------------------------- the rich tools carry the divisions */

const TOOLS = Object.freeze({
  'polydiv-cw-3': ['longDivision', 'x^2-3x-28', 'x-7'],
  'polydiv-cw-4': ['longDivision', '3w^2+14w-5', 'w+5'],
  'polydiv-cw-5': ['longDivision', 'n^3+4n^2-10', 'n+3'],
  'polydiv-cw-7': ['longDivision', '-2r^2+11r-9', '-r+4'],
  'polydiv-cw-8': ['syntheticDivision', '5y^2+13y-6', 'y+3'],
  'polydiv-cw-9': ['syntheticDivision', '2x^3-7x^2-10x+24', 'x-4'],
  'polydiv-cw-10': ['syntheticDivision', '4k^3+10k^2-14k+4', '2k-1'],
  'polydiv-pr-2': ['longDivision', '4m^2-9m-1', 'm-3'],
  'polydiv-pr-3': ['longDivision', '6t^2+7t-8', '3t-1'],
  'polydiv-pr-4': ['syntheticDivision', '3c^3+14c^2+4c-16', 'c+4'],
  'polydiv-pr-5': ['syntheticDivision', '2a^4-5a^3+6a-1', 'a-2'],
  'polydiv-pr-6': ['syntheticDivision', 'g^4-12g^2+20', 'g+3'],
  'polydiv-pr-9': ['longDivision', 'y^4-3y^3+8y^2-5y+7', 'y^2-y+2'],
  'polydiv-dol-2': ['longDivision', '2x^3+6x-5', 'x+2'],
  'polydiv-dol-3': ['syntheticDivision', '3n^4+2n^2-7n-1', 'n-2'],
});

// The quotient and remainder of each, worked by hand — never computed here.
const WORKED = Object.freeze({
  'polydiv-cw-3': ['x+4', '0'],
  'polydiv-cw-4': ['3w-1', '0'],
  'polydiv-cw-5': ['n^2+n-3', '-1'],
  'polydiv-cw-7': ['2r-3', '3'],
  'polydiv-cw-8': ['5y-2', '0'],
  'polydiv-cw-9': ['2x^2+x-6', '0'],
  'polydiv-cw-10': ['2k^2+6k-4', '0'],
  'polydiv-pr-2': ['4m+3', '8'],
  'polydiv-pr-3': ['2t+3', '-5'],
  'polydiv-pr-4': ['3c^2+2c-4', '0'],
  'polydiv-pr-5': ['2a^3-a^2-2a+2', '3'],
  'polydiv-pr-6': ['g^3-3g^2-3g+9', '-7'],
  'polydiv-pr-9': ['y^2-2y+4', '3y-1'],
  'polydiv-dol-2': ['2x^2-4x+14', '-33'],
  'polydiv-dol-3': ['3n^3+6n^2+14n+21', '41'],
});

test('the rich tools carry every division: Workshop long and synthetic division, each drawn, reviewed and printed', () => {
  const tools = Object.fromEntries(LESSON.questions.filter((question) => question.type === 'polynomialWorkshop').map((question) => [question.questionId, [question.mode, question.dividend, question.divisor]]));
  assert.deepEqual(tools, TOOLS);
  for (const id of Object.keys(tools)) {
    const question = compiled(id);
    assert.deepEqual(validateToolQuestion(question).errors, [], `${id} is a question the workshop can draw`);
    assert.ok(buildToolSolutionReviewModel(question)?.steps?.length, `${id} has a worked solution once it closes`);
    assert.ok(answerLinesFromResolvedQuestion(question).length >= 4, `${id} prints its steps in the answer key`);
  }
});

test('every Workshop division holds: dividend = divisor × quotient worked by hand + remainder, and the key work is graded right', () => {
  for (const [id, [mode, dividend, divisor]] of Object.entries(TOOLS)) {
    const [quotient, remainder] = WORKED[id];
    assert.ok(POINTS.every((point) => {
      const x = point.x;
      const value = (text) => evaluate(text.replace(/[a-z]/g, 'x'), { x });
      return Math.abs(value(dividend) - (value(divisor) * value(quotient) + value(remainder))) <= 1e-9 * Math.max(1, Math.abs(value(dividend)));
    }), `${id}: ${dividend} = (${divisor})(${quotient}) + ${remainder}`);
    const question = compiled(id);
    const work = divisionKeyWork(question);
    assert.equal(work.quotient, quotient, `${id}: the key's quotient is the one worked by hand`);
    if (mode === 'longDivision') assert.equal(work.remainder, remainder, `${id}: the key's remainder`);
    else assert.equal(question.divisor.startsWith('2') ? work.remainder : work.sums.at(-1), remainder, `${id}: the key's remainder`);
    assert.equal(workshop(question, work).isCorrect, true, `${id}: the key work is right`);
  }
});

/* --------------------------------------------- the DOL shows the work */

test('DOL Q2: every round is graded, so a quotient and remainder pasted from a solver earn 2 of 11', () => {
  const question = compiled('polydiv-dol-2');
  const work = divisionKeyWork(question);
  assert.deepEqual(work, {
    terms: ['2x^2', '-4x', '14'],
    products: ['2x^3+4x^2', '-4x^2-8x', '14x+28'],
    differences: ['-4x^2+6x', '14x-5', '-33'],
    quotient: '2x^2-4x+14',
    remainder: '-33',
  });
  const pasted = workshop(question, { quotient: work.quotient, remainder: work.remainder });
  assert.equal(pasted.isCorrect, false);
  assert.ok(Math.abs(pasted.score - 2 / 11) < 1e-9, `the answer alone scores ${pasted.score}`);
  // A 0x² written where the first subtraction left nothing costs nothing.
  const placeholder = workshop(question, { ...work, differences: ['0x^3-4x^2+6x', '14x-5', '-33'] });
  assert.equal(placeholder.isCorrect, true);
});

test('DOL Q3: r, every number of the table and the quotient are graded — a quotient pasted from a solver earns 1 of 16', () => {
  const question = compiled('polydiv-dol-3');
  const work = divisionKeyWork(question);
  assert.deepEqual(work, { r: '2', coefficients: ['3', '0', '2', '-7', '-1'], products: ['6', '12', '28', '42'], sums: ['3', '6', '14', '21', '41'], quotient: '3n^3+6n^2+14n+21' });
  const pasted = workshop(question, { quotient: work.quotient });
  assert.ok(Math.abs(pasted.score - 1 / 16) < 1e-9, `the quotient alone scores ${pasted.score}`);
  // r = −2 for n − 2 is marked at r and in every column it reaches.
  const wrongR = workshop(question, { ...divisionKeyWork({ ...question, divisor: 'n+2' }), quotient: work.quotient });
  assert.ok(wrongR.parts.find((part) => part.id === 'r').isCorrect === false);
});

test('the DOL prompts do not print what they grade', () => {
  for (const id of ['polydiv-dol-1', 'polydiv-dol-2', 'polydiv-dol-3']) {
    const prompt = compiled(id).prompt.replace(/\s/g, '');
    assert.doesNotMatch(prompt, /2xy\^2-7y-1|2x\^2-4x\+14|3n\^3\+6n\^2\+14n\+21|-33|=41/, `${id} does not print its answer`);
  }
});

/* ------------------------------------------- every key, independently */

// The expression each typed polynomial simplifies, written out from the
// question — never from the key.
const ORIGINALS = {
  'polydiv-wu-1.single': '(-9n^4)/(3n)',
  'polydiv-wu-1.double': '(-35x^4y^5)/(7x^3y^2)',
  'polydiv-wu-2.trinomial': '7w(4w^2-w+8)',
  'polydiv-wu-2.binomial': '-3a^2(a-6)',
  'polydiv-wu-3.general': '(6a^2+8ab+2b^2)-(7a^2-6b^2)',
  'polydiv-wu-3.division': '(-4x^2-5x)-(-4x^2-2x)',
  'polydiv-cw-1.t1': '(15a^4)/(5a^2)',
  'polydiv-cw-1.t2': '(-10a^3)/(5a^2)',
  'polydiv-cw-1.t3': '(35a^2)/(5a^2)',
  'polydiv-cw-1.whole': '(15a^4-10a^3+35a^2)/(5a^2)',
  'polydiv-cw-2.quotient': '(24m^5-40m^3+8m^2)/(8m^2)',
  'polydiv-pr-1.first': '(18a^3b^2-27a^2b^3)/(9a^2b)',
  'polydiv-pr-1.second': '(-14x^4y+7x^3y^2-21x^2y^2)/(-7x^2y)',
  'polydiv-pr-10.powers': '(a^4-3a^2b^2-4b^4)/(a-2b)',
  'polydiv-pr-10.quotient': '(a^4+3-4)/(a-1)',
  'polydiv-pr-11.polynomialPart': '(4t^2+30t+120)/t-120/t',
  'polydiv-pr-12.total': '(5p^2+13p)+(3p^2-p)',
  'polydiv-pr-12.each': '((5p^2+13p)+(3p^2-p))/(4p)',
  'polydiv-pr-13.endArea': '(2x^3+9x^2-2x-24)/(x+4)',
  'polydiv-pr-13.height': '(2x^3+9x^2-2x-24)/((x+4)(x+2))',
  'polydiv-dol-1.t1': '(8x^3y^3)/(4x^2y)',
  'polydiv-dol-1.t2': '(-28x^2y^2)/(4x^2y)',
  'polydiv-dol-1.t3': '(-4x^2y)/(4x^2y)',
  'polydiv-dol-1.quotient': '(8x^3y^3-28x^2y^2-4x^2y)/(4x^2y)',
};

test('every typed polynomial key has the value of the expression it simplifies, and asks for simplest form', () => {
  const polynomialFields = LESSON.questions.flatMap((question) => (question.answerFields || [])
    .filter((entry) => entry.answerForm)
    .map((entry) => [`${question.questionId}.${entry.id}`, entry]));
  assert.deepEqual(polynomialFields.map(([id]) => id).sort(), Object.keys(ORIGINALS).sort(), 'every simplest-form field is checked here');
  for (const [id, entry] of polynomialFields) {
    assert.equal(entry.answerForm, 'simplifiedPolynomial');
    assert.ok(sameEverywhere(ORIGINALS[id], entry.answer), `${id}: ${ORIGINALS[id]} = ${entry.answer}`);
  }
});

test('the numbers: remainders by plain arithmetic, the degree, k, the values in context and the exponent', () => {
  const at = (text, x) => evaluate(text, { x });
  // A remainder is the dividend's value where the divisor is 0.
  assert.equal(field('polydiv-cw-6', 'test').answer, String(at('(x^2+5x+1)/(x+3)', -4)));
  assert.equal(field('polydiv-cw-11', 'remainder').answer, String(evaluate('3b^2-10b+12', { b: 2 })));
  assert.equal(field('polydiv-pr-7', 'remainder').answer, String(at('x^3+2x^2-5x+4', -3)));
  assert.equal(at('x^3+2x^2-5x+4', 3), 34, 'the 34 in the question is the remainder for x − 3');
  assert.equal(field('polydiv-pr-10', 'remainder').answer, String(evaluate('a^4+3', { a: 1 })));
  assert.equal(field('polydiv-pr-13', 'remainder').answer, String(at('2x^3+9x^2-2x-24', -4)));
  assert.equal(field('polydiv-pr-16', 'left').answer, String(at('2x^2-5x+4', 3)));
  // 3w + 2: the dividend at −2/3, over 3w + 2; and over w + 2/3 it is a third of that.
  const remainder = Math.round(evaluate('9w^3-3w^2+12w+27', { w: -2 / 3 }) * 1e9) / 1e9;
  assert.equal(field('polydiv-pr-8', 'remainder').answer, String(remainder));
  assert.equal(Number(field('polydiv-pr-8', 'tableRemainder').answer), remainder / 3);
  assert.equal(field('polydiv-pr-8', 'r').answer, '-2/3');
  assert.equal(field('polydiv-pr-14', 'degree').answer, String(8 - 2));
  const k = Number(field('polydiv-pr-14', 'k').answer);
  assert.equal(at(`x^3-4x^2+${k}x+3`, 2), 9, 'x³ − 4x² + kx + 3 leaves 9 over x − 2');
  assert.equal(field('polydiv-pr-11', 'lastTerm').answer, '120/t');
  assert.equal(field('polydiv-pr-11', 'ten').answer, String(evaluate('(4t^2+30t+120)/t', { t: 10 })));
  assert.equal(field('polydiv-pr-15', 'exponent').answer, '-2');
});

test('the choices: each right option is equal to the original by value, and the distractors are not', () => {
  const choices = {
    'polydiv-cw-6.form': '(x^2+5x+1)/(x+3)',
    'polydiv-cw-11.form': '(3b^2-10b+12)/(b-2)',
    'polydiv-pr-8.answer': '(9w^3-3w^2+12w+27)/(3w+2)',
    'polydiv-pr-16.single': '(9x^3-6x^2)/(3x^2)',
    'polydiv-pr-16.fraction': '(x^2+2x-1)/(x+1)',
  };
  for (const [id, original] of Object.entries(choices)) {
    const [questionId, fieldId] = id.split('.');
    const entry = field(questionId, fieldId);
    assert.ok(sameEverywhere(original, ascii(entry.answer)), `${id}: ${entry.answer}`);
    entry.options.filter((option) => option !== entry.answer).forEach((option) => assert.ok(!sameEverywhere(original, ascii(option)), `${id}: "${option}" is not equal`));
  }
});

test('the choices are diagnosed: each wrong form of the full quotient is the error it names', () => {
  const [A, B, C, D] = field('polydiv-pr-8', 'answer').options.map(ascii);
  const quotient = '3w^2-3w+6';
  assert.ok(sameEverywhere('(9w^3-3w^2+12w+27)/(3w+2)', B), 'B is the quotient');
  assert.ok(sameEverywhere(`${quotient}+5/(3w+2)`, A), 'A: the table’s last number over the whole divisor');
  assert.ok(sameEverywhere(`3(${quotient})+15/(3w+2)`, C), 'C: the polynomial part was tripled');
  assert.ok(sameEverywhere(`${quotient}+15/(w+2/3)`, D), 'D: the remainder was tripled, the divisor was not');
  assert.equal(field('polydiv-pr-8', 'answer').answer, field('polydiv-pr-8', 'answer').options[1]);
  // The remainder over the divisor is not the remainder alone, nor the divisor over it.
  const forms = field('polydiv-cw-6', 'form');
  assert.equal(forms.answer, forms.options[2]);
  assert.ok(sameEverywhere('x+2+5/(x+3)', ascii(forms.options[0])), 'the sign of the remainder was lost');
  assert.ok(sameEverywhere('x+2-5', ascii(forms.options[1])), 'the divisor was left out');
});

test('every typed and chosen key is accepted by the shared grader, and a wrong answer is not', () => {
  for (const question of LESSON.questions.filter((candidate) => candidate.type === 'multiAnswer')) {
    const fields = question.answerFields;
    const right = Object.fromEntries(fields.map((entry) => [entry.id, String(entry.answer)]));
    assert.equal(gradeMultiAnswerResponse(question, right).isCorrect, true, `${question.questionId}: its own key is correct`);
    for (const entry of fields) {
      const wrong = entry.type === 'choice' ? entry.options.find((option) => option !== entry.answer) : '999';
      assert.equal(gradeMultiAnswerResponse(question, { ...right, [entry.id]: wrong }).isCorrect, false, `${question.questionId}.${entry.id}: "${wrong}" is wrong`);
    }
    for (const entry of fields.filter((candidate) => candidate.type === 'choice')) assert.ok(entry.options.length >= 3, `${question.questionId}.${entry.id}: a real distractor`);
  }
});

test('simplest form is required: the right value, left unsimplified, is not the answer', () => {
  const unsimplified = {
    'polydiv-wu-1.single': '-9n^4/(3n)',
    'polydiv-wu-2.trinomial': '7w*4w^2-7w*w+7w*8',
    'polydiv-cw-1.whole': '3a^2-2a^1+7a^0',
    'polydiv-cw-2.quotient': '3m^3-5m+8m^2/(8m^2)',
    'polydiv-dol-1.quotient': '2xy^2-7y-1x^0',
  };
  for (const [id, typed] of Object.entries(unsimplified)) {
    const [questionId, fieldId] = id.split('.');
    const question = compiled(questionId);
    const right = Object.fromEntries(question.answerFields.map((entry) => [entry.id, String(entry.answer)]));
    const graded = gradeMultiAnswerResponse(question, { ...right, [fieldId]: typed });
    assert.equal(graded.parts.find((part) => part.id === fieldId).isCorrect, false, `${id}: "${typed}" is not simplified`);
  }
});

/* ------------------------------------------- the worked solutions */

// A worked step is Unicode text ("x⁵ ÷ x² = x⁵⁻² = x³, so …"). Each clause
// with "=" is a chain of sides claimed equal; a side is checked when it reads
// as mathematics in the lesson's letters (the first side may start with
// words, the last may end with them). "With r = 3" and "so c = 9" fix a
// letter for the rest of the line; where some sides are bare numbers, a side
// with a free letter is not an identity and is left out.
const SUPER = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '-' };
const STEP_LETTERS = 'abcgkmnprtwxyz';
const stepSide = (raw) => {
  let side = raw.trim();
  // One ÷ in a side divides everything before it by everything after it.
  const division = side.split(' ÷ ');
  if (division.length > 2) return null;
  if (division.length === 2) {
    const [top, bottom] = division.map(stepSide);
    return top && bottom ? `(${top})/(${bottom})` : null;
  }
  side = side.replace(/[−–]/g, '-').replace(/[·×]/g, '*')
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻]+/g, (run) => `^(${[...run].map((character) => SUPER[character]).join('')})`)
    .replace(/\s+/g, '');
  if (!side || /[^-+*/().\d^a-z]/.test(side) || [...side].some((character) => /[a-z]/.test(character) && !STEP_LETTERS.includes(character))) return null;
  return side.replace(/([a-z]|\d+(?:\.\d+)?|\([^()]*\))\^\(([^()]*)\)/g, '($1**($2))')
    .replace(/(\d|\))(?=[a-z(])/g, '$1*').replace(/([a-z])(?=[a-z(\d])/g, '$1*');
};
const longestSide = (words, fromEnd) => {
  for (let count = words.length; count > 0; count -= 1) {
    const side = stepSide((fromEnd ? words.slice(-count) : words.slice(0, count)).join(' '));
    if (side) return side;
  }
  return null;
};
// "With r = −3 on 1, 0, 3" and "c = 9" name a value rather than claim an identity.
const BINDING = /^(?:With |so )?([a-z]) = (-?[\d.]+)(?: on .*)?$/i;
const stepChains = (line) => {
  const clauses = line.replace(/\.$/, '').split(/: |; |\. |, so |, and |, then | and |, (?=\S)/);
  const bound = {};
  clauses.forEach((clause) => {
    const binding = clause.replace(/[−–]/g, '-').match(BINDING);
    if (binding) bound[binding[1]] = Number(binding[2]);
  });
  const hasFreeLetter = (side) => [...side].some((character) => /[a-z]/.test(character) && !(character in bound));
  return clauses.filter((clause) => clause.includes(' = ') && !BINDING.test(clause.replace(/[−–]/g, '-'))).map((clause) => {
    const parts = clause.split(' = ');
    const sides = parts.map((part, index) => {
      const words = part.trim().split(/\s+/);
      if (index === 0) return longestSide(words, true);
      if (index === parts.length - 1) return longestSide(words, false);
      return stepSide(part);
    }).filter(Boolean);
    return { fixed: bound, sides: sides.some((side) => !hasFreeLetter(side)) ? sides.filter((side) => !hasFreeLetter(side)) : sides };
  }).filter(({ sides }) => sides.length >= 2);
};
const holdsEverywhere = ({ fixed, sides }) => POINTS.every((point) => {
  const values = sides.map((side) => Function(...STEP_LETTERS, `return ${side};`)(...STEP_LETTERS.split('').map((letter) => fixed[letter] ?? point[letter] ?? 0.7)));
  return values.every((value) => Math.abs(value - values[0]) <= 1e-9 * Math.max(1, Math.abs(values[0])));
});

test('every practice-like item walks through steps after the last try, and every equation in those steps is true', () => {
  const practiceLike = LESSON.raw.sections.filter((section) => section.role !== 'dol').flatMap((section) => section.questions);
  assert.equal(practiceLike.length, 30);
  let checked = 0;
  for (const raw of practiceLike) {
    assert.equal(workedSolutionDepth(compiled(raw.questionId)), 'steps', `${raw.questionId} shows worked steps, not only the answer`);
    const review = raw.solutionReview;
    if (!review) continue;
    assert.ok(review.headline && review.commonError && review.reasoning.length >= 2, `${raw.questionId} has a headline, steps and the mistake it catches`);
    const chains = review.reasoning.flatMap(stepChains);
    assert.ok(chains.length >= 1, `${raw.questionId}: its steps are checked (${chains.length} equations read)`);
    chains.forEach((chain) => assert.ok(holdsEverywhere(chain), `${raw.questionId}: ${chain.sides.join(' = ')} holds`));
    checked += chains.length;
  }
  assert.ok(checked >= 60, `${checked} equations checked`);
});

test('the step checker can fail: a false step is caught', () => {
  assert.equal(stepChains('10x⁶ ÷ 2x²: 10 ÷ 2 = 5 and x⁶ ÷ x² = x⁶⁻² = x⁴.').every(holdsEverywhere), true);
  assert.equal(stepChains('x⁶ ÷ x² = x⁸.').every(holdsEverywhere), false);
  assert.equal(stepChains('So (x² + 5x + 1)(x + 3)⁻¹ = x + 2 + 5/(x + 3).').every(holdsEverywhere), false, 'the wrong sign on a remainder is caught');
});
