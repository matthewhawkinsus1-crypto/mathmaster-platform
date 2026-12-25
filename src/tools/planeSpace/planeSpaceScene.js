/*
 * PLANE SPACE: THE PICTURE.
 *
 * Three planes in a box, drawn on a plain 2D canvas. No 3D library and no
 * WebGL, so a school cannot switch it off and a slow Chromebook has a dozen
 * polygons to fill. It draws only when something has changed: a still picture
 * costs nothing.
 *
 * The picture is never the answer. The student's work is whole numbers (the
 * planes, or the moves), kept by the component and marked by the shared
 * grader; everything here is decimals for drawing.
 *
 * Crossing planes are drawn so they pass through each other: each plane is
 * cut along the lines where the others cross it (at most twelve pieces), and
 * the pieces are painted from the back. Because the pieces come from the
 * planes themselves, "which side of this plane is the viewer on" orders them
 * exactly, with no sorting by distance.
 *
 * The view is flat-on (orthographic), and its scale is set from the box's
 * corner-to-corner length, so no turn of the box can push a plane out of the
 * picture.
 */
import { PLANE_NAMES, PLANE_SPACE_BOX, PLANE_VARIABLES } from '../../../functions/shared/toolMath/planeSpace/planeSpaceMath.mjs';

const R = PLANE_SPACE_BOX;
const EPS = 1e-9;

const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const len = (a) => Math.hypot(a[0], a[1], a[2]);
const unit = (a) => { const l = len(a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const mix = (a, b, t) => a.map((value, index) => value + (b[index] - value) * t);
const sideOf = (plane, point) => plane[0] * point[0] + plane[1] * point[1] + plane[2] * point[2] - plane[3];

/** The view a picture opens on, and returns to: every axis seen, none end-on. */
export const HOME_VIEW = Object.freeze({ azimuth: -0.95, elevation: 0.42 });
export const VIEW_STEP = Object.freeze({ azimuth: Math.PI / 12, elevation: Math.PI / 18 });
const MAX_ELEVATION = 1.45;

export const turnView = (view, azimuthSteps, elevationSteps) => ({
  azimuth: view.azimuth + azimuthSteps * VIEW_STEP.azimuth,
  elevation: Math.max(-MAX_ELEVATION, Math.min(MAX_ELEVATION, view.elevation + elevationSteps * VIEW_STEP.elevation)),
});

/** The viewer's axes for a view: `toViewer` points out of the screen, z is up. */
export const viewBasis = ({ azimuth, elevation }) => {
  const cosE = Math.cos(elevation);
  const toViewer = [cosE * Math.cos(azimuth), cosE * Math.sin(azimuth), Math.sin(elevation)];
  const right = unit(cross([0, 0, 1], toViewer));
  const up = cross(toViewer, right);
  return { toViewer, right, up };
};

/**
 * How many pixels one unit of the box takes. The farthest any drawn thing can
 * be from the centre is the end of an axis label or a corner of the box, so the
 * half-size of the picture is divided by that reach: nothing is ever cut off.
 */
export const REACH = Math.max(R * Math.sqrt(3), R + 2.1);
export const sceneScale = (width, height, margin = 14) => Math.max(1, (Math.min(width, height) / 2 - margin) / REACH);

/** The polygon where a plane cuts the box (3 to 6 corners in order), or []. */
export const planeInBox = (plane) => {
  const points = [];
  const ends = [-R, R];
  const edges = [];
  for (const a of ends) for (const b of ends) edges.push([[-R, a, b], [R, a, b]], [[a, -R, b], [a, R, b]], [[a, b, -R], [a, b, R]]);
  for (const [p, q] of edges) {
    const sp = sideOf(plane, p);
    const sq = sideOf(plane, q);
    if (Math.abs(sp) < EPS) points.push(p);
    if (Math.abs(sq) < EPS) points.push(q);
    if (sp * sq < 0 && Math.abs(sp) >= EPS && Math.abs(sq) >= EPS) points.push(mix(p, q, sp / (sp - sq)));
  }
  const distinct = [];
  for (const point of points) if (!distinct.some((other) => len(sub(point, other)) < 1e-6)) distinct.push(point);
  if (distinct.length < 3) return [];
  const normal = unit(plane);
  const centre = mul(distinct.reduce(add, [0, 0, 0]), 1 / distinct.length);
  const first = unit(sub(distinct[0], centre));
  const second = cross(normal, first);
  return distinct
    .map((point) => ({ point, angle: Math.atan2(dot(sub(point, centre), second), dot(sub(point, centre), first)) }))
    .sort((a, b) => a.angle - b.angle)
    .map((entry) => entry.point);
};

const splitPolygon = (polygon, plane) => {
  const front = [];
  const back = [];
  for (let index = 0; index < polygon.length; index += 1) {
    const p = polygon[index];
    const q = polygon[(index + 1) % polygon.length];
    const sp = sideOf(plane, p);
    const sq = sideOf(plane, q);
    if (sp >= -1e-7) front.push(p);
    if (sp <= 1e-7) back.push(p);
    if ((sp > 1e-7 && sq < -1e-7) || (sp < -1e-7 && sq > 1e-7)) {
      const cut = mix(p, q, sp / (sp - sq));
      front.push(cut);
      back.push(cut);
    }
  }
  return [front.length >= 3 ? front : null, back.length >= 3 ? back : null];
};

export const centroidOf = (polygon) => mul(polygon.reduce(add, [0, 0, 0]), 1 / polygon.length);

/** Every plane cut by the others: [{ owner, polygon, centre }], at most twelve pieces for three planes. */
export const planePieces = (planes) => {
  const pieces = [];
  planes.forEach((plane, owner) => {
    let polygons = [planeInBox(plane)].filter((polygon) => polygon.length >= 3);
    planes.forEach((other, index) => {
      if (index === owner || len(cross(plane, other)) < 1e-9) return; // parallel planes never cut each other
      const next = [];
      for (const polygon of polygons) {
        const [front, back] = splitPolygon(polygon, other);
        if (front) next.push(front);
        if (back) next.push(back);
      }
      polygons = next;
    });
    for (const polygon of polygons) pieces.push({ owner, polygon, centre: centroidOf(polygon) });
  });
  return pieces;
};

/** The pieces in painting order, farthest first, for a viewer in direction `toViewer`. */
export const backToFront = (pieces, planes, toViewer, index = 0) => {
  if (pieces.length <= 1 || index >= planes.length) return pieces;
  const plane = planes[index];
  const viewerSide = dot(plane, toViewer) >= 0 ? 1 : -1;
  const far = [];
  const own = [];
  const near = [];
  for (const piece of pieces) {
    if (piece.owner === index) { own.push(piece); continue; }
    const side = sideOf(plane, piece.centre);
    if (Math.abs(side) < 1e-7) own.push(piece);
    else (side * viewerSide < 0 ? far : near).push(piece);
  }
  return [
    ...backToFront(far, planes, toViewer, index + 1),
    ...backToFront(own, planes, toViewer, index + 1),
    ...backToFront(near, planes, toViewer, index + 1),
  ];
};

/** The one point on all three planes (decimals, for drawing), or null. */
export const meetingPoint = (planes) => {
  const [p1, p2, p3] = planes;
  const c23 = cross(p2, p3);
  const c31 = cross(p3, p1);
  const c12 = cross(p1, p2);
  const determinant = dot(p1, c23);
  if (Math.abs(determinant) < 1e-9) return null;
  return mul(add(add(mul(c23, p1[3]), mul(c31, p2[3])), mul(c12, p3[3])), 1 / determinant);
};

/** The part of the line two planes share that is inside the box, or null. */
export const meetingLine = (p1, p2) => {
  const direction = cross(p1, p2);
  const size = dot(direction, direction);
  if (size < 1e-9) return null;
  const start = mul(add(mul(cross(p2, direction), p1[3]), mul(cross(direction, p1), p2[3])), 1 / size);
  let low = -Infinity;
  let high = Infinity;
  for (let axis = 0; axis < 3; axis += 1) {
    if (Math.abs(direction[axis]) < 1e-9) {
      if (Math.abs(start[axis]) > R + 1e-6) return null;
      continue;
    }
    let a = (-R - start[axis]) / direction[axis];
    let b = (R - start[axis]) / direction[axis];
    if (a > b) [a, b] = [b, a];
    low = Math.max(low, a);
    high = Math.min(high, b);
  }
  if (low >= high) return null;
  return [add(start, mul(direction, low)), add(start, mul(direction, high))];
};

const pointInPolygon = (point, polygon) => {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i, i += 1) {
    const [xi, yi] = polygon[i];
    const [xj, yj] = polygon[j];
    if ((yi > point[1]) !== (yj > point[1]) && point[0] < ((xj - xi) * (point[1] - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
};

// A plane is told apart by its letter and by the pattern of its edge, never by colour alone.
const EDGE_DASHES = [[], [9, 5], [2, 4]];
const inBox = (point) => point.every((value) => Math.abs(value) <= R + 0.01);

/**
 * The scene for one canvas.
 *
 *   scene.set({ planes, selected, hinge, star, showMeetingPoint, showHandle })
 *   scene.turn(azimuthSteps, elevationSteps) / scene.orbit(dx, dy) / scene.home()
 *   scene.flash(index)         a plane's edge glows once (its equation was renamed; it did not move)
 *   scene.hit(x, y)            { plane, onSelected, onKnob } under a point of the canvas
 *   scene.slideAmount(dx, dy)  how far a drag of (dx, dy) pixels pushes the selected plane along its normal
 *   scene.destroy()
 *
 * `colors()` returns the palette (read from the page's theme by the component),
 * `reducedMotion()` whether planes should jump instead of glide.
 */
export const createPlaneSpaceScene = (canvas, { colors, reducedMotion = () => false, onView = null } = {}) => {
  const context = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let scale = 1;
  let view = { ...HOME_VIEW };
  let basis = viewBasis(view);
  let state = { planes: [], selected: -1, hinge: null, star: null, showMeetingPoint: false, showHandle: false };
  let shown = [];
  let flash = null;
  let frame = 0;
  let destroyed = false;
  let pieces2d = [];
  let knob = null;
  let pivot = null;

  const project = (point) => [width / 2 + dot(point, basis.right) * scale, height / 2 - dot(point, basis.up) * scale];
  const line = (a, b) => { const p = project(a); const q = project(b); context.beginPath(); context.moveTo(p[0], p[1]); context.lineTo(q[0], q[1]); context.stroke(); };
  const trace = (polygon) => {
    context.beginPath();
    polygon.forEach((point, index) => { const q = project(point); if (index) context.lineTo(q[0], q[1]); else context.moveTo(q[0], q[1]); });
    context.closePath();
  };

  const draw = () => {
    const palette = colors();
    basis = viewBasis(view);
    context.clearRect(0, 0, width, height);
    context.lineJoin = 'round';
    // The box.
    context.setLineDash([]);
    context.lineWidth = 1;
    context.strokeStyle = palette.box;
    for (const a of [-R, R]) for (const b of [-R, R]) { line([-R, a, b], [R, a, b]); line([a, -R, b], [a, R, b]); line([a, b, -R], [a, b, R]); }
    // The axes, their letters and a tick every 2.
    context.strokeStyle = palette.axis;
    context.fillStyle = palette.text;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    [[1, 0, 0], [0, 1, 0], [0, 0, 1]].forEach((axis, index) => {
      context.lineWidth = 1.5;
      line(mul(axis, -R), mul(axis, R + 0.9));
      context.font = '600 14px system-ui, sans-serif';
      const tip = project(mul(axis, R + 1.6));
      context.fillText(PLANE_VARIABLES[index], tip[0], tip[1]);
      context.lineWidth = 1;
      const across = index === 2 ? [1, 0, 0] : [0, 0, 1];
      context.font = '12px system-ui, sans-serif';
      for (let tick = -R; tick <= R; tick += 2) {
        if (tick === 0) continue;
        const at = mul(axis, tick);
        line(add(at, mul(across, -0.18)), add(at, mul(across, 0.18)));
        if (tick > 0) { const label = project(add(at, mul(across, -0.8))); context.fillText(String(tick), label[0], label[1]); }
      }
    });

    const planes = shown;
    const ordered = backToFront(planePieces(planes), planes, basis.toViewer);
    pieces2d = ordered.map((piece) => ({ owner: piece.owner, polygon: piece.polygon.map(project) }));
    // Each piece is filled see-through, so a plane behind another still shows. A theme
    // that draws no fills (forced colours) sets fillAlpha to 0 and the edges carry it all.
    if (palette.fillAlpha > 0) {
      context.globalAlpha = palette.fillAlpha;
      for (const piece of ordered) { trace(piece.polygon); context.fillStyle = palette.planes[piece.owner]; context.fill(); }
      context.globalAlpha = 1;
    }
    // Each plane's edge and its letter.
    const outlines = planes.map((plane) => planeInBox(plane));
    outlines.forEach((polygon, index) => {
      if (polygon.length < 3) return;
      trace(polygon);
      context.setLineDash(EDGE_DASHES[index] || []);
      context.strokeStyle = palette.planes[index];
      context.lineWidth = index === state.selected ? 3.5 : 2;
      context.stroke();
      context.setLineDash([]);
      if (flash && flash.index === index) {
        const age = (performance.now() - flash.at) / 700;
        if (age < 1) { context.globalAlpha = 1 - age; context.strokeStyle = palette.hinge; context.lineWidth = 8; context.stroke(); context.globalAlpha = 1; request(); } else flash = null;
      }
    });
    // Where two planes meet: a dashed line; the hinge of a turn is solid and heavy.
    [[0, 1], [0, 2], [1, 2]].forEach(([i, j]) => {
      if (!planes[i] || !planes[j]) return;
      const segment = meetingLine(planes[i], planes[j]);
      if (!segment) return;
      const isHinge = state.hinge && ((state.hinge[0] === i && state.hinge[1] === j) || (state.hinge[0] === j && state.hinge[1] === i));
      context.strokeStyle = isHinge ? palette.hinge : palette.meet;
      context.lineWidth = isHinge ? 5 : 2;
      context.setLineDash(isHinge ? [] : [6, 4]);
      line(segment[0], segment[1]);
      context.setLineDash([]);
    });
    // The letters, on top so a plane behind another is still named.
    outlines.forEach((polygon, index) => {
      if (polygon.length < 3) return;
      const highest = polygon.reduce((best, point) => (dot(point, basis.up) > dot(best, basis.up) ? point : best), polygon[0]);
      const at = project(mix(highest, centroidOf(polygon), 0.12));
      context.beginPath();
      context.arc(at[0], at[1], 12, 0, Math.PI * 2);
      context.fillStyle = palette.planes[index];
      context.fill();
      context.fillStyle = palette.onPlane;
      context.font = '700 14px system-ui, sans-serif';
      context.fillText(PLANE_NAMES[index], at[0], at[1] + 0.5);
    });
    // A point the planes must pass through: a star, with its numbers (they are given in the task).
    if (state.star) {
      const at = project(state.star);
      context.beginPath();
      for (let index = 0; index < 10; index += 1) {
        const radius = index % 2 ? 5 : 12;
        const angle = -Math.PI / 2 + (index * Math.PI) / 5;
        context.lineTo(at[0] + radius * Math.cos(angle), at[1] + radius * Math.sin(angle));
      }
      context.closePath();
      context.fillStyle = palette.star;
      context.fill();
      context.strokeStyle = palette.text;
      context.lineWidth = 1.5;
      context.stroke();
    }
    // The meeting point: a dot, never with numbers on it.
    if (state.showMeetingPoint && planes.length === 3) {
      const point = meetingPoint(planes);
      if (point && inBox(point)) {
        const at = project(point);
        context.beginPath();
        context.arc(at[0], at[1], 6.5, 0, Math.PI * 2);
        context.fillStyle = palette.dot;
        context.fill();
        context.lineWidth = 3;
        context.strokeStyle = palette.text;
        context.stroke();
      }
    }
    // The handle of the chosen plane: a stalk along its normal with a knob to tilt it by.
    knob = null;
    pivot = null;
    const chosen = outlines[state.selected];
    if (state.showHandle && chosen && chosen.length >= 3) {
      pivot = centroidOf(chosen);
      const tip = add(pivot, mul(unit(planes[state.selected]), 2.6));
      context.strokeStyle = palette.planes[state.selected];
      context.lineWidth = 3;
      line(pivot, tip);
      knob = project(tip);
      context.beginPath();
      context.arc(knob[0], knob[1], 9, 0, Math.PI * 2);
      context.fillStyle = palette.dot;
      context.fill();
      context.stroke();
    }
    // Where the knob is, for the browser checks to drag it by (tests/browser/planeSpace.mjs).
    canvas.dataset.planeSpaceKnob = knob ? `${Math.round(knob[0])},${Math.round(knob[1])}` : '';
  };

  const tick = () => {
    frame = 0;
    if (destroyed) return;
    let moving = false;
    const goal = state.planes;
    if (shown.length !== goal.length) shown = goal.map((plane) => plane.slice());
    shown = shown.map((plane, index) => {
      const target = goal[index];
      const gap = Math.max(...plane.map((value, column) => Math.abs(target[column] - value)));
      if (gap === 0) return plane;
      if (reducedMotion() || gap < 0.004) return target.slice();
      moving = true;
      return plane.map((value, column) => value + (target[column] - value) * 0.24);
    });
    draw();
    if (moving) request();
  };
  function request() { if (!frame && !destroyed) frame = requestAnimationFrame(tick); }

  const resize = () => {
    const ratio = Math.min(globalThis.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.max(1, Math.round(width * ratio));
    canvas.height = Math.max(1, Math.round(height * ratio));
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    scale = sceneScale(width, height);
    request();
  };
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(resize) : null;
  observer?.observe(canvas);
  resize();

  const setView = (next) => { view = next; onView?.(view); request(); };

  return {
    set(next, { jump = false } = {}) {
      state = { ...state, ...next, planes: (next.planes || state.planes).map((plane) => plane.slice()) };
      if (jump || shown.length !== state.planes.length) shown = state.planes.map((plane) => plane.slice());
      request();
    },
    /** A rename: the numbers change, the plane does not move, so nothing glides. */
    rename(index) { shown = state.planes.map((plane) => plane.slice()); flash = { index, at: performance.now() }; request(); },
    redraw: request,
    turn(azimuthSteps, elevationSteps) { setView(turnView(view, azimuthSteps, elevationSteps)); },
    orbit(dx, dy) { setView({ azimuth: view.azimuth - dx * 0.008, elevation: Math.max(-MAX_ELEVATION, Math.min(MAX_ELEVATION, view.elevation + dy * 0.008)) }); },
    home() { setView({ ...HOME_VIEW }); },
    view: () => ({ ...view }),
    hit(x, y) {
      let plane = -1;
      for (let index = pieces2d.length - 1; index >= 0; index -= 1) if (pointInPolygon([x, y], pieces2d[index].polygon)) { plane = pieces2d[index].owner; break; }
      return {
        plane,
        onSelected: pieces2d.some((piece) => piece.owner === state.selected && pointInPolygon([x, y], piece.polygon)),
        onKnob: Boolean(knob) && Math.hypot(x - knob[0], y - knob[1]) < 16,
      };
    },
    /** A drag of (dx, dy) pixels, measured along the chosen plane's normal as it looks on screen, in units of the box. */
    slideAmount(dx, dy) {
      const plane = state.planes[state.selected];
      if (!plane) return 0;
      const normal = unit(plane);
      const sx = dot(normal, basis.right);
      const sy = -dot(normal, basis.up);
      const onScreen = Math.hypot(sx, sy);
      if (onScreen < 0.15) return 0; // the plane faces the viewer: a drag across the screen does not push it
      return ((dx * sx + dy * sy) / onScreen) / (scale * onScreen);
    },
    /** A drag of the knob, as a new direction for the chosen plane's normal. */
    tiltDirection(direction, dx, dy) {
      return unit(add(direction, add(mul(basis.right, dx * 0.012), mul(basis.up, -dy * 0.012))));
    },
    pivot: () => (pivot ? pivot.slice() : null),
    destroy() { destroyed = true; observer?.disconnect(); if (frame) cancelAnimationFrame(frame); },
  };
};

const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));

/** Every direction a plane can face with whole numbers from -limit to limit, each once (lowest terms). */
export const wholeDirections = (limit) => {
  const found = [];
  for (let a = -limit; a <= limit; a += 1) {
    for (let b = -limit; b <= limit; b += 1) {
      for (let c = -limit; c <= limit; c += 1) {
        if ((a || b || c) && gcd(gcd(a, b), c) === 1) found.push([a, b, c]);
      }
    }
  }
  return found;
};

/** The whole-number direction nearest a direction the student dragged to. */
export const snapDirection = (direction, limit) => {
  const wanted = unit(direction);
  let best = null;
  let bestScore = -Infinity;
  for (const candidate of wholeDirections(limit)) {
    const score = dot(unit(candidate), wanted);
    if (score > bestScore + 1e-9) { best = candidate; bestScore = score; }
  }
  return best;
};
