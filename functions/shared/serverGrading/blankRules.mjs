/*
 * WHAT EACH TOOL'S WORK HOLDS BEFORE THE STUDENT ENTERS ANYTHING.
 *
 * One rule for each tool, read by blankWork.mjs, which says what the parts of
 * a rule mean. Every tool needs one: an empty response never spends a try, and
 * only the tool knows which of its fields it fills. A new tool without one
 * fails tests/platform/blankSubmitSpendsNoTry.test.mjs.
 *
 * Here and not in the declarations, because those load with the student and
 * teacher Homes, and a rule is needed only once a question is open.
 */
import { ANY_ENTRY, workIsBlank } from './blankWork.mjs';
import { resolveToolMode } from './toolGraderDefinition.mjs';
import { planeSpaceBlankRule } from './declarations/planeSpace.mjs';

// Solved one equation at a time, a row the question prints as "z = 3" is
// already filled in when the workspace opens.
const statedValues = (question, mode, work) => (work.method === 'byEquation' ? {
  values: Object.fromEntries((question.equations || []).flatMap((equation) => {
    const stated = /^\s*([a-z])\s*=\s*(-?\d+(?:\.\d+)?)\s*$/i.exec(typeof equation === 'string' ? equation : '');
    return stated ? [[stated[1], Number(stated[2])]] : [];
  })),
} : null);

// A check prints each equation's right side; the left side is typed.
const printedRightSides = (verification) => (verification && typeof verification === 'object' ? Object.fromEntries(
  Object.entries(verification).map(([equation, sides]) => [equation, { right: sides?.right }]),
) : null);
// A rewrite opens on the inequality the question prints. The solver spaces it
// its own way ("2 x - y < 4"), so only the symbols are compared.
const inequalitySymbols = (text) => text.replace(/\s+/g, '').replace(/−/g, '-').replace(/≤|=</g, '<=').replace(/≥|=>/g, '>=');
const printedInequalities = (question, work) => {
  const printed = question.sourceConstraints || question.inequalities;
  if (!Array.isArray(printed) || !Array.isArray(work.rewrite)) return null;
  return work.rewrite.map((row, index) => (typeof printed[index] === 'string' && typeof row?.relation === 'string'
    && inequalitySymbols(row.relation) === inequalitySymbols(printed[index]) ? row : null));
};
/*
 * The values the parameter boxes open with (transformationsMath.mjs
 * startingValues; the blank-submit test holds the two together). A match
 * graph nobody touched is no answer — unless the target is that very graph,
 * when leaving it alone is the right answer.
 */
const PARENT = Object.freeze({ a: 1, b: 1, h: 0, k: 0 });
const openingParameters = (question, mode) => {
  if (mode !== 'match' && mode !== 'identify') return null;
  const opening = Object.fromEntries(Object.entries(PARENT)
    .map(([key, value]) => [key, question.initial?.[key] ?? (mode === 'identify' ? '' : value)]));
  const target = question.target || {};
  const alreadyThere = mode === 'match' && question.target
    && Object.entries(PARENT).every(([key, value]) => Number(opening[key]) === Number(target[key] ?? value));
  return alreadyThere ? null : opening;
};
// Where the camera stands and which stage is closed, not what was drawn.
const GRAPH_WORKSPACE = {
  ignore: ['pointsLocked', 'pointsGradedAsPlaced', 'sketchLocked', 'sketchView', 'inverseSketchLocked', 'inverseSketchView'],
};

export const BLANK_RULES = Object.freeze({
  // Every key of these tools' work is the student's.
  complexPlaneLab: ANY_ENTRY,
  contextInterpretation: ANY_ENTRY,
  exponentialLogBridge: ANY_ENTRY,
  functionInvestigation2: ANY_ENTRY,
  functionOperationsLab: ANY_ENTRY,
  graphStory: ANY_ENTRY,
  graphing: ANY_ENTRY,
  graphing2: ANY_ENTRY,
  intervalNumberLine: ANY_ENTRY,
  linearTableWorkbench: ANY_ENTRY,
  parabolaGeometryLab: ANY_ENTRY,
  radicalWorkshop: ANY_ENTRY,
  relationshipModel: ANY_ENTRY,
  responseFormats: ANY_ENTRY,
  sequenceExplorer: ANY_ENTRY,
  solutionReview2: ANY_ENTRY,
  // Choosing that nothing qualifies is an answer: `noneSelected` and
  // `noRealSolution` say so.
  signSolutionAnalyzer: ANY_ENTRY,

  // What the calculator did. The typed answer is the answer.
  calculatorTechnique: { ignore: ['techniqueRecord'] },
  // The builder opens on a model of its own; `hasEdited` turns true with the
  // student's first choice.
  constraintFunctionBuilder: { ignore: ['model', 'equation'] },
  // The prediction's x opens filled in, and the flag only says the judgments
  // opened unanswered. The steppers' starting line needs the regression, so the
  // grader recognizes that one (`untouched`) and the lab holds its button.
  dataModelingLab: { ignore: ['predictionX', 'choicesOpenUnanswered'] },
  // Each entry names its authored expression.
  expressionMeaning: { ignore: ['id'] },
  graphComparison: { ignore: ['fieldId'] },
  graphScenarioMatch: { ignore: ['scenarioId'] },
  // The same workspace under each of its question types.
  graphWorkspace: GRAPH_WORKSPACE,
  functionGraph: GRAPH_WORKSPACE,
  functionInvestigation: GRAPH_WORKSPACE,
  graphAnalysis: GRAPH_WORKSPACE,
  inverseCompositionLab: {
    // The sample input the lab picks.
    ignore: ['x'],
    // Before the first step the equation is still the given one.
    opening: (question, mode, work) => (work.steps === 0 ? work : null),
  },
  // Each entry names its element or system; a calculator press is no answer.
  matrixLab: {
    ignore: ['id', 'usedTechnology'],
    // Cells an author filled in to be repaired.
    opening: (question) => ({ A: question.startFrom?.A, B: question.startFrom?.B }),
  },
  // A group's id and name are there before any card is placed in it.
  openSortBoard: { ignore: ['id', 'name'] },
  // The flag only says the choices opened unanswered.
  polynomialWorkshop: { ignore: ['choicesOpenUnanswered'] },
  // The log of what was tried; the table and the regression are the work.
  regressionCalculator: { ignore: ['processEvidence'] },
  // The id of each field the question asks for; its `value` is the student's.
  relationMapping: { ignore: ['id'] },
  // The process log's own version and binding.
  representationBridge: { ignore: ['v', 'bind', 'id'] },
  // A placement names its card; the slot is the choice.
  representationMatch: { ignore: ['cardId'] },
  // Before the first step the equation is still the given one. Submitted like
  // that, a rewrite the student never began earned 75%.
  stepAlgebra2: { ignore: [], opening: (question, mode, work) => (Array.isArray(work.steps) && !work.steps.length ? work : null) },
  // A route, a check whose right sides are printed, an inequality still as the
  // question prints it, and counts of presses are no answer; the values,
  // points and choices beside them are.
  systemsWorkspace: {
    ignore: [
      'id', 'dimension', 'method', 'visible', 'outcomesWithheld', 'modelingSent', 'technologyUsed',
      'boundaryAttempts', 'styleAttempts', 'shadeAttempts',
    ],
    opening: (question, mode, work) => ({
      ...statedValues(question, mode, work),
      verification: printedRightSides(work.verification),
      rewrite: printedInequalities(question, work),
    }),
  },
  transformationsLab: { ignore: [], opening: openingParameters },
  // The planes as the question opened them, or no moves. A browser build with
  // the Plane Space switch off drops this line; the server always holds it.
  ...(globalThis.__PLANE_SPACE__ !== false ? { planeSpace: planeSpaceBlankRule() } : null),
});

/**
 * Whether this tool's work holds nothing the student entered. A tool with no
 * rule is never called blank: refusing real work is the worse mistake.
 */
export const toolWorkIsBlank = (toolId, declaration, question = {}, work = null) => Boolean(BLANK_RULES[toolId]) && workIsBlank({
  rule: BLANK_RULES[toolId],
  question,
  mode: resolveToolMode(declaration, question),
  work,
});
