// STUDENT ACCESS SPEAKS OF A SEARCH ONLY AFTER ONE.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/noSearchNoMatchJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// A teacher with no students yet opened Student Access and read "No students match
// that search." though nothing was searched. Here: the page says "0 students on the
// roster" and nothing about a search; a search that finds nobody still says so.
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

const STORE = 'mm-teacher-workflow-harness-db-v1';
for (const [label, width, height] of [['laptop', 1366, 900], ['phone', 390, 844]]) {
  const context = await newSchoolContext(browser, { viewport: { width, height } });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${label}: page error ${error.message}`));
  await page.goto(`${PAGE}?reset=1`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.getByText('IN SESSION NOW').first().waitFor({ timeout: 90000 });
  const openAccess = async () => {
    const item = page.locator('nav, aside').getByRole('button', { name: /Student Access/ }).first();
    if (!(await item.isVisible())) await page.getByRole('button', { name: /menu/i }).first().click();
    await item.click();
    await page.getByText(/\d+ students? on the roster/).waitFor({ timeout: 60000 });
  };
  await openAccess();
  await page.getByLabel('Search students').fill('zzzz');
  check(await page.getByText('No students match that search.').isVisible(), `${label}: a search that finds nobody says so`);
  // The same teacher before any student is theirs.
  const rows = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), STORE);
  const next = rows.map(([where, data]) => (/^grades\/[^/]+$/.test(where) ? [where, { ...data, assignedTeacherEmail: 'another.teacher@example.org' }] : [where, data]));
  await page.addInitScript(([key, value]) => localStorage.setItem(key, value), [STORE, JSON.stringify(next)]);
  await page.goto(PAGE, { waitUntil: 'domcontentloaded' });
  await page.locator('nav, aside').first().waitFor({ timeout: 90000 });
  await openAccess();
  check(await page.getByText(/^0 students on the roster/).isVisible(), `${label}: the page says there are no students`, await page.getByText(/on the roster/).innerText());
  check(await page.getByText('No students match that search.').count() === 0, `${label}: and says nothing about a search`);
  await page.getByLabel('Search students').scrollIntoViewIfNeeded();
  await shot(page, `no-search-${label}`);
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nIt speaks of a search only after one.');
