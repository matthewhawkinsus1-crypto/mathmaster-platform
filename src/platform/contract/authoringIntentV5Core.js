import { validateInstructionalScopeV5 } from '../curriculum/instructionalScope.js';
import { looksLikeFiniteSetNotation } from '../../../functions/shared/answerEquivalence.mjs';
import { orderedPairKey } from '../../../functions/shared/answerUtils.mjs';
import { normalizeStaticGraphPoints } from '../../graphPointUtils.js';
import { getDomainRangeAcceptedAnswers } from '../../interactiveGraphEngine.js';
import { normalizeLabDefinition } from '../labs/labDefinitionSchema.js';
import {
  axisExpectedOptions,
  axisQuantityChoicesFromIntent,
  blankAxisGraphFromIntent,
} from './axisSetupIntent.js';
import { normalizeQuestionInteractionContracts } from '../interaction/interactionContract.js';
import {
  normalizeAssignmentV5,
  validateAssignmentV5,
} from './assignmentSchemaV5.js';
import { normalizeQuestionFamilyReference } from '../../../functions/shared/questionFamilyInstance.mjs';
import { hasLocalFamilyTemplate, lostTemplatePlaceholders } from '../../../functions/shared/questionFamilyTemplate.mjs';
import { isValidLogBase } from '../../../functions/shared/toolMath/exponentialLog/exponentialLogMath.mjs';
import { buildCandidateModels } from '../../../functions/shared/toolMath/dataModeling/dataModelingMath.mjs';
import { dataModelingPoints } from '../../../functions/shared/toolMath/dataModeling/dataModelingPlan.mjs';
import { linearRegression } from '../../../functions/shared/toolMath/shared/toolMath.mjs';
import { asksSingularReasonByDefault } from '../../../functions/shared/toolMath/matrixLab/matrixLabModel.mjs';
import { radicalEquationOpensRelationWorkspace } from './radicalEquationIntent.js';
import { studentBuildInequalityEnabled } from '../../../functions/shared/toolMath/systemsWorkspace/inequalityBuilderAdapter.mjs';
import { lessonSupportsPassThroughErrors, validateLessonSupportsV5 } from './lessonSupportsV5.js';
import { stepAlgebraReplayErrors } from '../supports/workedExample/stepAlgebraReplay.js';
import { radicalReplayErrors } from '../supports/workedExample/radicalReplay.js';
import { checkpointSourceErrors } from '../supports/showTheStep/checkpointSource.js';
// Calculator technique items: compiled only with the switch on (functions/shared/learningDesignSwitches.mjs).
import { CALCULATOR_TECHNIQUES } from '../../../functions/shared/learningDesignSwitches.mjs';
import { PLANE_SPACE } from '../../../functions/shared/learningDesignSwitches.mjs';

const asArray = (value) => Array.isArray(value) ? value : value == null ? [] : [value];
const isObject = (value) => value && typeof value === 'object' && !Array.isArray(value);

const normalizePointListForStorage = (value) => (
  Array.isArray(value)
    ? value.map((point) => (
        Array.isArray(point) && point.length === 2
          ? { x: point[0], y: point[1] }
          : point
      ))
    : value
);

const clean = (value) => String(value ?? '').trim();
const normalizeToken = (value) => clean(value).toLowerCase().replace(/[^a-z0-9]+/g, '');

// An assignment-local Question Family template writes "{{m}}" where a number
// will go (functions/shared/questionFamilyTemplate.mjs); the generated
// question gets the number. Coercing the token here would turn it into NaN
// before any student's numbers exist, so a whole-field token is carried as
// written. Every other value is coerced exactly as before.
const WHOLE_TEMPLATE_TOKEN = /^\{\{\s*[A-Za-z_][A-Za-z0-9_]*\s*\}\}$/;
// Any placeholder, with the Path generator's optional '|filter' ('{{b|signed}}').
const TEMPLATE_TOKEN = /\{\{\s*[A-Za-z_][A-Za-z0-9_]*\s*(?:\|\s*[A-Za-z]+\s*)?\}\}/g;
const numberOrTemplateToken = (value) => (
  typeof value === 'string' && WHOLE_TEMPLATE_TOKEN.test(value.trim()) ? value.trim() : Number(value)
);

/*
 * A FAMILY KEY'S {{name}} PLACEHOLDERS ARE TEMPLATE SYNTAX, NOT SET BRACES.
 *
 * '{{a}}' or '{{union}}/{{total}}' is the number the generator substitutes,
 * and '{{pa}}a+{{ps}}s={{R}}' an equation. Read as set notation they made
 * number and equation boxes set boxes, with the set keypad. The key is tested
 * with each placeholder standing in as a plain literal, so only braces the
 * author wrote around it ('{ {{a}}, {{b}} }', '{-4, -3}') make a set.
 *
 * Shared with the teacher import (assignmentBlueprint.js), which makes the
 * same decision before the compiler sees the field: a second copy of this
 * rule there was missing the placeholder case.
 */
export const keyLooksLikeFiniteSet = (value) => looksLikeFiniteSetNotation(
  typeof value === 'string' ? value.replace(TEMPLATE_TOKEN, '0') : value,
);

/*
 * A FAMILY TEMPLATE IS COMPILED, NEVER HALF-COMPILED.
 *
 * Compiling an assignment-local family template must carry every templated
 * value into the renderer contract. A placeholder that comes out FEWER times
 * than it went in means the compiler dropped the field it lived in, or coerced
 * it — and every student would then be generated a question without that
 * value. That is refused here, by name, at import, instead of surfacing as a
 * broken generated question (or Pre-Flight's `template_invalid`) later.
 *
 * Only slots that opted into an assignment-local family are checked: a
 * platform family's `{{equation}}` tokens are the family's to fill, and a
 * question that never opted in is not a template.
 */
const assertFamilyTemplateCompiled = (source, compiled, index) => {
  if (normalizeQuestionFamilyReference(source)?.scope !== 'assignment' || !hasLocalFamilyTemplate(source)) return;
  const lost = lostTemplatePlaceholders(source, compiled);
  if (!lost.length) return;
  throw new Error(
    `V5 question ${index + 1} is a Question Family template, but ${compiled?.type || 'its tool'} does not keep the field(s) that use `
    + `${lost.map((name) => `{{${name}}}`).join(', ')}, so generated versions would lose those values. `
    + 'Put each {{…}} only in fields this tool shows (prompt, source, context, sets, …), or use a platform Question Family.',
  );
};
const ACTION_ALIASES = Object.freeze({
  solve: 'solveEquation', solveequation: 'solveEquation', answernumeric: 'solveEquation',
  solvebysteps: 'solveStepByStep', solvestepbystep: 'solveStepByStep', showsteps: 'solveStepByStep',
  fractionanswer: 'fractionAnswer', simplifyfraction: 'fractionAnswer',
  choosenumberline: 'chooseNumberLine', selectnumberline: 'chooseNumberLine',
  constructnumberline: 'constructInterval', graphinequality: 'constructInterval', constructinterval: 'constructInterval',
  writeinterval: 'writeInterval', intervalnotation: 'writeInterval',
  readgraph: 'readGraph', constructgraph: 'constructGraph', graphfunction: 'constructGraph',
  investigatefunction: 'investigateFunction', analyzegraph: 'analyzeGraph',
  analyzedomain: 'analyzeDomain', statedomain: 'stateDomain', domain: 'analyzeDomain',
  analyzerange: 'analyzeRange', staterange: 'stateRange', range: 'analyzeRange',
  analyzeincreasing: 'analyzeIncreasing', increasing: 'analyzeIncreasing',
  analyzedecreasing: 'analyzeDecreasing', decreasing: 'analyzeDecreasing',
  analyzeconstant: 'analyzeConstant', constant: 'analyzeConstant',
  analyzepositive: 'analyzePositive', positive: 'analyzePositive',
  analyzenegative: 'analyzeNegative', negative: 'analyzeNegative',
  findvertex: 'findVertex', vertex: 'findVertex', findxintercepts: 'findXIntercepts', xintercepts: 'findXIntercepts',
  findzeros: 'findZeros', zeros: 'findZeros', solutions: 'findZeros',
  findaxisofsymmetry: 'findAxisOfSymmetry', axisofsymmetry: 'findAxisOfSymmetry',
  findasymptote: 'findAsymptote', asymptote: 'findAsymptote', horizontalasymptote: 'findAsymptote',
  findyintercept: 'findYIntercept', yintercept: 'findYIntercept', findmaximum: 'findMaximum', findminimum: 'findMinimum',
  solveforvariable: 'solveLiteral', solveliteral: 'solveLiteral',
  solvesystem: 'solveSystem', graphsystem: 'graphSystem', solveinequalitysystem: 'solveInequalitySystem', rowreduce: 'rowReduce',
  completetable: 'completeTable', readtable: 'readTable',
  orderedpair: 'stateOrderedPair', stateorderedpair: 'stateOrderedPair',
  multipleanswers: 'multipleResponses', multipleresponses: 'multipleResponses',
  identifyquantities: 'identifyQuantities', identifyvariables: 'identifyQuantities', configureaxes: 'configureAxes', labelaxes: 'configureAxes', choosescale: 'configureAxes', writeequation: 'writeEquation',
  classifycontinuity: 'classifyContinuity', classifyrelationship: 'classifyContinuity',
  matchgraphstostories: 'matchGraphsToStories', matchscenarios: 'matchGraphsToStories', comparegraphs: 'compareGraphs',
  matchfigures: 'matchFigures', sortfigures: 'matchFigures', sortgraphs: 'matchFigures', matchgraphs: 'matchFigures',
  writegraphstory: 'writeGraphStory', interpretpoint: 'interpretPointInContext', interpretpointincontext: 'interpretPointInContext',
  buildmapping: 'buildMapping', plotrelation: 'plotRelation', classifyfunction: 'classifyFunction', statefunctionstatus: 'classifyFunction',
  analyzesequence: 'analyzeSequence', classifysequence: 'analyzeSequence', findterm: 'findSequenceTerm',
  findsequenceterm: 'findSequenceTerm', findmissingterm: 'findMissingTerm', writerrecursive: 'writeRecursive',
  writerecursive: 'writeRecursive', writeexplicit: 'writeExplicit', comparesequences: 'compareSequences', partialsum: 'partialSum',
  buildsequencetable: 'buildSequenceTable', completesequencetable: 'buildSequenceTable',
  plotsequence: 'plotSequence', graphsequence: 'plotSequence',
  connectrepresentations: 'connectRepresentations', matchrepresentation: 'connectRepresentations', findmismatch: 'findRepresentationMismatch',
  sortintocategories: 'sortIntoCategories', controlledsort: 'sortIntoCategories', classifyintocategories: 'sortIntoCategories',
  fitline: 'fitDataModel', fitmodel: 'fitDataModel', analyzedata: 'analyzeData', predictfrommodel: 'predictFromModel',
  calculatecorrelation: 'calculateCorrelation', correlationcalculator: 'calculateCorrelation', runlinearregression: 'calculateCorrelation',
  inverse: 'findInverse', findinverse: 'findInverse', composition: 'composeFunctions', composefunctions: 'composeFunctions',
  parabolageometry: 'analyzeParabolaGeometry', focusdirectrix: 'analyzeParabolaGeometry',
  factorpolynomial: 'factorPolynomial', dividepolynomial: 'dividePolynomial', multiplypolynomials: 'multiplyPolynomials',
  addsubtractpolynomials: 'addSubtractPolynomials', addpolynomials: 'addSubtractPolynomials', subtractpolynomials: 'addSubtractPolynomials',
  longdivision: 'longDivision', polynomiallongdivision: 'longDivision', longdividepolynomial: 'longDivision',
  syntheticdivision: 'syntheticDivision', syntheticdividepolynomial: 'syntheticDivision', syntheticsubstitution: 'syntheticDivision', remaindertheorem: 'syntheticDivision',
  solveinequality: 'solveInequality', signchart: 'solveInequality',
  solveradicalequation: 'solveRadicalEquation', radicalequation: 'solveRadicalEquation', solveradical: 'solveRadicalEquation',
  complexoperations: 'complexOperations', complexplane: 'analyzeComplex',
  exponentiallog: 'exponentialLogBridge', solveexponential: 'solveExponential', solvelogarithmic: 'solveLogarithmic',
  transformfunction: 'analyzeTransformations', analyzetransformations: 'analyzeTransformations',
  graphline: 'constructLine', constructline: 'constructLine',
  interactivealgebra: 'stepAlgebra2', modelinglab: 'modelingLab',
  provelinearrate: 'proveConstantRate', provelineartablerate: 'proveConstantRate', analyzelineartable: 'proveConstantRate',
  determinelinearequation: 'proveConstantRate', repairlineartable: 'proveConstantRate',
  interpretexpressionmeaning: 'interpretExpressionMeaning', mapexpressionmeaning: 'interpretExpressionMeaning', explainexpressionmeaning: 'interpretExpressionMeaning',
  connectlinearrepresentations: 'connectLinearRepresentations', representationbridge: 'connectLinearRepresentations', bridgerepresentations: 'connectLinearRepresentations',
  connectmultiplerepresentations: 'connectLinearRepresentations', multiplerepresentations: 'connectLinearRepresentations', linearmultiplerepresentations: 'connectLinearRepresentations',
  // The Matrix Lab (Algebra II, A2.3B: solving systems with technology and matrices).
  locatematrixelements: 'locateMatrixElements', readmatrix: 'locateMatrixElements', matrixdimensions: 'locateMatrixElements',
  matrixelements: 'locateMatrixElements', identifymatrixelements: 'locateMatrixElements',
  operateonmatrices: 'operateOnMatrices', multiplymatrices: 'operateOnMatrices', matrixmultiplication: 'operateOnMatrices',
  addmatrices: 'operateOnMatrices', checkinversematrices: 'operateOnMatrices', verifymatrixinverse: 'operateOnMatrices',
  writematrixequation: 'writeMatrixEquation', matrixequation: 'writeMatrixEquation',
  solvematrixequation: 'solveMatrixEquation', solvewithmatrices: 'solveMatrixEquation', solvesystemwithmatrices: 'solveMatrixEquation',
  completesingularsystem: 'completeSingularSystem', writethirdequation: 'completeSingularSystem', designsingularsystem: 'completeSingularSystem',
  // The Radical Workshop (Algebra II, A2.7G; docs/platform/RADICAL_EXPRESSIONS_TOOL.md).
  simplifyradical: 'simplifyRadical', simplifyradicals: 'simplifyRadical', simplifyradicalexpression: 'simplifyRadical',
  radicaltoexponent: 'radicalToExponent', radicaltorationalexponent: 'radicalToExponent', writewithrationalexponent: 'radicalToExponent',
  exponenttoradical: 'exponentToRadical', rationalexponenttoradical: 'exponentToRadical', writeasradical: 'exponentToRadical',
  // STAAR's own non-multiple-choice answer types (Answer Formats;
  // docs/platform/RESPONSE_FORMATS_TOOL.md).
  selectmultiple: 'selectMultiple', multiselect: 'selectMultiple', selecttwo: 'selectMultiple', selectthree: 'selectMultiple', selectallthatapply: 'selectMultiple', selectmultipleanswers: 'selectMultiple',
  choosefromdropdown: 'chooseFromDropdown', inlinechoice: 'chooseFromDropdown', inlinedropdown: 'chooseFromDropdown', dropdown: 'chooseFromDropdown', dropdowninsentence: 'chooseFromDropdown', choosefromdropdowns: 'chooseFromDropdown',
  placetiles: 'placeTiles', dragtiles: 'placeTiles', dragtilestoboxes: 'placeTiles', tilestoboxes: 'placeTiles', tileboxes: 'placeTiles', draganddrop: 'placeTiles', dragdrop: 'placeTiles', movetiles: 'placeTiles',
  matchtablegrid: 'matchTableGrid', matchtable: 'matchTableGrid', tablegrid: 'matchTableGrid', yesnotable: 'matchTableGrid', choosecolumnforeachrow: 'matchTableGrid',
});

// Which Matrix Lab view each matrix action asks for. An authored `mode` wins.
const MATRIX_LAB_ACTION_MODES = Object.freeze({
  locateMatrixElements: 'locate',
  operateOnMatrices: 'operate',
  writeMatrixEquation: 'equation',
  solveMatrixEquation: 'solve',
  completeSingularSystem: 'completeSystem',
});
const matrixLabModeFor = (actions) => {
  const action = actions.find((candidate) => MATRIX_LAB_ACTION_MODES[candidate]);
  return action ? MATRIX_LAB_ACTION_MODES[action] : null;
};

// Which Radical Workshop view each radical action asks for. An authored `mode` wins.
const RADICAL_WORKSHOP_ACTION_MODES = Object.freeze({
  simplifyRadical: 'simplify',
  radicalToExponent: 'toExponent',
  exponentToRadical: 'toRadical',
});
const radicalWorkshopModeFor = (actions) => {
  const action = actions.find((candidate) => RADICAL_WORKSHOP_ACTION_MODES[candidate]);
  return action ? RADICAL_WORKSHOP_ACTION_MODES[action] : null;
};

// Which Answer Formats view each STAAR answer-type action asks for. An authored
// `mode` wins.
const RESPONSE_FORMAT_ACTION_MODES = Object.freeze({
  selectMultiple: 'multiselect',
  chooseFromDropdown: 'inlineChoice',
  placeTiles: 'tileBoxes',
  matchTableGrid: 'matchTable',
});
const responseFormatModeFor = (actions) => {
  const action = actions.find((candidate) => RESPONSE_FORMAT_ACTION_MODES[candidate]);
  return action ? RESPONSE_FORMAT_ACTION_MODES[action] : null;
};

const normalizeActions = (question = {}) => {
  const source = asArray(question.studentActions || question.actions || question.studentAction);
  const actions = source.map((entry) => ACTION_ALIASES[normalizeToken(entry)] || clean(entry)).filter(Boolean);
  return [...new Set(actions)];
};

const copyCommon = (source, target = {}) => {
  // `misconceptions` ([{ match, message }]) is the teacher's feedback keyed to
  // one wrong answer; missFeedback (attemptFeedbackPlan.js) reads it off the
  // compiled question, so dropping it here silenced it for every student.
  // `scaffold` ({ prompt, options: [two], correct }) is the item's own "Let's
  // back up" step for an inclusion student after two misses (backUpStep.js);
  // it was dropped here, so no authored step ever reached a student.
  // `referenceSheet` ("staarAlgebra1") names a sheet the work bar offers (TL07,
  // referenceSheets.js); a compiler that dropped it would leave the button off.
  // `translations` ({ es: { prompt, hints[], solutionReview } }) is the
  // teacher's own version of the item's words for a student whose profile names
  // that language (TT22; authoredTranslation.js). It was dropped here, so no
  // authored translation, of the prompt or anything else, ever reached a student.
  // `directionSteps` (["Find …", "Then write …"]) is the item's own "Break it
  // down" restatement for a student whose plan gives chunked directions
  // (directionChunks.js reads it first). It was dropped here too, so every
  // student got the rule-based split instead of the steps the author wrote.
  // `example` (an id of a lessonSupports.examples entry, or { none: "setup" |
  // "explain" }) names the worked example a new assignment's question is
  // covered by (AG-1; lessonSupportsV5.js). Carried as authored for the
  // example player (WE-A); a question that has none compiles exactly as before.
  ['example','scaffold','prompt','activityRole','dok','difficultyBand','purpose','evidenceWeight','differentiation','calculator','calculatorPolicy','examCalculatorMode','assessmentContext','context','familyId','familyVersion','assessedConstruct','taskType','representation','ccmrChallengeTier','ccmrFamilyRole','ccmrAuthenticLanguage','assessmentItemFormat','ccmrSource','solutionReview','attemptFeedback','misconceptions','supportHints','hints','hint','translations','guidedNotes','guidedSteps','directionSteps','referenceInfo','referenceSheet','representSolution','solutionRepresentations','representationAsk','showEquation','figure'].forEach((key) => {
    if (source[key] != null) target[key] = source[key];
  });
  // Canonical V5 questions keep the normalized mathematical intent that chose
  // their renderer. This lets MathMaster export/re-import its own assignments
  // without asking an outside AI to reconstruct intent from internal type ids.
  const studentActions = normalizeActions(source);
  if (studentActions.length) target.studentActions = studentActions;
  if (source.questionId) target.questionId = source.questionId;
  // A Question Family opt-in travels with the question whatever its type: it
  // is what makes the slot generate per-student versions (and Recovery). A
  // compiler that dropped it would silently turn the slot back into a
  // template only the legacy generator reads.
  //
  // Its `generator` travels WITH it. An assignment-local family is the opt-in
  // plus this template; keeping one without the other is the half-compiled
  // slot Pre-Flight reported as `template_invalid: not_a_template` for every
  // rich tool whose branch below does not list `generator` itself
  // (representationMatch, representationBridge, …). A question that has NOT
  // opted in keeps the legacy behaviour exactly: its type's branch decides.
  if (isObject(source.questionFamily)) {
    target.questionFamily = source.questionFamily;
    if (isObject(source.generator)) target.generator = source.generator;
  }
  // An author's grade value is the author's decision. It used to be dropped
  // here, so a V5 file that set questionWeight imported at the default ×1;
  // the assignment schema validates the value, and the question-value
  // allocator fills only the questions that have none.
  if (source.questionWeight != null && source.questionWeight !== '') target.questionWeight = source.questionWeight;
  if (isObject(source.questionWeightBasis)) target.questionWeightBasis = source.questionWeightBasis;
  // `standard` has two meanings. On most questions it is the curriculum code
  // ('A.3C'); graphing2 standard form keeps the line's { A, B, C } there, and
  // its branch has already put that object on the target. Overwriting it with
  // the code left the tool drawing "undefinedx + undefinedy" with no answer
  // that could ever be right. The coefficients stay where the tool reads them
  // and the code travels as primaryStandard, the shorthand the blueprint
  // compiles into alignments (or as a secondary standard when a different
  // primary was authored), so neither meaning is lost.
  const curriculumStandard = source.standard && !isObject(source.standard) ? source.standard : null;
  const toolOwnsStandard = curriculumStandard != null && isObject(target.standard);
  if (source.standard && !toolOwnsStandard) target.standard = source.standard;
  if (source.primaryStandard) target.primaryStandard = source.primaryStandard;
  if (source.secondaryStandards) target.secondaryStandards = source.secondaryStandards;
  if (toolOwnsStandard) {
    if (!target.primaryStandard) target.primaryStandard = curriculumStandard;
    else if (target.primaryStandard !== curriculumStandard && !asArray(target.secondaryStandards).includes(curriculumStandard)) {
      target.secondaryStandards = [...asArray(target.secondaryStandards), curriculumStandard];
    }
  }
  if (source.prerequisiteStandards) target.prerequisiteStandards = source.prerequisiteStandards;
  if (source.alignments) target.alignments = source.alignments;
  return target;
};

/*
 * DATA-MODEL-KEEPS-ITS-FAMILY. What the author says about how a data question
 * is marked: the family that is right, the measure of fit, and how close is
 * close enough. All of it was dropped, so an author's "linear" was marked wrong
 * whenever a quadratic happened to fit closer. One that cannot be used is
 * refused by name, never replaced by another family.
 */
const DATA_FAMILIES = ['linear', 'quadratic', 'exponential', 'squareRoot'];
const FIT_MEASURES = ['rmse', 'mae', 'sse'];
const DATA_MARKING_NUMBERS = [
  'slopeTolerance', 'interceptTolerance', 'correlationTolerance',
  'quadraticATolerance', 'quadraticBTolerance', 'quadraticCTolerance',
  'exponentialATolerance', 'exponentialBaseTolerance',
  'squareRootATolerance', 'squareRootHTolerance', 'squareRootKTolerance',
  'slopeStep', 'interceptStep', 'fitChallengeClicks',
];
const dataModelMarking = (q, points, index) => {
  const data = isObject(q.data) ? q.data : {};
  const written = (key) => q[key] ?? data[key];
  const refuse = (key, why) => { throw new Error(`V5 question ${index + 1}: \`${key}\` ${why}`); };
  const out = {};
  for (const [key, names] of [['expectedModel', DATA_FAMILIES], ['modelMetric', FIT_MEASURES]]) {
    if (written(key) == null) continue;
    out[key] = names.find((name) => normalizeToken(name) === normalizeToken(written(key)))
      || refuse(key, `is "${clean(written(key))}", which the data tool does not know. Write one of: ${names.join(', ')}.`);
  }
  for (const key of DATA_MARKING_NUMBERS) {
    const value = written(key);
    if (value == null) continue;
    if (clean(value) === '' || !(Number(value) >= 0)) refuse(key, 'must be a number that is 0 or more.');
    out[key] = Number(value);
  }
  if (out.expectedModel && Array.isArray(points)) {
    const pairs = dataModelingPoints({ points });
    if (!buildCandidateModels(pairs, linearRegression(pairs)).some(({ id }) => id === out.expectedModel)) {
      refuse('expectedModel', `is "${out.expectedModel}", and no such model can be fitted to these points. Change the points or the model.`);
    }
  }
  return out;
};

/*
 * WHAT A REAL-WORLD TOOL'S AXES MEASURE ("Hours studied", "Total cost
 * (dollars)"): the data and table tools draw them as axis captions and column
 * headings (src/tools/shared/planeAxisTitles.js). Copied only when authored,
 * so a question that names none compiles exactly as before.
 */
const copyAxisLabels = (q, out) => {
  ['xAxisLabel', 'yAxisLabel'].forEach((key) => {
    if (q[key] != null && q[key] !== '') out[key] = q[key];
  });
  return out;
};

const answerOf = (q) => q.answer ?? q.expectedAnswer ?? q.response?.answer ?? q.answerModel?.answer;
const acceptedOf = (q) => q.acceptedAnswers ?? q.response?.acceptedAnswers ?? q.answerModel?.acceptedAnswers;

/*
 * SOLVELITERAL-KEEPS-ITS-KEY. A literal question is marked against
 * `acceptedAnswers` alone, on the device and the server, and its screen draws
 * `formula` or `formulaLatex` alone. The compiled question used to carry
 * neither: every answer was marked wrong, under an empty formula box.
 */
const literalKey = (q) => {
  const answer = answerOf(q);
  const written = [...asArray(answer), ...asArray(acceptedOf(q))].filter((key) => clean(key));
  // The box already reads "w =", so a key written "w = A/l" is the A/l typed there.
  const variable = clean(q.solveFor);
  const keys = written.map((key) => {
    const [left, right, ...more] = String(key).split('=');
    return variable && right && !more.length && clean(left) === variable ? clean(right) : key;
  });
  return keys.length ? { answer: answer ?? keys[0], acceptedAnswers: [...new Set(keys)] } : { answer };
};
const literalFormula = (q) => {
  const formula = clean(q.formula ?? (isObject(q.equation) ? '' : q.equation) ?? '');
  const latex = clean(q.formulaLatex ?? q.equationLatex ?? (formula.includes('\\') ? formula : ''));
  return {
    ...(latex ? { formulaLatex: latex } : formula ? { formula } : {}),
    // Asked for, the balance opens instead of the answer box.
    ...Object.fromEntries(['solveForLatex', 'workspace', 'solveOnBalance', 'presentation'].filter((key) => q[key] != null).map((key) => [key, q[key]])),
  };
};

const FUNCTION_SPEC_INTENT_KEYS = new Set([
  'family', 'type', 'm', 'slope', 'a', 'b', 'intercept', 'h', 'k',
  'base', 'p', 'orientation', 'domain',
]);

// An empty object is NOT a function.
//
// The historical compiler treated {} as an omitted linear function and filled
// the missing slope/intercept with 1 and 0. That silently manufactured y = x
// whenever a graph-capable question had no authored function yet. A missing
// model must stay missing; explicit { family: 'linear', m: 1, b: 0 } remains a
// perfectly valid authored identity function.
const hasFunctionIntent = (raw) => (
  isObject(raw)
  && Object.keys(raw).some((key) => FUNCTION_SPEC_INTENT_KEYS.has(key) && raw[key] != null && raw[key] !== '')
);

const authoredFunctionIntent = (q = {}) => {
  if (hasFunctionIntent(q.function)) return q.function;
  if (hasFunctionIntent(q.functionSpec)) return q.functionSpec;
  return null;
};

const hasGraphOrFunctionIntent = (q = {}) => (
  Boolean(authoredFunctionIntent(q))
  || isObject(q.graph)
  || isObject(q.visual?.graph)
);

/*
 * A LINE KEEPS EVERY NUMBER ITS AUTHOR WROTE.
 *
 * A stored line is a slope and an intercept, so y = a(x − h) + k is worked out
 * to y = ax + (k − ah): the same line. `h` used to be dropped, and 2(x − 3) + 5
 * was drawn and marked as 2x + 5. Numbers that cannot be worked out (`b` beside
 * a shift, or a family's {{h}}) are refused, naming them, never dropped.
 */
class FunctionNumbersError extends Error {}
const isZero = (value) => value == null || value === '' || Number(value) === 0;
const linearIntercept = (f, m) => {
  const constant = f.b ?? f.intercept;
  if (constant != null) {
    const name = f.b != null ? 'b' : 'intercept';
    const extra = ['h', 'k'].filter((key) => !isZero(f[key]) && !(key === 'k' && isZero(f.h) && String(f.k) === String(constant)));
    if (extra.length) {
      throw new FunctionNumbersError(`the linear function gives \`${name}\` and also ${extra.map((key) => `\`${key}\``).join(' and ')}, so its line is not certain. `
        + 'Write it with `a`, `h` and `k`, or with `m` and `b`.');
    }
    return numberOrTemplateToken(constant);
  }
  const k = numberOrTemplateToken(f.k ?? 0);
  if (isZero(f.h)) return k;
  const shifted = Number(k) - Number(m) * Number(f.h);
  if (!Number.isFinite(shifted)) {
    throw new FunctionNumbersError('the linear function gives `h`, and its intercept cannot be worked out from these values. Write it with `m` and `b`.');
  }
  return Number(shifted.toFixed(10)) || 0;
};

/*
 * A CURVE IS NEVER REPLACED BY ANOTHER (IMPORT-REFUSES-ANOTHER-CURVE).
 *
 * A stored curve is a, h and k, and a base for an exponential. What it is
 * written in otherwise used to be dropped, and x² + 2x + 3 was drawn and marked
 * as x². Those are refused, naming them.
 */
const OTHER_FORMS = ['coefficients', 'roots', 'zeros', 'factors', 'vertex', 'expression', 'equation', 'formula'];
export const refuseOtherForms = (f, { readsB = false } = {}) => {
  const lost = OTHER_FORMS.filter((key) => (Array.isArray(f[key]) ? f[key].length : f[key] != null && f[key] !== ''));
  lost.push(...['c', 'd'].filter((key) => !isZero(f[key])));
  // Beside h or k, a quadratic's b is not the b of ax² + bx + c. A drawn graph
  // and the transformations tool read a lone b themselves (`readsB`).
  if ((!readsB || !isZero(f.c)) && clean(f.family || f.type) === 'quadratic' && !isZero(f.b) && f.h == null && f.k == null) lost.unshift('b');
  if (!lost.length) return;
  const names = lost.map((key) => `\`${key}\``).join(' and ');
  throw new FunctionNumbersError(`the function gives ${names}, which MathMaster does not read here, so students would get another graph. `
    + `Write the function with \`a\`, \`h\` and \`k\` (and \`base\` for an exponential, or \`m\` and \`b\` for a line), and leave ${names} out.`);
};

const coreFunctionSpec = (raw = {}, reader = {}) => {
  const f = isObject(raw) ? raw : {};
  refuseOtherForms(f, reader);
  // a, h, k and a base belong to every family, so they do not say which. m or
  // b says a line, and a function with no numbers yet is one, as it was.
  if (!clean(f.family || f.type) && ['a', 'h', 'k', 'base'].some((key) => f[key] != null) && ['m', 'slope', 'b', 'intercept'].every((key) => f[key] == null)) {
    throw new FunctionNumbersError('the function gives numbers but no `family`, so its graph is not certain. Write `family`, such as "linear" or "quadratic".');
  }
  const family = clean(f.family || f.type || 'linear');
  const type = family === 'line' ? 'linear' : family;
  if (type === 'linear') {
    // Number('') is 0: a blank slope would be a level line.
    const blank = ['a', 'm', 'slope', 'b', 'intercept', 'h', 'k'].find((key) => typeof f[key] === 'string' && !f[key].trim());
    if (blank) throw new FunctionNumbersError(`the linear function's \`${blank}\` is blank. Write its number, or leave \`${blank}\` out.`);
    const m = numberOrTemplateToken(f.m ?? f.slope ?? f.a ?? 1);
    const b = linearIntercept(f, m);
    return { type: 'linear', m, b, ...(f.domain ? { domain: f.domain } : {}) };
  }
  const out = { type };
  ['a','b','h','k','base','p','orientation'].forEach((key) => { if (f[key] != null) out[key] = f[key]; });
  if (f.domain) out.domain = f.domain;
  return out;
};

const functionSpecFromIntentQuestion = (q = {}) => {
  const raw = authoredFunctionIntent(q);
  if (!raw) return null;
  const core = coreFunctionSpec(raw);
  // V5 authors describe mathematics, not renderer storage. If they place a
  // structured domain beside the function rather than nesting it inside the
  // function, that is still enough mathematical intent for MathMaster to
  // restrict the graph. String domain answers remain grading content and are
  // never mistaken for a graph restriction.
  if (!core.domain && isObject(q.domain) && ('min' in q.domain || 'max' in q.domain)) {
    core.domain = q.domain;
  }
  return core;
};

const toolFunctionSpec = (raw = {}) => {
  if (!hasFunctionIntent(raw)) return null;
  const core = coreFunctionSpec(raw);
  if (core.type !== 'linear') return core;
  return { type: 'linear', a: core.m, h: 0, k: core.b, ...(core.domain ? { domain: core.domain } : {}) };
};

// The exponential/log bridge draws and grades one function only,
// a·base^(x − h) + k (its logarithm is that function's inverse). A `function`
// authored there without a type is that exponential: read as the default
// linear spec it became { type: 'linear', a, k }, dropping h and the base (and
// taking an a·b^x author's b as the intercept), so the bridge graded a
// different function from the prompt. A typed spec, or one written with a
// line's m / slope / intercept, compiles exactly as before.
//
// A typed exponential written with `b` and no `base` keeps that b as its base
// (Job P): the prompts write a·b^x, and the grader, the review and the graph
// engine all read b that way. It used to compile with b left beside a
// default base 2, and the bridge graded base 2.
const exponentialLogFunctionSpec = (raw = {}) => {
  const typedExponential = isObject(raw) && clean(raw.type || raw.family) === 'exponential';
  if (typedExponential && raw.base == null && raw.b != null) {
    const { b, ...rest } = raw;
    return coreFunctionSpec({ ...rest, base: b });
  }
  if (!hasFunctionIntent(raw) || raw.type || raw.family || ['m', 'slope', 'intercept'].some((key) => raw[key] != null)) {
    return toolFunctionSpec(raw);
  }
  const base = raw.base ?? raw.b;
  return coreFunctionSpec({ ...raw, type: 'exponential', base, b: raw.base == null ? undefined : raw.b });
};

// The bridge grades its function with `base` (or `b` when base is not given;
// default 2). A base that is not positive and ≠ 1 leaves every attempt
// ungraded. That does not change how the question compiles or grades; the
// warning tells the teacher at import instead of at grade time. A non-numeric
// value (a template token) is left to the family instance to fill.
const exponentialLogFunctionWarnings = (question = {}, label = 'question') => {
  const fn = question.type === 'exponentialLogBridge' && isObject(question.function) ? question.function : null;
  if (!fn || fn.type !== 'exponential') return [];
  const warnings = [];
  const base = fn.base ?? fn.b ?? 2;
  if (Number.isFinite(Number(base)) && !isValidLogBase(base)) {
    warnings.push(`${label}: exponentialLogBridge function base ${base} must be positive and not 1; the bridge cannot grade this question.`);
  }
  return warnings;
};

const staticFunctionSpec = (raw = {}) => {
  if (!hasFunctionIntent(raw)) return null;
  const core = coreFunctionSpec(raw, { readsB: true });
  if (core.type === 'linear') return { type: 'line', m: core.m, b: core.b, ...(core.domain ? { domain: core.domain } : {}) };
  return core;
};

const graphFromIntent = (q = {}) => {
  if (isObject(q.graph)) return normalizeStaticGraphPoints(q.graph);
  if (isObject(q.visual?.graph)) return normalizeStaticGraphPoints(q.visual.graph);
  const raw = authoredFunctionIntent(q);
  if (raw) {
    const spec = staticFunctionSpec(raw);
    return spec ? { functions: [spec] } : undefined;
  }
  return undefined;
};

const analysisRequestsFromActions = (actions, q = {}) => {
  const authored = asArray(q.analysisRequests).filter(isObject);
  if ((!Array.isArray(actions) || actions.length === 0) && authored.length) return authored;

  // Canonical V5 keeps the normalized analysisRequests beside studentActions.
  // Re-importing that same reviewed assignment must not throw the request
  // metadata away and silently fall back to interval notation. That exact
  // round-trip made an Algebra I inequality task reappear to students as
  // "Domain in interval notation."
  const authoredFor = (kind, feature = null) => authored.find((request) => (
    clean(request.kind) === kind
    && (feature == null || clean(request.feature) === feature)
  ));
  const fallbackNotation = clean(q.notation || q.response?.notation)
    || (clean(q.courseId).toLowerCase() === 'algebra1' ? 'inequality' : 'interval');

  const map = [
    ['analyzeDomain','domain'], ['stateDomain','domain'], ['analyzeRange','range'], ['stateRange','range'],
    ['analyzeIncreasing','increasing'], ['analyzeDecreasing','decreasing'], ['analyzeConstant','constant'],
    ['analyzePositive','positive'], ['analyzeNegative','negative'],
  ];
  const requests = [];
  map.forEach(([action, kind]) => {
    if (!actions.includes(action) || requests.some((r) => r.kind === kind)) return;
    const existing = authoredFor(kind);
    const requestedNotation = clean(existing?.notation) || fallbackNotation;
    const notation = clean(q.courseId).toLowerCase() === 'algebra1'
      && ['domain', 'range'].includes(kind)
      ? 'inequality'
      : requestedNotation;
    requests.push({
      ...(existing || {}),
      id: existing?.id || kind,
      kind,
      notation,
    });
  });
  const points = [
    ['findVertex','vertex','vertex'], ['findXIntercepts','xIntercepts','x-intercepts'], ['findYIntercept','yIntercept','y-intercept'],
    ['findMaximum','localMaximum','maximum'], ['findMinimum','localMinimum','minimum'],
  ];
  points.forEach(([action, feature, id]) => {
    if (!actions.includes(action)) return;
    const existing = authoredFor('point', feature);
    requests.push({ ...(existing || {}), id: existing?.id || id, kind: 'point', feature });
  });
  return requests;
};


const hasStudentFacingResponseFields = (q = {}) => {
  const fields = asArray(q.answerFields || q.responses || q.response?.fields);
  return fields.length > 0 && fields.every((field) => isObject(field) && clean(field.label || field.prompt));
};

// SequenceExplorer's own names for the change are difference / ratio
// (normalizeSequenceSpec). commonDifference / commonRatio are what authors
// write; store them under the canonical name, and only when the spec names no
// change of its own, so the sequence the tool draws is the one it drew before.
const canonicalSequenceChange = (spec, fallbackKind) => {
  if (!isObject(spec)) return spec;
  const kind = spec.kind || fallbackKind;
  const [alias, canonical] = kind === 'geometric' ? ['commonRatio', 'ratio'] : ['commonDifference', 'difference'];
  if (spec[alias] == null || spec[canonical] != null || spec.change != null) return spec;
  const { [alias]: change, ...rest } = spec;
  return { ...rest, [canonical]: change };
};

const inferBinaryChoiceOptions = (field = {}) => {
  const label = clean(field.label || field.prompt).toLowerCase();
  const answer = clean(field.answer ?? field.acceptedAnswers?.[0]).toLowerCase();
  const patterns = [
    { options: ['yes', 'no'], pattern: /yes\s*(?:\/|or)\s*no|no\s*(?:\/|or)\s*yes/ },
    { options: ['true', 'false'], pattern: /true\s*(?:\/|or)\s*false|false\s*(?:\/|or)\s*true/ },
    { options: ['discrete', 'continuous'], pattern: /discrete\s*(?:\/|or)\s*continuous|continuous\s*(?:\/|or)\s*discrete/ },
    { options: ['finite', 'infinite'], pattern: /finite\s*(?:\/|or)\s*infinite|infinite\s*(?:\/|or)\s*finite/ },
  ];
  return patterns.find((entry) => entry.pattern.test(label) && entry.options.includes(answer))?.options || null;
};

const fieldFromIntent = (field, index) => {
  if (!isObject(field)) return field;
  const out = { ...field };
  out.id = out.id || `part-${index + 1}`;
  out.label = out.label || out.prompt || `Part ${index + 1}`;
  if (out.accepted != null && out.acceptedAnswers == null) out.acceptedAnswers = asArray(out.accepted);
  if (out.expected != null && out.answer == null) out.answer = out.expected;
  if (Array.isArray(out.options) && !out.type) out.type = 'choice';
  if (!out.type) {
    const inferredOptions = inferBinaryChoiceOptions(out);
    if (inferredOptions) {
      out.type = 'choice';
      out.options = inferredOptions;
      // MathMaster wrote these options, not the author, so the screen adds
      // its distractors to them as it does to any inferred pair (GR12;
      // choiceOptions.js choiceOptionsForField). Authored options stay closed.
      out.optionsInferred = true;
    }
  }
  if (out.kind === 'text' && !out.type) out.type = 'text';
  if (!out.type) {
    const accepted = Array.isArray(out.acceptedAnswers) && out.acceptedAnswers.length
      ? out.acceptedAnswers
      : out.answer !== undefined
        ? [out.answer]
        : [];
    // A family key's {{name}} placeholders are template syntax, not set
    // braces (keyLooksLikeFiniteSet): reading them as set notation compiled
    // Digital SAT student-produced responses as set fields.
    if (accepted.some(keyLooksLikeFiniteSet)) {
      out.type = 'set';
      out.toolProfile = out.toolProfile || 'set';
    }
  }
  delete out.expected;
  delete out.accepted;
  delete out.prompt;
  delete out.kind;
  return out;
};

const promptQuadrant = (prompt = '') => {
  const match = String(prompt).match(/\bquadrant\s*(iv|iii|ii|i|4|3|2|1)\b/i);
  if (!match) return null;
  return ({ '1': 'I', i: 'I', '2': 'II', ii: 'II', '3': 'III', iii: 'III', '4': 'IV', iv: 'IV' })[match[1].toLowerCase()] || null;
};

const promptContainsCoordinatePair = (prompt = '') => /\(\s*-?\d+(?:\.\d+)?\s*,\s*-?\d+(?:\.\d+)?\s*\)/.test(String(prompt));

const normalizeConstraintBuilderConstraints = (q = {}, raw = []) => {
  const quadrant = promptQuadrant(q.prompt);
  const namesExactPoint = promptContainsCoordinatePair(q.prompt);
  return asArray(raw).map((constraint) => {
    if (!isObject(constraint)) return constraint;
    // If the task only says "the minimum is in Quadrant IV", an exact hidden
    // vertex such as (4,-3) over-constrains the student. Preserve an exact
    // vertex only when the prompt itself actually names a coordinate.
    if (constraint.kind === 'vertex' && quadrant && !namesExactPoint) {
      return {
        ...constraint,
        kind: 'vertexQuadrant',
        value: quadrant,
        label: constraint.label || `Vertex in Quadrant ${quadrant}`,
      };
    }
    return constraint;
  });
};

const orderDomainRangeResponseFields = (fields = []) => {
  const ordered = [...fields];
  const moveInequalityBeforeWords = (inequalityIds, wordsId) => {
    const wordsIndex = ordered.findIndex((field) => clean(field?.id) === wordsId);
    const inequalityIndex = ordered.findIndex((field) => inequalityIds.includes(clean(field?.id)));
    if (wordsIndex >= 0 && inequalityIndex >= 0 && inequalityIndex > wordsIndex) {
      const [inequality] = ordered.splice(inequalityIndex, 1);
      ordered.splice(wordsIndex, 0, inequality);
    }
  };
  moveInequalityBeforeWords(['domainInequalities', 'domainInequality'], 'domainWords');
  moveInequalityBeforeWords(['rangeInequalities', 'rangeInequality'], 'rangeWords');
  return ordered;
};

/*
 * A CORE FUNCTION SPEC AS AN EXPRESSION.
 *
 * The stages that draw a curve take a model expression rather than a spec, so
 * a figure the author described as `{ family: "exponential", a: 3, base: 2 }`
 * needs turning into "3*2^(x)". Only the Algebra I families are covered;
 * anything else returns null and the caller falls back to plotted points,
 * because a wrong expression would draw a curve that is not the question.
 */
/** The accepted domain/range answers a function's own shape implies. */
const derivedSetAnswers = (q = {}, kind = 'domain') => {
  // The SAME spec the question compiles with, restriction included. Using the
  // bare function here answered "all real numbers" for a graph the author had
  // explicitly bounded to -2 <= x < 5.
  const spec = functionSpecFromIntentQuestion(q);
  if (!spec || !clean(spec.type)) return undefined;
  const notation = clean(q.notation) || 'inequality';
  try {
    const accepted = getDomainRangeAcceptedAnswers(spec, kind, notation);
    return Array.isArray(accepted) && accepted.length ? accepted : undefined;
  } catch {
    // A family the engine cannot reason about leaves the step unkeyed, which
    // reports as teacher-reviewed rather than marking a student against a guess.
    return undefined;
  }
};

const expressionFromSpec = (raw = {}) => {
  if (!hasFunctionIntent(raw)) return null;
  const spec = coreFunctionSpec(raw);
  const num = (value, fallback = 0) => (Number.isFinite(Number(value)) ? Number(value) : fallback);
  const shifted = (h) => (h === 0 ? 'x' : `(x ${h > 0 ? '-' : '+'} ${Math.abs(h)})`);
  const plus = (k) => (k === 0 ? '' : ` ${k > 0 ? '+' : '-'} ${Math.abs(k)}`);
  const type = clean(spec.type);
  if (type === 'linear' || type === 'line') {
    const m = num(spec.m, num(spec.a, 1));
    const b = num(spec.b, num(spec.k, 0));
    return `${m}*x${plus(b)}`;
  }
  if (type === 'quadratic') return `${num(spec.a, 1)}*${shifted(num(spec.h))}^2${plus(num(spec.k))}`;
  if (type === 'absolute') return `${num(spec.a, 1)}*abs${shifted(num(spec.h))}${plus(num(spec.k))}`;
  if (type === 'exponential') {
    const base = num(spec.base ?? spec.b, 2);
    return `${num(spec.a, 1)}*${base}^${shifted(num(spec.h))}${plus(num(spec.k))}`;
  }
  return null;
};

const normalizeGraphChoices = (choices = []) => asArray(choices).map((item, index) => {
  if (!isObject(item)) return item;
  const id = item.id || `g${index + 1}`;
  if (item.graph) return { ...item, id, graph: normalizeStaticGraphPoints(item.graph) };
  const functionIntent = hasFunctionIntent(item.function)
    ? item.function
    : (hasFunctionIntent(item.functionSpec) ? item.functionSpec : null);
  if (functionIntent) {
    const spec = staticFunctionSpec(functionIntent);
    return {
      id,
      ...(clean(item.label) ? { label: item.label } : {}),
      ...(spec ? { graph: { functions: [spec] } } : {}),
    };
  }
  return { ...item, id };
});


const inferSingleEquationVariable = (equation = '') => {
  // The names of a radical's function (sqrt, cbrt, nthRoot) are not variables.
  const symbols = [...new Set(String(equation || '').replace(/\b(?:sqrt|cbrt|nthRoot)\b/g, '').match(/[A-Za-z]/g) || [])]
    .filter((symbol) => !['e'].includes(symbol.toLowerCase()));
  return symbols.length === 1 ? symbols[0] : null;
};

const responseById = (q = {}, id = '') => asArray(q.responses || q.answerFields || q.response?.fields)
  .find((field) => isObject(field) && clean(field.id) === id);

const responseExpected = (q = {}, id = '') => {
  const field = responseById(q, id);
  if (!field) return undefined;
  if (Array.isArray(field.acceptedAnswers) && field.acceptedAnswers.length) return field.acceptedAnswers;
  return field.answer ?? field.expected;
};

const normalizeIntentTable = (table = {}) => {
  if (!isObject(table)) return null;
  const rawColumns = asArray(table.columns);
  const columns = rawColumns.map((column, index) => {
    if (isObject(column)) {
      const key = clean(column.key || column.id) || (index === 0 ? 'x' : index === 1 ? 'y' : `c${index + 1}`);
      return { ...column, key, label: column.label || column.name || key };
    }
    const label = clean(column) || (index === 0 ? 'x' : index === 1 ? 'f(x)' : `Column ${index + 1}`);
    return { key: index === 0 ? 'x' : index === 1 ? 'y' : `c${index + 1}`, label };
  });
  if (!columns.length) columns.push({ key: 'x', label: 'x' }, { key: 'y', label: 'f(x)' });
  if (columns.length === 1) columns.push({ key: 'y', label: 'f(x)' });

  const inputColumn = columns[0].key;
  const responseColumn = columns[columns.length - 1].key;
  const rows = asArray(table.rows);
  const xValues = rows.map((row) => {
    if (Array.isArray(row)) return row[0];
    if (isObject(row)) return row[inputColumn];
    return undefined;
  }).filter((value) => value !== undefined && value !== null && value !== '');

  const answers = {};
  if (Array.isArray(table.answers)) {
    table.answers.forEach((value, rowIndex) => {
      if (value !== undefined && value !== null && value !== '') answers[`${rowIndex}:${responseColumn}`] = value;
    });
  } else if (isObject(table.answers)) {
    Object.entries(table.answers).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') answers[key] = value;
    });
  }

  return { columns, xValues, answers, inputColumn, responseColumn };
};

const evaluateIntentFunction = (spec = {}, xValue) => {
  const x = Number(xValue);
  if (!Number.isFinite(x)) return null;
  const domain = isObject(spec.domain) ? spec.domain : {};
  const min = Number(domain.min);
  const max = Number(domain.max);
  if (Number.isFinite(min)) {
    const inclusive = domain.minInclusive !== false && domain.minClosed !== false;
    if (inclusive ? x < min : x <= min) return null;
  }
  if (Number.isFinite(max)) {
    const inclusive = domain.maxInclusive !== false && domain.maxClosed !== false;
    if (inclusive ? x > max : x >= max) return null;
  }

  const type = spec.type || 'linear';
  const a = Number(spec.a ?? 1);
  const h = Number(spec.h ?? 0);
  const k = Number(spec.k ?? 0);
  const base = Number(spec.base ?? 2);
  if (type === 'linear' || type === 'line') {
    const m = Number(spec.m ?? spec.a ?? 1);
    const b = Number(spec.b ?? spec.k ?? 0);
    return m * x + b;
  }
  if (type === 'quadratic') return a * (x - h) ** 2 + k;
  if (type === 'absolute') return a * Math.abs(x - h) + k;
  if (type === 'cubic') return a * (x - h) ** 3 + k;
  if (type === 'cubeRoot') return a * Math.cbrt(x - h) + k;
  if (type === 'squareRoot') return x < h ? null : a * Math.sqrt(x - h) + k;
  if (type === 'exponential') return a * base ** (x - h) + k;
  if (type === 'logarithmic') return x <= h || base <= 0 || base === 1 ? null : a * (Math.log(x - h) / Math.log(base)) + k;
  if (type === 'rational') return Math.abs(x - h) <= 1e-12 ? null : a / (x - h) + k;
  return null;
};

const deriveTableAnswers = (functionSpec, tableInfo) => {
  if (!isObject(functionSpec) || !tableInfo?.xValues?.length) return {};
  const answers = {};
  tableInfo.xValues.forEach((x, rowIndex) => {
    const y = evaluateIntentFunction(functionSpec, x);
    if (Number.isFinite(y)) answers[`${rowIndex}:${tableInfo.responseColumn}`] = Number(y.toFixed(10));
  });
  return answers;
};

const expectedContinuity = (q = {}) => clean(
  q.continuity
  ?? q.answerModel?.continuity
  ?? responseExpected(q, 'continuity')
  ?? q.relationshipType,
).toLowerCase();

const expectedDomain = (q = {}) => q.correctDomain ?? q.answerModel?.domain ?? responseExpected(q, 'domain');
const expectedRange = (q = {}) => q.correctRange ?? q.answerModel?.range ?? responseExpected(q, 'range');
const expectedEquation = (q = {}) => q.correctEquation ?? q.answerModel?.equation ?? responseExpected(q, 'equation');

const functionNotationKeysFromPrompt = (prompt = '') => {
  const text = String(prompt || '');
  const direct = text.match(/\bequation\s+for\s+([A-Za-z])\s+in\s+terms\s+of\s+([A-Za-z])\b/i);
  const letPair = text.match(/\bLet\s+([A-Za-z])\s+represent\b[\s\S]{0,220}?\band\s+([A-Za-z])\s+represent\b/i);
  const explicit = text.match(/\b([A-Za-z])\(([A-Za-z])\)\b/);

  let output = null;
  let input = null;
  if (direct) {
    output = direct[1];
    input = direct[2];
  } else if (letPair) {
    input = letPair[1];
    output = letPair[2];
  } else if (explicit) {
    output = explicit[1];
    input = explicit[2];
  }

  if (!output || !input) return [];
  const label = `${output}(${input})`;
  return [{ label, command: label, ariaLabel: `Insert ${output} of ${input}` }];
};

const responseExpectedByIds = (q = {}, ids = []) => {
  for (const id of ids) {
    const expected = responseExpected(q, id);
    if (expected !== undefined) return expected;
  }
  return undefined;
};

const defaultDomainRangeNotation = (q = {}, continuity = '') => {
  if (clean(q.notation)) return clean(q.notation);
  if (clean(continuity).toLowerCase() === 'discrete') return 'set';
  // Algebra I TEKS introduce reasonable domain/range with inequalities. Interval
  // notation is intentionally deferred until later coursework unless the
  // author explicitly requests it.
  return clean(q.courseId).toLowerCase() === 'algebra1' ? 'inequality' : 'interval';
};

const functionWorkflowActions = new Set([
  'writeEquation','completeTable','constructGraph','stateDomain','analyzeDomain','stateRange','analyzeRange','classifyContinuity',
]);

const shouldCompileFunctionWorkflow = (q = {}, actions = []) => {
  if (!(authoredFunctionIntent(q) || isObject(q.table) || q.answerModel?.equation)) return false;
  const present = actions.filter((action) => functionWorkflowActions.has(action));
  if (present.length < 2) return false;
  if (actions.includes('readGraph') && !actions.includes('constructGraph') && !actions.includes('completeTable') && !actions.includes('writeEquation')) return false;
  return actions.includes('completeTable')
    || actions.includes('writeEquation')
    || (actions.includes('constructGraph') && present.some((action) => ['stateDomain','analyzeDomain','stateRange','analyzeRange','classifyContinuity'].includes(action)));
};

const latestStageSource = (workflow = [], preferredKinds = []) => {
  for (let index = workflow.length - 1; index >= 0; index -= 1) {
    if (!preferredKinds.length || preferredKinds.includes(workflow[index].kind)) return workflow[index].id;
  }
  return null;
};

/*
 * The equation stage of a function workflow asks for the RULE that the table
 * and graph are then built from, so it accepts that rule under any name:
 * `g(n) = 2n`, `y = 2x` and a bare `2x` are all `f(x) = 2x` (the grader's
 * `acceptEquivalentFunctionRule`, as the relationship-model recipe sets it).
 *
 * The exception is a prompt that asks for a particular FORM. With the flag the
 * grader compares function rules algebraically, so `f(x) = 2(x+1)` would pass
 * for `f(x) = 2x + 2`; "write it in slope-intercept form" must keep refusing
 * that. An authored boolean `acceptEquivalentFunctionRule` decides either way.
 */
const REQUESTED_FORM = /\b(?:slope[-\s]?intercept|point[-\s]?slope|standard|vertex|factored|intercept|expanded|general|simplest|simplified|exponential|logarithmic)\s+form\b|\bin\s+the\s+form\b|\by\s*=\s*mx\s*\+\s*b\b|\bsimplif(?:y|ied)\b/i;

const acceptsEquivalentFunctionRule = (q = {}) => {
  if (typeof q.acceptEquivalentFunctionRule === 'boolean') return q.acceptEquivalentFunctionRule;
  return ![q.equationPrompt, q.prompt].some((text) => REQUESTED_FORM.test(String(text ?? '')));
};

const compileFunctionWorkflow = (q, actions) => {
  const publicFunctionSpec = functionSpecFromIntentQuestion(q);
  const tableInfo = normalizeIntentTable(q.table);
  const axis = isObject(q.axisRequirements) ? q.axisRequirements : {};
  const continuity = expectedContinuity(q);
  const graphMode = clean(q.graphMode || q.answerModel?.graphMode || continuity) || 'continuous';
  const workflow = [];
  const grading = {};

  if (actions.includes('identifyQuantities')) {
    workflow.push({
      id: 'quantities',
      kind: 'quantityRoles',
      prompt: q.quantitiesPrompt || 'Which quantity is the input, and which is the output?',
      quantities: asArray(q.quantities),
    });
    if (q.correctIndependentId && q.correctDependentId) {
      grading.quantities = {
        independent: q.correctIndependentId,
        dependent: q.correctDependentId,
      };
    }
  }

  if (actions.includes('configureAxes')) {
    const xAxis = isObject(axis.x) ? axis.x : {};
    const yAxis = isObject(axis.y) ? axis.y : {};
    const quantities = axisQuantityChoicesFromIntent(q, axis);
    const requireUnits = Boolean(clean(xAxis.unit) && clean(yAxis.unit));
    const requireScale = axis.requireScale !== false;

    workflow.push({
      id: 'axes',
      kind: 'axisSetup',
      prompt: q.axisPrompt || 'Label the x- and y-axes with the correct quantities and units, then choose a reasonable scale.',
      quantities,
      graph: blankAxisGraphFromIntent({
        question: q,
        functionSpec: publicFunctionSpec,
        tableInfo,
        evaluateFunction: evaluateIntentFunction,
      }),
      requireUnits,
      requireScale,
    });

    grading.axes = {
      xLabel: axisExpectedOptions(xAxis.label || quantities.find((item) => item?.id === q.correctIndependentId)?.label, axis.acceptedXLabels || xAxis.acceptedLabels),
      yLabel: axisExpectedOptions(yAxis.label || quantities.find((item) => item?.id === q.correctDependentId)?.label, axis.acceptedYLabels || yAxis.acceptedLabels),
      xUnit: axisExpectedOptions(xAxis.unit, axis.acceptedXUnits || xAxis.acceptedUnits),
      yUnit: axisExpectedOptions(yAxis.unit, axis.acceptedYUnits || yAxis.acceptedUnits),
      xStep: axisExpectedOptions(xAxis.countBy, axis.acceptedXSteps || xAxis.acceptedSteps),
      yStep: axisExpectedOptions(yAxis.countBy, axis.acceptedYSteps || yAxis.acceptedSteps),
      requireUnits,
      requireScale,
    };
  }

  if (actions.includes('writeEquation')) {
    workflow.push({
      id: 'equation',
      kind: 'equationInput',
      prompt: q.equationPrompt || 'Write the equation or function rule.',
      functionNotationKeys: functionNotationKeysFromPrompt(q.prompt),
      acceptEquivalentFunctionRule: acceptsEquivalentFunctionRule(q),
    });
    const expected = expectedEquation(q);
    if (expected !== undefined) grading.equation = expected;
  }

  if (actions.includes('completeTable')) {
    const xValues = tableInfo?.xValues?.length
      ? tableInfo.xValues
      : asArray(q.tableXValues || q.answerModel?.tableXValues);
    const columns = tableInfo?.columns?.length ? tableInfo.columns : [{ key: 'x', label: 'x' }, { key: 'y', label: 'f(x)' }];
    const stage = {
      id: 'table', kind: 'tableInput', prompt: q.tablePrompt || 'Complete the table of values.', xValues, columns,
      inputColumn: tableInfo?.inputColumn || columns[0]?.key || 'x',
      responseColumn: tableInfo?.responseColumn || columns[columns.length - 1]?.key || 'y',
    };
    if (actions.includes('writeEquation')) stage.source = { fromStage: 'equation' };
    workflow.push(stage);

    if (actions.includes('writeEquation')) {
      grading.table = { consistentWith: 'equation' };
    } else {
      const authored = tableInfo?.answers || {};
      const derived = publicFunctionSpec ? deriveTableAnswers(publicFunctionSpec, tableInfo || { xValues, responseColumn: stage.responseColumn }) : {};
      const values = Object.keys(derived).length ? derived : authored;
      if (Object.keys(values).length) grading.table = { values };
    }
  }

  // Continuity determines whether plotted points should remain discrete or be
  // connected. Ask that mathematical decision BEFORE graph construction so the
  // graph itself does not give away the answer.
  const continuityBeforeGraph = actions.includes('constructGraph') && actions.includes('classifyContinuity');

  if (continuityBeforeGraph) {
    const stage = {
      id: 'continuity',
      kind: 'classification',
      prompt: q.continuityPrompt || 'Should this relationship be represented as discrete points or as a continuous graph?',
      choices: ['discrete', 'continuous'],
    };
    const source = latestStageSource(workflow, ['tableInput','equationInput']);
    if (source) stage.source = { fromStage: source };
    workflow.push(stage);
    if (continuity) grading.continuity = continuity;
  }

  if (actions.includes('constructGraph')) {
    const discrete = !continuityBeforeGraph && graphMode === 'discrete';
    const stage = {
      id: 'graph',
      kind: continuityBeforeGraph ? 'functionGraph' : (discrete ? 'coordinatePlot' : 'functionGraph'),
      prompt: q.graphPrompt || (continuityBeforeGraph
        ? 'Build the graph that matches your discrete-or-continuous decision.'
        : (discrete ? 'Plot the points for the relation.' : 'Construct the graph of the function.')),
      graphMode: continuityBeforeGraph ? 'studentSelected' : (discrete ? 'discrete' : 'continuous'),
      ...(continuityBeforeGraph ? { continuityStageId: 'continuity' } : {}),
      ...(isObject(q.graph) ? { graph: q.graph } : {}),
    };
    const source = latestStageSource(workflow, ['tableInput','equationInput']);
    if (source) stage.source = { fromStage: source };
    workflow.push(stage);
    if (source) grading.graph = { consistentWith: source, useStageVerdict: true };
  }

  const addSetStage = (id, kind, prompt, expected, notation, choices = [], showWhen = null) => {
    const stage = { id, kind, prompt, notation };
    if (Array.isArray(choices) && choices.length) stage.choices = choices;
    if (showWhen) stage.showWhen = showWhen;
    const source = latestStageSource(workflow, ['functionGraph','coordinatePlot','tableInput','equationInput']);
    if (source) stage.source = { fromStage: source };
    workflow.push(stage);
    if (expected !== undefined) grading[id] = expected;
  };

  const asksDomain = actions.some((action) => ['stateDomain','analyzeDomain'].includes(action));
  const asksRange = actions.some((action) => ['stateRange','analyzeRange'].includes(action));

  /*
   * THE ANSWER BOX MUST NOT ANSWER THE CLASSIFICATION.
   *
   * `defaultDomainRangeNotation` picks roster form for a discrete relation and
   * an inequality for a continuous one — from the ANSWER KEY. So a question
   * that asked "is this discrete or continuous?" and then showed an inequality
   * keypad had already answered itself: the student read the box, not the
   * mathematics. Every relationship-model question in the bank shipped that way.
   *
   * The fix is to ask for the domain in the form the STUDENT chose. Two
   * branched stages, one per choice, and `showWhen` shows exactly one of them.
   * The branch that contradicts the authored truth carries NO key, so it is
   * reported as ungraded rather than wrong: the student already lost the mark
   * on the classification itself, and a roster-form domain for a relation that
   * is really continuous has no correct answer to be marked against.
   *
   * `showWhen` cannot look forward, so the classification has to be asked
   * first. When there is a graph to build, it already is — the graph would
   * otherwise show the answer. When there is not, it is moved up to here.
   */
  const branchOnContinuity = actions.includes('classifyContinuity') && (asksDomain || asksRange);

  if (branchOnContinuity && !continuityBeforeGraph) {
    const stage = { id: 'continuity', kind: 'classification', prompt: q.continuityPrompt || 'Is the relationship discrete or continuous?', choices: ['discrete','continuous'] };
    const source = latestStageSource(workflow, ['functionGraph','coordinatePlot','tableInput','equationInput']);
    if (source) stage.source = { fromStage: source };
    workflow.push(stage);
    if (continuity) grading.continuity = continuity;
  }

  // The authored answer, but only for the branch it is actually the answer to.
  const keyFor = (branch, expected) => (clean(continuity).toLowerCase() === branch ? expected : undefined);
  const continuousNotation = defaultDomainRangeNotation({ ...q, notation: clean(q.notation) || '' }, 'continuous');

  if (asksDomain) {
    if (branchOnContinuity) {
      addSetStage('domainDiscrete', 'domainInput', q.domainPrompt || 'List the domain.', keyFor('discrete', expectedDomain(q)), 'set', q.domainChoices || q.answerModel?.domainChoices, { stage: 'continuity', is: 'discrete' });
      addSetStage('domainContinuous', 'domainInput', q.domainPrompt || 'Describe the domain.', keyFor('continuous', expectedDomain(q)), continuousNotation, q.domainChoices || q.answerModel?.domainChoices, { stage: 'continuity', is: 'continuous' });
    } else {
      addSetStage('domain', 'domainInput', q.domainPrompt || 'State the domain.', expectedDomain(q), defaultDomainRangeNotation(q, continuity), q.domainChoices || q.answerModel?.domainChoices);
    }
  }
  if (asksRange) {
    if (branchOnContinuity) {
      addSetStage('rangeDiscrete', 'rangeInput', q.rangePrompt || 'List the range.', keyFor('discrete', expectedRange(q)), 'set', q.rangeChoices || q.answerModel?.rangeChoices, { stage: 'continuity', is: 'discrete' });
      addSetStage('rangeContinuous', 'rangeInput', q.rangePrompt || 'Describe the range.', keyFor('continuous', expectedRange(q)), continuousNotation, q.rangeChoices || q.answerModel?.rangeChoices, { stage: 'continuity', is: 'continuous' });
    } else {
      addSetStage('range', 'rangeInput', q.rangePrompt || 'State the range.', expectedRange(q), defaultDomainRangeNotation(q, continuity), q.rangeChoices || q.answerModel?.rangeChoices);
    }
  }
  if (actions.includes('classifyContinuity') && !continuityBeforeGraph && !branchOnContinuity) {
    const stage = { id: 'continuity', kind: 'classification', prompt: q.continuityPrompt || 'Is the relationship discrete or continuous?', choices: ['discrete','continuous'] };
    const source = latestStageSource(workflow, ['functionGraph','coordinatePlot','tableInput','equationInput']);
    if (source) stage.source = { fromStage: source };
    workflow.push(stage);
    if (continuity) grading.continuity = continuity;
  }

  const type = actions.includes('constructGraph') ? 'functionGraph' : actions.includes('completeTable') ? 'table' : 'multiAnswer';
  const fixedTableAnswers = isObject(grading.table?.values) ? grading.table.values : null;
  const out = copyCommon(q, {
    type,
    workflow,
    grading,
    ...(publicFunctionSpec && !actions.includes('writeEquation') ? { functionSpec: publicFunctionSpec } : {}),
    ...(isObject(q.graph) ? { graph: q.graph } : {}),
    ...(fixedTableAnswers && Object.keys(fixedTableAnswers).length ? { tableAnswers: fixedTableAnswers } : {}),
  });
  return out;
};

/*
 * IMPORT-KEEPS-THE-MARKING-FIELDS. Four fields a grader marks by, each dropped
 * by the import: the question was then marked by the tool's own default. Kept
 * only where that tool reads them; one it cannot use is refused by name.
 */
const INEQUALITY_ASKS = ['construction', 'testPoint', 'candidate'];
const refuseField = (index, key, why) => { throw new Error(`V5 question ${index + 1}: \`${key}\` ${why}`); };
const flatExponential = (q, e, out, index) => {
  // 3·2^(x − 1) + 4 written as a, h and k beside base, with no `function`.
  if (!['inverse', 'composition'].includes(out.mode) || out.function) return;
  for (const key of ['a', 'h', 'k']) {
    const value = q[key] ?? e[key];
    if (value == null) continue;
    if (clean(value) === '') refuseField(index, key, 'is blank. Write a number, or leave it out.');
    out[key] = value;
  }
};
const systemMarking = (q, out, index) => {
  if (out.mode === 'algebraic' && q.exactSolution != null) {
    if (typeof q.exactSolution !== 'boolean') refuseField(index, 'exactSolution', 'must be true or false.');
    out.exactSolution = q.exactSolution;
  }
  if (out.mode === 'inequalities' && !studentBuildInequalityEnabled(out) && q.ask != null) {
    const ask = asArray(q.ask).map((name) => INEQUALITY_ASKS.find((known) => normalizeToken(known) === normalizeToken(name)));
    if (!ask.length || ask.includes(undefined)) refuseField(index, 'ask', `must be a list of what to ask for: ${INEQUALITY_ASKS.join(', ')}.`);
    out.ask = [...new Set(ask)];
  }
};
const auditTolerance = (q, r, out, index) => {
  const value = q.tolerance ?? r.tolerance;
  if (out.mode !== 'tableAudit' || value == null) return;
  if (clean(value) === '' || !(Number(value) >= 0)) refuseField(index, 'tolerance', 'must be a number that is 0 or more.');
  out.tolerance = Number(value);
};

const compileRelationshipModel = (q, actions) => {
  const relationship = q.relationship || q.model || {};
  const quantities = q.quantities || relationship.quantities;
  const out = copyCommon(q, {
    type: 'relationshipModel',
    scenario: q.scenario || relationship.scenario || q.context || q.prompt,
    quantities,
    correctIndependentId: q.correctIndependentId || relationship.correctIndependentId || relationship.independentId,
    correctDependentId: q.correctDependentId || relationship.correctDependentId || relationship.dependentId,
  });
  const ask = [];
  if (actions.includes('identifyQuantities')) ask.push('quantities');
  if (actions.includes('writeEquation')) ask.push('equation');
  if (actions.includes('completeTable')) ask.push('table');
  const continuityBeforeGraph = actions.includes('constructGraph') && actions.includes('classifyContinuity');
  /*
   * ASK THE CLASSIFICATION BEFORE THE ANSWER BOX THAT WOULD REVEAL IT.
   *
   * The recipe compiles a domain or range step into one branch per
   * classification, so the box asks in the form the STUDENT chose rather than
   * the form the answer key implies — but `showWhen` cannot look forward, so
   * the classification has to have been asked already. With a graph to build it
   * already is, because the graph would otherwise show the answer; without one
   * it used to be asked last, which left the domain box unbranched and telling.
   */
  const continuityShapesTheAnswer = actions.includes('classifyContinuity')
    && actions.some((a) => ['stateDomain', 'analyzeDomain', 'stateRange', 'analyzeRange'].includes(a));
  if (continuityBeforeGraph || (continuityShapesTheAnswer && !actions.includes('constructGraph'))) ask.push('continuity');
  if (actions.includes('constructGraph')) ask.push('graph');
  if (actions.some((a) => ['stateDomain','analyzeDomain'].includes(a))) {
    const hasWords = responseById(q, 'domainWords');
    const hasInequality = responseById(q, 'domainInequalities') || responseById(q, 'domainInequality');
    // Establish the mathematics first, then translate it into language. Showing
    // a sentence choice before the inequality can hand the boundary information
    // to the student instead of asking them to determine it.
    if (hasInequality) ask.push('domainInequality');
    if (hasWords) ask.push('domainWords');
    if (!hasWords && !hasInequality) ask.push('domain');
  }
  if (actions.some((a) => ['stateRange','analyzeRange'].includes(a))) {
    const hasWords = responseById(q, 'rangeWords');
    const hasInequality = responseById(q, 'rangeInequalities') || responseById(q, 'rangeInequality');
    if (hasInequality) ask.push('rangeInequality');
    if (hasWords) ask.push('rangeWords');
    if (!hasWords && !hasInequality) ask.push('range');
  }
  if (actions.includes('classifyContinuity') && !continuityBeforeGraph && !continuityShapesTheAnswer) ask.push('continuity');
  // Axis labeling/scale is a distinct mathematical act handled by the
  // relationshipModel component itself. Do not route that question through the
  // generic function-modeling workflow, which intentionally has no axis-setup
  // stage and would silently drop the objective.
  if (!actions.includes('configureAxes') && (ask.length > 1 || actions.some((a) => ['writeEquation','completeTable','constructGraph','stateDomain','stateRange'].includes(a)))) {
    out.recipe = { name: 'functionModeling', ask: ask.length ? ask : ['quantities','equation','table','graph','domain','range','continuity'] };
  }
  const answerModel = q.answerModel || relationship.answerModel || {};
  out.correctEquation = q.correctEquation || answerModel.equation || relationship.equation || out.correctEquation;
  out.tableXValues = q.tableXValues || answerModel.tableXValues || relationship.tableXValues || out.tableXValues;
  out.graphMode = q.graphMode || answerModel.graphMode || relationship.graphMode;
  out.continuity = q.continuity || answerModel.continuity || relationship.continuity || q.relationshipType;
  out.correctDomain = q.correctDomain || answerModel.domain || relationship.domain;
  out.correctRange = q.correctRange || answerModel.range || relationship.range;
  out.correctDomainWords = responseExpectedByIds(q, ['domainWords']);
  out.correctDomainInequality = responseExpectedByIds(q, ['domainInequalities', 'domainInequality']);
  out.correctRangeWords = responseExpectedByIds(q, ['rangeWords']);
  out.correctRangeInequality = responseExpectedByIds(q, ['rangeInequalities', 'rangeInequality']);
  out.quantitiesPrompt = q.quantitiesPrompt || relationship.quantitiesPrompt;
  out.equationPrompt = q.equationPrompt || relationship.equationPrompt;
  out.tablePrompt = q.tablePrompt || relationship.tablePrompt;
  out.graphPrompt = q.graphPrompt || relationship.graphPrompt;
  out.domainPrompt = q.domainPrompt || relationship.domainPrompt;
  out.rangePrompt = q.rangePrompt || relationship.rangePrompt;
  out.continuityPrompt = q.continuityPrompt || relationship.continuityPrompt;
  out.domainChoices = q.domainChoices || answerModel.domainChoices || relationship.domainChoices;
  out.rangeChoices = q.rangeChoices || answerModel.rangeChoices || relationship.rangeChoices;
  out.notation = q.notation || answerModel.notation || defaultDomainRangeNotation(q, out.continuity);
  if (actions.includes('configureAxes')) {
    const axis = q.axisRequirements || relationship.axisRequirements || {};
    const xAxis = isObject(axis.x) ? axis.x : {};
    const yAxis = isObject(axis.y) ? axis.y : {};
    out.quantities = axisQuantityChoicesFromIntent({ ...q, quantities, correctIndependentId: out.correctIndependentId, correctDependentId: out.correctDependentId }, axis);
    out.axisSetup = {
      required: true,
      requireScale: axis.requireScale !== false,
      inputMode: axis.inputMode === 'type' ? 'type' : 'drag',
      applyToGraph: axis.applyToGraph !== false,
      hideGraphLabels: axis.hideGraphLabels !== false,
      hideGraphUnits: axis.hideGraphUnits !== false,
      hideGraphScale: axis.hideGraphScale !== false,
      ...(Array.isArray(axis.acceptedXLabels) ? { acceptedXLabels: axis.acceptedXLabels } : {}),
      ...(Array.isArray(axis.acceptedYLabels) ? { acceptedYLabels: axis.acceptedYLabels } : {}),
      ...(Array.isArray(axis.acceptedXUnits) ? { acceptedXUnits: axis.acceptedXUnits } : {}),
      ...(Array.isArray(axis.acceptedYUnits) ? { acceptedYUnits: axis.acceptedYUnits } : {}),
      ...((Array.isArray(axis.acceptedXSteps) || xAxis.countBy != null) ? { acceptedXSteps: axisExpectedOptions(xAxis.countBy, axis.acceptedXSteps || xAxis.acceptedSteps) } : {}),
      ...((Array.isArray(axis.acceptedYSteps) || yAxis.countBy != null) ? { acceptedYSteps: axisExpectedOptions(yAxis.countBy, axis.acceptedYSteps || yAxis.acceptedSteps) } : {}),
    };
  }
  out.graph = q.graph || relationship.graph;
  if (actions.includes('configureAxes') && !out.graph) {
    const functionSpec = functionSpecFromIntentQuestion(q);
    out.graph = blankAxisGraphFromIntent({
      question: q,
      functionSpec,
      tableInfo: normalizeIntentTable(q.table),
      evaluateFunction: evaluateIntentFunction,
    });
  }
  if (!actions.includes('writeEquation')) {
    const functionIntent = authoredFunctionIntent(q);
    if (functionIntent) out.functionSpec = coreFunctionSpec(functionIntent);
  }
  if (q.relationshipType) out.relationshipType = q.relationshipType;
  if (q.requireRelationshipType != null) out.requireRelationshipType = q.requireRelationshipType;
  Object.keys(out).forEach((key) => out[key] === undefined && delete out[key]);
  return out;
};

const SIGN_CHART_DATA_FIELDS = ['factors', 'numeratorFactors', 'denominatorFactors', 'radicalEquation', 'candidates'];
const hasSignChartData = (q = {}) => {
  const model = isObject(q.inequalityModel) ? q.inequalityModel : {};
  return SIGN_CHART_DATA_FIELDS.some((field) => (
    (q[field] != null && q[field] !== '') || (model[field] != null && model[field] !== '')
  ));
};
const INEQUALITY_SYMBOL = /(?:<=|>=|[<>≤≥]|\\leq?|\\geq?)/;
const readableInequalityIntent = (q = {}) => [q.inequality, q.inequalityText, q.equation]
  .some((value) => typeof value === 'string' && INEQUALITY_SYMBOL.test(value));

const resolveIntentType = (q, actions) => {
  const hint = clean(q.toolHint || q.destination || q.intentType || q.questionType);
  if (hint) return hint;
  // A calculator technique item: the student solves on the question's own graphing calculator, by a
  // named routine (functions/shared/calculatorTechniques/catalog.mjs). Only with the switch on.
  if ((globalThis.__CALCULATOR_TECHNIQUES__ ?? CALCULATOR_TECHNIQUES) && actions.includes('solveByGraphingEachSide')) return 'calculatorTechnique';
  // Plane Space: a question that carries a `planeSpace` block is given as that activity (the student
  // builds three planes, or turns a system's planes one move at a time;
  // functions/shared/toolMath/planeSpace/planeSpaceMath.mjs). Only with the switch on: with it off the
  // block is not read, and the question is whatever the rest of it says, as it was before.
  if ((globalThis.__PLANE_SPACE__ ?? PLANE_SPACE) && isObject(q.planeSpace)) return 'planeSpace';
  // Matrix work is its own lab. It is decided before the systems rules below,
  // which would otherwise send a system written as A·X = B to the Systems
  // Workspace or to a symbolic answer box.
  if (matrixLabModeFor(actions)) return 'matrixLab';
  // Radical expressions and rational exponents: the Radical Workshop. Decided
  // here, before the polynomial and exponential rules, which would otherwise
  // read a `radical` or an `exponent` as theirs.
  if (radicalWorkshopModeFor(actions)) return 'radicalWorkshop';
  // STAAR's answer formats (multiselect, drop-downs in a sentence, tiles into
  // boxes, a match table). Decided here, before the table, choice and
  // inequality rules below, which would otherwise read `rows`, `options` or
  // an inequality template as theirs.
  if (responseFormatModeFor(actions)) return 'responseFormats';
  if (q.labDefinition || actions.includes('modelingLab')) return 'modelingLab';
  if (actions.includes('calculateCorrelation')) return 'regressionCalculator';
  if (q.data || q.points && actions.some((a) => ['analyzeData','fitDataModel','predictFromModel'].includes(a))) return 'dataModelingLab';
  if (q.inverse || q.composition || actions.some((a) => ['findInverse','composeFunctions'].includes(a))) return 'inverseCompositionLab';
  if (q.parabola || actions.includes('analyzeParabolaGeometry')) return 'parabolaGeometryLab';
  if (q.polynomial || actions.some((a) => ['factorPolynomial','dividePolynomial','longDivision','syntheticDivision','multiplyPolynomials','addSubtractPolynomials'].includes(a))) return 'polynomialWorkshop';
  // A sign chart needs its factors. Without them the analyzer draws its demo
  // factors (x + 2)(x − 3) — a different problem from the prompt — so a
  // linear or absolute-value inequality goes to the Step Algebra relation
  // workspace, which also enforces the sign reversal.
  // A radical equation solved stage by stage: the analyzer's radicalSolve view.
  if (actions.includes('solveRadicalEquation')) return 'signSolutionAnalyzer';
  if (q.signChart || (actions.includes('solveInequality') && hasSignChartData(q))) return 'signSolutionAnalyzer';
  // A Question Family slot has no inequality yet: its family writes one per
  // student. The inequality families build Step Algebra's relation workspace
  // (the sign chart, which needs authored factors, has none), so the slot is
  // that solve too — not the analyzer's sample problem.
  if (actions.includes('solveInequality') && (readableInequalityIntent(q) || isObject(q.questionFamily))) return 'stepAlgebra';
  if (actions.includes('solveInequality')) return 'signSolutionAnalyzer';
  if (q.complex || q.z || actions.some((a) => ['complexOperations','analyzeComplex'].includes(a))) return 'complexPlaneLab';
  if (q.logarithm || q.exponentialLog || actions.some((a) => ['exponentialLogBridge','solveExponential','solveLogarithmic'].includes(a))) return 'exponentialLogBridge';
  if (q.transformation || actions.includes('analyzeTransformations')) return 'transformationsLab';
  // A structured spatial model (#359): connectRepresentations with equations
  // and spatialModel.kind:"threePlanes" is a 3×3 system's three-plane
  // exploration, not a representations-match card sort. This must be checked
  // before the general representationMatch claim below.
  const spatialKind = clean(q.spatialModel?.kind).toLowerCase();
  const isThreePlaneSpatialIntent = spatialKind === 'threeplanes'
    && Array.isArray(q.equations)
    && actions.includes('connectRepresentations');
  if (!isThreePlaneSpatialIntent && (q.representations || q.sets || actions.some((a) => ['connectRepresentations','findRepresentationMismatch'].includes(a)))) return 'representationMatch';
  const sequenceActions = actions.filter((a) => ['analyzeSequence','findSequenceTerm','findMissingTerm','writeRecursive','writeExplicit','compareSequences','partialSum','buildSequenceTable','plotSequence'].includes(a));
  const hasSequenceAction = sequenceActions.length > 0;
  // A sequence is mathematical context, not permission to replace an explicitly
  // authored response contract. If the teacher supplied concrete response
  // fields (for example a₅ + a₉, or one explicit-rule box) and only asked for
  // multipleResponses, preserve those exact fields. SequenceExplorer owns the
  // question only when semantic sequence actions ask it to build that workflow,
  // or when no student-facing response fields were authored at all.
  //
  // findSequenceTerm / analyzeSequence alone name no workflow the authored
  // boxes could not hold: with no targetN, missingIndex or sumN, analyze mode
  // dropped the boxes and graded a₈ instead of the terms the prompt asks for
  // (District DOL1's "find the second, third and fifth terms").
  const asksAuthoredSequenceAnswers = hasSequenceAction
    && sequenceActions.every((a) => a === 'findSequenceTerm' || a === 'analyzeSequence')
    && hasStudentFacingResponseFields(q)
    && [q.targetN, q.missingIndex, q.sumN].every((value) => value == null || value === '');
  if (asksAuthoredSequenceAnswers) return 'multiAnswer';
  if (hasSequenceAction || (q.sequence && !hasStudentFacingResponseFields(q))) return 'sequenceExplorer';
  // A source table that only asks the student to classify the relation should
  // stay a table. Do not invent a mapping diagram merely because normalized
  // pairs are also present for grading.
  if (
    q.table
    && (q.responses || q.answerFields || q.response?.fields)
    && !actions.includes('buildMapping')
    && !actions.includes('plotRelation')
  ) return 'multiAnswer';

  // Reading a continuous/public function graph is graph analysis, not a finite
  // relation-mapping exercise. Sample pairs may be present for authoring or
  // grading, but they must not replace the continuous graph the prompt asks
  // the student to inspect.
  if (
    actions.includes('readGraph')
    && hasStudentFacingResponseFields(q)
    && hasGraphOrFunctionIntent(q)
    && !actions.includes('buildMapping')
    && !actions.includes('plotRelation')
  ) return 'multiAnswer';

  // BUILD THE GRAPH, THEN READ IT. Plotting a table AND hunting features on the
  // result is a different task from either half alone: `relationMapping` builds
  // a relation and asks whether it is a function, and `graphAnalysis` reads a
  // graph somebody else drew. This has to come first, because the plotRelation
  // in it would otherwise be claimed by the relation-mapping rule below.
  const readsFeatures = actions.some((a) => (
    ['findXIntercepts', 'findZeros', 'findYIntercept', 'findMaximum', 'findMinimum', 'findVertex', 'findAxisOfSymmetry', 'findAsymptote'].includes(a)
  ));
  if (actions.includes('plotRelation') && readsFeatures) return 'functionCharacteristics';

  /*
   * A GRAPH SOMEBODY ELSE DREW GETS THE SAME SEQUENCE.
   *
   * Reading features off a given graph used to compile to a single panel with
   * every feature asked at once, or to a list of hand-authored response boxes.
   * Both ask "where is the x-intercept" without ever asking whether there is
   * one, and both mark finding it and writing it as a single act.
   *
   * An author who hand-writes response fields still keeps the field grader:
   * the rule directly above claims those, and it runs first. Those fields can
   * ask things no recipe step covers, and silently dropping one would lose the
   * question. Describe the features as ACTIONS and you get the staged
   * sequence; write the boxes yourself and you get your boxes.
   */
  const readsDomainOrRange = actions.some((a) => (
    ['analyzeDomain', 'stateDomain', 'analyzeRange', 'stateRange'].includes(a)
  ));
  if (
    actions.includes('readGraph')
    && (readsFeatures || readsDomainOrRange)
    && (authoredFunctionIntent(q) || q.graph || q.pairs)
  ) return 'functionCharacteristics';

  if (q.relation || q.pairs || actions.some((a) => ['buildMapping','plotRelation','classifyFunction'].includes(a))) return 'relationMapping';
  if (actions.includes('sortIntoOwnGroups') || actions.includes('sortIntoCategories') || q.sortBoard || q.validSchemes) return 'openSortBoard';
  if (actions.includes('buildFunctionFromConstraints') || q.constraints && q.allowedFamilies) return 'constraintFunctionBuilder';
  /*
   * A CHOICE THE STUDENT CAN SEE ON THE GRAPH.
   *
   * The platform's usual rule is that it never shows a student where an answer
   * is. This is the deliberate exception, and it is only safe because every
   * option draws in exactly the same style: the graph says what a symbol
   * MEANS, not how close to right it is. A student who cannot yet read
   * "x = -2" as a vertical line can see one, decide, and still be wrong.
   *
   * Opt-in per question, because it is scaffolding: on a warm-up it turns a
   * guess into a reading, and on an exit ticket it would be a hint.
   */
  if (q.previewChoicesOnGraph === true && (q.choices || q.options)) return 'graphChoicePreview';

  // SORTING SEVERAL FIGURES INTO NAMED CATEGORIES. Distinct from
  // `graphScenarioMatch`, which pairs graphs with written stories, and from
  // `graphComparison`, which asks one question about a row of graphs and
  // leaves the rest unassessed.
  if (actions.includes('matchFigures') || (q.figures && q.categories)) return 'figureMatch';
  if (actions.includes('matchGraphsToStories') || (q.stories && q.candidateGraphs)) return 'graphScenarioMatch';
  if (actions.includes('compareGraphs') || (q.graphs && q.comparisonFields)) return 'graphComparison';
  if (actions.includes('writeGraphStory')) return 'graphStory';
  if (actions.includes('interpretPointInContext')) return 'contextInterpretation';
  // A rich model that includes axis labeling must stay a composed workflow.
  // Routing it to the flat relationshipModel renderer drops equation/table/
  // graph/domain/range actions after the axis step.
  if (actions.includes('configureAxes') && shouldCompileFunctionWorkflow(q, actions)) return 'functionWorkflow';
  if (actions.some((a) => ['identifyQuantities','configureAxes','writeEquation','classifyContinuity'].includes(a)) && (q.quantities || q.relationship || q.scenario)) return 'relationshipModel';
  if (
    actions.includes('solveInequalitySystem')
    || actions.includes('graphSystem')
    || actions.includes('rowReduce')
    // #359: outside authors write mathematical intent, not renderer
    // plumbing. `solveSystem` with a valid `equations[]` array is algebraic
    // solve intent and must reach the interactive Systems Workspace even
    // when no explicit mode is authored — it no longer needs `mode:
    // "algebraic"` spelled out to avoid the older symbolic `system` answer
    // box below.
    || (actions.includes('solveSystem') && Array.isArray(q.equations))
    // A three-plane spatial model is a real Systems Workspace 3D view, not
    // a representations-match card sort or a static text question.
    || isThreePlaneSpatialIntent
  ) return 'systemsWorkspace';
  if (actions.includes('solveSystem') || q.equations) return 'system';
  if (actions.includes('solveLiteral') || (q.solveFor && !actions.includes('solveEquation') && !actions.includes('solveStepByStep'))) return 'literal';
  if (actions.includes('solveStepByStep')) return 'stepAlgebra';
  // New V5 authoring for "rewrite this equation to slope-intercept form" and
  // for "find both linear intercepts" must reach the SAME mature Step Algebra
  // engine every other equation uses, not the narrower stepAlgebra2
  // mini-solvers (see issue #297). factoredLinear rewrites are the one case
  // the mature engine's objective model does not yet support, so those still
  // compile to the stepAlgebra2 compatibility shell until it does.
  if (actions.includes('stepAlgebra2') && q.mode === 'linearIntercepts') return 'stepAlgebra';
  if (actions.includes('stepAlgebra2') && q.mode === 'rewriteLinearForm' && q.targetForm !== 'factoredLinear') return 'stepAlgebra';
  // The mode-less stepAlgebra2 shell is the legacy numeric solver: it reads
  // only an {a, b, c} equationModel. Equation text compiled there opened as
  // NaN, so text goes to the mature engine that reads it.
  if (actions.includes('stepAlgebra2') && !q.mode && !isObject(q.equationModel) && typeof q.equation === 'string' && q.equation.includes('=')) return 'stepAlgebra';
  if (actions.includes('stepAlgebra2')) return 'stepAlgebra2';
  if (actions.includes('constructLine') || q.lineIntent) return 'graphing2';
  if (shouldCompileFunctionWorkflow(q, actions)) return 'functionWorkflow';
  if (actions.includes('constructInterval') || actions.includes('writeInterval') || q.intervals) return 'intervalNumberLine';
  if (actions.includes('chooseNumberLine') || q.numberLineChoices) return 'numberLine';
  if (actions.includes('constructGraph')) return 'functionGraph';
  if (actions.includes('investigateFunction')) {
    // FunctionInvestigation2 is intentionally a compact family-investigation
    // tool. It normalizes a function down to its family parameters and does
    // not preserve an explicitly restricted domain. A bounded segment/ray
    // therefore needs the full graphAnalysis workspace so open/closed
    // endpoints, domain restrictions, and inequality grading survive.
    const functionIntent = authoredFunctionIntent(q);
    const explicitDomain = isObject(functionIntent?.domain) ? functionIntent.domain : (isObject(q.domain) ? q.domain : null);
    const hasFiniteDomainBoundary = isObject(explicitDomain)
      && ['min', 'max'].some((key) => explicitDomain[key] != null
        && explicitDomain[key] !== ''
        && Number.isFinite(Number(explicitDomain[key])));
    const analyzesDomainOrRange = actions.some((action) => (
      ['analyzeDomain', 'stateDomain', 'analyzeRange', 'stateRange'].includes(action)
    ));
    if (hasFiniteDomainBoundary && analyzesDomainOrRange) return 'graphAnalysis';
    return 'functionInvestigation2';
  }
  // When a displayed graph has authored response parts, preserve those exact
  // questions instead of sending the item to the old line-only slope/intercept
  // renderer. MultiAnswerGrader can show the graph and ask the authored
  // domain/range/classification fields without exposing an equation.
  if (
    actions.includes('readGraph')
    && hasStudentFacingResponseFields(q)
    && hasGraphOrFunctionIntent(q)
  ) return 'multiAnswer';
  if (
    (actions.includes('readGraph')
      || actions.some((a) => a.startsWith('analyze') || ['findVertex','findXIntercepts','findYIntercept','findMaximum','findMinimum'].includes(a)))
    && authoredFunctionIntent(q)
  ) return 'graphAnalysis';
  if (actions.includes('readGraph') && (q.graph || q.visual?.graph)) return 'multiAnswer';
  if (actions.includes('completeTable') || q.table?.answers) return 'table';
  if (actions.includes('stateOrderedPair')) return 'orderedPair';
  if (actions.includes('multipleResponses') || q.responses || q.answerFields) return 'multiAnswer';
  if (actions.includes('fractionAnswer')) return 'fraction';
  if (actions.includes('proveConstantRate') || (Array.isArray(q.rows) && q.rows.length >= 3 && ['constantRate', 'deriveEquation', 'repairValue'].includes(q.mode))) {
    return 'linearTableWorkbench';
  }
  if (actions.includes('interpretExpressionMeaning') || (Array.isArray(q.expressions) && isObject(q.choiceBanks))) {
    return 'expressionMeaning';
  }
  if (actions.includes('connectLinearRepresentations')
    || (isObject(q.source) && q.mode === 'linearMultipleRepresentations')
    || (isObject(q.source) && q.source.kind === 'table' && Array.isArray(q.source.rows))) {
    return 'representationBridge';
  }
  // The legacy one-box Algebra renderer is retired. All ordinary equation
  // solving now uses the balance workspace so the student must actually solve.
  if (actions.includes('solveEquation') || q.equation) return 'stepAlgebra';
  return null;
};

/*
 * WHO BUILT THIS WORKFLOW — recorded once, where every compile path ends.
 *
 * Runtime self-healing repairs workflows the platform generated and must never
 * touch one a teacher wrote, so it needs to tell them apart. It reads this
 * field, and it fails closed without it: an unstamped workflow is treated as
 * unknown and left alone. That is the safe default, and it is also why the
 * compiler has to stamp what it generates — otherwise nothing is ever
 * repairable and the whole mechanism is inert.
 *
 * Three cases, and the third is the point:
 *
 *   generated          the compiler built the stages from studentActions
 *   authored           the teacher wrote multiple stages explicitly
 *   ambiguous          one explicit stage, which is exactly what a compiler
 *                      emits for a simple question and exactly what a teacher
 *                      writes for a single multiple choice. Nothing here can
 *                      tell those apart, so nothing is claimed. It stays
 *                      unstamped and self-healing leaves it alone, which is
 *                      the correct outcome for a question we cannot classify.
 *
 * Stamped at the end of compileOne rather than in each branch: the compiler
 * emits workflows from several places, and a rule applied in some of them is
 * worse than no rule, because the gaps look like deliberate "unknown".
 */
const WORKFLOW_GENERATOR_VERSION = 1;

const stampWorkflowProvenance = (out, source) => {
  if (!Array.isArray(out?.workflow) || out.workflow.length === 0) return;
  if (isObject(out.workflowProvenance)) return;

  const authoredStages = Array.isArray(source?.workflow) ? source.workflow.length : 0;
  if (authoredStages > 0) {
    if (authoredStages < 2) return;
    out.workflowProvenance = { source: 'authored' };
    return;
  }

  out.workflowProvenance = {
    source: 'recipeExpansion',
    generatorVersion: WORKFLOW_GENERATOR_VERSION,
  };
};

// A function given only another way holds nothing the import knows for one, so
// it never reaches coreFunctionSpec.
const refuseUnreadFunctions = (q) => {
  ['function', 'functionSpec', 'f', 'g'].forEach((name) => { if (isObject(q?.[name])) refuseOtherForms(q[name], { readsB: true }); });
};

// The modes of the data tools. A data set's own `mode` is its commonest value.
const DATA_TOOL_MODES = new Set(['full', 'association', 'correlation', 'lineFit', 'linearFit', 'quadraticFit', 'exponentialFit', 'prediction',
  'linearFitPrediction', 'quadraticFitPrediction', 'exponentialFitPrediction', 'squareRootFitPrediction', 'modelCompare']);

// `mode` and `relationshipType` are read beside these objects, not inside them.
// Inside, they were lost, and the tool ran in the mode it has by default.
const refuseMisplacedFields = (q, out) => {
  const misplaced = (holder, name) => {
    const value = isObject(q?.[holder]) ? q[holder][name] : undefined;
    return value != null && value !== '' && ![out?.[name], out?.continuity].includes(value);
  };
  const refuse = (holder, name) => {
    throw new FunctionNumbersError(`\`${holder}.${name}\` is not read there. Write \`${name}\` beside \`${holder}\`, not inside it.`);
  };
  if (out?.mode !== undefined) {
    if (misplaced('data', 'mode') && DATA_TOOL_MODES.has(q.data.mode)) refuse('data', 'mode');
    ['polynomial', 'radical', 'rationalExponent'].forEach((holder) => { if (misplaced(holder, 'mode')) refuse(holder, 'mode'); });
  }
  ['relationship', 'model'].forEach((holder) => { if (misplaced(holder, 'relationshipType')) refuse(holder, 'relationshipType'); });
};

const compileOne = (q, index, repairs) => {
  try {
    refuseUnreadFunctions(q);
    const out = compileIntent(q, index, repairs);
    refuseMisplacedFields(q, out);
    return out;
  } catch (error) {
    if (error instanceof FunctionNumbersError) throw new Error(`V5 question ${index + 1}: ${error.message}`);
    throw error;
  }
};

const compileIntent = (q, index, repairs) => {
  if (!isObject(q)) throw new Error(`V5 question ${index + 1} must be an object.`);
  // Assignment V5 is the only authoring contract. Renderer types remain an
  // internal compiler decision and may never substitute for mathematical intent.
  const actions = normalizeActions(q);
  if (!actions.length) {
    throw new Error(`V5 question ${index + 1} is missing studentActions. Describe what the student must do instead of supplying a renderer type/toolId.`);
  }

  // A quantity-role stage with no choices renders two empty headings and gives
  // the student literally nothing to select. Fail in Preflight instead of
  // publishing an impossible interaction.
  if (actions.includes('identifyQuantities')) {
    const relationship = q.relationship || q.model || {};
    const canonicalQuantityStage = asArray(q.workflow)
      .find((stage) => isObject(stage) && clean(stage.kind) === 'quantityRoles');
    const quantities = asArray(
      q.quantities
      || relationship.quantities
      || canonicalQuantityStage?.quantities
    ).filter((item) => isObject(item) && clean(item.id));
    const independentId = clean(
      q.correctIndependentId
      || relationship.correctIndependentId
      || relationship.independentId
      || canonicalQuantityStage?.correctIndependentId
      || q.grading?.quantities?.independent
    );
    const dependentId = clean(
      q.correctDependentId
      || relationship.correctDependentId
      || relationship.dependentId
      || canonicalQuantityStage?.correctDependentId
      || q.grading?.quantities?.dependent
    );
    if (quantities.length < 2) {
      throw new Error(`V5 question ${index + 1} asks students to identify independent/dependent quantities but supplies fewer than two selectable quantities.`);
    }
    if (!independentId || !dependentId || independentId === dependentId) {
      throw new Error(`V5 question ${index + 1} asks students to identify quantities but is missing distinct correctIndependentId/correctDependentId values.`);
    }
    const ids = new Set(quantities.map((item) => clean(item.id)));
    if (!ids.has(independentId) || !ids.has(dependentId)) {
      throw new Error(`V5 question ${index + 1} quantity-role answer ids must match the supplied quantity choices.`);
    }
  }
  // Most V5 authoring must still be compiled from mathematical intent rather
  // than renderer ids. graphChoicePreview is the narrow exception because its
  // canonical contract can contain multiple explicitly authored, graded stages
  // that cannot be reconstructed from one top-level choices array.
  const authoredWorkflow = asArray(q.workflow).filter(isObject);
  const explicitWorkflowType = authoredWorkflow.length > 0 && clean(q.type) === 'graphChoicePreview'
    ? 'graphChoicePreview'
    : '';
  if ((q.type || q.toolId) && !explicitWorkflowType) {
    repairs.push(`ignored internal type hint on V5 question ${index + 1}; compiled from studentActions instead`);
  }
  const type = explicitWorkflowType || resolveIntentType(q, actions);
  if (!type) throw new Error(`V5 question ${index + 1} does not contain enough mathematical intent to choose a student tool. Add studentActions and the needed mathematical data.`);
  let out;
  switch (type) {
    case 'algebra':
      out = copyCommon(q, { type, equation: q.equation || q.expression, answer: answerOf(q) });
      break;
    case 'fraction': {
      // Everything the fraction runtime grades or shows travels with the
      // question (functions/shared/fractionAnswer.mjs): the other forms the
      // author accepts, the math line under the prompt, and an authored sum's
      // operands. Dropping the operands turned the author's own sum into a
      // drill that drew random numbers.
      out = copyCommon(q, { type, answer: answerOf(q), generator: q.generator });
      const accepted = acceptedOf(q);
      if (accepted != null) out.acceptedAnswers = accepted;
      if (q.expressionLatex) out.expressionLatex = q.expressionLatex;
      for (const key of ['n1', 'd1', 'n2', 'd2']) if (q[key] != null) out[key] = q[key];
      break;
    }
    case 'numberLine':
      out = copyCommon(q, { type, choices: q.choices || q.numberLineChoices, answer: answerOf(q), min: q.min, max: q.max, step: q.step });
      break;
    case 'intervalNumberLine': {
      const ask = [];
      if (actions.includes('constructInterval')) ask.push('graph');
      if (actions.includes('writeInterval')) ask.push('interval');
      // The letter the inequality is written in (b ≤ 420). The tool, its
      // grader and Pre-Flight's interval check all read `variable`; dropping
      // it made each of them expect x, so "b ≤ 420" was marked wrong.
      const letter = /^[A-Za-z]$/.test(clean(q.variable)) ? clean(q.variable) : inferSingleEquationVariable(q.inequalityText || q.inequality);
      out = copyCommon(q, {
        type,
        inequalityText: q.inequalityText || q.inequality,
        intervals: q.intervals,
        ask: q.ask || (ask.length ? ask : ['graph','interval']),
        min: q.min,
        max: q.max,
        step: q.step,
        variable: letter && letter !== 'x' ? letter : undefined,
        // `"autoViewport": false` keeps the authored window (0 to 600,
        // counting by 60) on screen, as the printed copy already does,
        // instead of a window fitted around the answer.
        autoViewport: q.autoViewport === false ? false : undefined,
      });
      break;
    }
    case 'graphing':
      out = copyCommon(q, { type, graph: graphFromIntent(q), answer: answerOf(q), responseType: q.response?.kind });
      break;
    case 'functionWorkflow':
      out = compileFunctionWorkflow(q, actions);
      break;
    case 'functionGraph': {
      const rawFunction = authoredFunctionIntent(q);
      // A canonical stored workflow is itself a complete renderer contract and
      // may be recompiled transiently during Library/CCMR hydration. Let that
      // round-trip proceed without inventing a function; the unchanged canonical
      // workflow is restored by the hydration boundary. A NEW authoring item
      // with neither mathematics nor an existing graph workflow is still
      // rejected.
      const hasExistingGraphWorkflow = authoredWorkflow.some((stage) => (
        ['functiongraph', 'coordinateplot', 'graphconstruction'].includes(clean(stage?.kind).toLowerCase())
      ));
      if (!rawFunction && !isObject(q.graph) && !isObject(q.visual?.graph) && !hasExistingGraphWorkflow) {
        throw new Error(
          `V5 question ${index + 1} asks students to construct a graph but supplies no function, graph, table, or equation model. MathMaster will not invent y = x as a fallback.`,
        );
      }
      out = copyCommon(q, {
        type,
        ...(rawFunction ? { functionSpec: coreFunctionSpec(rawFunction) } : {}),
        graph: normalizeStaticGraphPoints(q.graph),
        studentChoosesX: q.studentChoosesX ?? true,
        showCoordinates: q.showCoordinates,
      });
      break;
    }
    case 'functionInvestigation2': {
      const functionIntent = authoredFunctionIntent(q);
      if (!functionIntent) {
        throw new Error(
          `V5 question ${index + 1} asks students to investigate a function but supplies no function. MathMaster will not invent y = x as a fallback.`,
        );
      }
      const requests = analysisRequestsFromActions(actions, q);
      const kinds = requests.filter((r) => r.kind !== 'point').map((r) => r.kind);
      const mode = q.mode || (kinds.some((k) => ['domain','range'].includes(k)) ? 'domainRange' : kinds.some((k) => ['increasing','decreasing','constant','positive','negative'].includes(k)) ? 'behavior' : requests.some((r) => r.kind === 'point') ? 'intercepts' : 'features');
      out = copyCommon(q, { type, mode, function: toolFunctionSpec(functionIntent), analysisRequests: requests.length ? requests : undefined });
      break;
    }
    case 'graphAnalysis': {
      const functionSpec = functionSpecFromIntentQuestion(q);
      if (!functionSpec) {
        throw new Error(
          `V5 question ${index + 1} asks students to analyze a function graph but supplies no function. MathMaster will not invent y = x as a fallback.`,
        );
      }
      out = copyCommon(q, { type, functionSpec, analysisRequests: analysisRequestsFromActions(actions, q) });
      break;
    }
    case 'functionCharacteristics': {
      // Compiles to a RECIPE rather than to a stage list. The recipe owns which
      // steps exist and which answer keys can honestly be derived from the
      // table; naming them here would be a second copy of that, free to drift.
      //
      // `ask` is passed through when the author trims the flow — a warm-up that
      // only wants plot, classify and range says so — and left off otherwise so
      // the recipe's own default order applies.
      // The steps follow from what the author said the student must DO, which
      // is the whole point of intent authoring — but they are emitted in the
      // RECIPE's order, not the order the actions happened to be listed in.
      // Marking the intercepts before plotting the points would be nonsense.
      const wants = (...names) => names.some((name) => actions.includes(name));
      // Does it exist, where is it, what is it — then how the function behaves,
      // then the domain and range. Each existence step is emitted alongside the
      // feature it guards, because the recipe branches the locating and stating
      // steps on it: without the existence step they carry their own "there
      // isn't one" button instead, which asks the same thing in a worse place.
      const derivedAsk = [
        wants('plotRelation', 'constructGraph', 'completeTable') && 'plot',
        wants('classifyFunction') && 'model',
        wants('findXIntercepts', 'findZeros') && 'xInterceptExists',
        wants('findXIntercepts') && 'xIntercept',
        wants('findXIntercepts') && 'xInterceptValue',
        wants('findZeros') && 'zeros',
        wants('findYIntercept') && 'yInterceptExists',
        wants('findYIntercept') && 'yIntercept',
        wants('findYIntercept') && 'yInterceptValue',
        wants('findMaximum', 'findMinimum', 'findVertex') && 'extremeKind',
        wants('findMaximum', 'findMinimum', 'findVertex') && 'extremePoint',
        wants('findMaximum', 'findMinimum', 'findVertex') && 'extremeValue',
        wants('findAxisOfSymmetry') && 'axisOfSymmetry',
        wants('findAsymptote') && 'asymptote',
        wants('analyzeIncreasing', 'analyzeDecreasing') && 'behavior',
        wants('analyzeDomain', 'stateDomain') && 'domain',
        wants('analyzeRange', 'stateRange') && 'range',
      ].filter(Boolean);
      // An explicit `ask` still wins: naming the steps is the more specific
      // instruction, same as it is for a hand-written workflow.
      const ask = asArray(q.ask).filter(Boolean).length ? asArray(q.ask).filter(Boolean) : derivedAsk;
      out = copyCommon(q, {
        type,
        recipe: ask.length ? { name: 'functionCharacteristics', ask } : 'functionCharacteristics',
        pairs: q.pairs || q.relation || q.table,
        graph: graphFromIntent(q),
        functionFamily: q.functionFamily || q.family,
        // The curve the student reads has to be DRAWN, and the feature stages
        // draw from a model expression rather than from a spec. Derived here so
        // an author who describes the function structurally still gets a curve
        // — and it stays out of the prompt, which is the whole point: printing
        // "f(x) = 2^x" beside "what is its domain?" answers the question.
        correctEquation: q.correctEquation || q.equation || expressionFromSpec(q.function || q.functionSpec),
        extreme: q.extreme,
        xIntercepts: q.xIntercepts,
        yIntercept: q.yIntercept,
        axisOfSymmetry: q.axisOfSymmetry,
        asymptote: q.asymptote,
        behavior: q.behavior,
        behaviorChoices: q.behaviorChoices,
        // The step's question, when its choices are not the recipe's
        // intervals: "Exponential growth / Exponential decay" were offered
        // under "Where is this function increasing and where is it
        // decreasing?" (District DOL 1 review, 2026-11-06 walkthrough).
        behaviorPrompt: q.behaviorPrompt,
        familyChoices: q.familyChoices,
        functionSpec: functionSpecFromIntentQuestion(q),
        // DERIVED FROM THE FUNCTION WHEN THE AUTHOR DID NOT WRITE IT.
        //
        // The graph-analysis tool has always worked this answer out from the
        // spec rather than trusting an authored string, and this is the same
        // derivation, so a question that moves to the staged runtime keeps a
        // real answer key instead of quietly becoming teacher-reviewed. An
        // authored value still wins — it is the more specific instruction.
        correctDomain: q.correctDomain || derivedSetAnswers(q, 'domain'),
        correctRange: q.correctRange || derivedSetAnswers(q, 'range'),
        notation: q.notation,
      });
      break;
    }
    case 'stepAlgebra': {
  // solveStepByStep can be composed with constructInterval. Keep the
  // algebra workspace as the primary renderer, but preserve the
  // inequality and number-line contract instead of dropping it during
  // V5 intent compilation.
  const equation = q.equationModel || q.equation || q.inequalityText || q.inequality;
  const intervals = asArray(q.intervals?.length ? q.intervals : q.intervalNumberLine?.intervals)
    .filter(isObject);
  const wantsIntervalGraph = actions.includes('constructInterval');
  // "Rewrite to slope-intercept form" must land on the same objective model
  // every stepAlgebra question uses (src/algebraAstEngine.js `parseEquationInput`)
  // and must require the simplified final form, not just an isolated y — see
  // issue #297 acceptance criterion 1.
  const isRewriteToSlopeIntercept = q.mode === 'rewriteLinearForm' && q.targetForm !== 'factoredLinear';
  out = copyCommon(q, {
    type,
    equation,
    equationLatex: q.equationLatex,
    leftExpression: q.leftExpression,
    rightExpression: q.rightExpression,
    inequalityText: q.inequalityText || q.inequality,
    intervals: wantsIntervalGraph && intervals.length ? intervals : undefined,
    intervalNumberLine: wantsIntervalGraph && intervals.length
      ? {
          ...(isObject(q.intervalNumberLine) ? q.intervalNumberLine : {}),
          intervals,
        }
      : undefined,
    generator: q.generator,
    workspaceDifficulty: q.workspaceDifficulty,
    // The relation workspace is the one with "No solution" and "All real
    // numbers" conclusions. An author opens an equation there on purpose —
    // for a one-solution equation too, so the workspace never tells a student
    // which equations are the special cases. Copied only when it is asked for.
    // A radical equation the relation workspace verifies opens there BY DEFAULT
    // (radicalEquationIntent.js): solveStepByStep stays the one way to author it.
    // The flag is explicit on the compiled item, so nothing already assigned is
    // re-routed; an author's own `relationWorkspace: false` is honoured.
    relationWorkspace: q.relationWorkspace === true
      || (q.relationWorkspace == null && radicalEquationOpensRelationWorkspace(equation, q.solveFor || inferSingleEquationVariable(equation)))
      ? true
      : undefined,
    // Tools a lesson turns on for the relation workspace beyond its radical default
    // (a standalone quadratic lesson asks for ["factor", "zeroProduct"]).
    algebraTools: Array.isArray(q.algebraTools) && q.algebraTools.length ? q.algebraTools : undefined,
    solveFor: q.solveFor || inferSingleEquationVariable(equation),
    targetForm: isRewriteToSlopeIntercept ? 'slopeIntercept' : q.targetForm,
    requireSimplifiedFinalForm: isRewriteToSlopeIntercept ? true : q.requireSimplifiedFinalForm,
    objective: q.objective,
    // linearIntercepts keeps its conceptual zero-substitution authoring shape
    // (standard-form coefficients or equation text, feedback timing) — the
    // stepAlgebra runtime routes mode: "linearIntercepts" to the intercept
    // orchestrator instead of the plain balance workspace.
    mode: q.mode === 'linearIntercepts' ? 'linearIntercepts' : undefined,
    standard: q.mode === 'linearIntercepts' ? q.standard : undefined,
    equationText: q.mode === 'linearIntercepts' ? (q.equationText || q.equation) : undefined,
    feedbackTiming: q.mode === 'linearIntercepts' ? q.feedbackTiming : undefined,
  });
  break;
}
    case 'literal':
      out = copyCommon(q, { type, equation: q.equation, solveFor: q.solveFor, ...literalKey(q), ...literalFormula(q) });
      break;
    case 'system':
      out = copyCommon(q, { type, equations: q.equations, answer: answerOf(q), graph: normalizeStaticGraphPoints(q.graph), showGraph: q.showGraph });
      // A Question Family slot writes its own equations, and a systems
      // family builds its Systems Workspace version from this slot. The
      // slot's instructional choices travel with it — dropping them let
      // every student choose a method the author had set.
      if (isObject(q.questionFamily)) {
        ['method', 'requireVerification', 'askEfficiency'].forEach((key) => {
          if (q[key] != null) out[key] = q[key];
        });
      }
      break;
    case 'table': {
      const functionIntent = authoredFunctionIntent(q);
      out = copyCommon(q, {
        type,
        table: q.table,
        ...(functionIntent ? { functionSpec: coreFunctionSpec(functionIntent) } : {}),
      });
      break;
    }
    case 'orderedPair': {
      // A key written as text, '(2,3)', is stored as the [x, y] every reader
      // of the key expects (answerUtils.orderedPairKey). A key that is not a
      // pair is kept as written, so Pre-Flight can refuse it with a reason.
      const authored = answerOf(q) || q.point;
      out = copyCommon(q, { type, answer: orderedPairKey(authored) || authored, graph: normalizeStaticGraphPoints(q.graph) });
      break;
    }
    case 'multiAnswer': {
      const fields = q.answerFields || q.responses || q.response?.fields || [];
      const candidateGraphs = normalizeGraphChoices(q.candidateGraphs || q.graphs);
      out = copyCommon(q, {
        type,
        answerFields: orderDomainRangeResponseFields(fields.map(fieldFromIntent)),
        table: q.table,
        sequence: q.sequence,
        graph: graphFromIntent(q),
        candidateGraphs: candidateGraphs.length ? candidateGraphs : undefined,
        // Labelled graphs the prompt names in order, kept in that order (N38).
        candidateGraphsInOrder: candidateGraphs.length && q.candidateGraphsInOrder === true ? true : undefined,
        visual: q.visual,
        mathDisplay: q.mathDisplay,
        // Named matrices to show beside the fields (QuestionVisual).
        matrices: q.matrices,
        matrixLayout: q.matrixLayout,
        generator: q.generator,
      });
      break;
    }
    case 'relationshipModel':
      out = compileRelationshipModel(q, actions);
      break;
    case 'graphChoicePreview': {
      if (explicitWorkflowType) {
        const seenStageIds = new Set();
        authoredWorkflow.forEach((stage, stageIndex) => {
          const stageId = clean(stage.id);
          const stageKind = clean(stage.kind);
          if (!stageId || !stageKind) {
            throw new Error(`V5 question ${index + 1} explicit workflow stage ${stageIndex + 1} requires both id and kind.`);
          }
          if (seenStageIds.has(stageId)) {
            throw new Error(`V5 question ${index + 1} explicit workflow has duplicate stage id "${stageId}".`);
          }
          seenStageIds.add(stageId);
          if (stageKind === 'multipleChoice') {
            const choices = asArray(stage.choices).filter(isObject);
            if (choices.length < 2) {
              throw new Error(`V5 question ${index + 1} multiple-choice stage "${stageId}" requires at least two choices.`);
            }
            const choiceIds = choices.map((choice) => clean(choice.id)).filter(Boolean);
            if (choiceIds.length !== choices.length || new Set(choiceIds).size !== choiceIds.length) {
              throw new Error(`V5 question ${index + 1} multiple-choice stage "${stageId}" requires unique non-empty choice ids.`);
            }
            const answerId = clean(q.grading?.[stageId]);
            if (!answerId || !choiceIds.includes(answerId)) {
              throw new Error(`V5 question ${index + 1} multiple-choice stage "${stageId}" must have a grading key that matches one supplied choice id.`);
            }
          }
        });
        // Every grading key must name a stage that exists. The per-stage checks
        // above look outward from each stage and so never see a key that
        // belongs to no stage — a renamed or mistyped stage id leaves its
        // answer behind, and the stage it was meant for is then graded by
        // nothing at all. Silent, and only visible as students losing marks on
        // a question that looks correct.
        if (isObject(q.grading)) {
          const stageIds = new Set(authoredWorkflow.map((stage) => clean(stage.id)).filter(Boolean));
          const orphaned = Object.keys(q.grading).filter((key) => !stageIds.has(clean(key)));
          if (orphaned.length) {
            throw new Error(`V5 question ${index + 1} grades stages that do not exist: ${orphaned.join(', ')}. Check for a renamed or mistyped stage id.`);
          }
        }
        out = copyCommon(q, {
          type,
          workflow: authoredWorkflow.map((stage) => ({ ...stage })),
          grading: isObject(q.grading) ? { ...q.grading } : q.grading,
        });
        repairs.push(`preserved explicit V5 question ${index + 1} graph-choice workflow`);
        break;
      }
      const window = graphFromIntent(q) || {};
      const spec = q.function || q.functionSpec;
      const model = spec ? expressionFromSpec(spec) : null;
      const choices = asArray(q.choices || q.options).map((choice, index) => (isObject(choice)
        ? { id: clean(choice.id) || `c${index + 1}`, label: clean(choice.label ?? choice.text ?? choice.value) }
        : { id: `c${index + 1}`, label: String(choice) }));
      const answer = clean(q.answer ?? q.correctChoice);
      const keyed = choices.find((choice) => choice.id === answer || choice.label === answer);
      out = copyCommon(q, {
        type,
        workflow: [{
          id: 'choice',
          kind: 'multipleChoice',
          prompt: q.choicePrompt || q.prompt,
          choices,
          previewOnGraph: {
            graph: { ...window, ...(model ? { model } : {}) },
          },
        }],
        grading: keyed ? { choice: keyed.id } : undefined,
      });
      break;
    }
    case 'figureMatch': {
      /*
       * Compiles to a WORKFLOW with one matching stage.
       *
       * The author gives each figure an `id` and the category it belongs to,
       * and never a name: `figureMatch` labels them Figure 1..N itself so a
       * name cannot hint at the answer. That is why the answer key is built
       * here from `figure.category` rather than being written separately —
       * there is no other handle on a figure to key against.
       */
      const window = graphFromIntent(q) || {};
      const figures = asArray(q.figures).filter(isObject).map((figure, index) => {
        const id = clean(figure.id) || `k${index + 1}`;
        const spec = figure.function || figure.functionSpec;
        const model = spec ? expressionFromSpec(spec) : null;
        const points = asArray(figure.points || figure.pairs);
        return {
          id,
          category: clean(figure.category || figure.answer),
          item: {
            id,
            ...(clean(figure.math) ? { math: figure.math } : {}),
            ...(clean(figure.text) ? { text: figure.text } : {}),
            ...(model || points.length
              ? { graph: { ...(isObject(figure.graph) ? figure.graph : window), ...(model ? { model } : {}), ...(points.length ? { points } : {}) } }
              : {}),
          },
        };
      });
      const categories = asArray(q.categories).map((category, index) => (isObject(category)
        ? { id: clean(category.id) || `c${index + 1}`, label: clean(category.label) || clean(category.id) }
        : { id: normalizeToken(category) || `c${index + 1}`, label: String(category) }));
      const match = {};
      figures.forEach((figure) => { if (figure.category) match[figure.id] = figure.category; });
      out = copyCommon(q, {
        type,
        workflow: [{
          id: 'sort',
          kind: 'figureMatch',
          prompt: q.matchPrompt || q.prompt,
          items: figures.map((figure) => figure.item),
          categories,
        }],
        grading: Object.keys(match).length ? { sort: { match } } : undefined,
      });
      break;
    }
    case 'graphScenarioMatch':
      out = copyCommon(q, { type, scenarios: q.scenarios || asArray(q.stories).map((story, i) => isObject(story) ? { id: story.id || `s${i + 1}`, title: story.title, description: story.description || story.text || story.prompt } : { id: `s${i + 1}`, description: story }), graphs: normalizeGraphChoices(q.graphs || q.candidateGraphs), correctMatches: q.correctMatches || q.matches });
      break;
    case 'graphComparison':
      out = copyCommon(q, { type, graphs: normalizeGraphChoices(q.graphs || q.candidateGraphs), fields: (q.fields || q.comparisonFields || q.responses || []).map(fieldFromIntent) });
      break;
    case 'graphStory': {
      const functionIntent = authoredFunctionIntent(q);
      out = copyCommon(q, {
        type,
        graph: graphFromIntent(q),
        ...(functionIntent ? { functionSpec: coreFunctionSpec(functionIntent) } : {}),
        minimumScenarioCharacters: q.minimumScenarioCharacters,
        minimumExplanationCharacters: q.minimumExplanationCharacters,
      });
      break;
    }
    case 'contextInterpretation': {
      const target = isObject(q.target)
        ? q.target
        : Array.isArray(q.point)
          ? { kind: q.pointKind || 'arbitraryPoint', coordinates: q.point, ...(q.targetLabel ? { label: q.targetLabel } : {}) }
          : undefined;
      out = copyCommon(q, {
        type,
        scenario: q.scenario || q.context,
        quantityChoices: q.quantityChoices || q.quantities,
        quantities: isObject(q.quantities) ? q.quantities : undefined,
        target,
        responseMode: q.responseMode,
        requireQuantities: q.requireQuantities,
        requireUnits: q.requireUnits,
        requireValues: q.requireValues,
        applyResponseToGraph: q.applyResponseToGraph,
        requiredConcepts: q.requiredConcepts,
        sampleAnswer: q.sampleAnswer,
        graph: graphFromIntent(q),
        point: q.point,
        showGraph: q.showGraph,
      });
      break;
    }
    case 'relationMapping': {
      const rawFields = q.answerFields || q.responses || q.response?.fields || [];
      const answerFields = asArray(rawFields).map(fieldFromIntent);
      const ask = q.ask || [...new Set([
        actions.includes('buildMapping') && 'mapping',
        // When a relation is plotted from supplied ordered pairs, keep the
        // mapping-diagram spiral unless the author explicitly opts out.
        actions.includes('plotRelation') && q.includeMappingSpiral !== false && 'mapping',
        actions.includes('plotRelation') && 'plot',
        actions.some((action) => ['stateDomain','analyzeDomain'].includes(action)) && 'domain',
        actions.some((action) => ['stateRange','analyzeRange'].includes(action)) && 'range',
        actions.includes('classifyFunction') && !answerFields.length && 'isFunction',
      ].filter(Boolean))];
      out = copyCommon(q, {
        type,
        pairs: q.pairs || q.relation,
        ask,
        answerFields,
        plotEntryMode: q.plotEntryMode || 'manual',
        plotSnapStep: q.plotSnapStep,
      });
      break;
    }
    case 'modelingLab': {
      // Through the public normalizer, not raw.
      //
      // A raw labDefinition carries `evaluation` — the objective expression and
      // the target value the student is supposed to discover. Copying it
      // verbatim put the answer into the compiled authoring package, which is
      // the artifact the teacher UI shows and hands back to an AI.
      // normalizeLabDefinition drops it unless includeEvaluation is asked for,
      // and the private evaluation is rebuilt where grading actually needs it.
      const authoredLab = q.labDefinition || q.lab || q.modeling;
      let labDefinition = authoredLab;
      try {
        if (authoredLab) labDefinition = normalizeLabDefinition(authoredLab);
      } catch {
        // Leave the authored object in place so the modelingLab validator can
        // report what is wrong with it instead of the compile throwing here.
        labDefinition = authoredLab;
      }
      out = copyCommon(q, { type, labDefinition });
      break;
    }
    case 'dataModelingLab': {
      const data = q.data || {};
      out = copyCommon(q, { type, mode: q.mode || (actions.includes('fitDataModel') ? 'lineFit' : actions.includes('predictFromModel') ? 'prediction' : 'full'), points: q.points || data.points, predictionX: q.predictionX ?? data.predictionX, predictionTolerance: q.predictionTolerance ?? data.predictionTolerance });
      copyAxisLabels(q, out);
      Object.assign(out, dataModelMarking(q, out.points, index));
      // Whether the study supports a causal claim: both graders key the
      // association question on it, and an import dropped it, so an imported
      // item could never accept "causation" (TL09). Copied only when authored,
      // as a real boolean: the browser reads it as truthy and Path as === true,
      // so an authored "true" string would otherwise grade two ways.
      const causationSupported = q.causationSupported ?? data.causationSupported;
      if (causationSupported !== undefined) out.causationSupported = causationSupported === true || String(causationSupported).trim().toLowerCase() === 'true';
      break;
    }
    case 'regressionCalculator': {
      const data = q.data || {};
      const requestedSourceMode = clean(q.sourceMode || q.sourcePresentation).toLowerCase();
      const sourceMode = requestedSourceMode === 'scatterplot'
        || (!requestedSourceMode && actions.includes('readGraph'))
        ? 'scatterplot'
        : 'data';
      out = copyCommon(q, {
        type,
        sourceData: normalizePointListForStorage(q.sourceData || q.points || data.points),
        sourceMode,
        sourceGraphBounds: q.sourceGraphBounds || (sourceMode === 'scatterplot' ? q.graphBounds : undefined),
        requireInterpretation: q.requireInterpretation !== false,
      });
      break;
    }
    case 'inverseCompositionLab':
      out = copyCommon(q, { type, mode: q.mode || (actions.includes('composeFunctions') ? 'composition' : 'inverse'), f: toolFunctionSpec(q.f || q.function || q.inverse?.function), g: q.g ? toolFunctionSpec(q.g) : undefined, x: q.x, inverseBranch: q.inverseBranch });
      break;
    case 'systemsWorkspace': {
      // #359: if no explicit mode is authored, algebraic solve intent
      // (solveSystem, not graphSystem) must default to "algebraic" — never
      // the graph-only "linear" default, which would show the graph
      // workspace's own demo system instead of the authored equations. A
      // pure three-plane exploration (connectRepresentations +
      // spatialModel.kind:"threePlanes", with no solve intent) defaults to
      // the "spatial" mode instead.
      const hasThreePlaneSpatialModel = isObject(q.spatialModel) && clean(q.spatialModel.kind).toLowerCase() === 'threeplanes';
      const mode = q.mode
        || (actions.includes('solveInequalitySystem') ? 'inequalities'
          : actions.includes('rowReduce') ? 'matrix'
            : q.linearQuadratic ? 'linearQuadratic'
              : (actions.includes('solveSystem') && !actions.includes('graphSystem')) ? 'algebraic'
                : (hasThreePlaneSpatialModel && actions.includes('connectRepresentations')) ? 'spatial'
                  : 'linear');
      out = copyCommon(q, {
        type,
        mode,
        system: q.system,
        inequalities: q.inequalities,
        matrix: q.matrix,
        linearQuadratic: q.linearQuadratic,
        equations: q.equations,
        variables: q.variables,
        method: q.method,
        requireVerification: q.requireVerification,
        askEfficiency: q.askEfficiency,
      });
      // PR 303's student-build inequality workflow (authored source form ->
      // interactive rewrite -> hidden canonical grading constraints) and its
      // companion viewport/reasoning/modeling config. Each is copied only
      // when the author actually supplied it, so the compiler never
      // manufactures a default that could fabricate or expose an answer.
      // `sourceConstraints` (student-facing) and `expectedConstraints`
      // (hidden grading canon) must stay separate objects all the way
      // through — never collapse one into the other here.
      [
        'sourceConstraints', 'expectedConstraints', 'studentBuild', 'reasoning',
        'testPoint', 'allowStudentTestPoint', 'askClassification', 'askVertices',
        'modeling', 'graph', 'spatialModel',
        // Graph mode's opt-in construct form: the student graphs each line
        // from two points before reading the system (`interaction`), each
        // equation shown as the question writes it (`equationLabels`), on the
        // plane's plotting grid (`snapStep`).
        'interaction', 'equationLabels', 'snapStep',
      ].forEach((key) => {
        if (q[key] != null) out[key] = q[key];
      });
      systemMarking(q, out, index);
      // A plane-exploration question can also ask for a written
      // interpretation (#359) — the answerFields grader must survive
      // alongside the spatial model, normalized the same way every other
      // destination normalizes them.
      {
        const rawFields = q.answerFields || q.responses || q.response?.fields;
        if (Array.isArray(rawFields) && rawFields.length) out.answerFields = asArray(rawFields).map(fieldFromIntent);
      }
      break;
    }
    case 'parabolaGeometryLab': {
      const p = q.parabola || {};
      out = copyCommon(q, { type, mode: q.mode || (p.focus || q.focus ? 'fromGeometry' : 'features'), h: q.h ?? p.h, k: q.k ?? p.k, p: q.p ?? p.p, orientation: q.orientation || p.orientation, focus: q.focus || p.focus, directrix: q.directrix || p.directrix });
      // The equidistance view measures from `point` (or the parabola point at
      // `offset`). Dropping them graded a prompt that names P at the lab's
      // default sampled point instead. Copied only when authored.
      {
        const point = q.point ?? p.point;
        const offset = q.offset ?? p.offset;
        if (point != null) out.point = point;
        if (offset != null) out.offset = offset;
      }
      break;
    }
    case 'polynomialWorkshop': {
      const p = q.polynomial || {};
      // Two synthetic-division views share the action. Dividing Polynomials'
      // (ax + b) writes its dividend and divisor as text; the Remainder and
      // Factor Theorems' (x − r, with `ask` follow-ups: P(r), the quotient, is
      // it a factor) writes coefficient arrays, or a candidate root.
      const authoredPolynomial = q.polynomial || {};
      const writtenAsText = (value) => typeof value === 'string' && value.trim() !== '';
      const syntheticView = writtenAsText(q.dividend ?? authoredPolynomial.dividend) || writtenAsText(q.divisor ?? authoredPolynomial.divisor) ? 'syntheticDivision' : 'synthetic';
      const mode = q.mode || (actions.includes('longDivision') ? 'longDivision' : actions.includes('syntheticDivision') ? syntheticView : actions.includes('dividePolynomial') ? 'division' : actions.includes('multiplyPolynomials') ? 'multiplyArea' : actions.includes('addSubtractPolynomials') ? 'addSubtract' : 'factorQuadratic');
      out = copyCommon(q, { type, mode, coefficients: q.coefficients || p.coefficients, leftBinomial: q.leftBinomial || p.leftBinomial, rightBinomial: q.rightBinomial || p.rightBinomial, dividend: q.dividend || p.dividend, divisor: q.divisor || p.divisor, roots: q.roots || p.roots, denominatorRoots: q.denominatorRoots || p.denominatorRoots });
      // The factorZero, graphConnection and rationalFeatures views also read
      // these. Dropping them graded the question with the workshop's defaults
      // — a different problem from the prompt. Copied only when authored.
      {
        const numeratorRoots = q.numeratorRoots || p.numeratorRoots;
        if (numeratorRoots) out.numeratorRoots = numeratorRoots;
        ['candidateRoot', 'targetValue', 'leadingCoefficient', 'targetRoot', 'ask'].forEach((key) => {
          const value = q[key] ?? p[key];
          if (value != null) out[key] = value;
        });
        // The area model of any size and add & subtract read polynomials
        // written as text (polynomialMath.mjs areaModelKey / addSubtractKey);
        // long and synthetic division read `dividend` and `divisor` as text,
        // copied above with the coefficient lists the division view reads.
        ['leftFactor', 'rightFactor', 'operation', 'firstPolynomial', 'secondPolynomial'].forEach((key) => {
          const value = q[key] ?? p[key];
          if (value != null) out[key] = value;
        });
      }
      break;
    }
    case 'signSolutionAnalyzer': {
      const s = q.signChart || q.inequalityModel || {};
      const denominatorFactors = q.denominatorFactors || s.denominatorFactors;
      // With no authored mode, denominator factors make the chart rational —
      // the analyzer's own resolution (declarations/signSolutionAnalyzer.mjs).
      // A 'polynomial' default here made the tool and grader ignore the
      // denominator: (x − 2)/(x + 3) ≥ 0 was graded as x − 2 ≥ 0.
      out = copyCommon(q, { type, mode: q.mode || s.mode || (actions.includes('solveRadicalEquation') ? 'radicalSolve' : denominatorFactors?.length ? 'rational' : 'polynomial'), factors: q.factors || s.factors, denominatorFactors, relation: q.relation || s.relation, candidates: q.candidates || s.candidates, radicalEquation: q.radicalEquation || s.radicalEquation });
      // The analyzer reads `numeratorFactors` ahead of `factors`, and the
      // router above sends a question to it on numeratorFactors alone;
      // dropping them graded the default numerator (x + 2)(x − 3) instead.
      {
        const numeratorFactors = q.numeratorFactors || s.numeratorFactors;
        if (numeratorFactors) out.numeratorFactors = numeratorFactors;
      }
      break;
    }
    case 'sequenceExplorer': {
      let mode = q.mode;
      if (!mode) {
        mode = actions.includes('findMissingTerm')
          ? 'missingTerm'
          : actions.includes('partialSum')
            ? 'partialSum'
            : actions.includes('compareSequences')
              ? 'compare'
              : actions.includes('buildSequenceTable') || actions.includes('plotSequence')
                ? 'fullBridge'
                : actions.includes('writeRecursive') || actions.includes('writeExplicit')
                  ? 'ruleBridge'
                  : 'analyze';
      }
      out = copyCommon(q, {
        type,
        mode,
        sequence: canonicalSequenceChange(q.sequence, q.kind || 'arithmetic'),
        targetN: q.targetN,
        displayCount: q.displayCount,
        missingIndex: q.missingIndex,
        sumN: q.sumN,
        left: canonicalSequenceChange(q.left, 'arithmetic'),
        right: canonicalSequenceChange(q.right, 'geometric'),
        compareN: q.compareN,
        leftLabel: q.leftLabel,
        rightLabel: q.rightLabel,
        plotSnapStep: q.plotSnapStep,
        // How the terms are written on the screen: "a_n" (the default) or
        // "f(n)", as the district's DOL writes them. A label only (TL39).
        notation: q.notation,
      });
      break;
    }
    case 'complexPlaneLab': {
      const c = q.complex || {};
      out = copyCommon(q, { type, mode: q.mode || c.mode || (actions.includes('complexOperations') ? 'operations' : 'features'), z: q.z || c.z, w: q.w || c.w, operation: q.operation || c.operation, exponent: q.exponent ?? c.exponent, quarterTurns: q.quarterTurns ?? c.quarterTurns, quadratic: q.quadratic || c.quadratic });
      break;
    }
    case 'exponentialLogBridge': {
      const e = q.exponentialLog || q.logarithm || {};
      out = copyCommon(q, { type, mode: q.mode || e.mode || (actions.includes('solveLogarithmic') ? 'solveLogarithmic' : actions.includes('solveExponential') ? 'solveExponential' : 'equivalentForms'), base: q.base ?? e.base, exponent: q.exponent ?? e.exponent, equation: q.equation || e.equation, function: q.function ? exponentialLogFunctionSpec(q.function) : e.function, x: q.x ?? e.x, y: q.y ?? e.y });
      flatExponential(q, e, out, index);
      break;
    }
    case 'transformationsLab': {
      const t = q.transformation || {};
      const transformationFunction = q.function
        ? { ...q.function, type: q.function.type || q.function.family }
        : t.function;
      if (isObject(transformationFunction)) refuseOtherForms(transformationFunction, { readsB: true });
      out = copyCommon(q, {
        type,
        mode: q.mode || t.mode || 'identify',
        family: q.family || t.family || q.function?.family || q.function?.type,
        function: transformationFunction,
        target: q.target || t.target,
        parentPoint: q.parentPoint || t.parentPoint,
        sourcePoints: normalizePointListForStorage(q.sourcePoints || t.sourcePoints),
        sourceLabel: q.sourceLabel || t.sourceLabel,
        graphBounds: q.graphBounds || t.graphBounds,
        snapStep: q.snapStep ?? t.snapStep,
        initial: q.initial || t.initial,
        // A point map that keeps the transformed graph off its figure (CT04).
        showTransformedGraph: (q.showTransformedGraph ?? t.showTransformedGraph) === false ? false : undefined,
      });
      break;
    }
    case 'representationMatch': {
      const r = q.representations || {};
      asArray(q.sets || r.sets).forEach((set) => { if (isObject(set?.graphSpec)) refuseOtherForms(set.graphSpec); });
      out = copyCommon(q, { type, mode: q.mode || r.mode || (actions.includes('findRepresentationMismatch') ? 'findMismatch' : 'completeSet'), task: q.task || r.task, targetId: q.targetId || r.targetId, sets: q.sets || r.sets, mixedSet: q.mixedSet || r.mixedSet, cardKinds: q.cardKinds || r.cardKinds, groupNoun: q.groupNoun || r.groupNoun, mismatchSetId: q.mismatchSetId || r.mismatchSetId, correctionOptions: q.correctionOptions || r.correctionOptions, correctionAnswerId: q.correctionAnswerId || r.correctionAnswerId, function: q.function ? toolFunctionSpec(q.function) : r.function, rows: q.rows || r.rows, graphBounds: q.graphBounds || r.graphBounds });
      auditTolerance(q, r, out, index);
      break;
    }
    case 'openSortBoard': {
      const board = q.sortBoard || {};
      const controlled = actions.includes('sortIntoCategories') || q.mode === 'controlled' || board.mode === 'controlled';
      out = copyCommon(q, {
        type,
        mode: controlled ? 'controlled' : (q.mode || board.mode),
        items: q.items || board.items,
        categories: q.categories || board.categories,
        validSchemes: q.validSchemes || board.validSchemes,
        minGroups: q.minGroups ?? board.minGroups,
        maxGroups: q.maxGroups ?? board.maxGroups,
        // A fixed-category sort asks for a reason per category only when the
        // author says so (F-SORT-NO-REASON); unauthored, it never did.
        requireRationale: controlled ? (q.requireRationale ?? board.requireRationale) === true : (q.requireRationale ?? board.requireRationale),
        requireGroupNames: controlled ? false : (q.requireGroupNames ?? board.requireGroupNames),
        rationaleMinLength: q.rationaleMinLength ?? board.rationaleMinLength,
        hints: q.hints || board.hints,
      });
      break;
    }
    case 'linearTableWorkbench': {
      out = copyCommon(q, {
        type,
        mode: q.mode || 'constantRate',
        rows: q.rows,
        requiredComparisons: q.requiredComparisons,
        ...(isObject(q.repair) ? { repair: q.repair } : {}),
      });
      copyAxisLabels(q, out);
      break;
    }
    case 'matrixLab': {
      out = copyCommon(q, {
        type,
        mode: q.mode || matrixLabModeFor(actions) || 'operate',
        matrices: q.matrices,
        matrix: q.matrix,
        targets: q.targets,
        askDimensions: q.askDimensions,
        operation: q.operation,
        left: q.left,
        right: q.right,
        askDefined: q.askDefined,
        fillResult: q.fillResult,
        showExpansion: q.showExpansion,
        judgeInverse: q.judgeInverse,
        resultName: q.resultName,
        equations: q.equations,
        variables: q.variables,
        startFrom: q.startFrom,
        buildEquation: q.buildEquation,
        askInverse: q.askInverse,
        variableMeanings: q.variableMeanings,
        showEquations: q.showEquations,
        technology: q.technology,
        justifySingular: q.justifySingular,
        decisionWeight: q.decisionWeight,
      });
      // A singular system asks why it has no solution or infinitely many
      // unless its author turned that off (the owner, 2026-10-23, C2-61).
      // Decided here, where the question is created, so a published question
      // keeps the grading it was published with (matrixLabModel.mjs).
      if (out.justifySingular == null && asksSingularReasonByDefault(out)) out.justifySingular = true;
      break;
    }
    case 'radicalWorkshop': {
      const radical = isObject(q.radical) ? q.radical : {};
      const power = isObject(q.rationalExponent) ? q.rationalExponent : {};
      out = copyCommon(q, {
        type,
        mode: q.mode || radicalWorkshopModeFor(actions) || 'simplify',
        index: q.index ?? radical.index,
        coefficient: q.coefficient ?? radical.coefficient ?? power.coefficient,
        radicand: q.radicand ?? radical.radicand,
        assumePositive: q.assumePositive ?? radical.assumePositive,
        factorStep: q.factorStep ?? radical.factorStep,
        base: q.base ?? radical.base ?? power.base,
        power: q.power ?? radical.power,
        powerPlacement: q.powerPlacement ?? radical.powerPlacement,
        reduceExponent: q.reduceExponent ?? radical.reduceExponent,
        numerator: q.numerator ?? power.numerator,
        denominator: q.denominator ?? power.denominator,
        radicalForm: q.radicalForm ?? power.radicalForm,
      });
      Object.keys(out).forEach((key) => out[key] === undefined && delete out[key]);
      break;
    }
    case 'responseFormats': {
      const mode = ['multiselect', 'inlineChoice', 'tileBoxes', 'matchTable'].includes(q.mode) ? q.mode : (responseFormatModeFor(actions) || 'multiselect');
      out = copyCommon(q, {
        type,
        mode,
        presentation: q.presentation,
        partialCredit: q.partialCredit,
        shuffleOptions: q.shuffleOptions,
        ...(mode === 'multiselect' ? {
          options: q.options,
          correctChoices: q.correctChoices,
          // How many to select is public ("Select TWO"): written here so the
          // student's copy keeps it after the answer-key split moves
          // correctChoices off (responseFormatsModel.mjs, carriesKey).
          selectCount: q.selectCount ?? (Array.isArray(q.correctChoices) ? q.correctChoices.length : undefined),
        } : {}),
        ...(mode === 'inlineChoice' ? {
          sentences: q.sentences ?? q.sentence,
          dropdowns: q.dropdowns,
        } : {}),
        ...(mode === 'tileBoxes' ? {
          tiles: q.tiles,
          reuseTiles: q.reuseTiles,
          lines: q.lines ?? q.template ?? q.sentences ?? q.sentence,
          boxes: q.boxes,
          acceptedPlacements: q.acceptedPlacements,
        } : {}),
        ...(mode === 'matchTable' ? {
          rowHeader: q.rowHeader,
          columns: q.columns,
          rows: q.rows,
        } : {}),
      });
      Object.keys(out).forEach((key) => out[key] === undefined && delete out[key]);
      break;
    }
    case 'expressionMeaning': {
      out = copyCommon(q, {
        type,
        expressions: q.expressions,
        choiceBanks: q.choiceBanks,
      });
      break;
    }
    case 'representationBridge': {
      const domain = q.domain ?? q.source?.domain;
      const snapStep = q.snapStep ?? q.source?.snapStep;
      out = copyCommon(q, {
        type,
        mode: q.mode || 'linear',
        source: q.source,
        context: q.context || q.source?.context,
        requiredStages: q.requiredStages,
        requiredComparisons: q.requiredComparisons,
        requiredCards: q.requiredCards,
        graphBounds: q.graphBounds,
        feedbackTiming: q.feedbackTiming,
        // The Multiple Representations board's interaction contract: the
        // unchanged "worksheet" board, or "process", where key facts are
        // established with a process before they are reused. Carried as
        // authored; the tool schema refuses an unknown mode or method.
        ...(q.interactionMode != null ? { interactionMode: q.interactionMode } : {}),
        ...(q.process != null ? { process: q.process } : {}),
        ...(domain != null ? { domain } : {}),
        ...(snapStep != null ? { snapStep } : {}),
        ...(q.tolerance != null ? { tolerance: q.tolerance } : {}),
      });
      copyAxisLabels(q, out);
      break;
    }
    case 'constraintFunctionBuilder': {
      const builder = q.builder || {};
      out = copyCommon(q, {
        type,
        constraints: normalizeConstraintBuilderConstraints(q, q.constraints || builder.constraints),
        allowedFamilies: q.allowedFamilies || builder.allowedFamilies,
        initialModel: q.initialModel || builder.initialModel,
        graph: normalizeStaticGraphPoints(q.graph || builder.graph),
        hints: q.hints || builder.hints,
      });
      break;
    }
    case 'graphing2': {
      const l = q.lineIntent || q.line || {};
      let mode = q.mode || l.mode;
      if (!mode) mode = q.givenPoints || l.givenPoints ? 'throughPoints' : q.point || l.point ? 'pointSlope' : q.standardForm || l.standard ? 'standardForm' : q.orientation || l.orientation ? 'verticalHorizontal' : 'slopeIntercept';
      // Only what was written. A question whose family draws the line names
      // neither m nor b, and `{ m: undefined, b: undefined }` passed review and
      // then could not be saved (Firestore refuses an undefined value).
      const writtenLine = Object.fromEntries(Object.entries({ m: q.m ?? l.m, b: q.b ?? l.b }).filter(([, value]) => value != null));
      out = copyCommon(q, { type, mode, line: q.line || (mode === 'slopeIntercept' && Object.keys(writtenLine).length ? writtenLine : undefined), factored: q.factored || l.factored, givenPoints: q.givenPoints || l.givenPoints, point: q.point || l.point, slope: q.slope ?? l.slope, standard: q.standardForm || l.standard, orientation: q.orientation || l.orientation, value: q.value ?? l.value, constructionPolicy: q.constructionPolicy || l.constructionPolicy, graphBounds: q.graphBounds || l.graphBounds, snapStep: q.snapStep ?? l.snapStep, tolerance: q.tolerance ?? l.tolerance, referenceLine: q.referenceLine || l.referenceLine, lineReadout: q.lineReadout ?? l.lineReadout });
      break;
    }
    case 'stepAlgebra2':
      out = copyCommon(q, { type, equation: q.equationModel || q.equation, equationLatex: q.equationLatex, leftExpression: q.leftExpression, rightExpression: q.rightExpression, mode: q.mode, targetForm: q.targetForm, workspaceDifficulty: q.workspaceDifficulty });
      break;
    default:
      if ((globalThis.__CALCULATOR_TECHNIQUES__ ?? CALCULATOR_TECHNIQUES) && type === 'calculatorTechnique') {
        out = copyCommon(q, { type, toolId: type, calculatorTechnique: q.calculatorTechnique });
        break;
      }
      if ((globalThis.__PLANE_SPACE__ ?? PLANE_SPACE) && type === 'planeSpace') {
        // The block's own words replace the question's, which were written for the form it has with the switch
        // off: a hint about choosing an option, or a review of the right option, says nothing true here.
        const planes = q.planeSpace;
        const ownWords = Object.fromEntries(['example', 'scaffold', 'solutionReview', 'attemptFeedback', 'misconceptions', 'supportHints', 'hints', 'hint', 'translations', 'guidedNotes', 'guidedSteps', 'directionSteps', 'representSolution', 'solutionRepresentations', 'representationAsk', 'showEquation', 'figure'].map((key) => [key, planes[key]]));
        out = copyCommon({ ...q, ...ownWords, prompt: planes.prompt || q.prompt }, { type, toolId: type, mode: planes.activity, goal: planes.goal, startPlanes: planes.startPlanes, throughPoint: planes.throughPoint, system: planes.system });
        break;
      }
      throw new Error(`V5 question ${index + 1} selected unsupported destination ${type}.`);
  }
  Object.keys(out).forEach((key) => out[key] === undefined && delete out[key]);
  stampWorkflowProvenance(out, q);
  repairs.push(`compiled V5 question ${index + 1} intent → ${out.type}`);
  return out;
};

export const compileAuthoringIntentV5 = (input = {}) => {
  if (!isObject(input)) throw new Error('MathMaster Assignment V5 must be a JSON object.');
  if (Number(input.schemaVersion) !== 5) {
    throw new Error('Only schemaVersion 5 is accepted. V4 and earlier assignments are intentionally unsupported.');
  }
  if (!Array.isArray(input.sections) || input.sections.length === 0) {
    throw new Error('Assignment V5 requires a non-empty sections array. Legacy activities/questions containers are not accepted.');
  }

  const scope = validateInstructionalScopeV5(input);
  if (scope.errors.length) {
    throw new Error(`Instructional scope check failed:\n- ${scope.errors.join('\n- ')}`);
  }

  // Learning supports are judged as the author wrote them, in the author's own
  // positions and names (responses[], not the compiled answerFields), before
  // anything is compiled. An assignment with none of the fields passes.
  const supports = validateLessonSupportsV5(input);
  if (supports.errors.length) {
    throw new Error(`Assignment V5 validation failed:\n- ${supports.errors.join('\n- ')}`);
  }
  // A Step Algebra replay is played by the tool's own engine, so a script
  // that does not reach its answer is refused here, before it can be saved
  // (WE-C; stepAlgebraReplay.js). No replay, no check.
  // …and a checkpoint is checked by its tool's engine, so one that tool
  // cannot read is refused too (SP-4; checkpointSource.js).
  const replayErrors = [...stepAlgebraReplayErrors(input), ...radicalReplayErrors(input), ...checkpointSourceErrors(input)];
  if (replayErrors.length) {
    throw new Error(`Assignment V5 validation failed:\n- ${replayErrors.join('\n- ')}`);
  }

  const repairs = [];
  const decisions = [];
  const compileWarnings = [];
  const assignment = { ...(input.assignment || {}) };

  const compileQuestions = (questions = [], role = null, sectionId = null, sectionTitle = null) => asArray(questions).map((question, index) => {
    const source = isObject(question)
      ? {
          ...question,
          activityRole: question.activityRole || role || 'classwork',
          sectionId: question.sectionId || sectionId || undefined,
          sectionTitle: question.sectionTitle || sectionTitle || undefined,
          courseId: question.courseId || assignment.courseId || undefined,
        }
      : question;
    const compiled = compileOne(source, index, repairs);
    const interactionSafe = normalizeQuestionInteractionContracts(compiled);
    assertFamilyTemplateCompiled(source, interactionSafe, index);
    compileWarnings.push(...exponentialLogFunctionWarnings(interactionSafe, `${sectionTitle || sectionId || 'Section'} question ${index + 1}`));
    decisions.push({
      index,
      sectionId,
      sectionRole: role,
      type: interactionSafe.type,
      actions: normalizeActions(source),
    });
    return interactionSafe;
  });

  const sections = input.sections.map((section, sectionIndex) => {
    const role = clean(section?.role).toLowerCase() || 'classwork';
    const id = clean(section?.id) || `section-${sectionIndex + 1}`;
    const title = clean(section?.title) || ({
      warmup: 'Warm-Up',
      classwork: 'Classwork',
      practice: 'Practice',
      dol: 'DOL',
      quiz: 'Quiz',
      test: 'Test',
    }[role] || 'Activity');
    return {
      ...section,
      id,
      role,
      title,
      questions: compileQuestions(section?.questions || [], role, id, title),
    };
  });

  const packageOut = normalizeAssignmentV5({
    ...input,
    schemaVersion: 5,
    assignment,
    sections,
  });

  delete packageOut.authoringIntent;
  delete packageOut.activities;
  delete packageOut.questions;
  delete packageOut.classroom;
  delete packageOut.lessonResources;

  const validation = validateAssignmentV5(packageOut);
  // Every learning-support field reaches the compiled assignment unchanged,
  // or the compile is refused: a destination that keeps no answer parts would
  // otherwise drop a part's followThrough or checkpoint without a word.
  validation.errors.push(...lessonSupportsPassThroughErrors(input, packageOut));
  if (validation.errors.length) {
    throw new Error(`Assignment V5 validation failed:\n- ${validation.errors.join('\n- ')}`);
  }
  repairs.unshift('compiled Assignment V5 mathematical intent into canonical V5 renderer contracts');

  return {
    package: packageOut,
    repairs,
    decisions,
    warnings: [...validation.warnings, ...compileWarnings],
  };
};

export const AUTHORING_INTENT_V5_ACTIONS = Object.freeze([
  'solveEquation','solveStepByStep','fractionAnswer','chooseNumberLine','constructInterval','writeInterval','readGraph','constructGraph',
  'investigateFunction','analyzeDomain','analyzeRange','analyzeIncreasing','analyzeDecreasing','analyzeConstant','analyzePositive','analyzeNegative',
  'findVertex','findXIntercepts','findYIntercept','findMaximum','findMinimum','solveLiteral','solveSystem','graphSystem','solveInequalitySystem','rowReduce',
  'completeTable','stateOrderedPair','multipleResponses','identifyQuantities','configureAxes','writeEquation','classifyContinuity','matchGraphsToStories','compareGraphs',
  'writeGraphStory','interpretPointInContext','buildMapping','plotRelation','classifyFunction','analyzeSequence','findSequenceTerm','findMissingTerm',
  'writeRecursive','writeExplicit','compareSequences','partialSum','buildSequenceTable','plotSequence','connectRepresentations','findRepresentationMismatch','sortIntoOwnGroups','sortIntoCategories','buildFunctionFromConstraints','analyzeData','fitDataModel','predictFromModel','calculateCorrelation',
  'findInverse','composeFunctions','analyzeParabolaGeometry','factorPolynomial','dividePolynomial','longDivision','syntheticDivision','multiplyPolynomials','addSubtractPolynomials','solveInequality','solveRadicalEquation','complexOperations','analyzeComplex',
  'exponentialLogBridge','solveExponential','solveLogarithmic','analyzeTransformations','constructLine','modelingLab',
  'proveConstantRate','interpretExpressionMeaning','connectLinearRepresentations',
  'locateMatrixElements','operateOnMatrices','writeMatrixEquation','solveMatrixEquation','completeSingularSystem',
  'simplifyRadical','radicalToExponent','exponentToRadical',
  'selectMultiple','chooseFromDropdown','placeTiles','matchTableGrid',
]);
