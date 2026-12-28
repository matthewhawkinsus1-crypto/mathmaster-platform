// AN ADMINISTRATION ANSWER IS SEEN WHERE THE PERSON IS.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/adminAnswerInSightJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// Classes & rosters and Accounts & sign-in say what happened in a box at the top
// of a long page. Pressing Delete on a class with students was refused 2,500
// pixels up: the button seemed to do nothing. Here: a refusal, a save and a saved
// name are each on the screen after the press, so is a student's permanent deletion, and an answer whose box is already
// in sight is not said twice.
//
// Exit code 1 on any finding.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const PAGE = `${process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188'}/tests/browser/teacherWorkflow/index.html`;
const SHOTS = process.env.SHOTS || '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launch.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launch);
const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail && !ok ? `: ${detail}` : ''}`);
  if (!ok) failures.push(label);
};
const shot = (page, name) => (SHOTS ? page.screenshot({ path: path.join(SHOTS, `${name}.png`) }) : null);

const inSight = (page, words) => page.evaluate((text) => [...document.querySelectorAll('[role="alert"], [role="status"], .mm-toast')]
  .filter((node) => node.textContent.includes(text))
  .map((node) => ({ corner: node.classList.contains('mm-toast'), ...(({ top, bottom }) => ({ top, bottom }))(node.getBoundingClientRect()) }))
  .map((box) => ({ ...box, seen: box.top >= 0 && box.bottom <= window.innerHeight })), words);
for (const [label, width, height] of [['laptop', 1366, 768], ['tablet', 820, 1180], ['phone', 390, 844]]) {
  const context = await newSchoolContext(browser, { viewport: { width, height } });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${label}: page error ${error.message}`));
  await page.goto(`${PAGE}?reset=1&rootAdmin=1`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.getByText('IN SESSION NOW').first().waitFor({ timeout: 90000 });
  const admin = page.getByRole('button', { name: /^Administration$/ });
  if (!(await admin.first().isVisible())) await page.getByRole('button', { name: /menu/i }).first().click();
  await admin.first().click();
  const press = async (name, words) => {
    const button = page.getByRole('button', { name, exact: true }).first();
    await button.waitFor({ timeout: 60000 });
    await button.evaluate((node) => node.scrollIntoView({ block: 'center' }));
    await button.click();
    await page.waitForFunction((text) => [...document.querySelectorAll('[role="alert"], [role="status"]')].some((node) => node.textContent.includes(text)), words, { timeout: 20000 });
    await page.waitForTimeout(700);
    return inSight(page, words);
  };
  const refused = await press('Delete', 'still in this class');
  check(refused.some((box) => box.seen), `${label}: a refused Delete says why on the screen`, JSON.stringify(refused));
  await shot(page, `refused-${label}`);
  const archived = await press('Archive', 'archived. Its roster and history are kept.');
  check(archived.some((box) => box.seen), `${label}: a class archived says so on the screen`, JSON.stringify(archived));
  await page.getByRole('tab', { name: /Accounts/ }).evaluate((node) => { node.scrollIntoView({ block: 'center' }); node.click(); });
  const edit = page.getByRole('button', { name: /^Edit name for / }).last();
  await edit.waitFor({ timeout: 60000 });
  await edit.evaluate((node) => { node.scrollIntoView({ block: 'center' }); node.click(); });
  await page.getByLabel('First name').last().fill('Zara');
  const named = await press('Save name', 'Name saved');
  check(named.some((box) => box.seen), `${label}: a saved name says so on the screen`, JSON.stringify(named));
  await shot(page, `named-${label}`);
  // A student erased for good: the dialog closes, and the words are on the screen.
  // The deletion is behind the student's own "More…", so it is not a button beside "Edit name".
  check(await page.getByRole('button', { name: 'Permanently delete', exact: true }).count() === 0, `${label}: no student row offers a permanent deletion at once`);
  await page.getByRole('button', { name: /^More for / }).last().evaluate((node) => { node.scrollIntoView({ block: 'center' }); node.click(); });
  const erase = page.getByRole('button', { name: 'Permanently delete', exact: true }).last();
  await erase.evaluate((node) => { node.scrollIntoView({ block: 'center' }); node.click(); });
  const dialog = page.getByRole('dialog', { name: 'Permanent student deletion' });
  await dialog.locator('input').fill(await dialog.locator('code').innerText());
  await dialog.getByRole('button', { name: 'Permanently Delete Student' }).click();
  await dialog.waitFor({ state: 'detached', timeout: 20000 });
  await page.waitForTimeout(700);
  const erased = await inSight(page, 'were permanently deleted.');
  check(erased.some((box) => box.seen), `${label}: a student permanently deleted says so on the screen`, JSON.stringify(erased));
  await shot(page, `erased-${label}`);
  // In sight already: once.
  await page.locator('.mm-toast').first().waitFor({ state: 'detached', timeout: 30000 }).catch(() => {});
  await page.waitForFunction(() => !document.querySelector('.mm-toast'), null, { timeout: 30000 });
  await page.getByRole('tab', { name: /Classes/ }).evaluate((node) => { node.scrollIntoView({ block: 'center' }); node.click(); });
  const restoreShown = page.getByRole('checkbox', { name: 'Show archived' });
  await restoreShown.waitFor({ timeout: 60000 });
  await restoreShown.evaluate((node) => node.click());
  const restore = page.getByRole('button', { name: 'Restore', exact: true }).first();
  await restore.waitFor({ timeout: 20000 });
  await page.locator('h3', { hasText: /^Create a class$/ }).first().evaluate((node) => node.scrollIntoView({ block: 'center' }));
  await restore.evaluate((node) => node.click());
  await page.getByText(/ restored\.$/).first().waitFor({ timeout: 20000 });
  await page.waitForTimeout(700);
  const once = await inSight(page, ' restored.');
  check(once.length === 1 && !once[0].corner && once[0].seen, `${label}: an answer already in sight is said once`, JSON.stringify(once));
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nEvery administration answer is on the screen after the press.');
