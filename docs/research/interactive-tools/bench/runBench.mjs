/*
 * node docs/research/interactive-tools/bench/runBench.mjs <built dir> <out.json> [cores]
 *   build first: see the README's "How to run the bench".
 * Runs one scene at a time (they would steal time from each other), 3 s each.
 * CPU throttle = Chrome's Emulation.setCPUThrottlingRate: it slows the PAGE'S
 * MAIN THREAD only. The software GPU and the raster threads are not slowed.
 */
import { createServer } from 'node:http'; import { readFileSync, writeFileSync } from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { createRequire } from 'node:module';
const require = createRequire('/opt/node22/lib/node_modules/'); const { chromium } = require('playwright');
const [dir, out] = process.argv.slice(2);
const server = createServer((req, res) => { try { const f = path.join(dir, new URL(req.url, 'http://x').pathname); res.setHeader('content-type', f.endsWith('.js') ? 'text/javascript' : 'text/html'); res.end(readFileSync(f)); } catch { res.statusCode = 404; res.end(); } }).listen(0); const port = server.address().port;
const cases = process.env.CASES ? process.env.CASES.split(' ') : ['planes:svg', 'planes:canvas', 'planes:webgl', 'surface:svg:30', 'surface:canvas:30', 'surface:webgl:30', 'surface:canvas:60', 'surface:webgl:60', 'cubes:svg:100', 'cubes:canvas:100', 'cubes:webgl:100', 'cubes:svg:500', 'cubes:canvas:500', 'cubes:webgl:500', 'cubes:webgl:2000', 'solid:webgl'];
const rates = (process.env.RATES || '1 4 6').split(' ').map(Number), ms = Number(process.env.MS || 2500);
const at = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(s.length * p))]; };
const b = await chromium.launch({ channel: 'chromium', args: ['--enable-precise-memory-info'] }); const rows = [];
for (const c of cases) for (const rate of rates) {
  const [scene, draw, n = ''] = c.split(':'); const page = await b.newPage({ viewport: { width: 1366, height: 768 } }); const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate }); await cdp.send('Performance.enable');
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(`http://127.0.0.1:${port}/index.html?scene=${scene}&draw=${draw}&n=${n}${process.env.EXTRA || ''}`); await page.waitForFunction(() => window.__bench?.gap.length > 5, null, { timeout: 60000 });
  const met = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
  await page.evaluate(() => { window.__bench.gap.length = 0; window.__bench.js.length = 0; }); const m0 = await met(); await page.waitForTimeout(ms); const m1 = await met();
  const d = await page.evaluate(() => ({ ...window.__bench, first: window.__firstFrame, heap: performance.memory.usedJSHeapSize / 1048576, info: window.__info?.() })); const frames = d.gap.length;
  const row = { case: c, throttle: rate, fps: +(1000 * frames / d.gap.reduce((x, y) => x + y, 0)).toFixed(1), gapP50: +at(d.gap, .5).toFixed(1), gapP95: +at(d.gap, .95).toFixed(1), over33: +(100 * d.gap.filter((g) => g > 34).length / frames).toFixed(0), jsP50: +at(d.js, .5).toFixed(2), mainPerFrame: +(1000 * (m1.TaskDuration - m0.TaskDuration) / frames).toFixed(1), firstFrame: Math.round(d.first), heapMB: +d.heap.toFixed(1), drawCalls: d.info?.calls, triangles: d.info?.triangles, errors: errors.length ? errors : undefined };
  rows.push(row); console.log(Object.values(row).filter((v) => v !== undefined).join('\t'));
  if (process.env.SHOT && rate === 1) await page.screenshot({ path: path.join(process.env.SHOT, c.replaceAll(':', '-') + '.png'), clip: { x: 0, y: 0, width: 900, height: 560 } }); await page.close();
}
writeFileSync(out, JSON.stringify({ browser: b.version(), cpu: os.cpus()[0].model, cores: process.env.CORES || os.cpus().length, renderer: 'SwiftShader (software)', msPerCase: ms, rows }, null, 1)); await b.close(); server.close();
