/*
 * NO TOOL READS A FIELD NOBODY DECIDED ABOUT (TOOL-SAMPLE-NEVER-GRADED).
 *
 * docs/architecture/TOOL_QUESTION_FIELDS.md is the table: every field a tool
 * asks its question for and may not find, the value it uses then, and what
 * the platform does. Here it is held to the tools themselves, asked again
 * (helpers/toolFieldReads.mjs), and to the import check. Each row's claim is
 * tested, not only its place in the table.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateToolQuestion } from '../../src/tools/toolSchemas.js';
import { toolDataGaps } from '../../functions/shared/toolQuestionData.mjs';
import { MUST_HAVE } from './fixtures/toolMustHave.mjs';
import { PICTURE, toolFieldReads } from './helpers/toolFieldReads.mjs';

const GRAPH_TYPES = ['functionGraph', 'graphAnalysis', 'functionInvestigation', 'graphStory'];
const GRAPHS = `graph questions (${GRAPH_TYPES.join(', ')})`;

const TABLE = new Map();
let section = null;
for (const line of readFileSync(new URL('../../docs/architecture/TOOL_QUESTION_FIELDS.md', import.meta.url), 'utf8').split('\n')) {
  if (line.startsWith('## ')) TABLE.set(line.slice(3), section = new Map());
  const row = section && line.match(/^\| `([^`]+)` \| (?:none|`.*`) \| (.+) \|$/);
  if (row) {
    assert.equal(section.has(row[1]), false, `${row[1]} has two rows`);
    section.set(row[1], row[2]);
  }
}
const rowsSaying = (start) => [...TABLE].flatMap(([tool, fields]) => [...fields].filter(([, says]) => says.startsWith(start)).map(([field]) => `${tool}: ${field}`));
const withoutPlace = (path) => path.replace(/\[\d+\]/g, '[]').replace(/\.\d+(?=\.|$)/g, '[]');
const gapsOf = (question) => toolDataGaps({ prompt: 'P', questionId: 'q', ...question }).map(({ field }) => withoutPlace(field));

let reads;
const reading = () => { reads ??= toolFieldReads(); return reads; };

test('every field a tool asks for has a row, and every row is asked for', async () => {
  const { found } = await reading();
  const asked = [...found].flatMap(([tool, fields]) => [...fields.keys()].map((field) => `${GRAPH_TYPES.includes(tool) ? GRAPHS : tool}: ${field}`));
  const rows = [...TABLE].flatMap(([tool, fields]) => [...fields.keys()].map((field) => `${tool}: ${field}`));
  const missing = [...new Set(asked)].filter((field) => !rows.includes(field)).sort();
  assert.deepEqual(missing, [], 'a tool asks for these and may not find them: add each to docs/architecture/TOOL_QUESTION_FIELDS.md, and decide what the tool should do then');
  assert.deepEqual(rows.filter((field) => !asked.includes(field)), [], 'no tool asks for these any more');
  assert.ok(rows.length > 600, `${rows.length} rows`);
});

test('every row says one of the things a row can say', () => {
  const KINDS = /^(Refused\.$|Refused when |Agreed: |The tool's pick|Another name for |No default|Optional: |Look only: |Not data: |Words to read|Worked out from |Not used for the answer)/;
  TABLE.forEach((fields, tool) => fields.forEach((says, field) => assert.match(says, KINDS, `${tool}: ${field}`)));
});

test('the rows that say Refused are the fields whose loss is refused', () => {
  const needed = Object.entries(MUST_HAVE).flatMap(([tool, modes]) => Object.values(modes).flatMap(([, fields]) => fields.map((field) => `${tool}: ${withoutPlace(field)}`)));
  assert.deepEqual(rowsSaying('Refused.').sort(), [...new Set(needed)].sort());
});

test('the shared list finds a gap when one of those fields is gone, and only then', () => {
  const pathsIn = (value, at = []) => (value && typeof value === 'object' ? Object.entries(value).flatMap(([name, inner]) => [...(Array.isArray(value) ? [] : [[...at, name]]), ...pathsIn(inner, [...at, name])]) : []);
  for (const [tool, modes] of Object.entries(MUST_HAVE)) {
    for (const [mode, [data, needed]] of Object.entries(modes)) {
      const gaps = (question) => toolDataGaps({ type: tool, toolId: tool, mode, prompt: 'P', questionId: 'q', ...question });
      assert.deepEqual(gaps(data), [], `${tool} ${mode}: complete`);
      const lost = pathsIn(data).filter((path) => {
        const copy = structuredClone(data);
        delete path.slice(0, -1).reduce((inner, name) => inner[name], copy)[path.at(-1)];
        return gaps(copy).length > 0;
      });
      assert.deepEqual(lost.map((path) => path.join('.')).sort(), [...needed].sort(), `${tool} ${mode}`);
    }
  }
});

/* ------------------------------------------------ "Refused when": the case */

const BY_SLOPE = { type: 'linear', m: 3, h: 1, k: 2 };
const BY_INTERCEPT = { type: 'linear', a: 3, intercept: 2 };
const STANDARD = { type: 'quadratic', a: 1, b: -4, c: 3 };
const NO_BASE = { type: 'exponential', a: 2, h: 0, k: 1 };
const PLAIN = { type: 'linear', a: 2, h: 1, k: 5 };
/** `[tool, field, question]` for one function: the three ways its a, h and k can be written elsewhere. */
const writtenElsewhere = (tool, field, question) => [
  [tool, `${field}.a`, question(BY_SLOPE)], [tool, `${field}.k`, question(BY_INTERCEPT)],
  [tool, `${field}.h`, question(STANDARD)], [tool, `${field}.k`, question(STANDARD)],
];
const cards = (graphSpec) => ({ type: 'representationMatch', mode: 'graphMatch', targetId: 'a', sets: [{ id: 'a', graphSpec }, { id: 'b', graphSpec: PLAIN }] });
const boundary = (entry) => ({ type: 'systemsWorkspace', mode: 'inequalities', inequalities: [{ ...entry, relation: '>=' }, { m: 1, b: 2, relation: '<' }] });
const matrix = { a11: 1, a12: 2, a13: 3, b1: 4, a21: 5, a22: 6, a23: 7, b2: 8, a31: 9, a32: 1, a33: 2, b3: 3 };
const without = (source, name) => Object.fromEntries(Object.entries(source).filter(([key]) => key !== name));
const radical = (radicand, rhs) => ({ type: 'signSolutionAnalyzer', mode: 'radicalSolve', radicalEquation: { radicand, rhs } });
const arithmetic = { kind: 'arithmetic', first: 5, difference: 3 };
const geometric = { kind: 'geometric', first: 2, ratio: 3 };
const picture = (spec) => ({ type: 'multiAnswer', graph: { functions: [spec] } });

const CASES = [
  ...['f', 'g'].flatMap((name) => writtenElsewhere('inverseCompositionLab', name, (spec) => ({ type: 'inverseCompositionLab', mode: 'composition', f: PLAIN, g: PLAIN, [name]: spec }))),
  ...['left', 'right'].flatMap((name) => writtenElsewhere('functionInvestigation2', name, (spec) => ({ type: 'functionInvestigation2', mode: 'compare', left: PLAIN, right: PLAIN, x: 2, [name]: spec }))),
  ['functionInvestigation2', 'right.base', { type: 'functionInvestigation2', mode: 'compare', left: PLAIN, right: NO_BASE, x: 2 }],
  ...writtenElsewhere('representationMatch', 'function', (spec) => ({ type: 'representationMatch', mode: 'tableAudit', function: spec, rows: [[0, 1], [1, 2], [2, 3]] })),
  ...writtenElsewhere('representationMatch', 'sets[].graphSpec', cards),
  ['representationMatch', 'sets[].graphSpec.base', cards(NO_BASE)],
  ...writtenElsewhere('transformationsLab', 'function', (spec) => ({ type: 'transformationsLab', mode: 'identify', function: spec })),
  ...writtenElsewhere('transformationsLab', 'target', ({ type, ...spec }) => ({ type: 'transformationsLab', mode: 'match', family: type, target: spec })),
  ...['A', 'B', 'C'].map((name) => ['systemsWorkspace', `inequalities[].${name}`, boundary(without({ A: 1, B: 2, C: 3 }, name))]),
  ['systemsWorkspace', 'inequalities[].x', boundary({ orientation: 'vertical' })],
  ['systemsWorkspace', 'inequalities[].y', boundary({ orientation: 'horizontal' })],
  ...['a13', 'a23', 'a31', 'a32', 'a33', 'b3'].map((name) => ['systemsWorkspace', `matrix.${name}`, { type: 'systemsWorkspace', mode: 'matrix', matrix: without(matrix, name) }]),
  ['signSolutionAnalyzer', 'numeratorFactors[].root', { type: 'signSolutionAnalyzer', mode: 'polynomial', numeratorFactors: [{ root: 1 }, { zero: 3 }], relation: '>' }],
  ...['m', 'b'].flatMap((name) => [
    ['signSolutionAnalyzer', `radicalEquation.radicand.${name}`, radical({}, { m: 1, b: 0 }), 'radicalEquation.radicand'],
    ['signSolutionAnalyzer', `radicalEquation.rhs.${name}`, radical({ m: 1, b: 6 }, {}), 'radicalEquation.rhs'],
  ]),
  ['sequenceExplorer', 'left.kind', { type: 'sequenceExplorer', mode: 'compare', left: { first: 5, change: 3 }, right: geometric, compareN: 6 }],
  ['sequenceExplorer', 'right.kind', { type: 'sequenceExplorer', mode: 'compare', left: arithmetic, right: { first: 2, change: 3 }, compareN: 6 }],
  ...GRAPH_TYPES.flatMap((type) => [
    [GRAPHS, 'functionSpec.a', { type, functionSpec: { type: 'linear', slope: 3, k: 1 } }],
    [GRAPHS, 'functionSpec.k', { type, functionSpec: BY_INTERCEPT }],
    [GRAPHS, 'functionSpec.k', { type, functionSpec: STANDARD }],
    [GRAPHS, 'functionSpec.h', { type, functionSpec: STANDARD }],
    [GRAPHS, 'functionSpec.base', { type, functionSpec: NO_BASE }],
    [GRAPHS, 'functionSpec.type', { type, functionSpec: { a: 2, h: 1, k: 3 } }],
    [GRAPHS, 'functionSpec.expression', { type, functionSpec: { type: 'expression', variable: 'x' } }],
  ]),
  [PICTURE, 'base', picture({ type: 'logarithmic', a: 2 }), 'graph.functions[].base'],
  [PICTURE, 'm', picture({ type: 'line', a: 2, k: 1 }), 'graph.functions[].m'],
  [PICTURE, 'type', picture({ a: 2, h: 1, k: 1 }), 'graph.functions[].type'],
];

test('every row that says Refused when is refused in that case', () => {
  for (const [tool, field, question, named = field] of CASES) assert.ok(gapsOf(question).includes(named), `${tool}: ${field}, in ${JSON.stringify(question)} (${gapsOf(question)})`);
  assert.deepEqual([...new Set(CASES.map(([tool, field]) => `${tool}: ${field}`))].sort(), rowsSaying('Refused when').sort(), 'a row with no case here, or a case with no row');
});

test('and is not refused outside that case', () => {
  const line = { m: 1, b: 2 };
  const SOUND = [
    ...['f', 'g'].map((name) => ({ type: 'inverseCompositionLab', mode: 'composition', f: PLAIN, g: PLAIN, [name]: { type: 'quadratic' } })),
    ...[{ type: 'linear' }, { type: 'quadratic', a: 2 }, { type: 'exponential', base: 3 }].flatMap((spec) => [
      { type: 'functionInvestigation2', mode: 'compare', left: spec, right: spec, x: 2 }, cards(spec),
      { type: 'transformationsLab', mode: 'describe', function: spec }, { type: 'functionGraph', functionSpec: spec }, picture(spec.type === 'linear' ? { type: 'line' } : spec),
    ]),
    // b is this lab's horizontal scale, and the graph engine's own word for a base or an intercept.
    { type: 'transformationsLab', mode: 'identify', function: { type: 'quadratic', a: 1, b: 2 } },
    { type: 'functionGraph', functionSpec: { type: 'exponential', a: 1, b: 3 } }, { type: 'graphAnalysis', functionSpec: { type: 'linear', m: 2, b: 5 } },
    boundary({ A: 1, B: 2, C: 3 }), boundary({ orientation: 'vertical', x: 3 }), boundary({ orientation: 'horizontal', y: 3 }), boundary(line),
    { type: 'systemsWorkspace', mode: 'matrix', matrix }, { type: 'systemsWorkspace', mode: 'matrix', matrix: { a11: 1, a12: 2, b1: 3, a21: 4, a22: 5, b2: 6 } },
    radical({ b: 6 }, { m: 1 }), radical({ m: 1 }, { b: 3 }),
    { type: 'sequenceExplorer', mode: 'compare', left: { first: 5, difference: 3 }, right: { first: 2, ratio: 3 }, compareN: 6 },
    picture({ m: 2, b: 1 }), picture({ type: 'line', b: 4 }), picture({ type: 'quadratic', a: 1, b: -4, c: 3 }),
  ];
  for (const question of SOUND) assert.deepEqual(gapsOf(question), [], JSON.stringify(question));
});

test("a transformation takes its family from the question or its function, in every mode", () => {
  const spec = { a: 1, base: 3, h: 0, k: 1 };
  for (const mode of ['match', 'identify', 'pointMap', 'plotTransform', 'describe', 'anchor']) {
    const field = mode === 'match' ? 'target' : 'function';
    const asks = (extra) => gapsOf({ type: 'transformationsLab', mode, ...extra });
    assert.deepEqual(asks({ family: 'exponential', [field]: spec }), [], mode);
    assert.deepEqual(asks({ family: 'exponential', [field]: without(spec, 'base') }), [`${field}.base`], `${mode}: family on the question`);
    assert.deepEqual(asks({ family: 'logarithmic', [field]: without(spec, 'base') }), [`${field}.base`], mode);
    assert.deepEqual(asks({ [field]: { a: 2, h: 1, k: 3 } }), ['family'], `${mode}: no family is drawn as a parabola`);
    // The parent graph is never drawn from these two.
    assert.deepEqual(asks({ target: { family: 'exponential', ...spec } }).includes('family'), true, `${mode}: target.family`);
    assert.deepEqual(asks({ target: { type: 'exponential', ...spec } }).includes('family'), true, `${mode}: target.type`);
    assert.deepEqual(asks({ transformation: { family: 'exponential', [field]: spec } }).sort(), ['family', field].sort(), `${mode}: a transformation block`);
  }
});

/* ---------------------- "Its own import check asks for it": that check does */

test('every row that leaves a field to the tool\'s own import check is asked for there', async () => {
  const { scenes } = await reading();
  const EXTRA = [
    { type: 'systemsWorkspace', mode: 'spatial', spatialModel: { kind: 'threePlanes' }, equations: ['x + y + z = 6', 'x - y = 1', 'z = 3'] },
    { type: 'representationMatch', mode: 'findMismatch', targetId: 'a', mixedSet: { equationId: 'a', tableId: 'a', contextId: 'b' }, sets: ['a', 'b'].map((id) => ({ id, equation: 'y=x', table: '(0,0)', context: 'c', graphSpec: PLAIN })) },
    { type: 'regressionCalculator', mode: 'data', points: [[1, 5], [2, 9], [3, 12], [4, 17]] },
  ];
  const errorsOf = (question) => new Set(validateToolQuestion({ prompt: 'P', toolId: question.type, ...question }).errors);
  const pathsIn = (value, at = []) => (value && typeof value === 'object' ? Object.entries(value).flatMap(([name, inner]) => [[...at, name], ...pathsIn(inner, [...at, name])]) : []);
  const asked = new Set();
  for (const question of [...scenes, ...EXTRA]) {
    const before = errorsOf(question);
    for (const path of pathsIn(question)) {
      const copy = structuredClone(question);
      const holder = path.slice(0, -1).reduce((inner, name) => inner[name], copy);
      if (Array.isArray(holder)) continue;
      delete holder[path.at(-1)];
      if ([...errorsOf(copy)].some((error) => !before.has(error))) asked.add(`${question.type}: ${withoutPlace(path.join('.'))}`);
    }
  }
  assert.deepEqual(rowsSaying('No default. Its own import check').filter((field) => !asked.has(field)), []);
});

/* ------------------------------- a number that is written and cannot be read */

const NOT_NUMBERS = ['1/2', '−3', 'abc', ' '];
/** These read a fraction or a typeset minus, and mark by it. */
const OWN_READER = { 'matrixLab: matrices': ['1/2', '−3'], 'polynomialWorkshop: candidateRoot': ['1/2', '−3'] };
const completeQuestions = async () => [
  ...Object.entries(MUST_HAVE).flatMap(([type, modes]) => Object.entries(modes).map(([mode, [data]]) => ({ type, toolId: type, mode, prompt: 'P', questionId: 'q', ...data }))),
  ...(await reading()).scenes,
  ...GRAPH_TYPES.map((type) => ({ type, functionSpec: PLAIN })),
  ...[{ type: 'line', m: 2, b: 1 }, { type: 'quadratic', a: 1, b: -4, c: 3 }, { type: 'exponential', a: 2, base: 3, h: 1, k: 4 }].map(picture),
].filter((question) => !gapsOf(question).length);
const placesIn = (value, holds, at = []) => (value && typeof value === 'object'
  ? Object.entries(value).flatMap(([name, inner]) => placesIn(inner, holds, [...at, name])) : holds(value) ? [at] : []);
const writing = (question, path, value) => {
  const copy = structuredClone(question);
  path.slice(0, -1).reduce((inner, name) => inner[name], copy)[path.at(-1)] = value;
  return copy;
};
const rowOf = (type, place) => (GRAPH_TYPES.includes(type) ? TABLE.get(GRAPHS) : TABLE.get(type))?.get(place) || '';

test('every number of every complete question, written so that it cannot be read, is refused', async () => {
  const refusedBy = { gap: 0, itsOwnCheck: 0 };
  // Named by the field's main name, where the question wrote its other one.
  const byMainName = new Set();
  for (const question of await completeQuestions()) {
    const before = TABLE.has(question.type) ? validateToolQuestion(question).errors : [];
    for (const path of placesIn(question, (value) => typeof value === 'number')) {
      const place = withoutPlace(path.join('.'));
      // Windows, steps and starting positions: nothing is marked by them.
      if (/^Look only/.test(rowOf(question.type, place)) || /^(\w*[gG]raph(Bounds)?|bounds|initial)\.[xy]M(in|ax)$/.test(place)) continue;
      assert.deepEqual(gapsOf(writing(question, path, String(path.reduce((inner, name) => inner[name], question)))), [], `${question.type}: ${place} as a number in quotes`);
      for (const text of NOT_NUMBERS) {
        if (Object.entries(OWN_READER).some(([start, reads]) => `${question.type}: ${place}`.startsWith(start) && reads.includes(text))) continue;
        const spoiled = writing(question, path, text);
        const gaps = toolDataGaps({ prompt: 'P', questionId: 'q', ...spoiled });
        const named = gaps.some(({ field, problem }) => withoutPlace(field) === place || (problem === 'unreadable' && place.startsWith(withoutPlace(field))));
        if (!named) gaps.forEach(({ field }) => byMainName.add(`${question.type}: ${place} as ${field}`));
        if (named || gaps.length) { refusedBy.gap += 1; continue; }
        const own = TABLE.has(question.type) && validateToolQuestion(spoiled).errors.some((error) => !before.includes(error));
        assert.ok(own, `${question.type} ${question.mode}: ${place} written ${JSON.stringify(text)}`);
        refusedBy.itsOwnCheck += 1;
      }
    }
  }
  assert.deepEqual([...byMainName], ['sequenceExplorer: sequence.change as sequence.difference']);
  assert.ok(refusedBy.gap > 900, `${refusedBy.gap} gaps, ${refusedBy.itsOwnCheck} refused by the tool's own check`);
});

test('so is every number with an agreed value, in the questions that leave it out', async () => {
  const NUMERIC = /^(Agreed: (-?\d|how close)|Refused when .*else agreed: \d|The tool's pick.*(x = |more than x|worked out from x|to the side|whole number past))/;
  const OWN = new Set(['linearTableWorkbench: requiredComparisons', 'representationBridge: requiredComparisons', 'radicalWorkshop: coefficient', 'radicalWorkshop: power']);
  const complete = await completeQuestions();
  let judged = 0;
  for (const [tool, fields] of TABLE) {
    for (const [field, says] of fields) {
      if (!NUMERIC.test(says) || OWN.has(`${tool}: ${field}`)) continue;
      const path = `${tool === PICTURE ? 'graph.functions[].' : ''}${field}`.replaceAll('[]', '.0').split('.');
      const homes = complete.filter((question) => (tool === PICTURE ? question.graph?.functions : (tool === GRAPHS ? GRAPH_TYPES.includes(question.type) : question.type === tool))
        && path.slice(0, -1).every((_, index) => path.slice(0, index + 1).reduce((inner, name) => inner?.[name], question)));
      assert.ok(homes.length, `no complete question has a place for ${tool}: ${field}`);
      for (const question of homes) {
        judged += 1;
        for (const value of [...NOT_NUMBERS, null]) assert.ok(gapsOf(writing(question, path, value)).includes(withoutPlace(path.join('.'))), `${tool} ${question.mode}: ${field} written ${JSON.stringify(value)}`);
      }
    }
  }
  assert.ok(judged > 100, `${judged} judged`);
});

test('an end of an interval or a domain may be infinite, and a grid nothing reads is refused', () => {
  const interval = (min, max) => gapsOf({ type: 'intervalNumberLine', intervals: [{ min, max }] });
  for (const [min, max] of [[null, 3], ['-inf', 3], [2, 'inf'], [2, null], [undefined, 3]]) assert.deepEqual(interval(min, max), [], `${min}, ${max}`);
  assert.deepEqual(interval('1/2', 3), ['intervals[].min']);
  assert.deepEqual(interval(2, 'abc'), ['intervals[].max']);
  const inverse = (domain) => gapsOf({ type: 'inverseCompositionLab', mode: 'restriction', f: { type: 'quadratic', a: 1, h: 2, k: 3, domain } });
  assert.deepEqual(inverse({ min: 2, max: null }), []);
  assert.deepEqual(inverse({ min: '1/2' }), ['f.domain.min']);

  const grid = (matrixWritten, mode = 'matrix') => gapsOf({ type: 'systemsWorkspace', mode, matrix: matrixWritten });
  const rows = [[1, 1, 1, 6], [0, 1, 1, 5], [0, 0, 1, 3]];
  assert.deepEqual(grid({ rows }), []);
  assert.deepEqual(grid({ rows: rows.map((cells) => ({ cells })) }, 'matrix3'), [], 'as it is stored');
  assert.deepEqual(grid(rows), ['matrix']);
  assert.deepEqual(grid([[2, 1, 7], [1, -1, 2]]), ['matrix']);
  assert.deepEqual(grid({ rows: [[2, 1, 7], [1, -1, 2]] }), ['matrix.rows']);
  assert.deepEqual(grid({ rows: [[1, 1, 1, 6], [0, 1, null, 5], [0, 0, 1, 3]] }), ['matrix.rows[][]']);
  assert.deepEqual(grid({ rows: rows.slice(0, 2) }), ['matrix.rows'], 'two whole rows of four');
});

test('a teacher is told of one problem once', () => {
  const told = (question) => toolDataGaps(question).map(({ field }) => field);
  assert.deepEqual(told({ type: 'sequenceExplorer', mode: 'analyze', sequence: { kind: 'arithmetic', first: 5, difference: 3 }, targetN: 'abc', studentActions: ['findSequenceTerm'] }), ['targetN']);
  assert.deepEqual(told({ type: 'functionInvestigation2', mode: 'features', function: { type: 'exponential', a: 'abc', base: 3, h: 0, k: 1 } }), ['function.a']);
});

test('a condition no built function could match is refused, and one in words is not', () => {
  const build = (constraint) => gapsOf({ type: 'constraintFunctionBuilder', constraints: [{ id: 'c', ...constraint }] });
  for (const text of [...NOT_NUMBERS, null]) {
    for (const kind of ['yIntercept', 'xIntercept']) assert.deepEqual(build({ kind, value: text }), ['constraints[].value'], `${kind} ${text}`);
    assert.deepEqual(build({ kind: 'xIntercept', value: [2, text] }), ['constraints[].value']);
    for (const kind of ['passesThrough', 'vertex']) {
      assert.deepEqual(build({ kind, point: [2, text] }), ['constraints[].point']);
      assert.deepEqual(build({ kind, value: { x: text, y: 3 } }), ['constraints[].value']);
    }
    assert.deepEqual(build({ kind: 'yIntercept', value: 4, tolerance: text }), ['constraints[].tolerance']);
  }
  for (const sound of [{ kind: 'yIntercept', value: 4 }, { kind: 'xIntercept', value: ['-2', 2] }, { kind: 'vertex', point: [2, 3] }, { kind: 'passesThrough', value: { x: 1, y: 2 } },
    { kind: 'family', value: 'quadratic' }, { kind: 'vertexQuadrant', value: 'IV' }, { kind: 'isFunction', value: true }]) assert.deepEqual(build(sound), [], JSON.stringify(sound));
});

test('a graph is drawn from a family its engine knows, and any other name is refused', async () => {
  const { evaluateGraphFunction } = await import('../../functions/shared/toolMath/graphWorkspace/functionGraphUtils.mjs');
  const { evaluateStaticGraphFunction } = await import('../../src/graphSpecUtils.js');
  const NAMES = ['line', 'linear', 'quadratic', 'absolute', 'cubic', 'cubeRoot', 'squareRoot', 'exponential', 'logarithmic', 'rational', 'reciprocal', 'expression',
    'absoluteValue', 'absolute value', 'logarithm', 'parabola', 'sine', 'Linear', 'constant', 'polynomial', 'piecewise', 'sqrt'];
  const NUMBERS = { a: 2, h: 0, k: 1, base: 3, expression: 'x+1' };
  const draws = (engine, type) => [-3, 0.5, 2, 5].some((x) => Number.isFinite(engine({ type, ...NUMBERS, ...(type === 'line' ? { m: 2, b: 1 } : {}) }, x)));
  for (const type of NAMES) {
    const spec = { type, ...NUMBERS, ...(type === 'line' ? { m: 2, b: 1 } : {}) };
    for (const question of GRAPH_TYPES) assert.deepEqual(gapsOf({ type: question, functionSpec: spec }), draws(evaluateGraphFunction, type) ? [] : ['functionSpec.type'], `${question} ${type}`);
    const seen = draws(evaluateStaticGraphFunction, type);
    assert.deepEqual(gapsOf(picture(spec)), seen ? [] : ['graph.functions[].type'], `picture ${type}`);
    assert.deepEqual(gapsOf({ type: 'graphScenarioMatch', graphs: [{ graph: { functions: [spec] } }] }), seen ? [] : ['graphs[].graph.functions[].type'], `one of several pictures ${type}`);
  }
  const { type, ...untyped } = { type: 'quadratic', ...NUMBERS };
  assert.deepEqual(gapsOf(picture({ kind: type, ...untyped })), [], 'kind is the older word');
  assert.deepEqual(gapsOf({ type: 'functionGraph', functionSpec: { type: 'expression' } }), ['functionSpec.expression']);
});

test('a transformation whose own type is not a family is refused, not marked as the question\'s family', () => {
  const spec = { a: 1, h: 2, k: 3 };
  for (const type of ['parabola', 'line', 'absoluteValue']) {
    assert.deepEqual(gapsOf({ type: 'transformationsLab', mode: 'match', function: { type: 'quadratic' }, target: { type, ...spec } }), ['target.type'], type);
    assert.deepEqual(gapsOf({ type: 'transformationsLab', mode: 'identify', family: 'quadratic', function: { type, ...spec } }), ['function.type'], type);
  }
  assert.deepEqual(gapsOf({ type: 'transformationsLab', mode: 'match', family: 'quadratic', target: { type: 'quadratic', ...spec } }), []);
});
