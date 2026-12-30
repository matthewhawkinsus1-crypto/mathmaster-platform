import { NEW, chromium, classicTabs, context, fs, goClassic, goNew, measure, open, slug } from './lib.mjs';
const [view, size, out] = process.argv.slice(2); const [w, h] = size.split('x').map(Number); const dir = `${out}/${view}-${size}`; fs.mkdirSync(dir, { recursive: true });
const browser = await chromium.launch({ args: ['--no-sandbox'] }); const c = await context(browser, view, w, h);
let page = await open(c, 'reset=1&weeklyPath=ok&gradeExport=scale&fullClass=1&p3StartMin=20'); const rows = [];
const list = view === 'new' ? NEW : (await classicTabs(page)).map((t) => [t]);
for (const s of list) {
  const row = { view, size, screen: s.join(' / ') };
  try { if (view === 'new') await goNew(page, ...s); else await goClassic(page, s[0]); await page.evaluate(() => scrollTo(0, 0)); await page.waitForTimeout(150);
    Object.assign(row, await measure(page)); await page.screenshot({ path: `${dir}/${slug(row.screen)}.png` });
    await page.screenshot({ path: `${dir}/${slug(row.screen)}-long.png`, clip: { x: 0, y: 0, width: w, height: Math.min(h * 4, Math.ceil(row.screens * h)) }, fullPage: true });
  } catch (e) { row.error = e.message.split('\n')[0].slice(0, 200); }
  rows.push(row); console.log(JSON.stringify(row));
}
fs.writeFileSync(`${out}/${view}-${size}.json`, JSON.stringify(rows, null, 1)); await browser.close();
