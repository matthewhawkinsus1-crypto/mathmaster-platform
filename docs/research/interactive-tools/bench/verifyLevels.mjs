/*
 * node docs/research/interactive-tools/bench/verifyLevels.mjs
 *
 * A proof that levels for 3D tools can be generated AND verified offline with
 * exact arithmetic (README section 6). Each kind is judged twice, by two
 * methods that share no code; a level the two disagree on is thrown out and
 * the run fails. Research only: nothing here is shipped.
 */
import { addRational as add, divideRational as div, makeRational as q, multiplyRational as mul, subtractRational as sub } from '../../../../functions/shared/algebra/algebraExactRational.mjs';
import { classifyLinearSystem, linearEquationForm } from '../../../../functions/shared/toolMath/systemsWorkspace/algebraicSystemsEngine.mjs';
let failed = 0; const say = (name, ok, detail) => { if (!ok) failed++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}: ${detail}`); };

// 1. THREE PLANES. Method A: the platform's own classifier, on the equation text a student reads. Method B: exact row reduction here.
const rank = (rows) => { const m = rows.map((r) => r.map((v) => q(v))); let k = 0; for (let c = 0; c < m[0].length && k < m.length; c++) { const p = m.findIndex((r, i) => i >= k && r[c].n !== 0); if (p < 0) continue; [m[k], m[p]] = [m[p], m[k]]; for (let i = 0; i < m.length; i++) if (i !== k && m[i][c].n !== 0) { const f = div(m[i][c], m[k][c]); m[i] = m[i].map((v, j) => sub(v, mul(f, m[k][j]))); } k++; } return k; };
const byRank = (rows) => { const a = rank(rows.map((r) => r.slice(0, 3))), b = rank(rows); return a < b ? 'none' : a === 3 ? 'unique' : 'infinite'; };
const asText = ([a, b, c, d]) => `${a}x + ${b}y + ${c}z = ${d}`.replaceAll('+ -', '- ');
let seed = 7; const next = (lo, hi) => { seed = (seed * 48271) % 2147483647; return lo + seed % (hi - lo + 1); };
const tally = {}; let disagree = 0, tried = 0;
while (tried < 3000) { const n = () => [next(-4, 4) || 1, next(-4, 4) || 2, next(-4, 4) || 3, next(-9, 9)], a = n(), b = n(); // a third of them built dependent, so all three cases appear
  const k = next(-2, 2) || 1, shift = next(0, 1) * 3, c = tried % 3 ? n() : a.map((v, i) => v * k + b[i] + (i === 3 ? shift : 0)); if ([a, b, c].some((r) => r.slice(0, 3).includes(0))) continue; tried++;
  const vars = ['x', 'y', 'z'], A = classifyLinearSystem([a, b, c].map((r) => linearEquationForm(asText(r), vars)), vars).type, B = byRank([a, b, c]); if (A !== B) disagree++; tally[B] = (tally[B] || 0) + 1; }
say('three planes', disagree === 0 && Object.keys(tally).length === 3, `${tried} systems, ${disagree} disagreements between the two methods, ${JSON.stringify(tally)}`);

// 2. NETS OF A CUBE. Build every six-square shape, fold it, keep those whose six squares land on six different faces.
const norm = (cells) => { let best = null; for (let t = 0; t < 8; t++) { const m = cells.map(([x, y]) => { if (t & 4) x = -x; for (let i = 0; i < (t & 3); i++) [x, y] = [-y, x]; return [x, y]; }); const mx = Math.min(...m.map((c) => c[0])), my = Math.min(...m.map((c) => c[1])); const s = m.map(([x, y]) => `${x - mx},${y - my}`).sort().join(' '); if (best === null || s < best) best = s; } return best; };
const cellsOf = (s) => s.split(' ').map((c) => c.split(',').map(Number)); let shapes = new Set(['0,0']); const D = [[1, 0], [-1, 0], [0, 1], [0, -1]];
for (let n = 1; n < 6; n++) { const grown = new Set(); for (const s of shapes) { const cs = cellsOf(s); for (const [x, y] of cs) for (const [dx, dy] of D) if (!cs.some((c) => c[0] === x + dx && c[1] === y + dy)) grown.add(norm([...cs, [x + dx, y + dy]])); } shapes = grown; }
const neg = (v) => v.map((n) => -n), cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const folds = (cells) => { const seen = new Map(), go = ([x, y], right, up) => { const key = `${x},${y}`; if (seen.has(key)) return; const out = cross(right, up); seen.set(key, out.map((v) => v + 0).join()); for (const [dx, dy] of D) if (cells.some((c) => c[0] === x + dx && c[1] === y + dy)) { const [r, u] = dx === 1 ? [neg(out), up] : dx === -1 ? [out, up] : dy === 1 ? [right, neg(out)] : [right, out]; go([x + dx, y + dy], r, u); } }; go(cells[0], [1, 0, 0], [0, 1, 0]); return new Set([...seen.values()].map((s) => s.replaceAll('-0', '0'))).size === 6; };
// Method B: roll a die over the shape; every number must touch the paper exactly once.
const rolls = (cells) => { const seen = new Map(), go = ([x, y], [t, b, n, s, e, w]) => { const key = `${x},${y}`; if (seen.has(key)) return; seen.set(key, b); const roll = { '1,0': [w, e, n, s, t, b], '-1,0': [e, w, n, s, b, t], '0,1': [s, n, t, b, e, w], '0,-1': [n, s, b, t, e, w] }; for (const [dx, dy] of D) if (cells.some((c) => c[0] === x + dx && c[1] === y + dy)) go([x + dx, y + dy], roll[`${dx},${dy}`]); }; go(cells[0], [1, 2, 3, 4, 5, 6]); return new Set(seen.values()).size === 6; };
const all = [...shapes].map(cellsOf), nets = all.filter(folds);
say('cube nets', nets.length === 11 && all.every((c) => folds(c) === rolls(c)), `${all.length} six-square shapes, ${nets.length} fold into a cube, folding and die-rolling agree on all`);

// 3. SLICES OF A CUBE by ax + by + cz = d, corners 0..2. Method A: exact points where the plane meets edges. Method B: count the segments it leaves on the faces (a cut along an edge of the cube lies in two faces and is one side).
const slice = ([a, b, c, d]) => { const f = (p) => sub(add(add(mul(q(a), p[0]), mul(q(b), p[1])), mul(q(c), p[2])), q(d)), pts = new Map(); for (let axis = 0; axis < 3; axis++) for (const u of [0, 2]) for (const v of [0, 2]) { const at = (t) => { const p = [q(u), q(v)]; p.splice(axis, 0, t); return p; }, f0 = f(at(q(0))), f2 = f(at(q(2))); const put = (t) => { const p = at(t); pts.set(p.map((r) => `${r.n}/${r.d}`).join(), p); }; if (f0.n === 0) put(q(0)); if (f2.n === 0) put(q(2)); if (f0.n * f2.n < 0) put(div(mul(q(2), f0), sub(f0, f2))); } return [...pts.values()]; };
const facesCut = (pts) => { const segments = new Set(); for (let axis = 0; axis < 3; axis++) for (const side of [0, 2]) { const on = pts.map((p, i) => [p, i]).filter(([p]) => p[axis].n === side * p[axis].d).map(([, i]) => i); if (on.length === 2) segments.add(on.join()); } return segments.size; };
const sides = {}; let bad = 0, cuts = 0; for (let a = 0; a <= 3; a++) for (let b = 0; b <= 3; b++) for (let c = 1; c <= 3; c++) for (let d = 1; d < 2 * (a + b + c); d++) { const p = slice([a, b, c, d]); if (p.length < 3) continue; if (p.every((v) => p.length === 4 && v[0].n === p[0][0].n && v[0].d === 1 && (v[0].n === 0 || v[0].n === 2))) continue; cuts++; if (facesCut(p) !== p.length) bad++; sides[p.length] = (sides[p.length] || 0) + 1; }
say('cube slices', bad === 0 && Object.keys(sides).join() === '3,4,5,6', `${cuts} cuts, sides by count ${JSON.stringify(sides)}, ${bad} where corners and faces disagree; no slice has more than 6 sides`);

// 4. IS A PUZZLE SOLVABLE, AND IN HOW MANY MOVES? Turn a block of cubes by quarter turns to match a picture: search every position from the start.
const turns = { x: ([x, y, z]) => [x, -z, y], y: ([x, y, z]) => [z, y, -x], z: ([x, y, z]) => [-y, x, z] }, place = (cs) => { const m = [0, 1, 2].map((i) => Math.min(...cs.map((c) => c[i]))); return cs.map((c) => c.map((v, i) => v - m[i]).join()).sort().join(' '); };
const reach = (cs) => { const seen = new Map([[place(cs), 0]]); let edge = [cs]; while (edge.length) { const more = []; for (const s of edge) for (const t of Object.values(turns)) for (const m of [s.map(t), s.map(t).map(t).map(t)]) if (!seen.has(place(m))) { seen.set(place(m), seen.get(place(s)) + 1); more.push(m); } edge = more; } return seen; };
const L = [[0, 0, 0], [1, 0, 0], [2, 0, 0], [2, 1, 0], [2, 1, 1]], mirror = L.map(([x, y, z]) => [-x, y, z]), positions = reach(L);
say('turning puzzle', positions.size === 24 && !positions.has(place(mirror)), `${positions.size} positions, hardest needs ${Math.max(...positions.values())} quarter turns; its mirror image can NOT be reached, so that level would be refused`);
process.exit(failed ? 1 : 0);
