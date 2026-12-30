// CORRECT FORMS of a keyed answer, by kind of box. Independent of every grader: exact fractions, done here.
import { createRequire } from 'node:module';
const require = createRequire(process.env.TREE.replace(/\/?$/, '/') + 'package.json');
const Fr = require('fraction.js'); const Fraction = Fr.default || Fr;
const T = (v) => String(v ?? '');
const strip = (s) => T(s).trim().replace(/\\left|\\right/g, '').replace(/\\[dt]frac/g, '\\frac').replace(/[−–]/g, '-').replace(/\\,|\\;|\\ /g, '');
export const readNumber = (raw) => {
  let s = strip(raw).replace(/\s+/g, ' ').replace(/^\((.*)\)$/, '$1').replace(/^\$|\\\$/g, '');
  s = s.replace(/^(-?)\\frac\{(-?\d+)\}\{(-?\d+)\}$/, '$1$2/$3').replace(/^\((-?\d+)\)\/\((-?\d+)\)$/, '$1/$2').replace(/^--/, '');
  if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, '');
  if (/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return new Fraction(s);
  const m = /^(-?\d+)\/(-?\d+)$/.exec(s); if (m && Number(m[2])) return new Fraction(Number(m[1]), 1).div(Number(m[2]));
  const x = /^(-?)(\d+) (\d+)\/(\d+)$/.exec(s); if (x) return new Fraction(Number(x[2])).add(new Fraction(Number(x[3]), Number(x[4]))).mul(x[1] ? -1 : 1);
  return null;
};
const nd = (f) => { const t = f.toFraction(false); const [n, d = '1'] = t.split('/'); return [n, d]; };
const terminates = (d) => { let k = BigInt(d); for (const p of [2n, 5n]) while (k % p === 0n) k /= p; return k === 1n; };
const dec = (f) => T(Number(f.valueOf()));
export const tex = (f) => { const [n, d] = nd(f); return d === '1' ? n : (n.startsWith('-') ? `-\\frac{${n.slice(1)}}{${d}}` : `\\frac{${n}}{${d}}`); };
const slash = (f) => { const [n, d] = nd(f); return d === '1' ? n : `${n}/${d}`; };
const mixed = (f, latex) => { const [n, d] = nd(f); const N = Math.abs(Number(n)); const D = Number(d); if (D === 1 || N < D) return null; const w = Math.floor(N / D); const r = N - w * D; return `${n.startsWith('-') ? '-' : ''}${w}${latex ? `\\frac{${r}}{${D}}` : ` ${r}/${D}`}`; };
const round = (f, p) => Number(f.valueOf()).toFixed(p);
export const numberForms = (key, { letters = ['x'] } = {}) => {
  const f = readNumber(key); if (!f) return [];
  const [, d] = nd(f); const out = []; const add = (form, value, cls = 'exact') => { if (value !== null && value !== undefined && T(value) !== T(key)) out.push({ form, value: T(value), cls }); };
  const isInt = d === '1'; const abs = Math.abs(Number(f.valueOf()));
  add('key', null); out.push({ form: 'the key itself', value: T(key), cls: 'key' });
  for (const l of letters) { add('letter = answer', `${l}=${T(key)}`); add('letter = answer, spaced', `${l} = ${T(key)}`); }
  if (!isInt) {
    add('fraction, keyboard', slash(f)); add('fraction, built', tex(f)); add('fraction not reduced', (() => { const [n, q] = nd(f); return `${Number(n) * 2}/${Number(q) * 2}`; })());
    add('mixed number, keyboard', mixed(f)); add('mixed number, built', mixed(f, true));
    if (terminates(d)) { add('decimal', dec(f)); if (abs < 1) add('decimal with no leading zero', dec(f).replace(/^(-?)0\./, '$1.')); add('decimal with an extra zero', `${dec(f)}0`); }
    else for (const p of [1, 2, 3, 4]) add(`rounded to ${p} place${p > 1 ? 's' : ''}`, round(f, p), 'rounded');
  } else { add('whole number with .0', `${dec(f)}.0`); if (abs >= 1000) add('comma in a large number', dec(f).replace(/\B(?=(\d{3})+(?!\d))/g, ',')); add('whole number over 1', `${dec(f)}/1`); }
  add('dollar sign', `$${dec(f)}`, 'money'); add('percent sign', `${terminates(d) ? dec(f) : T(key)}%`, 'percent'); add('percent sign, editor', `${terminates(d) ? dec(f) : T(key)}\\%`, 'percent');
  add('full stop', `${T(key)}.`);
  return out;
};
const splitTop = (s) => { const out = []; let depth = 0; let cur = ''; for (const ch of s) { if ('([{'.includes(ch)) depth += 1; if (')]}'.includes(ch)) depth -= 1; if (ch === ',' && depth === 0) { out.push(cur.trim()); cur = ''; } else cur += ch; } out.push(cur.trim()); return out; };
export const pairForms = (key) => {
  const s = strip(key); const m = /^\((.*)\)$/.exec(s); if (!m) return []; const parts = splitTop(m[1]); if (parts.length !== 2) return [];
  const [a, b] = parts; const out = [{ form: 'the key itself', value: T(key), cls: 'key' }]; const add = (form, value) => { if (value !== T(key)) out.push({ form, value, cls: 'exact' }); };
  add('pair with a space', `(${a}, ${b})`); add('pair without brackets', `${a},${b}`); add('pair as x=…, y=…', `x=${a},y=${b}`); add('pair as x=… and y=…', `x=${a} and y=${b}`);
  const fs = [readNumber(a), readNumber(b)]; if (fs.every(Boolean) && fs.some((f) => nd(f)[1] !== '1')) { add('pair with built fractions', `(${tex(fs[0])},${tex(fs[1])})`); add('pair with keyboard fractions', `(${slash(fs[0])},${slash(fs[1])})`);
    if (fs.every((f) => terminates(nd(f)[1]))) add('pair with decimals', `(${dec(fs[0])},${dec(fs[1])})`); else for (const p of [2, 3]) out.push({ form: `pair rounded to ${p} places`, value: `(${fs.map((f) => (nd(f)[1] === '1' ? dec(f) : round(f, p))).join(',')})`, cls: 'rounded' }); }
  return out;
};
export const setForms = (key, { letters = ['x'] } = {}) => {
  const s = strip(key).replace(/\\[{}]/g, (c) => c[1]).replace(/^\{(.*)\}$/, '$1').replace(/^x\s*=\s*/, '').replace(/\s+or\s+(x\s*=\s*)?/gi, ',').replace(/,\s*x\s*=\s*/g, ','); const parts = splitTop(s).filter(Boolean); if (!parts.length || /[<>=|]/.test(s)) return [];
  const l = letters[0] || 'x'; const out = [{ form: 'the key itself', value: T(key), cls: 'key' }]; const add = (form, value, cls = 'exact') => { if (value && value !== T(key)) out.push({ form, value, cls }); };
  add('list with commas', parts.join(',')); add('list in braces', `{${parts.join(',')}}`); add('list in braces, editor', `\\left\\{${parts.join(',')}\\right\\}`);
  add('letter = list', `${l}=${parts.join(',')}`); 
  if (parts.length > 1) { add('other order, in braces', `{${[...parts].reverse().join(',')}}`); add('letter = each, with commas', parts.map((p) => `${l}=${p}`).join(',')); add('letter = each, with or', parts.map((p) => `${l}=${p}`).join(' or ')); add('with and', parts.join(' and ')); add('with or', parts.join(' or ')); }
  const fs = parts.map(readNumber); if (fs.every(Boolean) && fs.some((f) => nd(f)[1] !== '1')) { add('fractions, built, in braces', `{${fs.map(tex).join(',')}}`); add('fractions, keyboard, in braces', `{${fs.map(slash).join(',')}}`); if (fs.every((f) => terminates(nd(f)[1]))) add('decimals, in braces', `{${fs.map(dec).join(',')}}`); else for (const p of [2, 3]) add(`rounded to ${p} places, in braces`, `{${fs.map((f) => (nd(f)[1] === '1' ? dec(f) : round(f, p))).join(',')}}`, 'rounded'); }
  if (fs.length === 2 && fs.every(Boolean) && fs[0].add(fs[1]).equals(0)) add('plus or minus', `\\pm${tex(fs[0].abs())}`);
  return out;
};
const INF = /inf(inity|ty)?|∞|\\infty|oo/i;
export const intervalForms = (key, { letters = ['x'] } = {}) => {
  const s = strip(key).replace(/\s+/g, ''); const pieces = s.split(/\\cup|∪|U|u/); const read = pieces.map((p) => /^([([])(.+),(.+)([)\]])$/.exec(p)); if (read.some((r) => !r)) return [];
  const l = letters[0] || 'x'; const out = [{ form: 'the key itself', value: T(key), cls: 'key' }]; const add = (form, value) => { if (value && value !== T(key)) out.push({ form, value, cls: 'exact' }); };
  const lo = (x) => (INF.test(x) ? '-\\infty' : x); const hi = (x) => (INF.test(x) ? '\\infty' : x);
  add('interval, editor', read.map((r) => `${r[1]}${lo(r[2])},${hi(r[3])}${r[4]}`).join('\\cup'));
  add('interval with a space', read.map((r) => `${r[1]}${lo(r[2])}, ${hi(r[3])}${r[4]}`).join(' \\cup '));
  add('interval with \\left \\right', read.map((r) => `\\left${r[1]}${lo(r[2])},${hi(r[3])}\\right${r[4]}`).join('\\cup'));
  if (read.length > 1) add('union in the other order', [...read].reverse().map((r) => `${r[1]}${lo(r[2])},${hi(r[3])}${r[4]}`).join('\\cup'));
  const ineq = read.map((r) => { const a = INF.test(r[2]); const b = INF.test(r[3]); const lt1 = r[1] === '[' ? '\\le' : '<'; const lt2 = r[4] === ']' ? '\\le' : '<'; if (a && b) return null; if (a) return `${l}${lt2} ${r[3]}`; if (b) return `${l}${r[1] === '[' ? '\\ge' : '>'} ${r[2]}`; return `${r[2]}${lt1} ${l}${lt2} ${r[3]}`; });
  if (ineq.every(Boolean)) out.push({ form: 'as an inequality', value: ineq.join(' or '), cls: 'other notation' });
  const all = read.flatMap((r) => [r[2], r[3]]).filter((x) => !INF.test(x)).map(readNumber); if (all.length && all.every(Boolean) && all.some((f) => nd(f)[1] !== '1')) { const w = (x) => (INF.test(x) ? null : tex(readNumber(x))); add('interval with built fractions', read.map((r) => `${r[1]}${w(r[2]) ?? '-\\infty'},${w(r[3]) ?? '\\infty'}${r[4]}`).join('\\cup')); if (all.every((f) => terminates(nd(f)[1]))) { const z = (x) => (INF.test(x) ? null : dec(readNumber(x))); add('interval with decimals', read.map((r) => `${r[1]}${z(r[2]) ?? '-\\infty'},${z(r[3]) ?? '\\infty'}${r[4]}`).join('\\cup')); } }
  return out;
};
// numbers inside an expression / equation: fraction <-> decimal; prefix; the value alone
const decimalsToFractions = (s) => s.replace(/(?<![\w.])(\d+\.\d+)(?![\d.])/g, (m) => tex(new Fraction(m)));
const fractionsToDecimals = (s) => { if (/sqrt|√|root|cbrt/i.test(s)) return null; let ok = true; const one = (m, n, q) => { if (!terminates(q)) { ok = false; return m; } return T(Number(n) / Number(q)); }; const t = s.replace(/\\frac\{(\d+)\}\{(\d+)\}/g, one).replace(/\((\d+)\/(\d+)\)/g, (m, n, q) => { const v = one(m, n, q); return v === m ? m : `(${v})`; }).replace(/(?<![\w.^)}/])(\d+)\/(\d+)(?![\w.(/])/g, one); return ok ? t : null; };
const fractionsRounded = (s, p) => s.replace(/\\frac\{(\d+)\}\{(\d+)\}/g, (m, a, b) => (terminates(b) ? m : (Number(a) / Number(b)).toFixed(p)));
export const relationForms = (key, { kind, fn = null } = {}) => {
  const k = T(key); const out = [{ form: 'the key itself', value: k, cls: 'key' }]; const add = (form, value, cls = 'exact') => { if (value && value !== k) out.push({ form, value, cls }); };
  const s = strip(k);
  add('decimals written as fractions', decimalsToFractions(s)); add('fractions written as decimals', fractionsToDecimals(s)); if (/\\frac/.test(s)) add('fractions rounded to 2 places', fractionsRounded(s, 2), 'rounded');
  const eq = /[{|!]/.test(s.replace(/\\[a-z]+\{[^{}]*\}(\{[^{}]*\})?|\^\{[^{}]*\}/g, '')) ? null : /^([^=<>]+)=([^=<>]+)$/.exec(s);
  if (kind === 'equation' && eq) { add('sides swapped', `${eq[2]}=${eq[1]}`); add('right side only', eq[2], 'part only'); if (/^y$/.test(eq[1].trim())) for (const n of ['f(x)', 'g(x)', 'y(x)']) add(`${n} for y`, `${n}=${eq[2]}`); const g = /^([a-zA-Z])\((\w)\)$/.exec(eq[1].trim()); if (g) add('y for f(x)', `y=${eq[2]}`); }
  if (kind === 'expression') { if (/[a-z]/i.test(s.replace(/\\[a-z]+/gi, ''))) { add('y = expression', `y=${s}`); add('f(x) = expression', `f(x)=${s}`); } else { add('x = value', `x=${s}`); add('y = value', `y=${s}`); } if (fn) add('its own name = expression', `${fn}=${s}`); }
  return out;
};
