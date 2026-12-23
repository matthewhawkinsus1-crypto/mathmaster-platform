// STAAR mode (a practice section): where the question, the References window and the calculator sit, at each size.
// The repository's in-memory school (tests/browser/accessibilityAppHarness.vite.config.mjs, port 5188), not the emulators.
import fs from 'node:fs';
import { openLocalOnly } from './localOnly.mjs';
const OUT = process.env.OUT || '/tmp/secure-test-squeeze'; fs.mkdirSync(OUT, { recursive: true });
const AS = 'as=student&studentId=910004&questions=staar&server=1'; const O = 'http://127.0.0.1:5188';
const rig = await openLocalOnly({ log: `${OUT}/requests-staar.jsonl` });
const read = (page) => page.evaluate(() => {
  const r = (n) => { const b = n?.getBoundingClientRect(); return b && b.width ? [b.left, b.top, b.right, b.bottom].map(Math.round) : null; };
  const q = r(document.querySelector('.staar-question')); const refs = r(document.querySelector('.staar-floating:not([data-staar-calculator-chooser])')); const calc = r(document.querySelector('[data-graphing-calculator]'));
  const hit = [0, 0]; const card = document.querySelector('.staar-question');
  for (let x = q[0] + 10; x < q[2]; x += 20) for (let y = Math.max(q[1], 0) + 10; y < Math.min(q[3], innerHeight); y += 20) { hit[1] += 1; if (!card.contains(document.elementFromPoint(x, y))) hit[0] += 1; }
  return { question: q, width: q[2] - q[0], refs, calc, covered: `${Math.round(100 * hit[0] / hit[1])}%` };
});
await Promise.all([[1366, 768], [1366, 633], [1024, 768], [390, 844]].map(async ([width, height]) => {
  const page = await rig.newPage({ viewport: { width, height }, reducedMotion: 'reduce' }); page.setDefaultTimeout(15000);
  try {
    await page.goto(`${O}/tests/browser/teacherWorkflow/index.html?${AS}&reset=1`, { timeout: 90000 }); await page.locator('nav[aria-label="Student navigation"]').first().waitFor({ timeout: 90000 });
    await page.goto(`${O}/assignments/a-today/practice/1?${AS}`); await page.locator('.staar-question math-field').first().waitFor({ timeout: 60000 }); await page.waitForTimeout(800);
    const tool = async (id) => { const b = page.locator(`[data-staar-tool="${id}"]`); if (!await b.isVisible().catch(() => false)) await page.locator('[data-staar-tool="toolsMenu"]').click(); await page.locator(`[data-staar-tool="${id}"]`).first().click(); await page.waitForTimeout(500); };
    const say = async (what) => console.log(`${width}x${height} ${what.padEnd(11)} ${JSON.stringify(await read(page))}`);
    await say('none'); await tool('references'); await say('references'); await page.screenshot({ path: `${OUT}/staar-${width}x${height}-references.png` });
    await page.locator('.staar-floating-close').first().click();
    await tool('calculator'); await page.locator('[data-staar-calculator-choice="graphing"]').click(); await page.locator('[data-graphing-calculator]').waitFor(); await page.waitForTimeout(500); await say('calculator');
    await tool('references').catch(() => console.log(`${width}x${height} References cannot be pressed while the calculator is open`)); await say('both'); await page.screenshot({ path: `${OUT}/staar-${width}x${height}-both.png` });
  } catch (error) { console.log(`${width}x${height} STOPPED ${error.message.split('\n')[0]}`); await page.screenshot({ path: `${OUT}/staar-${width}x${height}-STOPPED.png` }); }
}));
await rig.close();
