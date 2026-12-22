// Read only. One JSON per line on stdin: {"bank","id","variant":0,"draw":0,"field","try":[..]} | {"bank","id","draws":6} | {"bank","id","work":{..}} (raw tool or {"responses":{..}} work)
import { readFileSync } from 'node:fs';
import { documents, draw, variants, tryBox, grade } from './pathlib.mjs';
for (const l of readFileSync(0, 'utf8').split('\n').filter((x) => x.trim())) { const r = JSON.parse(l);
  try { const d = documents(r.bank).find((x) => x.id === r.id); if (!d) throw new Error('no such id');
    if (r.draws) { for (let v = 0; v < variants(d); v += 1) for (let i = 0; i < r.draws; i += 1) { const q = draw(d, v, i); if (q) console.log(JSON.stringify({ variant: v, draw: i, prompt: q.prompt, choices: q.choices?.map((c) => c.label), fields: q.responseFields?.map((f) => [f.id, f.label, f.expected, f.choices?.map((c) => c.label)]), answer: q.solutionReview?.answerSummary })); } continue; }
    const q = draw(d, r.variant || 0, r.draw || 0);
    if (r.work) { const g = await grade(q, r.work); console.log(r.id, JSON.stringify(g.result).slice(0, 1200)); continue; }
    const f = q.responseFields.find((x) => String(x.id) === r.field); console.log(`${r.id} v${r.variant || 0} d${r.draw || 0} [${r.field}] key=${JSON.stringify(f?.expected)}`);
    for (const t of r.try) console.log('   ', JSON.stringify(t), await tryBox(q, r.field, t));
  } catch (e) { console.log(r.id, 'ERROR', e.message); } }
