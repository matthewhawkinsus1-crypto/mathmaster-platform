/*
 * OPERATIONS ON POLYNOMIALS: HINTS THAT ASK BEFORE THEY TELL (the rule the
 * radicals and Algebra I M3 lessons follow: algebra2HonorsRadicalsHints.test.mjs,
 * algebra1Module3InequalityHints.test.mjs).
 *
 * A hint must not do the step it is meant to prompt. On every Warm-Up, Classwork
 * and Practice question of our own lesson
 * (tests/fixtures/lessons/Polynomial_Operations.json):
 *   - hint 1 asks a question about the step;
 *   - no hint but the last states a box's answer: a polynomial box by its value
 *     ("7p + 4(90 − p)" is 3p + 360), a number box as the leak guard reads it,
 *     a choice by its right option (polynomialStepsStated.mjs);
 *   - no hint but the last does the step: it writes none of the step's results
 *     that the problem does not show (an opposite, a product distributed, a
 *     product of two terms, a term of the answer), read from the work the item
 *     asks for, written out below from the problem;
 *   - before the last hint, a sort names a card or an example only in a question;
 *   - each item keeps its hint count, and the leak guard shows every hint.
 * The last hint may show the step. Hints are not part of a Recovery binding's
 * signature (recoveryContent.mjs), so the Warm-Up's bindings stay current;
 * recoveryPolynomialFamilies.test.mjs holds the families to the Warm-Up.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { compileTeacherImport } from '../../scripts/check-teacher-import.mjs';
import { authoredHintTexts, questionHintAudit } from '../../src/platform/supports/hints/questionHints.js';
import { matchesFieldAnswer } from '../../functions/shared/answerUtils.mjs';
import { parsePolynomial, samePolynomial } from '../../functions/shared/algebraicForm.mjs';
import { answersStated, stepsDone, writesMathematics } from './helpers/polynomialStepsStated.mjs';

const FILE = 'tests/fixtures/lessons/Polynomial_Operations.json';
const TEXT = readFileSync(new URL(`../../${FILE}`, import.meta.url), 'utf8');
const RAW = JSON.parse(TEXT);
const LESSON = compileTeacherImport(TEXT);
const HINTED = new Set(['warmup', 'classwork', 'practice']);
const hinted = () => LESSON.questions.filter((question) => HINTED.has(question.sectionId));
const byId = (id) => LESSON.questions.find((question) => question.questionId === id);
const cardsOf = (id) => (RAW.sections.flatMap((section) => section.questions).find((question) => question.questionId === id)?.figures || [])
  .map((card) => card.text);
const sentencesOf = (hint) => hint.split(/(?<=[.?!])\s+/).filter(Boolean);

/*
 * The work each item asks for, written out from the problem, never from a
 * key. A Workshop item's work is its own polynomials.
 * The like-terms pairs, the sorts and the degrees have no polynomial to work.
 */
const WORK = Object.freeze({
  'polyops-wu-1': ['(-3m^3)(-4m^2)', '(6x^2y^2)(-2x^3y)'],
  'polyops-wu-2': ['-(4x^3+2x-9)', '5x^2+9x-4x^2-7x'],
  'polyops-cw-5': ['(8x^3+3x^2-6)-(x^3+6x^2-4)', '(9-4x^2)-(3x-x^2+2)'],
  'polyops-cw-6': ['(4t^2-3t+6)-(2t^2-8t+1)'],
  'polyops-cw-8': ['4g^2(3g^2-2g+5)', '-2ab^2(a^2+3ab-7b)'],
  // The expression, and the mistake the last box asks about.
  'polyops-cw-9': ['(2m^2-5m+3)-4(m^2-2m-1)', '(2m^2-5m+3)-4m^2-8m-4'],
  'polyops-cw-11': ['(2y^2-y+6)(y+3)'],
  'polyops-pr-2': ['(-2c^3+6c)-(5c^3+6c-c^2)', '(z^4-3z^2-8)-(-z^4+z^2-8z)'],
  'polyops-pr-4': ['3(2b^2-b+4)-5(b^3+b^2-2)'],
  'polyops-pr-5': ['-3x^3(2x^2-7)', '(5x-2)(3x+4)', 'xy(4x-y^2+6)'],
  'polyops-pr-8': ['2a(3x+b)+b(5a-x)'],
  // The cube multiplies the square by 2w − 3 again.
  'polyops-pr-9': ['(2w-3)^2', '(2w-3)^3'],
  'polyops-pr-10': ['(0.4t^2+1.5t+12)+(-0.1t^2+2.7t+9)', '(0.4t^2+1.5t+12)-(-0.1t^2+2.7t+9)'],
  'polyops-pr-11': ['7p+4(90-p)', '4n+7(90-n)'],
  'polyops-pr-12': ['3.25x+1.5(16-x)'],
  'polyops-pr-13': ['(18n-0.05n^2)-(6n+0.01n^2+90)'],
  'polyops-pr-14': ['x(x+2)(2x-1)'],
  'polyops-pr-15': ['(kx+5)(2x-3)', '(6x^3-x+2)-(2x^3-7x^2+5x)'],
});
const workOf = (question) => {
  if (question.type !== 'polynomialWorkshop') return WORK[question.questionId] || [];
  if (question.mode === 'multiplyArea') return [`(${question.leftFactor})(${question.rightFactor})`];
  return [`(${question.firstPolynomial})${question.operation === 'subtract' ? '-' : '+'}(${question.secondPolynomial})`];
};
const SUPERSCRIPTS = '⁰¹²³⁴⁵⁶⁷⁸⁹';
const PLAIN = (text) => String(text).replace(/[−–]/g, '-')
  .replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (run) => `^${[...run].map((digit) => SUPERSCRIPTS.indexOf(digit)).join('')}`);
// A choice whose option is a polynomial ("2x³ + 3x² − 2x"), not a sentence.
const polynomialChoice = (field) => field.type === 'choice' && /[a-z]/.test(field.answer) && !/[A-Za-z]{3}/.test(field.answer)
  && Boolean(parsePolynomial(PLAIN(field.answer)));

test('the work table covers every item with a polynomial to work, and each typed key is the value of its work', () => {
  const polynomialKeys = (question) => (question.answerFields || []).filter((field) => field.answerForm || polynomialChoice(field));
  const needsWork = hinted().filter((question) => question.type === 'polynomialWorkshop' || polynomialKeys(question).length);
  assert.deepEqual(needsWork.filter((question) => !workOf(question).length).map((question) => question.questionId), []);
  const values = (question) => workOf(question).map((expression) => parsePolynomial(expression));
  needsWork.forEach((question) => polynomialKeys(question).forEach((field) => {
    assert.ok(values(question).some((value) => samePolynomial(value, parsePolynomial(PLAIN(field.answer)))), `${question.questionId} ${field.id}: ${field.answer} is the value of its work`);
  }));
  // A key that is not a work expression's value is found: a typo in the table fails here.
  assert.equal(values(byId('polyops-pr-4')).some((value) => samePolynomial(value, parsePolynomial('-5b^3+b^2-3b+21'))), false);
});

/* ------------------------------------------------------------- the rules */

test('every Warm-Up, Classwork and Practice question asks before it tells: hint 1 is a question', () => {
  const questions = hinted();
  assert.equal(questions.length, 3 + 11 + 15, 'Warm-Up 3, Classwork 11, Practice 15');
  const telling = questions.filter((question) => !/\?/.test(authoredHintTexts(question)[0] || ''))
    .map((question) => `${question.questionId}: ${authoredHintTexts(question)[0]}`);
  assert.deepEqual(telling, []);
});

test('no hint but the last states a box\'s answer', () => {
  const problems = [];
  let read = 0;
  hinted().forEach((question) => authoredHintTexts(question).slice(0, -1).forEach((hint, index) => {
    read += 1;
    const stated = answersStated(hint, question);
    if (stated.length) problems.push(`${question.questionId} hint ${index + 1} ("${hint}") states ${stated.join(', ')}`);
  }));
  assert.deepEqual(problems, []);
  assert.equal(read, 29 * 2, 'two hints before the last on each of the 29 questions');
});

test('no hint but the last does the step: it writes none of the step\'s results', () => {
  const problems = [];
  hinted().forEach((question) => authoredHintTexts(question).slice(0, -1).forEach((hint, index) => {
    const done = stepsDone(hint, question, workOf(question));
    if (done.length) problems.push(`${question.questionId} hint ${index + 1} ("${hint}") writes ${done.join(', ')}`);
  }));
  assert.deepEqual(problems, []);
});

test('before the last hint, a sort names a card or an example only in a question', () => {
  const sorts = hinted().filter((question) => question.type === 'figureMatch');
  assert.deepEqual(sorts.map((question) => question.questionId), ['polyops-cw-1', 'polyops-pr-3']);
  const problems = [];
  sorts.forEach((question) => authoredHintTexts(question).slice(0, -1).forEach((hint, index) => {
    sentencesOf(hint).filter((sentence) => writesMathematics(sentence, cardsOf(question.questionId)) && !sentence.trim().endsWith('?'))
      .forEach((sentence) => problems.push(`${question.questionId} hint ${index + 1}: "${sentence}"`));
  }));
  assert.deepEqual(problems, []);
});

/*
 * Each item's hint count, in the order the file lists them (Warm-Up,
 * Classwork, Practice).
 */
test('each item keeps its hint count', () => {
  const counts = ['warmup', 'classwork', 'practice']
    .map((section) => LESSON.questions.filter((question) => question.sectionId === section).map((question) => authoredHintTexts(question).length).join(' '))
    .join(' | ');
  assert.equal(counts, '3 3 3 | 3 3 3 3 3 3 3 3 3 3 3 | 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3');
});

test('the leak guard shows every hint: none names one of the question\'s own answers', () => {
  const hidden = [];
  hinted().forEach((question) => questionHintAudit(question).filter((hint) => hint.source === 'authored' && !hint.shown)
    .forEach((hint) => hidden.push(`${question.questionId}: "${hint.text}" (${hint.reason})`)));
  assert.deepEqual(hidden, []);
});

test('no "Let\'s back up" option is an answer a typed box takes, read by the box\'s own grader', () => {
  const problems = [];
  hinted().filter((question) => question.type === 'multiAnswer' && question.scaffold).forEach((question) => {
    (question.scaffold.options || []).forEach((option) => (question.answerFields || []).filter((field) => field.type !== 'choice').forEach((field) => {
      let takes = false;
      try { takes = matchesFieldAnswer(String(option), field); } catch { takes = false; }
      if (takes) problems.push(`${question.questionId}: the back-up option "${option}" is an answer the ${field.id} box takes (${field.answer})`);
    }));
  });
  assert.deepEqual(problems, []);
});

/* ---------------------------------------------------- what counts as telling */

test('what counts as doing the step, and questions that quote the problem', () => {
  const done = (id, hint) => stepsDone(hint, byId(id), workOf(byId(id)));
  // A list of products, a product distributed, and an opposite.
  assert.deepEqual(done('polyops-cw-11', 'The products are 2y³, 6y², −y², −3y, 6y, 18.'), ['2y^3', '6y^2', '-y^2', '-3y', '6y']);
  assert.deepEqual(done('polyops-pr-4', '−5(b³ + b² − 2) = −5b³ − 5b² + 10.'), ['-5b^3-5b^2+10']);
  assert.deepEqual(done('polyops-pr-8', '2a(3x + b) = 6ax + 2ab.'), ['6ax+2ab']);
  assert.deepEqual(done('polyops-cw-5', 'The opposite of x³ + 6x² − 4 is −x³ − 6x² + 4.'), ['-x^3-6x^2+4']);
  // Two products left uncombined are each worked out; one cell, or its letters, after "=".
  assert.deepEqual(done('polyops-pr-5', 'In (5x − 2)(3x + 4) the two x terms are like terms: 20x − 6x.'), ['20x', '-6x']);
  assert.deepEqual(done('polyops-cw-7', 'Multiply the coefficients and add the exponents of r: −r² · r² = −r⁴.'), ['-r^4']);
  assert.deepEqual(done('polyops-wu-1', 'A letter written with no exponent has exponent 1: y² · y = y³.'), ['y^3']);
  // A sign is part of what is quoted: −9k is in the problem, its opposite 9k is not.
  assert.deepEqual(done('polyops-cw-4', 'The opposite of −9k is +9k, and the opposite of +10 is −10.'), ['9k']);
  assert.deepEqual(done('polyops-cw-4', 'What is the opposite of −9k? Of 10?'), []);
  // A word between two numbers or letters is not a product: "7 a" is not 7a.
  const inA = { ...byId('polyops-cw-4'), prompt: 'Subtract. $(3a^2+4)-(a^2-7a+2)$', firstPolynomial: '3a^2+4', secondPolynomial: 'a^2-7a+2' };
  assert.deepEqual(stepsDone('The opposite of −7a is 7a.', inA, workOf(inA)), ['7a']);
  assert.deepEqual(stepsDone('Is 7 a coefficient of the second polynomial?', inA, workOf(inA)), []);
  // Asking for a product, quoting the problem, or naming a kind of term tells nothing.
  assert.deepEqual(done('polyops-pr-4', 'What is −5 · (−2): positive or negative?'), []);
  assert.deepEqual(done('polyops-pr-8', 'What is 2a · 3x? Combine the ab terms.'), []);
  assert.deepEqual(done('polyops-cw-5', 'The first difference subtracts x³ + 6x² − 4. What is its opposite?'), []);
  assert.deepEqual(done('polyops-cw-11', 'Multiply each term of 2y² − y + 6 by y, then by 3.'), []);
  // An expression with other numbers is not a result of this item's step.
  assert.deepEqual(done('polyops-pr-11', 'The old press makes p posters and the new press makes 90 − p.'), []);
});

test('what counts as stating a box\'s answer: a polynomial by its value, a number by the leak guard, a choice by its right option', () => {
  const stated = (id, hint) => answersStated(hint, byId(id));
  // The model, unsimplified, is the box's answer; the problem's own expression is not.
  assert.deepEqual(stated('polyops-pr-11', 'Ink = 7p + 4(90 − p). Distribute, then combine like terms.'), ['old (3p+360)']);
  assert.deepEqual(stated('polyops-pr-9', '(2w − 3)² = (2w − 3)(2w − 3): four products.'), ['square (4w^2-12w+9)']);
  assert.deepEqual(stated('polyops-pr-9', 'What does (2w − 3)² mean: which two factors do you multiply?'), []);
  assert.deepEqual(stated('polyops-cw-5', 'Simplify (8x³ + 3x² − 6) − (x³ + 6x² − 4) one sign at a time.'), []);
  // A choice: by value when it is mathematics, by the leak guard when it is a number, else by its words.
  assert.deepEqual(stated('polyops-pr-14', 'Multiply all three: x(x + 2)(2x − 1).'), ['volume (2x³ + 3x² − 2x)']);
  assert.deepEqual(stated('polyops-cw-11', '3 rows × 2 columns is 6 products.'), ['count (6 products)']);
  const counted = byId('polyops-cw-11');
  const numbers = { ...counted, answerFields: counted.answerFields.map((field) => (field.id === 'count' ? { ...field, options: ['5', '6', '4'], answer: '6' } : field)) };
  assert.deepEqual(answersStated('3 rows × 2 columns is 6 products.', numbers), ['count (6)']);
  assert.deepEqual(stated('polyops-cw-6', 'The +1 should have become −1.'), ['mistake (The +1 should have become −1.)']);
  assert.deepEqual(stated('polyops-cw-6', 'Did Nadia change the sign of every term?'), []);
  // A number box, as the leak guard reads it: 7 is the degree of 2m − m⁷ + 3m⁴.
  // The guard reads "7x²y³" as the term the box "Degree of 7x²y³" shows, not as
  // the number 7 (hintGuardTerms.test.mjs), so a hint may name that term; a term
  // the item does not show still names its number.
  assert.deepEqual(stated('polyops-cw-2', 'Add the exponents: the degree is 5.'), ['d1 (5)']);
  assert.deepEqual(stated('polyops-cw-2', 'What is the degree of 7x²y³?'), []);
  assert.deepEqual(stated('polyops-cw-2', 'What is the degree of 7xy?'), ['d2 (7)']);
  assert.deepEqual(stated('polyops-cw-2', 'What exponent does each letter of xy have?'), []);
});

test('what counts as a sort naming its mathematics', () => {
  const cards = cardsOf('polyops-cw-1');
  assert.equal(writesMathematics('A card such as g/4 − 9g² is a polynomial, because only a number is below the bar.', cards), true);
  assert.equal(writesMathematics('Is √(g + 6) a polynomial?', cards), true, 'a card the reader cannot parse is still found');
  assert.equal(writesMathematics('Is a root of a number allowed in a polynomial?', cards), false);
  assert.equal(writesMathematics('(x + 2)(x − 2) = x² − 4: like terms can cancel.', cardsOf('polyops-pr-3')), true);
});
