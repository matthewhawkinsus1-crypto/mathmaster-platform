// Three cases, three states: today, form 1, form 2. The calculator is opened (both tools for large text).
import { openLocalOnly } from './localOnly.mjs';
const OUT = process.env.OUT; const CASES = [['tablet', 768, 1024, 1], ['zoom175', 780, 439, 1], ['text150', 1366, 768, 1.5], ['text200', 1366, 768, 2]];
const STATES = [['today', 5183], ['form1', 5181], ['form2', 5182]];
await Promise.all([1, 1.5, 2].map(async (text) => { const rig = await openLocalOnly({ log: `${OUT}/requests-forms.jsonl`, args: [`--blink-settings=defaultFontSize=${16 * text}`] });
  for (const [name, width, height] of CASES.filter((c) => c[3] === text)) for (const [state, port] of STATES) {
    const page = await rig.newPage({ viewport: { width, height } }); page.setDefaultTimeout(20000);
    await page.goto(`http://127.0.0.1:${port}/tests?reset=1&recovery=p0&innerScreens=1&as=student&studentId=910975`, { timeout: 90000 });
    await page.locator('article', { hasText: 'Digital SAT Math — practice test' }).first().getByRole('button', { name: 'Resume', exact: true }).click({ timeout: 90000 }); await page.getByRole('button', { name: 'Resume test' }).click(); await page.locator('[data-sat-reference-launcher]').waitFor(); await page.waitForTimeout(700);
    await page.locator('[data-graphing-calculator-launcher]').click(); await page.waitForTimeout(500); if (text > 1) { await page.locator('[data-sat-reference-launcher]').click(); await page.waitForTimeout(700); }
    const seen = await page.evaluate(() => { const col = document.querySelector('[data-secure-question-column]'); const css = getComputedStyle(col); const r = col.querySelector('main').getBoundingClientRect(); const panels = [...document.querySelectorAll('[data-exam-tool-panel]')]; let hit = 0; let all = 0; for (let x = r.left + 20; x < r.right - 19; x += 10) for (let y = Math.max(r.top, document.querySelector('[data-secure-exam-header]').getBoundingClientRect().bottom) + 5; y < Math.min(innerHeight, r.bottom); y += 10) { all += 1; if (panels.some((p) => p.contains(document.elementFromPoint(x, y)))) hit += 1; } return { question: Math.round(r.width), covered: all ? Math.round(100 * hit / all) : 100, open: panels.map((p) => p.dataset.examToolPanel).join('+') }; });
    console.log(`${name} ${state}: question ${seen.question}px, ${seen.covered}% of it covered, open: ${seen.open}`); await page.screenshot({ path: `${OUT}/form-${name}-${state}.png` }); await page.context().close();
  } await rig.close(); }));
