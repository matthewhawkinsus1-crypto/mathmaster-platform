/*
 * ONE COMPLETE QUESTION FOR EVERY STUDENT ACTION, AND THE DATA IT CANNOT DO
 * WITHOUT (TOOL-SAMPLE-NEVER-GRADED).
 *
 * `question` is what an author writes (Assignment V5 names). `needs` lists the
 * fields that carry the question's own mathematics, as paths into it: take one
 * away and the question that is left is not the author's any more. The tests
 * remove them all, remove each one, and rename each one, and hold what the
 * author, the student and the server get each time.
 *
 * tests/platform/toolSampleNeverGraded.test.mjs fails when an action in
 * AUTHORING_INTENT_V5_ACTIONS has no row here.
 */
const PARABOLA = Object.freeze({ family: 'quadratic', a: 2, h: 2, k: -8 });
const WINDOW = Object.freeze({ xMin: -10, xMax: 10, yMin: -10, yMax: 10 });
const LINEAR_SYSTEM = Object.freeze(['x + 2y = 5', '3x - y = 1']);
const GRAPHS = Object.freeze([
  { id: 'g1', label: 'Graph 1', functionSpec: { family: 'linear', a: 2, h: 0, k: 1 } },
  { id: 'g2', label: 'Graph 2', functionSpec: { family: 'linear', a: -1, h: 0, k: 4 } },
]);
const SETS = Object.freeze([
  { id: 'a', equation: 'y=2x+1', table: '(0,1), (1,3), (2,5)', context: 'Starts at 1 and gains 2 each step.', graphSpec: { type: 'linear', a: 2, h: 0, k: 1 } },
  { id: 'b', equation: 'y=3x-4', table: '(0,-4), (1,-1), (2,2)', context: 'Starts at -4 and gains 3 each step.', graphSpec: { type: 'linear', a: 3, h: 0, k: -4 } },
]);
const PAIRS = Object.freeze([[1, 4], [2, 6], [3, 8]]);
const POINTS = Object.freeze([[1, 5], [2, 9], [3, 12], [4, 17], [5, 20]]);
const row = (question, needs, extra = {}) => Object.freeze({ question: Object.freeze(question), needs: Object.freeze(needs), ...extra });
const functionRow = (extra = {}) => row({ function: PARABOLA, ...extra }, ['function']);
const sequence = (extra = {}, needs = []) => row({ sequence: { kind: 'arithmetic', first: 5, difference: 3 }, ...extra }, ['sequence.first', 'sequence.difference', ...needs]);

export const TOOL_ACTION_DATA = Object.freeze({
  solveEquation: row({ equation: '2x + 3 = 11' }, ['equation']),
  solveStepByStep: row({ equation: '2x + 3 = 11' }, ['equation']),
  fractionAnswer: row({ answer: '3/4' }, ['answer']),
  chooseNumberLine: row({ choices: [-3, 2, 7, 12, 17], answer: 7 }, ['choices', 'answer']),
  constructInterval: row({ inequalityText: '-3 < x <= 5', intervals: [{ min: -3, max: 5, minClosed: false, maxClosed: true }] }, ['intervals']),
  writeInterval: row({ inequalityText: '-3 < x <= 5', intervals: [{ min: -3, max: 5, minClosed: false, maxClosed: true }] }, ['intervals']),
  readGraph: row({ graph: { ...WINDOW, functions: [{ type: 'quadratic', a: 1, h: 2, k: -9 }] }, responses: [{ id: 'v', label: 'Vertex', answer: '(2, -9)' }] }, ['graph', 'responses']),
  constructGraph: functionRow({ graph: WINDOW }),
  investigateFunction: functionRow(),
  analyzeDomain: functionRow(),
  analyzeRange: functionRow(),
  analyzeIncreasing: functionRow(),
  analyzeDecreasing: functionRow(),
  analyzeConstant: functionRow(),
  analyzePositive: functionRow(),
  analyzeNegative: functionRow(),
  findVertex: functionRow(),
  findXIntercepts: functionRow(),
  findYIntercept: functionRow(),
  findMaximum: functionRow(),
  findMinimum: functionRow(),
  solveLiteral: row({ equation: 'A = l*w', solveFor: 'w', answer: 'A/l' }, ['equation', 'solveFor', 'answer']),
  solveSystem: row({ equations: LINEAR_SYSTEM, variables: ['x', 'y'], method: 'elimination' }, ['equations']),
  graphSystem: row({ system: { m1: 3, b1: -2, m2: -1, b2: 6 } }, ['system']),
  solveInequalitySystem: row({ inequalities: [{ m: 1, b: 2, relation: '>=' }, { m: -2, b: 5, relation: '<' }], testPoint: { x: 0, y: 3 } }, ['inequalities', 'testPoint']),
  rowReduce: row({ matrix: { a11: 1, a12: 2, b1: 5, a21: 3, a22: -1, b2: 1 } }, ['matrix']),
  completeTable: row({ table: { columns: [{ key: 'x', label: 'x' }, { key: 'y', label: 'y' }], rows: [{ x: 1, y: '' }, { x: 2, y: '' }], answers: { '0:y': '4', '1:y': '6' } } }, ['table']),
  stateOrderedPair: row({ answer: [2, 3] }, ['answer']),
  multipleResponses: row({ responses: [{ id: 'a', label: 'Slope', answer: '3' }, { id: 'b', label: 'Intercept', answer: '-2' }] }, ['responses']),
  identifyQuantities: row({ scenario: 'A taxi charges $3 plus $2 a mile.', quantities: [{ id: 'miles', label: 'Miles', unit: 'mi' }, { id: 'cost', label: 'Cost', unit: '$' }], correctIndependentId: 'miles', correctDependentId: 'cost' }, ['quantities', 'correctIndependentId', 'correctDependentId']),
  configureAxes: row({ scenario: 'A taxi charges $3 plus $2 a mile.', quantities: [{ id: 'miles', label: 'Miles', unit: 'mi' }, { id: 'cost', label: 'Cost', unit: '$' }], correctIndependentId: 'miles', correctDependentId: 'cost' }, ['quantities', 'correctIndependentId', 'correctDependentId'], { with: ['identifyQuantities'] }),
  writeEquation: row({ scenario: 'A taxi charges $3 plus $2 a mile.', quantities: [{ id: 'miles', label: 'Miles', unit: 'mi' }, { id: 'cost', label: 'Cost', unit: '$' }], correctIndependentId: 'miles', correctDependentId: 'cost', correctEquation: 'y = 2x + 3' }, ['correctEquation'], { with: ['identifyQuantities'] }),
  classifyContinuity: row({ scenario: 'A taxi charges $3 plus $2 a mile.', quantities: [{ id: 'miles', label: 'Miles', unit: 'mi' }, { id: 'cost', label: 'Cost', unit: '$' }], correctIndependentId: 'miles', correctDependentId: 'cost', relationshipType: 'continuous' }, ['relationshipType'], { with: ['identifyQuantities'] }),
  matchGraphsToStories: row({ scenarios: [{ id: 's1', description: 'Rises from 1.' }, { id: 's2', description: 'Falls from 4.' }], graphs: GRAPHS, correctMatches: { s1: 'g1', s2: 'g2' } }, ['scenarios', 'graphs', 'correctMatches']),
  compareGraphs: row({ graphs: GRAPHS, fields: [{ id: 'steeper', label: 'Which is steeper?', answer: 'Graph 1' }] }, ['graphs', 'fields']),
  writeGraphStory: row({ function: { family: 'linear', a: 2, k: 1 }, graph: WINDOW }, ['function']),
  interpretPointInContext: row({ scenario: 'A taxi charges $3 plus $2 a mile.', quantities: { x: { label: 'Miles', unit: 'mi' }, y: { label: 'Cost', unit: '$' } }, point: [2, 7], graph: { ...WINDOW, functions: [{ type: 'line', m: 2, b: 3 }] } }, ['point']),
  buildMapping: row({ pairs: PAIRS }, ['pairs']),
  plotRelation: row({ pairs: PAIRS }, ['pairs']),
  classifyFunction: row({ pairs: PAIRS }, ['pairs']),
  analyzeSequence: sequence({ targetN: 10 }, ['targetN']),
  findSequenceTerm: sequence({ targetN: 10 }, ['targetN']),
  findMissingTerm: sequence({ missingIndex: 4 }, ['missingIndex']),
  writeRecursive: sequence(),
  writeExplicit: sequence(),
  compareSequences: row({ left: { kind: 'arithmetic', first: 5, difference: 6 }, right: { kind: 'geometric', first: 2, ratio: 3 }, compareN: 5 }, ['left.first', 'left.difference', 'right.first', 'right.ratio', 'compareN']),
  partialSum: sequence({ sumN: 8 }, ['sumN']),
  buildSequenceTable: sequence(),
  plotSequence: sequence(),
  connectRepresentations: row({ sets: SETS, targetId: 'b' }, ['sets', 'targetId']),
  findRepresentationMismatch: row({ sets: SETS, targetId: 'a', mixedSet: { equationId: 'a', tableId: 'b', contextId: 'a' } }, ['sets', 'targetId', 'mixedSet']),
  sortIntoOwnGroups: row({ items: ['a', 'b', 'c', 'd'].map((id) => ({ id, label: `Card ${id}` })), validSchemes: [{ id: 's', label: 'Letters', groups: [{ itemIds: ['a', 'b'] }, { itemIds: ['c', 'd'] }] }] }, ['items', 'validSchemes']),
  sortIntoCategories: row({ items: ['a', 'b', 'c', 'd'].map((id) => ({ id, label: `Card ${id}` })), categories: [{ id: 'one', label: 'One' }, { id: 'two', label: 'Two' }], validSchemes: [{ id: 's', groups: [{ categoryId: 'one', itemIds: ['a', 'b'] }, { categoryId: 'two', itemIds: ['c', 'd'] }] }] }, ['items', 'categories', 'validSchemes']),
  buildFunctionFromConstraints: row({ constraints: [{ id: 'y', kind: 'yIntercept', value: 4, label: 'y-intercept 4' }, { id: 'x', kind: 'xIntercept', value: 2, label: 'x-intercept 2' }], allowedFamilies: ['linear'] }, ['constraints']),
  analyzeData: row({ data: { points: POINTS } }, ['data.points']),
  fitDataModel: row({ data: { points: POINTS } }, ['data.points']),
  predictFromModel: row({ data: { points: POINTS, predictionX: 8 } }, ['data.points', 'data.predictionX']),
  calculateCorrelation: row({ data: { points: POINTS } }, ['data.points']),
  findInverse: row({ function: { family: 'linear', a: 3, h: 2, k: -7 } }, ['function']),
  composeFunctions: row({ f: { family: 'linear', a: 2, h: 3, k: 5 }, g: { family: 'linear', a: 3, h: 1, k: -4 }, x: 6 }, ['f', 'g', 'x']),
  analyzeParabolaGeometry: row({ parabola: { h: 2, k: 3, p: 2 } }, ['parabola.h', 'parabola.k', 'parabola.p']),
  factorPolynomial: row({ coefficients: [1, 7, 12] }, ['coefficients']),
  dividePolynomial: row({ dividend: [1, 5, 6], divisor: [1, 2] }, ['dividend', 'divisor']),
  longDivision: row({ dividend: 'x^2+5x+7', divisor: 'x+2' }, ['dividend', 'divisor']),
  syntheticDivision: row({ dividend: [1, -4, 6, -4], candidateRoot: 2 }, ['dividend', 'candidateRoot']),
  multiplyPolynomials: row({ leftBinomial: [1, 4], rightBinomial: [1, -7] }, ['leftBinomial', 'rightBinomial']),
  addSubtractPolynomials: row({ operation: 'add', firstPolynomial: '3x^2+2x-5', secondPolynomial: 'x^2-4x+9' }, ['operation', 'firstPolynomial', 'secondPolynomial']),
  solveInequality: row({ factors: [{ root: -4, multiplicity: 1 }, { root: 5, multiplicity: 1 }], relation: '<' }, ['factors', 'relation']),
  solveRadicalEquation: row({ radicalEquation: { radicand: { m: 2, b: 7 }, rhs: { m: 1, b: 2 } } }, ['radicalEquation']),
  complexOperations: row({ complex: { z: { re: 4, im: 5 }, w: { re: 2, im: -3 }, operation: 'add' } }, ['complex.z', 'complex.w', 'complex.operation']),
  analyzeComplex: row({ complex: { z: { re: 6, im: 8 } } }, ['complex.z']),
  exponentialLogBridge: row({ base: 5, exponent: 2 }, ['base', 'exponent']),
  solveExponential: row({ equation: { base: 3, m: 1, c: 2, rhs: 81 } }, ['equation.base', 'equation.m', 'equation.c', 'equation.rhs']),
  solveLogarithmic: row({ equation: { base: 2, m: 3, c: 2, result: 5 } }, ['equation.base', 'equation.m', 'equation.c', 'equation.result']),
  analyzeTransformations: row({ function: { family: 'quadratic', a: 2, h: 3, k: -1 } }, ['function']),
  constructLine: row({ line: { m: 2, b: -3 } }, ['line.m', 'line.b']),
  modelingLab: row({ labDefinition: { scenario: 'Explore growth.', parameters: [{ id: 'r', label: 'Rate', min: 1, max: 3, step: 1 }] } }, ['labDefinition']),
  proveConstantRate: row({ rows: [{ x: 0, y: 5 }, { x: 1, y: 8 }, { x: 2, y: 11 }, { x: 3, y: 14 }] }, ['rows']),
  interpretExpressionMeaning: row({
    expressions: [
      { id: 'rate', expression: '15', unit: 'dollars per shirt', contextMeaning: 'price of one shirt', mathRole: 'slope' },
      { id: 'constant', expression: '-45', unit: 'dollars', contextMeaning: 'value of the shirts given away', mathRole: 'y-intercept' },
    ],
    choiceBanks: { units: ['dollars per shirt', 'dollars'], contextMeanings: ['price of one shirt', 'value of the shirts given away'], mathRoles: ['slope', 'y-intercept'] },
  }, ['expressions', 'choiceBanks']),
  connectLinearRepresentations: row({
    source: { kind: 'table', rows: [{ x: 0, y: -20 }, { x: 2, y: -10 }, { x: 4, y: 0 }, { x: 6, y: 10 }] },
    context: { inputLabel: 'items sold', outputLabel: 'profit', inputUnit: 'items', outputUnit: 'dollars', rateUnit: 'dollars per item', rateMeaning: 'profit for each item sold', yInterceptMeaning: 'starting profit', zeroMeaning: 'items to break even' },
    requiredStages: ['generalForm', 'factoredForm'], graphBounds: { xMin: -2, xMax: 8, yMin: -25, yMax: 15 },
  }, ['source']),
  locateMatrixElements: row({ matrices: { A: { rows: [[1, 2], [3, 4]] } }, matrix: 'A', targets: [{ id: 't', kind: 'tap', row: 1, col: 2 }] }, ['matrices', 'targets']),
  operateOnMatrices: row({ matrices: { A: { rows: [[1, 2], [3, 4]] }, B: { rows: [[5, 6], [7, 8]] } }, operation: 'add', left: 'A', right: 'B' }, ['matrices', 'operation', 'left', 'right']),
  writeMatrixEquation: row({ equations: LINEAR_SYSTEM, variables: ['x', 'y'] }, ['equations']),
  solveMatrixEquation: row({ equations: LINEAR_SYSTEM, variables: ['x', 'y'] }, ['equations']),
  completeSingularSystem: row({ equations: ['x + y + z = 5', '2x - y + z = 1'], variables: ['x', 'y', 'z'], targets: [{ id: 'none', classification: 'none' }] }, ['equations', 'targets']),
  simplifyRadical: row({ radical: { index: 2, radicand: '72x^5' } }, ['radical.radicand']),
  radicalToExponent: row({ radical: { index: 3, base: 'x', power: 5 } }, ['radical.base', 'radical.power', 'radical.index']),
  exponentToRadical: row({ rationalExponent: { base: 'x', numerator: 2, denominator: 3 } }, ['rationalExponent.base', 'rationalExponent.numerator', 'rationalExponent.denominator']),
  selectMultiple: row({ options: ['2', '4', '5', '9'].map((label, index) => ({ id: `o${index}`, label })), correctChoices: ['o0', 'o1'] }, ['options', 'correctChoices']),
  chooseFromDropdown: row({ sentence: 'The slope is [[s]].', dropdowns: [{ id: 's', label: 'Slope', options: ['2', '3'], correctOption: '2' }] }, ['sentence', 'dropdowns']),
  placeTiles: row({ tiles: ['2', '5', '7'], lines: ['y = [[a]]x + [[b]]'], boxes: [{ id: 'a', label: 'Slope', correctTile: '2' }, { id: 'b', label: 'Constant', correctTile: '5' }] }, ['tiles', 'lines', 'boxes']),
  matchTableGrid: row({ columns: ['Linear', 'Quadratic'], rows: [{ id: 'r1', label: '$y = 2x$', correctColumn: 'Linear' }, { id: 'r2', label: '$y = x^2$', correctColumn: 'Quadratic' }] }, ['columns', 'rows']),
  operateOnFunctions: row({ f: { family: 'linear', a: 2, h: 3, k: 1 }, g: { family: 'linear', a: 4, h: 1, k: -3 }, operations: ['sum'] }, ['f', 'g', 'operations']),
});
