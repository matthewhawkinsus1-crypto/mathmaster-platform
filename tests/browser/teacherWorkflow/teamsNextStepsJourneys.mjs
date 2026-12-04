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
//   progress  (`&teamsGrades=progress`: the same student, and after "Check
//             again" the server's answer a day on, with 1. Practice done and
//             TEAMS read again at 64.) A first visit and the same read seen
//             again say nothing. After the later read: "Up 7 since …. Nice
//             work." and "Done since last time: 1. Practice…", in the
//             average's card. "Hide grade" hides the first. A reload that day
//             still says both. Another student on the same device, and a
//             browser whose storage throws, see neither, and the card still
//             draws. Work that closes tomorrow says "Closes tomorrow" in every
//             order, and the order does not change. axe, light and dark.
//
// ONLY=steps,sandbox runs some. TEAMS_STEPS_SHOTS=<folder> also saves
// screenshots (light and dark, 390×844 and 1440×900): `progress` saves its
// own, and the rest are saved unless ONLY leaves `screenshots` out.
// Exit code 1 on failure.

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

const openGrades = async (device, { teamsGrades = 'steps', colorScheme = 'light', context: kept = null, studentId = STUDENT, beforeLoad = null } = {}) => {
  const context = kept || await newSchoolContext(browser, { viewport: device.viewport, isMobile: device.isMobile, hasTouch: device.hasTouch, colorScheme });
  if (beforeLoad) await context.addInitScript(beforeLoad);
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${device.name}: page error ${error.message}`));
  const search = new URLSearchParams({ reset: '1', as: 'student', studentId, questions: 'real', teamsGrades });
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

/* ----------------------------------------------------------------- top */
// Where most students are (the server sends the sandbox warning): the door
// to the tool right under the projected average, above the next steps; the
// tool is fetched only when it is opened.
if (wanted('top')) {
  for (const device of [CHROMEBOOK, PHONE]) {
    const { context, page } = await openGrades(device);
    const fetched = [];
    page.on('request', (request) => { if (/TeamsWhatIfTool/.test(request.url())) fetched.push(request.url()); });
    const top = async (selector) => (await page.locator(selector).first().boundingBox())?.y ?? Infinity;
    check(await page.locator('[data-teams-what-if]').count() === 1, `${device.name}: one what-if on the card`);
    const [projected, whatIf, steps, filters] = [await top('[data-teams-projected]'), await top('[data-teams-what-if-open]'), await top('[data-teams-next-steps]'), await top('[data-teams-filter]')];
    check(projected < whatIf && whatIf < steps && whatIf < filters, `${device.name}: "What if I earn…" right under the projected average, above the next steps and the grades`, JSON.stringify({ projected, whatIf, steps, filters }));
    check(!fetched.length && !(await page.locator('[data-teams-what-if-tool]').count()), `${device.name}: the tool is not loaded before it is opened`, fetched.join(' '));
    await openTool(page);
    check(fetched.length > 0, `${device.name}: and is fetched when it is opened`);
    const tool = await top('[data-teams-what-if-tool]');
    check(tool > whatIf && tool < await top('[data-teams-next-steps]'), `${device.name}: it opens right there, under its button`);
    // The same tool: "Try any score" still waits behind the server's warning.
    await page.locator('[data-teams-what-if-mode="sandbox"]').click();
    check(flat(await page.locator('[data-teams-sandbox-warning]').innerText()).includes(SANDBOX_WARNING) && await page.locator('[data-teams-sandbox-continue]').isDisabled(), `${device.name}: "Try any score" still opens on the warning, with Continue off until the tick`);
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

/* ------------------------------------------------------------ progress */
const progressText = async (page, part) => (await page.locator(`[data-teams-${part}]`).count() ? flat(await page.locator(`[data-teams-${part}]`).innerText()) : null);
const progressRecords = (page) => page.evaluate(() => Object.keys(window.localStorage).filter((key) => key.startsWith('mm-teams-progress|')).map((key) => [key, window.localStorage.getItem(key)]));
// The first answer, then the server's answer a day on ("Check again").
const openAfterProgress = async (device, options = {}) => {
  const opened = await openGrades(device, { teamsGrades: 'progress', ...options });
  await opened.page.locator('[data-teams-reload]').click();
  await opened.page.locator('[data-teams-up]').waitFor({ timeout: 30000 }).catch(() => {});
  await opened.page.waitForTimeout(300);
  return opened;
};
const chipsByStep = (page) => page.locator('[data-teams-step]').evaluateAll((steps) => steps
  .map((step) => [step.querySelector('h3, h4').textContent.trim(), step.querySelector('[data-teams-step-urgent]')?.textContent.trim() || null])
  .filter(([, chip]) => chip));

if (wanted('progress')) {
  for (const device of [CHROMEBOOK, PHONE]) {
    const { context, page } = await openGrades(device, { teamsGrades: 'progress' });
    check(await page.locator('[data-teams-progress]').count() === 0, `${device.name}: a first visit says nothing about progress`);
    // The exit ticket closes tomorrow, Practice the day after: one chip, in every order, and no step moves.
    await page.locator('[data-teams-steps-more]').click();
    for (const [pathId, order] of [['impact', BIGGEST], ['fast', QUICKEST], ['soon', SOONEST]]) {
      await page.locator(`[data-teams-path="${pathId}"]`).click();
      const chips = await chipsByStep(page);
      check(same(chips, [[NAMES.exitTicket, 'Closes tomorrow']]) && same(await stepNames(page), order), `${device.name}: "Closes tomorrow" is on the work that closes tomorrow under ${pathId}, and the order is unchanged`, JSON.stringify(chips));
    }
    await page.locator('[data-teams-path="impact"]').click();
    const ticket = flat(await page.locator('[data-teams-step]').filter({ hasText: NAMES.exitTicket }).locator('[data-teams-step-facts]').innerText());
    check(ticket === 'Closes tomorrow Quick', `${device.name}: the chip stands in for the date, beside how long the work takes`, ticket);
    check(await noSidewaysScroll(page), `${device.name}: nothing scrolls sideways with the chip`);

    // The same read, seen again after a reload: still nothing.
    const again = await openGrades(device, { teamsGrades: 'progress', context });
    check(await again.page.locator('[data-teams-progress]').count() === 0 && flat(await again.page.locator('[data-teams-average]').innerText()) === '57', `${device.name}: the same read seen again says nothing`);
    await again.page.close();

    // A later read: Practice is done, in TEAMS, and the average is 64.
    await page.locator('[data-teams-reload]').click();
    await page.locator('[data-teams-up]').waitFor({ timeout: 30000 }).catch(() => {});
    check(flat(await page.locator('[data-teams-average]').innerText()) === '64', `${device.name}: "Check again" shows the later read`);
    check(await progressText(page, 'up') === 'Up 7 since earlier today. Nice work.', `${device.name}: the average rose: "Up 7", since when the student last looked`, await progressText(page, 'up'));
    check(await progressText(page, 'done') === `Done since last time: ${NAMES.practice}`, `${device.name}: the finished step is named`, await progressText(page, 'done'));
    check(!(await stepNames(page)).includes(NAMES.practice), `${device.name}: and is no longer a step`);
    const places = await page.evaluate(() => ['[data-teams-average]', '[data-teams-progress]', '[data-teams-next-steps]'].map((selector) => document.querySelector(selector)?.getBoundingClientRect().top));
    check(places[0] < places[1] && places[1] < places[2], `${device.name}: both lines sit under the average, above the steps`, places.join(' '));
    check(await noSidewaysScroll(page), `${device.name}: nothing scrolls sideways with the lines`);

    await page.getByRole('button', { name: 'Hide grade' }).click();
    await page.waitForTimeout(300);
    check(await progressText(page, 'up') === null && !/Up 7|\b64\b/.test(flat(await page.locator('[data-teams-grade] > div').first().innerText())), `${device.name}: Hide grade hides "Up 7"`);
    check(await progressText(page, 'done') === `Done since last time: ${NAMES.practice}`, `${device.name}: and leaves what was finished`);
    await page.getByRole('button', { name: 'Show grade' }).click();
    check(await progressText(page, 'up') === 'Up 7 since earlier today. Nice work.', `${device.name}: Show grade brings it back`);

    // Reloaded later that day with the same read: still said, not doubled.
    const reloaded = await openGrades(device, { teamsGrades: 'stepsLater', context });
    check(await progressText(reloaded.page, 'up') === 'Up 7 since earlier today. Nice work.' && await reloaded.page.locator('[data-teams-up]').count() === 1 && await progressText(reloaded.page, 'done') === `Done since last time: ${NAMES.practice}`, `${device.name}: a reload that day still says both, once`, await progressText(reloaded.page, 'up'));
    await reloaded.page.close();

    // Another student signs in on the same device: neither line, and a record of their own.
    const other = await openGrades(device, { teamsGrades: 'stepsLater', context, studentId: '910003' });
    check(flat(await other.page.locator('[data-teams-average]').innerText()) === '64' && await other.page.locator('[data-teams-progress]').count() === 0, `${device.name}: another student on the same device sees neither line`);
    const records = await progressRecords(other.page);
    const ids = records.map(([key]) => key.split('|'));
    check(records.length === 2 && same(ids.map((parts) => parts[1]).sort(), [STUDENT, '910003']) && ids[0][2] === ids[1][2] && ids[0][3] === ids[1][3], `${device.name}: each student has a record of their own for the same class`, records.map(([key]) => key).join(' , '));
    check(records.every(([, value]) => !/910002|910003/.test(value)), `${device.name}: and no record holds a student's id`);
    await other.page.close();
    await context.close();

    // Last looked two days ago (the record's day moved back, as if it were): "since Monday".
    const earlier = await openGrades(device, { teamsGrades: 'steps' });
    const weekday = await earlier.page.evaluate(() => {
      const pad = (value) => String(value).padStart(2, '0');
      const day = new Date(); day.setDate(day.getDate() - 2);
      const key = Object.keys(window.localStorage).find((entry) => entry.startsWith('mm-teams-progress|'));
      const record = JSON.parse(window.localStorage.getItem(key));
      record.read.on = `${day.getFullYear()}-${pad(day.getMonth() + 1)}-${pad(day.getDate())}`;
      window.localStorage.setItem(key, JSON.stringify(record));
      return day.toLocaleDateString([], { weekday: 'long' });
    });
    const days = await openGrades(device, { teamsGrades: 'stepsLater', context: earlier.context });
    check(await progressText(days.page, 'up') === `Up 7 since ${weekday}. Nice work.` && weekday === 'Monday', `${device.name}: last looked two days ago: "Up 7 since Monday"`, await progressText(days.page, 'up'));
    await earlier.context.close();

    // A browser whose storage throws: the card draws as ever, and says nothing about progress.
    const blocked = await openAfterProgress(device, {
      beforeLoad: () => {
        const refuse = (name) => {
          const real = Storage.prototype[name];
          Storage.prototype[name] = function guarded(key, ...rest) {
            if (String(key).startsWith('mm-teams-progress')) throw new DOMException('denied', 'SecurityError');
            return real.call(this, key, ...rest);
          };
        };
        refuse('getItem');
        refuse('setItem');
      },
    });
    check(flat(await blocked.page.locator('[data-teams-average]').innerText()) === '64' && await blocked.page.locator('[data-teams-step]').count() === 3, `${device.name}: with storage that throws, the card and the steps still draw`);
    check(await blocked.page.locator('[data-teams-progress]').count() === 0 && (await progressRecords(blocked.page)).length === 0, `${device.name}: and nothing is said or kept`);
    await blocked.context.close();

    for (const colorScheme of ['light', 'dark']) {
      const seen = await openAfterProgress(device, { colorScheme });
      await settleForAudit(seen.page);
      const audit = await auditAccessibility(seen.page, { name: 'teams-progress', viewport: `${device.name} ${colorScheme}`, include: ['[data-teams-grade]'] });
      check(await seen.page.locator('[data-teams-up]').count() === 1 && await seen.page.locator('[data-teams-step-urgent]').count() === 1 && !Object.keys(audit.counts).length, `${device.name}, ${colorScheme}: axe finds no WCAG A/AA violation with the two lines and the chip`, JSON.stringify(audit.counts));
      const tag = `${device.viewport.width}x${device.viewport.height}-${colorScheme}`;
      await shot(seen.page, `${tag}-progress-1-up-and-done`);
      await seen.page.locator('[data-teams-step-urgent]').scrollIntoViewIfNeeded();
      await seen.page.locator('[data-teams-next-steps] h3').first().scrollIntoViewIfNeeded();
      await seen.page.waitForTimeout(300);
      await shot(seen.page, `${tag}-progress-2-closes-tomorrow`);
      await shot(seen.page, `${tag}-progress-3-full-page`, { fullPage: true });
      await seen.context.close();
    }
  }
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
if (SHOTS && wanted('screenshots')) {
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
      // The top of the card with the what-if tool open where it now is.
      await openTool(page);
      await page.waitForTimeout(300);
      await shot(page, `${tag}-0-top-what-if-open`);
      await page.locator('[data-teams-what-if-open]').click();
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
