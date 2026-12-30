/*
 * ONE QUESTION FOR EACH TOOL MODE THE DRAFT SCENES DO NOT OPEN.
 *
 * blankSubmitSpendsNoTry.test.mjs opens every registry tool in every mode its
 * grading declaration names and holds the declaration's `blank` rule against
 * the work the real screen reports before a student touches it. The draft
 * scenes (toolDraftRender.mjs) reach most modes; these reach the rest, and the
 * test fails when a mode has no question at all. All data is synthetic.
 */
const LINE_DATA = [[1, 3], [2, 5], [3, 8], [4, 9], [5, 12]];
const CURVE_DATA = [[0, 1], [1, 2], [2, 5], [3, 10], [4, 17]];
const GROWTH_DATA = [[0, 2], [1, 4], [2, 8], [3, 16], [4, 32]];
const dataLab = (mode, points, extra = {}) => ({ id: `dataModelingLab-${mode}`, type: 'dataModelingLab', mode, points, ...extra });
const spatial = { type: 'systemsWorkspace', equations: ['x + y + z = 6', 'x - y + z = 2', '2x + y - z = 1'], variables: ['x', 'y', 'z'] };

export const BLANK_OPENING_SCENES = Object.freeze([
  { id: 'relationMapping-fields', type: 'relationMapping', pairs: [[1, 4], [2, 5]], ask: [], answerFields: [{ id: 'inputs', label: 'How many inputs?', answer: '2' }, { id: 'kind', label: 'What kind of relation?', answer: 'function' }] },
  dataLab('lineFit', LINE_DATA), dataLab('linearFit', LINE_DATA),
  dataLab('linearFitPrediction', LINE_DATA, { predictionX: 7 }),
  dataLab('quadraticFit', CURVE_DATA), dataLab('quadraticFitPrediction', CURVE_DATA, { predictionX: 5 }),
  dataLab('exponentialFit', GROWTH_DATA), dataLab('exponentialFitPrediction', GROWTH_DATA, { predictionX: 5 }),
  dataLab('squareRootFitPrediction', [[0, 0], [1, 1], [4, 2], [9, 3], [16, 4]], { predictionX: 25 }),
  dataLab('association', LINE_DATA), dataLab('prediction', LINE_DATA, { predictionX: 7 }), dataLab('modelCompare', LINE_DATA),
  dataLab('notAMode', LINE_DATA),
  ...['full', 'composition', 'inverse'].map((mode) => ({ id: `inverseCompositionLab-${mode}`, type: 'inverseCompositionLab', mode, f: { type: 'quadratic', a: 1, h: 0, k: 0 }, g: { type: 'linear', a: 1, h: 0, k: 2 } })),
  { ...spatial, id: 'systemsWorkspace-spatial-fields', mode: 'spatial', answerFields: ['x', 'y', 'z'] },
  { id: 'systemsWorkspace-inequalities-rewrite', type: 'systemsWorkspace', mode: 'inequalities', sourceConstraints: ['2x - y < 4'], expectedConstraints: [{ A: 2, B: -1, C: -4, relation: '<' }], studentBuild: { rewrite: true, boundary: true, lineStyle: true, shading: true } },
  { id: 'systemsWorkspace-matrix', type: 'systemsWorkspace', mode: 'matrix', equations: ['2x + y = 7', 'x - y = -1'], variables: ['x', 'y'] },
  { id: 'signSolutionAnalyzer-polynomial', type: 'signSolutionAnalyzer', mode: 'polynomial', factors: [{ root: -2, multiplicity: 1 }, { root: 3, multiplicity: 1 }], relation: '>' },
  { id: 'signSolutionAnalyzer-radicalCheck', type: 'signSolutionAnalyzer', mode: 'radicalCheck', radicalEquation: { radicand: { m: 2, b: 3 }, rhs: { m: 1, b: 0 } }, candidates: [3, -1] },
  { id: 'sequenceExplorer-analyze', type: 'sequenceExplorer', mode: 'analyze', sequence: { kind: 'arithmetic', first: 3, difference: 2 }, targetN: 8 },
  { id: 'transformationsLab-pointMap', type: 'transformationsLab', mode: 'pointMap', family: 'quadratic', target: { a: 2, h: 1, k: 3 }, parentPoint: [2, 4] },
  { id: 'transformationsLab-describe', type: 'transformationsLab', mode: 'describe', family: 'quadratic', target: { a: -2, h: 1, k: 3 } },
  { id: 'transformationsLab-anchor', type: 'transformationsLab', mode: 'anchor', family: 'quadratic', target: { a: 2, h: 1, k: 3 } },
  { id: 'transformationsLab-match-otherStart', type: 'transformationsLab', mode: 'match', family: 'quadratic', target: { a: 2, h: -1, k: 3 }, initial: { a: 3, h: 2, k: 1 } },
  ...['findMismatch', 'tableAudit', 'graphMatch'].map((mode) => ({ id: `representationMatch-${mode}`, type: 'representationMatch', mode })),
  ...['features', 'behavior', 'compare'].map((mode) => ({ id: `functionInvestigation2-${mode}`, type: 'functionInvestigation2', mode, function: { type: 'quadratic', a: 1, h: 2, k: -9 } })),
  { id: 'graphing2-factoredLinear', type: 'graphing2', mode: 'factoredLinear', m: 2, xIntercept: 3 },
  { id: 'graphing2-throughPoints', type: 'graphing2', mode: 'throughPoints', points: [[1, 2], [3, 6]] },
  { id: 'graphing2-pointSlope', type: 'graphing2', mode: 'pointSlope', m: 2, point: [1, 3] },
  { id: 'graphing2-verticalHorizontal', type: 'graphing2', mode: 'verticalHorizontal', orientation: 'vertical', value: 3 },
  { id: 'openSortBoard-controlled', type: 'openSortBoard', mode: 'controlled', cards: [{ id: 'a', label: 'y = 2x' }, { id: 'b', label: 'y = x²' }], categories: [{ id: 'l', label: 'Linear' }, { id: 'n', label: 'Not linear' }], answerKey: { a: 'l', b: 'n' } },
  { id: 'linearTableWorkbench-constantRate', type: 'linearTableWorkbench', mode: 'constantRate', rows: [{ x: 0, y: 1 }, { x: 1, y: 3 }, { x: 2, y: 5 }] },
].map((question) => Object.freeze(question)));
