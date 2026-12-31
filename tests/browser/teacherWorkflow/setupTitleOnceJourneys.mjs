// REVIEW / EDIT SETUP SAYS THE LESSON'S TITLE ONCE (polish walk, row 525).
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/setupTitleOnceJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE and CHROMIUM_PATH as in
//    journeys.mjs; DEVICES=desktop,phone.)
//
// A real lesson is imported and given to a class. From its row in Assignments,
// "Review / Edit Setup" opens. The line under the review's heading must read
// "title · Existing"; it read "title · Existing · title".
//
// Exit code 1 on any finding. Screenshots in
// tests/browser/artifacts/setupTitleOnce/ (git-ignored).

import { mkdirSync, readFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const ARTIFACTS = path.join(repo, 'tests/browser/artifacts/setupTitleOnce');
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const PAGE = `${ORIGIN}/tests/browser/teacherWorkflow/index.html`;
// Every change to the review re-runs the whole Pre-Flight on the page's main
// thread (practicePassSwitchJourneys.mjs).
const PREFLIGHT_MS = 300_000;

const LESSON_NAME = 'L1_Day1_Interval_Domain_Range.json';
const LESSON_TEXT = readFileSync(path.join(repo, 'teacher-import-jsons/algebra2-honors-module1', LESSON_NAME), 'utf8');
const LESSON_TITLE = JSON.parse(LESSON_TEXT).assignment.title;
const CLASS = { id: 'c-alg2-p3', period: 'Period 3' };

const DEVICES = [
  { name: 'desktop', viewport: { width: 1366, height: 768 } },
  { name: 'phone', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
].filter((device) => !process.env.DEVICES || process.env.DEVICES.split(',').includes(device.name));

rmSync(ARTIFACTS, { recursive: true, force: true });
mkdirSync(ARTIFACTS, { recursive: true });
const launchOptions = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launchOptions);

const findings = [];
const passed = [];

const run = async (page, device, expect) => {
  const review = page.locator('[aria-label="Lesson pre-flight review"]');
  const phone = device.name === 'phone';
  const step = async (label) => {
    await review.getByRole('navigation', { name: 'Review steps' }).getByRole('button', { name: new RegExp(label) }).click({ timeout: PREFLIGHT_MS });
    await page.waitForTimeout(250);
  };
  const openAssignments = async () => {
    await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
    await page.waitForTimeout(600);
    await page.locator('nav, aside').getByRole('button', { name: /Assignments$/ }).first().click();
  };
  const press = async (name) => {
    if (phone) await step('Check');
    await review.locator('footer').getByRole('button', { name }).click({ timeout: PREFLIGHT_MS });
  };

  // The lesson, through the real creator, saved to the Library, then given to
  // the class as an assigned lesson is stored.
  await page.goto(`${PAGE}?reset=1`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await openAssignments();
  const creator = page.locator('summary', { hasText: 'Create and Assign' }).first();
  await creator.waitFor({ timeout: 30000 });
  if (!(await creator.evaluate((summary) => summary.parentElement.open))) await creator.click();
  const before = await page.evaluate(() => window.__mmHarnessStore.paths('assignments/'));
  await page.locator('input[type="file"][accept="application/json,.json"]').setInputFiles({ name: LESSON_NAME, mimeType: 'application/json', buffer: Buffer.from(LESSON_TEXT) });
  await review.waitFor({ timeout: PREFLIGHT_MS });
  await press(/^(Save to Library|Save)$/);
  await review.waitFor({ state: 'detached', timeout: PREFLIGHT_MS });
  const [lesson] = (await page.evaluate(() => window.__mmHarnessStore.paths('assignments/'))).filter((entry) => !before.includes(entry));
  await page.evaluate(([target, cls]) => {
    const db = window.__mmHarnessStore;
    const level = db.get(`classes/${cls.id}`)?.courseLevel || 'standard';
    db.set(target, { ...db.get(target), assignedClassIds: [cls.id], assignedClassPeriods: [cls.period], rigorVariant: level, dueAt: '2026-12-18T23:59:00.000Z', dueDate: '2026-12-18', libraryOnly: false });
  }, [lesson, CLASS]);
  const openSetup = async () => {
    await page.goto(PAGE, { waitUntil: 'domcontentloaded', timeout: 120000 });
    await openAssignments();
    const menu = page.getByRole('button', { name: new RegExp(`^More actions for (New title: )?${LESSON_TITLE.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`) }).first();
    await menu.waitFor({ state: 'attached', timeout: 30000 });
    if (!(await menu.isVisible())) {
      const folded = page.locator('details:not([open])').filter({ has: menu });
      for (let index = 0; index < await folded.count(); index += 1) await folded.nth(index).evaluate((details) => { details.open = true; });
    }
    await menu.scrollIntoViewIfNeeded();
    await menu.click();
    await page.getByRole('menuitem', { name: 'Review / Edit Setup' }).first().click();
    await review.waitFor({ timeout: PREFLIGHT_MS });
  };

  await openSetup();
  const line = (await review.locator('header').first().innerText()).split('\n').map((text) => text.trim()).filter((text) => text.includes(LESSON_TITLE));
  expect('open', line.length === 1 && line[0] === `${LESSON_TITLE} · Existing`, `the line under the heading is the title, then "Existing" (${JSON.stringify(line)})`);
  await page.screenshot({ path: path.join(ARTIFACTS, `open-${device.name}.png`) });
};

for (const device of DEVICES) {
  const context = await newSchoolContext(browser, { viewport: device.viewport, isMobile: device.isMobile, hasTouch: device.hasTouch });
  const page = await context.newPage();
  const start = findings.length;
  const expect = (journey, condition, detail) => {
    if (!condition) findings.push(`[${journey}, ${device.name}] ${detail}`);
    return Boolean(condition);
  };
  page.on('pageerror', (error) => findings.push(`[${device.name}] page error: ${error.message}`));
  try {
    await run(page, device, expect);
  } catch (error) {
    findings.push(`[${device.name}] stopped: ${error.message.split('\n')[0]}`);
    await page.screenshot({ path: path.join(ARTIFACTS, `stopped-${device.name}.png`) }).catch(() => {});
  }
  if (findings.length === start) passed.push(device.name);
  await context.close();
}
await browser.close();

console.log(`passed: ${passed.join(', ') || 'none'}`);
if (findings.length) {
  console.log(`\n${findings.length} finding(s):`);
  findings.forEach((finding) => console.log(`  ${finding}`));
  process.exit(1);
}
console.log('Review / Edit Setup says the title once.');
