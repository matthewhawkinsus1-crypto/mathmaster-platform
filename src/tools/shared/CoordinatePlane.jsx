import React, { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { usePlotHelpSlot } from './plotHelpScope.js';
import { clientPointToGraphCoordinate, viewBoxRenderScale } from '../../utils/responsiveCoordinates.js';
import { resolvePointFill, resolvePointRadius } from '../../graphSpecUtils';
import { readGraphPointCoordinates } from '../../graphPointUtils';
import EnlargeableFigure from '../../components/common/EnlargeableFigure.jsx';
import { useHasParentWorkView, usePublishWorkViewCapabilities } from '../../platform/workView/workViewCapabilities.js';
import { majorTicks, niceStep } from '../../platform/graph/graphScaleService.js';
import { describeCoordinatePlane } from '../../platform/language/graphDescription.js';
import { verticalLineDrawings } from '../../platform/graph/verticalLineStyle.js';
import { useQuestionLifecycle } from '../../platform/question/QuestionLifecycleContext.jsx';
import { SR_ONLY_STYLE } from '../../ui/srOnly.js';
import { describePlot } from './plotAnnouncement.js';
import { baselineBelowAxis, originLabelPlacement, planeDotGrowth, planeFontSize } from './planeTextScale.js';
import { axisNumberBox, boxesTouch, placePointLabels, placedLabelBox } from './planePointLabels.js';
import { curveLabelSize, sampleFunctionRuns } from '../../platform/graph/curveLabels.js';
import { useCurveLabelPlacer } from '../../platform/graph/curveLabelPlacer.js';
import { useCoveredByOpener } from '../../platform/graph/useCoveredByOpener.js';
import { equalUnitPlaneHeight } from './planeEqualUnits.js';
import { FINGER_REACH_PX, keyboardGridPoint, pressPicksUpPoint, readoutChipSpot, snapInsideWindow } from './planeTouch.js';
import { useFocusSafeDisabled } from '../../components/common/useFocusSafeDisabled.js';
import { PublishFigureReading, describedContent, describedIn, useFigureWords } from '../../platform/language/figureReadings.js';
import { joinFigureSays } from '../../platform/language/figureSay.js';
import { figureName, namedIn, plotName } from '../../platform/language/figureNames.js';
import { graphReadOutApplies, useGraphReadOut, useReportGraphReadOut } from '../../platform/supports/graphReadOut.js';
import { axisTitleSay, axisTitleSentence, cleanAxisLabel } from './planeAxisTitles.js';

const POINT_LABEL_STYLE = Object.freeze({
  fill: 'var(--mm-graph-label)',
  stroke: 'var(--mm-graph-bg)',
  strokeWidth: 3,
  strokeLinejoin: 'round',
  paintOrder: 'stroke',
});

// Shared by every Batch A-D tool, so an unguarded window froze three labs at
// once. A step of 0/NaN never terminates, and a legitimate step across a huge
// window runs for billions of iterations; both are reachable from authored
// question JSON. 200 ticks is past the point axis labels stay readable.
// Minor gridlines are a readability aid, not data. Past this count they stop
// being countable squares and just grey the plot out, so we drop them.
const MAX_MINOR_LINES = 90;

const buildMinorTicks = (min, max, step) => {
  const first = Math.ceil(min / step) * step;
  const ticks = [];
  for (let value = first; value <= max + step * 0.001 && ticks.length < MAX_MINOR_LINES; value += step) {
    ticks.push(tidy(value));
  }
  return ticks;
};

// Square, and at the touch minimum. Zoom is intentionally button-driven. Mouse
// wheel and browser pinch belong to page navigation/magnification and must never
// silently rewrite the mathematical coordinate window.
const ZOOM_BUTTON = {
  minWidth: 44,
  minHeight: 44,
  border: '1px solid var(--mm-tint-border)',
  borderRadius: 8,
  background: 'var(--mm-surface)',
  color: 'var(--mm-primary-text)',
  fontWeight: 800,
  fontSize: 'calc(16 * var(--mm-px))',
  cursor: 'pointer',
};

const tidy = (value) => Number(Number(value).toFixed(6));
// The keyboard route, said before the plane has focus (AX32). The same route
// Graphing 2's directions give ("focus it and use the arrow keys and Enter").
const KEYBOARD_ROUTE_SENTENCE = 'From the keyboard, focus the grid and use the arrow keys and Enter.';
// One shared empty list standing in for every empty data prop, so the
// description memo below is not invalidated by a fresh `[]` default (or a
// caller's inline `[]`) on each render.
const NONE = [];
const orNone = (list) => (Array.isArray(list) && list.length ? list : NONE);

const DATA_TABLE_TOGGLE = {
  minHeight: 44,
  padding: '0 10px',
  border: '1px solid var(--mm-tint-border)',
  borderRadius: 8,
  background: 'var(--mm-surface)',
  color: 'var(--mm-primary-text)',
  fontSize: 'calc(13 * var(--mm-px))',
  fontWeight: 600,
  cursor: 'pointer',
};
const DATA_CELL = { border: '1px solid var(--mm-tint-border)', padding: '3px 8px', textAlign: 'left' };
// A block-level span, not a paragraph: the plane can sit inside a card that is
// itself a button, where only phrasing content is valid.
const AXIS_TITLE = {
  display: 'block',
  margin: '0 0 4px',
  fontSize: 'calc(13 * var(--mm-px))',
  fontWeight: 700,
  lineHeight: 1.35,
  color: 'var(--mm-text)',
  overflowWrap: 'anywhere',
};
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

// `Math.round(v / step) * step` reintroduces float noise for steps like 0.1,
// which would then render as "0.30000000000000004" in the coordinate readout.
const snapValue = (value, step) => {
  const size = Number(step);
  if (!Number.isFinite(value)) return null;
  if (!Number.isFinite(size) || size <= 0) return tidy(value);
  return tidy(Math.round(value / size) * size);
};

const pointXY = (point) => {
  const coordinates = readGraphPointCoordinates(point);
  return coordinates || [Number.NaN, Number.NaN];
};
const formatCoordinate = (point) => { const [x, y] = pointXY(point); return `(${tidy(x)}, ${tidy(y)})`; };

// Tools pass curves inline (`functions={[(x) => …]}`), a new array every
// render, which re-ran the description memo — sampling every curve — on every
// render (PR #454 review M2). The same curves, judged by what they draw at a
// few points across the window, keep the same array.
const SIGNATURE_SAMPLES = 13;
const curveSignature = (fns, lo, hi) => fns.map((fn) => {
  let out = '';
  for (let i = 0; i < SIGNATURE_SAMPLES; i += 1) {
    const x = lo + ((hi - lo) * (i + 0.37)) / SIGNATURE_SAMPLES;
    let y;
    try { y = fn(x); } catch { y = NaN; }
    out += `${Number.isFinite(y) ? Number(y).toPrecision(8) : 'x'},`;
  }
  return out;
}).join('|');
const useStableFunctions = (fns, lo, hi) => {
  const signature = curveSignature(fns, lo, hi);
  const kept = useRef({ signature: null, fns });
  if (kept.current.signature !== signature) kept.current = { signature, fns };
  return kept.current.fns;
};

export default function CoordinatePlane({
  xMin: domainXMin = -10, xMax: domainXMax = 10, yMin: domainYMin = -10, yMax: domainYMax = 10,
  width = 560, height: authoredHeight = 380,
  // EQUAL UNITS (student pass 3, R-1). Off by default. When on, the plane's
  // HEIGHT follows the window so one unit is the same length on both axes and
  // a right angle looks like one. The window, the snap and every plotted
  // coordinate are unchanged: only pixels move.
  equalUnits = false,
  xTickStep = null, yTickStep = null,
  points = [], lines = [], functions = [], polylines = [], regions = [], verticalLines = [], horizontalLines = [],
  // NAMES ON THE CURVES (WCAG 1.4.1, platform/graph/curveLabels.js). Where two
  // lines differ only by colour, each is named beside itself: a line's or a
  // polyline's `label` ("y = x"), `functionLabels[i]` for `functions[i]`
  // ("f", "f⁻¹"), and `curveLabels` for what a tool draws itself as children
  // ({ label, points } in graph units). `tag: true` rings the name (a
  // constraint's number, which a bare digit beside a line would not say), in
  // the curve's `stroke`.
  functionLabels = [],
  curveLabels = [],
  // Words a tool writes on the plane itself, beside its points, as children
  // ({ x, y, label } in graph units; `dx`, `dy` from there to where the text
  // starts and `textSize`, in viewBox units): the Systems Workspace's build
  // mode writes a test point's coordinates, "Your point", a vertex's letter, a
  // handle's number. The curves' names keep clear of them, as of the plane's
  // own point names.
  toolLabels = [],
  onPlot = null,
  // The tool's count after a plot, said with it ("2 of 2 points plotted.").
  // Optional: without it a screen reader hears what the plot did and no count.
  plotProgress = '',
  // Given, an existing point can be picked up and moved instead of only being
  // replaced by plotting a new one. Optional: a tool that does not own indexed
  // points simply keeps the plot-only behaviour.
  onMovePoint = null,
  // Whole numbers by default: an Algebra I student asked to plot (3, -2) should
  // never be able to land on (3, -1.5). Tools pass 0.5/0.25 only when the
  // question genuinely lives between the gridlines.
  snapStep = 1,
  // One axis's own step, where the two scales differ (x in weeks, y in tens of
  // dollars): one step for both cannot reach (1, 35) and (0, 25) alike. Left
  // out, or not a positive number, that axis uses snapStep.
  xSnapStep = null,
  ySnapStep = null,
  cursorLabel = 'Point',
  // COORDINATE READOUT — ON BY DEFAULT, OFF WHERE READING THE PLANE IS THE ANSWER.
  //
  // Normally the plane tells a student what they are aiming at, because landing
  // accurately on (3, -2) is the task and a misread axis is not what is being
  // assessed. But a question that asks a student to CLICK the x-intercept and
  // then WRITE it as an ordered pair is assessing exactly that reading, and a
  // chip printing "(4, 0)" the moment they touch it answers the second half for
  // them.
  //
  // Set false there. Gridlines, axis numbers and the crosshair all STAY —
  // counting gridlines is the skill, and hiding the grid would not make the
  // question harder, only unanswerable. What goes is the numeric readout.
  //
  // The screen-reader announcement is deliberately NOT suppressed. It is not a
  // hint, it is the only rendering of the plane a blind student has, and taking
  // it away makes the question impossible rather than harder. A sighted student
  // reads position off the axes; a screen-reader student reads it off the live
  // region. Both are reading the plane.
  revealCoordinates = true,
  // Static source graphs can deliberately assess reading coordinates. In that
  // mode the points must not react to hover/touch at all: no growth, no chip,
  // and no accidental coordinate reveal. Default remains true for every
  // existing plane.
  pointHoverEnabled = true,
  // The plane's name: text, or { text, say } where a tool builds it from its
  // own messages (figureNames.js). A Spanish reading says it in Spanish (AX05,
  // slice 4); the platform's own names are messages already.
  ariaLabel = 'Coordinate plane',
  // EVERY PLANE CAN BE OPENED FULL WINDOW.
  //
  // This component is the plane behind fifteen surfaces, so the squeeze that
  // made one Path graph 587px wide on a 1366px Chromebook applies to all of
  // them: a card, then a tool shell, then a sidebar of controls, each cap
  // individually reasonable. Enlarging is safe here because the SVG scales from
  // its viewBox and every click is converted through getBoundingClientRect at
  // event time, so plotting stays accurate at any size.
  //
  // Set false where the plane sits INSIDE another control. A button nested in a
  // button is invalid markup, and the enlarge press would also fire the card
  // selection underneath it.
  //
  // A PLANE THE STUDENT PLOTS ON NEVER ENLARGES ITSELF, whatever this says.
  // The enlarged view is a modal, and this component holds only the plane — the
  // Check button, the task list and the feedback all belong to the tool around
  // it and stay behind the backdrop. Enlarging a read-only graph to look at it
  // is complete; enlarging a plane you are answering with is a dead end you
  // have to close before you can submit. Tools whose plane is interactive wrap
  // their whole split instead, so the controls come with it.
  enlargeable = true,
  // Intentional mathematical viewport zoom. Null means decide from context: a
  // plotting plane gets visible +/- controls, while a read-only figure normally
  // keeps its authored frame. Crucially, this permission applies only to those
  // explicit controls. Mouse wheel, trackpad scroll, and browser pinch remain
  // native page/browser gestures and never mutate xMin/xMax/yMin/yMax.
  panZoom = null,
  // Something that changes when the QUESTION changes. Needed because the tool
  // is not remounted between questions, and resetting on the bound values alone
  // misses the common case of two questions sharing a window: a student who
  // intentionally zoomed with the buttons on one should not arrive zoomed into
  // the next.
  viewResetKey = null,
  // The gesture/keyboard paragraph under an interactive plane. A tool that
  // shows several planes side by side (three graphs of one line) says it once
  // above them instead of five lines under every plane. The screen-reader
  // readout of the cursor is separate and always stays.
  //
  // 'keyboard': only the keyboard route — a short line before the plane has
  // focus, the fuller sentence from its first keyboard focus. For a tool whose
  // current step already says, beside the plane, what a tap does — a standing
  // gesture line under the plane would say it twice, for the whole question.
  showPlotHelp = true,
  // A read-only plane whose points the student must READ (a GIVEN graph)
  // draws the same snap-step minor grid a plotting plane does. Without it,
  // (3, -1) sits between gridlines two units apart and has to be guessed.
  readableGrid = false,
  // WHAT A SCREEN READER HEARS BEYOND THE NAME (WCAG 1.1.1).
  //
  // By default the plane describes itself from the data it draws
  // (platform/language/graphDescription.js): the window, each line, curve,
  // guide, shape and point, read at the grid's resolution and never as an
  // equation. Authored alt text, when a caller has it, wins.
  description = null,
  // WHETHER THE DESCRIPTION MAY STATE FEATURE VALUES (axis crossings, high and
  // low points, positions) and offer the data table. While a question can be
  // answered it may not: "crosses the y-axis at −4" answers "What is the
  // y-intercept?" for anyone with a screen reader on. Null decides, failing
  // closed: values only once the question is closed (QuestionLifecycle
  // terminal). A screen that asks nothing (a report, a solution review) passes
  // true; an authored `description` always wins.
  describeFeatures = null,
  // What the tool draws as `children`, in its own words: { kinds, features }
  // (graphDescription.js `toolMarks`). The plane says `kinds` while the
  // question can be answered and `features` once it may state values.
  toolMarks = null,
  // The "Show data table" disclosure under a read-only plane. Only where
  // feature values may be stated, never where the plane withholds coordinates
  // (revealCoordinates or pointHoverEnabled false), and left out automatically
  // inside another control (a graph card that is itself a button), where a
  // nested button is invalid.
  dataTable = true,
  // WHAT EACH AXIS MEASURES in a real-world question ("Time (hours)"). Drawn
  // as a caption beside its axis — y above the plane, x below it — rather
  // than inside the SVG, so the padding, the tick labels and the click-to-
  // coordinate mapping are exactly what they are without one. Empty draws
  // nothing and leaves the description as it was.
  xAxisTitle = '',
  yAxisTitle = '',
  // The letters at the ends of the axes, when the item's variables are not x
  // and y (systemAxisNames.js: s and a for student and adult tickets).
  axisNames = null,
  children,
}) {
  const insideParentWorkView = useHasParentWorkView();
  // An enclosing activity owns enlargement. This automatic guard makes it
  // impossible for a newly wrapped tool to open a graph-only Work View inside
  // the activity Work View, even if an older call site omitted the opt-out.
  enlargeable = enlargeable && !insideParentWorkView;
  const pad = 42;
  const innerW = width - pad * 2;
  const height = equalUnits ? equalUnitPlaneHeight({ width, pad, xMin: domainXMin, xMax: domainXMax, yMin: domainYMin, yMax: domainYMax, fallback: authoredHeight }) : authoredHeight;
  const innerH = height - pad * 2;
  const interactive = typeof onPlot === 'function';
  // The plane's name and its English (figureNames.js, AX05 slice 4).
  const name = figureName(ariaLabel);
  const nameText = name.text;

  const domain = { xMin: domainXMin, xMax: domainXMax, yMin: domainYMin, yMax: domainYMax };
  const [view, setView] = useState(null);
  const zoomable = panZoom == null ? interactive : Boolean(panZoom);
  const xMin = view ? view.xMin : domainXMin;
  const xMax = view ? view.xMax : domainXMax;
  const yMin = view ? view.yMin : domainYMin;
  const yMax = view ? view.yMax : domainYMax;

  /*
   * A fresh question means a fresh view. Attempts on the SAME question keep it:
   * a student who intentionally used the zoom buttons to place a point carefully
   * should not be thrown back out when they try again.
   */
  useEffect(() => { setView(null); }, [viewResetKey, domainXMin, domainXMax, domainYMin, domainYMax]);
  const canMovePoints = interactive && typeof onMovePoint === 'function';
  const [pointerPreview, setPointerPreview] = useState(null);
  const [keyboardCursor, setKeyboardCursor] = useState(null);
  const [hoveredPointIndex, setHoveredPointIndex] = useState(null);
  const [keyboardActive, setKeyboardActive] = useState(false);
  // KEYBOARD MOVE (keyboard sweep S6). Which placed point the keyboard has
  // picked up — the keyboard twin of `dragIndex` — so a misplaced point is
  // moved, not only fixable with Undo. Null while the keyboard is plotting.
  const [keyboardHeldIndex, setKeyboardHeldIndex] = useState(null);
  // A held point is an index into `points`: a new question or a changed set
  // of points puts it down rather than move the wrong one.
  useEffect(() => { setKeyboardHeldIndex(null); }, [viewResetKey, points.length]);
  // Keyboard focus on the plane (Tab, not a click): shows the keyboard help.
  const [keyboardHelpVisible, setKeyboardHelpVisible] = useState(false);
  // A new question starts without the keyboard sentence until the plane has keyboard focus again.
  useEffect(() => { setKeyboardHelpVisible(false); }, [viewResetKey]);
  // Which existing point the finger or mouse currently has hold of, and where it
  // has been dragged to. Null when the gesture is placing a new point instead.
  const [dragIndex, setDragIndex] = useState(null);
  const [gestureActive, setGestureActive] = useState(false);
  // UNDER A FINGER (N60, planeTouch.js). Whether the preview is a finger's,
  // so its chip goes above the fingertip; and the point it showed last, which
  // is the point a finger's lift lands (a ref, so the lift reads the latest).
  const [previewByTouch, setPreviewByTouch] = useState(false);
  const shownPointRef = useRef(null);
  // CONTENT ON HOVER (WCAG 1.4.13). The pointer's crosshair, its coordinate
  // chip and a hovered point's coordinates are drawn over the plot, so Escape
  // puts them away without the pointer or focus moving. They come back when
  // the student acts on the plane again: a press, an arrow key, Enter, or the
  // pointer leaving and coming back. Escape still does what it did (Work View
  // closes on it): one key, never two, to leave. The keyboard crosshair is the
  // student's own cursor, put there by the arrow keys, so it stays.
  const [readoutDismissed, setReadoutDismissed] = useState(false);

  // WHAT A PLOT DID, SAID ONCE (plotAnnouncement.js). The points before a plot
  // are kept until the tool hands the plane its points after it; the sentence
  // replaces the crosshair readout in the live region until the crosshair
  // moves again.
  const plotCommitRef = useRef(null);
  const [plotAnnouncement, setPlotAnnouncement] = useState('');
  const commitPlot = (point) => {
    plotCommitRef.current = { point, before: points.map(pointXY) };
    onPlot(point);
  };
  useEffect(() => {
    const commit = plotCommitRef.current;
    if (!commit) return;
    plotCommitRef.current = null;
    setPlotAnnouncement(describePlot({ point: commit.point, before: commit.before, after: points.map(pointXY), progress: plotProgress }));
  }, [points, plotProgress]);

  // The plotting rectangle clips the MATHEMATICS — lines, curves, regions —
  // and nothing else. A line is drawn from xMin to xMax whatever its slope, so
  // y = 2x − 4 on a −6..6 window ran up through the top padding and over the
  // axis labels and the card (student UX pass, R-8). Axis numbers are the
  // border and stay outside the clip; points and drag handles stay outside it
  // too, so a point on the edge is never cut in half. Sanitised because
  // useId's colons are not safe inside url(#…).
  const clipId = `mm-plot-clip-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const plotClip = `url(#${clipId})`;
  const showPlotHelpHere = usePlotHelpSlot(interactive && showPlotHelp);

  const sx = (x) => pad + ((Number(x) - xMin) / (xMax - xMin)) * innerW;
  const sy = (y) => height - pad - ((Number(y) - yMin) / (yMax - yMin)) * innerH;
  const xStep = Number(xTickStep) > 0 ? Number(xTickStep) : niceStep(xMax - xMin);
  const yStep = Number(yTickStep) > 0 ? Number(yTickStep) : niceStep(yMax - yMin);
  const xTicks = majorTicks(xMin, xMax, xStep);
  const yTicks = majorTicks(yMin, yMax, yStep);

  // Minor lines sit at the resolution the student can actually click, so the
  // grid tells the truth about where a point can land.
  // [across, up]: the same number twice unless an axis has its own step.
  const positiveStep = (step) => Number.isFinite(Number(step)) && Number(step) > 0;
  const xSnap = positiveStep(xSnapStep) ? Number(xSnapStep) : snapStep;
  const ySnap = positiveStep(ySnapStep) ? Number(ySnapStep) : snapStep;
  const minorStep = [xSnap, ySnap].map((step) => (positiveStep(step) ? Number(step) : 1));
  const [xMinorStep, yMinorStep] = minorStep;
  const showMinorGrid = (interactive || readableGrid)
    && (xMax - xMin) / xMinorStep <= MAX_MINOR_LINES
    && (yMax - yMin) / yMinorStep <= MAX_MINOR_LINES
    && (xMinorStep < xStep || (xMinorStep !== yMinorStep && yMinorStep < yStep));
  const xMinor = showMinorGrid ? buildMinorTicks(xMin, xMax, xMinorStep) : [];
  const yMinor = showMinorGrid ? buildMinorTicks(yMin, yMax, yMinorStep) : [];

  // Keep the tick labels visible when the origin is scrolled out of the window
  // instead of letting them render off the edge of the plot.
  const axisY = clamp(sy(0), pad + 4, height - pad - 4);
  const axisX = clamp(sx(0), pad + 4, width - pad - 4);
  const originVisible = xMin <= 0 && xMax >= 0 && yMin <= 0 && yMax >= 0;

  const pathForFunction = (fn) => {
    const coords = [];
    const samples = 220;
    for (let i = 0; i <= samples; i += 1) {
      const x = xMin + ((xMax - xMin) * i) / samples;
      const y = fn(x);
      if (Number.isFinite(y) && y >= yMin - 2 && y <= yMax + 2) coords.push([sx(x), sy(y)]);
      else coords.push(null);
    }
    let d = '';
    let open = false;
    coords.forEach((point) => {
      if (!point) { open = false; return; }
      d += `${open ? ' L' : ' M'} ${point[0]} ${point[1]}`;
      open = true;
    });
    return d;
  };

  const graphPointFromEvent = (event) => {
    const rect = event.currentTarget.getBoundingClientRect();
    // A finger reaches a little past the grid's edge and is given a point
    // inside the window drawn (planeTouch.js, N60). A mouse, a pen and the
    // keyboard keep plain rounding.
    const finger = event.pointerType === 'touch';
    const point = clientPointToGraphCoordinate({
      clientX: event.clientX,
      clientY: event.clientY,
      rect,
      viewBoxWidth: width,
      viewBoxHeight: height,
      padding: pad,
      xMin,
      xMax,
      yMin,
      yMax,
      reach: finger ? FINGER_REACH_PX / viewBoxRenderScale({ rect, viewBoxWidth: width, viewBoxHeight: height }) : 0,
    });
    if (!point) return null;
    const x = finger ? snapInsideWindow(point.x, xSnap, xMin, xMax) : snapValue(point.x, xSnap);
    const y = finger ? snapInsideWindow(point.y, ySnap, yMin, yMax) : snapValue(point.y, ySnap);
    if (x == null || y == null) return null;
    // CLAMPED TO THE AUTHORED DOMAIN, not to the current view. Intentional
    // button zoom must not become a way to answer outside the authored graph.
    return [clamp(x, domainXMin, domainXMax), clamp(y, domainYMin, domainYMax)];
  };

  /*
   * PRESS, DRAG, LIFT — the gesture a finger already expects.
   *
   * This used to be a bare click. On a phone that means the point lands wherever
   * the finger first touched down, which is under the finger and therefore
   * unseen; a student aiming at (4, -1) found out where they had actually hit
   * only after letting go. Now the press starts a placement, the preview follows
   * the finger, and the point is committed on LIFT — so what a student sees
   * before releasing is what they get, and they can slide to correct it without
   * ever having plotted wrong.
   *
   * The same gesture picks up an existing point when the tool accepts moves, so
   * a misplaced point is dragged rather than re-plotted.
   */
  // How far the explicit zoom buttons may move the window. Zooming in past a
  // few grid steps leaves a student with no landmarks; zooming out past a few
  // domain widths shrinks the axes back into uselessness.
  const MIN_SPAN_STEPS = 4;
  const MAX_DOMAIN_MULTIPLE = 2;

  const clampSpan = (span, domainSpan, step) => Math.min(
    Math.max(span, step * MIN_SPAN_STEPS),
    domainSpan * MAX_DOMAIN_MULTIPLE,
  );

  const applyZoom = (factor, focus = null) => {
    if (!zoomable) return;
    setView((current) => {
      const from = current || domain;
      const xSpan = clampSpan((from.xMax - from.xMin) * factor, domainXMax - domainXMin, xMinorStep);
      const ySpan = clampSpan((from.yMax - from.yMin) * factor, domainYMax - domainYMin, yMinorStep);
      const fx = focus && Number.isFinite(focus[0]) ? focus[0] : (from.xMin + from.xMax) / 2;
      const fy = focus && Number.isFinite(focus[1]) ? focus[1] : (from.yMin + from.yMax) / 2;
      const ratioX = (fx - from.xMin) / Math.max(1e-9, from.xMax - from.xMin);
      const ratioY = (fy - from.yMin) / Math.max(1e-9, from.yMax - from.yMin);
      return {
        xMin: fx - xSpan * ratioX, xMax: fx + xSpan * (1 - ratioX),
        yMin: fy - ySpan * ratioY, yMax: fy + ySpan * (1 - ratioY),
      };
    });
  };

  const resetView = () => setView(null);
  // Reset view disables itself on the press that resets: it keeps the focus
  // instead of dropping it to the page (A11Y-2).
  const resetViewAvailability = useFocusSafeDisabled(Boolean(view));

  // WHICH POINT A PRESS PICKS UP (planeTouch.js). `graphPoint` is already on
  // the grid, and it picks up only a point whose own grid point it is (the
  // nearest one, for a point between grid lines); a press on another grid
  // point places a new point. A fixed 18 drawing units reached the rows above
  // and below on a −10 to 10 grid (14.8 apart), so a press there moved the
  // point instead. Two points on one grid point: the nearer.
  const pointIndexNear = (graphPoint) => {
    if (!canMovePoints || !graphPoint) return null;
    let best = null;
    let bestDistance = Infinity;
    points.forEach((point, index) => {
      if (point?.movable === false || point?.marker) return;
      const [px, py] = pointXY(point);
      if (!Number.isFinite(px) || !Number.isFinite(py)) return;
      if (!pressPicksUpPoint(graphPoint, [px, py], minorStep)) return;
      const distance = Math.hypot(sx(px) - sx(graphPoint[0]), sy(py) - sy(graphPoint[1]));
      if (distance < bestDistance) { bestDistance = distance; best = index; }
    });
    return best;
  };

  const handlePointerDown = (event) => {
    if (!interactive) return;
    const point = graphPointFromEvent(event);
    if (!point) return;
    plotCommitRef.current = null;
    setPlotAnnouncement('');
    setKeyboardActive(false);
    setReadoutDismissed(false);
    setGestureActive(true);
    setDragIndex(pointIndexNear(point));
    setPreviewByTouch(event.pointerType === 'touch');
    shownPointRef.current = point;
    setPointerPreview(point);
    // Capture so the gesture survives the finger leaving the plane's bounds —
    // without it a drag toward the edge silently stops updating. If the browser
    // takes the gesture for page scroll/pinch it will send pointercancel instead.
    try { event.currentTarget.setPointerCapture?.(event.pointerId); } catch { /* not fatal */ }
  };

  const handlePointerMove = (event) => {
    if (!interactive) return;
    setKeyboardActive(false);
    const point = graphPointFromEvent(event);
    setPreviewByTouch(event.pointerType === 'touch');
    shownPointRef.current = point;
    setPointerPreview(point);
  };

  const handlePointerUp = (event) => {
    if (!interactive || !gestureActive) return;
    // A finger lands the point its chip showed: lifting rolls the fingertip,
    // and on a phone a unit is 8 px high, so the lift's own position can be a
    // row off the point the student saw (N60). A mouse lands where it is let go.
    const point = event.pointerType === 'touch' ? shownPointRef.current : (graphPointFromEvent(event) || pointerPreview);
    const movedIndex = dragIndex;
    setGestureActive(false);
    setDragIndex(null);
    try { event.currentTarget.releasePointerCapture?.(event.pointerId); } catch { /* not fatal */ }
    if (!point) return;
    if (movedIndex != null) onMovePoint(movedIndex, point);
    else commitPlot(point);
    // A finger leaves no cursor behind, so the preview goes with it. A mouse
    // keeps hovering, and its next move re-establishes the preview anyway.
    if (event.pointerType === 'touch') setPointerPreview(null);
  };

  const handlePointerCancel = () => {
    setGestureActive(false);
    setDragIndex(null);
    shownPointRef.current = null;
    setPointerPreview(null);
  };

  const handlePointerLeave = () => {
    if (gestureActive) return;
    setPointerPreview(null);
    setHoveredPointIndex(null);
    setReadoutDismissed(false);
  };

  // THE KEYBOARD'S CROSSHAIR STANDS ON THE GRID (planeTouch.js). It starts at
  // the grid point nearest the origin and moves a grid step a key. At an edge
  // it stops at the last grid line inside the window, which once zoomed in
  // can end between two: it stopped at the edge itself, and Enter plotted
  // (4.571429, 0). Zoomed out, it stops at the authored graph's edge, where a
  // press lands. A crosshair a zoom has left outside comes back to the grid.
  const keyboardSpot = (point) => keyboardGridPoint(point, minorStep, { xMin, xMax, yMin, yMax }, domain);

  const moveKeyboardCursor = (dx, dy) => {
    plotCommitRef.current = null;
    setPlotAnnouncement('');
    setKeyboardActive(true);
    setReadoutDismissed(false);
    setPointerPreview(null);
    setKeyboardCursor((current) => {
      const base = keyboardSpot(current || [0, 0]);
      return keyboardSpot([base[0] + dx * xMinorStep, base[1] + dy * yMinorStep]);
    });
  };

  const handleKeyDown = (event) => {
    if (!interactive) return;
    const large = event.shiftKey ? 5 : 1;
    switch (event.key) {
      case 'ArrowLeft': event.preventDefault(); moveKeyboardCursor(-large, 0); break;
      case 'ArrowRight': event.preventDefault(); moveKeyboardCursor(large, 0); break;
      case 'ArrowUp': event.preventDefault(); moveKeyboardCursor(0, large); break;
      case 'ArrowDown': event.preventDefault(); moveKeyboardCursor(0, -large); break;
      case 'Enter':
      case ' ': {
        event.preventDefault();
        // Never a point off the grid: where the crosshair stands, or its
        // nearest grid point inside the window when a zoom has left it outside.
        const target = keyboardSpot(keyboardCursor || [0, 0]);
        setKeyboardCursor(target);
        setKeyboardActive(true);
        setReadoutDismissed(false);
        // Holding a point: Enter drops it where the crosshair is.
        if (keyboardHeldIndex != null) {
          const moved = keyboardHeldIndex;
          setKeyboardHeldIndex(null);
          onMovePoint(moved, [clamp(target[0], domainXMin, domainXMax), clamp(target[1], domainYMin, domainYMax)]);
          break;
        }
        // On a point the tool lets the student move: pick it up, exactly as a
        // press on it does with a finger or mouse.
        const onPoint = canMovePoints ? pointIndexNear(target) : null;
        if (onPoint != null) { setKeyboardHeldIndex(onPoint); break; }
        commitPlot(target);
        break;
      }
      case 'Escape':
        // Put a held point back without moving it — and keep the Escape from
        // also closing Work View around the plane.
        if (keyboardHeldIndex != null) {
          event.preventDefault();
          event.stopPropagation();
          setKeyboardHeldIndex(null);
        }
        break;
      default: break;
    }
  };

  /*
   * GRAPHS SPEAK. The name stays short ("Coordinate plane"); what is drawn
   * goes in the accessible description, so two graphs on one screen no longer
   * announce identically. Memoised on the data, so a crosshair moving across an
   * interactive plane does not resample every curve. Marks a tool draws itself
   * as `children` cannot be read from data, and the text says so rather than
   * pretending the list is complete.
   *
   * ONLY MARKS THAT ARE DRAWN (AX05, slice 4). A drawing that draws nothing is
   * no marks: a Path stimulus hands over its curves' drawing function whether
   * it has a curve or not, and every stimulus graph said "It also shows marks
   * drawn by the activity that are not listed here." The drawing is made once,
   * here, and the svg below draws the same. A tool that says in its own words
   * what it draws (`toolMarks`) is heard whenever it hands over a drawing, an
   * empty one too: "No region is shaded yet." is what it shows.
   */
  const toolDrawing = typeof children === 'function' ? children({ sx, sy, pad, innerW, innerH, width, height, plotClip }) : children;
  const toolDraws = React.Children.toArray(toolDrawing).length > 0;
  const hasToolMarks = toolDraws || (Boolean(toolMarks) && typeof children === 'function');
  const describedPoints = orNone(points);
  const describedLines = orNone(lines);
  const describedFunctions = useStableFunctions(orNone(functions), xMin, xMax);
  const describedPolylines = orNone(polylines);
  const describedRegions = orNone(regions);
  const describedVerticals = orNone(verticalLines);
  const describedHorizontals = orNone(horizontalLines);
  const { positionsReadable: questionClosed } = useQuestionLifecycle();
  // GRAPH READ-OUT (AX03): a student whose plan gives it hears the full
  // reading while the question is open (graphReadOut.js). Only the words: the
  // data table below stays the closed question's.
  const graphReadOut = useGraphReadOut();
  const readOut = graphReadOutApplies({ enabled: graphReadOut.enabled, closed: questionClosed, explicit: describeFeatures });
  const descriptionDetail = (describeFeatures == null ? questionClosed || readOut : describeFeatures === true) ? 'features' : 'kinds';
  // A tool's words may be a reading ({ text, say }, AX05 slice 3) built on
  // every render: the description follows what they say, not the object.
  const toolMarksKey = JSON.stringify([toolMarks?.kinds ?? null, toolMarks?.features ?? null]);
  const generatedDescription = useMemo(() => describeCoordinatePlane({
    xMin, xMax, yMin, yMax, xTickStep, yTickStep, snapStep, xSnapStep, ySnapStep,
    detail: descriptionDetail,
    minorGridDrawn: showMinorGrid,
    listPlottedPoints: interactive,
    points: describedPoints,
    lines: describedLines,
    functions: describedFunctions,
    polylines: describedPolylines,
    regions: describedRegions,
    verticalLines: describedVerticals,
    horizontalLines: describedHorizontals,
    label: nameText,
    hasUndescribedMarks: hasToolMarks,
    toolMarks: hasToolMarks ? toolMarks : null,
    emptyText: interactive ? 'Nothing is plotted yet.' : 'Nothing is plotted.',
  }), [
    xMin, xMax, yMin, yMax, xTickStep, yTickStep, snapStep, xSnapStep, ySnapStep,
    describedPoints, describedLines, describedFunctions, describedPolylines, describedRegions, describedVerticals, describedHorizontals,
    nameText, hasToolMarks, interactive, descriptionDetail, showMinorGrid, toolMarksKey,
  ]);
  const authoredDescription = typeof description === 'string' ? description.trim() : '';
  const axisTitles = { x: cleanAxisLabel(xAxisTitle), y: cleanAxisLabel(yAxisTitle) };
  // The captions are hidden from assistive technology, so the description is
  // where a screen reader and Read Aloud hear what the axes measure. With the
  // read-out, an author's description (written not to give the answer away) is
  // followed by the full reading.
  const readOutReading = readOut && generatedDescription.detail === 'features' ? generatedDescription.description : '';
  const spokenDescription = [axisTitleSentence(axisTitles), authoredDescription || generatedDescription.description, authoredDescription ? readOutReading : '']
    .filter(Boolean).join(' ');
  // The same reading as messages, for Read aloud in the reader's language
  // (AX05), the full reading included. An author's description has none: it
  // is read in English, and the reader says so.
  const spokenSay = authoredDescription ? null : joinFigureSays(axisTitleSay(axisTitles), generatedDescription.say);
  // What a screen reader hears: the same description, in Spanish (lang="es")
  // where those messages can say it all (AX05, slice 2).
  const figureWords = useFigureWords();
  const described = describedIn(figureWords, spokenDescription, spokenSay);
  // Its name, in the same language and marked with it where its messages say
  // it all (AX05, slice 4): a plane the student plots on also says how.
  const named = namedIn(figureWords, interactive ? plotName(name, { movable: canMovePoints }) : name);
  useReportGraphReadOut(Boolean(readOutReading));
  // IDREFs, not url(#…), so useId's own characters are fine here.
  const descriptionUid = useId();
  const descriptionId = `mm-plane-desc-${descriptionUid}`;
  // A Spanish name holding the item's English words (an axis title) is said
  // from a hidden element that marks them lang="en" (namedIn's parts, AX05).
  // It is read only through the name, even inside a card button, so a
  // button's own name cannot hold it twice.
  const nameId = `mm-plane-name-${descriptionUid}`;
  const dataTableId = `mm-plane-table-${descriptionUid}`;
  const [dataTableOpen, setDataTableOpen] = useState(false);
  // Null until measured: the toggle must never render, even for one frame,
  // inside a control it would be nested in.
  const planeRef = useRef(null);

  // The pointer's readout hears Escape wherever focus is (the plane, a field,
  // a button), so the document listens while it shows. It only puts the
  // readout away; the key still does whatever else it does there. (An Escape
  // that puts a held point back stops at the plane and is not heard here.)
  const pointerReadoutShowing = !readoutDismissed && !keyboardActive
    && (pointerPreview != null || (pointHoverEnabled && revealCoordinates && hoveredPointIndex != null));
  useEffect(() => {
    if (!pointerReadoutShowing) return undefined;
    const doc = planeRef.current?.ownerDocument;
    if (!doc) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') setReadoutDismissed(true);
    };
    doc.addEventListener('keydown', onKey);
    return () => doc.removeEventListener('keydown', onKey);
  }, [pointerReadoutShowing]);
  const [insideControl, setInsideControl] = useState(null);
  useLayoutEffect(() => {
    const host = planeRef.current?.parentElement;
    setInsideControl(Boolean(host?.closest?.('button, a[href], label, [role="button"], [role="link"], [role="option"]')));
  }, []);
  // How wide the plane is drawn, so its text can keep a readable size on a
  // phone (planeTextScale.js, TOOL-11). Null until measured: authored sizes.
  const [renderedWidth, setRenderedWidth] = useState(null);
  useLayoutEffect(() => {
    const element = planeRef.current;
    if (!element) return undefined;
    const measure = () => {
      const next = element.getBoundingClientRect?.().width || 0;
      if (next > 0) setRenderedWidth((current) => (current != null && Math.abs(current - next) < 1 ? current : next));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const svgFont = (size) => planeFontSize(size, width, renderedWidth);
  // A dot grows the way the text does, so it is not a 7px speck on a phone
  // (PH09); every dot by the same factor, so a tool's bigger and smaller dots
  // (Sequence Explorer's two series) stay bigger and smaller.
  const dotGrowth = planeDotGrowth(width, renderedWidth);
  const dotRadius = (radius) => radius * dotGrowth;
  // The first labelled number under the x axis on the y axis, and the first
  // along the x axis to the right of the y axis: what the origin's "0" must
  // not touch.
  const firstYBelow = yTicks.filter((y) => y < 0).reduce((nearest, y) => (nearest === null || y > nearest ? y : nearest), null);
  const firstXRight = xTicks.filter((x) => x > 0).reduce((nearest, x) => (nearest === null || x < nearest ? x : nearest), null);
  const originSpot = originVisible
    ? originLabelPlacement({
      axisX,
      axisY,
      originFont: svgFont(10),
      tickFont: svgFont(11),
      firstBelow: firstYBelow === null ? null : { y: sy(firstYBelow), text: tidy(firstYBelow) },
      firstRight: firstXRight === null ? null : { x: sx(firstXRight), text: tidy(firstXRight) },
    })
    : null;
  const axisNumberBoxes = [
    ...xTicks.filter((x) => x !== 0).map((x) => axisNumberBox({ x: sx(x), y: axisY + baselineBelowAxis(svgFont(11), 17, 6), characters: String(tidy(x)).length, textSize: svgFont(11) })),
    ...yTicks.filter((y) => y !== 0).map((y) => axisNumberBox({ x: axisX - 9, y: sy(y) + 4, anchor: 'end', characters: String(tidy(y)).length, textSize: svgFont(11) })),
    ...(originVisible && originSpot ? [axisNumberBox({ x: originSpot.x, y: originSpot.y, anchor: originSpot.anchor, characters: 1, textSize: svgFont(10) })] : []),
  ];
  // Where each point's name is drawn. It keeps its old place (up and to the
  // right) unless that would cover another dot, another name, or a number on
  // an axis (planePointLabels.js: S1 under S2's dot, S2 on the 0).
  const labelSpots = placePointLabels({
    // Every dot keeps names off it; only a dot with a label gets a place.
    dots: points.map((point, index) => {
      if (!point || point.marker === 'arrow' || point.marker === 'open' || point.marker === 'closed') return null;
      let [pointX, pointY] = pointXY(point);
      if (dragIndex === index && pointerPreview) [pointX, pointY] = pointerPreview;
      else if (keyboardHeldIndex === index && keyboardCursor) [pointX, pointY] = keyboardCursor;
      if (!Number.isFinite(pointX) || !Number.isFinite(pointY)) return null;
      return { x: sx(pointX), y: sy(pointY), radius: dotRadius(resolvePointRadius(point, 6)), label: point.label || '' };
    }),
    textSize: svgFont(11),
    bounds: { left: 0, right: width, top: 0, bottom: height },
    avoid: axisNumberBoxes,
  });
  // A "0" under a point's name is worse than none: the axes and the dot say
  // where zero is (the same rule the origin follows for the numbers beside it).
  const originBox = originVisible && originSpot ? axisNumberBox({ x: originSpot.x, y: originSpot.y, anchor: originSpot.anchor, characters: 1, textSize: svgFont(10) }) : null;
  const originUnderLabel = Boolean(originBox) && labelSpots.some((spot, index) => spot && boxesTouch(placedLabelBox({ spot, label: points[index].label, textSize: svgFont(11) }), originBox));
  // NAMES ON THE CURVES (curveLabels.js), only where a curve has one: each
  // beside its own curve, clear of every dot, point name, axis number and line,
  // and nearer its own curve than any other. Every drawn line, curve, guide
  // and axis is kept clear of; only a named one gets a place.
  const curveNamed = lines.some((line) => line?.label) || functionLabels.some(Boolean)
    || polylines.some((entry) => entry?.label) || curveLabels.some((entry) => entry?.label);
  // Work View's opener over the plot's corner: no name goes under it.
  const openerCover = useCoveredByOpener(planeRef, width, curveNamed);
  // Placed again only when what the names are placed among changes: not for the readout following a pointer.
  const placeNames = useCurveLabelPlacer();
  const curveTextSize = svgFont(12);
  const inView = (path) => (Array.isArray(path) ? path : []).map((point) => pointXY(point))
    .filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y)).map(([x, y]) => [sx(x), sy(y)]);
  const namedCurves = curveNamed ? [
    ...lines.map((line) => ({
      label: line?.label || '', tag: line?.tag === true, stroke: line?.stroke,
      paths: [[[sx(xMin), sy(Number(line?.m) * xMin + Number(line?.b))], [sx(xMax), sy(Number(line?.m) * xMax + Number(line?.b))]]],
    })),
    ...functions.map((fn, index) => ({ label: functionLabels[index] || '', paths: sampleFunctionRuns(fn, { xMin, xMax, yMin, yMax, sx, sy }) })),
    ...polylines.map((entry) => ({ label: entry?.label || '', tag: entry?.tag === true, stroke: entry?.stroke, paths: [inView(Array.isArray(entry) ? entry : entry?.points)] })),
    ...curveLabels.map((entry) => ({
      label: entry?.label || '', tag: entry?.tag === true, stroke: entry?.stroke,
      paths: (Array.isArray(entry?.paths) ? entry.paths : [entry?.points]).map(inView),
    })),
    // Guides and boundaries, kept clear of: a vertical one at its x (its style is the drawing's, below).
    ...verticalLines.map((line) => Number(typeof line === 'object' && line ? line.x : line))
      .filter(Number.isFinite).map((x) => ({ label: '', paths: [[[sx(x), pad], [sx(x), height - pad]]] })),
    ...horizontalLines.map((y) => ({ label: '', paths: [[[pad, sy(y)], [width - pad, sy(y)]]] })),
    ...(xMin <= 0 && xMax >= 0 ? [{ label: '', paths: [[[sx(0), pad], [sx(0), height - pad]]] }] : []),
    ...(yMin <= 0 && yMax >= 0 ? [{ label: '', paths: [[[pad, sy(0)], [width - pad, sy(0)]]] }] : []),
  ] : [];
  const curveLabelSpots = curveNamed ? placeNames({
    curves: namedCurves,
    dots: points.map((point, index) => {
      let [pointX, pointY] = pointXY(point);
      if (dragIndex === index && pointerPreview) [pointX, pointY] = pointerPreview;
      else if (keyboardHeldIndex === index && keyboardCursor) [pointX, pointY] = keyboardCursor;
      if (!Number.isFinite(pointX) || !Number.isFinite(pointY)) return null;
      const radius = dotRadius(resolvePointRadius(point, 6));
      return { x: sx(pointX), y: sy(pointY), radius: point?.marker ? Math.max(9, radius + 3) : radius + 2 };
    }),
    avoid: [
      ...axisNumberBoxes,
      ...labelSpots.map((spot, index) => (spot ? placedLabelBox({ spot, label: points[index].label, textSize: svgFont(11) }) : null)).filter(Boolean),
      ...toolLabels.map((entry) => {
        const [pointX, pointY] = pointXY(entry);
        if (!entry?.label || !Number.isFinite(pointX) || !Number.isFinite(pointY)) return null;
        const spot = { x: sx(pointX) + (Number(entry.dx) || 0), y: sy(pointY) + (Number(entry.dy) || 0), anchor: entry.anchor || 'start' };
        return placedLabelBox({ spot, label: String(entry.label), textSize: Number(entry.textSize) || 12 });
      }).filter(Boolean),
    ],
    hidden: openerCover ? [openerCover] : [],
    bounds: { left: pad, right: width - pad, top: pad, bottom: height - pad },
    textSize: curveTextSize,
  }) : [];
  const showDataTable = !interactive && dataTable !== false && insideControl === false
    && descriptionDetail === 'features' && !readOut && revealCoordinates !== false && pointHoverEnabled !== false
    && generatedDescription.tables.length > 0;

  // Escape puts away only what is drawn: the spoken readout below is the
  // plane a screen-reader student has, so it keeps following the cursor.
  const cursorAt = keyboardActive ? keyboardCursor : pointerPreview;
  const preview = readoutDismissed ? null : cursorAt;
  const heldPoint = keyboardHeldIndex != null ? points[keyboardHeldIndex] : null;
  const previewText = heldPoint && keyboardCursor
    ? `Moving the point from ${formatCoordinate(heldPoint)} to ${formatCoordinate(keyboardCursor)}. Enter to drop it here, Escape to put it back.`
    : cursorAt ? `${cursorLabel} ${formatCoordinate(cursorAt)}` : '';

  // The readout chip flips to the other side of the cursor near the edges so it
  // never gets clipped by the plot border. Under a finger it sits above the
  // fingertip instead, sized to the coordinates it shows (planeTouch.js, N60).
  const chipByTouch = previewByTouch && !keyboardActive;
  const chip = useMemo(() => {
    if (!preview) return null;
    const cx = sx(preview[0]);
    const cy = sy(preview[1]);
    // Grows with the plane's text on a narrow plane (planeTextScale.js).
    const grow = planeFontSize(12, width, renderedWidth) / 12;
    // A mouse's or the keyboard cursor's chip keeps the width of its spoken
    // line ("Point (3, 4)"), as before; while the keyboard holds a point that
    // line is the whole move ("Moving the point from … Escape to put it
    // back."), about 90 characters, and a chip that wide covered the plane.
    const characters = chipByTouch ? formatCoordinate(preview).length + 2 : `${cursorLabel} ${formatCoordinate(preview)}`.length;
    const chipWidth = revealCoordinates ? Math.max(58, characters * 7.2) * grow : 0;
    const chipHeight = 22 * grow;
    const { left, top } = readoutChipSpot({
      cx, cy, chipWidth, chipHeight, planeWidth: width, planeHeight: height, touch: chipByTouch, scale: renderedWidth ? renderedWidth / width : 1,
    });
    return { cx, cy, left, top, chipWidth, chipHeight, fontSize: 12 * grow };
  }, [preview, cursorLabel, revealCoordinates, width, height, renderedWidth, chipByTouch, xMin, xMax, yMin, yMax]);

  /*
   * WHAT THIS PLANE CAN DO, TOLD TO WHOEVER IS HOLDING IT.
   *
   * A tool whose plane is interactive wraps its whole split in Work View and
   * passes `enlargeable={false}` here, so this component renders no shell of its
   * own to register Fit View and point editing with. Publishing them upward
   * keeps the camera reset wired to the code that owns the camera, instead of
   * every tool re-declaring a copy that goes stale the next time zoom changes.
   *
   * When this plane DOES render its own shell it publishes nothing: the nearest
   * port above belongs to an outer figure, and reporting a Fit button there for
   * a plane with its own would put the control two shells away from the graph
   * it moves.
   */
  const publishedCapabilities = useMemo(
    () => (enlargeable ? null : {
      // A read-only plane has no camera controls and can never leave its authored
      // frame, so advertising a permanently-disabled Fit button is a false
      // capability. Fit exists only when this plane actually owns a camera.
      fitView: zoomable ? { label: 'Fit View', onAction: resetView, disabled: !view, cameraOnly: true } : null,
      panZoom: zoomable ? { label: 'Pan and zoom', cameraOnly: true } : null,
      pointEditing: interactive ? { label: canMovePoints ? 'Plot and edit points' : 'Plot points', studentState: true } : null,
    }),
    // `resetView` closes over nothing that changes, so the identity of this
    // object follows the facts a student can see rather than the render count.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [enlargeable, Boolean(view), zoomable, interactive, canMovePoints],
  );
  usePublishWorkViewCapabilities(`coordinate-plane:${nameText}`, publishedCapabilities);

  const plane = (
    <div ref={planeRef} style={{ position: 'relative', width: '100%' }}>
      {axisTitles.y ? (
        <span className="mathmaster-plane-axis-title" data-plane-axis-title="y" aria-hidden="true" style={AXIS_TITLE}>
          ↑ y: {axisTitles.y}
        </span>
      ) : null}
      <svg
        className={interactive ? 'mathmaster-responsive-canvas mathmaster-touch-surface' : 'mathmaster-responsive-canvas'}
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="xMidYMid meet"
        role={interactive ? 'application' : 'img'}
        aria-label={named.parts ? undefined : named.text}
        aria-labelledby={named.parts ? nameId : undefined}
        lang={named.lang}
        aria-describedby={descriptionId}
        tabIndex={interactive ? 0 : undefined}
        // A plane that only shows a graph answers no press, slide, lift or
        // key (each of those returns at once without onPlot), so it carries
        // none of them: a press handler on a picture says a pointer can do
        // something there that the keyboard cannot, and the Tab walk counted
        // every read-only plane as a pointer-only control. Cancel and leave
        // stay on every plane: leaving puts a hovered point's readout away.
        onPointerDown={interactive ? handlePointerDown : undefined}
        onPointerMove={interactive ? handlePointerMove : undefined}
        onPointerUp={interactive ? handlePointerUp : undefined}
        onPointerCancel={handlePointerCancel}
        onPointerLeave={handlePointerLeave}
        onKeyDown={interactive ? handleKeyDown : undefined}
        onFocus={(event) => {
          let keyboard = false;
          try { keyboard = event.currentTarget.matches(':focus-visible'); } catch { keyboard = false; }
          if (keyboard) setKeyboardHelpVisible(true);
        }}
        // Leaving the plane puts down a held point and puts the keyboard
        // crosshair and its readout chip away (they stayed drawn over the
        // plotted points after Tab moved on); the cursor position is kept for
        // the next arrow key. The keyboard sentence STAYS once shown: hiding it
        // on blur shrank the page under the pointer, so a press on Check right
        // after plotting by keyboard released on the control below it and
        // was lost (pass 3, found on the phone with TOOL-7's readout).
        onBlur={() => { setKeyboardHeldIndex(null); setKeyboardActive(false); }}
        style={{
          // `maxHeight` is NOT set here. It used to be an inline '100%', which
          // beats every stylesheet rule and so silently defeated the
          // short-viewport cap in App.css: on a phone held sideways the plane
          // laid itself out at 541px inside a 390px-tall screen. The cap now
          // lives with the other rules for this class, where the cascade can
          // reach it.
          width: '100%', height: 'auto', maxWidth: '100%',
          border: '1px solid var(--mm-tint-border)', borderRadius: 12, background: 'var(--mm-surface)',
          cursor: interactive ? 'crosshair' : 'default',
          // Vertical page scroll and browser pinch-zoom are native gestures.
          // A deliberate tap/short drag can still plot; a scrolling gesture is
          // allowed to leave the graph instead of changing its mathematics.
          touchAction: interactive ? 'pan-y pinch-zoom' : 'auto', userSelect: 'none',
          outlineOffset: 2,
        }}
        // Drawn in the theme's colours under a contrast theme (src/theme/forcedColors.css).
        data-mm-plane=""
      >
        <defs>
          <clipPath id={clipId}>
            <rect x={pad} y={pad} width={innerW} height={innerH} />
          </clipPath>
        </defs>
        <rect x={pad} y={pad} width={innerW} height={innerH} style={{ fill: 'var(--mm-graph-bg)' }} data-mm-plane-part="paper" />

        {xMinor.map((x) => <line key={`mx${x}`} x1={sx(x)} x2={sx(x)} y1={pad} y2={height - pad} style={{ stroke: 'var(--mm-graph-grid-minor)' }} strokeWidth="1" data-mm-plane-part="grid-minor" />)}
        {yMinor.map((y) => <line key={`my${y}`} x1={pad} x2={width - pad} y1={sy(y)} y2={sy(y)} style={{ stroke: 'var(--mm-graph-grid-minor)' }} strokeWidth="1" data-mm-plane-part="grid-minor" />)}
        {xTicks.map((x) => <line key={`gx${x}`} x1={sx(x)} x2={sx(x)} y1={pad} y2={height - pad} style={{ stroke: 'var(--mm-graph-grid)' }} strokeWidth="1" data-mm-plane-part="grid" />)}
        {yTicks.map((y) => <line key={`gy${y}`} x1={pad} x2={width - pad} y1={sy(y)} y2={sy(y)} style={{ stroke: 'var(--mm-graph-grid)' }} strokeWidth="1" data-mm-plane-part="grid" />)}

        <g clipPath={plotClip}>
        {regions.map((region, index) => {
          const rawPoints = Array.isArray(region) ? region : region?.points;
          const svgPoints = (Array.isArray(rawPoints) ? rawPoints : [])
            .map((point) => pointXY(point))
            .filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y))
            .map(([x, y]) => `${sx(x)},${sy(y)}`)
            .join(' ');
          if (!svgPoints) return null;
          return (
            <polygon
              key={`region${index}`}
              points={svgPoints}
              fill={region?.fill || (index === 0 ? '#dce9ff' : '#fde2df')}
              fillOpacity={Number.isFinite(Number(region?.opacity)) ? Number(region.opacity) : 0.42}
              stroke="none"
              data-mm-plane-part="shade"
            />
          );
        })}
        </g>

        {xMin <= 0 && xMax >= 0 ? <line x1={sx(0)} x2={sx(0)} y1={pad} y2={height - pad} style={{ stroke: 'var(--mm-graph-axis)' }} strokeWidth="2" data-mm-plane-part="axis" /> : null}
        {yMin <= 0 && yMax >= 0 ? <line x1={pad} x2={width - pad} y1={sy(0)} y2={sy(0)} style={{ stroke: 'var(--mm-graph-axis)' }} strokeWidth="2" data-mm-plane-part="axis" /> : null}

        <text x={width - pad + 6} y={axisY + 4} fontSize={svgFont(13)} fontWeight="700" style={{ fill: 'var(--mm-graph-label)' }}>{axisNames?.x || 'x'}</text>
        <text x={axisX - 4} y={pad - 10} fontSize={svgFont(13)} fontWeight="700" style={{ fill: 'var(--mm-graph-label)' }} textAnchor="middle">{axisNames?.y || 'y'}</text>
        {xTicks.filter((x) => x !== 0).map((x) => (
          <line key={`tx${x}`} x1={sx(x)} x2={sx(x)} y1={axisY - 4} y2={axisY + 4} style={{ stroke: 'var(--mm-graph-axis)' }} strokeWidth="1.5" data-mm-plane-part="axis" />
        ))}
        {yTicks.filter((y) => y !== 0).map((y) => (
          <line key={`ty${y}`} x1={axisX - 4} x2={axisX + 4} y1={sy(y)} y2={sy(y)} style={{ stroke: 'var(--mm-graph-axis)' }} strokeWidth="1.5" data-mm-plane-part="axis" />
        ))}

        <g clipPath={plotClip}>
        {/* A bare number is a guide (dashed); an { x, boundaryStyle | relation } entry is a
            boundary and is solid or dashed like any other (verticalLineStyle.js). */}
        {verticalLineDrawings(verticalLines).map((line, index) => <line key={`v${index}`} x1={sx(line.x)} x2={sx(line.x)} y1={pad} y2={height - pad} stroke={line.stroke} strokeDasharray={line.dash} strokeWidth={line.strokeWidth} data-mm-plane-part="line" />)}
        {horizontalLines.map((y, index) => <line key={`h${index}`} x1={pad} x2={width - pad} y1={sy(y)} y2={sy(y)} stroke="#8a3ffc" strokeDasharray="7 5" strokeWidth="2" data-mm-plane-part="line" />)}
        {functions.map((fn, index) => (
          <path
            key={`f${index}`}
            d={pathForFunction(fn)}
            fill="none"
            stroke={index === 0 ? '#1a73e8' : '#d93025'}
            strokeWidth="3"
            // Shape as well as colour, so the two curves stay distinguishable
            // for a student who cannot separate blue from red.
            strokeDasharray={index === 0 ? undefined : '10 6'}
            data-mm-plane-part="line"
          />
        ))}
        {lines.map((line, index) => {
          const y1 = Number(line.m) * xMin + Number(line.b);
          const y2 = Number(line.m) * xMax + Number(line.b);
          return <line key={`l${index}`} x1={sx(xMin)} y1={sy(y1)} x2={sx(xMax)} y2={sy(y2)} stroke={line.stroke || (index === 0 ? '#1a73e8' : '#d93025')} strokeWidth="3" strokeDasharray={line.dash || undefined} data-mm-plane-part="line" />;
        })}
        {polylines.map((entry, index) => {
          const rawPoints = Array.isArray(entry) ? entry : entry?.points;
          const svgPoints = (Array.isArray(rawPoints) ? rawPoints : [])
            .map((point) => pointXY(point))
            .filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y))
            .map(([x, y]) => `${sx(x)},${sy(y)}`)
            .join(' ');
          if (!svgPoints) return null;
          return (
            <polyline
              key={`poly${index}`}
              points={svgPoints}
              fill="none"
              stroke={entry?.stroke || (index === 0 ? '#5f6b7a' : '#1a73e8')}
              strokeWidth={entry?.strokeWidth || 3}
              strokeDasharray={entry?.dash || undefined}
              strokeLinejoin="round"
              strokeLinecap="round"
              data-mm-plane-part="line"
            />
          );
        })}
        </g>

        {/* The axes' numbers, after the curves and lines and under the points: a curve
            passing a number stops at its edge (the board's colour, as a point's label)
            instead of being drawn through it (WCAG 1.4.3, 2026-12-11). Same places as before. */}
        {/* Ends left of the y axis and sits below the x axis at any text size (TOOL-11). */}
        {/* Where it goes depends on the numbers beside it: on a phone the "-1"
            under the axis was drawn through it (PH02, planeTextScale.js). */}
        {originVisible && originSpot && !originUnderLabel ? <text x={originSpot.x} y={originSpot.y} textAnchor={originSpot.anchor} fontSize={svgFont(10)} style={{ ...POINT_LABEL_STYLE, fill: 'var(--mm-graph-axis)' }}>0</text> : null}
        {xTicks.filter((x) => x !== 0).map((x) => (
          <text key={`nx${x}`} x={sx(x)} y={axisY + baselineBelowAxis(svgFont(11), 17, 6)} textAnchor="middle" fontSize={svgFont(11)} style={POINT_LABEL_STYLE}>{tidy(x)}</text>
        ))}
        {yTicks.filter((y) => y !== 0).map((y) => (
          <text key={`ny${y}`} x={axisX - 9} y={sy(y) + 4} textAnchor="end" fontSize={svgFont(11)} style={POINT_LABEL_STYLE}>{tidy(y)}</text>
        ))}

        {/* Preview crosshair: the student sees exactly where the click lands
            before committing to it. */}
        {preview && chip ? (
          <g pointerEvents="none" data-plane-readout="">
            <line x1={chip.cx} x2={chip.cx} y1={pad} y2={height - pad} stroke="#1a73e8" strokeDasharray="4 4" strokeWidth="1.5" opacity="0.55" data-mm-plane-part="cursor" />
            <line x1={pad} x2={width - pad} y1={chip.cy} y2={chip.cy} stroke="#1a73e8" strokeDasharray="4 4" strokeWidth="1.5" opacity="0.55" data-mm-plane-part="cursor" />
            <circle cx={chip.cx} cy={chip.cy} r={dotRadius(5) * 1.8} fill="#1a73e8" opacity="0.16" data-mm-plane-part="glow" />
            <circle cx={chip.cx} cy={chip.cy} r={dotRadius(5)} fill="none" stroke="#1a73e8" strokeWidth="2.5" data-mm-plane-part="cursor" />
            {revealCoordinates ? (
              <>
                <rect x={chip.left} y={chip.top} width={chip.chipWidth} height={chip.chipHeight} rx="7" fill="#174ea6" data-mm-plane-part="chip" />
                <text x={chip.left + chip.chipWidth / 2} y={chip.top + chip.chipHeight * 0.68} textAnchor="middle" fontSize={chip.fontSize} fontWeight="700" fill="#fff">{formatCoordinate(preview)}</text>
              </>
            ) : null}
          </g>
        ) : null}

        {points.map((point, index) => {
          const hovered = pointHoverEnabled && hoveredPointIndex === index;
          const pointFill = resolvePointFill(point, '#1a73e8');
          const pointRadius = dotRadius(resolvePointRadius(point, 6));
          let [pointX, pointY] = pointXY(point);
          // While a point is held, draw it where the finger is. Leaving it at
          // its old coordinates makes the drag look broken until release.
          if (dragIndex === index && pointerPreview) [pointX, pointY] = pointerPreview;
          else if (keyboardHeldIndex === index && keyboardCursor) [pointX, pointY] = keyboardCursor;
          if (!Number.isFinite(pointX) || !Number.isFinite(pointY)) return null;

          if (point?.marker === 'arrow') {
            const vector = Array.isArray(point?.vector) ? point.vector : [1, 0];
            const dx = Number(vector[0]);
            const dy = Number(vector[1]);
            const angle = Math.atan2(-dy, dx) * 180 / Math.PI;
            const cx = sx(pointX);
            const cy = sy(pointY);
            const size = Math.max(8, pointRadius + 2);
            return (
              <polygon
                key={`p${index}`}
                points={`${cx},${cy} ${cx - size * 1.7},${cy - size * 0.72} ${cx - size * 1.7},${cy + size * 0.72}`}
                transform={`rotate(${angle} ${cx} ${cy})`}
                fill={pointFill}
                stroke={pointFill}
                strokeWidth="1.5"
                pointerEvents="none"
                data-mm-plane-part="closed"
              />
            );
          }

          if (point?.marker === 'open' || point?.marker === 'closed') {
            const open = point?.marker === 'open';
            return (
              <circle
                key={`p${index}`}
                cx={sx(pointX)}
                cy={sy(pointY)}
                r={Math.max(7, pointRadius)}
                fill={open ? '#fff' : pointFill}
                stroke={pointFill}
                strokeWidth="3"
                pointerEvents="none"
                data-mm-plane-part={open ? 'open' : 'closed'}
              />
            );
          }

          const held = dragIndex === index || keyboardHeldIndex === index;
          return (
            <g
              key={`p${index}`}
              onPointerEnter={pointHoverEnabled ? () => setHoveredPointIndex(index) : undefined}
              onPointerLeave={pointHoverEnabled ? () => setHoveredPointIndex(null) : undefined}
              pointerEvents={pointHoverEnabled ? undefined : 'none'}
            >
              {/* Under a contrast theme the halo is a ring: the held point's in Highlight. */}
              {hovered || held ? <circle cx={sx(pointX)} cy={sy(pointY)} r={pointRadius + (held ? 10 : 6)} fill={pointFill} opacity={held ? 0.26 : 0.18} data-mm-plane-part={held ? 'cursor' : 'ring'} /> : null}
              {/* `shape: 'square'` draws the point as a square: a cue that does
                  not depend on colour (Graphing's given points, A11Y-4). */}
              {point?.shape === 'square' ? (() => {
                const half = (hovered || held ? pointRadius + 2 : pointRadius) * 0.95;
                return <rect data-point-shape="square" x={sx(pointX) - half} y={sy(pointY) - half} width={half * 2} height={half * 2} rx="1.5" fill={pointFill} stroke="#fff" strokeWidth="2" data-mm-plane-part={held ? 'held' : 'point'} />;
              })() : <circle cx={sx(pointX)} cy={sy(pointY)} r={hovered || held ? pointRadius + 2 : pointRadius} fill={pointFill} stroke="#fff" strokeWidth="2" data-mm-plane-part={held ? 'held' : 'point'} />}
              {/* Labels take the theme's graph label colour, with a halo of the
                  plane's own background so a grid or plotted line under them
                  cannot hide them: a fixed #24324a was 1.35:1 on the dark
                  plane (A11Y-4). */}
              {point?.label ? <text data-point-label="" x={labelSpots[index]?.x ?? sx(pointX) + 10} y={labelSpots[index]?.y ?? sy(pointY) - 9} textAnchor={labelSpots[index]?.anchor || 'start'} fontSize={svgFont(11)} fontWeight="700" style={POINT_LABEL_STYLE}>{point.label}</text> : null}
              {hovered && revealCoordinates && !readoutDismissed ? <text data-plane-point-readout="" x={sx(pointX) + 10} y={sy(pointY) + 16} fontSize={svgFont(11)} style={POINT_LABEL_STYLE}>{formatCoordinate(point)}</text> : null}
            </g>
          );
        })}

        {/* A tool drawing its own lines or curves passes `plotClip` as their
            clipPath so they stop at the plotting rectangle too. Drawn above,
            once, where the description learns whether it holds a mark. */}
        {toolDrawing}

        {/* The curves' names, over every line (a tool's too), on a halo of the
            plane's own background, or in a ring in the curve's colour. Under a
            contrast theme the words are the text colour and the ring a chip. */}
        {curveLabelSpots.map((spot, index) => {
          if (!spot) return null;
          const curve = namedCurves[index];
          if (curve.tag) {
            return (
              <g key={`curve-label-${index}`} data-curve-label={curve.label} aria-hidden="true" pointerEvents="none">
                <circle cx={spot.cx} cy={spot.cy} r={curveLabelSize({ label: curve.label, textSize: curveTextSize, tag: true }).width / 2} fill="var(--mm-graph-bg)" stroke={curve.stroke || 'var(--mm-graph-label)'} strokeWidth="2" data-mm-plane-part="chip" />
                <text x={spot.x} y={spot.y} textAnchor="middle" fontSize={curveTextSize} fontWeight="800" style={{ fill: 'var(--mm-graph-label)' }}>{curve.label}</text>
              </g>
            );
          }
          return <text key={`curve-label-${index}`} data-curve-label={curve.label} aria-hidden="true" pointerEvents="none" x={spot.x} y={spot.y} textAnchor="middle" fontSize={curveTextSize} fontWeight="800" style={POINT_LABEL_STYLE}>{curve.label}</text>;
        })}
      </svg>
      {axisTitles.x ? (
        <span className="mathmaster-plane-axis-title" data-plane-axis-title="x" aria-hidden="true" style={{ ...AXIS_TITLE, margin: '4px 0 0', textAlign: 'right' }}>
          x: {axisTitles.x} →
        </span>
      ) : null}
      {/* The plane's accessible description. aria-describedby reads it even
          while it is aria-hidden, so browse mode does not hear it a second
          time as a loose paragraph after the image. Inside a card that is
          itself a control, it stays exposed: there it is part of the card's
          name, which is how the student tells the cards apart. */}
      {/* Inline as well as the class: a host that loads no UI kit CSS must not
          show the description as a visible paragraph (it pushed a staged
          question's first step off a phone screen, PR #454). */}
      {/* Read aloud says the same description, under the same rule (figureReadings.js). */}
      <PublishFigureReading entry={{ kind: 'figure', label: nameText, labelSay: name.say, text: spokenDescription, say: spokenSay }} />
      <p id={descriptionId} className="mm-sr-only" style={SR_ONLY_STYLE} aria-hidden={insideControl ? undefined : 'true'} lang={described.lang}>{describedContent(described)}</p>
      {named.parts ? <span id={nameId} data-plane-name="" className="mm-sr-only" style={SR_ONLY_STYLE} aria-hidden="true" lang={named.lang}>{describedContent(named)}</span> : null}

      {showDataTable ? (
        <div className="mathmaster-plane-data" style={{ margin: '6px 0 0', textAlign: 'left' }}>
          <button
            type="button"
            aria-expanded={dataTableOpen}
            aria-controls={dataTableId}
            onClick={() => setDataTableOpen((open) => !open)}
            style={DATA_TABLE_TOGGLE}
          >
            {dataTableOpen ? 'Hide data table' : 'Show data table'}
          </button>
          <div id={dataTableId} hidden={!dataTableOpen} style={{ overflowX: 'auto', maxWidth: '100%' }}>
            {dataTableOpen ? generatedDescription.tables.map((table) => (
              <table key={table.caption} style={{ borderCollapse: 'collapse', margin: '8px 0 0', fontSize: 'calc(13 * var(--mm-px))', color: 'var(--mm-text)' }}>
                <caption style={{ textAlign: 'left', fontWeight: 700, padding: '0 0 4px', color: 'var(--mm-text-muted)' }}>{table.caption}</caption>
                <thead>
                  <tr>{table.columns.map((column) => <th key={column} scope="col" style={DATA_CELL}>{column}</th>)}</tr>
                </thead>
                <tbody>
                  {table.rows.map((row, rowIndex) => (
                    <tr key={rowIndex}>
                      {row.map((cell, cellIndex) => (cellIndex === 0
                        ? <th key={cellIndex} scope="row" style={DATA_CELL}>{cell}</th>
                        : <td key={cellIndex} style={DATA_CELL}>{cell}</td>))}
                    </tr>
                  ))}
                </tbody>
              </table>
            )) : null}
          </div>
        </div>
      ) : null}

      {zoomable ? (
        <div
          role="group"
          aria-label="Zoom the coordinate plane"
          style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap', margin: '8px 0 0' }}
        >
          <button className="mm-button-neutral" type="button" onClick={() => applyZoom(1 / 1.4)} aria-label="Zoom in" style={ZOOM_BUTTON}>+</button>
          <button className="mm-button-neutral" type="button" onClick={() => applyZoom(1.4)} aria-label="Zoom out" style={ZOOM_BUTTON}>−</button>
          <button className="mm-button-neutral" type="button" onClick={() => { if (view) resetView(); }} {...resetViewAvailability} style={{ ...ZOOM_BUTTON, width: 'auto', padding: '0 12px', opacity: view ? 1 : 0.5 }}>
            Reset view
          </button>
          {view ? (
            <span aria-live="polite" style={{ fontSize: 'calc(12 * var(--mm-px))', color: 'var(--mm-text-muted)' }}>
              Showing x {tidy(xMin)} to {tidy(xMax)}, y {tidy(yMin)} to {tidy(yMax)}
            </span>
          ) : null}
        </div>
      ) : null}

      {interactive ? (
        <>
          <p aria-live="polite" className="mm-sr-only">{plotAnnouncement || previewText}</p>
          {/* ONE LINE, ONCE PER TOOL (plotHelpScope.js). The gesture a student
              needs is one sentence; keyboard and zoom detail folds away, and
              stays folded once put away. A screen reader already has the
              keyboard instructions in the plane's accessible name. */}
          {showPlotHelpHere ? (
            <div className="mathmaster-plot-help" style={{ margin: '6px 0 0', fontSize: 'calc(12 * var(--mm-px))', color: 'var(--mm-text-muted)', textAlign: 'left' }}>
              {showPlotHelp === 'keyboard' ? null : (
                <p style={{ margin: 0 }}>
                  Press the grid and slide to aim{xMinorStep === 1 && yMinorStep === 1 ? ' at a whole-number point' : ''} — the point lands where you
                  let go{canMovePoints ? '; drag a point to move it' : ''}.
                  {keyboardHelpVisible ? '' : ` ${KEYBOARD_ROUTE_SENTENCE}`}
                </p>
              )}
              {/* THE KEYBOARD ROUTE IS NAMED BEFORE THE PLANE HAS FOCUS (AX32,
                  finding C1-98). The gesture line above is a pointer's, and a
                  keyboard or switch student reading it cannot tell the plane
                  takes the keys at all until they have reached it. So the line
                  ends with one short clause (the same route Graphing 2 gives),
                  and for a tool whose step already says what a tap does — no
                  gesture line here — the clause is the whole line. When the
                  plane has KEYBOARD focus the fuller sentence takes the
                  clause's place, as it did when nothing was there before. Not
                  a folded row: a fold here put a third 44px row in Sequence
                  Explorer. */}
              {keyboardHelpVisible ? (
                <p style={{ margin: '3px 0 0' }}>
                  The arrow keys move the
                  crosshair{xMinorStep !== yMinorStep ? ` ${tidy(xMinorStep)} across or ${tidy(yMinorStep)} up` : xMinorStep === 1 ? ' one unit' : ` by ${tidy(xMinorStep)}`} (Shift for five); Enter plots it.
                  {zoomable ? ' The +/− buttons below zoom in when you need a closer view.' : ''}
                </p>
              ) : showPlotHelp === 'keyboard' ? (
                <p style={{ margin: '3px 0 0' }}>{KEYBOARD_ROUTE_SENTENCE}</p>
              ) : null}
            </div>
          ) : null}
        </>
      ) : null}
    </div>
  );

  if (!enlargeable) return plane;

  /*
   * AN INTERACTIVE PLANE IS THE ONE THAT MOST NEEDS ENLARGING, and it used to be
   * the only one that could not. The original reasoning was that a plane you
   * answer with becomes a dead end in a modal, because the Check button stays
   * behind the backdrop. But plotting inside the enlarged view updates the same
   * tool state, so closing it returns to the question with the work done — the
   * modal is a bigger place to aim, not a separate one. That is worth far more
   * than the round trip costs, especially on a phone where the embedded plane is
   * a few hundred pixels across and a student is aiming at a target the width of
   * a fingertip.
   */
  return (
    <EnlargeableFigure
      label={nameText}
      style={{ width: '100%' }}
      capabilities={{
        fitView: zoomable ? { label:'Fit View', onAction:resetView, disabled:!view, cameraOnly:true } : null,
        panZoom: zoomable ? { label:'Pan and zoom', cameraOnly:true } : null,
        pointEditing: interactive ? { label:canMovePoints ? 'Plot and edit points' : 'Plot points', studentState:true } : null,
      }}
    >
      {plane}
    </EnlargeableFigure>
  );
}
