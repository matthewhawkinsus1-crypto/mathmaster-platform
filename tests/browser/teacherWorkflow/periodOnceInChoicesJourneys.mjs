// CHOOSING CLASSES FOR A LESSON SAYS A PERIOD ONCE.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/periodOnceInChoicesJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// The class tick boxes of Dates & Classes, and of the review before assigning,
// read "Algebra II — Period 3 · Period 3". Here: a class whose name holds its
// period says it once, and a class whose name does not still says it.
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
const STORE = 'mm-teacher-workflow-harness-db-v1';
for (const [label, width, height] of [['laptop', 1366, 900], ['phone', 390, 844]]) {
  const context = await newSchoolContext(browser, { viewport: { width, height } });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${label}: page error ${error.message}`));
  await page.goto(`${PAGE}?reset=1`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.getByText('IN SESSION NOW').first().waitFor({ timeout: 90000 });
  // One class whose name does not hold its period.
  const rows = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), STORE);
  const next = rows.map(([where, data]) => (/^classes\/[^/]+$/.test(where) && data.name === 'Algebra I — Period 1' ? [where, { ...data, name: 'Morning group' }] : [where, data]));
  await page.addInitScript(([key, value]) => localStorage.setItem(key, value), [STORE, JSON.stringify(next)]);
  await page.goto(PAGE, { waitUntil: 'domcontentloaded' });
  await page.getByText('IN SESSION NOW').first().waitFor({ timeout: 90000 });
  const tab = page.locator('nav, aside').getByRole('button', { name: /Assignments/ }).first();
  if (!(await tab.isVisible())) await page.getByRole('button', { name: /menu/i }).first().click();
  await tab.click();
  const holds = async (place, root) => {
    const choices = root.locator('label').filter({ has: page.locator('input[type="checkbox"]') }).filter({ hasText: /Period 3|Morning group/ });
    await choices.first().waitFor({ timeout: 120000 });
    const said = (await choices.allInnerTexts()).map((text) => text.replace(/\s+/g, ' ').trim());
    check(said.includes('Algebra II — Period 3'), `${label}, ${place}: a period in the name is said once`, said.join(' | '));
    check(said.includes('Morning group · Period 1'), `${label}, ${place}: a name without it still says it`, said.join(' | '));
    await choices.first().scrollIntoViewIfNeeded();
    await shot(page, `period-once-${place === 'the review' ? 'review' : 'dates'}-${label}`);
  };
  const more = page.getByRole('button', { name: /^More actions for/ }).first();
  await more.waitFor({ timeout: 60000 });
  await more.click();
  await page.getByRole('menuitem', { name: 'Dates & Classes', exact: true }).first().click();
  await holds('Dates & Classes', page.locator('#root'));
  // The review of a new lesson: a real lesson file, through the real creator.
  const creator = page.locator('summary', { hasText: 'Create and Assign' }).first();
  if (!(await creator.evaluate((summary) => summary.parentElement.open))) await creator.click();
  await page.locator('input[type="file"][accept="application/json,.json"]').setInputFiles({ name: 'lesson.json', mimeType: 'application/json', buffer: LESSON });
  const review = page.locator('[aria-label="Lesson pre-flight review"]');
  await review.waitFor({ timeout: 300000 });
  await review.getByRole('navigation', { name: 'Review steps' }).getByRole('button', { name: /Classes/ }).click();
  await holds('the review', review);
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nA period is said once in the choices.');
