// A double click on a button of the Parent Follow-Up card is for one student: both teacher views, the repository's own made-up
// school, three students listed. Run as firstHour.mjs is. Exit 1 on main. "Take off this list" is read where the card has it.
import path from 'node:path';
import { mkdirSync } from 'node:fs';
const { newSchoolContext } = await import(path.join(process.env.RIG_TREE, 'tests/browser/teacherWorkflow/schoolClock.mjs'));
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE);
const SHOTS = process.env.SHOTS; if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const browser = await chromium.launch();
let wrong = 0;
const say = (ok, words) => { if (!ok) wrong += 1; console.log(`${ok ? 'ok   ' : 'WRONG'} ${words}`); };
for (const view of ['classic', 'new']) for (const name of ['Mark contacted', 'Take off this list']) {
  const page = await (await newSchoolContext(browser, { viewport: { width: 1366, height: 768 }, serviceWorkers: 'block' })).newPage(); page.setDefaultTimeout(25_000);
  await page.goto('http://127.0.0.1:5188/tests/browser/teacherWorkflow/index.html?reset=1&weeklyPath=ok&gradeExport=scale&conduct=1&p3StartMin=20');
  const add = page.getByRole('button', { name: 'Parent follow-up', exact: true }); await add.first().waitFor();
  for (const at of [0, 1, 2]) { await add.nth(at).click(); await page.waitForTimeout(700); }
  if (view === 'new') {
    await page.getByRole('button', { name: /try the new teacher view/i }).click(); await page.locator('nav[aria-label="Teacher places"]').first().waitFor({ state: 'attached' }); await page.waitForTimeout(1500);
    const chooser = page.locator('.tn-class__select'); await chooser.selectOption(await chooser.locator('option').filter({ hasText: /Algebra II — Period 3/ }).first().getAttribute('value')); await page.waitForTimeout(1500);
    await page.locator('nav[aria-label="Teacher places"] [data-place="grading"]').locator('visible=true').first().click(); await page.waitForTimeout(700);
    await page.locator('nav[aria-label$=" screens"] button').filter({ hasText: /^To review$/ }).first().click(); await page.waitForTimeout(2500);
    await page.locator('summary').filter({ hasText: 'Productivity review and notes' }).click(); await page.waitForTimeout(1500);
  }
  const card = page.getByText(/^Requires repeated teacher-confirmed/).locator('..'); await card.waitFor();
  const listed = () => card.getByRole('button', { name: 'Mark contacted' }).count();
  if (await listed() !== 3) throw new Error(`${view}: ${await listed()} students listed, not 3`);
  const button = card.getByRole('button', { name, exact: true });
  if (!await button.count()) { console.log(`      ${view}: no "${name}" on this card`); await page.context().close(); continue; }
  // As a hand does it: the second press a fifth of a second after the first, the pointer still.
  await button.first().evaluate((e) => scrollTo({ top: scrollY + e.getBoundingClientRect().top - 300, behavior: 'instant' })); await page.waitForTimeout(600); const box = await button.first().boundingBox(); await page.mouse.move(box.x + 12, box.y + box.height / 2);
  await page.mouse.down({ clickCount: 1 }); await page.mouse.up({ clickCount: 1 }); await page.waitForTimeout(200);
  if (process.env.WHERE) console.log('      200 ms on:', await page.evaluate(([x, y]) => { const e = document.elementFromPoint(x, y); return `${e?.tagName} ${e?.textContent.slice(0, 60)} | scroll ${scrollY}`; }, [box.x + 12, box.y + box.height / 2]), '| listed', await listed());
  await page.mouse.down({ clickCount: 2 }); await page.mouse.up({ clickCount: 2 }); await page.waitForTimeout(1500);
  say(await listed() === 2, `${view}: a double click on "${name}" leaves ${await listed()} of 3 listed`);
  if (await listed() < 2) { await page.context().close(); continue; }
  await button.first().click(); await page.waitForTimeout(1200);
  say(await listed() === 1, `${view}: then a single click leaves ${await listed()}`);
  await button.first().focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(1200);
  say(await listed() === 0, `${view}: then Enter leaves ${await listed()}`);
  await page.context().close();
}
await browser.close(); console.log(`\n${wrong} wrong`); process.exit(wrong ? 1 : 0);
