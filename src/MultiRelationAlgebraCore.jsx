import { Fragment, useEffect, useMemo, useRef, useState } from 'react';

import MathDisplay from './MathDisplay';
import MathInput from './MathInput';
import QuestionPrompt from './QuestionPrompt';
import IntervalNumberLine from './tools/intervalNumberLine/IntervalNumberLine';
import { NoTryCostScope, useHostSubmitLabel, useToolRuntimeContext } from './tools/shared/ToolRuntimeContext';
import { candidateChecksAsked, inequalitySolutionRepresentationStages, solutionRepresentationStageStatus } from './platform/curriculum/inequalityRepresentationPolicy.js';
import { writeQuestionDraft } from './questionDraftStorage';
import { readCheckedQuestionDraft } from './platform/persistence/checkedQuestionDraft.js';
import { draftNormalizer, draftShape } from './tools/shared/toolDraftShape.js';
import { placementInstruction } from './relationOperationPlacement.js';
import { normalizeQuestionRecord } from './attemptPolicy';
import {
  expressionsEquivalent,
  latexToExpression,
  splitAdditiveTerms,
} from './algebraAstEngine';
import { expressionLatexOrText } from './platform/math/typedMathLatex.js';
import {
  absoluteValueSplitInputModel,
  applyBalancedOperationToBranches,
  applyBalancedOperationToRelation,
  buildStudentAuthoredAbsoluteValueSplit,
  cancelRelationExpressionPair,
  cloneRelationState,
  obviousSpecialClaim,
  parseRelationSource,
  relationCancellationCandidates,
  relationExpressionsEquivalent,
  normalizeRelationExpressionInput,
  relationSolutionSummary,
  relationSourceFromQuestion,
  relationStateContainsAbsoluteValue,
  verifyRelationCandidates,
  relationStateToText,
  resolveRelationNumberLineConfig,
  restorableRelationState,
  takeSquareRootOfRelation,
  validateRelationTransition,
} from './algebraRelationFoundation.js';
import { RelationDistributionPanel } from './RelationStructureTools.jsx';
import {
  RadicalCandidateChecks,
  RadicalSolutionSet,
  RelationFactorPanel,
  RelationRaisePowerPanel,
  RelationZeroProductPanel,
} from './RelationRadicalTools.jsx';
// Every expression this workspace draws goes through relationLatex (and the
// whole relation through relationStateLatex): drawn as before where the
// parser can read it, as written where it cannot, never thrown. An operand or
// rewrite the student typed is read and written out again in the parser's own
// spelling, which can run past what the parser reads (typedMathLatex.js).
import {
  checkChoiceOf,
  isRecordedCheck,
  radicalCandidateList,
  radicalContextOf,
  relationLatex,
  relationStateLatex,
  relationToolsFor,
  restorableSolutionSet,
} from './relationRadicalToolsModel.js';
import { radicalDomainText, radicalHoldsAt } from '../functions/shared/toolMath/algebra-relations/radicalEquationShape.mjs';
import SimplifyPanel from './platform/algebra/simplify/SimplifyPanel.jsx';
import { extractEquationSymbols } from './platform/mobile/mobileInteractionFoundation.js';
import { highlightedTermIndices, partsForTerm } from './platform/algebra/simplify/simplifyEngine.js';
import { simplifyPartsFor } from './platform/algebra/committedEquationFacts.js';
import { clientParserSteps, takeStepsWhenIdle, wholeIdlePeriod } from './platform/math/idleMathSteps.js';
import { chooseSimplifyPart, openSimplify, simplifyHasDecisions, undoSimplify } from './platform/algebra/simplify/simplifyState.js';
import { gradeToolCheck } from './tools/shared/sharedToolGrading.js';
import { answerStateFromSharedGrading } from './platform/grading/sharedAnswerState.js';
import { relationWorkspaceWork, workGraderForQuestion } from '../functions/shared/serverGrading/stepAlgebraWorkspaceGrading.mjs';
// A relation step's credit and its raw work: one definition, shared with the
// server, which derives the same credit from that work.
import {
  STEP_ACTIONS,
  relationStatePatch,
  relationStepGrade,
  relationStepWithProgress,
  relationStepWork,
  stepActionCountsAttempt,
} from '../functions/shared/serverGrading/stepAlgebraStepVerification.mjs';
import { relationDistributionCandidates } from './algebraRelationStructureModel.js';
import { useContentStableValue } from './platform/react/useContentStableValue.js';
import { persistablePendingFlip, restoredPendingFlip } from './relationPendingFlipDraft.js';
import { isStepNotQueued } from './platform/student/submissionNotQueued.js';
import { SR_ONLY_STYLE } from './ui/srOnly.js';
import { START_OVER } from './platform/student/studentWords.js';
import { branchesSolvedCount, branchesSolvedText, otherOperationsFor, otherOperationsOpenFor } from './platform/algebra/otherOperationsFit.js';

const BASIC_OPERATIONS = [
  { id: 'add', symbol: '+', label: 'Add' },
  { id: 'subtract', symbol: '−', label: 'Subtract' },
  { id: 'multiply', symbol: '×', label: 'Multiply by' },
  { id: 'divide', symbol: '÷', label: 'Divide by' },
];

const RELATION_GLYPH = { '=': '=', '<': '<', '<=': '≤', '>': '>', '>=': '≥' };

const buttonStyle = (active = false) => ({
  minHeight: 36,
  padding: '6px 11px',
  borderRadius: 9,
  border: active ? '2px solid #174ea6' : '1px solid var(--mm-primary-border)',
  background: active ? 'var(--mm-primary-soft)' : 'var(--mm-surface)',
  color: 'var(--mm-primary-text)',
  fontWeight: 800,
  cursor: 'pointer',
});

// The look of an "Algebra tools" button, for the tools a lesson opts into.
const ALGEBRA_TOOL_BUTTON_STYLE = {
  minHeight: 32,
  padding: '5px 9px',
  border: '1px solid var(--mm-primary-border)',
  borderRadius: 8,
  background: 'var(--mm-surface)',
  color: 'var(--mm-primary-text)',
  fontSize: 'calc(12 * var(--mm-px))',
  fontWeight: 800,
};

const branchLabel = (index) => String.fromCharCode(65 + index);
const expressionKey = (branchIndex, expressionIndex) => `${branchIndex}:${expressionIndex}`;
// Simplify's parts while Simplify is closed: none are shown.
const NO_SIMPLIFY_PARTS = Object.freeze([]);

const draftKeyFor = (draftKey) => (draftKey ? `${draftKey}:multi-relation` : null);

const pendingFlipResultsFor = (pending) => {
  if (Array.isArray(pending?.branchResults) && pending.branchResults.length) {
    return pending.branchResults;
  }
  if (Number.isInteger(pending?.branchIndex) && Array.isArray(pending?.expectedRelations)) {
    return [{
      branchIndex: pending.branchIndex,
      expectedRelations: pending.expectedRelations,
    }];
  }
  return [];
};

const pendingFlipForBranch = (pending, branchIndex) => (
  pendingFlipResultsFor(pending).find((item) => item.branchIndex === branchIndex) || null
);

// One reader for the saved draft, so no field reaches the workspace unchecked.
// A malformed relation state, pending symbol step or candidate map is dropped
// and the question resumes from its own equation instead of failing to open.
// The draft is read as every module's is (checkedQuestionDraft.js): a record,
// with no __proto__ key; each of its fields is then checked by the
// workspace's own readers below.
const RELATION_DRAFT = draftNormalizer(draftShape.record({}));
const readRelationDraft = (draftKey) => {
  const saved = readCheckedQuestionDraft(draftKeyFor(draftKey), null, { normalize: RELATION_DRAFT, field: 'multi-relation' });
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) {
    return { relationState: null, pendingRelationFlip: null, candidateChecks: {}, solutionSet: null };
  }
  const relationState = restorableRelationState(saved.relationState);
  // Saved without its expected symbols; they are derived again here
  // (relationPendingFlipDraft.js).
  const pending = restoredPendingFlip(saved.pendingRelationFlip);
  const pendingSound = Boolean(
    relationState
    && pending
    && pendingFlipResultsFor(pending).length
    && pendingFlipResultsFor(pending).every((item) => (
      Number.isInteger(item?.branchIndex)
      && relationState.branches?.[item.branchIndex]
      && Array.isArray(item.expectedRelations)
    ))
    && (!pending.before || restorableRelationState(pending.before))
  );
  const checks = saved.candidateChecks;
  return {
    relationState,
    pendingRelationFlip: pendingSound ? pending : null,
    candidateChecks: checks && typeof checks === 'object' && !Array.isArray(checks) ? checks : {},
    // A radical solve's recorded final answer; a saved one that cannot be
    // read is dropped, and the student records it again.
    solutionSet: relationState ? restorableSolutionSet(saved.solutionSet) : null,
  };
};

const initialStateFor = (question, draftKey) => {
  const saved = readRelationDraft(draftKey);
  if (saved.relationState) return saved.relationState;

  const source = relationSourceFromQuestion(question);
  if (!source) {
    throw new Error(
      'This stepAlgebra question has no readable equation source. ' +
      'Expected equation, equationLatex, equationAscii, initialEquation, ' +
      'leftExpression/rightExpression, or expressions/relations.',
    );
  }

  return parseRelationSource(
    source,
    question.solveFor || question.variable || question.objective?.variable || 'x',
  );
};

const initialPendingRelationFlipFor = (draftKey) => readRelationDraft(draftKey).pendingRelationFlip;

const initialCandidateChecksFor = (draftKey) => readRelationDraft(draftKey).candidateChecks;

const initialSolutionSetFor = (draftKey) => readRelationDraft(draftKey).solutionSet;

function StagedAdditivePreview({
  operation,
  operandLatex,
  compact = false,
}) {
  const symbol = operation === 'subtract' ? '−' : '+';
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 2,
        color: 'var(--mm-primary-text)',
        fontWeight: 900,
        fontSize: compact ? 'calc(16 * var(--mm-px))' : 'calc(24 * var(--mm-px))',
        whiteSpace: 'nowrap',
      }}
    >
      <span>{symbol}</span>
      <MathDisplay value={operandLatex || ''} format="latex" inline />
    </span>
  );
}

function PlacementMiniMenu({
  onChoose,
  onClose,
}) {
  return (
    <div
      className="multi-relation-placement-mini-menu"
      onClick={(event) => event.stopPropagation()}
      style={{
        position: 'absolute',
        zIndex: 35,
        left: '50%',
        top: 'calc(100% + 5px)',
        transform: 'translateX(-50%)',
        display: 'inline-flex',
        gap: 4,
        padding: 4,
        border: '1px solid var(--mm-primary-border)',
        borderRadius: 9,
        background: 'var(--mm-surface)',
        boxShadow: '0 6px 18px rgba(0,0,0,.14)',
        whiteSpace: 'nowrap',
      }}
    >
      {[
        ['before', 'Before'],
        ['under', 'Under'],
        ['after', 'After'],
      ].map(([kind, label]) => (
        <button
          type="button"
          key={kind}
          onClick={() => onChoose(kind)}
          style={{
            minHeight: 30,
            padding: '4px 8px',
            border: '1px solid var(--mm-tint-border)',
            borderRadius: 7,
            background: 'var(--mm-surface)',
            color: 'var(--mm-primary-text)',
            fontSize: 'calc(11 * var(--mm-px))',
            fontWeight: 800,
            cursor: 'pointer',
          }}
        >
          {label}
        </button>
      ))}
      <button
        type="button"
        onClick={onClose}
        aria-label="Close placement choices"
        style={{
          minWidth: 28,
          minHeight: 30,
          border: 0,
          background: 'transparent',
          color: 'var(--mm-text-muted)',
          fontWeight: 900,
          cursor: 'pointer',
        }}
      >
        ×
      </button>
    </div>
  );
}

function AdditiveExpressionRegion({
  expression,
  variable,
  branchIndex,
  expressionIndex,
  activeBranch,
  cancellationHints,
  selectedCancellationIndex,
  onCancellationToken,
  onCancellationDragStart,
  // Whether a cancellable term says so on hover (TL34: not in a host that
  // does not teach cancelling; see showCancellationCues on the solver).
  cancellationCues = true,
  simplifyMode = false,
  simplifyTerms = [],
  simplifyChosenTerms = [],
  onSimplifyTerm,
  placementMode,
  placement,
  onPlacement,
  operation,
  operandLatex,
}) {
  const [placementTargetIndex, setPlacementTargetIndex] = useState(null);
  // The term each Before / Under / After menu opened from, so a choice made
  // from the keyboard leaves focus on that term instead of the page (the
  // line under the operations names this route, F-SW-PLACEMENT-HOW).
  const termButtonRefs = useRef([]);
  const closePlacementMenu = (termIndex) => {
    setPlacementTargetIndex(null);
    window.requestAnimationFrame(() => termButtonRefs.current[termIndex]?.focus?.());
  };

  const terms = useMemo(() => splitAdditiveTerms(expression), [expression]);
  const cancellationModel = useMemo(
    () => relationCancellationCandidates(expression, variable),
    [expression, variable],
  );

  useEffect(() => {
    if (!placementMode) setPlacementTargetIndex(null);
  }, [placementMode]);

  if (!terms?.length || (terms.length === 1 && !placementMode)) {
    // A single opaque expression should be rendered by the relation-aware
    // renderer instead of the additive-term renderer. In particular, mathjs
    // can encode (-3)/2 with a signed quotient shape that the term renderer
    // displays as an extra visual minus even though the stored expression is
    // still negative three-halves. Keep staging interactive, but use one
    // canonical sign renderer once the balanced operation is committed.
    return (
      <span style={{ fontSize: 'calc(30 * var(--mm-px))', minWidth: 70, textAlign: 'center' }}>
        <MathDisplay value={relationLatex(expression)} format="latex" inline />
      </span>
    );
  }

  const cancellableIndices = new Set();
  if (cancellationModel?.kind === 'additive') {
    cancellationModel.pairs.forEach((pair) => {
      cancellableIndices.add(pair.firstIndex);
      cancellableIndices.add(pair.secondIndex);
    });
  }

  return (
    <div
      className="multi-relation-expression-region"
      style={{
        display: 'inline-flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        gap: 4,
        flexWrap: 'wrap',
        minWidth: 100,
      }}
    >
      {terms.map((term, termIndex) => {
        const isSelected = selectedCancellationIndex === termIndex;
        const canCancel = cancellableIndices.has(termIndex);
        const beforeActive = placement?.kind === 'before' && placement.termIndex === termIndex;
        const afterActive = placement?.kind === 'after' && placement.termIndex === termIndex;
        const underActive = placement?.kind === 'under' && placement.termIndex === termIndex;

        const rawTerm = String(term.text || '').trim();
        const rawTermLatex = String(term.latex || '').trim();
        const termNeedsLeadingPlus = beforeActive
          && termIndex === 0
          && !rawTerm.startsWith('-')
          && !rawTerm.startsWith('+');
        // splitAdditiveTerms already knows the term's sign. Render that LaTeX
        // directly instead of parsing the signed term a second time. This
        // prevents a leading minus on an absolute-value branch (for example
        // -2p + 3) from disappearing while a new operation is staged.
        const visibleTermLatex = termNeedsLeadingPlus
          ? `+ ${rawTermLatex}`
          : rawTermLatex;

        return (
          <div
            key={`${branchIndex}-${expressionIndex}-${termIndex}`}
            style={{
              display: 'inline-grid',
              gridTemplateRows: 'auto auto',
              justifyItems: 'center',
              alignItems: 'start',
              gap: 2,
              position: 'relative',
            }}
          >
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 3,
              }}
            >
              {beforeActive && (
                <StagedAdditivePreview
                  operation={operation}
                  operandLatex={operandLatex}
                />
              )}

              <button
                type="button"
                ref={(element) => { termButtonRefs.current[termIndex] = element; }}
                data-cancel-key={expressionKey(branchIndex, expressionIndex)}
                data-cancel-index={termIndex}
                onClick={(event) => {
                  event.stopPropagation();
                  if (placementMode) {
                    setPlacementTargetIndex((current) => (
                      current === termIndex ? null : termIndex
                    ));
                    return;
                  }
                  // Simplify: only a highlighted part takes a tap. Its
                  // keyboard route is the Simplify panel's parts toolbar.
                  if (simplifyMode) {
                    if (simplifyTerms.includes(termIndex)) onSimplifyTerm?.(termIndex);
                    return;
                  }
                  onCancellationToken(termIndex);
                }}
                onPointerDown={(event) => {
                  if (simplifyMode || placementMode) return;
                  event.stopPropagation();
                  onCancellationDragStart(termIndex, event);
                }}
                // A term is a button, so Enter chooses it as a tap does (AX32).
                title={placementMode
                  ? 'Select this term to choose Before, Under, or After (click or tap, or press Enter)'
                  : canCancel && cancellationCues
                    ? 'Matching opposite terms can be cancelled directly'
                    : 'Term'}
                style={{
                  minHeight: 44,
                  padding: '4px 5px',
                  borderRadius: 8,
                  border: placementTargetIndex === termIndex || simplifyChosenTerms.includes(termIndex)
                    ? '2px solid #174ea6'
                    : simplifyMode && simplifyTerms.includes(termIndex)
                      ? '2px dashed var(--mm-primary-border)'
                    : isSelected
                      ? '2px solid #174ea6'
                      : cancellationHints && canCancel
                        ? '1px dashed #7b61ff'
                        : '1px solid transparent',
                  background: placementTargetIndex === termIndex
                    ? 'var(--mm-primary-subtle)'
                    : isSelected
                      ? 'var(--mm-primary-soft)'
                      : cancellationHints && canCancel
                        ? 'var(--mm-accent-subtle)'
                        : 'transparent',
                  color: 'inherit',
                  font: 'inherit',
                  cursor: placementMode ? 'crosshair' : simplifyMode ? (simplifyTerms.includes(termIndex) ? 'pointer' : 'default') : activeBranch ? 'pointer' : 'default',
                  opacity: activeBranch ? 1 : 0.8,
                }}
              >
                <span style={{ fontSize: 'calc(30 * var(--mm-px))' }}>
                  <MathDisplay value={visibleTermLatex} format="latex" inline />
                </span>
              </button>

              {afterActive && (
                <StagedAdditivePreview
                  operation={operation}
                  operandLatex={operandLatex}
                />
              )}
            </div>

            {underActive && (
              <div
                className="staged-additive-below"
                title="Staged below this term; this is not a division bar"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 3,
                  marginTop: 2,
                  padding: '2px 6px',
                  border: '1px solid var(--mm-tint-border)',
                  borderRadius: 999,
                  background: 'var(--mm-primary-subtle)',
                  color: 'var(--mm-primary-text)',
                                }}
              >
                <span aria-hidden="true" style={{ fontSize: 'calc(11 * var(--mm-px))', fontWeight: 900 }}>↓</span>
                <StagedAdditivePreview
                  operation={operation}
                  operandLatex={operandLatex}
                  compact
                />
              </div>
            )}

            {placementMode && placementTargetIndex === termIndex && (
              <PlacementMiniMenu
                onChoose={(kind) => {
                  onPlacement({ kind, termIndex });
                  closePlacementMenu(termIndex);
                }}
                onClose={() => closePlacementMenu(termIndex)}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

function FractionCancellationRegion({
  expression,
  variable,
  branchIndex,
  expressionIndex,
  selectedCancellationIndex,
  cancellationHints,
  onCancellationToken,
  onCancellationDragStart,
  simplifyMode = false,
}) {
  const model = useMemo(
    () => relationCancellationCandidates(expression, variable),
    [expression, variable],
  );

  if (!model || model.kind !== 'fraction') {
    return (
      <span style={{ fontSize: 'calc(30 * var(--mm-px))', minWidth: 70, textAlign: 'center' }}>
        <MathDisplay value={relationLatex(expression)} format="latex" inline />
      </span>
    );
  }

  const cancellable = new Set();
  model.pairs.forEach((pair) => {
    cancellable.add(pair.firstIndex);
    cancellable.add(pair.secondIndex);
  });

  const factorButton = (factor, index) => {
    const selected = selectedCancellationIndex === index;
    const hinted = cancellationHints && cancellable.has(index);
    return (
      <button
        type="button"
        key={`${branchIndex}-${expressionIndex}-factor-${index}`}
        data-cancel-key={expressionKey(branchIndex, expressionIndex)}
        data-cancel-index={index}
        onClick={(event) => {
          event.stopPropagation();
          if (simplifyMode) return;
          onCancellationToken(index);
        }}
        onPointerDown={(event) => {
          if (simplifyMode) return;
          event.stopPropagation();
          onCancellationDragStart(index, event);
        }}
        onPointerEnter={() => {
          // Drop target is resolved on pointer-up, not merely by crossing it.
        }}
        style={{
          minHeight: 35,
          padding: '2px 5px',
          borderRadius: 7,
          border: selected ? '2px solid #174ea6' : hinted ? '1px dashed #7b61ff' : '1px solid transparent',
          background: selected ? 'var(--mm-primary-soft)' : hinted ? 'var(--mm-accent-subtle)' : 'transparent',
          color: 'var(--mm-text-strong)',
                  cursor: simplifyMode ? 'default' : 'pointer',
        }}
      >
        <span style={{ fontSize: 'calc(24 * var(--mm-px))', color: 'var(--mm-text-strong)' }}>
          <MathDisplay
            value={factor.latex || expressionLatexOrText(factor.text)}
            format="latex"
            inline
          />
        </span>
      </button>
    );
  };

  return (
    <div
      className="fraction-cancellation-region"
      style={{
        display: 'inline-grid',
        gridTemplateRows: 'auto 2px auto',
        gap: 4,
        minWidth: 110,
        color: 'var(--mm-text-strong)',
            }}
    >
      <div style={{ display: 'flex', justifyContent: 'center', gap: 4, flexWrap: 'wrap' }}>
        {model.numerator.map((factor, index) => factorButton(factor, index))}
      </div>
      <div style={{ height: 2, background: '#5f6368', borderRadius: 999 }} />
      <div style={{ display: 'flex', justifyContent: 'center', gap: 4, flexWrap: 'wrap' }}>
        {model.denominator.map((factor, index) => factorButton(factor, model.numerator.length + index))}
      </div>
    </div>
  );
}

function RelationExpressionRegion(props) {
  const model = useMemo(
    () => relationCancellationCandidates(props.expression, props.variable),
    [props.expression, props.variable],
  );

  if (model?.kind === 'fraction' && !props.placementMode) {
    return <FractionCancellationRegion {...props} />;
  }

  return <AdditiveExpressionRegion {...props} />;
}

export default function MultiRelationAlgebra({
  question: questionProp,
  onStateChange,
  onStepGrade,
  onUndoStateChange,
  questionRecord = null,
  disabled = false,
  draftKey = null,
  denseWorkspace = false,
  // Whether "Other operations" (square root, absolute value, completing the
  // square, the no-solution / all-reals conclusions) starts open. Unset, the
  // relation decides (otherOperationsFit.js): open for the absolute-value,
  // quadratic and radical lessons this solver was built for, closed for a
  // linear equation or inequality, whose "Other operations" are only the two
  // conclusions. A host whose relation only ever needs + − × ÷ (the Systems
  // Workspace rewrite to y = mx + b) says false. Either way the tools stay one
  // press away.
  otherOperationsOpenByDefault = null,
  // Whether the solver teaches its direct cancelling: the "Cancellation hints"
  // toggle, the "can be cancelled directly" tooltip on a term, and the sentence
  // under the work about clicking two items. The absolute-value lessons it was
  // built for keep them. The Systems Workspace's rewrite to y = mx + b starts
  // "Other operations" closed because it only needs + − × ÷, and there those
  // cues were extra reading: its students cancel through Simplify (TL34, finding
  // A2-55). So it follows that flag unless a host says otherwise. Cancelling by
  // clicking two matching items still works everywhere; only the teaching goes.
  showCancellationCues = otherOperationsOpenByDefault !== false,
  // Classroom LaTeX of every committed relation, for the Work View history.
  // Kept off the grading payload on purpose: `relation-work` still sends the
  // raw mathematics graders and checkpoints already read.
  onRelationDisplayChange = null,
}) {
  // Content identity, not object identity: a host that rebuilds an equal
  // question every render must not reset the workspace (useContentStableValue).
  const question = useContentStableValue(questionProp);
  const pristine = useMemo(() => {
    const source = relationSourceFromQuestion(question);
    if (!source) {
      throw new Error(
        'This stepAlgebra question has no readable equation source. ' +
        'Expected equation, equationLatex, equationAscii, initialEquation, ' +
        'leftExpression/rightExpression, or expressions/relations.',
      );
    }

    return parseRelationSource(
      source,
      question.solveFor || question.variable || question.objective?.variable || 'x',
    );
  }, [question]);

  // Keep the raw React state separate from the state used by the workspace.
  // Teacher preview / draft hydration can briefly supply a null relation state
  // while the question shell is being rebuilt. The advanced workspace should
  // recover from that transient value instead of crashing while reading
  // relationState.variable.
  const [storedRelationState, setRelationState] = useState(() => initialStateFor(question, draftKey));
  const relationState = storedRelationState || pristine;
  const [history, setHistory] = useState([]);
  const [activeBranch, setActiveBranch] = useState(0);

  const [operation, setOperation] = useState(null);
  const [operand, setOperand] = useState('');
  const [operationFocusSignal, setOperationFocusSignal] = useState(0);
  // THE LETTERS OF THIS PROBLEM, FOR THE KEYPAD (touch devices).
  // On a phone or tablet MathInput turns the device keyboard off for an
  // algebra-operation field and shows MathMaster's keypad, whose only letter
  // keys are the ones handed to it here. Without them a student could type
  // 3 but never 3x: "subtract 2x from both sides" of 6x - 5 <= 2x + 11, or the
  // "get y alone" rewrite of 4x - y < 20 in the inequality graphing builder,
  // could not be entered at all (Thanksgiving packet and M3 T2 L4 practice,
  // student reports 2026-12). StepByStepAlgebraCore does the same.
  const operationContextSymbols = useMemo(() => extractEquationSymbols(
    relationSourceFromQuestion(question),
    question?.solveFor,
    question?.variable,
    relationState.variable,
  ), [question, relationState.variable]);
  const [placementByKey, setPlacementByKey] = useState({});

  // THE ONE SIMPLIFY CONTROL (student push Q), the same panel and engine the
  // equation workspace uses (src/platform/algebra/simplify/): parts on the
  // active branch's regions, or a whole region typed simpler. One plain-JSON
  // slot, undone one decision at a time.
  const [simplifyTool, setSimplifyTool] = useState(null);
  const [simplifyFocusSignal, setSimplifyFocusSignal] = useState(0);
  const simplifyButtonRef = useRef(null);
  const simplifyOpen = Boolean(simplifyTool);
  // Distribute: the shared distribution operation the equation engine uses
  // (RelationStructureTools.jsx).
  const [structurePanel, setStructurePanel] = useState(null);

  // The "Other operations" this relation can use, read once from the question
  // as given (never from the student's progress), and whether the panel starts
  // open: see otherOperationsFit.js.
  const otherOperations = useMemo(() => otherOperationsFor(pristine), [pristine]);
  // The radical / quadratic tools a lesson turned on (relationToolsFor) live
  // in the same panel, so they open it too.
  const radicalTools = useMemo(() => relationToolsFor(question, pristine), [question, pristine]);
  const otherOpenInitially = otherOperationsOpenByDefault ?? (otherOperationsOpenFor(pristine) || radicalTools.length > 0);
  const [otherOpen, setOtherOpen] = useState(otherOpenInitially);

  const [completeSquareOpen, setCompleteSquareOpen] = useState(false);
  const [completeSquareValue, setCompleteSquareValue] = useState('');
  const [completeSquareFocusSignal, setCompleteSquareFocusSignal] = useState(0);

  const [cancellationHintsEnabled, setCancellationHintsEnabled] = useState(false);
  const [cancellationSelection, setCancellationSelection] = useState({});
  const [dragCancellationKey, setDragCancellationKey] = useState(null);
  const [dragStroke, setDragStroke] = useState(null);
  const dragStrokeRef = useRef(null);
  const persistingStepRef = useRef(false);
  const suppressCancellationClickUntil = useRef(0);

  const normalizedQuestionRecord = normalizeQuestionRecord(questionRecord);
  const stepCreditPercent = normalizedQuestionRecord.status === 'correct'
    ? 100
    : Math.round(Number(normalizedQuestionRecord.bestPartialCredit || 0));

  const [pendingRelationFlip, setPendingRelationFlip] = useState(() => initialPendingRelationFlipFor(draftKey));
  const [relationPicker, setRelationPicker] = useState(null);
  const [absoluteSplitOpen, setAbsoluteSplitOpen] = useState(false);
  const [absoluteSplitStructure, setAbsoluteSplitStructure] = useState(null);
  const [absoluteSplitValues, setAbsoluteSplitValues] = useState(['', '']);
  const [absoluteSplitRelations, setAbsoluteSplitRelations] = useState(['', '']);
  const [absoluteSplitFocusSignal, setAbsoluteSplitFocusSignal] = useState(0);

  const [message, setMessage] = useState(null);
  // The number-line work the student last CHECKED in the nested tool — the
  // representation the shared grader marks. null until they check it.
  const [representationWork, setRepresentationWork] = useState(null);
  // The activity's policy, from the provider QuestionEngine mounts this solver
  // in (defaults — outcomes shown, no hint recorder — anywhere else). False on
  // a DOL, quiz or test: there the number-line stage below is recorded when
  // the student checks it, not passed only once it is right.
  const { showImmediateFeedback, onHintUsed: reportHintUse, hintsAllowed: contextHintsAllowed } = useToolRuntimeContext();
  // What the number line's button says ("Check", or a secure host's
  // "Record answer"), so the recorded notice names that button (D9). Never
  // "Submit": its press only records the graph, whatever the host's own final
  // action costs (TL29 — the stage below sits in NoTryCostScope).
  const representationActionName = useHostSubmitLabel() || 'Check';
  const representationsWithheld = showImmediateFeedback === false;
  // Cues are help: absent where the activity withholds hints, and where the
  // host does not teach cancelling at all (TL34).
  const cancellationHintsOffered = showCancellationCues && contextHintsAllowed !== false;
  const [candidateChecks, setCandidateChecks] = useState(() => initialCandidateChecksFor(draftKey));
  // A radical solve's final answer, recorded by the student once every
  // candidate is checked (null until then, and cleared with the checks).
  const [solutionSet, setSolutionSet] = useState(() => initialSolutionSetFor(draftKey));
  // The radical / quadratic tool that is open: 'raisePower' | 'factor' | 'zeroProduct' | null.
  const [radicalTool, setRadicalTool] = useState(null);

  // The problem the reset below sets up: this draft and the relation the
  // question asks about. The same problem generated again — a support-plan
  // revision saved while the student works, with new presentation — is not a
  // new question, and resetting for it took the operation the student had
  // picked and the number they were typing (TL16, as in StepByStepAlgebraCore).
  const problemKey = useMemo(() => JSON.stringify([draftKey ?? null, pristine]), [draftKey, pristine]);
  // The state above starts as this problem set up (read from the same draft
  // and question), so the first render is not set up again: that read the
  // draft four more times, parsed the relation again and drew the whole
  // workspace a second time with an equal relation, a new object, working out
  // every reading of it (the shared grader's included) twice.
  const problemSetUpRef = useRef(problemKey);

  useEffect(() => {
    if (problemSetUpRef.current === problemKey) return;
    problemSetUpRef.current = problemKey;
    setRelationState(initialStateFor(question, draftKey));
    setHistory([]);
    setActiveBranch(0);
    setOperation(null);
    setOperand('');
    setPlacementByKey({});
    setSimplifyTool(null);
    setStructurePanel(null);
    setOtherOpen(otherOpenInitially);
    setCompleteSquareOpen(false);
    setCompleteSquareValue('');
    setCancellationSelection({});
    setDragCancellationKey(null);
    setDragStroke(null);
    dragStrokeRef.current = null;
    // From the same saved draft as the relation itself, as the first render
    // reads it. Resetting the open symbol step to null here (when this effect
    // also ran on mount) dropped it on every remount — navigating back, a
    // reload, a reopened Chromebook — while the relation came back already
    // divided by the negative and still showing the old symbol, with no step
    // left to reverse it.
    setPendingRelationFlip(initialPendingRelationFlipFor(draftKey));
    setRelationPicker(null);
    setAbsoluteSplitOpen(false);
    setAbsoluteSplitStructure(null);
    setAbsoluteSplitValues(['', '']);
    setAbsoluteSplitRelations(['', '']);
    setMessage(null);
    setRepresentationWork(null);
    setCandidateChecks(initialCandidateChecksFor(draftKey));
    setSolutionSet(initialSolutionSetFor(draftKey));
    setRadicalTool(null);
  }, [question, draftKey]);

  useEffect(() => {
    writeQuestionDraft(draftKeyFor(draftKey), {
      relationState,
      activeBranch,
      // What the student did, never the symbols the open step expects.
      pendingRelationFlip: persistablePendingFlip(pendingRelationFlip),
      candidateChecks,
      // Only a RECORDED answer is state; nothing typed toward one is saved.
      solutionSet,
    });
  }, [draftKey, relationState, activeBranch, pendingRelationFlip, candidateChecks, solutionSet]);

  const summary = useMemo(() => relationSolutionSummary(relationState), [relationState]);
  const absoluteSplitModel = useMemo(
    () => absoluteValueSplitInputModel(relationState, activeBranch),
    [relationState, activeBranch],
  );
  const absoluteSplitReadyToCheck = useMemo(() => {
    if (!absoluteSplitStructure) return false;
    if (absoluteSplitValues.some((value) => !String(value || '').trim())) return false;
    if (absoluteSplitModel.relation === '=' && absoluteSplitStructure === 'or') return true;
    return absoluteSplitRelations.every((relation) => ['<', '<=', '>', '>='].includes(relation));
  }, [
    absoluteSplitModel.relation,
    absoluteSplitRelations,
    absoluteSplitStructure,
    absoluteSplitValues,
  ]);
  // A radical equation the lesson verifies (raise both sides, factor, check each
  // candidate): the exact shape and solution of the ORIGINAL relation.
  const radicalContext = useMemo(() => radicalContextOf(pristine), [pristine]);
  const candidateVerification = useMemo(() => {
    if (summary.kind !== 'values') return [];
    if (radicalContext) {
      // Checked by exact value: x = 0.25 and x = 1/4 are one candidate, one check.
      return radicalCandidateList(summary).map((candidate) => ({
        value: candidate.value,
        key: candidate.key,
        expression: candidate.expression,
        valid: radicalHoldsAt(radicalContext.shape, candidate.exact),
      }));
    }
    if (!relationStateContainsAbsoluteValue(pristine)) return [];
    // A question that asks for no candidate checks (a Solver Race round) is
    // finished at the isolated, right values: the shared grader then reads the
    // relation itself as the answer (candidateChecksAsked).
    if (!candidateChecksAsked(question)) return [];
    return verifyRelationCandidates(pristine, summary.values, pristine.variable).map((candidate, index) => ({
      ...candidate,
      expression: summary.valueExpressions?.[index] || String(candidate.value),
    }));
  }, [pristine, summary, radicalContext, question]);
  const requireCandidateVerification = candidateVerification.length > 0;

  /*
   * THE VERDICT COMES ONLY FROM THE SHARED GRADER — the function the server
   * runs on these same bytes (functions/shared/serverGrading/
   * stepAlgebraWorkspaceGrading.mjs): the relation solved and with the
   * original's solution set, every candidate classified against the ORIGINAL
   * relation, and the checked number line re-marked against this solution.
   */
  const gradingWork = useMemo(() => relationWorkspaceWork({
    relationState,
    awaitingSymbolDecision: Boolean(pendingRelationFlip),
    candidateChecks,
    representation: representationWork,
    solutionSet,
  }), [relationState, pendingRelationFlip, candidateChecks, representationWork, solutionSet]);
  const sharedResult = useMemo(
    () => gradeToolCheck(workGraderForQuestion(question), question, gradingWork),
    [question, gradingWork],
  );
  const candidatePart = sharedResult.parts.find((part) => part.id === 'candidate-verification') || null;
  const candidateVerificationComplete = !candidatePart || candidatePart.isComplete;
  const candidateVerificationCorrect = !candidatePart || candidatePart.isCorrect;
  const verifiedSolutions = candidateVerification
    .filter(({ valid }) => valid)
    .map(({ value }) => value);

  // Process messages such as "Cancellation complete" are useful while the
  // student is working, but once every solution branch is isolated they
  // become stale and make a finished problem look unfinished.
  useEffect(() => {
    if (!pendingRelationFlip && summary.solved) {
      setMessage((current) => (current == null ? current : null));
      setSimplifyTool(null);
      setOtherOpen(false);
      setOperation(null);
      setOperand('');
      setPlacementByKey({});
      setRadicalTool(null);
    }
  }, [pendingRelationFlip, summary.solved]);

  const numberLineConfig = useMemo(
    () => resolveRelationNumberLineConfig(summary.intervals || [], question),
    [summary.intervals, question],
  );
  const solutionRepresentationAsk = useMemo(
    () => inequalitySolutionRepresentationStages(question),
    [question],
  );
  const requireRepresentations = summary.kind === 'intervals' && solutionRepresentationAsk.length > 0;
  const requiresIntervalNotation = solutionRepresentationAsk.includes('interval');
  // Where outcomes are shown the graph and notation must be RIGHT before the
  // question is complete (the number line says "Correct" / "Not yet"). On a
  // DOL, quiz or test that wait would be the verdict — Submit appearing only
  // once the graph is right — so there the stage is complete once it has been
  // checked, which is the shared grader's own completion rule, and its
  // correctness is graded at submission. The check is read from the shared
  // grader's representation part: null until a finished Check, then whether
  // it is right.
  const representationPart = sharedResult.parts.find((part) => part.id === 'solution-representations') || null;
  const representationStage = solutionRepresentationStageStatus({
    showImmediateFeedback,
    representationCorrect: representationPart?.isComplete ? representationPart.isCorrect : null,
  });

  useEffect(() => {
    const relationText = relationStateToText(relationState);
    const candidateDetail = requireCandidateVerification
      ? ` Candidate checks: ${candidateVerification.map(({ value, key }) => `${relationState.variable}=${value}:${checkChoiceOf(candidateChecks[key ?? String(value)]) || 'unchecked'}`).join(', ')}.`
      : '';
    const shared = answerStateFromSharedGrading(sharedResult, {
      questionDetails: `${summary.solved ? 'Solved relation' : 'Current relation'}: ${relationText}.${candidateDetail}`,
    });
    // Where outcomes are shown the question also waits for a RIGHT graph
    // (representationStage); that only ever withholds completion. Otherwise
    // the shared grader's verdict stands.
    const finished = shared.isComplete && (!requireRepresentations || representationStage.done);
    onStateChange?.({
      ...shared,
      ...(finished ? {} : { isComplete: false }),
      // The workspace's own response key; the raw work travels as toolResponse.
      responseKey: finished ? `${relationText}|${JSON.stringify(candidateChecks)}` : '',
      // The full relation text (never the 240-character part copy), which My
      // Math Path's raw builder reads as the final relation.
      parts: sharedResult.graded
        ? shared.parts.map((part) => (part.id === 'relation-work' ? { ...part, response: relationText } : part))
        : [{ id: 'relation-work', label: 'Solve the equation or inequality', isComplete: false, isCorrect: false, response: relationText }],
    });
  }, [
    candidateChecks,
    candidateVerification,
    onStateChange,
    relationState,
    representationStage.done,
    requireCandidateVerification,
    requireRepresentations,
    sharedResult,
    summary,
  ]);

  useEffect(() => {
    onRelationDisplayChange?.(relationStateLatex(relationState));
  }, [onRelationDisplayChange, relationState]);

  const hasTransientUndo = Boolean(
    pendingRelationFlip
    || operation
    || String(operand || '').trim()
    || Object.keys(placementByKey).length
    || simplifyOpen
    || completeSquareOpen
    || String(completeSquareValue || '').trim()
    || Object.keys(cancellationSelection).length
    || relationPicker
    || radicalTool
    || absoluteSplitOpen
    || absoluteSplitStructure
    || absoluteSplitValues.some((value) => String(value || '').trim())
    || absoluteSplitRelations.some((value) => String(value || '').trim())
  );

  useEffect(() => {
    onUndoStateChange?.({
      canUndo: hasTransientUndo || history.length > 0,
      label: hasTransientUndo ? 'Undo the pending relation action' : 'Undo the last relation step',
      onUndo: () => {
        // Inside Simplify, one decision at a time: the text typed, a sign, the
        // part chosen. Only then does the tool itself close.
        if (simplifyTool && simplifyHasDecisions(simplifyTool) && !pendingRelationFlip) {
          setSimplifyTool((current) => undoSimplify(current) || openSimplify(current?.equationKey));
          return;
        }
        if (hasTransientUndo) {
          if (pendingRelationFlip?.before) {
            setRelationState(cloneRelationState(pendingRelationFlip.before));
          }
          setOperation(null);
          setOperand('');
          setPlacementByKey({});
          setSimplifyTool(null);
          setCompleteSquareOpen(false);
          setCompleteSquareValue('');
          setCancellationSelection({});
          setDragCancellationKey(null);
          setDragStroke(null);
          dragStrokeRef.current = null;
          setPendingRelationFlip(null);
          setRelationPicker(null);
          setRadicalTool(null);
          setAbsoluteSplitOpen(false);
          setAbsoluteSplitStructure(null);
          setAbsoluteSplitValues(['', '']);
          setAbsoluteSplitRelations(['', '']);
          setMessage({ tone: 'growth', text: 'Pending relation action undone.' });
          return;
        }

        setHistory((current) => {
          if (!current.length) return current;
          const previous = current[current.length - 1];
          // A split relation is one mathematical state with two branches. Keep
          // the branch the student was editing with the snapshot so Undo takes
          // back that branch's last commit without jumping to, or rewriting,
          // its sibling. Plain relation entries remain readable for drafts
          // created before Stage 3C.
          setRelationState(previous.relationState || previous);
          setActiveBranch(previous.relationState ? previous.activeBranch : 0);
          setRepresentationWork(null);
          // Everything that depended on the step taken back goes with it.
          setCandidateChecks({});
          setSolutionSet(null);
          setCancellationSelection({});
          setPlacementByKey({});
          setPendingRelationFlip(null);
          setRelationPicker(null);
          setAbsoluteSplitOpen(false);
          setAbsoluteSplitStructure(null);
          setAbsoluteSplitValues(['', '']);
          setAbsoluteSplitRelations(['', '']);
          setMessage({ tone: 'growth', text: 'Last relation step undone.' });
          return current.slice(0, -1);
        });
      },
    });
    return () => onUndoStateChange?.(null);
  }, [
    absoluteSplitOpen,
    absoluteSplitStructure,
    absoluteSplitValues,
    absoluteSplitRelations,
    cancellationSelection,
    completeSquareOpen,
    completeSquareValue,
    hasTransientUndo,
    history,
    onUndoStateChange,
    operand,
    operation,
    pendingRelationFlip,
    placementByKey,
    radicalTool,
    relationPicker,
    simplifyTool,
  ]);

  // `transition` is the validation context the step was checked with
  // (validateRelationTransition): it travels in the step's raw work so the
  // server re-runs the same check and derives the same credit.
  const persistStep = async (before, after, label, kind = 'relation-step', transition = { kind: 'equivalentRewrite' }) => {
    if (!onStepGrade) return null;
    return onStepGrade({
      ...relationStepWithProgress({
        stepGrade: relationStepGrade({ kind, label, before, after, question }),
        statePatch: relationStatePatch(after),
      }, { record: normalizedQuestionRecord, transition, before, after, start: pristine }),
      countsAttempt: stepActionCountsAttempt(STEP_ACTIONS.RELATION_STEP),
      stepWork: relationStepWork({ kind, label, before, after, transition }),
    });
  };

  const commitState = async (
    next,
    label,
    kind = 'relation-step',
    validationContext = { kind: 'equivalentRewrite' },
  ) => {
    const before = cloneRelationState(relationState);
    const validation = validateRelationTransition(before, next, validationContext);
    if (!validation.valid) {
      setMessage({ tone: 'error', text: validation.reason });
      return false;
    }

    /*
     * Saved before it is applied (pass 3, wave 7). A step this device could
     * not save (STEP_NOT_QUEUED, App.jsx handleStepGrade) is not taken: the
     * relation, the history and everything the student staged stay as they
     * were, the alert below says so, and the same control applies it again.
     * Every caller already stops on `false`. One step at a time while saving.
     */
    if (persistingStepRef.current) return false;
    persistingStepRef.current = true;
    let saved;
    try {
      saved = await persistStep(before, next, label, kind, validationContext);
    } finally {
      persistingStepRef.current = false;
    }
    if (isStepNotQueued(saved)) {
      setMessage({ tone: 'error', text: saved.message, notQueued: true, heldAt: Date.now() });
      return false;
    }

    setHistory((current) => [...current.slice(-59), { relationState: before, activeBranch }]);
    setRelationState(next);
    setRepresentationWork(null);
    // Any committed step changes what a check or a final answer rested on.
    setCandidateChecks({});
    setSolutionSet(null);
    setCancellationSelection({});
    setDragCancellationKey(null);
    setDragStroke(null);
    dragStrokeRef.current = null;
    setRelationPicker(null);
    setPlacementByKey({});
    setActiveBranch((current) => Math.min(current, Math.max(0, (next.branches?.length || 1) - 1)));
    return true;
  };

  const hasOperationOperand = Boolean(String(operand || '').trim());
  const placementMode = ['add', 'subtract'].includes(operation) && hasOperationOperand;
  const wholeRelationPlacementMode = ['multiply', 'divide'].includes(operation) && hasOperationOperand;
  const explicitOperationPlacementMode = Boolean(operation) && hasOperationOperand;

  const wholeOperationPreview = useMemo(() => {
    if (!wholeRelationPlacementMode) return '';
    const symbol = operation === 'divide' ? '÷' : '×';
    try {
      return `${symbol} ${latexToExpression(operand)}`;
    } catch {
      return symbol;
    }
  }, [operation, operand, wholeRelationPlacementMode]);

  const placementCountsByBranch = useMemo(() => (
    (relationState.branches || []).map((branch, branchIndex) => {
      const total = branch?.expressions?.length || 0;
      const count = explicitOperationPlacementMode
        ? Array.from({ length: total }, (_, expressionIndex) => {
            const placement = placementByKey[expressionKey(branchIndex, expressionIndex)];
            if (!placement) return 0;
            if (wholeRelationPlacementMode) return placement.kind === 'whole-operation' ? 1 : 0;
            return ['before', 'under', 'after', 'end'].includes(placement.kind) ? 1 : 0;
          }).reduce((sum, value) => sum + value, 0)
        : 0;
      return {
        branchIndex,
        count,
        total,
        touched: count > 0,
        complete: total > 0 && count === total,
      };
    })
  ), [
    explicitOperationPlacementMode,
    placementByKey,
    relationState.branches,
    wholeRelationPlacementMode,
  ]);

  const stagedBranchStats = placementCountsByBranch.filter((item) => item.touched);
  const stagedBranchIndices = stagedBranchStats.map((item) => item.branchIndex);
  const stagedPlacementCount = stagedBranchStats.reduce((sum, item) => sum + item.count, 0);
  const stagedPlacementTotal = stagedBranchStats.reduce((sum, item) => sum + item.total, 0);
  const explicitPlacementComplete = explicitOperationPlacementMode
    && stagedBranchStats.length > 0
    && stagedBranchStats.every((item) => item.complete);
  // F-SW-PLACEMENT-HOW: with an operation and its value chosen and nothing
  // placed yet, the line under the operations says how to place it, with the
  // keyboard route (relationOperationPlacement.js). It was only in a tooltip.
  const placementHowTo = explicitOperationPlacementMode && !stagedBranchStats.length && relationState.branches.length <= 1
    ? placementInstruction({ operation, regions: relationState.branches?.[activeBranch]?.expressions?.length || 2 })
    : null;

  const applyOperation = async () => {
    if (!operation || !String(operand || '').trim() || disabled) return;

    try {
      if (!stagedBranchIndices.length) {
        setMessage({
          tone: 'growth',
          text: 'Place the operation on both sides of at least one equation before committing.',
        });
        return;
      }

      const partial = stagedBranchStats.find((item) => !item.complete);
      if (partial) {
        setMessage({
          tone: 'growth',
          text: `Finish placing the operation on every side of Branch ${branchLabel(partial.branchIndex)} before committing.`,
        });
        return;
      }

      const placementByBranch = {};
      stagedBranchIndices.forEach((branchIndex) => {
        const branch = relationState.branches?.[branchIndex];
        placementByBranch[branchIndex] = {};
        branch?.expressions?.forEach((_, expressionIndex) => {
          const placement = placementByKey[expressionKey(branchIndex, expressionIndex)];
          if (placement) placementByBranch[branchIndex][expressionIndex] = placement;
        });
      });

      const result = applyBalancedOperationToBranches(
        relationState,
        operation,
        operand,
        {
          branchIndices: stagedBranchIndices,
          placementByBranch,
          requireExplicitPlacement: true,
        },
      );

      const operationLabel = `${BASIC_OPERATIONS.find((item) => item.id === operation)?.label || operation} ${latexToExpression(operand)}`;
      const flipResults = result.branchResults.filter((item) => item.requiresInequalityFlip);

      if (flipResults.length) {
        const before = cloneRelationState(relationState);
        setRelationState(result.state);
        setRepresentationWork(null);
        setCancellationSelection({});
        setPlacementByKey({});
        setPendingRelationFlip({
          // Keep the legacy single-branch fields so any in-progress draft from
          // the previous implementation can still hydrate safely.
          branchIndex: flipResults[0].branchIndex,
          expectedRelations: flipResults[0].expectedRelations,
          branchResults: flipResults.map((flip) => ({
            branchIndex: flip.branchIndex,
            expectedRelations: flip.expectedRelations,
          })),
          before,
          label: operationLabel,
          validationContext: {
            kind: 'balancedOperation',
            operation,
            operandExpression: operand,
            branchIndices: stagedBranchIndices,
          },
        });
        setMessage({
          tone: 'growth',
          text: flipResults.length > 1
            ? 'Operation written across the selected branches. Update every highlighted inequality symbol yourself before continuing.'
            : 'Operation written. Update the relation symbol(s) yourself before continuing.',
        });
      } else {
        const branchCount = stagedBranchIndices.length;
        const committed = await commitState(
          result.state,
          branchCount > 1
            ? `${operationLabel} across ${branchCount} branches`
            : operationLabel,
          branchCount > 1 ? 'multi-branch-relation-step' : 'relation-step',
          {
            kind: 'balancedOperation',
            operation,
            operandExpression: operand,
            branchIndices: stagedBranchIndices,
          },
        );
        if (!committed) return;
        setMessage({
          tone: 'success',
          text: operation === 'divide'
            ? branchCount > 1
              ? `Division recorded on every selected side across ${branchCount} branches. The quotients are intentionally unsimplified.`
              : 'Division recorded on every side. The quotient is intentionally unsimplified; use Simplify when you want to reduce it.'
            : branchCount > 1
              ? `Balanced operation committed on ${branchCount} branches at the same time. Nothing was simplified automatically.`
              : 'Balanced operation applied exactly where you placed it. Nothing was simplified automatically.',
        });
      }

      setOperand('');
      setOperation(null);
    } catch (error) {
      setMessage({ tone: 'error', text: error?.message || 'That operation could not be applied.' });
      setOperationFocusSignal((value) => value + 1);
    }
  };

  const cancelBasicOperation = () => {
    setOperation(null);
    setOperand('');
    setPlacementByKey({});
    setOperationFocusSignal((value) => value + 1);
  };

  const toggleSimplify = () => {
    if (disabled || relationState.special) return;
    if (pendingRelationFlip) {
      setMessage({ tone: 'growth', text: 'Finish the relation symbols from the last operation first.' });
      return;
    }
    setStructurePanel(null);
    // Simplify is a different action. Never leave a stale operation composer
    // or staged placement hanging open underneath it.
    cancelBasicOperation();
    setOtherOpen(false);
    setCompleteSquareOpen(false);
    setMessage(null);
    if (simplifyTool) {
      setSimplifyTool(null);
      return;
    }
    setSimplifyTool(openSimplify(simplifyKey));
    setSimplifyFocusSignal((value) => value + 1);
  };

  // One checked Simplify step on the active branch, through the relation
  // workspace's own validated commit (Undo, history, the saved draft).
  const commitSimplifyResult = async (result) => {
    if (!result?.ok) return false;
    const index = Number(result.region);
    const next = cloneRelationState(relationState);
    if (!next.branches?.[activeBranch]?.expressions || !Number.isInteger(index)) return false;
    next.branches[activeBranch].expressions[index] = result.expression;
    // Armed before the step is committed: commitState saves first and then
    // renders the new expressions, which must already find Simplify closing.
    // A step that is not committed (not valid, or not saved) disarms it below.
    closeSimplifyWhenDoneRef.current = true;
    const committed = await commitState(
      next,
      `${result.step.description} on Branch ${branchLabel(activeBranch)}`,
      result.step.kind,
      { kind: 'equivalentRewrite' },
    );
    if (!committed) {
      closeSimplifyWhenDoneRef.current = false;
      return false;
    }
    setMessage({ tone: 'success', text: `${result.step.description}. You did the algebra; MathMaster only checked it.` });
    return true;
  };

  const finishCancellation = async (key, secondIndex, firstIndexOverride = null) => {
    const [branchText, expressionText] = String(key).split(':');
    const branchIndex = Number(branchText);
    const expressionIndex = Number(expressionText);
    const firstIndex = Number.isInteger(firstIndexOverride)
      ? firstIndexOverride
      : cancellationSelection[key];

    if (!Number.isInteger(firstIndex) || firstIndex === secondIndex) return;

    const expression = relationState.branches?.[branchIndex]?.expressions?.[expressionIndex];
    if (!expression) return;

    const result = cancelRelationExpressionPair(
      expression,
      firstIndex,
      secondIndex,
      relationState.variable,
    );

    if (!result.accepted) {
      setCancellationSelection((current) => ({ ...current, [key]: secondIndex }));
      setMessage({ tone: 'growth', text: result.reason });
      return;
    }

    const next = cloneRelationState(relationState);
    next.branches[branchIndex].expressions[expressionIndex] = result.resultExpression;
    const committed = await commitState(
      next,
      `Cancel matching ${result.kind === 'fraction' ? 'factors' : 'terms'} in expression ${expressionIndex + 1}`,
      'student-cancellation',
      { kind: 'equivalentRewrite' },
    );
    if (!committed) return;

    setMessage({
      tone: 'success',
      text: 'Cancellation complete. Only the pair you chose was removed; the rest of the expression was left intact.',
    });
  };

  const cancellationTokenPressed = async (branchIndex, expressionIndex, tokenIndex) => {
    if (disabled || relationState.special || simplifyOpen || pendingRelationFlip) return;
    if (Date.now() < suppressCancellationClickUntil.current) return;
    setActiveBranch(branchIndex);
    const key = expressionKey(branchIndex, expressionIndex);
    const current = cancellationSelection[key];

    if (!Number.isInteger(current)) {
      setCancellationSelection((state) => ({ ...state, [key]: tokenIndex }));
      return;
    }

    if (current === tokenIndex) {
      setCancellationSelection((state) => {
        const next = { ...state };
        delete next[key];
        return next;
      });
      return;
    }

    await finishCancellation(key, tokenIndex);
  };

  const cancellationDragStart = (branchIndex, expressionIndex, tokenIndex, event) => {
    if (disabled || relationState.special || simplifyOpen || pendingRelationFlip) return;
    const key = expressionKey(branchIndex, expressionIndex);
    const stroke = {
      id: `${key}:${tokenIndex}:${Date.now()}`,
      key,
      firstIndex: tokenIndex,
      startX: event?.clientX ?? 0,
      startY: event?.clientY ?? 0,
      x: event?.clientX ?? 0,
      y: event?.clientY ?? 0,
      moved: false,
    };
    setActiveBranch(branchIndex);
    setDragCancellationKey(key);
    dragStrokeRef.current = stroke;
    setDragStroke(stroke);
  };

  useEffect(() => {
    if (!dragStroke?.id) return undefined;

    const onPointerMove = (event) => {
      const current = dragStrokeRef.current;
      if (!current) return;
      const moved = current.moved
        || Math.hypot(event.clientX - current.startX, event.clientY - current.startY) > 5;
      const next = { ...current, x: event.clientX, y: event.clientY, moved };
      dragStrokeRef.current = next;
      setDragStroke(next);
    };

    const onPointerUp = async (event) => {
      const current = dragStrokeRef.current;
      dragStrokeRef.current = null;
      setDragStroke(null);
      setDragCancellationKey(null);
      if (!current?.moved) return;

      const hit = document.elementFromPoint(event.clientX, event.clientY)?.closest?.('[data-cancel-key][data-cancel-index]');
      const hitKey = hit?.getAttribute?.('data-cancel-key');
      const hitIndex = Number(hit?.getAttribute?.('data-cancel-index'));
      if (hitKey === current.key && Number.isInteger(hitIndex) && hitIndex !== current.firstIndex) {
        suppressCancellationClickUntil.current = Date.now() + 250;
        await finishCancellation(current.key, hitIndex, current.firstIndex);
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('pointercancel', onPointerUp);
    };
  }, [dragStroke?.id]);

  // A tap on a highlighted board term chooses its Simplify part (on that
  // branch); a term in two parts alternates between them.
  const chooseSimplifyFromTerm = (branchIndex, expressionIndex, termIndex) => {
    if (!simplifyTool || disabled) return;
    if (branchIndex !== activeBranch) {
      setActiveBranch(branchIndex);
      return;
    }
    const candidates = partsForTerm(simplifyParts, String(expressionIndex), termIndex);
    if (!candidates.length) return;
    const currentIndex = candidates.findIndex((part) => part.id === simplifyTool.partId);
    const next = candidates[(currentIndex + 1) % candidates.length];
    setSimplifyTool((current) => chooseSimplifyPart(current, next.id));
  };

  const chooseRelationSymbol = async (branchIndex, relationIndex, choice) => {
    const pending = pendingRelationFlip;
    const branchFlip = pendingFlipForBranch(pending, branchIndex);
    if (!pending || !branchFlip) return;
    const expected = branchFlip.expectedRelations?.[relationIndex];
    if (choice !== expected) {
      setMessage({ tone: 'growth', text: 'That relation symbol does not keep the relation equivalent after your operation.' });
      return;
    }

    const next = cloneRelationState(relationState);
    next.branches[branchIndex].relations[relationIndex] = choice;
    setRelationState(next);
    setRelationPicker(null);

    const flipResults = pendingFlipResultsFor(pending);
    const complete = flipResults.every((flip) => (
      next.branches[flip.branchIndex]?.relations?.every((relation, index) => (
        relation === flip.expectedRelations?.[index]
      ))
    ));

    if (complete) {
      const validation = validateRelationTransition(
        pending.before,
        next,
        pending.validationContext || { kind: 'equivalentRewrite' },
      );
      if (!validation.valid) {
        setRelationState(pending.before);
        setPendingRelationFlip(null);
        setRelationPicker(null);
        setMessage({ tone: 'error', text: validation.reason });
        return;
      }
      // Saved before the flip is taken, as commitState does (review B2): a
      // step this device could not save (STEP_NOT_QUEUED) leaves the flip
      // pending and this symbol unchosen, and says so; choosing the symbol
      // again saves it again.
      if (persistingStepRef.current) return;
      persistingStepRef.current = true;
      let saved;
      try {
        saved = await persistStep(
          pending.before,
          next,
          pending.label,
          'student-relation-direction',
          pending.validationContext || { kind: 'equivalentRewrite' },
        );
      } finally {
        persistingStepRef.current = false;
      }
      if (isStepNotQueued(saved)) {
        setRelationState(relationState);
        setMessage({ tone: 'error', text: saved.message, notQueued: true, heldAt: Date.now() });
        return;
      }
      setHistory((current) => [...current, {
        relationState: cloneRelationState(pending.before),
        activeBranch,
      }]);
      setPendingRelationFlip(null);
      setMessage({
        tone: 'success',
        text: flipResults.length > 1
          ? 'All relation symbols accepted across the selected branches. Continue solving.'
          : 'Relation symbols accepted. Continue solving.',
      });
    } else {
      setMessage({ tone: 'growth', text: 'That symbol is equivalent. Finish the remaining highlighted relation symbol(s).' });
    }
  };

  const applyAbsoluteSplitChoice = async (structure) => {
    if (!absoluteSplitModel.ready) {
      setMessage({ tone: 'growth', text: absoluteSplitModel.reason });
      return;
    }

    if (structure !== absoluteSplitModel.expectedStructure) {
      setMessage({
        tone: 'growth',
        text: 'That OR/AND structure is not equivalent to the current absolute-value relation.',
      });
      return;
    }

    setAbsoluteSplitStructure(structure);
    setAbsoluteSplitValues(['', '']);
    setAbsoluteSplitRelations(
      absoluteSplitModel.relation === '=' && structure === 'or'
        ? ['=', '=']
        : ['', ''],
    );
    setAbsoluteSplitFocusSignal((value) => value + 1);
    setMessage({
      tone: 'growth',
      text: structure === 'or'
        ? absoluteSplitModel.relation === '='
          ? 'Enter both right-side values yourself. MathMaster will check the split without creating the negative branch for you.'
          : 'Build both inequality branches yourself: choose each relation symbol and enter each bound.'
        : 'Build the three-part inequality yourself: enter both bounds and choose both relation symbols.',
    });
  };

  const commitStudentAbsoluteSplit = async () => {
    const authored = absoluteSplitStructure === 'or'
      ? {
          branches: absoluteSplitValues.map((value, index) => ({
            value,
            relation: absoluteSplitModel.relation === '='
              ? '='
              : absoluteSplitRelations[index],
          })),
        }
      : {
          compound: {
            leftValue: absoluteSplitValues[0],
            leftRelation: absoluteSplitRelations[0],
            rightRelation: absoluteSplitRelations[1],
            rightValue: absoluteSplitValues[1],
          },
        };

    const result = buildStudentAuthoredAbsoluteValueSplit(
      relationState,
      activeBranch,
      absoluteSplitStructure,
      authored,
    );
    if (!result.ready) {
      setMessage({ tone: 'growth', text: result.reason });
      return;
    }

    const committed = await commitState(
      result.state,
      absoluteSplitStructure === 'or'
        ? 'Reverse absolute value using student-authored split branches'
        : 'Reverse absolute value using a student-authored compound inequality',
      'absolute-value-split',
      {
        kind: 'absoluteSplit',
        branchIndex: activeBranch,
        structure: absoluteSplitStructure,
      },
    );
    if (!committed) return;
    setAbsoluteSplitOpen(false);
    setAbsoluteSplitStructure(null);
    setAbsoluteSplitValues(['', '']);
    setAbsoluteSplitRelations(['', '']);
    setMessage({
      tone: 'success',
      text: 'Your split is equivalent to the original relation. Continue solving the relation you created.',
    });
  };

  // A step from one of the radical / quadratic tools goes through the same
  // validated commit as every other step (validateRelationTransition, the saved
  // draft, Undo, the server's step check). Its one line to the student says
  // what the step did, never what to do next.
  const RADICAL_STEP_NOTES = {
    'radical-raise': 'Your line follows. Raising both sides to a power can add a candidate that does not work in the original equation, so every candidate gets checked at the end.',
    factor: 'Your product equals the expression you started with.',
    'zero-product': 'The product is 0 only if a factor is 0. Solve each equation you wrote.',
  };
  const commitRadicalStep = async (next, label, kind, transition) => {
    const committed = await commitState(next, label, kind, transition);
    if (committed) {
      // Where the verdict is withheld (a DOL, quiz or test) the step is only
      // recorded: no word about what the next stage is for, which the
      // assessment is there to see the student decide.
      setMessage({
        tone: 'success',
        text: showImmediateFeedback === false ? 'Step recorded.' : (RADICAL_STEP_NOTES[kind] || 'Step recorded.'),
      });
    }
    return committed;
  };

  // A candidate's check, recorded by the student; changing one withdraws the
  // final answer, which rested on it.
  const recordRadicalCheck = (key, entry) => {
    setCandidateChecks((current) => ({ ...current, [key]: entry }));
    setSolutionSet(null);
    setMessage(null);
  };
  const withdrawRadicalCheck = (key) => {
    setCandidateChecks((current) => {
      const next = { ...current };
      delete next[key];
      return next;
    });
    setSolutionSet(null);
  };

  const chooseOtherOperation = async (id) => {
    setOtherOpen(false);
    setSimplifyTool(null);

    if (id === 'raisePower' || id === 'factor' || id === 'zeroProduct') {
      if (pendingRelationFlip) {
        setMessage({ tone: 'growth', text: 'Finish the relation symbols from the last operation first.' });
        return;
      }
      setOperation(null);
      setOperand('');
      setPlacementByKey({});
      setCompleteSquareOpen(false);
      setAbsoluteSplitOpen(false);
      setStructurePanel(null);
      setMessage(null);
      setRadicalTool(id);
      return;
    }

    if (id === 'completeSquare') {
      // Completing the square is a strategy choice, not an automatic algebra
      // transformation. Reuse the normal Add workflow so the student must:
      // 1) supply the value, 2) place it on both/all regions, 3) commit it,
      // and then 4) rewrite the trinomial as a square themselves.
      setCompleteSquareOpen(false);
      setCompleteSquareValue('');
      setOperation('add');
      setOperand('');
      setPlacementByKey({});
      setOperationFocusSignal((value) => value + 1);
      setMessage({
        tone: 'growth',
        text: 'Complete-the-square setup selected. Enter the value you chose to add, then place that addition on every side before committing it.',
      });
      return;
    }

    if (id === 'reverseAbsolute') {
      if (pendingRelationFlip) {
        setMessage({ tone: 'growth', text: 'Finish the relation symbols from the last operation first.' });
        return;
      }
      setAbsoluteSplitOpen(true);
      setAbsoluteSplitStructure(null);
      setAbsoluteSplitValues(['', '']);
      setAbsoluteSplitRelations(['', '']);
      setMessage({
        tone: 'growth',
        // Said to the student, in the words on the buttons (TL45): what to
        // pick and what to fill in, never which choice is right.
        text: 'Write it without the absolute value bars: pick Two branches (OR) or Three-part compound (AND), then type each number and choose each sign.',
      });
      return;
    }

    if (id === 'squareRoot') {
      const result = takeSquareRootOfRelation(relationState, activeBranch);
      if (!result.ready) {
        setMessage({ tone: 'growth', text: result.reason });
        return;
      }
      const committed = await commitState(
        result.state,
        'Take square roots',
        'square-root',
        { kind: 'squareRoot', branchIndex: activeBranch },
      );
      if (!committed) return;
      setMessage({
        tone: 'success',
        text: 'Square-root step applied without dropping the absolute-value consequence.',
      });
      return;
    }

    if (id === 'noSolution' || id === 'allReals') {
      const requested = id === 'noSolution' ? 'noSolution' : 'allReals';
      if (obviousSpecialClaim(relationState) !== requested) {
        setMessage({ tone: 'growth', text: 'That conclusion is not justified by the current relation.' });
        return;
      }
      const next = cloneRelationState(relationState);
      next.branches = [];
      next.connective = null;
      next.special = requested;
      const committed = await commitState(
        next,
        requested === 'noSolution' ? 'Declare no solution' : 'Declare all real numbers',
        'solution-claim',
        { kind: 'solutionClaim', claim: requested },
      );
      if (!committed) return;
      setMessage({
        tone: 'success',
        text: requested === 'noSolution'
          ? 'No-solution conclusion accepted.'
          : 'All-real-numbers conclusion accepted.',
      });
    }
  };

  const applyCompleteSquareValue = async () => {
    if (!String(completeSquareValue || '').trim()) {
      setMessage({ tone: 'growth', text: 'Enter the value you decided completes the square.' });
      setCompleteSquareFocusSignal((value) => value + 1);
      return;
    }

    try {
      const result = applyBalancedOperationToRelation(
        relationState,
        'add',
        completeSquareValue,
        { branchIndex: activeBranch },
      );
      const committed = await commitState(
        result.state,
        `Complete-square choice: add ${latexToExpression(completeSquareValue)}`,
        'complete-square',
        {
          kind: 'balancedOperation',
          operation: 'add',
          operandExpression: completeSquareValue,
          branchIndices: [activeBranch],
        },
      );
      if (!committed) return;
      setCompleteSquareOpen(false);
      setCompleteSquareValue('');
      setMessage({
        tone: 'success',
        text: 'Your chosen value was added across the active equation. Rewrite the perfect-square form yourself when ready.',
      });
    } catch (error) {
      setMessage({ tone: 'error', text: error?.message || 'That value could not be applied.' });
      setCompleteSquareFocusSignal((value) => value + 1);
    }
  };

  const reset = () => {
    setStructurePanel(null);
    setRelationState(pristine);
    setHistory([]);
    setActiveBranch(0);
    setOperation(null);
    setOperand('');
    setPlacementByKey({});
    setSimplifyTool(null);
    setOtherOpen(otherOpenInitially);
    setCompleteSquareOpen(false);
    setCompleteSquareValue('');
    setCancellationSelection({});
    setDragCancellationKey(null);
    setDragStroke(null);
    dragStrokeRef.current = null;
    setPendingRelationFlip(null);
    setRelationPicker(null);
    setAbsoluteSplitOpen(false);
    setAbsoluteSplitStructure(null);
    setAbsoluteSplitValues(['', '']);
    setAbsoluteSplitRelations(['', '']);
    setMessage(null);
    setRepresentationWork(null);
    setCandidateChecks({});
    setSolutionSet(null);
    setRadicalTool(null);
  };

  const active = relationState.branches?.[activeBranch] || null;
  const distributionAvailable = useMemo(() => relationDistributionCandidates(active).length > 0, [active]);
  // Simplify reads the active branch's two or three regions.
  const simplifyRegions = useMemo(() => (active?.expressions || []).map((expression, index, all) => ({
    key: String(index),
    label: all.length === 3
      ? ['left region', 'middle region', 'right region'][index]
      : (['left side', 'right side'][index] || `expression ${index + 1}`),
    expression,
    variable: relationState.variable || 'x',
  })), [active, relationState.variable]);
  const simplifyKey = `${activeBranch}|${(active?.expressions || []).join(' ; ')}`;
  // Read only while Simplify is open: nothing else shows them (the board's
  // highlights, the panel's parts, a tap on a term). Kept by the regions' text
  // (committedEquationFacts.js), and worked out while the student reads (below).
  const simplifyParts = useMemo(() => {
    if (!simplifyOpen) return NO_SIMPLIFY_PARTS;
    try { return simplifyPartsFor(simplifyRegions); } catch { return []; }
  }, [simplifyRegions, simplifyOpen]);
  // WHILE THE STUDENT READS: the client's mathjs parser, which Simplify parses
  // through, and the parts it would show on the active branch, built a step at
  // a time in idle time and never inside a key or a press (idleMathSteps.js),
  // as the equation workspace does: the first frame of a radical, an absolute
  // value or an inequality does not build them, and opening Simplify does not
  // wait for them. A new branch or relation starts again; leaving stops.
  useEffect(() => takeStepsWhenIdle([
    ...clientParserSteps(),
    wholeIdlePeriod(() => simplifyPartsFor(simplifyRegions)),
  ]), [simplifyRegions]);
  // Its choices belong to the expressions they were made on: a commit, an
  // Undo or another branch keeps Simplify open with nothing chosen.
  useEffect(() => {
    if (simplifyTool && simplifyTool.equationKey !== simplifyKey) setSimplifyTool(openSimplify(simplifyKey));
  }, [simplifyTool, simplifyKey]);
  // (Declared after the reset above, so its close is the last word.)
  // After the commit that leaves nothing to simplify, Simplify closes so the
  // confirmation stays in view, and focus goes back to the Simplify button.
  const closeSimplifyWhenDoneRef = useRef(false);
  useEffect(() => {
    if (!closeSimplifyWhenDoneRef.current) return;
    closeSimplifyWhenDoneRef.current = false;
    if (simplifyParts.length) return;
    setSimplifyTool(null);
    window.requestAnimationFrame(() => simplifyButtonRef.current?.focus());
  }, [simplifyParts]);
  // A relation region is read the way the relation workspace reads it
  // (absolute values, roots), and must still not leave more to simplify.
  const relationRegionCheck = useMemo(() => ({
    read: (answer) => normalizeRelationExpressionInput(answer),
    equivalent: (typed, current) => relationExpressionsEquivalent(typed, current, relationState.variable),
  }), [relationState.variable]);
  const commitStructureStep = async (next, label, kind) => {
    const committed = await commitState(next, label, kind, { kind: 'equivalentRewrite' });
    if (committed) {
      setStructurePanel(null);
      setMessage({
        tone: 'success',
        text: 'Distributed. The products are left as you wrote them; use Simplify when you are ready.',
      });
    }
    return committed;
  };
  const toggleStructurePanel = (panel) => {
    cancelBasicOperation();
    setSimplifyTool(null);
    setStructurePanel((current) => (current === panel ? null : panel));
  };

  const operationDock = !summary.solved
    && !relationState.special
    && !pendingRelationFlip
    ? (
      <div
        className="multi-relation-operation-dock"
        style={{
          width: 'min(100%, 820px)',
          margin: '8px auto',
          padding: '8px 10px',
          borderRadius: 12,
          border: '1px solid var(--mm-tint-border)',
          background: 'var(--mm-surface-tint)',
          color: 'var(--mm-text-strong)',
                  boxShadow: '0 2px 8px rgba(23,78,166,.06)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 6,
            flexWrap: 'wrap',
          }}
        >
          {relationState.branches.length > 1 && (
            <span
              style={{
                minHeight: 32,
                display: 'inline-flex',
                alignItems: 'center',
                padding: '4px 9px',
                borderRadius: 999,
                background: 'var(--mm-primary-soft)',
                color: 'var(--mm-primary-text)',
                fontSize: 'calc(11 * var(--mm-px))',
                fontWeight: 900,
                whiteSpace: 'nowrap',
              }}
            >
              {stagedBranchStats.length > 1
                ? `Staging Branches ${stagedBranchStats.map((item) => branchLabel(item.branchIndex)).join(', ')}`
                : `Working on Branch ${branchLabel(activeBranch)}`}
            </span>
          )}

          {BASIC_OPERATIONS.map((item) => (
            <button
              type="button"
              key={item.id}
              onClick={() => {
                setOperation(item.id);
                setOperand('');
                setPlacementByKey({});
                setOperationFocusSignal((value) => value + 1);
                setSimplifyTool(null);
                setCompleteSquareOpen(false);
                setOtherOpen(false);
              }}
              style={{
                ...buttonStyle(operation === item.id),
                minHeight: 34,
                padding: '5px 9px',
              }}
            >
              <span style={{ fontSize: 'calc(16 * var(--mm-px))', marginRight: 3 }}>{item.symbol}</span>
              {item.label}
            </button>
          ))}

          {operation && (
            <>
              <div
                style={{
                  flex: '1 1 220px',
                  minWidth: 180,
                  maxWidth: 280,
                }}
              >
                <MathInput
                  value={operand}
                  onChange={(value) => {
                    setOperand(value);
                    setPlacementByKey({});
                  }}
                  placeholder="Value"
                  ariaLabel={`${operation} value`}
                  toolProfile="algebra-operation"
                  contextSymbols={operationContextSymbols}
                  compact
                  focusSignal={operationFocusSignal}
                />
              </div>

              <button
                type="button"
                onClick={applyOperation}
                disabled={explicitOperationPlacementMode && !explicitPlacementComplete}
                style={{
                  ...buttonStyle(true),
                  minHeight: 34,
                  padding: '5px 10px',
                  background: explicitOperationPlacementMode && !explicitPlacementComplete
                    ? '#9fb7df'
                    : '#174ea6',
                  color: '#fff',
                  cursor: explicitOperationPlacementMode && !explicitPlacementComplete
                    ? 'not-allowed'
                    : 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                Commit step
              </button>
              <button
                type="button"
                onClick={cancelBasicOperation}
                disabled={disabled}
                aria-label="Cancel current algebra operation"
                style={{
                  ...buttonStyle(false),
                  minHeight: 34,
                  padding: '5px 9px',
                  color: 'var(--mm-text-muted)',
                  whiteSpace: 'nowrap',
                }}
              >
                Cancel
              </button>
            </>
          )}
        </div>

        <div
          data-placement-how={placementHowTo ? 'true' : undefined}
          style={{
            marginTop: 5,
            textAlign: 'center',
            // The step the student is stuck on reads at the size of a step's own line.
            fontSize: placementHowTo ? 'calc(13 * var(--mm-px))' : 'calc(10.5 * var(--mm-px))',
            fontWeight: placementHowTo ? 700 : undefined,
            color: placementHowTo ? 'var(--mm-text-strong)' : 'var(--mm-text-muted)',
            lineHeight: 1.3,
          }}
        >
          {placementHowTo || (explicitOperationPlacementMode
            ? stagedBranchStats.length
              ? operation === 'divide'
                ? `${stagedPlacementCount}/${stagedPlacementTotal} divisors placed across ${stagedBranchStats.length} branch${stagedBranchStats.length === 1 ? '' : 'es'}`
                : operation === 'multiply'
                  ? `${stagedPlacementCount}/${stagedPlacementTotal} multipliers placed across ${stagedBranchStats.length} branch${stagedBranchStats.length === 1 ? '' : 'es'}`
                  : `${stagedPlacementCount}/${stagedPlacementTotal} placements complete across ${stagedBranchStats.length} branch${stagedBranchStats.length === 1 ? '' : 'es'} · complete every side of each branch you stage`
              : relationState.branches.length > 1
                ? 'Place the operation on both sides of one branch, or stage it on both sides of multiple branches for one commit.'
                : active?.expressions?.length === 3
                  ? 'Place the same balanced operation in all three regions.'
                  : 'Place the balanced operation on both sides.'
            : relationState.branches.length > 1
              ? 'Choose an operation, then stage one branch or several split branches.'
              : active?.expressions?.length === 3
                ? 'Place the same balanced operation in all three regions.'
                : 'Place the balanced operation on both sides.')}
        </div>
      </div>
    )
    : null;

  return (
    <section data-math-state={relationStateToText(relationState)} style={{ maxWidth: 1120, margin: '0 auto', padding: '10px 10px 24px' }}>
      <QuestionPrompt>{question.prompt || 'Solve the equation or inequality.'}</QuestionPrompt>

      <div
        className="algebra-relation-toolbar"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 8,
          flexWrap: 'wrap',
          marginBottom: 10,
        }}
      >
        <div style={{ display: 'inline-flex', gap: 7, flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            ref={simplifyButtonRef}
            type="button"
            className="algebra-simplify-toggle"
            onClick={toggleSimplify}
            disabled={disabled || relationState.special}
            style={buttonStyle(simplifyOpen)}
            aria-expanded={simplifyOpen}
            title="Compute a part: multiply numbers, combine like terms, reduce a fraction, remove parentheses"
          >
            Simplify
          </button>

          {distributionAvailable && (
            <button
              type="button"
              onClick={() => toggleStructurePanel('distribute')}
              disabled={disabled || relationState.special || Boolean(pendingRelationFlip)}
              style={buttonStyle(structurePanel === 'distribute')}
              aria-expanded={structurePanel === 'distribute'}
            >
              Distribute
            </button>
          )}


          <button
            type="button"
            onClick={() => {
              cancelBasicOperation();
              setOtherOpen((value) => !value);
              setSimplifyTool(null);
              setCompleteSquareOpen(false);
            }}
            disabled={disabled || relationState.special}
            style={buttonStyle(otherOpen)}
            aria-expanded={otherOpen}
          >
            Other operations {otherOpen ? '▴' : '▾'}
          </button>

          {cancellationHintsOffered ? (
            <label
              style={{
                display: 'inline-flex',
                gap: 6,
                alignItems: 'center',
                minHeight: 36,
                padding: '5px 8px',
                color: 'var(--mm-text-muted)',
                background: 'var(--mm-surface)',
                borderRadius: 8,
                fontSize: 'calc(12 * var(--mm-px))',
                fontWeight: 700,
                          }}
            >
              <input
                type="checkbox"
                style={{ accentColor: '#174ea6' }}
                checked={cancellationHintsEnabled}
                onChange={(event) => setCancellationHintsEnabled(event.target.checked)}
              />
              Cancellation hints
            </label>
          ) : null}
        </div>

        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
          {/* Step credit is a running score. Where the verdict is withheld (a
              DOL, quiz or secure Test) a score is withheld with it. */}
          {stepCreditPercent > 0 && showImmediateFeedback && (
            <span
              title="Credit earned from valid algebra steps so far. Finishing the problem correctly earns full credit."
              style={{ minHeight: 36, display: 'inline-flex', alignItems: 'center', padding: '5px 10px', borderRadius: 999, background: 'var(--mm-primary-soft)', color: 'var(--mm-primary-text)', fontSize: 'calc(12 * var(--mm-px))', fontWeight: 900 }}
            >
              Step credit {stepCreditPercent}%
            </span>
          )}
          <button type="button" onClick={reset} disabled={disabled} style={buttonStyle(false)}>
            {START_OVER}
          </button>
        </div>
      </div>

      {otherOpen && (
        <div
          className="algebra-other-operations-inline"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            flexWrap: 'wrap',
            margin: '-2px 0 9px',
            padding: '7px 9px',
            border: '1px solid var(--mm-tint-border)',
            borderRadius: 10,
            background: 'var(--mm-surface-tint)',
            color: 'var(--mm-text-strong)',
          }}
        >
          <span
            style={{
              color: 'var(--mm-text-muted)',
              fontSize: 'calc(11 * var(--mm-px))',
              fontWeight: 800,
              marginRight: 2,
            }}
          >
            Algebra tools
          </span>

          {otherOperations.map((item) => (
            <button
              type="button"
              key={item.id}
              data-algebra-tool={item.id}
              onClick={() => chooseOtherOperation(item.id)}
              disabled={disabled || relationState.special}
              style={{
                minHeight: 32,
                padding: '5px 9px',
                border: '1px solid var(--mm-primary-border)',
                borderRadius: 8,
                background: 'var(--mm-surface)',
                color: 'var(--mm-primary-text)',
                fontSize: 'calc(12 * var(--mm-px))',
                fontWeight: 800,
                cursor: disabled || relationState.special ? 'not-allowed' : 'pointer',
                opacity: disabled || relationState.special ? 0.6 : 1,
              }}
            >
              {item.label}
            </button>
          ))}

          {/* The radical / quadratic tools, only where the lesson turned them on
              (relationToolsFor): no other lesson gains a button. */}
          {radicalTools.map((item) => (
            <button
              type="button"
              key={item.id}
              data-algebra-tool={item.id}
              onClick={() => chooseOtherOperation(item.id)}
              disabled={disabled || relationState.special}
              style={{
                ...ALGEBRA_TOOL_BUTTON_STYLE,
                cursor: disabled || relationState.special ? 'not-allowed' : 'pointer',
                opacity: disabled || relationState.special ? 0.6 : 1,
              }}
            >
              {item.label}
            </button>
          ))}

          <span
            style={{
              width: '100%',
              color: 'var(--mm-text-muted)',
              fontSize: 'calc(10.5 * var(--mm-px))',
              lineHeight: 1.3,
            }}
          >
            These choices stay available from the beginning. MathMaster checks whether the selected operation is valid; it does not reveal when to use one.
          </span>
        </div>
      )}

      {structurePanel === 'distribute' && active && distributionAvailable && (
        <RelationDistributionPanel
          state={relationState}
          branchIndex={activeBranch}
          onCommit={commitStructureStep}
          onClose={() => setStructurePanel(null)}
        />
      )}


      {simplifyOpen && active && !pendingRelationFlip && (
        <SimplifyPanel
          regions={simplifyRegions}
          parts={simplifyParts}
          state={simplifyTool}
          update={(change) => setSimplifyTool((current) => (current ? (change(current) ?? current) : current))}
          onCommit={commitSimplifyResult}
          notify={setMessage}
          onClose={() => {
            setSimplifyTool(null);
            setMessage(null);
            window.requestAnimationFrame(() => simplifyButtonRef.current?.focus());
          }}
          disabled={disabled}
          host="relation"
          contextSymbols={operationContextSymbols}
          regionCheck={relationRegionCheck}
          focusSignal={simplifyFocusSignal}
          onFocusConsumed={() => setSimplifyFocusSignal(0)}
          idPrefix={`${draftKey || 'relation'}-simplify`.replace(/[^a-zA-Z0-9_-]/g, '-')}
        />
      )}

      {radicalTool === 'raisePower' && active && !pendingRelationFlip && !summary.solved && (
        <RelationRaisePowerPanel
          state={relationState}
          contextSymbols={operationContextSymbols}
          branchIndex={activeBranch}
          onCommit={commitRadicalStep}
          onClose={() => setRadicalTool(null)}
          notify={setMessage}
          disabled={disabled}
        />
      )}
      {radicalTool === 'factor' && active && !pendingRelationFlip && !summary.solved && (
        <RelationFactorPanel
          state={relationState}
          contextSymbols={operationContextSymbols}
          branchIndex={activeBranch}
          onCommit={commitRadicalStep}
          onClose={() => setRadicalTool(null)}
          notify={setMessage}
          disabled={disabled}
        />
      )}
      {radicalTool === 'zeroProduct' && active && !pendingRelationFlip && !summary.solved && (
        <RelationZeroProductPanel
          state={relationState}
          contextSymbols={operationContextSymbols}
          branchIndex={activeBranch}
          onCommit={commitRadicalStep}
          onClose={() => setRadicalTool(null)}
          notify={setMessage}
          disabled={disabled}
        />
      )}

      {absoluteSplitOpen && (
        <div
          className={`multi-relation-absolute-split${denseWorkspace ? ' multi-relation-absolute-split--dense' : ''}`}
          style={{
            display: 'flex',
            gap: 7,
            alignItems: 'center',
            flexWrap: 'wrap',
            marginBottom: 8,
            padding: '9px 10px',
            border: '1px solid var(--mm-primary-border)',
            borderRadius: 10,
            background: 'var(--mm-surface-tint)',
          }}
        >
          <strong style={{ color: 'var(--mm-primary-text)', fontSize: 'calc(13 * var(--mm-px))' }}>Reverse absolute value</strong>
          <button
            type="button"
            onClick={() => applyAbsoluteSplitChoice('or')}
            style={buttonStyle(absoluteSplitStructure === 'or')}
          >
            Two branches (OR)
          </button>
          <button type="button" onClick={() => applyAbsoluteSplitChoice('and')} style={buttonStyle(false)}>
            Three-part compound (AND)
          </button>
          <button
            type="button"
            onClick={() => {
              setAbsoluteSplitOpen(false);
              setAbsoluteSplitStructure(null);
              setAbsoluteSplitValues(['', '']);
              setAbsoluteSplitRelations(['', '']);
            }}
            style={buttonStyle(false)}
          >
            ×
          </button>

          {absoluteSplitModel.ready && absoluteSplitStructure && (
            <div
              className={`multi-relation-absolute-split-fields${denseWorkspace ? ' multi-relation-absolute-split-fields--dense' : ''}`}
              style={{
                width: '100%',
                display: 'grid',
                gap: 9,
                marginTop: 4,
                paddingTop: 9,
                borderTop: '1px solid var(--mm-tint-border)',
              }}
            >
              <div className="multi-relation-absolute-split-instructions" style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(11.5 * var(--mm-px))', lineHeight: 1.4 }}>
                {absoluteSplitStructure === 'or'
                  ? absoluteSplitModel.relation === '='
                    ? 'Type the right side of both equations. The platform will not create the positive/negative pair for you.'
                    : 'Create both outside inequality branches yourself. Choose the inequality sign and type the bound for each branch.'
                  : 'Create the full between inequality yourself. Enter the left and right bounds and choose both inequality signs.'}
              </div>

              {absoluteSplitStructure === 'or' ? (
                absoluteSplitValues.map((value, index) => (
                  <div
                    key={index}
                    className="multi-relation-absolute-split-branch"
                    style={{
                      display: 'grid',
                      gridTemplateColumns: denseWorkspace
                        ? 'minmax(88px, auto) auto minmax(0, 1fr)'
                        : 'minmax(120px, auto) auto minmax(min(100%, 160px), 1fr)',
                      gap: 10,
                      alignItems: 'center',
                    }}
                  >
                    <div
                      style={{
                        minHeight: 42,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'flex-end',
                        fontSize: 'calc(22 * var(--mm-px))',
                        color: 'var(--mm-text-strong)',
                      }}
                    >
                      <MathDisplay
                        value={relationLatex(absoluteSplitModel.inner)}
                        format="latex"
                        inline
                      />
                    </div>

                    {absoluteSplitModel.relation === '=' ? (
                      <span style={{ color: 'var(--mm-primary-text)', fontWeight: 900, fontSize: 'calc(22 * var(--mm-px))' }}>=</span>
                    ) : (
                      <select
                        value={absoluteSplitRelations[index] || ''}
                        onChange={(event) => {
                          const nextRelation = event.target.value;
                          setAbsoluteSplitRelations((current) => current.map((item, relationIndex) => (
                            relationIndex === index ? nextRelation : item
                          )));
                        }}
                        aria-label={`Branch ${branchLabel(index)} inequality symbol`}
                        style={{ minHeight: 40, minWidth: 64, borderRadius: 8, border: '1px solid var(--mm-primary-border)', background: 'var(--mm-surface)', color: 'var(--mm-primary-text)', fontSize: 'calc(18 * var(--mm-px))', fontWeight: 900 }}
                      >
                        <option value="">?</option>
                        {['<', '<=', '>', '>='].map((choice) => (
                          <option key={choice} value={choice}>{RELATION_GLYPH[choice]}</option>
                        ))}
                      </select>
                    )}

                    <MathInput
                      value={value}
                      onChange={(nextValue) => {
                        setAbsoluteSplitValues((current) => current.map((item, valueIndex) => (
                          valueIndex === index ? nextValue : item
                        )));
                      }}
                      placeholder={absoluteSplitModel.relation === '='
                        ? (index === 0 ? 'Branch A right side' : 'Branch B right side')
                        : (index === 0 ? 'Branch A bound' : 'Branch B bound')}
                      ariaLabel={absoluteSplitModel.relation === '='
                        ? (index === 0 ? 'Branch A right-side value' : 'Branch B right-side value')
                        : (index === 0 ? 'Branch A bound' : 'Branch B bound')}
                      toolProfile="algebra-operation"
                      contextSymbols={operationContextSymbols}
                      compact
                      focusSignal={index === 0 ? absoluteSplitFocusSignal : 0}
                    />
                  </div>
                ))
              ) : (
                <div
                  className="multi-relation-absolute-split-compound"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: denseWorkspace
                      ? 'minmax(0, 1fr) auto minmax(100px, auto) auto minmax(0, 1fr)'
                      : 'minmax(min(100%, 150px), 1fr) auto minmax(min(100%, 140px), auto) auto minmax(min(100%, 150px), 1fr)',
                    gap: 8,
                    alignItems: 'center',
                  }}
                >
                  <MathInput
                    value={absoluteSplitValues[0]}
                    onChange={(value) => setAbsoluteSplitValues((current) => [value, current[1]])}
                    placeholder="Left bound"
                    ariaLabel="Left bound of compound inequality"
                    toolProfile="algebra-operation"
                    contextSymbols={operationContextSymbols}
                    compact
                    focusSignal={absoluteSplitFocusSignal}
                  />
                  <select
                    value={absoluteSplitRelations[0] || ''}
                    onChange={(event) => setAbsoluteSplitRelations((current) => [event.target.value, current[1]])}
                    aria-label="Left inequality symbol"
                    style={{ minHeight: 40, minWidth: 64, borderRadius: 8, border: '1px solid var(--mm-primary-border)', background: 'var(--mm-surface)', color: 'var(--mm-primary-text)', fontSize: 'calc(18 * var(--mm-px))', fontWeight: 900 }}
                  >
                    <option value="">?</option>
                    {['<', '<=', '>', '>='].map((choice) => (
                      <option key={choice} value={choice}>{RELATION_GLYPH[choice]}</option>
                    ))}
                  </select>
                  <div style={{ textAlign: 'center', fontSize: 'calc(22 * var(--mm-px))', color: 'var(--mm-text-strong)' }}>
                    <MathDisplay value={relationLatex(absoluteSplitModel.inner)} format="latex" inline />
                  </div>
                  <select
                    value={absoluteSplitRelations[1] || ''}
                    onChange={(event) => setAbsoluteSplitRelations((current) => [current[0], event.target.value])}
                    aria-label="Right inequality symbol"
                    style={{ minHeight: 40, minWidth: 64, borderRadius: 8, border: '1px solid var(--mm-primary-border)', background: 'var(--mm-surface)', color: 'var(--mm-primary-text)', fontSize: 'calc(18 * var(--mm-px))', fontWeight: 900 }}
                  >
                    <option value="">?</option>
                    {['<', '<=', '>', '>='].map((choice) => (
                      <option key={choice} value={choice}>{RELATION_GLYPH[choice]}</option>
                    ))}
                  </select>
                  <MathInput
                    value={absoluteSplitValues[1]}
                    onChange={(value) => setAbsoluteSplitValues((current) => [current[0], value])}
                    placeholder="Right bound"
                    ariaLabel="Right bound of compound inequality"
                    toolProfile="algebra-operation"
                    contextSymbols={operationContextSymbols}
                    compact
                  />
                </div>
              )}

              <div className="multi-relation-absolute-split-actions" style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => {
                    setAbsoluteSplitValues(['', '']);
                    setAbsoluteSplitRelations(
                      absoluteSplitModel.relation === '=' && absoluteSplitStructure === 'or'
                        ? ['=', '=']
                        : ['', ''],
                    );
                    setAbsoluteSplitFocusSignal((value) => value + 1);
                  }}
                  style={buttonStyle(false)}
                >
                  Clear split
                </button>
                <button
                  type="button"
                  onClick={commitStudentAbsoluteSplit}
                  disabled={!absoluteSplitReadyToCheck}
                  style={{
                    ...buttonStyle(true),
                    background: !absoluteSplitReadyToCheck ? '#9fb7df' : '#174ea6',
                    color: '#fff',
                  }}
                >
                  Check split
                </button>
              </div>
            </div>
          )}

        </div>
      )}



      {relationState.special ? (
        <div style={{ padding: 28, border: '2px solid var(--mm-success-border)', borderRadius: 14, textAlign: 'center', background: 'var(--mm-success-subtle)', fontSize: 'calc(24 * var(--mm-px))', fontWeight: 800 }}>
          {relationState.special === 'noSolution' ? 'No solution' : 'All real numbers'}
        </div>
      ) : (
        <div
          className={`multi-relation-branches${denseWorkspace && relationState.branches.length > 1 ? ' multi-relation-branches--dense' : ''}`}
          style={{ display: 'grid', gap: 10 }}
        >
          {denseWorkspace && relationState.branches.length > 1 && relationState.connective === 'OR' && (
            <div className="multi-relation-dense-connective">
              <span aria-hidden="true">OR</span>
              <span style={SR_ONLY_STYLE}>Branches are connected by OR</span>
            </div>
          )}
          {denseWorkspace && relationState.branches.length > 1 && operationDock}

          {/* How far a split has got, so the second branch is not missed: a
              branch counts once it reads x = value or x < value on its own. */}
          {relationState.branches.length > 1 && (
            <div data-branches-solved="" role="status" style={{ textAlign: 'center', fontWeight: 800, fontSize: 'calc(12 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>
              {branchesSolvedText(branchesSolvedCount(relationState), relationState.branches.length)}
            </div>
          )}

          {relationState.branches.map((branch, branchIndex) => (
            <div key={branchIndex} className="multi-relation-branch-slot">
              {!denseWorkspace && branchIndex > 0 && relationState.connective === 'OR' && (
                <div style={{ textAlign: 'center', fontWeight: 900, color: 'var(--mm-text-muted)', marginBottom: 4 }}>
                  OR
                </div>
              )}

              {!denseWorkspace && branchIndex === 1 && relationState.branches.length > 1 && operationDock}

              <div
                className={`multi-relation-branch${denseWorkspace ? ' multi-relation-branch--dense' : ''} ${activeBranch === branchIndex ? 'is-active' : ''}`}
                onClick={() => setActiveBranch(branchIndex)}
                style={{
                  width: '100%',
                  minHeight: 118,
                  padding: '18px 14px',
                  borderRadius: 14,
                  border: activeBranch === branchIndex ? '2px solid #1a73e8' : '1px solid var(--mm-tint-border)',
                  background: activeBranch === branchIndex ? 'var(--mm-surface)' : 'var(--mm-surface)',
                  display: 'flex',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: 12,
                  flexWrap: 'wrap',
                }}
              >
                {branch.expressions.map((expression, expressionIndex) => {
                  const key = expressionKey(branchIndex, expressionIndex);
                  return (
                    <span
                      key={key}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 12,
                        maxWidth: '100%',
                        borderRadius: 10,
                      }}
                    >
                      <span style={{ display: 'inline-grid', justifyItems: 'center', gap: 5 }}>
                        <RelationExpressionRegion
                          expression={expression}
                          variable={relationState.variable}
                          branchIndex={branchIndex}
                          expressionIndex={expressionIndex}
                          activeBranch={activeBranch === branchIndex}
                          cancellationHints={cancellationHintsEnabled && cancellationHintsOffered}
                          cancellationCues={showCancellationCues}
                          selectedCancellationIndex={cancellationSelection[key]}
                          onCancellationToken={(tokenIndex) => cancellationTokenPressed(branchIndex, expressionIndex, tokenIndex)}
                          onCancellationDragStart={(tokenIndex, event) => cancellationDragStart(branchIndex, expressionIndex, tokenIndex, event)}
                          simplifyMode={simplifyOpen}
                          simplifyTerms={simplifyOpen && activeBranch === branchIndex ? highlightedTermIndices(simplifyParts, String(expressionIndex)) : []}
                          simplifyChosenTerms={simplifyOpen && activeBranch === branchIndex
                            ? (simplifyParts.find((part) => part.id === simplifyTool?.partId && part.region === String(expressionIndex))?.termIndices || [])
                            : []}
                          onSimplifyTerm={(termIndex) => chooseSimplifyFromTerm(branchIndex, expressionIndex, termIndex)}
                          placementMode={placementMode}
                          placement={placementByKey[key] || null}
                          onPlacement={(placement) => {
                            setActiveBranch(branchIndex);
                            setPlacementByKey((current) => ({ ...current, [key]: placement }));
                          }}
                          operation={operation}
                          operandLatex={operand}
                        />

                        {wholeRelationPlacementMode && operation === 'divide' && (
                          <div
                            style={{
                              display: 'grid',
                              justifyItems: 'stretch',
                              minWidth: 100,
                              width: '100%',
                              gap: 3,
                              marginTop: 1,
                            }}
                          >
                            <div
                              className="staged-division-bar"
                              aria-hidden="true"
                              style={{
                                width: '100%',
                                minWidth: 86,
                                borderTop: '2px solid #174ea6',
                              }}
                            />
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                setActiveBranch(branchIndex);
                                setPlacementByKey((current) => {
                                  const next = { ...current };
                                  if (next[key]?.kind === 'whole-operation') delete next[key];
                                  else next[key] = { kind: 'whole-operation' };
                                  return next;
                                });
                              }}
                              aria-pressed={placementByKey[key]?.kind === 'whole-operation'}
                              title="Place the divisor beneath this expression"
                              style={{
                                minHeight: 30,
                                padding: placementByKey[key]?.kind === 'whole-operation'
                                  ? '0 8px'
                                  : '3px 8px',
                                borderRadius: 7,
                                border: placementByKey[key]?.kind === 'whole-operation'
                                  ? '1px solid transparent'
                                  : '1px dashed var(--mm-primary-border)',
                                background: 'transparent',
                                color: 'var(--mm-primary-text)',
                                                              fontWeight: 800,
                                cursor: 'pointer',
                              }}
                            >
                              {placementByKey[key]?.kind === 'whole-operation'
                                ? (
                                  <span style={{ fontSize: 'calc(20 * var(--mm-px))', color: 'var(--mm-text-strong)' }}>
                                    <MathDisplay value={operand} format="latex" inline />
                                  </span>
                                )
                                : 'Place divisor'}
                            </button>
                          </div>
                        )}

                        {wholeRelationPlacementMode && operation === 'multiply' && (
                          <button
                            type="button"
                            onClick={(event) => {
                              event.stopPropagation();
                              setActiveBranch(branchIndex);
                              setPlacementByKey((current) => {
                                const next = { ...current };
                                if (next[key]?.kind === 'whole-operation') delete next[key];
                                else next[key] = { kind: 'whole-operation' };
                                return next;
                              });
                            }}
                            aria-pressed={placementByKey[key]?.kind === 'whole-operation'}
                            title="Place the multiplier on this expression"
                            style={{
                              minHeight: 30,
                              padding: '4px 9px',
                              borderRadius: 8,
                              border: placementByKey[key]?.kind === 'whole-operation'
                                ? '2px solid #174ea6'
                                : '1px dashed var(--mm-primary-border)',
                              background: placementByKey[key]?.kind === 'whole-operation'
                                ? 'var(--mm-primary-soft)'
                                : 'var(--mm-surface)',
                              color: 'var(--mm-primary-text)',
                              fontSize: 'calc(11 * var(--mm-px))',
                              fontWeight: 800,
                              cursor: 'pointer',
                            }}
                          >
                            {placementByKey[key]?.kind === 'whole-operation'
                              ? <>✓ × <MathDisplay value={operand} format="latex" inline /></>
                              : 'Place multiplier'}
                          </button>
                        )}
                      </span>

                      {expressionIndex < branch.relations.length && (() => {
                        const relation = branch.relations[expressionIndex];
                        const pendingBranchFlip = pendingFlipForBranch(pendingRelationFlip, branchIndex);
                        const needsChoice = Boolean(
                          pendingBranchFlip
                          && pendingBranchFlip.expectedRelations?.[expressionIndex] !== relation
                        );
                        const pickerOpen = relationPicker?.branchIndex === branchIndex
                          && relationPicker?.relationIndex === expressionIndex;

                        if (!needsChoice) {
                          return (
                            <span style={{ fontSize: 'calc(30 * var(--mm-px))', fontWeight: 900, color: 'var(--mm-primary-text)' }}>
                              {RELATION_GLYPH[relation] || relation}
                            </span>
                          );
                        }

                        return (
                          <span style={{ position: 'relative', display: 'inline-flex' }}>
                            <button
                              type="button"
                              onClick={(event) => {
                                event.stopPropagation();
                                setRelationPicker(pickerOpen ? null : { branchIndex, relationIndex: expressionIndex });
                              }}
                              aria-label="Choose relation symbol"
                              style={{
                                minWidth: 46,
                                minHeight: 44,
                                borderRadius: 9,
                                border: '2px solid #f9ab00',
                                background: 'var(--mm-warning-bg)',
                                color: 'var(--mm-primary-text)',
                                fontSize: 'calc(30 * var(--mm-px))',
                                fontWeight: 900,
                                cursor: 'pointer',
                              }}
                            >
                              {RELATION_GLYPH[relation] || relation}
                            </button>
                            {pickerOpen && (
                              <span
                                style={{
                                  position: 'absolute',
                                  zIndex: 40,
                                  top: 'calc(100% + 4px)',
                                  left: '50%',
                                  transform: 'translateX(-50%)',
                                  display: 'flex',
                                  gap: 4,
                                  padding: 5,
                                  borderRadius: 9,
                                  border: '1px solid var(--mm-tint-border)',
                                  background: 'var(--mm-surface)',
                                  boxShadow: '0 6px 18px rgba(0,0,0,.15)',
                                }}
                              >
                                {['<', '<=', '>', '>='].map((choice) => (
                                  <button
                                    type="button"
                                    key={choice}
                                    onClick={(event) => {
                                      event.stopPropagation();
                                      chooseRelationSymbol(branchIndex, expressionIndex, choice);
                                    }}
                                    style={{ ...buttonStyle(false), minWidth: 38, padding: '4px 7px', fontSize: 'calc(18 * var(--mm-px))' }}
                                  >
                                    {RELATION_GLYPH[choice]}
                                  </button>
                                ))}
                              </span>
                            )}
                          </span>
                        );
                      })()}
                    </span>
                  );
                })}
              </div>

              {relationState.branches.length > 1 && (
                <div
                  className={`multi-relation-branch-status${denseWorkspace ? ' multi-relation-branch-status--dense' : ''}`}
                  style={{ textAlign: 'center', fontSize: 'calc(11 * var(--mm-px))', color: activeBranch === branchIndex ? 'var(--mm-primary-text)' : 'var(--mm-text-muted)', marginTop: 3 }}
                >
                  {/* The other branch is a real button, so a student (and a
                      keyboard) can find it: a line of muted text was easy to miss. */}
                  {activeBranch === branchIndex
                    ? <>Branch {branchLabel(branchIndex)} · active</>
                    : (
                      <button
                        type="button"
                        data-work-on-branch={branchIndex}
                        onClick={(event) => {
                          event.stopPropagation();
                          setActiveBranch(branchIndex);
                        }}
                        disabled={disabled}
                        style={{ ...buttonStyle(false), minHeight: 32, fontSize: 'calc(12 * var(--mm-px))' }}
                      >
                        Work on Branch {branchLabel(branchIndex)}
                      </button>
                    )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {relationState.branches.length === 1 && operationDock}

      {/* The method, not the question: folded behind "How to do this" so it
          is not a paragraph of reading under every equation (thanksgiving
          packet tool check). One press opens it; nothing in it is withheld. */}
      {showCancellationCues && (
        <details data-cancellation-directions="" style={{ marginTop: 6, color: 'var(--mm-text-muted)', fontSize: 'calc(11 * var(--mm-px))', lineHeight: 1.35 }}>
          <summary style={{ cursor: 'pointer', fontWeight: 800, minHeight: 24 }}>How to do this</summary>
          <div>
            Cancellation works directly on visible matching opposite terms and common numerator/denominator factors.
            Select two items (click or tap, or Tab to each and press Enter), or press and drag from one item into its matching partner. Turn on Cancellation hints only when you want visual cues.
          </div>
        </details>
      )}

      {message && (
        <div
          key={message.notQueued ? message.heldAt : 'message'}
          role={message.notQueued ? 'alert' : 'status'}
          data-step-not-queued={message.notQueued ? '' : undefined}
          style={{
            marginTop: 10,
            padding: '10px 12px',
            borderRadius: 10,
            background: message.tone === 'error'
              ? 'var(--mm-error-bg)'
              : message.tone === 'success'
                ? 'var(--mm-success-bg)'
                : 'var(--mm-warning-bg)',
            color: message.tone === 'error'
              ? 'var(--mm-error-text)'
              : message.tone === 'success'
                ? 'var(--mm-success-text)'
                : 'var(--mm-warning-text)',
            fontWeight: 700,
          }}
        >
          {message.text}
        </div>
      )}

      {!pendingRelationFlip && summary.solved && summary.kind === 'exactValues' && (
        <div
          className="exact-symbolic-solution-complete"
          style={{
            marginTop: 14,
            padding: '14px 16px',
            borderRadius: 12,
            border: '1px solid var(--mm-success-border)',
            background: 'var(--mm-success-bg)',
            color: 'var(--mm-success-text)',
                    }}
        >
          <div
            style={{
              fontSize: 'calc(15 * var(--mm-px))',
              fontWeight: 900,
              marginBottom: 9,
              textAlign: 'center',
            }}
          >
            {summary.exactValues.length > 1
              ? 'Solved — all solution branches are complete.'
              : 'Solved — the target variable is isolated.'}
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 10,
            }}
          >
            {summary.exactValues.map((expression, index) => (
              <Fragment key={`${expression}-${index}`}>
                {index > 0 && (
                  <span
                    style={{
                      color: 'var(--mm-text-muted)',
                      fontSize: 'calc(12 * var(--mm-px))',
                      fontWeight: 900,
                    }}
                  >
                    OR
                  </span>
                )}

                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 7,
                    padding: '7px 10px',
                    borderRadius: 9,
                    background: 'var(--mm-surface)',
                    border: '1px solid var(--mm-success-border)',
                    color: 'var(--mm-text-strong)',
                  }}
                >
                  <span style={{ fontSize: 'calc(24 * var(--mm-px))' }}>
                    <MathDisplay
                      value={relationLatex(relationState.variable)}
                      format="latex"
                      inline
                    />
                  </span>
                  <span style={{ color: 'var(--mm-primary-text)', fontSize: 'calc(22 * var(--mm-px))', fontWeight: 900 }}>=</span>
                  <span style={{ fontSize: 'calc(24 * var(--mm-px))' }}>
                    <MathDisplay
                      value={relationLatex(expression)}
                      format="latex"
                      inline
                    />
                  </span>
                </div>
              </Fragment>
            ))}
          </div>

          <div
            style={{
              marginTop: 9,
              textAlign: 'center',
              color: 'var(--mm-success)',
              fontSize: 'calc(11.5 * var(--mm-px))',
              lineHeight: 1.4,
            }}
          >
            An equivalent simplified form is optional. MathMaster does not require extra radical, fraction, or literal-expression cleanup after the variable is isolated.
          </div>
        </div>
      )}

      {/* The student's own finished relation, restated. In green it reads as a
          verdict, so where verdicts are withheld it is stated neutrally. */}
      {!pendingRelationFlip && summary.solved && summary.kind === 'values' && !requireCandidateVerification && (
        <div style={{ marginTop: 14, padding: '12px 14px', borderRadius: 12, background: showImmediateFeedback ? 'var(--mm-success-bg)' : 'var(--mm-surface-sunken)', color: showImmediateFeedback ? 'var(--mm-success-text)' : 'var(--mm-text-strong)', fontWeight: 800 }}>
          {showImmediateFeedback ? '' : 'Your '}{showImmediateFeedback ? 'S' : 's'}olution{summary.values.length > 1 ? 's' : ''}: {summary.values.join(', ')}
        </div>
      )}

      {/* A radical solve: each candidate is substituted into BOTH sides of the
          ORIGINAL equation, then the final solution set is stated. */}
      {!pendingRelationFlip && summary.solved && summary.kind === 'values' && requireCandidateVerification && radicalContext && (
        <>
          <RadicalCandidateChecks
            candidates={candidateVerification}
            checks={candidateChecks}
            variable={relationState.variable}
            originalLatex={relationStateLatex(pristine)}
            sideLatex={{
              left: relationLatex(pristine.branches?.[0]?.expressions?.[0] || ''),
              right: relationLatex(pristine.branches?.[0]?.expressions?.[1] || ''),
            }}
            domainText={radicalDomainText(radicalContext.shape)}
            onRecord={recordRadicalCheck}
            onEdit={withdrawRadicalCheck}
            disabled={disabled}
            notify={setMessage}
          />
          {candidateVerification.every(({ key }) => isRecordedCheck(candidateChecks[key])) && (
            <RadicalSolutionSet
              variable={relationState.variable}
              recorded={solutionSet}
              onRecord={setSolutionSet}
              onEdit={() => setSolutionSet(null)}
              disabled={disabled}
              notify={setMessage}
            />
          )}
          {/* Shown only when the work was judged right, so it is a verdict: on a
              DOL, quiz or test the work is locked after Submit but its outcome
              is still withheld. */}
          {!representationsWithheld && disabled && sharedResult.isComplete && sharedResult.isCorrect && (
            <div style={{ marginTop: 12, padding: '10px 12px', borderRadius: 9, background: 'var(--mm-success-bg)', color: 'var(--mm-success-text)', fontWeight: 800 }}>
              {verifiedSolutions.length
                ? `Verified solution${verifiedSolutions.length === 1 ? '' : 's'}: ${verifiedSolutions.join(', ')}`
                : 'Verified: no real solution'}
            </div>
          )}
        </>
      )}

      {!pendingRelationFlip && summary.solved && summary.kind === 'values' && requireCandidateVerification && !radicalContext && (
        <div
          className="absolute-candidate-verification"
          style={{
            marginTop: 14,
            padding: '14px 16px',
            borderRadius: 12,
            border: '1px solid var(--mm-tint-border)',
            background: 'var(--mm-surface-tint)',
            color: 'var(--mm-text-strong)',
          }}
        >
          <div style={{ fontWeight: 900, color: 'var(--mm-primary-text)', marginBottom: 6 }}>
            Check each candidate in the original equation
          </div>
          <div style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(12.5 * var(--mm-px))', lineHeight: 1.45, marginBottom: 12 }}>
            Solving the two branches can create a candidate that does not satisfy the original absolute-value equation.
            Substitute each value back and decide whether it is a valid solution or extraneous.
          </div>

          <div style={{ display: 'grid', gap: 10 }}>
            {candidateVerification.map(({ value, expression }) => {
              const key = String(value);
              const selected = candidateChecks[key] || null;
              return (
                <div
                  key={key}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'minmax(110px, auto) 1fr',
                    gap: 12,
                    alignItems: 'center',
                    padding: '10px 12px',
                    borderRadius: 10,
                    border: '1px solid var(--mm-tint-border)',
                    background: 'var(--mm-surface)',
                  }}
                >
                  <div style={{ fontSize: 'calc(21 * var(--mm-px))', fontWeight: 800 }}>
                    <MathDisplay
                      value={`${relationLatex(relationState.variable)} = ${relationLatex(expression)}`}
                      format="latex"
                      inline
                    />
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {[
                      ['valid', 'Valid solution'],
                      ['extraneous', 'Extraneous'],
                    ].map(([choice, label]) => (
                      <button
                        type="button"
                        key={choice}
                        disabled={disabled}
                        aria-pressed={selected === choice}
                        onClick={() => setCandidateChecks((current) => ({ ...current, [key]: choice }))}
                        style={{
                          ...buttonStyle(selected === choice),
                          minHeight: 40,
                          background: selected === choice ? 'var(--mm-primary-soft)' : 'var(--mm-surface)',
                        }}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Shown only when the candidates were judged right, so it is a
              verdict: on a DOL, quiz or test the work is locked after Submit
              but its outcome is still withheld. */}
          {!representationsWithheld && disabled && candidateVerificationComplete && candidateVerificationCorrect && (
            <div style={{ marginTop: 12, padding: '10px 12px', borderRadius: 9, background: 'var(--mm-success-bg)', color: 'var(--mm-success-text)', fontWeight: 800 }}>
              Verified solution{verifiedSolutions.length === 1 ? '' : 's'}: {verifiedSolutions.join(', ')}
            </div>
          )}
        </div>
      )}

      {dragStroke?.moved && (
        <svg
          aria-hidden="true"
          style={{
            position: 'fixed',
            inset: 0,
            width: '100vw',
            height: '100vh',
            pointerEvents: 'none',
            zIndex: 9999,
          }}
          // Over the whole page, so it keeps no background; under a contrast theme
          // the line being dragged is Highlight (src/theme/forcedColors.css).
          data-mm-drawing="overlay"
        >
          <line
            x1={dragStroke.startX}
            y1={dragStroke.startY}
            x2={dragStroke.x}
            y2={dragStroke.y}
            stroke="#7b61ff"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.78"
            data-mm-plane-part="cursor"
          />
        </svg>
      )}

      {!pendingRelationFlip && summary.solved && summary.kind === 'intervals' && requireRepresentations && (
        <div style={{ marginTop: 16 }}>
          {/* This number line's button records the graph for the solver to
              grade at the host's Submit; it is not itself a try (TL29). */}
          <NoTryCostScope>
            <IntervalNumberLine
              questionData={{
                prompt: requiresIntervalNotation
                  ? 'Graph your solved inequality and write the same solution in interval notation.'
                  : 'Graph your solved inequality on the number line. Use an open or closed endpoint as appropriate.',
                intervals: summary.intervals,
                ask: solutionRepresentationAsk,
                variable: relationState.variable,
                // The course the solved inequality belongs to decides how
                // the number line reads the student's graph back to them.
                alignments: question.alignments,
                standard: question.standard,
                min: numberLineConfig.min,
                max: numberLineConfig.max,
                step: numberLineConfig.step,
              }}
              onAction={(action, payload) => {
                if (action === 'ATTEMPT_SUBMITTED') {
                  // Its work, not its verdict: the shared grader re-marks it
                  // against the intervals of this solved relation.
                  setRepresentationWork(payload?.response ?? null);
                }
                // Changed after its Check: the checked graph is not the one on
                // screen any more, so the step waits for the next Check rather
                // than being graded on the old one.
                if (action === 'ATTEMPT_WITHDRAWN') setRepresentationWork(null);
                // A hint revealed in the number line is help like any other:
                // report it to the activity's hint recorder (none outside one).
                if (action === 'HINT_USED') reportHintUse?.();
              }}
            />
          </NoTryCostScope>
          {representationStage.recordedNotice ? (
            // The same line for a right and a wrong graph.
            <p role="status" data-representation-recorded="true" style={{ margin: '10px 0 0', color: 'var(--mm-primary-text)', fontSize: 'calc(13 * var(--mm-px))', fontWeight: 700 }}>
              {requiresIntervalNotation
                ? `Your graph and interval notation are recorded. They are graded when you submit — if you change either, press ${representationActionName} again.`
                : `Your graph is recorded. It is graded when you submit — if you change it, press ${representationActionName} again.`}
            </p>
          ) : null}
        </div>
      )}
    </section>
  );
}
