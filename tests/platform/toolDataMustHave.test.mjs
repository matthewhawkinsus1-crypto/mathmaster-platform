/*
 * WHICH SINGLE FIELDS EACH TOOL CANNOT DO WITHOUT, WRITTEN OUT BY HAND
 * (TOOL-SAMPLE-NEVER-GRADED).
 *
 * The list the platform uses is code (functions/shared/toolQuestionData.mjs).
 * This is the other list: one complete question for every tool mode that has a
 * row, and beside it exactly the fields whose loss must be refused. Every
 * field of the question is taken out in turn, so a field dropped from the
 * code, or added to it, fails. It asks the import check, never the code's own
 * list, what is refused.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { validateToolQuestion } from '../../src/tools/toolSchemas.js';
import { validateAssignmentQuestions } from '../../src/assignmentBlueprint.js';
import { TOOL_DATA_ROWS } from '../../functions/shared/toolQuestionData.mjs';

const line = { type: 'linear', a: 2, h: 1, k: 5 };
const power = { type: 'exponential', a: 1, base: 3, h: 0, k: 1 };
const log = { type: 'logarithmic', a: 1, base: 5, h: 0, k: 1 };
const arithmetic = { kind: 'arithmetic', first: 5, difference: 3 };
const geometric = { kind: 'geometric', first: 2, ratio: 3 };
const points = [[1, 5], [2, 9], [3, 12], [4, 17], [5, 20]];
const z = { re: 3, im: 4 };
const w = { re: 1, im: -2 };
const both = (name) => [name, `${name}.re`, `${name}.im`];
const modelling = [{ points }, ['points']];
const vertex = [{ h: 2, k: 3, p: 1, orientation: 'vertical' }, ['h', 'k', 'p']];
const investigated = [{ function: power }, ['function', 'function.type', 'function.a', 'function.h', 'function.k', 'function.base']];
const transformed = [{ function: power }, ['function', 'function.base']];
const matrix2 = { a11: 2, a12: 1, b1: 7, a21: 1, a22: -1, b2: 2 };
const sets = [{ id: 'a', equation: 'y=x', table: '(0,0)', context: 'c', graphSpec: line }, { id: 'b', equation: 'y=2x', table: '(1,2)', context: 'd', graphSpec: line }];
const named = (field, source) => [field, ...Object.keys(source).map((name) => `${field}.${name}`)];

const MUST_HAVE = {
  dataModelingLab: Object.fromEntries(Object.keys(TOOL_DATA_ROWS.dataModelingLab).map((mode) => [mode, modelling])),
  inverseCompositionLab: {
    full: [{ f: power, g: log }, ['f', 'f.base', 'g', 'g.base']],
    composition: [{ f: power, g: line, x: 2 }, ['f', 'f.base', 'g']],
    inverse: [{ f: log }, ['f', 'f.base']],
    restriction: [{ f: { type: 'quadratic', a: 1, h: 2, k: 3 } }, ['f']],
    deriveInverse: [{ f: line }, ['f']],
  },
  systemsWorkspace: {
    linear: [{ system: { m1: 1, b1: 2, m2: 3, b2: 4 } }, named('system', { m1: 1, b1: 2, m2: 3, b2: 4 })],
    inequalities: [{ inequalities: [{ m: 1, b: 2, relation: '>=' }, { m: -2, b: 5, relation: '<' }], testPoint: { x: 0, y: 3 } }, ['inequalities', 'inequalities.0.relation', 'inequalities.1.relation']],
    linearQuadratic: [{ linearQuadratic: { line: { m: 1, b: 2 }, quadratic: { a: 1, b: 0, c: -4 } } },
      ['linearQuadratic', ...named('linearQuadratic.line', { m: 1, b: 2 }), ...named('linearQuadratic.quadratic', { a: 1, b: 0, c: 1 })]],
    matrix: [{ matrix: matrix2 }, named('matrix', matrix2)],
    matrix3: [{ matrix: [[1, 1, 1, 6], [0, 1, 1, 5], [0, 0, 1, 3]] }, ['matrix']],
    algebraic: [{ equations: ['x + y = 5', 'x - y = 1'], method: 'elimination', studentActions: ['solveSystem'] }, ['equations']],
  },
  parabolaGeometryLab: {
    features: vertex, equidistance: vertex, equation: vertex,
    fromGeometry: [{ focus: [2, 4], directrix: { axis: 'y', value: 2 } }, ['focus', 'directrix']],
  },
  polynomialWorkshop: {
    factorZero: [{ coefficients: [1, -3, 2], candidateRoot: 1 }, ['coefficients', 'candidateRoot']],
    multiplyArea: [{ leftBinomial: [1, 2], rightBinomial: [1, 3] }, ['leftBinomial', 'rightBinomial']],
    factorQuadratic: [{ coefficients: [1, 7, 12] }, ['coefficients']],
    division: [{ dividend: [1, 5, 6], divisor: [1, 2] }, ['dividend', 'divisor']],
    graphConnection: [{ roots: [{ root: 2, multiplicity: 1 }] }, ['roots']],
    rationalFeatures: [{ numeratorRoots: [1], denominatorRoots: [2] }, ['numeratorRoots', 'denominatorRoots']],
    synthetic: [{ dividend: [1, 5, 6], candidateRoot: -2 }, ['dividend', 'candidateRoot']],
  },
  signSolutionAnalyzer: {
    polynomial: [{ factors: [{ root: -2, multiplicity: 1 }, { root: 3 }], relation: '>=' }, ['factors', 'factors.0.root', 'factors.1.root', 'relation']],
    rational: [{ factors: [{ root: 2 }], denominatorFactors: [{ root: -3 }], relation: '>=' }, ['factors', 'factors.0.root', 'denominatorFactors', 'denominatorFactors.0.root', 'relation']],
    radicalCheck: [{ radicalEquation: { radicand: { m: 1, b: 6 }, rhs: { m: 1, b: 0 } }, candidates: [3, -2] }, ['radicalEquation', 'candidates']],
    radicalSolve: [{ radicalEquation: { radicand: { m: 1, b: 6 }, rhs: { m: 1, b: 0 } } }, ['radicalEquation']],
  },
  sequenceExplorer: {
    analyze: [{ sequence: arithmetic, targetN: 8, studentActions: ['findSequenceTerm'] }, ['sequence', 'sequence.first', 'sequence.difference', 'targetN']],
    ruleBridge: [{ sequence: geometric }, named('sequence', geometric)],
    fullBridge: [{ sequence: { kind: 'arithmetic', first: 5, change: 3 } }, ['sequence', 'sequence.kind', 'sequence.first', 'sequence.change']],
    missingTerm: [{ sequence: arithmetic, missingIndex: 3 }, ['sequence', 'sequence.first', 'sequence.difference', 'missingIndex']],
    partialSum: [{ sequence: arithmetic, sumN: 6 }, ['sequence', 'sequence.first', 'sequence.difference', 'sumN']],
    compare: [{ left: arithmetic, right: geometric, compareN: 6 }, ['left', 'left.first', 'left.difference', 'right', 'right.first', 'right.ratio', 'compareN']],
  },
  complexPlaneLab: {
    features: [{ z }, both('z')],
    operations: [{ z, w, operation: 'add' }, [...both('z'), ...both('w'), 'operation']],
    division: [{ z, w }, [...both('z'), ...both('w')]],
    powers: [{ z, exponent: 3 }, [...both('z'), 'exponent']],
    rotation: [{ z, quarterTurns: 1 }, [...both('z'), 'quarterTurns']],
    quadraticRoots: [{ quadratic: { a: 1, b: 2, c: 5 } }, named('quadratic', { a: 1, b: 2, c: 5 })],
  },
  exponentialLogBridge: {
    equivalentForms: [{ base: 5, exponent: 2 }, ['base', 'exponent']],
    solveExponential: [{ equation: { base: 3, m: 1, c: 0, rhs: 9 } }, named('equation', { base: 3, m: 1, c: 0, rhs: 9 })],
    solveLogarithmic: [{ equation: { base: 3, m: 1, c: 0, result: 2 } }, named('equation', { base: 3, m: 1, c: 0, result: 2 })],
    inverse: [{ function: power }, ['function', 'function.base']],
    composition: [{ function: power, x: 2 }, ['function', 'function.base']],
  },
  transformationsLab: {
    match: [{ target: power }, ['target', 'target.base']],
    identify: transformed, pointMap: transformed, plotTransform: transformed, describe: transformed, anchor: transformed,
  },
  representationMatch: {
    completeSet: [{ sets, targetId: 'a' }, ['sets']],
    findMismatch: [{ sets, targetId: 'a' }, ['sets']],
    graphMatch: [{ sets, targetId: 'a' }, ['sets']],
    tableAudit: [{ function: power, rows: [{ x: 0, y: 2 }, { x: 1, y: 4 }] }, ['function', 'function.base', 'rows']],
  },
  functionInvestigation2: {
    features: investigated, domainRange: investigated, intercepts: investigated, behavior: investigated,
    compare: [{ left: power, right: line, x: 2 }, ['left', 'left.base', 'right', 'x']],
  },
  graphing2: {
    slopeIntercept: [{ line: { m: 2, b: 1 } }, ['line', 'line.m', 'line.b']],
    pointSlope: [{ point: [1, 2], slope: 3 }, ['point']],
  },
  stepAlgebra2: { default: [{ equation: { a: 3, b: 6, c: 21 } }, ['equation', 'equation.a', 'equation.b', 'equation.c']] },
};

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
