// Work View with the reference sheet open (in-memory page, port O): what of the work is under the sheet, and can the keys be pressed?
import { openLocalOnly } from './localOnly.mjs';
const { O, OUT, NAME } = process.env; const rig = await openLocalOnly({ log: `${OUT}/requests-wv.jsonl` });
for (const [width, height] of [[390, 844], [667, 375], [780, 439], [1024, 500], [768, 1024], [1024, 768], [1366, 768]]) for (const tool of ['', '&tool=dataModelingLab']) {
  const page = await rig.newPage({ viewport: { width, height } }); page.setDefaultTimeout(12000);
  try {
    await page.goto(`${O}/tests/browser/assignmentGraphingCalculator.html?calc=graphing&sheet=1${tool}`, { timeout: 90000 }); const b = page.getByRole('button', { name: /References/ }).first(); await b.waitFor({ state: 'attached', timeout: 60000 }); await page.waitForTimeout(600);
    await b.evaluate((n) => n.click()); await page.locator('[data-reference-sheet]').waitFor(); await page.waitForTimeout(400); const opener = page.locator('button', { hasText: 'Open Work View' });
    if (!await opener.count()) { console.log(`${NAME} ${width}x${height} ${tool ? 'tool  ' : 'answer'} has no Work View`); await page.context().close(); continue; }
    await opener.first().evaluate((n) => n.click()); await page.locator('.mathmaster-work-view-host[data-open="true"]').waitFor(); await page.waitForTimeout(600);
    // TRY=1: a throwaway style that ends Work View where the sheet begins.
    if (process.env.TRY) { await page.addStyleTag({ content: `.mathmaster-work-view-host[data-open="true"] { right: ${width < 720 ? '50vw' : '440px'} !important; }` }); await page.waitForTimeout(500); }
    const box = page.locator('.mathmaster-work-view-host[data-open="true"] :is(math-field, input:not([type=radio]):not([type=checkbox]))').first(); const seen = {};
    if (tool) for (let step = 2; step <= 5 && !(await box.count()); step += 1) { await page.locator('.mathmaster-work-view-host[data-open="true"] button', { hasText: new RegExp(`^${step}(:|$)`) }).first().evaluate((n) => n.click()).catch(() => {}); await page.waitForTimeout(400); }
    Object.assign(seen, await page.evaluate(async () => {
      const host = document.querySelector('.mathmaster-work-view-host[data-open="true"]'); const s = document.querySelector('[data-reference-sheet]'); const frames = () => new Promise((d) => requestAnimationFrame(() => requestAnimationFrame(d)));
      const whole = async (n) => { if (!n) return 'none'; let best = 0; for (const block of ['center', 'start', 'end']) { n.scrollIntoView({ block, behavior: 'instant' }); await frames(); const r = n.getBoundingClientRect(); best = Math.max(best, [0.05, 0.5, 0.95].filter((f) => { const t = document.elementFromPoint(r.left + r.width * f, r.top + r.height / 2); return t && (n.contains(t) || t.contains(n)) && !s.contains(t); }).length); } return best === 3 ? 'yes' : `${best}/3`; };
      const visible = (n) => n.checkVisibility() && n.getBoundingClientRect().width > 20; const out = { sheet: s.dataset.referenceSheet };
      out.box = await whole([...host.querySelectorAll('math-field, input:not([type=radio]):not([type=checkbox])')].find(visible)); out.submit = await whole([...host.querySelectorAll('button')].filter((n) => /^(Submit|Check)/.test(n.innerText.trim()) && visible(n)).pop()); out.close = await whole([...host.querySelectorAll('button')].filter((n) => /^Close/.test((n.getAttribute('aria-label') || n.innerText).trim()) && visible(n))[0]);
      return out; }));
    if (await box.count()) { await box.focus(); await page.waitForTimeout(500); }
    seen.keypad = await page.evaluate(() => { const k = document.querySelector('.mathmaster-mobile-numeric-keypad'); if (!k) return 'none'; const all = [...k.querySelectorAll('button')]; return `${all.filter((n) => { const r = n.getBoundingClientRect(); return n.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)); }).length}/${all.length} free`; });
    await page.screenshot({ path: `${OUT}/wv-${NAME}-${width}${tool ? '-tool' : ''}.png` }); console.log(`${NAME} ${width}x${height} ${tool ? 'tool  ' : 'answer'} ${JSON.stringify(seen)}`);
  } catch (e) { if (page.isClosed()) break; console.log(`${NAME} ${width} ${tool}: ${e.message.split('\n')[0].slice(0, 130)}`); await page.screenshot({ path: `${OUT}/wv-${NAME}-${width}-X.png` }); } await page.context().close(); }
await rig.close();
