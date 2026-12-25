/*
 * IMPORT-REFUSES-ANOTHER-CURVE: a function written in a form the import does
 * not read, and a mode written where it is not read, are refused by name. They
 * used to be dropped, and students were given another graph or another task.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { parseAssignmentBlueprintText } from '../../src/assignmentBlueprint.js';
import { TOOL_ACTION_DATA } from './fixtures/toolActionData.mjs';

const imported = (action, question) => parseAssignmentBlueprintText(JSON.stringify({
  schemaVersion: 5, assignment: { title: 'P', courseId: 'algebra2' },
  sections: [{ role: 'classwork', title: 'C', questions: [{ prompt: 'Do it.', primaryStandard: 'A.12E', studentActions: [action], ...question }] }],
})).questions[0];
const graph = (fn) => imported('constructGraph', { function: fn });

test('a curve given another way is refused, naming what it gives', () => {
  for (const [fn, names] of [
    [{ family: 'quadratic', a: 1, b: 2, c: 3 }, '`b` and `c`'],
    [{ type: 'quadratic', a: 1, b: 2 }, '`b`'],
    [{ family: 'quadratic', a: 1, c: 3 }, '`c`'],
    [{ family: 'quadratic', a: 1, b: 2, c: 0 }, '`b`'],
    [{ a: 1, b: 2, c: 3 }, '`c`'],
    [{ family: 'exponential', a: 1, base: 2, c: 3 }, '`c`'],
    [{ family: 'quadratic', coefficients: [1, 2, 3] }, '`coefficients`'],
    [{ family: 'quadratic', roots: [1, 3] }, '`roots`'],
    [{ family: 'quadratic', a: 1, h: 0, k: 0, roots: '1, 3' }, '`roots`'],
    [{ family: 'polynomial', coefficients: [1, 0, 0, 1], roots: [-1] }, '`coefficients` and `roots`'],
    [{ type: 'quadratic', a: 1, vertex: [2, 3] }, '`vertex`'],
    [{ type: 'quadratic', a: 1, vertex: { x: 2, y: 3 } }, '`vertex`'],
    [{ expression: 'x^2+2x+3' }, '`expression`'],
    [{ type: 'quadratic', a: 1, equation: 'y=x^2+2x+3' }, '`equation`'],
    [{ formula: 'x^2' }, '`formula`'], [{ type: 'quadratic', zeros: [1, 3] }, '`zeros`'], [{ type: 'quadratic', factors: ['x-1', 'x-3'] }, '`factors`'],
    [{ type: 'cubic', a: 1, d: 4 }, '`d`'],
    [{ type: 'cubic', a: 1, b: 0, c: 2, d: 4 }, '`c` and `d`'],
  ]) {
    assert.throws(() => graph(fn), (error) => error.message.startsWith(`V5 question 1: the function gives ${names}, which MathMaster does not read here`)
      && error.message.includes(`leave ${names} out`), JSON.stringify(fn));
  }
});

test('what is read is imported as before', () => {
  assert.deepEqual(graph({ family: 'quadratic', a: 1, b: 2, h: 3, k: 4 }).functionSpec, { type: 'quadratic', a: 1, b: 2, h: 3, k: 4 });
  assert.deepEqual(graph({ family: 'quadratic', a: 1, b: 2, h: 3 }).functionSpec, { type: 'quadratic', a: 1, b: 2, h: 3 });
  assert.deepEqual(graph({ family: 'quadratic', a: 1, b: 2, k: 4 }).functionSpec, { type: 'quadratic', a: 1, b: 2, k: 4 });
  assert.deepEqual(graph({ family: 'absolute', a: 1, b: 2 }).functionSpec, { type: 'absolute', a: 1, b: 2 });
  assert.deepEqual(graph({ family: 'linear', m: 2, b: 1, c: 0, roots: [], coefficients: '', vertex: [], expression: '', d: 0 }).functionSpec, { type: 'linear', m: 2, b: 1 });
});

test('every action that takes a function refuses one given by its roots', () => {
  let tried = 0;
  for (const [action, { question }] of Object.entries(TOOL_ACTION_DATA)) {
    for (const field of ['function', 'functionSpec', 'f', 'g']) {
      if (!question[field] || typeof question[field] !== 'object') continue;
      tried += 1;
      assert.throws(() => imported(action, { ...question, [field]: { ...question[field], roots: [1, 3] } }), /the function gives `roots`/, `${action}: ${field}`);
      assert.throws(() => imported(action, { ...question, [field]: { ...question[field], vertex: [2, 3] } }), /the function gives `vertex`/, `${action}: ${field}`);
    }
  }
  assert.ok(tried >= 21, `${tried} functions`);
});

test('function operations keeps the coefficients it reads, and nothing it does not', () => {
  const { question } = TOOL_ACTION_DATA.operateOnFunctions;
  const f = (fn) => imported('operateOnFunctions', { ...question, f: fn }).f;
  assert.deepEqual(f({ type: 'polynomial', coefficients: [1, 2, 3] }).coefficients, [1, 2, 3]);
  assert.deepEqual(f({ type: 'quadratic', a: 1, b: 2, c: 3, coefficients: [1, 2, 3] }).coefficients, [1, 2, 3]);
  assert.deepEqual(imported('operateOnFunctions', { ...question, g: { type: 'polynomial', coefficients: [1, 5] } }).g.coefficients, [1, 5]);
  assert.throws(() => f({ type: 'quadratic', a: 1, b: 2, c: 3 }), /V5 question 1: the function gives `b` and `c`/);
  assert.throws(() => f({ type: 'quadratic', a: 1, b: 2 }), /the function gives `b`/);
  assert.throws(() => f({ type: 'cubic', a: 1, d: 4 }), /the function gives `d`/);
});

test("a data set's own mode is its commonest value, never the tool's", () => {
  const { question } = TOOL_ACTION_DATA.analyzeData;
  const data = (mode) => imported('analyzeData', { ...question, data: { ...question.data, mode } });
  for (const mode of [5, 0, [2, 5], 'blue', '5']) assert.ok(data(mode), JSON.stringify(mode));
  for (const mode of ['association', 'correlation', 'lineFit', 'linearFit', 'quadraticFit', 'exponentialFit', 'prediction', 'linearFitPrediction', 'quadraticFitPrediction', 'exponentialFitPrediction', 'squareRootFitPrediction', 'modelCompare']) {
    assert.throws(() => data(mode), /`data\.mode` is not read there/, mode);
  }
  assert.throws(() => imported('fitDataModel', { ...TOOL_ACTION_DATA.fitDataModel.question, data: { ...TOOL_ACTION_DATA.fitDataModel.question.data, mode: 'full' } }), /`data\.mode`/);
});

test('a card, a transformation and a drawn graph are held to it too, and a lone b they read is kept', () => {
  const { question: cards } = TOOL_ACTION_DATA.connectRepresentations;
  const card = (graphSpec) => imported('connectRepresentations', { ...cards, sets: cards.sets.map((set, index) => (index ? set : { ...set, graphSpec })) });
  assert.throws(() => card({ type: 'quadratic', a: 1, b: 2, c: 3 }), /the function gives `b` and `c`/);
  assert.throws(() => card({ type: 'quadratic', a: 1, b: 2 }), /the function gives `b`/);
  assert.ok(card({ type: 'quadratic', a: 1, h: 2, k: 3 }));

  const { question: move } = TOOL_ACTION_DATA.analyzeTransformations;
  const moved = (fn) => imported('analyzeTransformations', { ...move, function: fn }).function;
  assert.throws(() => moved({ type: 'quadratic', a: 1, b: 2, c: 3 }), /the function gives `b` and `c`/);
  assert.throws(() => imported('analyzeTransformations', { transformation: { ...move, function: { type: 'quadratic', a: 1, roots: [1, 3] } } }), /`roots`/);
  assert.equal(moved({ type: 'quadratic', a: 1, b: 2 }).b, 2);

  const drawn = (fn) => imported('interpretPointInContext', { ...TOOL_ACTION_DATA.interpretPointInContext.question, graph: undefined, function: fn }).graph.functions[0];
  assert.deepEqual(drawn({ type: 'quadratic', a: 1, b: 2 }), { type: 'quadratic', a: 1, b: 2 });
  assert.throws(() => drawn({ type: 'quadratic', a: 1, b: 2, c: 3 }), /the function gives `b` and `c`/);
  // A graph written as a graph has always read a, b and c.
  const { question: read } = TOOL_ACTION_DATA.readGraph;
  const standard = { type: 'quadratic', a: 1, b: -4, c: -5 };
  assert.deepEqual(imported('readGraph', { ...read, graph: { ...read.graph, functions: [standard] } }).graph.functions[0], standard);
});

test('a mode or relationship type written inside its object is refused where it would be lost', () => {
  const inside = (action, holder, name, value, extra = {}) => {
    const { question } = TOOL_ACTION_DATA[action];
    return imported(action, { ...question, ...extra, [holder]: { ...question[holder], [name]: value } });
  };
  for (const [action, holder, name, value] of [
    ['analyzeData', 'data', 'mode', 'prediction'], ['factorPolynomial', 'polynomial', 'mode', 'division'],
    ['simplifyRadical', 'radical', 'mode', 'convert'], ['exponentToRadical', 'rationalExponent', 'mode', 'simplify'],
    ['classifyContinuity', 'relationship', 'relationshipType', 'discrete'], ['classifyContinuity', 'model', 'relationshipType', 'discrete'],
  ]) {
    assert.throws(() => inside(action, holder, name, value), (error) => error.message === `V5 question 1: \`${holder}.${name}\` is not read there. Write \`${name}\` beside \`${holder}\`, not inside it.`, `${action} ${holder}`);
    // The same word beside it as well is no loss; an empty one says nothing.
    assert.ok(inside(action, holder, name, value, { [name]: value }), `${action} ${holder}, said twice`);
    assert.ok(inside(action, holder, name, ''), `${action} ${holder}, empty`);
  }
  assert.throws(() => inside('analyzeData', 'data', 'mode', 'prediction', { mode: 'lineFit' }), /`data\.mode` is not read there/);
  assert.ok(inside('identifyQuantities', 'relationship', 'relationshipType', 'discrete', { continuity: 'discrete' }), 'the same thing under its other name');
  // A tool with no mode loses nothing, and a sign chart reads its own.
  assert.ok(inside('calculateCorrelation', 'data', 'mode', 'prediction'));
  assert.equal(imported('solveInequality', { ...TOOL_ACTION_DATA.solveInequality.question, signChart: { ...TOOL_ACTION_DATA.solveInequality.question.signChart, mode: 'rational' } }).mode, 'rational');
});
