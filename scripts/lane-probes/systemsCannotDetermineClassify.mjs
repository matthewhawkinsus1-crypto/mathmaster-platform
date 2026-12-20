// READ-ONLY PROBE (lane challenge-step-algebra-design). Classifies every
// "Can't Be Determined" item Systems Rush deals, from a large generated sample:
//   offGraph        the crossing is outside the visible window (the owner's intent)
//   insideNonLattice the lines visibly cross INSIDE the window, between grid lines (what he objects to)
//   other           anything else (inside on a grid point, exactly on the edge, no crossing)
// and writes an HTML gallery of drawn examples of each.
// Usage: node scripts/lane-probes/systemsCannotDetermineClassify.mjs [generator.mjs] [out.html] [label]
import '../lib/operatorLoadGuard.mjs';
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const genPath = process.argv[2] ? pathToFileURL(process.argv[2]).href : '../../functions/shared/systemsGenerator.mjs';
const out = process.argv[3] || null;
const label = process.argv[4] || 'main';
const gen = await import(genPath);

const DIFFICULTIES = ['easy', 'standard', 'challenge', 'mixed'];
const SEEDS = 150, STUDENTS = 4, ITEMS = 12;
const items = [];
for (const difficulty of DIFFICULTIES) {
  const config = { questions: ['solution'], kinds: ['slanted', 'levelUpright', 'cannotDetermine', 'parallel', 'sameLine'], difficulty };
  for (let s = 0; s < SEEDS; s += 1) for (let st = 0; st < STUDENTS; st += 1) for (let k = 0; k < ITEMS; k += 1) {
    const q = gen.generateSystemsQuestion({ seed: `seed${s}`, studentKey: `stu${st}`, roundIndex: 0, questionIndex: k, config });
    if (q && q.family === 'cannotDetermine' && q.feature === 'solution') items.push({ ...q, difficulty });
  }
}
const angleOf = (line) => (line.orientation === 'vertical' ? 90 : Math.atan(line.m) * 180 / Math.PI);
const classify = (q) => {
  const c = q.crossing; const v = q.view;
  const between = Math.abs(angleOf(q.lines[0]) - angleOf(q.lines[1]));
  const angle = Math.min(between, 180 - between);
  if (!c) return { category: 'other', why: 'no crossing', angle };
  const inside = c.x > v.xMin && c.x < v.xMax && c.y > v.yMin && c.y < v.yMax;
  const onEdge = c.x >= v.xMin && c.x <= v.xMax && c.y >= v.yMin && c.y <= v.yMax && !inside;
  const lattice = Number.isInteger(+c.x.toFixed(9)) && Number.isInteger(+c.y.toFixed(9));
  const far = Math.max(Math.abs(c.x), Math.abs(c.y)) / (v.xMax);
  if (inside && !lattice) return { category: 'insideNonLattice', angle, far };
  if (inside) return { category: 'other', why: 'inside on a grid point', angle, far };
  if (onEdge) return { category: 'other', why: 'on the edge', angle, far };
  return { category: 'offGraph', angle, far };
};
const counts = {}; const byCat = {};
for (const q of items) {
  const r = classify(q); q.cls = r;
  counts[r.category] = (counts[r.category] || 0) + 1;
  (byCat[r.category] ||= []).push(q);
}
const angles = items.filter((q) => q.cls.category === 'offGraph').map((q) => q.cls.angle);
const fars = items.filter((q) => q.cls.category === 'offGraph').map((q) => q.cls.far);
const summary = {
  label, items: items.length, counts,
  offGraphAngleDegrees: angles.length ? { min: +Math.min(...angles).toFixed(1), max: +Math.max(...angles).toFixed(1) } : null,
  offGraphNearlyParallelUnder10deg: angles.filter((a) => a < 10).length,
  offGraphCrossingHalfSpansOut: fars.length ? { min: +Math.min(...fars).toFixed(2), max: +Math.max(...fars).toFixed(2) } : null,
  perDifficulty: Object.fromEntries(DIFFICULTIES.map((d) => [d, items.filter((q) => q.difficulty === d).reduce((a, q) => ({ ...a, [q.cls.category]: (a[q.cls.category] || 0) + 1 }), {})])),
};
console.log(JSON.stringify(summary, null, 2));

if (out) {
  const svg = (q) => {
    const v = q.view, S = 220, sc = S / (v.xMax - v.xMin);
    const X = (x) => (x - v.xMin) * sc, Y = (y) => (v.yMax - y) * sc;
    let g = '';
    for (let i = v.xMin; i <= v.xMax; i += 1) g += `<line x1="${X(i)}" y1="0" x2="${X(i)}" y2="${S}" stroke="${i === 0 ? '#444' : '#ddd'}" stroke-width="${i === 0 ? 1.5 : 1}"/>`;
    for (let j = v.yMin; j <= v.yMax; j += 1) g += `<line x1="0" y1="${Y(j)}" x2="${S}" y2="${Y(j)}" stroke="${j === 0 ? '#444' : '#ddd'}" stroke-width="${j === 0 ? 1.5 : 1}"/>`;
    const colors = ['#1f6feb', '#d1242f'];
    q.lines.forEach((l, i) => {
      if (l.orientation === 'vertical') g += `<line x1="${X(l.x ?? l.value)}" y1="0" x2="${X(l.x ?? l.value)}" y2="${S}" stroke="${colors[i]}" stroke-width="2.5"/>`;
      else { const y1 = l.m * v.xMin + l.b, y2 = l.m * v.xMax + l.b; g += `<line x1="${X(v.xMin)}" y1="${Y(y1)}" x2="${X(v.xMax)}" y2="${Y(y2)}" stroke="${colors[i]}" stroke-width="2.5"/>`; }
    });
    if (q.cls.category === 'insideNonLattice') g += `<circle cx="${X(q.crossing.x)}" cy="${Y(q.crossing.y)}" r="5" fill="none" stroke="#000" stroke-width="1.5"/>`;
    return `<svg viewBox="0 0 ${S} ${S}" width="${S}" height="${S}" role="img" aria-label="two lines"><rect width="${S}" height="${S}" fill="#fff"/>${g}</svg>`;
  };
  const section = (cat, title) => {
    const list = (byCat[cat] || []).slice(0, 6);
    return `<h2>${title} — ${counts[cat] || 0} of ${items.length}</h2>${list.length ? '' : '<p>None in the sample.</p>'}<div class="grid">${list.map((q) => `<figure>${svg(q)}<figcaption>${q.difficulty}; window ±${q.view.xMax}; lines meet at ${q.crossingText}; angle between lines ${q.cls.angle.toFixed(0)}°</figcaption></figure>`).join('')}</div>`;
  };
  writeFileSync(out, `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Can't Be Determined (${label})</title>
<style>body{font:16px/1.5 system-ui,sans-serif;margin:16px;max-width:1100px;color:#1a1a1a;background:#fff}.grid{display:flex;flex-wrap:wrap;gap:16px}figure{margin:0;width:220px}figcaption{font-size:13px;color:#444}h2{margin-top:28px}</style></head><body>
<h1>Systems Rush "Can't Be Determined" items, generator ${label}</h1>
<p>Every item below is one a student was told the answer is <b>Can't Be Determined</b>. Generated from ${SEEDS} rooms × ${STUDENTS} students × ${ITEMS} items at each difficulty, solution questions with every kind on. A circle marks a crossing the student can see.</p>
${section('offGraph', 'The lines meet OFF the graph (the owner\'s intent)')}
${section('insideNonLattice', 'The lines visibly cross INSIDE the graph, between grid lines (what the owner objects to)')}
${section('other', 'Other')}
</body></html>`);
  console.log(`wrote ${out}`);
}
