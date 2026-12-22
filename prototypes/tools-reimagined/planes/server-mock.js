// STAND-IN FOR THE SERVER. In the real tool this runs in a cloud function.
// It receives only what the student built or the moves they made. It holds no
// answer key: it works the mathematics out from the submission, with whole
// numbers and no rounding. The page never imports anything but grade().
import { rank, gcd } from '../shared/space3d.js';

// The server's own copy of each puzzle. The browser's copy is only a picture.
const TURN_PUZZLES = {
  'turn-1': [[1, 1, 1, 6], [2, -1, 1, 3], [1, 2, -1, 2]],
};
const BUILD_TARGET = { 'build-2': [2, 1, 3] };

const isInt = (x) => Number.isInteger(x);
const parallel = (p, q) => rank([p.slice(0, 3), q.slice(0, 3)]) < 2;
const samePlane = (p, q) => rank([p, q]) < 2;

function gradeBuild(level, planes) {
  if (!Array.isArray(planes) || planes.length !== 3) return { ok: false, why: 'Send three planes.' };
  for (const p of planes) {
    if (p.length !== 4 || !p.every(isInt)) return { ok: false, why: 'Whole numbers only.' };
    if (p[0] === 0 && p[1] === 0 && p[2] === 0) return { ok: false, why: 'A plane needs at least one of x, y, z.' };
  }
  const rN = rank(planes.map((p) => p.slice(0, 3)));
  const rA = rank(planes);
  const anyParallel = parallel(planes[0], planes[1]) || parallel(planes[0], planes[2]) || parallel(planes[1], planes[2]);
  const anySame = samePlane(planes[0], planes[1]) || samePlane(planes[0], planes[2]) || samePlane(planes[1], planes[2]);
  switch (level) {
    case 'build-1':
      return rN === 3 ? { ok: true, why: 'Yes. Three planes, one shared point: the system has exactly one solution.' }
        : { ok: false, why: 'Not yet. Somewhere two of your planes still face the same way, or all three lean around one line.' };
    case 'build-2': {
      const t = BUILD_TARGET[level];
      const miss = planes.map((p, i) => (p[0] * t[0] + p[1] * t[1] + p[2] * t[2] === p[3] ? null : 'ABC'[i])).filter(Boolean);
      if (miss.length) return { ok: false, why: `${miss.length > 1 ? 'Planes' : 'Plane'} ${miss.join(', ')} ${miss.length > 1 ? 'do' : 'does'} not pass through the star. Put the star's numbers into the equation: does it come out true?` };
      return rN === 3 ? { ok: true, why: 'Yes. The star makes all three equations true, and it is the only point that does.' }
        : { ok: false, why: 'All three pass through the star, but they share more than that one point. Tilt one.' };
    }
    case 'build-3':
      if (anyParallel) return { ok: false, why: 'Two of your planes are parallel. The challenge: no solution, with no two planes parallel.' };
      return rN === 2 && rA === 3 ? { ok: true, why: 'Yes. Each pair meets in a line, the three lines never meet, and so no point is on all three. No solution.' }
        : { ok: false, why: rN === 3 ? 'These planes still meet in a point.' : 'These planes share a whole line. Slide one away.' };
    case 'build-4':
      if (anySame) return { ok: false, why: 'Two of your planes are the same plane. Use three different planes.' };
      if (anyParallel) return { ok: false, why: 'Parallel planes can never share a line.' };
      return rN === 2 && rA === 2 ? { ok: true, why: 'Yes. Like pages of a book, all three share one line: infinitely many solutions.' }
        : { ok: false, why: rN === 3 ? 'They meet in just one point.' : 'Each pair meets in a line, but not the same line.' };
    default:
      return { ok: false, why: 'Unknown level.' };
  }
}

function gradeTurn(puzzleId, moves) {
  const start = TURN_PUZZLES[puzzleId];
  if (!start || !Array.isArray(moves) || moves.length > 60) return { ok: false, why: 'Bad submission.' };
  const rows = start.map((r) => r.slice());
  for (const [i, m] of moves.entries()) {
    const n = i + 1;
    if (![0, 1, 2].includes(m.target)) return { ok: false, why: `Move ${n} is not a legal move.` };
    if (m.type === 'add') {
      if (![0, 1, 2].includes(m.source) || m.source === m.target || !isInt(m.k) || m.k === 0) return { ok: false, why: `Move ${n} is not a legal move.` };
      rows[m.target] = rows[m.target].map((v, j) => v + m.k * rows[m.source][j]);
    } else if (m.type === 'times') {
      if (!isInt(m.k) || m.k === 0) return { ok: false, why: `Move ${n}: you cannot multiply an equation by 0.` };
      rows[m.target] = rows[m.target].map((v) => v * m.k);
    } else if (m.type === 'divide') {
      if (!isInt(m.k) || m.k === 0 || rows[m.target].some((v) => v % m.k !== 0)) return { ok: false, why: `Move ${n}: that division does not come out even.` };
      rows[m.target] = rows[m.target].map((v) => v / m.k);
    } else return { ok: false, why: `Move ${n} is not a legal move.` };
    if (rows[m.target].some((v) => Math.abs(v) > 1e6)) return { ok: false, why: 'The numbers got too large.' };
  }
  // Solved means: each equation names one letter alone, and all three letters appear.
  const seen = new Set();
  for (const r of rows) {
    const nz = [0, 1, 2].filter((j) => r[j] !== 0);
    if (nz.length !== 1 || r[nz[0]] !== 1) {
      const tri = rows.filter((q) => [0, 1, 2].filter((j) => q[j] !== 0).length === 1).length;
      return { ok: false, why: tri > 0 ? `Every move was legal. ${tri} of 3 equations name one letter alone. Keep turning.` : 'Every move was legal. No equation names one letter alone yet.' };
    }
    seen.add(nz[0]);
  }
  if (seen.size !== 3) return { ok: false, why: 'Every move was legal, but the form is not finished.' };
  return { ok: true, why: `Solved in ${moves.length} moves. Every move was legal, and the walls show the point.`, moves: moves.length };
}

export async function grade(payload) {
  await new Promise((r) => setTimeout(r, 180)); // a pretend trip to the server
  if (payload.kind === 'build') return gradeBuild(payload.level, payload.planes);
  if (payload.kind === 'turn') return gradeTurn(payload.puzzle, payload.moves);
  return { ok: false, why: 'Unknown.' };
}
export { gcd };
