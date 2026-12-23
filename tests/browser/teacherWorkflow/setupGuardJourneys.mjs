// REVIEW / EDIT SETUP ON A LESSON STUDENTS HAVE WORKED IN (audit eight's fault
// on main).
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/setupGuardJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE and CHROMIUM_PATH as in
//    journeys.mjs; DEVICES=desktop,phone.)
//
// A real lesson is imported through the creator and given to a class. From the
// Assignments tab, whose roster carries no grades, its setup is edited:
//
//   G1  Nobody has work in it: the calculator rule can change, and is saved.
//   G2  A student has work in it: a new calculator rule is refused, and so is a
//       second class. Nothing is stored; the review stays open and says why.
//   G2-moved  The only student with work has since moved to another teacher,
//       whose students this teacher cannot read: still refused.
//   G3  The same lesson with only a new title: saved.
//   G4  MathMaster cannot read who has work: the change is refused, and says so.
//   G5  A lesson in an Honors class, without Honors depth and with student work:
//       a new due date is saved. The panel still says what depth it lacks.
//   G6  The same lesson, given a late date before its due date: Save is held.
//
// Also: the reason fits the window, and no page error. Exit code 1 on any
// finding. Screenshots in tests/browser/artifacts/setupGuard/ (git-ignored).

import { mkdirSync, readFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const ARTIFACTS = path.join(repo, 'tests/browser/artifacts/setupGuard');
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const PAGE = `${ORIGIN}/tests/browser/teacherWorkflow/index.html`;
// Every change to the review re-runs the whole Pre-Flight on the page's main
// thread (practicePassSwitchJourneys.mjs).
const PREFLIGHT_MS = 300_000;

const LESSON_NAME = 'L1_Day1_Interval_Domain_Range.json';
const LESSON_TEXT = readFileSync(path.join(repo, 'teacher-import-jsons/algebra2-honors-module1', LESSON_NAME), 'utf8');
const LESSON_TITLE = JSON.parse(LESSON_TEXT).assignment.title;
const CLASS = { id: 'c-alg2-p3', period: 'Period 3' };
const SECOND_CLASS = 'Algebra II Lab — Period 3';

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
  const problem = review.locator('[data-preflight-save-problem]');
  const phone = device.name === 'phone';
  const step = async (label) => {
    await review.getByRole('navigation', { name: 'Review steps' }).getByRole('button', { name: new RegExp(label) }).click({ timeout: PREFLIGHT_MS });
    await page.waitForTimeout(250);
  };
  const get = (target) => page.evaluate((key) => window.__mmHarnessStore.get(key), target);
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
  const lessonId = lesson.split('/')[1];
  await page.evaluate(([target, cls]) => {
    const db = window.__mmHarnessStore;
    const level = db.get(`classes/${cls.id}`)?.courseLevel || 'standard';
    db.set(target, { ...db.get(target), assignedClassIds: [cls.id], assignedClassPeriods: [cls.period], rigorVariant: level, dueAt: '2026-12-18T23:59:00.000Z', dueDate: '2026-12-18', libraryOnly: false });
  }, [lesson, CLASS]);
  const studentKey = await page.evaluate((id) => window.__mmHarnessStore.paths('grades/').find((key) => key.split('/').length === 2 && window.__mmHarnessStore.get(key)?.classId === id), CLASS.id);
  const setWork = (has) => page.evaluate(([key, id, on]) => {
    const db = window.__mmHarnessStore;
    const record = db.get(key);
    const { [id]: _gone, ...rest } = record.gradesByAssignment || {};
    db.set(key, { ...record, gradesByAssignment: on ? { ...rest, [id]: { 0: { attempts: 1, isCorrect: true, score: 100 } } } : rest });
  }, [studentKey, lessonId, has]);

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
  const setCalculator = async () => {
    await step('Delivery');
    const select = review.locator('[data-preflight-calculator] select');
    await select.waitFor({ timeout: PREFLIGHT_MS });
    const now = await select.inputValue();
    const next = (await select.locator('option').evaluateAll((options) => options.map((option) => option.value))).find((value) => value !== now);
    await select.selectOption(next, { timeout: PREFLIGHT_MS });
  };
  const save = () => press(/^Save Setup$/);
  const saved = async (journey, detail) => {
    const gone = await review.waitFor({ state: 'detached', timeout: 120000 }).then(() => true, () => false);
    return expect(journey, gone, `${detail} (${gone ? '' : await problem.innerText({ timeout: 1000 }).catch(() => 'no reason on the screen')})`);
  };
  const refused = async (journey, was, words) => {
    await problem.waitFor({ timeout: 60000 }).catch(() => {});
    const shown = await problem.count() ? (await problem.innerText()).replace(/\s+/g, ' ') : '';
    expect(journey, JSON.stringify(await get(lesson)) === JSON.stringify(was), 'nothing about the lesson is stored');
    expect(journey, await review.count() === 1, 'the review stays open');
    expect(journey, shown.startsWith('Nothing was saved') && shown.includes(words), `it says why ("${shown}")`);
    expect(journey, (await problem.getAttribute('role').catch(() => null)) === 'alert', 'and says it aloud');
    const box = await problem.boundingBox();
    const { width, height } = page.viewportSize();
    expect(journey, box && box.x >= 0 && box.y >= 0 && box.x + box.width <= width + 1 && box.y + box.height <= height + 1, `the reason is on the screen (${JSON.stringify(box)})`);
    await page.screenshot({ path: path.join(ARTIFACTS, `${journey}-${device.name}.png`) });
  };

  // G1 ------------------------------------------------------------------------
  await setWork(false);
  await openSetup();
  const first = await get(lesson);
  await setCalculator();
  await save();
  await saved('G1', 'with no work in the lesson, a new calculator rule is saved');
  const second = await get(lesson);
  expect('G1', JSON.stringify(first.toolPolicy) !== JSON.stringify(second.toolPolicy), 'and stored');

  // G2 ------------------------------------------------------------------------
  await setWork(true);
  await openSetup();
  await setCalculator();
  await save();
  await refused('G2', second, 'Students already have work in this lesson, so its calculator and tools cannot change.');
  await openSetup();
  await step('Classes');
  await review.getByRole('checkbox', { name: new RegExp(SECOND_CLASS) }).first().check({ timeout: PREFLIGHT_MS });
  await save();
  await refused('G2-class', second, 'Students already have work in this lesson, so its classes cannot change.');

  await page.evaluate((key) => {
    const db = window.__mmHarnessStore;
    db.set(key, { ...db.get(key), classId: 'c-of-another-teacher', classPeriod: 'Period 9', assignedTeacherEmail: 'another.teacher@harness.example' });
  }, studentKey);
  await openSetup();
  await setCalculator();
  await save();
  await refused('G2-moved', second, 'Students already have work in this lesson, so its calculator and tools cannot change.');

  // G3 ------------------------------------------------------------------------
  await openSetup();
  if (phone) await step('Details');
  await review.getByLabel(/title/i).first().fill(`New title: ${LESSON_TITLE}`, { timeout: PREFLIGHT_MS });
  await save();
  await saved('G3', 'with work in the lesson, a new title is saved');
  const third = await get(lesson);
  expect('G3', third.title === `New title: ${LESSON_TITLE}`, `and stored (${third.title})`);

  // G4 ------------------------------------------------------------------------
  await openSetup();
  await setCalculator();
  await page.evaluate(() => { window.__mmHarness.failStudentWorkCheck = true; });
  await save();
  await refused('G4', third, 'MathMaster could not check whether students have work in this lesson.');

  // G5 ------------------------------------------------------------------------
  await page.evaluate(([target, classId]) => {
    const db = window.__mmHarnessStore;
    db.failServerReads = null;
    const stored = db.get(target);
    db.set(`classes/${classId}`, { ...db.get(`classes/${classId}`), courseLevel: 'honors' });
    db.set(target, {
      ...stored,
      rigorVariant: 'honors',
      sections: stored.sections.map((section) => ({ ...section, questions: (section.questions || []).map((question) => (question.dok > 2 ? { ...question, dok: 2 } : question)) })),
    });
  }, [lesson, CLASS.id]);
  const saveIsOpen = async () => {
    if (phone) await step('Check');
    return review.locator('footer').getByRole('button', { name: 'Save Setup' }).isEnabled();
  };
  await openSetup();
  await step('Classes');
  expect('G5', await review.getByText(/Honors depth|higher-order reasoning/i).count() > 0, 'the review still shows what Honors depth it lacks');
  await step('Details');
  const due = review.getByLabel('Regular due date');
  const [day, time] = (await due.inputValue()).split('T');
  const nextDay = new Date(Date.parse(`${day}T00:00:00Z`) + 86_400_000).toISOString().slice(0, 10);
  const wasDue = (await get(lesson)).dueAt;
  await due.fill(`${nextDay}T${time}`, { timeout: PREFLIGHT_MS });
  const open = await saveIsOpen();
  await page.screenshot({ path: path.join(ARTIFACTS, `G5-${device.name}.png`) });
  if (expect('G5', open, `Save Setup can be pressed (${(await review.locator('footer').innerText()).replace(/\s+/g, ' ').slice(0, 120)})`)) {
    await save();
    await saved('G5', 'a new due date is saved on an Honors lesson without depth');
    expect('G5', JSON.stringify((await get(lesson)).dueAt) !== JSON.stringify(wasDue), 'and stored');
  }

  // G6 ------------------------------------------------------------------------
  await openSetup();
  await step('Details');
  await review.getByLabel(/late due date/i).first().fill(`${day}T00:01`, { timeout: PREFLIGHT_MS });
  expect('G6', !(await saveIsOpen()), 'a late date before the due date, set in this review, holds Save');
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
console.log('Review / Edit Setup holds what student work stands on, and says why.');
