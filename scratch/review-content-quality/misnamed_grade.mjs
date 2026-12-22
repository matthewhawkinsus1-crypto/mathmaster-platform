// Presses the real Submit on the fraction and ordered-pair probes, which have no tool grader to call directly.
import { createRequire } from 'node:module'; const { chromium } = createRequire(import.meta.url)('playwright');
const b = await chromium.launch();
for (const [id, run, typed] of [['fraction', 'a', '7/12'], ['fraction', 'b', '11/12'], ['pair', 'a', '(6,1)']]) { const p = await b.newPage({ viewport: { width: 1200, height: 1100 } });
  await p.goto(`http://127.0.0.1:5199/scratch/review-content-quality/lessonWalkthrough.html?lesson=zz-probe/probe.json&q=probe-${id}&run=g${run}`); await p.waitForFunction(() => window.__walk, null, { timeout: 60000 }); await p.waitForTimeout(2500);
  const shown = await p.evaluate(() => document.querySelector('[data-question-id]').innerText.replace(/\s+/g, ' ').match(/(Fractions|Ordered Pair)(.{0,60})/)?.[0]);
  const f = p.locator('math-field').first(); if (await f.count()) { await f.click(); await p.keyboard.type(typed, { delay: 60 }); } else await p.locator('input:visible').first().fill(typed);
  await p.waitForTimeout(300); const s = p.getByRole('button', { name: /^submit/i }).last(); const on = await s.isEnabled(); if (on) await s.click(); await p.waitForTimeout(900);
  console.log(id, '| screen:', shown, '| typed', typed, '| submit enabled', on, '|', JSON.stringify((await p.evaluate(() => window.__walk.grades())).map((x) => [x.isCorrect, x.partialCreditPercent, String(JSON.stringify(x.details)).slice(0, 200)]))); await p.screenshot({ path: `${process.argv[2]}/probe-${id}-${run}-graded.png` }); await p.close(); }
await b.close();
