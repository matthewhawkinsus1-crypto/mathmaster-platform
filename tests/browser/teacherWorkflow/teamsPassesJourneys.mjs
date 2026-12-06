// "With your passes" (owner 2026-12-05): the second "best" number on the
// student's TEAMS card, and the teacher's Outlook column and View as student,
// in the REAL App (in-memory Firebase).
//
// The harness has no Functions. Every number is the server's own planner run
// in the page (myTeamsGrades.mjs finish({ passes }), withPassesAnswer,
// classTeamsOutlook.mjs); which passes the rules allow stands in for the
// server's reads (fakeMyTeamsGradesService.js, fakeFunctions.js; the real
// decision is unit-tested in tests/platform/teamsBestWithPasses.test.mjs).
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs
//   node tests/browser/teacherWorkflow/teamsPassesJourneys.mjs
//
// On a Chromebook (1440×900) and a phone (390×844), light and dark:
//
//   student   "Best with open work: 69" and "With your passes: 85", with
//             "Use a Late Pass on <lesson> and finish the work.", the goal
//             "Reach 70 with 1 Late Pass", and nothing about unused passes
//             turning into Class Points. With a pass to buy: "You have enough
//             Class Points for 1 Practice Pass." Nothing scrolls sideways;
//             axe finds no WCAG A/AA violation.
//   teacher   Grade Export → Outlook: a "With passes" column with each
//             student's own number ("—" when it is not higher), and the
//             students who pass only with passes ("Only with 1 Late Pass")
//             after those who can with open work. View as student on one of
//             them shows exactly the student's two numbers.
//
// ONLY=student,teacher runs some. TEAMS_PASSES_SHOTS=<folder> saves
// screenshots. Exit code 1 on failure.

import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { newSchoolContext } from './schoolClock.mjs';
import { auditAccessibility } from '../accessibilityAudit.mjs';
import { screenshotKeepingTouch } from '../support/touchEmulation.mjs';
import { TEAMS_SLOPE_LESSON_TITLE } from './teamsGradesFixture.js';
import { buildClassTeamsOutlookFixture, buildStudentTeamsGradesFixture } from '../../platform/fixtures/classTeamsOutlook.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');

const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
const SHOTS = process.env.TEAMS_PASSES_SHOTS || '';
const STUDENT = '910002';
const CLASS = 'c-alg1-p1';
const SECTION = '15001/05';
const CHROMEBOOK = { name: 'Chromebook 1440×900', id: '1440x900', viewport: { width: 1440, height: 900 } };
const PHONE = { name: 'phone 390×844', id: '390x844', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };

const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
const browser = await chromium.launch(launch);

const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures.push(`${label}${detail ? `: ${detail}` : ''}`);
  return Boolean(ok);
};
const wanted = (name) => !ONLY || ONLY.includes(name);
const flat = (text) => String(text || '').replace(/\s+/g, ' ').trim();
const shot = async (page, name) => {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  await screenshotKeepingTouch(page, { path: path.join(SHOTS, `${name}.png`) });
};
const noSidewaysScroll = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
// Any way of telling a student an unused Late Pass becomes points (owner 2026-12-05: never).
const CONVERSION = /turns? into[^.]*Class Points|Class Points each|Unused Late Pass|unused (Late )?pass(es)? (become|are worth|pay)/i;

/* ---------------------------------------------------------------- student */

const openGrades = async (device, colorScheme, teamsGrades) => {
  const context = await newSchoolContext(browser, { viewport: device.viewport, isMobile: device.isMobile, hasTouch: device.hasTouch, colorScheme });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${device.name}: page error ${error.message}`));
  const search = new URLSearchParams({ reset: '1', as: 'student', studentId: STUDENT, questions: 'real', teamsGrades });
  await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?${search}`, { timeout: 180000 });
  await page.getByText('Log Out').first().waitFor({ timeout: 180000 });
  await page.getByRole('link', { name: /^Grades\b/ }).first().click();
  await page.getByRole('heading', { name: 'My Grades' }).waitFor({ timeout: 60000 });
  await page.locator('[data-teams-best]').first().waitFor({ timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(400);
  return { context, page };
};

if (wanted('student')) {
  for (const device of [CHROMEBOOK, PHONE]) {
    for (const colorScheme of ['light', 'dark']) {
      const tag = `student-${device.id}-${colorScheme}`;
      const where = `${device.name}, ${colorScheme}`;
      {
        const { context, page } = await openGrades(device, colorScheme, 'passes');
        const best = page.locator('[data-teams-best]');
        const words = flat(await best.innerText().catch(() => ''));
        check(words.startsWith('Best with open work: 69'), `${where}: the first number says what it counts`, words.slice(0, 60));
        const passes = flat(await best.locator('[data-teams-best-passes]').innerText().catch(() => ''));
        check(passes.startsWith('With your passes: 85'), `${where}: "With your passes: 85"`, passes);
        check(passes.includes(`Use a Late Pass on ${TEAMS_SLOPE_LESSON_TITLE} and finish the work.`), `${where}: how, in one line`, passes);
        check(!/Class Points/.test(passes), `${where}: nothing to buy, so no Class Points line`, passes);
        const goal = flat(await page.locator('[data-teams-goal="70"]').innerText().catch(() => ''));
        check(goal === 'Reach 70 with 1 Late Pass', `${where}: the goal "Reach 70 with 1 Late Pass"`, goal);
        check(await page.locator('[data-teams-goal="70"][data-teams-goal-passes="true"]').count() === 1, `${where}: marked as reached with passes`);
        const all = flat(await page.locator('main').first().innerText().catch(() => ''));
        check(!CONVERSION.test(all), `${where}: nothing says unused passes turn into Class Points`, (all.match(CONVERSION) || [''])[0]);
        // The Late Pass step from #711 is still there, with the second number.
        check(await page.locator('[data-teams-step-kind="latePass"]').count() === 1, `${where}: the "Use a Late Pass" step is still offered`);
        check(await noSidewaysScroll(page), `${where}: nothing scrolls sideways`);
        const audit = await auditAccessibility(page, { name: 'teams-best-passes', viewport: `${device.name} ${colorScheme}`, include: ['[data-teams-best]'] });
        check(!Object.keys(audit.counts).length, `${where}: axe finds no WCAG A/AA violation on the numbers`, JSON.stringify(audit.counts));
        await best.scrollIntoViewIfNeeded();
        await page.waitForTimeout(200);
        await shot(page, `${tag}-1-passes`);
        await context.close();
      }
      {
        const { context, page } = await openGrades(device, colorScheme, 'passesBuy');
        const best = page.locator('[data-teams-best]');
        const passes = flat(await best.locator('[data-teams-best-passes]').innerText().catch(() => ''));
        check(passes.startsWith('With your passes: 75'), `${where}: a Practice Pass: "With your passes: 75"`, passes);
        check(passes.includes(`Use a Practice Pass on ${TEAMS_SLOPE_LESSON_TITLE}.`), `${where}: how, with a Practice Pass`, passes);
        check(passes.endsWith('You have enough Class Points for 1 Practice Pass.'), `${where}: a pass to buy, said plainly`, passes);
        const chip = flat(await page.locator('.mm-identity-points').first().innerText().catch(() => ''));
        check(/150/.test(chip), `${where}: and the student does hold the points (150)`, chip);
        const goal = flat(await page.locator('[data-teams-goal="70"]').innerText().catch(() => ''));
        check(goal === 'Reach 70 with 1 Practice Pass', `${where}: the goal "Reach 70 with 1 Practice Pass"`, goal);
        check(await noSidewaysScroll(page), `${where}: nothing scrolls sideways (buy)`);
        const audit = await auditAccessibility(page, { name: 'teams-best-passes-buy', viewport: `${device.name} ${colorScheme}`, include: ['[data-teams-best]'] });
        check(!Object.keys(audit.counts).length, `${where}: axe finds no WCAG A/AA violation (buy)`, JSON.stringify(audit.counts));
        await best.scrollIntoViewIfNeeded();
        await page.waitForTimeout(200);
        await shot(page, `${tag}-2-buy`);
        await context.close();
      }
    }
  }
}

/* ---------------------------------------------------------------- teacher */

const SCHOOL = { classId: CLASS, work: { lesson1: 'a-lastweek', lesson2: 'a-today', makeup: 'a-yesterday' }, passes: true };
const SERVER = buildClassTeamsOutlookFixture(SCHOOL);
const PASSES_ONLY = SERVER.rows.filter((row) => row.group === 'withPasses');

const card = (page) => page.locator(`[data-teams-sync-class="${CLASS}"]`);
const outlook = (page) => page.locator(`[data-teams-outlook="${CLASS}"]`);
const sidebar = async (page, name) => {
  const nav = page.locator('nav, aside').getByRole('button', { name: new RegExp(`${name}(\\s*\\(\\d+\\))?$`) }).first();
  if (!(await nav.isVisible().catch(() => false))) {
    const menu = page.getByRole('button', { name: /menu|navigation/i }).first();
    if (await menu.isVisible().catch(() => false)) { await menu.click(); await page.waitForTimeout(400); }
  }
  await nav.click();
  await page.waitForTimeout(1500);
};
const openOutlook = async (device, colorScheme) => {
  const context = await newSchoolContext(browser, { viewport: device.viewport, isMobile: device.isMobile, hasTouch: device.hasTouch, colorScheme });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${device.name}: page error ${error.message}`));
  await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?${new URLSearchParams({ reset: '1', teamsOutlook: 'passes' })}`, { timeout: 180000 });
  await sidebar(page, 'Grade Export');
  const panel = page.locator('[data-teams-sync-panel]');
  await panel.waitFor({ timeout: 60000 });
  if (!(await page.evaluate(() => document.querySelector('[data-teams-sync-panel]')?.open === true))) await panel.locator('summary').first().click();
  await card(page).getByRole('textbox', { name: 'TEAMS section(s)' }).waitFor({ timeout: 30000 });
  await page.waitForFunction((id) => !/Checking…/.test(document.querySelector(`[data-teams-sync-class="${id}"]`)?.innerText || 'Checking…'), CLASS, { timeout: 20000 });
  await card(page).getByRole('textbox', { name: 'TEAMS section(s)' }).fill(SECTION);
  await card(page).getByRole('button', { name: 'Save sections' }).click();
  await card(page).getByText(`Linked to TEAMS ${SECTION}.`).waitFor({ timeout: 10000 });
  await card(page).locator('[data-teams-sync-outlook] > summary').click();
  await outlook(page).locator('[data-teams-outlook-row]').first().waitFor({ timeout: 30000 });
  return { context, page };
};

if (wanted('teacher')) {
  check(PASSES_ONLY.length === 2, 'the fixture: two students pass only with passes', PASSES_ONLY.map((row) => row.name).join(', '));
  for (const device of [CHROMEBOOK, PHONE]) {
    for (const colorScheme of ['light', 'dark']) {
      const tag = `teacher-${device.id}-${colorScheme}`;
      const where = `${device.name}, ${colorScheme}`;
      const { context, page } = await openOutlook(device, colorScheme);
      // Everyone: the column on every row.
      await outlook(page).getByRole('button', { name: /^All/ }).first().click().catch(() => {});
      await page.waitForTimeout(300);
      const rows = await outlook(page).locator('[data-teams-outlook-row]').evaluateAll((list) => list.map((row) => [
        row.querySelector('.tw-outlook__name').textContent.trim(),
        row.querySelector('[data-teams-outlook-best]')?.textContent.trim(),
        row.querySelector('[data-teams-outlook-best-passes]')?.textContent.trim(),
        row.querySelector('[data-teams-outlook-steps-to]')?.textContent.trim(),
      ]));
      const expected = SERVER.rows.map((row) => [
        row.name, row.best === null ? '—' : String(row.best),
        row.bestWithPasses === null || (row.best !== null && row.bestWithPasses <= row.best) ? '—' : String(row.bestWithPasses),
      ]);
      check(JSON.stringify(rows.map((row) => row.slice(0, 3))) === JSON.stringify(expected), `${where}: "With passes" is each student's own number, in the server's order`, JSON.stringify(rows));
      const passOnly = rows.filter((row) => /^Only with/.test(row[3] || ''));
      check(passOnly.length === 2 && passOnly.every((row) => row[3] === 'Only with 1 Late Pass'), `${where}: who passes only with passes is shown as such`, JSON.stringify(passOnly));
      const order = rows.map((row) => row[0]);
      const firstPassOnly = order.indexOf(passOnly[0]?.[0]);
      check(firstPassOnly > order.indexOf('Ada Lovelace') && firstPassOnly < order.indexOf('Eli Brooks'), `${where}: after those who can with open work, before no estimate`, order.join(', '));
      check(await noSidewaysScroll(page), `${where}: the page does not scroll sideways`);
      // Every pill stays inside its own cell (a long one wraps; it never covers the next number).
      const spill = await outlook(page).locator('[data-teams-outlook-steps-to]').evaluateAll((cells) => cells
        .map((cell) => ({ cell: cell.getBoundingClientRect(), pill: cell.querySelector('.tw-pill')?.getBoundingClientRect(), text: cell.textContent.trim() }))
        .filter(({ cell, pill }) => pill && pill.right > cell.right + 1)
        .map(({ text }) => text));
      check(!spill.length, `${where}: every "Steps to 70" pill fits its cell`, spill.join(', '));
      const audit = await auditAccessibility(page, { name: 'teams-outlook-passes', viewport: `${device.name} ${colorScheme}`, include: [`[data-teams-outlook="${CLASS}"]`] });
      check(!Object.keys(audit.counts).length, `${where}: axe finds no WCAG A/AA violation on the list`, JSON.stringify(audit.counts));
      await outlook(page).scrollIntoViewIfNeeded();
      await page.waitForTimeout(200);
      await shot(page, `${tag}-1-outlook`);

      // View as student: exactly the student's own two numbers.
      const dev = PASSES_ONLY.find((row) => row.name === 'Dev Patel');
      const own = buildStudentTeamsGradesFixture({ ...SCHOOL, studentId: dev.studentId }).classes[0];
      await outlook(page).locator(`[data-teams-outlook-view="${dev.studentId}"]`).click();
      await outlook(page).locator(`[data-teams-outlook-student="${dev.studentId}"]`).waitFor({ timeout: 30000 });
      await outlook(page).locator('[data-teams-best]').first().waitFor({ timeout: 30000 }).catch(() => {});
      const best = flat(await outlook(page).locator('[data-teams-best]').innerText().catch(() => ''));
      check(best.startsWith(`Best with open work: ${own.possible.best}`) && best.includes(`With your passes: ${own.possible.withPasses.best}`), `${where}: View as student shows the student's two numbers`, best.slice(0, 120));
      check(best.includes(`With your passes: ${dev.bestWithPasses}`) && own.possible.best === dev.best, `${where}: the same numbers as the row`);
      check(!CONVERSION.test(best), `${where}: and nothing about unused passes turning into points`);
      check(await noSidewaysScroll(page), `${where}: View as student does not scroll sideways`);
      await outlook(page).locator('[data-teams-best]').scrollIntoViewIfNeeded();
      await page.waitForTimeout(200);
      await shot(page, `${tag}-2-view-as-student`);
      await context.close();
    }
  }
}

await browser.close();
if (failures.length) {
  console.error(`\n${failures.length} failed:`);
  failures.forEach((failure) => console.error(`  ${failure}`));
  process.exit(1);
}
console.log('\nAll "With your passes" journeys passed.');
