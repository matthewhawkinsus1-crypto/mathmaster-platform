// Row 43: one snap step for both axes. For every "construct" line graph in the lessons: which grid points of each line survive the snap, and how the grader marks the snapped ones.
import path from 'node:path'; import { pathToFileURL } from 'node:url';
import { ROOT, drawn, gradeServerResponse, lesson, lessonNames } from './lib.mjs';
const load = (file) => import(pathToFileURL(path.join(ROOT, file)).href);
const { gradeToolCheck } = await load('src/tools/shared/sharedToolGrading.js'); const grader = (await load('functions/shared/serverGrading/tools/systemsWorkspace.mjs')).default; const { deliveredQuestionForGrading } = await load('functions/shared/serverGrading/deliveredQuestion.mjs');
const { snapInsideWindow } = await load('src/tools/shared/planeTouch.js'); // the finger's snap; the mouse's is the same rounding
const { solveTwoLines } = await load('functions/shared/toolMath/shared/toolMath.mjs');
const grade = (q, construction) => { const s = solveTwoLines(q.system); const work = { classification: s.type, x: s.type === 'one' ? String(s.x) : '', y: s.type === 'one' ? String(s.y) : '', construction }; const a = gradeToolCheck(grader, q, work); const b = gradeServerResponse({ question: deliveredQuestionForGrading(q), response: a.toolResponse }); return `${a.isCorrect ? 'right' : `wrong ${Math.round(a.score * 100)}%`}${a.isCorrect === (b.isCorrect === true) ? '' : ' / SERVER DIFFERS'}`; };
for (const name of lessonNames()) for (const item of lesson(name)) {
  if (item.type !== 'systemsWorkspace' || item.interaction !== 'construct' || !item.system) continue;
  const q = drawn(item); const g = q.graph; const step = Number(q.snapStep) > 0 ? Number(q.snapStep) : 1; const lines = [[q.system.m1, q.system.b1], [q.system.m2, q.system.b2]].map(([m, b]) => [Number(m), Number(b)]);
  const xs = []; for (let x = g.xMin; x <= g.xMax + 1e-9; x += Number(g.xStep) || 1) xs.push(Number(x.toFixed(6)));
  const report = lines.map(([m, b]) => { const on = xs.map((x) => [x, m * x + b]).filter(([, y]) => y >= g.yMin && y <= g.yMax); const land = on.map(([x, y]) => [snapInsideWindow(x, step, g.xMin, g.xMax), snapInsideWindow(y, step, g.yMin, g.yMax)]); const kept = on.filter((p, k) => Math.abs(land[k][1] - (m * land[k][0] + b)) <= 0.08); return { on, land, kept }; });
  if (report.every(({ on, kept }) => kept.length === on.length)) { console.log(`${name} ${q.questionId}: every labelled x works (snap ${step})`); continue; }
  const choose = (r) => r.on.map((p, k) => [p, r.land[k]]).filter(([, l], k, arr) => k < 2 || arr.length <= 2).slice(0, 2);
  console.log(`${name} ${q.questionId}: snap ${step}, window x ${g.xMin}..${g.xMax} by ${g.xStep}, y ${g.yMin}..${g.yMax} by ${g.yStep}`);
  report.forEach((r, k) => console.log(`    line ${k + 1} y = ${lines[k][0]}x + ${lines[k][1]}: ${r.kept.length} of ${r.on.length} labelled x-values land on the line: x = ${r.kept.map(([x]) => x).join(', ') || 'NONE'}`));
  const first = report.map((r) => choose(r).map(([, l]) => ({ x: l[0], y: l[1] })));
  console.log(`    first two labelled points of each line, as they land ${JSON.stringify(first.map((l) => l.map((p) => [p.x, p.y])))} -> ${grade(q, first.map((points) => ({ points })))}`);
  const exact = report.map((r) => r.on.slice(0, 2).map(([x, y]) => ({ x, y }))); console.log(`    the same points exact (typed in the x and y boxes) -> ${grade(q, exact.map((points) => ({ points })))}`);
  if (report.every((r) => r.kept.length > 1)) { const good = report.map((r) => [r.kept[0], r.kept.at(-1)].map(([x, y]) => ({ x: snapInsideWindow(x, step, g.xMin, g.xMax), y: snapInsideWindow(y, step, g.yMin, g.yMax) }))); console.log(`    two points that survive the snap -> ${grade(q, good.map((points) => ({ points })))}`); }
  for (const s of [1, 0.5, 0.1]) { const ok = lines.every(([m, b]) => xs.every((x) => { const y = m * x + b; if (y < g.yMin || y > g.yMax) return true; const [lx, ly] = [snapInsideWindow(x, s, g.xMin, g.xMax), snapInsideWindow(y, s, g.yMin, g.yMax)]; return Math.abs(ly - (m * lx + b)) <= 0.08; })); if (ok) { console.log(`    DATA ONLY: snapStep ${s} makes every labelled x work`); break; } }
}
