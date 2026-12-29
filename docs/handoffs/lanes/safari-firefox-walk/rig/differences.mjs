/*
 * WHAT DIFFERS FROM CHROMIUM.  node differences.mjs [walk folder] [engine ...]   (default firefox webkit)
 * One line per difference: a step that works in one engine and not the other, a different answer, a page error only
 * one has, a control that is missing or extra, a page that scrolls sideways in one only, a control whose size or
 * place moved by more than MOVED px (fonts differ between engines, so small moves are not reported).
 * A step Chromium itself fails is listed apart: it is no difference between engines. Exit 1 if nothing was compared.
 */
import fs from 'node:fs';
import { work } from './where.mjs';
const [root = `${work}/walk`, ...asked] = process.argv.slice(2); const engines = asked.length ? asked : ['firefox', 'webkit']; const MOVED = Number(process.env.MOVED || 24);
const read = (engine, size) => { const dir = `${root}/${engine}/${size}`; return fs.existsSync(dir) && fs.readdirSync(dir).some((f) => /^steps.*json$/.test(f)) ? new Map(fs.readdirSync(dir).filter((f) => /^steps.*\.json$/.test(f)).sort().flatMap((f) => JSON.parse(fs.readFileSync(`${dir}/${f}`))).map((r) => [`${r.part} / ${r.step}`, r])) : null; };
const plain = (v) => (v === undefined ? '' : typeof v === 'string' ? v : JSON.stringify(v));
// TIMES ARE COMPARED. Only these move by themselves, because the made-up school is built round the minute it is opened:
// the class buttons on the teacher's Home, and what the exit-ticket step reads (its clock is running). There a time may
// differ by up to 3 minutes; a wrong hour, half-day or zone still shows. Everything else must be equal to the minute.
const MOVES = /^button:(NOW )?Algebra (I|II)( Lab)? — Period \d \d{1,2}:\d\d [AP]M$|^warmUpAndExit \/ the (teacher opens the exit ticket|exit ticket is turned in)$/;
const TIME = /(\d{1,2}):(\d\d)( ?[AP]M)?/g;
const sameTimes = (a, b) => { if (a.replace(TIME, 't') !== b.replace(TIME, 't')) return false; const all = (v) => [...v.matchAll(TIME)].map((m) => (Number(m[1]) % 12) * 60 + Number(m[2]) + (/P/.test(m[3] || '') ? 720 : 0)); const x = all(a), y = all(b); return x.every((v, i) => Math.abs(v - y[i]) <= 3); };
const equal = (a, b, name) => a === b || (MOVES.test(name) && sameTimes(a, b));
// What a step reports: a file may differ in size between engines but not be under half or over double; a box by MOVED px.
const alike = (a, b, name, key = '') => {
  if (typeof a === 'number' && typeof b === 'number') return key === 'bytes' ? b >= a / 2 && b <= a * 2 : key === 'width' || key === 'height' ? Math.abs(a - b) <= MOVED : a === b;
  if (a && b && typeof a === 'object' && typeof b === 'object') { const keys = new Set([...Object.keys(a), ...Object.keys(b)]); return [...keys].every((k) => alike(a[k], b[k], name, k)); }
  return typeof a === 'string' && typeof b === 'string' ? equal(a, b, name) : a === b;
};
let compared = 0, found = 0; const out = (...line) => { found += 1; console.log(line.join(' | ')); };
for (const size of fs.readdirSync(`${root}/chromium`)) {
  const control = read('chromium', size); for (const [name, r] of control) if (!r.ok) console.log(`(control) ${size} | ${name} | Chromium fails it too: ${plain(r.saw).slice(0, 160)}`);
  for (const engine of engines) {
    const other = read(engine, size); if (!other) { console.log(`(not run) ${engine} ${size}`); continue; }
    for (const [name, c] of control) {
      const o = other.get(name); if (!o) { out(engine, size, name, 'NOT REACHED'); continue; } compared += 1;
      if (c.ok !== o.ok) out(engine, size, name, c.ok ? 'FAILS HERE' : 'WORKS HERE ONLY', plain(o.saw).slice(0, 200), o.picture);
      else if (!alike(c.saw, o.saw, name)) out(engine, size, name, 'ANSWERS DIFFER', `chromium ${plain(c.saw).slice(0, 160)}`, `here ${plain(o.saw).slice(0, 160)}`);
      const news = (o.problems || []).filter((p) => !(c.problems || []).includes(p)); if (news.length) out(engine, size, name, 'PAGE ERROR HERE ONLY', news[0]);
      if (!c.layout || !o.layout) continue;
      // Not differences between engines: a message that comes and goes, the hidden skip link. (So a message only one engine shows is NOT reported.)
      const steady = (l) => l.filter(([n]) => !/:(Dismiss notification|Skip to main content)$/.test(n)); c.layout.controls = steady(c.layout.controls); o.layout.controls = steady(o.layout.controls);
      if ((o.layout.sideways > 1) !== (c.layout.sideways > 1)) out(engine, size, name, 'SCROLLS SIDEWAYS', `chromium ${c.layout.sideways}px`, `here ${o.layout.sideways}px`);
      const count = (l) => l.reduce((m, [n]) => m.set(n, (m.get(n) || 0) + 1), new Map()); // a class button whose minute moved takes the control's own time, so that it is the same button
      const names = c.layout.controls.map(([n]) => n); o.layout.controls = o.layout.controls.map(([n, ...box]) => [names.includes(n) ? n : names.find((one) => MOVES.test(one) && equal(one, n, one)) || n, ...box]);
      const a = count(c.layout.controls), b = count(o.layout.controls);
      const missing = [...a].filter(([n, k]) => (b.get(n) || 0) < k).map(([n]) => n), extra = [...b].filter(([n, k]) => (a.get(n) || 0) < k).map(([n]) => n);
      if (missing.length) out(engine, size, name, `CONTROLS MISSING ${missing.length}`, missing.slice(0, 6).join(' ; ')); if (extra.length) out(engine, size, name, `CONTROLS EXTRA ${extra.length}`, extra.slice(0, 6).join(' ; '));
      // controls that share a name are paired in page order; a name whose count differs is already reported above
      const keyed = (l) => { const n = new Map(); return new Map(l.filter(([k]) => a.get(k) === b.get(k)).map(([k, ...box]) => { n.set(k, (n.get(k) || 0) + 1); return [`${k} #${n.get(k)}`, box]; })); }; const ca = keyed(c.layout.controls), ob = keyed(o.layout.controls);
      const moved = [...ca].filter(([n, box]) => ob.has(n) && box.some((v, i) => Math.abs(v - ob.get(n)[i]) > MOVED)); if (moved.length) { const [n, box] = moved[0]; out(engine, size, name, `MOVED OR RESIZED ${moved.length}`, `first: ${n}`, `chromium [${box}]`, `here [${ob.get(n)}]`); }
    }
  }
}
console.log(`${compared} steps compared, ${found} differences`); process.exitCode = compared ? 0 : 1;
