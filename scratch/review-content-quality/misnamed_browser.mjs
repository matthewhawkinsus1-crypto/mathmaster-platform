// What a student sees for the probe questions of misnamed_probe.mjs. Write the probe lesson first:
//   mkdir -p teacher-import-jsons/zz-probe && node scratch/review-content-quality/misnamed_probe.mjs teacher-import-jsons/zz-probe/probe.json   (delete it afterwards)
//   npx vite --host 127.0.0.1 --port 5199 --strictPort     then     node scratch/review-content-quality/misnamed_browser.mjs <folder for pictures>
import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch(); const only = process.argv[3]?.split(',');
for (const id of only || ['factor', 'log', 'parabola', 'complex', 'sequence', 'inverse', 'matrix', 'inequalities', 'ray', 'balance', 'pair', 'fraction']) {
  const p = await b.newPage({ viewport: { width: 1200, height: 1100 }, deviceScaleFactor: 1 });
  try { await p.goto(`http://127.0.0.1:5199/scratch/review-content-quality/lessonWalkthrough.html?lesson=zz-probe/probe.json&q=probe-${id}&run=${id}`);
    await p.waitForFunction(() => window.__walk || window.__walkError, null, { timeout: 60000 }); await p.waitForTimeout(3500);
    const skip = p.getByRole('button', { name: /skip to my question/i }); if (await skip.count()) { await skip.first().click(); await p.waitForTimeout(800); }
    const text = await p.evaluate(() => document.querySelector('[data-question-id]').innerText.replace(/\s+/g, ' ')); console.log(`\n## ${id}\n${text.slice(text.indexOf('YOUR TASK') > 0 ? text.indexOf('YOUR TASK') : 0).slice(0, 900)}`);
    console.log('MATH:', (await p.evaluate(() => [...document.querySelectorAll('[data-question-id] annotation, [data-question-id] math-field')].map((x) => x.textContent || x.value).filter(Boolean))).slice(0, 14).join(' ; ').slice(0, 400));
    await p.screenshot({ path: `${process.argv[2]}/probe-${id}.png` }); } catch (e) { console.log(id, 'ERROR', e.message.slice(0, 200), await p.evaluate(() => String(window.__walkError || '')).catch(() => '')); }
  await p.close(); }
await b.close();
