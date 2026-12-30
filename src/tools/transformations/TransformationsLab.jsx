import React, { useCallback, useMemo } from 'react';
import usePersistentToolState from '../shared/usePersistentToolState.js';
import { draftNormalizer, draftShape as s } from '../shared/toolDraftShape.js';
import EnlargeableFigure from '../../components/common/EnlargeableFigure.jsx';
import { figureDismissalKey, shouldOpenFigureEnlarged } from '../../platform/student/figurePresentation.js';
import useMathUndoHistory, { questionUndoResetKey } from '../../platform/workView/useMathUndoHistory.js';
import useViewportWidth from '../../platform/mobile/useViewportWidth.js';
import ToolShell, { Panel, ToolSplit, ResultPill, TaskCard, HintPanel } from '../shared/ToolShell';
import CoordinatePlane from '../shared/CoordinatePlane';
import useToolSubmission from '../shared/useToolSubmission';
import useReportToolWork from '../shared/useReportToolWork.js';
import { useMethodWithheld } from '../shared/ToolRuntimeContext';
import { gradeToolCheck } from '../shared/sharedToolGrading.js';
import transformationsGrader from '../../../functions/shared/serverGrading/tools/transformationsLab.mjs';
import { equalUnitBox, planeFrameStyle } from './labPlaneShape.js';
import { plotTransformFallbackMessage, plotTransformMissMessage } from './plotTransformFeedback.js';
import {
  TRANSFORMATION_FAMILY_LABELS,
  evaluateParentFunction,
  evaluateTransformedFunction,
  resolveTransformationsQuestion,
  studentTransformationSpec,
  transformedSourcePoints,
} from './transformationsMath';
import { SubmitButton, SubmitText, useSubmitActionName } from '../shared/ToolRuntimeContext';
import FocusSafeButton from '../../components/common/FocusSafeButton.jsx';
import { labGuidanceFor, labTaskFor, parameterKeysFor, parameterMissMessage } from './transformationsGuidance.js';
import { START_OVER } from '../../platform/student/studentWords.js';
import GrabTheGraph from './grab/GrabTheGraph.jsx';
import { canGrab } from './grabTheGraphModel.js';

const inputStyle = { width: '100%', padding: 9, marginTop: 5, border: '1px solid var(--mm-tint-border)', borderRadius: 8 };
const buttonStyle = { padding: '11px 18px', background: '#1a73e8', color: '#fff', border: 0, borderRadius: 9, fontWeight: 800, cursor: 'pointer', minHeight: 44 };

// A step that ends with the final button says "{action}", filled with the
// button's name as it reads (D9, wave 7): "Submit" where the press spends a
// try, a secure host's label, or the lab's own "Check …" elsewhere.
const stepsNamingAction = (steps, actionName) => steps.map((step) => step.replace('{action}', actionName));

const pointCoordinates = (point) => (
  Array.isArray(point)
    ? [Number(point[0]), Number(point[1])]
    : [Number(point?.x), Number(point?.y)]
);

/*
 * THE SAME REFERENCE, IN THE TWO PLACES A STUDENT LOOKS FOR IT.
 *
 * Embedded, it is the panel beside the graph. In a narrow Work View there is no
 * room for a column of teaching text next to the workspace — the rule is that
 * the mathematics gets the majority of the viewport — so the panel is dropped
 * by CSS there and the same content is registered as Help instead. It is static
 * text with no state of its own, so rendering it in both places owns nothing
 * twice.
 */
const TransformationBridge = () => (
  <>
    <p style={{ marginTop: 0 }}><strong>Model:</strong> y = a · f(b(x − h)) + k</p>
    <div style={{ padding: '10px 12px', borderRadius: 10, background: 'var(--mm-primary-subtle)', border: '1px solid var(--mm-primary-border)', color: 'var(--mm-primary-text)', fontWeight: 900, marginBottom: 12 }}>
      X&apos;s lie; Y&apos;s tell the truth.
    </div>
    <ul style={{ lineHeight: 1.8, paddingLeft: 20 }}>
      <li><strong>Y / outside:</strong> a acts exactly as written — negative reflects across the x-axis; |a| is the vertical scale.</li>
      <li><strong>X / inside:</strong> b acts oppositely — negative reflects across the y-axis; the horizontal scale is 1/|b|.</li>
      <li><strong>h</strong> shifts horizontally with the opposite-looking sign inside the function.</li>
      <li><strong>k</strong> shifts vertically exactly as written.</li>
      <li>A parent point (x, y) maps to <strong>(x/b + h, ay + k)</strong>.</li>
    </ul>
    <p style={{ color: 'var(--mm-text-muted)', marginBottom: 0 }}>This same bridge works for linear, quadratic, absolute value, cubic, root, exponential, logarithmic, and reciprocal families.</p>
  </>
);

// Where the bridge's mapping rule IS the answer — give a point's image, or move
// each defining point — it is not left open beside the item: it lives only in
// Help, after the item's own hints, which release the same rule one rung at a
// time. A Warm-Up retrieval item showed "(x/b + h, ay + k)" open next to the
// question (walkthrough 2026-10-22, Algebra II Honors DOL #2 WU 2; owner
// decision 2026-10-22). Other modes keep it as a working reference.
export const BRIDGE_IN_HELP_ONLY = Object.freeze(['pointMap', 'plotTransform']);

const parameterFields = (values, setters, keys) => (
  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(92px, 1fr))', gap: 10 }}>
    {keys.map((key, index) => <label key={key}><strong>{key}</strong><input type="number" step="0.5" value={values[index]} onChange={(event) => setters[index](event.target.value)} style={inputStyle} /></label>)}
  </div>
);

// A saved plot is a list of [x, y] points (toolDraftShape.js): an entry that
// is not one (null, a number, a pair with a word in it) is dropped, and the
// other points come back where the student put them.
const normalizePlottedPoints = draftNormalizer(s.list(s.point()));

export default function TransformationsLab({ questionData = {}, onAction }) {
  const viewportWidth = useViewportWidth();
  // The bridge and each mode's first step are the mapping rule the item
  // measures: withheld where the activity withholds hints or verdicts (R-10).
  const methodWithheld = useMethodWithheld();
  const mode = questionData.mode || 'match';
  // The same reading of the question the shared grader marks against: the
  // graph drawn here is, by construction, the graph the server grades.
  const {
    family, targetSpec, investigationSpec, anchor, parentPoint, sourcePoints, graphBounds, showB, startingValues,
  } = resolveTransformationsQuestion(questionData);
  // A line has no vertex to find: its steps and hints say what to read instead.
  // Without a b box they name only a, h and k (P-4, walkthrough 2026-11-06).
  const { steps: MODE_STEPS, hints: HINTS } = labGuidanceFor(family, { showB });
  const modeTask = labTaskFor(mode, { showB });
  // THE POINT MAP WITHOUT THE ANSWER'S GRAPH (CT04, Algebra I M2 T2 L2 PR 10).
  // The point map draws the parent and the transformed graph, the second
  // dashed, so "where does (2, 2) on f(x) land on g(x)?" came down to a point
  // on the dashed line: once x was mapped, y could be read off it instead of
  // worked out. `showTransformedGraph: false` keeps g(x) off the figure, which
  // then shows what the item asks about: f(x) and the point to map.
  const showTransformedGraph = questionData.showTransformedGraph !== false;
  const [a, setA] = usePersistentToolState('a', startingValues.a);
  const [b, setB] = usePersistentToolState('b', startingValues.b);
  const [h, setH] = usePersistentToolState('h', startingValues.h);
  const [k, setK] = usePersistentToolState('k', startingValues.k);
  const [mappedX, setMappedX] = usePersistentToolState('mappedX', '');
  const [mappedY, setMappedY] = usePersistentToolState('mappedY', '');
  const [anchorX, setAnchorX] = usePersistentToolState('anchorX', '');
  const [anchorY, setAnchorY] = usePersistentToolState('anchorY', '');
  const [reflection, setReflection] = usePersistentToolState('reflection', '');
  const [scaleKind, setScaleKind] = usePersistentToolState('scaleKind', '');
  const [scaleFactor, setScaleFactor] = usePersistentToolState('scaleFactor', '');
  const [horizontalReflection, setHorizontalReflection] = usePersistentToolState('horizontalReflection', '');
  const [horizontalScaleKind, setHorizontalScaleKind] = usePersistentToolState('horizontalScaleKind', '');
  const [horizontalScaleFactor, setHorizontalScaleFactor] = usePersistentToolState('horizontalScaleFactor', '');
  const [horizontalDirection, setHorizontalDirection] = usePersistentToolState('horizontalDirection', '');
  const [horizontalDistance, setHorizontalDistance] = usePersistentToolState('horizontalDistance', '');
  const [verticalDirection, setVerticalDirection] = usePersistentToolState('verticalDirection', '');
  const [verticalDistance, setVerticalDistance] = usePersistentToolState('verticalDistance', '');
  const [plottedPoints, setPlottedPoints] = usePersistentToolState('plottedPoints', [], { normalize: normalizePlottedPoints });
  const { feedback, submit, clearFeedback } = useToolSubmission(onAction);

  /*
   * UNIVERSAL UNDO OVER EVERY MODE THIS LAB HAS.
   *
   * The local control this replaces was "Undo point", and it existed in exactly
   * one of the six modes. A student matching parameters, describing a
   * transformation or naming an anchor had no way back at all — and the one
   * mode that did have a button undid a different amount of work from the Undo
   * beside the submit button, which is the confusion Universal Undo exists to
   * end.
   *
   * The snapshot is every field a student can answer with, in every mode. The
   * camera is absent by construction: zoom lives inside CoordinatePlane and
   * never appears here, so Fit and pan cannot enter the history.
   */
  const mathState = useMemo(() => ({
    a, b, h, k,
    mappedX, mappedY,
    anchorX, anchorY,
    reflection, scaleKind, scaleFactor,
    horizontalReflection, horizontalScaleKind, horizontalScaleFactor,
    horizontalDirection, horizontalDistance,
    verticalDirection, verticalDistance,
    plottedPoints,
  }), [a, b, h, k, mappedX, mappedY, anchorX, anchorY, reflection, scaleKind, scaleFactor,
    horizontalReflection, horizontalScaleKind, horizontalScaleFactor, horizontalDirection,
    horizontalDistance, verticalDirection, verticalDistance, plottedPoints]);

  const restoreMathState = useCallback((previous) => {
    if (!previous) return;
    setA(previous.a); setB(previous.b); setH(previous.h); setK(previous.k);
    setMappedX(previous.mappedX); setMappedY(previous.mappedY);
    setAnchorX(previous.anchorX); setAnchorY(previous.anchorY);
    setReflection(previous.reflection); setScaleKind(previous.scaleKind); setScaleFactor(previous.scaleFactor);
    setHorizontalReflection(previous.horizontalReflection);
    setHorizontalScaleKind(previous.horizontalScaleKind);
    setHorizontalScaleFactor(previous.horizontalScaleFactor);
    setHorizontalDirection(previous.horizontalDirection);
    setHorizontalDistance(previous.horizontalDistance);
    setVerticalDirection(previous.verticalDirection);
    setVerticalDistance(previous.verticalDistance);
    setPlottedPoints(Array.isArray(previous.plottedPoints) ? previous.plottedPoints : []);
    clearFeedback();
  }, [clearFeedback]);

  const undoHistory = useMathUndoHistory({
    label: mode === 'plotTransform'
      ? 'Undo the last transformed point you placed'
      : 'Undo the last transformation entry',
    state: mathState,
    onRestore: restoreMathState,
    resetKey: questionUndoResetKey(questionData),
  });

  const studentSpec = useMemo(() => studentTransformationSpec({ family, base: targetSpec.base }, { a, b, h, k }), [family, a, b, h, k, targetSpec.base]);
  // Only its length is shown (how many points to plot); the grader computes
  // its own copy from the question.
  const expectedTransformedPoints = transformedSourcePoints(sourcePoints, investigationSpec);
  const familyLabel = mode === 'plotTransform'
    ? (questionData.sourceLabel || 'General graph')
    : (TRANSFORMATION_FAMILY_LABELS[family] || family);
  const parameterKeys = parameterKeysFor({ showB });
  const parameterValues = showB ? [a, b, h, k] : [a, h, k];
  const parameterSetters = showB ? [setA, setB, setH, setK] : [setA, setH, setK];

  /*
   * THE STUDENT'S WORK, EXACTLY AS THE SHARED GRADER READS IT.
   *
   * Per mode, the raw state of the inputs that mode shows: the parameter
   * boxes (b only when there is a b box), the mapped coordinates, the plotted
   * points in plotting order, the ten descriptions, or the feature's
   * coordinates. A mode this lab does not recognise shows no panel, and its
   * one Check (the Work View action) is the defining-feature check, so its
   * work is the anchor boxes. The verdict comes from the grader the server
   * runs; the same work is reported live so a deadline can finalize it.
   */
  const parameterWork = showB ? { a, b, h, k } : { a, h, k };
  const work = mode === 'match' || mode === 'identify'
    ? parameterWork
    : mode === 'pointMap'
      ? { mappedX, mappedY }
      : mode === 'plotTransform'
        ? { plottedPoints }
        : mode === 'describe'
          ? {
            reflection, scaleKind, scaleFactor,
            horizontalReflection, horizontalScaleKind, horizontalScaleFactor,
            horizontalDirection, horizontalDistance,
            verticalDirection, verticalDistance,
          }
          : { anchorX, anchorY };
  useReportToolWork(work);

  const check = () => {
    const result = gradeToolCheck(transformationsGrader, questionData, work);
    submit({ isCorrect: result.isCorrect, score: result.score }, work, { mode, family, parts: result.parts });
  };

  // `enlargeable={false}`: this lab wraps its WHOLE split in Work View, so a
  // second enlarge button on the plane inside it would open a shell within a
  // shell and leave the parameter fields behind the inner backdrop.
  const planeBox = equalUnitBox(graphBounds);
  const planeFrame = planeBox ? planeFrameStyle(planeBox) : undefined;
  const graph = (functions, points = []) => <div style={planeFrame}><CoordinatePlane {...graphBounds} {...planeBox} functions={functions} points={points} enlargeable={false} /></div>;
  const feedbackParts = Array.isArray(feedback?.metadata?.parts) ? feedback.metadata.parts : [];
  const feedbackPartCorrect = (id) => feedbackParts.some((part) => part.id === id && part.isCorrect);
  const feedbackPartsCorrect = feedbackParts.filter((part) => part.isCorrect).length;
  const feedbackMessage = () => {
    if (feedback.isCorrect) return 'Correct — every transformation feature matches.';
    if (mode === 'pointMap') {
      const xRight = feedbackPartCorrect('mapped-x');
      const yRight = feedbackPartCorrect('mapped-y');
      if (xRight && !yRight) return 'The x-coordinate is right. The y-coordinate is not: a scales the height and k shifts it, so apply both.';
      if (!xRight && yRight) return 'The y-coordinate is right. The x-coordinate is not: only h moves a point horizontally.';
      return `Map the point one coordinate at a time. Start from (${parentPoint[0]}, ${parentPoint[1]}) and apply h to x, then a and k to y.`;
    }
    if (mode === 'plotTransform') {
      // Every image found out of order, or the right graph through the wrong
      // points: say what is right and what is left (plotTransformFeedback.js).
      const correspondence = plotTransformMissMessage({ plotted: feedback.response?.plottedPoints, images: expectedTransformedPoints, spec: investigationSpec, family });
      if (correspondence) return correspondence;
      const expectedCount = Number(feedbackParts.length || expectedTransformedPoints.length || 0);
      return plotTransformFallbackMessage(feedbackPartsCorrect, expectedCount);
    }
    if (mode === 'anchor') {
      if (feedbackPartsCorrect === 1) return `One coordinate of the ${anchor.label} is right. Check the other — h moves it sideways and k moves it up or down.`;
      return `Locate the ${anchor.label} on the graph and count gridlines: across for x first, then up or down for y.`;
    }
    if (mode === 'describe') return 'At least one description is off. Use “x\'s lie, y\'s tell the truth”: a acts directly on y; b acts oppositely/reciprocally on x; h and k give the translations.';
    return parameterMissMessage({ showB });
  };
  const feedbackBlock = feedback ? <div style={{ marginTop: 14 }}><ResultPill ok={feedback.isCorrect} message={feedbackMessage()}>{feedback.isCorrect ? 'Correct' : 'Not yet'}</ResultPill></div> : null;
  const resetFeedback = () => clearFeedback();

  /*
   * ENLARGING HAS TO CARRY THE ACTIVITY, NOT JUST THE GRAPH.
   *
   * Each mode of this lab is answered with something different — parameter
   * fields, a mapped coordinate, plotted points, a set of descriptions — so the
   * capabilities it registers follow the mode rather than describing "a graph".
   * A student who opens Work View on a match question gets the parameters and
   * the Check button with the two curves; on a plotTransform question they get
   * the plotting grid, Undo and Clear.
   */
  const plotTransformIncomplete = !expectedTransformedPoints.length
    || plottedPoints.length !== expectedTransformedPoints.length;
  // Identify starts with empty boxes (resolveTransformationsQuestion): its
  // Check waits until every box holds a number, as the plot waits for its
  // points, so a blank box is never sent as an answer.
  const identifyIncomplete = mode === 'identify'
    && parameterValues.some((value) => String(value ?? '').trim() === '' || !Number.isFinite(Number(value)));
  // One Check for every mode: the shared grader resolves the mode exactly as
  // this chain does (an unrecognised mode is the defining-feature check).
  const primaryAction = mode === 'match'
    ? { id: 'check-transformation', label: 'Check transformation', onAction: check }
    : mode === 'identify'
      ? { id: 'check-parameters', label: 'Check parameters', onAction: check, disabled: identifyIncomplete }
      : mode === 'pointMap'
        ? { id: 'check-mapped-point', label: 'Check mapped point', onAction: check }
        : mode === 'plotTransform'
          ? { id: 'check-graph', label: 'Check graph', onAction: check, disabled: plotTransformIncomplete }
          : mode === 'describe'
            ? { id: 'check-description', label: 'Check description', onAction: check }
            : { id: 'check-anchor', label: 'Check defining feature', onAction: check };
  const clearPlottedPoints = () => { setPlottedPoints([]); resetFeedback(); };
  // What the last step calls the final button, as it reads (D9).
  const finishActionName = useSubmitActionName(primaryAction.label);
  const workspaceCapabilities = {
    undo: undoHistory.capability,
    // Fit View, pan/zoom and point editing are published upward by the plane
    // itself — it owns the camera and the pointer geometry, and a copy declared
    // here would go stale the next time either changes.
    numericControls: mode === 'describe'
      ? { label: 'Transformation descriptions', studentState: true }
      : { label: mode === 'plotTransform' ? 'Plotted point coordinates' : 'Transformation parameters', studentState: true },
    equationInput: ['match', 'identify'].includes(mode)
      ? { label: showB ? 'y = a · f(b(x − h)) + k' : 'y = a · f(x − h) + k', studentState: true }
      : null,
    instruction: methodWithheld ? null : { text: (MODE_STEPS[mode] || MODE_STEPS.match)[0] },
    task: { text: questionData.prompt || questionData.task || modeTask },
    help: methodWithheld ? null : {
      content: (
        <>
          <TransformationBridge />
          <HintPanel hints={HINTS[mode] || HINTS.match} onHintUsed={() => onAction?.('HINT_USED')} />
        </>
      ),
    },
    primaryActions: [primaryAction],
    secondaryActions: mode === 'plotTransform'
      ? [{ id: 'clear-points', label: START_OVER, onAction: clearPlottedPoints, disabled: !plottedPoints.length }]
      : [],
  };

  return <ToolShell title="Transformations Lab" subtitle="Connect parameters, parent points, defining features, and transformed graphs across function families." badge={familyLabel}>
    <TaskCard question={questionData} task={modeTask} steps={stepsNamingAction(MODE_STEPS[mode] || MODE_STEPS.match, finishActionName)} />
    <EnlargeableFigure
        label="Transformation workspace"
        taskText={questionData.prompt || questionData.task || ''}
        style={{ width: '100%' }}
        openEnlarged={shouldOpenFigureEnlarged({ toolId: 'transformations', question: questionData || {}, viewportWidth })}
        dismissKey={figureDismissalKey(questionData || {}, 'transformations')}
        presentationKey={questionData?.questionId ?? questionData?.id ?? questionData?.prompt ?? null}
        capabilities={workspaceCapabilities}
      >
    <ToolSplit>
      {globalThis.__GRAB_THE_GRAPH__ && canGrab(questionData) ? <Panel title={familyLabel + ' transformation'}>
        <GrabTheGraph
          key={questionUndoResetKey(questionData)}
          values={{ a, h, k }}
          setters={{ a: setA, h: setH, k: setK }}
          target={targetSpec}
          bounds={graphBounds}
          onCheck={check}
          buttonStyle={buttonStyle}
          feedback={feedbackBlock}
          hints={HINTS[mode] || HINTS.match}
          onHintUsed={() => onAction?.('HINT_USED')}
        />
      </Panel> : <Panel title={familyLabel + ' transformation'}>
        {mode === 'match' ? <>
          <p style={{ marginTop: 0 }}>Adjust <strong>{parameterKeys.join(', ')}</strong> until your solid blue graph lands exactly on the dashed red target.</p>
          {parameterFields(parameterValues, parameterSetters, parameterKeys)}
          <div style={{ marginTop: 14 }}>{graph([x => evaluateTransformedFunction(studentSpec, x), x => evaluateTransformedFunction(targetSpec, x)])}</div>
          <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginTop: 8, fontSize: 'calc(13 * var(--mm-px))', color: 'var(--mm-text)' }}>
            <span><svg width="26" height="8" style={{ verticalAlign: 'middle', marginRight: 5 }} aria-hidden="true" data-mm-plane-key=""><line x1="0" y1="4" x2="26" y2="4" stroke="#1a73e8" strokeWidth="3" /></svg><strong>Your graph</strong> — solid blue</span>
            <span><svg width="26" height="8" style={{ verticalAlign: 'middle', marginRight: 5 }} aria-hidden="true" data-mm-plane-key=""><line x1="0" y1="4" x2="26" y2="4" stroke="#d93025" strokeWidth="3" strokeDasharray="8 5" /></svg><strong>Target</strong> — dashed red</span>
          </div>
          <button type="button" onClick={check} style={{ ...buttonStyle, marginTop: 12 }}><SubmitText>Check transformation</SubmitText></button>
        </> : null}

        {mode === 'identify' ? <>
          <p>Read the transformed graph and recover its <strong>{parameterKeys.join(', ')}</strong> parameters.</p>
          {graph([x => evaluateTransformedFunction(investigationSpec, x)])}
          <div style={{ marginTop: 14 }}>{parameterFields(parameterValues, parameterSetters, parameterKeys)}</div>
          <SubmitButton type="button" onClick={check} disabled={identifyIncomplete} style={{ ...buttonStyle, marginTop: 12, opacity: identifyIncomplete ? 0.55 : 1 }}><SubmitText>Check parameters</SubmitText></SubmitButton>
          {identifyIncomplete ? <p style={{ marginBottom: 0, color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))' }}>Enter a number in every box to check.</p> : null}
        </> : null}

        {mode === 'pointMap' ? <>
          <p>Map the parent-function point <strong>({parentPoint[0]}, {parentPoint[1]})</strong> through the transformation.</p>
          {graph([x => evaluateParentFunction(family, x, investigationSpec.base), ...(showTransformedGraph ? [x => evaluateTransformedFunction(investigationSpec, x)] : [])], [{ x: parentPoint[0], y: parentPoint[1], label: 'parent' }])}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 12 }}><label>Transformed x<input type="number" value={mappedX} onChange={(event) => { setMappedX(event.target.value); resetFeedback(); }} style={inputStyle} /></label><label>Transformed y<input type="number" value={mappedY} onChange={(event) => { setMappedY(event.target.value); resetFeedback(); }} style={inputStyle} /></label></div>
          <button data-mm-enter-action="submit" type="button" onClick={check} style={{ ...buttonStyle, marginTop: 12 }}><SubmitText>Check mapped point</SubmitText></button>
        </> : null}

        {mode === 'plotTransform' ? <>
          <p style={{ marginTop: 0 }}>Map <strong>S1 → P1, S2 → P2</strong>, and so on. Plot the transformed defining points in source order; the source graph stays visible while you work, its points squares and yours dots.</p>
          <div style={planeFrame}>
          <CoordinatePlane
            {...graphBounds}
            {...planeBox}
            snapStep={questionData.snapStep || 1}
            viewResetKey={questionData?.id ?? questionData?.prompt ?? null}
            onPlot={(point) => {
              if (plottedPoints.length >= expectedTransformedPoints.length) return;
              setPlottedPoints((current) => [...current, point]);
              resetFeedback();
            }}
            // The source points come first in `points`, so anything below that
            // offset is the given shape and is not the student's to drag.
            onMovePoint={(index, point) => {
              const studentIndex = index - sourcePoints.length;
              if (studentIndex < 0) return;
              setPlottedPoints((current) => current.map((existing, i) => (i === studentIndex ? point : existing)));
              resetFeedback();
            }}
            polylines={[
              { points: sourcePoints, stroke: '#5f6b7a', strokeWidth: 3 },
              { points: plottedPoints, stroke: '#1a73e8', strokeWidth: 3 },
            ]}
            // The source's points are squares and the student's dots, as well
            // as S1… and P1… (WCAG 1.4.1): the two graphs are both solid, and
            // their colours were all that told one line from the other.
            points={[
              ...sourcePoints.map((point, index) => {
                const [x, y] = pointCoordinates(point);
                return { x, y, label: `S${index + 1}`, fill: '#5f6b7a', shape: 'square', movable: false };
              }),
              ...plottedPoints.map((point, index) => ({ x: point[0], y: point[1], label: `P${index + 1}` })),
            ]}
            cursorLabel="Transformed point"
            ariaLabel="Source graph and transformed-point plotting grid"
            enlargeable={false}
          />
          </div>
          {/* "Undo point" used to live here. It is gone because Universal Undo
              now covers this lab: the platform control beside Submit takes back
              a placed point, and in every other mode of this tool it takes back
              the parameter or description edit that the local button never
              reached. Start over is not undo — it discards the whole construction
              in one press — so it stays. */}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
            <FocusSafeButton onClick={clearPlottedPoints} enabled={plottedPoints.length > 0} style={{ ...buttonStyle, background: 'var(--mm-surface)', color: 'var(--mm-text-muted)', border: '1px solid var(--mm-border)' }}>{START_OVER}</FocusSafeButton>
            <SubmitButton data-mm-enter-action="submit" type="button" onClick={check} disabled={plotTransformIncomplete} style={{ ...buttonStyle, opacity: plotTransformIncomplete ? 0.55 : 1 }}><SubmitText>Check graph</SubmitText></SubmitButton>
          </div>
          <p style={{ marginBottom: 0, color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))' }}>{plottedPoints.length} of {expectedTransformedPoints.length} defining points plotted.</p>
        </> : null}

        {mode === 'describe' ? <>
          {graph([x => evaluateTransformedFunction(investigationSpec, x)])}
          <p style={{ color: 'var(--mm-text-muted)' }}>Describe what changed from the parent function.</p>
          <label style={{ display: 'block', marginTop: 10 }}>Reflection across the x-axis?<select value={reflection} onChange={(event) => setReflection(event.target.value)} style={inputStyle}><option value="">Choose…</option><option value="yes">Yes</option><option value="no">No</option></select></label>
          <label style={{ display: 'block', marginTop: 10 }}>Vertical scale<select value={scaleKind} onChange={(event) => setScaleKind(event.target.value)} style={inputStyle}><option value="">Choose…</option><option value="stretch">Stretch</option><option value="compression">Compression</option><option value="unchanged">Unchanged</option></select></label>
          <label style={{ display: 'block', marginTop: 10 }}>Vertical scale factor |a|<input type="number" step="0.1" min="0" value={scaleFactor} onChange={(event) => setScaleFactor(event.target.value)} style={inputStyle} placeholder="factor" /></label>
          <label style={{ display: 'block', marginTop: 10 }}>Reflection across the y-axis?<select value={horizontalReflection} onChange={(event) => setHorizontalReflection(event.target.value)} style={inputStyle}><option value="">Choose…</option><option value="yes">Yes</option><option value="no">No</option></select></label>
          <label style={{ display: 'block', marginTop: 10 }}>Horizontal scale<select value={horizontalScaleKind} onChange={(event) => setHorizontalScaleKind(event.target.value)} style={inputStyle}><option value="">Choose…</option><option value="stretch">Stretch</option><option value="compression">Compression</option><option value="unchanged">Unchanged</option></select></label>
          <label style={{ display: 'block', marginTop: 10 }}>Horizontal scale factor 1/|b|<input type="number" step="0.1" min="0" value={horizontalScaleFactor} onChange={(event) => setHorizontalScaleFactor(event.target.value)} style={inputStyle} placeholder="factor" /></label>
          <label style={{ display: 'block', marginTop: 10 }}>Horizontal translation<select value={horizontalDirection} onChange={(event) => setHorizontalDirection(event.target.value)} style={inputStyle}><option value="">Choose…</option><option value="left">Left</option><option value="right">Right</option><option value="none">None</option></select></label>
          <label style={{ display: 'block', marginTop: 10 }}>Horizontal shift (units)<input type="number" step="0.5" min="0" value={horizontalDistance} onChange={(event) => setHorizontalDistance(event.target.value)} style={inputStyle} placeholder="0 if none" /></label>
          <label style={{ display: 'block', marginTop: 10 }}>Vertical translation<select value={verticalDirection} onChange={(event) => setVerticalDirection(event.target.value)} style={inputStyle}><option value="">Choose…</option><option value="up">Up</option><option value="down">Down</option><option value="none">None</option></select></label>
          <label style={{ display: 'block', marginTop: 10 }}>Vertical shift (units)<input type="number" step="0.5" min="0" value={verticalDistance} onChange={(event) => setVerticalDistance(event.target.value)} style={inputStyle} placeholder="0 if none" /></label>
          <button data-mm-enter-action="submit" type="button" onClick={check} style={{ ...buttonStyle, marginTop: 12 }}><SubmitText>Check description</SubmitText></button>
        </> : null}

        {mode === 'anchor' ? <>
          {graph([x => evaluateTransformedFunction(investigationSpec, x)])}
          <p>Identify the transformed <strong>{anchor.label}</strong>{anchor.isOnGraph ? '.' : '. This is structural and is not a point on the rational graph.'}</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}><label>x-coordinate<input type="number" value={anchorX} onChange={(event) => setAnchorX(event.target.value)} style={inputStyle} /></label><label>y-coordinate<input type="number" value={anchorY} onChange={(event) => setAnchorY(event.target.value)} style={inputStyle} /></label></div>
          <button data-mm-enter-action="submit" type="button" onClick={check} style={{ ...buttonStyle, marginTop: 12 }}><SubmitText>Check defining feature</SubmitText></button>
        </> : null}
        {feedbackBlock}
        <HintPanel hints={HINTS[mode] || HINTS.match} onHintUsed={() => onAction?.('HINT_USED')} />
      </Panel>}

      {methodWithheld || BRIDGE_IN_HELP_ONLY.includes(mode) ? null : (
        <div className="mathmaster-work-view-secondary">
          <Panel title="Transformation bridge" collapsible>
            <TransformationBridge />
          </Panel>
        </div>
      )}
    </ToolSplit>
    </EnlargeableFigure>
  </ToolShell>;
}
