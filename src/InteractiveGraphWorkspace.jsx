import { useEffect, useMemo, useRef, useState } from 'react';
import { selfCheckCostSentence } from './platform/supports/hints/hintCopy.js';
import { zoomedWindow } from './graphWorkspaceViewport.js';
import { clientPointToViewBox, viewBoxRenderScale } from './utils/responsiveCoordinates.js';
import { revealInNearestScroller } from './platform/workView/workViewReveal.js';
import { majorTicks } from './platform/graph/graphScaleService.js';
import { graphWorkspaceReading } from './platform/language/graphWorkspaceDescription.js';
import { PublishFigureReading, describedContent, describedIn, useFigureWords } from './platform/language/figureReadings.js';
import { namedIn } from './platform/language/figureNames.js';
import MathDisplay from './MathDisplay';
import MathInput from './MathInput';
import MathText from './components/common/MathText.jsx';
import { toPlainMath } from './components/common/mathSegments.js';
import EnlargeableFigure from './components/common/EnlargeableFigure.jsx';
import QuestionPrompt from './QuestionPrompt';
import PathQuestionStimulus from './components/student/PathQuestionStimulus.jsx';
import { FUNCTION_GRAPH_LABELS, evaluateGraphFunction, formatGraphEquationLatex } from './functionGraphUtils';
import { describeAnswerFormat } from './platform/interaction/answerFormatHints.js';
import { figureDismissalKey, shouldOpenFigureEnlarged } from './platform/student/figurePresentation.js';
import { checkPlottedPoints, summarizeSelfCheck } from './platform/student/graphSelfCheck.js';
import { analysisKeypadProfile } from '../functions/shared/pathToolContracts.mjs';
import useUndoHistory from './useUndoHistory';
import useLocalDraftState from './useLocalDraftState';
import { draftNormalizer, draftShape } from './tools/shared/toolDraftShape.js';
import useMobileInteractionMode from './platform/mobile/useMobileInteractionMode.js';
import {
  MAGNETIC_POINT_SNAP_PIXELS,
  findMagneticSnapTarget,
  normalizeMagneticSnapTargets,
  positiveStep,
  snapValue,
} from './graphInteractionPrecision';
import {
  buildSmoothGraphPath,
  gradePointPlacements,
  placementsMatchTasks,
  taskStatesX,
  withStatedTaskX,
} from './interactiveGraphEngine';
import {
  GRAPH_WORKSPACE_VIEWBOX,
  SKETCH_LIMITS,
  analysisPartResponse,
  boundSketchStrokes,
  constructionSketchMatches,
  constructionSketchThroughOwnPoints,
  gradeAnalysisPart,
  graphWorkspaceModelFor,
  graphWorkspaceWorkFromState,
  inverseSketchMatches,
  inverseSketchThroughOwnPoints,
} from '../functions/shared/toolMath/graphWorkspace/graphWorkspaceModel.mjs';
import graphWorkspaceGrader from '../functions/shared/serverGrading/tools/graphWorkspace.mjs';
import { gradeToolCheck } from './tools/shared/sharedToolGrading.js';
import { answerStateFromSharedGrading } from './platform/grading/sharedAnswerState.js';
import { typedCoordinate, typedEntryEnterAction } from './graphTypedCoordinate.js';
import { connectPointsStrokes, constructionBranchSplitX, constructionPointsToConnect, inversePointsToConnect } from './graphConnectPoints.js';
import { KEYBOARD_ACCESS_SUPPORT_ID, connectPointsOffered, connectPointsProvidedByPlan } from './platform/graph/connectPointsPolicy.js';
import { STUDENT_MARK_COLOR } from './platform/graph/studentMarkColor.js';
import { placeCurveLabels } from './platform/graph/curveLabels.js';
import { useCurveLabelPlacer } from './platform/graph/curveLabelPlacer.js';
import { useCoveredByOpener } from './platform/graph/useCoveredByOpener.js';
import { useDrawnUnit } from './platform/graph/useDrawnUnit.js';
import FocusSafeButton from './components/common/FocusSafeButton.jsx';
import { START_OVER } from './platform/student/studentWords.js';

// Matched to CoordinatePlane's zoom buttons so the two planes a student meets
// in one assignment do not have different-looking controls for the same act.
const ZOOM_BUTTON = {
  minWidth: 44,
  minHeight: 44,
  padding: '9px 14px',
  border: '1px solid var(--mm-tint-border)',
  borderRadius: '8px',
  background: 'var(--mm-surface)',
  color: 'var(--mm-primary-text)',
  fontWeight: 'bold',
  fontSize: 'calc(18 * var(--mm-px))',
  lineHeight: 1,
};

// The drawing's own coordinate system. Shared with the grader, because the
// freehand-sketch check runs in these units on both sides.
const WIDTH = GRAPH_WORKSPACE_VIEWBOX.width;
const HEIGHT = GRAPH_WORKSPACE_VIEWBOX.height;
const PADDING = GRAPH_WORKSPACE_VIEWBOX.padding;
const POINT_GUIDE_COLOR = '#00a6a6';
const MARKER_SNAP_PIXELS = 82;

/*
 * TICKS COME FROM THE SHARED SCALE SERVICE NOW.
 *
 * This file used to run its own loop with a readability ceiling of 200 — the
 * same loop GraphDisplay and CoordinatePlane each kept a copy of, and the same
 * ceiling, which is not a readability limit at all: 200 numbers along one axis
 * of a 760px plane is a grey band. The shared service caps major labels at 12
 * and rounds the step to a countable 1/2/5, so a blueprint window of
 * -1e9..1e9 produces a readable axis instead of a frozen tab, and all three
 * renderers now answer the same question the same way.
 *
 * The authored step is still offered and still honoured when it is legible;
 * `majorTicks` only overrides it when keeping it would exceed the cap.
 */
const buildTicks = (minimum, maximum, step) => majorTicks(minimum, maximum, step);

const pointLabel = ([x, y]) => `(${x}, ${y})`;
const taskPlacementLabel = (placement) => placement === 'undefined' ? 'Undefined' : Array.isArray(placement) ? pointLabel(placement) : 'Not placed';
const markerLabels = { arrow: 'Arrow', open: 'Open Circle', closed: 'Closed Circle' };
// Said for the arrow-key cursor and the typed entry alike, so it names neither.
const CHOOSE_A_POINT_FIRST = 'Choose which point you are placing first.';
// How the plane is worked without a pointer, for the end of a placement hint (AX32). The
// point cards and the end markers are buttons (Enter selects one) and the plane is a tab
// stop: its arrow keys move a crosshair and its Enter places the selected point or marker
// there (tests/browser/graphKeyboardRoute.mjs). The plane's own sentence, "From the
// keyboard, focus the grid and use the arrow keys and Enter", with the selecting first.
const POINT_CARD_KEYS = 'From the keyboard, select a point card, then focus the plane and use the arrow keys and Enter.';
const MARKER_KEYS = 'From the keyboard, select a marker, then focus the plane and use the arrow keys and Enter.';
const markerExplanations = { arrow: 'Function continues', open: 'Endpoint excluded', closed: 'Endpoint included' };
const markerSymbols = { arrow: '➤', open: '○', closed: '●' };
const markerValue = (placement) => typeof placement === 'string' ? placement : placement?.marker || '';
const markerPoint = (placement) => Array.isArray(placement?.point) ? placement.point : null;

/*
 * f AND f⁻¹, NAMED ON THE PLANE (WCAG 1.4.1). Building the inverse, the curve
 * and its inverse are both solid (blue and purple, a student's strokes light
 * blue and light purple): their colours were all that told them apart, and a
 * contrast theme draws both in its text colour. Each is named beside itself
 * (platform/graph/curveLabels.js): nearer to it than to the other or to y = x,
 * clear of every point and its name, a graph end and the axes' numbers. The
 * names are in the inks this paper writes its labels in (the points' blue,
 * y = x's purple: 7.8:1 and 8.0:1 on it), on a plate of the paper: Canvas and the
 * text colour under a contrast theme. `original` and `inverse` are each the
 * curve's runs of viewBox points, as drawn. `place` places them: the board's
 * own placer, which places them again only when what they are placed among
 * changes, never for a pointer move (curveLabelPlacer.js).
 */
const CURVE_NAME_SIZE = 14;
export const inverseCurveNames = ({ naming, original, inverse, mirror, axes, dots, avoid, hidden = [], unit = 0, place = placeCurveLabels }) => {
  if (!naming) return [];
  const curves = [
    { label: 'f', ink: '#174ea6', paths: original },
    { label: 'f⁻¹', ink: '#6f2da8', paths: inverse },
    ...(mirror ? [{ label: '', paths: [mirror] }] : []),
    ...axes.map((axis) => ({ label: '', paths: [axis] })),
  ];
  const spots = place({
    curves, dots, avoid, hidden, bounds: { left: PADDING, right: WIDTH - PADDING, top: PADDING, bottom: HEIGHT - PADDING }, textSize: CURVE_NAME_SIZE, gap: 6, unit,
  });
  return curves.map((curve, index) => (spots[index] ? { label: curve.label, ink: curve.ink, spot: spots[index] } : null)).filter(Boolean);
};

// `held`: the marker being dragged or placed (Highlight under a contrast theme).
function EndpointMarker({ type, x, y, angle = 0, color = '#1a73e8', opacity = 1, scale = 1, held = false }) {
  if (!type) return null;
  if (type === 'open' || type === 'closed') {
    const planePart = type === 'closed' ? (held ? 'held' : 'closed') : (held ? 'held-open' : 'open');
    return <circle cx={x} cy={y} r={9 * scale} fill={type === 'closed' ? color : 'rgba(255,255,255,0.72)'} stroke={color} strokeWidth={4 * scale} opacity={opacity} data-mm-plane-part={planePart} />;
  }
  const planePart = held ? 'held' : 'closed';
  return <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`} opacity={opacity} data-mm-plane-part={planePart}><polygon points="14,0 -6,-9 -6,9" fill={color} data-mm-plane-part={planePart} /></g>;
}

/*
 * What a drag image is drawn in under a Windows contrast theme: the theme's
 * Highlight, what is held, as the plane draws a held point. A canvas is pixels
 * the page paints itself, which forced colours never repaint, so it asks the
 * page for the system colour. Null without a contrast theme: the drag images
 * are drawn as they always were.
 */
const forcedHeldColour = () => {
  if (typeof window === 'undefined' || !window.matchMedia?.('(forced-colors: active)').matches) return null;
  const probe = document.createElement('span');
  probe.style.color = 'Highlight';
  document.body.appendChild(probe);
  const colour = getComputedStyle(probe).color;
  probe.remove();
  return colour;
};

const makePointDragImage = () => {
  const canvas = document.createElement('canvas');
  canvas.width = 44;
  canvas.height = 44;
  const context = canvas.getContext('2d');
  const held = forcedHeldColour();
  // The halo is a translucent glow, which the plane leaves out under a contrast theme too.
  if (!held) {
    context.fillStyle = 'rgba(0,166,166,0.28)';
    context.beginPath();
    context.arc(22, 22, 17, 0, Math.PI * 2);
    context.fill();
  }
  context.fillStyle = held || POINT_GUIDE_COLOR;
  context.beginPath();
  context.arc(22, 22, 8, 0, Math.PI * 2);
  context.fill();
  return canvas;
};

const makeMarkerDragImage = (type) => {
  const canvas = document.createElement('canvas');
  canvas.width = 52;
  canvas.height = 52;
  const context = canvas.getContext('2d');
  const held = forcedHeldColour();
  context.globalAlpha = held ? 1 : 0.62;
  context.strokeStyle = held || '#1a73e8';
  context.fillStyle = held || '#1a73e8';
  context.lineWidth = 4;
  if (type === 'arrow') {
    context.beginPath();
    context.moveTo(42, 26);
    context.lineTo(15, 10);
    context.lineTo(15, 42);
    context.closePath();
    context.fill();
  } else {
    context.beginPath();
    context.arc(26, 26, 12, 0, Math.PI * 2);
    if (type === 'closed') context.fill();
    else context.stroke();
  }
  return canvas;
};

// The analysis requests are resolved by normalizeAnalysisRequests in
// functions/shared/toolMath/graphWorkspace/graphWorkspaceModel.mjs — moved there
// so the shared grader derives the same parts and accepted answers this
// workspace shows.

const stageButtonStyle = (active, disabled = false) => ({
  border: active ? '2px solid #1a73e8' : '1px solid var(--mm-tint-border)',
  background: active ? 'var(--mm-primary-soft)' : 'var(--mm-surface)',
  color: active ? 'var(--mm-primary-text)' : 'var(--mm-text-muted)',
  borderRadius: '999px',
  padding: '8px 14px',
  fontWeight: 'bold',
  opacity: disabled ? 0.45 : 1,
  cursor: disabled ? 'not-allowed' : 'pointer',
});

// A hint at the shape of the answer, not the name of a data field. The old
// code printed `part.notation` straight into the box, so a student saw the
// word "interval" where an example belongs.
//
// The keypad decision itself lives in the contract (analysisKeypadProfile) —
// it is the same question the `kind` answers, and keeping it there is what
// lets it be tested without a browser.
const analysisAnswerFormatFor = (part) => {
  const declared = String(part?.answerFormat || part?.notation || '').trim();
  const normalized = declared.toLowerCase().replace(/[^a-z0-9]+/g, '');
  if (['orderedpair', 'coordinate', 'coordinates', 'point'].includes(normalized)) return 'orderedPair';
  if (declared) return declared;

  // Existing secure Path questions predate answerFormat metadata. Their
  // student-visible label is still enough to distinguish a point/coordinate
  // value from a scalar without exposing the answer.
  const language = `${part?.label || ''} ${part?.prompt || ''}`.toLowerCase();
  if (part?.kind === 'value' && /\b(ordered\s*pair|coordinate|inverse\s*point|point)\b/.test(language)) {
    return 'orderedPair';
  }
  return '';
};

/**
 * What shape this analysis field accepts, and how to say it.
 *
 * THE EXAMPLE USED TO BE THE PART THAT GOT CUT OFF. The placeholder read
 * "for example x ≥ 2" inside a field in a 220px rail, so what a student saw was
 * the words "for example" and nothing after them — the prefix survived and the
 * example, the only informative part, was clipped away.
 *
 * The sentence and the example now live above the field, where they wrap, and
 * the placeholder keeps only the short form. The wording itself comes from
 * answerFormatHints, the same source the multi-answer fields use, so the two
 * surfaces cannot drift into describing the same format differently.
 */
const analysisAnswerShape = (part) => describeAnswerFormat({
  // The legacy inference above still decides the FORMAT; this only decides how
  // to describe it. Older Path questions carry no answerFormat at all.
  answerFormat: analysisAnswerFormatFor(part) || analysisKeypadProfile(part),
});

/*
 * WHAT A SAVED GRAPH MAY HOLD (checkedQuestionDraft.js). The stage, and the
 * construction and analysis the workspace keeps in its drafts: points are
 * [x, y] pairs, a sketch is a list of strokes of such points, a camera is the
 * four edges of the window it was drawn in, a typed answer is what was typed.
 * A card is placed at a point, or, where its value is not real ("Undefined 1"
 * on a square root or a logarithm), as the word 'undefined' (placeTask): that
 * placement was dropped as not a point, so a reload took it away. Every route
 * to a point (a click, a drag, the keyboard, the typed x and y) stores numbers.
 * A point, stroke, marker or answer that is not one is dropped; a collection
 * the workspace reads on every render opens empty in its place (the task's
 * chosen x values: the question's own), and the rest of the work comes back.
 */
const STAGE_DRAFT = draftNormalizer(draftShape.oneOf(['construct', 'analysis']));
const sketchStrokesDraft = draftShape.list(draftShape.list(draftShape.point()), { or: [] });
const sketchCameraDraft = draftShape.nullable(draftShape.record(
  Object.fromEntries(['xMin', 'xMax', 'yMin', 'yMax'].map((edge) => [edge, draftShape.required(draftShape.number())])),
));
const TYPED = draftShape.nullable(draftShape.cell());
const FLAG = draftShape.nullable(draftShape.boolean());
const PLACEMENT = draftShape.either(draftShape.point(), draftShape.oneOf(['undefined']));
const constructionDraft = (chosenXValues) => draftNormalizer(draftShape.record({
  placements: draftShape.required(draftShape.map(PLACEMENT, { or: {} })),
  chosenXValues: draftShape.required(draftShape.map(TYPED, { or: chosenXValues })),
  pointsValidated: FLAG,
  strokes: draftShape.required(sketchStrokesDraft),
  sketchView: sketchCameraDraft,
  snapped: FLAG,
  // A marker is its symbol and where it was dropped; an older draft's is the
  // symbol alone (markerValue / markerPoint above read both).
  markerPlacements: draftShape.required(draftShape.map(
    draftShape.either(draftShape.text(), draftShape.record({ marker: draftShape.text(), point: draftShape.nullable(draftShape.point()) })),
    { or: {} },
  )),
}));
const ANALYSIS_DRAFT = draftNormalizer(draftShape.record({
  selections: draftShape.required(draftShape.map(draftShape.nullable(draftShape.list(draftShape.point())), { or: {} })),
  answers: draftShape.required(draftShape.map(TYPED, { or: {} })),
  typedPoints: draftShape.required(draftShape.map(TYPED, { or: {} })),
  noneSelections: draftShape.required(draftShape.map(FLAG, { or: {} })),
  inversePointsValidated: FLAG,
  inverseStrokes: sketchStrokesDraft,
  inverseSketchView: sketchCameraDraft,
  inverseSnapped: FLAG,
}));

export default function InteractiveGraphWorkspace({
  question,
  onStateChange,
  mode = 'investigate',
  onUndoStateChange = null,
  feedback = null,
  draftKey = null,
  // SELF-CHECK IS GRANTED BY POLICY, NEVER BY THE QUESTION.
  //
  // It is mathematical help, so a DOL must not carry it however the question
  // was authored. The engine passes the section's own hintsAllowed, which means
  // an author cannot switch it on for an exit ticket by adding a field.
  selfCheckAllowed = false,
  onSelfCheck = null,
  // The host's sentence for what a hint costs (Recovery's), else the
  // platform's (hintCopy.js, HELP-17).
  hintCostNote = null,
  // WHETHER "CHECK POINT PLACEMENTS" MAY SAY WHICH POINTS ARE WRONG.
  //
  // The engine passes whether the activity shows outcomes immediately. On a
  // DOL, quiz or test it does not: the submission is the check, and the grade
  // is decided from the points as placed. Telling the student "Revise: x = 2"
  // there gave them unlimited free attempts at an answer the activity allows
  // once. Workflow stages leave it on — they check the plot against the
  // student's own table, not against an answer key.
  revealPointCorrectness = true,
  // The student's support plan has the keyboard-access accommodation
  // (supportPresentation.keyboardAccess). Where outcomes are withheld it is
  // what offers "Connect my points" (connectPointsPolicy.js), and that is
  // reported once through onSupportEvidence as the support provided.
  keyboardAccess = false,
  onSupportEvidence = null,
}) {
  const mobileInteraction = useMobileInteractionMode();
  const svgRef = useRef(null);
  const drawingRef = useRef([]);
  // The browser follows a drag with a click on the same plane. When the drag
  // was a stroke, that click is not a placement: on a DOL the points stay
  // movable while a curve is being drawn, and without this the click that
  // ends a stroke moved the selected point to where the stroke ended and threw
  // the stroke away.
  const strokeJustEndedRef = useRef(false);
  // "Check Point Placements" / "Check Reflected Points" leave the page when they
  // pass, and a keyboard student's focus went with them to <body>. It goes to
  // "Connect my points" instead, the next thing to do (pass 3, TOOL-1, A11Y-2).
  const connectButtonRef = useRef(null);
  const connectFocusPendingRef = useRef(false);
  const [drawing, setDrawing] = useState(false);
  const [activeTaskId, setActiveTaskId] = useState(null);
  const [draggingTaskId, setDraggingTaskId] = useState(null);
  const [draggingMarkerType, setDraggingMarkerType] = useState(null);
  const [hoverPoint, setHoverPoint] = useState(null);
  const [dropCandidate, setDropCandidate] = useState(null);
  const [dropMagneticTarget, setDropMagneticTarget] = useState(null);
  const [pointFeedback, setPointFeedback] = useState('');
  const [drawFeedback, setDrawFeedback] = useState('');
  const [activeMarker, setActiveMarker] = useState(null);
  const [activeAnalysisPartId, setActiveAnalysisPartId] = useState(null);
  const [stage, setStage] = useLocalDraftState(draftKey ? `${draftKey}:graph-stage` : null, mode === 'analysis' ? 'analysis' : 'construct', { normalize: STAGE_DRAFT });
  const lastMarkerFeedbackRef = useRef('');
  const [selfCheckReport, setSelfCheckReport] = useState(null);
  // "Check Point Placements" just found a point off (until a point moves).
  const [pointMissShown, setPointMissShown] = useState(false);
  const [viewportWidth, setViewportWidth] = useState(
    () => (typeof window === 'undefined' ? 0 : Number(window.innerWidth) || 0),
  );

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const measure = () => setViewportWidth(Number(window.innerWidth) || 0);
    measure();
    window.addEventListener('resize', measure);
    window.addEventListener('orientationchange', measure);
    return () => {
      window.removeEventListener('resize', measure);
      window.removeEventListener('orientationchange', measure);
    };
  }, []);

  /*
   * WHAT THE WORKSPACE DERIVES FROM ITS QUESTION — THE SAME MODEL THE GRADER USES.
   *
   * Tasks, the authored window, the visible curve, the reachable snap step (and
   * with it every tolerance), the graph-end requirements and the analysis parts
   * all come from buildGraphWorkspaceModel (through graphWorkspaceModelFor,
   * which builds it once per question), the module the shared grader
   * (functions/shared/serverGrading/tools/graphWorkspace.mjs) builds its model
   * with. What this screen shows and what the server marks cannot drift apart.
   */
  const model = useMemo(
    () => graphWorkspaceModelFor(question, { analysisMode: mode === 'analysis' }),
    [question, mode],
  );
  const {
    functionSpec,
    graph,
    studentChoosesX,
    pointOnly,
    constructionEnabled,
    inverseReflection,
    inverseReflectionEnabled,
    tasks,
    // NAMED `viewWindow`, NOT `window`.
    //
    // It was `window`, which shadowed the global for the whole component — and
    // the viewport `useState` initializer a few dozen lines above reads
    // `typeof window`, which runs on first render, before this line initializes.
    // A `const` in its temporal dead zone throws even under `typeof`, so every
    // mount of this workspace died with "Cannot access 'window' before
    // initialization" and the graph never appeared.
    viewWindow,
    xGridStep,
    yGridStep,
    // Grid spacing is a DISPLAY choice, not an answer-input restriction. The
    // construction snap is resolved independently (resolveReachableSnapStep, in
    // the model), so a normal grid with step 1 still accepts (1, 1.5).
    snapStep,
    visiblePaths,
    endpointRequirements,
    analysisParts,
    analysisEnabled,
    inverseVisiblePaths,
    requiredStrokeCount,
  } = model;
  const requestedShowCoordinates = question.showCoordinates ?? graph.showCoordinates ?? true;
  // Magnetic targets are NEVER inferred from task.expected. They must be
  // explicitly supplied as student-known coordinates (for example, points from
  // a completed/validated table stage). This keeps magnetic snapping from
  // becoming an invisible answer-finder.
  const magneticSnapTargets = useMemo(
    () => normalizeMagneticSnapTargets(question.magneticSnapTargets, tasks),
    [question.magneticSnapTargets, tasks],
  );

  /*
   * PAN AND ZOOM OVER THE AUTHORED DOMAIN.
   *
   * `viewWindow` stays what the question said the plane is: every task, every
   * answer key and every clamp is expressed in it, and none of that may move
   * when a student zooms. `renderWindow` is only what is currently on screen.
   *
   * The reason this exists is the same measurement that put pan and zoom in
   * CoordinatePlane: on a 390px phone this plane is about 320px wide, and
   * enlarging it wins roughly twelve percent — not enough to make a lattice
   * point the size of a fingertip. Zooming in on the part that matters does.
   * This workspace draws its own SVG rather than using CoordinatePlane, so it
   * had none of that; typing an exact coordinate was the only precise path.
   *
   * NOT PINCH, HERE. One finger already means "place a point" and a second
   * finger already means "draw a stroke" on this surface, so a pinch would have
   * to be taken from one of them. The buttons and the wheel do the whole job,
   * and the buttons are the accessible path anyway — a student on a bus with
   * one hand, a trackpad, or a switch cannot pinch.
   */
  const [zoomView, setZoomView] = useState(null);
  const renderWindow = zoomView || viewWindow;

  const skipCounting = xGridStep > 1 || yGridStep > 1;
  // The visible grid and the accepted precision are separate: the graph may
  // accept a quarter without drawing quarter lines everywhere.
  const xSnapStep = Math.min(xGridStep, snapStep, positiveStep(graph.xSnapStep ?? viewWindow.xSnapStep, snapStep));
  const ySnapStep = Math.min(yGridStep, snapStep, positiveStep(graph.ySnapStep ?? viewWindow.ySnapStep, snapStep));
  const showCoordinates = skipCounting ? true : requestedShowCoordinates;
  const boundaryOnly = endpointRequirements.length > 0 && endpointRequirements.every((requirement) => requirement.marker === 'open' || requirement.marker === 'closed');
  const continuationOnly = endpointRequirements.length > 0 && endpointRequirements.every((requirement) => requirement.marker === 'arrow');
  // Which marker types are offered, and how the ends are described, say
  // whether the graph stops or continues — the answer to this part. Where the
  // activity withholds outcomes every type is offered and the wording is the
  // general one (`revealPointCorrectness` is the policy; see outcomesWithheld).
  const endsDescribedForStudent = revealPointCorrectness;
  const availableMarkerTypes = !endsDescribedForStudent ? ['arrow', 'open', 'closed'] : boundaryOnly ? ['open', 'closed'] : continuationOnly ? ['arrow'] : ['arrow', 'open', 'closed'];
  const endpointSectionTitle = !endsDescribedForStudent ? 'Graph End Markers' : boundaryOnly ? 'Boundary Markers' : continuationOnly ? 'Continuation' : 'Graph End Markers';
  const endpointInstruction = !endsDescribedForStudent
    ? 'Use arrows for continuation and open/closed circles for finite boundaries.'
    : boundaryOnly
      ? 'Show exactly where the relationship stops. Choose whether each boundary value is included (closed) or excluded (open).'
      : continuationOnly
        ? 'Show that the function continues beyond the visible coordinate plane.'
        : 'Use arrows for continuation and open/closed circles for finite boundaries.';
  const endpointCompletionNoun = !endsDescribedForStudent ? 'end marker' : boundaryOnly ? 'boundary marker' : continuationOnly ? 'continuation arrow' : 'end marker';

  // Parent components often rebuild an equivalent question object while a
  // student is working. Object identity is not a reason to clear selections,
  // feedback, or a partially-built graph. Reset only when the mathematical
  // graph task actually changes (or its draft key changes).
  const questionSemanticKey = JSON.stringify({
    mode,
    functionSpec,
    graph: viewWindow,
    pointTasks: tasks,
    analysisRequests: analysisParts,
    inverseReflection,
    pointOnly,
  });

  const initialChosenX = useMemo(() => Object.fromEntries(tasks.filter((task) => Number.isFinite(Number(task.x))).map((task) => [task.id, String(task.x)])), [tasks]);
  const constructionHistory = useUndoHistory(
    { placements: {}, chosenXValues: initialChosenX, pointsValidated: false, strokes: [], sketchView: null, snapped: false, markerPlacements: {} },
    60,
    draftKey ? `${draftKey}:graph-construction` : null,
    { normalize: constructionDraft(initialChosenX) },
  );
  const analysisHistory = useUndoHistory(
    { selections: {}, answers: {}, typedPoints: {}, noneSelections: {}, inversePointsValidated: false, inverseStrokes: [], inverseSketchView: null, inverseSnapped: false },
    60,
    draftKey ? `${draftKey}:graph-analysis` : null,
    { normalize: ANALYSIS_DRAFT },
  );
  const construction = constructionHistory.value;
  const analysis = analysisHistory.value;

  const innerWidth = WIDTH - PADDING * 2;
  const innerHeight = HEIGHT - PADDING * 2;
  // Screen mapping, ticks and axes follow what is ON SCREEN. Everything else in
  // this component — tasks, keys, clamping — stays on the authored window.
  const toScreenX = (x) => PADDING + ((x - renderWindow.xMin) / (renderWindow.xMax - renderWindow.xMin)) * innerWidth;
  const toScreenY = (y) => PADDING + ((renderWindow.yMax - y) / (renderWindow.yMax - renderWindow.yMin)) * innerHeight;
  const fromScreenX = (screenX) => renderWindow.xMin + ((screenX - PADDING) / innerWidth) * (renderWindow.xMax - renderWindow.xMin);
  const fromScreenY = (screenY) => renderWindow.yMax - ((screenY - PADDING) / innerHeight) * (renderWindow.yMax - renderWindow.yMin);
  const xTicks = useMemo(() => buildTicks(renderWindow.xMin, renderWindow.xMax, renderWindow.xStep ?? 1), [renderWindow]);
  const yTicks = useMemo(() => buildTicks(renderWindow.yMin, renderWindow.yMax, renderWindow.yStep ?? 1), [renderWindow]);
  const axisX = renderWindow.yMin <= 0 && renderWindow.yMax >= 0 ? toScreenY(0) : toScreenY(renderWindow.yMin);
  const axisY = renderWindow.xMin <= 0 && renderWindow.xMax >= 0 ? toScreenX(0) : toScreenX(renderWindow.xMin);
  /*
   * ZOOM CONTROLS.
   *
   * The span is clamped both ways: never tighter than two grid steps, because
   * below that the axis labels collide and there is nothing left to count; and
   * never wider than the authored window, because zooming out past the axes
   * would let a student place a point outside the domain the question defined.
   */
  const zoomBy = (factor) => setZoomView((current) => zoomedWindow({
    from: current || viewWindow,
    authored: viewWindow,
    factor,
    xStep: xGridStep,
    yStep: yGridStep,
  }));
  const resetZoom = () => setZoomView(null);
  const zoomed = Boolean(zoomView);
  // One id per mount, so two workspaces on a page cannot share a clip path.
  const clipId = useMemo(() => `mm-plot-clip-${Math.random().toString(36).slice(2, 9)}`, []);
  const workspaceDescriptionId = `${clipId}-description`;

  const idealPaths = useMemo(() => visiblePaths.map((path) => buildSmoothGraphPath(path, toScreenX, toScreenY)), [visiblePaths, renderWindow]);
  const inverseIdealPaths = useMemo(() => inverseVisiblePaths.map((path) => buildSmoothGraphPath(path, toScreenX, toScreenY)), [inverseVisiblePaths, renderWindow]);
  const reflectionLineMin = Math.max(viewWindow.xMin, viewWindow.yMin);
  const reflectionLineMax = Math.min(viewWindow.xMax, viewWindow.yMax);
  // Only for the "Check Point Placements" construction step (which names the
  // points to revise and unlocks drawing) — the same gradePointPlacements, at
  // the same tolerance, the shared grader marks the placements with.
  const pointParts = useMemo(() => gradePointPlacements(tasks, construction.placements, functionSpec, construction.chosenXValues, model.pointTolerance), [tasks, construction.placements, construction.chosenXValues, functionSpec, model]);
  const allMarkersPlaced = endpointRequirements.every((requirement) => Boolean(construction.markerPlacements[requirement.id]));
  /*
   * ON A DOL, QUIZ OR TEST THE STUDENT'S OWN CONSTRUCTION IS THE ANSWER.
   *
   * Where the activity withholds outcomes until submission, nothing here may
   * say whether the mathematics is right — not a point check, not a curve that
   * snaps to the true function, not a magnetic pull to the true graph ends, not
   * a reflection check. Each of those was a free, repeatable answer oracle on an
   * exit ticket (PQ-036): a curve could only be drawn through the CORRECT
   * points, so its check had to be passed before the question could even be
   * submitted. Here instead:
   *   - points count as placed once every point is down, and stay movable;
   *   - the curve is accepted when it passes through the student's OWN points,
   *     and stays drawn as the student drew it;
   *   - graph-end markers go where the student puts them, any type;
   *   - each part is graded at submission from what the student built, by
   *     the shared grader (the curve against the function, silently: the
   *     work says `pointsGradedAsPlaced`, below).
   * Practice, Warm-Up and Classwork keep the checks exactly as before.
   */
  const outcomesWithheld = !revealPointCorrectness;
  // "Connect my points" and "Connect my reflected points": for every student
  // where outcomes are shown; on an exit ticket, quiz or test only with the
  // keyboard-access support, because there right points connected make a right
  // curve (owner, 2026-10-23, C1-120).
  const connectOffered = connectPointsOffered({ outcomesWithheld, keyboardAccess });
  // Accepted through the student's own points rather than snapped to the
  // function: the student's strokes stay on screen and the exact curve is not
  // drawn. Read from the construction, not from the policy, so a teacher's
  // later release of feedback shows the student's curve as they drew it
  // instead of the true function in its place. (While outcomes are shown a
  // curve can only snap after a passed check, so this is never true there.)
  const curveAcceptedOwnPoints = Boolean(construction.snapped) && !construction.pointsValidated;
  // Drawing through one's own points, begun or finished.
  const ownPointsSketch = !construction.pointsValidated && !pointOnly
    && (curveAcceptedOwnPoints || (outcomesWithheld && construction.strokes.length > 0));
  const pointsCommitted = construction.pointsValidated
    || ((outcomesWithheld || ownPointsSketch) && pointParts.every((part) => part.isComplete));
  // A curve is drawn through points; once one is being drawn the points hold
  // still ("Clear Sketch" frees them). A passed check fixes them as before.
  const pointsLocked = construction.pointsValidated || ownPointsSketch;
  const constructionReadyForAnalysis = !constructionEnabled || (pointsCommitted && (pointOnly || (construction.snapped && allMarkersPlaced)));

  useEffect(() => {
    if (!draftKey) {
      constructionHistory.reset({ placements: {}, chosenXValues: initialChosenX, pointsValidated: false, strokes: [], sketchView: null, snapped: false, markerPlacements: {} });
      analysisHistory.reset({ selections: {}, answers: {}, typedPoints: {}, noneSelections: {}, inversePointsValidated: false, inverseStrokes: [], inverseSketchView: null, inverseSnapped: false });
    }
    setActiveTaskId(null);
    setDraggingTaskId(null);
    setDraggingMarkerType(null);
    setHoverPoint(null);
    setDropCandidate(null);
    setDropMagneticTarget(null);
    setPointFeedback('');
    setPointMissShown(false);
    setDrawFeedback('');
    setActiveMarker(null);
    setActiveAnalysisPartId(analysisParts.find((part) => ['inversePoint', 'point'].includes(part.kind))?.id || analysisParts[0]?.id || null);
    if (!draftKey) setStage(mode === 'analysis' ? 'analysis' : 'construct');
  }, [questionSemanticKey, draftKey]);

  // Move on by itself only after a construction the student confirmed (a
  // passed check, a snapped curve). A submit-only point plot is ready the
  // moment its last point lands, and jumping away then would pull the student
  // off points they may still be adjusting; step 2 is enabled instead.
  const constructionConfirmed = constructionReadyForAnalysis && construction.pointsValidated;
  useEffect(() => {
    if (mode === 'investigate' && analysisEnabled && constructionConfirmed) setStage('analysis');
  }, [mode, analysisEnabled, constructionConfirmed]);

  useEffect(() => {
    const history = stage === 'analysis' ? analysisHistory : constructionHistory;
    onUndoStateChange?.({ canUndo: history.canUndo, onUndo: history.undo, label: stage === 'analysis' ? 'Undo the last investigation response' : 'Undo the last graph-construction action' });
    return () => onUndoStateChange?.(null);
  }, [stage, construction, analysis, constructionHistory.canUndo, analysisHistory.canUndo, onUndoStateChange]);

  useEffect(() => {
    const recovered = {};
    analysisParts.forEach((part) => {
      if (part.kind !== 'value') return;
      if (String(analysis.answers?.[part.id] || '').trim()) return;
      const staleSelections = analysis.selections?.[part.id];
      if (Array.isArray(staleSelections) && staleSelections.length === 1 && Array.isArray(staleSelections[0])) {
        recovered[part.id] = pointLabel(staleSelections[0]);
      }
    });
    if (!Object.keys(recovered).length) return;
    analysisHistory.setValue((current) => ({
      ...current,
      answers: { ...current.answers, ...recovered },
    }), { record: false });
  }, [analysisParts, analysis.answers, analysis.selections]);

  /*
   * THE STUDENT'S RAW WORK, AND THE ONE VERDICT ON IT.
   *
   * `work` is exactly what the server grades: placements, chosen x-values,
   * whether they were committed with "Check Point Placements" (pointsLocked),
   * the sketch strokes with the camera they were checked under and whether
   * the sketch snapped on screen (sketchLocked), each end marker's symbol and
   * dropped point, and the analysis answers with the inverse sketch, its
   * camera and its snap (inverseSketchLocked). The commits travel because
   * this screen counted nothing before them — Undo after a snap keeps the
   * strokes but shows the sketch as not snapped — and each one can only
   * withhold credit: the grader re-checks the work behind it. No verdict
   * (inversePointsValidated, a marker's location verdict) is in it. The
   * verdict, parts and partial credit come from the shared grader through the
   * same bytes the server will read, so what this workspace reports is what
   * the gradebook records.
   */
  // The points count once the check passed — or, on a DOL, quiz or test, the
  // construction is graded as placed: there is no check to pass, each point is
  // marked where it sits once all of them are placed (pointsCommitted, above),
  // and a curve drawn through the student's own points is marked against the
  // function at submission. The grader decides when that is; the work only
  // says which rule. A curve drawn that way keeps the rule after feedback is
  // released, so the work reads as what it was when it was submitted.
  const pointsGradedAsPlaced = outcomesWithheld || curveAcceptedOwnPoints;
  const work = useMemo(
    () => graphWorkspaceWorkFromState({ construction: { ...construction, pointsGradedAsPlaced }, analysis }),
    [construction, analysis, pointsGradedAsPlaced],
  );
  const sharedGrade = useMemo(() => gradeToolCheck(graphWorkspaceGrader, question, work), [question, work]);

  const inversePointParts = useMemo(() => analysisParts.filter((part) => part.kind === 'inversePoint'), [analysisParts]);
  // "Check Reflected Points" gates the inverse sketch on the same part grader
  // the shared grader applies to these parts.
  const inversePointGrades = useMemo(() => inversePointParts.map((part) => gradeAnalysisPart(part, work.analysis, model.analysisTolerance)), [inversePointParts, work, model]);
  const inversePointsComplete = inversePointGrades.length > 0 && inversePointGrades.every((part) => part.isComplete);
  const inversePointsCorrect = inversePointGrades.length > 0 && inversePointGrades.every((part) => part.isCorrect);
  // The same rules for the inverse as for the original curve (see outcomesWithheld).
  const inverseAcceptedOwnPoints = Boolean(analysis.inverseSnapped) && !analysis.inversePointsValidated;
  const inverseOwnPointsSketch = !analysis.inversePointsValidated
    && (inverseAcceptedOwnPoints || (outcomesWithheld && (analysis.inverseStrokes || []).length > 0));
  const inversePointsCommitted = analysis.inversePointsValidated
    || ((outcomesWithheld || inverseOwnPointsSketch) && inversePointsComplete);
  const inversePointsLocked = analysis.inversePointsValidated || inverseOwnPointsSketch;

  // Where the button is on screen only because of the support plan, that is
  // the keyboard-access support provided: reported once it shows (the host
  // records one per assignment), never merely because the plan lists it.
  const connectShownByPlan = connectPointsProvidedByPlan({ outcomesWithheld, keyboardAccess })
    && ((stage === 'construct' && !pointOnly && pointsCommitted)
      || (stage === 'analysis' && inverseReflectionEnabled && inversePointsCommitted));
  useEffect(() => {
    if (connectShownByPlan) onSupportEvidence?.({ supportId: KEYBOARD_ACCESS_SUPPORT_ID, eventType: 'provided' });
  }, [connectShownByPlan, onSupportEvidence]);

  const checkInversePoints = () => {
    if (!inversePointsComplete) {
      setDrawFeedback('Place both reflected points before checking them.');
      return;
    }
    if (!inversePointsCorrect) {
      analysisHistory.setValue((current) => ({ ...current, inversePointsValidated: false, inverseStrokes: [], inverseSnapped: false }));
      // The rule is help; on a DOL, quiz or test the check only gates the sketch.
      setDrawFeedback(revealPointCorrectness
        ? 'At least one reflected point needs revision. Reflection across y=x swaps the coordinates.'
        : 'Not every reflected point is in place yet.');
      return;
    }
    analysisHistory.setValue((current) => ({ ...current, inversePointsValidated: true, inverseStrokes: [], inverseSnapped: false }));
    setDrawFeedback('Both reflected points are correct. Now draw the inverse line through them, or press Connect my reflected points.');
    connectFocusPendingRef.current = true;
  };

  useEffect(() => {
    if (!connectFocusPendingRef.current) return;
    connectFocusPendingRef.current = false;
    const active = typeof document === 'undefined' ? null : document.activeElement;
    if (connectButtonRef.current && (!active || active === document.body || !active.isConnected)) connectButtonRef.current.focus();
  }, [construction.pointsValidated, analysis.inversePointsValidated]);

  useEffect(() => {
    if (!feedback || feedback.isCorrect !== false || !Array.isArray(feedback.partGrades)) return;
    const feedbackKey = `${feedback.attemptCount ?? ''}|${feedback.status ?? ''}|${feedback.remainingAttempts ?? ''}`;
    if (lastMarkerFeedbackRef.current === feedbackKey) return;
    const incorrectEndpointIds = new Set();
    feedback.partGrades.forEach((part) => {
      if (part?.isCorrect) return;
      const match = String(part?.id || '').match(/^(endpoint-.*)-(placement|type)$/);
      if (match) incorrectEndpointIds.add(match[1]);
    });
    if (!incorrectEndpointIds.size) return;
    lastMarkerFeedbackRef.current = feedbackKey;
    constructionHistory.setValue((current) => {
      const markerPlacements = { ...current.markerPlacements };
      incorrectEndpointIds.forEach((id) => delete markerPlacements[id]);
      return { ...current, markerPlacements };
    }, { record: false });
    setStage('construct');
    setDrawFeedback(`One or more ${boundaryOnly ? 'boundary markers' : 'graph-end markers'} need revision. The incorrect symbol was removed; use the highlighted graph end to try again.`);
  }, [feedback, constructionHistory]);

  useEffect(() => {
    /*
     * The answer state IS the shared grader's result — completeness (which
     * still opens Submit only after the points are committed, the sketch has
     * snapped and every end is marked), verdict, parts and partial credit —
     * reported through the mapping the server applies to the same work
     * (answerStateFromSharedGrading), with the raw work as `toolResponse`.
     */
    const questionDetails = `${question.prompt || (pointOnly ? 'Plot the table points.' : 'Investigate the function.')} Points: ${Object.entries(construction.placements).map(([id, value]) => `${id}=${taskPlacementLabel(value)}`).join('; ') || 'not required'}. ${pointOnly ? 'Point-only graph.' : `Curve: ${construction.snapped ? 'complete' : 'incomplete'}. Graph boundaries/continuation: ${Object.entries(construction.markerPlacements).map(([id, value]) => `${id}=${markerValue(value)}`).join('; ') || 'not entered'}.`} Analysis: ${analysisParts.map((part) => `${part.label}=${analysisPartResponse(part, work.analysis) || 'blank'}`).join('; ') || 'not required'}.`;
    onStateChange(answerStateFromSharedGrading(sharedGrade, { questionDetails }));
  }, [sharedGrade, work, construction.snapped, construction.placements, construction.markerPlacements, analysisParts, pointOnly, question, onStateChange]);

  const eventToScreenPoint = (event) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const clientX = event.clientX ?? event.touches?.[0]?.clientX;
    const clientY = event.clientY ?? event.touches?.[0]?.clientY;
    if (!Number.isFinite(clientX) || !Number.isFinite(clientY)) return null;
    // Letterbox-aware: the 70dvh cap can make the box wider than the drawing
    // (see responsiveCoordinates.js). A straight stretch put a click on (6, 10)
    // at (5.5, 10) on a 1366x768 Chromebook.
    const point = clientPointToViewBox({ clientX, clientY, rect: svg.getBoundingClientRect(), viewBoxWidth: WIDTH, viewBoxHeight: HEIGHT });
    return point ? [point.x, point.y] : null;
  };
  const eventToGraphPoint = (event) => {
    const screen = eventToScreenPoint(event);
    if (!screen || screen[0] < PADDING || screen[0] > WIDTH - PADDING || screen[1] < PADDING || screen[1] > HEIGHT - PADDING) return null;
    return [snapValue(fromScreenX(screen[0]), xSnapStep), snapValue(fromScreenY(screen[1]), ySnapStep)];
  };

  const eventToTaskPlacement = (event, taskId) => {
    const screen = eventToScreenPoint(event);
    if (!screen || screen[0] < PADDING || screen[0] > WIDTH - PADDING || screen[1] < PADDING || screen[1] > HEIGHT - PADDING) return null;
    // A card that states its x places at that x, so the guide shows it too.
    const task = tasks.find((item) => item.id === taskId);
    const latticePoint = withStatedTaskX(task, [snapValue(fromScreenX(screen[0]), xSnapStep), snapValue(fromScreenY(screen[1]), ySnapStep)]);
    if (!taskId || !magneticSnapTargets.length) return { point: latticePoint, magnetic: null };
    const rectangle = svgRef.current?.getBoundingClientRect?.();
    const magnetic = findMagneticSnapTarget({
      taskId,
      rawScreenPoint: screen,
      targets: magneticSnapTargets,
      toScreenPoint: (point) => [toScreenX(point[0]), toScreenY(point[1])],
      cssScaleX: viewBoxRenderScale({ rect: rectangle, viewBoxWidth: WIDTH, viewBoxHeight: HEIGHT }),
      cssScaleY: viewBoxRenderScale({ rect: rectangle, viewBoxWidth: WIDTH, viewBoxHeight: HEIGHT }),
      radiusPixels: MAGNETIC_POINT_SNAP_PIXELS,
    });
    return { point: withStatedTaskX(task, magnetic?.point || latticePoint), magnetic };
  };

  // KEYBOARD ACCESS TO THE PLANE.
  //
  // This workspace renders the largest group of tool-backed Path questions, and
  // it had no keyboard path of any kind — no tabIndex, no onKeyDown. Every
  // placement was a drag, or a click-the-card-then-click-the-pixel. A student
  // who cannot use a trackpad accurately, or cannot use one at all, could not
  // answer these questions.
  //
  // Two routes are added, and they are alternatives to the mouse rather than
  // replacements for the thinking: the student still has to decide WHICH point
  // to place. Nothing here computes a coordinate for them.
  const [keyboardCursor, setKeyboardCursor] = useState(null);
  const [typedX, setTypedX] = useState('');
  const [typedY, setTypedY] = useState('');
  const typedXRef = useRef(null);
  const typedYRef = useRef(null);
  // An empty box is not 0 (graphTypedCoordinate.js).
  // The x a selected point card states, which the student need not type.
  const typedStatedX = () => {
    if (stage !== 'construct' || pointsLocked || !activeTaskId || (construction.snapped && activeMarker)) return null;
    const task = tasks.find((item) => item.id === activeTaskId);
    return taskStatesX(task) ? Number(task.x) : null;
  };
  const placeTypedCoordinate = () => {
    // Nothing chosen to place: that is what is missing, before any number is.
    if (!exactTargetLabel()) {
      setKeyboardAnnouncement(CHOOSE_A_POINT_FIRST);
      return;
    }
    const point = typedCoordinate(typedX, typedY, { statedX: typedStatedX() });
    if (!point) {
      setKeyboardAnnouncement('Enter a number for both x and y.');
      return;
    }
    if (placeAtCoordinate(point)) { setTypedX(''); setTypedY(''); }
  };
  const handleTypedEnter = (event, box) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    const action = typedEntryEnterAction({ box, typedX, typedY, statedX: typedStatedX() });
    if (action === 'focus-y') typedYRef.current?.focus();
    else if (action === 'focus-x') typedXRef.current?.focus();
    else placeTypedCoordinate();
  };
  const [keyboardAnnouncement, setKeyboardAnnouncement] = useState('');
  // Whether the typed x / y entry is on screen. One condition renders it and
  // decides whether an announcement offers it: end markers are placed after
  // the curve has fixed the points, when the entry is gone, and "or type an
  // exact coordinate" sent a screen-reader student looking for a field that
  // was not there.
  const exactEntryAvailable = (stage === 'construct' && !pointsLocked)
    || (stage === 'analysis' && inverseReflectionEnabled && !inversePointsLocked);
  const typedRouteOffer = (where = '') => (exactEntryAvailable ? `, or type an exact coordinate${where}` : '');
  // WHAT THE TYPED ENTRY WOULD PLACE RIGHT NOW (AX27, F-PLACE-NEEDS-SELECT):
  // the selected point card, the selected end marker, or the active analysis
  // part — the same three targets placeAtCoordinate chooses between. Empty
  // until one is chosen, which is when "Place at this coordinate" can only say
  // so; the cue beside it says the same before it is pressed.
  const exactTargetLabel = () => {
    if (stage === 'analysis') {
      const part = analysisParts.find((item) => item.id === activeAnalysisPartId && ['point', 'inversePoint'].includes(item.kind));
      return part && part.responseMode !== 'input' && !(part.kind === 'inversePoint' && inversePointsLocked) ? toPlainMath(part.label) : '';
    }
    if (construction.snapped && activeMarker) return markerLabels[activeMarker] || 'the marker';
    if (!pointsLocked && activeTaskId) return toPlainMath(tasks.find((item) => item.id === activeTaskId)?.label || '') || 'the point';
    return '';
  };

  /** Where an arrow-key cursor should start: the middle of the visible plane. */
  const defaultCursor = () => [
    Number((((viewWindow.xMin + viewWindow.xMax) / 2)).toFixed(4)),
    Number((((viewWindow.yMin + viewWindow.yMax) / 2)).toFixed(4)),
  ];

  // Tap a card, then tap the plane: on a phone the plane is the next thing the
  // student needs, and it is usually scrolled away from the card list.
  const revealPlaneForPlacement = () => {
    if (typeof window === 'undefined') return;
    window.requestAnimationFrame(() => revealInNearestScroller(svgRef.current));
  };

  const clampToWindow = ([x, y]) => [
    Math.min(viewWindow.xMax, Math.max(viewWindow.xMin, x)),
    Math.min(viewWindow.yMax, Math.max(viewWindow.yMin, y)),
  ];

  const placeTask = (taskId, rawPoint, options = {}) => {
    if (!taskId || !rawPoint || pointsLocked) return;
    // Every route — click, drag, keyboard, typed coordinate — arrives here, so
    // this is where a card that states its x is held to it (PQ-024).
    const task = tasks.find((item) => item.id === taskId);
    const point = withStatedTaskX(task, rawPoint);
    // A verdict about a point the student has since moved is worse than no
    // verdict: it reads as the platform disagreeing with what is on screen.
    setSelfCheckReport(null);
    setPointMissShown(false);
    constructionHistory.setValue((current) => ({ ...current, placements: { ...current.placements, [taskId]: point } }));
    setActiveTaskId(null);
    setDraggingTaskId(null);
    setDropCandidate(null);
    setDropMagneticTarget(null);
    setPointFeedback(options.magnetic ? `${task?.label || 'Point'} snapped to your validated coordinate ${pointLabel(point)}.` : '');
  };

  const nearestEndpoint = (point) => {
    if (!point || !endpointRequirements.length) return null;
    const unfilled = endpointRequirements.filter((requirement) => !construction.markerPlacements[requirement.id]);
    const candidates = unfilled.length ? unfilled : endpointRequirements;
    return candidates.map((requirement) => ({ requirement, distance: Math.hypot(toScreenX(point[0]) - toScreenX(requirement.point[0]), toScreenY(point[1]) - toScreenY(requirement.point[1])) })).sort((a, b) => a.distance - b.distance)[0];
  };

  const placeMarkerAt = (markerType, point) => {
    if (!construction.snapped || !markerType || !point) return;
    const nearest = nearestEndpoint(point);
    if (!nearest) return;
    // The pull is toward the TRUE graph end, so on a DOL, quiz or test it is
    // an answer finder: the marker stays exactly where the student put it, and
    // the grader judges that point against the end, as it judges any marker
    // that did not snap (within its marker tolerance, in graph units, so the
    // same on every screen and zoom).
    const magnetic = !outcomesWithheld && nearest.distance <= MARKER_SNAP_PIXELS;
    constructionHistory.setValue((current) => ({
      ...current,
      markerPlacements: {
        ...current.markerPlacements,
        // The symbol and where it landed — a magnetic drop lands exactly on the
        // graph end. Whether that location is right is the grader's to decide
        // from the point; no verdict about it is stored here.
        [nearest.requirement.id]: { marker: markerType, point: magnetic ? nearest.requirement.point : point },
      },
    }));
    setActiveMarker(null);
    setDraggingMarkerType(null);
    setDropCandidate(null);
    setDropMagneticTarget(null);
    setDrawFeedback(outcomesWithheld
      ? `${markerLabels[markerType]} placed. Markers are graded when you submit.`
      : magnetic ? `The ${markerLabels[markerType]} snapped to End ${endpointRequirements.indexOf(nearest.requirement) + 1}.` : `The marker was recorded for End ${endpointRequirements.indexOf(nearest.requirement) + 1}. Its placement will be graded separately.`);
  };

  const handleGridClick = (event) => {
    if (strokeJustEndedRef.current) {
      strokeJustEndedRef.current = false;
      return;
    }
    const point = eventToGraphPoint(event);
    if (!point) return;
    if (stage === 'analysis') {
      const part = analysisParts.find((item) => item.id === activeAnalysisPartId && ['point', 'inversePoint'].includes(item.kind));
      if (!part || part.responseMode === 'input' || (part.kind === 'inversePoint' && inversePointsLocked)) return;
      analysisHistory.setValue((current) => {
        const existing = current.selections[part.id] || [];
        const selected = existing.length >= Math.max(1, part.expected.length) ? [point] : [...existing, point];
        return {
          ...current,
          noneSelections: { ...current.noneSelections, [part.id]: false },
          selections: { ...current.selections, [part.id]: selected },
          ...(part.kind === 'inversePoint' ? { inversePointsValidated: false, inverseStrokes: [], inverseSnapped: false } : {}),
        };
      });
      return;
    }
    if (construction.snapped && activeMarker) placeMarkerAt(activeMarker, point);
    else if (!pointsLocked && activeTaskId) {
      const placement = eventToTaskPlacement(event, activeTaskId);
      if (placement) placeTask(activeTaskId, placement.point, { magnetic: Boolean(placement.magnetic) });
    }
  };

  /**
   * Place at an explicit coordinate — the shared destination for the arrow-key
   * cursor and the typed-entry box.
   *
   * Deliberately the SAME code path the mouse uses (placeTask / placeMarkerAt /
   * the analysis selection), so a keyboard student's answer is graded by the
   * same rules and cannot drift from the pointer student's.
   */
  const placeAtCoordinate = (point) => {
    if (!point || !Number.isFinite(point[0]) || !Number.isFinite(point[1])) return false;
    const target = clampToWindow(point);
    if (stage === 'analysis') {
      const part = analysisParts.find((item) => item.id === activeAnalysisPartId && ['point', 'inversePoint'].includes(item.kind));
      if (!part || part.responseMode === 'input' || (part.kind === 'inversePoint' && inversePointsLocked)) {
        setKeyboardAnnouncement('Choose which part you are answering first.');
        return false;
      }
      analysisHistory.setValue((current) => {
        const existing = current.selections[part.id] || [];
        const selected = existing.length >= Math.max(1, part.expected.length) ? [target] : [...existing, target];
        return {
          ...current,
          noneSelections: { ...current.noneSelections, [part.id]: false },
          selections: { ...current.selections, [part.id]: selected },
          ...(part.kind === 'inversePoint' ? { inversePointsValidated: false, inverseStrokes: [], inverseSnapped: false } : {}),
        };
      });
      setKeyboardAnnouncement(`Selected ${pointLabel(target)} for ${part.label}.`);
      return true;
    }
    if (construction.snapped && activeMarker) {
      placeMarkerAt(activeMarker, target);
      setKeyboardAnnouncement(`Placed ${markerLabels[activeMarker] || 'marker'} at ${pointLabel(target)}.`);
      return true;
    }
    if (!pointsLocked && activeTaskId) {
      const task = tasks.find((item) => item.id === activeTaskId);
      placeTask(activeTaskId, target);
      setKeyboardAnnouncement(`Placed ${task?.label || 'point'} at ${pointLabel(withStatedTaskX(task, target))}.`);
      return true;
    }
    setKeyboardAnnouncement(CHOOSE_A_POINT_FIRST);
    return false;
  };

  /**
   * Arrow keys move a cursor; Enter places at it.
   *
   * One snap step per press, five with Shift, so a student can cross the plane
   * without hundreds of keystrokes but can still land on an exact lattice
   * point.
   */
  const handleGridKeyDown = (event) => {
    const STEP_KEYS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
    const delta = STEP_KEYS[event.key];
    if (delta) {
      event.preventDefault();
      const step = (Number(snapStep) || 0.5) * (event.shiftKey ? 5 : 1);
      setKeyboardCursor((current) => {
        const base = current || defaultCursor();
        const next = clampToWindow([
          Number((base[0] + delta[0] * step).toFixed(4)),
          Number((base[1] + delta[1] * step).toFixed(4)),
        ]);
        setKeyboardAnnouncement(pointLabel(next));
        return next;
      });
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      const cursor = keyboardCursor || defaultCursor();
      if (!keyboardCursor) setKeyboardCursor(cursor);
      placeAtCoordinate(cursor);
      return;
    }
    if (event.key === 'Escape') {
      setActiveTaskId(null);
      setKeyboardCursor(null);
      setKeyboardAnnouncement('Cursor cleared.');
    }
  };

  // Compare what the student plotted against the function, and say which way
  // each point is off (graphSelfCheck.js). Only on the student's own press,
  // reported through onSelfCheck so the engine discounts mastery weight
  // exactly as it does for a revealed hint.
  const selfCheckReportFor = () => checkPlottedPoints({
    placements: construction.placements,
    tasks,
    evaluate: (x) => evaluateGraphFunction(functionSpec, x),
  });
  const runSelfCheck = () => {
    if (!selfCheckAllowed || construction.pointsValidated) return;
    const report = selfCheckReportFor();
    setSelfCheckReport(report);
    if (report.checked > 0) onSelfCheck?.(report);
  };

  // "Check Point Placements" is free and never charged: it commits the points
  // or names the ones to revise. Which WAY a point is off is help the student
  // asks for (HELP-22; HELP-10, D5): after a miss — or while the plot is
  // still partial — the opt-in check below offers it, and only that press is
  // charged as a hint.
  const checkPoints = () => {
    const correct = placementsMatchTasks(tasks, construction.placements, model.pointTolerance, functionSpec, construction.chosenXValues);
    setPointMissShown(!correct);
    if (correct) {
      constructionHistory.setValue((current) => ({ ...current, pointsValidated: true }));
      connectFocusPendingRef.current = true;
      // Only reachable where outcomes are shown (the check is not offered
      // otherwise); the wording is gated anyway so it can never leak.
      setPointFeedback(!revealPointCorrectness
        ? 'Your points are placed.'
        : pointOnly ? 'All point placements are correct.' : 'All point placements are correct. Draw the curve through them, or press Connect my points.');
    } else {
      const incorrect = revealPointCorrectness ? pointParts.filter((part) => !part.isCorrect).map((part) => part.label) : [];
      const centerX = Number(functionSpec.h ?? 0);
      const chosenValues = tasks.filter((task) => task.studentChoosesX).map((task) => Number(construction.chosenXValues[task.id])).filter(Number.isFinite);
      const needsBothSides = ['absolute', 'quadratic', 'cubic', 'cubeRoot', 'rational'].includes(functionSpec.type);
      // Where to put the x-values is a rule hint: shown only where hints are.
      const distributionHint = revealPointCorrectness && studentChoosesX && needsBothSides && (chosenValues.filter((value) => value < centerX).length < 2 || chosenValues.filter((value) => value > centerX).length < 2) ? ' Choose two outer x-values on each side of the center.' : '';
      setPointFeedback(revealPointCorrectness
        ? `Revise: ${incorrect.join(', ') || 'one or more point tasks'}.${distributionHint} Use Undo to remove the last placement.`
        : `Not every point is on the graph yet. Check each one against the rule before you draw.${distributionHint}`);
    }
  };

  const beginDrawing = (event) => {
    // A new gesture: whatever the last one was, its click has come and gone.
    strokeJustEndedRef.current = false;
    if (pointOnly) return;
    const drawingOriginal = stage === 'construct' && pointsCommitted && !construction.snapped;
    const drawingInverse = stage === 'analysis' && inverseReflectionEnabled && inversePointsCommitted && !analysis.inverseSnapped;
    if (!drawingOriginal && !drawingInverse) return;
    const point = eventToScreenPoint(event);
    if (!point) return;
    drawingRef.current = [point];
    setDrawing(true);
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };
  const continueDrawing = (event) => {
    const taskPlacement = stage === 'construct' && !pointsLocked && activeTaskId
      ? eventToTaskPlacement(event, activeTaskId)
      : null;
    const graphPoint = taskPlacement?.point || eventToGraphPoint(event);
    setHoverPoint(graphPoint);
    if (taskPlacement) {
      setDropCandidate(taskPlacement.point);
      setDropMagneticTarget(taskPlacement.magnetic);
    }
    if (pointOnly || !drawing) return;
    const drawingOriginal = stage === 'construct' && pointsCommitted && !construction.snapped;
    const drawingInverse = stage === 'analysis' && inverseReflectionEnabled && inversePointsCommitted && !analysis.inverseSnapped;
    if (!drawingOriginal && !drawingInverse) return;
    const point = eventToScreenPoint(event);
    if (!point) return;
    const previous = drawingRef.current[drawingRef.current.length - 1];
    if (!previous || Math.hypot(point[0] - previous[0], point[1] - previous[1]) >= 3) drawingRef.current.push(point);
  };
  const endDrawing = (event) => {
    if (pointOnly || !drawing) return;
    setDrawing(false);
    event.currentTarget.releasePointerCapture?.(event.pointerId);
    const finished = [...drawingRef.current];
    drawingRef.current = [];
    if (finished.length < 2) return;
    strokeJustEndedRef.current = true;

    /*
     * THE SNAP CHECK IS THE GRADER'S. A stroke is stored the way it travels
     * with the work — whole viewBox units, bounded (boundSketchStrokes) — and
     * checked under the camera on screen right now, which is stored with it.
     * The shared grader re-runs this same check on those same strokes and that
     * same camera, so "it snapped" on screen is "the curve is correct" on the
     * server. Where outcomes are withheld the check is the student's own
     * points instead (constructionSketchThroughOwnPoints), and the grader
     * marks the curve against the function at submission, never here.
     */
    const sketchCamera = currentSketchCamera();

    if (stage === 'analysis' && inverseReflectionEnabled) {
      commitInverseStrokes(boundSketchStrokes([...(analysis.inverseStrokes || []), finished], SKETCH_LIMITS.inversePoints), sketchCamera);
      return;
    }
    commitConstructionStrokes(boundSketchStrokes([...construction.strokes, finished], SKETCH_LIMITS.constructionPoints), sketchCamera);
  };

  const currentSketchCamera = () => ({
    xMin: Number(renderWindow.xMin),
    xMax: Number(renderWindow.xMax),
    yMin: Number(renderWindow.yMin),
    yMax: Number(renderWindow.yMax),
  });

  /*
   * WHAT A FINISHED SKETCH MEETS, HOWEVER IT WAS MADE.
   *
   * A stroke drawn by hand (endDrawing) and the stroke "Connect my points"
   * builds (connectMyPoints) are checked by exactly the same code: the
   * grader's own function, on bounded strokes, under the camera stored with
   * them. Each returns the feedback it gave, so the keyboard route can also
   * announce it.
   */
  const commitInverseStrokes = (completed, sketchCamera) => {
    if (outcomesWithheld && !analysis.inversePointsValidated) {
      // Through the student's own reflected points; judged at submission.
      const passes = inverseSketchThroughOwnPoints(model, { strokes: completed, camera: sketchCamera, selections: analysis.selections });
      analysisHistory.setValue((current) => ({ ...current, inverseStrokes: completed, inverseSketchView: sketchCamera, inverseSnapped: passes }));
      const message = passes
        ? 'Your inverse passes through your reflected points. It is graded when you submit. Finish the inverse equation.'
        : 'Draw the inverse through each of your reflected points. Use Clear Inverse Sketch to start again.';
      setDrawFeedback(message);
      return message;
    }
    analysisHistory.setValue((current) => ({ ...current, inverseStrokes: completed, inverseSketchView: sketchCamera }));
    const matches = inverseSketchMatches(model, { strokes: completed, camera: sketchCamera });
    if (matches) {
      analysisHistory.setValue((current) => ({ ...current, inverseStrokes: completed, inverseSketchView: sketchCamera, inverseSnapped: true }));
      const message = 'The inverse sketch passed through both reflected points and snapped to the exact inverse. Finish the inverse equation.';
      setDrawFeedback(message);
      return message;
    }
    const message = 'The inverse line must pass through both reflected points. Clear the inverse sketch and try again.';
    setDrawFeedback(message);
    return message;
  };

  const commitConstructionStrokes = (completed, sketchCamera) => {
    constructionHistory.setValue((current) => ({ ...current, strokes: completed, sketchView: sketchCamera }));
    if (completed.length < requiredStrokeCount) {
      const message = `Draw ${requiredStrokeCount - completed.length} more branch before the graph can snap.`;
      setDrawFeedback(message);
      return message;
    }
    if (outcomesWithheld && !construction.pointsValidated) {
      // Through the student's own points; marked against the function by the
      // grader at submission, never here.
      const passes = constructionSketchThroughOwnPoints(model, { strokes: completed, camera: sketchCamera, placements: construction.placements });
      constructionHistory.setValue((current) => ({ ...current, strokes: completed, sketchView: sketchCamera, snapped: passes }));
      const message = passes
        ? `Your curve passes through your points. It is graded when you submit.${endpointRequirements.length ? ` Add the ${endpointCompletionNoun}${endpointRequirements.length === 1 ? '' : 's'} at the ends of your curve.` : ''}`
        : 'Draw the curve through each of your plotted points. Use Clear Sketch to start again.';
      setDrawFeedback(message);
      return message;
    }
    const matches = constructionSketchMatches(model, { strokes: completed, camera: sketchCamera, chosenXValues: construction.chosenXValues });
    if (matches) {
      constructionHistory.setValue((current) => ({ ...current, strokes: completed, sketchView: sketchCamera, snapped: true }));
      const message = endpointRequirements.length ? `The sketch passed through the validated points and snapped to the exact function. Add the required ${endpointCompletionNoun}${endpointRequirements.length === 1 ? '' : 's'}.` : 'The sketch passed through the validated points and snapped to the exact function.';
      setDrawFeedback(message);
      return message;
    }
    const message = 'The sketch must travel through the plotted points. Use Undo or Clear Sketch and trace the function again.';
    setDrawFeedback(message);
    return message;
  };

  /*
   * "CONNECT MY POINTS" (pass 3, TOOL-1). The curve, without a mouse or a
   * finger: a smooth stroke through the student's OWN placed points
   * (graphConnectPoints.js), replacing any partial sketch, then the very checks
   * above. Wrong points give a curve through wrong points, which those checks
   * treat exactly as they treat a wrong drawn curve. After it, the endpoint
   * markers are placed as before: choose one, arrow keys on the plane, Enter.
   */
  const connectMyPoints = () => {
    if (!connectOffered) return;
    const sketchCamera = currentSketchCamera();
    let message;
    if (stage === 'analysis' && inverseReflectionEnabled) {
      if (!inversePointsCommitted || analysis.inverseSnapped) return;
      const strokes = connectPointsStrokes({ points: inversePointsToConnect(model, analysis.selections), camera: sketchCamera });
      message = commitInverseStrokes(boundSketchStrokes(strokes, SKETCH_LIMITS.inversePoints), sketchCamera);
    } else {
      if (pointOnly || !pointsCommitted || construction.snapped) return;
      const strokes = connectPointsStrokes({
        points: constructionPointsToConnect(model, construction.placements),
        camera: sketchCamera,
        splitX: constructionBranchSplitX(model, construction.placements),
      });
      message = commitConstructionStrokes(boundSketchStrokes(strokes, SKETCH_LIMITS.constructionPoints), sketchCamera);
    }
    setKeyboardAnnouncement(message);
  };

  const showPredrawnGraph = !pointOnly && (mode === 'analysis' || (construction.snapped && !curveAcceptedOwnPoints));
  // What the plane shows, in words (student pass 3, Q-8): the student's own
  // points, strokes, graph ends and selections; a given graph only as drawn.
  // Never whether any of it is right (graphWorkspaceDescription.js).
  // `workspaceSay`: the same reading as messages, for Read aloud in Spanish (AX05).
  const { text: workspaceDescription, say: workspaceSay } = graphWorkspaceReading({
    window: renderWindow,
    givenGraph: mode === 'analysis' && !pointOnly,
    placedPoints: constructionEnabled
      ? tasks.filter((task) => Array.isArray(construction.placements[task.id])).map((task) => ({ label: toPlainMath(task.label), point: construction.placements[task.id] }))
      : [],
    strokeCount: (!construction.snapped || curveAcceptedOwnPoints) ? construction.strokes.length : 0,
    // A point-only graph (the student chose "discrete" after drawing a curve)
    // shows no curve, so it says none: it read "Your curve is drawn through
    // your points" over separate points (walkthrough 2026-10-22, DOL #3 PR 2).
    curveDrawn: Boolean(construction.snapped) && !pointOnly,
    markers: construction.snapped
      ? endpointRequirements.map((requirement) => {
        const placement = construction.markerPlacements[requirement.id];
        return placement ? { type: markerValue(placement), point: markerPoint(placement) || requirement.point } : null;
      })
      : [],
    selectedPoints: stage === 'analysis'
      ? analysisParts.filter((part) => ['point', 'inversePoint'].includes(part.kind)).flatMap((part) => analysis.selections[part.id] || [])
      : [],
  });
  // A screen reader hears it in Spanish (lang="es") under a translation (AX05, slice 2).
  const figureWords = useFigureWords();
  const described = describedIn(figureWords, workspaceDescription, workspaceSay);
  // The plane's name in the same language, marked with it (AX05, slice 4).
  const planeName = namedIn(figureWords, 'Coordinate plane');
  const activePointPart = analysisParts.find((part) => part.id === activeAnalysisPartId && ['point', 'inversePoint'].includes(part.kind));
  const dragGuideActive = Boolean((draggingTaskId || activeTaskId) && dropCandidate && !pointsLocked);
  const markerGhostActive = Boolean((draggingMarkerType || activeMarker) && dropCandidate && construction.snapped);
  // Work View's opener over the plane's corner: no name goes under it.
  const openerCover = useCoveredByOpener(svgRef, WIDTH, stage === 'analysis' && inverseReflectionEnabled);
  // How small the board is drawn: a name keeps two pixels of room on a board drawn small (curveLabels.js).
  const drawnUnit = useDrawnUnit(svgRef, WIDTH, stage === 'analysis' && inverseReflectionEnabled);
  // Every pointer move over the board renders it (the readout follows the pointer): the names are placed again only
  // when what they are placed among changes.
  const placeCurveNames = useCurveLabelPlacer();
  const curveNames = inverseCurveNames({
    naming: stage === 'analysis' && inverseReflectionEnabled,
    original: [
      ...(showPredrawnGraph ? visiblePaths.map((path) => path.map(([x, y]) => [toScreenX(x), toScreenY(y)])) : []),
      ...((!construction.snapped || curveAcceptedOwnPoints) ? construction.strokes : []),
    ],
    inverse: analysis.inverseSnapped && !inverseAcceptedOwnPoints
      ? inverseVisiblePaths.map((path) => path.map(([x, y]) => [toScreenX(x), toScreenY(y)]))
      : analysis.inverseStrokes || [],
    mirror: inverseReflection?.showReferenceLine !== false && reflectionLineMax > reflectionLineMin
      ? [[toScreenX(reflectionLineMin), toScreenY(reflectionLineMin)], [toScreenX(reflectionLineMax), toScreenY(reflectionLineMax)]]
      : null,
    axes: [[[PADDING, axisX], [WIDTH - PADDING, axisX]], [[axisY, PADDING], [axisY, HEIGHT - PADDING]]],
    dots: [
      ...(constructionEnabled ? tasks.filter((task) => Array.isArray(construction.placements[task.id])).map((task) => ({ x: toScreenX(construction.placements[task.id][0]), y: toScreenY(construction.placements[task.id][1]), radius: 11 })) : []),
      ...analysisParts.filter((part) => ['point', 'inversePoint'].includes(part.kind)).flatMap((part) => (analysis.selections[part.id] || []).map((point) => ({ x: toScreenX(point[0]), y: toScreenY(point[1]), radius: 11 }))),
      ...endpointRequirements.map((requirement) => {
        const point = markerPoint(construction.markerPlacements[requirement.id]) || requirement.point;
        return { x: toScreenX(point[0]), y: toScreenY(point[1]), radius: 16 };
      }),
    ],
    avoid: [
      // The names of the placed points and the selections, drawn on their plates up and to the right.
      ...(constructionEnabled ? tasks.filter((task) => Array.isArray(construction.placements[task.id])).map((task) => {
        const x = toScreenX(construction.placements[task.id][0]);
        const y = toScreenY(construction.placements[task.id][1]);
        return { left: x + 8, right: x + 8 + Math.max(36, toPlainMath(task.label).length * 7 + 12), top: y - 29, bottom: y - 8 };
      }) : []),
      ...analysisParts.filter((part) => ['point', 'inversePoint'].includes(part.kind)).flatMap((part) => (analysis.selections[part.id] || []).map((point) => {
        const x = toScreenX(point[0]);
        const y = toScreenY(point[1]);
        return { left: x + 8, right: x + 90, top: y - 29, bottom: y - 7 };
      })),
      // "y = x", drawn at the mirror line's upper end; a graph end's name above it.
      ...(reflectionLineMax > reflectionLineMin ? [{ left: toScreenX(reflectionLineMax) - 50, right: toScreenX(reflectionLineMax) - 6, top: toScreenY(reflectionLineMax) + 8, bottom: toScreenY(reflectionLineMax) + 24 }] : []),
      ...endpointRequirements.map((requirement) => ({ left: toScreenX(requirement.point[0]) - 34, right: toScreenX(requirement.point[0]) + 34, top: toScreenY(requirement.point[1]) - 44, bottom: toScreenY(requirement.point[1]) - 26 })),
      // The axes' numbers.
      ...xTicks.map((tick) => ({ left: toScreenX(tick) - 12, right: toScreenX(tick) + 12, top: axisX + 8, bottom: axisX + 24 })),
      ...yTicks.filter((tick) => tick !== 0).map((tick) => ({ left: axisY - 9 - String(tick).length * 8, right: axisY - 7, top: toScreenY(tick) - 8, bottom: toScreenY(tick) + 8 })),
    ],
    hidden: openerCover ? [openerCover] : [],
    place: placeCurveNames,
    unit: drawnUnit,
  });

  const workspaceTitle = pointOnly
    ? 'Plot the Points'
    : inverseReflectionEnabled && stage === 'analysis'
      ? 'Build the Inverse'
      : question.type === 'functionGraph'
        ? 'Graph the Function'
        : mode === 'analysis'
          ? 'Analyze the Graph'
          : 'Explore the Function';
  const promptNamesEquation = /(?:[A-Za-z]\s*\([^)]*\)|\by)\s*=/.test(String(question.prompt || ''));
  const graphEquationLatex = question.showEquation === false
    ? ''
    : (question.showEquation === true || promptNamesEquation)
      ? String(question.equationLatex || '').trim() || formatGraphEquationLatex(functionSpec)
      : '';
  /*
   * AN INTERVAL BOX FITS THE INTERVAL TYPED IN IT (walkthrough 2026-11-06,
   * P-2). At 1366×768 the rail was 220px and each interval box 120px beside its
   * keypad button, so a typed (−∞, ∞) showed as "−∞, ∞", both brackets cut off,
   * and (−∞, 0) ∪ (0, ∞) scrolled inside its box. In an interval the brackets
   * are the answer. A question that asks for one gets a 270px rail, for every
   * stage so the plane does not change size between them, and each interval
   * box takes its card's whole width in the compact type, its keypad button
   * under it.
   *
   * The rail is 270 of the text's own px (--mm-px), so it grows with the
   * student's text size as the box's math does: at 200% text it stayed 270px
   * and a typed (−∞, −1) ∪ (−1, ∞), 361px of math, showed 188px of it
   * (math-speech-2, item 6). At the default size it is 270px, as before.
   */
  const intervalAnswers = analysisParts.some((part) => analysisKeypadProfile(part) === 'interval');
  const domainRangeOnly = stage === 'analysis'
    && analysisParts.length === 2
    && analysisParts.some((part) => part.kind === 'domain')
    && analysisParts.some((part) => part.kind === 'range');

  // The three-column domain/range layout exists only in the enlarged view,
  // because embedded there is no room for 230 + graph + 230. Leaving it behind
  // a button means the better layout reaches only the students who go looking
  // for it, while everyone else reads that question through a 220px rail.
  const openEnlarged = domainRangeOnly && shouldOpenFigureEnlarged({
    question,
    viewportWidth,
    // The policy also reads an authored presentEnlarged flag, so a teacher can
    // put any question in the big layout or keep any question out of it.
  });

  // The stage row is a choice only when there is more than one stage. On a
  // domain-and-range question construction is off, so the row rendered a single
  // button that does nothing but say what screen you are already on.
  const stageCount = (constructionEnabled ? 1 : 0) + (analysisEnabled ? 1 : 0);

  /*
   * WHAT THIS WORKSPACE REGISTERS WITH WORK VIEW.
   *
   * This workspace was already the one that enlarged its sidebar along with its
   * plane, so Work View is not moving its controls — it is naming them, so the
   * shell can place Fit View, Task, Help and Undo consistently with every other
   * migrated tool instead of each tool drawing its own row.
   *
   * Fit View is `resetZoom` and is marked camera-only: this workspace's zoom
   * lives in `zoomView`, entirely separate from `construction` and `analysis`,
   * which is what keeps a Fit press out of the mathematical Undo those two
   * histories feed.
   *
   * Undo itself is NOT declared here. It is registered with QuestionEngine
   * through `onUndoStateChange` above — the same controller the platform work
   * bar reads — and reaches this shell as a platform capability. Declaring a
   * second copy would let the two disagree about how deep the history is.
   */
  const currentInstruction = stage === 'analysis'
    ? (activePointPart?.label ? `Analysis: ${activePointPart.label}` : 'Answer each analysis part about this graph.')
    : construction.snapped
      ? 'Place one boundary or continuation marker at each graph end.'
      : construction.pointsValidated
        ? 'Draw through all validated points.'
        : pointsCommitted && !pointOnly
          ? 'Draw your curve through all of your points.'
          : pointOnly
          ? 'Plot every point from your table.'
          : 'Plot each required point, then draw the function through them.';
  const workspaceCapabilities = {
    fitView: { label: 'Fit View', onAction: resetZoom, disabled: !zoomed, cameraOnly: true },
    panZoom: { label: 'Pan and zoom', cameraOnly: true },
    pointEditing: constructionEnabled || analysisEnabled
      ? { label: 'Place and move points', studentState: true }
      : null,
    tableData: studentChoosesX && constructionEnabled ? { label: 'Chosen x-values' } : null,
    // The stage the workspace has opened (plot, draw, mark the ends, an
    // analysis part's own label): controls, kept on a DOL (W6-4).
    instruction: { text: currentInstruction, controlsOnly: true },
    task: { text: String(question.prompt || '').trim() || (pointOnly ? 'Plot every point from your table.' : 'Construct the function and complete every requested analysis part.') },
  };

  return (
    <div style={{ textAlign: 'left' }}>
      {/* The workspace name repeats what "Your task" said one panel above:
          "Determine the domain and range" then, in 24px centred type,
          "Analyze the Graph". It orients a student who arrives at this
          workspace with no authored prompt — the tools lab and the workflow
          runner both do — so it survives at the size of a label. */}
      {!String(question.prompt || '').trim() && (
        <h2 style={{ color: 'var(--mm-text-strong)', marginTop: 0, textAlign: 'center' }}>{workspaceTitle}</h2>
      )}
      {/* The authored prompt is shown by whoever mounted this workspace —
          QuestionEngine leads every question with it. Repeating it here put the
          same sentence on screen twice, once as "Your task" and again as "Your
          question", and pushed the plane further down a short screen. What is
          left is the fallback: directions for a workspace opened WITHOUT an
          authored prompt, which is how the tools lab and the workflow runner
          use it. */}
      {!String(question.prompt || '').trim() && (
        <QuestionPrompt>{pointOnly ? 'Plot every point from your table.' : 'Construct the function, show its boundaries or continuation clearly, and complete every requested analysis part.'}</QuestionPrompt>
      )}
      <PathQuestionStimulus stimulus={question.stimulus} />

      {stageCount > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: '9px', flexWrap: 'wrap', marginBottom: '12px' }}>
          {constructionEnabled && <button type="button" onClick={() => setStage('construct')} style={stageButtonStyle(stage === 'construct')}>{pointOnly ? '1. Plot Points' : '1. Construct Graph'}</button>}
          {analysisEnabled && <button type="button" disabled={!constructionReadyForAnalysis} onClick={() => constructionReadyForAnalysis && setStage('analysis')} style={stageButtonStyle(stage === 'analysis', !constructionReadyForAnalysis)}>{inverseReflectionEnabled ? '2. Build Inverse' : '2. Analyze Function'}</button>}
        </div>
      )}
      {/* ONE STRIP OF FACTS ABOUT THE GRAPH, IN SMALL TYPE.
          These were three pill-shaped chips at button size, centred above the
          plane, which read as controls a student could press. None of them is a
          control; they state what the graph is.

          "· required for skip-count grid" is gone. It explained to whoever
          authored the question WHY the coordinate setting was forced, and a
          student reading it learns nothing they can act on — the same class of
          leak as an authoring field printed in a prompt. */}
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px 14px', flexWrap: 'wrap', marginBottom: '12px', fontSize: 'calc(12 * var(--mm-px))', fontWeight: 700, color: 'var(--mm-text-muted)' }}>
        <span style={{ color: 'var(--mm-primary-text)' }}>{pointOnly ? 'Table points' : (FUNCTION_GRAPH_LABELS[functionSpec.type] || 'Function')}</span>
        <span aria-hidden="true">·</span>
        <span style={{ color: showCoordinates ? 'var(--mm-success-text)' : 'var(--mm-text-muted)' }}>Coordinates {showCoordinates ? 'shown' : 'hidden'}</span>
        {studentChoosesX && constructionEnabled && (
          <>
            <span aria-hidden="true">·</span>
            <span style={{ color: 'var(--mm-accent-text)' }}>Choose your own x-values</span>
          </>
        )}
      </div>

      {/* THE PLANE CAN LEAVE THE LAYOUT. Squeezed between the session card, the
          tool shell and the point-task sidebar it measured 587px wide on a
          1366px Chromebook, which makes plotting a point an exercise in
          precision aiming. `Enlarge` gives the workspace the whole window.

          The wrapper goes around the sidebar AS WELL as the plane: a bigger
          graph you cannot press "Check Point Placements" on, or see which point
          you are being asked for, is not much use.

          Inside the grid the sidebar takes what it needs and the plane takes
          the rest. It used to be `minmax(0, 760px)`, a cap the plane never
          actually reached because everything upstream is narrower — so the only
          effect of the fixed width was to shrink the graph. */}
      <EnlargeableFigure
        label="Coordinate plane workspace"
        openEnlarged={openEnlarged}
        dismissKey={figureDismissalKey(question)}
        capabilities={workspaceCapabilities}
      >
      {graphEquationLatex && (
        <div
          className="mathmaster-enlarged-graph-equation"
          style={{
            margin: '4px auto 10px',
            padding: '7px 42px 7px 10px',
            width: 'fit-content',
            maxWidth: 'calc(100% - 48px)',
            borderRadius: 8,
            background: 'var(--mm-surface-tint)',
            color: 'var(--mm-primary-text)',
            fontSize: 'calc(20 * var(--mm-px))',
            fontWeight: 800,
            boxSizing: 'border-box',
          }}
        >
          <MathDisplay value={graphEquationLatex} format="latex" inline />
        </div>
      )}
      <div className={`mathmaster-function-workspace-grid${domainRangeOnly ? ' mathmaster-domain-range-only' : ''}${intervalAnswers ? ' mathmaster-interval-answers' : ''}`} style={{ display: 'grid', gridTemplateColumns: `minmax(min(100%, 180px), ${intervalAnswers ? 'calc(270 * var(--mm-px))' : '220px'}) minmax(0, 1fr)`, gap: '16px', justifyContent: 'center', alignItems: 'start' }}>
        <aside className="mathmaster-function-workspace-sidebar" style={{ border: '1px solid var(--mm-border)', borderRadius: '12px', background: 'var(--mm-surface-tint)', padding: '12px' }}>
          {stage === 'construct' ? (
            <>
              <h3 style={{ margin: '0 0 8px', fontSize: 'calc(16 * var(--mm-px))', color: 'var(--mm-primary-text)' }}>
                {construction.snapped && endpointRequirements.length > 0 ? endpointSectionTitle : 'Plotting Points'}
              </h3>
              {!construction.snapped && (
                <>
                  <p style={{ margin: '0 0 10px', color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))' }}>{mobileInteraction.isMobile ? `Tap a point card, then tap its location on the coordinate plane. ${POINT_CARD_KEYS}` : `Drag a point, or select it and click the coordinate plane. ${POINT_CARD_KEYS} Colored guides show the exact location.`}</p>
                  {magneticSnapTargets.length > 0 && <p style={{ margin: '0 0 10px', padding: '7px 8px', borderRadius: '7px', background: 'var(--mm-success-bg)', color: 'var(--mm-success-text)', fontSize: 'calc(12 * var(--mm-px))', lineHeight: 1.4 }}><strong>Magnetic placement is on.</strong> Points from your completed table will gently snap to the exact coordinate when you get close.</p>}
                  <div style={{ display: 'grid', gap: '8px' }}>
                {tasks.map((task) => {
                  const placement = construction.placements[task.id];
                  const active = activeTaskId === task.id;
                  const xValue = construction.chosenXValues[task.id] ?? '';
                  const canPlace = task.expected === 'undefined' || Number.isFinite(Number(xValue));
                  return <div key={task.id} style={{ border: active ? '2px solid #1a73e8' : '1px solid var(--mm-tint-border)', borderRadius: '9px', background: placement ? 'var(--mm-primary-subtle)' : 'var(--mm-surface)', padding: '9px' }}>
                    <button type="button" draggable={!mobileInteraction.isMobile && !pointsLocked && canPlace} onDragStart={(event) => { event.dataTransfer.setData('application/x-mathmaster-point', task.id); event.dataTransfer.setDragImage(makePointDragImage(), 22, 22); setDraggingTaskId(task.id); }} onDragEnd={() => { setDraggingTaskId(null); setDropCandidate(null); setDropMagneticTarget(null); }} aria-pressed={active}
                    aria-label={`${toPlainMath(task.label)}${active ? ` — selected. Move the cursor on the plane and press Enter${typedRouteOffer()}.` : ''}`}
                    onClick={() => { if (!pointsLocked && canPlace) { setActiveTaskId(task.id); setKeyboardAnnouncement(`${toPlainMath(task.label)} selected. Use the arrow keys on the plane and press Enter${typedRouteOffer(' below')}.`); if (mobileInteraction.isMobile) revealPlaneForPlacement(); } }} style={{ width: '100%', textAlign: 'left', border: 'none', background: 'transparent', padding: 0, cursor: pointsLocked || !canPlace ? 'default' : 'grab' }}>
                      {/* Point tasks are authored as "Plot the point where $x = 0$".
                          The aria-label above deliberately keeps the plain string —
                          a screen reader should hear the source, not markup — but
                          the visible label is mathematics and renders as such. */}
                      <strong style={{ color: 'var(--mm-text-strong)' }}><MathText>{task.label}</MathText>{taskStatesX(task) ? `: x = ${task.x}` : ''}</strong>
                      <span style={{ display: 'block', color: placement ? 'var(--mm-primary-text)' : 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))', marginTop: '3px' }}>{taskPlacementLabel(placement)}</span>
                    </button>
                    {task.studentChoosesX && <label style={{ display: 'block', marginTop: '7px', fontSize: 'calc(12 * var(--mm-px))', fontWeight: 'bold', color: 'var(--mm-text-muted)' }}>Choose x<input type="number" step={xSnapStep} value={xValue} onChange={(event) => constructionHistory.setValue((current) => ({ ...current, chosenXValues: { ...current.chosenXValues, [task.id]: event.target.value }, placements: { ...current.placements, [task.id]: undefined } }))} style={{ width: '100%', marginTop: '4px', padding: '7px', boxSizing: 'border-box', borderRadius: '6px', border: '1px solid var(--mm-primary-border)' }} /></label>}
                  </div>;
                })}
                  </div>
                  {tasks.some((task) => task.expected === 'undefined') && <button type="button" onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); placeTask(event.dataTransfer.getData('application/x-mathmaster-point') || activeTaskId, 'undefined'); }} onClick={() => activeTaskId && placeTask(activeTaskId, 'undefined')} style={{ width: '100%', marginTop: '12px', minHeight: '72px', border: '2px dashed #9334e6', borderRadius: '10px', background: 'var(--mm-accent-subtle)', color: 'var(--mm-accent-text)', fontWeight: 'bold' }}>Not Real / Undefined</button>}
                  {!construction.pointsValidated && outcomesWithheld && (
                    <p data-points-graded-on-submit style={{ margin: '12px 0 0', fontSize: 'calc(12 * var(--mm-px))', lineHeight: 1.45, color: 'var(--mm-text-muted)' }}>
                      {pointOnly
                        ? 'Your points are graded when you submit. You can move any of them until then.'
                        : 'Your points and your curve are graded when you submit. Place every point, then draw your curve through them. Clear Sketch lets you move a point again.'}
                      {pointOnly && analysisEnabled && ` When they are all placed, go on to ${inverseReflectionEnabled ? '2. Build Inverse' : '2. Analyze Function'}.`}
                    </p>
                  )}
                  {!construction.pointsValidated && !outcomesWithheld && <button type="button" onClick={checkPoints} disabled={Object.keys(construction.placements).length < tasks.length} style={{ width: '100%', minHeight: 44, marginTop: '12px', padding: '10px', border: 'none', borderRadius: '8px', background: Object.keys(construction.placements).length >= tasks.length ? '#1a73e8' : '#dadce0', color: '#fff', fontWeight: 'bold' }}>Check Point Placements</button>}
                  {/* CHECK YOUR OWN WORK BEFORE SPENDING AN ATTEMPT — on
                      request, and charged as a hint. On paper a student checks
                      a point against the rule; this says which way each point
                      is off and what to work out, never by how much. Offered
                      where outcomes are withheld, while the plot is partial
                      (when "Check Point Placements" cannot run yet), and after
                      that check finds a point off. */}
                  {selfCheckAllowed && !construction.pointsValidated && Object.keys(construction.placements).length > 0
                    && (outcomesWithheld || Object.keys(construction.placements).length < tasks.length || pointMissShown) && (
                    <div style={{ marginTop: '12px' }}>
                      <button
                        type="button"
                        onClick={runSelfCheck}
                        title={`Compares your plotted points with the function. ${selfCheckCostSentence(hintCostNote)}`}
                        style={{ width: '100%', minHeight: 44, padding: '10px', border: '1px solid #e0a800', borderRadius: '8px', background: 'var(--mm-warning-subtle)', color: 'var(--mm-warning-text)', fontWeight: 800, fontSize: 'calc(16 * var(--mm-px))' }}
                      >
                        {outcomesWithheld ? 'Check my points' : 'Which way is each point off?'}
                      </button>
                      <span style={{ display: 'block', marginTop: '4px', fontSize: 'calc(16 * var(--mm-px))', lineHeight: 1.45, color: 'var(--mm-warning-text)' }} data-hint-cost-note="">{selfCheckCostSentence(hintCostNote)}</span>
                    </div>
                  )}
                  {/* The report: "(3, 4) — too high — find f(3) and compare". It
                      moves nothing; the student still has to fix it. Where
                      outcomes are shown, only the points that are off are
                      listed ("Revise: …" already names them). */}
                  {selfCheckReport && !construction.pointsValidated && (
                    <div role="status" data-self-check-report="" style={{ marginTop: '8px', padding: '9px 10px', borderRadius: '8px', border: '1px solid var(--mm-warning-border-soft)', background: 'var(--mm-warning-subtle)', fontSize: 'calc(16 * var(--mm-px))', lineHeight: 1.45 }}>
                      <strong style={{ display: 'block', color: 'var(--mm-warning-text)' }}>{summarizeSelfCheck(selfCheckReport)}</strong>
                      <ul style={{ margin: '6px 0 0', paddingLeft: 18, color: 'var(--mm-warning-text)' }}>
                        {selfCheckReport.results.filter((entry) => outcomesWithheld || !entry.correct).map((entry) => (
                          <li key={entry.id} style={{ color: entry.correct ? 'var(--mm-success-text)' : 'var(--mm-warning-text)' }}>
                            {pointLabel(entry.point)} — {entry.text}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              )}
              {construction.snapped && endpointRequirements.length > 0 && <div style={{ marginTop: '4px' }}>
                <p style={{ margin: '0 0 8px', fontSize: 'calc(11 * var(--mm-px))', color: 'var(--mm-text-muted)', lineHeight: 1.45 }}>{endpointInstruction} {outcomesWithheld
                  ? (mobileInteraction.isMobile ? `Tap a marker, then tap the end of your curve. ${MARKER_KEYS}` : `Drag or select a marker, then place it at the end of your curve. ${MARKER_KEYS}`)
                  : (mobileInteraction.isMobile ? `Tap a marker, then tap near a graph end; a generous magnetic area helps it snap into place. ${MARKER_KEYS}` : `Drag or select a marker, then place it near a graph end; a generous magnetic area helps it snap into place. ${MARKER_KEYS}`)}</p>
                {availableMarkerTypes.map((type) => { const label = markerLabels[type]; return <button key={type} type="button" draggable={!mobileInteraction.isMobile} onDragStart={(event) => { event.dataTransfer.setData('application/x-mathmaster-marker', type); event.dataTransfer.setDragImage(makeMarkerDragImage(type), 26, 26); setDraggingMarkerType(type); }} onDragEnd={() => { setDraggingMarkerType(null); setDropCandidate(null); setDropMagneticTarget(null); }} aria-pressed={activeMarker === type}
                  onClick={() => { setActiveMarker(type); setKeyboardAnnouncement(`${label} selected. Use the arrow keys on the plane and press Enter${typedRouteOffer(' below')}.`); }} style={{ width: '100%', marginTop: '6px', padding: '9px', border: activeMarker === type ? '2px solid #1a73e8' : '1px solid var(--mm-tint-border)', borderRadius: '8px', background: 'var(--mm-surface)', fontWeight: 'bold', cursor: 'grab', display: 'flex', alignItems: 'center', gap: '9px' }}><span style={{ fontSize: 'calc(23 * var(--mm-px))', color: 'var(--mm-primary)' }}>{markerSymbols[type]}</span><span><span style={{ display: 'block' }}>{label}</span><span style={{ display: 'block', fontSize: 'calc(11 * var(--mm-px))', color: 'var(--mm-text-muted)', fontWeight: 400 }}>{markerExplanations[type]}</span></span></button>; })}
                <div style={{ marginTop: '10px', display: 'grid', gap: '5px' }}>{endpointRequirements.map((requirement, index) => { const placement = construction.markerPlacements[requirement.id]; return <div key={requirement.id} style={{ fontSize: 'calc(12 * var(--mm-px))', color: placement ? 'var(--mm-primary-text)' : 'var(--mm-text-muted)' }}>{boundaryOnly && endsDescribedForStudent ? 'Boundary' : 'End'} {index + 1}: {placement ? markerLabels[markerValue(placement)] : 'not placed'}</div>; })}</div>
              </div>}
            </>
          ) : (
            <>
              <h3 className="mathmaster-analysis-title" style={{ margin: '0 0 8px', fontSize: 'calc(16 * var(--mm-px))', color: 'var(--mm-primary-text)' }}>{inverseReflectionEnabled ? 'Build the Inverse' : 'Analysis Parts'}</h3>
              {inverseReflectionEnabled && <p style={{ margin: '0 0 10px', color: 'var(--mm-text-muted)', fontSize: 'calc(12 * var(--mm-px))', lineHeight: 1.5 }}>Reflect both {revealPointCorrectness ? 'validated' : 'plotted'} points across <strong>y=x</strong>. {revealPointCorrectness ? 'After both reflected points are correct, draw' : 'Then draw'} the inverse through them and write <strong>f⁻¹(x)</strong>.</p>}
              {analysisParts.map((part) => {
                if (inverseReflectionEnabled && part.id === inverseReflection?.equationPartId && !analysis.inverseSnapped) return null;
                const grade = feedback?.partGrades?.find((item) => item.id === part.id);
                const selected = analysis.selections[part.id] || [];
                const noneSelected = Boolean(analysis.noneSelections[part.id]);
                const offersAllRealNumbers = ['domain', 'range'].includes(part.kind)
                  && String(part.notation || '').toLowerCase() === 'inequality';
                const answerShape = analysisAnswerShape(part);
                return <div key={part.id} className={`mathmaster-analysis-part mathmaster-analysis-part-${part.kind}`} style={{ marginTop: '9px', padding: '10px', borderRadius: '9px', border: `2px solid ${grade ? (grade.isCorrect ? '#188038' : '#d93025') : activeAnalysisPartId === part.id ? '#1a73e8' : 'var(--mm-tint-border)'}`, background: grade && !grade.isCorrect ? 'var(--mm-error-subtle)' : 'var(--mm-surface)' }}>
                  <button type="button" onClick={() => setActiveAnalysisPartId(part.id)} style={{ width: '100%', border: 'none', background: 'transparent', textAlign: 'left', fontWeight: 'bold', color: 'var(--mm-text-strong)' }}><MathText>{part.label}</MathText></button>
                  {answerShape.hint && !['point', 'inversePoint'].includes(part.kind) && (
                    <p style={{ margin: '5px 0 0', fontSize: 'calc(11.5 * var(--mm-px))', lineHeight: 1.4, color: 'var(--mm-text-muted)' }}>
                      {answerShape.hint}
                      {answerShape.example ? <> For example <strong style={{ color: 'var(--mm-text)' }}>{answerShape.example}</strong>.</> : null}
                    </p>
                  )}
                  {['point', 'inversePoint'].includes(part.kind) ? <>
                    {part.responseMode !== 'input' && <div style={{ marginTop: '5px', fontSize: 'calc(12 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>{noneSelected ? 'Marked: does not exist' : `${selected.length}/${part.expected.length || 1} selected`}</div>}
                    {part.allowNone && part.responseMode !== 'input' && <button type="button" onClick={() => analysisHistory.setValue((current) => ({ ...current, noneSelections: { ...current.noneSelections, [part.id]: !current.noneSelections[part.id] }, selections: { ...current.selections, [part.id]: [] } }))} style={{ marginTop: '7px', padding: '6px 9px', borderRadius: '7px', border: '1px solid var(--mm-tint-border)', background: noneSelected ? 'var(--mm-primary-soft)' : 'var(--mm-surface)', color: 'var(--mm-primary-text)', fontWeight: 'bold' }}>Does not exist</button>}
                    {part.responseMode !== 'click' && <div style={{ marginTop: '8px' }}><MathInput value={analysis.typedPoints[part.id] || ''} onChange={(value) => analysisHistory.setValue((current) => ({ ...current, typedPoints: { ...current.typedPoints, [part.id]: value } }))} ariaLabel={toPlainMath(part.label)} placeholder={part.expected.length > 1 ? '(x₁, y₁), (x₂, y₂)' : '(x, y) or DNE'} inputStatus={grade ? (grade.isCorrect ? 'correct' : 'incorrect') : 'neutral'} /></div>}
                  </> : <div style={{ marginTop: '8px' }}>
                    <div style={{ display: 'flex', gap: '7px', flexWrap: 'wrap', marginBottom: (part.allowsEmptyAnswer || offersAllRealNumbers) ? '7px' : 0 }}>
                      {part.allowsEmptyAnswer && <button type="button" onClick={() => analysisHistory.setValue((current) => ({ ...current, answers: { ...current.answers, [part.id]: 'does not exist' } }))} style={{ padding: '6px 9px', borderRadius: '7px', border: '1px solid var(--mm-tint-border)', background: String(analysis.answers[part.id] || '').toLowerCase().includes('exist') ? 'var(--mm-primary-soft)' : 'var(--mm-surface)', color: 'var(--mm-primary-text)', fontWeight: 'bold' }}>Does not exist</button>}
                      {offersAllRealNumbers && <button
                        type="button"
                        onClick={() => {
                          setActiveAnalysisPartId(part.id);
                          analysisHistory.setValue((current) => ({
                            ...current,
                            answers: { ...current.answers, [part.id]: '\\text{All Real Numbers}' },
                          }));
                        }}
                        aria-pressed={/all\s*real/i.test(String(analysis.answers[part.id] || ''))}
                        style={{
                          padding: '6px 9px',
                          borderRadius: '7px',
                          border: '1px solid var(--mm-primary-border)',
                          background: /all\s*real/i.test(String(analysis.answers[part.id] || '')) ? 'var(--mm-primary-soft)' : 'var(--mm-surface)',
                          color: 'var(--mm-primary-text)',
                          fontWeight: 'bold',
                        }}
                      >
                        All Real Numbers
                      </button>}
                    </div>
                    {/* Named by its part, as the point cards are. Without a name of
                        its own the field was called by its placeholder — the
                        format example "[2, ∞)" — or, with none, "Math answer". */}
                    <MathInput value={analysis.answers[part.id] || ''} onChange={(value) => analysisHistory.setValue((current) => ({ ...current, answers: { ...current.answers, [part.id]: value } }))} toolProfile={analysisKeypadProfile(part)} answerFormat={analysisAnswerFormatFor(part)} showToolsInitially compact={analysisKeypadProfile(part) === 'interval'} fieldOwnRow={analysisKeypadProfile(part) === 'interval'} ariaLabel={toPlainMath(part.label)} placeholder={answerShape.example} inputStatus={grade ? (grade.isCorrect ? 'correct' : 'incorrect') : 'neutral'} />
                  </div>}
                </div>;
              })}
              {inverseReflectionEnabled && !analysis.inversePointsValidated && !outcomesWithheld && (
                <button
                  type="button"
                  onClick={checkInversePoints}
                  disabled={!inversePointsComplete}
                  style={{ width: '100%', marginTop: '12px', padding: '10px', border: 'none', borderRadius: '8px', background: inversePointsComplete ? '#1a73e8' : '#dadce0', color: '#fff', fontWeight: 'bold' }}
                >
                  Check Reflected Points
                </button>
              )}
              {inverseReflectionEnabled && inversePointsCommitted && !analysis.inverseSnapped && <p style={{ margin: '12px 0 0', color: 'var(--mm-accent-text)', fontSize: 'calc(12 * var(--mm-px))', lineHeight: 1.5, fontWeight: 'bold' }}>{analysis.inversePointsValidated ? 'Both reflected points are correct. Draw f⁻¹ directly on the coordinate plane through both points.' : 'Draw f⁻¹ directly on the coordinate plane through both of your reflected points. They are graded when you submit.'}</p>}
              {inverseReflectionEnabled && analysis.inverseSnapped && <p style={{ margin: '12px 0 0', color: 'var(--mm-success-text)', fontSize: 'calc(12 * var(--mm-px))', lineHeight: 1.5, fontWeight: 'bold' }}>Inverse graph complete. Finish the equation field above.</p>}
            </>
          )}
        </aside>

        {/* data-work-view-reveal: enlarging the question brings this plane fully
            into view (workViewReveal.js). Read only by the Work View shell, so
            the embedded page does not move. */}
        <figure className="mathmaster-function-workspace-graph" data-work-view-reveal="true" style={{ margin: 0, width: '100%', padding: '10px', border: '1px solid var(--mm-border)', borderRadius: '12px', background: 'var(--mm-surface)', boxSizing: 'border-box' }}>
          <svg ref={svgRef} className="mathmaster-responsive-canvas mathmaster-touch-surface" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="xMidYMid meet" role="application"
            aria-label={planeName.text}
            aria-describedby={`${workspaceDescriptionId} ${workspaceDescriptionId}-keys`}
            lang={planeName.lang}
            tabIndex={0}
            onKeyDown={handleGridKeyDown}
            onFocus={() => { if (!keyboardCursor) { const start = defaultCursor(); setKeyboardCursor(start); setKeyboardAnnouncement(`Cursor at ${pointLabel(start)}. Arrow keys move, Enter places.`); } }}
            onClick={handleGridClick}
            onDragOver={(event) => {
              event.preventDefault();
              if (draggingTaskId) {
                const placement = eventToTaskPlacement(event, draggingTaskId);
                setDropCandidate(placement?.point || null);
                setDropMagneticTarget(placement?.magnetic || null);
                setHoverPoint(placement?.point || null);
              } else {
                const candidate = eventToGraphPoint(event);
                setDropCandidate(candidate);
                setDropMagneticTarget(null);
                setHoverPoint(candidate);
              }
            }}
            onDragLeave={() => { setDropCandidate(null); setDropMagneticTarget(null); }}
            onDrop={(event) => {
              event.preventDefault();
              const taskId = event.dataTransfer.getData('application/x-mathmaster-point');
              const markerType = event.dataTransfer.getData('application/x-mathmaster-marker');
              if (taskId) {
                const placement = eventToTaskPlacement(event, taskId);
                if (placement) placeTask(taskId, placement.point, { magnetic: Boolean(placement.magnetic) });
              } else if (markerType) {
                placeMarkerAt(markerType, eventToGraphPoint(event));
              }
            }}
            onPointerDown={beginDrawing} onPointerMove={continueDrawing} onPointerUp={endDrawing} onPointerCancel={endDrawing} onPointerLeave={() => { setHoverPoint(null); if (!draggingTaskId) { setDropCandidate(null); setDropMagneticTarget(null); } }}
            style={{ display: 'block', width: '100%', height: 'auto', touchAction: 'none', cursor: stage === 'analysis' || (!pointsLocked && activeTaskId) || (construction.snapped && activeMarker) ? 'crosshair' : (!pointOnly && pointsCommitted && !construction.snapped ? 'crosshair' : 'default') }} data-mm-plane="">
            {/* Everything mathematical is drawn inside this rectangle. Without
                it, zooming in pushes the curve and the placed points out over
                the axis numbers and the plane's own border. Ticks and their
                labels stay outside the clip, because they ARE the border. */}
            <defs>
              <clipPath id={clipId}>
                <rect x={PADDING} y={PADDING} width={innerWidth} height={innerHeight} />
              </clipPath>
            </defs>
            <rect data-mm-intentional-light="graph paper: its grid, axes and canvas overlay share a fixed light drawing palette" x={PADDING} y={PADDING} width={innerWidth} height={innerHeight} fill="#fff" stroke={(draggingTaskId || draggingMarkerType) && dropCandidate ? POINT_GUIDE_COLOR : '#cfd4da'} strokeWidth={(draggingTaskId || draggingMarkerType) && dropCandidate ? 4 : 1} data-mm-plane-part="paper" />
            {xTicks.map((tick) => { const x = toScreenX(tick); return <line key={`x-${tick}`} x1={x} y1={PADDING} x2={x} y2={HEIGHT - PADDING} stroke="#eceff1" data-mm-plane-part="grid" />; })}
            {yTicks.map((tick) => { const y = toScreenY(tick); return <line key={`y-${tick}`} x1={PADDING} y1={y} x2={WIDTH - PADDING} y2={y} stroke="#eceff1" data-mm-plane-part="grid" />; })}
            <line x1={PADDING} y1={axisX} x2={WIDTH - PADDING} y2={axisX} stroke="#5f6368" strokeWidth="2" data-mm-plane-part="axis" /><line x1={axisY} y1={PADDING} x2={axisY} y2={HEIGHT - PADDING} stroke="#5f6368" strokeWidth="2" data-mm-plane-part="axis" />
            {/* The axes' numbers after the axes, so no axis is drawn through one (WCAG 1.4.3, 2026-12-11). The
                x axis's "0" sits where the axes cross, below the x axis and just left of the y axis, the corner
                of the origin itself, as the shared plane draws it; the y axis has no "0" of its own. */}
            {xTicks.map((tick) => (tick === 0
              ? <text key={`xn-${tick}`} x={axisY - 6} y={axisX + 20} textAnchor="end" fontSize="12" fill="#5f6368">{tick}</text>
              : <text key={`xn-${tick}`} x={toScreenX(tick)} y={axisX + 20} textAnchor="middle" fontSize="12" fill="#5f6368">{tick}</text>))}
            {yTicks.filter((tick) => tick !== 0).map((tick) => <text key={`yn-${tick}`} x={axisY - 9} y={toScreenY(tick) + 4} textAnchor="end" fontSize="12" fill="#5f6368">{tick}</text>)}
            <g clipPath={`url(#${clipId})`}>
            {stage === 'analysis' && inverseReflectionEnabled && inverseReflection?.showReferenceLine !== false && reflectionLineMax > reflectionLineMin && (
              <g pointerEvents="none">
                <line x1={toScreenX(reflectionLineMin)} y1={toScreenY(reflectionLineMin)} x2={toScreenX(reflectionLineMax)} y2={toScreenY(reflectionLineMax)} stroke="#9334e6" strokeWidth="2.5" strokeDasharray="10 8" opacity="0.65" data-mm-plane-part="line" />
                <text x={toScreenX(reflectionLineMax) - 8} y={toScreenY(reflectionLineMax) + 20} textAnchor="end" fontSize="13" fontWeight="bold" fill="#6f2da8">y = x</text>
              </g>
            )}

            {/* The keyboard cursor. Visible, because a student navigating by
                arrow keys still needs to see where they are. */}
            {keyboardCursor && (
              <g pointerEvents="none">
                <line x1={toScreenX(keyboardCursor[0])} y1={PADDING} x2={toScreenX(keyboardCursor[0])} y2={HEIGHT - PADDING} stroke="#9334e6" strokeWidth="1.5" strokeDasharray="5 4" data-mm-plane-part="cursor" />
                <line x1={PADDING} y1={toScreenY(keyboardCursor[1])} x2={WIDTH - PADDING} y2={toScreenY(keyboardCursor[1])} stroke="#9334e6" strokeWidth="1.5" strokeDasharray="5 4" data-mm-plane-part="cursor" />
                <circle cx={toScreenX(keyboardCursor[0])} cy={toScreenY(keyboardCursor[1])} r="9" fill="none" stroke="#9334e6" strokeWidth="3" data-mm-plane-part="cursor" />
                <text x={toScreenX(keyboardCursor[0]) + 13} y={toScreenY(keyboardCursor[1]) - 11} fontSize="13" fontWeight="700" fill="#6f2da8">{pointLabel(keyboardCursor)}</text>
              </g>
            )}

            {showPredrawnGraph && idealPaths.map((path, index) => <path key={`ideal-${index}`} className={construction.snapped ? 'mathmaster-snap-curve' : ''} d={path} fill="none" stroke="#1a73e8" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" data-mm-plane-part="line" />)}
            {inverseReflectionEnabled && analysis.inverseSnapped && !inverseAcceptedOwnPoints && inverseIdealPaths.map((path, index) => <path key={`inverse-ideal-${index}`} d={path} fill="none" stroke="#9334e6" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" data-mm-plane-part="line" />)}
            {mode === 'analysis' && endpointRequirements.map((requirement) => { const x = toScreenX(requirement.point[0]); const y = toScreenY(requirement.point[1]); const angle = (Math.atan2(toScreenY(requirement.point[1] + requirement.vector[1]) - y, toScreenX(requirement.point[0] + requirement.vector[0]) - x) * 180) / Math.PI; return <EndpointMarker key={`analysis-${requirement.id}`} type={requirement.marker} x={x} y={y} angle={angle} color="#1a73e8" />; })}
            {(!construction.snapped || curveAcceptedOwnPoints) && construction.strokes.map((stroke, strokeIndex) => <polyline key={`stroke-${strokeIndex}`} points={stroke.map((point) => point.join(',')).join(' ')} fill="none" stroke="#7baaf7" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" opacity="0.88" data-mm-plane-part="line" />)}
            {stage === 'analysis' && inverseReflectionEnabled && (!analysis.inverseSnapped || inverseAcceptedOwnPoints) && (analysis.inverseStrokes || []).map((stroke, strokeIndex) => <polyline key={`inverse-stroke-${strokeIndex}`} points={stroke.map((point) => point.join(',')).join(' ')} fill="none" stroke="#b38ae8" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" opacity="0.9" data-mm-plane-part="line" />)}
            {drawing && drawingRef.current.length > 1 && <polyline points={drawingRef.current.map((point) => point.join(',')).join(' ')} fill="none" stroke={stage === 'analysis' && inverseReflectionEnabled ? '#b38ae8' : '#7baaf7'} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" opacity="0.88" data-mm-plane-part="line" />}

            {constructionEnabled && tasks.filter((task) => Array.isArray(construction.placements[task.id])).map((task) => { const point = construction.placements[task.id]; const isCenter = task.role === 'center'; const x = toScreenX(point[0]); const y = toScreenY(point[1]); return <g key={task.id}><circle cx={x} cy={y} r={isCenter ? 10 : 8} fill={isCenter ? '#fff' : POINT_GUIDE_COLOR} stroke={isCenter ? '#9334e6' : '#fff'} strokeWidth="3" data-mm-plane-part={isCenter ? 'open' : 'point'} />{isCenter && <text x={x - 4} y={y + 5} fontSize="17" fontWeight="bold" fill="#9334e6">×</text>}<rect x={x + 8} y={y - 29} width={Math.max(36, toPlainMath(task.label).length * 7 + 12)} height="21" rx="6" fill="rgba(255,255,255,0.58)" data-mm-plane-part="plate" /><text x={x + 14} y={y - 14} fontSize="12" fontWeight="bold" fill="#174ea6">{toPlainMath(task.label)}</text></g>; })}
            {dragGuideActive && <g pointerEvents="none"><line x1={toScreenX(dropCandidate[0])} y1={PADDING} x2={toScreenX(dropCandidate[0])} y2={HEIGHT - PADDING} stroke={POINT_GUIDE_COLOR} strokeWidth={dropMagneticTarget ? 4 : 3} strokeDasharray="8 5" opacity="0.84" data-mm-plane-part="cursor" /><line x1={PADDING} y1={toScreenY(dropCandidate[1])} x2={WIDTH - PADDING} y2={toScreenY(dropCandidate[1])} stroke={POINT_GUIDE_COLOR} strokeWidth={dropMagneticTarget ? 4 : 3} strokeDasharray="8 5" opacity="0.84" data-mm-plane-part="cursor" />{dropMagneticTarget && <circle cx={toScreenX(dropCandidate[0])} cy={toScreenY(dropCandidate[1])} r="24" fill="rgba(19,115,51,0.10)" stroke="#137333" strokeWidth="3" strokeDasharray="5 4" data-mm-plane-part="cursor" />}<circle cx={toScreenX(dropCandidate[0])} cy={toScreenY(dropCandidate[1])} r="15" fill="rgba(0,166,166,0.22)" stroke={dropMagneticTarget ? '#137333' : POINT_GUIDE_COLOR} strokeWidth="4" data-mm-plane-part="cursor" /><circle cx={toScreenX(dropCandidate[0])} cy={toScreenY(dropCandidate[1])} r="6" fill={dropMagneticTarget ? '#137333' : POINT_GUIDE_COLOR} data-mm-plane-part="held" />{dropMagneticTarget && <text x={toScreenX(dropCandidate[0])} y={toScreenY(dropCandidate[1]) - 31} textAnchor="middle" fontSize="12" fontWeight="bold" fill="#137333">Snap</text>}</g>}
            {stage === 'analysis' && analysisParts.filter((part) => ['point', 'inversePoint'].includes(part.kind)).flatMap((part) => (analysis.selections[part.id] || []).map((point, index) => <g key={`analysis-${part.id}-${index}`}><circle cx={toScreenX(point[0])} cy={toScreenY(point[1])} r="8" fill={part.kind === 'inversePoint' ? '#9334e6' : STUDENT_MARK_COLOR} stroke="#fff" strokeWidth="3" data-mm-plane-part="point" /><rect x={toScreenX(point[0]) + 8} y={toScreenY(point[1]) - 29} width="82" height="22" rx="6" fill="rgba(255,255,255,0.72)" data-mm-plane-part="plate" /><text x={toScreenX(point[0]) + 13} y={toScreenY(point[1]) - 14} fontSize="12" fontWeight="bold" fill="#3c4043">{pointLabel(point)}</text></g>))}

            {construction.snapped && endpointRequirements.map((requirement) => { const placement = construction.markerPlacements[requirement.id]; const displayPoint = markerPoint(placement) || requirement.point; const x = toScreenX(displayPoint[0]); const y = toScreenY(displayPoint[1]); const correctX = toScreenX(requirement.point[0]); const correctY = toScreenY(requirement.point[1]); const angle = (Math.atan2(toScreenY(requirement.point[1] + requirement.vector[1]) - correctY, toScreenX(requirement.point[0] + requirement.vector[0]) - correctX) * 180) / Math.PI; return <g key={requirement.id}>{!placement && !outcomesWithheld && <><circle cx={correctX} cy={correctY} r="25" fill="rgba(251,188,4,0.10)" stroke="#f9ab00" strokeWidth="2" strokeDasharray="6 6" className="mathmaster-endpoint-pulse" data-mm-plane-part="ring" /><text x={correctX} y={correctY - 31} textAnchor="middle" fontSize="11" fontWeight="bold" fill="#8a5a00">Graph end {endpointRequirements.indexOf(requirement) + 1}</text></>}{placement && <EndpointMarker type={markerValue(placement)} x={x} y={y} angle={angle} />}</g>; })}
            {markerGhostActive && <EndpointMarker type={draggingMarkerType || activeMarker} x={toScreenX(dropCandidate[0])} y={toScreenY(dropCandidate[1])} opacity={0.55} scale={1.15} held />}
            {curveNames.map(({ label, ink, spot }) => (
              <g key={`curve-name-${label}`} data-curve-label={label} aria-hidden="true" pointerEvents="none">
                <rect x={spot.box.left - 3} y={spot.box.top - 2} width={spot.box.right - spot.box.left + 6} height={spot.box.bottom - spot.box.top + 4} rx="5" fill="#fff" data-mm-plane-part="plate" />
                <text x={spot.x} y={spot.y} textAnchor="middle" fontSize={CURVE_NAME_SIZE} fontWeight="bold" fill={ink}>{label}</text>
              </g>
            ))}
            {showCoordinates && hoverPoint && <g pointerEvents="none"><rect x={Math.min(WIDTH - 132, toScreenX(hoverPoint[0]) + 10)} y={Math.max(12, toScreenY(hoverPoint[1]) - 35)} width="116" height="27" rx="6" fill="#202124" opacity="0.66" data-mm-plane-part="chip" /><text x={Math.min(WIDTH - 122, toScreenX(hoverPoint[0]) + 20)} y={Math.max(31, toScreenY(hoverPoint[1]) - 16)} fontSize="13" fill="#fff">{pointLabel(hoverPoint)}</text></g>}
            </g>
          </svg>
          {/* Read through the plane's aria-describedby: what is on it, then its keys. */}
          <PublishFigureReading entry={{ kind: 'figure', label: 'Graph', text: workspaceDescription, say: workspaceSay }} />
          <span id={workspaceDescriptionId} data-graph-workspace-description="" aria-hidden="true" lang={described.lang} style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' }}>{describedContent(described)}</span>
          <span id={`${workspaceDescriptionId}-keys`} aria-hidden="true" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap' }}>Use the arrow keys to move the cursor, hold Shift to move faster, and press Enter to place at the cursor.</span>
          <figcaption style={{ color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))', padding: '8px 4px 0' }}>{pointOnly ? 'Plot each ordered pair from your completed table.' : !endsDescribedForStudent ? 'Arrows show continuation; open and closed circles show finite-domain boundaries.' : boundaryOnly ? 'This relationship has a finite domain. Its graph must stop at explicit open or closed boundary markers.' : continuationOnly ? 'Arrows show that the function continues beyond the visible coordinate plane.' : 'Arrows show continuation; open and closed circles show finite-domain boundaries.'}</figcaption>
        </figure>
      </div>
      </EnlargeableFigure>

      {(stage === 'construct' || (stage === 'analysis' && inverseReflectionEnabled)) && <div style={{ maxWidth: '960px', margin: '14px auto 0', textAlign: 'center' }}>
        {stage === 'construct' ? (
          <>
            {pointFeedback && <p style={{ margin: '8px 0', color: construction.pointsValidated ? 'var(--mm-success-text)' : 'var(--mm-warning-text)', fontWeight: 'bold' }}>{pointFeedback}</p>}
            {!pointOnly && pointsCommitted && !construction.snapped && <p style={{ margin: '8px 0', color: 'var(--mm-primary-text)', fontWeight: 'bold' }}>{construction.pointsValidated ? 'Draw through all validated points.' : 'Draw your curve through all of your points.'} {requiredStrokeCount === 2 ? 'Draw both rational branches as separate strokes.' : ''} {connectOffered ? 'Or press Connect my points.' : ''}</p>}
            {drawFeedback && <p style={{ margin: '8px 0', color: curveAcceptedOwnPoints ? 'var(--mm-primary-text)' : construction.snapped ? 'var(--mm-success-text)' : 'var(--mm-warning-text)', fontWeight: 'bold' }}>{drawFeedback}</p>}
          </>
        ) : (
          <>
            <p style={{ margin: '8px 0', color: 'var(--mm-accent-text)', fontWeight: 'bold' }}>
              {!inversePointsCommitted
                ? 'Reflect both original points across y=x. Select each reflected-point card, then place its image on the plane.'
                : !analysis.inverseSnapped
                  ? `${analysis.inversePointsValidated ? 'Both reflected points are correct. ' : ''}${inverseReflection?.inverseLineLabel || 'Draw the inverse graph through the reflected points.'}`
                  : 'The inverse graph is complete. Finish the inverse equation.'}
            </p>
            {drawFeedback && <p style={{ margin: '8px 0', color: inverseAcceptedOwnPoints ? 'var(--mm-primary-text)' : analysis.inverseSnapped ? 'var(--mm-success-text)' : 'var(--mm-warning-text)', fontWeight: 'bold' }}>{drawFeedback}</p>}
          </>
        )}

        <div style={{ display: 'flex', justifyContent: 'center', gap: '9px', flexWrap: 'wrap', marginTop: '10px' }}>
          {exactEntryAvailable && (
            // Not a live region: the announcements below already say what a
            // press did. This is what the button needs, said before it is pressed.
            <p id={`${workspaceDescriptionId}-exact`} data-graph-exact-cue="" style={{ flexBasis: '100%', margin: 0, textAlign: 'center', color: 'var(--mm-text-muted)', fontSize: 'calc(13 * var(--mm-px))' }}>
              {exactTargetLabel()
                ? `Placing ${exactTargetLabel()}. Type its x and y, then press Place at this coordinate.`
                : 'Choose which point you are placing first, then type its x and y.'}
            </p>
          )}
          {exactEntryAvailable && (
            <div style={{ display: 'flex', gap: '7px', alignItems: 'flex-end', flexWrap: 'wrap' }}>
              <label style={{ fontSize: 'calc(12 * var(--mm-px))', fontWeight: 700, color: 'var(--mm-text)' }}>
                x
                <input
                  type="number"
                  inputMode="decimal"
                  // These two boxes own their Enter (TOOL-1): it moves on to the
                  // other box while that one is empty, and places the point once
                  // both hold a number (graphTypedCoordinate.js). The question's
                  // Enter contract must not take it as "next box" or "submit".
                  ref={typedXRef}
                  data-mm-enter-owner="true"
                  value={typedX}
                  onChange={(event) => setTypedX(event.target.value)}
                  onKeyDown={(event) => handleTypedEnter(event, 'x')}
                  style={{ display: 'block', width: '84px', minHeight: '40px', marginTop: '3px', padding: '6px 8px', border: '1px solid var(--mm-border)', borderRadius: '7px' }}
                />
              </label>
              <label style={{ fontSize: 'calc(12 * var(--mm-px))', fontWeight: 700, color: 'var(--mm-text)' }}>
                y
                <input
                  type="number"
                  inputMode="decimal"
                  ref={typedYRef}
                  data-mm-enter-owner="true"
                  value={typedY}
                  onChange={(event) => setTypedY(event.target.value)}
                  onKeyDown={(event) => handleTypedEnter(event, 'y')}
                  style={{ display: 'block', width: '84px', minHeight: '40px', marginTop: '3px', padding: '6px 8px', border: '1px solid var(--mm-border)', borderRadius: '7px' }}
                />
              </label>
              <button
                id="graph-exact-place"
                type="button"
                aria-describedby={`${workspaceDescriptionId}-exact`}
                onClick={placeTypedCoordinate}
                style={{ minHeight: '40px', padding: '9px 14px', border: '1px solid var(--mm-tint-border)', borderRadius: '8px', background: 'var(--mm-surface)', color: 'var(--mm-primary-text)', fontWeight: 'bold' }}
              >
                Place at this coordinate
              </button>
            </div>
          )}

          {/* The curve by keyboard (TOOL-1): through the student's own points,
              checked like a drawn one. It stays, done, once the curve is in, so
              the press that completes it does not throw focus to the page; the
              end markers come next. Offered by connectOffered: on an exit
              ticket, quiz or test only with the keyboard-access support. */}
          {connectOffered && stage === 'construct' && !pointOnly && pointsCommitted && (
            <FocusSafeButton ref={connectButtonRef} data-graph-connect-points="construction" enabled={!construction.snapped} onClick={connectMyPoints} style={{ padding: '9px 14px', border: '1px solid var(--mm-tint-border)', borderRadius: '8px', background: construction.snapped ? 'var(--mm-surface)' : 'var(--mm-primary-subtle)', color: 'var(--mm-primary-text)', fontWeight: 'bold' }}>{construction.snapped ? '✓ Curve drawn' : 'Connect my points'}</FocusSafeButton>
          )}
          {connectOffered && stage === 'analysis' && inverseReflectionEnabled && inversePointsCommitted && (
            <FocusSafeButton ref={connectButtonRef} data-graph-connect-points="inverse" enabled={!analysis.inverseSnapped} onClick={connectMyPoints} style={{ padding: '9px 14px', border: '1px solid var(--mm-tint-border)', borderRadius: '8px', background: analysis.inverseSnapped ? 'var(--mm-surface)' : 'var(--mm-primary-subtle)', color: 'var(--mm-accent-text)', fontWeight: 'bold' }}>{analysis.inverseSnapped ? '✓ Inverse drawn' : 'Connect my reflected points'}</FocusSafeButton>
          )}
          {stage === 'construct' && !pointOnly && construction.pointsValidated && !construction.snapped && (
            <button type="button" onClick={() => constructionHistory.setValue((current) => ({ ...current, strokes: [] }))} style={{ padding: '9px 14px', border: '1px solid var(--mm-tint-border)', borderRadius: '8px', background: 'var(--mm-surface)', color: 'var(--mm-primary-text)', fontWeight: 'bold' }}>Clear Sketch</button>
          )}
          {/* Where outcomes are withheld a sketch through the student's own
              points can be cleared even once accepted: that is how a point is
              moved again, and the markers placed on it go with it. */}
          {stage === 'construct' && ownPointsSketch && (
            <button type="button" onClick={() => { constructionHistory.setValue((current) => ({ ...current, strokes: [], sketchView: null, snapped: false, markerPlacements: {} })); setDrawFeedback(''); }} style={{ padding: '9px 14px', border: '1px solid var(--mm-tint-border)', borderRadius: '8px', background: 'var(--mm-surface)', color: 'var(--mm-primary-text)', fontWeight: 'bold' }}>Clear Sketch</button>
          )}

          {stage === 'analysis' && inverseReflectionEnabled && analysis.inversePointsValidated && !analysis.inverseSnapped && (
            <button type="button" onClick={() => analysisHistory.setValue((current) => ({ ...current, inverseStrokes: [], inverseSnapped: false }))} style={{ padding: '9px 14px', border: '1px solid var(--mm-tint-border)', borderRadius: '8px', background: 'var(--mm-surface)', color: 'var(--mm-accent-text)', fontWeight: 'bold' }}>Clear Inverse Sketch</button>
          )}
          {stage === 'analysis' && inverseReflectionEnabled && inverseOwnPointsSketch && (
            <button type="button" onClick={() => { analysisHistory.setValue((current) => ({ ...current, inverseStrokes: [], inverseSketchView: null, inverseSnapped: false })); setDrawFeedback(''); }} style={{ padding: '9px 14px', border: '1px solid var(--mm-tint-border)', borderRadius: '8px', background: 'var(--mm-surface)', color: 'var(--mm-accent-text)', fontWeight: 'bold' }}>Clear Inverse Sketch</button>
          )}

          <button
            className="mm-button-neutral"
            type="button"
            onClick={() => {
              if (stage === 'analysis' && inverseReflectionEnabled) {
                analysisHistory.reset({
                  selections: {},
                  answers: {},
                  typedPoints: {},
                  noneSelections: {},
                  inversePointsValidated: false,
                  inverseStrokes: [],
                  inverseSketchView: null,
                  inverseSnapped: false,
                });
                setDrawFeedback('');
                setActiveAnalysisPartId(analysisParts.find((part) => part.kind === 'inversePoint')?.id || analysisParts[0]?.id || null);
              } else {
                constructionHistory.reset({
                  placements: {},
                  chosenXValues: initialChosenX,
                  pointsValidated: false,
                  strokes: [],
                  sketchView: null,
                  snapped: false,
                  markerPlacements: {},
                });
              }
            }}
            style={{ padding: '9px 14px', border: '1px solid var(--mm-error-border-soft)', borderRadius: '8px', background: 'var(--mm-surface)', color: 'var(--mm-error-text)', fontWeight: 'bold' }}
          >
            {/* Begins this stage again: the inverse sketch's analysis, or the
                construction. One word for it everywhere (studentWords.js). */}
            {START_OVER}
          </button>

          {/* Zoom, as buttons. A student who cannot pinch — one hand, a
              trackpad, a switch — needs the same reach as one who can, and on
              this surface a pinch would have to be taken from the gesture that
              places a point or the one that draws a stroke. */}
          <button
            className="mm-button-neutral"
            type="button"
            onClick={() => zoomBy(1 / 1.4)}
            aria-label="Zoom in"
            style={ZOOM_BUTTON}
          >
            +
          </button>
          <button
            className="mm-button-neutral"
            type="button"
            onClick={() => zoomBy(1.4)}
            aria-label="Zoom out"
            disabled={!zoomed}
            style={{ ...ZOOM_BUTTON, opacity: zoomed ? 1 : 0.45 }}
          >
            −
          </button>
          <button
            type="button"
            onClick={resetZoom}
            disabled={!zoomed}
            style={{ padding: '9px 14px', minHeight: 44, border: '1px solid var(--mm-tint-border)', borderRadius: '8px', background: 'var(--mm-surface)', color: 'var(--mm-primary-text)', fontWeight: 'bold', opacity: zoomed ? 1 : 0.45 }}
          >
            Reset view
          </button>
        </div>

        {stage === 'construct' && !pointOnly && construction.snapped && endpointRequirements.length > 0 && (
          <p style={{ margin: '12px 0 0', color: allMarkersPlaced ? 'var(--mm-success-text)' : 'var(--mm-accent-text)', fontWeight: 'bold' }}>
            {allMarkersPlaced
              ? (analysisEnabled
                ? 'All ' + endpointCompletionNoun + (endpointRequirements.length === 1 ? '' : 's') + ' are entered. Continue to ' + (inverseReflectionEnabled ? 'Build Inverse' : 'Analyze Function') + '; each placement and symbol will be graded separately.'
                : 'All ' + endpointCompletionNoun + (endpointRequirements.length === 1 ? '' : 's') + ' are entered. You may submit even if a placement or symbol is incorrect; partial credit is calculated by part.')
              : 'Place one ' + endpointCompletionNoun + ' at each of the ' + endpointRequirements.length + ' graph ends.'}
          </p>
        )}
      </div>}
      {/* Everything the keyboard route does, said out loud. Without this a
          screen-reader student presses Enter and receives silence. */}
      <p role="status" aria-live="polite" style={{ margin: '8px 0 0', fontSize: 'calc(13 * var(--mm-px))', color: 'var(--mm-primary-text)', minHeight: '18px', textAlign: 'center' }}>
        {keyboardAnnouncement}
      </p>

      {stage === 'analysis' && activePointPart && activePointPart.responseMode !== 'input' && !(inverseReflectionEnabled && inversePointsLocked) && <div style={{ textAlign: 'center', marginTop: '12px' }}><p style={{ color: 'var(--mm-primary-text)', fontWeight: 'bold' }}>Active part: {activePointPart.label}. Select {activePointPart.expected.length || 1} location(s){activePointPart.allowNone ? ', or choose “Does not exist.”' : '.'}</p>{(analysis.selections[activePointPart.id] || []).length > 0 && <button type="button" onClick={() => analysisHistory.setValue((current) => ({ ...current, selections: { ...current.selections, [activePointPart.id]: [] }, inversePointsValidated: false, inverseStrokes: [], inverseSnapped: false }))} style={{ padding: '9px 14px', border: '1px solid var(--mm-tint-border)', borderRadius: '8px', background: 'var(--mm-surface)', color: 'var(--mm-primary-text)', fontWeight: 'bold' }}>Clear This Selection</button>}</div>}
    </div>
  );
}
