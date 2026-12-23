// THE PROCTOR MONITOR'S "SUBMIT" ASKS FIRST (first-hour review, finding 57).
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/proctorSubmitJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH and VIEWPORTS as
//    in teamsRemovalJourneys.mjs beside this file.)
//
// The real App.jsx with `firebase/*` replaced by the in-memory fakes, and the
// secure exam service's own sandbox. In the classic view and in the new one, a
// teacher creates a test for one student and presses Submit on the monitor:
//
//   P1  A question names the test and the student, says how much is answered,
//       that it cannot be undone and what the student sees next. It opens on
//       "Keep it open", so Enter, Escape and that button all leave the test
//       as it was.
//   P2  "Submit the test" ends it, as the button did before.
//
// Also: the question fits the window, and no page error. Exit code 1 on any
// finding. Screenshots in tests/browser/artifacts/proctorSubmit/ (git-ignored).

import { mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');

const here = path.dirname(fileURLToPath(import.meta.url));
const ARTIFACTS = path.resolve(here, '../artifacts/proctorSubmit');
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const PAGE = `${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1`;
const VIEWPORTS = (process.env.VIEWPORTS || '1366x768,390x844')
  .split(',').map((entry) => entry.split('x').map(Number)).map(([width, height]) => ({ width, height }));

rmSync(ARTIFACTS, { recursive: true, force: true });
mkdirSync(ARTIFACTS, { recursive: true });

const launchOptions = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launchOptions);

const findings = [];
const passed = [];
const squash = (value) => String(value || '').replace(/\s+/g, ' ').trim();
const text = async (locator) => squash(await locator.innerText());
// Pressed by the element, not the pointer: at phone width the classic view's menu is folded away.
const press = (locator) => locator.first().evaluate((button) => button.click());

const VIEWS = {
  classic: {
    open: async (page) => {
      await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
      await press(page.locator('nav, aside').getByRole('button', { name: /Secure Exams/, includeHidden: true }));
    },
  },
  new: {
    before: () => window.localStorage.setItem('mathmaster:newTeacherView:harness-teacher-uid', 'on'),
    open: async (page) => {
      const place = page.locator('nav[aria-label="Teacher places"] [data-place="grading"]');
      await place.first().waitFor({ state: 'attached', timeout: 60000 });
      await press(place);
      const tests = page.locator('nav[aria-label="Grading screens"] button').filter({ hasText: /^Tests$/ });
      await tests.first().waitFor({ timeout: 30000 });
      await press(tests);
    },
  },
};

const run = async (page, expect, shot) => {
  const create = page.getByRole('button', { name: 'Create session' });
  await create.waitFor({ timeout: 60000 });
  const student = page.locator('label').filter({ hasText: /^Student/ }).locator('select').first();
  await student.selectOption({ index: 1 });
  const [last, first] = (await text(student.locator('option:checked'))).split(' · ')[0].split(', ');
  const name = `${first} ${last}`;
  await create.click();
  const row = page.locator('[aria-label="Live proctor monitor sessions"] tbody tr').first();
  await row.waitFor({ timeout: 30000 });
  const submit = row.getByRole('button', { name: 'Submit', exact: true });
  const question = page.getByRole('alertdialog');

  // P1 ------------------------------------------------------------------------
  await submit.click();
  await question.waitFor({ timeout: 5000 }).catch(() => {});
  if (!expect('P1', await question.count() === 1, `Submit asks first (the row says: ${await text(row)})`)) return;
  const asked = await text(question);
  expect('P1', new RegExp(`^Submit .+ for ${name}\\?`).test(asked), `it names the test and ${name} (${asked})`);
  expect('P1', asked.includes('This ends the test now, and you cannot undo it.'), 'it says the test ends for good');
  expect('P1', /Answered so far: 0 of \d+\. A question with no answer earns no credit\./.test(asked), 'it says how much is answered');
  expect('P1', asked.includes('The student sees the score, the answers and the worked solutions right away.'), 'it says this test\'s results go to the student at once');
  const box = await question.boundingBox();
  const { width, height } = page.viewportSize();
  expect('P1', box && box.x >= 0 && box.y >= 0 && box.x + box.width <= width && box.y + box.height <= height, `the question fits the window (${JSON.stringify(box)})`);
  await shot('question');
  const stillOpen = async (how) => {
    await question.waitFor({ state: 'detached', timeout: 5000 });
    await page.waitForTimeout(500);
    expect('P1', /Not started/.test(await text(row)) && await submit.count() === 1, `${how} leaves the test as it was (${await text(row)})`);
  };
  await page.keyboard.press('Enter');
  await stillOpen('Enter');
  await submit.click();
  await question.waitFor({ timeout: 5000 });
  await page.keyboard.press('Escape');
  await stillOpen('Escape');
  await submit.click();
  await question.getByRole('button', { name: 'Keep it open' }).click();
  await stillOpen('"Keep it open"');

  // P2 ------------------------------------------------------------------------
  await submit.click();
  await question.getByRole('button', { name: 'Submit the test' }).click();
  await row.getByText('Submitted by a teacher').waitFor({ timeout: 10000 });
  expect('P2', await submit.count() === 0 && /Released/.test(await text(row)), `the test is submitted and its results released, as before (${await text(row)})`);
  await shot('submitted');
};

for (const viewport of VIEWPORTS) {
  for (const [view, { before, open }] of Object.entries(VIEWS)) {
    const label = `${view} view @ ${viewport.width}x${viewport.height}`;
    const context = await newSchoolContext(browser, { viewport });
    if (before) await context.addInitScript(before);
    const page = await context.newPage();
    const start = findings.length;
    const expect = (journey, condition, detail) => {
      if (!condition) findings.push(`[${journey}, ${label}] ${detail}`);
      return Boolean(condition);
    };
    const shot = (name) => page.screenshot({ path: path.join(ARTIFACTS, `${name}-${view}-${viewport.width}.png`) }).catch(() => {});
    page.on('pageerror', (error) => findings.push(`[${label}] page error: ${error.message}`));
    try {
      await page.goto(PAGE, { waitUntil: 'domcontentloaded', timeout: 120000 });
      await open(page);
      await run(page, expect, shot);
    } catch (error) {
      findings.push(`[${label}] stopped: ${error.message.split('\n')[0]}`);
      await shot('stopped');
    }
    if (findings.length === start) passed.push(label);
    await context.close();
  }
}
await browser.close();

console.log(`passed: ${passed.join(', ') || 'none'}`);
if (findings.length) {
  console.log(`\n${findings.length} finding(s):`);
  findings.forEach((finding) => console.log(`  ${finding}`));
  process.exit(1);
}
console.log('The proctor monitor asks before it submits a test.');
