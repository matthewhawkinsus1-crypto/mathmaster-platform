/*
 * DATA-MODEL-KEEPS-ITS-FAMILY: what an author says about how a data question
 * is marked reaches the grader through the V5 import. `expectedModel: "linear"`
 * used to be dropped, and whichever family fitted closest was marked right
 * instead of the author's.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import dataModelingGrader from '../../functions/shared/serverGrading/tools/dataModelingLab.mjs';
import { gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { gradeWorkWithGrader } from '../../functions/shared/serverGrading/toolWorkGrading.mjs';
import { DATA_MODELING_MODES } from '../../functions/shared/toolMath/dataModeling/dataModelingPlan.mjs';
import { parseAssignmentBlueprintText, validateAssignmentQuestions } from '../../src/assignmentBlueprint.js';

// Nearly a line, and a parabola always fits at least as closely.
const POINTS = [[1, 2.1], [2, 3.9], [3, 6.2], [4, 8.3], [5, 9.8], [6, 12.4]];
const imported = (fields = {}, studentActions = ['analyzeData']) => validateAssignmentQuestions(parseAssignmentBlueprintText(JSON.stringify({
  schemaVersion: 5,
  assignment: { title: 'P', courseId: 'algebra2' },
  sections: [{ role: 'classwork', title: 'C', questions: [{ prompt: 'Which model?', primaryStandard: 'A2.8A', studentActions, mode: 'modelCompare', data: { points: POINTS }, ...fields }] }],
})).questions)[0];

/** The mark on the device and on the server, which must agree. */
const marked = (question, work) => {
  const device = gradeWorkWithGrader({ grader: dataModelingGrader, question, work });
  const server = gradeServerResponse({ question, response: JSON.parse(JSON.stringify(device.toolResponse)) });
  assert.deepEqual([server.graded, server.isCorrect], [device.graded, device.isCorrect], 'device and server');
  assert.equal(device.graded, true);
  return device.isCorrect;
};

test('the family the author names is the one marked right, on the device and the server', () => {
  for (const place of [(fields) => fields, (fields) => ({ data: { points: POINTS, ...fields } })]) {
    for (const [written, right] of [['linear', 'linear'], ['quadratic', 'quadratic'], ['Linear', 'linear'], ['square root', 'squareRoot']]) {
      const question = imported(place({ expectedModel: written }));
      assert.equal(question.expectedModel, right);
      for (const choice of ['linear', 'quadratic', 'squareRoot']) assert.equal(marked(question, { modelChoice: choice }), choice === right, `${written}: ${choice}`);
    }
  }
  const unsaid = imported();
  assert.equal('expectedModel' in unsaid, false);
  assert.equal(marked(unsaid, { modelChoice: 'quadratic' }), true, 'with no family named, the closest fit is still the right one');
});

test('the named family is the one a prediction is marked by', () => {
  const work = { predictionX: 12, predictionY: 24.4, predictionType: 'extrapolation' };
  const line = imported({ mode: undefined, expectedModel: 'linear', data: { points: POINTS, predictionTolerance: 0.3 } }, ['predictFromModel']);
  assert.equal(marked(line, work), true);
  assert.equal(marked({ ...line, expectedModel: 'quadratic' }, work), false);
});

test('the measure of fit the author names decides the closest fit', () => {
  // Squared error favours the parabola here, plain error the exponential.
  const data = { points: [[1, 2], [2, 2], [3, 9], [4, 4], [5, 7]] };
  assert.equal(marked(imported({ data }), { modelChoice: 'quadratic' }), true);
  const plain = imported({ data, modelMetric: 'MAE' });
  assert.deepEqual([marked(plain, { modelChoice: 'exponential' }), marked(plain, { modelChoice: 'quadratic' })], [true, false]);
  assert.throws(() => imported({ modelMetric: 'r2' }), /V5 question 1: `modelMetric` is "r2", which the data tool does not know\. Write one of: rmse, mae, sse\./);
});

test('every field the grader reads from its question comes through the import', () => {
  const read = new Set();
  const values = { points: POINTS, predictionX: 8, causationSupported: true, expectedModel: 'linear', modelMetric: 'mae' };
  for (const mode of DATA_MODELING_MODES) {
    const work = Object.fromEntries(['m', 'b', 'a', 'c', 'h', 'k', 'base', 'r', 'predictionX', 'predictionY'].map((key) => [key, '1']));
    dataModelingGrader.grade(new Proxy({ type: 'dataModelingLab', ...values, mode }, {
      get: (target, key) => {
        if (typeof key !== 'string') return target[key];
        read.add(key);
        // Every part is close enough, so the grader goes on to read them all.
        return target[key] ?? (key.endsWith('Tolerance') ? 1e9 : undefined);
      },
    }), { ...work, direction: 'positive', strength: 'strong', causation: 'causation', modelChoice: 'linear', predictionType: 'extrapolation' });
  }
  // What a question is, and what decides whether it can be graded at all, is
  // not the author's marking. `startingModel` is where the lab's line starts.
  const notMarking = ['type', 'toolId', 'mode', 'startingModel', 'generator', 'questionFamily', 'variants', 'secure', 'differentiation'];
  const marking = [...read].filter((key) => !notMarking.includes(key));
  assert.ok(marking.length >= 18, marking.join(', '));
  for (const key of marking) {
    const value = values[key] ?? 0.25;
    for (const fields of [{ [key]: value }, { data: { points: POINTS, [key]: value } }]) {
      assert.deepEqual(imported(fields)[key], value, key);
    }
  }
});

test('a family, a tolerance or points that cannot be used are refused by name', () => {
  assert.throws(() => imported({ expectedModel: 'parabola' }), /V5 question 1: `expectedModel` is "parabola", which the data tool does not know\. Write one of: linear, quadratic, exponential, squareRoot\./);
  assert.throws(() => imported({ expectedModel: ' ' }), /`expectedModel` is ""/);
  for (const value of ['tight', '', -1]) assert.throws(() => imported({ slopeTolerance: value }), /V5 question 1: `slopeTolerance` must be a number that is 0 or more\./);
  assert.equal(imported({ slopeTolerance: '0.1' }).slopeTolerance, 0.1);
  // No exponential passes through points that are all below zero. The grader
  // would have marked the line instead.
  const below = POINTS.map(([x, y]) => [x, -y]);
  assert.throws(() => imported({ expectedModel: 'exponential', data: { points: below } }), /`expectedModel` is "exponential", and no such model can be fitted to these points/);
  assert.equal(imported({ expectedModel: 'exponential' }).expectedModel, 'exponential');
});
