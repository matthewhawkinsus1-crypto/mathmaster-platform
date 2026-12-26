// THE STUDENT PREVIEW'S SECTION MENU HAS A NAME.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/previewSectionNamedJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// The review before assigning, student preview: the word "Section" stood above its
// menu but was not tied to it, so a screen reader read the menu with no name. Here:
// the menu is named "Section", a press on the word goes to it, and it still works.
//
// Exit code 1 on any finding.
import { mkdirSync, readFileSync } from 'node:fs';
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
const LESSON = readFileSync(new URL('../../../teacher-import-jsons/algebra2-honors-module1/L1_Day1_Interval_Domain_Range.json', import.meta.url));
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
  await open(/Assignments/);
  const creator = page.locator('summary', { hasText: 'Create and Assign' }).first();
  if (!(await creator.evaluate((summary) => summary.parentElement.open))) await creator.click();
  await page.locator('input[type="file"][accept="application/json,.json"]').setInputFiles({ name: 'lesson.json', mimeType: 'application/json', buffer: LESSON });
  const review = page.locator('[aria-label="Lesson pre-flight review"]');
  await review.waitFor({ timeout: 300000 });
  await review.getByRole('navigation', { name: 'Review steps' }).getByRole('button', { name: /Check/ }).click();
  const more = review.getByRole('button', { name: /Preview controls/ });
  const words = review.getByText('Section', { exact: true });
  await review.getByRole('button', { name: /Open the student preview/ }).click();
  if (width < 700) await more.click();
  await words.waitFor({ timeout: 60000 });
  const menu = review.getByRole('combobox', { name: 'Section', exact: true });
  check(await menu.count() === 1, `${label}: the menu is named "Section"`);
  await words.click();
  check(await page.evaluate(() => document.activeElement.tagName) === 'SELECT', `${label}: a press on the word goes to the menu`);
  await words.locator('xpath=following-sibling::select[1]').selectOption({ index: 1 });
  check(await words.locator('xpath=following-sibling::select[1]').inputValue() === '1', `${label}: another section can be chosen`);
  await shot(page, `preview-${label}`);
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nThe section menu has a name.');
