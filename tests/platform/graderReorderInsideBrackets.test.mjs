/*
 * THE SAME TERMS IN ANOTHER ORDER, INSIDE A BRACKET AND BESIDE A RATIONAL
 * EXPONENT (the Algebra II polynomials and radicals content audit,
 * 2026-12-05).
 *
 * The ordinary (form-keeping) grader already took a sum's terms and a
 * product's factors in any order (commutedSum, "grader spellings, 2026-11").
 * Two gaps were left, and live lessons met both:
 *
 *   - inside a bracket nothing moved: `2(4+x)^4` was refused for the key
 *     `2(x+4)^4` (Algebra II Honors Radicals L1, Practice 4, every student's
 *     version), and `(5+q^3)^2` for `(q^3+5)^2` (L1 Classwork 4);
 *   - a `/` anywhere stopped all reordering, so `1+y^(1/2)` was refused for
 *     `y^(1/2)+1` (Algebra II Rational Exponents, Classwork 8), although the
 *     slash sits inside the exponent's own bracket.
 *
 * Both are the same answer in the same form. What must still be refused is
 * pinned beside them: a different value, an expanded or unfactored form, and
 * the plain-text quotient whose extent is ambiguous (GR04).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { compareMathAnswer } from '../../functions/shared/answerUtils.mjs';
import { compileTeacherImport } from '../../scripts/check-teacher-import.mjs';
import { gradeMultiAnswerResponse } from '../../functions/shared/ordinaryResponseGrading.mjs';
import * as followThrough from '../../functions/shared/followThrough.mjs';
import '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { versionsOf } from './helpers/lessonFileChecks.mjs';

const same = (student, key) => compareMathAnswer(student, key, 1e-6, {});

test('the terms inside a bracket may stand in any order', () => {
  for (const [student, key] of [
    ['2(4+x)^4', '2(x+4)^4'],
    ['2(2+x)^5', '2(x+2)^5'],
    ['(5+q^3)^2', '(q^3+5)^2'],
    ['-(5+q^3)^2', '-(q^3+5)^2'],
    ['3(1+x)^2', '3(x+1)^2'],
    ['(1+2x)^2', '(2x+1)^2'],
    ['(1+x)(1+x^2)', '(x^2+1)(x+1)'],
  ]) assert.equal(same(student, key), true, `${student} is ${key}`);
});

test('the terms beside a rational exponent may stand in any order', () => {
  for (const [student, key] of [
    ['1+y^(1/2)', 'y^(1/2)+1'],
    ['x^(1/3)+x^(1/2)', 'x^(1/2)+x^(1/3)'],
    ['3+x^{2/3}', 'x^{2/3}+3'],
  ]) assert.equal(same(student, key), true, `${student} is ${key}`);
});

test('a different value, another form, or an ambiguous quotient is still refused', () => {
  for (const [student, key] of [
    ['2(4-x)^4', '2(x+4)^4'],
    ['(x-3)^2', '(x+3)^2'],
    ['(x+2)^3', '(x+2)^2'],
    ['2x+8', '2(x+4)'],
    ['2(x+4)', '2x+8'],
    ['x^2+2x+1', '(x+1)^2'],
    ['1-y^(1/2)', 'y^(1/2)+1'],
    ['1+y^(1/3)', 'y^(1/2)+1'],
    // GR04: a plain-text quotient's extent is ambiguous, so it moves nothing.
    ['x-1/x+1', 'x+1/x-1'],
    ['1/x+1', '1+1/x'],
    ['2^(x-1)/3+1', '1+2^(x-1)/3'],
  ]) assert.equal(same(student, key), false, `${student} is not ${key}`);
});

// The live items, through the server's ordinary grader, in every version a
// class of 32 meets.
const lesson = (file) => compileTeacherImport(readFileSync(new URL(`../../teacher-import-jsons/${file}`, import.meta.url), 'utf8')).questions;
const fieldVerdict = (question, fieldId, typed) => {
  const key = Object.fromEntries(question.answerFields.map((field) => [field.id, String(field.answer)]));
  return gradeMultiAnswerResponse(question, { ...key, [fieldId]: typed }, { followThrough }).isCorrect;
};
const swapBinomial = (text) => text.replace(/\(([a-z](?:\^\d+)?)\+(\d+)\)/, '($2+$1)');

test('Honors Radicals L1, Practice 4: the root with its binomial written the other way round is right in every version', () => {
  const question = lesson('algebra2-honors-radicals/L1_nth_Roots.json').find((item) => item.questionId === 'a2r1-p-4');
  const versions = versionsOf(question);
  assert.ok(versions.length >= 8);
  let checked = 0;
  for (const version of versions) {
    const field = version.answerFields.find((item) => item.id === 'simplified');
    const swapped = swapBinomial(String(field.answer));
    if (swapped === String(field.answer)) continue;
    checked += 1;
    assert.equal(fieldVerdict(version, 'simplified', swapped), true, `${swapped} for ${field.answer}`);
    assert.equal(fieldVerdict(version, 'simplified', swapped.replace('+', '-')), false, `${swapped.replace('+', '-')} for ${field.answer}`);
  }
  assert.ok(checked >= 8, `checked ${checked} versions`);
});

test('Honors Radicals L1, Classwork 4 and 8: a base written (5 + q³) or (2 + x) is right', () => {
  const questions = lesson('algebra2-honors-radicals/L1_nth_Roots.json');
  const cw4 = questions.find((item) => item.questionId === 'a2r1-cw-4');
  assert.equal(fieldVerdict(cw4, 'square', '(5+q^3)^2'), true);
  assert.equal(fieldVerdict(cw4, 'simplified', '-(5+q^3)^2'), true);
  assert.equal(fieldVerdict(cw4, 'cyp', '-(2+a^3)^4'), true);
  assert.equal(fieldVerdict(cw4, 'simplified', '(5+q^3)^2'), false, 'the sign still matters');
  const cw8 = questions.find((item) => item.questionId === 'a2r1-cw-8');
  assert.equal(fieldVerdict(cw8, 'cyp', '2(2+x)^5'), true);
  assert.equal(fieldVerdict(cw8, 'fifthPower', '3(2+x)^3'), true);
  assert.equal(fieldVerdict(cw8, 'cyp', '2(2+x)^3'), false);
});

test('Rational Exponents, Classwork 8: the conjugate written 1 + y^(1/2) is right', () => {
  const question = lesson('algebra2-polynomials-radicals/4_Rational_Exponents.json').find((item) => item.questionId === 're-cw-8');
  assert.equal(fieldVerdict(question, 'conjugate', '1+y^(1/2)'), true);
  assert.equal(fieldVerdict(question, 'conjugate', '1-y^(1/2)'), false);
});
