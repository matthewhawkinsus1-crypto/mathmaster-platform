// The math keyboard a student opens with its button, with a tool open: how many of its keys can be pressed? In-memory pages (port O).
import { openLocalOnly } from './localOnly.mjs';
const O = process.env.O; const OUT = process.env.OUT; const NAME = process.env.NAME; const rig = await openLocalOnly({ log: `${OUT}/requests-mk.jsonl` });
const keys = (page) => page.evaluate(() => { const k = document.querySelector('.ML__keyboard'); const all = [...(k?.querySelectorAll('.MLK__keycap, .ML__keycap, [class*=keycap]') || [])].filter((n) => { const r = n.getBoundingClientRect(); return r.width > 4 && r.height > 4 && r.top < innerHeight; }); return `${all.filter((n) => { const r = n.getBoundingClientRect(); const t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return t && k.contains(t); }).length} of ${all.length} keys free (layer ${k ? getComputedStyle(k.querySelector('.MLK__backdrop') || k).zIndex + '/' + getComputedStyle(k).zIndex : '-'})`; });
const press = async (page) => { const b = page.locator('[aria-label*="keyboard" i]').locator('visible=true').first(); await b.click({ timeout: 8000 }); await page.waitForTimeout(900); };
for (const [width, height] of [[1366, 768], [1024, 768], [780, 439], [390, 844]]) {
  const page = await rig.newPage({ viewport: { width, height } }); page.setDefaultTimeout(15000);
  try { await page.goto(`${O}/tests/browser/assignmentGraphingCalculator.html?calc=graphing&sheet=1`, { timeout: 90000 }); const b = page.getByRole('button', { name: /References/ }).first(); await b.waitFor({ state: 'attached', timeout: 60000 }); await page.waitForTimeout(500);
    await press(page); const alone = await keys(page); await b.evaluate((n) => n.click()); await page.waitForTimeout(700); const withSheet = await keys(page); await page.screenshot({ path: `${OUT}/mk-${NAME}-${width}.png` }); console.log(`${NAME} assignment ${width}x${height}: alone ${alone}; sheet open ${withSheet}`);
  } catch (e) { console.log(`${NAME} assignment ${width}: ${e.message.split('\n')[0].slice(0, 120)}`); await page.screenshot({ path: `${OUT}/mk-${NAME}-${width}-X.png` }); } await page.context().close();
}
for (const [width, height] of [[1366, 768], [1024, 768]]) for (const tool of ['[data-sat-reference-launcher]', '[data-graphing-calculator-launcher]']) {
  const page = await rig.newPage({ viewport: { width, height } }); page.setDefaultTimeout(15000);
  try { await page.goto(`${O}/tests?reset=1&recovery=p0&innerScreens=1&as=student&studentId=910975`, { timeout: 90000 }); await page.locator('article', { hasText: 'Digital SAT Math — practice test' }).first().getByRole('button', { name: 'Resume', exact: true }).click({ timeout: 60000 }); await page.getByRole('button', { name: 'Resume test' }).click(); await page.locator(tool).waitFor(); await page.waitForTimeout(700);
    await page.locator(tool).click(); await page.waitForTimeout(500); await press(page); console.log(`${NAME} practice test ${width}, ${tool.includes('sat') ? 'sheet' : 'calculator'} open: ${await keys(page)}`); await page.screenshot({ path: `${OUT}/mk-${NAME}-test-${width}-${tool.includes('sat') ? 'sheet' : 'calc'}.png` });
  } catch (e) { console.log(`${NAME} test ${width}: ${e.message.split('\n')[0].slice(0, 120)}`); } await page.context().close();
}
await rig.close();
