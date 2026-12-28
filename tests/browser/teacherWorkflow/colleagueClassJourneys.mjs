// A COLLEAGUE'S CLASS IS NOT ON A TEACHER'S SCREENS, AGAINST THE REAL APP IN MEMORY.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/colleagueClassJourneys.mjs
//
// Same harness as journeys.mjs (real App.jsx, firebase/* faked, invented
// school); same environment variables. From the review of a teacher's first
// hour (docs/handoffs/lanes/review-teacher-first-hour.md, finding 1): Home
// showed another teacher's class as this teacher's, with working controls.
//
//   C1  a teacher with classes: the colleague's class is on no class screen,
//       and in no class picker
//   C2  a lesson both teach: the picker names the colleague's class, and
//       saving a new date keeps it, and its period, on the lesson
//   C3  a teacher with no class: Home, Classes, Grades, Weekly Path and Pacing
//       say so, with no control and no made-up period
//   C4  the root administrator still sees every class
//   C5  "Select all" in a new lesson's review picks this teacher's classes only
//   C6  the class bar sends only the root administrator to Administration
//   C7  Home says so when its controls are for the class in session and not
//       the class chosen in the bar, and says nothing when they are the same
//   C8  a class unticked and ticked again keeps its place on a lesson; a save
//       the rules refuse says so and keeps the editor open
//   C9  the new teacher view offers the same classes as the usual one
//   C10 with no class to offer, a lesson's review and a student's page say who
//       can give one
//   C11 a student with no class record, in a period a colleague teaches too, is
//       on no roster: the bar says so, and so does the new view's Home
//   C12 "Release Feedback" on a Quiz both teach names the colleague's class, not its id
//
// Exit code 1 on any finding. Screenshots in tests/browser/artifacts/colleagueClass/.
import { mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { COLLEAGUE_CLASS } from './fixture.js';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const ARTIFACTS = path.join(path.dirname(fileURLToPath(import.meta.url)), '../artifacts/colleagueClass');
const PAGE = `${process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188'}/tests/browser/teacherWorkflow/index.html?reset=1`;
mkdirSync(ARTIFACTS, { recursive: true });
const launchOptions = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launchOptions);

const NAME = COLLEAGUE_CLASS.name;
const LESSON = new URL('../../fixtures/lessons/Polynomial_Division.json', import.meta.url);
// Every change to a review re-runs its whole pre-flight on the page (see dol2ReviewHonorsJourneys.mjs).
const REVIEW_MS = 300_000;
const CONTROLS = /^(Close|Open|Reopen|Unlock)\b|\+1 attempt/;
const findings = [];
const expect = (journey, condition, detail) => { if (!condition) findings.push(`${journey}: ${detail}`); };
const open = async (query) => {
  const context = await newSchoolContext(browser, { viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  page.on('pageerror', (error) => findings.push(`page error: ${error.message}`));
  await page.goto(`${PAGE}${query}`);
  await page.getByRole('heading', { name: 'Instructor Dashboard' }).waitFor({ timeout: 90_000 });
  await page.waitForTimeout(2500);
  return { context, page };
};
const go = async (page, name) => {
  await page.locator('nav, aside').getByRole('button', { name: new RegExp(`${name}(\\s*\\(\\d+\\))?$`) }).first().click();
  await page.waitForTimeout(1500);
};
const newView = async (page) => {
  await page.getByRole('button', { name: 'Try the new teacher view' }).click();
  await page.locator('select[aria-label], .tn-top select, select').first().waitFor();
  await page.waitForTimeout(1500);
};
const main = (page) => page.locator('main').innerText();
const stored = (page, key) => page.evaluate((id) => Object.fromEntries(JSON.parse(localStorage.getItem('mm-teacher-workflow-harness-db-v1')))[id], key);
const shot = (page, name) => page.screenshot({ path: path.join(ARTIFACTS, `${name}.png`) });
const controls = async (page) => (await page.locator('main').getByRole('button').allInnerTexts()).filter((label) => CONTROLS.test(label.trim()));

{
  const { context, page } = await open('&colleague=1');
  for (const tab of ['Home', 'Classes', 'Grades', 'Weekly Path', 'Curriculum Pacing']) {
    await go(page, tab);
    const text = await main(page);
    expect('C1', !text.includes(NAME), `${tab} shows the colleague's class`);
    expect('C1', text.includes('Algebra II'), `${tab} does not show this teacher's own class`);
  }
  await go(page, 'Home');
  expect('C1', (await controls(page)).length > 0, 'the premise: Home has class controls for this teacher\'s own class');
  await shot(page, 'c1-home');
  await context.close();
}
{
  // A fresh page: the class screens above leave one class chosen, which filters the assignment list.
  const { context, page } = await open('&colleague=1');
  await go(page, 'Assignments');
  const card = page.locator('article').filter({ hasText: 'Shared Lesson' }).first();
  await card.getByRole('button', { name: 'More actions for Shared Lesson' }).click();
  await page.getByRole('menuitem', { name: 'Dates & Classes' }).click();
  await page.waitForTimeout(500);
  const labels = await card.locator('label').allInnerTexts();
  expect('C1', !labels.some((label) => label.includes(NAME)), 'the class picker offers the colleague\'s class');
  expect('C2', (await card.innerText()).includes(`Also assigned to ${NAME}, taught by another teacher.`), 'the picker does not name the class it leaves out');
  await shot(page, 'c2-dates');
  const before = await stored(page, 'assignments/a-shared');
  const due = card.locator('input[type="datetime-local"]').first();
  const value = await due.inputValue();
  await due.fill(`${value.slice(0, 11)}${value.slice(11) === '20:15' ? '20:30' : '20:15'}`);
  await card.getByRole('button', { name: 'Save Dates' }).click();
  await page.waitForTimeout(1500);
  const after = await stored(page, 'assignments/a-shared');
  expect('C2', after.dueAt !== before.dueAt, 'the new date was not saved');
  expect('C2', JSON.stringify(after.assignedClassIds) === JSON.stringify(['c-alg1-p1', COLLEAGUE_CLASS.classId]), `the lesson's classes became ${JSON.stringify(after.assignedClassIds)}`);
  expect('C2', JSON.stringify([...after.assignedClassPeriods].sort()) === JSON.stringify(['Period 1', 'Period 3']), `the lesson's periods became ${JSON.stringify(after.assignedClassPeriods)}`);

  const reopen = async () => {
    await card.getByRole('button', { name: 'More actions for Shared Lesson' }).click();
    await page.getByRole('menuitem', { name: 'Dates & Classes' }).click();
    await page.waitForTimeout(500);
  };
  await reopen();
  const mine = card.getByRole('checkbox', { name: /Period 1/ });
  await mine.uncheck();
  await mine.check();
  await card.getByRole('button', { name: 'Save Dates' }).click();
  await page.waitForTimeout(1500);
  const ticked = await stored(page, 'assignments/a-shared');
  expect('C8', JSON.stringify(ticked.assignedClassIds) === JSON.stringify(['c-alg1-p1', COLLEAGUE_CLASS.classId]), `ticking a class again made the lesson's classes ${JSON.stringify(ticked.assignedClassIds)}`);
  await reopen();
  await page.evaluate(() => window.__mmHarnessStore.refuseNextUpdate());
  await mine.uncheck();
  await card.getByRole('button', { name: 'Save Dates' }).click();
  await page.waitForTimeout(1500);
  const told = await page.locator('body').innerText();
  expect('C8', told.includes('Dates and classes not saved') && told.includes('Only the teacher of this lesson’s first class can change which classes have it, and only by adding classes they teach. Nothing was saved.'), 'a refused save says nothing');
  expect('C8', await card.getByRole('button', { name: 'Save Dates' }).count() === 1, 'a refused save closes the editor');
  await shot(page, 'c8-refused');
  await context.close();
}
for (const [query, seesIt] of [['&colleague=1', false], ['&colleague=1&rootAdmin=1', true], ['&colleague=all', false]]) {
  const { context, page } = await open(query);
  await newView(page);
  const offered = await page.locator('select option').allInnerTexts();
  expect('C9', offered.some((label) => /All classes/.test(label)), `the premise: the new view has a class chooser: ${offered}`);
  expect('C9', offered.some((label) => label.includes(NAME)) === seesIt, `${query}: the new view's chooser offers ${offered.join(' | ')}`);
  if (!seesIt) expect('C9', !(await page.locator('body').innerText()).includes(NAME), `${query}: the new view shows the colleague's class`);
  if (query === '&colleague=all') expect('C9', !offered.some((label) => /Period \d/.test(label)), 'a teacher of no class is offered one in the new view');
  await shot(page, `c9-new-view${query.replace(/[&=]/g, '-')}`);
  await context.close();
}
{
  const { context, page } = await open('&colleague=all');
  for (const tab of ['Home', 'Classes', 'Grades', 'Weekly Path', 'Curriculum Pacing']) {
    await go(page, tab);
    const text = await main(page);
    expect('C3', text.includes('You are not the teacher of any class yet.'), `${tab} does not say why it is empty`);
    // Home's live room keeps its own "All periods" filter, for every teacher: it filters an empty room.
    const shown = tab === 'Home' ? text.replace(/All periods(\s*Period \d)+/, '') : text;
    expect('C3', !shown.includes(NAME) && !/Period \d/.test(shown), `${tab} shows a class or a period`);
    expect('C3', (await controls(page)).length === 0, `${tab} has class controls: ${await controls(page)}`);
    if (tab === 'Home') await shot(page, 'c3-home');
  }
  await context.close();
}
{
  const { context, page } = await open('&colleague=1&rootAdmin=1');
  await go(page, 'Classes');
  expect('C4', (await main(page)).includes(NAME), 'the root administrator no longer sees every class');
  await context.close();
}
{
  const { context, page } = await open('&colleague=1');
  await go(page, 'Assignments');
  const creator = page.locator('summary', { hasText: 'Create and Assign' }).first();
  if (!(await creator.evaluate((summary) => summary.parentElement.open))) await creator.click();
  await page.locator('input[type="file"][accept="application/json,.json"]').setInputFiles({ name: 'lesson.json', mimeType: 'application/json', buffer: readFileSync(LESSON) });
  const review = page.locator('[aria-label="Lesson pre-flight review"]');
  await review.waitFor({ timeout: REVIEW_MS });
  await review.getByRole('navigation', { name: 'Review steps' }).getByRole('button', { name: /Classes/ }).click({ timeout: REVIEW_MS });
  const picker = review.locator('fieldset', { hasText: 'Assign to MathMaster classes' });
  await picker.getByRole('button', { name: 'Select all' }).click({ timeout: REVIEW_MS });
  const offered = await picker.locator('label').allInnerTexts();
  await picker.getByText(/^[1-9]\d* selected$/).waitFor({ timeout: REVIEW_MS });
  expect('C5', offered.length > 1 && !offered.some((label) => label.includes(NAME)), `the review offers ${offered.join(' | ')}`);
  expect('C5', (await picker.innerText()).includes(`${offered.length} selected`), `"Select all" did not select exactly the ${offered.length} classes offered`);
  expect('C5', !(await review.innerText()).includes(NAME), 'the review names the colleague\'s class after "Select all"');
  await shot(page, 'c5-select-all');
  await context.close();
}
for (const [query, isRoot] of [['', false], ['&rootAdmin=1', true]]) {
  const { context, page } = await open(query);
  const again = async (change) => {
    await page.evaluate(change);
    await page.goto(`${PAGE.replace('?reset=1', '?')}${query}`);
    await page.getByRole('heading', { name: 'Instructor Dashboard' }).waitFor({ timeout: 90_000 });
    await page.waitForTimeout(2500);
    return main(page);
  };
  const who = isRoot ? 'the root administrator' : 'a teacher';
  const unplaced = await again(() => {
    const key = 'mm-teacher-workflow-harness-db-v1';
    const db = JSON.parse(localStorage.getItem(key));
    const [, record] = db.find(([name, data]) => /^grades\/[^/]+$/.test(name) && data.classId === 'c-alg2-p3');
    Object.assign(record, { classId: null, classPeriod: 'Period 3' });
    localStorage.setItem(key, JSON.stringify(db));
  });
  expect('C6', unplaced.includes('not on any class roster'), `the premise: ${who} is told of a student on no roster`);
  expect('C6', unplaced.includes(`which one they belong to. ${isRoot ? 'Give them a class in Administration' : 'Ask your administrator to give them a class'} and they will appear again.`), `${who} is told the wrong thing about a student on no roster`);
  await shot(page, isRoot ? 'c6-no-roster-root' : 'c6-no-roster');
  const name = await page.evaluate(() => {
    const [, record] = JSON.parse(localStorage.getItem('mm-teacher-workflow-harness-db-v1')).find(([key, data]) => /^grades\/[^/]+$/.test(key) && data.classId === null && data.classPeriod === 'Period 3');
    return record.displayName || [record.firstName, record.lastName].join(' ');
  });
  await page.keyboard.press('Control+k');
  await page.getByRole('searchbox', { name: 'Search', exact: true }).fill(name);
  await page.getByRole('listbox', { name: 'Results' }).getByRole('option').first().click();
  const drawer = page.getByRole('dialog').filter({ hasText: 'no class record' });
  await drawer.waitFor({ timeout: 10_000 }).catch(() => {});
  expect('C10', await drawer.count() > 0 && (await drawer.innerText()).includes(`${isRoot ? 'Give them a class in Administration' : 'Ask your administrator to give them a class'} and this becomes authoritative.`), `the student's page tells ${who} the wrong thing`);
  if (!isRoot) await shot(page, 'c10-student');
  const empty = await again(() => {
    const key = 'mm-teacher-workflow-harness-db-v1';
    localStorage.setItem(key, JSON.stringify(JSON.parse(localStorage.getItem(key)).filter(([name]) => !name.startsWith('classes/'))));
  });
  expect('C6', empty.includes(`${isRoot ? 'Create a class in Administration' : 'Ask your administrator to create a class'} so rosters`), `${who} is told the wrong thing when there is no class`);
  await context.close();
}
{
  const { context, page } = await open('');
  const note = page.getByRole('note').filter({ hasText: 'the class you chose' });
  const choose = async (name) => {
    await page.locator('main').getByRole('button', { name: /All classes|Period \d/ }).and(page.locator('[aria-haspopup="listbox"]')).click();
    await page.getByRole('option', { name: new RegExp(name) }).first().click();
    await page.waitForTimeout(1000);
  };
  expect('C7', await note.count() === 0, 'Home speaks of a chosen class before one is chosen');
  await choose('Algebra I — Period 5');
  expect('C7', await note.count() === 1 && /for Algebra II.*Period 3, not Algebra I — Period 5, the class you chose/.test(await note.innerText()), 'Home does not say whose controls it shows');
  await shot(page, 'c7-other-class');
  await choose('Algebra II — Period 3');
  expect('C7', await note.count() === 0, 'Home says the class differs when it does not');
  await context.close();
}
{
  const { context, page } = await open('&colleague=all');
  await go(page, 'Assignments');
  const creator = page.locator('summary', { hasText: 'Create and Assign' }).first();
  if (!(await creator.evaluate((summary) => summary.parentElement.open))) await creator.click();
  await page.locator('input[type="file"][accept="application/json,.json"]').setInputFiles({ name: 'lesson.json', mimeType: 'application/json', buffer: readFileSync(LESSON) });
  const review = page.locator('[aria-label="Lesson pre-flight review"]');
  await review.waitFor({ timeout: REVIEW_MS });
  await review.getByRole('navigation', { name: 'Review steps' }).getByRole('button', { name: /Classes/ }).click({ timeout: REVIEW_MS });
  await page.waitForTimeout(1000);
  expect('C10', (await review.innerText()).includes('then ask your administrator to give you a class.'), 'the review does not say who gives a teacher a class');
  await shot(page, 'c10-review');
  await context.close();
}
{
  const { context, page } = await open('&colleague=1');
  const name = await page.evaluate((classId) => {
    const key = 'mm-teacher-workflow-harness-db-v1';
    const db = JSON.parse(localStorage.getItem(key));
    db.find(([path]) => path === `classes/${classId}`)[1].period = 'Period 1';
    const [, record] = db.find(([path, data]) => /^grades\/[^/]+$/.test(path) && data.classId === 'c-alg1-p1');
    record.classId = null;
    localStorage.setItem(key, JSON.stringify(db));
    return record.displayName;
  }, COLLEAGUE_CLASS.classId);
  await page.goto(`${PAGE.replace('?reset=1', '?')}&colleague=1`);
  await page.getByRole('heading', { name: 'Instructor Dashboard' }).waitFor({ timeout: 90_000 });
  await page.waitForTimeout(2500);
  expect('C11', (await main(page)).includes('1 student is not on any class roster'), `the bar does not say ${name} is on no roster`);
  await shot(page, 'c11-no-roster');
  await newView(page);
  const row = page.locator('.tn-needs__row', { hasText: 'not on any class roster' });
  await row.waitFor({ timeout: 20_000 }).catch(() => {});
  expect('C11', await row.count() === 1 && (await row.innerText()).includes('1 student is not on any class roster'), `the new view's Home does not say ${name} is on no roster`);
  await shot(page, 'c11-no-roster-new-view');
  await context.close();
}
{
  const { context, page } = await open('&colleague=1');
  await page.evaluate(() => {
    const key = 'mm-teacher-workflow-harness-db-v1';
    const db = JSON.parse(localStorage.getItem(key));
    const lesson = db.find(([path]) => path === 'assignments/a-shared')[1];
    lesson.sections = lesson.sections.map((section) => ({ ...section, role: 'quiz', type: 'quiz', activityRole: 'quiz', questions: (section.questions || []).map((question) => ({ ...question, activityRole: 'quiz' })) }));
    localStorage.setItem(key, JSON.stringify(db));
  });
  await page.goto(`${PAGE.replace('?reset=1', '?')}&colleague=1`);
  await page.getByRole('heading', { name: 'Instructor Dashboard' }).waitFor({ timeout: 90_000 });
  await page.waitForTimeout(2500);
  await go(page, 'Grades');
  await page.locator('main').getByRole('button').and(page.locator('[aria-haspopup="listbox"]')).first().click();
  await page.getByRole('option', { name: /Algebra I — Period 1/ }).first().click();
  await page.waitForTimeout(1000);
  await page.locator('main select').filter({ has: page.locator('option', { hasText: 'Shared Lesson' }) }).first().selectOption({ label: await page.locator('main option', { hasText: 'Shared Lesson' }).first().innerText() });
  await page.getByRole('button', { name: 'Release Feedback to Students' }).click();
  const asked = await page.getByRole('dialog').or(page.getByRole('alertdialog')).last().innerText();
  expect('C12', asked.includes(`${NAME}: not one of your classes`) && !asked.includes(COLLEAGUE_CLASS.classId), `the question reads: ${asked}`);
  await shot(page, 'c12-release');
  await context.close();
}
await browser.close();
findings.forEach((finding) => console.log(`FINDING ${finding}`));
console.log(findings.length ? `${findings.length} finding(s)` : 'C1 to C12 passed');
process.exit(findings.length ? 1 : 0);
