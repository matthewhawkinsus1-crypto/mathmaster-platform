import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { parseCoefficientList } from '../../functions/shared/toolMath/polynomialWorkshop/polynomialMath.mjs';
import { gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { buildToolResponse } from '../../functions/shared/serverGrading/toolResponseContract.mjs';
import { compileTeacherImport } from '../../scripts/check-teacher-import.mjs';

/*
 * A MINUS IN THE POLYNOMIAL WORKSHOP'S COEFFICIENT LIST IS A MINUS
 * (content audit of Algebra II Honors Module 1, 2026-12-05).
 *
 * The area-model view asks for the four cells and then the expanded product as
 * a coefficient list. The cells are read with parseNumericAnswer, which has
 * always taken the true minus (U+2212) and the dashes; the list was read with
 * a bare Number(), which drops `−5` without a word. So in L4 Operations on
 * Functions, classwork 3 (f(x) = 2x + 3, g(x) = x − 4), a student who copied
 * the minus from the prompt had every cell right and the product
 * `2, −5, −12` marked wrong.
 */

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');

test('the coefficient list reads the true minus and the dashes as a minus', () => {
  assert.deepEqual(parseCoefficientList('2, −5, −12'), [2, -5, -12]);
  assert.deepEqual(parseCoefficientList('2, –5, —12'), [2, -5, -12]);
  assert.deepEqual(parseCoefficientList('2, -5, -12,'), [2, -5, -12]);
  // Still nothing else: a word is not a coefficient.
  assert.deepEqual(parseCoefficientList('2, five, -12'), [2, -12]);
});

test('L4 classwork 3: the expanded product with a true minus is right, and a wrong sign is still wrong', () => {
  const { questions } = compileTeacherImport(read('teacher-import-jsons/algebra2-honors-module1/L4_Operations_on_Functions_Composition.json'));
  const question = questions.find((q) => q.questionId === 'q_classwork-2_2_3');
  assert.match(question.prompt, /f\(x\)=2x\+3 and g\(x\)=x−4/);
  const grade = (expanded) => gradeServerResponse({
    question,
    response: JSON.parse(JSON.stringify(buildToolResponse({ question, toolId: 'polynomialWorkshop', mode: question.mode, work: { cells: ['2', '−8', '3', '−12'], expanded } }))),
  });
  assert.equal(grade('2, -5, -12').isCorrect, true, 'the key');
  assert.equal(grade('2, −5, −12').isCorrect, true, 'the true minus');
  assert.equal(grade('2, 5, −12').isCorrect, false, 'the middle sign lost');
  assert.equal(grade('2, −11, −12').isCorrect, false, 'the outer and inner products subtracted');
});
