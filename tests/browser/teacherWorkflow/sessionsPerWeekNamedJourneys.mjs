// SESSIONS PER WEEK: EACH BUTTON SAYS ITS OWN NUMBER.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/sessionsPerWeekNamedJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// Weekly Path. The words "Sessions per week" were a label around the row of
// buttons, so a screen reader read the first button, 3, as the whole label, and a
// press on the words chose 3, saved at once for the class. Here: each button is named by its number, the row is
// named "Sessions per week", and a press on the words changes nothing.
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
for (const [label, width, height] of [['laptop', 1366, 900], ['phone', 390, 844]]) {
  const context = await newSchoolContext(browser, { viewport: { width, height } });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${label}: page error ${error.message}`));
  await page.goto(`${PAGE}?reset=1`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.getByText('IN SESSION NOW').first().waitFor({ timeout: 90000 });
  const open = async (name) => {
    const item = page.locator('nav, aside').getByRole('button', { name }).first();
    if (!(await item.isVisible())) await page.getByRole('button', { name: /menu/i }).first().click();
    await item.click();
  };
  await open(/Weekly Path/);
  const words = page.getByText('Sessions per week', { exact: true }).first();
  await words.waitFor({ timeout: 60000 });
  const row = words.locator('xpath=..').getByRole('button');
  const pressed = () => row.evaluateAll((buttons) => buttons.filter((button) => button.getAttribute('aria-pressed') === 'true').map((button) => button.innerText.trim()).join(' '));
  check(await page.getByRole('button', { name: '3', exact: true }).count() === 1, `${label}: the first button is named "3"`);
  check(await page.getByRole('group', { name: 'Sessions per week' }).count() === 1, `${label}: the row is named "Sessions per week"`);
  await row.last().click();
  const chosen = await pressed();
  await page.waitForTimeout(800);
  const saves = () => page.evaluate(() => window.__mmHarnessStore.stats().clientWrites.filter((write) => JSON.stringify(write).includes('sessions')).length);
  const before = await saves();
  await words.click();
  check(chosen !== '3' && await pressed() === chosen, `${label}: a press on the words changes nothing`, `${chosen} became ${await pressed()}`);
  await page.waitForTimeout(800);
  check(before > 0 && await saves() === before, `${label}: and saves nothing`, `${before} saves became ${await saves()}`);
  await words.evaluate((node) => node.scrollIntoView({ block: 'center' }));
  await shot(page, `sessions-${label}`);
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nEach button says its own number.');
