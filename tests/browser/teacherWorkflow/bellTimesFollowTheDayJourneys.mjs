// THE BELL TIMES FOLLOW THE DAY JUST CHOSEN.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/bellTimesFollowTheDayJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// Class & Bell Schedule: after "Use B Day Today" the times below stayed on A Day, so
// they could be typed into the wrong day. Here: they follow the day just chosen,
// go back to the week's pattern after "Clear Today Override", and
// a teacher can still pick either tab.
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
  const day = (name) => page.getByRole('button', { name: `${name} Day`, exact: true });
  const shown = async () => page.evaluate(() => [...document.querySelectorAll('button')].filter((button) => /^[AB] Day$/.test(button.innerText.trim()) && getComputedStyle(button).borderTopWidth === '2px').map((button) => button.innerText.trim()).join(' '));
  await open(/Class & Bell/);
  await day('A').waitFor({ timeout: 60000 });
  for (const [today, other] of [['B', 'A'], ['A', 'B']]) {
    await day(other).click();
    check(await shown() === `${other} Day`, `${label}: a tab the teacher picks is shown`, await shown());
    await page.getByRole('button', { name: `Use ${today} Day Today` }).click();
    await page.waitForTimeout(400);
    check(await shown() === `${today} Day`, `${label}: after "Use ${today} Day Today" the times are for ${today} Day`, await shown());
    if (today === 'B') { await day('B').evaluate((node) => node.scrollIntoView({ block: 'center' })); await shot(page, `bell-${label}`); }
  }
  // The harness's today is a Wednesday: the week's pattern says A Day.
  await page.getByRole('button', { name: 'Use B Day Today' }).click();
  await page.getByRole('button', { name: 'Clear Today Override' }).click();
  await page.waitForTimeout(400);
  check(await page.getByText(/Wednesday.*: A Day/).count() > 0 && await shown() === 'A Day', `${label}: after "Clear Today Override" the times are for A Day again`, await shown());
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nThe times follow the day.');
