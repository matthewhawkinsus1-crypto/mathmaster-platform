// STAND-IN FOR THE SERVER. In the real tool this runs in a cloud function.
// It receives only the list of both-sides moves. It holds its own copy of each
// equation, replays the moves with whole numbers, and looks at where they end.
// It stores no answer: it works one out from the student's own moves.
const LEVELS = {
  'bal-1': { L: { x: 3, c: 5 }, R: { x: 0, c: 20 } },
  'bal-2': { L: { x: 5, c: -3 }, R: { x: 2, c: 9 } },
  'bal-3': { L: { x: -2, c: 4 }, R: { x: 0, c: 10 } },
};
export function applyMove(side, m) {
  const s = { ...side };
  if (m.op === 'add' || m.op === 'sub') { const k = m.op === 'add' ? m.n : -m.n; if (m.unit === 'x') s.x += k; else s.c += k; }
  else if (m.op === 'mul') { s.x *= m.n; s.c *= m.n; }
  else if (m.op === 'div') { if (s.x % m.n || s.c % m.n) return null; s.x /= m.n; s.c /= m.n; }
  return s;
}
export async function grade({ level, moves }) {
  await new Promise((r) => setTimeout(r, 180));
  const start = LEVELS[level];
  if (!start || !Array.isArray(moves) || moves.length > 40) return { ok: false, why: 'Bad submission.' };
  let L = { ...start.L }, R = { ...start.R };
  for (const [i, m] of moves.entries()) {
    const okShape = ['add', 'sub', 'mul', 'div'].includes(m.op) && Number.isInteger(m.n) && m.n !== 0 && Math.abs(m.n) <= 12
      && (m.op === 'mul' || m.op === 'div' || ((m.unit === 'x' || m.unit === 'one') && m.n > 0));
    if (!okShape) return { ok: false, why: `Move ${i + 1} is not a legal move.` };
    L = applyMove(L, m); R = applyMove(R, m);
    if (!L || !R) return { ok: false, why: `Move ${i + 1}: that division does not come out even.` };
  }
  const alone = (A, B) => A.x === 1 && A.c === 0 && B.x === 0;
  if (alone(L, R) || alone(R, L)) {
    const v = alone(L, R) ? R.c : L.c;
    return { ok: true, why: `Solved in ${moves.length} moves. Every move did the same to both sides. x = ${String(v).replace('-', '−')}.` };
  }
  if (L.x === 0 && R.x === 0) return { ok: false, why: 'Every move was legal, but x is gone from both pans. Undo and try another way.' };
  return { ok: false, why: 'Every move was legal. x is not alone on a pan yet.' };
}
