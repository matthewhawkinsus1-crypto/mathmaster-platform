// Gate Rider: build the cubic that passes every gate. PROTOTYPE ONLY.
// The page holds the facts (they are the question) and the student's own track.
// Checking is in server-mock.js, which stands in for a cloud function.
import { grade } from './server-mock.js';

const LEVELS = [
  { id: 'ride-1', tab: '1 Three factors', facts: [
    { t: 'factor', at: -4 }, { t: 'factor', at: 1 }, { t: 'factor', at: 3 }, { t: 'rem', at: 0, r: 12 }],
    start: { a2: 2, roots: [-2, 0, 2] } },
  { id: 'ride-2', tab: '2 Two remainders', facts: [
    { t: 'factor', at: -2 }, { t: 'factor', at: 3 }, { t: 'rem', at: 1, r: -12 }, { t: 'rem', at: -1, r: 8 }],
    start: { a2: 2, roots: [-3, 1, 4] } },
  { id: 'ride-3', tab: '3 Touch and turn', facts: [
    { t: 'touch', at: 2 }, { t: 'rem', at: -1, r: -9 }, { t: 'rem', at: 1, r: 1 }],
    start: { a2: 2, roots: [-3, 0, 4] } },
];
const XMIN = -7, XMAX = 7, YMIN = -30, YMAX = 30;
const PEG = ['#0072b2', '#d98200', '#b0308a'];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (id) => document.getElementById(id);
const cv = $('cv'), ctx = cv.getContext('2d');
const S = { level: 0, a2: 2, roots: [0, 0, 0], sel: 0, result: null, ride: null, done: {}, W: 0, H: 0 };
let dirty = true;

const binom = (c) => `(x ${c < 0 ? '+ ' + -c : '− ' + c})`;
const num = (v) => (v < 0 ? '−' + fmt(-v) : fmt(v));
function fmt(v) { return Number.isInteger(v) ? String(v) : Number.isInteger(v * 2) ? `${v * 2}/2` : v.toFixed(2); }
const p = (x) => (S.a2 / 2) * S.roots.reduce((m, r) => m * (x - r), 1);
const dp = (x) => { const [a, b, c] = S.roots; return (S.a2 / 2) * ((x - b) * (x - c) + (x - a) * (x - c) + (x - a) * (x - b)); };
function factText(f) {
  if (f.t === 'factor') return `${binom(f.at)} is a factor.`;
  if (f.t === 'touch') return `${binom(f.at)} is a factor twice: the track touches the ground at ${num(f.at)} and turns back.`;
  return `Dividing by ${f.at === 0 ? 'x' : binom(f.at)} leaves remainder ${num(f.r)}.`;
}
function polyText() {
  const a = S.a2 / 2;
  const lead = a === 1 ? '' : a === -1 ? '−' : Number.isInteger(a) ? num(a) : (a < 0 ? '−' : '') + (Math.abs(S.a2) === 1 ? '½' : `${Math.abs(S.a2)}/2·`);
  const sorted = S.roots.slice().sort((x, y) => x - y);
  const fac = [...new Set(sorted)].map((r) => { const n = sorted.filter((q) => q === r).length; return (r === 0 ? 'x' : binom(r)) + (n === 2 ? '²' : n === 3 ? '³' : ''); }).join('');
  // expanded form
  const [r1, r2, r3] = S.roots;
  const co = [a, -a * (r1 + r2 + r3), a * (r1 * r2 + r1 * r3 + r2 * r3), -a * r1 * r2 * r3];
  let ex = '';
  co.forEach((k, i) => {
    if (k === 0) return;
    const pw = ['x³', 'x²', 'x', ''][i];
    const mag = Math.abs(k) === 1 && pw ? '' : fmt(Math.abs(k));
    ex += (ex ? (k < 0 ? ' − ' : ' + ') : k < 0 ? '−' : '') + mag + pw;
  });
  return { fac: `p(x) = ${lead}${fac}`, ex: `= ${ex}` };
}

function load(i) {
  S.level = i; const L = LEVELS[i];
  S.a2 = L.start.a2; S.roots = L.start.roots.slice(); S.sel = 0; S.result = null; S.ride = null;
  say('', 'Each fact is a gate. A factor puts the track on the ground. A remainder says how high the track is at that x.');
  render(); dirty = true;
}
function say(kind, text) { const el = $('say'); el.className = 'say' + (kind ? ' ' + kind : ''); el.textContent = text; }
function change(fn) { fn(); S.result = null; S.ride = null; render(); dirty = true; }
const moveRoot = (i, d) => change(() => { S.sel = i; S.roots[i] = Math.max(-6, Math.min(6, S.roots[i] + d)); });
const stretch = (d) => change(() => { let v = S.a2 + d; if (v === 0) v += d; S.a2 = Math.max(-8, Math.min(8, v)); });

function render() {
  const L = LEVELS[S.level];
  $('tabs').innerHTML = '';
  LEVELS.forEach((g, i) => {
    const b = document.createElement('button'); b.textContent = g.tab; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', i === S.level);
    if (S.done[g.id]) b.classList.add('done'); b.onclick = () => load(i); $('tabs').append(b);
  });
  $('kicker').textContent = `Track ${S.level + 1} of ${LEVELS.length}`;
  $('facts').innerHTML = L.facts.map((f, i) => {
    const cls = S.result ? (S.result.missed.includes(i) ? 'miss' : 'hit') : '';
    const mark = S.result ? (S.result.missed.includes(i) ? '✗' : '✓') : '◯';
    return `<li class="${cls}"><span aria-hidden="true">${mark}</span><span>${factText(f)}</span><span class="now">p(${num(f.at)}) = ${num(p(f.at))}</span></li>`;
  }).join('');
  const t = polyText();
  $('poly').innerHTML = `${t.fac}<small>${t.ex}</small>`;
  const keep = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.k : null;
  const ctl = $('ctl'); ctl.innerHTML = '';
  S.roots.forEach((r, i) => {
    const d = document.createElement('div');
    d.innerHTML = `<label style="color:${PEG[i]};font-weight:700">Peg ${i + 1}</label><div class="stp"><button class="sq" data-k="r${i}m" aria-label="Peg ${i + 1} left">−</button><span><b>${num(r)}</b></span><button class="sq" data-k="r${i}p" aria-label="Peg ${i + 1} right">+</button></div>`;
    const [m, pl] = d.querySelectorAll('button'); m.onclick = () => moveRoot(i, -1); pl.onclick = () => moveRoot(i, 1); ctl.append(d);
  });
  const d = document.createElement('div');
  d.innerHTML = `<label>Stretch</label><div class="stp"><button class="sq" data-k="am" aria-label="Stretch down">−</button><span><b>${num(S.a2 / 2)}</b></span><button class="sq" data-k="ap" aria-label="Stretch up">+</button></div>`;
  const [m, pl] = d.querySelectorAll('button'); m.onclick = () => stretch(-1); pl.onclick = () => stretch(1); ctl.append(d);
  if (keep) { const el = ctl.querySelector(`[data-k="${keep}"]`); if (el) el.focus(); }
}

async function check() {
  $('check').disabled = true; say('', 'Checking…');
  const res = await grade({ level: LEVELS[S.level].id, a2: S.a2, roots: S.roots });
  $('check').disabled = false; S.result = res;
  if (res.ok) S.done[LEVELS[S.level].id] = true;
  const facts = LEVELS[S.level].facts;
  const stopAt = res.missed.length ? Math.min(...res.missed.map((i) => facts[i].at)) : null;
  S.ride = { t0: performance.now(), stopAt, msg: res };
  if (reduceMotion) { S.ride.t0 -= 99999; say(res.ok ? 'good' : 'bad', res.why); }
  else say('', 'The cart is rolling…');
  render(); dirty = true;
}

// ---------- drawing ----------
const M = { l: 44, r: 16, t: 14, b: 66 };
const sx = (x) => M.l + ((x - XMIN) / (XMAX - XMIN)) * (S.W - M.l - M.r);
const sy = (y) => M.t + ((YMAX - y) / (YMAX - YMIN)) * (S.H - M.t - M.b);
const ux = (px) => XMIN + ((px - M.l) / (S.W - M.l - M.r)) * (XMAX - XMIN);
const uy = (py) => YMAX - ((py - M.t) / (S.H - M.t - M.b)) * (YMAX - YMIN);
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  S.W = cv.clientWidth; S.H = cv.clientHeight; cv.width = Math.round(S.W * dpr); cv.height = Math.round(S.H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); dirty = true;
}
function draw(now) {
  const { W, H } = S; const L = LEVELS[S.level];
  ctx.clearRect(0, 0, W, H);
  // sky above the ground, earth below
  ctx.fillStyle = '#f3f8ff'; ctx.fillRect(M.l, M.t, W - M.l - M.r, sy(0) - M.t);
  ctx.fillStyle = '#f6efe4'; ctx.fillRect(M.l, sy(0), W - M.l - M.r, H - M.b - sy(0));
  ctx.lineWidth = 1; ctx.font = '12px system-ui'; ctx.fillStyle = '#4a5672';
  for (let x = XMIN; x <= XMAX; x++) {
    ctx.strokeStyle = '#dfe5f0'; ctx.beginPath(); ctx.moveTo(sx(x), M.t); ctx.lineTo(sx(x), H - M.b); ctx.stroke();
    ctx.fillText(num(x), sx(x) - (x < 0 ? 7 : 3), H - M.b + 30);
  }
  for (let y = YMIN; y <= YMAX; y += 5) {
    ctx.strokeStyle = y % 10 === 0 ? '#cfd6e4' : '#e8ecf4'; ctx.beginPath(); ctx.moveTo(M.l, sy(y)); ctx.lineTo(W - M.r, sy(y)); ctx.stroke();
    if (y % 10 === 0) ctx.fillText(num(y), 8, sy(y) + 4);
  }
  ctx.strokeStyle = '#5a4a2f'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(M.l, sy(0)); ctx.lineTo(W - M.r, sy(0)); ctx.stroke();

  // gates
  const ride = S.ride; const rideX = ride ? rideXAt(now) : null;
  L.facts.forEach((f, i) => {
    const gx = sx(f.at), gy = sy(f.t === 'rem' ? f.r : 0);
    const passed = ride && rideX >= f.at;
    const missed = S.result && S.result.missed.includes(i);
    const col = passed ? (missed ? '#b3261e' : '#0a7d4f') : '#c99700';
    ctx.lineWidth = 5; ctx.strokeStyle = col;
    if (f.t === 'rem') {
      ctx.beginPath(); ctx.ellipse(gx, gy, 11, 19, 0, 0, 7); ctx.stroke();
      ctx.fillStyle = col; ctx.font = '700 12px system-ui'; ctx.fillText(`(${num(f.at)}, ${num(f.r)})`, gx + 16, gy - 14);
    } else {
      ctx.beginPath(); ctx.arc(gx, gy, 15, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = col; ctx.font = '700 12px system-ui'; ctx.fillText(f.t === 'touch' ? 'touch' : 'ground', gx - 18, gy - 22);
    }
  });

  // the track
  ctx.save(); ctx.beginPath(); ctx.rect(M.l, M.t, W - M.l - M.r, H - M.t - M.b); ctx.clip();
  ctx.beginPath();
  for (let i = 0; i <= 280; i++) { const x = XMIN + ((XMAX - XMIN) * i) / 280; const y = Math.max(-200, Math.min(200, p(x))); if (i) ctx.lineTo(sx(x), sy(y)); else ctx.moveTo(sx(x), sy(y)); }
  ctx.strokeStyle = '#14213d'; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.stroke();
  ctx.strokeStyle = '#9fb3d9'; ctx.lineWidth = 2; ctx.stroke();
  // cart
  if (ride) {
    const x = rideX, yTrue = p(x), y = Math.max(YMIN + 3, Math.min(YMAX - 1, yTrue)), off = y !== yTrue;
    const ang = Math.atan2(-(dp(x)) * ((S.H - M.t - M.b) / (YMAX - YMIN)), (S.W - M.l - M.r) / (XMAX - XMIN));
    const shake = ride.stopAt !== null && x >= ride.stopAt ? Math.sin(now / 30) * 3 : 0;
    ctx.translate(sx(x) + shake, sy(y)); ctx.rotate(off ? 0 : ang); // off the picture: park the cart at the edge
    ctx.fillStyle = ride.stopAt !== null && x >= ride.stopAt ? '#b3261e' : '#1a4fd8';
    ctx.beginPath(); ctx.roundRect(-17, -22, 34, 15, 5); ctx.fill();
    ctx.fillStyle = '#14213d'; for (const wx of [-10, 10]) { ctx.beginPath(); ctx.arc(wx, -5, 5, 0, 7); ctx.fill(); }
  }
  ctx.restore();

  // pegs
  S.roots.forEach((r, i) => {
    const same = S.roots.slice(0, i).filter((q) => q === r).length;
    const x = sx(r), y = sy(0) + 12 + same * 15;
    ctx.beginPath(); ctx.moveTo(x, sy(0)); ctx.lineTo(x - 9, y + 9); ctx.lineTo(x + 9, y + 9); ctx.closePath();
    ctx.fillStyle = PEG[i]; ctx.fill();
    if (i === S.sel) { ctx.lineWidth = 3; ctx.strokeStyle = '#14213d'; ctx.stroke(); }
    ctx.fillStyle = '#fff'; ctx.font = '700 10px system-ui'; ctx.fillText(String(i + 1), x - 3, y + 7);
  });
}
function rideXAt(now) {
  const r = S.ride; const dur = 4200;
  const u = Math.min(1, (now - r.t0) / dur);
  const x = XMIN + (XMAX - XMIN) * u;
  if (r.stopAt !== null && x >= r.stopAt) { finishRide(now); return r.stopAt; }
  if (u >= 1) finishRide(now);
  return x;
}
function finishRide(now) {
  const r = S.ride; if (r.said) return; r.said = now;
  say(r.msg.ok ? 'good' : 'bad', r.msg.why);
}

const bench = new URLSearchParams(location.search).has('bench');
const stats = { gaps: [], drawMs: 0, frames: 0, t0: 0 }; let lastT = 0;
function frame(t) {
  const now = performance.now();
  if (S.ride && (!S.ride.said || now - S.ride.said < 900)) dirty = true;
  if (bench) {
    if (!stats.t0) { stats.t0 = t; S.ride = { t0: now, stopAt: null, msg: { ok: true, why: '' }, said: 1e15 }; }
    S.roots[0] = Math.round(-3 + 2 * Math.sin((t - stats.t0) / 500)); if ((now - S.ride.t0) > 4200) S.ride.t0 = now;
    dirty = true; if (lastT) stats.gaps.push(t - lastT);
  }
  if (dirty) { dirty = false; const a = performance.now(); draw(now); stats.drawMs += performance.now() - a; stats.frames++; }
  lastT = t;
  if (bench && t - stats.t0 > 6000) {
    const g = stats.gaps.slice().sort((x, y) => x - y);
    window.__bench = { fps: +(1000 / (g.reduce((x, y) => x + y, 0) / g.length)).toFixed(1), p95FrameMs: +g[Math.floor(g.length * 0.95)].toFixed(1), worstFrameMs: +g[g.length - 1].toFixed(1), drawMsAvg: +(stats.drawMs / stats.frames).toFixed(2), frames: stats.frames };
    return;
  }
  requestAnimationFrame(frame);
}

// ---------- mouse ----------
let drag = null;
const pos = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
function pegAt(x, y) {
  for (let i = 2; i >= 0; i--) {
    const same = S.roots.slice(0, i).filter((q) => q === S.roots[i]).length;
    if (Math.abs(x - sx(S.roots[i])) < 14 && y > sy(0) - 6 + same * 15 && y < sy(0) + 28 + same * 15) return i;
  }
  return -1;
}
cv.addEventListener('pointerdown', (e) => {
  cv.setPointerCapture(e.pointerId); cv.focus();
  const [x, y] = pos(e); const i = pegAt(x, y);
  if (i >= 0) { drag = { peg: i }; S.sel = i; dirty = true; render(); }
  else if (Math.abs(sy(p(ux(x))) - y) < 16) drag = { curve: true };
});
cv.addEventListener('pointermove', (e) => {
  const [x, y] = pos(e);
  if (!drag) { cv.style.cursor = pegAt(x, y) >= 0 ? 'ew-resize' : Math.abs(sy(p(ux(x))) - y) < 16 ? 'ns-resize' : 'default'; return; }
  if (drag.peg !== undefined) {
    const v = Math.max(-6, Math.min(6, Math.round(ux(x))));
    if (v !== S.roots[drag.peg]) change(() => { S.roots[drag.peg] = v; });
  } else {
    const q = S.roots.reduce((m, r) => m * (ux(x) - r), 1);
    if (Math.abs(q) < 0.8) return;
    let v = Math.round((uy(y) / q) * 2); if (v === 0) v = uy(y) / q < 0 ? -1 : 1;
    v = Math.max(-8, Math.min(8, v));
    if (v !== S.a2) change(() => { S.a2 = v; });
  }
});
cv.addEventListener('pointerup', () => { drag = null; });
cv.addEventListener('keydown', (e) => {
  const k = e.key; let used = true;
  if ('123'.includes(k) && k.length === 1) { S.sel = +k - 1; render(); dirty = true; }
  else if (k === 'ArrowLeft') moveRoot(S.sel, -1); else if (k === 'ArrowRight') moveRoot(S.sel, 1);
  else if (k === 'ArrowUp') stretch(1); else if (k === 'ArrowDown') stretch(-1);
  else if (k === 'Enter') check(); else used = false;
  if (used) e.preventDefault();
});
$('check').onclick = check; $('reset').onclick = () => load(S.level);
new ResizeObserver(resize).observe(cv);
load(0); resize(); requestAnimationFrame(frame);
window.__rider = { S };
