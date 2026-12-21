/*
 * THE SHARED GRADER WHILE THE SWITCH IS OFF (as shipped): it grades nothing.
 * Every technique item answers ungraded 'calculator-techniques-off', so no
 * path that called it could credit one.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';

const ITEM = Object.freeze({
  questionId: 'q-tech',
  type: 'calculatorTechnique',
  toolId: 'calculatorTechnique',
  calculatorPolicy: 'graphing',
  calculatorTechnique: { id: 'solveByGraphingEachSide', mode: 'learn', equation: '0.4x + 15 = 55', units: 'GB' },
});

test('off: the shared grader (if anything calls it) grades nothing, even the whole routine', async () => {
  const { calculatorTechniqueGrader, CALCULATOR_TECHNIQUES_OFF } = await import('../../functions/shared/serverGrading/tools/calculatorTechnique.mjs');
  const { readSolveByGraphingItem, solveByGraphingReferenceWork } = await import('../../functions/shared/calculatorTechniques/solveByGraphingEachSide.mjs');
  const work = solveByGraphingReferenceWork(readSolveByGraphingItem(ITEM));
  const result = calculatorTechniqueGrader().grade(ITEM, work);
  assert.equal(result.graded, false);
  assert.equal(result.reason, CALCULATOR_TECHNIQUES_OFF);
});

test('off: nothing has set the build constant in this process', () => {
  assert.equal(globalThis.__CALCULATOR_TECHNIQUES__, undefined);
});
