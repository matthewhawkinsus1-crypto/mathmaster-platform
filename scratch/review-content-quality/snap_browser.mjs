// Browser run of the graph-snapping finding: presses the real graph at a correct point and reads where the point lands.
import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
const [,, shot] = process.argv; const b = await chromium.launch();
const CASES = [
  ['algebra1-module3/T2_L1_Solving_Systems_by_Graphing.json', 'm3t2l1-cw-10', [[0, 25], [1, 35], [0, 40], [1, 50]], 2],
  ['algebra1-module3/T2_L1_Solving_Systems_by_Graphing.json', 'm3t2l1-pr-8', [[0, 24], [1, 32], [0, 8], [1, 20]], 1, [4, 56]],
  ['algebra1-module3/T2_L1_Solving_Systems_by_Graphing_Honors.json', 'm3t2l1h-pr-8', [[0, 40], [50, 52.5], [0, 25], [20, 33]], 1, [100, 65]],
  ['algebra1-module3/T2_L1_Solving_Systems_by_Graphing.json', 'm3t2l1-cw-10', [[0, 25], [5, 75], [0, 40], [5, 90]], 2],
];
for (const [lesson, q, pts, kind, sol] of CASES) {
  const p = await b.newPage({ viewport: { width: 1366, height: 1600 }, deviceScaleFactor: 1 });
  await p.goto(`http://127.0.0.1:5199/scratch/review-content-quality/lessonWalkthrough.html?lesson=${lesson}&q=${q}&run=snap`);
  await p.waitForFunction(() => window.__walk || window.__walkError, null, { timeout: 60000 });
  await p.waitForSelector('svg[role], [data-constraint-index]', { timeout: 60000 });
  await p.waitForTimeout(1500);
  const skip = p.getByRole('button', { name: /skip to my question/i }); if (await skip.count()) await skip.first().click();
  if (shot === 'explore') { await p.screenshot({ path: `${process.argv[3]}/${q}.png`, fullPage: true }); console.log(q, await p.evaluate(() => [...document.querySelectorAll('svg')].map((s) => [s.getAttribute('aria-label'), s.getAttribute('viewBox'), s.className.baseVal, Math.round(s.getBoundingClientRect().width)]).filter((x) => x[3] > 200)), await p.evaluate(() => [...document.querySelectorAll('[data-constraint-index] input, [data-constraint-index] math-field')].map((i) => [i.tagName, i.getAttribute('aria-label')])), JSON.stringify(await p.evaluate((id) => window.__walk.question(id).graph, q))); await p.close(); continue; }
  const g = await p.evaluate((id) => window.__walk.question(id).graph, q);
  const svg = p.locator('svg.mathmaster-touch-surface').first(); await svg.scrollIntoViewIfNeeded();
  for (const [x, y] of pts) {
    const r = await svg.boundingBox(); const k = r.width / 560;
    const px = 42 + ((x - g.xMin) / (g.xMax - g.xMin)) * (560 - 84); const py = 380 - 42 - ((y - g.yMin) / (g.yMax - g.yMin)) * (380 - 84);
    await p.mouse.click(r.x + px * k, r.y + py * (r.height / 380)); await p.waitForTimeout(350);
  }
  const got = await p.evaluate(() => [...document.querySelectorAll('[data-constraint-index] input')].map((i) => i.value));
  const landed = [0, 1, 2, 3].map((i) => [got[2 * i], got[2 * i + 1]]);
  await p.locator('select').first().selectOption({ index: kind }); await p.waitForTimeout(200);
  if (kind === 1) { const extra = p.locator('input:visible'); const n = await extra.count(); if (n > 8) { await extra.nth(8).fill(String(sol[0])); await extra.nth(9).fill(String(sol[1])); } }
  const submit = p.getByRole('button', { name: /submit/i }).first(); if (await submit.isEnabled()) { await submit.click(); await p.waitForTimeout(700); }
  console.log(q, '| pressed', JSON.stringify(pts), '| landed', JSON.stringify(landed), '|', JSON.stringify((await p.evaluate(() => window.__walk.grades())).map((x) => [x.isCorrect, x.partialCreditPercent, (x.parts || []).map((y) => [y.id, y.isCorrect])])), '| options', JSON.stringify(await p.locator('select').first().locator('option').allTextContents()));
  await p.screenshot({ path: `${process.argv[3]}/${q}-pressed.png`, clip: { x: 120, y: 160, width: 1130, height: 900 } }); await p.close();
}
await b.close();
