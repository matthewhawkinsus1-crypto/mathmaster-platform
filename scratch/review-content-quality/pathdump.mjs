// Read only. node pathdump.mjs OUT.jsonl DRAWS [bank ...]
import { appendFileSync, writeFileSync } from 'node:fs';
import { BANKS, documents, draw, variants } from './pathlib.mjs';
const [,, out, n, ...only] = process.argv; writeFileSync(out, ''); const c = {};
for (const bank of only.length ? only : BANKS) { let fail = 0; const lines = []; let rows = 0;
  for (const doc of documents(bank)) { if (doc.active === false) continue;
    for (let v = 0; v < variants(doc); v += 1) { rows += 1; const seen = new Set();
      for (let i = 0; i < Number(n); i += 1) { let q; try { q = draw(doc, v, i); } catch { q = null; } if (!q) { if (!i) fail += 1; continue; }
        const { alignments, alignmentKeys, assessmentContext, authoring, generator, ccmrAuthenticLanguage, ccmrFidelity, routingAlignmentProvenance, variants: _v, ...k } = q;
        const s = JSON.stringify([k.prompt, k.responseFields, k.choices, k.solutionReview]); if (seen.has(s)) continue; seen.add(s);
        lines.push(JSON.stringify({ lesson: bank, id: doc.id, variant: v, seat: i, fam: true, q: { ...k, tags: [...new Set((alignments || []).filter((a) => a.framework === 'teks').map((a) => a.code))].slice(0, 6) } })); } } }
  appendFileSync(out, lines.join('\n') + '\n'); c[bank] = { items: documents(bank).length, rows, instances: lines.length, fail }; }
console.log(c);
