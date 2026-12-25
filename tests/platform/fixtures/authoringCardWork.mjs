/*
 * WHAT A STUDENT WOULD HAND IN FOR EACH CARD'S EXAMPLE (src/platform/contract/authoringCards.js): once right, once wrong.
 *
 * `right` is worked out by hand from the example, never read from the question's own key. The key and the grader agreeing
 * with each other would prove nothing; this proves that the mathematics on the card is true and that the platform marks it so.
 * Work is written in the shape the student's screen hands in (functions/shared/serverGrading/toolResponseContract.mjs).
 *
 *   tool       the work of a tool
 *   steps      the answers to a question asked one step at a time, by step id
 *   fields     the answers of a question with answer boxes, by box id
 *   value      one typed answer
 *   onDevice   the server does not mark this kind of question; the student's device does. The reason is given.
 */
const graph = (id, right, wrong) => ({ right: { tool: { analysis: { answers: { [id]: right } } } }, wrong: { tool: { analysis: { answers: { [id]: wrong } } } } });
const points = (id, right, wrong) => ({ right: { tool: { analysis: { selections: { [id]: right } } } }, wrong: { tool: { analysis: { selections: { [id]: wrong } } } } });
const tool = (right, wrong) => ({ right: { tool: right }, wrong: { tool: { ...right, ...wrong } } });
const steps = (right, wrong) => ({ right: { steps: right }, wrong: { steps: { ...right, ...wrong } } });
const figures = (assignments) => ({ __mathmasterWorkflowArtifact: 'figureMatch', assignments, isComplete: true });
const onDevice = (reason) => ({ onDevice: reason });

export const CARD_WORK = Object.freeze({
  // f(x) = (x − 1)² − 4: vertex (1, −4), zeros −1 and 3, opens up.
  analyzeDomain: graph('domain', '(-\\infty, \\infty)', '(1, \\infty)'),
  analyzeRange: graph('range', '[-4, \\infty)', '(-\\infty, -4]'),
  analyzeIncreasing: graph('increasing', '(1, \\infty)', '(-\\infty, 1)'),
  analyzeDecreasing: graph('decreasing', '(-\\infty, 1)', '(1, \\infty)'),
  analyzeConstant: graph('constant', 'none', '(1, \\infty)'),
  analyzePositive: graph('positive', '(-\\infty, -1) \\cup (3, \\infty)', '(-1, 3)'),
  analyzeNegative: graph('negative', '(-1, 3)', '(-\\infty, -1) \\cup (3, \\infty)'),
  findXIntercepts: points('x-intercepts', [[-1, 0], [3, 0]], [[1, 0], [3, 0]]),
  stateDomain: steps({ domain: 'all real numbers' }, { domain: 'x > 1' }),
  stateRange: steps({ range: 'y ≥ -4' }, { range: 'y ≤ -4' }),
  findZeros: steps({ xInterceptExists: 'Yes', zeros: '{-1, 3}' }, { zeros: '{1, -4}' }),
  findAxisOfSymmetry: steps({ axisOfSymmetry: 'x = 1' }, { axisOfSymmetry: 'x = -4' }),
  findAsymptote: steps({ asymptote: 'y = -4' }, { asymptote: 'y = 4' }),
  investigateFunction: tool({ anchorX: '-2', anchorY: '5' }, { anchorX: '2' }),
  analyzeTransformations: tool({ a: '3', h: '4', k: '2' }, { h: '-4' }),
  constructLine: tool({ points: [[0, -3], [2, 1]] }, { points: [[0, 3], [2, 1]] }),
  compareGraphs: tool({ responses: [{ fieldId: 'falls', text: 'Graph 2' }] }, { responses: [{ fieldId: 'falls', text: 'Graph 1' }] }),
  matchGraphsToStories: tool({ matches: [{ scenarioId: 's1', graphId: 'g2' }, { scenarioId: 's2', graphId: 'g1' }] }, { matches: [{ scenarioId: 's1', graphId: 'g1' }, { scenarioId: 's2', graphId: 'g2' }] }),
  matchFigures: steps({ sort: figures({ a: 'up', b: 'down' }) }, { sort: figures({ a: 'down', b: 'up' }) }),
  writeGraphStory: tool({
    scenario: 'A plant is 1 inch tall. It grows 2 inches each week.', independent: 'Weeks', dependent: 'Height',
    xLabel: 'Time', xUnit: 'weeks', yLabel: 'Height', yUnit: 'inches', explanation: 'The line starts at 1 and goes up 2 for each week.',
  }, { explanation: '' }),
  interpretPointInContext: tool({ xQuantityId: 'x', xValue: '3', xUnit: 'miles', yQuantityId: 'y', yValue: '11', yUnit: 'dollars' }, { yValue: '3' }),
  configureAxes: tool({ independentId: 'miles', dependentId: 'cost', xLabel: 'Distance', xUnit: 'miles', yLabel: 'Cost', yUnit: 'dollars', xStep: '1', yStep: '5' }, { xLabel: 'Cost' }),

  // 2 goes to both 6 and 9.
  classifyFunction: tool({ isFunction: 'no-input-repeat' }, { isFunction: 'yes-definition' }),
  readTable: { right: { fields: { pay: '24' } }, wrong: { fields: { pay: '12' } } },
  stateOrderedPair: { right: { value: '(-3, 7)' }, wrong: { value: '(7, -3)' } },
  // Up 3 for each 1.
  proveConstantRate: tool({ intervals: [{ i: 0, j: 1, dx: '1', dy: '3', rate: '3' }, { i: 1, j: 2, dx: '1', dy: '3', rate: '3' }, { i: 0, j: 3, dx: '3', dy: '9', rate: '3' }], classification: 'linear' }, { classification: 'nonlinear' }),
  // Up 4 for each cup from −12, and 0 at 3 cups.
  connectLinearRepresentations: tool({ generalForm: { m: '4', b: '-12', equation: 'y = 4x - 12' }, factoredForm: { a: '4', c: '3', equation: 'y = 4(x - 3)' } }, { factoredForm: { a: '4', c: '-3', equation: 'y = 4(x + 3)' } }),
  connectRepresentations: tool({ equation: 'b', table: 'b', context: 'b' }, { table: 'a' }),
  findRepresentationMismatch: tool({ mismatchKind: 'table' }, { mismatchKind: 'equation' }),
  interpretExpressionMeaning: tool({ selections: [
    { id: 'rate', unit: 'dollars per shirt', contextMeaning: 'price of one shirt', mathRole: 'slope' },
    { id: 'start', unit: 'dollars', contextMeaning: 'cost before any sale', mathRole: 'y-intercept' },
  ] }, { selections: [
    { id: 'rate', unit: 'dollars', contextMeaning: 'price of one shirt', mathRole: 'slope' },
    { id: 'start', unit: 'dollars', contextMeaning: 'cost before any sale', mathRole: 'y-intercept' },
  ] }),
  sortIntoCategories: tool({ groups: [{ id: 'linear', categoryId: 'linear', itemIds: ['a', 'b'] }, { id: 'quadratic', categoryId: 'quadratic', itemIds: ['c', 'd'] }] }, { groups: [{ id: 'linear', categoryId: 'linear', itemIds: ['a', 'c'] }, { id: 'quadratic', categoryId: 'quadratic', itemIds: ['b', 'd'] }] }),
  sortIntoOwnGroups: tool({ groups: [{ id: '1', name: 'Lines', rationale: 'The power of x is 1.', itemIds: ['a', 'b'] }, { id: '2', name: 'Parabolas', rationale: 'The power of x is 2.', itemIds: ['c', 'd'] }] }, { groups: [{ id: '1', name: 'Lines', rationale: 'The power of x is 1.', itemIds: ['a', 'c'] }, { id: '2', name: 'Parabolas', rationale: 'The power of x is 2.', itemIds: ['b', 'd'] }] }),

  fractionAnswer: onDevice('The device marks a fraction box. The server keeps the mark it is sent.'),
  chooseNumberLine: onDevice('The device marks a chosen point. The server keeps the mark it is sent.'),
  writeInterval: tool({ notation: '(-3, 5]' }, { notation: '[-3, 5)' }),

  solveLiteral: { right: { value: 'A/l' }, wrong: { value: 'A - l' } },
  // x = 2 and y = 3: 2 + 6 = 8, and 6 − 6 = 0.
  solveSystem: tool({ values: { x: 2, y: 3 }, verification: { E1: { left: '8', right: '8' }, E2: { left: '0', right: '0' } } }, { values: { x: 3, y: 2 } }),
  graphSystem: tool({ classification: 'one', x: '2', y: '4' }, { y: '-4' }),
  // 3 ≥ 0 + 2 and 3 < 5.
  solveInequalitySystem: tool({ testChoice: 'yes', candidate: { x: -1, y: 4 } }, { testChoice: 'no' }),
  rowReduce: tool({ classification: 'one', x: '2', y: '3' }, { x: '3' }),

  factorPolynomial: tool({ p: '3', q: '4' }, { q: '-4' }),
  // (2x + 3)(x − 5) = 2x² − 10x + 3x − 15.
  multiplyPolynomials: tool({ cells: ['2', '-10', '3', '-15'], expanded: '2, -7, -15' }, { expanded: '2, 7, -15' }),
  addSubtractPolynomials: tool({ opposites: ['-x^2', '4x', '-9'], sums: ['2x^2', '6x', '-14'], result: '2x^2 + 6x - 14' }, { result: '2x^2 - 2x + 4' }),
  // (x + 2)(x + 3) = x² + 5x + 6, and 7 − 6 = 1.
  dividePolynomial: tool({ quotient: '1, 3', remainder: '1' }, { remainder: '0' }),
  longDivision: tool({ terms: ['x', '3'], products: ['x^2 + 2x', '3x + 6'], differences: ['3x + 7', '1'], quotient: 'x + 3', remainder: '1' }, { remainder: '-1' }),

  // 5 + 9 · 3.
  analyzeSequence: tool({ kindAnswer: 'arithmetic', changeAnswer: '3', termAnswer: '32' }, { termAnswer: '35' }),
  findSequenceTerm: tool({ kindAnswer: 'arithmetic', changeAnswer: '3', termAnswer: '32' }, { termAnswer: '35' }),
  findMissingTerm: tool({ termAnswer: '14', kindAnswer: 'arithmetic' }, { termAnswer: '13' }),
  // Either action alone asks for both rules.
  writeExplicit: tool({ explicitRule: '4 + 7(n - 1)', recursiveFirst: '4', recursiveRule: 'a_{n-1} + 7' }, { explicitRule: '4 + 7n' }),
  writeRecursive: tool({ explicitRule: '4 + 7(n - 1)', recursiveFirst: '4', recursiveRule: 'a_{n-1} + 7' }, { recursiveFirst: '7' }),
  buildSequenceTable: tool({ tableValues: ['2', '5', '8', '11', '14'] }, { tableValues: ['3', '6', '9', '12', '15'] }),
  plotSequence: tool({ plottedPoints: [[1, 2], [2, 5], [3, 8], [4, 11], [5, 14]] }, { plottedPoints: [[1, 3], [2, 6], [3, 9], [4, 12], [5, 15]] }),
  // 5 + 4 · 6 = 29, and 2 · 3⁴ = 162.
  compareSequences: tool({ relation: 'B', difference: '133' }, { relation: 'A' }),
  // The 8th term is 26, and 4 · (5 + 26) = 124.
  partialSum: tool({ lastTerm: '26', sumAnswer: '124' }, { sumAnswer: '31' }),

  // Mean point (3, 12.6), slope 38 ÷ 10.
  analyzeData: tool({ m: '3.8', b: '1.2', direction: 'positive', strength: 'strong', causation: 'association', modelChoice: 'linear', predictionX: 6, predictionY: '24', predictionType: 'extrapolation' }, { m: '-3.8' }),
  fitDataModel: tool({ m: '3.8', b: '1.2' }, { b: '3.8' }),
  // The means are 3 and 7.8, and the slope is 29 ÷ 10. 7.8 + 2.9 × 5 = 22.3.
  predictFromModel: tool({ predictionX: 8, predictionY: '22.3', predictionType: 'extrapolation' }, { predictionType: 'interpolation' }),
  // Slope −11 ÷ 5, r = −11 ÷ √(5 · 26).
  calculateCorrelation: tool({
    table: [[1, 9], [2, 7], [3, 6], [4, 2]],
    regressionRun: { operation: 'linearRegression', table: [[1, 9], [2, 7], [3, 6], [4, 2]], m: -2.2, b: 11.5, r: -11 / Math.sqrt(130) },
    interpretation: { direction: 'negative', strength: 'strong' },
  }, { interpretation: { direction: 'positive', strength: 'strong' } }),

  findInverse: tool({ x: '5', inverseAnswer: '5', restrictionChoice: 'none' }, { inverseAnswer: '8' }),
  // g(6) = 14 and f(14) = 33; f(6) = 17 and g(17) = 47.
  composeFunctions: tool({ fogAnswer: '33', gofAnswer: '47' }, { fogAnswer: '47', gofAnswer: '33' }),
  operateOnFunctions: tool({ responses: { sum: '5x + 1', difference: '-x + 9' } }, { responses: { sum: '5x + 1', difference: '-x + 1' } }),
  analyzeParabolaGeometry: tool({ focusX: '2', focusY: '5', directrix: '1', latus: '8' }, { directrix: '5' }),
  // Between −4 and 5: the middle of the three intervals.
  solveInequality: tool({ selected: [1] }, { selected: [0, 2] }),
  // 2x + 7 = x² + 4x + 4 gives 1 and −3; at −3 the sides are 1 and −1.
  solveRadicalEquation: tool({
    isolated: 'x + 2', raised: 'x^2 + 4x + 4', candidates: '1, -3',
    rows: [{ left: '3', right: '3', decision: 'solution' }, { left: '1', right: '-1', decision: 'extraneous' }], finalAnswer: '1',
  }, { finalAnswer: '1, -3' }),
  // 8 − 12i + 10i + 15.
  complexOperations: tool({ real: '23', imaginary: '-2' }, { real: '-7' }),
  analyzeComplex: tool({ magnitudeAnswer: '10', conjugateRe: '6', conjugateIm: '-8' }, { conjugateIm: '8' }),
  exponentialLogBridge: tool({ logAnswer: '2', expAnswer: '25' }, { logAnswer: '25' }),
  solveExponential: tool({ xAnswer: '2', exponentAnswer: '4' }, { xAnswer: '4' }),
  // 3x + 2 = 32.
  solveLogarithmic: tool({ argumentAnswer: '32', xAnswer: '10' }, { xAnswer: '5' }),
  modelingLab: onDevice('A modeling lab saves its own run, which is marked apart from ordinary answers.'),
});

/**
 * Numbers in a card's prompt that its fields do not hold, each worked out by hand. Any other number in a prompt must be in the
 * fields, so a prompt that is changed alone is caught. (A changed sign, or two numbers changed places, is not caught.)
 */
export const PROMPT_NUMBERS_WORKED_OUT = Object.freeze({
  fractionAnswer: [18, 24], // 18/24 = 3/4
  chooseNumberLine: [5], // −3 + 5 = 2
  investigateFunction: [2], // the power, here and in the next three
  analyzeTransformations: [2],
  factorPolynomial: [2],
  dividePolynomial: [2],
  analyzeSequence: [8, 11], // 5, and 3 more each time
  findMissingTerm: [8, 11, 17],
  writeExplicit: [11, 18], // 4, and 7 more each time
  partialSum: [8, 11],
  predictFromModel: [8], // the prompt says x = 8 twice
  composeFunctions: [6], // and 6 twice
  analyzeParabolaGeometry: [8], // 4p, with p = 2
  solveInequality: [0],
  exponentialLogBridge: [25], // 5²
});

/** Fields a "Supply" line names that its example leaves out on purpose. */
export const NAMED_NOT_SHOWN = Object.freeze({
  matchFigures: ['graph', 'text'],
  writeGraphStory: ['graph'],
  findInverse: ['h'],
  composeFunctions: ['h'],
});

/**
 * Actions whose questions MathMaster does not mark correctly today, whatever the card says. The fault is in the import, not in the card.
 * The test checks that each fault is still there, so a fix fails it until the entry is taken out.
 * AUTHORING_CARDS must not be turned on while this list has anything in it.
 */
export const MARKED_WRONGLY_TODAY = Object.freeze({});
