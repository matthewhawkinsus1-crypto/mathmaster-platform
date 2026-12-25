// THE CLASSES PAGE SAYS A PERIOD ONCE.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/classesSaidOnceJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// Each class card read "Algebra II — Period 3", then "Period 3" under it, and the
// bar above said "Showing the class across all classes". Here: a card whose name
// holds its period says it once, a class whose name does not still says it, and
// the bar names the class and nothing else.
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

  await open(/Classes$/);
  await page.getByRole('heading', { name: 'Classes', exact: true }).waitFor({ timeout: 60000 });
  const said = async () => (await page.locator('body').innerText()).replace(/\s+/g, ' ');
  const card = async (name) => (await page.getByRole('button', { name }).filter({ hasText: /active assignment/ }).first().innerText()).replace(/\s+/g, ' ');
  check((await card(/Algebra I — Period 1/)).split('Period 1').length === 2, `${label}: a card says its period once`, await card(/Algebra I — Period 1/));
  check(!/Showing the class/.test(await said()), `${label}: the bar does not say "Showing the class across all classes"`);
  await shot(page, `said-once-${label}`);
  await page.getByRole('button', { name: /Algebra I — Period 1/ }).filter({ hasText: /active assignment/ }).first().click();
  const heading = page.getByRole('heading', { name: 'Algebra I — Period 1', exact: true });
  await heading.waitFor();
  const top = (await heading.locator('..').innerText()).replace(/\s+/g, ' ');
  check(top.split('Period 1').length === 2, `${label}: nor does the class page say it twice`, top);
  check(!/Showing the class/.test(await said()), `${label}: nor "Showing the class for this class"`);
  // A class whose name does not hold its period.
  const rows = await page.evaluate(() => JSON.parse(localStorage.getItem('mm-teacher-workflow-harness-db-v1')));
  const next = rows.map(([where, data]) => (/^classes\/[^/]+$/.test(where) && data.name === 'Algebra I — Period 1' ? [where, { ...data, name: 'Morning group' }] : [where, data]));
  await page.addInitScript((value) => localStorage.setItem('mm-teacher-workflow-harness-db-v1', value), JSON.stringify(next));
  await page.goto(PAGE, { waitUntil: 'domcontentloaded' });
  await page.getByText('IN SESSION NOW').first().waitFor({ timeout: 90000 });
  await open(/Classes$/);
  await page.getByRole('button', { name: /Morning group/ }).filter({ hasText: /active assignment/ }).first().waitFor({ timeout: 60000 });
  check(/Morning group Period 1 /.test(await card(/Morning group/)), `${label}: a name without its period still says it`, await card(/Morning group/));
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nA period is said once.');
