// The Balance That Breaks. PROTOTYPE ONLY.
// The page holds the equation (it is the question) and the student's own moves.
// It never holds the value of x: the beam is level when both pans were treated
// alike, and tips when they were not. Checking is in server-mock.js.
import { grade } from './server-mock.js';

const LEVELS = [
  { id: 'bal-1', tab: '1 Two steps', L: { x: 3, c: 5 }, R: { x: 0, c: 20 } },
  { id: 'bal-2', tab: '2 x on both pans', L: { x: 5, c: -3 }, R: { x: 2, c: 9 } },
  { id: 'bal-3', tab: '3 Balloons', L: { x: -2, c: 4 }, R: { x: 0, c: 10 } },
];
const FUSE = 6000;
const OPS = [['add', '+'], ['sub', '−'], ['mul', '×'], ['div', '÷']];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (id) => document.getElementById(id);
const cv = $('cv'), ctx = cv.getContext('2d');
const S = {
  level: 0, L: null, R: null, moves: [], history: [], breaks: 0, done: {},
  chip: { op: 'sub', n: 5, unit: 'one' }, pending: null, crash: null, pop: 0, W: 0, H: 0,
};
let dirty = true;

function applyMove(side, m) { // the same rule the server uses, for drawing the student's own work
  const s = { ...side };
  if (m.op === 'add' || m.op === 'sub') { const k = m.op === 'add' ? m.n : -m.n; if (m.unit === 'x') s.x += k; else s.c += k; }
  else if (m.op === 'mul') { s.x *= m.n; s.c *= m.n; }
  else { if (s.x % m.n || s.c % m.n) return null; s.x /= m.n; s.c /= m.n; }
  return s;
}
const neg = (v) => (v < 0 ? '−' + -v : String(v));
function sideText(s) {
  let t = '';
  if (s.x !== 0) t = (s.x === 1 ? '' : s.x === -1 ? '−' : neg(s.x)) + 'x';
  if (s.c !== 0 || t === '') t += t === '' ? neg(s.c) : (s.c < 0 ? ' − ' : ' + ') + Math.abs(s.c);
  return t;
}
function chipText(c = S.chip) {
  const n = c.n < 0 ? `(−${-c.n})` : c.n;
  if (c.op === 'add') return `add ${n}${c.unit === 'x' ? 'x' : ''}`;
  if (c.op === 'sub') return `subtract ${n}${c.unit === 'x' ? 'x' : ''}`;
  return c.op === 'mul' ? `multiply by ${n}` : `divide by ${n}`;
}
const sameChip = (a, b) => a.op === b.op && a.n === b.n && (a.op === 'mul' || a.op === 'div' || a.unit === b.unit);
function say(kind, text) { const el = $('say'); el.className = 'say' + (kind ? ' ' + kind : ''); el.textContent = text; }

function load(i) {
  S.level = i; const L = LEVELS[i];
  S.L = { ...L.L }; S.R = { ...L.R }; S.moves = []; S.history = []; S.breaks = 0; S.pending = null; S.crash = null;
  S.chip = i === 0 ? { op: 'sub', n: 5, unit: 'one' } : i === 1 ? { op: 'sub', n: 2, unit: 'x' } : { op: 'sub', n: 4, unit: 'one' };
  say('', 'Choose what to do, then put it on a pan. The other pan must get the same.');
  render(); dirty = true;
}
function put(side) {
  if (S.crash) return;
  const chip = { ...S.chip };
  if (!S.pending) {
    if (chip.op === 'div' && (!applyMove(S.L, chip) || !applyMove(S.R, chip))) {
      say('', `Dividing by ${neg(chip.n)} would cut some weights into pieces. That is legal, but this prototype keeps whole numbers. Try another move first.`); return;
    }
    S.pending = { side, chip, t0: performance.now() };
    say('', `You chose to ${chipText(chip)} on the ${side === 'L' ? 'left' : 'right'} pan only. The scale is tipping. Do the same to the ${side === 'L' ? 'right' : 'left'} pan.`);
    render(); dirty = true; return;
  }
  if (side === S.pending.side) return breakScale(`You changed the ${side === 'L' ? 'left' : 'right'} pan twice and the other pan not at all.`);
  if (!sameChip(chip, S.pending.chip)) return breakScale(`One pan got "${chipText(S.pending.chip)}" and the other got "${chipText(chip)}". Different changes, so the two sides are no longer equal.`);
  S.history.push({ L: S.L, R: S.R, moves: S.moves.slice() });
  S.L = applyMove(S.L, chip); S.R = applyMove(S.R, chip); S.moves.push(chip); S.pending = null; S.pop = performance.now();
  say('', `Both pans: ${chipText(chip)}. Still level. Now ${sideText(S.L)} = ${sideText(S.R)}.`);
  render(); dirty = true;
}
function breakScale(why) {
  S.breaks++; S.crash = { t0: performance.now(), dir: S.pending && S.pending.side === 'R' ? 1 : -1 };
  S.pending = null;
  say('bad', `The scale broke. ${why} Your last step was taken back.`);
  render(); dirty = true;
}
function undo() {
  if (S.pending) { S.pending = null; say('', 'Taken off the pan.'); render(); dirty = true; return; }
  const h = S.history.pop(); if (!h) return;
  S.L = h.L; S.R = h.R; S.moves = h.moves; render(); dirty = true;
}
function setChip(patch) {
  Object.assign(S.chip, patch);
  const c = S.chip;
  if (c.op === 'add' || c.op === 'sub') { if (c.n < 1) c.n = 1; } else if (c.n === 0) c.n = patch.n === 0 && patch.dir < 0 ? -1 : 1;
  c.n = Math.max(c.op === 'mul' || c.op === 'div' ? -12 : 1, Math.min(12, c.n));
  delete c.dir; render(); dirty = true;
}
function stepN(d) { let n = S.chip.n + d; if (n === 0 && (S.chip.op === 'mul' || S.chip.op === 'div')) n += d; setChip({ n }); }

function render() {
  $('tabs').innerHTML = '';
  LEVELS.forEach((g, i) => {
    const b = document.createElement('button'); b.textContent = g.tab; b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', i === S.level);
    if (S.done[g.id]) b.classList.add('done'); b.onclick = () => load(i); $('tabs').append(b);
  });
  $('kicker').textContent = `Equation ${S.level + 1} of ${LEVELS.length} · scale broken ${S.breaks} time${S.breaks === 1 ? '' : 's'}`;
  $('equation').textContent = `${sideText(S.L)} = ${sideText(S.R)}`;
  const keep = document.activeElement ? document.activeElement.dataset.k : null;
  $('ops').innerHTML = OPS.map(([op, sym]) => `<button data-k="op-${op}" data-op="${op}" aria-pressed="${S.chip.op === op}" aria-label="${{ add: 'add', sub: 'subtract', mul: 'multiply', div: 'divide' }[op]}">${sym}</button>`).join(' ');
  $('ops').querySelectorAll('button').forEach((b) => (b.onclick = () => setChip({ op: b.dataset.op })));
  $('nval').textContent = neg(S.chip.n);
  const md = S.chip.op === 'mul' || S.chip.op === 'div';
  $('unit').innerHTML = md ? '<span class="small">the whole pan</span>'
    : `<button data-k="u1" aria-pressed="${S.chip.unit === 'one'}">ones</button> <button data-k="ux" aria-pressed="${S.chip.unit === 'x'}">x's</button>`;
  if (!md) { const [a, b] = $('unit').querySelectorAll('button'); a.onclick = () => setChip({ unit: 'one' }); b.onclick = () => setChip({ unit: 'x' }); }
  $('chipname').textContent = chipText();
  $('putL').classList.toggle('alt', !!S.pending && S.pending.side === 'L');
  $('putR').classList.toggle('alt', !!S.pending && S.pending.side === 'R');
  $('log').innerHTML = S.moves.map((m) => `<li>${chipText(m)} on both pans</li>`).join('');
  $('undo').disabled = !S.history.length && !S.pending;
  if (keep) { const el = document.querySelector(`[data-k="${keep}"]`); if (el) el.focus(); }
}

async function check() {
  if (S.pending) { say('', 'Finish the step first: the other pan is waiting.'); return; }
  $('check').disabled = true; say('', 'Checking…');
  const res = await grade({ level: LEVELS[S.level].id, moves: S.moves });
  $('check').disabled = false; say(res.ok ? 'good' : 'bad', res.why + (res.ok && S.breaks ? ` The scale broke ${S.breaks} time${S.breaks === 1 ? '' : 's'} on the way.` : ''));
  if (res.ok) { S.done[LEVELS[S.level].id] = true; render(); }
}

// ---------- drawing ----------
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  S.W = cv.clientWidth; S.H = cv.clientHeight; cv.width = Math.round(S.W * dpr); cv.height = Math.round(S.H * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); dirty = true;
}
// Break a count into drawable pieces: blocks of ten, then singles.
function pieces(side) {
  const out = [];
  const push = (kind, n) => { let a = Math.abs(n); while (a >= 10) { out.push({ kind, ten: true }); a -= 10; } while (a > 0) { out.push({ kind }); a--; } };
  push(side.x >= 0 ? 'x' : 'nx', side.x); push(side.c >= 0 ? 'one' : 'none', side.c);
  return out;
}
function drawPan(cx, cy, side, label, fall, now) {
  const w = Math.min(280, S.W * 0.3);
  // strings and pan
  ctx.strokeStyle = '#5b6781'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(cx, cy - 120); ctx.lineTo(cx - w / 2, cy); ctx.moveTo(cx, cy - 120); ctx.lineTo(cx + w / 2, cy); ctx.stroke();
  ctx.fillStyle = '#39445c'; ctx.beginPath(); ctx.roundRect(cx - w / 2 - 8, cy, w + 16, 12, 6); ctx.fill();
  const items = pieces(side);
  const heavy = items.filter((i) => i.kind === 'x' || i.kind === 'one');
  const light = items.filter((i) => i.kind === 'nx' || i.kind === 'none');
  const lay = (arr, up) => {
    let x = cx - w / 2 + 6, row = 0;
    arr.forEach((it, idx) => {
      const iw = it.kind === 'x' || it.kind === 'nx' ? 40 : it.ten ? 52 : 24;
      if (x + iw > cx + w / 2 - 4) { x = cx - w / 2 + 6; row++; }
      let px = x, py = up ? cy - 70 - row * 46 : cy - 4 - row * 40;
      if (fall) { const t = fall.t, k = (idx % 5) - 2; px += fall.dir * (220 * t * t) + k * 30 * t; py += up ? -260 * t : 520 * t * t - 60 * t; }
      drawItem(px, py, it, up, cy, now, idx);
      x += iw + 5;
    });
  };
  lay(heavy, false); lay(light, true);
  ctx.fillStyle = '#4a5672'; ctx.font = '600 13px system-ui'; ctx.textAlign = 'center'; ctx.fillText(label, cx, cy + 32); ctx.textAlign = 'start';
}
function drawItem(x, y, it, up, panY, now, idx) {
  ctx.font = '700 14px system-ui'; ctx.textAlign = 'center';
  if (it.kind === 'one') {
    const w = it.ten ? 52 : 24;
    ctx.fillStyle = '#d98200'; ctx.beginPath(); ctx.roundRect(x, y - 24, w, 24, 4); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillText(it.ten ? '10' : '1', x + w / 2, y - 7);
  } else if (it.kind === 'x') {
    ctx.fillStyle = '#0072b2'; ctx.beginPath(); ctx.moveTo(x + 6, y); ctx.lineTo(x + 34, y); ctx.quadraticCurveTo(x + 44, y - 24, x + 26, y - 34); ctx.lineTo(x + 14, y - 34); ctx.quadraticCurveTo(x - 4, y - 24, x + 6, y); ctx.fill();
    ctx.fillRect(x + 13, y - 39, 14, 5);
    ctx.fillStyle = '#fff'; ctx.font = 'italic 700 17px Georgia, serif'; ctx.fillText('x', x + 20, y - 11);
  } else {
    // a balloon: it pulls up, so it takes weight away
    const big = it.kind === 'nx'; const r = big ? 19 : it.ten ? 17 : 12;
    const bob = reduceMotion ? 0 : Math.sin(now / 500 + idx) * 2;
    const bx = x + r, by = y - r + bob;
    ctx.strokeStyle = '#8a93a8'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(bx, by + r); ctx.lineTo(bx, Math.max(by + r, panY)); ctx.stroke();
    ctx.fillStyle = big ? '#7fbfe6' : '#f0b6c8'; ctx.strokeStyle = big ? '#0072b2' : '#b0308a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(bx, by, r, r * 1.15, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#14213d'; ctx.font = big ? 'italic 700 14px Georgia, serif' : '700 12px system-ui';
    ctx.fillText(big ? '−x' : it.ten ? '−10' : '−1', bx, by + 4);
  }
  ctx.textAlign = 'start';
}
function draw(now) {
  const { W, H } = S;
  ctx.clearRect(0, 0, W, H);
  const px = W / 2, py = Math.max(150, H * 0.24), arm = Math.min(250, W * 0.27);
  let ang = 0, shakeX = 0, fall = null, fuseLeft = null;
  if (S.pending) {
    const c = S.pending.chip; const el = now - S.pending.t0;
    const timer = !$('notimer').checked;
    const u = timer ? Math.min(1, el / FUSE) : 0.35;
    const lighter = c.op === 'sub' || c.op === 'div';
    const dir = (S.pending.side === 'L' ? -1 : 1) * (lighter ? -1 : 1); // + means the right end goes down
    ang = dir * (0.06 + 0.2 * u) + (reduceMotion ? 0 : Math.sin(now / 90) * 0.012 * (1 + 3 * u));
    if (timer) { fuseLeft = 1 - u; if (u >= 1) { breakScale('You waited too long with only one pan changed.'); } }
  }
  if (S.crash) {
    const t = Math.min(1, (now - S.crash.t0) / 1100);
    ang = S.crash.dir * Math.min(0.62, 0.3 + t * 1.2); fall = { t, dir: S.crash.dir };
    shakeX = reduceMotion ? 0 : Math.sin(now / 22) * 8 * (1 - t);
    if (t >= 1) { S.crash = null; fall = null; ang = 0; }
  }
  ctx.save(); ctx.translate(shakeX, 0);
  // stand
  ctx.fillStyle = '#39445c'; ctx.beginPath(); ctx.roundRect(px - 9, py, 18, H - py - 96, 4); ctx.fill();
  ctx.beginPath(); ctx.roundRect(px - 120, H - 100, 240, 16, 8); ctx.fill();
  // beam
  const ex = Math.cos(ang) * arm, ey = Math.sin(ang) * arm;
  ctx.strokeStyle = '#14213d'; ctx.lineWidth = 10; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(px - ex, py - ey); ctx.lineTo(px + ex, py + ey); ctx.stroke();
  ctx.fillStyle = S.crash ? '#b3261e' : S.pending ? '#c99700' : '#0a7d4f';
  ctx.beginPath(); ctx.arc(px, py, 15, 0, 7); ctx.fill();
  if (fuseLeft !== null) {
    ctx.strokeStyle = '#b3261e'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(px, py, 26, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * fuseLeft); ctx.stroke();
  }
  const pop = reduceMotion ? 0 : Math.max(0, 1 - (now - S.pop) / 250) * 8;
  drawPan(px - ex, py - ey + 120 - pop, S.L, 'left pan', fall, now);
  drawPan(px + ex, py + ey + 120 - pop, S.R, 'right pan', fall, now);
  // the chip waiting on one pan
  if (S.pending) {
    const s = S.pending.side === 'L' ? -1 : 1;
    const cx = px + s * ex, cy = py + s * ey - 26;
    const text = chipText(S.pending.chip);
    ctx.font = '700 15px system-ui'; const tw = ctx.measureText(text).width + 20;
    ctx.fillStyle = '#fff8dc'; ctx.strokeStyle = '#c99700'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(cx - tw / 2, cy - 14, tw, 28, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#14213d'; ctx.textAlign = 'center'; ctx.fillText(text, cx, cy + 5); ctx.textAlign = 'start';
  }
  ctx.restore();
  // the equation, large, under the scale
  ctx.font = '700 30px "Cambria Math", Georgia, serif'; ctx.fillStyle = '#14213d'; ctx.textAlign = 'center';
  ctx.fillText(`${sideText(S.L)}  =  ${sideText(S.R)}`, W / 2, H - 50); ctx.textAlign = 'start';
}

const bench = new URLSearchParams(location.search).has('bench');
const stats = { gaps: [], drawMs: 0, frames: 0, t0: 0 }; let lastT = 0;
function hasBalloons() { return S.L.x < 0 || S.L.c < 0 || S.R.x < 0 || S.R.c < 0; }
function frame(t) {
  const now = performance.now();
  if (S.pending || S.crash || now - S.pop < 300 || (hasBalloons() && !reduceMotion)) dirty = true;
  if (bench) {
    if (!stats.t0) { stats.t0 = t; load(2); S.L = { x: -7, c: 38 }; S.R = { x: 9, c: -27 }; }
    if (!S.pending && !S.crash) S.pending = { side: 'L', chip: { op: 'add', n: 3, unit: 'one' }, t0: now - 4500 };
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

cv.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase(); let used = true;
  if (k === '+' || k === '=') setChip({ op: 'add' }); else if (k === '-') setChip({ op: 'sub' });
  else if (k === '*') setChip({ op: 'mul' }); else if (k === '/') setChip({ op: 'div' });
  else if (k === 'arrowup') stepN(1); else if (k === 'arrowdown') stepN(-1);
  else if (k === 'x') { if (S.chip.op === 'add' || S.chip.op === 'sub') setChip({ unit: S.chip.unit === 'x' ? 'one' : 'x' }); }
  else if (k === 'l') put('L'); else if (k === 'r') put('R');
  else if (k === 'u' || k === 'backspace') undo(); else if (k === 'enter') check(); else used = false;
  if (used) e.preventDefault();
});
$('ndn').onclick = () => stepN(-1); $('nup').onclick = () => stepN(1);
$('putL').onclick = () => put('L'); $('putR').onclick = () => put('R');
$('check').onclick = check; $('undo').onclick = undo; $('reset').onclick = () => load(S.level);
$('notimer').checked = true; // research lane: no timer by default. Untick the box to try the timer. $('notimer').onchange = () => { dirty = true; };
new ResizeObserver(resize).observe(cv);
load(0); resize(); requestAnimationFrame(frame);
window.__balance = { S };
