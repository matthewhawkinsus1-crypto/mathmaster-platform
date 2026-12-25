// The radical solve view allowed 0.01 either way however small the value, so 0 was right for a side of 0.008.
import assert from 'node:assert/strict';
import test from 'node:test';
import grader from '../../functions/shared/serverGrading/tools/signSolutionAnalyzer.mjs';
import { gradeWorkWithGrader } from '../../functions/shared/serverGrading/toolWorkGrading.mjs';
import { linearReadout } from '../../src/tools/signSolutionAnalyzer/radicalSolveReadout.js';
import { sameRadicalValueSet } from '../../functions/shared/toolMath/signSolutionAnalyzer/signSolutionMath.mjs';

const marks = (question, work) => Object.fromEntries(gradeWorkWithGrader({ grader, question: { type: 'signSolutionAnalyzer', ...question }, work }).parts.map((part) => [part.id, part.isCorrect]));

// √x = 0.008, so x = 0.000064.
const SMALL = { mode: 'radicalSolve', radicalEquation: { index: 2, coefficient: 1, radicand: { m: 1, b: 0 }, outside: 0, rhs: { m: 0, b: 0.008 }, variable: 'x' } };
const work = (side, x) => ({ isolated: side, raised: x, candidates: x, rows: [{ left: side, right: side, decision: 'solution' }], finalAnswer: x });
const solve = (question, typed) => marks(question, typed);

test('small sides and candidates are right within a twentieth of them, and never as 0', () => {
  assert.ok(Object.values(solve(SMALL, work('0.008', '0.000064'))).every(Boolean), JSON.stringify(solve(SMALL, work('0.008', '0.000064'))));
  const zero = solve(SMALL, work('0', '0'));
  assert.deepEqual([zero.isolate, zero.raise, zero.candidates, zero.final], [false, false, false, false]);
  const near = solve(SMALL, { ...work('0.0084', '0.000064'), rows: [{ left: '0', right: '0', decision: 'solution' }] });
  assert.deepEqual([near.isolate, near.check], [true, false]);
});

test('a side that is 0 at the exact candidate is still 0 beside a rounded one', () => {
  // √(x + 1/3) + 1 = 3x − 2: x = 13/9, and 2/3 is extraneous (2 against 0). At the typed 0.667 the right side is 0.001.
  const question = { mode: 'radicalSolve', radicalEquation: { index: 2, coefficient: 1, radicand: { m: 1, b: 1 / 3 }, outside: 1, rhs: { m: 3, b: -2 }, variable: 'x' } };
  const check = (right) => marks(question, { candidates: '0.667, 13/9', rows: [{ left: '2', right, decision: 'extraneous' }, { left: '7/3', right: '7/3', decision: 'solution' }] });
  assert.deepEqual([check('0').candidates, check('0').check, check('0.001').check, check('0.02').check], [true, true, true, false]);
});

test('every typed value needs a value of its own, and every value a typed one', () => {
  assert.equal(sameRadicalValueSet([0.015, 0.008], [0.008, 0.015]), true);
  assert.equal(sameRadicalValueSet([0.008, 0.008], [0.008, 0.015]), false, '0.015 has no typed value');
  assert.equal(sameRadicalValueSet([0.008, 0.012], [0.008, 0.008]), false, '0.012 is no value');
});

test('from 0.2 up nothing changes', () => {
  const question = { mode: 'radicalSolve', radicalEquation: { index: 2, coefficient: 1, radicand: { m: 1, b: 0 }, outside: 0, rhs: { m: 0, b: 1 / 3 }, variable: 'x' } };
  for (const [side, right] of [['0.33', true], ['0.34', true], ['0.32', false]]) assert.equal(marks(question, work(side, '1/9')).isolate, right, side);
});

test('the equation prints a small number so that a copy of it is marked right', () => {
  for (const [value, printed] of [[0.00064, '0.00064'], [-0.00004, '−0.00004'], [0.00000064, '0.00000064'], [0.0123, '0.0123'], [1 / 3, '0.3333'], [2.5, '2.5'], [0, '0']]) {
    assert.equal(linearReadout(0, value), printed);
    const question = { ...SMALL, radicalEquation: { ...SMALL.radicalEquation, rhs: { m: 0, b: value } } };
    assert.equal(marks(question, { isolated: printed }).isolate, true, printed);
  }
});
