// bash in.sh node print.mjs <port> <models.json> <outdir> [workers]: real PDFs from the product's renderer, one browser per worker.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const { chromium } = await import(`${process.env.RIG}/engine.mjs`);
const [port, file, out, w = '4', only = ''] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const jobs = JSON.parse(readFileSync(file)).filter((j) => j.model && j.name.includes(only)).sort((a, b) => JSON.stringify(b.model).length - JSON.stringify(a.model).length);
const done = []; const errs = new Set();
await Promise.all(Array.from({ length: +w }, async () => {
  const b = await chromium.launch(); const p = await b.newPage({ deviceScaleFactor: Number(process.env.DENSITY || 1) }); p.on('pageerror', (e) => errs.add(String(e)));
  await p.goto(`http://127.0.0.1:${port}/index.html`); await p.waitForFunction('window.ready');
  if (process.env.NOSITE) await p.evaluate(() => document.querySelectorAll('link[href^="/site/"]').forEach((l) => l.remove()));
  await p.evaluate(([whole, layout]) => { window.wholeDocument = whole; window.layoutOnly = layout; window.keepHtml = true; }, [Boolean(process.env.WHOLE), Boolean(process.env.LAYOUT)]);
  for (let j; (j = jobs.shift());) {
    const row = { name: j.name, mode: j.mode };
    try { const r = await p.evaluate(async (m) => { window.keptPages.length = 0; const x = await window.makePdf(m); return { ...x, html: [...window.keptPages] }; }, j.model); writeFileSync(`${out}/${j.name}.${j.mode}.html.json`, JSON.stringify(r.html)); const buf = Buffer.from(r.b64, 'base64'); writeFileSync(`${out}/${j.name}.${j.mode}.pdf`, buf); Object.assign(row, { pages: r.pages, bytes: buf.length, ms: Math.round(r.ms) }); } catch (e) { row.error = e.message.split('\n')[0]; }
    done.push(row);
  }
  await b.close();
}));
done.sort((a, b) => (a.name + a.mode).localeCompare(b.name + b.mode)); writeFileSync(`${out}/index.json`, JSON.stringify(done, null, 1));
for (const m of ['student', 'teacher', 'answerKey']) { const r = done.filter((d) => d.mode === m); const ok = r.filter((d) => !d.error); console.log(m, ok.length, 'printed', r.length - ok.length, 'refused', ok.reduce((s, d) => s + d.pages, 0), 'pages', ok.reduce((s, d) => s + d.bytes, 0), 'bytes', Math.max(...ok.map((d) => d.ms)), 'ms slowest'); }
done.filter((d) => d.error).forEach((d) => console.log('REFUSED', d.name, d.mode, d.error)); if (errs.size) console.log([...errs]);
