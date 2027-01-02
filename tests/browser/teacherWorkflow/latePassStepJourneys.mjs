// "Use a Late Pass" on the student's TEAMS card, and that no screen tells a
// student unused passes turn into Class Points (Late Pass plan, phases 5 and
// 6; owner 2026-12-05: the bonus is not announced), in the REAL App
// (in-memory Firebase).
//
// The harness has no Functions. getMyTeamsGrades is the server's own ranking
// run in the page (`&teamsGrades=latePass`: tests/platform/fixtures/
// myTeamsSteps.mjs → functions/shared/myTeamsGrades.mjs and
// myTeamsLatePass.mjs); whether the pass can be used, and the use itself,
// stand in for checkLatePassUse and useLatePass (fakeFunctions.js). The
// server's decision is unit-tested (tests/platform/latePassSteps.test.mjs).
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs
//   node tests/browser/teacherWorkflow/latePassStepJourneys.mjs
//
// A synthetic student (910002) with two Late Passes, a lesson that closed
// with its Classwork missing and Practice at 40, on a Chromebook (1440×900)
// and a phone (390×844), light and dark:
//
//   step      "Use a Late Pass on <lesson>" is the first step (it adds the
//             most), says "Up to +16 on your average", what it reopens and
//             when the passes end, with one button. Nothing scrolls sideways
//             and every control is 44px.
//   dialog    one press opens the confirm dialog for that lesson, with the
//             server's words; nothing is spent: only checkLatePassUse is
//             called. "Not now" closes it and nothing is spent.
//   use       "Use my Late Pass" spends one pass (one useLatePass call); after
//             Done the card is asked again and the step is gone.
//   rewards   My Rewards' Late Pass card, and My Grades, never say an unused
//             pass turns into Class Points (the owner may not pay it).
//   contrast  axe finds no WCAG 2.1 A/AA violation on the step and the dialog,
//             light and dark.
//
// LATE_PASS_SHOTS=<folder> saves screenshots. Exit code 1 on failure.

import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { newSchoolContext } from './schoolClock.mjs';
import { NEW_VIEW, placeControl, studentSignedIn } from './studentView.mjs';
import { auditAccessibility } from '../accessibilityAudit.mjs';
import { screenshotKeepingTouch } from '../support/touchEmulation.mjs';
import { TEAMS_SLOPE_LESSON_TITLE } from './teamsGradesFixture.js';

const { chromium } = await import('../guardedBrowser.mjs');

const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const SHOTS = process.env.LATE_PASS_SHOTS || '';
const STUDENT = '910002';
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
const flat = (text) => String(text || '').replace(/\s+/g, ' ').trim();
const shot = async (page, name) => {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  await screenshotKeepingTouch(page, { path: path.join(SHOTS, `${name}.png`) });
};
const calls = (page, name) => page.evaluate((wanted) => (window.__mmHarness?.calls || []).filter((call) => call.name === wanted).length, name);
const noSidewaysScroll = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
const smallControls = (locator) => locator.locator('button').evaluateAll((controls) => controls
  .map((control) => ({ label: (control.textContent || '').trim().slice(0, 40), box: control.getBoundingClientRect() }))
  .filter(({ box }) => box.height > 0 && box.height < 44)
  .map(({ label, box }) => `${label} ${Math.round(box.width)}×${Math.round(box.height)}`));

const open = async (device, colorScheme) => {
  const context = await newSchoolContext(browser, { viewport: device.viewport, isMobile: device.isMobile, hasTouch: device.hasTouch, colorScheme });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${device.name}: page error ${error.message}`));
  const search = new URLSearchParams({ reset: '1', as: 'student', studentId: STUDENT, questions: 'real', teamsGrades: 'latePass' });
  await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?${search}`, { timeout: 180000 });
  await studentSignedIn(page);
  await (await placeControl(page, 'Grades')).click();
  await page.getByRole('heading', { level: 1, name: NEW_VIEW ? 'Grades' : 'My Grades' }).waitFor({ state: 'attached', timeout: 60000 });
  if (NEW_VIEW) await page.locator('[data-grades-tab="teams"]').click();
  await page.locator('[data-teams-step]').first().waitFor({ timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(400);
  return { context, page };
};
// Any way of telling a student an unused pass becomes points (owner 2026-12-05: never).
const CONVERSION = /turns? into[^.]*Class Points|Class Points each|Unused Late Pass|unused (Late )?pass(es)? (become|are worth|pay)/i;
const passStep = (page) => page.locator('[data-teams-step-kind="latePass"]');

for (const device of [CHROMEBOOK, PHONE]) {
  for (const colorScheme of ['light', 'dark']) {
    const tag = `${device.id}-${colorScheme}`;
    const where = `${device.name}, ${colorScheme}`;
    const { context, page } = await open(device, colorScheme);

    /* ---- step */
    const step = passStep(page);
    check(await step.count() === 1, `${where}: one "Use a Late Pass" step`);
    const first = await page.locator('[data-teams-step]').first().getAttribute('data-teams-step-kind');
    check(first === 'latePass', `${where}: it is first in Biggest boost (it adds the most)`, first);
    const words = flat(await step.innerText());
    check(words.startsWith(`Use a Late Pass on ${TEAMS_SLOPE_LESSON_TITLE}`), `${where}: it names the lesson`, words.slice(0, 80));
    check(/Up to \+16 on your average/.test(words), `${where}: it says what it could add`, words);
    check(/Reopens Classwork and Practice for 24 hours, until \w{3} \d{1,2}:\d{2} [ap]m\. Finish it and it counts as on time\./.test(words), `${where}: what it reopens, and until when`);
    check(/Your Late Passes end /.test(words) && /You have 2 Late Passes\./.test(words), `${where}: when the passes end, and how many are left`);
    check(await step.locator('[data-teams-step-open]').count() === 1, `${where}: one button`);
    const goals = flat(await page.locator('[data-teams-best]').innerText());
    check(/70 is out of reach with the work that is open now\./.test(goals) && /A Late Pass can reopen closed work and add more: see your next steps\./.test(goals), `${where}: a goal out of reach points at the Late Pass step`, goals);
    check(await noSidewaysScroll(page), `${where}: nothing scrolls sideways`);
    const gradesWords = flat(await page.locator('main').first().innerText().catch(() => ''));
    check(gradesWords.length > 0 && !CONVERSION.test(gradesWords), `${where}: My Grades never says unused passes turn into Class Points`, (gradesWords.match(CONVERSION) || [''])[0]);
    const small = await smallControls(page.locator('[data-teams-next-steps]'));
    check(!small.length, `${where}: every control is at least 44px tall`, small.join(', '));
    const audit = await auditAccessibility(page, { name: 'late-pass-step', viewport: `${device.name} ${colorScheme}`, include: ['[data-teams-next-steps]'] });
    check(!Object.keys(audit.counts).length, `${where}: axe finds no WCAG A/AA violation on the steps`, JSON.stringify(audit.counts));
    await step.scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
    await shot(page, `${tag}-1-step`);

    /* ---- dialog */
    await step.locator('[data-teams-step-open]').click();
    const dialog = page.getByRole('dialog');
    await dialog.getByRole('button', { name: 'Use my Late Pass' }).waitFor({ timeout: 15000 }).catch(() => {});
    const said = flat(await dialog.innerText().catch(() => ''));
    check(new RegExp(`Reopen ${TEAMS_SLOPE_LESSON_TITLE} until \\w{3} \\d{1,2}:\\d{2} [ap]m\\?`).test(said), `${where}: one press opens the confirm dialog for that lesson`, said.slice(0, 120));
    check(/Uses 1 Late Pass\. You will have 1 left\./.test(said) && /Classwork and Practice open\. The Warm-Up and exit ticket stay closed\./.test(said), `${where}: with the server's words`, said);
    check(await calls(page, 'checkLatePassUse') === 1 && await calls(page, 'useLatePass') === 0, `${where}: the server is asked; nothing is spent`);
    const dialogAudit = await auditAccessibility(page, { name: 'late-pass-step-dialog', viewport: `${device.name} ${colorScheme}`, include: ['[role="dialog"]'] });
    check(!Object.keys(dialogAudit.counts).length, `${where}: axe finds no WCAG A/AA violation in the dialog`, JSON.stringify(dialogAudit.counts));
    await shot(page, `${tag}-2-confirm`);
    await dialog.getByRole('button', { name: 'Not now' }).click();
    await page.waitForTimeout(300);
    check(await page.getByRole('dialog').count() === 0 && await calls(page, 'useLatePass') === 0, `${where}: "Not now" closes it and spends nothing`);
    const asked = await page.evaluate(() => (window.__mmTeamsGradesCalls || []).filter((call) => call.kind === 'grades').length);
    check(asked === 1, `${where}: and the card is not asked again`, String(asked));

    /* ---- use (once per device: light) */
    if (colorScheme === 'light') {
      await passStep(page).locator('[data-teams-step-open]').click();
      await page.getByRole('dialog').getByRole('button', { name: 'Use my Late Pass' }).click();
      await page.getByRole('dialog').getByRole('heading', { name: new RegExp(`${TEAMS_SLOPE_LESSON_TITLE} is open`) }).waitFor({ timeout: 15000 }).catch(() => {});
      const done = flat(await page.getByRole('dialog').innerText().catch(() => ''));
      check(/is open/.test(done) && /Finish by \w{3} \d{1,2}:\d{2} [ap]m and it counts as on time\./.test(done), `${where}: "Use my Late Pass" opens the lesson`, done);
      check(await calls(page, 'useLatePass') === 1, `${where}: one pass spent`);
      await shot(page, `${tag}-3-done`);
      await page.getByRole('dialog').getByRole('button', { name: 'Done' }).click();
      await page.waitForTimeout(800);
      check(await passStep(page).count() === 0, `${where}: after Done the card is asked again and the step is gone`);
    }

    /* ---- rewards */
    // On a phone the nav folds My Rewards behind "More".
    const rewardsLink = page.getByRole('link', { name: /Rewards/ }).first();
    if (!(await rewardsLink.isVisible().catch(() => false))) await page.getByRole('button', { name: 'More' }).first().click().catch(() => {});
    await rewardsLink.click().catch(() => {});
    await page.locator('[data-qa="late-pass-card"]').waitFor({ timeout: 30000 }).catch(() => {});
    const card = page.locator('[data-qa="late-pass-card"]');
    const cardWords = flat(await card.innerText().catch(() => ''));
    check(/Late Pass/.test(cardWords), `${where}: My Rewards shows the Late Pass card`, cardWords.slice(0, 80));
    const rewardsWords = flat(await page.locator('main').first().innerText().catch(() => ''));
    check(!CONVERSION.test(rewardsWords), `${where}: My Rewards never says unused passes turn into Class Points`, (rewardsWords.match(CONVERSION) || [''])[0]);
    if (await card.count()) {
      await card.scrollIntoViewIfNeeded();
      const rewardsAudit = await auditAccessibility(page, { name: 'late-pass-card', viewport: `${device.name} ${colorScheme}`, include: ['[data-qa="late-pass-card"]'] });
      check(!Object.keys(rewardsAudit.counts).length, `${where}: axe finds no WCAG A/AA violation on the Late Pass card`, JSON.stringify(rewardsAudit.counts));
      await page.waitForTimeout(200);
      await shot(page, `${tag}-4-rewards`);
    }
    await context.close();
  }
}

await browser.close();
if (failures.length) {
  console.error(`\n${failures.length} failed:`);
  failures.forEach((failure) => console.error(`  ${failure}`));
  process.exit(1);
}
console.log('\nAll Late Pass step journeys passed.');
