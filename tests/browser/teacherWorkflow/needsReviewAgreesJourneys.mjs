// GRADE EXPORT DOES NOT CONTRADICT ITSELF.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/needsReviewAgreesJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// On a lesson already uploaded, one student's exit ticket Recovery waits for the
// teacher. The row counted the lesson's finalized grades and then said "No
// finalized grade could be produced yet". Here: the count stays, the false half
// is gone, and the row still sends the teacher to the grades.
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
  const rows = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), STORE);
  // Last week's lesson in Period 3 was exported: mark it uploaded, and hold one student's exit ticket Recovery.
  let held = false;
  const next = rows.map(([where, data]) => {
    if (where.startsWith('gradeTransferSnapshots/') && data.assignmentId === 'a-lastweek' && data.classId === 'c-alg2-p3') return [where, { ...data, uploadConfirmedAt: data.createdAt }];
    if (!held && /^grades\/[^/]+$/.test(where) && data.classId === 'c-alg2-p3' && data.gradesByAssignment?.['a-lastweek']) {
      held = true;
      return [where, { ...data, sectionRecoveryByAssignment: { ...data.sectionRecoveryByAssignment, 'a-lastweek': { dol: { section: 'dol', status: 'held' } } } }];
    }
    return [where, data];
  });
  await page.addInitScript(([key, value]) => localStorage.setItem(key, value), [STORE, JSON.stringify(next)]);
  await page.goto(PAGE, { waitUntil: 'domcontentloaded' });
  await page.getByText('IN SESSION NOW').first().waitFor({ timeout: 90000 });
  const item = page.locator('nav, aside').getByRole('button', { name: /Grade Export/ }).first();
  if (!(await item.isVisible())) await page.getByRole('button', { name: /menu/i }).first().click();
  await item.click();
  const row = page.locator('.tw-export-row[data-export-status="needsReview"]').first();
  await row.waitFor({ timeout: 60000 });
  await row.scrollIntoViewIfNeeded();
  const said = (await row.innerText()).replace(/\s+/g, ' ');
  check(/[1-9]\d* finalized grades/.test(said), `${label}: the row counts its finalized grades`, said);
  check(!/No finalized grade/.test(said), `${label}: it does not say there are none`, said);
  check(/Needs review/.test(said) && /Open the grades to check\./.test(said), `${label}: it still sends the teacher to the grades`, said);
  await shot(page, `needs-review-${label}`);
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nThe row agrees with its count.');
