// Read only. (1) Does a typed box mark the question's own expression right (copying the problem)? (2) Is the numeric tolerance wider than the rounding the label asks for?
import { readFileSync } from 'node:fs';
import { tryField } from './check.mjs';
import { isChoiceAnswerField } from '../../functions/shared/answerUtils.mjs';
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹'; const seen = new Set(); let n = 0, tolN = 0;
const plain = (s) => s.replace(/\\left|\\right/g, '').replace(/\\cdot/g, '*').replace(/\\d?frac\{([^{}]+)\}\{([^{}]+)\}/g, '($1)/($2)').replace(/\\sqrt\{([^{}]+)\}/g, '√($1)').replace(/\{\s*([^{}]*?)\s*\}/g, '($1)').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+(?=√)/g, (m) => (m === '³' ? '∛' : m === '⁴' ? '∜' : m)).replace(/∛√/g, '∛').replace(/∜√/g, '∜').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (m) => `^(${[...m].map((c) => (c === '⁻' ? '-' : SUP.indexOf(c))).join('')})`).replace(/\^\((\d)\)/g, '^$1').replace(/−/g, '-').replace(/·|×/g, '*').replace(/\$/g, '').trim();
for (const l of readFileSync(process.argv[2], 'utf8').split('\n')) {
  const d = JSON.parse(l); if (d.seat > 0 || d.q.type !== 'multiAnswer') continue;
  const ex = [...String(d.q.prompt).matchAll(/\$([^$]+)\$/g)].map((m) => m[1]).filter((e) => !/=|\\(le|ge)|[<>]/.test(e) && /[-+*^(\\/]/.test(e));
  for (const f of d.q.answerFields || []) {
    if (!f.id || isChoiceAnswerField(f) || f.options) continue;
    const m = String(f.label || '').replace(/\?/g, '').match(/^(?:.*?[:;.]\s+)?([^=]*[-−+·*/^√∛⁰-⁹²³(][^=]*?)\s*=\s*$/);
    const cand = new Set([m && plain(m[1].replace(/^\(?[a-d]\)\s+/, '')), ...ex.map(plain)].filter(Boolean));
    const sameAsKey = (c) => c.replace(/[\s*()]/g, '') === String(f.answer).replace(/[\s*()]/g, '');
    for (const c of cand) { if (sameAsKey(c)) continue; n += 1; let r; try { r = tryField(d.q, f.id, c); } catch { continue; } if (r.server === 'right' && r.screen === 'right') console.log('COPY', d.lesson, d.id, f.id, '| typed', c, '| key', f.answer, '|', f.gradingMode || f.answerForm || f.equivalence || '-', '|', String(f.label).slice(0, 90)); }
    const t = Number(f.numericTolerance ?? f.tolerance ?? 0);
    if (t > 0) { tolN += 1; const L = `${f.label} ${d.q.prompt}`.toLowerCase(); const u = /thousandth/.test(f.label) ? 0.001 : /hundredth/.test(f.label) ? 0.01 : /tenth/.test(f.label) ? 0.1 : /whole|nearest (?!ten)[a-z]+/.test(f.label) ? 1 : null; console.log('TOL', t, 'unit', u, u && t >= u ? 'WIDE' : '', d.lesson, d.id, f.id, 'key', f.answer, '|', f.label); }
  }
}
console.log('copies tried', n, 'tolerance boxes', tolN);
