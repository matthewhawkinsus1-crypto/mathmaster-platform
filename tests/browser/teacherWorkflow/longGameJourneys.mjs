// THE LONG GAME ON SCREEN (plan docs/plans/2026-12-05-long-game-grades.md), in
// the REAL App (in-memory Firebase). The harness has no Functions: the
// student's getMyTeamsGrades and the teacher's outlook are answered with the
// server's own buildLongGame (tests/platform/fixtures/longGame.mjs).
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs
//   node tests/browser/teacherWorkflow/longGameJourneys.mjs
//
// At 1440×900 and 390×844, light and dark:
//
//   student   Grades shows "My year" under "My TEAMS grade": MP1–MP6 with MP3
//             projected, Semester 1, the exam to pass, the year. The words
//             change with the situation (winnable, close, passing). A student
//             below 70 gets the "year is still winnable" notice once; "Got
//             it" puts it away and a reload the same day does not bring it
//             back. "Hide grade" masks the numbers. Nothing scrolls
//             sideways; every control is 44px; no extra call to the server.
//   teacher   Grade Export → the class → Outlook: S1, EX1 for 70 and Year per
//             student; the notice switch saves; View as student shows the
//             student's "My year".
//   contrast  axe: no WCAG 2.1 A/AA violation in "My year", light or dark.
//
// LONG_GAME_SHOTS=<folder> saves screenshots. Exit code 1 on failure.

import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { newSchoolContext } from './schoolClock.mjs';
import { auditAccessibility, settleForAudit } from '../accessibilityAudit.mjs';
import { screenshotKeepingTouch } from '../support/touchEmulation.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const SHOTS = process.env.LONG_GAME_SHOTS || '';
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
const STUDENT = '910002';
const CLASS = 'c-alg1-p1';
const SECTION = '15001/05';
const DESKTOP = { name: '1440×900', viewport: { width: 1440, height: 900 } };
const PHONE = { name: '390×844', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };
const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launch.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launch);

const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures.push(`${label}${detail ? `: ${detail}` : ''}`);
  return Boolean(ok);
};
const wanted = (name) => !ONLY || ONLY.includes(name);
const flat = (text) => String(text || '').replace(/\s+/g, ' ').trim();
const shot = async (page, name, locator = null) => {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  if (locator) await screenshotKeepingTouch(locator, { path: path.join(SHOTS, `${name}.png`) });
  else await screenshotKeepingTouch(page, { path: path.join(SHOTS, `${name}.png`) });
};
const smallControls = (locator) => locator.locator('button, input').evaluateAll((controls) => controls
  .map((control) => ({ label: (control.getAttribute('aria-label') || control.textContent || '').trim().slice(0, 30), box: control.getBoundingClientRect() }))
  .filter(({ box }) => box.height > 0 && box.height < 44).map(({ label, box }) => `${label} ${Math.round(box.height)}`));

const openGrades = async (device, { longGame, colorScheme = 'light', context = null, expectYear = true } = {}) => {
  const ctx = context || await newSchoolContext(browser, { viewport: device.viewport, isMobile: device.isMobile, hasTouch: device.hasTouch, colorScheme });
  const page = await ctx.newPage();
  page.on('pageerror', (error) => failures.push(`${device.name}: page error ${error.message}`));
  const search = new URLSearchParams({ ...(context ? {} : { reset: '1' }), as: 'student', studentId: STUDENT, questions: 'real', teamsGrades: 'closed', longGame });
  await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?${search}`, { timeout: 180000 });
  await page.getByText('Log Out').first().waitFor({ timeout: 180000 });
  await page.evaluate((theme) => { document.documentElement.dataset.theme = theme; }, colorScheme);
  await page.getByRole('link', { name: 'Grades' }).first().click();
  await page.getByRole('heading', { name: 'My Grades' }).waitFor({ timeout: 60000 });
  await page.locator(expectYear ? '[data-my-year]' : '[data-teams-grade]').waitFor({ timeout: 30000 });
  await page.waitForTimeout(400);
  return { context: ctx, page };
};

/* ------------------------------------------------------------- student */
if (wanted('student')) {
  for (const device of [DESKTOP, PHONE]) {
    for (const colorScheme of ['light', 'dark']) {
      const tag = `${device.viewport.width}x${device.viewport.height}-${colorScheme}`;
      const { context, page } = await openGrades(device, { longGame: 'winnable', colorScheme });
      const year = page.locator('[data-my-year]');
      const words = flat(await year.innerText());
      check(/^My year /.test(words), `${tag}: "My year" is on Grades`);
      check(await page.evaluate(() => document.querySelector('[data-teams-grade]').getBoundingClientRect().top < document.querySelector('[data-my-year]').getBoundingClientRect().top), `${tag}: right under "My TEAMS grade"`);
      const periods = await page.locator('[data-my-year-period]').evaluateAll((items) => items.map((item) => `${item.dataset.myYearPeriod}:${item.dataset.kind}`));
      check(periods.join(' ') === 'MP1:posted MP2:posted MP3:projected MP4:future MP5:future MP6:future', `${tag}: MP1–MP6, MP3 labelled projected`, periods.join(' '));
      check(/MP3 61 projected/.test(words), `${tag}: MP3 is the card's projected average`, words.slice(0, 200));
      check(/The year is still winnable\./.test(words), `${tag}: the headline for a student who can still win the year`);
      check(/Semester 2: about 80/.test(words) && /70 or higher = credit for both/.test(words), `${tag}: the year: what Semester 2 needs, and the rule`, words);
      // MP3 is still open: the exam alone cannot pass Semester 1 with MP3 at
      // 61, but raising MP3 can, so it is never "not reachable" (review round 2).
      check(/Raise MP3 first/.test(words) && !/Not reachable/.test(words), `${tag}: the exam: honest that MP3 has to come up first`, words.slice(0, 240));
      if (colorScheme === 'light') {
        check(await page.locator('[data-my-year-notice]').isVisible(), `${tag}: the notice shows to a student below 70`);
        await shot(page, `student-winnable-notice-${tag}`, year);
        await page.locator('[data-my-year-notice-ok]').click();
        check(!(await page.locator('[data-my-year-notice]').isVisible().catch(() => false)), `${tag}: "Got it" puts it away`);
        await page.reload();
        await page.getByText('Log Out').first().waitFor({ timeout: 180000 });
        await page.getByRole('link', { name: 'Grades' }).first().click();
        await page.locator('[data-my-year]').waitFor({ timeout: 30000 });
        await page.waitForTimeout(400);
        check(!(await page.locator('[data-my-year-notice]').count()), `${tag}: not again the same day`);
      }
      await page.locator('[data-my-year-more]').click();
      const details = flat(await page.locator('[data-my-year-details]').innerText());
      check(/Each point you add to MP3 now lowers what you need next semester/.test(details), `${tag}: every point counts, concretely`, details.slice(0, 160));
      check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${tag}: nothing scrolls sideways`);
      const small = await smallControls(year);
      check(!small.length, `${tag}: every control is at least 44px`, small.join(', '));
      await shot(page, `student-winnable-${tag}`, year);
      if (device === PHONE) await shot(page, `student-grades-page-${tag}`);
      await settleForAudit(page);
      const audit = await auditAccessibility(page, { name: 'my-year', viewport: tag, include: ['[data-my-year]'] });
      check(!Object.keys(audit.counts).length, `${tag}: axe finds no WCAG A/AA violation in "My year"`, JSON.stringify(audit.counts));
      const calls = await page.evaluate(() => (window.__mmTeamsGradesCalls || []).filter((call) => call.kind === 'grades').length);
      check(calls === 1, `${tag}: no extra call: the long game came with the TEAMS answer`, String(calls));
      await page.getByRole('button', { name: 'Hide grade' }).click();
      await page.waitForTimeout(200);
      const hidden = flat(await year.innerText());
      check(!/\b(58|61|80)\b/.test(hidden), `${tag}: Hide grade masks the numbers`, hidden.slice(0, 160));
      check(!/still winnable|on track|close/i.test(hidden) && !(await page.locator('[data-my-year-headline]').count()), `${tag}: Hide grade hides the headline too`, hidden.slice(0, 160));
      check(await year.evaluate((el) => {
        const probe = document.createElement('div');
        probe.style.background = 'var(--mm-surface)';
        el.parentElement.appendChild(probe);
        const neutral = getComputedStyle(probe).backgroundColor;
        probe.remove();
        return !el.dataset.myYearMood && getComputedStyle(el).backgroundColor === neutral;
      }), `${tag}: Hide grade: a neutral section, no status colour`);
      await context.close();
    }
  }
  // Before the teacher first reads the report card, "My year" is not drawn:
  // every past marking period would look "not posted yet", which is untrue.
  {
    const { context, page } = await openGrades(PHONE, { longGame: 'unread', colorScheme: 'light', expectYear: false });
    await page.waitForTimeout(600);
    check(!(await page.locator('[data-my-year]').count()), 'unread: no "My year" until the report card is read');
    check(!(await page.locator('[data-my-year-notice]').count()), 'unread: no notice without a report card');
    await context.close();
  }
  for (const [mood, headline, line] of [['close', /You're close\. The semester exam can carry you\./, /about 83 on the semester exam passes Semester 1/], ['passing', /You're on track\. Keep stacking points\./, /on track/]]) {
    for (const colorScheme of ['light', 'dark']) {
      const { context, page } = await openGrades(PHONE, { longGame: mood, colorScheme });
      const words = flat(await page.locator('[data-my-year]').innerText());
      check(headline.test(words), `${mood} ${colorScheme}: the headline fits the situation`, words.slice(0, 160));
      if (line) check(line.test(words), `${mood} ${colorScheme}: the line says what to do`, words.slice(0, 240));
      // MP3 is projected at 61 for this student: below 70 now, so the notice
      // comes, worded for a semester that can still pass; never without a report card.
      if (colorScheme === 'light') {
        const notice = flat(await page.locator('[data-my-year-notice]').innerText().catch(() => ''));
        check(/^MP3 is below 70 right now\. Every point you earn this marking period still counts/.test(notice) && !/winnable/.test(notice), `${mood}: the notice says every point still counts, not "winnable"`, notice);
      }
      await shot(page, `student-${mood}-390x844-${colorScheme}`, page.locator('[data-my-year]'));
      await settleForAudit(page);
      const audit = await auditAccessibility(page, { name: 'my-year', viewport: `${mood} ${colorScheme}`, include: ['[data-my-year]'] });
      check(!Object.keys(audit.counts).length, `${mood} ${colorScheme}: axe`, JSON.stringify(audit.counts));
      await context.close();
    }
  }
}

/* ------------------------------------------------------------- teacher */
const sidebar = async (page, name) => {
  const nav = page.locator('nav, aside').getByRole('button', { name: new RegExp(`${name}(\\s*\\(\\d+\\))?$`) }).first();
  if (!(await nav.isVisible().catch(() => false))) {
    const menu = page.getByRole('button', { name: /menu|navigation/i }).first();
    if (await menu.isVisible().catch(() => false)) { await menu.click(); await page.waitForTimeout(400); }
  }
  await nav.click();
  await page.waitForTimeout(1500);
};
if (wanted('teacher')) {
  for (const device of [DESKTOP, PHONE]) {
    for (const colorScheme of ['light', 'dark']) {
      const tag = `${device.viewport.width}x${device.viewport.height}-${colorScheme}`;
      const context = await newSchoolContext(browser, { viewport: device.viewport, isMobile: device.isMobile, hasTouch: device.hasTouch, colorScheme });
      const page = await context.newPage();
      page.on('pageerror', (error) => failures.push(`${tag}: page error ${error.message}`));
      await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?${new URLSearchParams({ reset: '1', teamsOutlook: '1', longGame: '1' })}`, { timeout: 180000 });
      await page.evaluate((theme) => { document.documentElement.dataset.theme = theme; }, colorScheme);
      await sidebar(page, 'Grade Export');
      const panel = page.locator('[data-teams-sync-panel]');
      await panel.waitFor({ timeout: 60000 });
      if (!(await page.evaluate(() => document.querySelector('[data-teams-sync-panel]')?.open === true))) await panel.locator('summary').first().click();
      const card = page.locator(`[data-teams-sync-class="${CLASS}"]`);
      await card.getByRole('textbox', { name: 'TEAMS section(s)' }).waitFor({ timeout: 30000 });
      await page.waitForFunction((id) => !/Checking…/.test(document.querySelector(`[data-teams-sync-class="${id}"]`)?.innerText || 'Checking…'), CLASS, { timeout: 20000 });
      await card.getByRole('textbox', { name: 'TEAMS section(s)' }).fill(SECTION);
      await card.getByRole('button', { name: 'Save sections' }).click();
      await card.locator('[data-teams-sync-outlook]').waitFor({ timeout: 10000 });
      await card.locator('[data-teams-sync-outlook] > summary').click();
      const outlook = page.locator(`[data-teams-outlook="${CLASS}"]`);
      await outlook.locator('[data-teams-outlook-filter="all"]').click();
      await outlook.locator('[data-teams-outlook-s1]').first().waitFor({ timeout: 20000 });
      const cells = await outlook.locator('tbody tr').evaluateAll((rows) => rows.map((row) => [row.querySelector('[data-teams-outlook-s1]')?.innerText.trim(), row.querySelector('[data-teams-outlook-exam]')?.innerText.trim(), row.querySelector('[data-teams-outlook-year]')?.innerText.trim()]));
      check(cells.length > 0 && cells.every(([s1, exam, year]) => s1 && exam && year), `${tag}: S1, EX1 for 70 and Year on every row`, JSON.stringify(cells.slice(0, 3)));
      check(cells.some(([, , year]) => /^SM2 \d+$/.test(year)), `${tag}: the year says what Semester 2 needs`);
      check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${tag}: the page does not scroll sideways`);
      await shot(page, `teacher-outlook-${tag}`, outlook);
      if (colorScheme === 'light') {
        await outlook.locator('[data-teams-outlook-notices]').click();
        await page.waitForTimeout(300);
        const saved = await page.evaluate(() => (window.__mmTeamsOutlookCalls || []).filter((call) => call.name === 'setTeamsLongGameNotices'));
        check(saved.length === 1 && saved[0].on === false, `${tag}: the notice switch saves off`, JSON.stringify(saved));
      }
      await outlook.locator('[data-teams-outlook-view]').first().click();
      const year = page.locator('[data-teams-outlook-student] [data-my-year]');
      await year.waitFor({ timeout: 20000 });
      check(/My year/.test(await year.innerText()), `${tag}: View as student shows the student's "My year"`);
      await shot(page, `teacher-view-as-student-${tag}`, page.locator('[data-teams-outlook-student]'));
      await settleForAudit(page);
      const audit = await auditAccessibility(page, { name: 'my-year-teacher', viewport: tag, include: ['[data-teams-outlook-student] [data-my-year]'] });
      check(!Object.keys(audit.counts).length, `${tag}: axe on the student's "My year"`, JSON.stringify(audit.counts));
      await context.close();
    }
  }
}

await browser.close();
if (failures.length) { console.error(`\n${failures.length} failure(s):\n${failures.join('\n')}`); process.exit(1); }
console.log('\nall long game journeys passed');
