// THE CLASSES PAGE SHOWS THE CLASS CHOSEN IN THE BAR ABOVE IT.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/classPageFollowsTheBarJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// The Classes page read the chosen class only as it opened. Choosing one in the
// class bar on the same page changed the bar and left the list of all classes (or
// another class) below it. Here: choosing a class shows it, choosing another shows
// that one, "All classes" goes back to the list, and the page's own cards and its
// way back still work and move the bar.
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
  const item = page.locator('nav, aside').getByRole('button', { name: /Classes$/ }).first();
  if (!(await item.isVisible())) await page.getByRole('button', { name: /menu/i }).first().click();
  await item.click();
  const list = page.getByRole('heading', { name: 'Classes', exact: true });
  await list.waitFor({ timeout: 60000 });
  const bar = page.locator('button[aria-haspopup]').filter({ hasText: '▾' }).first();
  const choose = async (name) => {
    await bar.click();
    await page.getByRole('option', { name }).or(page.getByRole('menuitemradio', { name })).or(page.getByRole('menuitem', { name })).first().click();
    await page.waitForTimeout(900);
  };
  const shown = async () => ((await list.isVisible().catch(() => false)) ? 'the list' : (await page.getByRole('heading', { level: 2 }).allInnerTexts()).join(' / '));
  await choose(/Algebra I — Period 1/);
  check(/Algebra I — Period 1/.test(await shown()), `${label}: a class chosen in the bar is the class shown`, await shown());
  await shot(page, `class-page-${label}`);
  await choose(/Algebra II Lab — Period 3/);
  check(/Algebra II Lab — Period 3/.test(await shown()), `${label}: choosing another shows that one`, await shown());
  await choose(/All classes/);
  check((await shown()) === 'the list', `${label}: "All classes" goes back to the list`, await shown());
  if ((await shown()) === 'the list') {
    await page.getByRole('button', { name: /^Algebra I — Period 5.*students/ }).last().click();
    await page.waitForTimeout(900);
    check(/Algebra I — Period 5/.test(await shown()) && /Algebra I — Period 5/.test(await bar.innerText()), `${label}: a card still opens its class and moves the bar`, `${await shown()} | ${await bar.innerText()}`);
    await page.getByRole('button', { name: 'All Classes' }).last().click();
    await page.waitForTimeout(900);
    check((await shown()) === 'the list' && /All classes/.test(await bar.innerText()), `${label}: the way back still works`, `${await shown()} | ${await bar.innerText()}`);
  }
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nThe page follows the bar.');
