// A LESSON IS PUBLISHED: THAT COMES FIRST, AND ALONE.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/publishedComesFirstJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// After "Create & Assign", four notices were up at once: two steps the teacher
// had already done, a Google Classroom warning, and "Published" last. Here:
// each step's notice goes when the next begins, and "Published" stands above
// what Google Classroom said. The lesson is stored once either way.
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
const open = async (page, name) => {
  const item = page.locator('nav, aside').getByRole('button', { name }).first();
  if (!(await item.isVisible())) await page.getByRole('button', { name: /menu/i }).first().click();
  await item.click();
};

const titles = (page) => page.locator('.mm-toast__title').allTextContents();
const context = await newSchoolContext(browser, { viewport: { width: 1366, height: 768 } });
const page = await context.newPage();
page.on('pageerror', (error) => failures.push(`page error ${error.message}`));
await page.goto(`${PAGE}?reset=1&questions=real`, { waitUntil: 'domcontentloaded', timeout: 180000 });
await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
await page.addInitScript((key) => {
  // Two of the harness's lessons, with the course and answers the editor and Assignment Review ask for.
  const saved = localStorage.getItem(key);
  if (!saved || saved.includes('"courseId":"algebra2"')) return;
  localStorage.setItem(key, JSON.stringify(JSON.parse(saved).map(([where, data]) => (!['assignments/a-library', 'assignments/a-today'].includes(where) ? [where, data] : [where, {
    ...data, courseId: 'algebra2', standards: ['A2.6E'],
    sections: data.sections.map((section) => ({ ...section, questions: section.questions.map((question) => (question.type === 'literal' ? { ...question, answer: question.acceptedAnswers[0] } : question)) })),
  }]))));
}, STORE);
await page.goto(`${PAGE}?questions=real`, { waitUntil: 'domcontentloaded' });
await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
// Notices stay up through the whole journey, so an answered one can only have been taken away.
await page.evaluate(() => { const real = window.setTimeout; window.setTimeout = (run, ms, ...rest) => real(run, ms >= 5000 && ms <= 10000 ? 600000 : ms, ...rest); });
await open(page, /Library$/);
await page.getByRole('button', { name: 'Assign to class' }).first().click();
await page.locator('label', { hasText: 'Algebra II Lab — Period 3' }).locator('input[type="checkbox"]').last().check();
check((await titles(page)).join() === 'Choose the class and dates', 'assigning says what to do first', (await titles(page)).join(' | '));
await page.getByRole('button', { name: 'Save Dates' }).click();
await page.locator('.mm-toast', { hasText: 'Review before assigning' }).waitFor({ timeout: 60000 });
check((await titles(page)).join() === 'Review before assigning', 'the review takes the place of the step before it', (await titles(page)).join(' | '));
const before = await page.evaluate(() => window.__mmHarnessStore.paths('assignments/').length);
await page.getByRole('dialog', { name: 'Lesson pre-flight review' }).getByRole('button', { name: 'Create & Assign' }).click({ force: true });
await page.locator('.mm-toast', { hasText: 'Published “' }).waitFor({ timeout: 60000 });
await page.waitForTimeout(500);
const after = await titles(page);
check(after.length === 2 && /^Published “/.test(after[0]) && /^Assigned in MathMaster/.test(after[1]), 'then "Published", with what Google Classroom said under it', after.join(' | '));
check((await page.evaluate(() => window.__mmHarnessStore.paths('assignments/').length)) === before + 1, 'one assignment is stored');
await shot(page, 'published');
await context.close();
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nPublished comes first, and no answered step is left up.');
