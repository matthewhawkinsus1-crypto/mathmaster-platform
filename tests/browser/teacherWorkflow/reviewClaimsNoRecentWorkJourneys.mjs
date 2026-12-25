// MY MATH PATH NEVER TELLS A STUDENT ABOUT RECENT WORK THEY HAVE NOT DONE.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/reviewClaimsNoRecentWorkJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// "Review" is what the week calls a skill when no other reason fits, and it
// never looks at whether the student has worked on it. Its sentence said
// "after how your recent work on this went", to brand-new students too. Here:
// a student who has practiced nothing reads a sentence that is true, and so
// does their teacher. (The swap list's sentence: reviewClaimsNoRecentWork.test.mjs.)
//
// Exit code 1 on any finding.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { newSchoolContext } from './schoolClock.mjs';
import { CURATED_STUDENT_LABELS } from '../../../functions/shared/pathSkillLabels.mjs';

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
const recentWork = async (page) => ((await page.locator('body').innerText()).match(/[^\n]*recent work[^\n]*/gi) || []).join(' | ');
const coverage = { courseId: 'algebra2', skills: Object.fromEntries(Object.keys(CURATED_STUDENT_LABELS).map((code) => [code, { studentReady: true }])) };

for (const [label, width, height] of [['laptop', 1366, 900], ['phone', 390, 844]]) {
  const context = await newSchoolContext(browser, { viewport: { width, height } });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${label}: page error ${error.message}`));

  // The student: nothing practiced yet, and practice published for every skill.
  await page.goto(`${PAGE}?reset=1&as=student&studentId=910002`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.getByText('Log Out').first().waitFor({ timeout: 180000 });
  await page.evaluate((index) => window.__mmHarnessStore.set('pathCoverage/algebra2', index), coverage);
  await page.waitForTimeout(500);
  await page.goto(`${PAGE}?as=student&studentId=910002`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.getByText('Log Out').first().waitFor({ timeout: 180000 });
  await page.waitForTimeout(800);
  await page.getByText('My Math Path', { exact: true }).first().evaluate((node) => node.click());
  await page.getByText('Weekly session 1 of 4').first().waitFor({ timeout: 60000 });
  await page.waitForTimeout(1500);
  const cards = page.locator('li').filter({ hasText: /Weekly session \d of 4/ });
  check(await cards.count() === 4, `${label}: a week of four`, String(await cards.count()));
  check(await page.getByText('Extra practice with a skill from your course.', { exact: true }).count() > 0, `${label}: a skill no other reason fits says it is extra practice`);
  const card = cards.filter({ hasText: /Extra practice with a skill|recent work/ }).first();
  await card.evaluate((node) => window.scrollTo(0, node.getBoundingClientRect().top + window.scrollY - 200));
  const claimed = await recentWork(page);
  check(!claimed, `${label}: nothing on the student's page speaks of recent work`, claimed);
  await page.waitForTimeout(300);
  await shot(page, `student-${label}`);

  // Their teacher.
  await page.goto(`${PAGE}?reset=1`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.getByText('IN SESSION NOW').first().waitFor({ timeout: 90000 });
  const item = page.locator('nav, aside').getByRole('button', { name: /Students/ }).first();
  if (!(await item.isVisible())) await page.getByRole('button', { name: /menu/i }).first().click();
  await item.click();
  const row = page.getByRole('row', { name: /Garza, Oakley/ }).first();
  await row.waitFor({ timeout: 60000 });
  await row.getByRole('button', { name: 'Open', exact: true }).click();
  await page.getByRole('tab', { name: /Learning Profile/ }).or(page.getByRole('button', { name: /^Learning Profile$/ })).first().click({ timeout: 60000 });
  const reason = page.getByText(/Extra practice with a skill from the course\.|Review, after how recent work/).first();
  await reason.waitFor({ timeout: 60000 });
  await reason.scrollIntoViewIfNeeded();
  check(/Extra practice with a skill from the course\./.test(await reason.innerText()), `${label}: the teacher reads the same reason`, await reason.innerText());
  const told = await recentWork(page);
  check(!told, `${label}: nothing on the teacher's page speaks of recent work`, told);
  check(!/foundation gaps/i.test(await page.locator('body').innerText()), `${label}: no count of foundation gaps, which nothing works out`);
  await shot(page, `teacher-${label}`);
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nNo sentence speaks of work the student has not done.');
