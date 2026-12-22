// Read only. Plausible answers on the secure unit test, graded as the Path/secure grader grades a field.
import { readFileSync } from 'node:fs';
import { tryBox } from './pathlib.mjs';
const D = {}; for (const n of ['algebra1_district_dol2', 'algebra2_honors_polynomials_radicals_test']) for (const q of JSON.parse(readFileSync(`functions/seeds/secureAssessments/${n}.json`, 'utf8')).documents) D[q.familyId.split(':').pop()] = q;
const T = [
  ['a2h_pr_rationalize_binomial', 'answer', (k) => { const m = /^\((\d+)([+-])(\d*)sqrt\((\d+)\)\)\/(\d+)$/.exec(k); if (!m) return null; const [, a, s, b, r, d] = m; const g = (x, y) => (y ? g(y, x % y) : x); const c = g(Number(a), Number(b || 1)); return c > 1 ? [`${c}(${a / c}${s}${(b || 1) / c === 1 ? '' : (b || 1) / c}√${r})/${d}`, k] : null; }],
  ['a2h_pr_product_of_radicals', 'answer', (k) => { const m = /^x\^\((\d+)\/(\d+)\)$/.exec(k); return m && [`root(${m[2]})(x^${m[1]})`, k]; }],
  ['a2h_pr_evaluate_rational_exponent', 'answer', (k) => [k]],
  ['a2h_pr_synthetic_quartic', 'quotient', (k) => [`(${k})`, k]],
  ['a2h_pr_sqrt_equation_check', 'solutions', (k) => [k.replace(/[{}]/g, ''), k]],
  ['a2h_pr_build_polynomial', 'standard', (k) => [k, `P(x)=${k}`]],
  ['mm_district_dol2_q06', 'range', (k) => [k, k.replace(/[{}]/g, ''), k.replace(/(\d+\.?\d*)/g, '$$$1')]],
  ['mm_district_dol2_q04', 'yIntercept', (k) => [k, `(0,${k})`]],
  ['mm_district_dol2_q13', 'prediction1', (k) => [k, String(Number(k) + 1), String(Number(k) + 2), `${k} items`]],
  ['mm_district_dol2_q02', 'coefficient', (k) => [k, `${k}n`]],
];
for (const [fam, field, make] of T) { const q = D[fam]; let n = 0; for (const v of [q, ...(q.variants || [])]) { const x = { ...q, ...v, variants: undefined }; const f = x.responseFields.find((y) => y.id === field); const t = make(String(f.expected)); if (!t) continue; const out = []; for (const a of t) out.push(`${a} => ${await tryBox(x, field, a)}`); console.log(fam, '|', x.prompt.slice(0, 110), '| tol', f.numericTolerance ?? f.tolerance, '|', out.join(' ; ')); n += 1; if (n >= 2) break; } if (!n) console.log(fam, 'no version with that shape'); }
