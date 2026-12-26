// REVIEW: A QUESTION IS READ WITH ITS NUMBERS IN, AND COUNTED ONE WAY.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/reviewFilledExampleJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// Reviewing the Algebra I lesson "Solving Linear Equations", a teacher was shown
// "Solve {{equation}}." eleven times, and read in one place that eleven questions
// differ for each student and in another that eight do. On a laptop and a phone:
//
//   - no question shows the name of its blank; each one written with blanks shows
//     an example, with its equation typeset;
//   - the preview and the note on the Check step give the same number.
//
// Exit code 1 on any finding.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const SHOTS = process.env.SHOTS || '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launch.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launch);
const LESSON = path.join(import.meta.dirname, '../../../teacher-import-jsons/algebra1-module3/T1_L1_Solving_Linear_Equations.json');

const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail && !ok ? `: ${detail}` : ''}`);
  if (!ok) failures.push(label);
};

for (const device of [{ name: 'laptop', width: 1366, height: 768 }, { name: 'phone', width: 390, height: 844 }]) {
  const context = await newSchoolContext(browser, { viewport: { width: device.width, height: device.height }, deviceScaleFactor: SHOTS ? 2 : 1 });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${device.name}: page error ${error.message}`));
  await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
  const open = page.locator('nav, aside').getByRole('button', { name: /Assignments$/ }).first();
  if (!(await open.isVisible())) await page.getByRole('button', { name: /menu/i }).first().click();
  await open.click();
  const creator = page.locator('details', { has: page.locator('summary', { hasText: 'Create and Assign' }) }).first();
  await creator.locator('summary').first().waitFor({ timeout: 20000 });
  if (!(await creator.evaluate((node) => node.open))) await creator.locator('summary').first().click();
  await creator.locator('input[type="file"]').first().setInputFiles(LESSON);
  const steps = page.getByRole('navigation', { name: 'Review steps' });
  await steps.waitFor({ timeout: 60000 });

  await steps.getByRole('button', { name: /Delivery/ }).click();
  const table = page.getByRole('region', { name: 'Adaptive preview by question' });
  await table.waitFor({ timeout: 20000 });
  const cells = await table.locator('tbody tr td:first-child').allInnerTexts();
  const raw = cells.filter((text) => /\{\{|\}\}/.test(text));
  check(cells.length > 20 && !raw.length, `${device.name}: no question shows the name of its blank`, `${raw.length} of ${cells.length}: ${raw[0]}`);
  const examples = table.locator('tbody tr td:first-child', { hasText: 'For example:' });
  check(await examples.count() === 11, `${device.name}: each question written with blanks shows an example`, String(await examples.count()));
  if (await examples.count()) check(await examples.first().locator('math-span, math-field, math-div').count() > 0, `${device.name}: its equation is typeset`);
  const headline = await page.locator('section', { has: table }).last().locator('header p').first().innerText();
  if (SHOTS) { await table.evaluate((node) => node.previousElementSibling.scrollIntoView()); await page.screenshot({ path: path.join(SHOTS, `delivery-${device.name}.png`) }); }

  await steps.getByRole('button', { name: /Check/ }).click();
  const note = page.getByText(/a different version for each student from a Question Family/).first();
  await note.waitFor({ state: 'attached', timeout: 20000 });
  const words = await note.innerText();
  const [said, noted] = [headline.match(/^(\d+) of \d+ questions would come in different versions/)?.[1], words.match(/(\d+) questions generate a different version/)?.[1]];
  check(said && said === noted, `${device.name}: the preview and the note give one number`, `"${headline}" / "${words}"`);
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nReview shows each question with its numbers in, and counts them one way.');
