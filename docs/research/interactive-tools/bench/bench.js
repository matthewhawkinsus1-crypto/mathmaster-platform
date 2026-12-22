/*
 * Drawing bench for docs/research/interactive-tools (research only, never shipped).
 * ?scene=planes|surface|cubes|solid & draw=svg|canvas|webgl & n=<size>
 * Same mathematics and same number of marks for each way of drawing. Every
 * frame turns the camera, so every frame redraws the whole scene.
 */
const q = new URLSearchParams(location.search);
const scene = q.get('scene') || 'planes', draw = q.get('draw') || 'svg', n = Number(q.get('n') || 0);
const W = 900, H = 560, S = 34, stage = document.getElementById('stage'), NS = 'http://www.w3.org/2000/svg';
const COL = ['#1a73e8', '#ea4335', '#34a853'];
let az = 0.6, el = 0.45;
const proj = (p) => { // orthographic, z up
  const ca = Math.cos(az), sa = Math.sin(az), ce = Math.cos(el), se = Math.sin(el);
  const x = p[0] * ca - p[1] * sa, y = p[0] * sa + p[1] * ca;
  return [W / 2 + x * S, H / 2 - (p[2] * ce + y * se) * S, y * ce - p[2] * se];
};
// --- scene mathematics, shared ------------------------------------------------
const R = 6;
const planes = [[0, 0, 1], [0.5, 0, 1], [0, -0.6, 1]].map(([a, b, c]) => { // z = -(ax+by)/c over a square
  const z = (x, y) => -(a * x + b * y) / c, lines = [];
  for (let i = -5; i <= 5; i++) { lines.push([[i, -5, z(i, -5)], [i, 5, z(i, 5)]]); lines.push([[-5, i, z(-5, i)], [5, i, z(5, i)]]); }
  return { quad: [[-5, -5], [5, -5], [5, 5], [-5, 5]].map(([x, y]) => [x, y, z(x, y)]), lines };
});
const axes = [[[-R, 0, 0], [R, 0, 0]], [[0, -R, 0], [0, R, 0]], [[0, 0, -R], [0, 0, R]]];
const labels = [...axes.map((a, i) => ['xyz'[i], a[1]]), ...Array.from({ length: 9 }, (_, i) => [String(i - 4), [i - 4, 0, 0]])];
const f = (x, y, t) => 2 * Math.sin(0.9 * x + t) * Math.cos(0.7 * y) ;
const cubeAt = (i, side) => [(i % side) - side / 2, (Math.floor(i / side) % side) - side / 2, Math.floor(i / side / side) - 2];
// --- frame loop ---------------------------------------------------------------
if (q.get('show')) { // for a real Chromebook, where developer tools are often switched off
  const say = document.createElement('p'); say.style.font = '700 22px sans-serif'; document.body.append(say);
  setInterval(() => { const g = window.__bench?.gap.splice(0) || []; if (g.length) say.textContent = `${scene} ${draw} ${n || ''}: ${Math.round(1000 * g.length / g.reduce((a, b) => a + b, 0))} frames a second, slowest ${Math.round(Math.max(...g))} ms`; }, 2000);
}
const run = (frame) => {
  const out = { js: [], gap: [] }; let last = 0; window.__bench = out;
  const tick = (now) => { if (last) out.gap.push(now - last); last = now; az += 0.012; const a = performance.now(); frame(now / 1000); out.js.push(performance.now() - a); requestAnimationFrame(tick); };
  requestAnimationFrame((now) => { window.__firstFrame = performance.now(); tick(now); });
};
const text = (ctx, s, x, y) => { ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.strokeText(s, x, y); ctx.fillStyle = '#202124'; ctx.fillText(s, x, y); };
const faces = () => { const y = Math.cos(az) > 0 ? 0 : 1, x = Math.sin(az) > 0 ? 0 : 1; return [[[0,0,1],[1,0,1],[1,1,1],[0,1,1]], [[0,y,0],[1,y,0],[1,y,1],[0,y,1]], [[x,0,0],[x,1,0],[x,1,1],[x,0,1]]]; }; // the three seen
const quadsFor = (t) => {
  const list = [];
  if (scene === 'surface') {
    const m = n || 40, st = 10 / m, z = [];
    for (let i = 0; i <= m; i++) { z[i] = []; for (let j = 0; j <= m; j++) z[i][j] = proj([-5 + i * st, -5 + j * st, f(-5 + i * st, -5 + j * st, t)]); }
    for (let i = 0; i < m; i++) for (let j = 0; j < m; j++) { const p = [z[i][j], z[i + 1][j], z[i + 1][j + 1], z[i][j + 1]]; list.push({ p, d: p[0][2] + p[2][2], c: `hsl(${210 + (p[0][1] - H / 2) / 4 | 0} 70% 55%)` }); }
  } else {
    const side = Math.ceil(Math.cbrt(n)) * 1.5 | 0, seen = faces();
    for (let i = 0; i < n; i++) { const o = cubeAt(i, side), k = 6 / side; seen.forEach((face, s) => { const p = face.map((v) => proj([(o[0] + v[0] * .92) * k, (o[1] + v[1] * .92) * k, (o[2] + v[2] * .92) * k])); list.push({ p, d: p[0][2] + p[2][2], c: COL[s] }); }); }
  }
  return list.sort((a, b) => b.d - a.d);
};
if (draw === 'canvas') {
  const c = document.createElement('canvas'); c.width = W; c.height = H; stage.append(c); const g = c.getContext('2d'); g.font = '700 15px sans-serif';
  const line = (l, w, s) => { const a = proj(l[0]), b = proj(l[1]); g.strokeStyle = s; g.lineWidth = w; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); };
  const poly = (p) => { g.beginPath(); p.forEach((v, i) => (i ? g.lineTo(v[0], v[1]) : g.moveTo(v[0], v[1]))); g.closePath(); };
  run((t) => {
    g.clearRect(0, 0, W, H);
    if (scene === 'planes') { planes.forEach((pl, i) => { g.globalAlpha = .28; g.fillStyle = COL[i]; poly(pl.quad.map(proj)); g.fill(); g.globalAlpha = .7; pl.lines.forEach((l) => line(l, 1, COL[i])); g.globalAlpha = 1; }); }
    else quadsFor(t).forEach((k) => { g.fillStyle = k.c; poly(k.p); g.fill(); g.strokeStyle = '#fff6'; g.lineWidth = 1; g.stroke(); });
    axes.forEach((l) => line(l, 2, '#444')); labels.forEach(([s, p]) => { const v = proj(p); text(g, s, v[0], v[1]); });
  });
} else if (draw === 'svg') {
  const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', `0 0 ${W} ${H}`); stage.append(s);
  const add = (tag, at) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); s.append(e); return e; };
  const setL = (e, l) => { const a = proj(l[0]), b = proj(l[1]); e.setAttribute('x1', a[0]); e.setAttribute('y1', a[1]); e.setAttribute('x2', b[0]); e.setAttribute('y2', b[1]); };
  const pts = (p) => p.map((v) => `${v[0].toFixed(1)},${v[1].toFixed(1)}`).join(' ');
  let frame;
  if (scene === 'planes') {
    const pl = planes.map((p, i) => ({ q: p.quad, e: add('polygon', { fill: COL[i], 'fill-opacity': .28 }), l: p.lines.map((l) => [l, add('line', { stroke: COL[i], 'stroke-opacity': .7 })]) }));
    frame = () => pl.forEach((p) => { p.e.setAttribute('points', pts(p.q.map(proj))); p.l.forEach(([l, e]) => setL(e, l)); });
  } else {
    const pool = quadsFor(0).map(() => add('polygon', { stroke: '#fff6' }));
    frame = (t) => quadsFor(t).forEach((k, i) => { pool[i].setAttribute('points', pts(k.p)); pool[i].setAttribute('fill', k.c); });
  }
  const ax = axes.map((l) => [l, add('line', { stroke: '#444', 'stroke-width': 2 })]);
  const lb = labels.map(([t, p]) => { const e = add('text', { 'font-weight': 700, 'font-size': 15, stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke' }); e.textContent = t; return [p, e]; });
  run((t) => { frame(t); ax.forEach(([l, e]) => setL(e, l)); lb.forEach(([p, e]) => { const v = proj(p); e.setAttribute('x', v[0]); e.setAttribute('y', v[1]); }); });
} else {
  const { start } = await import('./benchThree.js'); start({ scene, n, stage, W, H, S, COL, planes, axes, labels, f, cubeAt, run, proj, msaa: q.get('msaa') !== '0', getCam: () => [az, el] });
}
