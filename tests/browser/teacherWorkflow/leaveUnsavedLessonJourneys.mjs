// LEAVING A LESSON THAT IS NOT SAVED ASKS FIRST (polish walk row 623; the owner's Q489).
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/leaveUnsavedLessonJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH and SHOTS.)
//
//   1  A new lesson, just imported: the X, Escape and "Back to Creator" (a
//      phone's "Cancel") each ask. "Stay" is ready to press and keeps the
//      review; "Leave without saving" closes it, and nothing was stored.
//   2  A lesson with a question to fix is kept in Incomplete Assignments, so
//      leaving its review asks nothing.
//   3  A saved lesson, opened to edit its setup: leaving asks nothing.
//
// Exit code 1 on any finding.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PAGE = `${process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188'}/tests/browser/teacherWorkflow/index.html`;
const SHOTS = process.env.SHOTS || '';
const SLOW = 300_000; // The whole Pre-Flight runs on the page's main thread.
const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launch.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launch);

const NAME = 'L1_Day1_Interval_Domain_Range.json';
const LESSON = readFileSync(path.join(repo, 'teacher-import-jsons/algebra2-honors-module1', NAME), 'utf8');
const TITLE = JSON.parse(LESSON).assignment.title;
const BROKEN = (() => {
  const lesson = JSON.parse(LESSON);
  const [question] = lesson.sections.flatMap((section) => section.questions || []);
  question.alignments = [{ framework: 'none such', code: 'x' }];
  return JSON.stringify(lesson);
})();
const failures = [];
const check = (holds, what, seen = '') => {
  console.log(`${holds ? 'ok  ' : 'FAIL'} ${what}${holds || !seen ? '' : `: ${seen}`}`);
  if (!holds) failures.push(what);
};

for (const [device, options] of [['laptop', { viewport: { width: 1366, height: 768 } }], ['phone', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }]]) {
  const context = await newSchoolContext(browser, options);
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${device}: page error ${error.message}`));
  const review = page.locator('[aria-label="Lesson pre-flight review"]');
  const question = page.getByRole('alertdialog', { name: 'This lesson is not saved yet. Leave it?' });
  const lessons = () => page.evaluate(() => window.__mmHarnessStore.paths('assignments/').length);
  const bringIn = async (text) => {
    await page.goto(`${PAGE}?reset=1`, { waitUntil: 'domcontentloaded', timeout: 120_000 });
    await page.getByText('IN SESSION NOW').waitFor({ timeout: 60_000 });
    await page.waitForTimeout(600);
    await page.locator('nav, aside').getByRole('button', { name: /Assignments$/ }).first().click();
    const creator = page.locator('summary', { hasText: 'Create and Assign' }).first();
    await creator.waitFor({ timeout: 30_000 });
    if (!(await creator.evaluate((summary) => summary.parentElement.open))) await creator.click();
    const before = await lessons();
    await page.locator('input[type="file"][accept="application/json,.json"]').setInputFiles({ name: NAME, mimeType: 'application/json', buffer: Buffer.from(text) });
    await review.waitFor({ timeout: SLOW });
    return before;
  };
  const back = () => review.locator('footer').getByRole('button', { name: /^(Back to Creator|Cancel)$/ }).click({ timeout: SLOW });
  const close = () => review.getByRole('button', { name: 'Close pre-flight' }).click({ timeout: SLOW });

  const before = await bringIn(LESSON);
  const said = (await review.innerText()).replace(/\s+/g, ' ');
  check(/Google Classroom post and student notes\. MathMaster saves the topic, post, grade settings and notes plan with this lesson\./.test(said) && !/AI-prepared|AI-written/.test(said), `${device}: the review does not say who wrote the lesson`);
  for (const [way, leave] of [['the X', close], ['Escape', () => page.keyboard.press('Escape')], [device === 'phone' ? 'Cancel' : 'Back to Creator', back]]) {
    await leave();
    await question.waitFor({ timeout: 10_000 }).catch(() => {});
    check(await question.count() === 1, `${device}: ${way} asks before a new lesson is lost`);
    if (!(await question.count())) break;
    const stay = question.getByRole('button', { name: 'Stay', exact: true });
    check(await stay.evaluate((node) => node === document.activeElement), `${device}: ${way}: "Stay" is ready to press`);
    if (SHOTS && way === 'the X') await page.screenshot({ path: path.join(SHOTS, `leave-${device}.png`) });
    await stay.click();
    await question.waitFor({ state: 'detached' });
    check(await review.isVisible() && (await review.innerText()).includes(TITLE), `${device}: ${way}: "Stay" keeps the lesson in review`);
  }
  if (await review.count()) {
    await back();
    if (await question.count()) await question.getByRole('button', { name: 'Leave without saving', exact: true }).click();
    await review.waitFor({ state: 'detached', timeout: 10_000 }).catch(() => {});
  }
  check(await review.count() === 0 && await lessons() === before, `${device}: "Leave without saving" closes the review, and nothing was stored`);

  await bringIn(BROKEN);
  await page.getByText('Saved to Incomplete Assignments').first().waitFor({ timeout: SLOW });
  await back();
  await page.waitForTimeout(500);
  check(await question.count() === 0 && await review.count() === 0, `${device}: a lesson kept in Incomplete Assignments is left without a question`);

  const had = (await bringIn(LESSON), await page.evaluate(() => window.__mmHarnessStore.paths('assignments/')));
  if (device === 'phone') await review.getByRole('navigation', { name: 'Review steps' }).getByRole('button', { name: /Check/ }).click({ timeout: SLOW });
  await review.locator('footer').getByRole('button', { name: /^(Save to Library|Save)$/ }).click({ timeout: SLOW });
  await review.waitFor({ state: 'detached', timeout: SLOW });
  // Given to a class, as an assigned lesson is stored, and opened again from the Assignments tab.
  await page.evaluate((before) => {
    const db = window.__mmHarnessStore;
    const lesson = db.paths('assignments/').find((entry) => !before.includes(entry));
    db.set(lesson, { ...db.get(lesson), assignedClassIds: ['c-alg2-p3'], assignedClassPeriods: ['Period 3'], dueAt: '2026-12-18T23:59:00.000Z', dueDate: '2026-12-18', libraryOnly: false });
  }, had);
  await page.goto(PAGE, { waitUntil: 'domcontentloaded', timeout: 120_000 });
  await page.getByText('IN SESSION NOW').waitFor({ timeout: 60_000 });
  await page.waitForTimeout(600);
  await page.locator('nav, aside').getByRole('button', { name: /Assignments$/ }).first().click();
  const menu = page.getByRole('button', { name: `More actions for ${TITLE}`, exact: true }).first();
  await menu.waitFor({ state: 'attached', timeout: 30_000 });
  if (!(await menu.isVisible())) {
    const folded = page.locator('details:not([open])').filter({ has: menu });
    for (let index = await folded.count() - 1; index >= 0; index -= 1) await folded.nth(index).evaluate((details) => { details.open = true; });
  }
  await menu.scrollIntoViewIfNeeded();
  await menu.click();
  await page.getByRole('menuitem', { name: 'Review / Edit Setup' }).first().click();
  await review.waitFor({ timeout: SLOW });
  await close();
  await page.waitForTimeout(500);
  check(await question.count() === 0 && await review.count() === 0, `${device}: a saved lesson's setup is left without a question`);
  await context.close();
}

await browser.close();
if (failures.length) { console.error(`\n${failures.length} finding(s).`); process.exit(1); }
console.log('\nA lesson that is not saved is not lost without a word.');
