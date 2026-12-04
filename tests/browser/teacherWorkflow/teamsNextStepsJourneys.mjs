// "Your next steps", the what-if by piece of work and "Try any score" on the
// student's Grades screen, in the REAL App (in-memory Firebase).
//
// The harness has no Functions, so getMyTeamsGrades is answered by the
// server's OWN rules run in the page (`&teamsGrades=steps`,
// tests/platform/fixtures/myTeamsSteps.mjs → functions/shared/myTeamsGrades.mjs):
// every step, order, goal and what-if average on the screen is one the server
// would send. The journeys check the screen draws them and adds none.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs
//   node tests/browser/teacherWorkflow/teamsNextStepsJourneys.mjs
//
// A synthetic student (910002) at 57 in TEAMS, on a Chromebook (1440×900)
// and a phone (390×844):
//
//   steps     under the average: the best the student can still reach, the
//             steps to 70 and 80, and the three biggest steps, each with one
//             button. A make-up that raises two grades is one step and says
//             so, with its limit. Practice says which Recovery it opens.
//             "Show 1 more" shows the rest. Nothing scrolls sideways and
//             every control is 44px. "Hide grade" masks every number.
//   paths     Biggest boost, Quickest and Closing soon reorder the same
//             steps as the server ordered them; the choice is kept after a
//             reload.
//   open      one press on a step opens that work in MathMaster.
//   whatIf    one box per piece of work. 95 on the make-up is sent as a
//             score for the WORK, and the screen says the average the
//             server's rules give with both grades held to 70. A score
//             outside 0 to 100 is refused and never sent.
//   sandbox   "Try any score" shows the server's warning word for word and
//             no boxes until the student ticks and continues. Then every
//             grade that counts has a box; a 100 on a test capped at 70 is
//             sent as a sandbox question, and the answer is called pretend,
//             with the realistic average beside it. Opened again, the warning
//             is asked again.
//   older     an answer with no steps (`&teamsGrades=closed`, the server
//             before this change) keeps the grade-by-grade what-if and draws
//             no steps.
//   contrast  axe finds no WCAG 2.1 A/AA violation, light or dark, with the
//             steps and the sandbox open.
//
// ONLY=steps,sandbox runs some. TEAMS_STEPS_SHOTS=<folder> also saves
// screenshots (light and dark, 390×844 and 1440×900). Exit code 1 on failure.

import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { newSchoolContext } from './schoolClock.mjs';
import { auditAccessibility, settleForAudit } from '../accessibilityAudit.mjs';
import { screenshotKeepingTouch } from '../support/touchEmulation.mjs';
// The server's own sentences: the screen must show them word for word.
import { SANDBOX_DISCLAIMER, SANDBOX_WARNING, WHAT_IF_DISCLAIMER } from '../../../functions/shared/myTeamsGrades.mjs';
import { TEAMS_STEPS_NAMES as NAMES } from '../../platform/fixtures/myTeamsSteps.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');

const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
const SHOTS = process.env.TEAMS_STEPS_SHOTS || '';
const STUDENT = '910002';
const CHROMEBOOK = { name: 'Chromebook 1440×900', viewport: { width: 1440, height: 900 } };
const PHONE = { name: 'phone 390×844', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };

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
const same = (left, right) => JSON.stringify(left) === JSON.stringify(right);

const openGrades = async (device, { teamsGrades = 'steps', colorScheme = 'light', context: kept = null } = {}) => {
  const context = kept || await newSchoolContext(browser, { viewport: device.viewport, isMobile: device.isMobile, hasTouch: device.hasTouch, colorScheme });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${device.name}: page error ${error.message}`));
  const search = new URLSearchParams({ reset: '1', as: 'student', studentId: STUDENT, questions: 'real', teamsGrades });
  await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?${search}`, { timeout: 180000 });
  await page.getByText('Log Out').first().waitFor({ timeout: 180000 });
  // The nav link's name can carry more words after it (a count, as on Assignments).
  await page.getByRole('link', { name: /^Grades\b/ }).first().click();
  await page.getByRole('heading', { name: 'My Grades' }).waitFor({ timeout: 60000 });
  await page.locator('[data-teams-grade]').waitFor({ timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(500);
  return { context, page };
};
const stepNames = (page) => page.locator('[data-teams-step] h3, [data-teams-step] h4').evaluateAll((titles) => titles.map((title) => title.textContent.trim()));
const calls = (page) => page.evaluate(() => (window.__mmTeamsGradesCalls || []).filter((call) => call.kind === 'whatIf'));
const smallControls = (locator) => locator.locator('button, select, input:not([type="checkbox"])').evaluateAll((controls) => controls
  .map((control) => ({ label: (control.getAttribute('aria-label') || control.textContent || control.id || '').trim().slice(0, 40), box: control.getBoundingClientRect() }))
  .filter(({ box }) => box.height > 0 && box.height < 44)
  .map(({ label, box }) => `${label} ${Math.round(box.width)}×${Math.round(box.height)}`));
const noSidewaysScroll = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
const shot = async (page, name, options = {}) => {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  // (A plain screenshot of more than the viewport takes touch away from a phone context.)
  await screenshotKeepingTouch(page, { path: path.join(SHOTS, `${name}.png`), ...options });
};
const openTool = async (page) => {
  await page.locator('[data-teams-what-if]').getByRole('button', { name: /What if I earn/ }).click();
  await page.locator('[data-teams-what-if-tool]').waitFor({ timeout: 30000 });
};
const box = (page, label) => page.locator('[data-teams-what-if-box]').filter({ has: page.locator('label', { hasText: label }) }).locator('input');
const answerText = async (page) => flat(await page.locator('[data-teams-what-if-answer]').innerText());

const BIGGEST = [NAMES.practice, NAMES.exitTicket, NAMES.makeup, 'Warm-Up Recovery'];
const QUICKEST = [NAMES.exitTicket, NAMES.practice, 'Warm-Up Recovery', NAMES.makeup];
const SOONEST = [NAMES.exitTicket, NAMES.practice, NAMES.makeup, 'Warm-Up Recovery'];

/* --------------------------------------------------------------- steps */
if (wanted('steps')) {
  for (const device of [CHROMEBOOK, PHONE]) {
    const { context, page } = await openGrades(device);
    const best = flat(await page.locator('[data-teams-best]').innerText());
    check(/^You can still reach 83\./.test(best), `${device.name}: the best the student can still reach is said first`, best.slice(0, 80));
    check(/Get to 70: 3 steps: .*Practice.*, then .*Exit ticket.*, then Unit 3 make-up\./.test(best), `${device.name}: the steps to 70, in order`, best);
    check(/Get to 80: 4 steps/.test(best) && /This is possible, not promised\./.test(best), `${device.name}: and to 80, called possible and not promised`);
    check(same(await stepNames(page), BIGGEST.slice(0, 3)), `${device.name}: three steps, the biggest first`, (await stepNames(page)).join(' | '));
    const gains = await page.locator('[data-teams-step-gain]').allInnerTexts();
    check(same(gains, ['Could add up to about 15 points', 'Could add up to about 15 points', 'Could add up to about 10 points']), `${device.name}: each says what it could add, as "up to"`, gains.join(' | '));
    const practice = flat(await page.locator('[data-teams-step]').nth(0).innerText());
    check(/Medium · Closes /.test(practice) && /Doing this can open Warm-Up Recovery\./.test(practice), `${device.name}: Practice says how long, when it closes and what it opens`, practice);
    const makeup = flat(await page.locator('[data-teams-step]').nth(2).innerText());
    check(/Raises 2 grades: Unit 3 Test and Unit 3 Quiz\./.test(makeup) && /The most it can give is 70\./.test(makeup), `${device.name}: one make-up that raises two grades is one step, with its limit`, makeup);
    check(await page.locator('[data-teams-step]').count() === 3 && await page.locator('[data-teams-step-open]').count() === 3, `${device.name}: one button a step`);
    await page.locator('[data-teams-steps-more]').click();
    check(same(await stepNames(page), BIGGEST), `${device.name}: "Show 1 more" shows the rest`, (await stepNames(page)).join(' | '));
    check(await noSidewaysScroll(page), `${device.name}: nothing scrolls sideways`);
    const small = await smallControls(page.locator('[data-teams-next-steps]'));
    check(!small.length, `${device.name}: every control is at least 44px tall`, small.join(', '));
    // The steps sit under the average and above the list of grades.
    const order = await page.evaluate(() => ['[data-teams-average]', '[data-teams-next-steps]', '[data-teams-filter]'].map((selector) => document.querySelector(selector)?.getBoundingClientRect().top));
    check(order[0] < order[1] && order[1] < order[2], `${device.name}: under the average, above the grades`, order.join(' '));
    await page.getByRole('button', { name: 'Hide grade' }).click();
    await page.waitForTimeout(300);
    const hidden = flat(await page.locator('[data-teams-next-steps]').innerText());
    // (A make-up's limit, "The most it can give is 70", is a rule, not the student's number: it stays.)
    check(!/\b83\b|Get to|Could add/.test(hidden), `${device.name}: Hide grade masks the best average, the goals and every gain`, hidden.slice(0, 160));
    check(hidden.includes(NAMES.practice) && /Open this work/.test(hidden), `${device.name}: and leaves the work and its button`);
    await context.close();
  }
}

/* --------------------------------------------------------------- paths */
if (wanted('paths')) {
  for (const device of [CHROMEBOOK, PHONE]) {
    const { context, page } = await openGrades(device);
    const pressed = () => page.locator('[data-teams-path][aria-pressed="true"]').getAttribute('data-teams-path');
    check(await pressed() === 'impact', `${device.name}: the list opens on Biggest boost`);
    check(same(await page.locator('[data-teams-path]').allInnerTexts(), ['Biggest boost', 'Quickest', 'Closing soon']), `${device.name}: three ways to order it`);
    await page.locator('[data-teams-steps-more]').click();
    await page.locator('[data-teams-path="fast"]').click();
    check(same(await stepNames(page), QUICKEST), `${device.name}: Quickest puts the shortest work first`, (await stepNames(page)).join(' | '));
    check(flat(await page.locator('[data-teams-path-explained]').innerText()) === 'The shortest work is first.', `${device.name}: and says what the order means`);
    await page.locator('[data-teams-path="soon"]').click();
    check(same(await stepNames(page), SOONEST), `${device.name}: Closing soon puts what closes first, and work with no closing date last`, (await stepNames(page)).join(' | '));
    // The choice is a preference kept on the device.
    const again = await openGrades(device, { context });
    check(await again.page.locator('[data-teams-path][aria-pressed="true"]').getAttribute('data-teams-path') === 'soon', `${device.name}: the choice is kept after a reload`);
    await context.close();
  }
}

/* ---------------------------------------------------------------- open */
if (wanted('open')) {
  for (const device of [CHROMEBOOK, PHONE]) {
    const { context, page } = await openGrades(device);
    await page.locator('[data-teams-path="fast"]').click();
    // The exit ticket of today's lesson: open, so one press is in the lesson.
    const first = page.locator('[data-teams-step]').first();
    check(/Open this work: 2\. Exit ticket/.test(await first.locator('[data-teams-step-open]').getAttribute('aria-label') || ''), `${device.name}: the button names the work it opens`);
    await first.locator('[data-teams-step-open]').click();
    await page.locator('.mathmaster-question-stage').first().waitFor({ timeout: 60000 }).catch(() => {});
    check(await page.locator('.mathmaster-question-stage').count() === 1, `${device.name}: one press on a step opens its work in MathMaster`);
    check(/^Back to Grades$/.test(await page.locator('.mathmaster-unified-nav-back').getAttribute('aria-label') || ''), `${device.name}: and Back returns to Grades`);
    await context.close();
  }
}

/* -------------------------------------------------------------- whatIf */
if (wanted('whatIf')) {
  for (const device of [CHROMEBOOK, PHONE]) {
    const { context, page } = await openGrades(device);
    await openTool(page);
    const labels = await page.locator('[data-teams-what-if-box] label').allInnerTexts();
    check(same(labels, BIGGEST), `${device.name}: one box per piece of work`, labels.join(' | '));
    const hint = flat(await page.locator('[data-teams-what-if-box]').nth(2).innerText());
    check(/It changes Unit 3 Test and Unit 3 Quiz\. Each grade can go up to 70\./.test(hint), `${device.name}: the make-up's box says which grades it changes, and their limit`, hint);
    // Outside 0 to 100: refused here, and nothing is asked.
    await box(page, NAMES.makeup).fill('150');
    await page.locator('[data-teams-what-if-ask]').click();
    await page.waitForTimeout(300);
    check((await calls(page)).length === 0 && /Type a number from 0 to 100\./.test(flat(await page.locator('[data-teams-what-if-box]').nth(2).innerText())), `${device.name}: a score outside 0 to 100 is refused and never sent`);
    await box(page, NAMES.makeup).fill('95');
    await page.locator('[data-teams-what-if-ask]').click();
    await page.locator('[data-teams-what-if-answer] strong').waitFor({ timeout: 30000 });
    const sent = (await calls(page)).at(-1);
    check(same(Object.values(sent.moves || {}), [95]) && /^assignment\|/.test(Object.keys(sent.moves || {})[0] || '') && same(sent.scores, {}) && !sent.sandbox, `${device.name}: 95 is sent as a score for the WORK, not for a grade`, JSON.stringify(sent));
    // 95 on a make-up that stops at 70: both tests at 70, 0.6 × 65 + 0.4 × 70.
    check(await answerText(page) === `With those scores, your average would be 67. ${WHAT_IF_DISCLAIMER}`, `${device.name}: the answer holds both grades to 70, with the server's disclaimer`, await answerText(page));
    check(await noSidewaysScroll(page), `${device.name}: nothing scrolls sideways`);
    const small = await smallControls(page.locator('[data-teams-what-if]'));
    check(!small.length, `${device.name}: every control is at least 44px tall`, small.join(', '));
    await context.close();
  }
}

/* ------------------------------------------------------------- sandbox */
if (wanted('sandbox')) {
  for (const device of [CHROMEBOOK, PHONE]) {
    const { context, page } = await openGrades(device);
    await openTool(page);
    await page.locator('[data-teams-what-if-mode="sandbox"]').click();
    const warning = page.locator('[data-teams-sandbox-warning]');
    check(flat(await warning.innerText()).includes(SANDBOX_WARNING), `${device.name}: "Try any score" opens on the server's warning, word for word`);
    check(await page.locator('[data-teams-what-if-box]').count() === 0, `${device.name}: no box before the warning is agreed to`);
    check(await page.locator('[data-teams-sandbox-continue]').isDisabled(), `${device.name}: Continue cannot be pressed before the tick`);
    await page.locator('[data-teams-sandbox-tick]').check();
    await page.locator('[data-teams-sandbox-continue]').click();
    const labels = await page.locator('[data-teams-what-if-box] label').allInnerTexts();
    check(same([...labels].sort(), [NAMES.homework, NAMES.test, NAMES.quiz, NAMES.warmup, NAMES.practice, NAMES.exitTicket].sort()), `${device.name}: then every grade that counts has a box, graded ones too`, labels.join(' | '));
    check(/Pretend scores\. This is not a grade you can get\./.test(flat(await page.locator('[data-teams-sandbox-banner]').innerText())), `${device.name}: the form says it is pretend`);
    check(/Now: 40 You can type 0 to 100\./.test(flat(await page.locator('[data-teams-what-if-box]').filter({ hasText: NAMES.test }).innerText())), `${device.name}: a grade capped at 70 can be typed up to 100 here`);
    await box(page, NAMES.test).fill('100');
    await page.locator('[data-teams-what-if-ask]').click();
    await page.locator('[data-teams-what-if-answer] strong').waitFor({ timeout: 30000 });
    const sent = (await calls(page)).at(-1);
    check(sent.sandbox === true && same(Object.values(sent.scores), [100]) && !Object.keys(sent.moves || {}).length, `${device.name}: it is asked as a sandbox question, for that grade`, JSON.stringify(sent));
    // 100 on the test: 0.6 × 65 + 0.4 × 75 = 69. Held to its cap of 70: 63.
    check(await answerText(page) === `Pretend average: 69. With what you can still earn: 63. ${SANDBOX_DISCLAIMER}`, `${device.name}: the answer is called pretend, with the realistic average beside it`, await answerText(page));
    check(await page.locator('[data-teams-what-if-answer]').getAttribute('data-teams-what-if-pretend') === 'true', `${device.name}: and is marked pretend`);
    check(flat(await page.locator('[data-teams-average]').innerText()) === '57', `${device.name}: the real average on the screen did not change`);
    // Back to what can really be earned: the pretend answer is gone.
    await page.locator('[data-teams-what-if-mode="real"]').click();
    check(await answerText(page) === '' && await page.locator('[data-teams-what-if-box]').count() === 4, `${device.name}: going back clears the pretend answer`);
    // Closed and opened again: the warning is asked again.
    await page.locator('[data-teams-what-if]').getByRole('button', { name: /What if I earn/ }).click();
    await openTool(page);
    await page.locator('[data-teams-what-if-mode="sandbox"]').click();
    check(await warning.count() === 1 && await page.locator('[data-teams-what-if-box]').count() === 0, `${device.name}: opened again, the warning is asked again`);
    check(await noSidewaysScroll(page), `${device.name}: nothing scrolls sideways`);
    await context.close();
  }
}

/* --------------------------------------------------------------- older */
if (wanted('older')) {
  const { context, page } = await openGrades(PHONE, { teamsGrades: 'closed' });
  check(await page.locator('[data-teams-next-steps]').count() === 0, 'an answer with no steps draws no steps');
  await page.locator('[data-teams-what-if]').getByRole('button', { name: /What if I earn/ }).click();
  check(await page.locator('[data-teams-what-if-item]').count() > 0 && await page.locator('[data-teams-what-if-tool]').count() === 0, 'and keeps the grade-by-grade what-if');
  await context.close();
}

/* ------------------------------------------------------------ contrast */
if (wanted('contrast')) {
  for (const device of [CHROMEBOOK, PHONE]) {
    for (const colorScheme of ['light', 'dark']) {
      const { context, page } = await openGrades(device, { colorScheme });
      await page.locator('[data-teams-steps-more]').click();
      await openTool(page);
      await page.locator('[data-teams-what-if-mode="sandbox"]').click();
      await settleForAudit(page);
      const warned = await auditAccessibility(page, { name: 'teams-next-steps-warning', viewport: `${device.name} ${colorScheme}`, include: ['[data-teams-grade]'] });
      check(!Object.keys(warned.counts).length, `${device.name}, ${colorScheme}: axe finds no WCAG A/AA violation with the steps and the warning open`, JSON.stringify(warned.counts));
      await page.locator('[data-teams-sandbox-tick]').check();
      await page.locator('[data-teams-sandbox-continue]').click();
      await settleForAudit(page);
      const open = await auditAccessibility(page, { name: 'teams-next-steps-sandbox', viewport: `${device.name} ${colorScheme}`, include: ['[data-teams-grade]'] });
      check(!Object.keys(open.counts).length, `${device.name}, ${colorScheme}: nor with the sandbox open`, JSON.stringify(open.counts));
      await context.close();
    }
  }
}

/* --------------------------------------------------------- screenshots */
if (SHOTS) {
  const SIZES = [
    { id: '390x844', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
    { id: '1440x900', viewport: { width: 1440, height: 900 } },
  ];
  for (const size of SIZES) {
    for (const colorScheme of ['light', 'dark']) {
      const device = { name: size.id, ...size };
      const tag = `${size.id}-${colorScheme}`;
      const { context, page } = await openGrades(device, { colorScheme });
      await shot(page, `${tag}-1-best-and-next-steps`);
      await shot(page, `${tag}-2-next-steps-full-page`, { fullPage: true });
      await page.locator('[data-teams-path="fast"]').click();
      await page.locator('[data-teams-path="fast"]').scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
      await shot(page, `${tag}-3-quickest`);
      await openTool(page);
      await box(page, NAMES.makeup).fill('95');
      await page.locator('[data-teams-what-if-ask]').click();
      await page.locator('[data-teams-what-if-answer] strong').waitFor({ timeout: 30000 });
      await page.locator('[data-teams-what-if-answer]').scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
      await shot(page, `${tag}-4-what-if-by-work`);
      await page.locator('[data-teams-what-if-mode="sandbox"]').click();
      await page.locator('[data-teams-sandbox-warning]').scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
      await shot(page, `${tag}-5-sandbox-warning`);
      await page.locator('[data-teams-sandbox-tick]').check();
      await page.locator('[data-teams-sandbox-continue]').click();
      await box(page, NAMES.test).fill('100');
      await page.locator('[data-teams-what-if-ask]').click();
      await page.locator('[data-teams-what-if-answer] strong').waitFor({ timeout: 30000 });
      await page.locator('[data-teams-what-if-answer]').scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
      await shot(page, `${tag}-6-sandbox-answer`);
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
console.log('\nAll "next steps" journeys passed.');
