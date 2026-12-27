/*
 * WHERE A GIVEN GRAPH'S CURVES END, AND HOW THAT IS MARKED: a closed or an open
 * dot where the domain stops one, an arrowhead where it goes on past the
 * window. GraphDisplay.jsx draws them on screen and the printed worksheet
 * (assignmentWorksheetVisuals.js) on paper, from here, so the two cannot part.
 */
import { evaluateStaticGraphFunction as evaluateFunction } from '../../graphSpecUtils.js';

export const restrictedFunctionEndpoints = (functions = []) => functions.flatMap((spec, functionIndex) => {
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

export const continuationFunctionEndpoints = (functions = [], xMin, xMax, yMin, yMax) => {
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
export const readVerticalLines = (graph) => (Array.isArray(graph.verticalLines) ? graph.verticalLines : [])
  .filter((entry) => entry && typeof entry === 'object' && Number.isFinite(Number(entry.x)))
  .map((entry) => ({ x: Number(entry.x), dashed: entry.dashed === true, stroke: typeof entry.stroke === 'string' && entry.stroke ? entry.stroke : null }));

export const verticalLineEndpoints = (verticalLines, xMin, xMax, yMin, yMax) => verticalLines
  .filter((line) => line.x >= xMin && line.x <= xMax)
  .flatMap((line, index) => [
    { id: `vertical-${index}-top`, point: [line.x, yMax], marker: 'arrow', vector: [0, 1], ...(line.stroke ? { color: line.stroke } : {}) },
    { id: `vertical-${index}-bottom`, point: [line.x, yMin], marker: 'arrow', vector: [0, -1], ...(line.stroke ? { color: line.stroke } : {}) },
  ]);
