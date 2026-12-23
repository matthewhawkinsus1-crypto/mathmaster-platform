// WARM THE DEV SERVER BEFORE A DRIVER STARTS, so that a cold server on a busy machine is not mistaken for a broken page.
//   node warm.mjs <the driver's command line>      in the checkout; called by ci.mjs, drivers.mjs and in.sh
// It asks for each page the driver names (tests/browser/*.html), and for every file that page imports, and waits for the answers:
// the server then has them ready. No browser is opened, no test's own time limit is touched, and it can never fail a run:
// if it cannot warm something it says so, and the driver starts all the same.
import fs from 'node:fs'; import path from 'node:path';
const words = process.argv.slice(2).join(' '); const file = words.match(/\S*tests\/browser\/\S+\.mjs/)?.[0]; const LIMIT = Number(process.env.RIG_WARM_S || 90) * 1000; const began = Date.now();
if (!file || !fs.existsSync(file)) process.exit(0);
const tree = path.resolve(file).split('/tests/browser/')[0]; const text = fs.readFileSync(file, 'utf8');
const given = (name) => words.match(new RegExp(`\\b${name}=(\\S+)`))?.[1] || process.env[name];
const origins = [...new Set([given('AUDIT_ORIGIN'), given('TEACHER_HARNESS_ORIGIN'), ...(text.match(/http:\/\/(?:127\.0\.0\.1|localhost):\d+/g) || [])].filter(Boolean).map((o) => o.replace('localhost', '127.0.0.1').replace(/\/$/, '')))].filter((o) => /^http:\/\/127\.0\.0\.1:\d+$/.test(o));
const pages = [...new Set((text.match(/[\w/.-]+\.html/g) || []).map((p) => `tests/browser/${p.replace(/^.*tests\/browser\//, '').replace(/^[./]+/, '')}`))].filter((p) => fs.existsSync(path.join(tree, p)));
const get = async (url, ms = 30000) => { try { const r = await fetch(url, { signal: AbortSignal.timeout(Math.max(1, Math.min(ms, LIMIT - (Date.now() - began)))), headers: { accept: '*/*' } }); return { there: true, ok: r.ok, type: r.headers.get('content-type') || '', body: await r.text() }; } catch { return { ok: false, type: '', body: '' }; } };
// Vite has written every import as an address already: from "/src/…", import "/…", import("/…"), and a page's <script src="/…">.
const wanted = (body) => [...body.matchAll(/(?:from\s*|import\s*\(?\s*|src=)["'](\/[^"'\s]+)["']/g)].map((m) => m[1]).filter((u) => !u.startsWith('//'));
for (const origin of origins) {
  if (!(await get(origin, 3000)).there) continue; // nobody there yet: the driver starts that server itself
  for (const page of pages) {
    const mark = `${process.env.RIG_WARM_MARKS || ''}`; const key = `${origin}/${page}\n`; if (mark && fs.existsSync(mark) && fs.readFileSync(mark, 'utf8').includes(key)) continue;
    // More than one round: the server may meet a new package on the way, prepare it, and give it a new address.
    let bad = 0, seen = new Set(), rounds = 0, before;
    do {
      before = seen.size; bad = 0; rounds += 1; const round = new Set([`/${page}`]); let next = [...round];
      while (next.length && Date.now() - began < LIMIT) {
        const some = next.splice(0, 24); const answers = await Promise.all(some.map((u) => get(origin + u)));
        for (const a of answers) { if (!a.ok) { bad += 1; continue; } if (!/javascript|html/.test(a.type)) continue; for (const u of wanted(a.body)) if (!round.has(u)) { round.add(u); next.push(u); } }
      }
      for (const u of round) seen.add(u);
    } while ((seen.size !== before && rounds < 4) && Date.now() - began < LIMIT);
    console.log(`[rig] warmed ${origin}/${page}: ${seen.size} files, ${((Date.now() - began) / 1000).toFixed(1)} s${bad ? `, ${bad} not answered` : ''}${Date.now() - began >= LIMIT ? ', stopped at its limit' : ''}`);
    if (mark) fs.appendFileSync(mark, key);
  }
}
