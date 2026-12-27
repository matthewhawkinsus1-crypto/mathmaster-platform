import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

import polynomialGrader from '../../functions/shared/serverGrading/tools/polynomialWorkshop.mjs';
import declaration from '../../functions/shared/serverGrading/declarations/polynomialWorkshop.mjs';
import { resolveToolMode } from '../../functions/shared/serverGrading/toolGraderDefinition.mjs';
import { gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import {
  addSubtractKey,
  areaModelKey,
  polynomialTermsPlainText,
  termPlainText,
} from '../../functions/shared/toolMath/polynomialWorkshop/polynomialMath.mjs';
import { gradeToolCheck } from '../../src/tools/shared/sharedToolGrading.js';
import { validateToolQuestion } from '../../src/tools/toolSchemas.js';
import { compileTeacherImport } from '../../scripts/check-teacher-import.mjs';
import { executableSource, region } from '../platform/helpers/sourceContract.mjs';

/*
 * POLYNOMIAL WORKSHOP: POLYNOMIALS WRITTEN AS TEXT (Algebra II Honors,
 * operations on polynomials).
 *
 * The area model was 2 × 2, in x, with the answer typed as a coefficient list.
 * A question written with `leftFactor` / `rightFactor` now draws any size in
 * any letters — −w(5w² + 3w − 2) is 1 × 3, (c² + 4c − 3)(c + 5) is 3 × 2 — and
 * the student types every cell's product as a term and the product in simplest
 * form. `addSubtract` lines like terms up in columns: subtracting, the student
 * writes the opposite of EVERY term of the second polynomial, combines each
 * column, and writes the result. Every step is a graded part, on the browser
 * and the server alike, so the work on the screen is the answer: a final
 * answer typed without it earns only its own share.
 */

const TYPE = 'polynomialWorkshop';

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

const AREA_3X2 = { type: TYPE, mode: 'multiplyArea', leftFactor: 'c^2+4c-3', rightFactor: 'c+5' };
const AREA_1X3 = { type: TYPE, mode: 'multiplyArea', leftFactor: '-w', rightFactor: '5w^2+3w-2' };
const RIGHT_3X2 = { terms: ['c^3', '5c^2', '4c^2', '20c', '-3c', '-15'], product: 'c^3+9c^2+17c-15' };

test('the any-size area model: rows, columns, cells and product come from the factor text', () => {
  const key = areaModelKey(AREA_3X2);
  assert.deepEqual(key.cells.map(termPlainText), ['c³', '5c²', '4c²', '20c', '−3c', '−15']);
  assert.equal(polynomialTermsPlainText(key.product), 'c³ + 9c² + 17c − 15');
  assert.equal(polynomialTermsPlainText(areaModelKey(AREA_1X3).product), '−5w³ − 3w² + 2w');
  // Several letters, ordered m³, m²n, mn², n³.
  assert.equal(polynomialTermsPlainText(areaModelKey({ leftFactor: 'm+n', rightFactor: 'm^2-3mn+n^2' }).product), 'm³ − 2m²n − 2mn² + n³');
  assert.equal(resolveToolMode(declaration, AREA_3X2), 'multiplyArea');
});

test('every cell is graded, and the product only in simplest form', () => {
  const right = grade(AREA_3X2, RIGHT_3X2);
  assert.equal(right.isCorrect, true);
  assert.equal(right.score, 1);
  assert.equal(right.parts.length, 7, 'six cells and the product');

  // One sign slip in one cell is that cell, not the whole model.
  const slip = grade(AREA_3X2, { ...RIGHT_3X2, terms: ['c^3', '5c^2', '4c^2', '20c', '-3c', '15'] });
  assert.deepEqual(wrongIds(slip), ['term-3-2']);

  // An answer typed without the model earns only its own share.
  const finalOnly = grade(AREA_3X2, { terms: [], product: 'c^3+9c^2+17c-15' });
  assert.equal(finalOnly.isComplete, false);
  assert.equal(finalOnly.score, 1 / 7);

  // Like terms not combined is not the product.
  const uncombined = grade(AREA_3X2, { ...RIGHT_3X2, product: 'c^3+5c^2+4c^2+20c-3c-15' });
  assert.deepEqual(wrongIds(uncombined), ['product']);

  // A cell is ONE term: the product written as a product is work left to do.
  const unmultiplied = grade(AREA_1X3, { terms: ['-w\\cdot5w^2', '-3w^2', '2w'], product: '-5w^3-3w^2+2w' });
  assert.deepEqual(wrongIds(unmultiplied), ['term-1-1']);
  assert.equal(grade(AREA_1X3, { terms: ['-5w^3', '-3w^2', '2w'], product: '2w-3w^2-5w^3' }).isCorrect, true, 'term order is free');
});

test('the binomial area model is untouched: same work, same verdict', () => {
  const legacy = { type: TYPE, mode: 'multiplyArea', leftBinomial: [2, 3], rightBinomial: [1, -4] };
  const result = grade(legacy, { cells: ['2', '-8', '3', '-12'], expanded: '2, -5, -12' });
  assert.equal(result.isCorrect, true);
  assert.deepEqual(result.parts.map((part) => part.id), ['cell-1', 'cell-2', 'cell-3', 'cell-4', 'expanded']);
  // Factor text is what switches the model; binomial work is never read as terms.
  assert.equal(grade(legacy, { terms: ['2x^2', '-8x', '3x', '-12'], product: '2x^2-5x-12' }).isCorrect, false);
});

const SUBTRACT = { type: TYPE, mode: 'addSubtract', operation: 'subtract', firstPolynomial: '3c^3+6c-8', secondPolynomial: '2c^3-4c+1' };

test('subtracting: the opposite of every term, each column, then the result', () => {
  const key = addSubtractKey(SUBTRACT);
  assert.deepEqual(key.added.map(termPlainText), ['−2c³', '4c', '−1']);
  const right = grade(SUBTRACT, { opposites: ['-2c^3', '4c', '-1'], sums: ['c^3', '10c', '-9'], result: 'c^3+10c-9' });
  assert.equal(right.isCorrect, true);
  assert.deepEqual(right.parts.map((part) => part.id), ['opposite-1', 'opposite-2', 'opposite-3', 'sum-1', 'sum-2', 'sum-3', 'result']);

  // A common error: "subtracted only the first term". It shows exactly
  // where it happened.
  const firstOnly = grade(SUBTRACT, { opposites: ['-2c^3', '-4c', '1'], sums: ['c^3', '2c', '-7'], result: 'c^3+2c-7' });
  assert.deepEqual(wrongIds(firstOnly), ['opposite-2', 'opposite-3', 'sum-2', 'sum-3', 'result']);
});

test('a missing term asks nothing to subtract; a column that cancels is a typed 0', () => {
  // (8d² + 5d − 6) − (3d² − 4): the second polynomial has no d term.
  const missing = { type: TYPE, mode: 'addSubtract', operation: 'subtract', firstPolynomial: '8d^2+5d-6', secondPolynomial: '3d^2-4' };
  const right = grade(missing, { opposites: ['-3d^2', '', '4'], sums: ['5d^2', '5d', '-2'], result: '5d^2+5d-2' });
  assert.equal(right.isCorrect, true);
  assert.deepEqual(right.parts.filter((part) => part.id.startsWith('opposite')).map((part) => part.id), ['opposite-1', 'opposite-3'], 'no free part for the empty column');

  // (6 + 9t − 4t²) − (6 + 2t − 4t²) = 7t: two columns cancel.
  const cancelling = { type: TYPE, mode: 'addSubtract', operation: 'subtract', firstPolynomial: '6+9t-4t^2', secondPolynomial: '6+2t-4t^2' };
  const cancels = { opposites: ['4t^2', '-2t', '-6'], sums: ['0', '7t', '0'], result: '7t' };
  assert.equal(grade(cancelling, cancels).isCorrect, true);
  const blank = grade(cancelling, { ...cancels, sums: ['', '7t', ''] });
  assert.equal(blank.isComplete, false, 'cancelling is a step the student shows');
  assert.equal(blank.isCorrect, false);
});

test('adding lines the second polynomial up as written: no opposites to type', () => {
  const add = { type: TYPE, mode: 'addSubtract', operation: 'add', firstPolynomial: '5x^2-8x+2', secondPolynomial: '-3x^2-4x-7' };
  const right = grade(add, { sums: ['2x^2', '-12x', '-5'], result: '2x^2-12x-5' });
  assert.equal(right.isCorrect, true);
  assert.deepEqual(right.parts.map((part) => part.id), ['sum-1', 'sum-2', 'sum-3', 'result']);
  // Several letters: (2c + 7d) + (5c − 9d).
  assert.equal(grade({ type: TYPE, mode: 'addSubtract', operation: 'add', firstPolynomial: '2c+7d', secondPolynomial: '5c-9d' }, { sums: ['7c', '-2d'], result: '7c-2d' }).isCorrect, true);
});

test('a question the workshop cannot draw is not graded against the student', () => {
  for (const question of [
    { type: TYPE, mode: 'multiplyArea', leftFactor: '2x+3x', rightFactor: 'x' },
    { type: TYPE, mode: 'multiplyArea', leftFactor: 'x+1' },
    { type: TYPE, mode: 'addSubtract', operation: 'times', firstPolynomial: 'x', secondPolynomial: 'x' },
    { type: TYPE, mode: 'addSubtract', operation: 'add', firstPolynomial: 'x' },
  ]) {
    const result = polynomialGrader.grade(question, {});
    assert.equal(result.graded, false, JSON.stringify(question));
    assert.equal(validateToolQuestion(question).isValid, false, `Pre-Flight refuses ${JSON.stringify(question)}`);
  }
});

test('Pre-Flight accepts the new shapes', () => {
  const errors = (question) => validateToolQuestion(question).errors;
  assert.deepEqual(errors({ type: TYPE, toolId: TYPE, mode: 'multiplyArea', leftFactor: '-w', rightFactor: '5w^2+3w-2' }), []);
  assert.deepEqual(errors({ type: TYPE, toolId: TYPE, mode: 'addSubtract', operation: 'subtract', firstPolynomial: '3c^3+6c-8', secondPolynomial: '2c^3-4c+1' }), []);
  assert.deepEqual(errors({ type: TYPE, toolId: TYPE, mode: 'multiplyArea', leftBinomial: [2, 3], rightBinomial: [1, -4] }), []);
});

test('a V5 lesson compiles the new shapes with their fields, and invents none', () => {
  const doc = {
    schemaVersion: 5,
    assignment: { title: 'Operations on polynomials', courseId: 'algebra2', folder: 'Algebra II', instructionalPurpose: 'lesson', gradingPurpose: 'classwork' },
    sections: [{ id: 'classwork', role: 'classwork', title: 'Classwork', questions: [
      { questionId: 'area', standard: 'A2.7B', studentActions: ['multiplyPolynomials'], dok: 2, difficultyBand: 2, prompt: 'Find (c² + 4c − 3)(c + 5).', polynomial: { leftFactor: 'c^2+4c-3', rightFactor: 'c+5' } },
      { questionId: 'subtract', standard: 'A2.7B', studentActions: ['subtractPolynomials'], dok: 2, difficultyBand: 2, prompt: 'Simplify.', polynomial: { operation: 'subtract', firstPolynomial: '3c^3+6c-8', secondPolynomial: '2c^3-4c+1' } },
      { questionId: 'binomials', standard: 'A2.7B', studentActions: ['multiplyPolynomials'], dok: 2, difficultyBand: 2, prompt: 'Find (2x + 3)(x − 4).', polynomial: { leftBinomial: [2, 3], rightBinomial: [1, -4] } },
    ] }],
  };
  const compiled = compileTeacherImport(JSON.stringify(doc));
  const [area, subtract, binomials] = compiled.questions;
  assert.equal(area.type, TYPE);
  assert.equal(area.mode, 'multiplyArea');
  assert.equal(area.leftFactor, 'c^2+4c-3');
  assert.equal(area.rightFactor, 'c+5');
  assert.equal(subtract.mode, 'addSubtract');
  assert.deepEqual([subtract.operation, subtract.firstPolynomial, subtract.secondPolynomial], ['subtract', '3c^3+6c-8', '2c^3-4c+1']);
  for (const field of ['leftFactor', 'rightFactor', 'operation', 'firstPolynomial', 'secondPolynomial']) {
    assert.equal(Object.prototype.hasOwnProperty.call(binomials, field), false, `${field} is not invented`);
  }
});

test('the screen routes factor text to the any-size model, ahead of the binomial one', () => {
  const code = executableSource(fs.readFileSync('src/tools/polynomialWorkshop/PolynomialWorkshop.jsx', 'utf8'));
  const router = region(code, 'export default function PolynomialWorkshop', '\nfunction ', 'router');
  const anySize = router.indexOf("if (mode === 'multiplyArea' && writesFactors(questionData)) return <MultiplyFactors ");
  const binomial = router.indexOf("if (mode === 'multiplyArea') return <MultiplyArea ");
  assert.ok(anySize >= 0, 'the any-size model is routed');
  assert.ok(binomial > anySize, 'before the binomial model, which would draw the default problem');
  assert.match(router, /if \(mode === 'addSubtract'\) return <AddSubtract /);
  // The work a view reports is the work the grader reads.
  assert.match(region(code, 'function MultiplyFactors(', '\n}', 'MultiplyFactors'), /const work=\{terms,product\};/);
  assert.match(region(code, 'function AddSubtract(', '\n}', 'AddSubtract'), /const work=\{opposites,sums,result:answer\};/);
});
