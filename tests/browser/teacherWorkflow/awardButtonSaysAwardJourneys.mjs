// THE AWARD BUTTON SAYS WHAT IT DOES.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/awardButtonSaysAwardJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// Class Points, "+ Points". Pressing "Award +1" with no reason chosen turned the
// button into "Retry", though nothing had been sent. Here: it still says
// "Award +1" beside the message; after a send that did fail it says "Retry", and
// a press sends it again. (The harness has no server for this call, so the award
// itself is not checked here.)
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
  await page.getByRole('button', { name: /Class Points/ }).first().click();
  await page.getByRole('button', { name: '+ Points' }).first().click();
  const dialog = page.getByRole('dialog').filter({ has: page.locator('#class-points-award-title') });
  await dialog.waitFor({ timeout: 60000 });
  const send = dialog.getByRole('button', { name: /^(Award \+1|Retry)$/ });
  await send.click();
  await dialog.getByRole('alert').waitFor({ timeout: 10000 });
  const sent = () => page.evaluate(() => window.__mmHarness.calls.filter((call) => call.name === 'awardClassPoints').length);
  check(await sent() === 0, `${label}: with no reason chosen nothing is sent`, String(await sent()));
  check((await send.innerText()).trim() === 'Award +1', `${label}: with no reason chosen the button still says "Award +1"`, await send.innerText());
  await shot(page, `award-${label}`);
  await dialog.locator('select').first().selectOption({ index: 1 });
  await page.evaluate(() => { window.__mmHarness.failCallables = { awardClassPoints: 1 }; });
  await send.click();
  await dialog.getByRole('button', { name: 'Retry', exact: true }).waitFor({ timeout: 10000 }).catch(() => {});
  check((await send.innerText().catch(() => 'gone')).trim() === 'Retry', `${label}: after a send that failed it says "Retry"`, await dialog.innerText());
  await send.click();
  await page.waitForTimeout(800);
  check(await sent() === 2, `${label}: and a press sends it again`, String(await sent()));
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nThe award button says what it does.');
