// The polynomial workshop allowed 0.01 either way however small the value, so 0 was right for P(0.2) = 0.008.
import assert from 'node:assert/strict';
import test from 'node:test';
import grader from '../../functions/shared/serverGrading/tools/polynomialWorkshop.mjs';
import { gradeWorkWithGrader } from '../../functions/shared/serverGrading/toolWorkGrading.mjs';

const marks = (question, work) => Object.fromEntries(gradeWorkWithGrader({ grader, question: { type: 'polynomialWorkshop', ...question }, work }).parts.map((part) => [part.id, part.isCorrect]));
const CUBE = { mode: 'factorZero', coefficients: [1, 0, 0, 0], candidateRoot: 0.2 };
const value = (question, typed) => marks(question, { value: typed, factorChoice: 'no' }).value;

test('a small P(r) is right within a twentieth of it, and never as 0', () => {
  for (const typed of ['0.008', '1/125', '0.0084', '0.0076']) assert.equal(value(CUBE, typed), true, typed);
  for (const typed of ['0', '0.01', '0.0085', '0.0075', '-0.001']) assert.equal(value(CUBE, typed), false, typed);
  const minus = { ...CUBE, candidateRoot: -0.2 };
  assert.equal(value(minus, '-0.0084'), true);
  assert.equal(value(minus, '0'), false);
});

test('a value that is zero still takes 0, and from 0.2 up nothing changes', () => {
  // 0.1² + 0.2(0.1) − 0.03 is meant as 0; the machine leaves a little.
  const meant = { mode: 'factorZero', coefficients: [1, 0.2, -0.03], candidateRoot: 0.1 };
  assert.equal(value(meant, '0'), true);
  assert.equal(value({ mode: 'factorZero', coefficients: [1, 0], candidateRoot: 0 }, '0.005'), true);
  const third = { mode: 'factorZero', coefficients: [1, 0], candidateRoot: 1 / 3 };
  for (const [typed, right] of [['0.33', true], ['0.34', true], ['0.32', false]]) assert.equal(value(third, typed), right, typed);
});

test('the area cells, the coefficient lists, the synthetic rows and the quotient read a small value the same way', () => {
  const area = { mode: 'multiplyArea', leftBinomial: [0.1, 1], rightBinomial: [0.1, 2] };
  assert.deepEqual(Object.values(marks(area, { cells: ['0', '0.2', '0.1', '2'], expanded: '0, 0.3, 2' })), [false, true, true, true, false]);
  assert.deepEqual(Object.values(marks(area, { cells: ['0.01', '0.2', '0.1', '2'], expanded: '0.01, 0.3, 2' })), [true, true, true, true, true]);
  // (0.08x + 1)(0.1x + 2) = 0.008x² + 0.26x + 2, the whole list read at once.
  const small = { mode: 'multiplyArea', leftBinomial: [0.08, 1], rightBinomial: [0.1, 2] };
  const list = (first) => Object.values(marks(small, { cells: ['0.008', '0.16', '0.1', '2'], expanded: `${first}, 0.26, 2` }));
  assert.deepEqual(list('0.008'), [true, true, true, true, true]);
  assert.deepEqual(list('0'), [true, true, true, true, false]);
  // 0.008x² + 1 over x − 1: 0.008x + 0.008, remainder 1.008.
  const table = { mode: 'synthetic', dividend: [0.008, 0, 1], candidateRoot: 1, ask: ['quotient', 'value'] };
  const work = (small, quotient) => ({ root: '1', top: [small, '0', '1'], middle: [small, small], bottom: [small, small, '1.008'], quotient, value: '1.008' });
  const right = marks(table, work('0.008', '0.008x + 0.008'));
  const zero = marks(table, work('0', '0'));
  for (const id of ['coefficients', 'products', 'sums']) assert.deepEqual([right[id], zero[id]], [true, false], id);
  assert.deepEqual([right.quotient, zero.quotient], [true, false]);
});
