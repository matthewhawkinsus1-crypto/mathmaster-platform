// Read only. The right number typed with the right unit, every number box whose unit the label names (draw 0).
import { readFileSync } from 'node:fs';
import { tryField } from './check.mjs';
const SKIP = /^(opp-cw-2|dp-pr-12|l3-pr-3|l3-pr-4|q_practice-3_3_5|m3t2l4h?-cw-14)$/;
const NOUN = 'minutes|hours|weeks|months|boxes|tickets|shirts|pounds|gallons|points|calories|prints|items|units|bacteria|miles|combinations|joules|inches|feet|centimeters|grams|kilograms|seconds|millimeters|days|years'.split('|');
const out = {};
for (const l of readFileSync(process.argv[2], 'utf8').split('\n')) {
  const d = JSON.parse(l); if (d.seat > 0 || d.q.type !== 'multiAnswer' || SKIP.test(d.id)) continue;
  for (const f of d.q.answerFields || []) {
    if (!f.id || f.options || !/^-?\d+(\.\d+)?$/.test(String(f.answer))) continue;
    const L = String(f.label || '').replace(/\$(?=\d)/g, 'USD'); let u = null;
    const inside = /\(([^()]*)\)\s*(?:[=?]|$)/.exec(L)?.[1] || /\((cubic \w+|square \w+|[a-z]+)[,)]/.exec(L)?.[1] || '';
    if (/\(\$\)|dollars|Money|profit|interest/.test(L)) u = 'dollars';
    else if (/(cubic|square) (units|inches|feet|meters)/.test(L)) u = /(cubic|square) (units|inches|feet|meters)/.exec(L)[0];
    else if (/miles per hour/.test(L)) u = 'miles per hour';
    else if (/in centimeters/.test(L)) u = 'centimeters';
    else if (/Workout \d|Calories/.test(L)) u = 'calories';
    else if (/two-point shots?/.test(L) && /point/.test(L)) u = 'points';
    else if (/number of adult tickets|tickets must/.test(L)) u = 'tickets';
    else if (/period of|AU/.test(L)) u = null;
    else if (/Bacteria after/.test(L)) u = 'bacteria';
    else if (/Plan [AB] after/.test(L)) u = 'dollars';
    else u = NOUN.find((n) => new RegExp(`\\b${n}\\b`, 'i').test(inside)) || NOUN.find((n) => new RegExp(`\\b${n}\\b`, 'i').test(L)) || null;
    if (!u) continue;
    const r = tryField(d.q, f.id, `${f.answer} ${u}`); const k = r.server === 'right' && r.screen === 'right' ? 'right' : r.screen === 'refused' ? 'refused' : 'wrong';
    const how = /\(\$\)/.test(L) ? '($)' : inside && u && new RegExp(u.split(' ')[0]).test(inside) ? 'brackets' : 'sentence';
    ((out[how] ||= { right: [], wrong: [], refused: [] })[k]).push(`${d.lesson}|${d.id}|${f.id}|${f.answer} ${u}|${f.label}`);
  }
}
for (const [h, v] of Object.entries(out)) console.log(h, 'right', v.right.length, 'wrong', v.wrong.length, 'refused', v.refused.length);
for (const [h, v] of Object.entries(out)) { v.wrong.forEach((x) => console.log('WRONG', h, x)); if (h !== 'sentence') v.right.slice(0, 4).forEach((x) => console.log('right', h, x)); else v.right.forEach((x) => console.log('right', h, x)); }
