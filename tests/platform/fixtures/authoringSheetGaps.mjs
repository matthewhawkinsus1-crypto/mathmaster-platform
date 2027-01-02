/*
 * WHAT THE AI'S INSTRUCTIONS DO NOT SAY TODAY.
 *
 * Measured on 2026-12-22 by tests/platform/authoringSheetAlarms.test.mjs, which compares this page with the code both ways:
 * a new gap fails the build, and so does a gap that was closed and left here. So these lists can only get shorter by saying
 * the thing, and only get longer by someone writing down why. "The sheet" is what buildAuthoringContract returns
 * (src/platform/contract/authoringContract.js). The plan: docs/plans/2026-12-22-built-in-ai-design.md, part A.
 *
 *   TO_SAY       the AI should be told, and is not. Slices A3 and A4 of the plan close these.
 *   NOT_FOR_AI   left out on purpose, with the reason.
 */

/** Names the compiler takes that the sheet's list of actions leaves out. TO_SAY is without the cards (AUTHORING_CARDS off): the cards say them all. */
export const ACTIONS_NOT_LISTED = Object.freeze({
  TO_SAY: ['findAsymptote', 'findAxisOfSymmetry', 'findZeros', 'matchFigures', 'readTable', 'stateDomain', 'stateRange'],
  NOT_FOR_AI: {
    analyzeGraph: 'It names no feature, so it asks the student nothing. The author names the feature, such as findVertex.',
    stepAlgebra2: 'A tool, not something a student does. The action is solveStepByStep.',
  },
});

/** Actions the sheet names in its list and nowhere else, without the cards: no field, no example. With the cards there is none. */
export const ACTIONS_ONLY_LISTED = Object.freeze([
  'addSubtractPolynomials', 'analyzeComplex', 'analyzeConstant', 'analyzeData', 'analyzeDecreasing', 'analyzeDomain',
  'analyzeIncreasing', 'analyzeNegative', 'analyzeParabolaGeometry', 'analyzePositive', 'analyzeRange', 'analyzeSequence',
  'analyzeTransformations', 'buildSequenceTable', 'calculateCorrelation', 'chooseNumberLine', 'classifyFunction',
  'compareGraphs', 'compareSequences', 'complexOperations', 'composeFunctions', 'configureAxes', 'connectLinearRepresentations',
  'connectRepresentations', 'constructLine', 'dividePolynomial', 'exponentialLogBridge', 'factorPolynomial', 'findInverse',
  'findMissingTerm', 'findRepresentationMismatch', 'findSequenceTerm', 'findXIntercepts', 'fitDataModel', 'fractionAnswer',
  'graphSystem', 'interpretExpressionMeaning', 'interpretPointInContext', 'investigateFunction', 'longDivision',
  'matchGraphsToStories', 'modelingLab', 'multiplyPolynomials', 'operateOnFunctions', 'partialSum', 'plotSequence', 'predictFromModel',
  'proveConstantRate', 'rowReduce', 'solveExponential', 'solveInequality', 'solveInequalitySystem', 'solveLiteral',
  'solveLogarithmic', 'solveRadicalEquation', 'solveSystem', 'sortIntoCategories', 'sortIntoOwnGroups', 'stateOrderedPair',
  'writeExplicit', 'writeGraphStory', 'writeInterval', 'writeRecursive',
]);

/** Question fields the compiler carries to the student that the sheet never names. */
export const FIELDS_NOT_NAMED = Object.freeze({
  TO_SAY: ['attemptFeedback', 'directionSteps', 'guidedNotes', 'misconceptions', 'referenceSheet', 'representSolution', 'representationAsk', 'showEquation', 'solutionRepresentations', 'solutionReview'],
  NOT_FOR_AI: {
    assessmentItemFormat: 'Exam questions come from MathMaster\'s own checked bank.',
    ccmrAuthenticLanguage: 'Exam questions come from MathMaster\'s own checked bank.',
    ccmrChallengeTier: 'Exam questions come from MathMaster\'s own checked bank.',
    ccmrFamilyRole: 'Exam questions come from MathMaster\'s own checked bank.',
    ccmrSource: 'Exam questions come from MathMaster\'s own checked bank.',
    calculatorPolicy: 'The course\'s rule and the teacher decide.',
    examCalculatorMode: 'The exam\'s own rule decides.',
    evidenceWeight: 'How much a question counts as evidence is MathMaster\'s to decide.',
    familyId: 'Set by the Question Family the question names.',
    familyVersion: 'Set by the Question Family the question names.',
    guidedSteps: 'Read when guidedNotes.steps is missing, which is the name to use.',
    purpose: 'MathMaster sets it from the assignment. The author names activityRole.',
    supportHints: 'Read together with hints, which is the name to use.',
  },
});

/** Tools a student can meet that no action leads to. */
export const TOOLS_NOT_REACHED = Object.freeze({
  TO_SAY: [],
  NOT_FOR_AI: { solutionReview2: 'Shows the worked solution after the answer. It is not a question.' },
});

/** Names of things, in the sheet's own sentences, that the product uses nowhere. */
export const NAMES_NOT_IN_THE_PRODUCT = Object.freeze({
  TO_SAY: ['Guided Notes'], // The screens say Tips.
  NOT_FOR_AI: {
    'Question Families': 'The plural of Question Family, which the product does use.',
    'Standard Assignment': 'Plain words for an ordinary assignment, at the start of a sentence.',
  },
});

/** Section roles the "Valid roles" sentence leaves out. */
export const ROLES_NOT_LISTED = Object.freeze(['corrections', 'review']);

/** Courses with no calculator whose sheet does not say so. */
export const COURSES_NOT_TOLD_NO_CALCULATOR = Object.freeze(['grade6', 'grade7']);
