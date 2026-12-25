// The complex plane lab allowed 0.01 (0.02 for a power's magnitude) either way however small the value, so 0 was right for 1/125.
import assert from 'node:assert/strict';
import test from 'node:test';
import grader from '../../functions/shared/serverGrading/tools/complexPlaneLab.mjs';
import { gradeWorkWithGrader } from '../../functions/shared/serverGrading/toolWorkGrading.mjs';
import { buildComplexPlaneLabReview } from '../../src/tools/shared/reviews/complexPlaneLabReview.js';

const marks = (question, work) => Object.fromEntries(gradeWorkWithGrader({ grader, question: { type: 'complexPlaneLab', ...question }, work }).parts.map((part) => [part.id, part.isCorrect]));

const quotient = (re, w, typed) => marks({ mode: 'division', z: { re, im: 0 }, w: { re: w, im: 0 } }, { conjugateRe: String(w), conjugateIm: '0', real: typed, imaginary: '0' })['quotient-real'];

test('a small quotient is right within a twentieth of it, and never as 0', () => {
  for (const typed of ['1/125', '0.008', '0.0084', '0.0076']) assert.equal(quotient(1, 125, typed), true, typed);
  for (const typed of ['0', '0.01', '0.0085', '-0.001']) assert.equal(quotient(1, 125, typed), false, typed);
  assert.equal(quotient(-1, 125, '-0.0084'), true);
  assert.equal(quotient(-1, 125, '0'), false);
});

test('a part, a magnitude, a power and a root read a small value the same way', () => {
  const small = { mode: 'features', z: { re: 0.003, im: 0.004 } };
  assert.deepEqual(marks(small, { magnitudeAnswer: '0.005', conjugateRe: '0.003', conjugateIm: '-0.004' }), { magnitude: true, 'conjugate-real': true, 'conjugate-imaginary': true });
  assert.deepEqual(marks(small, { magnitudeAnswer: '0', conjugateRe: '0', conjugateIm: '0.004' }), { magnitude: false, 'conjugate-real': false, 'conjugate-imaginary': false });
  const cube = { mode: 'powers', z: { re: 0.2, im: 0 }, exponent: 3 };
  assert.deepEqual(marks(cube, { real: '0.008', imaginary: '0', magnitude: '0.008' }), { real: true, imaginary: true, magnitude: true });
  assert.deepEqual(marks(cube, { real: '0', imaginary: '0', magnitude: '0.02' }), { real: false, imaginary: true, magnitude: false });
  const roots = { mode: 'quadraticRoots', quadratic: { a: 1, b: -0.01, c: 0.000041 } };
  assert.equal(marks(roots, { r1Re: '0.005', r1Im: '0.004', r2Re: '0.005', r2Im: '-0.004' }).roots, true);
  assert.equal(marks(roots, { r1Re: '0', r1Im: '0', r2Re: '0', r2Im: '0' }).roots, false);
});

test('a value that is zero still takes 0, and larger values are read as before', () => {
  // (1 + i)² is 2i; its real part is meant as 0.
  assert.deepEqual(marks({ mode: 'powers', z: { re: 1, im: 1 }, exponent: 2 }, { real: '0', imaginary: '2', magnitude: '2.015' }), { real: true, imaginary: true, magnitude: true });
  for (const [typed, right] of [['0.33', true], ['0.34', true], ['0.32', false]]) assert.equal(quotient(1, 3, typed), right, typed);
});

test('the worked solution never rounds a small value to one marked wrong', () => {
  for (const w of [7, 11, 13, 70, 130, 700]) {
    const question = { type: 'complexPlaneLab', mode: 'division', z: { re: 1, im: 0 }, w: { re: w, im: 0 } };
    const review = buildComplexPlaneLabReview(question);
    assert.ok(review, String(w));
    const rounded = JSON.stringify(review).match(/(?:≈|approx) ?(-?0(?:\.\d+)?)/g) || [];
    for (const found of rounded) assert.equal(quotient(1, w, found.match(/-?0(?:\.\d+)?$/)[0]), true, `1/${w}: ${found}`);
    assert.ok(rounded.length, `1/${w} is stated as a decimal`);
  }
});
