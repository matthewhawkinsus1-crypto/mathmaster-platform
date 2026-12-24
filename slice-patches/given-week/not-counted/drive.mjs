import { mkdirSync } from 'node:fs';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { openTeacherApp, openNewTeacherView } = await import('./accessibilityTeacherScreens.mjs');
const origins = { app: process.env.TEACHER_HARNESS_ORIGIN }; const OUT = 'tests/browser/artifacts/accessibility'; mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch(); const ID = '910001';
for (const view of ['classic', 'new']) for (const size of [{ width: 1366, height: 900 }, { width: 390, height: 844 }]) for (const status of ['active', 'disabled']) {
  const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 2 }); const page = await ctx.newPage(); const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  const tag = `${view}-${size.width}-${status}`;
  try {
    if (view === 'new') await openNewTeacherView(page, origins); else await openTeacherApp(page, origins, '&weeklyPath=ok');
    const name = await page.evaluate(([id, s]) => { const st = window.__mmHarnessStore; const d = st.exportDoc(`grades/${id}`); st.importDoc(`grades/${id}`, { ...d, status: s }); return `${d.lastName || ''}|${d.displayName || ''}|${d.firstName || ''}`; }, [ID, status]);
    await page.waitForTimeout(1200); await page.goto(`${origins.app}/tests/browser/teacherWorkflow/index.html?weeklyPath=ok`, { timeout: 180000 });
    await page.locator(view === 'new' ? 'nav[aria-label="Teacher places"]' : 'nav[aria-label="Teacher dashboard navigation"]').first().waitFor({ timeout: 180000 }); await page.waitForTimeout(2500);
    if (view === 'new') await page.locator('nav[aria-label="Teacher places"] [data-place="students"]').first().evaluate((b) => b.click()); else await page.locator('nav[aria-label="Teacher dashboard navigation"] button[title="Students"]').evaluate((b) => b.click());
    await page.waitForTimeout(2500); const last = name.split('|')[0] || name.split('|')[1].split(' ').pop();
    const row = page.getByRole('row', { name: new RegExp(last) }).first(); const there = await row.count();
    if (!there) { console.log(`${tag}: ${name} is not on the Students list`); await page.screenshot({ path: `${OUT}/${tag}-list.png` }); await ctx.close(); continue; }
    await row.getByRole('button', { name: 'Open', exact: true }).evaluate((b) => b.click()); await page.waitForTimeout(1500);
    await page.getByRole('tab', { name: 'My Math Path' }).or(page.getByRole('button', { name: 'My Math Path', exact: true })).first().evaluate((b) => b.click()); await page.waitForTimeout(3500);
    const read = async () => { const t = await page.locator('.mm-dashboard-content, main').first().innerText(); return JSON.stringify([...(t.match(/\d+ of \d+ (?:sessions complete|done|weekly sessions done)/g) || []), ...(t.match(/grade so far\s+[\d.]+/gi) || [])]); };
    const a = await read(); await page.screenshot({ path: `${OUT}/${tag}-overview.png`, fullPage: true });
    await page.getByRole('button', { name: 'Path', exact: true }).last().evaluate((b) => b.click()); await page.waitForTimeout(1500); const b = await read(); await page.screenshot({ path: `${OUT}/${tag}-path.png`, fullPage: true });
    console.log(`${tag}: overview ${a} | Path tab ${b} | errors ${errors.length} ${errors[0] || ''}`);
  } catch (e) { console.log(`${tag}: COULD NOT ${e.message.split('\n')[0]}`); await page.screenshot({ path: `${OUT}/${tag}-stuck.png` }); }
  await ctx.close();
}
await browser.close();
