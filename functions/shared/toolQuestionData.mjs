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
 *   - a convention, where leaving a number out has one agreed meaning: a = 1,
 *     h = 0, k = 0, b = 1 and multiplicity 1 in the tools that read them so
 *     (`{ type: 'quadratic' }` IS y = x²), a leading coefficient of 1, an
 *     equation of a radical with nothing outside it. A base, a relation and a
 *     sequence's kind have no such meaning: left out, each is a gap;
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
const number = (value) => given(value) && typeof value !== 'boolean' && typeof value !== 'object' && Number.isFinite(Number(value));

const missing = (field) => ({ field, problem: 'missing' });
const unreadable = (field) => ({ field, problem: 'unreadable' });

// --- one field ---------------------------------------------------------------
const needNumber = (value, field) => (number(value) ? [] : [given(value) ? unreadable(field) : missing(field)]);
const needList = (value, field) => (Array.isArray(value) && value.length ? [] : [given(value) && !Array.isArray(value) ? unreadable(field) : missing(field)]);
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
 * A function's data. a, h and k have agreed values; the base of an exponential
 * or a logarithm has none, and every engine puts in 2. `readsB`: the engines
 * that also take `b` for it, as in a·b^x.
 */
const needFunction = (spec, field, { readsB = false } = {}) => {
  if (!isObject(spec)) return needObject(spec, field);
  return ['exponential', 'logarithmic'].includes(spec.type || spec.family)
    ? needNumber(spec.base ?? (readsB ? spec.b : undefined), `${field}.base`) : [];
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
const dataModeling = (question) => needList(question.points, 'points');
const functionFamily = (question) => {
  if (!isObject(question.function)) return needObject(question.function, 'function');
  // This tool starts from its example, 2/(x − 1) − 2, and lays the author's
  // fields over it: what the author leaves out is the example's, not 0 or 1.
  return [...needGiven(question.function.type, 'function.type'), ...needNumbers(question.function, ['a', 'h', 'k'], 'function'), ...needFunction(question.function, 'function')];
};
const transformed = (question) => (question.function ? needFunction(question.function, 'function') : needFunction(question.target, isObject(question.target) ? 'target' : 'function'));
const twoSequences = (question) => [
  ...needSequence(question.left, 'left', 'arithmetic'),
  ...needSequence(question.right, 'right', 'geometric'),
  ...needNumber(question.compareN, 'compareN'),
];
const oneSequence = (question) => needSequence(question.sequence, 'sequence', 'arithmetic', question.kind);
const asksForTerm = (question) => Array.isArray(question.studentActions) && question.studentActions.includes('findSequenceTerm');
const matrixGaps = (question) => {
  const { matrix } = question;
  if (Array.isArray(matrix) || !isObject(matrix) || question.mode === 'matrix3') return needGiven(matrix, 'matrix');
  if (Array.isArray(matrix.rows)) return [];
  const names = Object.keys(matrix).some((name) => /^(a\d3|a3\d|b3)$/.test(name))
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
// One without its `relation` is read as >=.
const needRelations = (inequalities, field) => inequalities
  .flatMap((entry, index) => (isObject(entry) ? needGiven(entry.relation, `${field}[${index}].relation`) : []));
const inequalityGaps = (question) => {
  if (question.modeling) return needRelations(Array.isArray(question.modeling.expectedConstraints) ? question.modeling.expectedConstraints : [], 'modeling.expectedConstraints');
  if (Array.isArray(question.expectedConstraints) && question.expectedConstraints.length && (turnedOn(question.studentBuild) || turnedOn(question.reasoning))) return needRelations(question.expectedConstraints, 'expectedConstraints');
  const none = needList(question.inequalities, 'inequalities');
  return none.length ? none : needRelations(question.inequalities, 'inequalities');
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
const setsGaps = (question) => needList(question.sets, 'sets');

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
    fromGeometry: (question) => [...needList(question.focus, 'focus'), ...needObject(question.directrix, 'directrix')],
  },
  polynomialWorkshop: {
    factorZero: (question) => [...needList(question.coefficients, 'coefficients'), ...needNumber(question.candidateRoot, 'candidateRoot')],
    multiplyArea: (question) => (given(question.leftFactor) || given(question.rightFactor) ? []
      : [...needList(question.leftBinomial, 'leftBinomial'), ...needList(question.rightBinomial, 'rightBinomial')]),
    addSubtract: null,
    factorQuadratic: (question) => needList(question.coefficients, 'coefficients'),
    division: (question) => [...needList(question.dividend, 'dividend'), ...needList(question.divisor, 'divisor')],
    longDivision: null,
    syntheticDivision: null,
    graphConnection: (question) => needList(question.roots, 'roots'),
    // An empty list is an answer here: no zero, no hole. Only a list left out is the example's.
    rationalFeatures: (question) => ['numeratorRoots', 'denominatorRoots'].flatMap((name) => (Array.isArray(question[name]) ? [] : [missing(name)])),
    synthetic: (question) => [
      ...needList(question.dividend, 'dividend'),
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
    radicalCheck: (question) => [...needObject(question.radicalEquation, 'radicalEquation'), ...needList(question.candidates, 'candidates')],
    radicalSolve: (question) => needObject(question.radicalEquation, 'radicalEquation'),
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
    match: (question) => needFunction(question.target, 'target'),
    identify: transformed,
    pointMap: transformed,
    plotTransform: transformed,
    describe: transformed,
    anchor: transformed,
  },
  representationMatch: {
    completeSet: setsGaps,
    findMismatch: setsGaps,
    graphMatch: setsGaps,
    tableAudit: (question) => [...needFunction(question.function, 'function'), ...needList(question.rows, 'rows')],
    linearConnections: null,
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
    factoredLinear: null,
    throughPoints: null,
    // Without its point this mode draws the line through (0, 0).
    pointSlope: (question) => needList(question.point, 'point'),
    standardForm: null,
    verticalHorizontal: null,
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

// The graph questions that are not registry tools. They have no example, but the
// engine that draws and marks them gives a missing base the same 2.
const graphed = (question) => (isObject(question.functionSpec) ? needFunction(question.functionSpec, 'functionSpec', { readsB: true }) : []);
const GRAPH_ROWS = { functionGraph: graphed, graphAnalysis: graphed, functionInvestigation: graphed, graphStory: graphed };
export const isGraphQuestionWithData = (name) => Object.prototype.hasOwnProperty.call(GRAPH_ROWS, name);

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
  const at = toolAndMode(question);
  const graph = isObject(question) ? question.toolId || question.type : '';
  const row = at ? TOOL_DATA_ROWS[at.tool][at.mode] : isGraphQuestionWithData(graph) && GRAPH_ROWS[graph];
  if (!row) return [];
  try {
    return row(question);
  } catch {
    // A shape no tool reads. Its own grader says 'invalid-question'.
    return [];
  }
};
