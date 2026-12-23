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
const same = (v) => plain(v).replace(/"bytes":\d+/g, '').replace(/"(width|height)":\d+/g, '').replace(/\d+:\d\d( left)?/g, 't');
let compared = 0, found = 0; const out = (...line) => { found += 1; console.log(line.join(' | ')); };
for (const size of fs.readdirSync(`${root}/chromium`)) {
  const control = read('chromium', size); for (const [name, r] of control) if (!r.ok) console.log(`(control) ${size} | ${name} | Chromium fails it too: ${plain(r.saw).slice(0, 160)}`);
  for (const engine of engines) {
    const other = read(engine, size); if (!other) { console.log(`(not run) ${engine} ${size}`); continue; }
    for (const [name, c] of control) {
      const o = other.get(name); if (!o) { out(engine, size, name, 'NOT REACHED'); continue; } compared += 1;
      if (c.ok !== o.ok) out(engine, size, name, c.ok ? 'FAILS HERE' : 'WORKS HERE ONLY', plain(o.saw).slice(0, 200), o.picture);
      else if (same(c.saw) !== same(o.saw)) out(engine, size, name, 'ANSWERS DIFFER', `chromium ${plain(c.saw).slice(0, 160)}`, `here ${plain(o.saw).slice(0, 160)}`);
      const news = (o.problems || []).filter((p) => !(c.problems || []).includes(p)); if (news.length) out(engine, size, name, 'PAGE ERROR HERE ONLY', news[0]);
      if (!c.layout || !o.layout) continue;
      // Not differences between engines: the minute the school was opened, a message that comes and goes, the hidden skip link.
      const steady = (l) => l.filter(([n]) => !/:(Dismiss notification|Skip to main content)$/.test(n)).map(([n, ...box]) => [n.replace(/\d{1,2}:\d\d( [AP]M)?/g, 't'), ...box]); c.layout.controls = steady(c.layout.controls); o.layout.controls = steady(o.layout.controls);
      if ((o.layout.sideways > 1) !== (c.layout.sideways > 1)) out(engine, size, name, 'SCROLLS SIDEWAYS', `chromium ${c.layout.sideways}px`, `here ${o.layout.sideways}px`);
      const count = (l) => l.reduce((m, [n]) => m.set(n, (m.get(n) || 0) + 1), new Map()); const a = count(c.layout.controls), b = count(o.layout.controls);
      const missing = [...a].filter(([n, k]) => (b.get(n) || 0) < k).map(([n]) => n), extra = [...b].filter(([n, k]) => (a.get(n) || 0) < k).map(([n]) => n);
      if (missing.length) out(engine, size, name, `CONTROLS MISSING ${missing.length}`, missing.slice(0, 6).join(' ; ')); if (extra.length) out(engine, size, name, `CONTROLS EXTRA ${extra.length}`, extra.slice(0, 6).join(' ; '));
      // controls that share a name are paired in page order; a name whose count differs is already reported above
      const keyed = (l) => { const n = new Map(); return new Map(l.filter(([k]) => a.get(k) === b.get(k)).map(([k, ...box]) => { n.set(k, (n.get(k) || 0) + 1); return [`${k} #${n.get(k)}`, box]; })); }; const ca = keyed(c.layout.controls), ob = keyed(o.layout.controls);
      const moved = [...ca].filter(([n, box]) => ob.has(n) && box.some((v, i) => Math.abs(v - ob.get(n)[i]) > MOVED)); if (moved.length) { const [n, box] = moved[0]; out(engine, size, name, `MOVED OR RESIZED ${moved.length}`, `first: ${n}`, `chromium [${box}]`, `here [${ob.get(n)}]`); }
    }
  }
}
console.log(`${compared} steps compared, ${found} differences`); process.exitCode = compared ? 0 : 1;
