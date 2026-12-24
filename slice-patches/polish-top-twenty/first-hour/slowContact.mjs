// Parent Contacts on a slow connection, both teacher views: the first contact has no answer for four seconds. A second family is
// recorded meanwhile, and a third is begun and not yet saved when the answers come. Then a normal save. Made-up school.
// Run as firstHour.mjs is. Exit 1 on main: the third family's words are wiped. 0 with contact-form-keeps-the-next-words.patch.
import path from 'node:path';
const { newSchoolContext } = await import(path.join(process.env.RIG_TREE, 'tests/browser/teacherWorkflow/schoolClock.mjs'));
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE);
const browser = await chromium.launch();
let wrong = 0;
const say = (ok, words) => { if (!ok) wrong += 1; console.log(`${ok ? 'ok   ' : 'WRONG'} ${words}`); };
for (const view of ['classic', 'new']) {
  const page = await (await newSchoolContext(browser, { viewport: { width: 1366, height: 768 }, serviceWorkers: 'block' })).newPage(); page.setDefaultTimeout(25_000);
  await page.route('**/teacherWorkflow/fakeFirestore.js*', async (route) => { // as the real one: seen at once on this page, answered by the server later
    const response = await route.fetch(); const text = await response.text(); const slow = text.replace(/(const addDoc = async [\s\S]*?notify\(\);)/, '$1 await new Promise((done) => { setTimeout(done, 4000); });');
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
  const student = page.locator('form select').first(); const outcome = page.locator('form textarea').last(); const save = page.getByRole('button', { name: 'Save contact' });
  const inHistory = (text) => page.locator('details').evaluateAll((all, wanted) => all.filter((e) => e.textContent.includes(wanted)).length, text);
  const notes = page.locator('form textarea').first(); const date = page.locator('form input[type="date"]').first();
  await student.selectOption({ index: 1 }); await notes.fill('First notes.'); await outcome.fill('First family.'); await save.click();
  await student.selectOption({ index: 2 }); await notes.fill('Second notes.'); await date.fill('2026-12-22'); await outcome.fill('Second family.'); await save.click(); await page.waitForTimeout(600);
  await student.selectOption({ index: 3 }); await outcome.fill('Third family, being written.');
  await page.waitForTimeout(6500);
  say(await inHistory('First family.') === 1 && await inHistory('Second family.') === 1, `${view}: two families' contacts, the second before the first was answered, are both saved once`);
  const words = await outcome.inputValue(); say(words === 'Third family, being written.', `${view}: once the answers have come, the third family's words are "${words}"`);
  const left = [await notes.inputValue(), await date.inputValue()]; say(left.join('') === '', `${view}: only the outcome was written over: the notes and the date of the family before are gone: "${left.join('", "')}"`);
  if (!words) await outcome.fill('Third family, being written.');
  await save.click(); await page.waitForTimeout(5000);
  say(await inHistory('Third family, being written.') === 1 && await outcome.inputValue() === '', `${view}: saved, and left alone until the answer, the form is empty again`);
  await page.context().close();
}
await browser.close(); console.log(`\n${wrong} wrong`); process.exit(wrong ? 1 : 0);
