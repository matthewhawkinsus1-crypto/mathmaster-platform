// The extractor's own control: today's laid-out pages (kept by print.mjs) turned into a PDF with real text by the browser's
// own print. Not a proposal; it gives the extractor text to read, with today's known faults in it.
// bash in.sh node control.mjs <port> <printed dir> <outdir> [only] [plant]
import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
const { chromium } = await import(`${process.env.RIG}/engine.mjs`);
const [port, from, out, only = '', plant = ''] = process.argv.slice(2); mkdirSync(out, { recursive: true });
const jobs = readdirSync(from).filter((f) => f.endsWith('.html.json') && f.includes(only));
await Promise.all(Array.from({ length: 4 }, async () => {
  const b = await chromium.launch(); const p = await b.newPage(); await p.goto(`http://127.0.0.1:${port}/index.html`);
  await p.addStyleTag({ content: '@page{size:8.5in 11in;margin:0} body{margin:0} body>div:not(#root){break-after:page}' });
  for (let f; (f = jobs.pop());) {
    let pages = JSON.parse(readFileSync(`${from}/${f}`)); if (plant) pages = pages.map((h, i) => (i ? h : h.replace('</article>', `${plant}</article>`)));
    await p.evaluate((h) => { document.body.innerHTML = h.join(''); }, pages); await p.evaluate(() => document.fonts.ready);
    writeFileSync(`${out}/${f.replace('.html.json', '.pdf')}`, await p.pdf({ preferCSSPageSize: true, printBackground: true, tagged: true }));
  }
  await b.close();
}));
