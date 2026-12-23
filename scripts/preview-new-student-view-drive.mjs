/*
 * DRIVES THE NEW STUDENT VIEW PREVIEW AND TAKES ITS PICTURES (docs/preview/).
 *
 *   npm run demo:school -- --new-student-view      (in one terminal)
 *   node scripts/preview-new-student-view-drive.mjs [--shots=docs/preview]
 *
 * As the two students the preview's front page links to, at the school
 * Chromebook's width (1366 x 768, no touch) and a phone's: Home, Assignments,
 * a question, and the calculator; then a student solves 4x + 7 = 31 and the
 * teacher's screens show it. It fails when a page shows an error, scrolls
 * sideways, misses the new view's frame, or asks anything of a machine other
 * than the demo school's own server.
 */
import './lib/operatorLoadGuard.mjs';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PREVIEW_CLASSMATE, PREVIEW_STUDENTS, studentQuery, teacherQuery } from './lib/demoSchoolPreviewPage.mjs';
import { DEMO_ASSIGNMENTS } from '../tests/browser/teacherWorkflow/demoSchool.js';
import { STATES_ASSIGNMENTS, STATES_WEEKLY_PATH_STUDENT_ID } from '../tests/browser/teacherWorkflow/demoSchoolStates.js';
import { balancedMove, cancelFactor, cancelTerm, settle, simplifySide } from '../tests/browser/stepAlgebraDriver.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:8080';
const PAGE = `${ORIGIN}/tests/browser/teacherWorkflow/index.html`;
const shots = path.resolve(root, process.argv.find((entry) => entry.startsWith('--shots='))?.slice(8) || 'docs/preview');
fs.mkdirSync(shots, { recursive: true });
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});

const SIZES = [['laptop', { viewport: { width: 1366, height: 768 } }], ['phone', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }]];
const only = process.argv.find((entry) => entry.startsWith('--only='))?.slice(7);
const failures = [];
const outside = new Set();
const newSession = async (options, { keepExample = false } = {}) => {
  const context = await browser.newContext({ timezoneId: 'America/Chicago', deviceScaleFactor: 2, ...options });
  // A worked example that opens by itself is closed, except where its own picture is taken.
  await context.addInitScript((keep) => { globalThis.__mmKeepExample = keep; }, Boolean(keepExample));
  context.on('request', (request) => { if (!request.url().startsWith(ORIGIN) && !/^(data|blob):/.test(request.url())) outside.add(request.url()); });
  return context;
};
const open = async (context, query, ready) => {
  const page = await context.newPage();
  page.problems = [];
  page.setDefaultTimeout(30000);
  page.on('console', (message) => { if (message.type() === 'error') page.problems.push(message.text().slice(0, 200)); });
  page.on('pageerror', (error) => page.problems.push(String(error).slice(0, 200)));
  await page.goto(PAGE + query, { waitUntil: 'load', timeout: 180000 });
  await page.locator(ready).first().waitFor({ timeout: 120000 });
  await settle(page, 1500);
  return page;
};
const look = async (page, name) => {
  await page.getByText(/^Loading/).first().waitFor({ state: 'hidden', timeout: 30000 });
  await settle(page, 600);
  await page.screenshot({ path: path.join(shots, `${name}.jpg`), type: 'jpeg', quality: 80 });
  const { sideways, text } = await page.evaluate(() => ({ sideways: globalThis.document.documentElement.scrollWidth > globalThis.innerWidth, text: globalThis.document.body.innerText }));
  if (sideways) failures.push(`${name}: the page scrolls sideways`);
  if (/could not be displayed|Something went wrong|did not finish loading/i.test(text)) failures.push(`${name}: the page says something could not be shown`);
  if (page.problems.length) failures.push(`${name}: ${page.problems.splice(0).join(' | ')}`);
  console.log(`looked at ${name}`);
};
const run = async (name, action) => {
  if (only && !name.includes(only)) return;
  try { await action(); } catch (error) { failures.push(`${name}: ${String(error.message).split('\n')[0].slice(0, 220)}`); }
};
const FRAME = '[data-student-frame-places]';
const place = (page, label) => page.locator(`${FRAME}:visible .sv-place`).filter({ hasText: label }).first().click();

const solveTheBalance = async (page) => {
  const host = page.locator('main').first();
  await balancedMove(page, host, 'Subtract', '7');
  await cancelTerm(page, host, '- 7');
  await simplifySide(page, host, 'right', '24');
  await balancedMove(page, host, 'Divide by', '4');
  await cancelFactor(page, host);
  await simplifySide(page, host, 'right', '6');
  await page.getByRole('button', { name: /^Submit — uses 1 of 3 tries/ }).first().click();
  await page.getByText(/Answer recorded|Correct/i).first().waitFor({ timeout: 30000 });
  await settle(page, 1000);
};

// Work in other states, opened by its own address (demoSchoolStates.js).
const direct = (id, section, student) => `${ORIGIN}/assignments/${id}/${section}${studentQuery(student, 'new')}`;
const others = [
  run('Devon Hale uses a Late Pass', async () => {
    const context = await newSession(SIZES[0][1]);
    const page = await open(context, studentQuery('910029', 'new'), `${FRAME}:visible`);
    await page.goto(direct(STATES_ASSIGNMENTS.reopenable, 'classwork/2', '910029'));
    await page.getByRole('button', { name: 'Use a Late Pass' }).first().waitFor();
    await look(page, 'laptop-devon-7-closed-work');
    await page.getByRole('button', { name: 'Use a Late Pass' }).first().click();
    await page.getByRole('dialog').getByRole('button', { name: 'Use my Late Pass' }).click();
    await page.getByRole('button', { name: /^Submit/ }).first().waitFor();
    await settle(page, 1000);
    await look(page, 'laptop-devon-8-reopened');
    await page.goto(`${PAGE}${studentQuery('910029', 'new')}`);
    await page.getByText(/Late Pass/).first().waitFor({ timeout: 20000 });
    await settle(page, 1000);
    await look(page, 'laptop-devon-8b-home-with-open-pass');
    await context.close();
  }),
  ...SIZES.map(([size, options]) => run(`Everything in One Lesson, ${size}`, async () => {
    const context = await newSession(options);
    const page = await open(context, studentQuery('910029', 'new'), `${FRAME}:visible`);
    await page.goto(direct(STATES_ASSIGNMENTS.toDo, 'classwork/9', '910029'));
    await page.locator('[data-question-layout] .math-tool-workspace').first().waitFor({ timeout: 30000 });
    await page.getByText('Loading this question').waitFor({ state: 'hidden', timeout: 30000 });
    await settle(page, 1500);
    await look(page, `${size}-devon-9-every-kind-of-question`);
    await context.close();
  })),
];

// Waiting for the owner's yes: a teacher's My Math Path counts the week the student was given, as the student's page does.
others.push(run('The week Quinn was given', async () => {
  const context = await newSession({ viewport: { width: 1366, height: 768 } });
  const counted = /2 of 3 sessions/;
  const teacher = await open(context, teacherQuery(), 'nav');
  await teacher.locator('nav button, aside button').filter({ hasText: /^\W*Students\s*$/ }).first().click();
  await teacher.getByPlaceholder('Search student or class').fill('Tran');
  await teacher.locator('tbody tr').filter({ hasText: 'Tran, Quinn' }).getByRole('button', { name: 'Open', exact: true }).click();
  await teacher.getByRole('tab', { name: 'Learning Profile' }).click();
  await teacher.getByText('Planned from today').first().waitFor();
  await teacher.getByRole('tab', { name: 'My Math Path' }).click();
  const panel = teacher.getByRole('tabpanel').first();
  await panel.getByText(counted).first().waitFor();
  if (/Welcome back|Your weekly target|goes to your teacher|Your skills map/i.test(await panel.innerText())) failures.push('My Math Path speaks to the teacher as if to the student');
  await panel.getByRole('heading', { name: 'Tran, Quinn', exact: true }).first().evaluate((heading) => heading.scrollIntoView({ block: 'start' }));
  await look(teacher, 'laptop-teacher-sees-the-given-week');
  const quinn = await open(context, studentQuery(STATES_WEEKLY_PATH_STUDENT_ID, 'new'), `${FRAME}:visible`);
  await quinn.getByText(counted).first().waitFor();
  await context.close();
}));

// The front page's own "Teacher: new view" button, then the screens the teacher-view lane's patches change.
others.push(...SIZES.map(([size, options]) => run(`The teacher's new view, ${size}`, async () => {
  const context = await newSession(options);
  const front = await context.newPage();
  await front.goto(`${ORIGIN}/`);
  const [teacher] = await Promise.all([context.waitForEvent('page'), front.getByRole('link', { name: 'Teacher: new view' }).first().click()]);
  teacher.problems = [];
  teacher.on('pageerror', (error) => teacher.problems.push(String(error).slice(0, 200)));
  await teacher.getByText(/^Good (morning|afternoon|evening)/).first().waitFor({ timeout: 120000 });
  await settle(teacher, 1500);
  await look(teacher, `${size}-teacher-new-1-home`);
  if (size === 'laptop') {
    for (const [menu, screen, name] of [['Class', 'Attendance', '2-attendance'], ['Setup', 'Class settings', '3-class-settings'], ['Plan', 'Assignments', '4-assignments']]) {
      await teacher.locator('nav').getByText(menu, { exact: true }).filter({ visible: true }).first().click();
      await settle(teacher, 800);
      await teacher.getByRole('tab', { name: screen, exact: true }).or(teacher.getByRole('button', { name: screen, exact: true })).or(teacher.getByRole('link', { name: screen, exact: true })).filter({ visible: true }).first().click();
      if (screen === 'Attendance') {
        await teacher.locator('header select, select').first().selectOption({ label: 'Algebra I — Period 1' });
        // A day this class met: today may be a school holiday, when nobody is marked.
        await teacher.getByRole('button', { name: /Class day before/ }).click();
      }
      await settle(teacher, 1500);
      await look(teacher, `laptop-teacher-new-${name}`);
    }
    await teacher.getByRole('button', { name: 'Help', exact: true }).click();
    await teacher.getByRole('button', { name: 'Set your bell times' }).last().click();
    await teacher.getByRole('button', { name: 'Take me there' }).click();
    await teacher.getByText('A/B Bell Schedule').first().waitFor();
    await settle(teacher, 1500);
    await look(teacher, 'laptop-teacher-new-5-guide');
  }
  await context.close();
})));

// The start page's steps 1 and 3, in its order: plan and assign, then (after a student's Warm-Up) watch, grade, report.
others.push(run('The first hour', async () => {
  const context = await newSession(SIZES[0][1]);
  const front = await context.newPage();
  await front.goto(`${ORIGIN}/`);
  await front.screenshot({ path: path.join(shots, 'laptop-first-hour-0-start-page.jpg'), type: 'jpeg', quality: 80, fullPage: true });
  const [teacher] = await Promise.all([context.waitForEvent('page'), front.getByRole('link', { name: 'Start fresh' }).click()]);
  teacher.problems = [];
  teacher.setDefaultTimeout(20000);
  teacher.on('pageerror', (error) => teacher.problems.push(String(error).slice(0, 200)));
  const go = async (menu, screen) => {
    await teacher.locator('nav').getByText(menu, { exact: true }).filter({ visible: true }).first().click();
    await settle(teacher, 800);
    if (screen) await teacher.getByRole('tab', { name: screen, exact: true }).or(teacher.getByRole('button', { name: screen, exact: true })).or(teacher.getByRole('link', { name: screen, exact: true })).filter({ visible: true }).first().click();
    await settle(teacher, 1000);
  };
  await teacher.getByText(/^Good (morning|afternoon|evening)/).first().waitFor({ timeout: 120000 });
  await go('Plan', 'Library');
  // Every lesson is the demo's own (demoSchool.js, keepOnlyTheDemoLessons): six of the school's, seven of the preview's.
  await teacher.getByText('13 lessons', { exact: true }).waitFor();
  await look(teacher, 'laptop-first-hour-1a-library');
  await teacher.getByPlaceholder(/Search title/).fill('Practice');
  await teacher.getByRole('button', { name: 'Assign to class' }).click();
  await settle(teacher, 1500);
  await look(teacher, 'laptop-first-hour-1-assign');
  await teacher.getByRole('checkbox', { name: /Algebra I — Period 1/ }).check();
  await teacher.getByRole('button', { name: 'Save Dates' }).click();
  await teacher.getByRole('dialog').getByRole('button', { name: 'Create & Assign' }).waitFor();
  await settle(teacher, 1000);
  await look(teacher, 'laptop-first-hour-2-pre-flight');
  await teacher.getByRole('dialog').getByRole('button', { name: 'Create & Assign' }).click();
  await teacher.getByRole('dialog').first().waitFor({ state: 'hidden' });

  const student = await open(context, studentQuery('910029', 'new'), `${FRAME}:visible`);
  await student.getByText('Two-Step Equations — Practice').first().waitFor();
  await student.getByRole('button', { name: 'Start Warm-Up' }).first().click();
  await student.locator('[data-question-layout] input:visible, [data-question-layout] math-field:visible').first().click();
  await student.keyboard.type('7');
  await student.getByRole('button', { name: /^Submit/ }).first().click();
  await student.getByText(/Correct/).first().waitFor();
  await settle(student, 2500);

  await teacher.goto(`${PAGE}${teacherQuery()}`);
  await teacher.getByText(/^Good (morning|afternoon|evening)/).first().waitFor({ timeout: 60000 });
  await teacher.locator('header select, select').first().selectOption({ label: 'Algebra I — Period 1' });
  await go('Home');
  await teacher.getByRole('button', { name: 'Live room' }).first().click();
  await settle(teacher, 1500);
  await look(teacher, 'laptop-first-hour-3-live-room');
  await go('Grading', 'Gradebook');
  await teacher.getByLabel('Gradebook assignment').selectOption({ value: STATES_ASSIGNMENTS.toDo });
  await teacher.getByText(/1\/15 answered/i).first().waitFor();
  await look(teacher, 'laptop-first-hour-4-gradebook');
  await teacher.locator('header select, select').first().selectOption({ label: 'Algebra II — Period 3' });
  const lastWeeks = teacher.getByLabel('Gradebook assignment');
  await lastWeeks.selectOption(await lastWeeks.locator('option', { hasText: 'Remainder & Factor Theorems' }).first().getAttribute('value'));
  await teacher.getByText(/Average 88% for the 23 students who finished/).waitFor();
  await look(teacher, 'laptop-first-hour-4b-gradebook-algebra-2');
  await teacher.locator('header select, select').first().selectOption({ label: 'Algebra I — Period 1' });
  await go('Grading', 'Mastery');
  await look(teacher, 'laptop-first-hour-5-mastery');
  await teacher.getByRole('button', { name: 'Goals' }).or(teacher.getByRole('tab', { name: 'Goals' })).filter({ visible: true }).first().click();
  await teacher.getByText('goals students chose for themselves', { exact: false }).first().waitFor();
  await look(teacher, 'laptop-first-hour-6-goals');
  await context.close();
}));

// The start page's step 4: one game, in three tabs of one browser, to the podium and the report. After the others:
// its rounds are timed, and a machine busy with ten schools at once would miss them.
const playAGame = () => run('A Live Challenge', async () => {
  const context = await newSession(SIZES[0][1]);
  const front = await context.newPage();
  await front.goto(`${ORIGIN}/`);
  const [teacher] = await Promise.all([context.waitForEvent('page'), front.getByRole('link', { name: 'Start fresh' }).click()]);
  teacher.problems = [];
  teacher.setDefaultTimeout(20000);
  teacher.on('pageerror', (error) => teacher.problems.push(String(error).slice(0, 200)));
  await teacher.getByText(/^Good (morning|afternoon|evening)/).first().waitFor({ timeout: 120000 });
  await teacher.locator('nav').getByText('Class', { exact: true }).filter({ visible: true }).first().click();
  await teacher.getByRole('tab', { name: 'Live Challenge' }).or(teacher.getByRole('link', { name: 'Live Challenge', exact: true }))
    .or(teacher.getByRole('button', { name: 'Live Challenge', exact: true })).first().click();
  const choose = (label) => teacher.locator('main select').filter({ has: teacher.locator('option', { hasText: label }) }).first().selectOption({ label });
  await choose('Algebra I — Period 1 · Period 1');
  await choose('Typed and chosen answers only');
  await choose('Full standings');
  await look(teacher, 'laptop-live-challenge-1-set-up');
  await teacher.getByRole('button', { name: 'Create Lobby' }).click();
  await teacher.getByRole('button', { name: 'Projector View' }).click();
  const players = [];
  for (const { id } of [PREVIEW_STUDENTS[0], PREVIEW_CLASSMATE]) {
    const player = await open(context, studentQuery(id, 'new'), `${FRAME}:visible`);
    await player.getByRole('button', { name: 'Enter the lobby' }).click();
    await player.getByText('Waiting for your teacher to start.').waitFor();
    players.push(player);
  }
  await teacher.getByText('students ready').waitFor();
  await settle(teacher, 800);
  await look(teacher, 'laptop-live-challenge-2-projector-lobby');
  await teacher.getByRole('button', { name: 'Start Challenge' }).click();
  const lock = (player) => player.getByRole('button', { name: 'Lock In Answer' });
  await lock(players[0]).waitFor();
  if (await players[1].getByText('open in another tab').count()) throw new Error('Two players in one browser are taken for one student.');
  await look(players[0], 'laptop-live-challenge-3-devon-plays');
  await look(teacher, 'laptop-live-challenge-4-projector-round');
  for (const player of players) {
    await lock(player).waitFor();
    if (await player.getByText('Round complete for you').count()) throw new Error('A player was shown a result before answering.');
    const choices = player.locator('main input[type=radio]:visible, main [role=radio]:visible');
    if (await choices.count()) await choices.first().click();
    const boxes = player.locator('main math-field:visible, main input[type=text]:visible, main select:visible');
    for (let index = 0; index < await boxes.count(); index += 1) {
      const box = boxes.nth(index);
      if (await box.evaluate((element) => element.tagName === 'SELECT')) await box.selectOption({ index: 1 });
      else { await box.click(); await player.keyboard.type('3'); }
    }
    await lock(player).click();
  }
  await teacher.getByRole('button', { name: 'Next Round' }).waitFor();
  await settle(teacher, 800);
  await look(teacher, 'laptop-live-challenge-5-projector-answer');
  await teacher.getByRole('button', { name: 'End Game' }).click();
  await teacher.getByRole('dialog').getByRole('button').last().click();
  await teacher.getByText('Final Podium').waitFor();
  await players[0].getByText('CHALLENGE COMPLETE', { exact: false }).first().waitFor();
  await settle(teacher, 3500);
  await look(teacher, 'laptop-live-challenge-6-podium');
  await teacher.getByRole('button', { name: 'Exit Projector View' }).click();
  await teacher.getByText('The report is ready', { exact: false }).first().waitFor();
  await teacher.getByText('After the game').last().scrollIntoViewIfNeeded();
  await look(teacher, 'laptop-live-challenge-7-report');
  await context.close();
});

await Promise.all(others.concat(SIZES.flatMap(([size, options]) => PREVIEW_STUDENTS.map((student) => run(`${student.name}, ${size}`, async () => {
  const context = await newSession(options);
  const who = `${size}-${student.name.split(' ')[0].toLowerCase()}`;
  const page = await open(context, studentQuery(student.id, 'new'), `${FRAME}:visible`);
  await look(page, `${who}-1-home`);
  await place(page, 'Assignments');
  await settle(page, 1200);
  await look(page, `${who}-2-assignments`);
  if (student.id === '910029') {
    await page.getByRole('tab', { name: /^Can reopen/ }).or(page.getByRole('button', { name: /^Can reopen/ })).first().click();
    await settle(page, 600);
    await look(page, `${who}-2b-can-reopen`);
    await page.getByRole('tab', { name: /^To do/ }).or(page.getByRole('button', { name: /^To do/ })).first().click();
    await page.getByRole('button', { name: size === 'phone' ? /^Solving for a Variable/ : 'Open Solving for a Variable' }).or(page.getByRole('link', { name: size === 'phone' ? /^Solving for a Variable/ : 'Open Solving for a Variable' })).first().click();
    await page.getByText('Practice').first().waitFor();
    await settle(page, 800);
    await look(page, `${who}-2c-one-assignment`);
  }
  // Straight to the question by its address: where Home and the list lead changes as the new screens arrive.
  await page.goto(student.id === '910029' ? direct(DEMO_ASSIGNMENTS.balance, 'classwork/1', student.id) : direct(DEMO_ASSIGNMENTS.threeBy3, 'classwork/1', student.id));
  await page.locator('[data-question-layout]').first().waitFor({ state: 'attached', timeout: 25000 });
  await settle(page, 1200);
  await look(page, `${who}-3-question`);
  if (size === 'phone') {
    await page.locator('[data-question-tools]').click();
    await settle(page, 500);
    await look(page, `${who}-3b-tools`);
  }
  await page.getByRole('button', { name: /^Calculator/ }).first().click();
  await settle(page, 1200);
  await look(page, `${who}-4-calculator`);
  if (size === 'laptop' && student.id === '910029') {
    await page.getByRole('button', { name: /close calculator|✕|×/i }).last().click();
    await settle(page, 500);
    await solveTheBalance(page);
    await look(page, `${who}-5-solved`);
    const teacher = await open(context, teacherQuery(), 'nav');
    await teacher.locator('nav button, aside button').filter({ hasText: /^\W*Students\s*$/ }).first().click();
    await teacher.getByPlaceholder('Search student or class').fill('Hale');
    await teacher.getByRole('button', { name: 'Hale, Devon' }).first().click();
    await teacher.locator('aside[aria-label^="Learning profile for"] li', { hasText: 'Two-Step Equations on the Balance' }).getByRole('button', { name: 'Work' }).click();
    await teacher.locator('article', { hasText: 'Question 2' }).getByText('Correct ✓').first().waitFor();
    await look(teacher, 'laptop-teacher-sees-devon');
    const today = await open(context, studentQuery(student.id, 'classic'), 'main');
    if (await today.locator(FRAME).count()) failures.push('today\'s view: the new view\'s frame is drawn');
    await look(today, `${who}-6-home-in-todays-view`);
  }
  await context.close();
})))));

await playAGame();
await browser.close();
if (outside.size) failures.push(`asked something of another machine: ${[...outside].join(', ')}`);
if (failures.length) {
  console.error(`The preview has problems:\n  ${failures.join('\n  ')}`);
  process.exit(1);
}
console.log('The preview works, and asked nothing of any other machine.');
