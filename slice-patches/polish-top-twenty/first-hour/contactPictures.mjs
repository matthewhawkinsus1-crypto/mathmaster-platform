// Parent Contacts, both teacher views, pictures at 1366 and 390: main, and the draft that empties the form at the press.
// STAGE=main or empties says which is running. A server that answers after four seconds, one that refuses, and one that never answers, as with
// no connection (the stand-in keeps the contact in its list at once, as the app's own local copy does). Made-up school.
import path from 'node:path';
import { mkdirSync } from 'node:fs';
const { newSchoolContext } = await import(path.join(process.env.RIG_TREE, 'tests/browser/teacherWorkflow/schoolClock.mjs'));
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE);
const { SHOTS, STAGE = 'empties' } = process.env; if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const LAPTOP = { width: 1366, height: 768 }, PHONE = { width: 390, height: 844 };
const browser = await chromium.launch(); let wrong = 0, checks = 0;
const say = (ok, words) => { checks += 1; if (!ok) wrong += 1; console.log(`${ok ? 'ok   ' : 'WRONG'} ${words}`); };
const WAIT = { slow: 'await new Promise((done) => { setTimeout(done, 4000); });', never: 'await new Promise(() => {});' };
const open = async (view, server) => {
  const page = await (await newSchoolContext(browser, { viewport: LAPTOP, deviceScaleFactor: 2, serviceWorkers: 'block' })).newPage(); page.setDefaultTimeout(25_000);
  await page.route('**/teacherWorkflow/fakeFirestore.js*', async (route) => {
    const response = await route.fetch(); const text = await response.text();
    const other = text.replace(/const addDoc = async \(([^)]*)\) => \{([\s\S]*?notify\(\);)/, server === 'refuses'
      ? "const addDoc = async ($1) => { if (/^First family/.test(data?.outcome || '')) { await new Promise((done) => { setTimeout(done, 4000); }); throw new Error('No connection.'); } $2" : `const addDoc = async ($1) => { $2 ${WAIT[server]}`);
    if (other === text) throw new Error('the stand-in database has changed'); await route.fulfill({ response, body: other });
  });
  await page.goto('http://127.0.0.1:5188/tests/browser/teacherWorkflow/index.html?reset=1&weeklyPath=ok&gradeExport=scale&conduct=1&p3StartMin=20');
  await page.getByRole('button', { name: 'Parent follow-up', exact: true }).first().waitFor(); await page.waitForTimeout(1500);
  const places = page.locator('nav[aria-label="Teacher places"]');
  if (view === 'new') { await page.getByRole('button', { name: /try the new teacher view/i }).click(); await places.first().waitFor({ state: 'attached' }); await page.waitForTimeout(1500); }
  const go = async (where) => { // 'contacts' or 'home'
    if (view === 'classic') await page.locator('nav.mm-dashboard-nav').getByRole('button', { name: where === 'home' ? /Home$/ : /Parent Contacts$/ }).first().click();
    else await places.locator(`[data-place="${where === 'home' ? 'home' : 'families'}"]`).locator('visible=true').first().click();
    if (where === 'contacts') await page.locator('form select').first().waitFor();
  };
  await go('contacts'); await page.waitForTimeout(2500);
  const at = { student: page.locator('form select').first(), notes: page.locator('form textarea').first(), outcome: page.locator('form textarea').last(), date: page.locator('form input[type="date"]').first(), save: page.getByRole('button', { name: 'Save contact' }) };
  const first = async () => { await at.student.selectOption({ index: 1 }); await at.notes.fill('First notes: a private matter.'); await at.outcome.fill('First family.'); await at.date.fill('2026-12-22'); await at.save.click(); };
  const holds = async () => [await at.notes.inputValue(), await at.outcome.inputValue(), await at.date.inputValue()];
  const lines = async (mark) => (await page.locator(`[${mark}]`).allInnerTexts()).map((words) => words.replace(/\s+/g, ' '));
  const shot = async (name, target) => { // both widths; the page is measured for a sideways scroll at 390
    for (const [width, size] of [['1366', LAPTOP], ['390', PHONE]]) {
      await page.setViewportSize(size); await page.waitForTimeout(700); if (target) await target.evaluate((e) => e.scrollIntoView({ block: 'center' })); await page.waitForTimeout(200);
      if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${name}-${view}-${width}-${STAGE}.png`) });
    }
    const box = target && await target.boundingBox(); await page.setViewportSize(LAPTOP); await page.waitForTimeout(400);
    return !box || (box.x >= 0 && box.x + box.width <= 390);
  };
  return { page, at, go, first, holds, lines, shot };
};
for (const view of ['classic', 'new']) {
  { const { page, at, first, holds, shot } = await open(view, 'slow'); // the next family's record
    await first(); const pressed = await holds();
    if (STAGE !== 'main') say(pressed.join('') === '', `${view}: the form is empty at the press`);
    await at.student.selectOption({ index: 2 }); await at.outcome.fill('Second family.'); await at.save.click(); await page.waitForTimeout(6000);
    const history = page.locator('details').filter({ hasText: 'Second family.' }).last(); await history.evaluate((e) => { e.open = true; });
    const words = (await history.innerText()).replace(/\s+/g, ' ');
    await shot('history', history); say(!/private matter|2026-12-22/.test(words), `${view}: the second family's history reads "${words}"`);
    await page.context().close(); }
  { const { page, at, first, lines, shot } = await open(view, 'refuses'); // the failure line and its button
    await first(); await at.student.selectOption({ index: 2 }); await at.outcome.fill('Second family.'); await page.waitForTimeout(5000);
    const line = page.locator('[data-contact-unsaved]').first(); const here = await line.count() > 0;
    const fits = await shot('failure', here ? line : at.save); console.log(`      ${view}: after a refused save: ${JSON.stringify(await lines('data-contact-unsaved'))}`);
    if (STAGE !== 'main') say(here && fits, `${view}: the failure line is there, and inside the page at 390`);
    await page.context().close(); }
  { const { page, at, first, holds, shot } = await open(view, 'never'); // no connection
    await first(); await page.waitForTimeout(2500); const history = page.locator('details').filter({ hasText: 'First family.' }).first(); await history.evaluate((e) => { e.open = true; });
    await shot('no-connection', at.save); await shot('no-connection-history', history); say(/First family/.test(await history.innerText()), `${view}: with no answer the history shows the contact`); console.log(`      ${view}: no connection: the form holds ${JSON.stringify(await holds())}`);
    await page.context().close(); }
}
await browser.close(); console.log(`\n${checks} checks, ${wrong} wrong`); process.exit(wrong ? 1 : 0);
