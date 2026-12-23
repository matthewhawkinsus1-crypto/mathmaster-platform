/*
 * STEP ALGEBRA STEP CREDIT, DERIVED FROM THE STEP ITSELF.
 *
 * Every committed balance move, rewrite, cancellation, distribution, relation
 * step and intercept check earns step credit (attemptPolicy.mjs
 * recordQuestionStep / calculateStepPartialCredit, at most 90% before the
 * question is finished). The workspaces used to report that credit as a
 * finished verdict — { productive, accepted, earned, possible } — and the
 * server could only bound it (submissionIngestion.mjs
 * sanitizeClientAttemptRecord). A forged step envelope could therefore earn up
 * to 90% on any Step Algebra question without doing the work.
 *
 * Now each step travels with its RAW WORK (`stepWork`, normalized and bounded
 * by ../submissionEnvelope.mjs normalizeStepWork): the state before and after,
 * the operation, the support level — never a verdict. This module is the ONE
 * definition of what a step earns:
 *
 *   - the workspaces build the stepGrade they report to the browser's attempt
 *     policy with the builders below (equationMoveStepGrade,
 *     equationRewriteStepGrade, relationStepGrade, interceptStepGrade), from
 *     the move the engine computed;
 *   - the server (verifyStepAlgebraStep) recomputes that move from the raw
 *     work with the SAME engine (../algebra/algebraAstEngine.mjs
 *     applyBalancedOperation, ../algebra/algebraSupportLevels.mjs
 *     evaluateMove, the relation workspace's validateRelationTransition, the
 *     intercept check) and builds the stepGrade with the same builders.
 *
 * So an honest step produces the same stepGrade on both sides, field for
 * field, and recordQuestionStep turns it into the same record.
 *
 * WHAT THE SERVER CHECKS, beyond recomputing the credit:
 *
 *   continuity  `before` is a state this variant has legitimately been in:
 *               the authoritative question's own equation or relation (for a
 *               Question Family instance, the instance rebuilt from its
 *               validated pin — the caller passes it), the first step a
 *               prefill-first-step support applies to it, the record's latest
 *               state, or the `after` of an accepted step already recorded
 *               for this variant (Undo and Reset return to any of those).
 *               States are identified as calculateStepPartialCredit
 *               identifies them (compactStepStateKey of the LaTeX).
 *   validity    `after` is what the step produces from `before`: a balanced
 *               move's sides are equivalent to the move the engine applied;
 *               a rewrite changes a side into an equivalent one; a relation
 *               step passes validateRelationTransition, the workspace's own
 *               gate; an intercept check matches the line's intercept.
 *   offered     a relation step only Raise both sides to a power, Factor or
 *               Zero-product property makes comes from a tool the item offers
 *               (relationToolsOffered): the workspace shows no other.
 *
 * A step that fails either earns nothing: it is recorded as an
 * `unverified-step` (accepted: false, earned 0, possible 0, no denominator,
 * no state change). The attempt it spends is still spent: a rejected move
 * and an inefficient move at support levels 3-4 cost an attempt in the
 * browser, and spending an attempt can only cost the sender.
 *
 * A step whose states are plain algebra but beyond the server's complexity
 * budget — or whose checks would compose them into an expression beyond it —
 * is not judged at all: it is declined and keeps the sanitized path a step
 * without step work takes (see `beyondBudget` and the composed budget below).
 *
 * Student text is data: every expression is screened as plain algebra inside
 * a complexity budget sized from the authoritative question
 * (stepAlgebraEquivalence.mjs isSafeStudentExpression) before any engine sees
 * it.
 *
 * Pure: the algebra engine, the relation foundation, the intercept math and
 * the light grading support. Never a registry tool grader.
 */
import {
  applyBalancedOperation,
  describeOperation,
  equationToLatex,
  expressionsEquivalent,
  getSuggestedMove,
  latexToExpression,
  parseOperationOperand,
} from '../algebra/algebraAstEngine.mjs';
import { evaluateMove, resolveEquationAfterMove, resolveSupportLevel } from '../algebra/algebraSupportLevels.mjs';
import { parse } from '../algebra/safeMath.mjs';
import { compactStepStateKey, normalizeQuestionRecord } from '../attemptPolicy.mjs';
import { normalizeStepWork, STEP_WORK_LIMITS, STEP_WORK_VERSION } from '../submissionEnvelope.mjs';
import {
  RADICAL_ALGEBRA_TOOLS,
  relationStateToLatex,
  relationStateToText,
  validateRelationTransition,
} from '../toolMath/algebra-relations/algebraRelationFoundation.mjs';
import {
  formatStandardEquation,
  interceptSubEquationQuestion,
  resolveStandardCoefficients,
  substitutionEquationText,
} from '../toolMath/stepAlgebra2/linearInterceptsMath.mjs';
import { serverResponseGradingSupport } from './gradingSupport.mjs';
import { keptProgress, relationMoveIsProductive, stepProgress } from './stepProgress.mjs';
import { radicalGradingContext } from './stepAlgebraRadicalGrading.mjs';
import {
  IDENTITY,
  compareIdentically,
  expressionComplexity,
  isSafeStudentExpression,
  studentExpressionBudget,
} from './stepAlgebraEquivalence.mjs';
import {
  STEP_ALGEBRA_MODES,
  checkLinearIntercept,
  literalWorkspaceQuestion,
  relationStateFromWork,
  stepAlgebraWorkspaceMode,
  workspacePristineEquation,
  workspacePristineRelation,
} from './stepAlgebraWorkspaceGrading.mjs';

export { STEP_WORK_VERSION, normalizeStepWork };

const text = (value) => String(value ?? '');
const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

// --- The step actions and what they cost --------------------------------------------

export const STEP_ACTIONS = Object.freeze({
  // A committed balanced operation (StepByStepAlgebraCore commitMove).
  BALANCED_MOVE: 'balanced-move',
  // A valid but inefficient move, reported before it was committed, by
  // workspaces built before decision D1, when it cost an attempt at levels 3
  // and 4. The workspace no longer sends it (the committed BALANCED_MOVE
  // records that the move was not efficient); a queued one is still read.
  INEFFICIENT_MOVE: 'inefficient-move',
  // A cancellation on the wrong side or a wrong simplification of a pending
  // move (strikeSide, checkSimplifications): a slip, recorded, never charged.
  REJECTED_MOVE: 'rejected-move',
  // A side rewritten into an equivalent form: Rewrite / Simplify, combine like
  // terms, one-term rewrite, distribution, cancellation, structure tools.
  REWRITE: 'rewrite',
  // A committed relation step (MultiRelationAlgebraCore persistStep).
  RELATION_STEP: 'relation-step',
  // A correct intercept check (LinearInterceptsOrchestrator).
  INTERCEPT_CHECK: 'intercept-check',
});

/**
 * Does this action spend an attempt? No step does (decision D1,
 * docs/qa/student-experience-pass-3.md): a valid move is never charged however
 * long the route, and a wrong-side cancellation tap or a wrong intermediate
 * simplification is a slip, not a submitted answer. A try is spent only when
 * the student submits the solved equation (recordQuestionAttempt). The
 * workspace and the server both ask here, so a step queued by an older
 * workspace that still charged is not charged again when the server records it.
 */
export const stepActionCountsAttempt = () => false;

/** The rewrite tools of the equation workspace, by the step kind each reports. */
export const EQUATION_REWRITE_KINDS = Object.freeze([
  'student-rewrite', 'combine-like-terms', 'inline-term-rewrite', 'distribution', 'student-cancellation',
  // algebraStructureTools.js: Factor, Split fraction, Cancel factors,
  // Simplify arithmetic, Arrange terms.
  'factor', 'split-fraction', 'reduce-fraction', 'simplify-arithmetic', 'arrange-terms',
]);

/** The relation workspace's step kinds (MultiRelationAlgebraCore, RelationStructureTools). */
export const RELATION_STEP_KINDS = Object.freeze([
  'relation-step', 'multi-branch-relation-step', 'student-relation-direction', 'student-rewrite',
  'student-cancellation', 'absolute-value-split', 'square-root', 'solution-claim', 'complete-square',
  'distribution', 'combine-like-terms',
  // The radical-equation and quadratic tools (algebraRelationFoundation.mjs).
  'radical-raise', 'factor', 'zero-product',
]);

/*
 * THE RADICAL / QUADRATIC TOOLS A RELATION ITEM OFFERS.
 *
 * Raise both sides to a power, Factor and Zero-product property are opt-in
 * (algebraRelationFoundation.mjs RADICAL_ALGEBRA_TOOLS): every one on a radical
 * equation the lesson verifies, and otherwise only those the item names in
 * `algebraTools` (a standalone quadratic lesson asks for ["factor",
 * "zeroProduct"]). One rule, two readers: the workspace draws a button for
 * exactly these (src/relationRadicalToolsModel.js relationToolsFor), and the
 * replay below refuses a step whose transition only a tool the item does not
 * offer can make, however valid its mathematics.
 */
export const relationToolsOffered = (question, pristine) => {
  const declared = new Set((Array.isArray(question?.algebraTools) ? question.algebraTools : []).map(String));
  if (radicalGradingContext(pristine)) RADICAL_ALGEBRA_TOOLS.forEach((tool) => declared.add(tool.id));
  return RADICAL_ALGEBRA_TOOLS.filter((tool) => declared.has(tool.id));
};

/** The tool that makes each of these transitions (validateRelationTransition kind -> tool id). */
export const RELATION_TOOL_TRANSITIONS = Object.freeze({ radicalRaise: 'raisePower', factor: 'factor', zeroProduct: 'zeroProduct' });

export const UNVERIFIED_STEP_KIND = 'unverified-step';

// --- What a step earns: the one definition -------------------------------------------

/** The planned step denominators the workspaces have always used. */
export const equationExpectedStepPoints = (question = {}) => Number(question?.expectedStepPoints || 6);
export const relationExpectedStepPoints = (question = {}) => Number(question?.expectedStepPoints || 8);
export const INTERCEPT_EXPECTED_STEP_POINTS = 2;

/**
 * A balanced move's credit. Committed: 2 when the move was the helpful one
 * (efficient), 1 when it was merely valid. An inefficient move reported
 * uncommitted (an older workspace's INEFFICIENT_MOVE) is 1 of 2; a rejected
 * cancellation or simplification earns 0 of 1 and is not accepted.
 */
export const balancedMoveCredit = (action, verdict) => {
  if (action === STEP_ACTIONS.REJECTED_MOVE) return { accepted: false, earned: 0, possible: 1 };
  if (action === STEP_ACTIONS.INEFFICIENT_MOVE) return { accepted: true, earned: 1, possible: 2 };
  return { accepted: true, earned: verdict.efficient ? 2 : verdict.valid ? 1 : 0, possible: 2 };
};

/**
 * The stepGrade a balanced move reports. `before` is the equation the move was
 * made on and `after` the equation it committed (the same equation for an
 * uncommitted inefficient or rejected move).
 */
export const equationMoveStepGrade = ({ action, move, supportLevel, before, after = before, question = {} }) => {
  const credit = balancedMoveCredit(action, evaluateMove(move, supportLevel));
  return {
    kind: credit.accepted ? 'balanced-operation' : 'rejected-operation',
    label: describeOperation(move.operation, move.operandExpression),
    supportLevel,
    productive: move.productive,
    accepted: credit.accepted,
    earned: credit.earned,
    possible: credit.possible,
    equationBefore: equationToLatex(before),
    equationAfter: credit.accepted ? equationToLatex(after) : equationToLatex(before),
    expectedTotalPoints: equationExpectedStepPoints(question),
  };
};

/*
 * A step's display label, bounded exactly as its raw work bounds it
 * (normalizeStepWork). A label the workspace writes (a distribution names its
 * factor and group) is display text only; bounding it here, on both sides,
 * keeps the label the server records equal to the browser's. Every realistic
 * label is far shorter than the bound and is unchanged.
 */
export const boundedStepLabel = (label) => (typeof label === 'string' ? label.slice(0, STEP_WORK_LIMITS.maxLabelLength) : label);

/** A rewrite of one or both sides: always productive, 1 of 1. */
export const equationRewriteStepGrade = ({ kind, label, supportLevel, before, after, question = {} }) => ({
  kind,
  label: boundedStepLabel(label),
  supportLevel,
  productive: true,
  accepted: true,
  earned: 1,
  possible: 1,
  equationBefore: equationToLatex(before),
  equationAfter: equationToLatex(after),
  expectedTotalPoints: equationExpectedStepPoints(question),
});

/** A step that is correct but gets no closer to a solution: accepted, and earns nothing. */
const withProgress = (stepGrade, earns) => (earns ? stepGrade : { ...stepGrade, productive: false, earned: 0 });
/** The mark a step leaves on the state it saves (stepProgress.mjs). */
const markState = (statePatch, mark) => ({ ...statePatch, algebraState: { ...statePatch.algebraState, ...mark } });

/**
 * A committed equation step's grade and saved state, with the progress it
 * made: `payload` is { stepGrade, statePatch } from the builders here and
 * `start` the equation the question opens on. The workspace and the server
 * both finish a step with this.
 */
export const equationStepWithProgress = ({ stepGrade, statePatch }, { record, move = null, before, after, start }) => {
  if (stepGrade.accepted === false) return { stepGrade, statePatch };
  const expressions = (state) => [state.left, state.right];
  const { earns, progress } = stepProgress({
    record,
    kind: move ? 'move' : 'rewrite',
    before: expressions(before),
    after: expressions(after),
    startKey: equationKey(start),
    productive: move?.productive === true,
  });
  // A move the engine calls unproductive already pays nothing
  // (calculateStepPartialCredit); its record keeps saying it was valid.
  const unproductive = move !== null && stepGrade.productive === false;
  return { stepGrade: withProgress(stepGrade, earns || unproductive), statePatch: markState(statePatch, { progress }) };
};

/** The same for a committed relation step, from its validation context. */
export const relationStepWithProgress = ({ stepGrade, statePatch }, { record, transition = { kind: 'equivalentRewrite' }, before, after, start }) => {
  const expressions = (state) => (state?.branches || []).flatMap((branch) => branch.expressions || []);
  const kind = { balancedOperation: 'move', equivalentRewrite: 'rewrite', factor: 'factor' }[transition.kind] || 'structure';
  const { earns, progress } = stepProgress({
    record,
    kind,
    before: expressions(before),
    after: expressions(after),
    startKey: relationKey(start),
    productive: kind === 'move' && relationMoveIsProductive({ before, transition }),
  });
  return { stepGrade: withProgress(stepGrade, earns), statePatch: markState(statePatch, { progress }) };
};

/** What an accepted equation step saves: the equation the student now sees. */
export const equationStatePatch = ({ equation, supportLevel, stepNumber }) => ({
  algebraState: { equation, supportLevel, stepNumber },
  questionDetails: `Current equation: $${equationToLatex(equation)}$`,
});

export const rejectedMoveStatePatch = (move) => ({
  questionDetails: `Rejected move: ${describeOperation(move.operation, move.operandExpression)}`,
});

/** A committed relation step: always productive, 1 of 1. */
export const relationStepGrade = ({ kind = 'relation-step', label, before, after, question = {} }) => ({
  kind,
  label: boundedStepLabel(label),
  productive: true,
  accepted: true,
  earned: 1,
  possible: 1,
  equationBefore: relationStateToLatex(before),
  equationAfter: relationStateToLatex(after),
  expectedTotalPoints: relationExpectedStepPoints(question),
});

export const relationStatePatch = (after) => ({
  algebraState: { relationState: after },
  questionDetails: `Current relation: ${relationStateToText(after)}`,
});

export const interceptStepLabel = (intercept) => (intercept === 'x' ? 'x-intercept' : 'y-intercept');

/** A correct intercept check: 1 of 1, on a two-point rubric. */
export const interceptStepGrade = ({ standard, intercept, point }) => ({
  kind: 'linear-intercept',
  label: `Found the ${interceptStepLabel(intercept)}`,
  productive: true,
  accepted: true,
  earned: 1,
  possible: 1,
  equationBefore: formatStandardEquation(standard),
  equationAfter: `${interceptStepLabel(intercept)} = ${point}`,
  expectedTotalPoints: INTERCEPT_EXPECTED_STEP_POINTS,
});

// --- The raw work each workspace reports ----------------------------------------------

const sides = (equation) => ({ left: text(equation?.left), right: text(equation?.right) });

const relationWork = (state) => ({
  special: state?.special === 'noSolution' || state?.special === 'allReals' ? state.special : null,
  connective: state?.connective ?? null,
  branches: (Array.isArray(state?.branches) ? state.branches : []).map((branch) => ({
    expressions: Array.isArray(branch?.expressions) ? branch.expressions.map(text) : [],
    relations: Array.isArray(branch?.relations) ? branch.relations.map(text) : [],
  })),
});

/**
 * An equation step's raw work. `move` is the engine's move (applyBalancedOperation)
 * for a balanced, inefficient or rejected move; its operand travels as the
 * engine's own operand expression (parseOperationOperand reads it back to the
 * same expression) and, for an additive move, where the student wrote it.
 */
export const equationStepWork = ({
  action,
  before,
  after = null,
  move = null,
  kind = null,
  label = null,
  supportLevel = null,
  zeroVariable = null,
}) => normalizeStepWork({
  version: STEP_WORK_VERSION,
  surface: 'equation',
  action,
  ...(kind ? { kind } : {}),
  ...(label ? { label } : {}),
  before: sides(before),
  ...(after ? { after: sides(after) } : {}),
  ...(move ? {
    operation: {
      operation: move.operation,
      operand: text(move.operandExpression),
      placementBySide: ['add', 'subtract'].includes(move.operation) && isObject(move.placementBySide)
        ? move.placementBySide
        : null,
    },
  } : {}),
  ...(supportLevel != null ? { supportLevel } : {}),
  ...(zeroVariable ? { zeroVariable } : {}),
});

/** A relation step's raw work, with the validation context the workspace checked it with. */
export const relationStepWork = ({ kind = 'relation-step', label = '', before, after, transition = null }) => normalizeStepWork({
  version: STEP_WORK_VERSION,
  surface: 'relation',
  action: STEP_ACTIONS.RELATION_STEP,
  kind,
  label,
  before: relationWork(before),
  after: relationWork(after),
  ...(transition ? { transition } : {}),
});

/** An intercept check's raw work: which intercept, and the pair as typed. */
export const interceptStepWork = ({ intercept, point }) => normalizeStepWork({
  version: STEP_WORK_VERSION,
  surface: 'intercept',
  action: STEP_ACTIONS.INTERCEPT_CHECK,
  intercept,
  point: text(point),
});

// --- States the workspaces derive -----------------------------------------------------

/**
 * The prefill-first-step support: the engine's suggested first balanced move,
 * applied at Guided level with its cancellations done. Null when there is no
 * suggestion. StepByStepAlgebraCore applies exactly this; the server accepts
 * its result as a starting point.
 */
export const prefilledFirstStep = (equation) => {
  try {
    const suggestion = getSuggestedMove(equation);
    if (!suggestion) return null;
    const move = applyBalancedOperation({ equationState: equation, operation: suggestion.operation, operand: String(suggestion.operand) });
    return { suggestion, equation: resolveEquationAfterMove(move, 1, move.requiredCancellationSides || []) };
  } catch {
    return null;
  }
};

/*
 * The one-variable equation the intercept orchestrator hands to the equation
 * workspace once a 0 is substituted, and the question it opens it with, live
 * in ../toolMath/stepAlgebra2/linearInterceptsMath.mjs (light, so a tool that
 * embeds the same substitution — the Multiple Representations board's Process
 * Mode — opens exactly this equation without loading the step verifier).
 */
export { interceptSubEquationQuestion, substitutionEquationText };

// --- Server verification ------------------------------------------------------------

/** The surfaces whose steps the server credits: every Step Algebra workspace. */
export const STEP_CREDIT_SURFACES = Object.freeze(['stepAlgebra', 'algebra', 'literalWorkspace']);

/**
 * Which workspace the AUTHORITATIVE question opens and the question it opens
 * it with — the same decision the final-answer grader makes
 * (stepAlgebraWorkspaceGrading.mjs). Not supported for a question the server
 * does not hold as delivered (generated, variant pool, adaptive band, family
 * template) or that is not a Step Algebra surface.
 */
export const stepCreditContext = (question) => {
  const support = serverResponseGradingSupport(question);
  if (!support.supported) return { supported: false, reason: support.reason || 'unsupported-question' };
  if (!STEP_CREDIT_SURFACES.includes(support.surfaceId)) {
    return { supported: false, reason: `not-step-algebra:${support.surfaceId || 'unknown'}` };
  }
  let workspaceQuestion = question;
  const literal = support.surfaceId === 'literalWorkspace';
  if (literal) {
    const built = literalWorkspaceQuestion(question);
    if (!built.question) return { supported: false, reason: 'literal-workspace-unavailable' };
    workspaceQuestion = built.question;
  }
  return {
    supported: true,
    reason: null,
    surfaceId: support.surfaceId,
    mode: stepAlgebraWorkspaceMode(workspaceQuestion, { literal }),
    question: workspaceQuestion,
  };
};

/*
 * The step budget: the final-answer budget (sized from the authoritative
 * equation), with more room for nesting and size — a state the student keeps
 * "as written" after several moves nests one level per move — but the SAME
 * chain limits, which are what bound the simplifier's cost.
 */
const stepBudget = (...authored) => {
  const budget = studentExpressionBudget(...authored);
  return Object.freeze({ ...budget, nodes: Math.max(budget.nodes, 300), depth: Math.max(budget.depth, 40) });
};

const safe = (expression, budget) => typeof expression === 'string' && isSafeStudentExpression(expression, budget);

/*
 * BEYOND THE SERVER'S BUDGET IS NOT "WRONG".
 *
 * The budget bounds what the server hands the simplifier, whose cost grows
 * steeply with the length of a sum or product chain. An honest student can
 * outgrow it: eight additive moves in a row kept "as written" on 3x + 6 = 21
 * make the ninth state a chain of more than ten links. Recording that step as
 * unverified would also strand every later step — the state it reached would
 * never be recorded, so nothing after it could follow from it, not even the
 * simplification that brings the equation back inside the budget.
 *
 * So a state that is plain algebra but beyond the budget is not judged here:
 * the step is DECLINED ({ eligible: false }). Ingestion records the state it
 * reached, from the step's own work, with no credit (`unchecked`). Text that
 * is not plain algebra, at any size, is not recorded as a state (unverified).
 *
 * AN UNCHECKED STATE NEVER LEADS TO CREDIT. A step that starts from one is
 * recorded the same way — its state, and nothing earned — until the work is
 * back on a state the server checked or the question's own (startsFrom). The
 * final answer is marked as always.
 */
const UNBOUNDED_BUDGET = Object.freeze({ nodes: Infinity, depth: Infinity, chain: Infinity, reciprocalChain: Infinity, reciprocals: Infinity });
const beyondBudget = (expression, budget) => typeof expression === 'string'
  && !isSafeStudentExpression(expression, budget)
  && isSafeStudentExpression(expression, UNBOUNDED_BUDGET);
export const STEP_BEYOND_SERVER_BUDGET = 'step-beyond-server-budget';
export const STEP_AFTER_UNCHECKED = 'step-after-unchecked';
/** The kind of a step the server recorded without judging it: its state, and no credit. */
export const UNCHECKED_STEP_KIND = 'unchecked-step';
const plainAlgebra = (expression) => typeof expression === 'string' && isSafeStudentExpression(expression, UNBOUNDED_BUDGET);
/*
 * `unchecked` is what recordQuestionStep takes for a declined step: the state
 * it reached, so the steps after it can still be judged, and nothing earned.
 * Absent when the step does not start from a state the record holds.
 */
const declinedStep = (action, reason, state = null) => ({
  eligible: false,
  verified: false,
  reason,
  action,
  ...(state?.beforeKey && state.afterKey ? {
    unchecked: {
      stepGrade: {
        kind: UNCHECKED_STEP_KIND,
        label: reason === STEP_AFTER_UNCHECKED ? 'Step after one the server could not check' : 'Step too long for the server to check',
        productive: false,
        accepted: true,
        earned: 0,
        possible: 0,
        equationBefore: state.beforeKey,
        equationAfter: state.afterKey,
        expectedTotalPoints: 0,
      },
      countsAttempt: stepActionCountsAttempt(action),
      // Marked on the state itself: the stored steps are capped, so the
      // step that reached it can drop off the record before the state does.
      statePatch: { ...state.statePatch, algebraState: { ...state.statePatch.algebraState, unchecked: true } },
    },
  } : {}),
});

/** An equation from the work, on the authoritative variable and objective. */
const readEquation = (work, pristine, budget) => (
  isObject(work) && safe(work.left, budget) && safe(work.right, budget)
    ? { ...pristine, left: work.left, right: work.right }
    : null
);

const latexKey = (render) => {
  try {
    return compactStepStateKey(render());
  } catch {
    return '';
  }
};
const equationKey = (equation) => latexKey(() => equationToLatex(equation));
const relationKey = (state) => latexKey(() => relationStateToLatex(state));

/*
 * WHAT THE ENGINE IS HANDED AT ONCE: THE COMPOSED BUDGET.
 *
 * The step budget bounds each expression of a step on its own. The checks
 * below hand the engine COMPOSITIONS of them: a balanced move simplifies
 * `(before) − (operand)` on each side (and pairs its terms for cancellation),
 * a side the sampler cannot confirm is compared as `(after) − (before)`, a
 * relation step compares `((before) op (operand)) − (after)` for every
 * expression. The simplifier's cost grows steeply with the length of the sum
 * it is handed, so three expressions each inside the budget compose into one
 * far outside it — measured on this engine: a 10-link side, a 10-link operand
 * and a 10-link `after` kept ONE verification busy for more than five
 * minutes, and a relation step of the same shape for 24 s, where a 12-link
 * composition takes about a second.
 *
 * So the composition itself — the expression the engine will be handed — is
 * measured before the engine sees it (stepAlgebraEquivalence.mjs
 * expressionComplexity: the longest flattened sum or product chain, and its
 * reciprocal terms). Its chain must fit the step budget's with two links of
 * headroom (an honest move adds a one-term operand to a side that is itself
 * inside the budget), and its reciprocal terms twice the budget's (each side
 * of a comparison may hold its own). Products compose cheaply — two 10-factor
 * products compared cost ~0.2 s — and are measured as they are, never as a
 * sum. A step whose composition does not fit is DECLINED exactly like a state
 * beyond the budget (see beyondBudget).
 */
const COMPOSED_CHAIN_HEADROOM = 2;
// A relation step compares every expression it holds (up to 8 branches of
// up to 5); bounding each comparison alone would still allow dozens of
// near-limit simplifications in one step. The whole step's comparisons share
// this many composed links — far above an honest step (a two-branch absolute
// value split compares four short expressions).
const RELATION_COMPOSED_CHAIN_TOTAL = 48;
const OPERATION_SYMBOL = Object.freeze({ add: '+', subtract: '-', multiply: '*', divide: '/' });

const measure = (expression) => {
  try {
    return expressionComplexity(parse(String(expression)));
  } catch {
    return null;
  }
};

const composedFits = (composed, budget) => Boolean(composed)
  && composed.chain <= budget.chain + COMPOSED_CHAIN_HEADROOM
  && composed.reciprocals <= 2 * budget.reciprocals;

/** May the engine be handed this composed expression? */
export const composedWithinBudget = (budget, composed) => composedFits(measure(composed), budget);

/** `(a) − (b)`, as a comparison hands it to the simplifier. */
const difference = (left, right) => `(${left}) - (${right})`;
/** `(side) op (operand)`, as the engine composes a balanced operation. */
const operated = (side, operation, operand) => `(${side}) ${OPERATION_SYMBOL[operation] || '-'} (${operand})`;

const BEYOND = 'beyond-budget';

/*
 * Two expressions the workspace treats as the same side: true, false, or
 * BEYOND (the comparison would hand the engine more than the composed budget).
 * The fast, deterministic sampler first (stepAlgebraEquivalence.mjs): when it
 * shows the two equal, that settles it — every honest step takes this path,
 * at any size. Otherwise the workspace's OWN check decides
 * (expressionsEquivalent, which every rewrite tool and typed simplification
 * passed in the browser), so no step the workspace accepted is refused here.
 *
 * A sampler "different" is NOT final. The workspace accepts some forms the
 * sampler separates — mathjs simplifies (x^2)^(1/2) - x to 0, and the
 * workspace's integer probes accept identities that hold only at integers —
 * and refusing such an honest step would strand every step after it (the
 * state it reached would never be recorded). Accepting what the workspace
 * accepts grants a forger nothing an honest student cannot already earn: a
 * rewrite earns 1/1 either way. The slower check is only ever handed a
 * composition inside the composed budget.
 */
const sidesEquivalent = (left, right, variable, budget) => {
  let sampled = IDENTITY.UNKNOWN;
  try {
    sampled = compareIdentically(parse(String(left)), parse(String(right)));
  } catch {
    sampled = IDENTITY.UNKNOWN;
  }
  if (sampled === IDENTITY.EQUAL) return true;
  if (!composedWithinBudget(budget, difference(left, right))) return BEYOND;
  return expressionsEquivalent(left, right, variable);
};

const compact = (value) => text(value).replace(/\s+/g, '');

/** The record's steps on its current variant. */
const variantSteps = (record) => record.stepGrades.filter((step) => Number(step?.variantIndex) === Number(record.variantIndex));

/** Recorded steps whose `after` is a state the student really reached. */
const chainsFrom = (step) => step?.accepted !== false
  && step?.kind !== UNVERIFIED_STEP_KIND
  && step?.kind !== 'linear-intercept';

const recordedStateKeys = (record, unchecked) => variantSteps(record)
  .filter((step) => chainsFrom(step) && (step.kind === UNCHECKED_STEP_KIND) === unchecked)
  .map((step) => compactStepStateKey(step.equationAfter))
  .filter(Boolean);

const CHECKED = 'checked';
const UNCHECKED = 'unchecked';
/*
 * What the state a step starts from is worth: CHECKED (`isChecked`, or one a
 * verified step reached), UNCHECKED (reached only by unchecked steps), or null
 * when the record does not hold it. `latestKey` is the record's latest state.
 */
const startsFrom = ({ key, record, isChecked, latestKey }) => {
  if (!key) return null;
  const latestUnchecked = record.algebraState?.unchecked === true;
  if (recordedStateKeys(record, false).includes(key) || (!latestUnchecked && latestKey === key) || isChecked(key)) return CHECKED;
  return recordedStateKeys(record, true).includes(key) || (latestUnchecked && latestKey === key) ? UNCHECKED : null;
};

const outcome = (fields) => ({ eligible: true, verified: true, reason: null, ...fields });

/** What a step that failed verification records: nothing earned, nothing possible. */
const unverified = (action, reason) => ({
  eligible: true,
  verified: false,
  reason,
  action,
  stepGrade: {
    kind: UNVERIFIED_STEP_KIND,
    label: 'Step not verified by the server',
    productive: false,
    accepted: false,
    earned: 0,
    possible: 0,
    equationBefore: '',
    equationAfter: '',
    expectedTotalPoints: 0,
  },
  countsAttempt: stepActionCountsAttempt(action),
  statePatch: {},
});

/** An unverified step: no credit, no state change (an attempt only if the action spends one). */
export const unverifiedStep = (action, reason) => unverified(action, reason);

// The operand as the engine will read it: only plain algebra reaches
// parseOperationOperand (which evaluates a numeric operand).
const operandExpression = (operand) => {
  try {
    return latexToExpression(operand).replace(/\)\s*\(/g, ')*(');
  } catch {
    return null;
  }
};
const safeOperand = (operand, budget) => safe(operandExpression(operand), budget);

// The engine composes `(side) op (operand)` on each side of the equation.
const moveCompositionFits = (equation, operation, operand, budget) => ['left', 'right']
  .every((side) => composedWithinBudget(budget, operated(equation[side], operation, operand)));


const recomputeMove = (before, operation, useEquationSymbols = true) => {
  try {
    return applyBalancedOperation({
      equationState: before,
      operation: operation.operation,
      operand: operation.operand,
      placementBySide: operation.placementBySide || {},
      useEquationSymbols,
    });
  } catch {
    return null;
  }
};

const moveProduces = (after, move, variable, budget) => {
  for (const side of ['left', 'right']) {
    const result = sidesEquivalent(after[side], move.unsimplified[side], variable, budget);
    if (result !== true) return result;
  }
  return true;
};

/** The side a one-side rewrite changed, by the workspace's own comparison. */
const changedSides = (before, after) => ['left', 'right'].filter((side) => compact(before[side]) !== compact(after[side]));

/*
 * THE LABEL A REWRITE STEP IS RECORDED UNDER (GR26). One Simplify tells the
 * student "Simplified the left side" for a whole side and "Combined like
 * terms on the left side" for a like-terms part; the step was recorded under
 * the retired bar's "Rewrite / simplify left". The workspace sends this same
 * text (StepByStepAlgebraCore imports it), so the browser's record and the
 * server's stay equal. An inline rewrite keeps its general label: its kind
 * does not say whether parentheses or a factor of 1 went. Display only: no
 * credit, state or check reads a label, and a record already stored keeps
 * the label it was written with.
 */
export const equationRewriteLabel = (kind, changed = [], claimed = '') => {
  if (kind === 'student-rewrite') return changed.length > 1 ? `Simplified the ${changed.join(' and ')} sides` : `Simplified the ${changed[0]} side`;
  if (kind === 'combine-like-terms') return `Combined like terms on the ${changed[0]} side`;
  if (kind === 'inline-term-rewrite') return `Rewrite one term on the ${changed[0]} side`;
  if (kind === 'student-cancellation') return `Cancel matching terms on the ${changed[0]} side`;
  // Distribution and the structure tools name the factor or fraction they
  // acted on; that display text is the student's own, bounded.
  return claimed || (kind === 'distribution' ? 'Distribute' : 'Algebra step');
};
const ONE_SIDE_REWRITES = new Set(['combine-like-terms', 'inline-term-rewrite', 'student-cancellation']);

/**
 * One equation-workspace step. `pristines` are the equations the workspace can
 * open on (the question's, or the intercept sub-equation), `stepNumberBase`
 * the step counter the workspace continues from.
 */
const verifyEquationStep = ({ work, pristine, question, record, stepNumberBase }) => {
  const { action } = work;
  const budget = stepBudget(pristine.left, pristine.right);
  const expressions = [work.before?.left, work.before?.right, work.after?.left, work.after?.right];
  if (isObject(work.operation)) expressions.push(operandExpression(work.operation.operand));
  const supportLevel = resolveSupportLevel({ workspaceDifficulty: work.supportLevel });
  // Continuity: the question's own equation, the record's latest equation, a
  // state an accepted step reached — or the first step the prefill-first-step
  // support applies to either of the first two (the workspace opens on one of
  // them). A prefilled start forgoes that step's credit, so accepting it
  // never earns more than starting from the question.
  const latest = readEquation(record.algebraState?.equation, pristine, budget);
  const starts = latest && record.algebraState.unchecked !== true ? [pristine, latest] : [pristine];
  const isChecked = (key) => starts.some((state) => equationKey(state) === key) || starts.some((state) => {
    const prefilled = prefilledFirstStep(state);
    return Boolean(prefilled) && equationKey(prefilled.equation) === key;
  });
  const startOf = (key) => startsFrom({ key, record, isChecked, latestKey: latest ? equationKey(latest) : '' });
  const decline = (reason = STEP_BEYOND_SERVER_BUDGET) => {
    const plain = (state) => (isObject(state) && plainAlgebra(state.left) && plainAlgebra(state.right)
      ? { ...pristine, left: state.left, right: state.right }
      : null);
    const start = plain(work.before);
    const end = plain(work.after);
    const startKey = start ? equationKey(start) : '';
    if (!end || !startOf(startKey)) return declinedStep(action, reason);
    return declinedStep(action, reason, {
      beforeKey: startKey,
      afterKey: equationKey(end),
      statePatch: markState(equationStatePatch({ equation: end, supportLevel, stepNumber: stepNumberBase + 1 }), keptProgress(record)),
    });
  };
  if (expressions.some((expression) => beyondBudget(expression, budget))) return decline();
  const before = readEquation(work.before, pristine, budget);
  if (!before) return unverified(action, 'step-state-unreadable');
  const start = startOf(equationKey(before));
  if (!start) return unverified(action, 'step-not-continuous');
  if (start === UNCHECKED) return decline(STEP_AFTER_UNCHECKED);

  const variable = pristine.variable;

  if (action === STEP_ACTIONS.BALANCED_MOVE || action === STEP_ACTIONS.INEFFICIENT_MOVE || action === STEP_ACTIONS.REJECTED_MOVE) {
    // The workspace refuses an unreadable or unbalanced move before it
    // reaches step credit (attemptMove), so neither is ever a step.
    if (!isObject(work.operation) || !safeOperand(work.operation.operand, budget)) return unverified(action, 'step-operation-invalid');
    const operand = parseOperationOperand(work.operation.operand, before).expression;
    if (!moveCompositionFits(before, work.operation.operation, operand, budget)) {
      return decline();
    }
    let move = recomputeMove(before, work.operation);
    if (!move || !move.preservesSolution) return unverified(action, 'step-operation-invalid');
    if (action === STEP_ACTIONS.INEFFICIENT_MOVE && evaluateMove(move, supportLevel).efficient) {
      return unverified(action, 'step-move-not-inefficient');
    }
    let after = before;
    if (action === STEP_ACTIONS.BALANCED_MOVE) {
      after = readEquation(work.after, pristine, budget);
      if (!after) return unverified(action, 'step-state-unreadable');
      // Validity: whatever the student cancelled, simplified or kept as
      // written, each side is the side the operation produced.
      let produced = moveProduces(after, move, variable, budget);
      // Old clients queued compact operands as single names. Verify their
      // original step and credit when that interpretation matches both sides.
      if (produced === false && operand !== parseOperationOperand(work.operation.operand).expression) {
        const legacyMove = recomputeMove(before, work.operation, false);
        if (legacyMove?.preservesSolution) {
          produced = moveProduces(after, legacyMove, variable, budget);
          if (produced === true) move = legacyMove;
        }
      }
      if (produced === BEYOND) return decline();
      if (!produced) return unverified(action, 'step-not-from-operation');
    }
    const payload = {
      stepGrade: equationMoveStepGrade({ action, move, supportLevel, before, after, question }),
      statePatch: action === STEP_ACTIONS.REJECTED_MOVE
        ? rejectedMoveStatePatch(move)
        : equationStatePatch({ equation: after, supportLevel, stepNumber: stepNumberBase + 1 }),
    };
    return outcome({
      action,
      countsAttempt: stepActionCountsAttempt(action),
      ...(action === STEP_ACTIONS.BALANCED_MOVE ? equationStepWithProgress(payload, { record, move, before, after, start: pristine }) : payload),
    });
  }

  if (action === STEP_ACTIONS.REWRITE) {
    const kind = text(work.kind);
    if (!EQUATION_REWRITE_KINDS.includes(kind)) return unverified(action, 'step-kind-unknown');
    const after = readEquation(work.after, pristine, budget);
    if (!after) return unverified(action, 'step-state-unreadable');
    const changed = changedSides(before, after);
    // Every rewrite tool refuses to commit an unchanged equation.
    if (!changed.length) return unverified(action, 'step-unchanged');
    if (ONE_SIDE_REWRITES.has(kind) && changed.length !== 1) return unverified(action, 'step-not-one-side');
    for (const side of changed) {
      const equivalent = sidesEquivalent(after[side], before[side], variable, budget);
      if (equivalent === BEYOND) return decline();
      if (!equivalent) return unverified(action, 'step-not-equivalent');
    }
    return outcome({
      action,
      countsAttempt: false,
      ...equationStepWithProgress({
        stepGrade: equationRewriteStepGrade({
          kind,
          label: equationRewriteLabel(kind, changed, text(work.label)),
          supportLevel,
          before,
          after,
          question,
        }),
        statePatch: equationStatePatch({ equation: after, supportLevel, stepNumber: stepNumberBase + 1 }),
      }, { record, before, after, start: pristine }),
    });
  }

  return unverified(action, 'step-action-not-on-surface');
};

/*
 * validateRelationTransition compares each expression of `after` with its
 * counterpart in `before` (operated on, for a balanced operation; split or
 * square-rooted, for those steps — a counterpart no larger than the `before`
 * expression it is built from). An `after` expression with no counterpart at
 * the same place (a split's new branch) is measured against the largest
 * `before` expression. Each comparison must fit the composed budget, and the
 * step's comparisons together RELATION_COMPOSED_CHAIN_TOTAL links.
 */
const relationCompositionFits = (before, after, transition, budget) => {
  const operand = transition?.kind === 'balancedOperation' ? operandExpression(transition.operandExpression) : null;
  const beforeBranches = before?.branches || [];
  const largestBefore = beforeBranches
    .flatMap((branch) => branch.expressions || [])
    .reduce((largest, expression) => {
      const size = measure(expression)?.chain || 0;
      return size > largest.size ? { expression, size } : largest;
    }, { expression: '0', size: -1 }).expression;
  let total = 0;
  for (const [branchIndex, branch] of (after?.branches || []).entries()) {
    for (const [expressionIndex, expression] of (branch.expressions || []).entries()) {
      const counterpart = beforeBranches[branchIndex]?.expressions?.[expressionIndex] ?? largestBefore;
      const expected = operand === null ? counterpart : operated(counterpart, transition.operation, operand);
      const composed = measure(difference(expected, expression));
      if (!composedFits(composed, budget)) return false;
      total += composed.chain;
      if (total > RELATION_COMPOSED_CHAIN_TOTAL) return false;
    }
  }
  return true;
};

const verifyRelationStep = ({ work, question, record }) => {
  const { action } = work;
  if (action !== STEP_ACTIONS.RELATION_STEP) return unverified(action, 'step-action-not-on-surface');
  const pristine = workspacePristineRelation(question);
  if (!pristine) return unverified(action, 'no-readable-relation');
  const kind = text(work.kind) || 'relation-step';
  if (!RELATION_STEP_KINDS.includes(kind)) return unverified(action, 'step-kind-unknown');
  // The budgets relationStateFromWork and the operand check below apply.
  const pristineExpressions = (pristine.branches || []).flatMap((branch) => branch.expressions || []);
  const stateBudget = studentExpressionBudget(...pristineExpressions);
  const stateExpressions = [work.before, work.after].flatMap((state) => (state?.branches || []).flatMap((branch) => branch.expressions || []));
  // Continuity: the question's relation (Reset returns to it), the record's
  // latest relation, or a relation an accepted step reached (Undo).
  const latest = isObject(record.algebraState?.relationState)
    ? relationStateFromWork(pristine, relationWork(record.algebraState.relationState))
    : null;
  const startOf = (key) => startsFrom({
    key, record, isChecked: (candidate) => candidate === relationKey(pristine), latestKey: latest ? relationKey(latest) : '',
  });
  const decline = (reason = STEP_BEYOND_SERVER_BUDGET) => {
    const start = relationStateFromWork(pristine, work.before, UNBOUNDED_BUDGET);
    const end = relationStateFromWork(pristine, work.after, UNBOUNDED_BUDGET);
    const startKey = start ? relationKey(start) : '';
    if (!end || !startOf(startKey)) return declinedStep(action, reason);
    return declinedStep(action, reason, { beforeKey: startKey, afterKey: relationKey(end), statePatch: markState(relationStatePatch(end), keptProgress(record)) });
  };
  if (stateExpressions.some((expression) => beyondBudget(expression, stateBudget))
    || (work.transition?.kind === 'balancedOperation' && beyondBudget(operandExpression(work.transition.operandExpression), stepBudget(...pristineExpressions)))) {
    return decline();
  }
  // Read exactly as the final-answer grader reads a relation: the question's
  // variable and original, plain algebra inside the question's budget.
  const before = relationStateFromWork(pristine, work.before);
  const after = relationStateFromWork(pristine, work.after);
  if (!before || !after) return unverified(action, 'step-state-unreadable');

  const start = startOf(relationKey(before));
  if (!start) return unverified(action, 'step-not-continuous');
  if (start === UNCHECKED) return decline(STEP_AFTER_UNCHECKED);

  const transition = isObject(work.transition) ? work.transition : { kind: 'equivalentRewrite' };
  const composedBudget = stepBudget(...pristineExpressions);
  if (transition.kind === 'balancedOperation' && !safeOperand(transition.operandExpression, composedBudget)) {
    return unverified(action, 'step-operation-invalid');
  }
  // The gate below compares every expression of `after` with what the step
  // makes of its counterpart in `before` — never more than the engine may be
  // handed (see the composed budget above).
  if (!relationCompositionFits(before, after, transition, composedBudget)) return decline();
  // A tool's step only where the item offers the tool: the workspace shows no
  // other (relationToolsOffered).
  const tool = Object.hasOwn(RELATION_TOOL_TRANSITIONS, transition.kind) ? RELATION_TOOL_TRANSITIONS[transition.kind] : null;
  if (tool && !relationToolsOffered(question, pristine).some((offered) => offered.id === tool)) {
    return unverified(action, 'step-tool-not-offered');
  }
  // The workspace's own gate (commitState / chooseRelationSymbol).
  if (!validateRelationTransition(before, after, transition).valid) return unverified(action, 'step-transition-invalid');
  return outcome({
    action,
    // The workspace's own display label, as the browser recorded it (an empty
    // one falls back to recordQuestionStep's default on both sides alike).
    countsAttempt: false,
    ...relationStepWithProgress({
      stepGrade: relationStepGrade({ kind, label: text(work.label), before, after, question }),
      statePatch: relationStatePatch(after),
    }, { record, transition, before, after, start: pristine }),
  });
};

/*
 * The line the intercept orchestrator reads (LinearInterceptsOrchestrator:
 * `resolveStandardCoefficients(question)`), NOT the final-answer grader's
 * stricter usableStandard. A vertical or horizontal line (B or A zero) still
 * opens the orchestrator, whose x-intercept check and sub-solve the browser
 * credits; reading it any other way would record those honest steps as
 * unverified. The intercept a line does not have is never matched
 * (expectedInterceptPoint is null), so nothing is credited that the browser
 * would not credit.
 */
const orchestratorStandard = (question) => resolveStandardCoefficients(question);

const verifyInterceptCheck = ({ work, question, record }) => {
  const { action } = work;
  if (action !== STEP_ACTIONS.INTERCEPT_CHECK) return unverified(action, 'step-action-not-on-surface');
  const standard = orchestratorStandard(question);
  if (!standard) return unverified(action, 'no-intercept-line');
  if (!checkLinearIntercept(standard, work.intercept, work.point)) return unverified(action, 'step-intercept-incorrect');
  // The orchestrator moves on after an intercept is found; it is found once.
  const label = `Found the ${interceptStepLabel(work.intercept)}`;
  if (variantSteps(record).some((step) => step?.kind === 'linear-intercept' && step?.accepted !== false && step?.label === label)) {
    return unverified(action, 'step-intercept-already-found');
  }
  return outcome({
    action,
    stepGrade: interceptStepGrade({ standard, intercept: work.intercept, point: work.point }),
    countsAttempt: false,
    statePatch: {},
  });
};

/**
 * Derive one step's credit on the server.
 *
 *   question     the AUTHORITATIVE question (deliveredQuestionForGrading; a
 *                Question Family instance rebuilt from its validated pin)
 *   record       the canonical attempt record the step lands on
 *   stepWork     the step's raw work
 *
 * Returns { eligible: false, reason } when the question is not a Step Algebra
 * surface the server holds as delivered, or the step's states — or what its
 * checks would compose of them — are beyond the server's complexity budget
 * (STEP_BEYOND_SERVER_BUDGET), or the step starts from a state only an
 * unchecked step reached (STEP_AFTER_UNCHECKED; `unchecked` then holds the
 * state to record, with no credit) — else { eligible: true, verified, reason, action,
 * stepGrade, countsAttempt, statePatch }: the arguments recordQuestionStep
 * takes.
 */
export const verifyStepAlgebraStep = ({ question, record = null, stepWork } = {}) => {
  const context = stepCreditContext(question);
  if (!context.supported) return { eligible: false, reason: context.reason };
  const work = normalizeStepWork(stepWork);
  if (!work) return { eligible: false, reason: 'step-work-unreadable' };
  const canonical = normalizeQuestionRecord(record);
  try {
    if (context.mode === STEP_ALGEBRA_MODES.RELATION) {
      return work.surface === 'relation'
        ? verifyRelationStep({ work, question: context.question, record: canonical })
        : unverified(work.action, 'step-surface-mismatch');
    }
    if (context.mode === STEP_ALGEBRA_MODES.LINEAR_INTERCEPTS) {
      if (work.surface === 'intercept') return verifyInterceptCheck({ work, question: context.question, record: canonical });
      const standard = orchestratorStandard(context.question);
      const subQuestion = work.surface === 'equation' && standard && work.zeroVariable
        ? interceptSubEquationQuestion(context.question, standard, work.zeroVariable)
        : null;
      const pristine = subQuestion ? workspacePristineEquation(subQuestion) : null;
      if (!pristine) return unverified(work.action, 'step-surface-mismatch');
      // The orchestrator opens each sub-solve on a record with no algebra
      // state, so its step counter always starts again.
      return verifyEquationStep({ work, pristine, question: subQuestion, record: canonical, stepNumberBase: 0 });
    }
    if (work.surface !== 'equation' || work.zeroVariable) return unverified(work.action, 'step-surface-mismatch');
    const pristine = workspacePristineEquation(context.question);
    if (!pristine) return unverified(work.action, 'no-readable-equation');
    return verifyEquationStep({
      work,
      pristine,
      question: context.question,
      record: canonical,
      stepNumberBase: Number(canonical.algebraState?.stepNumber || 0),
    });
  } catch (error) {
    // Tampered work must never crash ingestion; it simply earns nothing.
    return unverified(work.action, `step-verification-error:${text(error?.message).slice(0, 80)}`);
  }
};
