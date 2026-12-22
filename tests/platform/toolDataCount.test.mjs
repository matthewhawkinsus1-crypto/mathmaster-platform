// What each count of scripts/report-tool-data-gaps.mjs judges, one stored
// question at a time. The command itself, on a Firestore emulator, is
// tests/integration/toolDataGapsReport.test.mjs.
import test from 'node:test';
import assert from 'node:assert/strict';
import { questionToolData } from '../../scripts/lib/toolDataGapsReport.mjs';
import { gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { buildToolResponse } from '../../functions/shared/serverGrading/toolResponseContract.mjs';
import { generateQuestion } from '../../src/problemGenerator.js';

const judged = (question) => {
  const { gaps, agreed, filled, drawnOver, unbuilt } = questionToolData({ prompt: 'P', questionId: 'q', ...question });
  assert.equal(unbuilt, false, 'the question was built');
  return { gaps, agreed, filled, drawnOver };
};
const NOTHING = { gaps: [], agreed: [], filled: [], drawnOver: false };
const quadratic = { type: 'quadratic', a: 2, h: 2, k: -8 };
const line = { type: 'linear', a: 3, h: 0, k: -7 };
const without = (source, field) => Object.fromEntries(Object.entries(source).filter(([name]) => name !== field));

const COMPLETE = {
  factoring: { type: 'polynomialWorkshop', mode: 'factorQuadratic', coefficients: [1, 7, 12] },
  graphAnalysis: { type: 'graphAnalysis', functionSpec: quadratic },
  functionGraph: { type: 'functionGraph', functionSpec: { type: 'linear', m: 2, b: -8 } },
  investigation: { type: 'functionInvestigation2', mode: 'features', function: quadratic },
  inverse: { type: 'inverseCompositionLab', mode: 'inverse', f: line },
  operations: { type: 'functionOperationsLab', f: quadratic, g: { type: 'linear', a: 4, h: 1, k: -3 }, operations: ['sum'] },
  transformations: { type: 'transformationsLab', function: quadratic, target: { type: 'quadratic', a: 1, h: 0, k: 0 } },
  region: { type: 'systemsWorkspace', mode: 'inequalities', inequalities: [{ m: 1, b: 2, relation: '>=' }, { m: -2, b: 5, relation: '<' }], testPoint: { x: 0, y: 3 } },
  matrices: { type: 'matrixLab', mode: 'operate', matrices: { A: { rows: [[1, 2], [3, 4]] }, B: { rows: [[5, 6], [7, 8]] } }, operation: 'add', left: 'A', right: 'B' },
  radical: { type: 'radicalWorkshop', mode: 'toExponent', index: 3, base: 'x', power: 5 },
  interval: { type: 'intervalNumberLine', intervals: [{ min: 1, max: 4, minClosed: true, maxClosed: false }] },
};

test('a question with all its numbers is in no count', () => {
  Object.entries(COMPLETE).forEach(([name, question]) => assert.deepEqual(judged(question), NOTHING, name));
  // Written with points, a line's slope and intercept, or two standard-form
  // boundaries: nothing is left out.
  assert.deepEqual(judged({ type: 'functionGraph', functionSpec: { type: 'linear', slope: 2, intercept: 5 } }), NOTHING);
  assert.deepEqual(judged({ ...COMPLETE.region, inequalities: [{ A: 1, B: 2, C: 3, relation: '<=' }, { m: 1, b: 2, relation: '>=' }] }), NOTHING);
});

test("the tool's own example is counted as the example, whatever else is read", () => {
  const { gaps } = judged({ type: 'polynomialWorkshop', mode: 'factorQuadratic', polynomial: 'x^2+7x+12' });
  assert.deepEqual(gaps, ['polynomialWorkshop: coefficients missing']);
});

test('each number a tool has an agreed value for is counted when it is left out, by name', () => {
  const CASES = [
    [{ ...COMPLETE.graphAnalysis, functionSpec: without(quadratic, 'h') }, 'graphAnalysis: functionSpec.h left out'],
    [{ ...COMPLETE.functionGraph, functionSpec: { type: 'linear', m: 2 } }, 'functionGraph: functionSpec.b left out'],
    [{ ...COMPLETE.functionGraph, functionSpec: { type: 'exponential', a: 1, h: 0, k: 0 } }, 'functionGraph: functionSpec.base left out'],
    [{ ...COMPLETE.investigation, function: without(quadratic, 'k') }, 'functionInvestigation2: function.k left out'],
    [{ ...COMPLETE.operations, g: { type: 'linear', a: 4, k: -3 } }, 'functionOperationsLab: g.h left out'],
    [{ ...COMPLETE.transformations, function: without(quadratic, 'a') }, 'transformationsLab: function.a left out'],
    [{ ...COMPLETE.region, inequalities: [{ m: 1, relation: '>=' }, { m: -2, b: 5, relation: '<' }] }, 'systemsWorkspace: inequalities[].b left out'],
    [without(COMPLETE.matrices, 'operation'), 'matrixLab: operation left out'],
    [without(COMPLETE.radical, 'index'), 'radicalWorkshop: index left out'],
    [without(COMPLETE.radical, 'power'), 'radicalWorkshop: power left out'],
    [{ ...COMPLETE.interval, intervals: [{ min: 1, max: 4, minClosed: true }] }, 'intervalNumberLine: intervals[].maxClosed left out'],
  ];
  CASES.forEach(([question, field]) => assert.deepEqual(judged(question).agreed, [field]));
});

test('a line the import may have filled in is counted apart, and so is a line meant that way', () => {
  assert.deepEqual(judged({ ...COMPLETE.inverse, f: { ...line, k: 0 } }), { ...NOTHING, filled: ['inverseCompositionLab: f.k stored as 0'] });
  assert.deepEqual(judged({ ...COMPLETE.functionGraph, functionSpec: { type: 'linear', m: 1, b: 4 } }), { ...NOTHING, filled: ['functionGraph: functionSpec.m stored as 1'] });
});

test("a number line is counted when its author's numbers are drawn over, and not when it draws from a range", () => {
  const authored = { type: 'numberLine', prompt: 'P', questionId: 'q', choices: [3, 4, 5], answer: 5 };
  assert.equal(judged(authored).drawnOver, true);
  assert.equal(judged({ type: 'numberLine', generator: { targetRange: [-5, 5], spacing: 1 }, answer: 5 }).drawnOver, false);
  assert.equal(judged({ type: 'numberLine' }).drawnOver, false, 'an author who gave no numbers lost none');
  // Why it is under WRONG: no student is asked for the author's 5.
  const targets = ['a', 'b', 'c', 'd'].map((student) => generateQuestion(authored, `${student}|variant:0`).target);
  assert.ok(targets.every(Number.isFinite));
  assert.ok(new Set(targets).size > 1, 'the target differs from student to student');
});

// Why the left-out numbers are to be looked at: the same right answer, on the
// question as written and as stored when one number sat under a name the
// import dropped.
test('a right answer is marked wrong when the number left out was one the author wrote', () => {
  const marked = (question, work) => {
    const result = gradeServerResponse({ question, response: buildToolResponse({ question, toolId: question.type, contractVersion: 1, work }) });
    assert.equal(result.graded, true);
    return result.isCorrect;
  };
  const right = { coefficient: '1', base: 'x', numerator: '5', denominator: '3' };
  assert.equal(marked(COMPLETE.radical, right), true);
  assert.equal(marked(without(COMPLETE.radical, 'index'), right), false);
  const composed = { type: 'inverseCompositionLab', mode: 'composition', f: { type: 'linear', a: 2, h: 0, k: 5 }, g: { type: 'linear', a: 3, h: 0, k: -4 } };
  const both = { x: '6', fogAnswer: '33', gofAnswer: '47' };
  assert.equal(marked(composed, both), true);
  assert.equal(marked({ ...composed, f: { ...composed.f, k: 0 } }, both), false);
});
