import { mkdirSync } from 'node:fs';
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { openTeacherApp, openNewTeacherView } = await import('./accessibilityTeacherScreens.mjs');
const origins = { app: process.env.TEACHER_HARNESS_ORIGIN };
const OUT = 'tests/browser/artifacts/accessibility'; mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch(); let bad = 0;
for (const size of [{ width: 1366, height: 768 }, { width: 390, height: 844 }]) for (const view of ['classic', 'new']) {
  const name = `${view} ${size.width}`;
  try {
    const ctx = await browser.newContext({ viewport: size, deviceScaleFactor: 2, timezoneId: 'America/Chicago' });
    // A summer day: the district calendar has not started, so none is in use. Only the date moves.
    await ctx.addInitScript(() => { const Real = Date; const by = Real.parse('2026-07-15T16:00:00Z') - Real.now(); class Moved extends Real { constructor(...a) { if (a.length) super(...a); else super(Real.now() + by); } static now() { return Real.now() + by; } } globalThis.Date = Moved; });
    const page = await ctx.newPage(); const errors = []; page.on('pageerror', (e) => errors.push(e.message));
    if (view === 'new') await openNewTeacherView(page, origins); else await openTeacherApp(page, origins, '');
    if (view === 'classic') await page.locator('nav[aria-label="Teacher dashboard navigation"]').getByRole('button', { name: /Pacing/ }).first().evaluate((b) => b.click());
    else { await page.locator('nav[aria-label="Teacher places"] [data-place="plan"]').first().evaluate((b) => b.click()); await page.waitForTimeout(900); await page.locator('nav.tn-tabs button').filter({ hasText: /Pacing/ }).first().evaluate((b) => b.click()); }
    const part = page.getByRole('button', { name: /^3$/ }).first(); await part.waitFor({ timeout: 30000 }); await part.click(); await page.waitForTimeout(1200);
    const box = page.locator('h3', { hasText: 'Curriculum pacing' }).locator('xpath=..'); await box.scrollIntoViewIfNeeded();
    const said = (await box.innerText()).replace(/\s+/g, ' ');
    console.log(`=== ${name}: ${said.slice(0, 700)} | page errors ${errors.length} | sideways ${await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)}`);
    await box.screenshot({ path: `${OUT}/pacing-${view}-${size.width}.png` });
    await ctx.close();
  } catch (e) { bad += 1; console.log(`=== ${name}: COULD NOT ${e.message.split('\n')[0]}`); }
}
await browser.close(); process.exit(bad ? 1 : 0);
