import { layoutQuestionFigure } from '../figures/questionFigure.js';
import { figureSvgMarkup } from '../figures/figureSvg.js';
import {
  evaluateStaticGraphFunction,
  graphAsymptoteLines,
  STATIC_GRAPH_ASYMPTOTE_STYLE,
  fitStaticGraphViewport,
} from '../../graphSpecUtils.js';
import { readGraphPointCoordinates } from '../../graphPointUtils.js';
import { normalizeIntervals } from '../../tools/intervalNumberLine/intervalMath.js';
import { placeCurveLabels, sampleFunctionRuns } from '../graph/curveLabels.js';
import { niceStep } from '../graph/graphScaleService.js';
import { placePointLabels } from '../../tools/shared/planePointLabels.js';
import { continuationFunctionEndpoints, readVerticalLines, restrictedFunctionEndpoints, verticalLineEndpoints } from '../graph/staticGraphEnds.js';
import { cellWords, tableSetting } from './worksheetLongContent.js';
import { SHADE_OPACITY, shadingPolygon, shadingRegions } from '../graph/halfPlaneShading.js';

// A dashed line on paper (N38): the screen's 10 6, at the printed plot's scale.
const PRINT_DASH = '7 4';

const make = (tag, styles = {}, text = null) => {
  const node = document.createElement(tag);
  Object.assign(node.style, styles);
  if (text != null) node.textContent = text;
  return node;
};

const svgNode = (width, height, label) => {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', String(width));
  svg.setAttribute('height', String(height));
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', label || 'Math visual');
  svg.style.display = 'block';
  svg.style.width = '100%';
  svg.style.height = 'auto';
  svg.style.maxWidth = `${width}px`;
  return svg;
};

// Clip ids must be unique in a printed packet that holds many graphs.
let worksheetClipCount = 0;

const addSvg = (svg, tag, attrs = {}, text = null) => {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  Object.entries(attrs).forEach(([key, value]) => {
    if (value != null) node.setAttribute(key, String(value));
  });
  if (text != null) node.textContent = text;
  svg.appendChild(node);
  return node;
};

const finite = (value, fallback) => {
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
};

const stepForSpan = (span) => {
  if (span <= 12) return 1;
  if (span <= 30) return 2;
  if (span <= 60) return 5;
  return 10;
};

const ticks = (min, max, requested) => {
  let step = finite(requested, stepForSpan(max - min));
  if (!(step > 0)) step = stepForSpan(max - min);
  if ((max - min) / step > 24) step = niceStep(max - min, 11);
  const values = [];
  const first = Math.ceil(min / step) * step;
  for (let value = first; value <= max + step * 0.001 && values.length < 30; value += step) {
    values.push(Number(value.toFixed(6)));
  }
  return values;
};

const normalizeGraph = (source = {}, plotAspect = undefined) => {
  const graph = {
    ...source,
    functions: Array.isArray(source.functions)
      ? source.functions.map((spec) => ({
          ...spec,
          type: spec?.type === 'linear' ? 'line' : spec?.type,
        }))
      : [],
  };
  if (source.line) graph.functions.push({ type: 'line', ...source.line });
  if (Number.isFinite(Number(source.m)) || Number.isFinite(Number(source.b))) {
    graph.functions.push({ type: 'line', m: Number(source.m || 0), b: Number(source.b || 0) });
  }
  // On paper the figure is the author's sketch: an authored scale per axis (R-9) is
  // drawn as written, since a printed page has no button to fix it.
  return fitStaticGraphViewport(graph, { plotAspect, axisScale: true });
};

// A line under a visual's label, in the sheet's own words.
const appendNote = (wrap, visual) => {
  if (visual.note) wrap.appendChild(make('div', { fontSize: '12px', textAlign: 'center' }, visual.note));
};

// "Total sales, f(b) (dollars)": an axis's name and its unit, as the screen writes them.
const axisTitle = (label, unit) => [String(label ?? '').trim(), String(unit ?? '').trim()].filter(Boolean)
  .map((part, index) => (index ? `(${part})` : part)).join(' ');

// How a curve ends, by the screen's own rules: a dot where it stops, an arrowhead where it goes on past the window.
const curveEnds = (graph, { xMin, xMax, yMin, yMax }) => {
  if (graph.ends) return graph.ends;
  if (graph.endpointRequirements?.length) return graph.endpointRequirements;
  const lines = readVerticalLines(graph);
  return [...restrictedFunctionEndpoints(graph.functions), ...continuationFunctionEndpoints(graph.functions, xMin, xMax, yMin, yMax), ...verticalLineEndpoints(lines, xMin, xMax, yMin, yMax)];
};

const graphVisual = (visual = {}, { blank = false, compact = false } = {}) => {
  const wrap = make('div', {
    marginTop: '11px',
    display: 'flex',
    justifyContent: 'center',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '5px',
  });
  // Neither an empty plane nor a graph needs a heading that only says so.
  if (visual.label && !blank && !/^graph$/i.test(visual.label)) {
    wrap.appendChild(make('div', {
      fontSize: '11px',
      fontWeight: '800',
      color: '#5f6368',
      textTransform: 'uppercase',
      letterSpacing: '.04em',
    }, visual.label));
  }
  appendNote(wrap, visual);

  const source = blank ? { ...(visual.bounds || {}) } : (visual.graph || {});
  // A question that has the student name or number an axis hides it on screen too.
  const shows = (part) => source.axisDisplay?.[part] !== false;
  const titles = shows('showAxisTitles') ? { x: axisTitle(source.xAxisLabel, source.xAxisUnit), y: axisTitle(source.yAxisLabel, source.yAxisUnit) } : {};
  // Closed up to the plot, whose own margin is empty there.
  const titleNode = (text, align) => make('div', { margin: align === 'left' ? '0 0 -14px' : '-16px 0 0',  fontSize: compact ? '10px' : '11.5px', fontWeight: '700', width: '100%', maxWidth: compact ? '280px' : '430px', textAlign: align }, text);
  if (titles.y) wrap.appendChild(titleNode(`↑ ${titles.y}`, 'left'));
  // The printed plot's own proportions, so equal units stay equal (R-1).
  const graph = normalizeGraph(source, compact ? (280 - 60) / (210 - 60) : (430 - 76) / (300 - 76));
  let xMin = finite(graph.xMin, -10);
  let xMax = finite(graph.xMax, 10);
  let yMin = finite(graph.yMin, -10);
  let yMax = finite(graph.yMax, 10);
  if (xMin >= xMax) [xMin, xMax] = [-10, 10];
  if (yMin >= yMax) [yMin, yMax] = [-10, 10];

  const width = compact ? 280 : 430;
  const height = compact ? 210 : 300;
  const pad = compact ? 30 : 38;
  const plotW = width - pad * 2;
  const plotH = height - pad * 2;
  const xTo = (x) => pad + ((x - xMin) / (xMax - xMin)) * plotW;
  const yTo = (y) => pad + ((yMax - y) / (yMax - yMin)) * plotH;
  const svg = svgNode(width, height, visual.label || (blank ? 'Graphing workspace' : 'Graph'));

  addSvg(svg, 'rect', { x: pad, y: pad, width: plotW, height: plotH, fill: '#fff', stroke: '#b9c0c8' });
  const xTicks = ticks(xMin, xMax, graph.xStep);
  const yTicks = ticks(yMin, yMax, graph.yStep);

  xTicks.forEach((tick) => {
    const x = xTo(tick);
    addSvg(svg, 'line', { x1: x, y1: pad, x2: x, y2: pad + plotH, stroke: '#e8eaed', 'stroke-width': 1 });
  });
  yTicks.forEach((tick) => {
    const y = yTo(tick);
    addSvg(svg, 'line', { x1: pad, y1: y, x2: pad + plotW, y2: y, stroke: '#e8eaed', 'stroke-width': 1 });
  });

  const axisX = yMin <= 0 && yMax >= 0 ? yTo(0) : pad + plotH;
  const axisY = xMin <= 0 && xMax >= 0 ? xTo(0) : pad;
  addSvg(svg, 'line', { x1: pad, y1: axisX, x2: pad + plotW, y2: axisX, stroke: '#5f6368', 'stroke-width': 2 });
  addSvg(svg, 'line', { x1: axisY, y1: pad, x2: axisY, y2: pad + plotH, stroke: '#5f6368', 'stroke-width': 2 });

  (visual.unnumbered || !shows('showXTickLabels') ? [] : xTicks).forEach((tick) => {
    if (Math.abs(tick) < 1e-9) return;
    addSvg(svg, 'text', {
      x: xTo(tick), y: Math.min(height - 5, axisX + 16),
      'text-anchor': 'middle', 'font-size': compact ? 8 : 9, fill: '#5f6368',
    }, tick);
  });
  (visual.unnumbered || !shows('showYTickLabels') ? [] : yTicks).forEach((tick) => {
    if (Math.abs(tick) < 1e-9) return;
    addSvg(svg, 'text', {
      x: Math.max(8, axisY - 6), y: yTo(tick) + 3,
      'text-anchor': 'end', 'font-size': compact ? 8 : 9, fill: '#5f6368',
    }, tick);
  });

  // A curve stops at the plot's edge, never running through the tick labels:
  // first for the windows that crop a steep line on purpose (equal units, R-1;
  // an authored scale per axis, R-9), now for every figure, as on screen
  // (TL14, GraphDisplay.jsx).
  let plotClip = null;
  if (!blank) {
    worksheetClipCount += 1;
    plotClip = `mm-worksheet-plot-${worksheetClipCount}`;
    const clip = addSvg(svg, 'clipPath', { id: plotClip });
    addSvg(clip, 'rect', { x: pad, y: pad, width: plotW, height: plotH });
  }

  if (!blank) {
    // The shaded side of an inequality, under the curves, as on screen (N38):
    // a printed "dashed line, shaded below" must not lose either half.
    shadingRegions(graph.shading).forEach((region) => {
      const polygon = shadingPolygon(region, { xMin, xMax, yMin, yMax });
      if (!polygon.length) return;
      addSvg(svg, 'polygon', {
        points: polygon.map(([x, y]) => `${xTo(x).toFixed(2)},${yTo(y).toFixed(2)}`).join(' '),
        fill: region.fill || '#1a73e8', 'fill-opacity': SHADE_OPACITY + 0.04, stroke: 'none', 'data-shaded-region': '',
      });
    });

    // The line a curve gets close to and never meets, drawn and not named, as on screen: on an axis it is clear of it by a white edge.
    graphAsymptoteLines(graph).forEach(({ axis, value }) => {
      const across = axis === 'horizontal';
      if (across ? value < yMin || value > yMax : value < xMin || value > xMax) return;
      const at = across ? { x1: pad, x2: pad + plotW, y1: yTo(value), y2: yTo(value) } : { x1: xTo(value), x2: xTo(value), y1: pad, y2: pad + plotH };
      addSvg(svg, 'line', { ...at, stroke: STATIC_GRAPH_ASYMPTOTE_STYLE.haloStroke, 'stroke-width': 5 });
      addSvg(svg, 'line', { ...at, stroke: STATIC_GRAPH_ASYMPTOTE_STYLE.stroke, 'stroke-width': 2.5, 'stroke-dasharray': PRINT_DASH, 'data-asymptote': axis });
    });

    (graph.functions || []).forEach((spec) => {
      const sampleCount = compact ? 120 : 220;
      let path = '';
      let drawing = false;
      let previousY = null;
      for (let index = 0; index <= sampleCount; index += 1) {
        const x = xMin + ((xMax - xMin) * index) / sampleCount;
        const y = evaluateStaticGraphFunction(spec, x);
        const invalid = !Number.isFinite(y) || y < yMin - (yMax - yMin) || y > yMax + (yMax - yMin);
        const jump = previousY != null && Number.isFinite(y) && Math.abs(y - previousY) > (yMax - yMin) * 0.7;
        if (invalid || jump) {
          drawing = false;
          previousY = null;
          continue;
        }
        const command = drawing ? 'L' : 'M';
        path += `${command} ${xTo(x).toFixed(2)} ${yTo(y).toFixed(2)} `;
        drawing = true;
        previousY = y;
      }
      if (path) addSvg(svg, 'path', { d: path.trim(), fill: 'none', stroke: '#1a73e8', 'stroke-width': compact ? 2 : 2.5, 'stroke-dasharray': spec?.dashed === true ? PRINT_DASH : null, 'clip-path': plotClip ? `url(#${plotClip})` : null });
    });

    // The ends, over the curves. A dot the author lists as a point is drawn with the points.
    const ends = curveEnds(graph, { xMin, xMax, yMin, yMax })
      .map(({ point, marker, vector = [1, 0] }) => ({ x: Number(point?.[0]), y: Number(point?.[1]), marker, vector }))
      .filter(({ x, y }) => x >= xMin && x <= xMax && y >= yMin && y <= yMax);
    ends.forEach(({ x, y, marker, vector }) => {
      if (marker === 'open' || marker === 'closed') {
        addSvg(svg, 'circle', { cx: xTo(x), cy: yTo(y), r: compact ? 3.5 : 4.5, fill: marker === 'closed' ? '#1a73e8' : '#fff', stroke: '#1a73e8', 'stroke-width': 2, 'data-curve-end': marker });
        return;
      }
      // Turned the way the curve is going, as it is drawn.
      const angle = (Math.atan2(yTo(y + Number(vector[1])) - yTo(y), xTo(x + Number(vector[0])) - xTo(x)) * 180) / Math.PI;
      addSvg(svg, 'polygon', { points: compact ? '7,0 -3.5,-4.5 -3.5,4.5' : '9,0 -4.5,-6 -4.5,6', transform: `translate(${xTo(x).toFixed(2)} ${yTo(y).toFixed(2)}) rotate(${angle.toFixed(2)})`, fill: '#1a73e8', 'data-curve-end': 'arrow' });
    });

    // The author's name for each line, beside its own line, by the screen's own placer.
    const curveName = (spec) => String(spec?.label ?? '').trim();
    if ((graph.functions || []).some(curveName)) {
      const textSize = compact ? 9 : 11;
      const nameSpots = placeCurveLabels({
        curves: [
          ...graph.functions.map((spec) => ({ label: curveName(spec), paths: sampleFunctionRuns((x) => evaluateStaticGraphFunction(spec, x), { xMin, xMax, yMin, yMax, sx: xTo, sy: yTo }) })),
          { label: '', paths: [[[pad, axisX], [pad + plotW, axisX]]] },
          { label: '', paths: [[[axisY, pad], [axisY, pad + plotH]]] },
        ],
        dots: [...ends.map(({ x, y }) => ({ x: xTo(x), y: yTo(y), radius: 6 })), ...(graph.points || []).map((point) => readGraphPointCoordinates(point)).filter(Boolean).map(([x, y]) => ({ x: xTo(x), y: yTo(y), radius: 6 }))],
        avoid: [
          ...xTicks.map((tick) => ({ left: xTo(tick) - 9, right: xTo(tick) + 9, top: axisX + 7, bottom: axisX + 18 })),
          ...yTicks.map((tick) => ({ left: axisY - 26, right: axisY - 4, top: yTo(tick) - 6, bottom: yTo(tick) + 5 })),
        ],
        bounds: { left: pad, right: pad + plotW, top: pad, bottom: pad + plotH },
        textSize,
      });
      nameSpots.forEach((spot, index) => {
        if (spot) addSvg(svg, 'text', { x: spot.x, y: spot.y, 'text-anchor': spot.anchor, 'font-size': textSize, 'font-weight': 700, fill: '#174ea6' }, curveName(graph.functions[index]));
      });
    }

    // A curve already sampled by its own tool's mathematics (assignmentWorksheetWorkspaces.js).
    (graph.curves || []).forEach((sampled) => {
      let path = '';
      let previous = null;
      sampled.points.forEach(([x, y]) => {
        const drawn = Number.isFinite(y) && Math.abs(y - (yMin + yMax) / 2) <= (yMax - yMin) * 1.5;
        if (!drawn) { previous = null; return; }
        const joined = previous != null && Math.abs(y - previous) <= (yMax - yMin) * 0.7;
        path += `${joined ? 'L' : 'M'} ${xTo(x).toFixed(2)} ${yTo(y).toFixed(2)} `;
        previous = y;
      });
      if (path) addSvg(svg, 'path', { d: path.trim(), fill: 'none', stroke: '#1a73e8', 'stroke-width': 2.5, 'stroke-dasharray': sampled.dashed ? PRINT_DASH : null, 'clip-path': `url(#${plotClip})` });
    });

    (Array.isArray(graph.verticalLines) ? graph.verticalLines : []).forEach((line) => {
      const x = Number(line?.x);
      if (!Number.isFinite(x) || x < xMin || x > xMax) return;
      addSvg(svg, 'line', { x1: xTo(x), y1: pad, x2: xTo(x), y2: pad + plotH, stroke: '#1a73e8', 'stroke-width': compact ? 2 : 2.5, 'stroke-dasharray': line.dashed === true ? PRINT_DASH : null });
    });

    (graph.segments || []).forEach((segment) => {
      const from = segment?.from || segment?.start;
      const to = segment?.to || segment?.end;
      if (!Array.isArray(from) || !Array.isArray(to)) return;
      addSvg(svg, 'line', {
        x1: xTo(Number(from[0])), y1: yTo(Number(from[1])),
        x2: xTo(Number(to[0])), y2: yTo(Number(to[1])),
        stroke: '#6f42c1', 'stroke-width': 2.5, 'stroke-dasharray': segment.dashed === true ? PRINT_DASH : null,
      });
    });

    (graph.points || []).forEach((point) => {
      const coordinates = readGraphPointCoordinates(point);
      if (!coordinates) return;
      if (point.square) {
        // A given point of a source graph: a square, as on screen, so the student's dots are told from it.
        addSvg(svg, 'rect', { x: xTo(coordinates[0]) - 4, y: yTo(coordinates[1]) - 4, width: 8, height: 8, fill: '#5f6368', stroke: '#fff', 'stroke-width': 1 });
      } else {
        addSvg(svg, 'circle', {
          cx: xTo(coordinates[0]), cy: yTo(coordinates[1]), r: compact ? 3.5 : 4.5,
          fill: '#d93025', stroke: '#fff', 'stroke-width': 1.5,
        });
      }
    });

    // Each point's name, by the screen's own placer, clear of the axes' numbers and of the lines drawn through the points.
    const textSize = compact ? 9 : 11;
    const bounds = { left: pad, right: pad + plotW, top: pad, bottom: pad + plotH };
    const box = (x, y, across, down) => ({ left: x - across, right: x + across, top: y - down, bottom: y + down });
    const along = ([[x1, y1], [x2, y2]]) => Array.from({ length: 41 }, (_, step) => box(xTo(x1 + ((x2 - x1) * step) / 40), yTo(y1 + ((y2 - y1) * step) / 40), 1.5, 1.5));
    const dots = (graph.points || []).map((point) => {
      const coordinates = readGraphPointCoordinates(point);
      return coordinates ? { x: xTo(coordinates[0]), y: yTo(coordinates[1]), radius: 5, label: Array.isArray(point) ? '' : point.label } : null;
    });
    if (dots.some((dot) => dot?.label)) {
      placePointLabels({
        dots, textSize, bounds,
        avoid: [
          ...(graph.segments || []).flatMap((segment) => along([segment.from || segment.start, segment.to || segment.end])),
          ...(graph.curves || []).flatMap((sampled) => sampled.points.filter(([, y]) => Number.isFinite(y) && y >= yMin && y <= yMax).map(([x, y]) => box(xTo(x), yTo(y), 1.5, 1.5))),
          ...Array.from({ length: 41 }, (_, step) => step / 40).flatMap((at) => [box(pad + at * plotW, axisX, 5, 1), box(axisY, pad + at * plotH, 1, 4)]),
          // Each number twice: a name through a line is still read, one over a number is not.
          ...[0, 1].flatMap(() => [...xTicks.map((tick) => box(xTo(tick), axisX + 13, 7, 5)), ...yTicks.map((tick) => box(axisY - 12, yTo(tick), 7, 5))]),
        ],
      }).forEach((spot, index) => {
        if (spot) addSvg(svg, 'text', { x: spot.x, y: spot.y, 'text-anchor': spot.anchor, 'font-size': textSize, 'font-weight': 700, fill: '#3c4043' }, dots[index].label);
      });
    }
  }

  addSvg(svg, 'text', { x: width - pad + 9, y: axisX + 4, 'font-size': 10, 'font-weight': 700, fill: '#3c4043' }, visual.axisNames?.x ?? 'x');
  addSvg(svg, 'text', { x: axisY + 7, y: pad - 8, 'font-size': 10, 'font-weight': 700, fill: '#3c4043' }, visual.axisNames?.y ?? 'y');
  wrap.appendChild(svg);
  if (titles.x) wrap.appendChild(titleNode(`${titles.x} →`, 'right'));
  if (graph.caption) wrap.appendChild(make('div', { fontSize: '12px', textAlign: 'center' }, String(graph.caption)));
  return wrap;
};

// The room inside a question's card (assignmentWorksheetPdf.js), its table's border taken off.
const CARD_WIDTH = 680;

const tableVisual = (visual = {}) => {
  const table = visual.table || {};
  const columns = Array.isArray(table.columns) ? table.columns : [];
  const rows = Array.isArray(table.rows) ? table.rows : [];
  const cellOf = (row, column, index) => {
    const value = Array.isArray(row) ? row[index] : row?.[column.key];
    return value == null ? '' : String(value);
  };
  const cells = [columns.map((column) => String(column.label || column.key)), ...rows.map((row) => columns.map((column, index) => cellOf(row, column, index)))];
  const { size, tables } = tableSetting(cells, CARD_WIDTH);
  const drawn = tables.map((each) => tableOf(cells, each, size));
  if (drawn.length === 1 && !visual.caption) return drawn[0];
  // More columns than the page is wide: one table under another, the first column on each.
  const all = make('div');
  all.dataset.flowLead = visual.caption ? '1' : '0';
  if (visual.caption) all.appendChild(make('div', { marginTop: '11px', textAlign: 'center', fontSize: '13px', fontWeight: '600' }, visual.caption));
  drawn.forEach((each) => all.appendChild(each));
  return all;
};

// A table too tall for its page parts between two rows, its headings on both pages.
const tableOf = ([headings, ...rows], { columns, widths }, size) => {
  const wrap = make('div', { marginTop: '11px', overflow: 'hidden', border: '1px solid #c7cdd4', borderRadius: '7px' });
  wrap.dataset.flowLead = '0';
  const node = make('table', { borderCollapse: 'collapse', width: '100%', tableLayout: 'fixed', fontSize: '12px', ...(size < 12 ? { fontSize: `${size}px` } : {}) });
  node.dataset.flowLead = '1';
  const widthOf = (index) => (widths ? { width: `${widths[index]}%` } : {});
  const head = document.createElement('thead');
  const headRow = document.createElement('tr');
  columns.forEach((column, index) => {
    const th = make('th', {
      ...widthOf(index), padding: '7px 6px', borderBottom: '1px solid #c7cdd4', borderRight: '1px solid #e2e6ea',
      background: '#f3f6fa', textAlign: 'center', fontWeight: '800',
    }, cellWords(headings[column]));
    headRow.appendChild(th);
  });
  head.appendChild(headRow);
  node.appendChild(head);

  const body = document.createElement('tbody');
  body.dataset.flowLead = '0';
  rows.forEach((row) => {
    const tr = document.createElement('tr');
    columns.forEach((column) => {
      const value = row[column];
      const td = make('td', {
        minHeight: '32px', height: '32px', padding: '6px', textAlign: 'center',
        borderBottom: '1px solid #e2e6ea', borderRight: '1px solid #e2e6ea',
        fontWeight: value === '' ? '400' : '600',
      }, cellWords(value));
      tr.appendChild(td);
    });
    body.appendChild(tr);
  });
  node.appendChild(body);
  wrap.appendChild(node);
  return wrap;
};

// "−2/3" in a matrix is a stacked fraction, as on the screen: its sign, its top and its bottom.
const stackedParts = (text) => /^(−?)\s*(\d+)\s*\/\s*(\d+)$/.exec(text)?.slice(1) ?? null;
const stackedFraction = ([sign, top, bottom]) => {
  const whole = make('span', { display: 'inline-flex', alignItems: 'center', gap: '2px' });
  if (sign) whole.appendChild(make('span', {}, sign));
  const stack = make('span', { display: 'inline-flex', flexDirection: 'column', textAlign: 'center', lineHeight: '1.2' });
  stack.appendChild(make('span', { borderBottom: '1px solid #202124', padding: '0 2px' }, top));
  stack.appendChild(make('span', { padding: '0 2px' }, bottom));
  whole.appendChild(stack);
  return whole;
};

// Named matrices on paper: [A] = [ … ] with brackets, row and column labels,
// and the symbols between them (Nov + Dec). The same layout QuestionVisual
// draws on screen (src/platform/math/displayMatrices.js).
const matrixNode = (matrix = {}) => {
  const rows = Array.isArray(matrix.rows) ? matrix.rows : [];
  const width = rows.length ? Math.max(...rows.map((row) => (Array.isArray(row) ? row.length : 0))) : 0;
  const hasRowLabels = Array.isArray(matrix.rowLabels) && matrix.rowLabels.length === rows.length;
  const hasColLabels = Array.isArray(matrix.colLabels) && matrix.colLabels.length === width;
  const wrap = make('div', { display: 'inline-flex', alignItems: 'center', gap: '6px' });
  if (matrix.name) wrap.appendChild(make('span', { whiteSpace: 'nowrap', fontStyle: 'italic', fontFamily: 'Georgia, serif', fontWeight: '700', fontSize: '14px' }, `${matrix.name} =`));
  if (matrix.rowTitle && hasRowLabels) wrap.appendChild(make('span', { fontSize: '10px', fontWeight: '700' }, matrix.rowTitle));
  const node = make('table', { borderCollapse: 'separate', borderSpacing: '0', fontSize: '12px' });
  if (hasColLabels) {
    if (matrix.colTitle) {
      const over = make('tr');
      if (hasRowLabels) over.appendChild(make('td'));
      over.appendChild(make('td'));
      const title = make('th', { fontSize: '10px', fontWeight: '700' }, matrix.colTitle);
      title.colSpan = width;
      over.appendChild(title);
      node.appendChild(over);
    }
    const head = make('tr');
    if (hasRowLabels) head.appendChild(make('td'));
    head.appendChild(make('td'));
    matrix.colLabels.forEach((label) => head.appendChild(make('th', { padding: '2px 7px', fontSize: '10px', color: '#174ea6', fontWeight: '800' }, String(label))));
    node.appendChild(head);
  }
  // A square bracket beside every row, open toward the numbers.
  const bracket = (side) => {
    const line = '2px solid #202124';
    const cell = make('td', { width: '5px', padding: '0', borderTop: line, borderBottom: line, [`border${side}`]: line });
    cell.rowSpan = rows.length;
    return cell;
  };
  rows.forEach((row, i) => {
    const tr = make('tr');
    if (hasRowLabels) tr.appendChild(make('th', { padding: '2px 6px', fontSize: '10px', color: '#174ea6', fontWeight: '800', textAlign: 'right' }, String(matrix.rowLabels[i])));
    if (i === 0) tr.appendChild(bracket('Left'));
    (Array.isArray(row) ? row : []).forEach((cell) => {
      const text = String(cell ?? '').replace(/-/g, '−');
      const value = make('td', {
        padding: '3px 8px', textAlign: 'center', fontWeight: '600',
      }, stackedParts(text) ? null : text);
      if (stackedParts(text)) value.appendChild(stackedFraction(stackedParts(text)));
      tr.appendChild(value);
    });
    if (i === 0) tr.appendChild(bracket('Right'));
    node.appendChild(tr);
  });
  wrap.appendChild(node);
  if (!matrix.caption) return wrap;
  const named = make('div', { textAlign: 'center' });
  named.appendChild(wrap);
  named.appendChild(make('div', { marginTop: '4px', fontSize: '11px' }, matrix.caption));
  return named;
};

const matricesVisual = (visual = {}) => {
  const wrap = make('div', { marginTop: '11px', display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: '10px 14px' });
  (Array.isArray(visual.items) ? visual.items : []).forEach((item) => {
    if (item?.kind === 'matrix') wrap.appendChild(matrixNode(item.matrix));
    else if (item?.kind === 'symbol') wrap.appendChild(make('span', { fontSize: '18px', fontWeight: '800' }, String(item.text)));
  });
  return wrap;
};

// Neither the screen nor the sheet holds a picture: the sheet says there is one.
const pictureVisual = (visual = {}) => {
  const wrap = make('div', { marginTop: '11px', padding: '10px 12px', border: '1.5px dashed currentColor', borderRadius: '8px', fontSize: '13px', fontWeight: '600' });
  (visual.lines || []).forEach((line) => wrap.appendChild(make('div', {}, line)));
  return wrap;
};

const numberLineVisual = (visual = {}) => {
  let min = finite(visual.min, -10);
  let max = finite(visual.max, 10);
  if (min >= max) [min, max] = [-10, 10];
  let step = finite(visual.step, 1);
  if (!(step > 0)) step = 1;
  const width = 560;
  const height = 105;
  const pad = 34;
  const lineY = 48;
  const toX = (x) => pad + ((x - min) / (max - min)) * (width - pad * 2);
  const svg = svgNode(width, height, 'Number line');
  addSvg(svg, 'line', { x1: pad, y1: lineY, x2: width - pad, y2: lineY, stroke: '#3c4043', 'stroke-width': 2 });

  const count = Math.min(30, Math.floor((max - min) / step) + 1);
  for (let index = 0; index < count; index += 1) {
    const value = min + index * step;
    if (value > max + 1e-9) break;
    const x = toX(value);
    addSvg(svg, 'line', { x1: x, y1: lineY - 7, x2: x, y2: lineY + 7, stroke: '#5f6368', 'stroke-width': 1.5 });
    if (!visual.unnumbered) addSvg(svg, 'text', { x, y: lineY + 22, 'text-anchor': 'middle', 'font-size': 9, fill: '#5f6368' }, Number(value.toFixed(4)));
  }

  if (visual.showAnswer) {
    normalizeIntervals(visual.intervals || []).forEach((interval) => {
      const left = Number.isFinite(interval.min) ? toX(Math.max(min, interval.min)) : pad;
      const right = Number.isFinite(interval.max) ? toX(Math.min(max, interval.max)) : width - pad;
      addSvg(svg, 'line', { x1: left, y1: lineY, x2: right, y2: lineY, stroke: '#1a73e8', 'stroke-width': 5 });
      if (Number.isFinite(interval.min) && interval.min >= min && interval.min <= max) {
        addSvg(svg, 'circle', {
          cx: toX(interval.min), cy: lineY, r: 6,
          fill: interval.minClosed ? '#1a73e8' : '#fff', stroke: '#1a73e8', 'stroke-width': 2,
        });
      } else if (!Number.isFinite(interval.min)) {
        addSvg(svg, 'polygon', { points: `${pad-8},${lineY} ${pad+4},${lineY-6} ${pad+4},${lineY+6}`, fill: '#1a73e8' });
      }
      if (Number.isFinite(interval.max) && interval.max >= min && interval.max <= max) {
        addSvg(svg, 'circle', {
          cx: toX(interval.max), cy: lineY, r: 6,
          fill: interval.maxClosed ? '#1a73e8' : '#fff', stroke: '#1a73e8', 'stroke-width': 2,
        });
      } else if (!Number.isFinite(interval.max)) {
        addSvg(svg, 'polygon', { points: `${width-pad+8},${lineY} ${width-pad-4},${lineY-6} ${width-pad-4},${lineY+6}`, fill: '#1a73e8' });
      }
    });
  }

  const wrap = make('div', { marginTop: '11px', display: 'flex', flexDirection: 'column', alignItems: 'center' });
  appendNote(wrap, visual);
  wrap.appendChild(svg);
  return wrap;
};

const uniqueValues = (pairs, index) => [...new Set(pairs.map((pair) => pair[index]))];

const mappingVisual = (visual = {}) => {
  const publicPairs = Array.isArray(visual.pairs) ? visual.pairs : [];
  const solvedPairs = Array.isArray(visual.expectedPairs) ? visual.expectedPairs : [];
  const pairSource = publicPairs.length ? publicPairs : solvedPairs;
  // Least to greatest, as the screen lists them.
  const inOrder = (values) => (values.every((value) => Number.isFinite(Number(value))) ? [...values].sort((a, b) => a - b) : values);
  const domain = inOrder(uniqueValues(pairSource, 0));
  const range = inOrder(uniqueValues(pairSource, 1));
  const wrap = make('div', { marginTop: '11px' });

  if (publicPairs.length && visual.saysPairs !== false) {
    const given = make('div', {
      marginBottom: '7px', fontSize: '11px', color: '#5f6368', lineHeight: '1.35',
    }, `Given relation: ${publicPairs.map(([x, y]) => `(${x}, ${y})`).join(', ')}`);
    wrap.appendChild(given);
  }

  const width = 430;
  // Room for each value's own circle.
  const height = Math.max(domain.length, range.length, 3) * 34 + 90;
  const svg = svgNode(width, height, 'Mapping diagram workspace');
  const leftX = 115;
  const rightX = 315;
  const padY = 45;
  const row = (height - padY * 2) / Math.max(domain.length, range.length, 1);
  const yFor = (index, count) => padY + row * (index + 0.5) + (Math.max(domain.length, range.length) - count) * row / 2;

  addSvg(svg, 'ellipse', { cx: leftX, cy: height / 2, rx: 66, ry: Math.max(48, height / 2 - 22), fill: '#f7faff', stroke: '#a8b9d6', 'stroke-width': 2 });
  addSvg(svg, 'ellipse', { cx: rightX, cy: height / 2, rx: 66, ry: Math.max(48, height / 2 - 22), fill: '#faf7ff', stroke: '#baa9d6', 'stroke-width': 2 });
  addSvg(svg, 'text', { x: leftX, y: 20, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#5f6368' }, visual.domainLabel || 'Domain');
  addSvg(svg, 'text', { x: rightX, y: 20, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#5f6368' }, visual.rangeLabel || 'Range');

  domain.forEach((value, index) => {
    addSvg(svg, 'circle', { cx: leftX, cy: yFor(index, domain.length), r: 14, fill: '#fff', stroke: '#1a73e8', 'stroke-width': 1.5 });
    addSvg(svg, 'text', { x: leftX, y: yFor(index, domain.length) + 4, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#174ea6' }, String(value).replace(/^-/, '−'));
  });
  range.forEach((value, index) => {
    addSvg(svg, 'circle', { cx: rightX, cy: yFor(index, range.length), r: 14, fill: '#fff', stroke: '#7b45a6', 'stroke-width': 1.5 });
    addSvg(svg, 'text', { x: rightX, y: yFor(index, range.length) + 4, 'text-anchor': 'middle', 'font-size': 11, 'font-weight': 700, fill: '#6f2da8' }, String(value).replace(/^-/, '−'));
  });

  solvedPairs.forEach(([x, y]) => {
    const from = domain.indexOf(x);
    const to = range.indexOf(y);
    if (from < 0 || to < 0) return;
    addSvg(svg, 'line', {
      x1: leftX + 16, y1: yFor(from, domain.length),
      x2: rightX - 16, y2: yFor(to, range.length),
      stroke: '#1a73e8', 'stroke-width': 2,
    });
  });

  wrap.appendChild(svg);
  return wrap;
};

/** Small graphs side by side: three to a row where that fills the rows, else two. */
export const graphsAcross = (count) => (count === 3 || count > 4 ? 3 : 2);

const graphChoicesVisual = (visual = {}) => {
  const wrap = make('div', {
    marginTop: '11px',
    display: 'grid',
    gridTemplateColumns: `repeat(${graphsAcross(visual.graphs?.length)}, minmax(0, 1fr))`,
    gap: '9px',
    alignItems: 'start',
  });
  // Taller than a page, the graphs may be parted, never one graph (worksheetPageFlow.js).
  wrap.dataset.flowLead = '0';
  (visual.graphs || []).forEach((entry) => {
    const card = make('div', { border: '1px solid #d7dce2', borderRadius: '7px', padding: '6px' });
    card.appendChild(graphVisual({ kind: 'graph', graph: entry.graph, label: entry.label }, { compact: true }));
    wrap.appendChild(card);
  });
  return wrap;
};

// A question's drawn figure, at its natural size or the column's width,
// whichever is smaller (the same markup as the screen). It is drawn in
// currentColor, so it takes the question card's dark text colour on paper.
const figureVisual = (visual = {}) => {
  const layout = layoutQuestionFigure(visual.figure);
  if (!layout) return null;
  const wrap = make('div', { margin: '10px auto 4px', maxWidth: `${layout.width}px`, breakInside: 'avoid' });
  wrap.innerHTML = figureSvgMarkup(layout);
  return wrap;
};

export const renderWorksheetVisual = (visual = {}) => {
  if (!visual || typeof visual !== 'object') return null;
  if (visual.kind === 'figure') return figureVisual(visual);
  if (visual.kind === 'graph') return graphVisual(visual, { compact: visual.compact === true });
  if (visual.kind === 'blankGraph') return graphVisual(visual, { blank: true });
  if (visual.kind === 'table') return tableVisual(visual);
  if (visual.kind === 'numberLine') return numberLineVisual(visual);
  if (visual.kind === 'mapping') return mappingVisual(visual);
  if (visual.kind === 'graphChoices') return graphChoicesVisual(visual);
  if (visual.kind === 'matrices') return matricesVisual(visual);
  if (visual.kind === 'picture') return pictureVisual(visual);
  return null;
};

export const SUPPORTED_WORKSHEET_VISUAL_KINDS = Object.freeze([
  'figure',
  'graph',
  'blankGraph',
  'table',
  'numberLine',
  'mapping',
  'graphChoices',
  'matrices',
  'picture',
]);
