// A contact saved for a parent follow-up closes it: both teacher views, the repository's own made-up school.
// Run as firstHour.mjs is. Exit 1 on main, 0 with contact-closes-its-follow-up.patch.
import path from 'node:path';
import { mkdirSync } from 'node:fs';
const { newSchoolContext } = await import(path.join(process.env.RIG_TREE, 'tests/browser/teacherWorkflow/schoolClock.mjs'));
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE);
const SHOTS = process.env.SHOTS; if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const browser = await chromium.launch();
let wrong = 0;
const say = (ok, words) => { if (!ok) wrong += 1; console.log(`${ok ? 'ok   ' : 'WRONG'} ${words}`); };
const place = async (page, name, tab) => {
  await page.locator(`nav[aria-label="Teacher places"] [data-place="${name}"]`).locator('visible=true').first().click(); await page.waitForTimeout(700);
  if (tab) await page.locator('nav[aria-label$=" screens"] button').filter({ hasText: new RegExp(`^${tab}$`) }).first().click();
  await page.waitForTimeout(3000);
};
for (const view of ['classic', 'new']) for (const walkedAway of [false, true]) {
  const page = await (await newSchoolContext(browser, { viewport: { width: 1366, height: 768 }, deviceScaleFactor: 2, serviceWorkers: 'block' })).newPage(); page.setDefaultTimeout(25_000);
  await page.goto('http://127.0.0.1:5188/tests/browser/teacherWorkflow/index.html?reset=1&weeklyPath=ok&gradeExport=scale&conduct=1&p3StartMin=20');
  await page.getByRole('button', { name: 'Parent follow-up', exact: true }).first().click(); await page.waitForTimeout(1500);
  const text = async () => (await page.locator('main').first().innerText()).replace(/\s+/g, ' ');
  const row = page.locator('main tr, article, li').filter({ hasText: 'Arden Fernhill' }).filter({ hasText: /parent follow-up/i });
  let owed, open;
  if (view === 'classic') {
    owed = async () => { await page.locator('nav.mm-dashboard-nav').getByRole('button', { name: /Action Center( \(\d+\))?$/ }).first().click(); await page.waitForTimeout(3000); return row.count(); };
    open = () => row.first().getByRole('button', { name: 'Open Parent Contacts' }).click();
  } else {
    await page.getByRole('button', { name: /try the new teacher view/i }).click(); await page.locator('nav[aria-label="Teacher places"]').first().waitFor({ state: 'attached' }); await page.waitForTimeout(1500);
    owed = async () => { await place(page, 'grading', 'To review'); return Number((await text()).match(/(\d+) family follow-ups?/)?.[1] || 0); };
    open = async () => { await place(page, 'families'); await page.locator('main').getByRole('button', { name: 'Record contact' }).first().click(); };
  }
  const before = await owed(); if (before !== 1) throw new Error(`${view}: ${before} owed after the press: nothing is tested`);
  await open(); await page.waitForTimeout(2500);
  if (walkedAway) { // Home, back by the menu, and a contact about something else for the same student: it answers no follow-up.
    if (view === 'classic') { const menu = page.locator('nav.mm-dashboard-nav'); await menu.getByRole('button', { name: /Home$/ }).first().click(); await page.waitForTimeout(2000); await menu.getByRole('button', { name: /Parent Contacts$/ }).first().click(); await page.waitForTimeout(2500); }
    else { await place(page, 'home'); await place(page, 'families'); }
    const chooser = page.locator('form select').first(); const chosen = await chooser.evaluate((e) => e.selectedOptions[0].textContent);
    say(/Choose student/.test(chosen), `${view}: left and come back, the form is for "${chosen}"`);
    await chooser.selectOption(await chooser.locator('option').filter({ hasText: 'Fernhill' }).first().getAttribute('value'));
    await page.locator('form select').nth(2).selectOption('positiveContact'); await page.locator('form textarea').last().fill('Good news.');
    await page.getByRole('button', { name: 'Save contact' }).click(); await page.waitForTimeout(3000);
    const left = await owed(); say(left === 1, `${view}: a positive contact later, ${left} still owed`);
    await page.context().close(); continue;
  }
  const student = await page.locator('form select').first().evaluate((e) => e.selectedOptions[0].textContent);
  if (!/Fernhill/.test(student)) throw new Error(`the form came for ${student}`);
  await page.getByRole('button', { name: 'Save contact' }).click(); await page.waitForTimeout(3000);
  if (view === 'new') { const said = (await text()).match(/Families to contact \((\d+)\)/)?.[1]; say(said === '0', `new: the contact is saved, Families says ${said} to contact`); }
  const after = await owed(); say(after === 0, `${view}: the contact is saved, ${after} still owed`);
  if (view === 'classic' && after) await row.first().scrollIntoViewIfNeeded();
  if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `contact-${view}.png`) });
  await page.context().close();
}
await browser.close(); console.log(`\n${wrong} wrong`); process.exit(wrong ? 1 : 0);
