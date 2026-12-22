// Plane Space: build systems of planes, then solve one by turning planes.
// PROTOTYPE ONLY. The page knows the picture and the words. Checking is in
// server-mock.js, which stands in for a cloud function.
import {
  V, makeCamera, cameraBasis, project, planeInBox, centroid, meetPoint, meetLine,
  buildPieces, orderBackToFront, pointInPoly2, rank, gcd, equationText,
} from '../shared/space3d.js';
import { grade } from './server-mock.js';

const R = 6;
const NAMES = ['A', 'B', 'C'];
const COLORS = ['#0072b2', '#d98200', '#b0308a'];
const FILLS = ['rgba(0,114,178,.40)', 'rgba(230,150,0,.42)', 'rgba(176,48,138,.38)'];
const VARS = ['x', 'y', 'z'];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

const STAGES = [
  { id: 'build-1', tab: '1 Point', kind: 'build', kicker: 'Build it · 1 of 4',
    text: 'These three planes never meet. Tilt them until all three meet in exactly one point.',
    start: [[0, 0, 1, -3], [0, 0, 1, 0], [0, 0, 1, 3]] },
  { id: 'build-2', tab: '2 Star', kind: 'build', kicker: 'Build it · 2 of 4', star: [2, 1, 3],
    text: 'Slide each plane until all three pass through the star at (2, 1, 3). Tilting is allowed too.',
    start: [[1, 1, 1, 0], [1, -1, 0, 0], [0, 1, 2, 0]] },
  { id: 'build-3', tab: '3 None', kind: 'build', kicker: 'Build it · 3 of 4',
    text: 'Make a system with no solution: no point on all three planes. The catch: no two planes may be parallel.',
    start: [[1, 0, 0, 2], [0, 1, 0, 1], [1, 1, 1, 4]] },
  { id: 'build-4', tab: '4 Line', kind: 'build', kicker: 'Build it · 4 of 4',
    text: 'Make three different planes that all share one line, like pages of an open book.',
    start: [[1, 0, 0, 2], [0, 1, 0, 1], [1, 1, 0, 6]] },
  { id: 'turn-1', tab: '5 Turn the planes', kind: 'turn', kicker: 'Solve it by turning',
    text: 'Add a multiple of one equation to another and its plane swings like a door. Turn planes until each is a flat wall: x = ?, y = ?, z = ?.',
    start: [[1, 1, 1, 6], [2, -1, 1, 3], [1, 2, -1, 2]] },
];

const DIRS = [];
for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) for (let c = -3; c <= 3; c++) {
  if ((a || b || c) && gcd(gcd(a, b), c) === 1) DIRS.push([a, b, c]);
}

const $ = (id) => document.getElementById(id);
const cv = $('cv');
const ctx = cv.getContext('2d');
const cam = makeCamera();
const HOME = { yaw: cam.yaw, pitch: cam.pitch };

const S = {
  stage: 0, planes: [], shown: [], sel: 0,
  target: 1, source: 0, k: 0, moves: [], history: [],
  done: {}, solvedPoint: null, W: 0, H: 0,
};
let dirty = true;
const stage = () => STAGES[S.stage];

// ---------- state ----------
function loadStage(i) {
  S.stage = i;
  S.planes = stage().start.map((p) => p.slice());
  S.shown = S.planes.map((p) => p.slice());
  S.sel = 0; S.target = 1; S.source = 0; S.k = 0; S.moves = []; S.history = []; S.solvedPoint = null;
  say('', stage().kind === 'turn'
    ? 'Choose a plane, choose its partner, turn the dial, lock it in. Press Check when each plane is a wall.'
    : 'Build it, then press Check. The checking happens on the server.');
  renderPanel(); dirty = true;
}
function previewRow() {
  const t = S.planes[S.target], s = S.planes[S.source];
  return t.map((v, j) => v + S.k * s[j]);
}
function goalPlanes() {
  if (stage().kind !== 'turn' || S.k === 0) return S.planes;
  return S.planes.map((p, i) => (i === S.target ? previewRow() : p));
}
function pushHistory() { S.history.push({ planes: S.planes.map((p) => p.slice()), moves: S.moves.slice() }); }
function undo() {
  if (S.k !== 0) { S.k = 0; renderPanel(); dirty = true; return; }
  const h = S.history.pop();
  if (!h) return;
  S.planes = h.planes; S.moves = h.moves; S.solvedPoint = null;
  renderPanel(); dirty = true;
}
function setCoef(i, j, delta) {
  const p = S.planes[i].slice();
  const lim = j === 3 ? 15 : 3;
  const v = Math.max(-lim, Math.min(lim, p[j] + delta));
  if (v === p[j]) return;
  p[j] = v;
  if (p[0] === 0 && p[1] === 0 && p[2] === 0) { say('bad', 'A plane needs at least one of x, y, z.'); return; }
  pushHistory(); S.planes[i] = p; S.sel = i; renderPanel(); dirty = true;
}
function lockIn() {
  if (S.k === 0 || S.target === S.source) return;
  pushHistory();
  S.moves.push({ type: 'add', target: S.target, source: S.source, k: S.k });
  S.planes[S.target] = previewRow(); S.k = 0;
  renderPanel(); dirty = true;
}
function rescale(type, k) {
  if (S.k !== 0) return;
  pushHistory();
  S.moves.push({ type, target: S.target, k });
  S.planes[S.target] = S.planes[S.target].map((v) => (type === 'times' ? v * k : v / k));
  S.shown[S.target] = S.planes[S.target].slice(); // the plane does not move at all
  flash = { i: S.target, t: performance.now() };
  say('', `Equation ${NAMES[S.target]} changed, but look: its plane did not move. Same plane, new name.`);
  renderPanel(); dirty = true;
}
let flash = null;

// ---------- words ----------
function describe(pl) {
  const out = [];
  const par = (p, q) => rank([p.slice(0, 3), q.slice(0, 3)]) < 2;
  const same = (p, q) => rank([p, q]) < 2;
  [[0, 1], [0, 2], [1, 2]].forEach(([i, j]) => {
    const w = same(pl[i], pl[j]) ? 'are the same plane' : par(pl[i], pl[j]) ? 'are parallel: they never meet' : 'meet in a line';
    out.push(`${NAMES[i]} and ${NAMES[j]} ${w}.`);
  });
  const rN = rank(pl.map((p) => p.slice(0, 3))), rA = rank(pl);
  out.push(rN === 3 ? 'All three meet in one point.' : rA > rN ? 'No point is on all three.' : rN === 2 ? 'All three share a whole line.' : 'All three are the same plane.');
  return out;
}
function axisNote(p) {
  const zero = [0, 1, 2].filter((j) => p[j] === 0);
  if (zero.length === 2) { const j = [0, 1, 2].find((q) => p[q] !== 0); return `A flat wall: only ${VARS[j]} is left.`; }
  if (zero.length === 1) return `No ${VARS[zero[0]]}: this plane runs parallel to the ${VARS[zero[0]]}-axis.`;
  return '';
}
function say(kind, text) { const el = $('say'); el.className = 'say' + (kind ? ' ' + kind : ''); el.textContent = text; }
function eqHTML(p, base) {
  // Show vanished terms struck through when a move has just removed them.
  let s = equationText(p);
  if (base) {
    const gone = [0, 1, 2].filter((j) => base[j] !== 0 && p[j] === 0).map((j) => VARS[j]);
    if (gone.length) s += ` <span class="gone">${gone.join(' ')}</span>`;
  }
  return s;
}

// ---------- panel ----------
function renderPanel() {
  const st = stage();
  $('tabs').innerHTML = '';
  STAGES.forEach((g, i) => {
    const b = document.createElement('button');
    b.textContent = g.tab; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', i === S.stage);
    if (S.done[g.id]) b.classList.add('done');
    b.onclick = () => loadStage(i);
    $('tabs').append(b);
  });
  $('taskKicker').textContent = st.kicker; $('taskText').textContent = st.text;
  const cards = $('cards'); cards.innerHTML = '';
  const turn = st.kind === 'turn';
  S.planes.forEach((p, i) => {
    const d = document.createElement('div');
    const isSel = turn ? i === S.target : i === S.sel;
    d.className = 'eq' + (isSel ? ' sel' : ''); d.dataset.p = i;
    const prev = turn && i === S.target && S.k !== 0 ? previewRow() : null;
    const note = axisNote(prev || p);
    d.innerHTML = `<div class="top">
        <button class="name" aria-label="Choose plane ${NAMES[i]}" aria-pressed="${isSel}">${NAMES[i]}</button>
        <span class="text">${prev ? eqHTML(prev, p) : equationText(p)}${prev ? ` <span class="ghost">was ${equationText(p)}</span>` : ''}</span>
      </div>
      ${note ? `<div class="note hit">${note}</div>` : ''}`;
    d.querySelector('.name').onclick = () => { if (turn) pickTarget(i); else { S.sel = i; renderPanel(); dirty = true; } };
    if (!turn && isSel) {
      const g = document.createElement('div'); g.className = 'steppers';
      ['x', 'y', 'z', '='].forEach((lab, j) => {
        const s = document.createElement('div'); s.className = 'stp';
        const what = j === 3 ? `right side of ${NAMES[i]}` : `${lab} number of ${NAMES[i]}`;
        s.innerHTML = `<button class="sq" aria-label="${what} down">−</button><span>${lab} <b>${p[j] < 0 ? '−' + -p[j] : p[j]}</b></span><button class="sq" aria-label="${what} up">+</button>`;
        const [m, pl] = s.querySelectorAll('button');
        m.onclick = () => { setCoef(i, j, -1); refocus(i, j, 0); };
        pl.onclick = () => { setCoef(i, j, 1); refocus(i, j, 1); };
        g.append(s);
      });
      d.append(g);
    }
    cards.append(d);
  });
  renderTurnBox();
  $('see').innerHTML = describe(goalPlanes()).slice(turn ? 3 : 0).map((t) => `<li>${t}</li>`).join('');
  const log = $('log'); log.hidden = !turn || !S.moves.length;
  log.innerHTML = S.moves.map((m) => `<li>${moveText(m)}</li>`).join('');
  log.scrollTop = log.scrollHeight;
  $('undo').disabled = !S.history.length && S.k === 0;
  $('keys').innerHTML = turn
    ? '<kbd>←</kbd><kbd>→</kbd><kbd>↑</kbd><kbd>↓</kbd> turn the view · <kbd>A</kbd><kbd>B</kbd><kbd>C</kbd> plane · <kbd>Shift</kbd>+letter partner · <kbd>[</kbd><kbd>]</kbd> dial · <kbd>Enter</kbd> lock · <kbd>U</kbd> undo'
    : '<kbd>←</kbd><kbd>→</kbd><kbd>↑</kbd><kbd>↓</kbd> turn the view · <kbd>A</kbd><kbd>B</kbd><kbd>C</kbd> plane · <kbd>[</kbd><kbd>]</kbd> slide · <kbd>X</kbd><kbd>Y</kbd><kbd>Z</kbd> tilt (<kbd>Shift</kbd> back) · drag: plane slides, knob tilts';
}
function refocus(i, j, which) {
  const el = document.querySelectorAll(`.eq[data-p="${i}"] .stp`)[j];
  if (el) el.querySelectorAll('button')[which].focus();
}
function moveText(m) {
  const t = NAMES[m.target];
  if (m.type === 'add') return `${t} → ${t} ${m.k < 0 ? '−' : '+'} ${Math.abs(m.k) === 1 ? '' : Math.abs(m.k) + '·'}${NAMES[m.source]}`;
  return m.type === 'times' ? `${t} → ${m.k < 0 ? '(−' + -m.k + ')' : m.k}·${t}` : `${t} → ${t} ÷ ${m.k < 0 ? '(−' + -m.k + ')' : m.k}`;
}
function pickTarget(i) { if (S.k) S.k = 0; S.target = i; if (S.source === i) S.source = (i + 1) % 3; renderPanel(); dirty = true; }
function pickSource(i) { if (i === S.target) return; S.k = 0; S.source = i; renderPanel(); dirty = true; }
function setK(k) { S.k = Math.max(-6, Math.min(6, k)); renderPanel(); dirty = true; }
function renderTurnBox() {
  const box = $('turnBox');
  const turn = stage().kind === 'turn';
  box.hidden = !turn;
  if (!turn) return;
  const keepFocus = document.activeElement && document.activeElement.id === 'kdial';
  const t = NAMES[S.target], s = NAMES[S.source];
  const row = S.planes[S.target];
  const g0 = row.reduce(gcd, 0);
  const lead = row.slice(0, 3).find((v) => v !== 0) || 1;
  const div = (lead < 0 ? -1 : 1) * g0;
  const kTxt = S.k === 0 ? '0' : S.k < 0 ? `(−${-S.k})` : S.k;
  box.innerHTML = `
    <div class="row pick" role="group" aria-label="Partner plane: the hinge">
      <span>Swing <b style="color:${COLORS[S.target]}">${t}</b> on its line with</span>
      ${[0, 1, 2].filter((i) => i !== S.target).map((i) => `<button data-s="${i}" aria-pressed="${i === S.source}">${NAMES[i]}</button>`).join('')}
    </div>
    <div class="big">${t} → ${t} + ${kTxt}·${s}</div>
    <div class="row">
      <button class="sq" id="kdn" aria-label="Dial down">−</button>
      <input id="kdial" type="range" min="-6" max="6" step="1" value="${S.k}" aria-label="How many ${s} to add to ${t}" style="flex:1">
      <button class="sq" id="kup" aria-label="Dial up">+</button>
      <button class="act" id="lock" ${S.k === 0 ? 'disabled' : ''}>Lock it in</button>
    </div>
    <div class="row small">Rename ${t} (the plane will not move):
      <span class="pick"><button id="neg">× (−1)</button>
      <button id="dv" ${Math.abs(div) > 1 ? '' : 'disabled'}>÷ ${div < 0 ? '(−' + -div + ')' : div}</button>
      <button id="x2">× 2</button><button id="x3">× 3</button></span>
    </div>`;
  box.querySelectorAll('[data-s]').forEach((b) => (b.onclick = () => pickSource(+b.dataset.s)));
  $('kdial').oninput = (e) => setK(+e.target.value);
  $('kdn').onclick = () => setK(S.k - 1); $('kup').onclick = () => setK(S.k + 1);
  $('lock').onclick = lockIn;
  $('neg').onclick = () => rescale('times', -1);
  $('dv').onclick = () => rescale('divide', div);
  $('x2').onclick = () => rescale('times', 2); $('x3').onclick = () => rescale('times', 3);
  if (keepFocus) $('kdial').focus();
}

// ---------- check (goes to the "server") ----------
async function check() {
  const st = stage();
  $('check').disabled = true; say('', 'Checking…');
  const payload = st.kind === 'build'
    ? { kind: 'build', level: st.id, planes: S.planes }
    : { kind: 'turn', puzzle: st.id, moves: S.moves };
  const res = await grade(payload);
  $('check').disabled = false;
  say(res.ok ? 'good' : 'bad', res.why);
  if (res.ok) {
    S.done[st.id] = true;
    if (st.kind === 'turn') S.solvedPoint = meetPoint(...S.planes);
    renderPanel(); dirty = true;
  }
}

// ---------- drawing ----------
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = cv.clientWidth, h = cv.clientHeight;
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  S.W = w; S.H = h; cam.cx = w / 2; cam.cy = h / 2 + 4;
  cam.focal = (0.41 * Math.min(w, h) * cam.dist) / (R * 1.62);
  dirty = true;
}
let basis, lastPieces = [], knobAt = null, pivot = null;
const P = (p) => project(cam, basis, p);
function line3(a, b) { const p = P(a), q = P(b); ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke(); }
function path(poly) { ctx.beginPath(); poly.forEach((p, i) => { const q = P(p); if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.closePath(); }

function draw() {
  basis = cameraBasis(cam);
  const { W, H } = S;
  ctx.clearRect(0, 0, W, H);
  // box and axes
  ctx.lineWidth = 1; ctx.strokeStyle = '#cfd6e4';
  for (const a of [-R, R]) for (const b of [-R, R]) { line3([-R, a, b], [R, a, b]); line3([a, -R, b], [a, R, b]); line3([a, b, -R], [a, b, R]); }
  ctx.strokeStyle = '#5b6781'; ctx.fillStyle = '#39445c'; ctx.font = '600 13px system-ui';
  [[1, 0, 0], [0, 1, 0], [0, 0, 1]].forEach((e, i) => {
    ctx.lineWidth = 1.5; line3(V.mul(e, -R), V.mul(e, R + 0.9));
    const tip = P(V.mul(e, R + 1.5)); ctx.fillText(VARS[i], tip[0] - 4, tip[1] + 4);
    ctx.lineWidth = 1;
    const side1 = i === 2 ? [1, 0, 0] : [0, 0, 1];
    for (let t = -R; t <= R; t += 2) {
      if (t === 0) continue;
      const c = V.mul(e, t); line3(V.add(c, V.mul(side1, -0.18)), V.add(c, V.mul(side1, 0.18)));
      if (t === 2 || t === 4 || t === 6) { const q = P(V.add(c, V.mul(side1, -0.75))); ctx.font = '11px system-ui'; ctx.fillText(String(t), q[0] - 3, q[1] + 4); ctx.font = '600 13px system-ui'; }
    }
  });

  const planes = S.shown.filter(Boolean);
  const pieces = orderBackToFront(buildPieces(planes, R), planes, basis.pos);
  lastPieces = pieces.map((pc) => ({ owner: pc.owner, poly2: pc.poly.map(P) }));
  const turn = stage().kind === 'turn';
  const hot = turn ? S.target : S.sel;
  for (const pc of pieces) {
    path(pc.poly); ctx.fillStyle = FILLS[pc.owner]; ctx.fill();
  }
  // outlines, labels
  const polys = planes.map((pl) => planeInBox(pl, R));
  polys.forEach((poly, i) => {
    if (poly.length < 3) return;
    path(poly); ctx.strokeStyle = COLORS[i]; ctx.lineWidth = i === hot ? 3 : 1.5; ctx.stroke();
    if (flash && flash.i === i) {
      const age = (performance.now() - flash.t) / 700;
      if (age < 1) { ctx.strokeStyle = `rgba(201,151,0,${1 - age})`; ctx.lineWidth = 8; ctx.stroke(); dirty = true; } else flash = null;
    }
    const c = P(poly.reduce((m, p) => (p[2] > m[2] ? p : m), poly[0]));
    ctx.fillStyle = COLORS[i]; ctx.beginPath(); ctx.arc(c[0], c[1], 11, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = '700 13px system-ui'; ctx.fillText(NAMES[i], c[0] - 4.5, c[1] + 4.5);
  });
  // lines where two planes meet
  [[0, 1], [0, 2], [1, 2]].forEach(([i, j]) => {
    const seg = meetLine(planes[i], planes[j], R);
    if (!seg) return;
    const hinge = turn && ((i === S.target && j === S.source) || (j === S.target && i === S.source));
    ctx.strokeStyle = hinge ? '#c99700' : '#14213d'; ctx.lineWidth = hinge ? 5 : 2;
    ctx.setLineDash(hinge ? [] : [6, 4]); line3(seg[0], seg[1]); ctx.setLineDash([]);
  });
  // star
  if (stage().star) drawStar(P(stage().star));
  // the meeting point
  const mp = meetPoint(...planes);
  if (mp && mp.every((v) => Math.abs(v) <= R + 0.01)) {
    const q = P(mp);
    ctx.beginPath(); ctx.arc(q[0], q[1], 6.5, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#14213d'; ctx.stroke();
  }
  if (S.solvedPoint) drawSolved(S.solvedPoint);
  // handle on the chosen plane (build only)
  knobAt = null; pivot = null;
  if (!turn && polys[S.sel] && polys[S.sel].length >= 3) {
    pivot = centroid(polys[S.sel]);
    const n = V.norm(planes[S.sel]);
    const tip = V.add(pivot, V.mul(n, 2.6));
    ctx.strokeStyle = COLORS[S.sel]; ctx.lineWidth = 3; line3(pivot, tip);
    const q = P(tip); knobAt = q;
    ctx.beginPath(); ctx.arc(q[0], q[1], 9, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.stroke();
    const b = P(pivot); ctx.fillStyle = COLORS[S.sel]; ctx.fillRect(b[0] - 4, b[1] - 4, 8, 8);
  }
}
function drawStar(q) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) { const r = i % 2 ? 5 : 12, a = -Math.PI / 2 + (i * Math.PI) / 5; ctx.lineTo(q[0] + r * Math.cos(a), q[1] + r * Math.sin(a)); }
  ctx.closePath(); ctx.fillStyle = '#f2c200'; ctx.fill(); ctx.strokeStyle = '#7a5b00'; ctx.lineWidth = 1.5; ctx.stroke();
}
function drawSolved(p) {
  ctx.strokeStyle = '#0a7d4f'; ctx.lineWidth = 2; ctx.setLineDash([4, 4]);
  line3(p, [p[0], p[1], 0]); line3([p[0], p[1], 0], [p[0], 0, 0]); line3([p[0], p[1], 0], [0, p[1], 0]); line3(p, [0, 0, p[2]]);
  ctx.setLineDash([]);
  const q = P(p); const label = `(${p.map((v) => Math.round(v)).join(', ')})`;
  ctx.font = '700 15px system-ui'; const w = ctx.measureText(label).width;
  ctx.fillStyle = '#0a7d4f'; ctx.fillRect(q[0] + 12, q[1] - 24, w + 12, 22); ctx.fillStyle = '#fff'; ctx.fillText(label, q[0] + 18, q[1] - 8);
}

// ---------- animation loop: draws only when something changed ----------
const bench = new URLSearchParams(location.search).has('bench');
const stats = { frames: 0, drawMs: 0, t0: 0, gaps: [] };
let lastT = 0;
function frame(t) {
  const goal = goalPlanes();
  S.shown.forEach((sh, i) => {
    const g = goal[i]; let far = 0;
    for (let j = 0; j < 4; j++) far = Math.max(far, Math.abs(g[j] - sh[j]));
    if (far > 0.002) { S.shown[i] = reduceMotion ? g.slice() : sh.map((v, j) => v + (g[j] - v) * 0.22); dirty = true; }
    else if (far > 0) { S.shown[i] = g.slice(); dirty = true; }
  });
  if (bench) {
    if (!stats.t0) stats.t0 = t;
    cam.yaw += 0.012; S.k = Math.round(4 * Math.sin((t - stats.t0) / 600)); dirty = true;
    if (lastT) stats.gaps.push(t - lastT);
  }
  if (dirty) {
    dirty = false;
    const a = performance.now(); draw(); stats.drawMs += performance.now() - a; stats.frames++;
  }
  lastT = t;
  if (bench && t - stats.t0 > 6000) {
    const gaps = stats.gaps.slice().sort((x, y) => x - y);
    window.__bench = {
      fps: +(1000 / (gaps.reduce((x, y) => x + y, 0) / gaps.length)).toFixed(1),
      worstFrameMs: +gaps[gaps.length - 1].toFixed(1),
      p95FrameMs: +gaps[Math.floor(gaps.length * 0.95)].toFixed(1),
      drawMsAvg: +(stats.drawMs / stats.frames).toFixed(2), frames: stats.frames,
    };
    return;
  }
  requestAnimationFrame(frame);
}

// ---------- mouse ----------
let drag = null;
function hitPlane(x, y) {
  for (let i = lastPieces.length - 1; i >= 0; i--) if (pointInPoly2([x, y], lastPieces[i].poly2)) return lastPieces[i].owner;
  return -1;
}
const onSelected = (x, y) => lastPieces.some((pc) => pc.owner === S.sel && pointInPoly2([x, y], pc.poly2));
const pos = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
cv.addEventListener('pointerdown', (e) => {
  cv.setPointerCapture(e.pointerId); cv.focus();
  const [x, y] = pos(e);
  const build = stage().kind === 'build';
  let mode = 'orbit';
  const hit = hitPlane(x, y);
  if (build && knobAt && Math.hypot(x - knobAt[0], y - knobAt[1]) < 16) mode = 'tilt';
  else if (build && onSelected(x, y)) mode = 'slide'; // the chosen plane wins even when another is in front
  drag = { mode, x, y, moved: 0, hit, dAcc: S.planes[S.sel][3], dir: V.norm(S.planes[S.sel]), pivot, pushed: false };
});
cv.addEventListener('pointermove', (e) => {
  const [x, y] = pos(e);
  if (!drag) {
    const build = stage().kind === 'build';
    const overKnob = build && knobAt && Math.hypot(x - knobAt[0], y - knobAt[1]) < 16;
    cv.style.cursor = overKnob ? 'crosshair' : build && onSelected(x, y) ? 'move' : 'grab';
    return;
  }
  const dx = x - drag.x, dy = y - drag.y; drag.x = x; drag.y = y; drag.moved += Math.abs(dx) + Math.abs(dy);
  if (drag.mode === 'orbit') {
    cam.yaw -= dx * 0.008; cam.pitch = Math.max(-1.45, Math.min(1.45, cam.pitch + dy * 0.008)); dirty = true;
  } else if (drag.mode === 'slide' && drag.pivot) {
    const p = S.planes[S.sel], n = V.norm(p);
    const a = P(drag.pivot), b = P(V.add(drag.pivot, n));
    const sx = b[0] - a[0], sy = b[1] - a[1], sl = Math.hypot(sx, sy) || 1;
    drag.dAcc += (((dx * sx + dy * sy) / sl) / Math.max(sl, 6)) * V.len(p);
    const nd = Math.max(-15, Math.min(15, Math.round(drag.dAcc)));
    if (nd !== p[3]) { if (!drag.pushed) { pushHistory(); drag.pushed = true; } S.planes[S.sel] = [p[0], p[1], p[2], nd]; renderPanel(); dirty = true; }
  } else if (drag.mode === 'tilt' && drag.pivot) {
    drag.dir = V.norm(V.add(drag.dir, V.add(V.mul(basis.r, dx * 0.012), V.mul(basis.u, -dy * 0.012))));
    let best = null, bd = -2;
    for (const c of DIRS) { const d = V.dot(V.norm(c), drag.dir); if (d > bd) { bd = d; best = c; } }
    const p = S.planes[S.sel];
    if (best[0] !== p[0] || best[1] !== p[1] || best[2] !== p[2]) {
      if (!drag.pushed) { pushHistory(); drag.pushed = true; }
      const d = Math.max(-15, Math.min(15, Math.round(V.dot(best, drag.pivot))));
      S.planes[S.sel] = [best[0], best[1], best[2], d]; renderPanel(); dirty = true;
    }
  }
});
cv.addEventListener('pointerup', () => {
  if (drag && drag.moved < 4 && drag.hit >= 0) {
    if (stage().kind === 'turn') { if (drag.hit !== S.target) pickTarget(drag.hit); }
    else { S.sel = drag.hit; renderPanel(); dirty = true; }
  }
  drag = null;
});
cv.addEventListener('wheel', (e) => {
  if (stage().kind !== 'turn') return;
  e.preventDefault(); setK(S.k + (e.deltaY < 0 ? 1 : -1));
}, { passive: false });

// ---------- keyboard (the canvas is one stop; every action is also a button) ----------
cv.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase(); const turn = stage().kind === 'turn';
  let used = true;
  if (k === 'arrowleft') cam.yaw += 0.1; else if (k === 'arrowright') cam.yaw -= 0.1;
  else if (k === 'arrowup') cam.pitch = Math.min(1.45, cam.pitch + 0.08); else if (k === 'arrowdown') cam.pitch = Math.max(-1.45, cam.pitch - 0.08);
  else if ('abc'.includes(k) && k.length === 1) {
    const i = 'abc'.indexOf(k);
    if (!turn) { S.sel = i; renderPanel(); } else if (e.shiftKey) pickSource(i); else pickTarget(i);
  } else if (k === '[' || k === ']') { const d = k === ']' ? 1 : -1; if (turn) setK(S.k + d); else setCoef(S.sel, 3, d); }
  else if (!turn && 'xyz'.includes(k) && k.length === 1) setCoef(S.sel, 'xyz'.indexOf(k), e.shiftKey ? -1 : 1);
  else if (k === 'enter') { if (turn && S.k !== 0) lockIn(); else check(); }
  else if (k === 'u' || k === 'backspace') undo();
  else used = false;
  if (used) { e.preventDefault(); dirty = true; }
});

$('check').onclick = check;
$('undo').onclick = undo;
$('reset').onclick = () => loadStage(S.stage);
$('home').onclick = () => { cam.yaw = HOME.yaw; cam.pitch = HOME.pitch; dirty = true; };
new ResizeObserver(resize).observe(cv);
const want = new URLSearchParams(location.search).get('stage');
loadStage(want ? Math.max(0, STAGES.findIndex((s) => s.id === want)) : 0);
resize();
requestAnimationFrame(frame);
window.__planes = { S, cam, handles: () => ({ knob: knobAt, base: pivot ? P(pivot) : null }) };
