// A tiny 3D drawing kit for planes in a box, on a plain 2D canvas.
// No library, no WebGL: a slow Chromebook draws a dozen polygons per frame.
// PROTOTYPE ONLY. Not product code.

export const V = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s],
  dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: (a) => Math.hypot(a[0], a[1], a[2]),
  norm: (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  lerp: (a, b, t) => a.map((x, i) => x + (b[i] - x) * t),
};

// ---- Camera: orbits the origin. z is up. --------------------------------
export function makeCamera() {
  return { yaw: -0.95, pitch: 0.42, dist: 34, cx: 0, cy: 0, focal: 800 };
}
export function cameraBasis(cam) {
  const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
  const pos = [cam.dist * cp * Math.cos(cam.yaw), cam.dist * cp * Math.sin(cam.yaw), cam.dist * sp];
  const f = V.norm(V.mul(pos, -1));
  const r = V.norm(V.cross(f, [0, 0, 1]));
  const u = V.cross(r, f);
  return { pos, f, r, u };
}
export function project(cam, basis, p) {
  const v = V.sub(p, basis.pos);
  const z = V.dot(v, basis.f);
  const k = cam.focal / z;
  return [cam.cx + V.dot(v, basis.r) * k, cam.cy - V.dot(v, basis.u) * k, z];
}

// ---- Geometry: a plane is [a, b, c, d] meaning ax + by + cz = d ----------
const EPS = 1e-9;
export const side = (pl, p) => pl[0] * p[0] + pl[1] * p[1] + pl[2] * p[2] - pl[3];

// The polygon where a plane cuts the cube [-R, R]^3 (3 to 6 corners, in order).
export function planeInBox(pl, R) {
  const pts = [];
  const c = [-R, R];
  const edges = [];
  for (const a of c) for (const b of c) {
    edges.push([[-R, a, b], [R, a, b]], [[a, -R, b], [a, R, b]], [[a, b, -R], [a, b, R]]);
  }
  for (const [p, q] of edges) {
    const sp = side(pl, p), sq = side(pl, q);
    if (Math.abs(sp) < EPS) pts.push(p);
    if (Math.abs(sq) < EPS) pts.push(q);
    if (sp * sq < -EPS * EPS && Math.abs(sp) >= EPS && Math.abs(sq) >= EPS) {
      pts.push(V.lerp(p, q, sp / (sp - sq)));
    }
  }
  const uniq = [];
  for (const p of pts) if (!uniq.some((q) => V.len(V.sub(p, q)) < 1e-6)) uniq.push(p);
  if (uniq.length < 3) return [];
  const n = V.norm(pl);
  const ctr = V.mul(uniq.reduce(V.add, [0, 0, 0]), 1 / uniq.length);
  const e1 = V.norm(V.sub(uniq[0], ctr));
  const e2 = V.cross(n, e1);
  return uniq
    .map((p) => ({ p, ang: Math.atan2(V.dot(V.sub(p, ctr), e2), V.dot(V.sub(p, ctr), e1)) }))
    .sort((a, b) => a.ang - b.ang)
    .map((o) => o.p);
}

// Cut a convex polygon by a plane. Returns [the part where side > 0, the part where side < 0].
export function splitPoly(poly, pl) {
  const front = [], back = [];
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i], q = poly[(i + 1) % poly.length];
    const sp = side(pl, p), sq = side(pl, q);
    if (sp >= -1e-7) front.push(p);
    if (sp <= 1e-7) back.push(p);
    if ((sp > 1e-7 && sq < -1e-7) || (sp < -1e-7 && sq > 1e-7)) {
      const m = V.lerp(p, q, sp / (sp - sq));
      front.push(m); back.push(m);
    }
  }
  return [front.length >= 3 ? front : null, back.length >= 3 ? back : null];
}

export function centroid(poly) {
  return V.mul(poly.reduce(V.add, [0, 0, 0]), 1 / poly.length);
}

// The one point on all three planes, or null.
export function meetPoint(p1, p2, p3) {
  const n1 = p1, n2 = p2, n3 = p3;
  const c23 = V.cross(n2, n3), c31 = V.cross(n3, n1), c12 = V.cross(n1, n2);
  const det = V.dot(n1, c23);
  if (Math.abs(det) < 1e-9) return null;
  return V.mul(V.add(V.add(V.mul(c23, p1[3]), V.mul(c31, p2[3])), V.mul(c12, p3[3])), 1 / det);
}

// The segment of the line shared by two planes that lies inside the box, or null.
export function meetLine(p1, p2, R) {
  const dir = V.cross(p1, p2);
  const dl = V.dot(dir, dir);
  if (dl < 1e-9) return null;
  // A point on both planes.
  const p0 = V.mul(V.add(V.mul(V.cross(p2, dir), p1[3]), V.mul(V.cross(dir, p1), p2[3])), 1 / dl);
  let t0 = -Infinity, t1 = Infinity;
  for (let i = 0; i < 3; i++) {
    if (Math.abs(dir[i]) < 1e-9) { if (Math.abs(p0[i]) > R + 1e-6) return null; continue; }
    let a = (-R - p0[i]) / dir[i], b = (R - p0[i]) / dir[i];
    if (a > b) [a, b] = [b, a];
    t0 = Math.max(t0, a); t1 = Math.min(t1, b);
  }
  if (t0 >= t1) return null;
  return [V.add(p0, V.mul(dir, t0)), V.add(p0, V.mul(dir, t1))];
}

// ---- Painter: split every plane by the others, then draw back to front ---
// Because the pieces come from an arrangement of planes, a "which side is the
// camera on" ordering is exact: no sorting mistakes, no z-buffer needed.
export function buildPieces(planes, R) {
  const pieces = [];
  planes.forEach((pl, i) => {
    let polys = [planeInBox(pl, R)].filter((p) => p.length >= 3);
    planes.forEach((other, j) => {
      if (j === i) return;
      if (V.len(V.cross(pl, other)) < 1e-9) return; // parallel: never cut
      const next = [];
      for (const poly of polys) {
        const [f, b] = splitPoly(poly, other);
        if (f) next.push(f);
        if (b) next.push(b);
      }
      polys = next;
    });
    for (const poly of polys) pieces.push({ owner: i, poly, c: centroid(poly) });
  });
  return pieces;
}
export function orderBackToFront(pieces, planes, camPos, idx = 0) {
  if (pieces.length <= 1 || idx >= planes.length) return pieces;
  const pl = planes[idx];
  const camSide = side(pl, camPos) >= 0 ? 1 : -1;
  const far = [], own = [], near = [];
  for (const pc of pieces) {
    if (pc.owner === idx) { own.push(pc); continue; }
    const s = side(pl, pc.c);
    if (Math.abs(s) < 1e-7) own.push(pc);
    else (s * camSide < 0 ? far : near).push(pc);
  }
  return [
    ...orderBackToFront(far, planes, camPos, idx + 1),
    ...orderBackToFront(own, planes, camPos, idx + 1),
    ...orderBackToFront(near, planes, camPos, idx + 1),
  ];
}

export function pointInPoly2(pt, poly2) {
  let inside = false;
  for (let i = 0, j = poly2.length - 1; i < poly2.length; j = i++) {
    const [xi, yi] = poly2[i], [xj, yj] = poly2[j];
    if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

// ---- Exact whole-number helpers (the "server" uses only these) -----------
export const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };

// Rank of a small whole-number matrix, with no rounding (fraction-free).
export function rank(rows) {
  const m = rows.map((r) => r.slice());
  let rk = 0;
  const cols = m[0].length;
  for (let c = 0; c < cols && rk < m.length; c++) {
    let piv = -1;
    for (let r = rk; r < m.length; r++) if (m[r][c] !== 0) { piv = r; break; }
    if (piv < 0) continue;
    [m[rk], m[piv]] = [m[piv], m[rk]];
    for (let r = rk + 1; r < m.length; r++) {
      if (m[r][c] === 0) continue;
      const a = m[rk][c], b = m[r][c];
      for (let k = 0; k < cols; k++) m[r][k] = m[r][k] * a - m[rk][k] * b;
      const g = m[r].reduce(gcd, 0);
      if (g > 1) m[r] = m[r].map((x) => x / g);
    }
    rk++;
  }
  return rk;
}

// "2x − y + z = 3" from [2, -1, 1, 3]. Returns plain text.
export function equationText(pl, names = ['x', 'y', 'z']) {
  let s = '';
  pl.slice(0, 3).forEach((k, i) => {
    if (k === 0) return;
    const mag = Math.abs(k) === 1 ? '' : String(Math.abs(k));
    if (s === '') s = (k < 0 ? '−' : '') + mag + names[i];
    else s += (k < 0 ? ' − ' : ' + ') + mag + names[i];
  });
  if (s === '') s = '0';
  return `${s} = ${pl[3] < 0 ? '−' + Math.abs(pl[3]) : pl[3]}`;
}
