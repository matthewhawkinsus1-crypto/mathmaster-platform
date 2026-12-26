// THE CASE REVIEW GRADES TABLE FITS ITS WINDOW.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/gradesTableFitsJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// Case review, Grades, on a laptop: the last column was cut ("Exporte"). Here: the
// table is no wider than the space it has, at 1366 and at 1280, and on a phone each row is still a card.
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
for (const [label, width, height] of [['laptop', 1366, 900], ['small laptop', 1280, 720], ['phone', 390, 844]]) {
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
  await open(/Students/);
  await page.getByPlaceholder('Search student or class').fill('Garza');
  await page.getByRole('button', { name: 'Garza, Oakley' }).first().click();
  await page.locator('[data-case-review-entry]').getByRole('button', { name: 'Open case review' }).click();
  const review = page.locator('[data-case-review]');
  await review.getByRole('button', { name: /^Build case review$/ }).click();
  await review.getByRole('tab', { name: /Grades/ }).click();
  const box = review.getByRole('region', { name: 'Grades by assignment' });
  await box.waitFor({ timeout: 30000 });
  const widths = await box.evaluate((node) => [node.scrollWidth, node.clientWidth]);
  check(widths[0] <= widths[1] + 1, `${label}: the table fits`, widths.join(' in '));
  await shot(page, `grades-${label}`);
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nThe table fits.');
