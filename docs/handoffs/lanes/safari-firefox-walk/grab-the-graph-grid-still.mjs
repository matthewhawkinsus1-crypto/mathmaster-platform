/*
 * GRAB THE GRAPH: THE GRID STANDS STILL WHILE THE EQUATION OVER IT CHANGES. Seven equations at eleven widths. Exit 1 if it moves.
 *   ENGINE=firefox RIG_TREE=<checkout> RIG_WORK=<work> FONTCONFIG_FILE=<checkout>/tests/browser/support/ciFonts.conf \
 *     PLAYWRIGHT_MODULE=<rig>/engine.mjs bash <rig>/in.sh node <this file> [--shots=<dir>]
 * CI's fonts matter: in narrower letters the equation keeps to one line and nothing is seen. It starts its own server (GRAB_PORT, 5297).
 */
import { spawn } from 'node:child_process';

const TREE = process.env.RIG_TREE || process.cwd();
const PORT = process.env.GRAB_PORT || '5297';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const SHOTS = process.argv.find((arg) => arg.startsWith('--shots='))?.slice(8);
const PAGE = `http://127.0.0.1:${PORT}/tests/browser/grabTheGraph.html`;
const server = spawn('npx', ['vite', '--config', 'tests/browser/grabTheGraphOn.vite.config.mjs', '--host', '127.0.0.1', '--port', PORT, '--strictPort'], { cwd: TREE, stdio: 'ignore', detached: true });
process.on('exit', () => { try { process.kill(-server.pid, 'SIGKILL'); } catch { /* gone */ } });
let up = false;
for (let attempt = 0; attempt < 240 && !up; attempt += 1) { up = await fetch(PAGE).then((r) => r.ok, () => false); if (!up) await new Promise((r) => { setTimeout(r, 500); }); }
if (!up) { console.error('the server did not start'); process.exit(2); }

const SPEC = { mode: 'match', family: 'absolute', target: { a: 1 / 3, h: 2, k: -3 }, initial: { a: 1, h: 0, k: 0 }, graphBounds: { xMin: -8, xMax: 8, yMin: -8, yMax: 8 }, prompt: 'Match the target graph.' };
const NUMBERS = [['1', '0', '0'], ['1', '1', '-2'], ['1/3', '1', '-2'], ['1/3', '0.5', '-2'], ['1/3', '-0.5', '-2.5'], ['-2.5', '-6.5', '-7.5'], ['1/3', '6.5', '-7.5']];
const WIDTHS = [1366, 1280, 1024, 900, 768, 430, 412, 390, 375, 360, 320];

const browser = await chromium.launch();
console.log(process.env.ENGINE || 'chromium', browser.version());
let moved = 0;
for (const width of WIDTHS) {
  const context = await browser.newContext({ viewport: { width, height: width < 500 ? 844 : 768 } });
  const page = await context.newPage();
  await page.goto(`${PAGE}?run=still${width}&spec=${encodeURIComponent(JSON.stringify(SPEC))}`, { waitUntil: 'networkidle', timeout: 180000 });
  await page.locator('[data-grab-the-graph] svg[data-mm-plane]').waitFor();
  await page.waitForTimeout(400);
  const boxes = page.locator('[data-grab-the-graph] input[data-mm-number-entry="fraction"]');
  const seen = [];
  for (const [index, numbers] of NUMBERS.entries()) {
    for (const [box, text] of numbers.entries()) await boxes.nth(box).fill(text);
    await page.waitForTimeout(120);
    seen.push(await page.evaluate(() => ({
      equation: document.querySelector('[data-grab-equation]').textContent,
      top: Math.round((document.querySelector('[data-grab-the-graph] svg[data-mm-plane] [data-mm-plane-part="paper"]').getBoundingClientRect().top + window.scrollY) * 10) / 10,
    })));
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/grab-${width}-${index + 1}.png` });
  }
  const by = Math.max(...seen.map((s) => s.top)) - Math.min(...seen.map((s) => s.top));
  const equations = new Set(seen.map((s) => s.equation)).size;
  const ok = by < 0.5 && equations === NUMBERS.length;
  if (!ok) moved += 1;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${width}: the grid moves ${by.toFixed(1)} px over ${equations} equations${ok ? '' : ` — ${seen.map((s) => `${s.equation} @${s.top}`).join(' ; ')}`}`);
  await context.close();
}
await browser.close();
console.log(moved ? `${moved} of ${WIDTHS.length} widths: the grid moves` : `The grid stands still at all ${WIDTHS.length} widths.`);
process.exit(moved ? 1 : 0);
