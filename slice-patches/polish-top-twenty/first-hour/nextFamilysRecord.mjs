// Parent Contacts, both teacher views, a server that answers after four seconds. One family is saved; the next is chosen, only the
// outcome is written, and Save is pressed before the first answer. Printed: what is STORED for the second family, read from the
// stand-in database. Then the same with a first save that fails. Made-up school. Run as firstHour.mjs is. Exit 1 on main.
import path from 'node:path';
import { mkdirSync } from 'node:fs';
const { newSchoolContext } = await import(path.join(process.env.RIG_TREE, 'tests/browser/teacherWorkflow/schoolClock.mjs'));
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE);
const SHOTS = process.env.SHOTS; if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const browser = await chromium.launch();
let wrong = 0;
const say = (ok, words) => { if (!ok) wrong += 1; console.log(`${ok ? 'ok   ' : 'WRONG'} ${words}`); };
const form = async (view, fails) => {
  const page = await (await newSchoolContext(browser, { viewport: { width: 1366, height: 768 }, deviceScaleFactor: 2, serviceWorkers: 'block' })).newPage(); page.setDefaultTimeout(25_000);
  await page.route('**/teacherWorkflow/fakeFirestore.js*', async (route) => {
    const response = await route.fetch(); const text = await response.text();
    const slow = text.replace(/const addDoc = async \(([^)]*)\) => \{([\s\S]*?notify\(\);)/, `const addDoc = async ($1) => { ${fails ? "if (/^First family/.test($1[1]?.outcome || '')) { await new Promise((done) => { setTimeout(done, 4000); }); throw new Error('Not saved: no connection.'); }".replace('$1[1]', 'data') : ''} $2 await new Promise((done) => { setTimeout(done, 4000); });`);
    if (slow === text) throw new Error('the stand-in database has changed'); await route.fulfill({ response, body: slow });
  });
  await page.goto('http://127.0.0.1:5188/tests/browser/teacherWorkflow/index.html?reset=1&weeklyPath=ok&gradeExport=scale&conduct=1&p3StartMin=20');
  await page.getByRole('button', { name: 'Parent follow-up', exact: true }).first().waitFor(); await page.waitForTimeout(1500);
  if (view === 'classic') await page.locator('nav.mm-dashboard-nav').getByRole('button', { name: /Parent Contacts$/ }).first().click();
  else {
    await page.getByRole('button', { name: /try the new teacher view/i }).click(); await page.locator('nav[aria-label="Teacher places"]').first().waitFor({ state: 'attached' }); await page.waitForTimeout(1500);
    await page.locator('nav[aria-label="Teacher places"] [data-place="families"]').locator('visible=true').first().click();
  }
  await page.waitForTimeout(3000);
  const at = { student: page.locator('form select').first(), notes: page.locator('form textarea').first(), outcome: page.locator('form textarea').last(), date: page.locator('form input[type="date"]').first(), save: page.getByRole('button', { name: 'Save contact' }) };
  const stored = () => page.evaluate(async () => {
    const { harnessStore } = await import('/tests/browser/teacherWorkflow/fakeFirestore.js');
    return harnessStore.paths('parentContactLogs/').map((one) => harnessStore.get(one)).map(({ studentName, notes, outcome, followUpDate }) => ({ studentName, notes, outcome, followUpDate }));
  });
  const before = await stored(); console.log(`      ${view}: in the made-up school before anything is pressed: ${JSON.stringify(before)}`);
  await at.student.selectOption({ index: 1 }); await at.notes.fill('First notes: a private matter.'); await at.outcome.fill('First family.'); await at.date.fill('2026-12-22'); await at.save.click();
  await at.student.selectOption({ index: 2 }); await at.outcome.fill('Second family.');
  return { page, at, stored, before: before.length };
};
for (const view of ['classic', 'new']) {
  { const { page, at, stored, before } = await form(view, false);
    await at.save.click(); await page.waitForTimeout(6000);
    const all = await stored(); const second = all.find((one) => one.outcome === 'Second family.');
    console.log(`      ${view}: stored for the second family: ${JSON.stringify(second)}`);
    say(all.length === before + 2 && second && !second.notes && !second.followUpDate, `${view}: ${all.length - before} contacts added; the second family's holds nothing of the first's`);
    const history = page.locator('details').filter({ hasText: 'Second family.' }).last(); if (await history.count()) { await history.evaluate((e) => { e.open = true; }); await history.scrollIntoViewIfNeeded(); }
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `next-family-${view}.png`) });
    await page.context().close(); }
  { const { page, at, stored, before } = await form(view, true);
    await page.waitForTimeout(5000); const all = await stored(); const now = [await at.notes.inputValue(), await at.outcome.inputValue(), await at.date.inputValue()];
    const beside = page.locator('[data-contact-unsaved]'); const kept = await beside.count();
    if (SHOTS) { await at.save.scrollIntoViewIfNeeded(); await page.screenshot({ path: path.join(SHOTS, `not-saved-${view}.png`) }); }
    console.log(`      ${view}: the first save failed; added ${all.length - before}; the form, for the second family, holds ${JSON.stringify(now)}${kept ? `; beside it: "${(await beside.first().innerText()).replace(/\s+/g, ' ')}"` : ''}`);
    say(now[0] === '' && now[1] === 'Second family.' && now[2] === '', `${view}: after a failed save the second family's form holds only its own words`);
    if (kept) { await at.outcome.fill(''); await beside.getByRole('button').click(); say(await at.notes.inputValue() === 'First notes: a private matter.' && /First family/.test(await at.outcome.inputValue()) && await beside.count() === 0, `${view}: and the first family's words are put back when asked for`); }
    await page.context().close(); }
}
await browser.close(); console.log(`\n${wrong} wrong`); process.exit(wrong ? 1 : 0);
