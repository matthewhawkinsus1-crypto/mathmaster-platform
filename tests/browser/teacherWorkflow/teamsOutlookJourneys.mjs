// THE TEACHER'S TEAMS OUTLOOK AND "VIEW AS STUDENT", IN GRADE EXPORT
// (owner 2026-12-04, plan phase 6), in the REAL App (in-memory Firebase).
//
// The harness has no Functions, so getClassTeamsOutlook and
// getStudentTeamsGrades are answered by the server's OWN rules run in the page
// (`&teamsOutlook=1`, tests/platform/fixtures/classTeamsOutlook.mjs →
// functions/shared/classTeamsOutlook.mjs and myTeamsGrades.mjs): every row,
// its order and every student's card is one the server would send. The
// journeys check the screen draws them and adds none.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs
//   node tests/browser/teacherWorkflow/teamsOutlookJourneys.mjs
//
// A synthetic teacher, on a Chromebook (1440×900) and a phone (390×844):
//
//   list      Grade Export → Automatic TEAMS sync → a linked class →
//             "Outlook". The panel's code is asked for only then. It opens on
//             "Can reach 70": the students 1 to 3 steps from 70 first, each
//             with the numbers the server sent. "All" shows everyone, in the
//             server's order. It says when TEAMS was last read. A student
//             whose district ID is shared, and a TEAMS row with no MathMaster
//             student, are counted and never named. Nothing scrolls the page
//             sideways.
//   view      "View as student" on a row draws that student's own card: the
//             average, the best still possible, the steps. There is no "Lock
//             it in", and no button that opens the student's work. The what-if
//             asks getStudentTeamsGrades for that student and says the
//             server's answer; nothing in the store changes. "Back" returns to
//             the list and to that student's button.
//   withheld  a student TEAMS shows no average for: "Not shown" in the list,
//             and a card with no projected average.
//   notRead   a class TEAMS has not been read for says so in the server's
//             sentence; a failed load says so and offers to try again.
//   contrast  axe finds no WCAG 2.1 A/AA violation, light or dark, on the list
//             and on a student's card.
//
// ONLY=list,view runs some. TEAMS_OUTLOOK_SHOTS=<folder> also saves
// screenshots (light and dark, 390×844 and 1440×900). Exit code 1 on failure.

import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { newSchoolContext } from './schoolClock.mjs';
import { watchUnimplementedCallables } from './journeyChecks.mjs';
import { auditAccessibility, settleForAudit } from '../accessibilityAudit.mjs';
import { screenshotKeepingTouch } from '../support/touchEmulation.mjs';
// The server's own sentences and rows: the screen must show them as they are.
import { OUTLOOK_NOTHING } from '../../../functions/shared/classTeamsOutlook.mjs';
import { buildClassTeamsOutlookFixture, buildStudentTeamsGradesFixture, OUTLOOK_NAMES as NAMES } from '../../platform/fixtures/classTeamsOutlook.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');

const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
const SHOTS = process.env.TEAMS_OUTLOOK_SHOTS || '';
const CLASS = 'c-alg1-p1';
const SECTION = '15001/05';
const CHROMEBOOK = { name: 'Chromebook 1440×900', viewport: { width: 1440, height: 900 } };
const PHONE = { name: 'phone 390×844', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };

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
const same = (left, right) => JSON.stringify(left) === JSON.stringify(right);

// What the server answers for the class (the numbers do not depend on the day),
// with the lessons the harness's fake names (fakeFunctions.js teamsOutlookSchool).
const SCHOOL = { classId: CLASS, work: { lesson1: 'a-lastweek', lesson2: 'a-today', makeup: 'a-yesterday' } };
const SERVER = buildClassTeamsOutlookFixture(SCHOOL);
const show = (value, none) => (value === null ? none : String(value));
const EXPECTED = SERVER.rows.map((row) => [row.name, show(row.average, 'None yet'), show(row.projected, 'Not shown'), show(row.best, '—'), String(row.missing), String(row.steps)]);
const REACH = SERVER.rows.filter((row) => row.group === 'near' || row.group === 'reachable');
const ADA = buildStudentTeamsGradesFixture({ ...SCHOOL, studentId: 'u-ada' }).classes[0];

const card = (page) => page.locator(`[data-teams-sync-class="${CLASS}"]`);
const outlook = (page) => page.locator(`[data-teams-outlook="${CLASS}"]`);
const sidebar = async (page, name) => {
  const nav = page.locator('nav, aside').getByRole('button', { name: new RegExp(`${name}(\\s*\\(\\d+\\))?$`) }).first();
  if (!(await nav.isVisible().catch(() => false))) {
    // A phone keeps the sidebar behind its menu button.
    const menu = page.getByRole('button', { name: /menu|navigation/i }).first();
    if (await menu.isVisible().catch(() => false)) { await menu.click(); await page.waitForTimeout(400); }
  }
  await nav.click();
  await page.waitForTimeout(1500);
};

/** Grade Export, the class linked to TEAMS, its card on screen. The Outlook is not opened. */
const openClass = async (device, { teamsOutlook = '1', colorScheme = 'light' } = {}) => {
  const context = await newSchoolContext(browser, { viewport: device.viewport, isMobile: device.isMobile, hasTouch: device.hasTouch, colorScheme });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${device.name}: page error ${error.message}`));
  const unimplemented = watchUnimplementedCallables(page);
  const requested = [];
  page.on('request', (request) => requested.push(request.url()));
  const search = new URLSearchParams({ reset: '1', ...(teamsOutlook ? { teamsOutlook } : null) });
  await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?${search}`, { timeout: 180000 });
  await sidebar(page, 'Grade Export');
  const panel = page.locator('[data-teams-sync-panel]');
  await panel.waitFor({ timeout: 60000 });
  if (!(await page.evaluate(() => document.querySelector('[data-teams-sync-panel]')?.open === true))) await panel.locator('summary').first().click();
  await card(page).getByRole('textbox', { name: 'TEAMS section(s)' }).waitFor({ timeout: 30000 });
  await page.waitForFunction((id) => !/Checking…/.test(document.querySelector(`[data-teams-sync-class="${id}"]`)?.innerText || 'Checking…'), CLASS, { timeout: 20000 });
  await card(page).getByRole('textbox', { name: 'TEAMS section(s)' }).fill(SECTION);
  await card(page).getByRole('button', { name: 'Save sections' }).click();
  await card(page).getByText(`Linked to TEAMS ${SECTION}.`).waitFor({ timeout: 10000 });
  await card(page).locator('[data-teams-sync-outlook]').waitFor({ timeout: 10000 });
  return { context, page, unimplemented, requested };
};
const openOutlook = async (page) => {
  await card(page).locator('[data-teams-sync-outlook] > summary').click();
  await outlook(page).waitFor({ timeout: 30000 });
  await page.waitForFunction((id) => {
    const panel = document.querySelector(`[data-teams-outlook="${id}"]`);
    return panel && (panel.querySelector('[data-teams-outlook-row], [data-teams-outlook-reason], [data-teams-outlook-empty], [role="alert"]'));
  }, CLASS, { timeout: 30000 });
};
const viewAs = async (page, studentId) => {
  await outlook(page).locator(`[data-teams-outlook-view="${studentId}"]`).click();
  await outlook(page).locator(`[data-teams-outlook-student="${studentId}"]`).waitFor({ timeout: 30000 });
  await outlook(page).locator('[data-teams-grade], [data-teams-outlook-student-none]').first().waitFor({ timeout: 30000 });
};
const rowsOnScreen = (page) => outlook(page).locator('[data-teams-outlook-row]').evaluateAll((rows) => rows.map((row) => {
  const cell = (name) => row.querySelector(`[data-teams-outlook-${name}]`)?.textContent.trim();
  return [row.querySelector('.tw-outlook__name').textContent.trim(), cell('average'), cell('projected'), cell('best'), cell('missing'), cell('steps')];
}));
const stepsToOnScreen = (page) => outlook(page).locator('[data-teams-outlook-steps-to]').allInnerTexts();
const outlookCalls = (page) => page.evaluate(() => window.__mmTeamsOutlookCalls || []);
const allCalls = (page) => page.evaluate(() => (window.__mmHarness?.calls || []).map((call) => call.name));
const store = (page) => page.evaluate(() => localStorage.getItem('mm-teacher-workflow-harness-db-v1'));
const noSidewaysScroll = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
const shot = async (page, name, options = {}) => {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  // (A plain screenshot of more than the viewport takes touch away from a phone context.)
  await screenshotKeepingTouch(page, { path: path.join(SHOTS, `${name}.png`), ...options });
};
const openWhatIf = async (page) => {
  await outlook(page).locator('[data-teams-what-if]').getByRole('button', { name: /What if I earn/ }).click();
  await outlook(page).locator('[data-teams-what-if-tool]').waitFor({ timeout: 30000 });
};
const whatIfBox = (page, label) => outlook(page).locator('[data-teams-what-if-box]').filter({ has: page.locator('label', { hasText: label }) }).locator('input');

/* ---------------------------------------------------------------- list */
if (wanted('list')) {
  for (const device of [CHROMEBOOK, PHONE]) {
    const { context, page, unimplemented, requested } = await openClass(device);
    const panelCode = () => requested.filter((url) => /TeamsClassOutlook\.jsx/.test(url)).length;
    check(panelCode() === 0 && !(await allCalls(page)).includes('getClassTeamsOutlook'), `${device.name}: before the Outlook is opened its code is not loaded and the server is not asked`);
    await openOutlook(page);
    check(panelCode() > 0, `${device.name}: opening it loads the panel's code`);
    check(same((await outlookCalls(page)).map((call) => call.name), ['getClassTeamsOutlook']), `${device.name}: one call for the class, none per student`, JSON.stringify(await outlookCalls(page)));

    const pressed = await outlook(page).locator('[data-teams-outlook-filter][aria-pressed="true"]').getAttribute('data-teams-outlook-filter');
    check(pressed === 'reach', `${device.name}: it opens on "Can reach 70"`, pressed);
    const chips = (await outlook(page).locator('[data-teams-outlook-filter]').allInnerTexts()).map(flat);
    check(same(chips, [`Can reach 70 ${REACH.length}`, `All ${SERVER.rows.length}`]), `${device.name}: each filter says how many`, chips.join(' | '));
    check(same(await rowsOnScreen(page), EXPECTED.slice(0, REACH.length)), `${device.name}: the students who can reach 70, closest first, with the server's numbers`, JSON.stringify(await rowsOnScreen(page)));
    check(same((await stepsToOnScreen(page)).map(flat), ['1 step', '2 steps', '3 steps', '4 steps']), `${device.name}: steps to 70, fewest first`, (await stepsToOnScreen(page)).join(' | '));
    const first = flat(await outlook(page).locator('[data-teams-outlook-top]').first().innerText());
    check(first.includes(NAMES.practice) && /up to 12 points/.test(first), `${device.name}: the first step, and what it could add`, first);

    await outlook(page).locator('[data-teams-outlook-filter="all"]').click();
    check(same(await rowsOnScreen(page), EXPECTED), `${device.name}: "All" shows every student, in the server's order`, JSON.stringify(await rowsOnScreen(page)));
    check(same((await stepsToOnScreen(page)).map(flat).slice(4), ['Out of reach', 'No estimate', 'At 70 or above']), `${device.name}: out of reach, no estimate and passing are said plainly`);
    const read = flat(await outlook(page).locator('[data-teams-outlook-read]').innerText());
    check(/^TEAMS was last read 20 hours ago\. This is a reading, not live\.$/.test(read), `${device.name}: it says when TEAMS was last read`, read);
    const text = flat(await outlook(page).innerText());
    check(/Not listed: 1 student whose district ID another student also has .*; 1 student who is in TEAMS but not in this MathMaster class\./.test(text), `${device.name}: the rows left out are counted, with why`);
    check(!/Fay|Kim|150099|150006|Hana/.test(text), `${device.name}: and never named`);
    check(await outlook(page).locator('[data-teams-outlook-view]').count() === SERVER.rows.length, `${device.name}: every row opens "View as student"`);
    check(await noSidewaysScroll(page), `${device.name}: the page does not scroll sideways`);
    const overflow = await outlook(page).evaluate((panel) => panel.scrollWidth > panel.clientWidth + 1);
    check(!overflow, `${device.name}: and the list fits its panel`);
    if (device.isMobile) {
      const small = await outlook(page).locator('[data-teams-outlook-view]').evaluateAll((buttons) => buttons.map((button) => Math.round(button.getBoundingClientRect().height)).filter((height) => height < 44));
      check(!small.length, `${device.name}: "View as student" is at least 44px tall`, small.join(', '));
    }
    // "Check again" asks the server once more.
    await outlook(page).locator('[data-teams-outlook-reload]').click();
    await page.waitForFunction(() => (window.__mmTeamsOutlookCalls || []).length === 2, null, { timeout: 10000 }).catch(() => {});
    check((await outlookCalls(page)).length === 2, `${device.name}: "Check again" asks once more`);
    check(!unimplemented().length, `${device.name}: every callable the screen used exists in the harness`, unimplemented().join(', '));
    await context.close();
  }
}

/* ---------------------------------------------------------------- view */
if (wanted('view')) {
  for (const device of [CHROMEBOOK, PHONE]) {
    const { context, page, unimplemented } = await openClass(device);
    await openOutlook(page);
    const before = await store(page);
    await viewAs(page, 'u-ada');
    const student = outlook(page).locator('[data-teams-outlook-student="u-ada"]');
    const top = flat(await student.innerText());
    check(/Viewing as Ada Lovelace/.test(top) && /You cannot change anything here\./.test(top), `${device.name}: it says whose card this is, and that nothing can be changed`, top.slice(0, 160));
    const focused = flat(await page.evaluate(() => document.activeElement?.textContent || ''));
    check(focused === 'Viewing as Ada Lovelace', `${device.name}: the keyboard lands on whose card it is`, focused);
    check(flat(await student.locator('[data-teams-average]').innerText()) === String(ADA.average), `${device.name}: the student's TEAMS average`, await student.locator('[data-teams-average]').innerText());
    const projected = flat(await student.locator('[data-teams-projected]').innerText());
    check(projected.startsWith(`Projected average: ${ADA.projected.value}.`) && projected.includes(ADA.projected.disclaimer), `${device.name}: the projected average, with the server's own caution`, projected.slice(0, 60));
    const best = flat(await student.locator('[data-teams-best]').innerText());
    check(best.startsWith(`You can still reach ${ADA.possible.best}.`) && /Get to 70: 3 steps/.test(best), `${device.name}: the best still possible and the steps to 70, as the student sees them`, best.slice(0, 90));
    check(await student.locator('[data-teams-step]').count() === 3, `${device.name}: the student's next steps`);
    check(await student.locator('[data-teams-item]').count() > 0, `${device.name}: and every grade`);
    // Read-only: nothing to press that acts for the student.
    check(await student.locator('[data-teams-send-button]').count() === 0 && !/Lock it in(?!”)/.test(flat(await student.locator('[data-teams-grade]').innerText())), `${device.name}: no "Lock it in"`);
    check(await student.locator('[data-teams-step-open]').count() === 0 && await student.locator('[data-teams-action]').count() === 0, `${device.name}: no button that opens the student's work`);
    let calls = await outlookCalls(page);
    check(same(calls.map((call) => [call.name, call.studentId || null]), [['getClassTeamsOutlook', null], ['getStudentTeamsGrades', 'u-ada']]), `${device.name}: one call for the student, named by the row`, JSON.stringify(calls));

    // The what-if: a score for a piece of work, asked of the teacher's read-only callable.
    await openWhatIf(page);
    await whatIfBox(page, NAMES.makeup).fill('95');
    await outlook(page).locator('[data-teams-what-if-ask]').click();
    await outlook(page).locator('[data-teams-what-if-answer] strong').waitFor({ timeout: 30000 });
    calls = await outlookCalls(page);
    const asked = calls.at(-1);
    const move = ADA.moves.find((entry) => entry.label === NAMES.makeup).key;
    check(asked.name === 'getStudentTeamsGrades' && asked.studentId === 'u-ada' && same(asked.whatIf, { classId: CLASS, scores: {}, moves: { [move]: 95 } }), `${device.name}: the what-if is sent for that student, as a score for the work`, JSON.stringify(asked));
    const expected = buildStudentTeamsGradesFixture({ ...SCHOOL, studentId: 'u-ada', whatIf: asked.whatIf }).classes[0].whatIf;
    const answer = flat(await outlook(page).locator('[data-teams-what-if-answer]').innerText());
    check(answer.includes(String(expected.average)) && answer.includes(expected.disclaimer), `${device.name}: and the screen says the server's answer (${expected.average}) with its caution`, answer.slice(0, 80));
    const names = await allCalls(page);
    check(!names.includes('requestMyTeamsSend') && !names.includes('getMyTeamsGrades'), `${device.name}: the student's own callables are never used`);
    check(await store(page) === before, `${device.name}: nothing in the store changed`);
    check(await noSidewaysScroll(page), `${device.name}: the page does not scroll sideways`);

    // Back: the list again, and the keyboard on that student's button.
    await outlook(page).locator('[data-teams-outlook-back]').click();
    await outlook(page).locator('[data-teams-outlook-row]').first().waitFor({ timeout: 10000 });
    const back = await page.evaluate(() => document.activeElement?.getAttribute('data-teams-outlook-view'));
    check(back === 'u-ada', `${device.name}: "Back" returns to the list, on that student's button`, String(back));
    check(!unimplemented().length, `${device.name}: every callable the screen used exists in the harness`, unimplemented().join(', '));
    await context.close();
  }
}

/* ------------------------------------------------------------ withheld */
if (wanted('withheld')) {
  const { context, page } = await openClass(PHONE);
  await openOutlook(page);
  await outlook(page).locator('[data-teams-outlook-filter="all"]').click();
  const row = outlook(page).locator('[data-teams-outlook-row="u-eli"]');
  check(flat(await row.locator('[data-teams-outlook-projected]').innerText()) === 'Not shown' && flat(await row.locator('[data-teams-outlook-steps-to]').innerText()) === 'No estimate', 'a student TEAMS shows no average for: no projected average and no steps in the list');
  await viewAs(page, 'u-eli');
  const student = outlook(page).locator('[data-teams-outlook-student="u-eli"]');
  check(flat(await student.locator('[data-teams-average]').innerText()) === 'No average yet', 'and the student\'s card says "No average yet"');
  check(await student.locator('[data-teams-projected]').count() === 0 && await student.locator('[data-teams-best]').count() === 0 && await student.locator('[data-teams-what-if]').count() === 0, 'with no projected average, no "best" and no what-if');
  await context.close();
}

/* ------------------------------------------------------------- notRead */
if (wanted('notRead')) {
  const unread = await openClass(CHROMEBOOK, { teamsOutlook: '' });
  await openOutlook(unread.page);
  const reason = flat(await outlook(unread.page).locator('[data-teams-outlook-reason]').innerText());
  check(reason === OUTLOOK_NOTHING.NOT_READ, 'a class TEAMS has not been read for says so, in the server\'s sentence', reason);
  check(await outlook(unread.page).locator('[data-teams-outlook-row]').count() === 0 && await outlook(unread.page).locator('[data-teams-outlook-filter]').count() === 0, 'and draws no list');
  await unread.context.close();

  const failed = await openClass(CHROMEBOOK, { teamsOutlook: 'error' });
  await openOutlook(failed.page);
  const alert = flat(await outlook(failed.page).getByRole('alert').innerText());
  check(/^The outlook did not load: .*Try again$/.test(alert), 'a load that fails says so and offers to try again', alert);
  await outlook(failed.page).getByRole('button', { name: 'Try again' }).click();
  await failed.page.waitForFunction(() => (window.__mmTeamsOutlookCalls || []).length === 2, null, { timeout: 10000 }).catch(() => {});
  check((await outlookCalls(failed.page)).length === 2, '"Try again" asks the server again');
  await failed.context.close();
}

/* ------------------------------------------------------------ contrast */
if (wanted('contrast')) {
  for (const device of [CHROMEBOOK, PHONE]) {
    for (const colorScheme of ['light', 'dark']) {
      const { context, page } = await openClass(device, { colorScheme });
      await openOutlook(page);
      await outlook(page).locator('[data-teams-outlook-filter="all"]').click();
      await settleForAudit(page);
      const list = await auditAccessibility(page, { name: 'teams-outlook-list', viewport: `${device.name} ${colorScheme}`, include: [`[data-teams-outlook="${CLASS}"]`] });
      check(!Object.keys(list.counts).length, `${device.name}, ${colorScheme}: axe finds no WCAG A/AA violation in the list`, JSON.stringify(list.counts));
      await viewAs(page, 'u-ada');
      await settleForAudit(page);
      const student = await auditAccessibility(page, { name: 'teams-outlook-student', viewport: `${device.name} ${colorScheme}`, include: [`[data-teams-outlook="${CLASS}"]`] });
      check(!Object.keys(student.counts).length, `${device.name}, ${colorScheme}: nor on a student's card`, JSON.stringify(student.counts));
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
      const { context, page } = await openClass(device, { colorScheme });
      await openOutlook(page);
      await card(page).locator('[data-teams-sync-outlook] > summary').scrollIntoViewIfNeeded();
      await page.evaluate((id) => document.querySelector(`[data-teams-sync-class="${id}"] [data-teams-sync-outlook]`).scrollIntoView({ block: 'start' }), CLASS);
      await page.waitForTimeout(300);
      await shot(page, `${tag}-1-can-reach-70`);
      await outlook(page).locator('[data-teams-outlook-filter="all"]').click();
      await page.waitForTimeout(300);
      await shot(page, `${tag}-2-all-students`);
      await viewAs(page, 'u-ada');
      await page.evaluate((id) => document.querySelector(`[data-teams-outlook="${id}"]`).scrollIntoView({ block: 'start' }), CLASS);
      await page.waitForTimeout(300);
      await shot(page, `${tag}-3-view-as-student`);
      await shot(page, `${tag}-4-view-as-student-full-page`, { fullPage: true });
      await openWhatIf(page);
      await whatIfBox(page, NAMES.makeup).fill('95');
      await outlook(page).locator('[data-teams-what-if-ask]').click();
      await outlook(page).locator('[data-teams-what-if-answer] strong').waitFor({ timeout: 30000 });
      await outlook(page).locator('[data-teams-what-if-answer]').scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
      await shot(page, `${tag}-5-what-if`);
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
console.log('\nAll TEAMS outlook journeys passed.');
