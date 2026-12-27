import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import MathInput from '../../MathInput';
import useLocalDraftState from '../../useLocalDraftState';
import { draftNormalizer, draftShape } from '../../tools/shared/toolDraftShape.js';
import { workflowResponsesDraftShape } from './workflowResponseDraft.js';
import { studentInputMark, studentInputSince } from '../../questionDraftStorage';
import MathDisplay from '../../MathDisplay';
import QuestionPrompt from '../../QuestionPrompt';
import TableGrader from '../../TableGrader';
import InteractiveGraphWorkspace from '../../InteractiveGraphWorkspace';
import GraphDisplay from '../../GraphDisplay';
import { FigureReadingScope } from '../language/figureReadings.js';
import StepByStepAlgebra from '../../StepByStepAlgebra';
import IntervalNumberLine from '../../tools/intervalNumberLine/IntervalNumberLine';
import AxisSetupStage from './AxisSetupStage';
import FigureMatchStage from './FigureMatchStage';
import { figureMatchWrongItems } from './figureMatch';
import GraphFeatureSelectStage from './GraphFeatureSelectStage';
import CoordinatePlane from '../../tools/shared/CoordinatePlane';
import { choicePreviewLabel, previewFigures, previewGivenEvaluators } from './choicePreview';
import { evaluateStaticGraphFunction } from '../../graphSpecUtils';
import RelationMapping from '../../tools/relationMapping/RelationMapping';
import { getStage } from './interactionStages';
import { activeStages, hasStageResponse, lockedStageIds, projectedStageCount, readComposedQuestion, resolveStageInput, stageControlsLaterGraphConstruction, summarizeWorkflowProgress } from './questionWorkflow';
import { buildWorkflowAnswerState, workflowStageWorkResponses } from './workflowAnswerState.js';
import { workflowTableLayout } from '../../../functions/shared/toolMath/workflow/workflowStageWork.mjs';
import { composedWorkflowSupport } from '../../../functions/shared/toolMath/workflow/composedWorkflowContract.mjs';
import {
  expandGraphWindowToPoints,
  resolveWorkflowGraphStages,
  upgradeLegacyGraphResponses,
  workflowGraphArtifact,
  workflowTableArtifact,
} from '../../../functions/shared/toolMath/workflow/workflowGraphStage.mjs';
import { evaluateModelAt } from './modelExpression';
import { bringActiveStageIntoView } from './stageNavigationScroll.js';
import { rederiveRestoredTables } from './tableSourceCheck.js';
import { buildWorkflowSummaryItems, shouldUseWorkflowFocusMode, summarizeStageResponse } from './workflowFocusMode';
import { stageFamily, stageFamilyLabel } from './stageFamilies';
import { choiceSeed, stableShuffleChoices, strengthenTwoChoiceSet } from '../interaction/choiceOptions.js';
import { checkedGraphIsPointOnly, graphWindowOnly, studentPlottedPoints, workflowEndpointMarkers, workflowGraphDomainRestriction } from './workflowGraphVisuals.js';
import { resolveWorkflowTaskPrompt, selectPersistentWorkflowGraph, typedStagePlaceholder, typedStageToolProfile } from './workflowPresentation.js';
import { branchRestartedBy, buildWorkflowReviewState, firstIncorrectWorkflowIndex, stageShowsReason } from './workflowReviewState.js';
import { graphArtifactAwaitsVerdict, stagesAwaitingVerdict } from './workflowDraftProjection.js';
import useMathUndoHistory, { questionUndoResetKey } from '../workView/useMathUndoHistory.js';
import { useWorkViewPresentation } from '../workView/workViewPresentation.js';
import { useStepRoom } from './useStepRoom.js';
import { ToolDraftScopeProvider } from '../../tools/shared/usePersistentToolState.js';
import { scrollMotion } from '../../motionPreference.js';
import './WorkflowFocusMode.css';

// Renders a question composed from interaction primitives.
//
// The runtime owns three things and nothing else: the order stages appear in,
// the responses they produce, and threading one stage's output into the next.
// It draws no mathematics itself — every stage delegates to the component that
// already knows how to do that job, which is what stops this from becoming a
// sixteenth renderer with its own opinions about graphs.
//
// Two delegation contracts exist in the codebase and both are bridged here:
// `{ question, onStateChange }` for the original components and
// `{ questionData, onAction }` for the newer tools. Adapters live in one table
// so a stage is a few lines rather than a special case.

const isObject = (value) => value && typeof value === 'object' && !Array.isArray(value);

// A step's name: the recipe's own short name where it gives one, else the kind's.
// Function Characteristics read "1. Classify, 2. Classify, 3. Classify"
// (walkthrough 2026-10-22).
const stepName = (stage) => stage?.stepLabel || getStage(stage?.kind)?.label || stage?.kind || '';
// The same name before a colon ("Discrete or continuous: discrete").
const stepSummaryName = (stage) => String(stepName(stage)).replace(/\?$/, '');

const panel = {
  border: '1px solid var(--mm-border)', borderRadius: 12, background: 'var(--mm-surface)',
  padding: 16, marginBottom: 12, textAlign: 'left',
};
const stageHeading = { margin: '0 0 8px', fontSize: 'calc(13 * var(--mm-px))', fontWeight: 900, color: 'var(--mm-primary-text)' };
const waitingPanel = { ...panel, background: 'var(--mm-surface-sunken)', borderStyle: 'dashed', color: 'var(--mm-text-muted)' };


const chipRow = { display: 'flex', gap: 8, flexWrap: 'wrap' };
const choiceChip = (active) => ({
  padding: '10px 16px', minHeight: 44, borderRadius: 999, cursor: 'pointer',
  border: `2px solid ${active ? '#1a73e8' : 'var(--mm-border)'}`,
  background: active ? 'var(--mm-primary-soft)' : 'var(--mm-surface)',
  color: active ? 'var(--mm-primary-text)' : 'var(--mm-text)', fontWeight: 800, fontSize: 'calc(14 * var(--mm-px))',
});

const textArea = {
  width: '100%', minHeight: 84, fontSize: 'calc(15 * var(--mm-px))', padding: '10px', resize: 'vertical',
  border: '1px solid var(--mm-border)', borderRadius: 8, boxSizing: 'border-box',
};

/**
 * What a stage says when it is driven by the student's own earlier work.
 * Naming the source matters: a table built from the student's function is a
 * different task from a table built from the correct one, and the student
 * should know which they are doing.
 */
function StageSource({ input, stages }) {
  if (!input?.sourceStageId) return null;
  const upstream = stages.find((entry) => entry.id === input.sourceStageId);
  const label = getStage(upstream?.kind)?.label || input.sourceStageId;
  return (
    <p style={{ margin: '0 0 8px', fontSize: 'calc(12 * var(--mm-px))', color: 'var(--mm-text-muted)', lineHeight: 1.5 }}>
      Built from your answer to <strong>{label}</strong>
      {typeof input.value === 'string' && input.value ? <> — <MathDisplay value={input.value} inline /></> : null}
    </p>
  );
}

/*
 * STATING A FEATURE'S COORDINATES — or that it has none.
 *
 * The pair is typed rather than pointed at, because this stage is the half of
 * the work that asks whether the student can READ the plane. Its partner stage
 * `graphFeatureSelect` asks whether they can find the feature at all.
 *
 * "Does not exist" is a stored token rather than free text, so a student who
 * writes "DNE", "none" or "n/a" is not marked on their phrasing. Nothing here
 * accepts a typed spelling of it: the button is the only route, which keeps
 * grading exact.
 */
export const POINT_INPUT_NONE = '__none__';

function PointInputStage({ stage, value, onChange, disabled }) {
  const none = value === POINT_INPUT_NONE;
  const allowNone = stage?.allowNone !== false;
  const pointCount = Math.max(1, Number(stage?.pointCount) || 1);
  const noneLabel = stage?.noneLabel || 'Does not exist';
  return (
    <div>
      {/* Swapped out rather than disabled: MathInput has no disabled state, so
          leaving it mounted behind the toggle would let a student type a pair
          that the answer no longer includes. */}
      {none ? (
        <p style={{ margin: 0, padding: '10px 12px', borderRadius: 8, background: 'var(--mm-surface-control)', fontWeight: 700 }}>
          {noneLabel}
        </p>
      ) : (
        <MathInput
          value={value || ''}
          onChange={(next) => onChange(next)}
          toolProfile="orderedPair"
          showToolsInitially
          placeholder={stage?.placeholder || (pointCount > 1 ? '(x, y), (x, y)' : '(x, y)')}
          ariaLabel={stage?.prompt || 'Coordinates'}
        />
      )}
      {pointCount > 1 && !none ? (
        <p style={{ margin: '6px 0 0', fontSize: 'calc(13 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>
          There are {pointCount}. Separate them with a comma between the pairs.
        </p>
      ) : null}
      {allowNone ? (
        <button
          type="button"
          disabled={disabled}
          aria-pressed={none}
          onClick={() => onChange(none ? '' : POINT_INPUT_NONE)}
          style={{ ...choiceChip(none), marginTop: 10 }}
        >
          {noneLabel}
        </button>
      ) : null}
    </div>
  );
}

/*
 * THE GRAPH SHOWS WHAT THE SELECTED OPTION MEANS.
 *
 * The platform's usual rule is that it does not show a student where an answer
 * is. This is the deliberate exception, and it is safe for one reason: EVERY
 * option draws, in exactly the same style. Picking "(-2, 5)" drops a marker
 * there; picking "(2, 5)" moves it. Neither looks more correct, because the
 * drawing says what the symbol means, not how close to right it is.
 *
 * A student who cannot yet read "x = -2" as a vertical line can now see one,
 * decide, and still be wrong — which is what makes it a scaffold rather than an
 * answer key. Validation refuses a stage where only some options can be drawn,
 * because the one that stayed blank would be marked out as different.
 */
function ChoicePreviewGraph({ stage, value }) {
  const config = isObject(stage?.previewOnGraph) ? stage.previewOnGraph : null;
  const graph = isObject(config?.graph) ? config.graph : (isObject(config) ? config : {});
  // The given graph (an expression model and/or structured functions) under the
  // preview, and the selected choice's LABEL: an { id, label } choice stores its
  // id, which draws nothing (functions/shared/toolMath/workflow/choicePreview.mjs).
  const functions = useMemo(() => previewGivenEvaluators({
    graph: isObject(config?.graph) ? config.graph : (isObject(config) ? config : {}),
    evaluateModel: evaluateModelAt,
    evaluateSpec: evaluateStaticGraphFunction,
  }), [config]);
  const shown = choicePreviewLabel(stage, value);

  const figures = previewFigures(shown);
  const given = Array.isArray(graph.points) ? graph.points : [];
  const viewWindow = {
    xMin: Number.isFinite(Number(graph.xMin)) ? Number(graph.xMin) : -10,
    xMax: Number.isFinite(Number(graph.xMax)) ? Number(graph.xMax) : 10,
    yMin: Number.isFinite(Number(graph.yMin)) ? Number(graph.yMin) : -10,
    yMax: Number.isFinite(Number(graph.yMax)) ? Number(graph.yMax) : 10,
  };
  const endpointMarkers = functions.length
    ? workflowEndpointMarkers({ evaluate: functions[0], viewWindow })
    : [];

  return (
    <div style={{ marginBottom: 12 }}>
      <CoordinatePlane
        xMin={Number.isFinite(Number(graph.xMin)) ? Number(graph.xMin) : -10}
        xMax={Number.isFinite(Number(graph.xMax)) ? Number(graph.xMax) : 10}
        yMin={Number.isFinite(Number(graph.yMin)) ? Number(graph.yMin) : -10}
        yMax={Number.isFinite(Number(graph.yMax)) ? Number(graph.yMax) : 10}
        functions={functions}
        points={[...given, ...figures.points, ...endpointMarkers]}
        lines={figures.lines}
        verticalLines={figures.verticalLines}
        horizontalLines={figures.horizontalLines}
        ariaLabel={shown ? `Graph showing the option you selected, ${shown}` : 'Graph'}
      />
      <p style={{ margin: '6px 0 0', fontSize: 'calc(13 * var(--mm-px))', color: 'var(--mm-text-muted)' }} aria-live="polite">
        {shown
          ? `Showing ${shown} on the graph. Try another option to see what it looks like.`
          : 'Choose an option to see it drawn on the graph.'}
      </p>
    </div>
  );
}

/*
 * THE FIGURE THE QUESTION IS ABOUT, DRAWN READ-ONLY.
 *
 * Not the same thing as ChoicePreviewGraph, which draws the OPTION the student
 * is considering. This draws the graph the question asks about — "does this
 * graph have an x-intercept?" is unanswerable without it, and the existence
 * steps shipped exactly that way until it was measured in a browser.
 *
 * Read-only and coordinate-suppressed for the same reason every feature stage
 * is: a later step asks the student to write the intercept down.
 */
// A step's figure is named by its graph's own label, else "Graph" — never by
// the step's prompt, which the step's heading already says: Read aloud read
// "State the domain. x from …" before "Step 1 of 2: State the domain." (AX13).
function StageFigure({ graph, label = '' }) {
  const spec = isObject(graph) ? graph : {};
  const structuredFunction = staticGraphSpec(spec.functionSpec);

  const model = typeof spec.model === 'string' ? spec.model.trim() : '';
  const functions = useMemo(() => {
    if (!model) return [];
    const evaluate = (x) => {
      const y = evaluateModelAt(model, x);
      return Number.isFinite(y) ? y : Number.NaN;
    };
    return Number.isFinite(evaluate(0)) || Number.isFinite(evaluate(1)) ? [evaluate] : [];
  }, [model]);
  const points = Array.isArray(spec.points) ? spec.points : [];

  // Function-characteristics used to throw away functionSpec and sample only
  // the equation string. That made a restricted function look unrestricted.
  // The canonical static renderer already owns domain clipping, endpoint
  // circles, continuation arrows, and automatic asymptotes, so structured
  // workflow graphs delegate to it instead of reimplementing those rules.
  if (structuredFunction) {
    const displayGraph = {
      ...spec,
      functions: [structuredFunction],
      points: Array.isArray(spec.points) ? spec.points : [],
      ariaLabel: label || spec.ariaLabel || 'Graph',
    };
    delete displayGraph.model;
    delete displayGraph.functionSpec;
    delete displayGraph.endpointRequirements;
    return (
      <div style={{ marginBottom: 12 }}>
        <GraphDisplay graph={displayGraph} title={label || 'Graph'} />
      </div>
    );
  }
  if (!functions.length && !points.length) return null;
  return (
    <div style={{ marginBottom: 12 }}>
      <CoordinatePlane
        xMin={Number.isFinite(Number(spec.xMin)) ? Number(spec.xMin) : -10}
        xMax={Number.isFinite(Number(spec.xMax)) ? Number(spec.xMax) : 10}
        yMin={Number.isFinite(Number(spec.yMin)) ? Number(spec.yMin) : -10}
        yMax={Number.isFinite(Number(spec.yMax)) ? Number(spec.yMax) : 10}
        functions={functions}
        points={points.map((point) => (Array.isArray(point)
          ? { x: point[0], y: point[1], fill: '#1a73e8', r: 5 }
          : point))}
        revealCoordinates={false}
        // Zoomable even though it takes no answer. On a 390px phone the plane
        // is 338px wide and a restricted domain's endpoints can sit two
        // gridlines apart; being able to zoom in on the part that matters is
        // the difference between reading it and guessing. Buttons, not just
        // pinch — see the note in CoordinatePlane.
        panZoom
        ariaLabel={label || 'Graph'}
      />
    </div>
  );
}

function ChoiceStage({ stage, value, onChange, disabled, controlsBranch = false, showFigure = true }) {
  /*
   * A BRANCH CONTROLLER RENDERS EXACTLY THE CHOICES PREFLIGHT VALIDATED.
   *
   * `strengthenTwoChoiceSet` turns a bare yes/no into four options so a binary
   * question is not a coin flip — good for a standalone multiple choice, and
   * wrong here twice over. "Both yes and no" is not a possible answer to "does
   * this graph have an x-intercept?", and a student who picks an injected
   * option satisfies no `showWhen`, so every step that depended on this one
   * silently disappears and the question ends early.
   *
   * Where extra options ARE wanted — "neither discrete nor continuous" is a
   * real misconception worth offering — they belong in the authored choice
   * list, where validation can see them and the author decides what each one
   * leads to. An option injected at render time is invisible to both.
   */
  const authored = Array.isArray(stage.choices) ? stage.choices : [];
  // A `classification` names the categories the mathematics actually has, so
  // the platform never adds one. "Both exponential growth and decay" is not a
  // thing a graph can be, and neither is a fourth function family beyond the
  // three the step listed. `multipleChoice` is the general step and keeps the
  // strengthener, which exists so a bare two-option item is not a coin flip.
  const closedSet = controlsBranch || stage.kind === 'classification';
  const choices = stableShuffleChoices(
    closedSet ? authored : strengthenTwoChoiceSet(authored),
    choiceSeed(stage.id, stage.prompt, stage.label),
  );
  return (
    <>
    {stage?.previewOnGraph
      ? <ChoicePreviewGraph stage={stage} value={value} />
      : showFigure ? <StageFigure graph={stage?.graph} /> : null}
    <div style={chipRow}>
      {choices.map((choice) => {
        const id = typeof choice === 'string' ? choice : choice?.id ?? String(choice);
        const label = typeof choice === 'string' ? choice : choice?.label ?? id;
        return (
          <button
            key={id}
            type="button"
            disabled={disabled}
            onClick={() => onChange(id)}
            style={choiceChip(value === id)}
          >
            {label}
          </button>
        );
      })}
    </div>
    </>
  );
}

function QuantityRolesStage({ stage, value, onChange, disabled }) {
  const quantities = Array.isArray(stage.quantities) ? stage.quantities.filter((item) => item?.id) : [];
  const current = value && typeof value === 'object' ? value : {};
  const set = (role, id) => onChange({ ...current, [role]: id });

  // Preflight now blocks this shape, but older stored assignments can still
  // reach the runtime. Never render two empty headings and make a student hunt
  // for controls that do not exist.
  if (quantities.length < 2) {
    return (
      <div role="alert" style={{ padding: 12, border: '1px solid var(--mm-error-border-soft)', borderRadius: 8, background: 'var(--mm-error-bg)', color: 'var(--mm-error-text)', lineHeight: 1.5 }}>
        This question is missing the quantity choices needed to identify the input and output. Your teacher needs to repair this item before it can be answered.
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      {[['independent', 'Independent (input)'], ['dependent', 'Dependent (output)']].map(([role, label]) => (
        <div key={role}>
          <p style={{ margin: '0 0 6px', fontSize: 'calc(12 * var(--mm-px))', fontWeight: 800, color: 'var(--mm-text-muted)' }}>{label}</p>
          <div style={chipRow}>
            {quantities.map((quantity) => (
              <button
                key={quantity.id}
                type="button"
                disabled={disabled}
                onClick={() => set(role, quantity.id)}
                style={choiceChip(current[role] === quantity.id)}
              >
                {quantity.label || quantity.id}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// Delegated components report a STATUS object — isComplete, isCorrect,
// responseKey and so on — not the student's answer. Storing that whole object
// as the stage response would mean a stage counted as answered the moment it
// mounted, and would hand the next stage a status payload instead of a value.
// Each delegate therefore says how to read the answer out of what it reports.
const WORKFLOW_ARTIFACT = '__mathmasterWorkflowArtifact';

const parseResponseKey = (payload) => {
  try {
    return JSON.parse(payload?.responseKey || '{}');
  } catch {
    return {};
  }
};

// The table's artifact — its cells plus the points, model and consistency the
// workflow derives from them — and the graph's artifact — the workspace's own
// raw work — are built by the shared module the composed-workflow grader reads
// them with (functions/shared/toolMath/workflow/workflowGraphStage.mjs).
const tableArtifact = (payload, { stage, input, content }) => workflowTableArtifact({
  stage,
  cells: parseResponseKey(payload),
  isComplete: Boolean(payload?.isComplete),
  sourceModel: typeof input?.value === 'string'
    ? input.value
    : input?.value?.sourceModel || null,
  content,
});

// Delegated components report a STATUS object — isComplete, isCorrect,
// responseKey and so on — not the student's answer. Each reader turns that
// status into the mathematical artifact the next workflow stage actually needs.
// Dependent artifacts deliberately retain lineage: a table built from the
// student's equation carries that equation forward so a graph can be built
// from BOTH pieces of student work rather than from the answer key.
const readDelegateResponse = {
  tableInput: (payload, context) => tableArtifact(payload, context),
  // The two newer tools report through `onAction('ATTEMPT_SUBMITTED', payload)`
  // and put the student's work in `payload.response`.
  numberLine: (payload) => payload?.response?.intervals ?? payload?.response ?? null,
  mappingDiagram: (payload) => payload?.response?.arrows ?? payload?.response ?? null,
  // The workspace's raw work (what the server re-marks), never its verdict.
  coordinatePlot: (payload) => workflowGraphArtifact(payload),
  functionGraph: (payload) => workflowGraphArtifact(payload),
  algebraWorkspace: (payload) => payload?.responseKey ?? payload?.equation ?? null,
};

// The newer tools speak `onAction(actionType, payload)` rather than reporting
// state continuously. Passing the stage's setter straight in as `onAction`
// hands it the action NAME as its first argument, so the stage records the
// string "ATTEMPT_SUBMITTED" and never the student's work.
const toolAction = (onChange) => (actionType, payload) => {
  if (actionType === 'ATTEMPT_SUBMITTED') onChange(payload);
  // The student changed checked work: the step's answer is no longer what is
  // on screen, so it waits for the next Check (useToolSubmission).
  if (actionType === 'ATTEMPT_WITHDRAWN') onChange(null);
};

// Stages that delegate to an existing component. Each adapter builds the
// sub-question that component expects; nothing here reimplements a renderer.
// A graph stage whose source the student has reopened (an unfinished table,
// an unanswered continuity choice) is not built until that work is finished
// again — the renderer normally says so before reaching the delegate.
function GraphStageWaiting() {
  return (
    <div style={waitingPanel}>
      <p style={{ margin: 0, fontSize: 'calc(13 * var(--mm-px))', lineHeight: 1.55 }}>
        Finish the earlier steps first — this graph is built from what you write there.
      </p>
    </div>
  );
}

const DELEGATES = {
  tableInput: ({ stage, input, content, onChange, draftKey }) => {
    // One layout, shared with the grader: the cells rendered editable here are
    // exactly the cells it requires before the table counts as finished.
    const { columns, inputColumn, xValues, blanks } = workflowTableLayout(stage);
    const rows = xValues.map((x) => ({ [inputColumn]: x }));

    // Driven by the student's own function: every response cell is editable and
    // NOTHING here holds a key for it. Whether 5 belongs in that row depends on
    // the function they wrote, so correctness is decided against that model
    // rather than against the authored answer — which is the point of the
    // dependency. A student who wrote f(x) = x + 2 fills their table from it,
    // and MathMaster can then say the table is consistent with their function
    // while the function does not model the situation.
    const driven = Boolean(input?.sourceStageId);
    const rule = driven
      ? (typeof input.value === 'string' ? input.value : null)
      : content?.equation;

    return (
      <TableGrader
        question={{
          prompt: '',
          table: {
            columns,
            rows,
            // Workflow answer keys live only in question.grading and are never
            // passed into the renderer. Every response cell is therefore an
            // editable blank here; gradeWorkflow checks it after submission.
            // Previously fixed-table workflows relied on content.tableAnswers,
            // but readComposedQuestion intentionally strips that answer field,
            // leaving students with a read-only table (notably Algebra II L1
            // Day 2 Q8). Keeping editability separate from answer ownership
            // fixes that class of question without exposing a key in the UI.
            answers: {},
            blanks,
          },
          ruleLatex: rule,
          showRule: Boolean(rule),
          checkedAgainstStudentFunction: driven,
        }}
        onStateChange={onChange}
        draftKey={draftKey}
        compact
      />
    );
  },
  numberLine: ({ stage, onChange }) => (
    <IntervalNumberLine
      questionData={{ min: stage.min, max: stage.max, step: stage.step, ask: stage.ask || ['graph'] }}
      onAction={toolAction(onChange)}
    />
  ),
  mappingDiagram: ({ stage, content, onChange, coachingReplaced = false }) => (
    <RelationMapping
      questionData={{
        pairs: content?.pairs || stage.pairs || [],
        ask: ['mapping'],
        domainLabel: stage.domainLabel,
        rangeLabel: stage.rangeLabel,
      }}
      onAction={toolAction(onChange)}
      coachingReplaced={coachingReplaced}
    />
  ),
  /*
   * THE TWO GRAPH STAGES RENDER THE SUB-QUESTION THE SERVER MARKS.
   *
   * What the workspace is given — the points from the student's table (or
   * their equation, or the authored pairs), the function they wrote, the
   * window widened to show their points, the snap targets their table earns,
   * the points-only choice, the boundary rule — is built by
   * resolveWorkflowGraphStages (shared/toolMath/workflow/workflowGraphStage
   * .mjs) from the same bounded work the composed-workflow grader rebuilds it
   * from. `graphStage` is that resolution for this stage, so the graph a
   * student builds is the graph the gradebook marks.
   */
  coordinatePlot: ({ graphStage, onChange, draftKey, revealCorrectness = true, keyboardAccess = false, onSupportEvidence = null }) => {
    if (graphStage?.status !== 'ready') return <GraphStageWaiting />;
    return (
      <InteractiveGraphWorkspace
        question={graphStage.question}
        mode="construct"
        onStateChange={onChange}
        draftKey={draftKey}
        revealPointCorrectness={revealCorrectness}
        keyboardAccess={keyboardAccess}
        onSupportEvidence={onSupportEvidence}
      />
    );
  },
  functionGraph: ({ graphStage, onChange, draftKey, revealCorrectness = true, keyboardAccess = false, onSupportEvidence = null }) => {
    // The graph must represent the student's own prior work. For a table that
    // came from an equation, contradictory work has no single graph; make that
    // conflict visible and require the student to resolve it rather than
    // secretly switching to the authored answer key. (Never where outcomes
    // are withheld: resolveWorkflowGraphStages builds those graphs from the
    // student's work as it stands, because this block is a verdict on it.)
    if (graphStage?.status === 'conflict') {
      return (
        <div style={{ ...waitingPanel, background: 'var(--mm-warning-bg)', color: 'var(--mm-warning-text)' }}>
          <strong>Your table and function do not agree yet.</strong>
          <p style={{ margin: '6px 0 0', lineHeight: 1.5 }}>
            Fix the table or the function first. Once they describe the same relationship, MathMaster will build this graphing step from your work.
          </p>
        </div>
      );
    }

    if (graphStage?.status === 'unbuildable') {
      return (
        <div style={{ ...waitingPanel, background: 'var(--mm-warning-bg)', color: 'var(--mm-warning-text)' }}>
          <strong>Your model cannot be graphed yet.</strong>
          <p style={{ margin: '6px 0 0', lineHeight: 1.5 }}>
            Revise the function so it is a complete equation, then finish the table. This graph is generated from those answers, not from a hidden answer key.
          </p>
        </div>
      );
    }

    if (graphStage?.status !== 'ready') return <GraphStageWaiting />;
    return (
      <InteractiveGraphWorkspace
        question={graphStage.question}
        mode="construct"
        onStateChange={onChange}
        draftKey={draftKey}
        revealPointCorrectness={revealCorrectness}
        keyboardAccess={keyboardAccess}
        onSupportEvidence={onSupportEvidence}
      />
    );
  },
  algebraWorkspace: ({ stage, content, input, onChange, draftKey }) => (
    <StepByStepAlgebra
      question={{
        prompt: '',
        equation: stage.equation
          || (typeof input?.value === 'string' ? input.value : null)
          || content?.equation,
        workspaceDifficulty: stage.workspaceDifficulty,
      }}
      questionRecord={null}
      onStateChange={onChange}
      draftKey={draftKey}
    />
  ),
};

export const ALL_REAL_NUMBERS_RESPONSE = '\\text{All Real Numbers}';

function StageBody({ stage, input, content, value, onReport, disabled, draftKey, canonicalSavedAt = 0, controlsBranch = false, openKeypad = true, showFigure = true, revealCorrectness = true, keyboardAccess = false, onSupportEvidence = null, graphStage = null, wrongItems = [], coachingReplaced = false }) {
  /*
   * WHAT A STEP REPORTS IS AN EDIT ONLY IF THE STUDENT HAS TOUCHED THE PAGE
   * SINCE THE STEP APPEARED (PQ-044).
   *
   * Every step's answer lives in ONE draft, `workflow-responses`. A plotting
   * workspace or a table reports its state the moment it mounts — and in focus
   * mode it mounts when the student moves to its step, which is a click. Judged
   * from when the workflow loaded its draft, that report would be an "edit": a
   * student who only paged through a question on a Chromebook that had not yet
   * received their work would stamp the whole record newer than the work saved
   * from another one, and the background save would carry it over that work.
   * Measured from when this step appeared, a report the student did not cause
   * keeps the record's time (see writeQuestionDraft).
   */
  const [inputMark] = useState(studentInputMark);
  const onChange = (next) => onReport(next, { edit: studentInputSince(inputMark) });
  const delegate = DELEGATES[stage.kind];
  /*
   * A STAGE'S TOOL GETS ITS OWN DRAFT NAMESPACE.
   *
   * A composed question can put the same tool in two stages, and `stage.id` is
   * what keeps their workspaces apart. The workflow's own responses are already
   * draft-backed through `useLocalDraftState`; this is the tool's INTERNAL
   * workspace — the half-built interval, the arrows not yet committed — which
   * has no response to be saved as until the student finishes it.
   */
  if (delegate) {
    return (
      <ToolDraftScopeProvider
        draftKey={draftKey}
        scope={`stage-${stage.id || stage.kind}`}
        canonicalSavedAt={canonicalSavedAt}
      >
        {delegate({ stage, input, content, onChange, draftKey, disabled, revealCorrectness, keyboardAccess, onSupportEvidence, graphStage, coachingReplaced })}
      </ToolDraftScopeProvider>
    );
  }

  switch (stage.kind) {
    case 'axisSetup':
      return (
        <AxisSetupStage
          stage={stage}
          value={value}
          onChange={onChange}
          disabled={disabled}
        />
      );
    case 'equationInput':
      return (
        <MathInput
          value={value || ''}
          onChange={onChange}
          toolProfile="function"
          functionNotationKeys={stage.functionNotationKeys || []}
          showToolsInitially
          placeholder={stage.placeholder || 'f(x) = …'}
          ariaLabel={stage.prompt || 'Function equation'}
        />
      );
    case 'domainInput':
    case 'rangeInput':
    case 'intervalInput':
    case 'valueSet':
      if (Array.isArray(stage.choices) && stage.choices.length) {
        return <ChoiceStage stage={stage} value={value} onChange={onChange} disabled={disabled} controlsBranch={controlsBranch} />;
      }
      return (
        <>
          {showFigure ? <StageFigure graph={stage?.graph} /> : null}
          <MathInput
            value={value || ''}
            onChange={onChange}
            // A set of specific values is written in braces: a set step gets the
            // set keyboard, and its empty box shows `{ }` (workflowPresentation.js).
            toolProfile={typedStageToolProfile(stage)}
            showToolsInitially={openKeypad}
            placeholder={typedStagePlaceholder(stage)}
            ariaLabel={stage.prompt || (stage.kind === 'valueSet' ? 'Values' : 'Interval notation')}
          />
          {['domainInput', 'rangeInput'].includes(stage.kind) && stage.notation === 'inequality' ? (
            <div style={{ marginTop: 10 }}>
              <button
                type="button"
                disabled={disabled}
                onClick={() => onChange(ALL_REAL_NUMBERS_RESPONSE)}
                style={choiceChip(value === ALL_REAL_NUMBERS_RESPONSE)}
                aria-label="Answer All Real Numbers"
              >
                All Real Numbers
              </button>
            </div>
          ) : null}
        </>
      );
    case 'graphFeatureSelect':
      return (
        <GraphFeatureSelectStage
          stage={stage}
          // Recipe-built stage graphs preserve the authored evidence and add
          // viewport-only readability landmarks (intercepts, extrema, domain
          // endpoints). Prefer that enriched superset so the interactive
          // feature step uses the same safe frame as the static reference.
          sourceGraph={stage.graph || content?.graph || null}
          value={value}
          onChange={onChange}
          disabled={disabled}
        />
      );
    case 'pointInput':
      return (
        <>
          {showFigure ? <StageFigure graph={stage?.graph} /> : null}
          <PointInputStage stage={stage} value={value} onChange={onChange} disabled={disabled} />
        </>
      );
    case 'figureMatch':
      return <FigureMatchStage stage={stage} value={value} onChange={onChange} disabled={disabled} wrongItems={wrongItems} />;
    case 'classification':
    case 'multipleChoice':
      return <ChoiceStage stage={stage} value={value} onChange={onChange} disabled={disabled} controlsBranch={controlsBranch} showFigure={showFigure} />;
    case 'quantityRoles':
      return <QuantityRolesStage stage={stage} value={value} onChange={onChange} disabled={disabled} />;
    case 'interpretation':
    case 'shortResponse':
      return (
        <textarea
          value={value || ''}
          onChange={(event) => onChange(event.target.value)}
          disabled={disabled}
          rows={3}
          style={textArea}
          placeholder="Write your answer."
          aria-label="Your answer"
        />
      );
    default:
      // Validation rejects unknown kinds at Preflight, so reaching here means a
      // known kind with no renderer yet. Say so rather than showing a blank.
      return (
        <p style={{ margin: 0, color: 'var(--mm-warning-text)', fontSize: 'calc(13 * var(--mm-px))' }}>
          This step type ({stage.kind}) is not available in this workspace yet.
        </p>
      );
  }
}

const dependencyFingerprint = (value) => {
  let text = '';
  try { text = JSON.stringify(value ?? null); } catch { text = String(value ?? ''); }
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
};

export const staticGraphSpec = (spec = {}) => {
  if (!spec || typeof spec !== 'object' || Array.isArray(spec)) return null;
  const type = String(spec.type || '').trim();
  // No type means no authored function. Returning an empty object here used to
  // hand GraphDisplay a "function" with no mathematics, and downstream defaults
  // turned that absence into y = x. Missing graph intent must render NOTHING.
  if (!type) return null;
  if (type === 'linear') {
    return {
      type: 'line',
      m: Number(spec.m ?? spec.a ?? 1),
      b: Number(spec.b ?? spec.k ?? 0),
      ...(spec.domain ? { domain: spec.domain } : {}),
    };
  }
  return type === 'expression' ? null : spec;
};

const endpointRequirementsForModel = (model, domain) => {
  if (!model || !domain) return [];
  return [
    { side: 'min', x: Number(domain.min), inclusive: domain.minInclusive !== false },
    { side: 'max', x: Number(domain.max), inclusive: domain.maxInclusive !== false },
  ].flatMap((entry) => {
    if (!Number.isFinite(entry.x)) return [];
    const y = evaluateModelAt(model, entry.x);
    if (!Number.isFinite(Number(y))) return [];
    return [{
      id: `checked-${entry.side}`,
      point: [entry.x, Number(y)],
      marker: entry.inclusive ? 'closed' : 'open',
    }];
  });
};

const sampleModelSegments = (model, graphWindow, domain) => {
  const authoredMin = Number(graphWindow?.xMin);
  const authoredMax = Number(graphWindow?.xMax);
  let xMin = Number.isFinite(authoredMin) ? authoredMin : -10;
  let xMax = Number.isFinite(authoredMax) ? authoredMax : 10;
  if (domain && Number.isFinite(Number(domain.min))) xMin = Math.max(xMin, Number(domain.min));
  if (domain && Number.isFinite(Number(domain.max))) xMax = Math.min(xMax, Number(domain.max));
  if (!(xMax > xMin)) return [];

  const samples = Array.from({ length: 65 }, (_, index) => {
    const x = xMin + ((xMax - xMin) * index) / 64;
    const y = evaluateModelAt(model, x);
    return Number.isFinite(Number(y)) ? [Number(x.toFixed(6)), Number(y)] : null;
  });

  const segments = [];
  for (let index = 1; index < samples.length; index += 1) {
    const previous = samples[index - 1];
    const current = samples[index];
    if (!previous || !current) continue;
    segments.push({ from: previous, to: current, stroke: '#1a73e8', strokeWidth: 3 });
  }
  return segments;
};

const normalizeWorkflowPoint = (point) => {
  const x = Array.isArray(point) ? Number(point[0]) : Number(point?.x);
  const y = Array.isArray(point) ? Number(point[1]) : Number(point?.y);
  return Number.isFinite(x) && Number.isFinite(y) ? [x, y] : null;
};

const checkedGraphReference = ({ workflow, responses, content, grading, activeStageIndex, revealCorrectness = true }) => {
  if (!Array.isArray(workflow) || activeStageIndex <= 0) return null;
  let graphIndex = -1;
  for (let index = Math.min(activeStageIndex - 1, workflow.length - 1); index >= 0; index -= 1) {
    if (['functionGraph', 'coordinatePlot'].includes(workflow[index]?.kind)) {
      graphIndex = index;
      break;
    }
  }
  if (graphIndex < 0) return null;

  const graphStage = workflow[graphIndex];
  const graphResponse = responses?.[graphStage.id];
  if (graphResponse?.[WORKFLOW_ARTIFACT] !== 'graph' || graphResponse.isComplete !== true) return null;

  // Outcomes withheld: the student's own points, shown to every student who
  // finished the graph — never the function's curve, never only when right.
  if (!revealCorrectness) {
    const ownPoints = studentPlottedPoints(graphResponse);
    if (!ownPoints.length) return null;
    return {
      ...expandGraphWindowToPoints(
        graphWindowOnly(graphStage.graph || content?.graph || { xMin: -10, xMax: 10, yMin: -10, yMax: 10 }),
        ownPoints,
      ),
      points: ownPoints.map(([x, y]) => ({ x, y })),
      ariaLabel: 'Your graph',
    };
  }
  if (graphResponse.isCorrect !== true) return null;

  const input = resolveStageInput({ stage: graphStage, responses, content });
  const source = input?.from === 'student' ? input.value : null;
  const sourceIsTable = source?.[WORKFLOW_ARTIFACT] === 'table';
  const rawPoints = sourceIsTable && Array.isArray(source.points)
    ? source.points
    : (Array.isArray(graphStage.pairs) ? graphStage.pairs : (Array.isArray(content?.pairs) ? content.pairs : []));
  const points = rawPoints.map(normalizeWorkflowPoint).filter(Boolean);
  const graphWindow = expandGraphWindowToPoints(
    graphWindowOnly(graphStage.graph || content?.graph || { xMin: -10, xMax: 10, yMin: -10, yMax: 10 }),
    points,
  );

  if (checkedGraphIsPointOnly({ graphStage, responses })) {
    if (!points.length) return null;
    return {
      ...graphWindow,
      points: points.map(([x, y]) => ({ x: Number(x), y: Number(y) })),
      ariaLabel: 'Your checked graph',
    };
  }

  const sourceModel = sourceIsTable ? source.sourceModel : (typeof source === 'string' ? source : null);
  const sourceFunctionSpec = sourceIsTable ? source.sourceFunctionSpec : null;
  const domain = workflowGraphDomainRestriction({
    graphStage,
    workflow,
    grading,
  });

  if (sourceModel) {
    const segments = sampleModelSegments(sourceModel, graphWindow, domain);
    if (!segments.length) return null;
    return {
      ...graphWindow,
      segments,
      points: points.map(([x, y]) => ({ x: Number(x), y: Number(y) })),
      endpointRequirements: endpointRequirementsForModel(sourceModel, domain),
      ariaLabel: 'Your checked graph',
    };
  }

  const spec = staticGraphSpec(sourceFunctionSpec || content?.functionSpec);
  if (!spec) return null;
  return {
    ...graphWindow,
    functions: [{ ...spec, ...(domain ? { domain } : {}) }],
    points: points.map(([x, y]) => ({ x: Number(x), y: Number(y) })),
    ariaLabel: 'Your checked graph',
  };
};

// The stages whose answer is typed in notation on the math keypad. A module
// constant: declared inside the component it was a new array every render, a
// dependency the memo that picks the open keypad did not list.
const KEYPAD_KINDS = ['domainInput', 'rangeInput', 'intervalInput', 'valueSet'];

const STAGE_POSITION_DRAFT = draftNormalizer(draftShape.number({ integer: true, min: 0 }));

export default function WorkflowRunner({
  question,
  onStateChange,
  onProgressChange,
  disabled = false,
  draftKey = null,
  canonicalSavedAt = 0,
  showPrompt = true,
  showStagePrompt = true,
  submissionReview = null,
  // May the steps say whether the work is right before the question is
  // submitted? QuestionEngine's showOutcomeFeedback: false on a DOL, quiz or
  // test until feedback is released. Defaults to the practice behaviour.
  revealCorrectness = true,
  // The keyboard-access support, for the graph steps: where outcomes are
  // withheld it offers "Connect my points" (platform/graph/connectPointsPolicy.js),
  // reported through onSupportEvidence when it shows.
  keyboardAccess = false,
  onSupportEvidence = null,
}) {
  const { content, workflow: authoredWorkflow, grading } = useMemo(() => readComposedQuestion(question), [question]);
  // Each step's saved answer is read back as the kind that step writes
  // (workflowResponseDraft.js), and the open step as a step's position.
  const responsesDraft = useMemo(() => draftNormalizer(workflowResponsesDraftShape(authoredWorkflow)), [authoredWorkflow]);
  const [storedResponses, setResponses] = useLocalDraftState(
    draftKey ? `${draftKey}:workflow-responses` : null,
    {},
    { normalize: responsesDraft },
  );
  const [activeStageIndex, setActiveStageIndex] = useLocalDraftState(
    draftKey ? `${draftKey}:workflow-stage` : null,
    0,
    { normalize: STAGE_POSITION_DRAFT },
  );

  // A table step that came back from the server copy carries only the
  // student's cells (workflowDraftProjection.js). What the device that did the
  // work stored beside them is worked out again — from the same cells, by the
  // same code (tableSourceCheck.js) — BEFORE anything reads it: a graph step
  // built from the table names its own draft after the table
  // (dependencyFingerprint), and would look for the student's construction
  // under the wrong name. So the answers are that device's exactly, a
  // submission included, from the first render; they are written back as what
  // they are, not an edit, keeping the time they came back with.
  const responses = useMemo(
    () => rederiveRestoredTables({ responses: storedResponses, stages: authoredWorkflow, content }),
    [storedResponses, authoredWorkflow, content],
  );
  useEffect(() => {
    if (responses === storedResponses) return;
    setResponses((current) => rederiveRestoredTables({ responses: current, stages: authoredWorkflow, content }), { edit: false });
  }, [responses, storedResponses, authoredWorkflow, content, setResponses]);

  // Graph steps that came back from the server copy without their verdict
  // (workflowDraftProjection.js), by id. Always empty on the device that did
  // the work.
  const restoredGraphStepIds = Object.entries(isObject(responses) ? responses : {})
    .filter(([, value]) => graphArtifactAwaitsVerdict(value))
    .map(([stageId]) => stageId)
    .join(',');

  // Composed questions own mathematical state at the workflow level for simple
  // stages such as domain/range/classification. Register that state with
  // Universal Undo so Work View does not show a permanently disabled Undo.
  // Delegated graph/algebra tools may register their own higher-priority owner;
  // when they do, their native mathematical history wins while the parent
  // workflow history remains intact underneath it.
  useMathUndoHistory({
    label: 'Undo the last answer in these steps',
    state: responses,
    onRestore: setResponses,
    // A restored graph step getting its verdict back is its workspace
    // reporting work the student already did, not an edit, so Undo starts
    // again from there. Recorded as an edit, one Undo would put the
    // verdict-less step back, the open workspace would report again, and Undo
    // could never get past that entry. Where nothing was restored — every
    // device that did its own work — the key is the question's, as before.
    resetKey: restoredGraphStepIds
      ? `${questionUndoResetKey(question)}|restored:${restoredGraphStepIds}`
      : questionUndoResetKey(question),
    ownerId: 'workflow-responses',
    priority: -1,
  });
  // ONLY THE STEPS THIS STUDENT IS BEING ASKED.
  //
  // A stage with `showWhen` appears once its controlling choice matches what
  // the student picked, so the branch they did not take is never rendered,
  // never numbered, and never counted. Everything downstream reads this list,
  // which is why the navigator, the rail, the counter and the grader all agree
  // without each having to remember about branching.
  const workflow = useMemo(
    () => activeStages(authoredWorkflow, responses),
    [authoredWorkflow, responses],
  );
  /*
   * THE GRAPH STAGES, BUILT FROM THE WORK THE SERVER READS.
   *
   * Each graph-construction stage's sub-question comes from the student's
   * responses in the form they cross to the server (bounded, every table's
   * points, model and consistency rebuilt from its cells), through the same
   * function the composed-workflow grader rebuilds it with. A table whose
   * function changed while the table step was closed is therefore graphed
   * from the function as it is now — the one the table is marked against.
   * A question the shared grader declines (a stage key the contract strips)
   * has no server view, so its graphs read the same work unbounded.
   */
  const serverGraded = useMemo(() => composedWorkflowSupport(question).supported === true, [question]);
  // Where outcomes are withheld a graph built from a table offers no magnet
  // and no "do not agree" block: either would say whether the table is right.
  const graphStages = useMemo(() => resolveWorkflowGraphStages({
    workflow: authoredWorkflow,
    content,
    grading,
    responses: workflowStageWorkResponses(responses, { serverGraded }),
    outcomesWithheld: !revealCorrectness,
  }), [authoredWorkflow, content, grading, responses, serverGraded, revealCorrectness]);
  // A draft saved before graph stages carried their work holds the old graph
  // artifact (the workspace's verdict plus its state as a string). Upgrade it
  // in place, so the stage is marked from that state as soon as the question
  // opens — including a plot step a later step has already locked. The same
  // work in a new shape is not an edit, so the draft keeps its time (PQ-044).
  useEffect(() => {
    if (upgradeLegacyGraphResponses(responses) === responses) return;
    setResponses((current) => upgradeLegacyGraphResponses(current), { edit: false });
  }, [responses, setResponses]);
  // A primitive signature lets the guidance effect notice a genuinely new
  // composed question without depending on workflow array identity. Include the
  // authored question key because two recipe-generated questions may have the
  // same stage prompts; navigation between them must still republish YOUR TASK.
  const workflowGuidanceSignature = useMemo(() => JSON.stringify({
    questionKey: question?.questionId || question?.id || question?.prompt || null,
    stages: (Array.isArray(authoredWorkflow) ? authoredWorkflow : []).map((stage) => ({
      id: stage?.id || null,
      kind: stage?.kind || null,
      prompt: stage?.prompt || null,
      label: stage?.label || null,
      showWhen: stage?.showWhen || null,
    })),
  }), [question?.questionId, question?.id, question?.prompt, authoredWorkflow]);

  // Focus mode is decided from the AUTHORED workflow, not the visible one. A
  // branch that took the count under the threshold would otherwise flip the
  // whole layout mid-question, which is disorienting in the middle of a graph.
  const focusMode = shouldUseWorkflowFocusMode(authoredWorkflow);
  // In a Work View on a screen with almost no height (a phone on its side) the
  // step heading rides in the Previous/Next row rather than taking a row of its
  // own above the work (PQ-020). Presentation only: the heading moves, the
  // active stage below it is never remounted.
  const { shortHeight: headingInFooter } = useWorkViewPresentation();
  // Which steps some other step branches on. Their choice lists are rendered
  // exactly as authored — see ChoiceStage.
  const branchControllerIds = useMemo(() => new Set(
    (Array.isArray(authoredWorkflow) ? authoredWorkflow : [])
      .map((stage) => (isObject(stage?.showWhen) ? String(stage.showWhen.stage || '') : ''))
      .filter(Boolean),
  ), [authoredWorkflow]);

  /*
   * ONE MATH KEYBOARD AT A TIME.
   *
   * Every notation step opens its keypad on mount so a student lands ready to
   * type. In focus mode that is one keypad, because one step is on screen. In a
   * stacked question it is one per step: a domain-and-range question opened on
   * a 390px phone with fifty keypad keys visible at once, most of them belonging
   * to a box the student was not answering yet.
   *
   * So only the first unanswered notation step opens itself; the rest open when
   * the student taps into them, which is when they wanted a keyboard anyway.
   */
  /*
   * THE SAME GRAPH, DRAWN ONCE.
   *
   * Every set step carries the figure it is about, because it may be the only
   * step on screen. In focus mode it is — one step at a time — so each draws
   * its own. Stacked, consecutive steps about the SAME graph would draw it
   * once each: a domain-and-range question rendered two identical planes on a
   * 390px phone, half the screen spent saying the same thing twice.
   */
  const figureStageIds = useMemo(() => {
    const ids = new Set();
    let previous = '';
    (Array.isArray(workflow) ? workflow : []).forEach((stage) => {
      if (!isObject(stage?.graph)) return;
      let fingerprint = '';
      try { fingerprint = JSON.stringify(stage.graph); } catch { fingerprint = String(stage.id); }
      if (fingerprint !== previous) ids.add(stage.id);
      previous = fingerprint;
    });
    return ids;
  }, [workflow]);

  const openKeypadStageId = useMemo(() => {
    const notationStages = (Array.isArray(workflow) ? workflow : [])
      .filter((stage) => KEYPAD_KINDS.includes(stage?.kind));
    if (notationStages.length <= 1) return notationStages[0]?.id ?? null;
    const firstUnanswered = notationStages.find((stage) => !hasStageResponse(responses[stage.id]));
    return (firstUnanswered || notationStages[0]).id;
  }, [workflow, responses]);
  const onStateChangeRef = useRef(onStateChange);
  const onProgressChangeRef = useRef(onProgressChange);
  useEffect(() => { onStateChangeRef.current = onStateChange; }, [onStateChange]);
  useEffect(() => { onProgressChangeRef.current = onProgressChange; }, [onProgressChange]);

  const progress = summarizeWorkflowProgress(workflow, responses);
  // What the student is told the length is: the steps shown now plus the
  // longest branch of a choice not yet made, so "N of M" never grows
  // (projectedStageCount). Grading still reads `progress`, the steps asked.
  const stepsToShow = Math.max(workflow.length, projectedStageCount(authoredWorkflow, responses));
  const reviewState = useMemo(
    () => buildWorkflowReviewState({ stages: workflow, responses, review: submissionReview }),
    [workflow, responses, submissionReview],
  );
  const reviewByStageId = useMemo(
    () => new Map(reviewState.map((entry) => [entry.id, entry])),
    [reviewState],
  );
  const incorrectReviewStages = useMemo(
    () => reviewState.filter((entry) => entry.status === 'incorrect'),
    [reviewState],
  );
  // The steps that follow each red choice and are asked again once it is
  // right (FB24), by the choice's id.
  const followersByStageId = useMemo(() => {
    const byChoice = new Map();
    reviewState.forEach((entry) => {
      if (!entry.followsIncorrect) return;
      if (!byChoice.has(entry.followsIncorrect)) byChoice.set(entry.followsIncorrect, []);
      byChoice.get(entry.followsIncorrect).push(entry.index);
    });
    return byChoice;
  }, [reviewState]);
  const reviewAttemptKey = submissionReview
    ? `${submissionReview.attemptNumber ?? 'attempt'}:${submissionReview.responseKey || ''}`
    : '';
  const handledReviewAttemptRef = useRef('');

  // After a whole-question check, take the student directly to the first
  // incorrect step. The red navigator still shows every other incorrect step,
  // so this is guidance rather than a forced linear correction flow.
  useEffect(() => {
    if (!focusMode || !reviewAttemptKey || handledReviewAttemptRef.current === reviewAttemptKey) return;
    handledReviewAttemptRef.current = reviewAttemptKey;
    const firstIncorrect = firstIncorrectWorkflowIndex(reviewState);
    if (firstIncorrect >= 0) setActiveStageIndex(firstIncorrect);
  }, [focusMode, reviewAttemptKey, reviewState, setActiveStageIndex]);

  // Deferred deliberately. Delegated components report their state as they
  // mount, and a delegate that calls back DURING its own render would make this
  // a setState-in-render on the parent — React refuses it, and the whole
  // question falls into the error boundary. A microtask puts the update after
  // the render that triggered it, which costs nothing and cannot loop.
  //
  // The equality check is structural, not by identity. Delegated components
  // rebuild their state object on every render and report it, so an identity
  // comparison never matches: each report would be "new", causing a re-render,
  // causing another report. That is an infinite loop, and it is what happens
  // if you take the obvious `Object.is` route here.
  const setResponse = useCallback((stageId, value, options) => {
    queueMicrotask(() => {
      setResponses((current) => {
        const sameValue = current[stageId] === value
          || JSON.stringify(current[stageId] ?? null) === JSON.stringify(value ?? null);
        return sameValue ? current : { ...current, [stageId]: value };
      }, options);
    });
  }, [setResponses]);

  // Reporting upward is an effect, not part of the updater. State updaters must
  // be pure — React may run one twice — so a side effect inside one fires twice
  // and, in this case, fired during another component's render.
  //
  // The dependency is `responses` ALONE. Depending on `workflow` looped:
  // reporting upward re-renders the parent, which rebuilds the question object,
  // which produces a new workflow array, which re-fires the effect.
  const workflowRef = useRef(workflow);
  workflowRef.current = workflow;
  const gradingRef = useRef(grading);
  gradingRef.current = grading;
  const questionRef = useRef(question);
  questionRef.current = question;

  // THE VERDICT IS THE SHARED GRADER'S. buildWorkflowAnswerState marks the
  // student's work through the same bytes and the same function the server
  // runs (questionGraders/composedWorkflow.mjs), and attaches that work as the
  // attempt's toolResponse; a question declared client-graded (a stage key the
  // contract would strip) keeps its device marking.
  //
  // Where outcomes are withheld the work says so, and the grader sets the
  // graph steps up as they were shown (resolveWorkflowGraphStages).
  useEffect(() => {
    onStateChangeRef.current?.(buildWorkflowAnswerState({
      question: questionRef.current,
      stages: workflowRef.current,
      responses,
      grading: gradingRef.current,
      outcomesWithheld: !revealCorrectness,
    }));
  }, [responses, revealCorrectness]);

  // Focus Mode makes the current mathematical stage a real UI concept. Guided
  // Notes follows the stage the student is actually viewing; short workflows
  // retain the historic "first unfinished" behavior.
  useEffect(() => {
    const stages = workflowRef.current;
    const progressState = summarizeWorkflowProgress(stages, responses);
    const firstIncompleteIndex = stages.findIndex((stage) => !hasStageResponse(responses[stage.id]));
    const fallbackIndex = firstIncompleteIndex >= 0 ? firstIncompleteIndex : Math.max(0, stages.length - 1);
    const currentIndex = focusMode
      ? Math.min(Math.max(0, activeStageIndex), Math.max(0, stages.length - 1))
      : fallbackIndex;
    const currentStage = stages[currentIndex] || null;
    const currentStagePrompt = resolveWorkflowTaskPrompt({ workflow: stages, activeStageIndex: currentIndex });
    onProgressChangeRef.current?.({
      ...progressState,
      currentStageId: currentStage?.id || null,
      currentStageKind: currentStage?.kind || null,
      currentStageIndex: currentStage ? currentIndex : null,
      currentStagePrompt,
    });
  }, [responses, activeStageIndex, focusMode, workflowGuidanceSignature]);

  // The setter is useLocalDraftState's, stable for a given draft key; when the
  // key changes (another question), the restored index is clamped again.
  useEffect(() => {
    setActiveStageIndex((current) => Math.min(current, Math.max(0, workflow.length - 1)));
  }, [workflow.length, setActiveStageIndex]);

  // Only a step change the student asked for moves the page; restoring a
  // draft or jumping to a step that needs revision after a check does not.
  const focusRootRef = useRef(null);
  const stageNavigationRequestedRef = useRef(false);
  const goToStage = useCallback((next) => {
    stageNavigationRequestedRef.current = true;
    setActiveStageIndex(next);
  }, [setActiveStageIndex]);
  useEffect(() => {
    if (!stageNavigationRequestedRef.current) return;
    stageNavigationRequestedRef.current = false;
    bringActiveStageIntoView(focusRootRef.current);
    // On the last step "Next step" goes dead under the keyboard (and "Previous step" on the first): it goes to the
    // step's heading, above the work, instead of to nowhere. A button that still works keeps it.
    const at = document.activeElement;
    if (at && at !== document.body && !at.matches(':disabled')) return;
    const heading = focusRootRef.current?.querySelector('.workflow-focus__workspace-heading h4');
    if (!heading) return;
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }, [activeStageIndex]);
  // In Work View: whether the step has the height to be bounded, and how tall
  // its plane may be, as the step is laid out (stepRoom.js, WorkViewShell.css).
  const { enlarged: inWorkView } = useWorkViewPresentation();
  const stepRoom = useStepRoom(focusRootRef, { enlarged: inWorkView, stepKey: String(activeStageIndex) });
  // The step strip scrolls sideways on a phone; keep the current step's tab in
  // it. Only the strip moves: a step that opened past the right edge left the
  // student with no tab showing where they were.
  const navigatorRef = useRef(null);
  useEffect(() => {
    const strip = navigatorRef.current;
    const tab = strip?.querySelector('[aria-current="step"]');
    if (!strip || !tab || strip.scrollWidth <= strip.clientWidth) return;
    const stripBox = strip.getBoundingClientRect();
    const tabBox = tab.getBoundingClientRect();
    if (tabBox.left >= stripBox.left && tabBox.right <= stripBox.right) return;
    const left = tabBox.left - stripBox.left + strip.scrollLeft;
    const target = Math.max(0, left - (strip.clientWidth - tabBox.width) / 2);
    // A glide only for a student who has not asked for reduced motion (AX39).
    if (typeof strip.scrollTo === 'function') strip.scrollTo({ left: target, behavior: scrollMotion() });
    else strip.scrollLeft = target;
  }, [activeStageIndex, workflow.length]);

  if (!workflow.length) return null;

  const firstIncompleteIndex = workflow.findIndex((stage) => !hasStageResponse(responses[stage.id]));
  const furthestReachableIndex = firstIncompleteIndex >= 0
    ? firstIncompleteIndex
    : Math.max(0, workflow.length - 1);
  // Steps whose answer a later, already-reachable step has given away. They
  // stay visible and keep showing what the student put; they stop taking edits.
  const locked = lockedStageIds(workflow, furthestReachableIndex);
  const safeActiveIndex = Math.min(activeStageIndex, Math.max(0, workflow.length - 1));
  const activeStage = workflow[safeActiveIndex] || workflow[0];
  const activeAnswered = activeStage ? hasStageResponse(responses[activeStage.id]) : false;
  const summaryStages = workflow.slice(0, safeActiveIndex).map((stage) => ({
    ...stage,
    label: stepSummaryName(stage),
  }));
  const summaryItems = buildWorkflowSummaryItems(summaryStages, responses);
  const checkedGraph = checkedGraphReference({
    workflow,
    responses,
    content,
    grading,
    activeStageIndex: safeActiveIndex,
    revealCorrectness,
  });
  const graphReference = selectPersistentWorkflowGraph({ content, workflow, checkedGraph });
  const activeStageHasOwnGraphWorkspace = ['graphFeatureSelect', 'coordinatePlot', 'functionGraph'].includes(activeStage?.kind);
  const showPersistentGraphReference = Boolean(graphReference && !activeStageHasOwnGraphWorkspace);
  const graphReferenceTitle = checkedGraph
    ? (revealCorrectness ? 'Your checked graph' : 'Your graph')
    : 'Graph for this question';
  const graphReferenceDescription = checkedGraph
    ? (revealCorrectness
      ? 'Use the graph you just completed while answering the remaining analysis steps.'
      : 'The points you plotted, to use in the remaining steps. Your graph is graded when you submit.')
    : 'Keep this graph in view while you answer each analysis step.';

  const renderStage = (stage, index, { focused = false } = {}) => {
    const reviewStatus = reviewByStageId.get(stage.id)?.status || 'unanswered';
    const stageReason = reviewByStageId.get(stage.id)?.reason || '';
    // ONE MESSAGE UNDER A RED STEP (FB06). Once Submit has marked a step wrong
    // and the grader says why, that reason is the step's message: the tool's
    // own coaching from its earlier Check (a mapping step's "The arrows do not
    // match the relation…") said the same thing a second time, so it steps
    // aside until the student changes the work and checks again.
    const reasonShown = stageShowsReason(reviewByStageId.get(stage.id));
    const restartedBy = branchRestartedBy({ stage, authoredStages: authoredWorkflow, responses });
    const restartedByIndex = restartedBy ? workflow.findIndex((entry) => entry.id === restartedBy) : -1;
    // A sort marked wrong names its wrong figures (P2-4). Only from a review,
    // which QuestionEngine passes only where outcome feedback is shown, and
    // only for the exact response that was checked ('incorrect', not
    // 'changed').
    const wrongItems = reviewStatus === 'incorrect' && stage.kind === 'figureMatch'
      ? figureMatchWrongItems(stage, responses[stage.id], grading?.[stage.id]?.match)
      : [];
    // A graph stage is rendered exactly as the server rebuilds it: with its
    // finite domain's boundary semantics (so the student marks open/closed
    // endpoints instead of leaving a stopped segment ambiguous) and with the
    // student's own discrete/continuous choice as its mode — both resolved in
    // workflowGraphStage.mjs (effectiveWorkflowGraphStage).
    const graphStage = graphStages.get(stage.id) || null;
    const effectiveStage = graphStage?.stage || stage;
    const input = resolveStageInput({ stage, responses, content });
    const continuityReady = !stage.continuityStageId || hasStageResponse(responses?.[stage.continuityStageId]);
    const waiting = (Boolean(stage.sourceStageId) && !input.ready) || !continuityReady;
    const waitingStageId = !continuityReady ? stage.continuityStageId : stage.sourceStageId;
    // `workflow-stage` in BOTH modes, focus or not. The mobile stylesheet hides
    // the prompt inside a tool workspace, because a single-tool question repeats
    // the question prompt there and the phone layout already shows it above. A
    // composed question's stage prompt is not that repetition — it is the only
    // sentence saying what THIS step wants — so the stylesheet needs a hook to
    // tell the two apart, and a stage with no class at all gave it none.
    const reviewClass = ` workflow-stage--${reviewStatus}`;
    const shellClass = focusMode
      ? `workflow-stage workflow-focus__stage-shell${focused ? ' workflow-focus__stage-shell--active' : ''}${reviewClass}`
      : `workflow-stage${reviewClass}`;
    const stagePanelStyle = reviewStatus === 'incorrect'
      ? { ...panel, border: '2px solid #d93025', background: 'var(--mm-error-subtle)' }
      : reviewStatus === 'changed'
        ? { ...panel, border: '2px solid #f9ab00', background: 'var(--mm-warning-subtle)' }
        : panel;

    // Focus Mode visually shows one stage, so an inactive delegated tool must
    // also be inactive in React. CSS `display:none` only hides pixels; it does
    // not stop effects. Before this guard, answering "discrete/continuous"
    // satisfied the next functionGraph prerequisite and mounted a full
    // InteractiveGraphWorkspace off-screen. Its state-reporting effect then
    // bounced through persisted workflow state and could lock the tab before
    // the student ever pressed Next.
    //
    // Simple controlled stages stay mounted to preserve the historic Focus Mode
    // behavior. Delegated tools own heavier internal lifecycles and all receive
    // a draftKey, so they can safely mount only when their stage is actually
    // active and restore their in-progress work when revisited.
    if (focusMode && !focused && DELEGATES[stage.kind]) {
      return <section key={stage.id} className={shellClass} aria-hidden="true" />;
    }

    if (waiting) {
      const upstream = workflow.find((entry) => entry.id === waitingStageId);
      return (
        <section key={stage.id} className={shellClass} style={focusMode ? undefined : waitingPanel}>
          <div style={focusMode ? waitingPanel : undefined}>
            <h4 style={{ ...stageHeading, color: 'var(--mm-text-muted)' }}>
              Step {index + 1}. {stepName(stage)}
            </h4>
            <p style={{ margin: 0, fontSize: 'calc(13 * var(--mm-px))', lineHeight: 1.55 }}>
              Finish <strong>{getStage(upstream?.kind)?.label || waitingStageId}</strong> first — this step is built
              from what you write there.
            </p>
          </div>
        </section>
      );
    }

    return (
      <section key={stage.id} className={shellClass} style={focusMode ? undefined : stagePanelStyle}>
        {focusMode ? null : <h4 style={stageHeading}>Step {index + 1}. {stepName(stage)}</h4>}
        {showStagePrompt && stage.prompt && <QuestionPrompt variant="plain" style={{ fontSize: 'calc(16 * var(--mm-px))', margin: '0 0 12px' }}>{stage.prompt}</QuestionPrompt>}
        {/* WHY THIS STEP IS RED (student pass 3, wave 7). The grader's own
            reason for this stage ("Check the x-axis unit.", "2 of 5 values do
            not match."), under the step it is about. It exists only in a
            review, which QuestionEngine hands over only where outcome feedback
            is shown, and only for the response that was checked. */}
        {restartedByIndex >= 0 ? (
          <p className="workflow-stage__restarted" data-stage-restarted={stage.id} style={{ margin: '0 0 12px', fontSize: 'calc(14 * var(--mm-px))', lineHeight: 1.45, color: 'var(--mm-text-muted)' }}>
            You changed Step {restartedByIndex + 1} ({stepName(workflow[restartedByIndex])}), so this step starts again, written the way that answer needs.
          </p>
        ) : null}
        {reasonShown ? (
          <p className="workflow-stage__reason" data-stage-reason={stage.id} style={{ margin: '0 0 12px', padding: '8px 12px', borderRadius: 8, background: 'var(--mm-error-bg)', color: 'var(--mm-danger)', fontSize: 'calc(15 * var(--mm-px))', fontWeight: 700, lineHeight: 1.45 }}>
            {stageReason}
          </p>
        ) : null}
        {locked.has(stage.id) ? (
          /* THE LIVE COMPONENT IS NOT RENDERED AT ALL, rather than rendered
             disabled. Several stage components take no `disabled` prop — the
             plotting workspace, the one that most needs locking, is one of them
             — so a disabled flag here would have been a lock that did not lock.
             What the student answered is shown back instead. */
          <div className="workflow-focus__locked-body">
            <p className="workflow-focus__locked-note" role="status">
              This step is closed — a later step showed you the graph. Your answer is kept as you left it.
            </p>
            <p className="workflow-focus__locked-answer">
              {summarizeStageResponse({ ...stage, label: stepSummaryName(stage) }, responses[stage.id])?.text
                || 'Answered.'}
            </p>
          </div>
        ) : (
          <>
            <StageSource input={input} stages={workflow} />
            <StageBody
              stage={effectiveStage}
              input={input}
              content={content}
              value={responses[stage.id]}
              onReport={(value, options) => setResponse(stage.id, (readDelegateResponse[stage.kind] || ((raw) => raw))(value, { stage, input, content }), options)}
              disabled={disabled}
              controlsBranch={branchControllerIds.has(stage.id)}
              openKeypad={stage.id === openKeypadStageId}
              showFigure={
                !stageControlsLaterGraphConstruction(workflow, stage.id)
                && (focusMode ? !showPersistentGraphReference : figureStageIds.has(stage.id))
              }
              draftKey={draftKey ? `${draftKey}:${stage.id}${stage.sourceStageId && ['functionGraph', 'coordinatePlot'].includes(stage.kind) ? `:${dependencyFingerprint(input.value)}` : ''}` : null}
              canonicalSavedAt={canonicalSavedAt}
              revealCorrectness={revealCorrectness}
              keyboardAccess={keyboardAccess}
              onSupportEvidence={onSupportEvidence}
              graphStage={graphStage}
              wrongItems={wrongItems}
              coachingReplaced={reasonShown}
            />
          </>
        )}
      </section>
    );
  };

  const promptAndScenario = (
    <>
      {showPrompt && content?.prompt && (
        <div style={{ ...panel, background: 'var(--mm-surface-tint)', borderColor: 'var(--mm-tint-border)' }}>
          <QuestionPrompt>{content.prompt}</QuestionPrompt>
        </div>
      )}
      {showPrompt && content?.scenario && !question?.suppressScenarioDisplay && content.scenario !== content?.prompt && (
        <div style={{ ...panel, background: 'var(--mm-surface-sunken)' }}>
          <QuestionPrompt variant="plain">{content.scenario}</QuestionPrompt>
        </div>
      )}
    </>
  );

  if (!focusMode) {
    return (
      <div style={{ textAlign: 'left' }}>
        {promptAndScenario}
        {workflow.map((stage, index) => renderStage(stage, index))}
        <p style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))', margin: '4px 2px 0' }}>
          {progress.answered} of {stepsToShow} steps answered. Each step is marked on its own.
        </p>
      </div>
    );
  }

  const canGoPrevious = safeActiveIndex > 0;
  const canGoNext = safeActiveIndex < workflow.length - 1 && safeActiveIndex < furthestReachableIndex;

  const activeFamily = stageFamily(activeStage?.kind);
  const activeReviewStatus = reviewByStageId.get(activeStage?.id)?.status || (activeAnswered ? 'draft' : 'unanswered');
  const activeFollows = reviewByStageId.get(activeStage?.id)?.followsIncorrect || '';
  const activeFollowsIndex = activeFollows ? workflow.findIndex((entry) => entry.id === activeFollows) : -1;
  // Graph steps restored without their verdict, other than the one on screen
  // (that one's workspace is open and is already working it out). Opening a
  // step mounts its workspace, which reports again from the student's own
  // construction; until then the question cannot be submitted. Only steps the
  // navigator would open: one after an unfinished step waits its turn, as any
  // unanswered step does.
  const restoredGraphSteps = stagesAwaitingVerdict(workflow, responses)
    .map((stage) => ({ stage, index: workflow.indexOf(stage) }))
    .filter(({ stage, index }) => stage.id !== activeStage?.id && index <= furthestReachableIndex);
  // Answered steps rather than position, so the rail measures work done, not
  // how far the student has clicked.
  const railPercent = stepsToShow
    ? Math.round((progress.answered / stepsToShow) * 100)
    : 0;

  // Above the work, or — in a short Work View — in the Previous/Next row.
  const stepHeading = (
    <div className="workflow-focus__workspace-heading">
      <div className="workflow-focus__workspace-heading-left">
        <h4>Step {safeActiveIndex + 1}. {stepName(activeStage)}</h4>
        <span className="workflow-focus__family">{stageFamilyLabel(activeStage?.kind)}</span>
        {activeReviewStatus === 'correct' ? <span className="workflow-focus__review-status workflow-focus__review-status--correct">✓ Checked correct</span> : null}
        {activeReviewStatus === 'incorrect' ? <span className="workflow-focus__review-status workflow-focus__review-status--incorrect">! Needs revision</span> : null}
        {activeReviewStatus === 'changed' ? <span className="workflow-focus__review-status workflow-focus__review-status--changed">{reviewByStageId.get(activeStage?.id)?.upstreamChanged ? '↻ An earlier step changed — check again' : '↻ Edited — check again'}</span> : null}
        {activeFollowsIndex >= 0 ? <span className="workflow-focus__review-status workflow-focus__review-status--changed">Follows Step {activeFollowsIndex + 1}, which needs revision</span> : null}
      </div>
      <span className="workflow-focus__counter">{safeActiveIndex + 1} of {stepsToShow}</span>
    </div>
  );

  return (
    <div
      ref={focusRootRef}
      className="workflow-focus"
      data-family={activeFamily}
      data-step-room={stepRoom.flow ? 'flow' : undefined}
      style={stepRoom.planeMax != null ? { '--mm-step-plane-max': `${stepRoom.planeMax}px` } : undefined}
    >
      {promptAndScenario}

      <div
        className="workflow-focus__rail"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={stepsToShow}
        aria-valuenow={progress.answered}
        aria-label={`${progress.answered} of ${stepsToShow} steps answered`}
      >
        <div className="workflow-focus__rail-fill" style={{ width: `${railPercent}%` }} />
      </div>

      <nav className="workflow-focus__navigator" aria-label="Question steps" ref={navigatorRef}>
        {workflow.map((stage, index) => {
          const answered = hasStageResponse(responses[stage.id]);
          const active = index === safeActiveIndex;
          const reachable = index <= furthestReachableIndex;
          const isLocked = locked.has(stage.id);
          const reviewStatus = reviewByStageId.get(stage.id)?.status || (answered ? 'draft' : 'unanswered');
          const reviewAria = reviewStatus === 'correct'
            ? ', checked correct'
            : reviewStatus === 'incorrect'
              ? ', needs revision'
              : reviewStatus === 'changed'
                ? (reviewByStageId.get(stage.id)?.upstreamChanged ? ', an earlier step changed since the last check' : ', edited since last check')
                : reviewByStageId.get(stage.id)?.followsIncorrect
                  ? ', follows a step that needs revision'
                  : answered
                  ? ', answered, not checked'
                  : '';
          const className = [
            'workflow-focus__step',
            active ? 'workflow-focus__step--active' : '',
            reviewStatus ? `workflow-focus__step--${reviewStatus}` : '',
            isLocked ? 'workflow-focus__step--locked' : '',
          ].filter(Boolean).join(' ');
          return (
            <button
              key={stage.id}
              type="button"
              className={className}
              data-family={stageFamily(stage.kind)}
              disabled={!reachable}
              aria-current={active ? 'step' : undefined}
              aria-label={`Step ${index + 1}: ${stepName(stage)}${reviewAria}${isLocked ? ', closed' : ''}`}
              onClick={() => goToStage(index)}
            >
              {reviewStatus === 'correct' ? <span className="workflow-focus__step-icon workflow-focus__step-icon--correct" aria-hidden="true">✓ </span> : null}
              {reviewStatus === 'incorrect' ? <span className="workflow-focus__step-icon workflow-focus__step-icon--incorrect" aria-hidden="true">! </span> : null}
              {reviewStatus === 'changed' ? <span className="workflow-focus__step-icon workflow-focus__step-icon--changed" aria-hidden="true">↻ </span> : null}
              {['draft', 'reviewed'].includes(reviewStatus) ? <span className="workflow-focus__step-icon workflow-focus__step-icon--draft" aria-hidden="true">• </span> : null}
              {index + 1}. {stepName(stage)}
            </button>
          );
        })}
      </nav>

      {incorrectReviewStages.length ? (
        <section className="workflow-focus__review-banner" role="alert" aria-label="Steps that need revision">
          <div>
            <strong>{incorrectReviewStages.length} {incorrectReviewStages.length === 1 ? 'step needs' : 'steps need'} attention.</strong>
            <span> Red steps are the responses to revise. Correct steps stay green; an edited step turns amber until you check again.</span>
          </div>
          <div className="workflow-focus__review-links">
            {incorrectReviewStages.map((entry) => {
              const stage = workflow[entry.index];
              const label = getStage(stage?.kind)?.label || stage?.kind || 'Step';
              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => goToStage(entry.index)}
                  className="workflow-focus__review-link"
                >
                  Step {entry.index + 1}: {label}
                </button>
              );
            })}
          </div>
          {incorrectReviewStages.filter((entry) => followersByStageId.has(entry.id)).map((entry) => {
            const followers = followersByStageId.get(entry.id).map((index) => `Step ${index + 1}`);
            const named = followers.length > 1 ? `${followers.slice(0, -1).join(', ')} and ${followers.at(-1)}` : followers[0];
            return (
              <p key={`follows-${entry.id}`} className="workflow-focus__review-follows" data-follows-stage={entry.id}>
                {named} {followers.length > 1 ? 'follow' : 'follows'} your answer to Step {entry.index + 1}, so {followers.length > 1 ? 'they are' : 'it is'} asked again once Step {entry.index + 1} is right.
              </p>
            );
          })}
        </section>
      ) : null}

      {/* WORK THAT CAME BACK FROM ANOTHER DEVICE, WAITING TO BE OPENED.
          The server copy of a graph step carries no verdict, so the step is
          not an answer until its workspace has been opened here. Saying so,
          with the way there, beats a Submit button that is simply off. */}
      {restoredGraphSteps.length ? (
        <section className="workflow-focus__restored-notice" role="status" aria-label="Work brought back from another device">
          <div>
            <strong>
              {restoredGraphSteps.length === 1
                ? 'Your graph came back from another device.'
                : 'Your graphs came back from another device.'}
            </strong>
            <span>
              {restoredGraphSteps.length === 1
                ? ' Open its step to finish bringing it back, then you can submit.'
                : ' Open each of their steps to finish bringing them back, then you can submit.'}
            </span>
          </div>
          <div className="workflow-focus__review-links">
            {restoredGraphSteps.map(({ stage, index }) => (
              <button
                key={stage.id}
                type="button"
                className="workflow-focus__restored-link"
                onClick={() => goToStage(index)}
              >
                Open Step {index + 1}: {stepName(stage)}
              </button>
            ))}
          </div>
        </section>
      ) : null}

      {/* NOTHING TO SHOW MEANS NOTHING ON SCREEN.
          On the first step this strip was 80-94px of a placeholder explaining
          that work would collect here later — on a phone held sideways, a
          quarter of the screen spent saying the screen is empty, pushing the
          graph the student is about to plot on further down. It earns its space
          from step two onwards, when it actually carries their answers. */}
      {summaryItems.length ? (
      <section className="workflow-focus__summary" aria-label="Model so far">
        <p className="workflow-focus__summary-title">Model so far</p>
        <div className="workflow-focus__summary-items">
          {summaryItems.map((item, index) => {
            const stageIndex = workflow.findIndex((stage) => stage.id === item.stageId);
            return (
              <button
                type="button"
                className="workflow-focus__summary-item workflow-focus__summary-link"
                key={`${item.stageId || item.label}-${index}`}
                disabled={stageIndex < 0}
                onClick={() => {
                  if (stageIndex >= 0) goToStage(stageIndex);
                }}
                aria-label={stageIndex >= 0 ? `Return to ${item.label}` : undefined}
              >
                <strong>{item.label}:</strong>
                {item.kind === 'math' ? <MathDisplay value={item.text} inline /> : <span>{item.text}</span>}
              </button>
            );
          })}
        </div>
      </section>
      ) : null}

      <main className={`workflow-focus__workspace${activeReviewStatus === 'incorrect' ? ' workflow-focus__workspace--incorrect' : activeReviewStatus === 'changed' ? ' workflow-focus__workspace--changed' : ''}`}>
        {headingInFooter ? null : stepHeading}
        <div className={showPersistentGraphReference ? 'workflow-focus__workspace-body workflow-focus__workspace-body--with-graph' : 'workflow-focus__workspace-body'}>
          <div className="workflow-focus__active-stage" key={activeStage?.id || safeActiveIndex}>
            {/* Read aloud reads only the step on screen: the others stay mounted,
                hidden with CSS, and a later step's figure — named by its prompt,
                "Mark the x-intercepts" — could answer this one (figureReadings.js). */}
            {workflow.map((stage, index) => (
              <FigureReadingScope key={stage.id} shown={index === safeActiveIndex}>
                {renderStage(stage, index, { focused: index === safeActiveIndex })}
              </FigureReadingScope>
            ))}
          </div>
          {showPersistentGraphReference && (
            <aside className="workflow-focus__graph-reference" aria-label={graphReferenceTitle}>
              <div className="workflow-focus__graph-reference-title">{graphReferenceTitle}</div>
              <p>{graphReferenceDescription}</p>
              <GraphDisplay graph={graphReference} title={graphReferenceTitle} />
            </aside>
          )}
        </div>
      </main>

      <footer className="workflow-focus__footer">
        {headingInFooter ? stepHeading : null}
        <div className="workflow-focus__footer-group">
          <button
            type="button"
            className="workflow-focus__nav-button"
            disabled={!canGoPrevious}
            onClick={() => goToStage((index) => Math.max(0, index - 1))}
          >
            {/* The words are a label of their own so a short Work View can
                show the arrows alone and keep them as the button's name. */}
            <span aria-hidden="true">←</span> <span className="workflow-focus__nav-label">Previous step</span>
          </button>
          <button
            type="button"
            className="workflow-focus__nav-button workflow-focus__nav-button--primary"
            disabled={!canGoNext}
            onClick={() => goToStage((index) => Math.min(workflow.length - 1, index + 1))}
          >
            <span className="workflow-focus__nav-label">Next step</span> <span aria-hidden="true">→</span>
          </button>
        </div>
        <p className="workflow-focus__progress-text">
          {progress.answered} of {stepsToShow} steps answered{activeAnswered ? ' · current step has a response' : ''}.
        </p>
      </footer>
    </div>
  );
}
