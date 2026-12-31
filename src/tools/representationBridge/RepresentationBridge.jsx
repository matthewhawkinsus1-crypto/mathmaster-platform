import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import usePersistentToolState from '../shared/usePersistentToolState.js';
import { draftNormalizer, draftShape as s } from '../shared/toolDraftShape.js';
import ToolShell, { controlStep, Panel, ResultPill, TaskCard } from '../shared/ToolShell';
import useToolSubmission from '../shared/useToolSubmission';
import { useMethodWithheld, useToolRuntimeContext, SubmitText, SubmitButton } from '../shared/ToolRuntimeContext';
import useReportToolWork from '../shared/useReportToolWork.js';
import { gradeToolCheck } from '../shared/sharedToolGrading.js';
import representationBridgeGrader from '../../../functions/shared/serverGrading/tools/representationBridge.mjs';
import useMathUndoHistory, { questionUndoResetKey } from '../../platform/workView/useMathUndoHistory.js';
import CoordinatePlane from '../shared/CoordinatePlane';
import LinearMultipleRepresentationsBoard from './LinearMultipleRepresentationsBoard.jsx';
import { intervalRowOrder, intervalTruth, pairKey } from '../linearTableWorkbench/linearTableWorkbenchMath.js';
import { choiceBankFor, EXPRESSION_MEANING_DIMENSIONS } from '../expressionMeaning/expressionMeaningMath.js';
import { lineFromPoints } from '../graphing2/graphingMath.js';
import { lineReadoutLatex, lineReadoutText } from '../graphing2/lineReadout.js';
import MathDisplay from '../../MathDisplay';
import {
  bridgeMeaningQuestion,
  deriveLinearBridge,
  REPRESENTATION_BRIDGE_HIGHLIGHTS,
  representationBridgeStageCompletion,
  resolveFeedbackTiming,
  resolveGraphBounds,
  resolveRepresentationBridgeStageGate,
  resolveRequiredComparisons,
  resolveRequiredStages,
} from './representationBridgeMath.js';
import { FRACTION_ENTRY_PROPS } from '../../platform/interaction/numberEntry.js';
import { bridgeFeedbackLines } from './bridgeFeedback.js';
import usePhoneWidth from '../../platform/layout/usePhoneWidth.js';
import BridgeStageSteps from './BridgeStageSteps.jsx';
import { BRIDGE_STAGE_STEPS, bridgeFrontierStage, bridgeNextOpenStage, bridgeShownStage, bridgeStageSteps } from './bridgeStageSteps.js';

// 44px: the smallest target a fingertip reliably hits (it was 42).
const button = { minHeight: 44, padding: '9px 13px', borderRadius: 9, border: '1px solid var(--mm-tint-border)', background: 'var(--mm-surface)', fontWeight: 800, cursor: 'pointer' };
const input = { width: '100%', boxSizing: 'border-box', minHeight: 44, padding: 9, border: '1px solid var(--mm-tint-border)', borderRadius: 8, fontSize: 'calc(15 * var(--mm-px))' };
const formatCoord = (value) => (Number.isInteger(value) ? String(value) : String(Math.round(value * 1000) / 1000));

const DIMENSION_LABEL = { unit: 'Unit', contextMeaning: 'Contextual meaning', mathRole: 'Mathematical role' };
const HIGHLIGHT_LABEL = { rate: 'RATE / SLOPE', start: 'START / Y-INTERCEPT', zero: 'ZERO / X-INTERCEPT' };
const MEANING_ROWS = ['rate', 'yIntercept', 'zero'];

/*
 * WHAT A SAVED BRIDGE MAY RESTORE (toolDraftShape.js). A recorded interval is
 * { i, j, dx, dy, rate } between two of the table's rows, a graph point
 * [x, y], a meaning a map of typed choices per row, and a stage's last check a
 * boolean. An interval that is not one (null) threw on every load (the list
 * names both rows); it is dropped, as is anything else that is not its shape,
 * and the rest comes back as the student left it.
 */
const bridgeRowIndex = (rowCount) => s.number({ integer: true, min: 0, max: Math.max(0, rowCount - 1) });
const bridgeEvidence = (rowCount) => s.list(s.record({
  i: s.required(bridgeRowIndex(rowCount)),
  j: s.required(bridgeRowIndex(rowCount)),
  dx: s.text(),
  dy: s.text(),
  rate: s.text(),
}));
const normalizeBridgeGraphPoints = draftNormalizer(s.list(s.point()));
const normalizeMeaningAssignments = draftNormalizer(s.map(s.map(s.text())));
const normalizeStageChecks = draftNormalizer(s.map(s.boolean()));

const emptyState = {
  tableEvidence: [], studentSlope: '', rateConclusion: '',
  generalM: '', generalB: '', generalEquation: '',
  factoredA: '', factoredC: '', factoredEquation: '',
  graphPoints: [], meaningAssignments: {}, stageChecks: {},
  stagingDx: '', stagingDy: '', stagingRate: '',
};

// A highlight may only emphasize WHERE a concept lives, or the student's OWN
// value once they have legitimately produced it — never the hidden true
// value. `revealed` says, per concept, whether the student's own work for it
// is already individually correct.
const highlightBorder = (active, matches) => (active && matches ? '3px solid #b06000' : undefined);
const highlightBackground = (active, matches) => (active && matches ? 'var(--mm-warning-subtle)' : undefined);

// A DISPATCHER, AND NOTHING ELSE. Each mode is its own component so the hooks
// below run in the same order on every render: an early return in front of
// them is a "rendered fewer hooks" crash the moment one mounted tool receives a
// question in the other mode.
export default function RepresentationBridge({ questionData = {}, onAction }) {
  if (questionData.mode === 'linearMultipleRepresentations') {
    return <LinearMultipleRepresentationsBoard questionData={questionData} onAction={onAction} />;
  }
  return <ClassicRepresentationBridge questionData={questionData} onAction={onAction} />;
}

function ClassicRepresentationBridge({ questionData = {}, onAction }) {
  const derived = useMemo(() => deriveLinearBridge(questionData), [questionData]);
  const requiredStages = useMemo(() => resolveRequiredStages(questionData), [questionData]);
  const feedbackTiming = resolveFeedbackTiming(questionData);
  // False on a DOL, quiz or test (and under secure grading): there a stage
  // check may say only whether the stage is finished. See the stage gate.
  const { showImmediateFeedback } = useToolRuntimeContext();
  const requiredComparisons = resolveRequiredComparisons(questionData, derived.rows.length);
  const graphBounds = useMemo(() => resolveGraphBounds(questionData, derived), [questionData, derived]);
  const meaningQuestion = useMemo(() => ({
    ...bridgeMeaningQuestion(questionData),
    questionId: questionData.questionId || questionData.id || 'representationBridge',
  }), [questionData]);
  const context = questionData.context || {};

  const [tableEvidence, setTableEvidence] = usePersistentToolState('tableEvidence', [], { normalize: draftNormalizer(bridgeEvidence(derived.rows.length)) });
  const [studentSlope, setStudentSlope] = usePersistentToolState('studentSlope', '');
  const [rateConclusion, setRateConclusion] = usePersistentToolState('rateConclusion', '');
  const [generalM, setGeneralM] = usePersistentToolState('generalM', '');
  const [generalB, setGeneralB] = usePersistentToolState('generalB', '');
  const [generalEquation, setGeneralEquation] = usePersistentToolState('generalEquation', '');
  const [factoredA, setFactoredA] = usePersistentToolState('factoredA', '');
  const [factoredC, setFactoredC] = usePersistentToolState('factoredC', '');
  const [factoredEquation, setFactoredEquation] = usePersistentToolState('factoredEquation', '');
  const [graphPoints, setGraphPoints] = usePersistentToolState('graphPoints', [], { normalize: normalizeBridgeGraphPoints });
  const [meaningAssignments, setMeaningAssignments] = usePersistentToolState('meaningAssignments', {}, { normalize: normalizeMeaningAssignments });
  const [stageChecks, setStageChecks] = usePersistentToolState('stageChecks', {}, { normalize: normalizeStageChecks });
  const [stagingDx, setStagingDx] = usePersistentToolState('stagingDx', '');
  const [stagingDy, setStagingDy] = usePersistentToolState('stagingDy', '');
  const [stagingRate, setStagingRate] = usePersistentToolState('stagingRate', '');

  // UI emphasis only — never mathematical answer state, so none of this
  // participates in the draft/undo history (see toolStatePersistence.js).
  const [selectedRows, setSelectedRows] = useState([]);
  // On an exit ticket, quiz or test before release the method is withheld
  // (R-10). The highlight buttons are part of it (student pass 3, W6-4):
  // RATE / SLOPE lights m and a together and ZERO / X-INTERCEPT lights c,
  // which says "a is the rate, c is the zero" without a word. There no
  // highlight is offered or drawn.
  // The same goes for the field names a screen reader says ("Zero c",
  // "y-intercept b"): on an assessment they are "c" and "b" (review S1).
  const methodWithheld = useMethodWithheld();
  const [activeHighlight, setActiveHighlight] = useState(null);
  // A phone draws one stage at a time (bridgeStageSteps.js). A highlight shows
  // one idea in every panel at once, which a single panel cannot do, so a
  // phone has no highlight buttons.
  const phone = usePhoneWidth();
  const shownHighlight = methodWithheld || phone ? null : activeHighlight;
  const [activeMeaningRow, setActiveMeaningRow] = useState(MEANING_ROWS[0]);
  const [notice, setNotice] = useState('');

  const { feedback, submit, clearFeedback } = useToolSubmission(onAction);

  // The student's work, exactly as the shared grader reads it
  // (functions/shared/serverGrading/declarations/representationBridge/linear.mjs).
  // Stage checks, selected rows and the staging boxes are not work.
  const work = useMemo(() => ({
    tableEvidence,
    studentSlope,
    rateConclusion,
    generalForm: { m: generalM, b: generalB, equation: generalEquation },
    factoredForm: { a: factoredA, c: factoredC, equation: factoredEquation },
    graphConstruction: { points: graphPoints },
    meaningAssignments,
  }), [tableEvidence, studentSlope, rateConclusion, generalM, generalB, generalEquation, factoredA, factoredC, factoredEquation, graphPoints, meaningAssignments]);
  useReportToolWork(work);

  // The SAME shared grader Submit and the server use, called on the current
  // draft through the same bytes, so "guided"/"checkpoint" panels show real
  // feedback before Submit — never a second, looser approximation of
  // correctness. `liveResult.parts` is each stage's verdict by part id.
  const liveGrade = useMemo(() => gradeToolCheck(representationBridgeGrader, questionData, work), [questionData, work]);
  const liveResult = useMemo(() => ({
    parts: Object.fromEntries(liveGrade.parts.map((part) => [part.id, part.isCorrect === true])),
  }), [liveGrade]);
  // Whether each stage is FINISHED — every entry made — never whether it is
  // right. It is all a stage check may report where outcomes are withheld.
  const stageCompletion = useMemo(() => representationBridgeStageCompletion(questionData, work), [questionData, work]);

  // EVERY PLACE THIS TOOL COULD REVEAL CORRECTNESS BEFORE SUBMIT, DECIDED ONCE:
  // the stage checks and their results, the stage locks, Submit's readiness and
  // the highlights. Where the activity shows outcomes at once, this is the
  // guided/checkpoint behaviour practice always had; where it withholds them,
  // no stage ever answers "right or wrong" (resolveRepresentationBridgeStageGate).
  const stageGate = resolveRepresentationBridgeStageGate({
    feedbackTiming,
    showImmediateFeedback,
    requiredStages,
    stageChecks,
    parts: liveResult.parts,
    completion: stageCompletion,
    submissionFeedbackShown: Boolean(feedback),
  });

  // What is safe to reveal through a highlight: the student's own value for a
  // concept, once their work for it is independently correct. Never the
  // hidden target — a wrong or empty value never gets "corrected" by a
  // highlight either, it just is not shown yet. And because showing it only
  // once it is right is itself a verdict, never where outcomes are withheld.
  const stageRevealAllowed = stageGate.revealAllowed;
  const revealed = {
    rate: stageRevealAllowed('rateEvidence') && liveResult.parts.rateEvidence === true,
    start: stageRevealAllowed('generalForm') && liveResult.parts.generalForm === true,
    zero: stageRevealAllowed('factoredForm') && liveResult.parts.factoredForm === true,
  };

  // Staging Δx/Δy/rate values are draft-backed (they survive navigation and
  // refresh) but deliberately excluded from the undo snapshot, the same way
  // LinearTableWorkbench excludes them: they are typing-in-progress toward a
  // not-yet-recorded interval, not committed mathematical evidence, so every
  // keystroke there must not push an undo entry.
  const mathematicalState = useMemo(() => ({
    tableEvidence, studentSlope, rateConclusion, generalM, generalB, generalEquation,
    factoredA, factoredC, factoredEquation, graphPoints, meaningAssignments, stageChecks,
  }), [tableEvidence, studentSlope, rateConclusion, generalM, generalB, generalEquation, factoredA, factoredC, factoredEquation, graphPoints, meaningAssignments, stageChecks]);

  const applyState = (next) => {
    const value = next || emptyState;
    setTableEvidence(value.tableEvidence || []);
    setStudentSlope(value.studentSlope || '');
    setRateConclusion(value.rateConclusion || '');
    setGeneralM(value.generalM || '');
    setGeneralB(value.generalB || '');
    setGeneralEquation(value.generalEquation || '');
    setFactoredA(value.factoredA || '');
    setFactoredC(value.factoredC || '');
    setFactoredEquation(value.factoredEquation || '');
    setGraphPoints(value.graphPoints || []);
    setMeaningAssignments(value.meaningAssignments || {});
    setStageChecks(value.stageChecks || {});
  };

  // ONE UNDO: the work bar's Undo walks this history; the tool keeps only its
  // Start over (owner decision 2026-10-23, R-14 in student-ux-platform-pass).
  useMathUndoHistory({
    label: 'Undo the last Representation Bridge change',
    state: mathematicalState,
    resetKey: questionUndoResetKey(questionData),
    onRestore: (restored) => {
      applyState(restored);
      setNotice('');
      clearFeedback();
    },
  });

  const startOver = () => {
    applyState(emptyState);
    setSelectedRows([]);
    setStagingDx('');
    setStagingDy('');
    setStagingRate('');
    setNotice('Workspace cleared.');
    clearFeedback();
    setChosenStage(bridgeFrontierStage({ requiredStages }));
  };

  // --- Stage 1: table / rate evidence -------------------------------------
  const toggleRow = (index) => {
    clearFeedback();
    setSelectedRows((current) => {
      if (current.includes(index)) return current.filter((entry) => entry !== index);
      const next = [...current, index];
      return next.length > 2 ? next.slice(next.length - 2) : next;
    });
  };
  // Smaller x first, whichever row was tapped first: the order the grader reads.
  const [rowI, rowJ] = selectedRows.length === 2 ? intervalRowOrder(derived.rows, selectedRows) : [null, null];
  const truth = rowI != null && rowJ != null ? intervalTruth(derived.rows[rowI], derived.rows[rowJ]) : null;
  const currentPairKey = rowI != null && rowJ != null ? pairKey(rowI, rowJ) : null;
  const alreadyRecorded = currentPairKey != null && tableEvidence.some((entry) => pairKey(entry.i, entry.j) === currentPairKey);

  const recordInterval = () => {
    if (!truth || alreadyRecorded) return;
    setTableEvidence((current) => [...current, { i: rowI, j: rowJ, dx: stagingDx, dy: stagingDy, rate: stagingRate }]);
    setStagingDx(''); setStagingDy(''); setStagingRate('');
    setSelectedRows([]);
    clearFeedback();
  };
  const removeEvidence = (index) => {
    setTableEvidence((current) => current.filter((_, entryIndex) => entryIndex !== index));
    clearFeedback();
  };
  const distinctPairCount = new Set(tableEvidence.map((entry) => pairKey(entry.i, entry.j))).size;
  const readyToConclude = distinctPairCount >= requiredComparisons;

  // --- Stage 4: graph ------------------------------------------------------
  const graphRequiredPoints = 2;
  const studentGraphLine = useMemo(() => (graphPoints.length >= 2 ? lineFromPoints(graphPoints[0], graphPoints[1]) : null), [graphPoints]);
  const plotPoint = (point) => {
    clearFeedback();
    setGraphPoints((current) => (current.length >= graphRequiredPoints ? [point] : [...current, point]));
  };
  const moveGraphPoint = (index, point) => {
    clearFeedback();
    setGraphPoints((current) => current.map((existing, i) => (i === index ? point : existing)));
  };

  // --- Stage 5: meaning ------------------------------------------------------
  const assignMeaning = (rowId, dimension, value) => {
    clearFeedback();
    setMeaningAssignments((current) => ({ ...current, [rowId]: { ...current[rowId], [dimension]: value } }));
  };
  const meaningRowLabel = {
    rate: `m = ${studentSlope || generalM || '?'}`,
    yIntercept: `b = ${generalB || '?'}`,
    zero: `c = ${factoredC || '?'}`,
  };
  const meaningComplete = MEANING_ROWS.every((rowId) => {
    const given = meaningAssignments[rowId] || {};
    return EXPRESSION_MEANING_DIMENSIONS.every((dimension) => String(given[dimension] || '').trim());
  });

  // --- Checkpoint gating ------------------------------------------------------
  // A press records the stage's verdict where outcomes are shown, and only
  // whether it is finished where they are withheld (stageGate.recordCheck).
  const checkStage = (stage) => {
    const recorded = stageGate.recordCheck(stage);
    setStageChecks((current) => ({ ...current, [stage]: recorded }));
    // The result beside the button says the rest; this line only ever repeats
    // a verdict, so it exists only where verdicts do.
    setNotice(stageGate.verdictsShown && !recorded ? 'That stage needs another look — nothing here has been auto-corrected.' : '');
    // ON A PHONE A STAGE CHECKED CORRECT HANDS OVER TO THE NEXT ONE. Only a
    // verdict moves the student on: where outcomes are withheld, moving on
    // would say the stage was right, so there they press Next themselves.
    // This stage was open, so every required stage before it has passed, and
    // with this one passed too the next is open.
    if (phone && stageGate.verdictsShown && recorded && !stageGate.stageBlocked(stage)) {
      const next = bridgeNextOpenStage(stage);
      if (next) {
        setNotice(`${BRIDGE_STAGE_STEPS.find((step) => step.id === stage).name} correct.`);
        showStage(next);
      }
    }
  };
  // Locked only behind a verdict: in checkpoint timing with outcomes shown, a
  // stage opens once every earlier required stage passes its check. Where
  // outcomes are withheld nothing is ever locked, since a lock that lifts only
  // when the stage before is right would itself be the verdict.
  const stageBlocked = (stage) => stageGate.stageBlocked(stage);
  // A checkpoint remains valid only while the current draft still passes it.
  // If a student edits earlier work after checking it, downstream stages lock
  // again and final Submit cannot rely on a stale green check. Where outcomes
  // are withheld, Submit waits only for every required stage to be finished.
  const readyToSubmit = stageGate.readyToSubmit;

  // --- One stage at a time (a phone) -----------------------------------------
  // Which stage a phone draws is what the student is looking at, never work:
  // it is not in the draft, the undo history or the response. A stage is
  // "done" for the row of steps when its check passed, where a check is a
  // verdict; where it is not (outcomes withheld, or no stage checks at all),
  // when every entry in it has been made, and the step says "filled in".
  const checksAreVerdicts = stageGate.verdictsShown && feedbackTiming !== 'submitOnly';
  const stageDone = (stage) => (checksAreVerdicts ? stageGate.checkReport(stage)?.passed === true : stageCompletion[stage] === true);
  // Where the student starts is where their saved work stops. After that the
  // stage changes only when they choose one, pass a check or start over, or
  // when the one they were on locks again: never because a field was filled in.
  const [chosenStage, setChosenStage] = useState(() => bridgeFrontierStage({ requiredStages, stageDone, stageBlocked }));
  const shownStage = bridgeShownStage({ chosenStage, requiredStages, stageDone, stageBlocked });
  const stageSteps = bridgeStageSteps({ shownStage, stageDone, stageBlocked, doneWord: checksAreVerdicts ? 'correct' : 'filled in' });
  const stageHeadingId = useId();
  const stageHeadingRef = useRef(null);
  const focusStageHeading = useRef(false);
  const showStage = (stage) => {
    if (stage !== shownStage) focusStageHeading.current = true;
    setChosenStage(stage);
  };
  // Focus follows the stage the student asked for, once it is drawn. Focusing
  // brings the heading into view if it is not; nothing else is scrolled, and
  // nothing is animated, so there is no motion to reduce.
  useEffect(() => {
    if (!focusStageHeading.current) return;
    focusStageHeading.current = false;
    stageHeadingRef.current?.focus();
  });

  // The result beside each "Check this stage": its verdict where outcomes are
  // shown; otherwise only whether the stage is finished — never a colour or a
  // word that says right or wrong.
  const stageCheckResult = (stage, correctLabel) => {
    const report = stageGate.checkReport(stage);
    if (!report) return null;
    if (report.kind === 'verdict') {
      return <ResultPill stageCheck ok={report.passed}>{report.passed ? correctLabel : 'Needs another look'}</ResultPill>;
    }
    return (
      <span
        role="status"
        data-stage-completion={report.complete ? 'complete' : 'incomplete'}
        style={{
          display: 'inline-flex', alignItems: 'center', borderRadius: 999, padding: '7px 11px', fontWeight: 800,
          border: '1px solid var(--mm-info-border, var(--mm-primary-border))', background: 'var(--mm-info-bg, var(--mm-primary-soft))', color: 'var(--mm-info-text, var(--mm-primary-text))',
        }}
      >
        {report.complete ? 'Stage complete — it is graded when you submit.' : 'Not finished yet — fill in every part of this stage.'}
      </span>
    );
  };

  const check = () => {
    const result = gradeToolCheck(representationBridgeGrader, questionData, work);
    submit({ isCorrect: result.isCorrect, score: result.score }, work, { mode: 'linear', requiredStages, parts: result.parts });
  };

  const highlightControls = (
    <div role="group" aria-label="Highlight a connection across every panel" style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
      {REPRESENTATION_BRIDGE_HIGHLIGHTS.map((concept) => (
        <button
          key={concept}
          type="button"
          onClick={() => setActiveHighlight((current) => (current === concept ? null : concept))}
          aria-pressed={shownHighlight === concept}
          style={{ ...button, minHeight: 44, background: shownHighlight === concept ? '#b06000' : 'var(--mm-surface)', color: shownHighlight === concept ? '#fff' : 'var(--mm-text-strong)' }}
        >
          {HIGHLIGHT_LABEL[concept]}
        </button>
      ))}
    </div>
  );

  // The preferred panel width is 360px, but the track must still be allowed to
  // fit a narrower Work View surface. A hard 360px minimum made the grid wider
  // than a 360px Android viewport after the shell insets, clipping controls in
  // both panel rows instead of stacking them within the available width.
  const gridTwoColumn = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(360px, 100%), 1fr))', gap: 16, marginTop: 16 };

  // --- The five stages, each written once ------------------------------------
  // A wide screen lays them out side by side, as it always has, a locked stage
  // faded under what it waits for. A phone draws only the stage in hand, under
  // the row of steps (bridgeStageSteps.js). Both draw the SAME body, so a
  // stage's fields, names and check cannot differ between the two.
  const rateEvidenceBody = (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: 8, marginBottom: 12 }}>
        {derived.rows.map((row, index) => {
          const selected = selectedRows.includes(index);
          const startMatch = shownHighlight === 'start' && revealed.start && Math.abs(row.x) < 1e-9;
          const zeroMatch = shownHighlight === 'zero' && revealed.zero && Math.abs(row.y) < 1e-9;
          return (
            <button
              key={index}
              type="button"
              onClick={() => toggleRow(index)}
              aria-pressed={selected}
              aria-label={`Row ${index + 1}: x equals ${formatCoord(row.x)}, y equals ${formatCoord(row.y)}`}
              style={{
                ...button, minHeight: 54,
                border: selected ? '3px solid #1a73e8' : highlightBorder(true, startMatch || zeroMatch) || '1px solid var(--mm-tint-border)',
                background: selected ? 'var(--mm-primary-subtle)' : highlightBackground(true, startMatch || zeroMatch) || 'var(--mm-surface)',
              }}
            >
              <div style={{ fontSize: 'calc(11 * var(--mm-px))', color: 'var(--mm-text-muted)', fontWeight: 700 }}>Row {index + 1}</div>
              <div>({formatCoord(row.x)}, {formatCoord(row.y)})</div>
            </button>
          );
        })}
      </div>

      {truth ? (
        <div style={{ border: '1px solid var(--mm-tint-border)', borderRadius: 10, padding: 12, marginBottom: 12 }}>
          <div style={{ fontWeight: 800, marginBottom: 8 }}>Interval: Row {rowI + 1} → Row {rowJ + 1}</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: 10 }}>
            <label>
              <span style={{ fontWeight: 800, fontSize: 'calc(13 * var(--mm-px))' }}>Δx</span>
              <input style={input} {...FRACTION_ENTRY_PROPS} value={stagingDx} onChange={(event) => { setStagingDx(event.target.value); clearFeedback(); }} aria-label="Change in x for this interval" />
            </label>
            <label>
              <span style={{ fontWeight: 800, fontSize: 'calc(13 * var(--mm-px))' }}>Δy</span>
              <input style={input} {...FRACTION_ENTRY_PROPS} value={stagingDy} onChange={(event) => { setStagingDy(event.target.value); clearFeedback(); }} aria-label="Change in y for this interval" />
            </label>
            <label>
              <span style={{ fontWeight: 800, fontSize: 'calc(13 * var(--mm-px))' }}>Δy/Δx</span>
              <input style={input} {...FRACTION_ENTRY_PROPS} value={stagingRate} onChange={(event) => { setStagingRate(event.target.value); clearFeedback(); }} aria-label="Rate of change for this interval" />
            </label>
          </div>
          <button type="button" onClick={recordInterval} disabled={alreadyRecorded} style={{ ...button, marginTop: 10, background: alreadyRecorded ? 'var(--mm-surface-control)' : '#1a73e8', color: alreadyRecorded ? 'var(--mm-text-muted)' : '#fff', border: 0 }}>
            {alreadyRecorded ? 'Already recorded' : 'Record this interval'}
          </button>
        </div>
      ) : (
        // What to do with the rows, in one line. How to pick one by keyboard is
        // in the task card's steps, which stay on every activity (AX32).
        <p style={{ color: 'var(--mm-text-muted)', margin: '0 0 12px' }}>{selectedRows.length === 1 ? `Row ${selectedRows[0] + 1} selected. Pick a second row.` : 'Pick two rows to compare.'}</p>
      )}

      <div style={{ marginBottom: 12 }}>
        <div style={{ fontWeight: 800, fontSize: 'calc(13 * var(--mm-px))', marginBottom: 6 }}>Recorded intervals ({tableEvidence.length}, need {requiredComparisons})</div>
        {tableEvidence.length ? (
          <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'grid', gap: 6 }}>
            {tableEvidence.map((entry, index) => {
              const rateMatch = shownHighlight === 'rate';
              return (
                <li key={`${entry.i}-${entry.j}`} style={{
                  display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', border: '1px solid var(--mm-tint-border)', borderRadius: 8, padding: '7px 9px',
                  borderColor: highlightBorder(true, rateMatch) ? '#b06000' : undefined,
                  background: highlightBackground(true, rateMatch),
                }}>
                  <span style={{ fontWeight: 800 }}>Row {entry.i + 1} → Row {entry.j + 1}</span>
                  <span>Δx = {entry.dx || '—'}</span>
                  <span>Δy = {entry.dy || '—'}</span>
                  <span>rate = {entry.rate || '—'}</span>
                  <button type="button" onClick={() => removeEvidence(index)} aria-label={`Remove interval between row ${entry.i + 1} and row ${entry.j + 1}`} style={{ ...button, marginLeft: 'auto', minWidth: 44, padding: '4px 9px' }}>×</button>
                </li>
              );
            })}
          </ul>
        ) : null}
      </div>

      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 10 }}>
        {['constant', 'not constant'].map((option) => (
          <button
            key={option}
            type="button"
            disabled={!readyToConclude}
            onClick={() => { setRateConclusion(option); clearFeedback(); }}
            aria-pressed={rateConclusion === option}
            style={{ ...button, background: rateConclusion === option ? '#1a73e8' : 'var(--mm-surface)', color: rateConclusion === option ? '#fff' : 'var(--mm-text-strong)', opacity: readyToConclude ? 1 : 0.5 }}
          >
            {option === 'constant' ? 'The rate is constant' : 'The rate is not constant'}
          </button>
        ))}
      </div>
      {!readyToConclude ? <p style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))' }}>Record {requiredComparisons - distinctPairCount} more interval(s) before concluding.</p> : null}

      <label style={{ display: 'block', maxWidth: 220 }}>
        <span style={{ fontWeight: 800, fontSize: 'calc(13 * var(--mm-px))', color: highlightBorder(true, shownHighlight === 'rate') ? 'var(--mm-warning-text)' : undefined }}>m (your slope)</span>
        <input style={{ ...input, border: highlightBorder(true, shownHighlight === 'rate') || input.border }} {...FRACTION_ENTRY_PROPS} value={studentSlope} onChange={(event) => { setStudentSlope(event.target.value); clearFeedback(); }} aria-label="Your slope m" />
      </label>

      {feedbackTiming !== 'submitOnly' ? (
        <div style={{ marginTop: 12 }}>
          <button data-mm-enter-action="card" type="button" onClick={() => checkStage('rateEvidence')} disabled={!requiredStages.includes('rateEvidence')} style={{ ...button }}>Check this stage</button>
          {stageCheckResult('rateEvidence', 'Rate evidence correct')}
        </div>
      ) : null}
    </>
  );

  // A stage waiting on the one before it shows its fields and its Check faded, as they are disabled; the
  // stage's name, what it waits for and what it asks stay at full strength. Faded with them, at 70%, the
  // notice read 3.5:1 and the instructions 3.1:1 (axe, the Math Tools Lab's scenes, student-keyboard-ci).
  // (A phone never draws a waiting stage at all, so there nothing is faded.)
  const generalFormBody = (
    <>
      <p style={{ fontSize: 'calc(13 * var(--mm-px))', color: 'var(--mm-text-muted)', margin: '0 0 8px' }}>Your slope from the table: <strong>{studentSlope || '—'}</strong></p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))', gap: 10, opacity: stageBlocked('generalForm') ? 0.7 : 1 }}>
        <label>
          <span style={{ fontWeight: 800, fontSize: 'calc(13 * var(--mm-px))', color: highlightBorder(true, shownHighlight === 'rate') ? 'var(--mm-warning-text)' : undefined }}>m</span>
          <input style={{ ...input, border: highlightBorder(true, shownHighlight === 'rate') || input.border }} {...FRACTION_ENTRY_PROPS} value={generalM} disabled={stageBlocked('generalForm')} onChange={(event) => { setGeneralM(event.target.value); clearFeedback(); }} aria-label="Slope m in general form" />
        </label>
        <label>
          <span style={{ fontWeight: 800, fontSize: 'calc(13 * var(--mm-px))', color: highlightBorder(true, shownHighlight === 'start') ? 'var(--mm-warning-text)' : undefined }}>b {revealed.start && shownHighlight === 'start' ? `(= ${generalB})` : ''}</span>
          <input style={{ ...input, border: highlightBorder(true, shownHighlight === 'start') || input.border }} {...FRACTION_ENTRY_PROPS} value={generalB} disabled={stageBlocked('generalForm')} onChange={(event) => { setGeneralB(event.target.value); clearFeedback(); }} aria-label={methodWithheld ? 'b in general form' : 'y-intercept b in general form'} />
        </label>
        <label style={{ gridColumn: '1 / -1' }}>
          <span style={{ fontWeight: 800, fontSize: 'calc(13 * var(--mm-px))' }}>Equation</span>
          <input style={input} value={generalEquation} disabled={stageBlocked('generalForm')} onChange={(event) => { setGeneralEquation(event.target.value); clearFeedback(); }} placeholder="y = mx + b" aria-label="Equation in general/slope-intercept form" />
        </label>
      </div>
      {feedbackTiming !== 'submitOnly' ? (
        <div style={{ marginTop: 10, opacity: stageBlocked('generalForm') ? 0.7 : 1 }}>
          <button data-mm-enter-action="card" type="button" onClick={() => checkStage('generalForm')} disabled={!requiredStages.includes('generalForm') || stageBlocked('generalForm')} style={{ ...button }}>Check this stage</button>
          {stageCheckResult('generalForm', 'General form correct')}
        </div>
      ) : null}
    </>
  );

  const factoredFormBody = (
    <>
      <p style={{ fontSize: 'calc(13 * var(--mm-px))', color: 'var(--mm-text-muted)', margin: '0 0 8px' }}>{methodWithheld
        // Which number is a and which is c is the method (W4-1's round-2 note).
        ? 'Rewrite your own general-form equation as y = a(x − c).'
        : 'Rewrite your own general-form equation: a is the rate, c is the zero/x-intercept.'}</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(100px, 1fr))', gap: 10, opacity: stageBlocked('factoredForm') ? 0.7 : 1 }}>
        <label>
          <span style={{ fontWeight: 800, fontSize: 'calc(13 * var(--mm-px))', color: highlightBorder(true, shownHighlight === 'rate') ? 'var(--mm-warning-text)' : undefined }}>a</span>
          <input style={{ ...input, border: highlightBorder(true, shownHighlight === 'rate') || input.border }} {...FRACTION_ENTRY_PROPS} value={factoredA} disabled={stageBlocked('factoredForm')} onChange={(event) => { setFactoredA(event.target.value); clearFeedback(); }} aria-label="Coefficient a in factored form" />
        </label>
        <label>
          <span style={{ fontWeight: 800, fontSize: 'calc(13 * var(--mm-px))', color: highlightBorder(true, shownHighlight === 'zero') ? 'var(--mm-warning-text)' : undefined }}>c {revealed.zero && shownHighlight === 'zero' ? `(= ${factoredC})` : ''}</span>
          <input style={{ ...input, border: highlightBorder(true, shownHighlight === 'zero') || input.border }} {...FRACTION_ENTRY_PROPS} value={factoredC} disabled={stageBlocked('factoredForm')} onChange={(event) => { setFactoredC(event.target.value); clearFeedback(); }} aria-label={methodWithheld ? 'c in factored form' : 'Zero c in factored form'} />
        </label>
        <label style={{ gridColumn: '1 / -1' }}>
          <span style={{ fontWeight: 800, fontSize: 'calc(13 * var(--mm-px))' }}>Equation</span>
          <input style={input} value={factoredEquation} disabled={stageBlocked('factoredForm')} onChange={(event) => { setFactoredEquation(event.target.value); clearFeedback(); }} placeholder="y = a(x - c)" aria-label="Equation in factored linear form" />
        </label>
      </div>
      {feedbackTiming !== 'submitOnly' ? (
        <div style={{ marginTop: 10, opacity: stageBlocked('factoredForm') ? 0.7 : 1 }}>
          <button data-mm-enter-action="card" type="button" onClick={() => checkStage('factoredForm')} disabled={!requiredStages.includes('factoredForm') || stageBlocked('factoredForm')} style={{ ...button }}>Check this stage</button>
          {stageCheckResult('factoredForm', 'Factored form correct')}
        </div>
      ) : null}
    </>
  );

  const graphBody = (
    <>
      <p style={{ fontSize: 'calc(13 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>{methodWithheld
        // How to find the points is the method (W4-1's round-2 note); that
        // the x-intercept is one of them is what the graph stage grades
        // (graphQuestionFor: requiredAnchor 'xIntercept'), so it is said as
        // the requirement, the way Graphing2's anchor note is (review S2/N2).
        ? 'This question requires the x-intercept as one of your points, and a second point on your line.'
        : 'Plot the x-intercept from your factored form, then a second point using the slope.'} {shownHighlight === 'zero' ? 'Highlighted: the x-intercept is where the line crosses the x-axis.' : ''} {shownHighlight === 'start' ? 'Highlighted: the y-intercept is where the line crosses the y-axis.' : ''}</p>
      <CoordinatePlane
        {...graphBounds}
        onPlot={stageBlocked('graph') ? undefined : plotPoint}
        onMovePoint={stageBlocked('graph') ? undefined : moveGraphPoint}
        viewResetKey={questionData?.id ?? questionData?.prompt ?? null}
        snapStep={Number.isInteger(derived.m) && Number.isInteger(derived.zero) ? 1 : 0.5}
        points={graphPoints.map((point, index) => ({ x: point[0], y: point[1], label: `P${index + 1}`, fill: '#1a73e8' }))}
        lines={studentGraphLine?.kind === 'slopeIntercept' ? [{ m: studentGraphLine.m, b: studentGraphLine.b, stroke: '#1a73e8' }] : []}
        cursorLabel="Plot"
        ariaLabel="Coordinate plane for the graph representation"
        enlargeable={false}
      />
      {/* Written as a teacher would, the way Graphing writes it (TOOL-7):
          y = (2/3)x + 2, never y = 0.66666667x + 2 or y = 1x + 0. */}
      <p data-line-readout={studentGraphLine ? lineReadoutText(studentGraphLine) : ''} style={{ margin: '8px 0 0', color: 'var(--mm-text)', fontWeight: 700 }}>Your line: {studentGraphLine ? <MathDisplay value={lineReadoutLatex(studentGraphLine)} format="latex" inline /> : 'Plot two different points'}</p>
      {feedbackTiming !== 'submitOnly' ? (
        <div style={{ marginTop: 10 }}>
          <button data-mm-enter-action="card" type="button" onClick={() => checkStage('graph')} disabled={!requiredStages.includes('graph') || stageBlocked('graph')} style={{ ...button }}>Check this stage</button>
          {stageCheckResult('graph', 'Graph correct')}
        </div>
      ) : null}
    </>
  );

  const meaningBody = (
    <>
      {/* What the three buttons and the three groups are for, in one line. */}
      <p style={{ fontSize: 'calc(13 * var(--mm-px))', color: 'var(--mm-text-muted)', margin: '0 0 8px' }}>For each of m, b and c, choose all three.</p>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        {MEANING_ROWS.map((rowId) => {
          const given = meaningAssignments[rowId] || {};
          const complete = EXPRESSION_MEANING_DIMENSIONS.every((dimension) => String(given[dimension] || '').trim());
          const highlightKey = rowId === 'rate' ? 'rate' : rowId === 'yIntercept' ? 'start' : 'zero';
          return (
            <button
              key={rowId}
              type="button"
              onClick={() => setActiveMeaningRow(rowId)}
              disabled={stageBlocked('meaning')}
              aria-pressed={activeMeaningRow === rowId}
              aria-label={`Edit the meaning of ${meaningRowLabel[rowId]}`}
              style={{
                ...button, minHeight: 44,
                border: activeMeaningRow === rowId ? '3px solid #1a73e8' : highlightBorder(true, shownHighlight === highlightKey) || '1px solid var(--mm-tint-border)',
                background: complete ? 'var(--mm-success-bg)' : (highlightBackground(true, shownHighlight === highlightKey) || 'var(--mm-surface)'),
              }}
            >
              {meaningRowLabel[rowId]}
            </button>
          );
        })}
      </div>
      {EXPRESSION_MEANING_DIMENSIONS.map((dimension) => {
        const bank = choiceBankFor(meaningQuestion, dimension);
        const currentValue = meaningAssignments[activeMeaningRow]?.[dimension] || '';
        return (
          <div key={dimension} style={{ marginBottom: 12 }}>
            <div style={{ fontWeight: 800, fontSize: 'calc(13 * var(--mm-px))', marginBottom: 6 }}>{DIMENSION_LABEL[dimension]}</div>
            <div role="group" aria-label={DIMENSION_LABEL[dimension]} style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {bank.map((option) => {
                const selected = currentValue === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => assignMeaning(activeMeaningRow, dimension, option)}
                    disabled={stageBlocked('meaning')}
                    aria-pressed={selected}
                    style={{ ...button, minHeight: 44, background: selected ? '#1a73e8' : 'var(--mm-surface)', color: selected ? '#fff' : 'var(--mm-text-strong)' }}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
      {feedbackTiming !== 'submitOnly' ? (
        <div style={{ marginTop: 10 }}>
          <button data-mm-enter-action="card" type="button" onClick={() => checkStage('meaning')} disabled={!requiredStages.includes('meaning') || !meaningComplete || stageBlocked('meaning')} style={{ ...button }}>Check this stage</button>
          {stageCheckResult('meaning', 'Meaning connections correct')}
        </div>
      ) : null}
    </>
  );

  const stageBodies = { rateEvidence: rateEvidenceBody, generalForm: generalFormBody, factoredForm: factoredFormBody, graph: graphBody, meaning: meaningBody };
  const shownStep = stageSteps.find((step) => step.current) || stageSteps[0];
  const nextStep = stageSteps.find((step) => step.id === bridgeNextOpenStage(shownStep.id, { stageBlocked }));
  const waitsFor = (stage, earlier) => (stageBlocked(stage) ? <p style={{ color: 'var(--mm-warning-text)', fontSize: 'calc(13 * var(--mm-px))' }}>Check the {earlier} stage first.</p> : null);

  return (
    <ToolShell
      title="Representation Bridge"
      subtitle="One linear relationship, five connected views: the table, the rate of change, general and factored equations, the graph, and what every part means."
      badge="Connected linear representations"
    >
      {/* One list, each step marked (student pass 3, W6-4). The two control
          steps say how the table is worked and that the panels open in
          order, and stay on an exit ticket, quiz or test (without them
          nothing says rows are picked in pairs, by tap, click or Tab and
          Enter: AX32). The plain strings are the
          method: how m, b and c are found, what to plot, what to connect. The
          note is about the highlight buttons, which are method too, and goes
          with them (so a phone, which has none, has no note). */}
      <TaskCard
        question={questionData}
        task="Build the same linear relationship across every representation, then check that they all agree."
        steps={[
          controlStep('Table: select two rows to form an interval (click or tap, or Tab to a row and press Enter), enter Δx, Δy and the rate, and record it. Record more than one.'),
          'Work out each value yourself, then conclude whether the rate is constant and state m.',
          controlStep('Then fill in each panel below in order: the equations, the graph, and what the parts mean.'),
          'General form: write y = mx + b using the b you determine yourself.',
          'Factored form: rewrite your equation as y = a(x − c).',
          'Graph: plot the x-intercept from your factored form, then a second point using the slope.',
          'Meaning: connect m, b, and c to their units, contextual meanings, and mathematical roles.',
        ]}
        note={phone ? null : 'Use the highlight buttons below to see how one concept — rate, start, or zero — shows up in every panel at once.'}
      />

      {methodWithheld || phone ? null : highlightControls}

      <Panel title={phone ? null : 'Context'}>
        <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '6px 14px' }}>
          {context.inputLabel ? (<><dt style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))' }}>Input</dt><dd style={{ margin: 0 }}>{context.inputLabel}{context.inputUnit ? ` (${context.inputUnit})` : ''}</dd></>) : null}
          {context.outputLabel ? (<><dt style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))' }}>Output</dt><dd style={{ margin: 0 }}>{context.outputLabel}{context.outputUnit ? ` (${context.outputUnit})` : ''}</dd></>) : null}
        </dl>
      </Panel>

      {phone ? (
        // ONE STAGE. The heading takes focus when the stage changes (it is not a
        // Tab stop), so a keyboard or screen-reader student lands on the new
        // stage's name with its first control next, and nothing is scrolled
        // that focus itself does not bring into view.
        <div data-bridge-layout="phone" style={{ marginTop: 16 }}>
          <BridgeStageSteps steps={stageSteps} onSelect={showStage} />
          <section className="mathmaster-tool-panel" data-bridge-stage={shownStep.id} aria-labelledby={stageHeadingId} style={{ border: '1px solid var(--mm-tint-border)', borderRadius: 14, padding: 16, background: 'var(--mm-surface)' }}>
            <h3 ref={stageHeadingRef} id={stageHeadingId} tabIndex={-1} style={{ margin: '0 0 12px', fontSize: 'calc(16 * var(--mm-px))', color: 'var(--mm-text)' }}>{shownStep.title}</h3>
            {stageBodies[shownStep.id]}
            {nextStep ? (
              <div style={{ marginTop: 12 }}>
                <button type="button" data-bridge-next="" onClick={() => showStage(nextStep.id)} style={{ ...button }}>Next: {nextStep.name}</button>
              </div>
            ) : null}
          </section>
        </div>
      ) : (
        <div data-bridge-layout="wide">
          <div style={gridTwoColumn}>
            <Panel title={`Table & rate of change (${derived.rows.length} rows)`}>
              {rateEvidenceBody}
            </Panel>

            <Panel title="Equations">
              <div style={{ border: '1px solid var(--mm-tint-border)', borderRadius: 10, padding: 12, marginBottom: 12 }}>
                <div style={{ fontWeight: 800, marginBottom: 8 }}>General form: y = mx + b</div>
                {waitsFor('generalForm', 'table/rate')}
                {generalFormBody}
              </div>

              <div style={{ border: '1px solid var(--mm-tint-border)', borderRadius: 10, padding: 12 }}>
                <div style={{ fontWeight: 800, marginBottom: 8 }}>Factored linear form: y = a(x − c)</div>
                {waitsFor('factoredForm', 'general form')}
                {factoredFormBody}
              </div>
            </Panel>
          </div>

          <div style={gridTwoColumn}>
            <Panel title="Graph">
              {waitsFor('graph', 'factored form')}
              {graphBody}
            </Panel>

            <Panel title="What the parts mean">
              {waitsFor('meaning', 'graph')}
              {meaningBody}
            </Panel>
          </div>
        </div>
      )}

      <div style={{ marginTop: 18, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <button type="button" onClick={startOver} style={{ ...button }}>Start over</button>
        <SubmitButton
          className="representation-bridge-submit"
          data-primary-answer-action="true"
          type="button"
          onClick={check}
          disabled={!readyToSubmit}
          style={{ ...button, background: readyToSubmit ? '#1a73e8' : '#dadce0', color: readyToSubmit ? '#fff' : 'var(--mm-text-muted)', border: 0 }}
        >
          <SubmitText>Check the bridge</SubmitText>
        </SubmitButton>
        {feedback ? <ResultPill ok={feedback.isCorrect}>{feedback.isCorrect ? 'Every representation agrees' : 'Some representations need another look'}</ResultPill> : null}
      </div>
      {feedbackTiming === 'checkpoint' && !readyToSubmit ? (
        <p style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))' }}>
          {phone
            // "Above" is not where a phone's other stages are.
            ? (stageGate.verdictsShown ? 'Check every required step before submitting.' : 'Finish every required step before submitting.')
            : (stageGate.verdictsShown
              ? 'Check every required stage above before submitting the whole bridge.'
              : 'Finish every required stage above before submitting the whole bridge.')}
        </p>
      ) : null}
      {notice ? <p role="status" style={{ color: 'var(--mm-text-muted)' }}>{notice}</p> : null}
      {feedback && !feedback.isCorrect ? (
        <ul style={{ color: 'var(--mm-text-muted)', lineHeight: 1.55 }}>
          {bridgeFeedbackLines(feedback.metadata?.parts).map(({ id, text }) => <li key={id}>{text}</li>)}
        </ul>
      ) : null}
    </ToolShell>
  );
}
