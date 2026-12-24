/*
 * IMPORT-KEEPS-THE-MARKING-FIELDS: four fields a grader marks by reach it
 * through the V5 import. Each case is one piece of work whose mark was wrong
 * while the import dropped the field, on the device and the server.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import exponentialLog from '../../functions/shared/serverGrading/tools/exponentialLogBridge.mjs';
import systems from '../../functions/shared/serverGrading/tools/systemsWorkspace.mjs';
import representations from '../../functions/shared/serverGrading/tools/representationMatch.mjs';
import { gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { gradeWorkWithGrader } from '../../functions/shared/serverGrading/toolWorkGrading.mjs';
import { parseAssignmentBlueprintText, validateAssignmentQuestions } from '../../src/assignmentBlueprint.js';

const imported = (action, fields) => validateAssignmentQuestions(parseAssignmentBlueprintText(JSON.stringify({
  schemaVersion: 5, assignment: { title: 'P', courseId: 'algebra2' },
  sections: [{ role: 'classwork', title: 'C', questions: [{ prompt: 'Work it.', primaryStandard: 'A2.5C', studentActions: [action], ...fields }] }],
})).questions)[0];
const marked = (grader, question, work) => {
  const device = gradeWorkWithGrader({ grader, question, work });
  const server = gradeServerResponse({ question, response: JSON.parse(JSON.stringify(device.toolResponse)) });
  assert.deepEqual([server.graded, server.isCorrect], [true, device.isCorrect], 'device and server');
  return device.isCorrect;
};

// 3·2^(x − 1) + 4: the inverse has its asymptote at x = 4.
const CURVE = { base: 2, a: 3, h: 1, k: 4 };
test('a, h and k written beside base are the curve that is asked about', () => {
  for (const fields of [{ mode: 'inverse', x: 2, ...CURVE }, { x: 2, exponentialLog: { mode: 'inverse', ...CURVE } }]) {
    const question = imported('exponentialLogBridge', fields);
    assert.equal(marked(exponentialLog, question, { inverseAnswer: '2', asymptote: '4', domainSide: 'greater' }), true);
    assert.equal(marked(exponentialLog, question, { inverseAnswer: '2', asymptote: '0', domainSide: 'greater' }), false);
  }
  // With no y written, the lab uses f(x + 1): f(2) = 10 here, and 4 for 2^x.
  const composition = imported('exponentialLogBridge', { mode: 'composition', x: 1, ...CURVE });
  assert.equal(marked(exponentialLog, composition, { inverseAfterForward: '1', forwardAfterInverse: '10' }), true);
  assert.equal(marked(exponentialLog, composition, { inverseAfterForward: '1', forwardAfterInverse: '4' }), false);
});

test('a, h and k are kept only where they are the curve', () => {
  const whole = imported('exponentialLogBridge', { mode: 'inverse', x: 2, function: { family: 'exponential', base: 5 }, ...CURVE });
  assert.deepEqual([whole.a, whole.h, whole.k, whole.function.base], [undefined, undefined, undefined, 5]);
  assert.equal('a' in imported('exponentialLogBridge', { base: 5, exponent: 2, a: 3 }), false);
  for (const key of ['a', 'h', 'k']) assert.throws(() => imported('exponentialLogBridge', { mode: 'inverse', ...CURVE, [key]: ' ' }), new RegExp(`V5 question 1: \`${key}\` is blank`));
  assert.throws(() => imported('exponentialLogBridge', { mode: 'inverse', ...CURVE, h: 'one' }), /finite a\/h\/k/);
});

const PAIR = { equations: ['x + y = 3', '3x - 4y = 1'], variables: ['x', 'y'], method: 'elimination', requireVerification: false };
test('a system marked by its exact solution does not take a near one', () => {
  const work = (x) => ({ values: { x, y: 8 / 7 } });
  const exact = imported('solveSystem', { ...PAIR, exactSolution: true });
  assert.deepEqual([marked(systems, exact, work(13 / 7)), marked(systems, exact, work(15 / 8))], [true, false]);
  for (const usual of [imported('solveSystem', PAIR), imported('solveSystem', { ...PAIR, exactSolution: false })]) {
    assert.equal(marked(systems, usual, work(15 / 8)), true, 'without it, close is close enough, as before');
  }
  assert.throws(() => imported('solveSystem', { ...PAIR, exactSolution: 'yes' }), /V5 question 1: `exactSolution` must be true or false\./);
});

const REGION = { inequalities: [{ m: 1, b: 2, relation: '>=' }, { m: -2, b: 5, relation: '<' }], testPoint: { x: 0, y: 3 } };
test('an inequality system asks for, and marks, what its author asks for', () => {
  const answersOne = { testChoice: 'yes' };
  assert.equal(marked(systems, imported('solveInequalitySystem', { ...REGION, ask: ['testPoint'] }), answersOne), true);
  assert.equal(marked(systems, imported('solveInequalitySystem', REGION), answersOne), false, 'without it, a point of the region is asked for too, as before');
  assert.deepEqual(imported('solveInequalitySystem', { ...REGION, ask: 'Test point' }).ask, ['testPoint']);
  for (const ask of [['graph'], [], ['testPoint', 'vertex']]) assert.throws(() => imported('solveInequalitySystem', { ...REGION, ask }), /V5 question 1: `ask` must be a list of what to ask for: construction, testPoint, candidate\./);
  // The build-the-graph form has its own steps and never read `ask`.
  assert.equal('ask' in imported('solveInequalitySystem', { ...REGION, studentBuild: true, ask: ['graph'] }), false);
});

const AUDIT = { mode: 'tableAudit', function: { family: 'linear', m: 2, b: 1 }, rows: [[0, 1], [1, 3.05], [2, 8], [3, 7]] };
test('a table is checked as closely as its author says', () => {
  for (const place of [{ tolerance: 0.1 }, { representations: { tolerance: '0.1' } }]) {
    const question = imported('findRepresentationMismatch', { ...AUDIT, ...place });
    assert.deepEqual([2, 1].map((rowIndex) => marked(representations, question, { rowIndex })), [true, false]);
  }
  assert.equal(marked(representations, imported('findRepresentationMismatch', AUDIT), { rowIndex: 2 }), false, 'at 0.01 two rows break the rule, so no answer is right');
  const sets = [1, 3].map((slope) => ({ id: `s${slope}`, equation: `y=${slope}x`, table: `(0,0), (1,${slope}), (2,${slope * 2})`, context: `Gains ${slope} each step.`, graphSpec: { type: 'linear', a: slope, h: 0, k: 0 } }));
  assert.equal('tolerance' in imported('matchRepresentations', { sets, targetId: 's1', tolerance: 0.1 }), false, 'only a table audit reads it');
  for (const tolerance of ['', -1, 'close']) assert.throws(() => imported('findRepresentationMismatch', { ...AUDIT, tolerance }), /V5 question 1: `tolerance` must be a number that is 0 or more\./);
});
