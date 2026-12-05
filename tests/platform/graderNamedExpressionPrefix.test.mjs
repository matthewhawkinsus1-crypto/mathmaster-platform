/*
 * "P(x) = …" IN A BOX THAT ASKS FOR P(x) (the Algebra II polynomials and
 * radicals content audit, 2026-12-05).
 *
 * A box labelled "P(x) in factored form" refused `P(x)=(x+2)(x-1)(x-3)`: the
 * factored-form comparator reads an expression, and the student had written
 * the box's own name in front of it. PR #714 met the same refusal in the Unit
 * Test and listed `P(x)=…` and `y=…` as accepted answers there, which takes
 * only the key's own order. Live lessons have four such boxes (Honors
 * Remainder & Factor Theorems, Classwork 3 and 9, Practice 6 and 7) and two
 * labelled "f(x) =".
 *
 * A form-specific box (factoredForm, simplestRadicalForm) whose key is an
 * expression now reads past a leading `P(x) =`, `f(x)=` or `y =`. The rest is
 * graded exactly as before, so an expanded or wrong answer after the name is
 * still wrong, and a key that is an equation is untouched.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { matchesFieldAnswer } from '../../functions/shared/answerUtils.mjs';
import '../../functions/shared/formSpecificFieldGrading.mjs';
import { compileTeacherImport } from '../../scripts/check-teacher-import.mjs';
import { gradeMultiAnswerResponse } from '../../functions/shared/ordinaryResponseGrading.mjs';
import * as followThrough from '../../functions/shared/followThrough.mjs';
import '../../functions/shared/serverGrading/serverResponseGrading.mjs';

const factored = { gradingMode: 'factoredForm', answer: '(x+2)(x-1)(x-3)' };

test('the box\'s own name before a factored answer is read past', () => {
  for (const typed of [
    'P(x)=(x+2)(x-1)(x-3)',
    'P(x) = (x-3)(x+2)(x-1)',
    'f(x)=(x-1)(x+2)(x-3)',
    'y = (x+2)(x-3)(x-1)',
    'P\\left(x\\right)=(x-3)(x+2)(x-1)',
  ]) assert.equal(matchesFieldAnswer(typed, factored), true, typed);
});

test('what follows the name is graded as before', () => {
  for (const typed of [
    'P(x)=x^3-2x^2-5x+6', // expanded: not factored
    'P(x)=(x+2)(x-1)(x+3)', // a different factor
    'x=(x+2)(x-1)(x-3)', // not a name for the expression
    'P(x)=',
    'P(x)=P(x)',
    '(x+2)(x-1)(x-3)=P(x)',
  ]) assert.equal(matchesFieldAnswer(typed, factored), false, typed);
  const radical = { gradingMode: 'simplestRadicalForm', answer: '3√7' };
  assert.equal(matchesFieldAnswer('y=3√7', radical), true);
  assert.equal(matchesFieldAnswer('f(x)=√63', radical), false, 'still not simplified');
});

test('a key that is an equation keeps its own reading', () => {
  const equation = { gradingMode: 'factoredForm', answer: 'y=(x+2)(x-1)' };
  assert.equal(matchesFieldAnswer('y=(x+2)(x-1)', equation), true);
  assert.equal(matchesFieldAnswer('(x+2)(x-1)', equation), false, 'the name is not dropped from the key');
});

test('Honors Remainder & Factor Theorems: "P(x) = …" is right in every P(x) box, in any factor order', () => {
  const { questions } = compileTeacherImport(readFileSync(new URL('../../teacher-import-jsons/algebra2-polynomials-radicals-honors/2_Remainder_and_Factor_Theorems_Honors.json', import.meta.url), 'utf8'));
  let checked = 0;
  for (const question of questions.filter((item) => item.type === 'multiAnswer')) {
    for (const field of question.answerFields.filter((item) => item.gradingMode === 'factoredForm' && /^(P|f)\(x\)/.test(item.label || ''))) {
      const key = Object.fromEntries(question.answerFields.map((item) => [item.id, String(item.answer)]));
      const factors = String(field.answer).match(/\([^()]*\)/g);
      const lead = String(field.answer).slice(0, String(field.answer).indexOf('('));
      const reordered = `${lead}${[...factors].reverse().join('')}`;
      const grade = (typed) => gradeMultiAnswerResponse(question, { ...key, [field.id]: typed }, { followThrough }).isCorrect;
      assert.equal(grade(`P(x)=${reordered}`), true, `${question.questionId}: P(x)=${reordered}`);
      assert.equal(grade(`P(x)=${reordered.replace(/\(x([+-])/, (all, sign) => `(x${sign === '+' ? '-' : '+'}`)}`), false, `${question.questionId}: a sign changed`);
      checked += 1;
    }
  }
  assert.ok(checked >= 5, `${checked} boxes`);
});
