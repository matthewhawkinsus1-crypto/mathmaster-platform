/*
 * POLISH ROW 678: FAILS TODAY, ON PURPOSE. Not in the test folder and not to land: it waits for the integrator's written
 * yes and the owner's. Copy it to tests/platform/roundedRootDecision.test.mjs in a checkout to run it.
 *
 * Solve the square root of (3x - 1) = 1. The answer is 2/3, and the marker takes 0.667 and 0.67 for it. It then asks
 * whether that number solves the equation. "Solution" is the true word, however the number was typed. Today the word is
 * compared with what the rounded number gives, which is not quite 1, so "solution" is marked wrong and "extraneous" right.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import grader from '../../functions/shared/serverGrading/tools/signSolutionAnalyzer.mjs';

const mark = (equation, typed, sides, decision) => {
  const result = grader.grade(
    { type: 'signSolutionAnalyzer', mode: 'radicalSolve', radicalEquation: equation.radicalEquation },
    { ...equation.work, candidates: typed, rows: [{ ...sides, decision }], finalAnswer: equation.final ?? typed },
  );
  return result.parts.find((part) => part.id === 'check').isCorrect;
};
const TWO_THIRDS = { radicalEquation: { index: 2, radicand: { m: 3, b: -1 }, rhs: { m: 0, b: 1 } }, work: { isolated: '1', raised: '1' } };

for (const typed of ['2/3', '0.667', '0.67']) {
  test(`${typed} for 2/3: "solution" is right`, () => assert.equal(mark(TWO_THIRDS, typed, { left: '1', right: '1' }, 'solution'), true));
  test(`${typed} for 2/3: "extraneous" is wrong`, () => assert.equal(mark(TWO_THIRDS, typed, { left: '1', right: '1' }, 'extraneous'), false));
}
