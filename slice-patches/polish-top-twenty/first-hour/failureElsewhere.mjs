// A contact the server refuses after the teacher has left the screen, both teacher views, the whole made-up school. As the real
// library does, the stand-in shows the contact at once and takes it back at the refusal. Printed: what Home says, and what is left on return.
import path from 'node:path';
import { mkdirSync } from 'node:fs';
const { newSchoolContext } = await import(path.join(process.env.RIG_TREE, 'tests/browser/teacherWorkflow/schoolClock.mjs'));
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE);
const { SHOTS, STAGE = 'main' } = process.env; if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const LAPTOP = { width: 1366, height: 768 }, PHONE = { width: 390, height: 844 };
const browser = await chromium.launch(); let wrong = 0, checks = 0;
const say = (ok, words) => { checks += 1; if (!ok) wrong += 1; console.log(`${ok ? 'ok   ' : 'WRONG'} ${words}`); };
for (const view of ['classic', 'new']) {
  const page = await (await newSchoolContext(browser, { viewport: LAPTOP, deviceScaleFactor: 2, serviceWorkers: 'block' })).newPage(); page.setDefaultTimeout(25_000);
  await page.route('**/teacherWorkflow/fakeFirestore.js*', async (route) => {
    const response = await route.fetch(); const text = await response.text();
    const other = text.replace(/(export const addDoc = async [^\n]*?notify\(\);) return ref; \};/, "$1 if (/^Refused/.test(data?.outcome || '')) { await new Promise((done) => { setTimeout(done, 5000); }); remove(ref.path); notify(); throw new Error('Missing or insufficient permissions.'); } return ref; };");
    if (other === text) throw new Error('the stand-in database has changed'); await route.fulfill({ response, body: other });
  });
  await page.goto('http://127.0.0.1:5188/tests/browser/teacherWorkflow/index.html?reset=1&weeklyPath=ok&gradeExport=scale&conduct=1&p3StartMin=20');
  await page.getByRole('button', { name: 'Parent follow-up', exact: true }).first().waitFor(); await page.waitForTimeout(1500);
  const places = page.locator('nav[aria-label="Teacher places"]');
  if (view === 'new') { await page.getByRole('button', { name: /try the new teacher view/i }).click(); await places.first().waitFor({ state: 'attached' }); await page.waitForTimeout(1500); }
  const go = async (where) => {
    if (view === 'classic') await page.locator('nav.mm-dashboard-nav').getByRole('button', { name: where === 'home' ? /Home$/ : /Parent Contacts$/ }).first().click();
    else await places.locator(`[data-place="${where === 'home' ? 'home' : 'families'}"]`).locator('visible=true').first().click();
    if (where === 'contacts') await page.locator('form select').first().waitFor();
  };
  const shot = async (name) => { for (const [width, size] of [['1366', LAPTOP], ['390', PHONE]]) { await page.setViewportSize(size); await page.waitForTimeout(500); if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${name}-${view}-${width}-${STAGE}.png`) }); } await page.setViewportSize(LAPTOP); await page.waitForTimeout(300); };
  const inHistory = () => page.locator('details').filter({ hasText: 'Refused outcome.' }).count();
  await go('contacts'); await page.waitForTimeout(2500);
  await page.locator('form select').first().selectOption({ index: 1 }); await page.locator('form textarea').first().fill('Notes.'); await page.locator('form textarea').last().fill('Refused outcome.'); await page.getByRole('button', { name: 'Save contact' }).click(); await page.waitForTimeout(500);
  const atOnce = await inHistory(); await go('home'); await page.waitForTimeout(5500);
  const told = (await page.locator('.mm-toast-viewport').innerText()).replace(/\s+/g, ' ').trim(); await shot('refused-elsewhere-home');
  await go('contacts'); await page.waitForTimeout(2000); const after = await inHistory(); const words = await page.locator('form textarea').evaluateAll((boxes) => boxes.map((box) => box.value));
  const beside = (await page.locator('[data-contact-unsaved]').allInnerTexts()).map((one) => one.replace(/\s+/g, ' ')); const alerts = await page.locator('form [role=alert]').count(); if (beside.length) await page.locator('[data-contact-unsaved]').first().scrollIntoViewIfNeeded(); await shot('refused-elsewhere-back');
  console.log(`      ${view}: in the history at the press ${atOnce}; Home says "${told}"; back on the form: in the history ${after}, the form holds ${JSON.stringify(words)}, beside it ${JSON.stringify(beside)}, alerts ${alerts}`);
  say(/was not saved/.test(told), `${view}: the teacher is told on the other screen`); say(beside.length === 1, `${view}: and the words are still to be had`);
  if (beside.length) { await page.locator('[data-contact-unsaved] button').click(); say((await page.locator('form textarea').last().inputValue()) === 'Refused outcome.', `${view}: and go back into the form`); }
  await page.context().close();
}
await browser.close(); console.log(`\n${checks} checks, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
