/*
 * OPERATIONS ON POLYNOMIALS (A2.7B), A WHOLE LESSON AS A TEACHER IMPORTS IT.
 *
 * The lesson is our own set of test questions
 * (tests/fixtures/lessons/Polynomial_Operations.json), so the import, the
 * shared graders and the worked steps are tested on a full 90-minute file.
 *
 * Everything reads the file through the same chain a teacher's import uses
 * (scripts/check-teacher-import.mjs), and every verdict comes from the shared
 * graders the server runs. Each key is re-derived here by EVALUATING the
 * original expression and the key at several points with plain JavaScript —
 * not with the platform's polynomial reader — so a key cannot pass by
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
import { buildFigureMatchResponse } from '../../src/platform/workflow/figureMatch.js';
import { gradeWorkflow } from '../../src/platform/workflow/workflowGrading.js';
import { validateToolQuestion } from '../../src/tools/toolSchemas.js';
import { buildToolSolutionReviewModel } from '../../src/tools/shared/toolSolutionReview.js';
import { answerLinesFromResolvedQuestion } from '../../src/platform/resources/assignmentWorksheetPdfModel.js';
import { workedSolutionDepth } from '../../src/platform/preflight/solutionReviewPreflight.js';
import { fieldsResponse } from './helpers/misconceptionFixtures.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const FILE = path.resolve(here, '../fixtures/lessons/Polynomial_Operations.json');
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

// "c^3+2c-9" → a JavaScript function of its letters: implicit products and
// powers written out. Letters are single characters.
// A power is parenthesized: JavaScript refuses -x**2.
const toJs = (text) => String(text)
  .replace(/[−–]/g, '-')
  .replace(/\s+/g, '')
  .replace(/([a-z])\^(\d+)/g, '($1**$2)')
  .replace(/(\d|\))(?=[a-z(])/g, '$1*')
  .replace(/([a-z])(?=[a-z(\d])/g, '$1*');
const LETTERS = 'abcgkmnprtwxyz';
const evaluate = (text, point) => Function(...LETTERS, `return ${toJs(text)};`)(...LETTERS.split('').map((letter) => point[letter] ?? 0));
const POINTS = [-3, -1.5, 0.5, 2, 3.25].map((value, index) => Object.fromEntries(LETTERS.split('').map((letter, k) => [letter, value + k * 0.37 + index * 0.11])));
const sameEverywhere = (original, key) => POINTS.every((point) => Math.abs(evaluate(original, point) - evaluate(key, point)) <= 1e-6 * Math.max(1, Math.abs(evaluate(original, point))));

/* ------------------------------------------------------------ shape */

test('the lesson passes the teacher import with no errors and two known, informational warnings', () => {
  assert.deepEqual(LESSON.model.errors, []);
  assert.equal(LESSON.model.isValid, true);
  assert.deepEqual(LESSON.semantic.errors, []);
  assert.deepEqual(LESSON.model.warnings, [
    // The SAT-style item is authored, not drawn from the audited CCMR bank.
    'Question 29 is direct digitalSAT practice but is not sourced from the audited CCMR V2.1 assignment bank. Its alignment can still validate, but MathMaster cannot label its provenance as bank-backed.',
    // Every item IS A2.7B: the Warm-Up practices its parts (products of
    // monomials, opposites, like terms), which Recovery binds to A2.7B too.
    'Every question in this assignment is aligned to A2.7B, but the assignment uses 3 different question types (figureMatch, multiAnswer, polynomialWorkshop). Alignment is per question — check each item and give it the standard it actually assesses, including a prerequisite standard where that is what the question measures.',
  ]);
});

test('one 90-minute lesson in the four sections; the DOL is an exit ticket', () => {
  const sections = LESSON.raw.sections;
  assert.deepEqual(sections.map((section) => section.role), ['warmup', 'classwork', 'practice', 'dol']);
  assert.equal(sections.reduce((total, section) => total + section.recommendedMinutes, 0), 90);
  assert.deepEqual(sections.map((section) => section.questions.length), [3, 11, 15, 3]);
  const dol = sections[3];
  assert.equal(dol.attemptsAllowed, 1);
  assert.equal(dol.hintsAllowed, false);
  assert.equal(dol.feedbackMode, 'afterAssignmentSubmit');
  for (const question of dol.questions) {
    assert.equal(question.hints, undefined, `${question.questionId}: no hints on the DOL`);
    assert.equal(question.guidedNotes, undefined, `${question.questionId}: no guided notes on the DOL`);
  }
  for (const question of sections.slice(0, 3).flatMap((section) => section.questions)) {
    assert.ok(question.hints?.length >= 2, `${question.questionId} offers hints`);
    assert.doesNotMatch(question.hints.join(' '), /\$|\\[a-z]+/, `${question.questionId}: hints are plain Unicode, not LaTeX`);
  }
  assert.equal(LESSON.questions.length, 32, 'every question survives the import');
  assert.ok(LESSON.questions.every((question) => question.standard === 'A2.7B'));
});

test('the rich tools carry the worked examples and the DOL; typed questions of the same kind follow without them', () => {
  const tools = Object.fromEntries(LESSON.questions.filter((question) => question.type === 'polynomialWorkshop').map((question) => [question.questionId, question.mode]));
  assert.deepEqual(tools, {
    'polyops-cw-3': 'addSubtract',
    'polyops-cw-4': 'addSubtract',
    'polyops-cw-7': 'multiplyArea',
    'polyops-cw-10': 'multiplyArea',
    'polyops-pr-1': 'addSubtract',
    'polyops-pr-6': 'multiplyArea',
    'polyops-pr-7': 'multiplyArea',
    'polyops-dol-1': 'addSubtract',
    'polyops-dol-2': 'multiplyArea',
  });
  for (const id of Object.keys(tools)) {
    const question = compiled(id);
    assert.deepEqual(validateToolQuestion(question).errors, [], `${id} is a question the workshop can draw`);
    assert.ok(buildToolSolutionReviewModel(question)?.steps?.length, `${id} has a worked solution once it closes`);
    assert.ok(answerLinesFromResolvedQuestion(question).length >= 2, `${id} prints its steps in the answer key`);
  }
  // Each tool question is followed by one that is typed, with no tool.
  for (const id of ['polyops-cw-5', 'polyops-cw-8', 'polyops-cw-11']) assert.equal(compiled(id).type, 'multiAnswer');
});

/* ------------------------------------------- every key, independently */

// The expression each typed polynomial simplifies, written out from the
// question — never from the key.
const ORIGINALS = {
  'polyops-wu-1.single': '(-3m^3)(-4m^2)',
  'polyops-wu-1.double': '(6x^2y^2)(-2x^3y)',
  'polyops-wu-2.opposite': '-(4x^3+2x-9)',
  'polyops-wu-2.combine': '5x^2+9x-4x^2-7x',
  'polyops-cw-5.first': '(8x^3+3x^2-6)-(x^3+6x^2-4)',
  'polyops-cw-5.second': '(9-4x^2)-(3x-x^2+2)',
  'polyops-cw-6.correct': '(4t^2-3t+6)-(2t^2-8t+1)',
  'polyops-cw-8.one': '4g^2(3g^2-2g+5)',
  'polyops-cw-8.two': '-2ab^2(a^2+3ab-7b)',
  'polyops-cw-11.product': '(2y^2-y+6)(y+3)',
  'polyops-pr-2.c': '(-2c^3+6c)-(5c^3+6c-c^2)',
  'polyops-pr-2.z': '(z^4-3z^2-8)-(-z^4+z^2-8z)',
  'polyops-pr-4.result': '3(2b^2-b+4)-5(b^3+b^2-2)',
  'polyops-pr-5.p1': '-3x^3(2x^2-7)',
  'polyops-pr-5.p2': '(5x-2)(3x+4)',
  'polyops-pr-5.p3': 'xy(4x-y^2+6)',
  'polyops-pr-8.sum': '2a(3x+b)+b(5a-x)',
  'polyops-pr-9.square': '(2w-3)(2w-3)',
  'polyops-pr-9.cube': '(2w-3)(2w-3)(2w-3)',
  'polyops-pr-10.total': '(0.4t^2+1.5t+12)+(-0.1t^2+2.7t+9)',
  'polyops-pr-10.gap': '(0.4t^2+1.5t+12)-(-0.1t^2+2.7t+9)',
  'polyops-pr-11.old': '7p+4(90-p)',
  'polyops-pr-11.fresh': '7(90-n)+4n',
  'polyops-pr-12.used': '3.25x+1.5(16-x)',
  'polyops-pr-13.net': '(18n-0.05n^2)-(6n+0.01n^2+90)',
  'polyops-dol-3.profit': '19x-(0.005x^2+7x+640)',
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

test('the numbers: degrees, values in context and the SAT-style item', () => {
  assert.deepEqual(['d1', 'd2', 'd3', 'd4'].map((id) => field('polyops-cw-2', id).answer), ['5', '7', '4', '0']);
  const near = (id, fieldId, original, point) => assert.ok(Math.abs(Number(field(id, fieldId).answer) - evaluate(original, point)) < 1e-9, `${id}.${fieldId}`);
  near('polyops-cw-9', 'test', '(2m^2-5m+3)-4(m^2-2m-1)', { m: 1 });
  near('polyops-dol-3', 'value', '19x-(0.005x^2+7x+640)', { x: 600 });
  near('polyops-pr-12', 'six', '3.25x+1.5(16-x)', { x: 6 });
  near('polyops-pr-13', 'fifty', '(18n-0.05n^2)-(6n+0.01n^2+90)', { n: 50 });
  near('polyops-pr-14', 'three', 'x(x+2)(2x-1)', { x: 3 });
  // (kx + 5)(2x − 3) = 8x² − 2x − 15.
  const k = Number(field('polyops-pr-15', 'k').answer);
  assert.ok(sameEverywhere(`(${k}x+5)(2x-3)`, '8x^2-2x-15'));
  // a + b + c + d is the difference at x = 1.
  assert.equal(field('polyops-pr-15', 'coefficients').answer, String(evaluate('(6x^3-x+2)-(2x^3-7x^2+5x)', { x: 1 })));
});

test('the choices are diagnosed: one is right, and each other is the error it names', () => {
  const { options: choices, answer } = field('polyops-cw-9', 'right');
  const original = '(2m^2-5m+3)-4(m^2-2m-1)';
  const toAscii = (text) => text.replace(/³/g, '^3').replace(/²/g, '^2');
  const [A, B, C, D] = choices.map(toAscii);
  assert.ok(sameEverywhere('(2m^2-5m+3)-4m^2+4(-2m-1)', A), 'A: only the first term was multiplied by −4');
  assert.ok(sameEverywhere('(2m^2-5m+3)+4(m^2-2m-1)', B), 'B: the group was multiplied by +4');
  assert.ok(sameEverywhere('(2m^2-5m+3)-4(m^2-2m)-4', C), 'C: the last sign was not changed');
  assert.ok(sameEverywhere(original, D), 'D is the difference');
  assert.equal(answer, choices[3]);
  assert.equal(field('polyops-cw-9', 'why').answer, 'Only m² was multiplied by −4; the rest by +4.');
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

test('simplest form is required: the right value, distributed and left uncombined, is not the answer', () => {
  const unsimplified = {
    'polyops-cw-5.first': '8x^3+3x^2-6-x^3-6x^2+4',
    'polyops-cw-6.correct': '4t^2-3t+6-2t^2+8t-1',
    'polyops-cw-11.product': '2y^3+6y^2-y^2-3y+6y+18',
    'polyops-wu-1.double': '(6x^2y^2)(-2x^3y)',
    'polyops-dol-3.profit': '19x-0.005x^2-7x-640',
  };
  for (const [id, typed] of Object.entries(unsimplified)) {
    const [questionId, fieldId] = id.split('.');
    const question = compiled(questionId);
    const right = Object.fromEntries(question.answerFields.map((entry) => [entry.id, String(entry.answer)]));
    assert.ok(sameEverywhere(typed, right[fieldId]), `${id}: the typed answer has the right value`);
    const graded = gradeMultiAnswerResponse(question, { ...right, [fieldId]: typed });
    assert.equal(graded.parts.find((part) => part.id === fieldId).isCorrect, false, `${id}: "${typed}" is not simplified`);
  }
});

test('the two sorts grade their own key', () => {
  for (const id of ['polyops-cw-1', 'polyops-pr-3']) {
    const question = compiled(id);
    const [stage] = question.workflow;
    assert.equal(gradeWorkflow({ stages: question.workflow, grading: question.grading, responses: { sort: buildFigureMatchResponse(stage, question.grading.sort.match) } }).isCorrect, true, id);
  }
});

// Worked out here from the words on each card, not read from the lesson's key.
const SORT_GROUPS = {
  'polyops-cw-1': {
    '5 − 2g³': 'bi', '√(g + 6)': 'none', '√7 · g²': 'mono',
    'g² − 6gp + p²': 'tri', '3/g + g²': 'none', '12': 'mono',
    'g⁻² + 4g − 7': 'none', 'g/4 − 9g²': 'bi', '2g⁵ + g³ − 8g': 'tri',
  },
  'polyops-pr-3': {
    'Subtracting two polynomials in the opposite order gives the same answer.': 'sometimes',
    'The sum of a polynomial and its opposite is 0.': 'always',
    'The square of a binomial has exactly two terms.': 'never',
    'The product of two nonzero polynomials has a degree equal to the sum of their degrees.': 'always',
    'The product of two binomials has four terms.': 'sometimes',
    'The difference of two polynomials of degree 3 has degree 4.': 'never',
    'A nonzero polynomial and its opposite have the same degree.': 'always',
    'If two polynomials each have a negative coefficient, so does their product.': 'sometimes',
    'A nonzero monomial times a trinomial is a binomial.': 'never',
  },
};
test('every card of the two sorts is graded in its own group, and in no other', () => {
  for (const [id, groups] of Object.entries(SORT_GROUPS)) {
    const question = compiled(id);
    const [stage] = question.workflow;
    const cards = question.figures ?? LESSON.raw.sections.flatMap((section) => section.questions).find((entry) => entry.questionId === id).figures;
    assert.deepEqual(cards.map((card) => card.text).sort(), Object.keys(groups).sort(), `${id}: the list names every card`);
    const mine = Object.fromEntries(cards.map((card) => [card.id, groups[card.text]]));
    const right = (match) => gradeWorkflow({ stages: question.workflow, grading: question.grading, responses: { sort: buildFigureMatchResponse(stage, match) } }).isCorrect;
    assert.equal(right(mine), true, `${id}: these groups are the key`);
    for (const card of cards) {
      const other = Object.values(groups).find((group) => group !== mine[card.id]);
      assert.equal(right({ ...mine, [card.id]: other }), false, `${id}: "${card.text}" in another group`);
    }
  }
});

/* --------------------------------------------- the DOL shows the work */

test('DOL Q1: every opposite and every column is graded, so a pasted answer earns only its share', () => {
  const question = compiled('polyops-dol-1');
  const full = { opposites: ['-8n^3', '-6n^2', '6n', '8'], sums: ['-4n^3', '-7n^2', '6n', '6'], result: '-4n^3-7n^2+6n+6' };
  assert.ok(sameEverywhere('(4n^3-n^2-2)-(8n^3+6n^2-6n-8)', full.result));
  assert.equal(workshop(question, full).isCorrect, true);
  const pasted = workshop(question, { opposites: [], sums: [], result: full.result });
  assert.equal(pasted.isCorrect, false);
  assert.ok(pasted.score <= 1 / 9 + 1e-9, `the answer alone scores ${pasted.score}`);
  // "Subtracted only the first term": the steps say where.
  const firstOnly = workshop(question, { opposites: ['-8n^3', '6n^2', '-6n', '-8'], sums: ['-4n^3', '5n^2', '-6n', '-10'], result: '-4n^3+5n^2-6n-10' });
  assert.deepEqual(firstOnly.parts.filter((part) => !part.isCorrect).map((part) => part.id), ['opposite-2', 'opposite-3', 'opposite-4', 'sum-2', 'sum-3', 'sum-4', 'result']);
});

test('DOL Q2: every cell of the area model is graded, so a pasted product earns only its share', () => {
  const question = compiled('polyops-dol-2');
  const full = { terms: ['3t^3', '2t^2', '-27t^2', '-18t', '12t', '8'], product: '3t^3-25t^2-6t+8' };
  assert.ok(sameEverywhere('(t^2-9t+4)(3t+2)', full.product));
  assert.equal(workshop(question, full).isCorrect, true);
  const pasted = workshop(question, { terms: [], product: full.product });
  assert.equal(pasted.isCorrect, false);
  assert.ok(pasted.score <= 1 / 7 + 1e-9, `the product alone scores ${pasted.score}`);
});

/*
 * Live classwork, 2026-11-02: a correct answer in simplest form, pasted into
 * the box as plain text (superscripts and all), was refused as "Equal, but not
 * simplified", and the area model's product was marked red.
 * The box keeps pasted superscripts and zero-width characters as
 * written; the simplest-form reader now reads them as the value grader does.
 */
test('a correct answer pasted as plain text is accepted on CW 6, CW 8 and the CW 10 area model', () => {
  const pasted = {
    'polyops-cw-6': { mistake: 'The +1 should have become −1.', correct: '2t² + 5t + 5' },
    'polyops-cw-8': { one: '12g⁴ − 8g³ + 20g²', two: '−2a³b² − 6a²b³ + 14ab³​' },
  };
  for (const [id, responses] of Object.entries(pasted)) {
    const question = compiled(id);
    assert.equal(gradeMultiAnswerResponse(question, responses).isCorrect, true, `${id} on the device`);
    const server = gradeServerResponse({ question, response: fieldsResponse(responses) });
    assert.equal(server.isCorrect, true, `${id} on the server`);
  }
  const areaModel = compiled('polyops-cw-10');
  const typed = { terms: ['n^3', '-4n^2', '3n^2', '-12n', '-5n', '20'], product: 'n^3-n^2-17n+20' };
  assert.ok(sameEverywhere('(n^2+3n-5)(n-4)', typed.product));
  assert.equal(workshop(areaModel, typed).isCorrect, true);
  const plainText = workshop(areaModel, { terms: ['n³', '−4n²', '3n²', '−12n', '−5n', '20'], product: 'n³ − n² − 17n + 20' });
  assert.equal(plainText.isCorrect, true, plainText.parts.filter((part) => !part.isCorrect).map((part) => part.id).join(', '));
  // Still simplest form: the cells added up and left uncombined are not the product.
  const uncombined = workshop(areaModel, { ...typed, product: 'n³ − 4n² + 3n² − 12n − 5n + 20' });
  assert.deepEqual(uncombined.parts.filter((part) => !part.isCorrect).map((part) => part.id), ['product']);
});

/* ------------------------------------------- the worked solutions */

// A worked step is Unicode text ("x² · x⁵ = x²⁺⁵ = x⁷, so …"). Each clause
// with "=" is a chain of sides claimed equal; a side is checked when it reads
// as mathematics in the lesson's letters (the first side may start with
// words, the last may end with them). "With x = 800" and "so k = 7" fix a
// letter for the rest of the line; "a + b + c = 2 + (−3) + 6" names a value,
// so where some sides are bare numbers, a side with a free letter is not an
// identity and is left out.
const SUPERSCRIPT = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁺': '+', '⁻': '-', 'ⁿ': 'n' };
const STEP_LETTERS = 'abcgknmprtwxyz';
const stepSide = (side) => {
  const text = side.trim().replace(/[−–]/g, '-').replace(/·/g, '*')
    .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿ]+/g, (run) => `^(${[...run].map((character) => SUPERSCRIPT[character]).join('')})`)
    .replace(/\s+/g, '');
  if (!text || /[^-+*/().\d^a-z]/.test(text) || [...text].some((character) => /[a-z]/.test(character) && !STEP_LETTERS.includes(character))) return null;
  // A power is parenthesized: JavaScript refuses -x**2.
  return text.replace(/([a-z]|\d+(?:\.\d+)?|\([^()]*\))\^\(([^()]*)\)/g, '($1**($2))')
    .replace(/(\d|\))(?=[a-z(])/g, '$1*').replace(/([a-z])(?=[a-z(\d])/g, '$1*');
};
const longestSide = (words, fromEnd) => {
  for (let count = words.length; count > 0; count -= 1) {
    const side = stepSide((fromEnd ? words.slice(-count) : words.slice(0, count)).join(' '));
    if (side) return side;
  }
  return null;
};
const stepChains = (line) => {
  const clauses = line.replace(/\.$/, '').split(/: |; |\. |, so |, and |, then | and |, (?=\S)/)
    .map((clause) => clause.replace(/\s(dollars|cubic units)$/, ''));
  const bound = {};
  clauses.forEach((clause) => {
    const binding = clause.match(/^(?:With |so )?([a-z]) = (-?[\d.]+)$/);
    if (binding) bound[binding[1]] = Number(binding[2]);
  });
  const hasFreeLetter = (side) => [...side].some((character) => /[a-z]/.test(character) && !(character in bound));
  return clauses.filter((clause) => clause.includes(' = ') && !/^(?:With |so )?[a-z] = -?[\d.]+$/.test(clause)).map((clause) => {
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
  assert.equal(practiceLike.length, 29);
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

test('the DOL prompts do not print what they grade', () => {
  for (const id of ['polyops-dol-1', 'polyops-dol-2', 'polyops-dol-3']) {
    const prompt = compiled(id).prompt.replace(/\s/g, '');
    assert.doesNotMatch(prompt, /-4n\^3-7n\^2|3t\^3-25t\^2|6170|-0\.002x\^2\+11x/, `${id} does not print its answer`);
  }
});
