// A STUDENT'S PATH, AS THE TEACHER SEES IT, SAYS THEIR NAME AS THEY READ IT.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/pathGreetsByNameJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// Students, a student, My Math Path shows the student's own page. It was
// headed "Garza, Morgan": the list's last-name-first order. The student's own
// page says "Morgan Garza". Here: both do.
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
  const item = page.locator('nav, aside').getByRole('button', { name: /Students/ }).first();
  if (!(await item.isVisible())) await page.getByRole('button', { name: /menu/i }).first().click();
  await item.click();
  const row = page.getByRole('row', { name: /Garza, Oakley/ }).first();
  await row.waitFor({ timeout: 60000 });
  await row.getByRole('button', { name: 'Open', exact: true }).click();
  await page.getByRole('tab', { name: /My Math Path/ }).or(page.getByRole('button', { name: /^My Math Path$/ })).first().click({ timeout: 60000 });
  const greeting = page.getByRole('heading', { level: 1, name: /Garza/ });
  await greeting.waitFor({ timeout: 60000 });
  await greeting.scrollIntoViewIfNeeded();
  const said = await greeting.innerText();
  check(said === 'Oakley Garza', `${label}: the page's heading is their name`, said);
  check(await page.getByText('Oakley Garza · My Math Path').count() === 1, `${label}: and is headed with it`, await page.getByText(/· My Math Path$/).first().innerText().catch(() => 'no heading'));
  await shot(page, `greets-${label}`);
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nThe page says the name as the student reads it.');
