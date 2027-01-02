// What a count after two weeks, and weekly after it, costs in accuracy. Made-up classes; the product's own rule and scoring weights.
import { classifyMasteryStatus } from '../../functions/shared/masteryRule.mjs';
let seed = 7; const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
const gauss = () => Math.sqrt(-2 * Math.log(rnd() || 1e-9)) * Math.cos(2 * Math.PI * rnd());
const clip = (x, a, b) => Math.max(a, Math.min(b, x));
const pois = (m) => { const L = Math.exp(-m); let k = 0, p = 1; do { k++; p *= rnd(); } while (p > L); return k - 1; };
const r5 = (n) => Math.round(n / 5) * 5;
const good = (right, n) => { const e = Math.round(100 * right / n); return ['Secure', 'Mastered'].includes(classifyMasteryStatus({ estimate: e, eligibleEvents: n, effectiveWeight: n, independentSuccesses: right, dokRepresented: [2] })); };
const WEEKS = [1, 2, 3, 4, 6, 9];
const run = ({ size, perWeek, mean, taught = 2 }) => {
  const acc = Object.fromEntries(WEEKS.map((w) => [w, { shown: 0, n: 0, err: [], abs: [], q: [] }]));
  for (let world = 0; world < 6000; world += 1) {
    const kids = Array.from({ length: size }, () => ({ p: clip(mean + 0.17 * gauss(), 0.15, 0.98), n: 0, r: 0, busy: clip(1 + 0.4 * gauss(), 0.1, 2) }));
    const snap = {};
    for (let w = 1; w <= 9; w += 1) {
      // The standard is taught in its first two weeks and then only practised now and again.
      const rate = w <= taught ? perWeek : perWeek * 0.35;
      for (const k of kids) { const m = pois(rate * k.busy); for (let i = 0; i < m; i += 1) { k.n += 1; if (rnd() < k.p) k.r += 1; } }
      if (WEEKS.includes(w)) {
        const enough = kids.filter((k) => k.n >= 2); const yes = enough.filter((k) => good(k.r, k.n)).length;
        const D = r5(enough.length), N = r5(yes); const shown = enough.length >= 10 && N > 0 && N < D;
        // What the same students would read with plenty of work: are they at 70% or above?
        const truth = enough.length ? 100 * enough.filter((k) => k.p >= 0.695).length / enough.length : null;
        snap[w] = { shown, v: 100 * N / D, truth, q: enough.reduce((s, k) => s + k.n, 0) / (enough.length || 1) };
      }
    }
    for (const w of WEEKS) { const a = acc[w], s = snap[w]; a.n += 1; if (s.shown) { a.shown += 1; a.err.push(s.v - s.truth); a.abs.push(Math.abs(s.v - s.truth)); a.q.push(s.q); } }
  }
  return WEEKS.map((w) => { const a = acc[w]; a.abs.sort((x, y) => x - y); const m = (l) => l.reduce((s, x) => s + x, 0) / (l.length || 1); return { week: w, shown: Math.round(100 * a.shown / a.n) + '%', questions: m(a.q).toFixed(1), leans: m(a.err).toFixed(0), typical: (a.abs[Math.floor(a.abs.length / 2)] ?? 0).toFixed(0), '9 in 10 within': (a.abs[Math.floor(a.abs.length * 0.9)] ?? 0).toFixed(0) }; });
};
for (const c of [{ size: 25, perWeek: 3, mean: 0.72 }, { size: 25, perWeek: 1.5, mean: 0.72 }, { size: 25, perWeek: 5, mean: 0.72 }, { size: 15, perWeek: 3, mean: 0.72 }, { size: 32, perWeek: 3, mean: 0.72 }, { size: 25, perWeek: 3, mean: 0.6 }]) { console.log(JSON.stringify(c)); console.table(run(c)); }

// Two counts a week apart: how often does a shown figure move when only 1 to 4, or 5 to 9, students did any new work on it?
const moves = { '1-4': [0, 0], '5-9': [0, 0], '10+': [0, 0] };
for (let world = 0; world < 20000; world += 1) {
  const kids = Array.from({ length: 25 }, () => { const p = clip(0.72 + 0.17 * gauss(), 0.15, 0.98); const n = 2 + pois(4); let r = 0; for (let i = 0; i < n; i += 1) if (rnd() < p) r += 1; return { p, n, r }; });
  const fig = () => { const D = kids.length, N = kids.filter((k) => good(k.r, k.n)).length; return r5(N) / r5(D); };
  const before = fig(); const workers = 1 + Math.floor(rnd() * 20);
  for (let i = 0; i < workers; i += 1) { const k = kids[i]; for (let q = 0; q < 2; q += 1) { k.n += 1; if (rnd() < k.p) k.r += 1; } }
  const key = workers <= 4 ? '1-4' : workers <= 9 ? '5-9' : '10+'; moves[key][1] += 1; if (fig() !== before) moves[key][0] += 1;
}
console.log('a figure moved, by how many students worked:', Object.entries(moves).map(([k, [a, b]]) => `${k}: ${Math.round(100 * a / b)}%`).join('  '));
// The rule proposed: a figure is counted again only when at least 10 students have new work on the standard since it was last counted.
for (const [words, rate] of [['being taught, 3 questions a week', 3], ['being taught, 1.5 a week', 1.5], ['practised now and again, 1 a week', 1], ['rarely, 0.4 a week', 0.4]]) {
  const waits = [];
  for (let world = 0; world < 4000; world += 1) {
    const kids = Array.from({ length: 25 }, () => ({ busy: clip(1 + 0.4 * gauss(), 0.1, 2), fresh: false })); let w = 0;
    do { w += 1; for (const k of kids) if (pois(rate * k.busy) > 0) k.fresh = true; } while (kids.filter((k) => k.fresh).length < 10 && w < 40);
    waits.push(w);
  }
  waits.sort((a, b) => a - b); console.log(`counted again, ${words}: half the time within ${waits[2000]} week(s), 9 in 10 within ${waits[3600]}`);
}
