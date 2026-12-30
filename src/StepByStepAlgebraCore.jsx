import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { writeQuestionDraft } from './questionDraftStorage';
import { readCheckedQuestionDraft } from './platform/persistence/checkedQuestionDraft.js';
import { draftNormalizer } from './tools/shared/toolDraftShape.js';
import { ALGEBRA_DRAFT_SHAPE, ALGEBRA_DRAFT_VERSION, draftAfterStep, makePendingMove, pendingMoveDraft, rehydrateAlgebraDraft } from './algebraDraftState';
import { advanceCancellationProgress } from './algebraCancellationProgress';
import { buildCancellationModel } from './algebraCancellationModel';
import { keyboardPlacementSlots, keyboardPlacementStart, moveKeyboardPlacement, placementSideName, stageOperationPlacement } from './algebraOperationPlacement';
import {
  appendStrokePoint, createStroke, resolveStruckTerms, strokeLength, strokeToPath,
} from './strokeGeometry';
import { motionDuration, prefersReducedMotion, watchReducedMotion } from './motionPreference';
import MathDisplay from './MathDisplay';
import MathInput from './MathInput';
import QuestionPrompt from './QuestionPrompt';
import AlgebraTermRow from './AlgebraTermRow';
import './StepByStepAlgebra.css';
import useMobileInteractionMode from './platform/mobile/useMobileInteractionMode.js';
import { workspaceNeedsReveal } from './platform/layout/workspaceReveal.js';
import { expressionWidthChanged, fitEquationSide, phoneSideColumnWeight, sideScrolls } from './platform/algebra/equationSideFit.js';
import { KEYBOARD_PLACEMENT_ROUTE, extractEquationSymbols, placementInstructionForOperation, semanticPlacementFromTap } from './platform/mobile/mobileInteractionFoundation.js';
import {
  applyAdditiveOperationAtPlacement,
  describeOperation,
  expressionToLatex,
  describeOperationToken,
  describePlacedOperation,
  expressionsEquivalent,
  finalFormIssue,
  finalFormIssueMessage,
  latexToExpression,
  parseEquationInput,
  parseOperationOperand,
  readSavedEquationProducts,
} from './algebraAstEngine';
import SimplifyPanel from './platform/algebra/simplify/SimplifyPanel.jsx';
import { highlightedTermIndices, partsForTerm } from './platform/algebra/simplify/simplifyEngine.js';
import { pointerTravelledPastTap } from './platform/interaction/dragIntent.js';
import { refusalShakes } from './platform/algebra/refusalShake.js';
import { boardTerms, committedCancellationModel, equationIsSolved, simplifyPartsFor, strategicHintReadings, strategicMoveIsReadable } from './platform/algebra/committedEquationFacts.js';
import { clientParserSteps, takeStepsWhenIdle, wholeIdlePeriod } from './platform/math/idleMathSteps.js';
import { equationLatexOrText, expressionLatexOrText } from './platform/math/typedMathLatex.js';
import { typedSideReadable, unreadableSidesMessage } from './platform/algebra/typedSide.js';
import { simplificationSlipMessage } from './platform/algebra/simplificationSlipMessage.js';
import { solvedBoardWords } from './platform/algebra/solvedBoardWords.js';
import {
  chooseSimplifyPart,
  openSimplify,
  sanitizeSimplifyState,
  simplifyHasDecisions,
  undoSimplify,
} from './platform/algebra/simplify/simplifyState.js';
import { rewriteMenuEntries, rewriteMenuOptions } from './platform/algebra/simplify/rewriteMenu.js';
import { normalizeQuestionRecord } from './attemptPolicy';
import { gradeToolCheck } from './tools/shared/sharedToolGrading.js';
import { spokenMathValue, spokenOperation } from './tools/shared/spokenMathValue.js';
import { useFocusSafeDisabled } from './components/common/useFocusSafeDisabled.js';
import { answerStateFromSharedGrading } from './platform/grading/sharedAnswerState.js';
import { equationWorkspaceWork, workGraderForQuestion } from '../functions/shared/serverGrading/stepAlgebraWorkspaceGrading.mjs';
// What each step earns, and the raw work it is reported with: one definition,
// shared with the server, which derives the same credit from that work.
import {
  STEP_ACTIONS,
  equationMoveStepGrade,
  equationRewriteLabel,
  equationRewriteStepGrade,
  equationStatePatch,
  equationStepWithProgress,
  equationStepWork,
  prefilledFirstStep,
  rejectedMoveStatePatch,
  stepActionCountsAttempt,
} from '../functions/shared/serverGrading/stepAlgebraStepVerification.mjs';
import {
  evaluateMove, getSupportPolicy, resolveEquationAfterKeepingMove, resolveEquationAfterMove,
  resolveEquationAfterStudentSimplification, resolveSupportLevel,
} from './algebraSupportLevels';
import {
  STRUCTURE_TOOL_LABELS,
  commitStructureTool,
  openStructureTool,
  undoStructureTool,
} from './algebraStructureTools';
import { equationKey } from './algebraStructureToolState';
import { MAX_WORK_STEPS } from './algebraDraftState';
import {
  StructureToolControls,
  StructureToolSide,
  structureToolDrawsSide,
  structureToolFitKey,
} from './StepAlgebraStructureTools';
import {
  armFactor as armDistributionFactorState,
  commitDistribution,
  detectDistributableGroup,
  disarmFactor as disarmDistributionFactorState,
  initDistributionState,
  isDistributionComplete,
  placeOnTerm as placeDistributionTermState,
  undoLastPlacement as undoDistributionPlacement,
} from './algebraDistributionModel';
import { useContentStableValue } from './platform/react/useContentStableValue.js';
import { useHintsAllowed, useHintUseReporter, useTeacherView, useToolHintPublisher, useToolRuntimeContext } from './tools/shared/ToolRuntimeContext';
import { hintCostSentence } from './platform/supports/hints/hintCopy.js';
import { isStepNotQueued } from './platform/student/submissionNotQueued.js';
import { focusForEnter, resolveToolEnterAction } from './platform/interaction/answerEntryUx.js';
import { useDeferredFocusHost } from './platform/interaction/answerFocusPolicy.js';
import { focusFellToPage, operationTileAfterStep, operationTileKeyAction, typeAheadIntoOperand } from './platform/algebra/boardFocus.js';
import { START_OVER } from './platform/student/studentWords.js';
import { SR_ONLY_STYLE } from './ui/srOnly.js';

const OPERATIONS = [
  { id: 'add', symbol: '+', label: 'Add' },
  { id: 'subtract', symbol: '−', label: 'Subtract' },
  { id: 'multiply', symbol: '×', label: 'Multiply by' },
  { id: 'divide', symbol: '÷', label: 'Divide by' },
];

// How a pair is cancelled from the keyboard (AX32). Each term or factor of a pair is
// a button (Tab reaches it; Enter or Space presses it as a tap does), and one press
// crosses out its partner too, so a line that names the tap or the slash names this
// in the same sentence.
const CANCEL_KEYS = 'Tab to one and press Enter';

// Simplify's parts while Simplify is closed: none are shown.
const NO_SIMPLIFY_PARTS = Object.freeze([]);

// Never "not alone yet" over a closed question: it may have been finished before that rule, and nothing more can be done on it.
const unlessClosed = (issue, closed) => (closed && issue?.kind === 'notAlone' ? null : issue);

// A record that holds the student's saved equation (both sides).
const recordHoldsEquation = (record) => {
  const saved = record?.algebraState?.equation;
  return Boolean(saved?.left && saved?.right);
};

/**
 * Returns `{ equation, error }` rather than throwing.
 *
 * parseEquationInput throws for anything it cannot read as a single linear
 * equation, and this runs inside a render-time useMemo — so a blueprint with a
 * malformed or missing equation used to take down the whole question screen
 * with a blank page. A student cannot fix the blueprint, so the useful
 * behaviour is to say so plainly and let them move on.
 */
export const getInitialEquation = (question, record) => {
  const saved = record?.algebraState?.equation;
  const hasSavedEquation = recordHoldsEquation(record);
  try {
    const equation = parseEquationInput(question);
    // A saved board can hold compact products from before they were expanded
    // on opening (Pr in I = Prt): read against the authored formula's factors.
    if (hasSavedEquation) return { equation: readSavedEquationProducts(saved, equation), error: null };
    // parseEquationInput splits at "=" and reads neither side, so "2x + = 7"
    // reached the board, which threw the first time it drew a side. Each side
    // is read here, where a failure reaches UnreadableEquationPanel.
    expressionToLatex(equation.left);
    expressionToLatex(equation.right);
    return { equation, error: null };
  } catch (error) {
    if (hasSavedEquation) return { equation: saved, error: null };
    return { equation: null, error: error?.message || 'This equation could not be read.' };
  }
};

const isFactorOperation = (operation) => operation === 'multiply' || operation === 'divide';

const operationOperandIdentity = (value, equation) => {
  try {
    return parseOperationOperand(value, equation).expression.replace(/\s+/g, '');
  } catch {
    return String(value ?? '').replace(/\s+/g, '');
  }
};

const pairForToken = (model, index) => model?.pairs?.find((pair) => pair.indices.includes(index)) || null;

// A committed step, described the way a teacher narrates the board: words
// around classroom-notation math, never MathJS text.
const mathPart = (expression) => {
  try { return { latex: expressionToLatex(expression) }; } catch { return String(expression ?? ''); }
};
const partsText = (parts) => parts.map((part) => (typeof part === 'string' ? part : String(part.text ?? part.latex ?? ''))).join('');
const describedStep = (kind, parts, after) => ({ kind, parts, description: partsText(parts), after });
// A committed step's entry in the work history.
const workStepOf = (before, step, after) => ({
  kind: step.kind || 'step',
  description: step.description || 'Algebra step',
  parts: Array.isArray(step.parts) ? step.parts : [step.description || 'Algebra step'],
  before: { left: before.left, right: before.right },
  after,
});
const BALANCED_STEP_WORDS = {
  add: ['Added ', ' to both sides'],
  subtract: ['Subtracted ', ' from both sides'],
  multiply: ['Multiplied both sides by ', ''],
  divide: ['Divided both sides by ', ''],
};
const balancedStep = (move, after) => {
  const [before, trailing] = BALANCED_STEP_WORDS[move.operation] || [`${move.operation} `, ' on both sides'];
  const operand = mathPart(move.operandExpression);
  return {
    ...describedStep('balanced-operation', [before, operand, trailing].filter((part) => part !== ''), after),
    description: `${before}${String(move.operandExpression).replace(/\s+/g, '')}${trailing}`,
  };
};

// A distribution token or target that runs out of things to do while it has
// focus keeps the focus instead of dropping it to the top of the page: placing
// the factor on the focused term disabled that term (pass 3, A11Y-2;
// useFocusSafeDisabled). A press while it is unavailable does nothing.
function FocusSafeButton({ available, onClick, children, ...props }) {
  const availability = useFocusSafeDisabled(available);
  return (
    <button type="button" {...props} {...availability} onClick={(event) => { if (available) onClick?.(event); }}>
      {children}
    </button>
  );
}

const factorNeedsDot = (left, right) => /^-?\d+(?:\.\d+)?$/.test(left?.text || '') && /^-?\d+(?:\.\d+)?$/.test(right?.text || '');

// Exported so a test can press its tokens: each factor of a pair takes Enter or Space as a
// tap does, which is what the cancellation cue names (AX32).
export function CancellationFactorRow({
  factors,
  offset,
  model,
  selectedIndices,
  crossedIndices,
  onTokenClick,
}) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minHeight: '58px' }}>
      {factors.map((factor, localIndex) => {
        const index = offset + localIndex;
        const cancellable = Boolean(pairForToken(model, index));
        const selected = selectedIndices.includes(index);
        const crossed = crossedIndices.includes(index);
        const previous = localIndex > 0 ? factors[localIndex - 1] : null;
        return (
          <span key={`${offset}-${localIndex}`} style={{ display: 'inline-flex', alignItems: 'center' }}>
            {previous && factorNeedsDot(previous, factor) && <span aria-hidden="true" style={{ margin: '0 2px', fontSize: 'calc(22 * var(--mm-px))' }}>·</span>}
            <span
              data-cancel-index={index}
              onClick={cancellable ? () => onTokenClick(index) : undefined}
              role={cancellable ? 'button' : undefined}
              tabIndex={cancellable ? 0 : undefined}
              onKeyDown={cancellable ? (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  onTokenClick(index);
                }
              } : undefined}
              aria-label={cancellable ? `${spokenMathValue(factor.text)}, mark this factor for cancellation` : undefined}
              aria-pressed={cancellable ? selected || crossed : undefined}
              style={{
                position: 'relative',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                minWidth: '42px',
                minHeight: '52px',
                padding: '9px 12px',
                margin: '0 1px',
                borderRadius: '8px',
                cursor: cancellable ? 'crosshair' : 'default',
                background: selected ? 'rgba(26,115,232,.10)' : 'transparent',
                outline: selected ? '2px solid #1a73e8' : 'none',
                outlineOffset: '-2px',
                opacity: crossed ? 0.58 : 1,
                transition: 'opacity .2s ease, background .15s ease, outline-color .15s ease',
              }}
            >
              <MathDisplay value={factor.latex} format="latex" inline style={{ fontSize: 'calc(30 * var(--mm-px))' }} ariaLabel={factor.text} />
              {(selected || crossed) && (
                <span aria-hidden="true" style={{ position: 'absolute', left: '7%', right: '7%', top: '52%', height: '4px', borderRadius: '999px', background: '#c5221f', transform: 'rotate(-12deg)', boxShadow: '0 0 0 2px rgba(255,255,255,.78)' }} />
              )}
            </span>
          </span>
        );
      })}
    </span>
  );
}

/**
 * The chip a student drags. A fraction is stacked with a real horizontal rule
 * rather than written with a slash, because that is what a fraction looks like.
 */
function AutoFitEquationExpression({ children, baseFontSize = 34, cacheKey = '', scrollLabel = '', scrollFocusable = true }) {
  const viewportRef = useRef(null);
  const contentRef = useRef(null);
  const base = Number(baseFontSize) || 34;
  const [fontSize, setFontSize] = useState(base);
  // Wider than its room even at the floor: the side scrolls, never cut (P-6).
  const [scrolls, setScrolls] = useState(false);

  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const content = contentRef.current;
    if (!viewport || !content) return undefined;

    let frame = null;
    // The expression's width per unit of size when it was last fitted
    // (platform/algebra/equationSideFit.js): what tells a change in the
    // mathematics from a change of the fit's own making.
    let fittedWidthPerUnit = 0;
    const fit = () => {
      frame = null;
      // Sizes are in --mm-px (one CSS pixel at the default text size), so the
      // equation grows with the student's text-size setting (WCAG 1.4.4).
      // `units` is the size now written on the content; `pxPerUnit` is what
      // the text setting makes of one unit. A phone caps the size (App.css,
      // --algebra-side-max-size): that cap is the fit's, so a long side still
      // shrinks below it instead of being drawn at it and cut off.
      const units = Number(content.dataset.fitSize) || base;
      const contentStyle = window.getComputedStyle(content);
      const pxPerUnit = (Number.parseFloat(contentStyle.fontSize) || units) / units;
      const available = Math.max(1, viewport.clientWidth - 8);
      const next = fitEquationSide({
        available,
        rendered: Math.max(1, content.scrollWidth),
        units,
        base,
        cap: Number.parseFloat(window.getComputedStyle(viewport).getPropertyValue('--algebra-side-max-size')),
        pxPerUnit,
        // Set where the side wraps its tokens instead (StepByStepAlgebra.css).
        wraps: contentStyle.getPropertyValue('--algebra-side-wraps').trim() === '1',
      });
      fittedWidthPerUnit = next.widthPerUnit;
      const size = Math.abs(next.size - units) > 0.35 ? next.size : units;
      setFontSize(size);
      // Only wider than its own box: the fit's few pixels of air are not a reason to scroll.
      setScrolls(sideScrolls({ widthPerUnit: next.widthPerUnit, size, box: viewport.clientWidth }));
    };
    const scheduleFit = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(fit);
    };

    scheduleFit();
    // The space available to the equation, and the expression's own width:
    // its mathematics is typeset only once on screen, often after this first
    // fit. A resize of the content that keeps its width per unit is the fit's
    // own change of size and is ignored, so the two cannot feed each other.
    const ResizeObserverClass = typeof ResizeObserver === 'function' ? ResizeObserver : null;
    const observer = ResizeObserverClass ? new ResizeObserverClass(scheduleFit) : null;
    observer?.observe(viewport);
    const contentObserver = ResizeObserverClass ? new ResizeObserverClass(() => {
      if (expressionWidthChanged({ fittedWidthPerUnit, rendered: content.scrollWidth, units: Number(content.dataset.fitSize) || base })) scheduleFit();
    }) : null;
    contentObserver?.observe(content);
    window.addEventListener('resize', scheduleFit);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      observer?.disconnect();
      contentObserver?.disconnect();
      window.removeEventListener('resize', scheduleFit);
    };
  }, [base, cacheKey]);

  // A side that scrolls can be reached and scrolled from the keyboard, except
  // inside a side that is itself a button (an operation in hand): a control
  // inside a control is not allowed.
  const focusable = scrolls && scrollFocusable;
  return (
    <div
      ref={viewportRef}
      className="algebra-expression-fit-viewport"
      data-scrolls={scrolls ? 'true' : undefined}
      tabIndex={focusable ? 0 : undefined}
      role={focusable ? 'group' : undefined}
      aria-label={focusable && scrollLabel ? scrollLabel : undefined}
    >
      <div ref={contentRef} className="algebra-expression-fit-content" data-fit-size={fontSize} style={{ fontSize: `calc(${fontSize} * var(--mm-px))` }}>
        {children}
      </div>
    </div>
  );
}

// `latex` is the operand as typed in the math field. It is typeset rather than
// printed: "Pick up − \frac{40}{9}" was shown to the student verbatim.
function OperationChip({ token, latex = '' }) {
  if (!token) return null;
  const operand = latex
    ? <MathDisplay value={latex} format="latex" inline ariaLabel={token.operand} />
    : token.operand;
  if (token.kind === 'fraction') {
    return (
      <span style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', lineHeight: 1.05 }}>
        <span style={{ minWidth: '18px', height: '11px' }} />
        <span style={{ width: '100%', minWidth: '22px', height: '2px', background: 'currentColor' }} />
        <span>{operand}</span>
      </span>
    );
  }
  if (token.kind === 'factor') {
    return <span>{operand}<span style={{ opacity: 0.55 }}>(&thinsp;)</span></span>;
  }
  const sign = token.text.endsWith(token.operand) ? token.text.slice(0, token.text.length - token.operand.length) : '';
  return sign ? <span>{sign}{operand}</span> : <span>{token.text}</span>;
}

/**
 * What the solver says when the question's equation is missing or cannot be
 * read. A student cannot repair it, so the panel says what happened and points
 * at the person who can.
 *
 * The parser's own message ("…require one equation with one equals sign") is
 * for that person, so only a teacher's preview shows it. A student reads the
 * sentences and nothing from the parser (pass 3, RUN-16).
 */
export function UnreadableEquationPanel({ parseError = null, teacherView = false }) {
  return (
    <section style={{ maxWidth: '760px', margin: '0 auto', padding: '26px', textAlign: 'left' }}>
      <div style={{ padding: '22px 24px', borderRadius: '12px', background: 'var(--mm-warning-soft, var(--mm-warning-bg))', border: '1px solid var(--mm-warning, #f9ab00)' }}>
        <h3 style={{ margin: 0, color: 'var(--mm-warning-text)' }}>This question could not be loaded</h3>
        <p style={{ margin: '10px 0 0', color: 'var(--mm-ink, var(--mm-text-strong))', lineHeight: 1.55 }}>
          Its equation is missing or written in a form the step-by-step solver cannot read, so there is nothing here for you to solve.
          Nothing you did caused this and your grade is not affected. Let your teacher know so they can fix the question.
        </p>
        {parseError && teacherView && (
          <p style={{ margin: '12px 0 0', fontSize: 'calc(12 * var(--mm-px))', color: 'var(--mm-ink-muted, var(--mm-text-muted))' }}>
            Details for your teacher: {parseError}
          </p>
        )}
      </div>
    </section>
  );
}

// The saved draft's check (checkedQuestionDraft.js).
const ALGEBRA_DRAFT_CHECK = draftNormalizer(ALGEBRA_DRAFT_SHAPE);

export default function StepByStepAlgebra({
  question: questionProp,
  questionRecord,
  onStateChange,
  onStepGrade,
  onUndoStateChange,
  disabled = false,
  attemptsDoNotExpire = false,
  draftKey = null,
  autoOpenDistribution = false,
  simplifyDistributedProducts = false,
  inlineExpressionTools = true,
  // Optional: the committed work-step log (description + before/after), for a
  // host that shows the student's history — RewriteLinearForm, the Work View
  // history panel. Same entries Undo pops, so the two cannot drift.
  onWorkStepsChange = null,
  // Optional: the committed equation itself (plain expressions, not LaTeX),
  // for a host that grades or mirrors it.
  onEquationChange = null,
  // Optional: history carried over from a host's earlier persistence, used only
  // when this workspace has no draft of its own yet.
  initialWorkSteps = null,
  // A host that already shows the question prompt can hide the repeat.
  showPrompt = true,
  // One step inside another tool's worksheet (Systems Workspace, #369). The
  // host owns the task, the tries and the hint panel, and grades nothing per
  // step (no onStepGrade), so the solver drops the framing that would repeat
  // or contradict it: the support badge, the policy footnote and attempt
  // counts it never actually spends. `embeddedTitle` — the host's name for
  // the step — shares the tool row with the target. The engine is unchanged.
  embedded = false,
  embeddedTitle = null,
  // The activity's hint permission (QuestionEngine: the policy's
  // `hintsAllowed`). Where it is false — a DOL, quiz or test — the strategic
  // hint is not offered at all. Where it is offered, opening it is reported
  // like every other hint, so the attempt's mastery weight is discounted.
  hintsAllowed: hintsAllowedProp = true,
  onHintUsed: onHintUsedProp = null,
  // What a hint costs, in the host's words where it has its own (HELP-17).
  hintCostNote = null,
  // Which equation this workspace was opened on when a host built it — the
  // intercept orchestrator's `{ zeroVariable }` — so a step's raw work names
  // the equation the server must check it against. Never a verdict.
  stepWorkContext = null,
  // Optional: told each time the workspace refuses something the student
  // tried (the shake). A host that embeds the workspace as one step of its
  // own counts them (SHOW THE STEP, SP-4: after two, the student may answer
  // without the step). Never a verdict, and nothing is recorded here.
  onSlip = null,
}) {
  // The props are what QuestionEngine passes the solvers it mounts. Every
  // other host inherits the activity's ToolRuntimeContext instead — a composed
  // question's algebra step (WorkflowRunner's algebraWorkspace) passes no hint
  // props at all, and offered "Need a strategic hint?" on a DOL. Either one
  // withholding hints withholds them; outside any provider the context allows
  // them and has no recorder, which is exactly the old default.
  const contextHintsAllowed = useHintsAllowed();
  const contextHintReporter = useHintUseReporter();
  // Where the activity withholds verdicts (a DOL, quiz or test — a secure item
  // above all) a committed move is not judged on screen: "longer way round"
  // and "look for a pair that cancels" are a right-track/wrong-track verdict
  // and a strategy hint, and "solved" in green is the answer's verdict.
  // The ACTIVITY's policy, not "this tool has no answer key": Step Algebra
  // judges a move from the equation it was applied to, so Corrections and
  // practice keep their coaching under server grading.
  const verdictsShown = useToolRuntimeContext().verdictsWithheld !== true;
  // The support level is the teacher's setting. Its badge and sentence are
  // shown only in a teacher's preview (pass 3, Q-12).
  const teacherView = useTeacherView();
  const hintsAllowed = hintsAllowedProp !== false && contextHintsAllowed;
  const onHintUsed = onHintUsedProp || contextHintReporter;
  // Where the host carries the platform's hint ladder (QuestionEngine), the
  // strategic hint is a rung of it, not a second hint control (below).
  const publishHints = useToolHintPublisher();
  // Content identity, not object identity: a host that rebuilds an equal
  // question every render must not reset the workspace (useContentStableValue).
  const question = useContentStableValue(questionProp);
  const normalizedRecord = normalizeQuestionRecord(questionRecord);
  const initialParse = useMemo(() => getInitialEquation(question, normalizedRecord), [question]);
  const initialEquation = initialParse.equation;
  const parseError = initialParse.error;
  // Reset Work must return to the authored equation for this variant, not to
  // the latest saved server-side algebraState. With no equation saved on the
  // record the initial reading above is that authored one, so it is not read twice.
  const pristineEquation = useMemo(
    () => (recordHoldsEquation(normalizedRecord) ? getInitialEquation(question, null).equation : initialEquation),
    [question],
  );
  const localDraftKey = draftKey ? `${draftKey}:step-algebra` : null;
  // Read through the draft's own shape first (algebraDraftState.js): a field
  // of the wrong kind is dropped before anything draws it.
  const rawSavedDraft = useMemo(() => readCheckedQuestionDraft(localDraftKey, null, { normalize: ALGEBRA_DRAFT_CHECK, field: 'step-algebra' }), [localDraftKey]);
  // Pending moves are derived engine state. Never trust an old serialized copy
  // after the algebra engine changes: that can resurrect UI requirements that
  // the current engine no longer considers mathematically necessary.
  const savedDraft = useMemo(
    () => rehydrateAlgebraDraft({ draft: rawSavedDraft, initialEquation, pristineEquation }),
    [rawSavedDraft, initialEquation, pristineEquation],
  );
  const [equation, setEquation] = useState(savedDraft?.equation || initialEquation);
  const [committedHistory, setCommittedHistory] = useState([]);
  // What each committed step DID, in words and classroom notation, for the
  // work history. Pushed by the same call that records the Undo snapshot and
  // popped by the same Undo, so the history can never disagree with the
  // equation. Unlike the Undo stack it is part of the draft: a reopened
  // question still shows how the student got here.
  const initialWorkStepsRef = useRef(Array.isArray(initialWorkSteps) ? initialWorkSteps : []);
  const [workSteps, setWorkSteps] = useState(savedDraft?.workSteps || initialWorkStepsRef.current);
  // A STEP TAKEN AS THE STUDENT LEAVES. A step settles (its animation) before
  // it is saved. A board closed in that time settles the step at once
  // (settleStep), and once it is accepted writes it to the draft
  // (pushCommittedEquation), so the question reopens with the step taken.
  const latestDraftRef = useRef(null);
  const afterClosingRef = useRef(null); // writes the draft, once the board has closed
  const settleNowRef = useRef(null);
  const settleStep = (settle, wait) => {
    const run = () => { settleNowRef.current = null; settle(); };
    const timer = window.setTimeout(run, wait);
    settleNowRef.current = () => { window.clearTimeout(timer); run(); };
  };
  const pushCommittedEquation = (snapshot, step = null) => {
    if (!snapshot?.left || !snapshot?.right) return;
    const copy = JSON.parse(JSON.stringify(snapshot));
    setCommittedHistory((current) => [...current.slice(-59), copy]);
    const after = step?.after?.left && step?.after?.right ? { left: step.after.left, right: step.after.right } : null;
    if (!after) return;
    const workStep = workStepOf(copy, step, after);
    setWorkSteps((current) => [...current, workStep].slice(-MAX_WORK_STEPS));
    afterClosingRef.current?.(step.after, workStep);
  };
  // One 1-5 support scale. `resolveSupportLevel` also reads the old
  // rigorous/exploratory values, so saved drafts and old assignment JSON keep
  // working without a migration pass.
  //
  // Where help is withheld (a DOL, quiz or secure Test) the QUESTION's level
  // is the only one read. A saved draft is device storage; on an assessment it
  // must not be able to bring back level 1, which does the opposite-side
  // arithmetic for the student. (A secure item arrives at level 5 — see
  // secureToolCertification — so this only ever closes a tampered draft.)
  const [supportLevel, setSupportLevel] = useState(
    () => resolveSupportLevel({ workspaceDifficulty: (hintsAllowed ? (savedDraft?.supportLevel ?? savedDraft?.mode) : null) ?? question.workspaceDifficulty ?? question.mode }),
  );
  const supportPolicy = getSupportPolicy(supportLevel);
  const allowAutoApply = Boolean(question?.supportPresentation?.algebraAutoApply);
  const allowPrefillFirstStep = Boolean(question?.supportEntitlements?.prefillFirstStep);
  // The operation value must begin blank. Carrying a default 2 into every new
  // operation encouraged accidental moves and made symbolic literal equations
  // look numeric before the student had chosen anything.
  const [operand, setOperand] = useState(savedDraft?.operand ?? '');
  // Partial distribution (factor placements not yet committed) persists
  // across navigation, same as every other in-progress move.
  const [distributionState, setDistributionState] = useState(savedDraft?.distributionState || null);
  // Factor, Split fraction, Cancel factors, Arrange terms (the Rewrite menu):
  // one open tool at a time, persisted, undone one decision at a time.
  const [structureTool, setStructureTool] = useState(savedDraft?.structureTool || null);
  const [pendingMove, setPendingMove] = useState(savedDraft?.pendingMove || null);
  const [crossedSides, setCrossedSides] = useState(savedDraft?.crossedSides || []);
  const [cancelledPairIds, setCancelledPairIds] = useState(savedDraft?.cancelledPairIds || {});
  const [simplificationAnswers, setSimplificationAnswers] = useState(savedDraft?.simplificationAnswers || {});
  const [simplificationFocusSignal, setSimplificationFocusSignal] = useState(0);
  const [promptAnswers, setPromptAnswers] = useState(savedDraft?.promptAnswers || {});
  // THE ONE SIMPLIFY CONTROL (student push Q): numbers multiplied, like terms
  // combined, a numeric fraction reduced, parentheses removed — each a part
  // the student chooses and simplifies, or a whole side they type. The
  // platform only checks; it never supplies a result. One plain-JSON slot,
  // persisted with the draft and undone one decision at a time.
  // A draft saved with an old tool open (Simplify arithmetic, Combine like
  // terms) arrives here already migrated (algebraDraftState.js).
  const [simplifyTool, setSimplifyTool] = useState(savedDraft?.simplifyTool || null);
  const [rewriteMenuOpen, setRewriteMenuOpen] = useState(false);
  const [simplifyFocusSignal, setSimplifyFocusSignal] = useState(0);
  const simplifyButtonRef = useRef(null);
  const rewriteButtonRef = useRef(null);
  // The whole drawn path, in coordinates local to the strike box, so the live
  // ink and the term rectangles share one space.
  const [stroke, setStroke] = useState(null); // { side, points: [{x,y}] } | null
  const strokeBoxRef = useRef(null);
  const [message, setMessage] = useState(null);
  const [dragOverSide, setDragOverSide] = useState(null);
  const [shake, setShake] = useState(false);
  const [savingStep, setSavingStep] = useState(false);
  const [cancelAnimating, setCancelAnimating] = useState(false);
  /*
   * ONE STEP COMMITTED AT A TIME (a review after #386). A balanced step settles
   * for 620 ms (its animation) before it is saved, and Check my
   * simplification, disabled only while the save ran, took a second press in
   * between: two clicks, a double click, Enter twice in the box or on the
   * button, a phone's second tap, in a composed question's step too. Each
   * committed the step again: 2 step grades and 2 work steps, both "Divided
   * both sides by 5" (stepAlgebraFirstOperand.mjs `double`). The check now
   * waits for the step to settle like Keep as written, and this mark, taken
   * in the event that begins a commit (commitMove, a pair cancelled with no
   * operation in hand) and given back once the step is committed or held,
   * refuses any second commit before then, from whatever control.
   */
  const stepCommitInFlightRef = useRef(false);
  // The cancellation sequence. `lockedStroke` is the line the student drew,
  // kept on screen after the pointer lifts so the strike reads as a decision
  // rather than as ink that vanished; `struckIndices` highlights what it went
  // through; `collapsingSides` runs the shrink just before the equation changes.
  const [lockedStroke, setLockedStroke] = useState(null); // { side, points }
  const [struckTerms, setStruckTerms] = useState(null); // { side, indices }
  const [collapsingSides, setCollapsingSides] = useState([]);
  const [balancePulse, setBalancePulse] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(prefersReducedMotion);
  useEffect(() => watchReducedMotion(setReducedMotion), []);
  /*
   * THE OPERATION THE STUDENT HAS PICKED UP, AND HAS NOT PLACED YET.
   *
   * `operand` was already durable, but on its own it restored to nothing the
   * student could see: the operand box only exists while an operation is armed.
   * A student who chose "subtract", typed 5, and walked to the next question
   * came back to a workspace that had forgotten both. This is unfinished work
   * before any step is committed, so it belongs in the same draft as the
   * operand — and it stays out of the step/attempt architecture entirely:
   * restoring an armed tile places nothing, commits nothing and grades nothing.
   */
  const [armedTile, setArmedTile] = useState(savedDraft?.armedTile || null); // { operation, sourceSide }
  const [operationFocusSignal, setOperationFocusSignal] = useState(0);
  const [mathToolsCollapseSignal, setMathToolsCollapseSignal] = useState(0);
  const [tapPlacementArmed, setTapPlacementArmed] = useState(false);
  const mobileInteraction = useMobileInteractionMode();
  const [placedOperationSides, setPlacedOperationSides] = useState([]);
  const [placedOperationPositions, setPlacedOperationPositions] = useState({});
  // React state updates are intentionally asynchronous. Operation placement is
  // different: the second side can be dropped before React has rendered the
  // first side's state update (especially on fast Chromebook pointer events).
  // Keep a synchronous mirror so a right-then-left or left-then-right pair is
  // evaluated against the latest placement, never a stale render closure.
  const placedOperationSidesRef = useRef([]);
  const placedOperationPositionsRef = useRef({});
  const [heldToken, setHeldToken] = useState(null); // { x, y, label }
  // Cues default to what the level says, and the student may still turn them
  // off. A level 4/5 workspace starts quiet rather than starting loud.
  // Cancellation cues are help: where the activity withholds hints they are
  // off, and the toggle that would turn them on is not offered.
  const [cancellationHintsEnabled, setCancellationHintsEnabled] = useState(
    () => hintsAllowed && getSupportPolicy(resolveSupportLevel({ workspaceDifficulty: question.workspaceDifficulty ?? question.mode })).showCancellationHints,
  );
  const [factorZoneHint, setFactorZoneHint] = useState(null); // { side, position } | null
  // The place the arrow keys chose on a focused side (student-a11y-3): { side, index } into keyboardPlacementSlots.
  const [keyboardSlot, setKeyboardSlot] = useState(null);
  const placementHintId = useId();
  // Placed, cancelled or undone: the operation leaves the student's hand, and the place chosen for it goes too.
  useEffect(() => { if (!tapPlacementArmed) setKeyboardSlot(null); }, [tapPlacementArmed]);
  const [selectedCancellationIndices, setSelectedCancellationIndices] = useState(savedDraft?.selectedCancellationIndices || {}); // { left: number[], right: number[] }
  const prefillAppliedRef = useRef(false);
  const dragRef = useRef(null); // { operation, label, pointerId }
  const dragOverSideRef = useRef(null);
  const factorZoneRef = useRef(null);
  const rafRef = useRef(null);
  const latestPointerRef = useRef(null);
  const equalsRef = useRef(null);
  const leftSideRef = useRef(null);
  const rightSideRef = useRef(null);
  const leftRailRef = useRef(null);
  const rightRailRef = useRef(null);
  const leftExpressionRef = useRef(null);
  const rightExpressionRef = useRef(null);

  useEffect(() => {
    placedOperationSidesRef.current = placedOperationSides;
  }, [placedOperationSides]);
  useEffect(() => {
    placedOperationPositionsRef.current = placedOperationPositions;
  }, [placedOperationPositions]);

  // ENTER IN THE OPERATION'S VALUE BOX ("Subtract what?") presses the one
  // button the box's card declares for Enter (answerEntryUx.js): Pick up, a
  // card action. Never Cancel or Apply to both sides, which declare nothing,
  // and nothing from an empty box. The box owns its Enter (MathInput
  // onSubmit), so the question's own Enter routing never takes it: once the
  // equation was solved, Enter here submitted the whole question.
  const boardRootRef = useRef(null);
  const operationComposerRef = useRef(null);
  const pressOperationEnterAction = useCallback(() => {
    const field = operationComposerRef.current?.querySelector('math-field');
    const decision = resolveToolEnterAction({ field, shell: boardRootRef.current });
    if (decision.kind === 'press') decision.target.click();
    else if (decision.kind === 'focus') focusForEnter(decision.target);
  }, []);

  // A CHARACTER TYPED AT THE TILE JUST CHOSEN goes into its box ("Divide by
  // what?") when the box is already on the page, with the cursor
  // (boardFocus.js): typed before the box's deferred focus, it went to the
  // tile, and that focus was then dropped as overtaken by the student's key.
  const typeIntoOperationBox = useCallback((event) => {
    typeAheadIntoOperand(event, operationComposerRef.current?.querySelector('math-field'));
  }, []);

  // AFTER A STEP IS COMMITTED the cursor goes back to the tile the move began
  // from, when the control that had it went with the step (boardFocus.js). A
  // deferred focus, so it goes through the question's authority: a press or
  // key since the commit began, or a focus anything else moved, cancels it.
  const deferredFocusHost = useDeferredFocusHost();
  const operationTileRef = useRef(null);
  const [stepCommitFocus, setStepCommitFocus] = useState(null);
  useEffect(() => {
    if (!stepCommitFocus) return undefined;
    const frame = window.requestAnimationFrame(() => {
      const { ticket, operation, side, phone } = stepCommitFocus;
      if (ticket && !deferredFocusHost?.isLive(ticket)) return;
      if (!focusFellToPage(document)) return;
      const label = OPERATIONS.find((item) => item.id === operation)?.label || '';
      const tile = operationTileAfterStep(boardRootRef.current, { label, side, phone });
      try {
        tile?.focus({ preventScroll: true });
      } catch {
        tile?.focus?.();
      }
    });
    return () => window.cancelAnimationFrame(frame);
  }, [stepCommitFocus, deferredFocusHost]);

  // The committed equation as LaTeX, once per equation: the board's
  // data-math-state, the operand keyboard's letters and the reported work all read it.
  // A side can be one the student typed that the parser cannot read on its
  // own: the simplification check reads "1) + (2" inside "(1) + (2) - (3)",
  // and a host that grades no step (a composed question's balance step, the
  // systems workspace, Rewrite Linear Form) commits it. It is drawn as
  // written (typedMathLatex.js); thrown, the question crashed, and a saved
  // draft or record holding such a side crashed it on every load.
  const equationLatex = useMemo(() => (equation ? equationLatexOrText(equation) : ''), [equation]);
  const operationContextSymbols = useMemo(() => extractEquationSymbols(
    question?.equation,
    question?.formula,
    equationLatex,
    question?.solveFor,
    equation?.variable,
  ), [question?.equation, question?.formula, question?.solveFor, equation, equationLatex]);

  // THE PROBLEM THE RESET BELOW SETS UP, NOT EVERY FIELD OF THE QUESTION
  // (TL16, A2-117). The question's content also changes when the problem does
  // not: a support-plan revision the teacher saves while the student works
  // (App applies it at once) or the adaptive band moving generates it again
  // with new presentation. On a question that opened with no draft, that reset
  // the board under the student — the operation they had picked, the number
  // they were typing, the step they had placed. Only a new equation, support
  // level, first-step support or draft is a new problem.
  const problemKey = useMemo(
    () => JSON.stringify([localDraftKey, pristineEquation, question.workspaceDifficulty ?? question.mode ?? null, Boolean(question.prefillFirstStep)]),
    [localDraftKey, pristineEquation, question.workspaceDifficulty, question.mode, question.prefillFirstStep],
  );
  // With no draft the board starts as this problem set up (the state above is
  // read from the question), so the first render is not set up again: that
  // drew the whole solver a second time with an equal equation, a new object,
  // and worked out every reading of it twice, mathjs included.
  const problemSetUpRef = useRef(savedDraft ? null : problemKey);

  useEffect(() => {
    if (savedDraft) return;
    if (problemSetUpRef.current === problemKey) return;
    problemSetUpRef.current = problemKey;
    setCommittedHistory([]);
    // getInitialEquation returns { equation, error }, not an equation. Putting
    // the wrapper into state left `equation.left` undefined on every question
    // change that had no saved draft — which is every fresh question after the
    // first — and the workspace rendered empty.
    setEquation(getInitialEquation(question, normalizeQuestionRecord(questionRecord)).equation);
    setSupportLevel(resolveSupportLevel({ workspaceDifficulty: question.workspaceDifficulty ?? question.mode }));
    setOperand('');
    setDistributionState(null);
    setStructureTool(null);
    setWorkSteps(initialWorkStepsRef.current);
    setPendingMove(null);
    setCrossedSides([]);
    setCancelledPairIds({});
    setSelectedCancellationIndices({});
    setSimplificationAnswers({});
    setPromptAnswers({});
    setSimplifyTool(null);
    setRewriteMenuOpen(false);
    setSelectedCancellationIndices({});
    setMessage(null);
    setArmedTile(null);
    setTapPlacementArmed(false);
    setPlacedOperationSides([]);
    setPlacedOperationPositions({});
    setTapPlacementArmed(false);
  }, [question, savedDraft]);

  // A saved draft skips the fresh-question reset block above, so clear Undo
  // history explicitly whenever the problem (or its draft) changes. History
  // belongs to this mounted work session; it is not reconstructed from old
  // server state and can never leak into the next problem — and the same
  // problem generated again keeps it, like the board (problemKey).
  useEffect(() => {
    setCommittedHistory([]);
  }, [problemKey]);

  useEffect(() => {
    // A JSON author cannot turn this on for the whole class. The automatic
    // first-step support only runs when the student's support profile granted
    // the matching entitlement.
    if (!question.prefillFirstStep || !allowPrefillFirstStep || savedDraft || prefillAppliedRef.current || disabled) return;
    // The same pre-filled step the server accepts as a starting point for step
    // credit (stepAlgebraStepVerification.mjs prefilledFirstStep). A
    // pre-filled anchor is optional and never blocks the question: no
    // suggestion, or one the engine cannot apply, leaves the equation as is.
    const prefill = prefilledFirstStep(initialEquation);
    if (!prefill) return;
    prefillAppliedRef.current = true;
    setEquation(prefill.equation);
    setMessage({ tone: 'growth', text: `The first balanced step was pre-filled: ${describeOperation(prefill.suggestion.operation, prefill.suggestion.operand)}. Continue from the resulting equation.` });
  }, [question.prefillFirstStep, allowPrefillFirstStep, savedDraft, initialEquation, disabled]);

  useEffect(() => {
    writeQuestionDraft(localDraftKey, {
      algebraDraftVersion: ALGEBRA_DRAFT_VERSION,
      equation,
      supportLevel,
      operand,
      distributionState,
      structureTool,
      workSteps,
      armedTile,
      // What the student did, not the engine's analysis of it: that carries the
      // equation's solution, which a student-readable draft must not, and the
      // server backup refuses it (algebraDraftState.js).
      pendingMove: pendingMoveDraft(pendingMove),
      crossedSides,
      cancelledPairIds,
      selectedCancellationIndices,
      simplificationAnswers,
      promptAnswers,
      // The open Simplify slot. The old like-terms fields are no longer
      // written: a draft that had them was migrated when it opened.
      simplifyTool,
    });
    latestDraftRef.current = { key: localDraftKey, supportLevel, promptAnswers, workSteps };
  }, [localDraftKey, equation, supportLevel, operand, distributionState, structureTool, workSteps, armedTile, pendingMove, crossedSides, cancelledPairIds, selectedCancellationIndices, simplificationAnswers, promptAnswers, simplifyTool]);

  // The board closes: a step still settling is saved now, and its draft is
  // written here, because the effect above will not run again.
  useEffect(() => {
    afterClosingRef.current = null;
    return () => {
      const { key, ...draft } = latestDraftRef.current;
      afterClosingRef.current = (after, workStep) => writeQuestionDraft(key, draftAfterStep(draft, after, workStep), { edit: true });
      settleNowRef.current?.();
    };
  }, []);

  // THE WORK THIS WORKSPACE REPORTS: the committed equation and the typed
  // prompt answers — student work only, never a verdict or the objective.
  const gradingWork = useMemo(() => equationWorkspaceWork({ equation, promptAnswers }), [equation, promptAnswers]);

  useEffect(() => {
    if (!equation?.left || !equation?.right) return;
    // The verdict comes ONLY from the shared grader — the function the server
    // runs on these same bytes (functions/shared/serverGrading/
    // stepAlgebraWorkspaceGrading.mjs): solved for the question's objective,
    // the same solutions as the question's original equation, every prompt.
    const result = gradeToolCheck(workGraderForQuestion(question), question, gradingWork);
    const objective = result.parts.find((part) => part.id === 'algebra-objective');
    const promptParts = result.parts.filter((part) => part.id !== 'algebra-objective');
    const shared = answerStateFromSharedGrading(result, {
      questionDetails: objective?.isComplete
        ? `Solved step-by-step: $${equationLatex}$. ${promptParts.map((part) => `${part.label}: ${part.response}`).join('; ')}`
        : `Current equation: $${equationLatex}$`,
    });
    onStateChange({
      ...shared,
      // The workspace's own response key, which composed workflows store as
      // the stage's answer. The raw work travels separately as toolResponse.
      responseKey: shared.isComplete ? `${equationLatex}|${JSON.stringify(promptAnswers)}` : '',
      // The full equation (never the 240-character part copy): the work
      // history, My Math Path's raw builder and the Systems Workspace embed
      // all read it.
      parts: objective
        ? shared.parts.map((part) => (part.id === 'algebra-objective' ? { ...part, response: equationLatex } : part))
        : [{ id: 'algebra-objective', label: question.objective?.label || 'Solve the equation', isComplete: false, isCorrect: false, response: equationLatex }],
    });
  }, [equation, gradingWork, question, promptAnswers, onStateChange, equationLatex]);

  useEffect(() => {
    onWorkStepsChange?.(workSteps);
  }, [workSteps, onWorkStepsChange]);

  useEffect(() => {
    if (equation?.left && equation?.right) onEquationChange?.(equation);
  }, [equation, onEquationChange]);

  // A structure tool belongs to the equation it was opened on. If that equation
  // changes by any route (a commit, an Undo), the tool's decisions no longer
  // describe the mathematics on screen, so it closes.
  useEffect(() => {
    if (structureTool && equation && structureTool.equationKey !== equationKey(equation)) setStructureTool(null);
  }, [structureTool, equation]);

  // Simplify stays open across its own commits while parts are left (the
  // student usually has more to simplify), but its choices belong to the equation they were made on:
  // a changed equation keeps the tool open with nothing chosen.
  useEffect(() => {
    if (!simplifyTool || !equation) return;
    const key = equationKey(equation);
    if (simplifyTool.equationKey !== key) setSimplifyTool(sanitizeSimplifyState(simplifyTool, key) || openSimplify(key));
  }, [simplifyTool, equation]);

  const hasDistributionProgress = Boolean(distributionState?.placedIndices?.length || distributionState?.armed);
  // The board's regions and every part Simplify can act on, from the math tree.
  const simplifyRegions = useMemo(() => (equation?.left && equation?.right ? [
    { key: 'left', label: 'left side', expression: equation.left, variable: equation.variable || 'x' },
    { key: 'right', label: 'right side', expression: equation.right, variable: equation.variable || 'x' },
  ] : []), [equation]);
  // Read only while Simplify is open: nothing else shows them (the board's
  // highlights, the panel's parts, a tap on a term). Kept by the board's text
  // (committedEquationFacts.js), and worked out while the student reads (below).
  const simplifyOpen = Boolean(simplifyTool);
  const simplifyParts = useMemo(() => {
    if (!simplifyOpen) return NO_SIMPLIFY_PARTS;
    try { return simplifyPartsFor(simplifyRegions); } catch { return []; }
  }, [simplifyRegions, simplifyOpen]);
  // WHILE THE STUDENT READS: the client's mathjs parser (which Simplify, the
  // Rewrite tools and a division's fraction checks parse through) and the
  // parts Simplify would show for this equation, built a step at a time in
  // idle time and never inside a key or a press (idleMathSteps.js), so the
  // question's first frame does not build them and opening Simplify does not
  // wait for them. A new equation starts again; leaving the question stops.
  useEffect(() => takeStepsWhenIdle([
    ...clientParserSteps(),
    wholeIdlePeriod(() => simplifyPartsFor(simplifyRegions)),
  ]), [simplifyRegions]);
  // After the commit that leaves nothing to simplify, Simplify closes so the
  // confirmation is not pushed under the action bar, and focus goes back to
  // the Simplify button.
  const closeSimplifyWhenDoneRef = useRef(false);
  useEffect(() => {
    if (!closeSimplifyWhenDoneRef.current) return;
    closeSimplifyWhenDoneRef.current = false;
    if (simplifyParts.length) return;
    setSimplifyTool(null);
    window.requestAnimationFrame(() => simplifyButtonRef.current?.focus());
  }, [simplifyParts]);

  const simplificationPromptVisible = Boolean(
    pendingMove?.simplificationTargets?.length
    && pendingMove.requiredCancellationSides.every((side) => crossedSides.includes(side)),
  );

  useEffect(() => {
    if (!simplificationPromptVisible) return;
    // This prompt appears as a consequence of the student's completed algebra
    // move. Put the caret in its first response field immediately so the next
    // action can be typing; do not make the student click the newly appeared box.
    setSimplificationFocusSignal((signal) => signal + 1);
  }, [simplificationPromptVisible, pendingMove]);

  const hasTransientUndo = Boolean(
    pendingMove
    || crossedSides.length
    || Object.keys(cancelledPairIds).some((side) => cancelledPairIds[side]?.length)
    || Object.values(selectedCancellationIndices).some((indices) => indices?.length)
    || Object.keys(simplificationAnswers).length
    || Boolean(simplifyTool)
    || armedTile
    || placedOperationSides.length
    || tapPlacementArmed
    || String(operand || '').trim()
    || hasDistributionProgress
    || Boolean(structureTool)
  );

  useEffect(() => {
    onUndoStateChange?.({
      canUndo: hasTransientUndo || committedHistory.length > 0,
      onUndo: () => {
        const answerKeys = Object.keys(simplificationAnswers);
        const pairSides = Object.keys(cancelledPairIds).filter((side) => cancelledPairIds[side]?.length);
        const hasSelectedCancellation = Object.values(selectedCancellationIndices)
          .some((indices) => indices?.length);
        const hasOperationStaging = Boolean(
          armedTile
          || placedOperationSides.length
          || tapPlacementArmed
          || String(operand || '').trim()
        );

        if (answerKeys.length) {
          setSimplificationAnswers((current) => {
            const next = { ...current };
            delete next[answerKeys[answerKeys.length - 1]];
            return next;
          });
        } else if (hasSelectedCancellation) {
          setSelectedCancellationIndices({});
        } else if (pairSides.length) {
          const side = pairSides[pairSides.length - 1];
          setCancelledPairIds((current) => ({ ...current, [side]: current[side].slice(0, -1) }));
          setCrossedSides((current) => current.filter((entry) => entry !== side));
        } else if (crossedSides.length) {
          setCrossedSides((current) => current.slice(0, -1));
        } else if (pendingMove) {
          setPendingMove(null);
          setCancelledPairIds({});
          setSelectedCancellationIndices({});
          setSimplificationAnswers({});
        } else if (simplifyTool) {
          // One decision inside Simplify: the last text typed, the last sign
          // chosen, the part chosen. With none left, Simplify itself closes.
          setSimplifyTool((current) => (simplifyHasDecisions(current) ? undoSimplify(current) : null));
        } else if (structureTool) {
          // One decision inside the open structure tool: the last prime factor
          // chosen, the last denominator placed, the last cancelled pair. With
          // nothing left to back out, the tool itself closes.
          setStructureTool((current) => undoStructureTool(current));
        } else if (distributionState?.placedIndices?.length) {
          // Before commit, undo removes the last factor placement.
          setDistributionState((current) => undoDistributionPlacement(current));
        } else if (distributionState?.armed) {
          setDistributionState((current) => disarmDistributionFactorState(current));
        } else if (hasOperationStaging) {
          setArmedTile(null);
          setOperand('');
          setPlacedOperationSides([]);
          setPlacedOperationPositions({});
          setTapPlacementArmed(false);
        } else if (committedHistory.length) {
          // The history entry that step wrote goes with it — popped here, not
          // inside the updater below, so it happens exactly once per Undo.
          setWorkSteps((steps) => steps.slice(0, -1));
          setCommittedHistory((current) => {
            if (!current.length) return current;
            const previous = current[current.length - 1];
            setEquation(previous);
            setStructureTool(null);
            setPendingMove(null);
            setCrossedSides([]);
            setCancelledPairIds({});
            setSelectedCancellationIndices({});
            setSimplificationAnswers({});
            setSimplifyTool(null);
            setArmedTile(null);
            setOperand('');
            setDistributionState(null);
            setPlacedOperationSides([]);
            setPlacedOperationPositions({});
            setTapPlacementArmed(false);
            setMessage({ tone: 'growth', text: 'Last completed algebra step undone.' });
            return current.slice(0, -1);
          });
          return;
        }

        setMessage({ tone: 'growth', text: 'The pending algebra action was undone before it changed your saved equation.' });
      },
      label: committedHistory.length && !hasTransientUndo
        ? 'Undo the last completed algebra step'
        : 'Undo the pending algebra action',
    });
    return () => onUndoStateChange?.(null);
  }, [
    armedTile,
    cancelledPairIds,
    committedHistory,
    crossedSides,
    distributionState,
    hasTransientUndo,
    onUndoStateChange,
    operand,
    pendingMove,
    placedOperationSides,
    simplifyTool,
    selectedCancellationIndices,
    simplificationAnswers,
    structureTool,
    tapPlacementArmed,
  ]);

  /*
   * A STEP THIS DEVICE COULD NOT SAVE IS NOT APPLIED (pass 3, wave 7).
   *
   * The host answers STEP_NOT_QUEUED when the durable outbox write fails
   * (App.jsx handleStepGrade): nothing was recorded. The step is then not
   * committed — no new equation, no history entry, no "step complete" — and
   * whatever the student staged stays on the board. One alert says so, and
   * "Apply the step again" repeats the same step while the equation is
   * still the one it was taken on. True when the caller must stop.
   */
  // Everything the student has staged. A held step belongs to the staging it
  // was taken with (review S1): any change — a tile or an operand armed,
  // Simplify, a Rewrite tool, a distribution, a typed simplification, a
  // cancellation mark — retires its alert and button, so "Apply the step
  // again" can never apply an older step over newer staging.
  const stagingKey = useMemo(() => {
    try {
      return JSON.stringify([
        equation?.left, equation?.right, pendingMove, armedTile, operand, placedOperationSides,
        placedOperationPositions, tapPlacementArmed, simplifyTool, structureTool, rewriteMenuOpen, distributionState,
        simplificationAnswers, crossedSides, cancelledPairIds, selectedCancellationIndices,
      ]);
    } catch {
      return '';
    }
  }, [equation, pendingMove, armedTile, operand, placedOperationSides, placedOperationPositions, tapPlacementArmed,
    simplifyTool, structureTool, rewriteMenuOpen, distributionState, simplificationAnswers, crossedSides, cancelledPairIds,
    selectedCancellationIndices]);
  const stagingKeyRef = useRef(stagingKey);
  stagingKeyRef.current = stagingKey;
  useEffect(() => {
    setMessage((current) => (current?.notQueued && current.stagingKey !== stagingKey ? null : current));
  }, [stagingKey]);

  const holdUnsavedStep = (result, retry) => {
    if (!isStepNotQueued(result)) return false;
    // The staging as it stands now (the latest render), not as this commit's
    // closure saw it: a cancellation's last mark lands before the commit.
    setMessage({ tone: 'error', text: result.message, notQueued: true, retry, stagingKey: stagingKeyRef.current, heldAt: Date.now() });
    return true;
  };

  // A REFUSED STEP IS TWO THINGS. The refusal note (onSlip) is sent for every
  // refusal, a mistake or not: Show the Step counts it, and two open "Answer
  // without this step" (ShowTheStep.jsx), so a student who cannot yet type
  // readable mathematics is still offered the way out. The visual shake says
  // "that was wrong", so it is only for a mistake (refusalShake.js).
  const noteRefusal = () => {
    onSlip?.();
  };
  const shakeBoard = () => {
    setShake(false);
    window.requestAnimationFrame(() => {
      setShake(true);
      window.setTimeout(() => setShake(false), 480);
    });
  };
  const triggerShake = () => {
    noteRefusal();
    shakeBoard();
  };
  // A refusal for this reason: always noted, shaken only for a mistake.
  const refuseStep = (reason) => {
    noteRefusal();
    if (refusalShakes(reason)) shakeBoard();
  };

  // A balanced move's step: committed (BALANCED_MOVE), or a rejected
  // cancellation/simplification of the pending move (REJECTED_MOVE, a slip).
  // Credit, attempt use (none, decision D1) and the saved state come from the
  // shared definitions; the raw work travels with them so the server can
  // derive the same credit.
  const saveStep = async ({ move, action, equationAfter = equation }) => {
    if (!onStepGrade) return null;
    setSavingStep(true);
    try {
      const stepGrade = equationMoveStepGrade({ action, move, supportLevel, before: equation, after: equationAfter, question });
      const progressed = equationStepWithProgress({
        stepGrade,
        statePatch: stepGrade.accepted
          ? equationStatePatch({ equation: equationAfter, supportLevel, stepNumber: Number(normalizedRecord.algebraState?.stepNumber || 0) + 1 })
          : rejectedMoveStatePatch(move),
      }, { record: normalizedRecord, move, before: equation, after: equationAfter, start: pristineEquation });
      return await onStepGrade({
        stepGrade: progressed.stepGrade,
        statePatch: progressed.statePatch,
        countsAttempt: stepActionCountsAttempt(action, { attemptsDoNotExpire }),
        stepWork: equationStepWork({
          action,
          before: equation,
          after: action === STEP_ACTIONS.BALANCED_MOVE ? equationAfter : null,
          move,
          supportLevel,
          zeroVariable: stepWorkContext?.zeroVariable || null,
        }),
      });
    } finally {
      setSavingStep(false);
    }
  };

  const commitMove = async (move, { resolution = 'normal', crossedSidesOverride = null } = {}) => {
    // One commit at a time (stepCommitInFlightRef): a second press while this
    // step settles commits nothing.
    if (stepCommitInFlightRef.current) return;
    stepCommitInFlightRef.current = true;
    // Taken as the student commits (their Enter, Check or last cross-out), so
    // anything they do while the step settles outranks the focus below.
    const focusTicket = deferredFocusHost?.ticket({ since: 'now', channel: 'step-commit' }) || null;
    setCancelAnimating(true);
    setCollapsingSides(move.requiredCancellationSides || []);
    const settle = async () => {
      const verdict = evaluateMove(move, supportLevel);
      const normalizedSimplificationAnswers = Object.fromEntries(
        Object.entries(simplificationAnswers || {}).map(([side, value]) => [side, latexToExpression(value)]),
      );
      const resolvedCrossedSides = Array.isArray(crossedSidesOverride) ? crossedSidesOverride : crossedSides;
      const nextEquation = resolution === 'simplified'
        ? resolveEquationAfterStudentSimplification(move, normalizedSimplificationAnswers, resolvedCrossedSides)
        : resolution === 'keep'
          ? resolveEquationAfterKeepingMove(move, resolvedCrossedSides)
          : resolveEquationAfterMove(move, supportLevel, resolvedCrossedSides);
      // Through the cache, so the render that shows this equation does not ask again.
      const nextSolved = equationIsSolved(nextEquation);
      // Isolated but not yet in the final form the step requires (x = −50/8):
      // say what is left instead of "Move applied", which reads as if the
      // student should keep operating on a finished-looking equation.
      const nextFinalFormIssue = nextSolved ? null : finalFormIssue(nextEquation);

      // Persist the equation the student actually sees. A refresh should never
      // silently replace their intentionally-unsimplified work with the engine's
      // prettiest equivalent form. (Its credit — 2 when efficient, 1 when
      // merely valid — is equationMoveStepGrade's.)
      const saved = await saveStep({ move, action: STEP_ACTIONS.BALANCED_MOVE, equationAfter: nextEquation });
      if (holdUnsavedStep(saved, () => commitMove(move, { resolution, crossedSidesOverride }))) {
        setCancelAnimating(false);
        setCollapsingSides([]);
        return;
      }
      pushCommittedEquation(equation, balancedStep(move, nextEquation));
      setEquation(nextEquation);
      setPendingMove(null);
      setCrossedSides([]);
      setCancelledPairIds({});
      setSimplificationAnswers({});
      setSelectedCancellationIndices({});
      setOperand('');
      // A completed mathematical commit must leave no operation-staging state
      // behind. Otherwise Universal Undo sees the stale staging as the newest
      // undoable action and only clears the UI instead of restoring the
      // previous committed equation.
      setArmedTile(null);
      setPlacedOperationSides([]);
      setPlacedOperationPositions({});
      setTapPlacementArmed(false);
      setDragOverSide(null);
      setFactorZoneHint(null);
      setCancelAnimating(false);
      setCollapsingSides([]);
      setLockedStroke(null);
      setStruckTerms(null);
      setStepCommitFocus({
        ticket: focusTicket,
        operation: operationTileRef.current?.operation || move.operation,
        side: operationTileRef.current?.sourceSide || 'left',
        phone: Boolean(mobileInteraction?.isMobile),
      });
      setBalancePulse(true);
      window.setTimeout(() => setBalancePulse(false), motionDuration(700, reducedMotion, { floor: 60 }));
      // "Continue from the equation shown" has to be true: a committed step can
      // leave the board under the sticky task card (see workspaceReveal.js).
      // Phones keep their own vertical-only focus scrolling.
      if (!mobileInteraction?.isMobile) {
        window.requestAnimationFrame(() => {
          const equals = equalsRef.current;
          if (equals && workspaceNeedsReveal(equals.getBoundingClientRect(), window.innerHeight)) {
            equals.scrollIntoView?.({ block: 'center', inline: 'nearest', behavior: reducedMotion ? 'auto' : 'smooth' });
          }
        });
      }
      if (!verdictsShown) {
        setMessage({
          tone: 'neutral',
          text: nextSolved
            ? solvedBoardWords(nextEquation, { verdictsShown: false })
            : nextFinalFormIssue
              ? finalFormIssueMessage(nextFinalFormIssue)
              : 'Move applied. Continue from the equation shown.',
        });
        return;
      }
      setMessage({
        tone: nextSolved ? 'success' : nextFinalFormIssue ? 'growth' : move.productive ? 'success' : 'growth',
        text: nextSolved
          ? solvedBoardWords(nextEquation)
          : nextFinalFormIssue
            ? finalFormIssueMessage(nextFinalFormIssue)
            : resolution === 'keep'
            ? 'Balanced move kept as written. Continue solving from this equivalent equation.'
            : move.productive
              ? 'Balanced step complete. Continue from the equation shown.'
              : verdict.message,
      });
    };
    // Committed, held for "Apply the step again", or failed: the next commit may begin.
    settleStep(() => { settle().finally(() => { stepCommitInFlightRef.current = false; }); }, motionDuration(620, reducedMotion, { floor: 40 }));
  };

  const hasPartialCancellationSelection = () => Object.values(selectedCancellationIndices || {})
    .some((indices) => Array.isArray(indices) && indices.length > 0);

  const keepPendingMoveAsWritten = async () => {
    if (!pendingMove || savingStep || cancelAnimating) return;
    if (hasPartialCancellationSelection()) {
      setMessage({ tone: 'growth', text: 'Finish or undo the cancellation marks you already started before keeping this move as written.' });
      return;
    }
    await commitMove(pendingMove, { resolution: 'keep' });
  };

  const clearOperationStaging = () => {
    setArmedTile(null);
    setTapPlacementArmed(false);
    setPlacedOperationSides([]);
    setPlacedOperationPositions({});
    setOperand('');
  };

  const closeSimplifyTool = ({ returnFocus = false } = {}) => {
    setSimplifyTool(null);
    if (returnFocus) window.requestAnimationFrame(() => simplifyButtonRef.current?.focus());
  };

  // ONE SIMPLIFY (student push Q). Pressing it highlights every simplifiable
  // part on the board; pressing it again closes it.
  const toggleSimplifyTool = () => {
    if (disabled || savingStep || cancelAnimating) return;
    if (pendingMove) {
      setMessage({
        tone: 'growth',
        text: 'Finish the balanced operation already in progress first. After that, Simplify is available again.',
      });
      return;
    }
    if (simplifyTool) {
      closeSimplifyTool();
      setMessage(null);
      return;
    }
    clearOperationStaging();
    setDistributionState(null);
    setStructureTool(null);
    setRewriteMenuOpen(false);
    setSimplifyTool(openSimplify(equationKey(equation)));
    setSimplifyFocusSignal((signal) => signal + 1);
    setMessage(null);
  };

  // A tap on a highlighted board term chooses the part it belongs to. A term
  // in two parts (2x in a product's like-term group) alternates between them.
  const chooseSimplifyFromTerm = (side, termIndex) => {
    if (!simplifyTool || disabled) return;
    const candidates = partsForTerm(simplifyParts, side, termIndex);
    if (!candidates.length) return;
    const currentIndex = candidates.findIndex((part) => part.id === simplifyTool.partId);
    const next = candidates[(currentIndex + 1) % candidates.length];
    setSimplifyTool((current) => chooseSimplifyPart(current, next.id));
    setMessage(null);
  };

  // A side rewritten into an equivalent form — a Simplify part or a whole side,
  // a Rewrite-menu tool, distribution, cancellation —
  // earns the shared rewrite credit, and carries the two equations as its raw
  // work so the server can check the rewrite and derive the same credit.
  const rewriteStepPayload = (beforeEquation, nextEquation, { kind, label }) => ({
    ...equationStepWithProgress({
      stepGrade: equationRewriteStepGrade({ kind, label, supportLevel, before: beforeEquation, after: nextEquation, question }),
      statePatch: equationStatePatch({
        equation: nextEquation,
        supportLevel,
        stepNumber: Number(normalizedRecord.algebraState?.stepNumber || 0) + 1,
      }),
    }, { record: normalizedRecord, before: beforeEquation, after: nextEquation, start: pristineEquation }),
    countsAttempt: stepActionCountsAttempt(STEP_ACTIONS.REWRITE),
    stepWork: equationStepWork({
      action: STEP_ACTIONS.REWRITE,
      kind,
      label,
      before: beforeEquation,
      after: nextEquation,
      supportLevel,
      zeroVariable: stepWorkContext?.zeroVariable || null,
    }),
  });

  const persistStudentRewrite = async (beforeEquation, nextEquation, changedSides, {
    kind = 'student-rewrite',
    label = equationRewriteLabel('student-rewrite', changedSides),
  } = {}) => {
    if (!onStepGrade) return null;
    setSavingStep(true);
    try {
      return await onStepGrade(rewriteStepPayload(beforeEquation, nextEquation, { kind, label }));
    } finally {
      setSavingStep(false);
    }
  };

  // One checked Simplify step: a part (product, like terms, fraction,
  // parentheses, a factor of 1) or a whole side the student typed. The engine
  // has already proved it equal and simpler; this commits it with the same
  // rewrite credit every rewrite earns, under a step kind the server accepts.
  const commitSimplifyResult = async (result) => {
    if (!result?.ok || !equation || disabled || savingStep || cancelAnimating || pendingMove) return false;
    const beforeEquation = equation;
    const nextEquation = { ...equation, [result.region]: result.expression };
    if (nextEquation[result.region] === beforeEquation[result.region]) return false;
    // The label the server records for these kinds (its own text, GR26), so
    // the two records stay equal; any other kind is named by its description.
    const label = ['student-rewrite', 'combine-like-terms', 'inline-term-rewrite'].includes(result.step.kind)
      ? equationRewriteLabel(result.step.kind, [result.region])
      : result.step.description;
    const saved = await persistStudentRewrite(beforeEquation, nextEquation, [result.region], { kind: result.step.kind, label });
    if (holdUnsavedStep(saved, () => commitSimplifyResult(result))) return false;
    pushCommittedEquation(beforeEquation, { ...result.step, after: nextEquation });
    closeSimplifyWhenDoneRef.current = true;
    setEquation(nextEquation);
    setBalancePulse(true);
    window.setTimeout(() => setBalancePulse(false), motionDuration(650, reducedMotion, { floor: 60 }));
    setMessage({
      tone: 'success',
      text: `${result.step.description}. You did the algebra; MathMaster only checked it.`,
    });
    return true;
  };

  // DISTRIBUTION: copy an outside factor to every signed term of an additive
  // parenthetical group, e.g. `-(2/3)(x + 3)`. This is its own algebra step,
  // separate from simplification: committing leaves the expanded products
  // unsimplified (`(-2/3)(x) + (-2/3)(3)`), and Simplify (its product parts)
  // is what evaluates them afterward. See algebraDistributionModel.js.
  const distributable = useMemo(() => detectDistributableGroup(equation), [equation]);
  const autoDistributionOpenedForRef = useRef('');

  useEffect(() => {
    if (!autoOpenDistribution || !distributable || disabled || savingStep || cancelAnimating || pendingMove || distributionState) return;
    const equationKey = `${equation?.left || ''}=${equation?.right || ''}`;
    if (!equationKey || autoDistributionOpenedForRef.current === equationKey) return;
    autoDistributionOpenedForRef.current = equationKey;
    setArmedTile(null);
    setTapPlacementArmed(false);
    setPlacedOperationSides([]);
    setPlacedOperationPositions({});
    setOperand('');
    setSimplifyTool(null);
    setRewriteMenuOpen(false);
    setStructureTool(null);
    setDistributionState(initDistributionState(distributable));
    setMessage({
      tone: 'growth',
      text: inlineExpressionTools
        ? 'The substitution created a distributive step. Work directly on the equation.'
        : 'The substitution created a distributive step. Apply the outside factor to each term, then use Simplify.',
    });
  }, [
    autoOpenDistribution,
    distributable,
    disabled,
    savingStep,
    cancelAnimating,
    pendingMove,
    distributionState,
    equation,
    inlineExpressionTools,
  ]);

  const openDistributionTool = () => {
    if (disabled || savingStep || cancelAnimating || pendingMove || !distributable) return;
    setArmedTile(null);
    setTapPlacementArmed(false);
    setPlacedOperationSides([]);
    setPlacedOperationPositions({});
    setOperand('');
    setSimplifyTool(null);
    setRewriteMenuOpen(false);
    setStructureTool(null);
    setDistributionState(initDistributionState(distributable));
    setMessage(null);
  };

  const cancelDistribution = () => setDistributionState(null);

  const armDistributionFactor = () => {
    if (disabled) return;
    setDistributionState((current) => armDistributionFactorState(current));
  };

  const placeDistributionFactor = (termIndex) => {
    if (disabled) return;
    setDistributionState((current) => placeDistributionTermState(current, termIndex));
  };

  const commitDistributionStep = async () => {
    if (disabled || savingStep || cancelAnimating || !isDistributionComplete(distributionState)) return;
    const nextEquation = commitDistribution(equation, distributionState, {
      simplifyProducts: simplifyDistributedProducts,
    });
    if (!nextEquation) return;
    if (onStepGrade) {
      setSavingStep(true);
      try {
        const saved = await onStepGrade(rewriteStepPayload(equation, nextEquation, {
          kind: 'distribution',
          label: `Distribute ${distributionState.factorText} over (${distributionState.groupText})`,
        }));
        if (holdUnsavedStep(saved, () => commitDistributionStep())) return;
      } finally {
        setSavingStep(false);
      }
    }
    pushCommittedEquation(equation, describedStep('distribution', ['Distributed ', { latex: distributionState.factorLatex }, ` on the ${distributionState.side} side`], nextEquation));
    setEquation(nextEquation);
    setDistributionState(null);
    setBalancePulse(true);
    window.setTimeout(() => setBalancePulse(false), motionDuration(650, reducedMotion, { floor: 60 }));
    setMessage({
      tone: 'success',
      text: inlineExpressionTools
        ? 'Distribution complete.'
        : simplifyDistributedProducts
          ? 'Distribution complete. The individual products are evaluated; use Simplify to combine like terms next.'
          : 'Distribution complete. The products are not simplified yet — use Simplify to multiply them out, or continue solving.',
    });
  };

  // THE REWRITE MENU: Factor, Split fraction, Cancel factors, Arrange terms
  // (rewriteMenu.js). Each is offered only when the committed equation
  // has the structure it acts on (see algebraStructureTools.js), works directly
  // on the equation, and changes nothing until the student commits it. A side
  // that already shows a cancellation pair keeps that interaction instead.
  const cancellationActiveSides = useMemo(() => {
    if (!equation || pendingMove) return [];
    return ['left', 'right'].filter((side) => {
      try {
        return Boolean(committedCancellationModel(equation, side)?.pairs?.length);
      } catch {
        return false;
      }
    });
  }, [equation, pendingMove]);
  const lineObjective = ['slopeIntercept', 'factoredLinear', 'linearStandardForm'].includes(equation?.objective?.kind);
  // Reordering terms is part of reaching a line's written form; ordinary
  // solving does not need it offered on every multi-term side.
  const structureOptions = useMemo(
    () => rewriteMenuOptions(pendingMove ? null : equation, { excludeSides: cancellationActiveSides, allowArrange: lineObjective }),
    [equation, pendingMove, cancellationActiveSides, lineObjective],
  );
  const rewriteEntries = rewriteMenuEntries(structureOptions, structureTool?.kind || null);

  const updateStructureTool = (change) => setStructureTool((current) => (current ? (change(current) ?? current) : current));

  const toggleStructureTool = (kind) => {
    if (disabled || savingStep || cancelAnimating) return;
    if (pendingMove) {
      setMessage({ tone: 'growth', text: 'Finish the balanced operation already in progress first.' });
      return;
    }
    setRewriteMenuOpen(false);
    if (structureTool?.kind === kind) {
      setStructureTool(null);
      setMessage(null);
      return;
    }
    clearOperationStaging();
    setSimplifyTool(null);
    setDistributionState(null);
    setStructureTool(openStructureTool(kind, equation));
    setMessage(null);
  };

  // `latestTool` lets an answer box commit what was typed on the very keystroke
  // before Enter, even if that keystroke has not re-rendered yet. It must be
  // the same tool, on the same equation; anything else is ignored.
  const commitStructureToolStep = async (latestTool = null) => {
    if (!structureTool || !equation || disabled || savingStep || cancelAnimating || pendingMove) return;
    const tool = latestTool && latestTool.kind === structureTool.kind && latestTool.equationKey === structureTool.equationKey
      ? latestTool
      : structureTool;
    const result = commitStructureTool(tool, equation);
    if (!result.ok) {
      // Every refusal is noted; a wrong result (notEquivalent, quotients) also
      // shakes. A tool not finished, closed or overtaken by a change to the
      // equation is not a mistake and does not shake (refusalShake.js).
      refuseStep(result.reason);
      setMessage({
        tone: 'growth',
        text: result.reason === 'stale'
          ? 'The equation changed, so that step was not applied. Start it again.'
          : 'That step is not finished yet. Your equation has not been changed.',
      });
      return;
    }
    const beforeEquation = equation;
    const nextEquation = result.equation;
    const changedSides = ['left', 'right'].filter((side) => nextEquation[side] !== beforeEquation[side]);
    const saved = await persistStudentRewrite(beforeEquation, nextEquation, changedSides, {
      kind: result.step.kind,
      label: result.step.description,
    });
    if (holdUnsavedStep(saved, () => commitStructureToolStep(tool))) return;
    pushCommittedEquation(beforeEquation, { ...result.step, after: nextEquation });
    setEquation(nextEquation);
    setStructureTool(null);
    setBalancePulse(true);
    window.setTimeout(() => setBalancePulse(false), motionDuration(650, reducedMotion, { floor: 60 }));
    setMessage({
      tone: 'success',
      text: equationIsSolved(nextEquation)
        ? `${result.step.description}. The equation is now in the target form.`
        : `${result.step.description}. You did the algebra; MathMaster only checked it.`,
    });
  };

  const resetQuestionWork = () => {
    if (disabled || savingStep || !pristineEquation) return;
    const confirmed = typeof window === 'undefined' || window.confirm('Start this problem over? Your current workspace work will be cleared, but your tries will not change.');
    if (!confirmed) return;

    // A reset first (a tombstone, as the question's own Start over writes):
    // every answer dated before it is gone on every device, including a
    // prompt answer typed elsewhere that this page never showed (RT22).
    writeQuestionDraft(localDraftKey, null, { edit: true });
    setEquation(pristineEquation);
    setCommittedHistory([]);
    setWorkSteps([]);
    setStructureTool(null);
    setOperand('');
    setDistributionState(null);
    setPendingMove(null);
    setCrossedSides([]);
    setCancelledPairIds({});
    setSelectedCancellationIndices({});
    setSimplificationAnswers({});
    setPromptAnswers({});
    setSimplifyTool(null);
    setRewriteMenuOpen(false);
    setStroke(null);
    setLockedStroke(null);
    setStruckTerms(null);
    setCollapsingSides([]);
    setArmedTile(null);
    setTapPlacementArmed(false);
    setPlacedOperationSides([]);
    setPlacedOperationPositions({});
    setHeldToken(null);
    setMessage({ tone: 'growth', text: 'You started over from the original equation. Your tries did not change.' });
  };

  const attemptMove = async (operation, _originSide = 'left', placementBySideOverride = null) => {
    if (disabled || savingStep || pendingMove || !operation) return;
    if (!String(operand || '').trim()) {
      setMessage({ tone: 'growth', text: 'Enter the value or expression for the operation first.' });
      return;
    }
    setMessage(null);
    let move;
    try {
      // Made the way a restored draft remakes it (algebraDraftState.js), so a
      // reload brings back this move and not a neighbouring one. The move
      // remembers where the student wrote it (its own placementBySide, beside
      // the engine's result): the placement shapes the move's sides, and a
      // step's raw work reports it so the server recomputes the same move — a
      // move restored from a draft included.
      move = makePendingMove({ equation, operation, operand, placementBySide: placementBySideOverride || placedOperationPositions });
    } catch (error) {
      // A refused move was never made. Take its placements back off the sides:
      // the operation is still in hand, to change or to cancel, and the board
      // does not show it as placed on both sides with nothing more to place.
      placedOperationSidesRef.current = [];
      placedOperationPositionsRef.current = {};
      setPlacedOperationSides([]);
      setPlacedOperationPositions({});
      triggerShake();
      setMessage({ tone: 'error', text: error.message });
      return;
    }
    setArmedTile(null);
    placedOperationSidesRef.current = [];
    placedOperationPositionsRef.current = {};
    setPlacedOperationSides([]);
    setPlacedOperationPositions({});
    setPendingMove(move);
    setCrossedSides([]);
    setCancelledPairIds({});
    setSelectedCancellationIndices({});
    setSimplificationAnswers({});
    setSelectedCancellationIndices({});

    if (!move.preservesSolution) {
      triggerShake();
      setMessage({ tone: 'error', text: 'That move would not preserve the original solution set.' });
      window.setTimeout(() => setPendingMove(null), 700);
      return;
    }

    // F3. An inefficient move is NOT rejected. It is valid algebra by a longer
    // road, so it is applied and described, and it never spends a try at any
    // level (decision D1). The shorter route is coaching: commitMove shows
    // evaluateMove's message, and the committed step records that the move
    // was not the efficient one.

    if (move.requiredCancellationSides.length === 0) {
      if (move.simplificationTargets?.length) {
        setMessage({ tone: 'growth', text: equation.objective?.requireSimplifiedFinalForm ? 'The operation is balanced. Complete the required simplification to finish.' : 'The operation is balanced. You may simplify the remaining side(s), or keep the equivalent equation as written and continue.' });
      } else {
        // Nothing remains to cancel or simplify: the operation itself completed
        // this step. Commit instead of showing an empty/redundant response area.
        await commitMove(move);
      }
    } else {
      // +12 and −12 are opposite TERMS; only × and ÷ leave matching factors.
      const cancelledPieces = ['add', 'subtract'].includes(move.operation) ? 'opposite terms' : 'matching factors';
      setMessage({
        tone: cancellationHintsEnabled ? 'success' : 'growth',
        text: cancellationHintsEnabled
          ? `The operation is balanced. Draw directly through the ${cancelledPieces} in the equation itself, or ${CANCEL_KEYS}.`
          : `The operation is balanced. Find the ${cancelledPieces} in the equation and cancel them directly — hints are off.`,
      });
    }
  };

  // --- Freehand cancellation -----------------------------------------------
  // Pointer Events throughout, so mouse, touch and stylus are one code path,
  // and pointer capture so a stroke that wanders outside the box keeps
  // reporting rather than silently ending.
  const localPoint = (event, element) => {
    const box = element?.getBoundingClientRect();
    if (!box) return null;
    return { x: event.clientX - box.left, y: event.clientY - box.top };
  };

  const beginStroke = (side, event) => {
    if (cancelAnimating || disabled) return;
    const element = event.currentTarget;
    strokeBoxRef.current = element;
    // Capture is taken in extendStroke, not here. Capturing on pointerdown
    // retargets the click to this box, so a student who TAPPED a term to
    // select it never reached the term's own handler — silently disabling
    // click-to-cancel, the alternative built for anyone who cannot swipe.
    const point = localPoint(event, element);
    if (point) setStroke({ side, points: createStroke(point) });
  };

  const extendStroke = (event) => {
    if (!stroke) return;
    const element = strokeBoxRef.current;
    const point = localPoint(event, element);
    if (!point) return;
    // Once the pointer has actually travelled this is a stroke, not a tap, and
    // capture keeps it reporting even if it wanders outside the box.
    if (element?.setPointerCapture && !element.hasPointerCapture?.(event.pointerId)) {
      element.setPointerCapture(event.pointerId);
    }
    setStroke((current) => {
      if (!current) return current;
      const next = appendStrokePoint(current.points, point);
      return next === current.points ? current : { ...current, points: next };
    });
  };

  // The rectangles are read from the ACTUAL equation tokens at the moment the
  // stroke ends. Each factor/term has a generous invisible hit area, so a
  // Chromebook trackpad or finger does not have to pass through the exact
  // center of a small italic letter.
  const collectTermRects = () => {
    const element = strokeBoxRef.current;
    if (!element) return [];
    const box = element.getBoundingClientRect();
    return Array.from(element.querySelectorAll('[data-cancel-index]')).map((node) => {
      const rect = node.getBoundingClientRect();
      return {
        index: Number(node.getAttribute('data-cancel-index')),
        rect: {
          left: rect.left - box.left,
          right: rect.right - box.left,
          top: rect.top - box.top,
          bottom: rect.bottom - box.top,
        },
      };
    });
  };

  const commitStandaloneCancellation = async (side, model) => {
    if (!model?.resultExpression || savingStep || cancelAnimating || stepCommitInFlightRef.current) return;
    stepCommitInFlightRef.current = true;
    // Taken as the student completes the pair (Enter on a term, a click, a
    // slash), as a committed step's is: anything they do while the
    // cancellation settles outranks the focus below.
    const focusTicket = deferredFocusHost?.ticket({ since: 'now', channel: 'step-commit' }) || null;

    const beforeEquation = equation;
    const nextEquation = { ...equation, [side]: model.resultExpression };

    setCancelAnimating(true);
    setCollapsingSides([side]);

    settleStep(async () => {
      try {
        if (onStepGrade) {
          setSavingStep(true);
          const saved = await onStepGrade(rewriteStepPayload(beforeEquation, nextEquation, {
            kind: 'student-cancellation',
            label: `Cancel matching terms on the ${side} side`,
          }));
          if (holdUnsavedStep(saved, () => commitStandaloneCancellation(side, model))) {
            setCollapsingSides([]);
            return;
          }
        }

        pushCommittedEquation(beforeEquation, describedStep('student-cancellation', [`Cancelled matching ${model.kind === 'additive' ? 'terms' : 'factors'} on the ${side} side`], nextEquation));
        setEquation(nextEquation);
        setCancelledPairIds((current) => ({ ...current, [side]: [] }));
        setSelectedCancellationIndices((current) => ({ ...current, [side]: [] }));
        setLockedStroke(null);
        setStruckTerms(null);
        setCollapsingSides([]);
        setCancelAnimating(false);
        setBalancePulse(true);
        window.setTimeout(() => setBalancePulse(false), motionDuration(650, reducedMotion, { floor: 60 }));
        setMessage({
          tone: 'success',
          text: 'Cancellation complete. Continue from the equation shown.',
        });
        // The term the student pressed went with its pair. The cursor goes
        // where a committed step sends it, with no operation in hand: the
        // first tile of the cancelled side's rail (the phone's palette).
        setStepCommitFocus({ ticket: focusTicket, operation: null, side, phone: Boolean(mobileInteraction?.isMobile) });
      } finally {
        setSavingStep(false);
        setCancelAnimating(false);
        stepCommitInFlightRef.current = false;
      }
    }, motionDuration(420, reducedMotion, { floor: 40 }));
  };

  const registerCancellationHits = async (side, hitIndices, model) => {
    if (!model?.pairs?.length || !hitIndices?.length) return;

    const progress = advanceCancellationProgress({
      pairs: model.pairs,
      completedPairIds: cancelledPairIds[side] || [],
      selectedIndices: selectedCancellationIndices[side] || [],
      hitIndices,
    });

    if (!progress.acceptedAny) {
      setMessage({ tone: 'growth', text: 'That factor is not part of a cancellation pair in this step.' });
      return;
    }

    setCancelledPairIds((current) => ({ ...current, [side]: progress.completedPairIds }));
    setSelectedCancellationIndices((current) => ({ ...current, [side]: progress.selectedIndices }));

    if (progress.allPairsComplete) {
      setSelectedCancellationIndices((current) => ({ ...current, [side]: [] }));
      const pairCount = model.pairs.length;
      setMessage({
        tone: 'success',
        text: pairCount > 1
          ? `All ${pairCount} cancellation pairs are complete.`
          : 'That cancellation pair is complete.',
      });

      // Once every visible pair has been identified, apply the cancellation
      // immediately. Requiring a separate "Finish cancellations" click made
      // a single algebraic cancellation feel like it had to be performed twice.
      if (pendingMove) await strikeSide(side);
      else await commitStandaloneCancellation(side, model);
      return;
    }

    const remainingPairs = model.pairs.length - progress.completedPairIds.length;
    if (progress.newlyCompletedPairIds.length > 1) {
      setMessage({ tone: 'success', text: `${progress.newlyCompletedPairIds.length} cancellation pairs completed in one gesture. ${remainingPairs} pair${remainingPairs === 1 ? '' : 's'} remain.` });
    } else if (progress.newlyCompletedPairIds.length === 1) {
      setMessage({ tone: 'success', text: `That cancellation pair is complete. ${remainingPairs} pair${remainingPairs === 1 ? '' : 's'} remain.` });
    } else {
      setMessage({ tone: 'growth', text: `Click, tap or slash one member of a valid cancellation pair, or ${CANCEL_KEYS}. MathMaster will cross out its matching partner with it.` });
    }
  };

  const finishStroke = async (side, model) => {
    const current = stroke;
    setStroke(null);
    if (!current || current.side !== side) return;

    const termRects = collectTermRects();
    const struck = resolveStruckTerms(current.points, termRects, { padding: 16 });
    // A tiny stationary tap belongs to the token click handler. A real slash
    // may cross ONE factor now; the matching slash can be drawn separately.
    if (strokeLength(current.points) < 8) return;

    if (!struck.length) {
      triggerShake();
      setLockedStroke(null);
      setStruckTerms(null);
      setMessage({ tone: 'growth', text: 'That line missed the algebra. Draw directly through a factor that has a matching factor above or below the fraction bar.' });
      return;
    }

    setLockedStroke({ side, points: current.points });
    setStruckTerms({ side, indices: struck });
    await registerCancellationHits(side, struck, model);
  };

  const strikeSide = async (side) => {
    if (!pendingMove || cancelAnimating) return;
    const valid = pendingMove.requiredCancellationSides.includes(side);
    if (!valid) {
      triggerShake();
      // A wrong-side tap is a slip, not an answer: feedback, never a try
      // (decision D1). Levels that record slips keep one for the teacher.
      if (supportPolicy.recordsSlips && !embedded) await saveStep({ move: pendingMove, action: STEP_ACTIONS.REJECTED_MOVE });
      setMessage({ tone: 'growth', text: 'That side does not contain the cancellation pair. Look at the factors in the other side.' });
      return;
    }
    const next = [...new Set([...crossedSides, side])];
    setCrossedSides(next);
    const allRequired = pendingMove.requiredCancellationSides.every((requiredSide) => next.includes(requiredSide));
    if (allRequired) {
      if (pendingMove.simplificationTargets?.length) setMessage({ tone: 'success', text: equation.objective?.requireSimplifiedFinalForm ? 'The cancellation is complete. Complete the required simplification to finish.' : 'The cancellation is complete. Simplify the remaining side(s), or keep them as written and continue.' });
      else await commitMove(pendingMove, { crossedSidesOverride: next });
    }
  };

  // Click/tap is the accessibility alternative to drawing. The same progress
  // reducer supports several half-marked pairs at once, so compound factors do
  // not force an artificial one-pair-at-a-time workflow.
  const handleTermClick = (side, index, model) => {
    if (cancelAnimating) return;
    registerCancellationHits(side, [index], model);
  };

  const checkSimplifications = async () => {
    // Not while the step settles: its 620 ms come before the save.
    if (!pendingMove || savingStep || cancelAnimating) return;
    const targets = pendingMove.simplificationTargets || [];
    const missing = targets.filter((target) => !String(simplificationAnswers[target.side] || '').trim());
    if (missing.length) {
      setMessage({ tone: 'error', text: `Complete the ${missing.map((target) => target.label.toLowerCase()).join(' and ')} simplification response.` });
      return;
    }
    // Each side read on its own first (typedSide.js): the check below reads it
    // only inside "(typed) - (expected)", where "4)+(4" is 8.
    const unreadable = targets.filter((target) => !typedSideReadable(simplificationAnswers[target.side]));
    if (unreadable.length) {
      // Not yet readable is not a mistake: the refusal is noted, with its
      // message, and the board does not shake (refusalShake.js).
      noteRefusal();
      setMessage({ tone: 'growth', text: unreadableSidesMessage(unreadable.map((target) => target.label.toLowerCase())) });
      return;
    }
    const incorrect = targets.filter((target) => !expressionsEquivalent(simplificationAnswers[target.side], target.simplifiedExpression, equation.variable));
    if (incorrect.length) {
      // TL41 (confirmed as built): this box names what was being simplified,
      // never a likely slip or the simpler form. It holds the arithmetic a move
      // leaves on a side (15/3 after dividing 3x = 15 by 3), usually the answer
      // itself, so naming the slip would give the answer away. The message
      // names the expression already on the board ("That is not equal to
      // 7 + 12.", simplificationSlipMessage.js). Simplify's whole-side route
      // names one slip where that cannot happen (regionRewriteSlip).
      triggerShake();
      // An intermediate simplification is checked before it is committed, so a
      // wrong one is a slip to revise, not an answer: never a try (decision
      // D1). Levels that record slips keep one for the teacher.
      if (supportPolicy.recordsSlips && !embedded) await saveStep({ move: pendingMove, action: STEP_ACTIONS.REJECTED_MOVE });
      setMessage({ tone: 'growth', text: simplificationSlipMessage(incorrect) });
      return;
    }
    const cancellationsComplete = pendingMove.requiredCancellationSides.every((side) => crossedSides.includes(side));
    if (!cancellationsComplete) {
      setMessage({ tone: 'error', text: 'The simplification is correct. Finish the matching-factor cancellation directly in the equation before completing this step.' });
      return;
    }
    await commitMove(pendingMove, { resolution: 'simplified' });
  };

  // --- Semantic operation placement ---------------------------------------
  // The operation token is placed ON the mathematics, not into a prescribed
  // drop box. The hit zones are intentionally generous: the student must know
  // which side (and, for multiplication/division, which mathematical region)
  // the operation belongs to, but should not be graded on trackpad precision.
  const expressionRectForSide = (side) => (side === 'left' ? leftExpressionRef : rightExpressionRef).current?.getBoundingClientRect();
  const sideRectFor = (side) => (side === 'left' ? leftSideRef : rightSideRef).current?.getBoundingClientRect();

  const updateFactorZones = (clientX, clientY) => {
    const operation = dragRef.current?.operation;
    const candidates = [];
    ['left', 'right'].forEach((side) => {
      const expressionRect = expressionRectForSide(side);
      const sideRect = sideRectFor(side);
      if (!expressionRect || !sideRect) return;

      if (operation === 'multiply') {
        const y = expressionRect.top + expressionRect.height / 2;
        candidates.push({ side, position: 'before', x: expressionRect.left, y, xRadius: 96, yRadius: Math.max(70, expressionRect.height * 0.9) });
        candidates.push({ side, position: 'after', x: expressionRect.right, y, xRadius: 96, yRadius: Math.max(70, expressionRect.height * 0.9) });
      } else if (operation === 'divide') {
        // Division belongs beneath the whole expression. Any reasonable drop
        // below the expression is accepted; there is no tiny fraction-bar box.
        candidates.push({
          side,
          position: 'below',
          x: expressionRect.left + expressionRect.width / 2,
          y: Math.min(sideRect.bottom - 28, expressionRect.bottom + Math.max(42, expressionRect.height * 0.45)),
          xRadius: Math.max(120, expressionRect.width / 2 + 80),
          yRadius: Math.max(90, (sideRect.bottom - expressionRect.bottom) * 0.82),
        });
      }
    });

    let nearest = null;
    let nearestDist = Infinity;
    candidates.forEach((candidate) => {
      const dx = Math.abs(clientX - candidate.x);
      const dy = Math.abs(clientY - candidate.y);
      if (dx <= candidate.xRadius && dy <= candidate.yRadius) {
        const dist = Math.hypot(dx / candidate.xRadius, dy / candidate.yRadius);
        if (dist < nearestDist) { nearestDist = dist; nearest = candidate; }
      }
    });

    // Keep the current target until the pointer has clearly left its enlarged
    // hit region. Neighboring zones otherwise trade ownership frame-by-frame
    // near a boundary and make the drag preview visibly shake.
    const previous = factorZoneRef.current;
    const stillInsidePrevious = previous?.xRadius && previous?.yRadius
      && Math.abs(clientX - previous.x) <= previous.xRadius * 1.18
      && Math.abs(clientY - previous.y) <= previous.yRadius * 1.18;
    const stable = stillInsidePrevious ? previous : nearest;

    factorZoneRef.current = stable;
    setFactorZoneHint(stable);
    const side = stable?.side || null;
    dragOverSideRef.current = side;
    setDragOverSide(side);
  };

  const resolveAdditivePlacementFromPoint = (side, clientX, clientY) => {
    const expressionRoot = (side === 'left' ? leftExpressionRef : rightExpressionRef).current;
    const sideRect = sideRectFor(side);
    if (!expressionRoot || !sideRect) return null;
    if (clientX < sideRect.left || clientX > sideRect.right || clientY < sideRect.top || clientY > sideRect.bottom) return null;

    const nodes = Array.from(expressionRoot.querySelectorAll('[data-term-index]'));
    if (!nodes.length) return { side, position: { kind: 'end', termIndex: 0 } };
    const candidates = [];
    nodes.forEach((node) => {
      const termIndex = Number(node.getAttribute('data-term-index'));
      if (!Number.isInteger(termIndex)) return;
      const rect = node.getBoundingClientRect();
      const y = rect.top + rect.height / 2;
      candidates.push({
        side,
        position: { kind: 'before', termIndex },
        x: rect.left,
        y,
        xRadius: 48,
        yRadius: Math.max(58, rect.height * 1.2),
      });
      candidates.push({
        side,
        position: { kind: 'after', termIndex },
        x: rect.right,
        y,
        xRadius: 48,
        yRadius: Math.max(58, rect.height * 1.2),
      });
      candidates.push({
        side,
        position: { kind: 'under', termIndex },
        x: rect.left + rect.width / 2,
        y: Math.min(sideRect.bottom - 22, rect.bottom + 42),
        xRadius: Math.max(52, rect.width * 0.8),
        yRadius: 70,
      });
    });
    let nearest = null;
    let nearestDistance = Infinity;
    candidates.forEach((candidate) => {
      const dx = Math.abs(clientX - candidate.x);
      const dy = Math.abs(clientY - candidate.y);
      if (dx > candidate.xRadius || dy > candidate.yRadius) return;
      const distance = Math.hypot(dx / candidate.xRadius, dy / candidate.yRadius);
      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearest = candidate;
      }
    });
    if (nearest) return nearest;
    const lastNode = nodes[nodes.length - 1];
    const lastRect = lastNode?.getBoundingClientRect?.();
    return {
      side,
      position: {
        kind: 'end',
        termIndex: Math.max(0, nodes.length - 1),
      },
      x: lastRect?.right ?? (sideRect.left + sideRect.width / 2),
      y: lastRect ? (lastRect.top + lastRect.height / 2) : (sideRect.top + sideRect.height / 2),
      xRadius: Math.max(56, lastRect?.width || 56),
      yRadius: Math.max(64, lastRect?.height || 64),
    };
  };
  const updateAdditiveZones = (clientX, clientY) => {
    const left = resolveAdditivePlacementFromPoint('left', clientX, clientY);
    const right = resolveAdditivePlacementFromPoint('right', clientX, clientY);
    const nearest = left || right;
    const previous = factorZoneRef.current;

    // The anti-jitter hysteresis must never trap the pointer in a left/right
    // slot after the student deliberately moves BELOW a term. The previous
    // implementation kept any prior target for 18% beyond its hit radius.
    // Because an under-term target is only about one term-height lower, the
    // old before/after target could remain "sticky" across the entire under
    // region, making under placement effectively unreachable.
    //
    // Keep the previous target only when it is still almost as good as the
    // newly resolved target. Crossing decisively into an under/before/after
    // region immediately hands ownership to that region; tiny boundary motion
    // still keeps the old target stable.
    const placementDistance = (candidate) => {
      if (!candidate?.xRadius || !candidate?.yRadius) return Infinity;
      return Math.hypot(
        Math.abs(clientX - candidate.x) / candidate.xRadius,
        Math.abs(clientY - candidate.y) / candidate.yRadius,
      );
    };
    const previousDistance = placementDistance(previous);
    const nearestDistance = placementDistance(nearest);
    const stillInsidePrevious = previousDistance <= 1.18;
    const sameResolvedTarget = Boolean(
      previous && nearest
      && previous.side === nearest.side
      && previous.position?.kind === nearest.position?.kind
      && previous.position?.termIndex === nearest.position?.termIndex,
    );
    const previousStillCompetitive = previousDistance <= nearestDistance + 0.12;
    const stable = stillInsidePrevious && (sameResolvedTarget || previousStillCompetitive)
      ? previous
      : nearest;

    factorZoneRef.current = stable;
    setFactorZoneHint(stable);
    const side = stable?.side || null;
    dragOverSideRef.current = side;
    setDragOverSide(side);
  };
  const updatePointerVisuals = (clientX, clientY) => {
    if (isFactorOperation(dragRef.current?.operation)) updateFactorZones(clientX, clientY);
    else updateAdditiveZones(clientX, clientY);
  };
  const beginPointerDrag = (operation, event) => {
    if (disabled || savingStep || pendingMove) return;
    if (!String(operand || '').trim()) {
      setMessage({ tone: 'growth', text: 'Type the operation value or expression first.' });
      setOperationFocusSignal((value) => value + 1);
      return;
    }
    event.currentTarget.setPointerCapture?.(event.pointerId);
    const label = describeOperationToken(operation, operandLabel || operand);
    dragRef.current = { operation, label, pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, travelled: false };
    setHeldToken({ x: event.clientX, y: event.clientY, label, latex: operand });
    setMessage(null);
  };

  const onDragPointerMove = (event) => {
    if (!dragRef.current) return;
    latestPointerRef.current = { x: event.clientX, y: event.clientY };
    if (!dragRef.current.travelled && pointerTravelledPastTap({ ...dragRef.current, x: event.clientX, y: event.clientY })) dragRef.current.travelled = true;
    if (rafRef.current) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      const point = latestPointerRef.current;
      if (!point || !dragRef.current) return;
      setHeldToken((current) => (current ? { ...current, x: point.x, y: point.y } : current));
      updatePointerVisuals(point.x, point.y);
    });
  };

  const stagePlacement = async (side, position = 'side') => {
    if (!armedTile || pendingMove || disabled || savingStep) return;

    // Read the synchronous mirrors, not the render-time state values. Pointer
    // up/click events for the second side can arrive before React commits the
    // first placement render. Using the stale closure there made a legitimate
    // "same move on both sides" look as though only one side had been changed.
    const result = stageOperationPlacement({ placedSides: placedOperationSidesRef.current, side });
    if (result.duplicate) {
      setMessage({ tone: 'growth', text: `That operation is already on the ${side} side. Restore the balance by placing the same move on the ${result.missingSide} side.` });
      return;
    }
    if (!result.accepted) return;

    const nextPositions = { ...placedOperationPositionsRef.current, [side]: position };
    placedOperationSidesRef.current = result.placedSides;
    placedOperationPositionsRef.current = nextPositions;
    setPlacedOperationSides(result.placedSides);
    setPlacedOperationPositions(nextPositions);

    if (!result.ready) {
      setMessage({ tone: 'growth', text: `The ${side} side has changed. The equation is not balanced yet — place the same operation on the ${result.missingSide} side.` });
      return;
    }

    // Both placements are now student-authored. Only now do we invoke the
    // balanced algebra engine and begin cancellation/simplification.
    await attemptMove(armedTile.operation, result.placedSides[0] || side, nextPositions);
  };

  const endPointerDrag = (event, commit) => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (rafRef.current) { window.cancelAnimationFrame(rafRef.current); rafRef.current = null; }
    const side = dragOverSideRef.current;
    const factorZone = factorZoneRef.current;
    setHeldToken(null);
    setDragOverSide(null);
    setFactorZoneHint(null);
    dragOverSideRef.current = null;
    factorZoneRef.current = null;
    if (!drag || !commit) return;

    // A click that let go without dragging is not a wrong answer: no shake, no
    // slip, no penalty. The click itself arms the tile for tap-to-place
    // (activateTapPlacement), which tells the student what to do next, keys
    // included; nothing more is said here.
    if (!drag.travelled) return;

    if (isFactorOperation(drag.operation)) {
      if (factorZone?.side) {
        stagePlacement(factorZone.side, factorZone.position);
      } else {
        triggerShake();
        setMessage({
          tone: 'growth',
          text: drag.operation === 'multiply'
            ? 'Multiplication applies to the whole side. Place the factor next to the expression.'
            : 'Division applies to the whole side. Place the divisor beneath the expression.',
        });
      }
      return;
    }

    if (side) stagePlacement(side, factorZone?.position || { kind: 'end', termIndex: 0 });
    else setMessage({ tone: 'growth', text: 'Place the operation on one side of the equation.' });
  };

  const onDragPointerUp = (event) => {
    if (!dragRef.current) return;
    event.currentTarget.releasePointerCapture?.(event.pointerId);
    endPointerDrag(event, true);
  };

  const onDragPointerCancel = (event) => endPointerDrag(event, false);

  const selectOperation = (operation, sourceSide) => {
    if (disabled || savingStep || pendingMove) return;
    setSimplifyTool(null);
    setRewriteMenuOpen(false);
    setStructureTool(null);
    const switching = armedTile?.operation !== operation;
    operationTileRef.current = { operation, sourceSide };
    setArmedTile({ operation, sourceSide });
    setTapPlacementArmed(false);
    if (switching || placedOperationSidesRef.current.length) {
      setOperand('');
      placedOperationSidesRef.current = [];
      placedOperationPositionsRef.current = {};
      setPlacedOperationSides([]);
      setPlacedOperationPositions({});
    }
    setMessage(null);
    setOperationFocusSignal((value) => value + 1);
  };

  // A KEY ON AN OPERATION TILE (boardFocus.js operationTileKeyAction). Space
  // chooses the tile as it goes down, as Enter does, so a character typed
  // before Space comes up reaches a chosen tile; its own release then presses
  // nothing. A character typed at the tile just chosen goes into its box.
  const operationTileKeyDown = (event, operation, sourceSide) => {
    const action = operationTileKeyAction(event, { chosen: armedTile?.operation === operation });
    if (action === 'choose') {
      event.preventDefault();
      selectOperation(operation, sourceSide);
    } else if (action === 'type') {
      typeIntoOperationBox(event);
    }
  };

  const activateTapPlacement = () => {
    // The `isMobile` guard used to live here too, so even a caller that reached
    // this function on a desktop was turned away at the door.
    if (!armedTile || pendingMove || disabled || savingStep) return;
    if (!String(operand || '').trim()) {
      setMessage({ tone: 'growth', text: 'Type the operation value or expression first.' });
      setOperationFocusSignal((value) => value + 1);
      return;
    }
    setTapPlacementArmed(true);
    setMathToolsCollapseSignal((value) => value + 1);
    setMessage({ tone: 'growth', text: `${describeOperation(armedTile.operation, operand)} is ready. ${placementInstructionForOperation(armedTile.operation)}` });
    window.requestAnimationFrame(() => {
      equalsRef.current?.scrollIntoView?.({ block: 'center', inline: 'nearest', behavior: reducedMotion ? 'auto' : 'smooth' });
    });
  };

  const tapPlacementOnSide = (side, event) => {
    if (!tapPlacementArmed || !armedTile || pendingMove || disabled || savingStep) return;
    const additiveTarget = !isFactorOperation(armedTile.operation)
      ? resolveAdditivePlacementFromPoint(side, event?.clientX, event?.clientY)
      : null;
    const position = additiveTarget?.position || semanticPlacementFromTap({
      operation: armedTile.operation,
      clientX: event?.clientX,
      expressionRect: expressionRectForSide(side),
    });
    stagePlacement(side, position);
  };
  /*
   * THE SAME PLACES BY KEYBOARD (student-a11y-3). A tap chooses where on a side
   * the operation goes; Enter on a side could only put it where a tap that says
   * nothing does. While a side has keyboard focus the pointer's own hover cue
   * shows where Enter will put it, Left and Right (Home, End) move it among the
   * places a pointer can choose (algebraOperationPlacement.js), and the side's
   * name says the place once one is chosen. Enter with no arrow pressed places
   * exactly as before.
   */
  const placementSlotsFor = (side) => keyboardPlacementSlots({
    operation: armedTile?.operation,
    terms: boardTerms(sideExpression(side)) || [],
  });
  const keyboardSlotIndex = (side, slots) => (keyboardSlot?.side === side ? keyboardSlot.index : keyboardPlacementStart(slots));
  const showPlacementCue = (side, slot) => {
    if (!slot) return;
    setDragOverSide(side);
    setFactorZoneHint({ side, position: slot.position });
  };
  const leavePlacementSide = (side) => {
    setKeyboardSlot((current) => (current?.side === side ? null : current));
    setDragOverSide((current) => (current === side ? null : current));
    setFactorZoneHint((current) => (current?.side === side ? null : current));
  };
  const placementKeyDown = (side, event) => {
    if (!tapPlacementArmed || !armedTile) return;
    const slots = placementSlotsFor(side);
    const index = keyboardSlotIndex(side, slots);
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      stagePlacement(side, slots[index]?.position);
      return;
    }
    // A side that has the operation already keeps its place, as it does for a pointer.
    const next = moveKeyboardPlacement({ key: event.key, index, count: slots.length });
    if (next === null || slots.length < 2 || placedOperationSidesRef.current.includes(side)) return;
    event.preventDefault();
    setKeyboardSlot({ side, index: next });
    showPlacementCue(side, slots[next]);
  };
  // The strategic hint's two readings, once per equation and only where the
  // hint can be offered (committedEquationFacts.js).
  const hintOffered = hintsAllowed && question.showHint !== false;
  const { suggestedMove, solved } = strategicHintReadings(equation, { offered: hintOffered });
  const stepCreditPercent = normalizedRecord.status === 'correct'
    ? 100
    : Math.round(Number(normalizedRecord.bestPartialCredit || 0));
  // ONE LADDER (student pass 3, TOOL-5). "Need a strategic hint?" was a second
  // hint control beside the work bar's Hint: it opened with no try at all and
  // was recorded only as "a hint was used". Inside a question it is now the
  // solver's STANDING rung of the platform ladder (toolHintChannel.js): open
  // from the start as it always was, without taking a family rung's place in
  // the one-per-try release, and now read through the leak guard, counted
  // with the other hints, and shown as read in Work View Help too. It follows
  // the equation on screen, so it changes as the student works. Without a
  // platform ladder (the tools lab, a server-graded host) the solver keeps its
  // own disclosure.
  const strategicHint = hintsAllowed && question.showHint !== false && suggestedMove && !solved && strategicMoveIsReadable(suggestedMove)
    ? `Look for a move that cancels a term: ${describeOperation(suggestedMove.operation, suggestedMove.operand)}.`
    : '';
  useEffect(() => {
    if (!publishHints || !strategicHint) return undefined;
    return publishHints([{ text: strategicHint, standing: true }]);
  }, [publishHints, strategicHint]);
  // An isolated variable whose side is not yet the final form this step
  // requires (finalFormIssue): what the board says in place of the idle rail.
  const finalFormProblem = useMemo(() => (equation?.left && equation?.right ? unlessClosed(finalFormIssue(equation), disabled) : null), [equation, disabled]);
  // Placed after the last hook, so hook order stays identical whether or not
  // the blueprint parsed, and before anything below reads the equation. A
  // student can't repair the JSON, so this states what happened and points at
  // the person who can.
  if (!equation) return <UnreadableEquationPanel parseError={parseError} teacherView={teacherView} />;
  const finalFormProblemText = finalFormIssueMessage(finalFormProblem);
  const inlineToolActive = Boolean(
    (inlineExpressionTools && (distributionState || simplifyTool)) || structureTool,
  );
  const objectiveLabel = equation.objective?.kind === 'slopeIntercept'
    ? 'Target: y = mx + b'
    : equation.objective?.kind === 'factoredLinear'
      ? 'Target: y = a(x − c)'
    : equation.objective?.kind === 'linearStandardForm'
      // Names the FORM, never the coefficients: "ay + bz = c".
      ? `Target: ${(equation.objective.variables || [equation.variable]).map((name, index) => `${String.fromCharCode(97 + index)}${name}`).join(' + ')} = ${String.fromCharCode(97 + (equation.objective.variables || [equation.variable]).length)}`
    : `Target: isolate ${equation.objective?.variable || equation.variable}${equation.objective?.requireSimplifiedFinalForm ? ' in simplified final form' : ''}`;

  const sideExpression = (side) => (pendingMove ? pendingMove.unsimplified[side] : equation[side]);
  const displayedSideLatex = (side) => pendingMove ? pendingMove.unsimplifiedLatex[side] : expressionLatexOrText(equation[side]);
  const sideFontSize = (side) => {
    const length = String(sideExpression(side) || '').replace(/\s+/g, '').length;
    if (length >= 42) return 23;
    if (length >= 30) return 27;
    if (length >= 22) return 30;
    return 34;
  };
  // Do not force both sides to own exactly half the board. A long left side
  // beside a short constant should borrow unused room before typography ever
  // has to shrink. This dramatically reduces the need for horizontal panning.
  const leftVisualLength = Math.max(4, String(sideExpression('left') || '').replace(/\s+/g, '').length);
  const rightVisualLength = Math.max(4, String(sideExpression('right') || '').replace(/\s+/g, '').length);
  const shorterVisualLength = Math.max(4, Math.min(leftVisualLength, rightVisualLength));
  const sideColumnWeight = (length) => Math.max(1, Math.min(2.4, Math.sqrt(length / shorterVisualLength)));
  const adaptiveBalanceColumns = mobileInteraction.isMobile
    ? undefined
    : `minmax(0, ${sideColumnWeight(leftVisualLength)}fr) 56px minmax(0, ${sideColumnWeight(rightVisualLength)}fr)`;
  // A phone's columns are set by its own rules (App.css, the tap layout below),
  // which read each side's share from these, so a long side borrows the room a
  // short one does not need instead of being cut at half the board (P-6).
  const phoneBalanceShares = {
    '--algebra-side-left': `minmax(0, ${phoneSideColumnWeight(leftVisualLength, rightVisualLength)}fr)`,
    '--algebra-side-right': `minmax(0, ${phoneSideColumnWeight(rightVisualLength, leftVisualLength)}fr)`,
  };
  // A structure tool writes one side out as tokens (primes, a fraction being
  // split); that side borrows most of the width, on a phone especially, so the
  // tokens are never clipped to the half-width the balance gives each side.
  const structureFocusSides = structureTool && !pendingMove
    ? ['left', 'right'].filter((side) => !cancellationActiveSides.includes(side) && structureToolDrawsSide(structureTool, equation, side))
    : [];
  const structureFocusColumns = structureFocusSides.length === 1
    ? (structureFocusSides[0] === 'left'
      ? `minmax(0, 3fr) ${mobileInteraction.isMobile ? 28 : 56}px minmax(0, 1fr)`
      : `minmax(0, 1fr) ${mobileInteraction.isMobile ? 28 : 56}px minmax(0, 3fr)`)
    : null;
  const balanceStagingSide = !pendingMove && placedOperationSides.length === 1 ? placedOperationSides[0] : null;
  const balanceMissingSide = balanceStagingSide === 'left' ? 'right' : balanceStagingSide === 'right' ? 'left' : null;

  const renderCancellationInk = (side) => {
    const ink = stroke?.side === side && stroke.points.length > 1
      ? { points: stroke.points, locked: false }
      : lockedStroke?.side === side && lockedStroke.points.length > 1
        ? { points: lockedStroke.points, locked: true }
        : null;
    if (!ink) return null;
    return (
      // Over the equation, so it keeps no background. Under a contrast theme the
      // stroke being drawn is Highlight, and a strike that holds the text colour
      // (src/theme/forcedColors.css).
      <svg aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 5, overflow: 'visible' }} data-mm-drawing="overlay">
        <path
          className={ink.locked ? 'algebra-strike-lock' : ''}
          d={strokeToPath(ink.points)}
          fill="none"
          stroke={ink.locked ? '#c5221f' : '#a50e0e'}
          strokeWidth={ink.locked ? 4 : 3.5}
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity={ink.locked ? 1 : 0.85}
          data-mm-plane-part={ink.locked ? 'line' : 'cursor'}
        />
      </svg>
    );
  };

  const renderInlineDistributionSide = (side) => {
    if (!inlineExpressionTools || !distributionState || distributionState.side !== side) return null;
    const sideTerms = Array.isArray(distributionState.sideTerms) ? distributionState.sideTerms : [];
    return (
      <span className="algebra-inline-distribution-expression">
        {sideTerms.map((sideTerm, sideTermIndex) => {
          if (sideTermIndex !== distributionState.sideTermIndex) {
            return (
              <span key={`ordinary-${sideTermIndex}`} className="algebra-inline-ordinary-term">
                <MathDisplay value={sideTerm.latex || expressionToLatex(sideTerm.text)} format="latex" inline style={{ fontSize: 'inherit' }} />
              </span>
            );
          }
          const needsLeadingPlus = sideTermIndex > 0 && sideTerm.sign >= 0;
          return (
            <span key={`distribution-${sideTermIndex}`} className="algebra-inline-distribution-group">
              {needsLeadingPlus ? <span aria-hidden="true">+</span> : null}
              <FocusSafeButton
                available={!disabled && !isDistributionComplete(distributionState)}
                className={`algebra-inline-factor-token${distributionState.armed ? ' is-armed' : ''}`}
                draggable={!isDistributionComplete(distributionState)}
                onClick={armDistributionFactor}
                onDragStart={(event) => {
                  event.dataTransfer?.setData('text/plain', 'mathmaster-distribution-factor');
                  if (event.dataTransfer) event.dataTransfer.effectAllowed = 'copy';
                  setDistributionState((current) => armDistributionFactorState(current));
                }}
                aria-pressed={distributionState.armed}
                aria-label={`Pick up the factor ${spokenMathValue(distributionState.factorText)}`}
              >
                <MathDisplay value={distributionState.factorLatex} format="latex" inline />
              </FocusSafeButton>
              <span aria-hidden="true">(</span>
              <span className="algebra-inline-distribution-targets">
                {distributionState.terms.map((term, index) => {
                  const placed = distributionState.placedIndices.includes(index);
                  return (
                    <FocusSafeButton
                      key={`${index}-${term.text}`}
                      available={!disabled && !placed && distributionState.armed}
                      className={`algebra-inline-distribution-target${placed ? ' is-placed' : ''}${distributionState.armed && !placed ? ' is-ready' : ''}`}
                      onClick={() => placeDistributionFactor(index)}
                      onDragOver={(event) => { if (!placed) event.preventDefault(); }}
                      onDrop={(event) => {
                        event.preventDefault();
                        if (!placed && event.dataTransfer?.getData('text/plain') === 'mathmaster-distribution-factor') {
                          setDistributionState((current) => placeDistributionTermState(armDistributionFactorState(current), index));
                        }
                      }}
                      aria-pressed={placed}
                      aria-label={placed
                        ? `Factor applied to ${spokenMathValue(term.text)}`
                        : `Apply the factor to ${spokenMathValue(term.text)}`}
                    >
                      <MathDisplay value={term.latex} format="latex" inline style={{ fontSize: 'inherit' }} />
                      {placed ? (
                        <span className="algebra-inline-factor-applied" aria-hidden="true">
                          × <MathDisplay value={distributionState.factorLatex} format="latex" inline />
                        </span>
                      ) : null}
                    </FocusSafeButton>
                  );
                })}
              </span>
              <span aria-hidden="true">)</span>
            </span>
          );
        })}
      </span>
    );
  };

  const renderSide = (side, cancellationModel = null) => {
    // An open structure tool draws its side on the equation itself — terms as
    // tokens in place — and takes precedence over the plain rendering.
    if (structureTool && !pendingMove && !cancellationActiveSides.includes(side) && structureToolDrawsSide(structureTool, equation, side)) {
      return (
        <div
          key={`structure-${side}-${sideExpression(side)}`}
          className="algebra-equation-side algebra-reflow is-inline-structure"
          style={{ fontSize: 'inherit', margin: '16px 0' }}
        >
          <StructureToolSide
            tool={structureTool}
            equation={equation}
            side={side}
            update={updateStructureTool}
            notify={setMessage}
            disabled={disabled || savingStep || cancelAnimating}
          />
        </div>
      );
    }
    if (cancellationModel) {
      const completedPairs = new Set(cancelledPairIds[side] || []);
      const completedIndices = cancellationModel.pairs
        .filter((pair) => completedPairs.has(pair.id))
        .flatMap((pair) => pair.indices);
      const selectedIndices = selectedCancellationIndices[side] || [];
      const markedIndices = [...new Set([...completedIndices, ...selectedIndices])];

      const directMath = cancellationModel.kind === 'fraction'
        ? (
          <span style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'stretch', minWidth: '150px', maxWidth: '100%' }}>
            <CancellationFactorRow factors={cancellationModel.numerator} offset={0} model={cancellationModel} selectedIndices={selectedIndices} crossedIndices={completedIndices} onTokenClick={(index) => handleTermClick(side, index, cancellationModel)} />
            <span aria-hidden="true" style={{ width: '100%', minWidth: '120px', height: '3px', background: '#202124', borderRadius: '999px', margin: '1px 0' }} />
            <CancellationFactorRow factors={cancellationModel.denominator} offset={cancellationModel.numerator.length} model={cancellationModel} selectedIndices={selectedIndices} crossedIndices={completedIndices} onTokenClick={(index) => handleTermClick(side, index, cancellationModel)} />
          </span>
        )
        : (
          <AlgebraTermRow allowWrap terms={cancellationModel.terms} side={side} crossedIndices={markedIndices} selectedIndices={selectedIndices} highlightIndices={struckTerms?.side === side ? struckTerms.indices : []} collapsingIndices={collapsingSides.includes(side) ? completedIndices : []} onTermClick={(termIndex) => handleTermClick(side, termIndex, cancellationModel)} />
        );

      return (
        <div
          key={`cancel-${side}-${sideExpression(side)}`}
          className="algebra-equation-side algebra-reflow"
          onPointerDown={(event) => beginStroke(side, event)}
          onPointerMove={extendStroke}
          onPointerUp={() => finishStroke(side, cancellationModel)}
          onPointerCancel={() => setStroke(null)}
          style={{ position: 'relative', width: 'min(96%, 520px)', maxWidth: '100%', minHeight: '132px', margin: '12px auto 4px', padding: '24px 18px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '14px', background: cancellationHintsEnabled ? 'var(--mm-warning-subtle)' : 'var(--mm-surface)', outline: cancellationHintsEnabled ? '2px solid rgba(249,171,0,.32)' : 'none', touchAction: 'none', cursor: cancelAnimating ? 'wait' : 'crosshair', userSelect: 'none', overflowX: 'hidden', overflowY: 'hidden', fontSize: 'inherit' }}
          role="group"
          // Named by the side and what is on it (AX40): every step's area was
          // the same "Cancellation workspace".
          aria-label={`Cancellation on the ${side} side: ${spokenMathValue(sideExpression(side))}. Draw through matching factors.`}
        >
          {renderCancellationInk(side)}
          {directMath}
        </div>
      );
    }

    // `cueClass` is presentation layered on the SAME element: it is kept out
    // of the key so hovering a placement never remounts (and re-fits) the
    // mathematics underneath it.
    const equationSide = (content, extraClass = '', cueClass = '') => (
      <div
        key={`${side}-${sideExpression(side)}-${extraClass}`}
        className={`algebra-equation-side algebra-reflow ${extraClass} ${cueClass}`.replace(/\s+/g, ' ').trim()}
        style={{ fontSize: 'inherit', margin: '16px 0' }}
      >
        {content}
      </div>
    );

    const inlineDistribution = renderInlineDistributionSide(side);
    if (inlineDistribution) return equationSide(inlineDistribution, 'is-inline-distribution');

    // Once per side's text, not once per render (committedEquationFacts.js).
    const terms = boardTerms(sideExpression(side));
    // Simplify highlights every part it can act on, directly on the equation.
    // A tap on a highlighted term chooses its part; the parts are also one
    // keyboard toolbar in the Simplify panel, in this same reading order, so
    // nothing here is pointer-only. The highlight never says whether a part
    // is "right" — only that there is something there to compute.
    if (inlineExpressionTools && simplifyTool && !pendingMove && terms?.length) {
      const chosen = simplifyParts.find((part) => part.id === simplifyTool.partId);
      return equationSide(
        <AlgebraTermRow
          terms={terms}
          side={side}
          candidateIndices={highlightedTermIndices(simplifyParts, side)}
          interactiveIndices={highlightedTermIndices(simplifyParts, side)}
          selectedIndices={chosen?.region === side ? chosen.termIndices : []}
          onTermClick={(index) => chooseSimplifyFromTerm(side, index)}
          termTabIndex={-1}
          interactionLabel="choose this part to simplify"
        />,
        'is-inline-simplify',
      );
    }
    const inner = terms ? <AlgebraTermRow terms={terms} side={side} /> : <MathDisplay value={displayedSideLatex(side)} format="latex" inline />;
    if (!armedTile || pendingMove || !String(operand || '').trim()) {
      return equationSide(inner);
    }

    /*
     * THE EQUATION DOES NOT CHANGE UNTIL THE BALANCED MOVE IS COMMITTED (#341).
     *
     * Choosing + − × ÷, typing the operand, hovering a side and placing the
     * operation on ONE side are all decisions still in progress. This branch
     * used to write the staged operation into the expression itself
     * (-9x + 21 - 21 = 1), which showed the student the transformation before
     * they had finished making it. The mathematics on screen is now exactly the
     * committed equation; where the operation will land is shown as a cue drawn
     * OUTSIDE the glyphs (a caret beside the term, a bracket beside the side,
     * a bar under it), and a placed side is marked by the chip under the side
     * box. Only once both sides are student-placed does `attemptMove` open the
     * unsimplified result, once, through `pendingMove`.
     */
    const staged = placedOperationSides.includes(side);
    const hovering = dragOverSide === side && (!isFactorOperation(armedTile.operation) || factorZoneHint?.side === side);
    if (!staged && !hovering) {
      return equationSide(inner);
    }
    const position = staged
      ? placedOperationPositions[side]
      : (factorZoneHint?.side === side ? factorZoneHint.position : null);
    const cueState = staged ? 'staged' : 'hover';
    if (isFactorOperation(armedTile.operation)) {
      const factorCue = armedTile.operation === 'divide' ? 'below' : (position === 'after' ? 'after' : 'before');
      return equationSide(inner, '', `algebra-placement-cue is-${cueState} is-factor-cue is-factor-${factorCue}`);
    }
    const termCue = position && typeof position === 'object' && terms?.length
      ? { termIndex: position.termIndex, kind: position.kind, state: cueState }
      : null;
    return equationSide(
      termCue ? <AlgebraTermRow terms={terms} side={side} placementCue={termCue} /> : inner,
      '',
      `algebra-placement-cue is-${cueState}`,
    );
  };
  /*
   * DRAG / DROP MATHEMATICAL PREVIEW
   *
   * Typing an operand or merely selecting an operation never changes what the
   * student sees. A preview appears only while the student is over a valid
   * placement target, or after one side has actually received the drop.
   *
   * The preview is rendered OUTSIDE AutoFitEquationExpression so it cannot
   * resize the committed equation, alter its React key, or move hit targets.
   */
  const renderPlacementMathPreview = (side) => {
    if (!armedTile || pendingMove || !String(operand || '').trim()) return null;
    const staged = placedOperationSides.includes(side);
    const hovering = dragOverSide === side
      && (!isFactorOperation(armedTile.operation) || factorZoneHint?.side === side);
    if (!staged && !hovering) return null;

    const position = staged
      ? placedOperationPositions[side]
      : (factorZoneHint?.side === side ? factorZoneHint.position : null);
    let parsedOperand = operand;
    try { parsedOperand = parseOperationOperand(operand, equation).expression; } catch { parsedOperand = latexToExpression(operand); }
    // What the student is still typing ("2x +", "(") is drawn as written:
    // the preview is drawn as they drag, so it must never throw
    // (typedMathLatex.js).
    const operandLatex = expressionLatexOrText(parsedOperand);
    const sourceLatex = expressionLatexOrText(sideExpression(side));
    let previewLatex = sourceLatex;

    if (armedTile.operation === 'multiply') {
      previewLatex = position === 'after'
        ? `\\left(${sourceLatex}\\right)\\left(${operandLatex}\\right)`
        : `\\left(${operandLatex}\\right)\\left(${sourceLatex}\\right)`;
    } else if (armedTile.operation === 'divide') {
      previewLatex = `\\frac{${sourceLatex}}{${operandLatex}}`;
    } else {
      const additivePosition = position && typeof position === 'object'
        ? position
        : { kind: 'end', termIndex: Math.max(0, (boardTerms(sideExpression(side))?.length || 1) - 1) };
      try {
        previewLatex = expressionToLatex(applyAdditiveOperationAtPlacement(
          sideExpression(side),
          armedTile.operation,
          parsedOperand,
          additivePosition,
        ));
      } catch {
        previewLatex = sourceLatex;
      }
    }

    return (
      <div
        className={`algebra-live-math-preview is-${staged ? 'staged' : 'hover'}`}
        aria-hidden="true"
        data-preview-side={side}
      >
        <MathDisplay value={previewLatex} format="latex" inline />
      </div>
    );
  };

  const armedOperationLabel = armedTile ? OPERATIONS.find((item) => item.id === armedTile.operation)?.label : null;
  // What the button says it will apply. The field now holds LaTeX, and
  // "Apply Divide by \\frac{1}{2}" is not a sentence a student should read.
  const operandLabel = (() => {
    if (!operand) return '';
    try {
      return parseOperationOperand(operand, equation).expression;
    } catch {
      return latexToExpression(operand);
    }
  })();

  return (
    <section ref={boardRootRef} className={`${shake ? 'algebra-shake' : ''}${embedded ? ' algebra-embedded' : ''}`} style={{ maxWidth: '1120px', margin: '0 auto', padding: embedded ? '4px 0 8px' : '10px 10px 24px', textAlign: 'left' }}>
      {showPrompt && !embedded ? <QuestionPrompt>{question.prompt || 'Solve the equation by keeping both sides balanced.'}</QuestionPrompt> : null}
      {/* `algebra-toolbar`: the row the question starts with, so the Enlarge
          button that floats over its right end gets room (WorkViewShell.css,
          PQ-025) — it sat on "Reset work" at 1366x768. */}
      <div className={embedded ? 'algebra-embedded-toolbar' : 'algebra-toolbar'} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: embedded ? '8px 12px' : '12px', flexWrap: 'wrap', marginBottom: embedded ? '8px' : '16px' }}>
        {embedded ? (
          <div className="algebra-embedded-heading" role="heading" aria-level={2} data-work-heading="">
            {embeddedTitle ? <strong>{embeddedTitle}</strong> : null}
            <span>{objectiveLabel}</span>
          </div>
        ) : (
          <>
            {teacherView ? <div data-support-badge="" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '8px 12px', borderRadius: '999px', background: supportPolicy.level >= 4 ? 'var(--mm-primary-soft)' : 'var(--mm-accent-soft)', color: supportPolicy.level >= 4 ? 'var(--mm-primary-text)' : 'var(--mm-accent-text)', fontWeight: 'bold' }}>{`Support ${supportPolicy.level} · ${supportPolicy.label}`}</div> : null}
            <div role="heading" aria-level={2} data-work-heading="" style={{ padding: '8px 12px', borderRadius: '999px', background: 'var(--mm-success-bg)', color: 'var(--mm-success-text)', fontWeight: 'bold' }}>{objectiveLabel}</div>
          </>
        )}
        {stepCreditPercent > 0 && (
          <div
            title="Credit earned from valid algebra steps so far. Finishing the problem correctly earns full credit."
            style={{ padding: '8px 12px', borderRadius: '999px', background: 'var(--mm-primary-soft)', color: 'var(--mm-primary-text)', fontWeight: 900 }}
          >
            Step credit {stepCreditPercent}%
          </div>
        )}
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <button
            ref={simplifyButtonRef}
            type="button"
            className="algebra-simplify-toggle"
            onClick={toggleSimplifyTool}
            disabled={disabled || savingStep || cancelAnimating}
            aria-expanded={Boolean(simplifyTool)}
            title={pendingMove ? 'Finish the current balanced operation first' : 'Compute a part: multiply numbers, combine like terms, reduce a fraction, remove parentheses'}
            style={{
              minHeight: 40,
              padding: '8px 14px',
              borderRadius: 999,
              border: simplifyTool ? '2px solid #174ea6' : '1px solid var(--mm-primary-border)',
              background: simplifyTool ? 'var(--mm-primary-soft)' : 'var(--mm-surface)',
              color: 'var(--mm-primary-text)',
              fontWeight: 800,
              cursor: disabled || savingStep || cancelAnimating ? 'not-allowed' : 'pointer',
            }}
          >
            Simplify
          </button>
          {(distributable || distributionState) && (
            <button
              type="button"
              className="algebra-distribute-toggle"
              onClick={distributionState ? cancelDistribution : openDistributionTool}
              disabled={disabled || savingStep || cancelAnimating || Boolean(pendingMove) || (!distributionState && !distributable)}
              aria-expanded={Boolean(distributionState)}
              title="Copy an outside factor to every term in the parentheses"
              style={{
                minHeight: 40,
                padding: '8px 14px',
                borderRadius: 999,
                border: distributionState ? '2px solid #174ea6' : '1px solid var(--mm-primary-border)',
                background: distributionState ? 'var(--mm-primary-soft)' : 'var(--mm-surface)',
                color: 'var(--mm-primary-text)',
                fontWeight: 800,
                cursor: disabled || savingStep || cancelAnimating ? 'not-allowed' : 'pointer',
              }}
            >
              Distribute
            </button>
          )}
          {rewriteEntries.length > 0 && (
            // REWRITE changes a part's shape (Factor, Split fraction, Cancel
            // factors, Arrange terms); only the tools this equation's structure
            // allows are listed. A disclosure, not an ARIA menu: Tab reaches
            // each entry, and Escape closes it with focus back on Rewrite.
            <span
              className="algebra-rewrite-menu"
              onKeyDown={(event) => {
                if (event.key !== 'Escape' || !rewriteMenuOpen) return;
                event.preventDefault();
                setRewriteMenuOpen(false);
                rewriteButtonRef.current?.focus();
              }}
            >
              <button
                ref={rewriteButtonRef}
                type="button"
                className="algebra-rewrite-toggle"
                onClick={() => setRewriteMenuOpen((open) => !open)}
                disabled={disabled || savingStep || cancelAnimating || Boolean(pendingMove)}
                aria-expanded={rewriteMenuOpen}
                aria-controls="algebra-rewrite-menu-list"
                title="Change a part's shape: factor, split a fraction, cancel factors, arrange terms"
                style={{
                  minHeight: 40,
                  padding: '8px 14px',
                  borderRadius: 999,
                  border: structureTool || rewriteMenuOpen ? '2px solid #174ea6' : '1px solid var(--mm-primary-border)',
                  background: structureTool || rewriteMenuOpen ? 'var(--mm-primary-soft)' : 'var(--mm-surface)',
                  color: 'var(--mm-primary-text)',
                  fontWeight: 800,
                  cursor: disabled || savingStep || cancelAnimating ? 'not-allowed' : 'pointer',
                }}
              >
                {structureTool ? `Rewrite: ${STRUCTURE_TOOL_LABELS[structureTool.kind]}` : 'Rewrite'}
                <span aria-hidden="true"> ▾</span>
              </button>
              {rewriteMenuOpen && (
                <span id="algebra-rewrite-menu-list" role="group" aria-label="Rewrite" className="algebra-rewrite-menu-list">
                  {rewriteEntries.map(({ kind, label, title }) => (
                    <button
                      key={kind}
                      type="button"
                      className={`algebra-structure-toggle algebra-structure-toggle--${kind}`}
                      onClick={() => toggleStructureTool(kind)}
                      disabled={disabled || savingStep || cancelAnimating || Boolean(pendingMove)}
                      aria-pressed={structureTool?.kind === kind}
                      title={title}
                    >
                      {label}
                    </button>
                  ))}
                </span>
              )}
            </span>
          )}
          {hintsAllowed ? (
            <label style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', fontSize: 'calc(12 * var(--mm-px))', fontWeight: 'bold', color: 'var(--mm-text-muted)' }}>
              <input type="checkbox" checked={cancellationHintsEnabled} onChange={(event) => setCancellationHintsEnabled(event.target.checked)} style={{ width: '15px', height: '15px' }} />
              Cancellation hints
            </label>
          ) : null}
          <button type="button" className="algebra-reset-work" onClick={resetQuestionWork} disabled={disabled || savingStep}>{START_OVER}</button>
        </div>
      </div>

      {distributionState && !inlineExpressionTools && (
        <div
          className="algebra-distribution-tool"
          style={{
            margin: '0 0 8px', padding: '12px 14px', borderRadius: 10,
            border: '1px solid var(--mm-primary-border)', background: 'var(--mm-surface-tint)',
          }}
        >
          <p style={{ margin: '0 0 10px', fontWeight: 700, color: 'var(--mm-text-strong)' }}>
            Distribute to {distributionState.placedIndices.length} of {distributionState.terms.length} terms.
            {' '}Pick up the factor, then select each term it multiplies.
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
            <FocusSafeButton
              available={!disabled && !isDistributionComplete(distributionState)}
              draggable={!isDistributionComplete(distributionState)}
              onDragStart={(event) => {
                event.dataTransfer?.setData('text/plain', 'mathmaster-distribution-factor');
                event.dataTransfer.effectAllowed = 'copy';
              }}
              onClick={armDistributionFactor}
              aria-pressed={distributionState.armed}
              aria-label={`Pick up the factor ${spokenMathValue(distributionState.factorText)}`}
              style={{
                minWidth: 52, minHeight: 44, padding: '6px 12px', borderRadius: 10,
                border: distributionState.armed ? '3px solid #174ea6' : '2px solid var(--mm-primary-border)',
                background: distributionState.armed ? 'var(--mm-primary-soft)' : 'var(--mm-surface)', color: 'var(--mm-primary-text)',
                fontWeight: 900, fontSize: 'calc(22 * var(--mm-px))', cursor: 'grab',
              }}
            >
              <MathDisplay value={distributionState.factorLatex} format="latex" inline />
            </FocusSafeButton>
            <span aria-hidden="true" style={{ color: 'var(--mm-text-muted)' }}>&rarr;</span>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {distributionState.terms.map((term, index) => {
                const placed = distributionState.placedIndices.includes(index);
                return (
                  <FocusSafeButton
                    key={`${index}-${term.text}`}
                    available={!disabled && !placed && distributionState.armed}
                    onClick={() => placeDistributionFactor(index)}
                    onDragOver={(event) => { if (!placed) event.preventDefault(); }}
                    onDrop={(event) => {
                      event.preventDefault();
                      if (!placed && event.dataTransfer?.getData('text/plain') === 'mathmaster-distribution-factor') {
                        setDistributionState((current) => placeDistributionTermState(armDistributionFactorState(current), index));
                      }
                    }}
                    aria-pressed={placed}
                    aria-label={placed ? `Factor already applied to ${spokenMathValue(term.text)}` : `Apply the factor to ${spokenMathValue(term.text)}`}
                    style={{
                      minWidth: 44, minHeight: 44, padding: '6px 12px', borderRadius: 10, fontSize: 'calc(22 * var(--mm-px))', fontWeight: 800,
                      border: placed ? '2px solid #137333' : distributionState.armed ? '2px dashed #7698cf' : '1px solid var(--mm-tint-border)',
                      background: placed ? 'var(--mm-success-bg)' : distributionState.armed ? 'var(--mm-surface-tint)' : 'var(--mm-surface)',
                      color: placed ? 'var(--mm-success-text)' : 'var(--mm-text-strong)',
                      cursor: disabled || placed || !distributionState.armed ? 'default' : 'pointer',
                    }}
                  >
                    <MathDisplay
                      value={placed
                        ? `(${distributionState.factorLatex})(${term.sign < 0 ? '-' : ''}${term.magnitudeLatex})`
                        : term.latex}
                      format="latex"
                      inline
                    />
                  </FocusSafeButton>
                );
              })}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
            <button
              type="button"
              onClick={commitDistributionStep}
              disabled={disabled || savingStep || cancelAnimating || !isDistributionComplete(distributionState)}
              style={{
                minHeight: 40, padding: '8px 16px', borderRadius: 999, border: 0,
                background: isDistributionComplete(distributionState) ? '#1a73e8' : '#dadce0',
                color: '#fff', fontWeight: 800,
                cursor: isDistributionComplete(distributionState) ? 'pointer' : 'not-allowed',
              }}
            >
              Commit distribution
            </button>
            <button type="button" onClick={cancelDistribution} disabled={disabled} style={{ minHeight: 40, padding: '8px 16px', borderRadius: 999, border: '1px solid var(--mm-primary-border)', background: 'var(--mm-surface)', color: 'var(--mm-primary-text)', fontWeight: 700 }}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {simplifyTool && !pendingMove && (
        <SimplifyPanel
          regions={simplifyRegions}
          parts={simplifyParts}
          state={simplifyTool}
          update={(change) => setSimplifyTool((current) => (current ? (change(current) ?? current) : current))}
          onCommit={commitSimplifyResult}
          notify={(next, { shake = true } = {}) => { noteRefusal(); if (shake) shakeBoard(); setMessage(next); }}
          onClose={() => { closeSimplifyTool({ returnFocus: true }); setMessage(null); }}
          disabled={disabled || cancelAnimating}
          busy={savingStep}
          contextSymbols={operationContextSymbols}
          collapseSignal={mathToolsCollapseSignal}
          boardHighlights={inlineExpressionTools}
          // TL41: a retyped side that shows a sign left as it was inside
          // parentheses after a minus is named, only where verdicts are shown.
          nameSlips={verdictsShown}
          focusSignal={simplifyFocusSignal}
          onFocusConsumed={() => setSimplifyFocusSignal(0)}
          idPrefix={`${localDraftKey || 'step-algebra'}-simplify`.replace(/[^a-zA-Z0-9_-]/g, '-')}
        />
      )}
      {Array.isArray(question.algebraPrompts) && question.algebraPrompts.length > 0 && (
        <div style={{ marginBottom: '16px', padding: '15px', borderRadius: '12px', border: '1px solid var(--mm-tint-border)', background: 'var(--mm-surface)' }}>
          <h3 style={{ margin: '0 0 6px', color: 'var(--mm-primary-text)' }}>Algebraic micro-questions</h3>
          <p style={{ margin: '0 0 12px', color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))' }}>These responses accept algebraic expressions, including equivalent distributed or factored forms.</p>
          <div style={{ display: 'grid', gap: '12px' }}>
            {question.algebraPrompts.map((prompt, index) => {
              const id = String(prompt.id || `algebra-prompt-${index + 1}`);
              const heading = prompt.prompt || prompt.label || `Simplify expression ${index + 1}`;
              // Each box is named by its own question, not only "Algebraic
              // expression", its placeholder (AX40).
              return <div key={id} style={{ padding: '12px', borderRadius: '10px', background: 'var(--mm-surface-tint)', border: '1px solid var(--mm-tint-border)' }}><strong style={{ display: 'block', marginBottom: '8px' }}>{heading}</strong>{prompt.expression && <div style={{ marginBottom: '8px', fontSize: 'calc(22 * var(--mm-px))' }}><MathDisplay value={prompt.expression} /></div>}<MathInput value={promptAnswers[id] || ''} onChange={(value) => setPromptAnswers((current) => ({ ...current, [id]: value }))} placeholder="Algebraic expression" ariaLabel={`Answer to ${spokenMathValue(heading)}`} /></div>;
            })}
          </div>
        </div>
      )}

      {mobileInteraction.isMobile && !pendingMove && !inlineToolActive && (
        <div className="algebra-mobile-operation-palette" role="group" aria-label="Choose an algebra operation">
          {OPERATIONS.map((operation) => (
            <button type="button" key={`mobile-${operation.id}`} className={`algebra-rail-tile ${armedTile?.operation === operation.id ? 'is-selected' : ''}`} onClick={() => selectOperation(operation.id, 'left')} onKeyDown={(event) => operationTileKeyDown(event, operation.id, 'left')} disabled={disabled || savingStep || Boolean(pendingMove)} title={operation.label} aria-label={`Choose ${operation.label} operation`}>
              <span aria-hidden="true">{operation.symbol}</span><small>{operation.label}</small>
            </button>
          ))}
        </div>
      )}

      <div className={`algebra-balance-workspace-shell ${mobileInteraction.isMobile ? 'is-mobile-tap-layout' : ''}`}>
        {!mobileInteraction.isMobile && !inlineToolActive && <div ref={leftRailRef} className="algebra-rail algebra-rail-left">
          {OPERATIONS.map((operation) => (
            <button type="button" key={`left-${operation.id}`} className={`algebra-rail-tile ${armedTile?.operation === operation.id ? 'is-selected' : ''}`} onClick={() => selectOperation(operation.id, 'left')} onKeyDown={(event) => operationTileKeyDown(event, operation.id, 'left')} disabled={disabled || savingStep || Boolean(pendingMove)} title={operation.label} aria-label={`Choose ${operation.label} operation`}>
              {operation.symbol}
            </button>
          ))}
        </div>}

        <div
          data-math-state={equationLatex}
          // A named group (axe: aria-label on a role-less div is prohibited).
          role="group"
          aria-label="Interactive algebra balance scale"
          className={`algebra-equation-stage algebra-connected-balance ${balanceStagingSide ? `is-unbalanced is-unbalanced-${balanceStagingSide}` : ''}${structureFocusSides.length === 1 ? ` has-structure-focus-${structureFocusSides[0]}` : ''}`}
          style={structureFocusColumns
            ? { gridTemplateColumns: structureFocusColumns }
            : adaptiveBalanceColumns ? { gridTemplateColumns: adaptiveBalanceColumns } : phoneBalanceShares}
        >
          {['left', 'right'].map((side, index) => {
            const target = pendingMove?.cancellationTargets.find((item) => item.side === side);
            const pendingCancellationModel = target?.canCancel ? buildCancellationModel(
              sideExpression(side),
              target.cancellationResultExpression || target.simplifiedExpression,
              equation.variable,
              target.cancellationPairs,
            ) : null;
            // With no move staged the side is the committed equation's own.
            const visibleCancellationModel = !pendingMove
              ? committedCancellationModel(equation, side)
              : null;
            const cancellationModel = pendingCancellationModel
              || (visibleCancellationModel?.pairs?.length ? visibleCancellationModel : null);
            const cancellationActive = Boolean(cancellationModel?.pairs?.length);
            const stagedHere = placedOperationSides.includes(side);
            // A side is a tap target only while an operation is in hand. Once
            // the tile is spent (placed on this side) the side must stop
            // announcing "Place undefined 5 on both sides".
            const sideTapReady = tapPlacementArmed && Boolean(armedTile?.operation);
            // Where on this side a pointer can put the operation, for the arrow keys (placementKeyDown).
            const placementSlots = sideTapReady ? placementSlotsFor(side) : [];
            const chosenPlace = sideTapReady && keyboardSlot?.side === side ? placementSlots[keyboardSlot.index]?.words : null;
            return (
              <div
                key={side}
                ref={side === 'left' ? leftSideRef : rightSideRef}
                className={`algebra-equation-box algebra-connected-side ${dragOverSide === side ? 'is-hovered' : ''} ${stagedHere ? 'has-staged-operation' : ''} ${mobileInteraction.isMobile && sideTapReady ? 'mathmaster-tap-placement-ready' : ''}`}
                role={sideTapReady ? 'button' : undefined}
                tabIndex={sideTapReady ? 0 : undefined}
                aria-label={sideTapReady ? placementSideName({ operationWords: spokenOperation(armedTile.operation, operandLabel), side, place: chosenPlace }) : undefined}
                aria-describedby={sideTapReady && placementSlots.length > 1 ? `${placementHintId}-${side}` : undefined}
                // A side takes a click only while an operation is in hand, and is
                // then a named Tab stop that Enter and Space press as well. At
                // rest it answers nothing, so it has no handler a keyboard could
                // lack (the Tab walk counted the resting one, student-a11y-3).
                onClick={sideTapReady ? (event) => tapPlacementOnSide(side, event) : undefined}
                onFocus={sideTapReady ? (event) => {
                  // Keyboard focus shows where Enter will put it; a click places at once.
                  if (event.currentTarget.matches?.(':focus-visible')) showPlacementCue(side, placementSlots[keyboardSlotIndex(side, placementSlots)]);
                } : undefined}
                onBlur={sideTapReady ? () => leavePlacementSide(side) : undefined}
                /* Not gated on isMobile any more. A student on a Chromebook
                   with a keyboard is not a mobile user, and was the one group
                   this workspace locked out entirely. */
                onKeyDown={sideTapReady ? (event) => placementKeyDown(side, event) : undefined}
                onDragOver={(event) => { event.preventDefault(); updatePointerVisuals(event.clientX, event.clientY); }}
                onDragLeave={() => { setDragOverSide(null); setFactorZoneHint(null); }}
                onDrop={(event) => {
                  event.preventDefault();
                  const droppedOperation = event.dataTransfer.getData('text/algebra-operation');
                  if (!droppedOperation) return;
                  const position = factorZoneRef.current?.side === side ? factorZoneRef.current.position : 'side';
                  stagePlacement(side, position);
                }}
                style={{ gridColumn: index === 0 ? 1 : 3, gridRow: 1 }}
              >
                {placementSlots.length > 1 ? (
                  <span id={`${placementHintId}-${side}`} style={SR_ONLY_STYLE}>The left and right arrow keys choose where on this side it goes.</span>
                ) : null}
                <div className="algebra-side-label">{side} side</div>
                <div ref={side === 'left' ? leftExpressionRef : rightExpressionRef} className="algebra-expression-anchor">
                  <AutoFitEquationExpression
                    baseFontSize={sideFontSize(side)}
                    cacheKey={`${sideExpression(side)}|${inlineToolActive ? 'inline' : 'balance'}|${distributionState?.placedIndices?.length || 0}|${structureToolFitKey(structureTool)}`}
                    scrollLabel={`${side === 'left' ? 'Left' : 'Right'} side of the equation, scrolls sideways`}
                    scrollFocusable={!sideTapReady}
                  >
                    {renderSide(side, cancellationModel)}
                  </AutoFitEquationExpression>
                </div>

                {renderPlacementMathPreview(side)}

                {/* One side has received the operation; the equation above is
                    still the committed one (#341). The chip names the student's
                    own move and sits outside the expression, so it can never be
                    read as the resulting algebra and never changes the fit. */}
                {stagedHere && armedTile && !pendingMove ? (
                  <div
                    className="algebra-placement-marker"
                    role="status"
                    aria-label={describePlacedOperation(armedTile.operation, operandLabel, side)}
                    data-placed-operation={armedTile.operation}
                    data-placed-operand={operandLabel}
                    data-placed-side={side}
                  >
                    <span aria-hidden="true" className="algebra-placement-marker-check">✓</span>
                    <OperationChip token={describeOperationToken(armedTile.operation, operandLabel)} latex={operand} />
                    <span>placed</span>
                  </div>
                ) : null}

                {inlineExpressionTools && distributionState?.side === side ? (
                  <div className="algebra-inline-mode-controls" aria-live="polite">
                    <span className="algebra-inline-mode-status">
                      Factor placements {distributionState.placedIndices.length}/{distributionState.terms.length}
                    </span>
                    {isDistributionComplete(distributionState) ? (
                      <button
                        type="button"
                        className="algebra-inline-commit"
                        onClick={commitDistributionStep}
                        disabled={disabled || savingStep || cancelAnimating}
                      >
                        Commit distribution
                      </button>
                    ) : null}
                  </div>
                ) : null}

                {structureTool && !pendingMove && !cancellationActiveSides.includes(side) ? (
                  <StructureToolControls
                    tool={structureTool}
                    equation={equation}
                    side={side}
                    update={updateStructureTool}
                    notify={setMessage}
                    onCommit={commitStructureToolStep}
                    disabled={disabled || cancelAnimating}
                    busy={savingStep}
                    contextSymbols={operationContextSymbols}
                    collapseSignal={mathToolsCollapseSignal}
                  />
                ) : null}

                {cancellationActive && !crossedSides.includes(side) && (
                  <div className="algebra-cancellation-cue">
                    <div>
                      {cancellationHintsEnabled
                        ? (cancellationModel.kind === 'additive'
                          ? (cancellationModel.pairs.length > 1
                            ? `Cancel ${cancellationModel.pairs.length} opposite-term pairs. Click, tap or slash one term from each pair, or ${CANCEL_KEYS}; its matching opposite is crossed out with it.`
                            : `Click, tap or slash either opposite term once, or ${CANCEL_KEYS}. MathMaster crosses out the matching term with it.`)
                          : (cancellationModel.pairs.length > 1
                            ? `Cancel ${cancellationModel.pairs.length} matching factor pairs. Click, tap or slash one factor from each pair, or ${CANCEL_KEYS}; its matching factor is crossed out with it.`
                            : `Click, tap or slash either matching factor once, or ${CANCEL_KEYS}. MathMaster crosses out its partner with it.`))
                        // Hints are off: how to cross out, not what cancels.
                        : `You can cross out parts of the equation that cancel. Click, tap or slash one, or ${CANCEL_KEYS}.`}
                    </div>
                  </div>
                )}
                {target?.canCancel && !cancellationModel && (
                  <div role="status" className="algebra-cancellation-fallback">This expression needs a cancellation pattern MathMaster cannot safely tokenize yet. Use Undo and choose an equivalent one-factor-at-a-time operation.</div>
                )}
              </div>
            );
          })}
          <div ref={equalsRef} className={`algebra-balance-equals ${balanceStagingSide ? 'is-unbalanced' : ''}`} style={{ gridColumn: 2, gridRow: 1 }} role="img" aria-label="equals">=</div>
          {balanceStagingSide && <div className="algebra-balance-status" aria-live="polite">Balance not restored · place the same move on the {balanceMissingSide} side</div>}
          <div aria-hidden="true" className={`algebra-balance-beam ${balancePulse ? 'algebra-balance-pulse' : ''} ${balanceStagingSide ? `tilt-${balanceStagingSide}` : ''}`} />
        </div>

        {!mobileInteraction.isMobile && !inlineToolActive && <div ref={rightRailRef} className="algebra-rail algebra-rail-right">
          {OPERATIONS.map((operation) => (
            <button type="button" key={`right-${operation.id}`} className={`algebra-rail-tile ${armedTile?.operation === operation.id ? 'is-selected' : ''}`} onClick={() => selectOperation(operation.id, 'right')} onKeyDown={(event) => operationTileKeyDown(event, operation.id, 'right')} disabled={disabled || savingStep || Boolean(pendingMove)} title={operation.label} aria-label={`Choose ${operation.label} operation`}>
              {operation.symbol}
            </button>
          ))}
        </div>}
      </div>

      {pendingMove?.assumption && (
        // Dividing a formula by a letter is only legitimate while that letter
        // is not zero. Solving A = bh for h is not the same statement as
        // A = bh, and a student rearranging formulas should see the condition
        // rather than absorb the idea that it never matters.
        <p style={{ margin: '10px 2px 0', fontSize: 'calc(13 * var(--mm-px))', color: 'var(--mm-warning-text)', fontWeight: 700 }}>
          This step assumes {pendingMove.assumption}.
        </p>
      )}

      {armedTile && !pendingMove && (
        <div ref={operationComposerRef} className="algebra-operation-composer" data-mm-enter-scope="">
          <div className="algebra-composer-operation" aria-hidden="true">{OPERATIONS.find((item) => item.id === armedTile.operation)?.symbol}</div>
          <label className="algebra-composer-input-label">
            <span>{armedOperationLabel} what?</span>
            <MathInput
              value={operand}
              onChange={(value) => {
                // MathLive can re-emit an equivalent operand while focus/layout
                // changes. Do not erase a side the student already placed unless
                // the mathematical operand actually changed.
                const operandChanged = operationOperandIdentity(value, equation) !== operationOperandIdentity(operand, equation);
                setOperand(value);
                if (operandChanged && placedOperationSidesRef.current.length) {
                  placedOperationSidesRef.current = [];
                  placedOperationPositionsRef.current = {};
                  setPlacedOperationSides([]);
                  setPlacedOperationPositions({});
                }
              }}
              toolProfile="algebra-operation"
              placeholder="value or expression"
              ariaLabel={`${armedOperationLabel} what to both sides`}
              onSubmit={pressOperationEnterAction}
              focusSignal={operationFocusSignal}
              contextSymbols={operationContextSymbols}
              collapseSignal={mathToolsCollapseSignal}
              compact
              maxWidth={380}
            />
          </label>
          <button
            type="button"
            data-mm-enter-action="card"
            className={`algebra-pickup-button ${mobileInteraction.isMobile ? 'is-tap-placement-button' : ''}`}
            /* Tap-or-keyboard placement used to be gated on `isMobile`, which
               meant a DESKTOP keyboard user found `onClick` undefined: pressing
               Enter on "Pick up" did nothing at all, and dragging was the only
               way to apply an operation. The select-then-place route is now
               available to everyone; pointer dragging still works exactly as
               before for anyone who prefers it. */
            onClick={activateTapPlacement}
            onPointerDown={mobileInteraction.isMobile ? undefined : (event) => beginPointerDrag(armedTile.operation, event)}
            onPointerMove={mobileInteraction.isMobile ? undefined : onDragPointerMove}
            onPointerUp={mobileInteraction.isMobile ? undefined : onDragPointerUp}
            onPointerCancel={mobileInteraction.isMobile ? undefined : onDragPointerCancel}
            disabled={disabled || savingStep || !String(operand || '').trim()}
            // The button's description for a screen reader too (its name is the
            // aria-label below), so the phone line names the keyboard's way to the sides (AX32).
            title={mobileInteraction.isMobile
              ? `Arm this operation, then click or tap the equation where it belongs, or ${KEYBOARD_PLACEMENT_ROUTE}`
              : 'Drag this operation onto one side of the equation, or press Enter and then choose a side'}
            aria-pressed={tapPlacementArmed}
            aria-label={operandLabel
              // "Pick up divide by negative 3", not the chip's typeset text ("― / -3").
              ? `${mobileInteraction.isMobile ? (tapPlacementArmed ? 'Ready to place' : 'Use') : 'Pick up'} ${spokenOperation(armedTile.operation, operandLabel)}`
              : undefined}
          >
            {mobileInteraction.isMobile ? (tapPlacementArmed ? 'Ready to place ' : 'Use ') : '⠿ Pick up '}
            {operandLabel ? <OperationChip token={describeOperationToken(armedTile.operation, operandLabel)} latex={operand} /> : 'operation'}
          </button>
          {allowAutoApply && (
            <button type="button" className="algebra-auto-apply-button" onClick={() => attemptMove(armedTile.operation, armedTile.sourceSide || 'left')} disabled={disabled || savingStep || !String(operand || '').trim()} title="Accommodation shortcut: apply this operation to both sides">
              Apply to both sides
            </button>
          )}
          <button type="button" className="algebra-composer-cancel" onClick={() => { setOperand(''); setArmedTile(null); placedOperationSidesRef.current = []; placedOperationPositionsRef.current = {}; setPlacedOperationSides([]); setPlacedOperationPositions({}); setTapPlacementArmed(false); setMessage(null); }}>Cancel</button>
          <div className="algebra-placement-progress" aria-live="polite">
            {placedOperationSides.length === 0
              ? (mobileInteraction.isMobile
                  ? (tapPlacementArmed ? placementInstructionForOperation(armedTile.operation) : 'Enter the operand, choose Use, then place it on each side yourself.')
                  : (isFactorOperation(armedTile.operation)
                      ? (armedTile.operation === 'divide' ? 'Place the divisor beneath one side, then do the same on the other side.' : 'Place the factor next to one side, then do the same on the other side.')
                      : 'Place this operation on one side, then restore the balance on the other side.'))
              : `Placed on ${placedOperationSides[0]} · ${balanceMissingSide} side still needed`}
          </div>
          {allowAutoApply && <div className="algebra-accommodation-note">Your support plan includes the automatic Apply shortcut. Manual placement remains available.</div>}
        </div>
      )}

      {!armedTile && !pendingMove && !inlineToolActive && (finalFormProblem
        // The variable stands alone but the step requires final form: the
        // rail waiting for an operation would leave the student stuck with
        // work that looks finished. Name what is left (said once: the line
        // under the board may already be saying it).
        ? (message?.text === finalFormProblemText ? null : <div className="algebra-operation-idle-hint algebra-final-form-issue" role="status" data-final-form-issue={finalFormProblem.kind}>{finalFormProblemText}</div>)
        : <div className="algebra-operation-idle-hint">Choose an operation. The value field will activate automatically.</div>)}

      {pendingMove && pendingMove.simplificationTargets?.length > 0
        && pendingMove.requiredCancellationSides.every((side) => crossedSides.includes(side)) && (
        <div className={`algebra-optional-simplification${pendingMove.simplificationTargets.length === 1 ? ` algebra-optional-simplification--${pendingMove.simplificationTargets[0].side}` : ''}`}>
          <h3>{equation.objective?.requireSimplifiedFinalForm ? 'Finish the required simplification' : 'Simplify (optional)'}</h3>
          <div className="algebra-simplification-grid">
            {pendingMove.simplificationTargets.map((target, index) => (
              <div key={target.side} className="algebra-simplification-card">
                <strong>{target.label}</strong>
                <MathInput
                  value={simplificationAnswers[target.side] || ''}
                  onChange={(value) => setSimplificationAnswers((current) => ({ ...current, [target.side]: value }))}
                  onSubmit={checkSimplifications}
                  placeholder="Simplified expression"
                  ariaLabel={`${target.label}: enter your simplification`}
                  focusSignal={index === 0 ? simplificationFocusSignal : 0}
                />
              </div>
            ))}
          </div>
          <div className="algebra-simplification-actions">
            {!equation.objective?.requireSimplifiedFinalForm && (
              <button type="button" className="algebra-keep-written" onClick={keepPendingMoveAsWritten} disabled={savingStep || cancelAnimating}>Keep as written</button>
            )}
            <button type="button" className="algebra-check-simplification" onClick={checkSimplifications} disabled={savingStep || cancelAnimating}>Check my simplification</button>
          </div>
          <p className="algebra-simplification-note">
            {equation.objective?.requireSimplifiedFinalForm
              ? 'Enter an equivalent simplified expression to finish this step.'
              : 'Optional: enter an equivalent cleaner form, or keep the equation as written.'}
          </p>
        </div>
      )}
      {!publishHints && strategicHint && <details onToggle={(event) => { if (event.currentTarget.open) onHintUsed?.(); }} style={{ marginTop: '14px', color: 'var(--mm-text-muted)' }}><summary style={{ cursor: 'pointer', fontWeight: 'bold' }}>Need a strategic hint? <span data-hint-cost-note="" style={{ fontWeight: 'normal', fontSize: 'calc(12.5 * var(--mm-px))' }}>{hintCostSentence(hintCostNote)}</span></summary><p style={{ margin: '8px 0 0' }}>{strategicHint}</p></details>}
      {message && (() => {
        // Where verdicts are withheld, a message keeps its words but loses its
        // correctness colour; only a genuine error stays red.
        const tone = !verdictsShown && message.tone !== 'error' ? 'neutral' : message.tone;
        const background = tone === 'success' ? 'var(--mm-success-bg)' : tone === 'growth' ? 'var(--mm-warning-bg)' : tone === 'neutral' ? 'var(--mm-surface-tint)' : 'var(--mm-error-bg)';
        const color = tone === 'success' ? 'var(--mm-success-text)' : tone === 'growth' ? 'var(--mm-warning-text)' : tone === 'neutral' ? 'var(--mm-text-strong)' : 'var(--mm-danger)';
        if (message.notQueued) {
          // Its own element, new each time (a second failure is said again),
          // so the alert is read when it appears; the button sits outside it
          // and only while the staging is the one the step was taken with.
          const retryable = typeof message.retry === 'function' && message.stagingKey === stagingKey;
          return (
            <div style={{ marginTop: '16px' }}>
              <div key={message.heldAt} role="alert" data-step-not-queued="" data-message-tone={tone} style={{ padding: '13px 15px', borderRadius: '10px', background, color, fontWeight: 'bold' }}>{message.text}</div>
              {retryable && (
                <button type="button" className="algebra-keep-written" data-apply-step-again="" disabled={disabled || savingStep || cancelAnimating} onClick={() => message.retry()} style={{ marginTop: '8px' }}>
                  Apply the step again
                </button>
              )}
            </div>
          );
        }
        return <div role="status" data-message-tone={tone} style={{ marginTop: '16px', padding: '13px 15px', borderRadius: '10px', background, color, fontWeight: 'bold' }}>{message.text}</div>;
      })()}
      {!embedded && <p style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))', marginTop: '12px' }}>
        {/* The level's own sentence is teacher policy ("Nothing is simplified
            for the student"): a teacher's preview only. It promises "Hints are
            available on request"; where the activity withholds hints that is
            no longer true. */}
        {teacherView ? <span data-support-policy="">{hintsAllowed ? supportPolicy.description : supportPolicy.description.replace(/\s*Hints are available on request\./, '')}{' '}</span> : null}
        {/* Decision D1: no move or slip spends a try, at any level. */}
        {'A longer route is still correct algebra and never uses a try.'}
      </p>}

      {heldToken && (
        <div aria-hidden="true" style={{ position: 'fixed', left: heldToken.x, top: heldToken.y, transform: 'translate(-50%, -50%)', zIndex: 40, pointerEvents: 'none', fontFamily: 'ui-monospace, "SF Mono", "Roboto Mono", Menlo, monospace', fontWeight: 800, fontSize: 'calc(22 * var(--mm-px))', color: 'var(--mm-primary-text)', background: 'var(--mm-primary-soft)', borderRadius: '12px', padding: '6px 12px', boxShadow: '0 12px 26px rgba(26,115,232,0.3)', whiteSpace: 'nowrap' }}><OperationChip token={heldToken.label} latex={heldToken.latex} /></div>
      )}
    </section>
  );
}
