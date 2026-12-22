// Read only. A box keyed by an equation or inequality: is a relation already printed in the prompt, labels or options, copied unchanged, marked right?
import { readFileSync } from 'node:fs';
import { tryField } from './check.mjs';
import { isChoiceAnswerField } from '../../functions/shared/answerUtils.mjs';
const T = '[-−+0-9a-zA-Z()/.·*^²³| ]'; const norm = (s) => s.replace(/\\left|\\right/g, '').replace(/\\leq?\b/g, '<=').replace(/\\geq?\b/g, '>=').replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1/$2)').replace(/−/g, '-').replace(/≤/g, '<=').replace(/≥/g, '>=').replace(/[{}]/g, '');
let n = 0;
for (const l of readFileSync(process.argv[2], 'utf8').split('\n')) {
  const d = JSON.parse(l); if (d.seat > 0 || d.q.type !== 'multiAnswer') continue;
  const fields = d.q.answerFields || [];
  const src = [d.q.prompt, ...fields.flatMap((f) => [f.label, ...(f.options || []).map((o) => (typeof o === 'string' ? o : o.label))])].map((x) => norm(String(x ?? '')));
  const rel = new Set(src.flatMap((s) => [...s.matchAll(/(?:(?<=^|[\s$(,:;“"])[-(|]*[0-9a-zA-Z|(][-+0-9a-zA-Z()/.*^| ]*?)\s*(?:<=|>=|=|<|>)\s*[-+0-9a-zA-Z()/.*^| ]+/g)].map((m) => m[0].replace(/[.,\s$]+$/, '').replace(/^.*\b[a-zA-Z]{2,}\b/, '').replace(/\s[a-zA-Z]{2,}\b.*$/, '').trim())).filter((r) => /[a-z]/.test(r) && /(<=|>=|=|<|>)/.test(r) && r.length > 4));
  for (const f of fields) {
    if (!f.id || isChoiceAnswerField(f) || f.options || !/[=<>≤≥]/.test(String(f.answer))) continue;
    const k = norm(String(f.answer)).replace(/\s/g, '');
    for (const r of rel) { if (r.replace(/\s/g, '') === k) continue; n += 1; try { const v = tryField(d.q, f.id, r); if (v.screen === 'right' && v.server === 'right') console.log(d.lesson, '|', d.id, '|', f.id, '|', r, '| key', f.answer, '|', String(f.label).slice(0, 90)); } catch { /**/ } }
  }
}
console.log('tried', n);
