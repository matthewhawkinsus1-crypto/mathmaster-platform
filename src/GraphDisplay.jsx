import { useId, useRef, useState } from 'react';
import QuestionPrompt from './QuestionPrompt';
import { evaluateStaticGraphFunction, graphAsymptoteLines, resolvePointFill, resolvePointRadius, STATIC_GRAPH_ASYMPTOTE_STYLE, staticGraphScaleViews } from './graphSpecUtils';
import { readGraphPointCoordinates } from './graphPointUtils.js';
import EnlargeableFigure from './components/common/EnlargeableFigure.jsx';
import MathDisplay from './MathDisplay.jsx';
import { formatGraphEquationLatex } from './functionGraphUtils.js';
import { majorTicks, niceStep } from './platform/graph/graphScaleService.js';
import { quadrantLabelPositions } from './platform/graph/quadrantLabels.js';
import { BOUNDARY_DASH } from './platform/graph/verticalLineStyle.js';
import { boundaryIsLine, boundaryIsVertical, SHADE_OPACITY, shadingPolygon, shadingRegions } from './platform/graph/halfPlaneShading.js';
import { constraintColor } from './tools/systemsWorkspace/constraintPalette.js';
import { useCurveLabelPlacer } from './platform/graph/curveLabelPlacer.js';
import { useCoveredByOpener } from './platform/graph/useCoveredByOpener.js';
import { describeCoordinatePlane, GRAPH_WORDS, joinSegmentPaths } from './platform/language/graphDescription.js';
import { useQuestionLifecycle } from './platform/question/QuestionLifecycleContext.jsx';
import { PublishFigureReading, describedContent, describedIn, useFigureWords } from './platform/language/figureReadings.js';
import { itemWords, joinFigureSays, say, sayFigure } from './platform/language/figureSay.js';
import { namedIn } from './platform/language/figureNames.js';
import { graphReadOutApplies, useGraphReadOut, useReportGraphReadOut } from './platform/supports/graphReadOut.js';
import { tickLabelWidth, yAxisTitleLayout } from './platform/graph/yAxisTitleLayout.js';

const DEFAULT_WIDTH = 620;
const DEFAULT_HEIGHT = 430;
const PADDING = 48;

const clampRange = (value, fallback) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
};

const MAX_MINOR_GRID_LINES = 64;
const tidyTick = (value) => Number(Number(value).toFixed(8));
const buildMinorTicks = (min, max, step) => {
  const size = Number(step);
  if (!Number.isFinite(size) || size <= 0 || (max - min) / size > MAX_MINOR_GRID_LINES) return [];
  const first = Math.ceil(min / size - 1e-10);
  const last = Math.floor(max / size + 1e-10);
  const ticks = [];
  for (let index = first; index <= last && ticks.length <= MAX_MINOR_GRID_LINES; index += 1) {
    ticks.push(tidyTick(index * size));
  }
  return ticks;
};
const isMajorTick = (value, majors) => majors.some((tick) => Math.abs(Number(tick) - Number(value)) <= 1e-8);

// An axis number's edge: the plane's background drawn under the digits, so a
// line passing a number stops just short of it (the shared plane's point labels).
const AXIS_NUMBER_EDGE = Object.freeze({ stroke: 'var(--mm-graph-bg)', strokeWidth: 3, strokeLinejoin: 'round', paintOrder: 'stroke' });

const normalizeFunctionList = (graph) => {
  const functions = Array.isArray(graph.functions) ? [...graph.functions] : [];

  // Workflow evidence sometimes carries the same structured function under
  // functionSpec instead of graph.functions. Use it only as a fallback so a
  // graph that already supplied functions is never double-drawn.
  if (!functions.length && graph.functionSpec && typeof graph.functionSpec === 'object') {
    const nested = graph.functionSpec;
    const type = String(nested.type || '').trim();
    if (type === 'linear') functions.push({ ...nested, type: 'line' });
    else if (type && type !== 'expression') functions.push(nested);
  }

  if (graph.line) {
    functions.push({ type: 'line', ...graph.line });
  }
  if (Number.isFinite(Number(graph.m)) || Number.isFinite(Number(graph.b))) {
    functions.push({ type: 'line', m: Number(graph.m || 0), b: Number(graph.b || 0) });
  }

  return functions;
};

// The one evaluator, shared with the authoring guardrails so that what
// Preflight measures is exactly what this component will draw. It also reads a
// quadratic in BOTH published forms — `a,b,c` and `a,h,k` — which this file
// used not to: a vertex-form parabola was silently drawn as y = ax², so an
// authored arch peaking at (4, 16) rendered as a curve falling off the bottom
// of its own viewport.
const evaluateFunction = evaluateStaticGraphFunction;

const buildFunctionPaths = (spec, xMin, xMax, yMin, yMax, toScreenX, toScreenY) => {
  const sampleCount = 500;
  const paths = [];
  let current = [];
  let previousY = null;

  for (let index = 0; index <= sampleCount; index += 1) {
    const x = xMin + ((xMax - xMin) * index) / sampleCount;
    const y = evaluateFunction(spec, x);
    const invalid = !Number.isFinite(y) || y < yMin - (yMax - yMin) || y > yMax + (yMax - yMin);
    const jump = previousY !== null && Math.abs(y - previousY) > (yMax - yMin) * 0.65;

    if (invalid || jump) {
      if (current.length > 1) paths.push(current);
      current = [];
      previousY = null;
      continue;
    }

    current.push([toScreenX(x), toScreenY(y)]);
    previousY = y;
  }

  if (current.length > 1) paths.push(current);
  return paths;
};

const toPathData = (points) =>
  points
    .map(([x, y], index) => `${index === 0 ? 'M' : 'L'} ${x.toFixed(2)} ${y.toFixed(2)}`)
    .join(' ');

const restrictedFunctionEndpoints = (functions = []) => functions.flatMap((spec, functionIndex) => {
  const domain = spec?.domain || spec?.restrictedDomain;
  if (!domain || typeof domain !== 'object') return [];

  const unrestricted = { ...spec };
  delete unrestricted.domain;
  delete unrestricted.restrictedDomain;

  const boundaries = [
    {
      side: 'min',
      value: Number(domain.min),
      closed: domain.minClosed !== false && domain.minInclusive !== false,
    },
    {
      side: 'max',
      value: Number(domain.max),
      closed: domain.maxClosed !== false && domain.maxInclusive !== false,
    },
  ];

  return boundaries.flatMap((boundary) => {
    if (!Number.isFinite(boundary.value)) return [];
    const y = evaluateFunction(unrestricted, boundary.value);
    if (!Number.isFinite(y)) return [];
    return [{
      id: `function-${functionIndex}-${boundary.side}-boundary`,
      point: [boundary.value, y],
      marker: boundary.closed ? 'closed' : 'open',
      ...(spec.stroke ? { color: spec.stroke } : {}),
    }];
  });
});

// Where a curve, followed in from one side, first enters the window: the
// point on the window's top or bottom edge, and the direction it leaves in.
const edgeCrossing = (spec, fromX, toX, yMin, yMax) => {
  const inside = (y) => Number.isFinite(y) && y >= yMin && y <= yMax;
  const samples = 400;
  let outsideX = fromX;
  for (let index = 1; index <= samples; index += 1) {
    const x = fromX + ((toX - fromX) * index) / samples;
    if (!inside(evaluateFunction(spec, x))) { outsideX = x; continue; }
    let [outX, inX] = [outsideX, x];
    for (let step = 0; step < 40; step += 1) {
      const middle = (outX + inX) / 2;
      if (inside(evaluateFunction(spec, middle))) inX = middle; else outX = middle;
    }
    const outY = evaluateFunction(spec, outX);
    if (!Number.isFinite(outY)) return null;
    const edgeY = outY > yMax ? yMax : yMin;
    return { point: [inX, edgeY], vector: [outX - inX, outY - evaluateFunction(spec, inX)] };
  }
  return null;
};

const continuationFunctionEndpoints = (functions = [], xMin, xMax, yMin, yMax) => {
  const span = Math.max(1, Number(xMax) - Number(xMin));
  const probe = Math.max(span / 60, 0.05);

  const visibleArrow = (spec, functionIndex, side, x, innerX) => {
    const y = evaluateFunction(spec, x);
    const innerY = evaluateFunction(spec, innerX);
    // A curve that leaves through the top or the bottom (a steep line, an
    // exponential, any curve in a locked window) gets its arrow where it
    // leaves, not nowhere (R-1; every static figure since TL14).
    if (Number.isFinite(y) && (y < yMin || y > yMax)) {
      const crossing = edgeCrossing(spec, x, side === 'left' ? xMax : xMin, yMin, yMax);
      return crossing ? [{ id: `function-${functionIndex}-${side}-continuation`, marker: 'arrow', ...crossing }] : [];
    }
    if (!Number.isFinite(y) || !Number.isFinite(innerY)) return [];
    if (y < yMin || y > yMax) return [];
    return [{
      id: `function-${functionIndex}-${side}-continuation`,
      point: [x, y],
      marker: 'arrow',
      vector: [x - innerX, y - innerY],
    }];
  };

  return functions.flatMap((spec, functionIndex) => {
    const domain = spec?.domain || spec?.restrictedDomain || {};
    const hasFiniteMin = Number.isFinite(Number(domain.min));
    const hasFiniteMax = Number.isFinite(Number(domain.max));
    const unrestricted = { ...spec };
    delete unrestricted.domain;
    delete unrestricted.restrictedDomain;

    // An arrowhead is drawn in its own curve's colour.
    return [
      ...(!hasFiniteMin ? visibleArrow(unrestricted, functionIndex, 'left', xMin, xMin + probe) : []),
      ...(!hasFiniteMax ? visibleArrow(unrestricted, functionIndex, 'right', xMax, xMax - probe) : []),
    ].map((arrow) => (spec.stroke ? { ...arrow, color: spec.stroke } : arrow));
  });
};

/*
 * A VERTICAL LINE ON THE FIGURE (N38): the boundary x = c of an inequality
 * such as x < 3, which no function y = f(x) can draw. `graph.verticalLines`:
 * [{ x, dashed?, stroke? }]. It crosses the whole window, so like every other
 * line it gets an arrowhead where it leaves, at the top and at the bottom.
 */
const readVerticalLines = (graph) => (Array.isArray(graph.verticalLines) ? graph.verticalLines : [])
  .filter((entry) => entry && typeof entry === 'object' && Number.isFinite(Number(entry.x)))
  .map((entry) => ({ x: Number(entry.x), dashed: entry.dashed === true, stroke: typeof entry.stroke === 'string' && entry.stroke ? entry.stroke : null }));

const verticalLineEndpoints = (verticalLines, xMin, xMax, yMin, yMax) => verticalLines
  .filter((line) => line.x >= xMin && line.x <= xMax)
  .flatMap((line, index) => [
    { id: `vertical-${index}-top`, point: [line.x, yMax], marker: 'arrow', vector: [0, 1], ...(line.stroke ? { color: line.stroke } : {}) },
    { id: `vertical-${index}-bottom`, point: [line.x, yMin], marker: 'arrow', vector: [0, -1], ...(line.stroke ? { color: line.stroke } : {}) },
  ]);

const axisTitle = (label, unit) => {
  const cleanLabel = String(label || '').trim();
  const cleanUnit = String(unit || '').trim();
  if (cleanLabel && cleanUnit) return `${cleanLabel} (${cleanUnit})`;
  return cleanLabel || cleanUnit;
};

/**
 * Safe, structured graph renderer. It intentionally does not execute equation
 * strings. Blueprints describe graphs with numeric fields instead.
 *
 * Optional graph.axisDisplay flags let a question hide labels, units, or
 * numeric tick labels until the student supplies them. This is especially
 * useful for graph-labeling and scale questions.
 */
/*
 * THE STATIC GRAPH, IN WORDS (student pass 3, Q-8). It was an image named
 * "Question graph" and nothing else. It now carries the shared plane's
 * description (graphDescription.js), built from the same data it draws and
 * under the same rule: while the question can be answered only the kinds of
 * marks are said, never where they are; a closed question gets the full
 * reading. An authored `graph.accessibleDescription` always wins.
 */
const describeStaticGraph = ({ xMin, xMax, yMin, yMax, xStep, yStep, minorStep, functions, points, segments, endpointRequirements, asymptotes, verticalBoundaries = [], shaded = [], detail, axisNumbersHidden, positionsWithheldText }) => {
  const isLine = (spec) => (spec?.type === 'line' || spec?.type === 'linear') && !spec.domain && !spec.restrictedDomain
    && Number.isFinite(Number(spec.m ?? spec.slope)) && Number.isFinite(Number(spec.b ?? spec.intercept ?? 0));
  // Said as drawn (N38): a dashed line or curve is dashed, and each shaded
  // side is said with the line it is beside.
  const lines = functions.filter(isLine).map((spec) => ({
    m: Number(spec.m ?? spec.slope), b: Number(spec.b ?? spec.intercept ?? 0), ...(spec.dashed === true ? { dash: BOUNDARY_DASH } : {}),
  }));
  const curves = functions.filter((spec) => !isLine(spec));
  const guides = asymptotes.filter((line) => line.axis !== 'horizontal').map((line) => line.value);
  const halfPlanes = shaded.map(({ region, polygon }) => ({
    polygon,
    sides: region.boundaries.map((boundary) => {
      const line = lines.findIndex((drawn) => boundaryIsLine(boundary, drawn));
      if (line >= 0) return { side: boundary.side, line };
      const vertical = verticalBoundaries.findIndex((drawn) => boundaryIsVertical(boundary, drawn.x));
      return vertical >= 0 ? { side: boundary.side, vertical: guides.length + vertical } : { side: boundary.side };
    }),
  }));
  const segmentPairs = (dashed) => segments
    .filter((segment) => (segment.dashed === true) === dashed)
    .map((segment) => [segment.from || segment.start, segment.to || segment.end])
    .filter((pair) => pair.every(Array.isArray));
  return describeCoordinatePlane({
    xMin, xMax, yMin, yMax, xTickStep: xStep, yTickStep: yStep, detail,
    // An axis-scale item hides its tick numbers until the student gives the
    // step: the description says neither that axis's range nor any position
    // (W5-2 review B1).
    axisNumbersHidden,
    // A fitted (equal-unit) window can end between ticks: read it at tick precision.
    windowSteps: { x: xStep, y: yStep },
    positionsWithheldText,
    // Read no finer than the grid this graph draws: its minor gridlines where
    // both axes draw them at one step, otherwise its labelled ticks.
    snapStep: minorStep || 1, minorGridDrawn: Boolean(minorStep),
    lines,
    functions: curves.map((spec) => (x) => evaluateFunction(spec, x)),
    curveDashes: curves.some((spec) => spec.dashed === true) ? curves.map((spec) => spec.dashed === true) : null,
    // Pieces drawn end to end are one path, not one each (AX27); a dashed
    // piece is its own path.
    polylines: [
      ...joinSegmentPaths(segmentPairs(false)),
      ...joinSegmentPaths(segmentPairs(true)).map((path) => ({ points: path, dash: BOUNDARY_DASH })),
    ],
    halfPlanes,
    points: [
      ...points,
      ...endpointRequirements
        .filter((requirement) => Array.isArray(requirement?.point))
        .map((requirement) => ({
          x: Number(requirement.point[0]),
          y: Number(requirement.point[1]),
          marker: requirement.marker === 'open' || requirement.marker === 'closed' ? requirement.marker : 'arrow',
          // Which way an arrowhead points (W5-2 review S2): without it every
          // arrow read "pointing right".
          ...(Array.isArray(requirement.vector) ? { vector: requirement.vector } : {}),
        })),
    ],
    verticalLines: [...guides, ...verticalBoundaries.map((line) => ({ x: line.x, boundaryStyle: line.dashed ? 'dashed' : 'solid' }))],
    horizontalLines: asymptotes.filter((line) => line.axis === 'horizontal').map((line) => line.value),
    emptyText: 'Nothing is plotted.',
  });
};

export default function GraphDisplay({ graph, title = 'Coordinate graph', enlargeable = true }) {
  const figureUid = useId();
  const descriptionId = `mm-graph-desc-${figureUid}`;
  // A Spanish name holding the item's English words (an axis title) is said
  // from a hidden element that marks them lang="en" (namedIn's parts, AX05).
  const nameId = `mm-graph-name-${figureUid}`;
  const { positionsReadable: questionClosed, terminal: questionLocked } = useQuestionLifecycle();
  // GRAPH READ-OUT (AX03): the full reading while the question is open, for a
  // student whose plan gives it (graphReadOut.js). An axis whose numbers the
  // graph hides is read by nobody, so the read-out adds nothing there.
  const graphReadOut = useGraphReadOut();
  const readOut = graphReadOutApplies({ enabled: graphReadOut.enabled, closed: questionClosed });
  const axesShown = graph?.axisDisplay?.showXTickLabels !== false && graph?.axisDisplay?.showYTickLabels !== false;
  useReportGraphReadOut(Boolean(graph) && readOut && axesShown);
  // The reading language's figure words, under an authored translation (AX05).
  const figureWords = useFigureWords();
  const plotClipId = `mm-graph-plot-${useId().replace(/[^A-Za-z0-9_-]/g, '')}`;
  // "Fix the scale" (R-9): which of a misleading-scale figure's two drawings is showing.
  const [scaleFixed, setScaleFixed] = useState(false);
  // Where a curve the author named is named, Work View's opener over the plot's
  // corner is measured, so no name goes under it (useCoveredByOpener.js).
  const svgRef = useRef(null);
  const openerCover = useCoveredByOpener(svgRef, DEFAULT_WIDTH, Array.isArray(graph?.functions) && graph.functions.some((spec) => String(spec?.label ?? '').trim()));
  // The names are placed again only when what they are placed among changes, not on every render: a system
  // question renders its figure on every key typed in its answer box (curveLabelPlacer.js).
  const placeNames = useCurveLabelPlacer();
  if (!graph) return null;

  // STATIC_GRAPH_PLOT_ASPECT is this plot area's (620 x 430 less padding).
  // An author's scale per axis can be fixed by the student (R-9): the figure as
  // written, or the same figure with one scale for both axes.
  const { scaled: scaledGraph, fixed: fixedGraph } = staticGraphScaleViews(graph);
  const displayGraph = fixedGraph && scaleFixed ? fixedGraph : scaledGraph;
  // EVERY CURVE STAYS IN THE FRAME (TL14, owner decision). An equal-unit window
  // (R-1) and one framed by an authored scale (R-9) crop a steep line on
  // purpose, so they drew it inside the plot area with an arrow where it
  // leaves; every other figure kept the old drawing, where a line ran on past
  // the frame, over the axis numbers and out of the card: a locked window, a
  // curve the fit does not chase (1/x near its asymptote, log x near 0), a
  // line steeper than the window. Now every static figure draws its curves
  // inside the plot area and marks where each one leaves through the top or
  // the bottom with its arrow. The window itself is unchanged: what shows,
  // and where lines meet, is still decided by the fit (graphSpecUtils.js).
  let xMin = clampRange(displayGraph.xMin, -10);
  let xMax = clampRange(displayGraph.xMax, 10);
  let yMin = clampRange(displayGraph.yMin, -10);
  let yMax = clampRange(displayGraph.yMax, 10);

  if (xMin >= xMax) [xMin, xMax] = [-10, 10];
  if (yMin >= yMax) [yMin, yMax] = [-10, 10];

  // Equal units (R-1): one labelled step on both axes, so the grid's squares
  // read as squares.
  const sharedStep = displayGraph.equalUnits === true ? niceStep(Math.max(xMax - xMin, yMax - yMin)) : null;
  const xStep = clampRange(displayGraph.xStep, sharedStep ?? niceStep(xMax - xMin));
  const yStep = clampRange(displayGraph.yStep, sharedStep ?? niceStep(yMax - yMin));
  const xTicks = majorTicks(xMin, xMax, xStep);
  const yTicks = majorTicks(yMin, yMax, yStep);
  // Sparse labels keep the axes readable, but exact-value assessment still
  // needs countable unit landmarks between them. Minor gridlines/ticks provide
  // that resolution without printing twenty overlapping numbers.
  const xMinorStep = clampRange(displayGraph.xMinorStep ?? displayGraph.gridStep, 1);
  const yMinorStep = clampRange(displayGraph.yMinorStep ?? displayGraph.gridStep, 1);
  const xMinorTicks = xMinorStep < xStep
    ? buildMinorTicks(xMin, xMax, xMinorStep).filter((tick) => !isMajorTick(tick, xTicks))
    : [];
  const yMinorTicks = yMinorStep < yStep
    ? buildMinorTicks(yMin, yMax, yMinorStep).filter((tick) => !isMajorTick(tick, yTicks))
    : [];
  const functions = normalizeFunctionList(displayGraph);
  const explicitEquation = String(displayGraph.equationLatex || '').trim();
  const equationLatex = explicitEquation
    || (displayGraph.showEquation === true && functions.length === 1
      ? formatGraphEquationLatex(functions[0])
      : '');
  const points = Array.isArray(displayGraph.points) ? displayGraph.points : [];
  const segments = Array.isArray(displayGraph.segments) ? displayGraph.segments : [];
  const verticalLines = readVerticalLines(displayGraph);
  const authoredEndpointRequirements = Array.isArray(displayGraph.endpointRequirements) ? displayGraph.endpointRequirements : [];
  const endpointRequirements = authoredEndpointRequirements.length
    ? authoredEndpointRequirements
    : [
        ...restrictedFunctionEndpoints(functions),
        ...continuationFunctionEndpoints(functions, xMin, xMax, yMin, yMax),
        ...verticalLineEndpoints(verticalLines, xMin, xMax, yMin, yMax),
      ];
  /*
   * THE SHADED SIDE OF AN INEQUALITY (N38), drawn as the Systems Workspace
   * draws the side of the boundary being built: in the boundary line's own
   * colour at SHADE_OPACITY, over the grid and under the lines, so the
   * gridlines and the line read through it. A region is the window clipped by every inequality it
   * names (halfPlaneShading.js); one that does not show draws nothing.
   */
  const lineColor = (boundary) => {
    const line = functions.find((spec) => (spec?.type === 'line' || spec?.type === 'linear') && !spec.domain && !spec.restrictedDomain
      && boundaryIsLine(boundary, { m: Number(spec.m ?? 1), b: Number(spec.b ?? 0) }));
    if (line) return line.stroke || '#1a73e8';
    const vertical = verticalLines.find((entry) => boundaryIsVertical(boundary, entry.x));
    return vertical ? vertical.stroke || '#1a73e8' : null;
  };
  const shaded = shadingRegions(displayGraph.shading)
    .map((region, index) => ({
      region,
      polygon: shadingPolygon(region, { xMin, xMax, yMin, yMax }),
      fill: region.fill || lineColor(region.boundaries[0]) || constraintColor(index),
    }))
    .filter((entry) => entry.polygon.length >= 3);
  const axisDisplay = displayGraph.axisDisplay && typeof displayGraph.axisDisplay === 'object' ? displayGraph.axisDisplay : {};
  const showXTickLabels = axisDisplay.showXTickLabels !== false;
  const showYTickLabels = axisDisplay.showYTickLabels !== false;
  const showAxisSymbols = axisDisplay.showAxisSymbols !== false;
  const showAxisTitles = axisDisplay.showAxisTitles !== false;
  const xTitle = showAxisTitles ? axisTitle(displayGraph.xAxisLabel, displayGraph.xAxisUnit) : '';
  const yTitle = showAxisTitles ? axisTitle(displayGraph.yAxisLabel, displayGraph.yAxisUnit) : '';
  const interactionHighlight = graph.interactionHighlight && typeof graph.interactionHighlight === 'object'
    ? graph.interactionHighlight
    : {};
  // A value the student has not typed is null, never 0: Number(null) is 0,
  // which drew a guide on the axis before anything was typed
  // (contextInterpretationUtils buildInterpretationGraph).
  const highlightValue = (value) => (value === null || value === undefined || String(value).trim() === '' ? Number.NaN : Number(value));
  const highlightX = highlightValue(interactionHighlight.xValue);
  const highlightY = highlightValue(interactionHighlight.yValue);
  const showHighlightX = Number.isFinite(highlightX) && highlightX >= xMin && highlightX <= xMax;
  const showHighlightY = Number.isFinite(highlightY) && highlightY >= yMin && highlightY <= yMax;
  const xAxisActive = interactionHighlight.xAxisActive === true;
  const yAxisActive = interactionHighlight.yAxisActive === true;

  // The y-axis title sits clear of the widest y tick label, and the left
  // margin widens only where it cannot (yAxisTitleLayout.js, P-3).
  const { left: plotLeft, titleX: yTitleX } = yAxisTitleLayout({
    width: DEFAULT_WIDTH,
    padding: PADDING,
    axisFraction: xMin <= 0 && xMax >= 0 ? (0 - xMin) / (xMax - xMin) : 0,
    labelWidth: showYTickLabels ? Math.max(0, ...yTicks.filter((tick) => tick !== 0).map(tickLabelWidth)) : 0,
    hasTitle: Boolean(yTitle),
  });
  const innerWidth = DEFAULT_WIDTH - plotLeft - PADDING;
  const innerHeight = DEFAULT_HEIGHT - PADDING * 2;
  const toScreenX = (x) => plotLeft + ((x - xMin) / (xMax - xMin)) * innerWidth;
  const toScreenY = (y) => PADDING + ((yMax - y) / (yMax - yMin)) * innerHeight;

  const axisX = yMin <= 0 && yMax >= 0 ? toScreenY(0) : toScreenY(yMin);
  const axisY = xMin <= 0 && xMax >= 0 ? toScreenX(0) : toScreenX(xMin);

  /*
   * AN AUTHOR'S NAME FOR A CURVE (WCAG 1.4.1, platform/graph/curveLabels.js).
   * Two solid functions on one figure differ only by the colours an author
   * gave them, and a contrast theme draws both in its text colour. One the
   * author named (`label`: "f", "g", "Popcorn") is named beside itself, nearer
   * to it than to any other line, clear of the figure's points, their names
   * and the axes' numbers. A figure that names none is drawn as it was: the
   * platform makes up no name, and an equation it wrote would answer a
   * question that asks for one.
   */
  const curveName = (spec) => String(spec?.label ?? '').trim();
  // Each function's runs, sampled once a render: drawn below, and the curves its names are placed among.
  const functionPaths = functions.map((spec) => buildFunctionPaths(spec, xMin, xMax, yMin, yMax, toScreenX, toScreenY));
  const keptClearAsymptotes = functions.some(curveName) ? graphAsymptoteLines(graph) : [];
  const curveNameSpots = functions.some(curveName) ? placeNames({
    curves: [
      ...functions.map((spec, index) => ({ label: curveName(spec), paths: functionPaths[index] })),
      ...verticalLines.map((line) => ({ label: '', paths: [[[toScreenX(line.x), PADDING], [toScreenX(line.x), PADDING + innerHeight]]] })),
      ...segments.map((segment) => {
        const from = segment.from || segment.start;
        const to = segment.to || segment.end;
        return { label: '', paths: Array.isArray(from) && Array.isArray(to) ? [[[toScreenX(Number(from[0])), toScreenY(Number(from[1]))], [toScreenX(Number(to[0])), toScreenY(Number(to[1]))]]] : [] };
      }),
      ...keptClearAsymptotes.map((line) => ({
        label: '',
        paths: [line.axis === 'horizontal'
          ? [[plotLeft, toScreenY(line.value)], [plotLeft + innerWidth, toScreenY(line.value)]]
          : [[toScreenX(line.value), PADDING], [toScreenX(line.value), PADDING + innerHeight]]],
      })),
      { label: '', paths: [[[plotLeft, axisX], [plotLeft + innerWidth, axisX]]] },
      { label: '', paths: [[[axisY, PADDING], [axisY, PADDING + innerHeight]]] },
    ],
    dots: [
      ...points.map((point) => {
        const coordinates = readGraphPointCoordinates(point);
        return coordinates ? { x: toScreenX(coordinates[0]), y: toScreenY(coordinates[1]), radius: resolvePointRadius(point, 5) + 2 } : null;
      }),
      ...endpointRequirements.map((requirement) => (Array.isArray(requirement.point)
        ? { x: toScreenX(Number(requirement.point[0])), y: toScreenY(Number(requirement.point[1])), radius: 14 }
        : null)),
    ],
    avoid: [
      ...points.map((point) => {
        const coordinates = readGraphPointCoordinates(point);
        if (!coordinates || Array.isArray(point) || !point.label) return null;
        const left = toScreenX(coordinates[0]) + 9;
        const baseline = toScreenY(coordinates[1]) - 9;
        return { left, right: left + String(point.label).length * 0.62 * 13, top: baseline - 0.78 * 13, bottom: baseline + 0.2 * 13 };
      }).filter(Boolean),
      ...(showXTickLabels ? xTicks.map((tick) => ({ left: toScreenX(tick) - String(tick).length * 4, right: toScreenX(tick) + String(tick).length * 4, top: axisX + 10, bottom: axisX + 23 })) : []),
      ...(showYTickLabels ? yTicks.filter((tick) => tick !== 0).map((tick) => ({ left: axisY - 9 - String(tick).length * 8, right: axisY - 8, top: toScreenY(tick) - 6, bottom: toScreenY(tick) + 7 })) : []),
    ],
    hidden: openerCover ? [openerCover] : [],
    bounds: { left: plotLeft, right: plotLeft + innerWidth, top: PADDING, bottom: PADDING + innerHeight },
    textSize: 14,
  }) : [];

  const authoredDescription = String(graph.accessibleDescription || displayGraph.accessibleDescription || '').trim();
  const reading = (detail) => describeStaticGraph({
    xMin, xMax, yMin, yMax, xStep, yStep, functions, points, segments, endpointRequirements, verticalBoundaries: verticalLines, shaded,
    minorStep: xMinorTicks.length && yMinorTicks.length && xMinorStep === yMinorStep ? xMinorStep : null,
    asymptotes: graphAsymptoteLines(graph), detail,
    axisNumbersHidden: { x: !showXTickLabels, y: !showYTickLabels },
    // Closed, but its review not shown (an ended DOL, a DOL item before
    // release): it can no longer be answered, so the sentence says so.
    positionsWithheldText: questionLocked ? 'Positions are not read out on this question.' : null,
  });
  // With the read-out, an author's description (written not to give the
  // answer away) is followed by the full reading.
  const generated = authoredDescription ? null : reading(questionClosed || readOut ? 'features' : 'kinds');
  const spokenDescription = authoredDescription
    ? [authoredDescription, readOut ? reading('features').description : ''].filter(Boolean).join(' ')
    : generated.description;

  // What the axes count by, said where the student reads it and where a screen
  // reader does (R-9). Only a figure the student can fix has it: for any other
  // figure the ticks are the whole story.
  const scaleSay = fixedGraph
    ? [scaleFixed ? say('scaleSame') : say('scaleCounts', scaledGraph.xStep, scaledGraph.yStep)]
    : [];
  const scaleCaption = sayFigure(scaleSay, GRAPH_WORDS, { english: true });
  // Read aloud's reading as messages (AX05): said in Spanish under an authored
  // Spanish translation. An author's description has none: it is read in English.
  const readingSay = authoredDescription ? null : joinFigureSays(generated.say, graph.caption ? [itemWords(graph.caption)] : [], scaleSay);
  // What a screen reader hears: the same description, in Spanish (lang="es")
  // where the figure's messages can say it all (AX05, slice 2).
  const described = describedIn(figureWords, spokenDescription, authoredDescription ? null : generated.say);
  // Its name in the same language, marked with it, where the name is one of
  // the platform's (AX05, slice 4); an author's name stays as written.
  const named = namedIn(figureWords, graph.ariaLabel || title);

  const FigureContainer = enlargeable ? EnlargeableFigure : 'div';
  return (
    // Readable at 680px, and enlargeable when it is not — reading a value off a
    // graph is exactly the task where a bigger picture is the difference
    // between an answer and a guess.
    <FigureContainer
      label={graph.ariaLabel || title}
      style={{
        margin: '24px auto',
        width: 'min(100%, 680px)',
        background: 'var(--mm-surface)',
        border: '1px solid var(--mm-border)',
        borderRadius: '12px',
        padding: '12px',
        boxShadow: '0 2px 8px rgba(60,64,67,0.08)',
      }}
    >
      {equationLatex && (
        <div
          className="mathmaster-enlarged-graph-equation"
          style={{
            margin: '4px auto 10px',
            padding: '7px 42px 7px 10px',
            width: 'fit-content',
            maxWidth: 'calc(100% - 48px)',
            borderRadius: 8,
            background: 'var(--mm-info-bg)',
            color: 'var(--mm-primary)',
            fontSize: 'calc(20 * var(--mm-px))',
            fontWeight: 800,
            boxSizing: 'border-box',
          }}
        >
          <MathDisplay value={equationLatex} format="latex" inline />
        </div>
      )}
      <svg
        className="mathmaster-responsive-canvas"
        ref={svgRef}
        viewBox={`0 0 ${DEFAULT_WIDTH} ${DEFAULT_HEIGHT}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={named.parts ? undefined : named.text}
        aria-labelledby={named.parts ? nameId : undefined}
        aria-describedby={descriptionId}
        lang={named.lang}
        // Whole between the pinned bars on a laptop, and as tall as its box everywhere else (WorkViewShell.css).
        style={{ display: 'block', width: '100%', height: 'auto', maxWidth: '100%', maxHeight: 'var(--mm-question-graph-cap, 100%)' }}
        data-mm-plane=""
        data-mm-question-graph=""
      >
        <title>{named.text}</title>
        <rect x={plotLeft} y={PADDING} width={innerWidth} height={innerHeight} fill="var(--mm-graph-bg)" stroke="#cfd4da" data-mm-plane-part="paper" />

        {xMinorTicks.map((tick) => {
          const x = toScreenX(tick);
          return (
            <g key={`x-minor-${tick}`}>
              <line x1={x} y1={PADDING} x2={x} y2={PADDING + innerHeight} stroke="var(--mm-graph-grid-minor)" data-mm-plane-part="grid-minor" />
              <line x1={x} y1={axisX - 3} x2={x} y2={axisX + 3} stroke="var(--mm-graph-axis)" strokeWidth="1" data-mm-plane-part="axis" />
            </g>
          );
        })}
        {yMinorTicks.map((tick) => {
          const y = toScreenY(tick);
          return (
            <g key={`y-minor-${tick}`}>
              <line x1={plotLeft} y1={y} x2={plotLeft + innerWidth} y2={y} stroke="var(--mm-graph-grid-minor)" data-mm-plane-part="grid-minor" />
              <line x1={axisY - 3} y1={y} x2={axisY + 3} y2={y} stroke="var(--mm-graph-axis)" strokeWidth="1" data-mm-plane-part="axis" />
            </g>
          );
        })}

        {xTicks.map((tick) => {
          const x = toScreenX(tick);
          return (
            <g key={`x-${tick}`}>
              <line x1={x} y1={PADDING} x2={x} y2={PADDING + innerHeight} stroke="var(--mm-graph-grid)" data-mm-plane-part="grid" />
            </g>
          );
        })}

        {yTicks.map((tick) => {
          const y = toScreenY(tick);
          return (
            <g key={`y-${tick}`}>
              <line x1={plotLeft} y1={y} x2={plotLeft + innerWidth} y2={y} stroke="var(--mm-graph-grid)" data-mm-plane-part="grid" />
            </g>
          );
        })}

        {/* Over the gridlines, so they keep their contrast inside the shading
            as the Systems Workspace's do (a gridline drawn over a tint all but
            vanishes in it); under the axes and every line. */}
        {shaded.map((entry, index) => (
          <polygon
            key={`shading-${index}`}
            data-shaded-region=""
            points={entry.polygon.map(([x, y]) => `${toScreenX(x).toFixed(2)},${toScreenY(y).toFixed(2)}`).join(' ')}
            fill={entry.fill}
            fillOpacity={SHADE_OPACITY}
            stroke="none"
            data-mm-plane-part="shade"
          />
        ))}
        <line x1={plotLeft} y1={axisX} x2={plotLeft + innerWidth} y2={axisX} stroke={xAxisActive ? '#174ea6' : 'var(--mm-graph-axis)'} strokeWidth={xAxisActive ? '4' : '2'} data-mm-plane-part={xAxisActive ? 'cursor' : 'axis'} />
        <line x1={axisY} y1={PADDING} x2={axisY} y2={PADDING + innerHeight} stroke={yAxisActive ? '#9334e6' : 'var(--mm-graph-axis)'} strokeWidth={yAxisActive ? '4' : '2'} data-mm-plane-part={yAxisActive ? 'cursor' : 'axis'} />

        {showHighlightX && (
          <line
            x1={toScreenX(highlightX)}
            y1={PADDING}
            x2={toScreenX(highlightX)}
            y2={PADDING + innerHeight}
            stroke="#f9ab00"
            strokeWidth="3"
            strokeDasharray="8 6"
            opacity="0.9"
            data-mm-plane-part="cursor"
          />
        )}
        {showHighlightY && (
          <line
            x1={plotLeft}
            y1={toScreenY(highlightY)}
            x2={plotLeft + innerWidth}
            y2={toScreenY(highlightY)}
            stroke="#f9ab00"
            strokeWidth="3"
            strokeDasharray="8 6"
            opacity="0.9"
            data-mm-plane-part="cursor"
          />
        )}

        {/* The boundary a curve approaches, drawn but not labelled. A student
            asked for the range of an exponential cannot read the boundary off a
            graph that does not show it; printing its equation here would answer
            the questions that ask for the asymptote.

            Two strokes are deliberate. A horizontal asymptote can be y = 0,
            exactly on top of the x-axis. The wide white under-stroke separates
            the asymptote from the axis/grid, then the fully opaque dashed line
            remains visibly distinct even on a dim Chromebook display. */}
        {graphAsymptoteLines(graph).map((line) => {
          if (line.axis === 'horizontal') {
            if (!(line.value >= yMin && line.value <= yMax)) return null;
            const y = toScreenY(line.value);
            return (
              <g key={`asymptote-h-${line.value}`}>
                <line
                  x1={plotLeft}
                  y1={y}
                  x2={plotLeft + innerWidth}
                  y2={y}
                  stroke={STATIC_GRAPH_ASYMPTOTE_STYLE.haloStroke}
                  strokeWidth={STATIC_GRAPH_ASYMPTOTE_STYLE.haloWidth}
                  opacity={STATIC_GRAPH_ASYMPTOTE_STYLE.haloOpacity}
                  data-mm-plane-part="halo"
                />
                <line
                  x1={plotLeft}
                  y1={y}
                  x2={plotLeft + innerWidth}
                  y2={y}
                  stroke={STATIC_GRAPH_ASYMPTOTE_STYLE.stroke}
                  strokeWidth={STATIC_GRAPH_ASYMPTOTE_STYLE.strokeWidth}
                  strokeDasharray={STATIC_GRAPH_ASYMPTOTE_STYLE.dashArray}
                  opacity={STATIC_GRAPH_ASYMPTOTE_STYLE.opacity}
                  data-mm-plane-part="line"
                />
              </g>
            );
          }
          if (!(line.value >= xMin && line.value <= xMax)) return null;
          const x = toScreenX(line.value);
          return (
            <g key={`asymptote-v-${line.value}`}>
              <line
                x1={x}
                y1={PADDING}
                x2={x}
                y2={PADDING + innerHeight}
                stroke={STATIC_GRAPH_ASYMPTOTE_STYLE.haloStroke}
                strokeWidth={STATIC_GRAPH_ASYMPTOTE_STYLE.haloWidth}
                opacity={STATIC_GRAPH_ASYMPTOTE_STYLE.haloOpacity}
                data-mm-plane-part="halo"
              />
              <line
                x1={x}
                y1={PADDING}
                x2={x}
                y2={PADDING + innerHeight}
                stroke={STATIC_GRAPH_ASYMPTOTE_STYLE.stroke}
                strokeWidth={STATIC_GRAPH_ASYMPTOTE_STYLE.strokeWidth}
                strokeDasharray={STATIC_GRAPH_ASYMPTOTE_STYLE.dashArray}
                opacity={STATIC_GRAPH_ASYMPTOTE_STYLE.opacity}
                data-mm-plane-part="line"
              />
            </g>
          );
        })}

        {/* Beneath the graph, so a curve crossing a quadrant's middle stays on top. */}
        {(graph.quadrantLabels === true || displayGraph.quadrantLabels === true)
          && quadrantLabelPositions({ xMin, xMax, yMin, yMax }).map((quadrant) => (
            <text
              key={`quadrant-${quadrant.label}`}
              data-quadrant-label={quadrant.label}
              x={toScreenX(quadrant.x)}
              y={toScreenY(quadrant.y)}
              textAnchor="middle"
              dominantBaseline="middle"
              fontSize="22"
              fontWeight="800"
              fill="var(--mm-graph-label)"
              opacity="0.5"
              aria-hidden="true"
            >
              {quadrant.label}
            </text>
          ))}

        {/* Curves are drawn inside the plot area only, never over the axis
            labels around it (R-1; every static figure since TL14). */}
        <clipPath id={plotClipId}>
          <rect x={plotLeft} y={PADDING} width={innerWidth} height={innerHeight} />
        </clipPath>
        {functions.map((spec, functionIndex) =>
          functionPaths[functionIndex].map((path, pathIndex) => (
            <path
              clipPath={`url(#${plotClipId})`}
              key={`function-${functionIndex}-${pathIndex}`}
              d={toPathData(path)}
              fill="none"
              stroke={spec.stroke || '#1a73e8'}
              strokeWidth={spec.strokeWidth || 3}
              // A dashed curve (N38): butt ends, or round caps close the gaps.
              strokeDasharray={spec.dashed === true ? BOUNDARY_DASH : undefined}
              strokeLinecap={spec.dashed === true ? 'butt' : 'round'}
              strokeLinejoin="round"
              data-mm-plane-part="line"
            />
          )),
        )}
        {verticalLines.filter((line) => line.x >= xMin && line.x <= xMax).map((line, index) => (
          <line
            key={`vertical-${index}`}
            data-vertical-line=""
            x1={toScreenX(line.x)}
            y1={PADDING}
            x2={toScreenX(line.x)}
            y2={PADDING + innerHeight}
            stroke={line.stroke || '#1a73e8'}
            strokeWidth="3"
            strokeDasharray={line.dashed ? BOUNDARY_DASH : undefined}
            data-mm-plane-part="line"
          />
        ))}

        {segments.map((segment, index) => {
          const from = segment.from || segment.start;
          const to = segment.to || segment.end;
          if (!Array.isArray(from) || !Array.isArray(to)) return null;
          return (
            <line
              key={`segment-${index}`}
              x1={toScreenX(Number(from[0]))}
              y1={toScreenY(Number(from[1]))}
              x2={toScreenX(Number(to[0]))}
              y2={toScreenY(Number(to[1]))}
              stroke={segment.stroke || '#9334e6'}
              strokeWidth={segment.strokeWidth || 3}
              strokeDasharray={segment.dashed === true ? BOUNDARY_DASH : undefined}
              data-mm-plane-part="line"
            />
          );
        })}

        {/* The axes' numbers after the axes and every plotted line, curve and segment, so none is drawn through
            one (WCAG 1.4.3, 2026-12-11), each on a thin edge of the plane's own background, as the shared plane
            draws them. Points and endpoints stay on top. The x axis's "0" sits where the axes cross, below the
            x axis and just left of the y axis, the corner of the origin itself; the y axis has no "0" of its own. */}
        {showXTickLabels && xTicks.map((tick) => (
          <text key={`xn-${tick}`} x={tick === 0 ? axisY - 10 : toScreenX(tick)} y={axisX + 20} textAnchor="middle" fontSize="12" fill="var(--mm-graph-axis)" style={AXIS_NUMBER_EDGE}>
            {tick}
          </text>
        ))}
        {showYTickLabels && yTicks.filter((tick) => tick !== 0).map((tick) => (
          <text key={`yn-${tick}`} x={axisY - 9} y={toScreenY(tick) + 4} textAnchor="end" fontSize="12" fill="var(--mm-graph-axis)" style={AXIS_NUMBER_EDGE}>
            {tick}
          </text>
        ))}

        {endpointRequirements.map((requirement, index) => {
          const point = requirement.point;
          if (!Array.isArray(point)) return null;
          const x = toScreenX(Number(point[0]));
          const y = toScreenY(Number(point[1]));
          if (requirement.marker === 'open' || requirement.marker === 'closed') {
            return <circle key={`endpoint-${index}`} cx={x} cy={y} r="8" fill={requirement.marker === 'closed' ? requirement.color || '#1a73e8' : 'var(--mm-graph-bg)'} stroke={requirement.color || '#1a73e8'} strokeWidth="4" data-mm-plane-part={requirement.marker === 'closed' ? 'closed' : 'open'} />;
          }
          const vector = Array.isArray(requirement.vector) ? requirement.vector : [1, 0];
          const angle = (Math.atan2(-Number(vector[1] || 0), Number(vector[0] || 0)) * 180) / Math.PI;
          return <g key={`endpoint-${index}`} transform={`translate(${x} ${y}) rotate(${angle})`}><polygon points="14,0 -7,-9 -7,9" fill={requirement.color || '#1a73e8'} data-mm-plane-part="closed" /></g>;
        })}

        {points.map((point, index) => {
          const coordinates = readGraphPointCoordinates(point);
          if (!coordinates) return null;
          const [x, y] = coordinates;
          return (
            <g key={`point-${index}`}>
              <circle cx={toScreenX(x)} cy={toScreenY(y)} r={resolvePointRadius(point, 5)} fill={resolvePointFill(point, '#d93025')} stroke="var(--mm-graph-bg)" strokeWidth="2" data-mm-plane-part="point" />
              {!Array.isArray(point) && point.label && (
                <text x={toScreenX(x) + 9} y={toScreenY(y) - 9} fontSize="13" fontWeight="bold" fill="var(--mm-graph-label)">
                  {point.label}
                </text>
              )}
            </g>
          );
        })}

        {/* An author's name for a curve, on a halo of the plane's own background. */}
        {curveNameSpots.map((spot, index) => (spot ? (
          <text
            key={`curve-name-${index}`}
            data-curve-label={curveName(functions[index])}
            aria-hidden="true"
            x={spot.x}
            y={spot.y}
            textAnchor="middle"
            fontSize="14"
            fontWeight="bold"
            style={{ fill: 'var(--mm-graph-label)', stroke: 'var(--mm-graph-bg)', strokeWidth: 4, strokeLinejoin: 'round', paintOrder: 'stroke' }}
          >
            {curveName(functions[index])}
          </text>
        ) : null))}

        {interactionHighlight.showPoint === true && showHighlightX && showHighlightY && (
          <g>
            <circle
              cx={toScreenX(highlightX)}
              cy={toScreenY(highlightY)}
              r="12"
              fill="#fff4ce"
              stroke="#f9ab00"
              strokeWidth="4"
              data-mm-plane-part="cursor"
            />
            <circle cx={toScreenX(highlightX)} cy={toScreenY(highlightY)} r="5" fill="#d93025" data-mm-plane-part="held" />
            {interactionHighlight.label && (
              <text
                x={toScreenX(highlightX) + 15}
                y={toScreenY(highlightY) - 13}
                fontSize="14"
                fontWeight="bold"
                fill="#8a4f00"
              >
                {interactionHighlight.label}
              </text>
            )}
          </g>
        )}

        {showAxisSymbols && !xTitle && (
          <text x={plotLeft + innerWidth - 4} y={axisX - 9} textAnchor="end" fontSize="14" fontWeight="bold" fill="var(--mm-graph-label)">x</text>
        )}
        {showAxisSymbols && !yTitle && (
          <text x={axisY + 9} y={PADDING + 14} fontSize="14" fontWeight="bold" fill="var(--mm-graph-label)">y</text>
        )}
        {xTitle && (
          <text x={plotLeft + innerWidth / 2} y={DEFAULT_HEIGHT - 9} textAnchor="middle" fontSize="14" fontWeight="bold" fill="#174ea6">
            {xTitle}
          </text>
        )}
        {yTitle && (
          <text
            x={yTitleX}
            y={PADDING + innerHeight / 2}
            textAnchor="middle"
            fontSize="14"
            fontWeight="bold"
            fill="#174ea6"
            transform={`rotate(-90 ${yTitleX} ${PADDING + innerHeight / 2})`}
          >
            {yTitle}
          </text>
        )}
      </svg>
      {/* Read through aria-describedby only (hidden from browse mode, so it is
          not heard twice); inline styles so a host with no UI kit CSS never
          shows it. */}
      {/* Read aloud says the same description, and the caption the screen shows (figureReadings.js). */}
      <PublishFigureReading entry={{ kind: 'figure', label: title, text: [spokenDescription, graph.caption ? String(graph.caption) : '', scaleCaption].join(' '), say: readingSay }} />
      <p id={descriptionId} data-graph-description="" aria-hidden="true" lang={described.lang} style={{ position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap', border: 0 }}>{describedContent(described)}</p>
      {named.parts ? <span id={nameId} data-graph-name="" aria-hidden="true" lang={named.lang} style={{ position: 'absolute', width: 1, height: 1, padding: 0, margin: -1, overflow: 'hidden', clip: 'rect(0 0 0 0)', whiteSpace: 'nowrap', border: 0 }}>{describedContent(named)}</span> : null}
      {fixedGraph ? (
        <div data-scale-control="" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 10, padding: '8px 6px 2px' }}>
          {/* The live region: the button's own name changes with the state, so this line is what says the figure changed. */}
          <span role="status" data-scale-caption="" style={{ color: 'var(--mm-graph-axis)', fontSize: 'calc(14 * var(--mm-px))' }}>{scaleCaption}</span>
          <button
            type="button"
            onClick={() => setScaleFixed((fixed) => !fixed)}
            style={{ minHeight: 44, padding: '9px 14px', borderRadius: 999, border: '1px solid var(--mm-tint-border)', background: 'var(--mm-surface)', color: 'var(--mm-primary-text)', fontWeight: 'bold', cursor: 'pointer' }}
          >
            {scaleFixed ? 'Put the scale back' : 'Fix the scale'}
          </button>
        </div>
      ) : null}
      {graph.caption && (
        <figcaption style={{ color: 'var(--mm-graph-axis)', fontSize: 'calc(14 * var(--mm-px))', padding: '8px 6px 2px' }}>
          <QuestionPrompt variant="plain" style={{ color: 'var(--mm-graph-axis)', fontSize: 'calc(14 * var(--mm-px))', lineHeight: 1.45, margin: 0 }}>
            {graph.caption}
          </QuestionPrompt>
        </figcaption>
      )}
    </FigureContainer>
  );
}
