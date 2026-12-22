/*
 * WHAT A TOOL CANNOT DO WITHOUT: THE QUESTION'S OWN NUMBERS
 * (TOOL-SAMPLE-NEVER-GRADED).
 *
 * Many registry tools carry a built-in example (POLYNOMIAL_WORKSHOP_DEFAULTS,
 * SYSTEMS_WORKSPACE_DEFAULTS, `question.z || 3 − 4i`, …) so a demonstration can
 * open with nothing written for it. The same fallback serves a student's
 * question: when its numbers are missing, or sit in a field the tool does not
 * read, the tool shows its example, and the shared grader (the same code on
 * the device and the server) marks the student against it. The student who
 * works the problem in the prompt is marked wrong.
 *
 * This module is the one list of the data each tool reads, by tool and by the
 * mode it renders. Everyone asks it the same question:
 *
 *   toolDataGaps(question) → [{ field, problem: 'missing' | 'unreadable' }]
 *       the places where the tool would put in a number of its OWN. Empty for
 *       a question whose data the tool reads, and for a tool with no example.
 *
 *   the authoring checks (src/tools/toolSchemas.js)  refuse the question
 *   the student's screen (src/QuestionEngine.jsx)    "This question is not
 *       ready." instead of the tool, with `refuseToolSamples` on
 *   the server (gradeServerResponse)                 no verdict, with
 *       `refuseToolSamples` on (settings/serverGrading, off as shipped)
 *   scripts/report-tool-data-gaps.mjs                counts them
 *
 * NOT A GAP, deliberately:
 *
 *   - a convention, where LEAVING A NUMBER OUT has one agreed meaning (one
 *     written so that it cannot be read, "1/2" or "abc", is always a gap): a = 1,
 *     h = 0, k = 0, b = 1 and multiplicity 1 in the tools that read them so
 *     (`{ type: 'quadratic' }` IS y = x²), a leading coefficient of 1, an
 *     equation of a radical with nothing outside it, x² = 4py for a parabola
 *     with no `orientation`, an open end for an interval, a product for two
 *     matrices with no `operation` (the screen says A · B). A family, a base,
 *     a relation and a sequence's kind have no such meaning: left out, each is
 *     a gap;
 *   - an input the tool picks to ask about inside the AUTHOR's own mathematics
 *     and shows on screen: the x of a composition, the sampled point of a
 *     parabola, the marked test point, the first of the author's own sets.
 *
 * Both are still named to the author when a field beside them is not read
 * (toolQuestionDataAuthoring.mjs), because a misspelt h is the same slip.
 *
 * The demonstration bench (src/dev/MathToolsLab.jsx) mounts the tools without
 * QuestionEngine and never asks this module: its examples stay.
 *
 * tests/platform/toolSampleNeverGraded.test.mjs asks every tool's own grader
 * to mark a question with nothing in it: a mode that can, and is not listed
 * here, fails, so a new tool cannot arrive with an unlisted example.
 *
 * docs/architecture/TOOL_QUESTION_FIELDS.md is the whole table, a row for each
 * field a tool may not find, and tests/platform/toolQuestionFields.test.mjs
 * asks the tools themselves whether it is complete.
 *
 * Light: no grading mathematics. Pure.
 */
import { resolveGradingSurfaceId, TOOL_GRADING_DECLARATIONS } from './serverGrading/gradingManifest.mjs';
import { resolveToolMode } from './serverGrading/toolGraderDefinition.mjs';

/** The reason a shared grader gives for refusing to mark against an example. */
export const TOOL_DATA_MISSING_REASON = 'tool-data-missing';

/** settings/serverGrading: refuse to show or mark a tool's own example. Off unless exactly true. */
export const REFUSE_TOOL_SAMPLES_SETTING = 'refuseToolSamples';
export const refusesToolSamples = (settings) => settings?.[REFUSE_TOOL_SAMPLES_SETTING] === true;

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const given = (value) => value !== undefined && value !== null && value !== '';
// A blank string is no number, though Number(' ') is 0.
const number = (value) => given(value) && String(value).trim() !== '' && typeof value !== 'boolean' && typeof value !== 'object' && Number.isFinite(Number(value));

const missing = (field) => ({ field, problem: 'missing' });
const unreadable = (field) => ({ field, problem: 'unreadable' });

// --- one field ---------------------------------------------------------------
const needNumber = (value, field) => (number(value) ? [] : [given(value) ? unreadable(field) : missing(field)]);
const needList = (value, field) => (Array.isArray(value) && value.length ? [] : [given(value) && !Array.isArray(value) ? unreadable(field) : missing(field)]);
// A list of numbers: an empty place, or one that is not a number, would be read as 0.
const needEntries = (value, field) => {
  const none = needList(value, field);
  return none.length ? none : value.flatMap((entry, index) => (Array.isArray(entry) ? needEntries(entry, `${field}[${index}]`) : needNumber(entry, `${field}[${index}]`)));
};
const needGiven = (value, field) => (given(value) ? [] : [missing(field)]);
const needNumbers = (source, names, prefix) => (isObject(source)
  ? names.flatMap((name) => needNumber(source[name], `${prefix}.${name}`))
  : [given(source) ? unreadable(prefix) : missing(prefix)]);
const needObject = (value, field) => (isObject(value) ? [] : [given(value) ? unreadable(field) : missing(field)]);
const needComplex = (value, field) => needNumbers(value, ['re', 'im'], field);

// --- one kind of object --------------------------------------------------------
const changeNames = (kind) => (kind === 'geometric' ? ['ratio', 'change', 'commonRatio'] : ['difference', 'change', 'commonDifference']);
const CHANGES = ['difference', 'commonDifference', 'ratio', 'commonRatio', 'change'];
/*
 * A sequence with no `kind` is read as `fallbackKind`. Its own word for the
 * change says as much (`difference: 3` is arithmetic); `change: 3`, a ratio or
 * a `type` does not, and the tool would choose the kind for the author.
 */
const needSequence = (spec, field, fallbackKind, declaredKind) => {
  if (!isObject(spec)) return needObject(spec, field);
  const kind = spec.kind || declaredKind;
  if (kind && !['arithmetic', 'geometric'].includes(kind)) return [unreadable(`${field}.kind`)];
  const names = changeNames(kind || fallbackKind);
  const saysItsKind = names.some((name) => name !== 'change' && given(spec[name]));
  if (!kind && !saysItsKind && (given(spec.type) || CHANGES.some((name) => given(spec[name])))) return [...needNumber(spec.first, `${field}.first`), missing(`${field}.kind`)];
  const change = names.map((name) => spec[name]).find((value) => value !== undefined && value !== null);
  return [...needNumber(spec.first, `${field}.first`), ...needNumber(change, `${field}.${names[0]}`)];
};

/*
 * A function's data. a, h and k have agreed values. Two things have none:
 *
 *   its family   the engines read a missing or unknown one as a line, or, in
 *                the Transformations Lab, as a parabola;
 *   its base     (exponential, logarithm) every engine puts in 2.
 *
 * A line written with its slope and intercept, or a parabola as ax² + bx + c,
 * is not read by the engines that take a, h and k: there the agreed 1 and 0
 * would stand in for numbers the author did write.
 */
const FAMILIES = new Set(['linear', 'quadratic', 'absolute', 'cubic', 'cubeRoot', 'squareRoot', 'exponential', 'logarithmic', 'rational']);
const needFamily = (family, field) => (FAMILIES.has(family) ? [] : [given(family) ? unreadable(field) : missing(field)]);
const hasBase = (family) => family === 'exponential' || family === 'logarithmic';
const OTHER_NAMES = {
  linear: [['a', ['m', 'slope']], ['k', ['b', 'intercept']]],
  quadratic: [['h', ['b', 'c']], ['k', ['b', 'c']]],
};
const writtenElsewhere = (spec, family, field, read = []) => (OTHER_NAMES[family] || [])
  .filter(([name, others]) => !given(spec[name]) && others.some((other) => !read.includes(other) && given(spec[other])))
  .map(([name]) => missing(`${field}.${name}`));
const needFunction = (spec, field) => {
  if (!isObject(spec)) return needObject(spec, field);
  return [
    ...needFamily(spec.type, `${field}.type`),
    ...(hasBase(spec.type) ? needNumber(spec.base, `${field}.base`) : []),
    ...writtenElsewhere(spec, spec.type, field),
  ];
};

const vertexAndP = (question) => ['h', 'k', 'p'].flatMap((name) => needNumber(question[name], name));

const exponentialBase = (question) => {
  // A function written as text ("y=5^x") is taken for one with nothing in it.
  if (given(question.function) && !isObject(question.function)) return [unreadable('function')];
  const [field, spec] = isObject(question.function) ? ['function.base', question.function]
    : isObject(question.exponential) ? ['exponential.base', question.exponential] : ['base', question];
  return needNumber(spec.base ?? (spec === question ? undefined : spec.b), field);
};

/*
 * The rows. `null` says "this mode has no example of its own": with nothing to
 * read, its grader refuses, asks nothing, or marks nothing that could be right.
 * Every mode of every registry tool is named, so a new one is a decision.
 */
const pair = (value) => (Array.isArray(value) ? value : [value?.x, value?.y]);
const needPoint = (value, field) => (pair(value).length === 2 && pair(value).every(number) ? [] : [given(value) ? unreadable(field) : missing(field)]);
const dataModeling = (question) => {
  const none = needList(question.points, 'points');
  return none.length ? none : question.points.flatMap((point, index) => needPoint(point, `points[${index}]`));
};
const functionFamily = (question) => {
  if (!isObject(question.function)) return needObject(question.function, 'function');
  // This tool starts from its example, 2/(x − 1) − 2, and lays the author's
  // fields over it: what the author leaves out is the example's, not 0 or 1.
  return [...needFunction(question.function, 'function'), ...needNumbers(question.function, ['a', 'h', 'k'], 'function')];
};
/*
 * The Transformations Lab takes the family from the question, or from
 * `function`; one written inside `target` is not read for the parent graph.
 */
const transformation = (name) => (question) => {
  const field = name === 'function' && !question.function && isObject(question.target) ? 'target' : name;
  const spec = question[field];
  const family = question.family || question.function?.type || (FAMILIES.has(question.type) ? question.type : undefined);
  const drawn = FAMILIES.has(spec?.type) ? spec.type : family;
  if (!isObject(spec)) return [...needFamily(family, 'family'), ...needObject(spec, field)];
  // A type of its own that this lab does not know is marked as the question's family.
  return [...needFamily(family, 'family'), ...(given(spec.type) && family !== spec.type ? needFamily(spec.type, `${field}.type`) : []), ...(hasBase(drawn) ? needNumber(spec.base, `${field}.base`) : []), ...writtenElsewhere(spec, drawn, field, ['b'])];
};
const transformed = transformation('function');
const twoSequences = (question) => [
  ...needSequence(question.left, 'left', 'arithmetic'),
  ...needSequence(question.right, 'right', 'geometric'),
  ...needNumber(question.compareN, 'compareN'),
];
const oneSequence = (question) => needSequence(question.sequence, 'sequence', 'arithmetic', question.kind);
const asksForTerm = (question) => Array.isArray(question.studentActions) && question.studentActions.includes('findSequenceTerm');
/*
 * An augmented matrix is read from its named entries (a11 … b2, or b3), or
 * from `rows`, three of them with four numbers each. A bare grid, or two rows,
 * is read by nothing: x = 0, y = 0 would be the tool's own system.
 */
const matrixGaps = ({ matrix, mode }) => {
  if (!isObject(matrix)) return needObject(matrix, 'matrix');
  if (matrix.rows !== undefined) {
    const rows = Array.isArray(matrix.rows) ? matrix.rows.map((row) => (Array.isArray(row) ? row : row?.cells)) : [];
    if (rows.length !== 3 || rows.some((row) => !Array.isArray(row) || row.length < 4)) return [unreadable('matrix.rows')];
    return rows.flatMap((row, index) => needEntries(row.slice(0, 4), `matrix.rows[${index}]`));
  }
  const names = mode === 'matrix3' || Object.keys(matrix).some((name) => /^(a\d3|a3\d|b3)$/.test(name))
    ? ['a11', 'a12', 'a13', 'b1', 'a21', 'a22', 'a23', 'b2', 'a31', 'a32', 'a33', 'b3']
    : ['a11', 'a12', 'b1', 'a21', 'a22', 'b2'];
  return needNumbers(matrix, names, 'matrix');
};
const linearQuadraticGaps = ({ linearQuadratic: system }) => (isObject(system)
  ? [...needNumbers(system.line, ['m', 'b'], 'linearQuadratic.line'), ...needNumbers(system.quadratic, ['a', 'b', 'c'], 'linearQuadratic.quadratic')]
  : needObject(system, 'linearQuadratic'));
// `expectedConstraints` is read only by the form in which the student builds
// or reasons; the plain form reads `inequalities` alone.
const turnedOn = (section) => section === true || (isObject(section) && Object.values(section).some(Boolean));
/*
 * One inequality: x or y beside its orientation, or A, B and C, or m and b. A
 * number left out is read as 0 (y >= 2 for a missing m), a relation as >=.
 */
const needInequality = (entry, field) => {
  if (!isObject(entry)) return needObject(entry, field);
  const names = entry.orientation === 'vertical' ? ['x'] : entry.orientation === 'horizontal' ? ['y']
    : ['A', 'B', 'C'].some((name) => given(entry[name])) ? ['A', 'B', 'C'] : ['m', 'b'];
  return [...needNumbers(entry, names, field), ...needGiven(entry.relation, `${field}.relation`)];
};
const needInequalities = (entries, field) => {
  const none = needList(entries, field);
  return none.length ? none : entries.flatMap((entry, index) => needInequality(entry, `${field}[${index}]`));
};
const inequalityGaps = (question) => {
  if (question.modeling) return needInequalities(question.modeling.expectedConstraints, 'modeling.expectedConstraints');
  if (Array.isArray(question.expectedConstraints) && question.expectedConstraints.length && (turnedOn(question.studentBuild) || turnedOn(question.reasoning))) return needInequalities(question.expectedConstraints, 'expectedConstraints');
  // Without a test point the tool marks one of its own on the author's region;
  // half of one is a point nowhere.
  return [...needInequalities(question.inequalities, 'inequalities'), ...(given(question.testPoint) ? needNumbers(question.testPoint, ['x', 'y'], 'testPoint') : [])];
};
const algebraicGaps = ({ equations }) => (Array.isArray(equations) && [2, 3].includes(equations.length) ? [] : [given(equations) ? unreadable('equations') : missing('equations')]);
const solveEquationGaps = (names) => (question) => {
  const equation = isObject(question.equation) ? question.equation : null;
  if (!equation) return needObject(question.equation, 'equation');
  return [...needNumber(equation.base ?? question.base, 'equation.base'), ...needNumbers(equation, names, 'equation')];
};
const lineGaps = (question) => {
  if (!question.line) return [missing('line')];
  return number(question.line.x) ? [] : needNumbers(question.line, ['m', 'b'], 'line');
};
const needRoots = (factors, field) => (Array.isArray(factors)
  ? factors.flatMap((factor, index) => needNumber(factor?.root, `${field}[${index}].root`))
  : [missing(field)]);
const factorGaps = (question) => needRoots(question.numeratorFactors || question.factors, question.numeratorFactors ? 'numeratorFactors' : 'factors');
/** √(mx + b) or its other side with neither number is √x or 0, whatever the author meant; one of the two alone is a convention. */
const needSide = (side, field) => (isObject(side) && (number(side.m) || number(side.b)) ? [] : [given(side) && !isObject(side) ? unreadable(field) : missing(field)]);
const radicalGaps = ({ radicalEquation: equation }) => (isObject(equation)
  ? [...needSide(equation.radicand, 'radicalEquation.radicand'), ...needSide(equation.rhs, 'radicalEquation.rhs')]
  : needObject(equation, 'radicalEquation'));
// A card's graph is drawn from its `graphSpec`; its equation is only text.
// With none, its graph is y = x: refused where the cards ARE graphs.
const cardGaps = (drawsEveryGraph) => (question) => {
  const none = needList(question.sets, 'sets');
  return none.length ? none : question.sets.flatMap((set, index) => (drawsEveryGraph || given(set?.graphSpec) ? needFunction(set?.graphSpec, `sets[${index}].graphSpec`) : []));
};

const ROWS = {
  dataModelingLab: Object.fromEntries(Object.keys(TOOL_GRADING_DECLARATIONS.dataModelingLab.modes).map((mode) => [mode, dataModeling])),
  regressionCalculator: { data: null, scatterplot: null },
  inverseCompositionLab: {
    full: (question) => [...needFunction(question.f, 'f'), ...needFunction(question.g, 'g')],
    composition: (question) => [...needFunction(question.f, 'f'), ...needFunction(question.g, 'g')],
    inverse: (question) => needFunction(question.f, 'f'),
    restriction: (question) => needFunction(question.f, 'f'),
    deriveInverse: (question) => needFunction(question.f, 'f'),
  },
  functionOperationsLab: { functionOperations: null },
  systemsWorkspace: {
    linear: (question) => needNumbers(question.system, ['m1', 'b1', 'm2', 'b2'], 'system'),
    inequalities: inequalityGaps,
    linearQuadratic: linearQuadraticGaps,
    matrix: matrixGaps,
    matrix3: matrixGaps,
    spatial: null,
    algebraic: algebraicGaps,
  },
  parabolaGeometryLab: {
    features: vertexAndP,
    equidistance: vertexAndP,
    equation: vertexAndP,
    fromGeometry: (question) => [
      ...(Array.isArray(question.focus) ? needPoint(question.focus, 'focus') : needList(question.focus, 'focus')),
      ...(isObject(question.directrix) ? [...needGiven(question.directrix.kind, 'directrix.kind'), ...needNumber(question.directrix.value, 'directrix.value')] : needObject(question.directrix, 'directrix')),
    ],
  },
  polynomialWorkshop: {
    factorZero: (question) => [...needEntries(question.coefficients, 'coefficients'), ...needNumber(question.candidateRoot, 'candidateRoot')],
    multiplyArea: (question) => (given(question.leftFactor) || given(question.rightFactor) ? []
      : [...needEntries(question.leftBinomial, 'leftBinomial'), ...needEntries(question.rightBinomial, 'rightBinomial')]),
    addSubtract: null,
    factorQuadratic: (question) => needEntries(question.coefficients, 'coefficients'),
    division: (question) => [...needEntries(question.dividend, 'dividend'), ...needEntries(question.divisor, 'divisor')],
    longDivision: null,
    syntheticDivision: null,
    graphConnection: (question) => {
      const none = needList(question.roots, 'roots');
      return none.length ? none : needRoots(question.roots, 'roots');
    },
    // An empty list is an answer here: no zero, no hole. Only a list left out is the example's.
    rationalFeatures: (question) => ['numeratorRoots', 'denominatorRoots'].flatMap((name) => (Array.isArray(question[name]) ? [] : [missing(name)])),
    synthetic: (question) => [
      ...needEntries(question.dividend, 'dividend'),
      ...(given(question.candidateRoot) || Array.isArray(question.divisor) ? [] : [missing('candidateRoot')]),
    ],
  },
  signSolutionAnalyzer: {
    polynomial: (question) => [...factorGaps(question), ...needGiven(question.relation, 'relation')],
    rational: (question) => [
      ...factorGaps(question),
      ...needRoots(question.denominatorFactors, 'denominatorFactors'),
      ...needGiven(question.relation, 'relation'),
    ],
    radicalCheck: (question) => [...radicalGaps(question), ...needList(question.candidates, 'candidates')],
    radicalSolve: radicalGaps,
  },
  sequenceExplorer: {
    analyze: (question) => [...oneSequence(question), ...(asksForTerm(question) ? needNumber(question.targetN, 'targetN') : [])],
    ruleBridge: oneSequence,
    fullBridge: oneSequence,
    missingTerm: (question) => [...oneSequence(question), ...needNumber(question.missingIndex, 'missingIndex')],
    partialSum: (question) => [...oneSequence(question), ...needNumber(question.sumN, 'sumN')],
    compare: twoSequences,
  },
  complexPlaneLab: {
    features: (question) => needComplex(question.z, 'z'),
    operations: (question) => [...needComplex(question.z, 'z'), ...needComplex(question.w, 'w'), ...needGiven(question.operation, 'operation')],
    division: (question) => [...needComplex(question.z, 'z'), ...needComplex(question.w, 'w')],
    powers: (question) => [...needComplex(question.z, 'z'), ...needNumber(question.exponent, 'exponent')],
    rotation: (question) => [...needComplex(question.z, 'z'), ...needNumber(question.quarterTurns, 'quarterTurns')],
    quadraticRoots: (question) => needNumbers(question.quadratic, ['a', 'b', 'c'], 'quadratic'),
  },
  exponentialLogBridge: {
    equivalentForms: (question) => [...needNumber(question.base, 'base'), ...needNumber(question.exponent, 'exponent')],
    solveExponential: solveEquationGaps(['m', 'c', 'rhs']),
    solveLogarithmic: solveEquationGaps(['m', 'c', 'result']),
    inverse: exponentialBase,
    composition: exponentialBase,
  },
  transformationsLab: {
    match: transformation('target'),
    identify: transformed,
    pointMap: transformed,
    plotTransform: transformed,
    describe: transformed,
    anchor: transformed,
  },
  representationMatch: {
    completeSet: cardGaps(false),
    findMismatch: cardGaps(false),
    graphMatch: cardGaps(true),
    tableAudit: (question) => [...needFunction(question.function, 'function'), ...needList(question.rows, 'rows')],
    linearConnections: cardGaps(false),
    unrouted: null,
  },
  functionInvestigation2: {
    features: functionFamily,
    domainRange: functionFamily,
    intercepts: functionFamily,
    behavior: functionFamily,
    compare: (question) => [...needFunction(question.left, 'left'), ...needFunction(question.right, 'right'), ...needNumber(question.x, 'x')],
  },
  graphing2: {
    slopeIntercept: lineGaps,
    // Without its point the second mode draws the line through (0, 0). The
    // others have no line of their own; a null in one is read as 0.
    factoredLinear: (question) => needNumbers(question.factored, ['a', 'c'], 'factored'),
    pointSlope: (question) => [...(Array.isArray(question.point) ? needPoint(question.point, 'point') : needList(question.point, 'point')), ...needNumber(question.slope, 'slope')],
    throughPoints: (question) => {
      const none = needList(question.givenPoints, 'givenPoints');
      return none.length ? none : [0, 1].flatMap((index) => (Array.isArray(question.givenPoints[index]) ? needPoint(question.givenPoints[index], `givenPoints[${index}]`) : needList(question.givenPoints[index], `givenPoints[${index}]`)));
    },
    standardForm: (question) => needNumbers(question.standard, ['A', 'B', 'C'], 'standard'),
    verticalHorizontal: (question) => [...needGiven(question.orientation, 'orientation'), ...needNumber(question.value, 'value')],
  },
  stepAlgebra2: {
    default: (question) => (typeof question.equation === 'string' && question.equation.trim() ? [] : needNumbers(question.equation, ['a', 'b', 'c'], 'equation')),
    rewriteLinearForm: null,
    linearIntercepts: null,
  },
  solutionReview2: { review: null },
  intervalNumberLine: { numberLine: null },
  relationMapping: { default: null },
  openSortBoard: { open: null, controlled: null },
  constraintFunctionBuilder: { default: null },
  linearTableWorkbench: { constantRate: null, deriveEquation: null, repairValue: null },
  expressionMeaning: { default: null },
  representationBridge: { linear: null, linearMultipleRepresentations: null },
  matrixLab: { locate: null, operate: null, equation: null, solve: null, completeSystem: null },
  radicalWorkshop: { simplify: null, toExponent: null, toRadical: null },
  responseFormats: { multiselect: null, inlineChoice: null, tileBoxes: null, matchTable: null },
};

export const TOOL_DATA_ROWS = Object.freeze(Object.fromEntries(Object.entries(ROWS).map(([tool, modes]) => [tool, Object.freeze(modes)])));

// The graph questions that are not registry tools have no example, but their
// engine draws nothing without a family and gives a missing base the same 2.
// It also takes `b` for the base, as in a·b^x.
// A name it does not know ("absoluteValue", "parabola") draws nothing either,
// and every feature asked for "does not exist".
const GRAPH_QUESTIONS = new Set(['functionGraph', 'graphAnalysis', 'functionInvestigation', 'graphStory']);
/** The names evaluateGraphFunction takes, and those evaluateStaticGraphFunction takes. */
export const GRAPH_QUESTION_FAMILIES = new Set([...FAMILIES, 'line', 'expression']);
export const PICTURE_FAMILIES = new Set([...[...FAMILIES].filter((name) => name !== 'linear'), 'line', 'reciprocal']);
const needName = (names, value, field) => (names.has(value) ? [] : [given(value) ? unreadable(field) : missing(field)]);
const graphQuestionGaps = ({ functionSpec: spec }) => (isObject(spec)
  ? [
    ...needName(GRAPH_QUESTION_FAMILIES, spec.type, 'functionSpec.type'),
    ...(spec.type === 'expression' ? needGiven(spec.expression, 'functionSpec.expression') : []),
    ...(hasBase(spec.type) ? needNumber(spec.base ?? spec.b, 'functionSpec.base') : []),
    // This engine reads a line's m and b; a parabola's b and c it does not.
    ...(['linear', 'line'].includes(spec.type) && given(spec.m) ? [] : writtenElsewhere(spec, spec.type === 'line' ? 'linear' : spec.type, 'functionSpec', ['m', ...(spec.type === 'quadratic' ? [] : ['b'])])),
  ] : []);

/*
 * A picture drawn from a function, beside any question: a student reads their
 * answer from it. A missing base is drawn as 2 there too, and one with no type
 * as a line, y = x unless it has m and b (src/graphSpecUtils.js).
 */
const pictureGaps = (graph, field) => (Array.isArray(graph?.functions) ? graph.functions : []).flatMap((spec, index) => {
  if (!isObject(spec)) return [];
  const at = `${field}.functions[${index}]`;
  const type = spec.type || spec.kind;
  if (type && !PICTURE_FAMILIES.has(type)) return [unreadable(`${at}.type`)];
  if (hasBase(type)) return needNumber(spec.base, `${at}.base`);
  if ((type && type !== 'line') || given(spec.m)) return [];
  if (!type && !given(spec.b)) return [missing(`${at}.type`)];
  return ['a', 'slope', 'h', 'k'].some((name) => given(spec[name])) ? [missing(`${at}.m`)] : [];
});
const picturesGaps = (question) => [
  ...pictureGaps(question.graph, 'graph'),
  ...(Array.isArray(question.graphs) ? question.graphs.flatMap((entry, index) => pictureGaps(entry?.graph, `graphs[${index}].graph`)) : []),
];

/*
 * EVERY NUMBER A TOOL READS THAT MAY BE LEFT OUT. Left out, it has its agreed
 * value; written and not readable ("1/2", "abc", a typeset "−3", or null, the
 * way a stored question keeps one that was not a number), it is a gap: the
 * agreed value, or 0, would stand in for a number the author did write.
 * `[]` is every place of a list. A number a tool cannot do without is in its
 * row above; one its own import check and grader both refuse is in neither
 * (docs/architecture/TOOL_QUESTION_FIELDS.md says which).
 */
const each = (holders, names) => holders.flatMap((holder) => names.map((name) => `${holder}.${name}`));
const FUNCTION_NUMBERS = ['a', 'b', 'c', 'h', 'k', 'm', 'slope', 'intercept', 'inputScale'];
const EDGES = ['domain.min', 'domain.max'];
const NUMBERS = {
  dataModelingLab: ['predictionX', ...['correlation', 'slope', 'intercept', 'prediction', 'exponentialA', 'exponentialBase', 'quadraticA', 'quadraticB', 'quadraticC', 'squareRootA', 'squareRootH', 'squareRootK'].map((name) => `${name}Tolerance`)],
  inverseCompositionLab: [...each(['f', 'g'], FUNCTION_NUMBERS), 'x'],
  functionOperationsLab: [...each(['f', 'g'], FUNCTION_NUMBERS), 'x'],
  parabolaGeometryLab: ['offset', 'point[]', 'point.x', 'point.y'],
  polynomialWorkshop: ['leadingCoefficient', 'roots[].multiplicity', 'targetRoot', 'targetValue', 'numeratorRoots[]', 'denominatorRoots[]'],
  'polynomialWorkshop synthetic': ['divisor[]'],
  signSolutionAnalyzer: [
    ...['factors', 'numeratorFactors', 'denominatorFactors'].map((name) => `${name}[].multiplicity`),
    ...each(['radicalEquation'], ['coefficient', 'index', 'outside', 'tolerance', 'radicand.m', 'radicand.b', 'rhs.m', 'rhs.b']),
    'candidates[]',
  ],
  sequenceExplorer: ['targetN'],
  exponentialLogBridge: [...each(['function', 'exponential'], ['a', 'h', 'k']), 'a', 'h', 'k', 'x', 'y', 'inverseSeedX'],
  transformationsLab: [...each(['function', 'target', 'initial'], FUNCTION_NUMBERS), 'parentPoint[]', 'sourcePoints[][]', 'sourcePoints[].x', 'sourcePoints[].y'],
  representationMatch: [...each(['sets[].graphSpec', 'function'], FUNCTION_NUMBERS), 'rows[][]', 'rows[].cells[]', 'tolerance'],
  functionInvestigation2: each(['function', 'left', 'right'], FUNCTION_NUMBERS),
  graphing2: ['tolerance'],
  regressionCalculator: ['sourceData', 'points'].flatMap((name) => [`${name}[][]`, `${name}[].x`, `${name}[].y`]),
  relationMapping: ['pairs[][]', 'pairs[].x', 'pairs[].y'],
  linearTableWorkbench: ['rows[].x', 'rows[].y'],
  representationBridge: ['source.m', 'source.b', 'tolerance'],
  // Its other mode reads "1/2" itself, and refuses what it cannot read.
  'representationBridge linear': ['source.rows[][]', 'source.rows[].x', 'source.rows[].y'],
  stepAlgebra2: each(['standard'], ['A', 'B', 'C']),
  openSortBoard: ['minGroups', 'maxGroups', 'rationaleMinLength'],
};
const GRAPH_NUMBERS = each(['functionSpec'], FUNCTION_NUMBERS);
const PICTURE_NUMBERS = each(['graph.functions[]', 'graphs[].graph.functions[]'], FUNCTION_NUMBERS);
// The end of an interval or a domain may be missing or infinite.
const ENDS = {
  inverseCompositionLab: each(['f', 'g'], EDGES),
  intervalNumberLine: each(['intervals[]'], ['min', 'max', 'from', 'to', 'lower', 'upper']),
};
const isEnd = (value) => value === null || /^[-+−]?(inf|infinity|∞)$/i.test(String(value).trim());

/** Every value at `path` that is written there, with its own place. */
const written = (value, path, at = '') => {
  if (value === undefined) return [];
  if (!path) return [[value, at]];
  const [step] = path.match(/^(\[\]|[^.[]+)/);
  const rest = path.slice(step.length).replace(/^\./, '');
  if (step === '[]') return Array.isArray(value) ? value.flatMap((entry, index) => written(entry, rest, `${at}[${index}]`)) : [];
  return isObject(value) ? written(value[step], rest, at ? `${at}.${step}` : step) : [];
};
const unreadNumbers = (question, paths, allowed = () => false) => paths
  .flatMap((path) => written(question, path))
  .flatMap(([value, field]) => (allowed(value) ? [] : needNumber(value, field)));

/** A condition on the function to build, whose number no built function could ever match. */
const constraintGaps = (constraints) => (Array.isArray(constraints) ? constraints : []).flatMap((constraint, index) => {
  const at = `constraints[${index}]`;
  const { kind, value, point, tolerance } = isObject(constraint) ? constraint : {};
  const numbers = kind === 'yIntercept' || kind === 'xIntercept' ? (Array.isArray(value) ? value : [value]).map((entry) => [entry, `${at}.value`])
    : kind === 'passesThrough' || kind === 'vertex' ? [given(point) ? 'point' : 'value'].flatMap((name) => (given(constraint[name]) ? pair(constraint[name]) : []).map((entry) => [entry, `${at}.${name}`])) : [];
  return [...numbers, [tolerance, `${at}.tolerance`]].flatMap(([entry, field]) => (entry === undefined ? [] : needNumber(entry, field)));
});

const toolAndMode = (question) => {
  if (!isObject(question)) return null;
  const tool = resolveGradingSurfaceId(question);
  const declaration = Object.prototype.hasOwnProperty.call(TOOL_DATA_ROWS, tool) ? TOOL_GRADING_DECLARATIONS[tool] : null;
  return declaration ? { tool, mode: resolveToolMode(declaration, question) } : null;
};

/**
 * The places this question leaves for the tool's own numbers. Ask it of the
 * question the student is given (repaired, generated, a variant applied).
 */
export const toolDataGaps = (question) => {
  if (!isObject(question)) return [];
  const at = toolAndMode(question);
  const row = at ? TOOL_DATA_ROWS[at.tool][at.mode] : GRAPH_QUESTIONS.has(question.toolId || question.type) && graphQuestionGaps;
  try {
    const found = [
      ...(row ? row(question) : []),
      ...picturesGaps(question),
      ...unreadNumbers(question, [...(at ? [...(NUMBERS[at.tool] || []), ...(NUMBERS[`${at.tool} ${at.mode}`] || [])] : row ? GRAPH_NUMBERS : []), ...PICTURE_NUMBERS]),
      ...unreadNumbers(question, (at && ENDS[at.tool]) || [], isEnd),
      ...(at?.tool === 'constraintFunctionBuilder' ? constraintGaps(question.constraints) : []),
    ];
    return found.filter(({ field }, index) => found.findIndex((gap) => gap.field === field) === index);
  } catch {
    // A shape no tool reads. Its own grader says 'invalid-question'.
    return [];
  }
};
