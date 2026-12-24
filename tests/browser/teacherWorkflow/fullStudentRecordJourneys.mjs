// "OPEN FULL STUDENT RECORD" OPENS THAT STUDENT'S RECORD.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/fullStudentRecordJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs; SHOTS=<dir> for pictures.)
//
// A student's panel opens from any name in the teacher's screens. Its button
// closed the panel and left the teacher in the student list: nothing told the
// list whose record to open. In the real App.jsx, in the usual view and in the
// new one, the panel is opened:
//
//   students   from the student list, scrolled down it
//   find       from Home, by Find
//   otherClass from Home, by Find, with ANOTHER class chosen in the class bar
//   hub        from a name inside an assignment's window (which closes too)
//
// and each time: no window is left open; the record is on screen, its name in
// view and holding the keyboard, on Overview, with its seven tabs; "All
// students" goes back to the list; and leaving Students and coming back shows
// the list, not the record again. Exit code 1 on any finding.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const SHOTS = process.env.SHOTS || '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const NEW_VIEW_SWITCH = 'mathmaster:newTeacherView:harness-teacher-uid';
const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launch.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launch);

const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail && !ok ? `: ${detail}` : ''}`);
  if (!ok) failures.push(label);
  return ok;
};

const VIEWS = (process.env.VIEWS || 'usual,new').split(',');
const [WIDTH, HEIGHT] = (process.env.VIEWPORT || '1366x768').split('x').map(Number);
const NAME = 'Garza, Oakley'; // 910002, Algebra II Period 3 (fixture.js), invented
const OTHER_CLASS = 'Algebra I — Period 1';
const nav = (page) => page.locator('nav, aside');
const goTo = async (page, name) => {
  await nav(page).getByRole('button', { name: new RegExp(`${name}(\\s*\\(\\d+\\))?$`) }).first().click();
};
const list = (page) => page.getByPlaceholder('Search student or class');
const panelButton = (page) => page.getByRole('button', { name: 'Open full student record' });
const record = (page) => page.getByRole('tablist', { name: 'Student details' });

const openFromList = async (page) => {
  await goTo(page, 'Students');
  await list(page).waitFor({ timeout: 60_000 });
  // The last name, from the bottom of the page; and the page stays that long, as it does for a
  // student with a year of records: a short one is pulled back to its top by the browser itself.
  const names = page.getByRole('button', { name: /^[A-Z][\w'-]+, [A-Z][\w'-]+$/ });
  await names.first().waitFor();
  await page.addStyleTag({ content: 'body { min-height: 4000px; }' });
  await page.evaluate(() => window.scrollTo(0, 1500));
  await names.last().click();
};
const find = async (page, words, option) => {
  await page.getByRole('button', { name: /Find/ }).first().click();
  const box = page.getByPlaceholder(/^Student, class, assignment/);
  // The palette clears its box as it opens, in the same moment it moves the keyboard there.
  await box.waitFor();
  await page.waitForFunction(() => /^Student, class/.test(document.activeElement?.getAttribute('placeholder') || ''));
  await box.fill(words);
  await page.locator('[role="listbox"]').getByRole('option', { name: option }).first().click();
};
const openByFind = (page) => find(page, 'Oakley', /Oakley/);
const chooseOtherClass = async (page, view) => {
  if (view === 'new') await page.locator('select.tn-class__select').selectOption({ label: OTHER_CLASS });
  else {
    await page.getByRole('button', { name: /All classes/ }).first().click();
    await page.getByRole('listbox', { name: 'Class' }).getByRole('option', { name: new RegExp(`^${OTHER_CLASS}`) }).click();
  }
};
const WAYS = {
  students: openFromList,
  find: openByFind,
  otherClass: async (page, view) => {
    await chooseOtherClass(page, view);
    await openByFind(page);
  },
  // As journeys.mjs F: the lesson in session, its "Stuck" names.
  hub: async (page) => {
    await find(page, 'Elimination', /Systems of Equations — Lesson 3: Elimination/);
    const hub = page.locator('[data-assignment-hub]');
    await hub.waitFor({ timeout: 60_000 });
    await hub.getByRole('button', { name: /Stuck/ }).click();
    await hub.locator('section[aria-labelledby="assignment-hub-live"] .tw-link').first().click();
  },
};

const start = async (view) => {
  const context = await newSchoolContext(browser, { viewport: { width: WIDTH, height: HEIGHT }, deviceScaleFactor: SHOTS ? 2 : 1 });
  if (view === 'new') await context.addInitScript((key) => localStorage.setItem(key, 'on'), NEW_VIEW_SWITCH);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1`, { waitUntil: 'networkidle' });
  return { context, page, errors };
};

const journey = async (view, way) => {
  const at = `${view} view, ${way}`;
  const { context, page, errors } = await start(view);
  const shot = (name) => (SHOTS ? page.screenshot({ path: path.join(SHOTS, `${view}-${way}-${name}.png`) }) : null);
  try {
    await WAYS[way](page, view);
    await panelButton(page).waitFor({ timeout: 60_000 });
    const name = (await page.locator('aside[aria-label^="Learning profile for"], [role="dialog"]').last().getByRole('heading').first().innerText()).trim();
    await shot('1-panel');
    await panelButton(page).click();
    const opened = await record(page).waitFor({ timeout: 20_000 }).then(() => true, () => false);
    await shot('2-after');
    if (!check(opened, `${at}: ${name}'s record opens`)) return;
    const heading = page.getByRole('heading', { name, exact: true });
    check(await page.getByRole('dialog').count() === 0, `${at}: no window is left open`);
    // Held by the keyboard once the closing panel has handed it back, and at a place nothing covers.
    const held = await heading.evaluate(async (node) => {
      for (let tries = 0; tries < 40 && document.activeElement !== node; tries += 1) await new Promise((done) => { setTimeout(done, 50); });
      const box = node.getBoundingClientRect();
      const there = document.elementFromPoint(box.left + 8, box.top + box.height / 2);
      return { keyboard: document.activeElement === node, seen: node.contains(there) };
    });
    check(held.keyboard, `${at}: the keyboard is on the student's name`);
    check(held.seen, `${at}: the student's name is in view`);
    check(await record(page).getByRole('tab').count() === 7 && await record(page).getByRole('tab', { name: 'Overview' }).getAttribute('aria-selected') === 'true', `${at}: seven tabs, on Overview`);
    await page.getByRole('button', { name: /All students/ }).click();
    check(await list(page).isVisible(), `${at}: "All students" goes back to the list`);
    await goTo(page, 'Home');
    await list(page).waitFor({ state: 'detached' });
    await goTo(page, 'Students');
    await list(page).waitFor();
    await page.waitForTimeout(500);
    check(await record(page).count() === 0, `${at}: coming back to Students shows the list`);
    check(!errors.length, `${at}: no page errors`, errors.join(' | '));
  } finally {
    await context.close();
  }
};
for (const view of VIEWS) await Promise.all(Object.keys(WAYS).map((way) => journey(view, way)));

await browser.close();
console.log(failures.length ? `\n${failures.length} finding(s)` : '\n"Open full student record" opens the record, from every way in and in both views.');
process.exitCode = failures.length ? 1 : 0;
