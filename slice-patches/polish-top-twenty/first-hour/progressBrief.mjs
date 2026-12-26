// Parent Contacts, "Generate progress brief", both teacher views, 1366 and 390: does it say whose it is, on the screen and in what is
// copied, and does it stay when another student is chosen? Made-up school. Run as firstHour.mjs is. STAGE names the pictures.
import path from 'node:path';
import { mkdirSync } from 'node:fs';
const { newSchoolContext } = await import(path.join(process.env.RIG_TREE, 'tests/browser/teacherWorkflow/schoolClock.mjs'));
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE);
const { SHOTS, STAGE = 'patch' } = process.env; if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const browser = await chromium.launch(); let wrong = 0, checks = 0;
const say = (ok, words) => { checks += 1; if (!ok) wrong += 1; console.log(`${ok ? 'ok   ' : 'WRONG'} ${words}`); };
for (const view of ['classic', 'new']) {
  const context = await newSchoolContext(browser, { viewport: { width: 1366, height: 768 }, deviceScaleFactor: 2, serviceWorkers: 'block' }); const page = await context.newPage(); page.setDefaultTimeout(25_000);
  await page.addInitScript(() => { window.copied = []; Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (text) => { window.copied.push(text); } } }); });
  await page.goto('http://127.0.0.1:5188/tests/browser/teacherWorkflow/index.html?reset=1&weeklyPath=ok&gradeExport=scale&conduct=1&p3StartMin=20');
  await page.getByRole('button', { name: 'Parent follow-up', exact: true }).first().waitFor(); await page.waitForTimeout(1500);
  if (view === 'classic') await page.locator('nav.mm-dashboard-nav').getByRole('button', { name: /Parent Contacts$/ }).first().click();
  else {
    await page.getByRole('button', { name: /try the new teacher view/i }).click(); await page.locator('nav[aria-label="Teacher places"]').first().waitFor({ state: 'attached' }); await page.waitForTimeout(1500);
    await page.locator('nav[aria-label="Teacher places"] [data-place="families"]').locator('visible=true').first().click();
  }
  const student = page.locator('form select').first(); await student.waitFor(); await page.waitForTimeout(2500);
  await student.selectOption({ index: 1 }); await page.getByRole('button', { name: 'Generate progress brief' }).click();
  const box = page.getByLabel('Student progress brief'); await box.waitFor(); const text = await box.inputValue(); const card = box.locator('xpath=..'); const above = (await card.locator('p').first().innerText()).trim();
  console.log(`      ${view}: above it: "${above}"\n${text.split('\n').slice(0, 3).map((line) => `        ${line}`).join('\n')}`);
  say(/not for the family/.test(above), `${view}: the screen says it is not for the family`);
  await page.getByRole('button', { name: 'Copy brief' }).click(); const copied = await page.evaluate(() => window.copied.at(-1));
  say(/not for the family/.test(copied.split('\n')[1]), `${view}: so does what is copied`); say(!/not shown \(fewer/.test(copied), `${view}: no line about a class context there is not`);
  for (const [width, height] of [[1366, 768], [390, 844]]) {
    await page.setViewportSize({ width, height }); await page.waitForTimeout(600); await card.evaluate((e) => e.scrollIntoView({ block: 'center' })); await page.waitForTimeout(200); const at = await card.boundingBox();
    say(at.x >= 0 && at.x + at.width <= width, `${view} ${width}: inside the page`); if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `progress-brief-${view}-${width}-${STAGE}.png`) });
  }
  await page.setViewportSize({ width: 1366, height: 768 }); await student.selectOption({ index: 2 }); await page.waitForTimeout(500);
  say(await box.count() === 0, `${view}: with another student chosen, the first one's brief is not there to copy`); await context.close();
}
await browser.close(); console.log(`\n${checks} checks, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
