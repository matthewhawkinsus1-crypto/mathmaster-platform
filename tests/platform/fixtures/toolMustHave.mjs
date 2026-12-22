/*
 * ONE COMPLETE QUESTION FOR EVERY TOOL MODE THAT HAS NUMBERS OF ITS OWN TO
 * PUT IN, and beside it exactly the fields whose loss must be refused, written
 * by hand: never made from functions/shared/toolQuestionData.mjs.
 *
 * toolQuestionFields.test.mjs takes every field out in turn, and holds both
 * the shared list and the Refused rows of
 * docs/architecture/TOOL_QUESTION_FIELDS.md to these fields.
 */
import { TOOL_DATA_ROWS } from '../../../functions/shared/toolQuestionData.mjs';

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
const transformed = [{ function: power }, ['function', 'function.type', 'function.base']];
const matrix2 = { a11: 2, a12: 1, b1: 7, a21: 1, a22: -1, b2: 2 };
const sets = [{ id: 'a', equation: 'y=x', table: '(0,0)', context: 'c', graphSpec: line }, { id: 'b', equation: 'y=2x', table: '(1,2)', context: 'd', graphSpec: line }];
const named = (field, source) => [field, ...Object.keys(source).map((name) => `${field}.${name}`)];

export const MUST_HAVE = {
  dataModelingLab: Object.fromEntries(Object.keys(TOOL_DATA_ROWS.dataModelingLab).map((mode) => [mode, modelling])),
  inverseCompositionLab: {
    full: [{ f: power, g: log }, ['f', 'f.type', 'f.base', 'g', 'g.type', 'g.base']],
    composition: [{ f: power, g: line, x: 2 }, ['f', 'f.type', 'f.base', 'g', 'g.type']],
    inverse: [{ f: log }, ['f', 'f.type', 'f.base']],
    restriction: [{ f: { type: 'quadratic', a: 1, h: 2, k: 3 } }, ['f', 'f.type']],
    deriveInverse: [{ f: line }, ['f', 'f.type']],
  },
  systemsWorkspace: {
    linear: [{ system: { m1: 1, b1: 2, m2: 3, b2: 4 } }, named('system', { m1: 1, b1: 2, m2: 3, b2: 4 })],
    inequalities: [{ inequalities: [{ m: 1, b: 2, relation: '>=' }, { m: -2, b: 5, relation: '<' }], testPoint: { x: 0, y: 3 } }, 
      ['inequalities', ...[0, 1].flatMap((index) => ['m', 'b', 'relation'].map((name) => `inequalities.${index}.${name}`)), 'testPoint.x', 'testPoint.y']],
    linearQuadratic: [{ linearQuadratic: { line: { m: 1, b: 2 }, quadratic: { a: 1, b: 0, c: -4 } } },
      ['linearQuadratic', ...named('linearQuadratic.line', { m: 1, b: 2 }), ...named('linearQuadratic.quadratic', { a: 1, b: 0, c: 1 })]],
    matrix: [{ matrix: matrix2 }, named('matrix', matrix2)],
    matrix3: [{ matrix: { rows: [[1, 1, 1, 6], [0, 1, 1, 5], [0, 0, 1, 3]] } }, ['matrix', 'matrix.rows']],
    algebraic: [{ equations: ['x + y = 5', 'x - y = 1'], method: 'elimination', studentActions: ['solveSystem'] }, ['equations']],
  },
  parabolaGeometryLab: {
    features: vertex, equidistance: vertex, equation: vertex,
    fromGeometry: [{ focus: [2, 4], directrix: { kind: 'horizontal', value: 2 } }, ['focus', 'directrix', 'directrix.kind', 'directrix.value']],
  },
  polynomialWorkshop: {
    factorZero: [{ coefficients: [1, -3, 2], candidateRoot: 1 }, ['coefficients', 'candidateRoot']],
    multiplyArea: [{ leftBinomial: [1, 2], rightBinomial: [1, 3] }, ['leftBinomial', 'rightBinomial']],
    factorQuadratic: [{ coefficients: [1, 7, 12] }, ['coefficients']],
    division: [{ dividend: [1, 5, 6], divisor: [1, 2] }, ['dividend', 'divisor']],
    graphConnection: [{ roots: [{ root: 2, multiplicity: 1 }] }, ['roots', 'roots.0.root']],
    rationalFeatures: [{ numeratorRoots: [1], denominatorRoots: [2] }, ['numeratorRoots', 'denominatorRoots']],
    synthetic: [{ dividend: [1, 5, 6], candidateRoot: -2 }, ['dividend', 'candidateRoot']],
  },
  signSolutionAnalyzer: {
    polynomial: [{ factors: [{ root: -2, multiplicity: 1 }, { root: 3 }], relation: '>=' }, ['factors', 'factors.0.root', 'factors.1.root', 'relation']],
    rational: [{ factors: [{ root: 2 }], denominatorFactors: [{ root: -3 }], relation: '>=' }, ['factors', 'factors.0.root', 'denominatorFactors', 'denominatorFactors.0.root', 'relation']],
    radicalCheck: [{ radicalEquation: { radicand: { m: 1, b: 6 }, rhs: { m: 1, b: 0 } }, candidates: [3, -2] }, ['radicalEquation', 'radicalEquation.radicand', 'radicalEquation.rhs', 'candidates']],
    radicalSolve: [{ radicalEquation: { radicand: { m: 1, b: 6 }, rhs: { m: 1, b: 0 } } }, ['radicalEquation', 'radicalEquation.radicand', 'radicalEquation.rhs']],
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
    match: [{ family: 'exponential', target: { a: 1, base: 3, h: 0, k: 1 } }, ['family', 'target', 'target.base']],
    identify: transformed, pointMap: transformed, plotTransform: transformed, describe: transformed, anchor: transformed,
  },
  representationMatch: {
    completeSet: [{ sets, targetId: 'a' }, ['sets', 'sets.0.graphSpec.type', 'sets.1.graphSpec.type']],
    findMismatch: [{ sets, targetId: 'a' }, ['sets', 'sets.0.graphSpec.type', 'sets.1.graphSpec.type']],
    graphMatch: [{ sets, targetId: 'a' }, ['sets', ...[0, 1].flatMap((index) => ['graphSpec', 'graphSpec.type'].map((name) => `sets.${index}.${name}`))]],
    linearConnections: [{ sets, task: 'group' }, ['sets', 'sets.0.graphSpec.type', 'sets.1.graphSpec.type']],
    tableAudit: [{ function: power, rows: [[0, 2], [1, 4], [2, 9]] }, ['function', 'function.type', 'function.base', 'rows']],
  },
  functionInvestigation2: {
    features: investigated, domainRange: investigated, intercepts: investigated, behavior: investigated,
    compare: [{ left: power, right: line, x: 2 }, ['left', 'left.type', 'left.base', 'right', 'right.type', 'x']],
  },
  graphing2: {
    slopeIntercept: [{ line: { m: 2, b: 1 } }, ['line', 'line.m', 'line.b']],
    pointSlope: [{ point: [1, 2], slope: 3 }, ['point', 'slope']],
    factoredLinear: [{ factored: { a: 2, c: 3 } }, named('factored', { a: 2, c: 3 })],
    throughPoints: [{ givenPoints: [[0, 1], [2, 5]] }, ['givenPoints']],
    standardForm: [{ standard: { A: 2, B: 3, C: 6 } }, named('standard', { A: 2, B: 3, C: 6 })],
    verticalHorizontal: [{ orientation: 'vertical', value: 3 }, ['orientation', 'value']],
  },
  stepAlgebra2: { default: [{ equation: { a: 3, b: 6, c: 21 } }, ['equation', 'equation.a', 'equation.b', 'equation.c']] },
};

