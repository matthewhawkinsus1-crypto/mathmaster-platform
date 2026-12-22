/* node realTool.mjs <built dir> <screenshot dir>: does the tool fit 1366x768, and what does one turn cost? */
import { createServer } from 'node:http'; import { readFileSync } from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright'); const [dir, shots] = process.argv.slice(2);
const types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.woff2': 'font/woff2' };
const server = createServer((q, r) => { try { const f = path.join(dir, new URL(q.url, 'http://x').pathname); r.setHeader('content-type', types[path.extname(f)] || 'application/octet-stream'); r.end(readFileSync(f)); } catch { r.statusCode = 404; r.end(); } }).listen(0);
const url = `http://127.0.0.1:${server.address().port}/realTool.html`; const b = await chromium.launch({ channel: 'chromium' });
for (const height of [768, 657]) { // the whole screen, and what is left under Chrome's own bars (657: src/platform/supports/hints/hintPanelReveal.js)
  const p = await b.newPage({ viewport: { width: 1366, height } }); await p.goto(url); const svg = p.locator('.mathmaster-threeplane-viewport svg'); await svg.waitFor(); await p.waitForTimeout(800);
  const box = (sel) => p.locator(sel).first().evaluate((e) => { const r = e.getBoundingClientRect(); return { top: Math.round(r.top + scrollY), bottom: Math.round(r.bottom + scrollY), width: Math.round(r.width) }; });
  console.log(JSON.stringify({ height, page: await p.evaluate(() => document.documentElement.scrollHeight), equations: await box('.mathmaster-threeplane-equations'), model: await box('.mathmaster-threeplane-viewport svg'), resetRow: await box('.mathmaster-threeplane-viewport .mathmaster-reduction-button-row'), choices: await box('.mathmaster-threeplane-choice-field'), check: await box('button:visible:has-text("Submit")') }));
  await p.screenshot({ path: path.join(shots, `today-three-planes-1366x${height}.png`) });
  // A full turn by the arrow keys (0.1 rad each): is any plane drawn outside the picture?
  await svg.focus(); await p.keyboard.press('Home'); let cut = 0, worst = 0;
  for (let i = 0; i < 63; i++) { await p.keyboard.press('ArrowRight'); const over = await svg.evaluate((e) => { const m = e.getScreenCTM(), r = e.getBoundingClientRect(), y = [...e.querySelectorAll('polygon')].flatMap((g) => [...g.points].map((q) => q.y * m.d + m.f)); return Math.max(0, r.top - Math.min(...y), Math.max(...y) - r.bottom); }); if (over > 1) cut++; worst = Math.max(worst, over); }
  console.log(JSON.stringify({ height, views: 63, viewsWithAPlaneCutOff: cut, worstPx: Math.round(worst) }));
  if (height === 768) await p.screenshot({ path: path.join(shots, 'today-three-planes-whole-page.png'), fullPage: true }); await p.close();
}
for (const rate of [1, 4, 6]) { // the student turning the model with the mouse, one move a frame
  const p = await b.newPage({ viewport: { width: 1366, height: 768 } }); const cdp = await p.context().newCDPSession(p); await p.goto(url); const svg = p.locator('.mathmaster-threeplane-viewport svg'); await svg.waitFor(); await svg.scrollIntoViewIfNeeded(); await cdp.send('Emulation.setCPUThrottlingRate', { rate }); await cdp.send('Performance.enable');
  const met = async () => (await cdp.send('Performance.getMetrics')).metrics.find((m) => m.name === 'TaskDuration').value; const t0 = await met();
  const gaps = await svg.evaluate((e) => new Promise((done) => { e.setPointerCapture = e.releasePointerCapture = () => {}; const r = e.getBoundingClientRect(), g = []; let last = 0, i = 0; const send = (type, x) => e.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: 1, clientX: r.left + 100 + x, clientY: r.top + 100 })); send('pointerdown', 0); const tick = (now) => { if (last) g.push(now - last); last = now; send('pointermove', ++i * 2); if (i < 150) requestAnimationFrame(tick); else { send('pointerup', 0); done(g); } }; requestAnimationFrame(tick); }));
  const s = [...gaps].sort((a, c) => a - c); console.log(JSON.stringify({ throttle: rate, fps: +(1000 * gaps.length / gaps.reduce((a, c) => a + c, 0)).toFixed(1), gapP50: +s[s.length >> 1].toFixed(1), gapP95: +s[Math.floor(s.length * .95)].toFixed(1), mainPerFrame: +(1000 * (await met() - t0) / gaps.length).toFixed(1) })); await p.close();
}
await b.close(); server.close();
