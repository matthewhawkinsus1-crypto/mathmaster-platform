// Read only. Mechanical "right answer refused" sweep over every typed box, draw 0: units, (0, b), thousands commas, sets without braces, decimals for terminating fractions.
import { readFileSync } from 'node:fs';
import { tryField } from './check.mjs';
import { isChoiceAnswerField } from '../../functions/shared/answerUtils.mjs';
const U = 'minutes|hours|seconds|days|weeks|months|years|dollars|tickets|points|feet|foot|inches|inch|meters|centimeters|millimeters|miles|pounds|calories|prints|people|adults|children|students|grams|kilograms|cards|muffins|shirts|cups|gallons|liters|joules|texts|messages|visits|rides|songs|books|games|square feet|square inches|square meters|cubic feet|cubic inches|cubic meters|degrees|percent|bacteria|bracelets|cookies|toppings|pages|steps|degree|members|boxes|cars|trees|plants|items|units'.split('|');
const c = {}; const rows = [];
const add = (k, d, f, v, r) => { (c[k] ||= { right: 0, wrong: 0, refused: 0 }); const t = r.server === 'right' && r.screen === 'right' ? 'right' : r.screen === 'refused' ? 'refused' : 'wrong'; c[k][t] += 1; if (t === 'wrong') rows.push([k, d.lesson, d.id, f.id, v, String(f.answer), String(f.label).slice(0, 100), f.gradingMode || f.answerForm || ''].join(' | ')); };
for (const l of readFileSync(process.argv[2], 'utf8').split('\n')) {
  const d = JSON.parse(l); if (d.seat > 0 || d.q.type !== 'multiAnswer') continue;
  for (const f of d.q.answerFields || []) {
    if (!f.id || isChoiceAnswerField(f) || f.options) continue;
    const k = String(f.answer); const L = String(f.label || ''); const num = /^-?\d+(\.\d+)?$/.test(k);
    const go = (kind, v) => { try { add(kind, d, f, v, tryField(d.q, f.id, v)); } catch { /* unread */ } };
    if (num || /^-?\d+\/\d+$/.test(k)) {
      const shown = /\(([^()]*)\)\s*(=|\?)?\s*$/.exec(L)?.[1] || '';
      const u = U.find((x) => new RegExp(`\\b${x}\\b`, 'i').test(L)); 
      if (u) go(new RegExp(`\\b${u}\\b`, 'i').test(shown) ? 'unit named in brackets' : 'unit word only in the sentence', `${k} ${u.toLowerCase()}`);
      if (/\(\$\)/.test(L)) go('($) typed as dollars', `${k} dollars`);
      if (/y-intercept/i.test(L.replace(/\$/g, '')) && !/slope/i.test(L)) go('y-intercept typed as a point', `(0, ${k})`);
    }
    if (/\d{4,}/.test(k) && /[a-z]/.test(k)) go('comma inside an equation or expression', k.replace(/\d{4,}/g, (m) => Number(m).toLocaleString('en-US')));
    if (/^\{.*\}$/.test(k)) go('set without braces', k.slice(1, -1));
    const m = /^(-?\d+)\/(\d+)$/.exec(k); if (m && [2, 4, 5, 8, 10, 20, 25, 50, 100].includes(Number(m[2]))) go('terminating decimal for a fraction', String(m[1] / m[2]));
    if (/^\(([^,]+), ?([^,]+)\)$/.test(k)) go('ordered pair without brackets', k.slice(1, -1));
  }
}
console.log(c); rows.forEach((r) => console.log(r));
