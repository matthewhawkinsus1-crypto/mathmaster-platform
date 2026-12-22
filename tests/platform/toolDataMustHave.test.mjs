/*
 * WHICH SINGLE FIELDS EACH TOOL CANNOT DO WITHOUT, WRITTEN OUT BY HAND
 * (TOOL-SAMPLE-NEVER-GRADED).
 *
 * The list the platform uses is code (functions/shared/toolQuestionData.mjs).
 * The other list, fixtures/toolMustHave.mjs, has one complete question for
 * every tool mode with a row, and exactly the fields whose loss must be
 * refused. Every field of the question is taken out in turn, so a field dropped from the
 * code, or added to it, fails. It asks the import check, never the code's own
 * list, what is refused.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { validateToolQuestion } from '../../src/tools/toolSchemas.js';
import { validateAssignmentQuestions } from '../../src/assignmentBlueprint.js';
import { TOOL_DATA_ROWS } from '../../functions/shared/toolQuestionData.mjs';
import { MUST_HAVE } from './fixtures/toolMustHave.mjs';

const power = { type: 'exponential', a: 1, base: 3, h: 0, k: 1 };
const log = { type: 'logarithmic', a: 1, base: 5, h: 0, k: 1 };

const isHolder = (value) => Boolean(value) && typeof value === 'object';
/** Every field of the question, at every depth: `line`, `line.m`, `factors.0.root`. A bare number in a list is no field. */
const fieldsOf = (value, prefix = '') => Object.entries(value).flatMap(([name, inner]) => {
  const at = `${prefix}${name}`;
  const inside = isHolder(inner) ? fieldsOf(inner, `${at}.`) : [];
  return Array.isArray(value) ? inside : [at, ...inside];
});
/** The question with the field at `path` gone, or holding `value`. */
const changed = (question, path, ...value) => {
  const copy = structuredClone(question);
  const names = path.split('.');
  const holder = names.slice(0, -1).reduce((inner, name) => inner[name], copy);
  if (value.length) [holder[names.at(-1)]] = value;
  else delete holder[names.at(-1)];
  return copy;
};
const REFUSED = /This question has no numbers for the tool to use/;
const refused = (toolId, mode, data) => validateToolQuestion({ prompt: 'P', type: toolId, toolId, mode, ...data }).errors.some((error) => REFUSED.test(error));

test('every tool mode with a row is written out here', () => {
  const rows = Object.entries(TOOL_DATA_ROWS).flatMap(([tool, modes]) => Object.keys(modes).filter((mode) => modes[mode]).map((mode) => `${tool}:${mode}`));
  assert.deepEqual(Object.entries(MUST_HAVE).flatMap(([tool, modes]) => Object.keys(modes).map((mode) => `${tool}:${mode}`)).sort(), rows.sort());
});

for (const [tool, modes] of Object.entries(MUST_HAVE)) {
  test(`${tool}: exactly the fields written here are refused when they are left out`, () => {
    for (const [mode, [question, needed]] of Object.entries(modes)) {
      assert.equal(refused(tool, mode, question), false, `${mode}: complete`);
      const lost = fieldsOf(question).filter((path) => refused(tool, mode, changed(question, path)));
      assert.deepEqual(lost.sort(), [...needed].sort(), mode);
    }
  });
}

test('a number that is not one is refused as well', () => {
  const NUMBERS = [
    ['systemsWorkspace', 'linear', 'system.m1'], ['parabolaGeometryLab', 'features', 'p'], ['polynomialWorkshop', 'factorZero', 'candidateRoot'],
    ['signSolutionAnalyzer', 'polynomial', 'factors.0.root'], ['sequenceExplorer', 'compare', 'compareN'], ['sequenceExplorer', 'ruleBridge', 'sequence.ratio'],
    ['complexPlaneLab', 'rotation', 'quarterTurns'], ['complexPlaneLab', 'division', 'w.im'], ['functionInvestigation2', 'features', 'function.h'],
    ['inverseCompositionLab', 'inverse', 'f.base'], ['graphing2', 'slopeIntercept', 'line.b'],
  ];
  for (const [tool, mode, path] of NUMBERS) {
    for (const value of ['three', Number.POSITIVE_INFINITY, true, { value: 3 }]) {
      assert.equal(refused(tool, mode, changed(MUST_HAVE[tool][mode][0], path, value)), true, `${tool} ${mode} ${path}: ${String(value)}`);
    }
    assert.equal(refused(tool, mode, changed(MUST_HAVE[tool][mode][0], path, '3')), false, `${tool} ${mode} ${path}: "3" is read as 3`);
  }
});

test('a sequence whose kind the tool would have to choose is refused; one that says it is not', () => {
  const asks = (sequence, extra = {}) => refused('sequenceExplorer', 'ruleBridge', { sequence, ...extra });
  assert.equal(asks({ type: 'geometric', first: 2, change: 3 }), true, 'type is not read');
  assert.equal(asks({ first: 2, change: 3 }), true);
  assert.equal(asks({ first: 2, ratio: 3 }), true, 'read as arithmetic, its ratio would be lost');
  assert.equal(asks({ kind: 'geometrical', first: 2, ratio: 3 }), true);
  assert.equal(asks({ first: 2, difference: 3 }), false);
  assert.equal(asks({ first: 2, commonDifference: 3 }), false);
  assert.equal(asks({ first: 2, ratio: 3 }, { kind: 'geometric' }), false, 'the question may say it');
});

test('an exponential written as text, or with b for its base, is judged as its engine reads it', () => {
  assert.equal(refused('exponentialLogBridge', 'inverse', { function: 'y=5^x', base: 5 }), true, 'the engine reads base 2 from the text');
  assert.equal(refused('exponentialLogBridge', 'inverse', { function: { type: 'exponential', a: 2, b: 5 } }), false, 'this engine reads b');
  assert.equal(refused('inverseCompositionLab', 'inverse', { f: { type: 'exponential', a: 2, b: 5 } }), true, 'this one does not');
  const constraints = { studentBuild: true, expectedConstraints: [{ m: 1, b: 2, relation: '<' }, { m: 2, b: 1 }] };
  assert.equal(refused('systemsWorkspace', 'inequalities', constraints), true);
});

test('a graph question with an exponential or a logarithm needs its base', () => {
  for (const type of ['functionGraph', 'graphAnalysis', 'functionInvestigation', 'graphStory']) {
    const refusal = (functionSpec) => {
      const question = { type, prompt: 'P', questionId: 'q', functionSpec, ...(type === 'graphAnalysis' ? { analysisRequests: [{ id: 'y', kind: 'point', feature: 'yIntercept', label: 'y' }] } : {}) };
      try { validateAssignmentQuestions([question]); } catch (error) { return error.message; }
      return '';
    };
    assert.match(refusal({ type: 'exponential', a: 1, h: 0, k: 0 }), /`functionSpec\.base` is missing/, type);
    assert.match(refusal({ type: 'logarithmic', a: 1, h: 0, k: 0 }), /`functionSpec\.base` is missing/, type);
    for (const spec of [power, log, { type: 'exponential', a: 1, b: 3 }, { type: 'quadratic', a: 1 }]) assert.doesNotMatch(refusal(spec), REFUSED, `${type} ${spec.type}`);
  }
});
