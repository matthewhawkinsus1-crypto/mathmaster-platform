// "My TEAMS grade" on the student's Grades screen, in the REAL App (in-memory
// Firebase). The harness has no Functions, so getMyTeamsGrades is answered
// from the contract's own synthetic fixture (fakeMyTeamsGradesService.js,
// `&teamsGrades=closed`: the class as the live server answers it today, with
// no reopen window): every number on the screen is one "the server" sent,
// and the journeys check the screen adds none.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs
//   node tests/browser/teacherWorkflow/teamsGradeJourneys.mjs
//
// A synthetic student (910002), on a Chromebook (1366×768) and a phone
// (390×844):
//
//   grade     Grades opens on "My TEAMS grade": TEAMS's average, when TEAMS
//             was last read, and the projected average with its disclaimer —
//             above the MathMaster grade. "Hide grade" masks every number.
//   lowering  what is lowering the grade, costliest first, each saying what it
//             costs and leading with the button that fixes it (its make-up);
//             the filters show Missing, Not counted yet and every grade by
//             category; a teacher's code that is not EX is shown as the code;
//             a teacher's assignment nobody has a grade in is "Not graded
//             yet". Nothing scrolls sideways and every control is 44px.
//   reopen    (`&teamsGrades=1`, plan step 6, which the server does not send
//             yet) "Reopened: earn up to 50 until …" and the make-up are told
//             apart, and the rule is said once.
//   fix       one press on a grade's button opens that work in MathMaster;
//             a Recovery make-up that is not open to the student lands on the
//             lesson's result page.
//   whatIf    a score outside the range the server sent is refused and never
//             sent; scores inside it are sent as typed, and the screen says
//             the average the server answered, with its disclaimer.
//   quiet     with no TEAMS answer the screen is as it was; a failed call is
//             one line with Try again; a class with no grades says so; with
//             no TEAMS average ("NG") there is no projected average and no
//             what-if, and the missing work is still listed; with nothing to
//             show, the server's sentence for why.
//   lockIn    "Lock it in" under a grade asks for it to go first in the
//             teacher's next TEAMS sync: one press asks the server once for
//             exactly that class and grade, the grade then reads "Asked
//             <time>" and its button can no longer be pressed, and no grade
//             or average changed. A grade already asked for cannot be asked
//             for again; one that was sent says when; one the teacher has to
//             review has no button and the server's one sentence, word for
//             word. A refusal (`&teamsGrades=refuse`) is the server's own
//             sentence.
//   top       the top of the card: "What if I earn…" right under the projected
//             average (above every grade, and on a Chromebook in the first
//             screen), opening the what-if right there, and only one of it;
//             tapping a grade's name or score opens its work, its button is
//             reached by Tab with a visible focus ring, and "Lock it in" stays
//             its own button; "1 grade can be locked in." with "Show it",
//             which shows that grade and puts the keyboard on its "Lock it in".
//   contrast  axe finds no WCAG 2.1 A/AA violation in the section, light or dark.
//
// ONLY=grade,whatIf runs some. TEAMS_GRADE_SHOTS=<folder> also saves
// screenshots (light and dark, 390×844 and 1440×900). Exit code 1 on failure.

import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { newSchoolContext } from './schoolClock.mjs';
import { auditAccessibility, settleForAudit } from '../accessibilityAudit.mjs';
import { screenshotKeepingTouch } from '../support/touchEmulation.mjs';
// The server's own sentences: the screen must show them word for word.
import { NOTHING_TO_SHOW, PROJECTED_DISCLAIMER, SEND_REASONS, WHAT_IF_DISCLAIMER } from '../../../functions/shared/myTeamsGrades.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');

const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
const SHOTS = process.env.TEAMS_GRADE_SHOTS || '';
const STUDENT = '910002';
const CHROMEBOOK = { name: 'Chromebook 1366×768', viewport: { width: 1366, height: 768 } };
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

/** Signs the student in on a fresh school and opens Grades. `teamsGrades` picks the answer. */
const openGrades = async (device, { teamsGrades = 'closed', colorScheme = 'light' } = {}) => {
  const context = await newSchoolContext(browser, { viewport: device.viewport, isMobile: device.isMobile, hasTouch: device.hasTouch, colorScheme });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${device.name}: page error ${error.message}`));
  const search = new URLSearchParams({ reset: '1', as: 'student', studentId: STUDENT, questions: 'real', ...(teamsGrades ? { teamsGrades } : {}) });
  await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?${search}`, { timeout: 180000 });
  await page.getByText('Log Out').first().waitFor({ timeout: 180000 });
  await page.getByRole('link', { name: 'Grades' }).first().click();
  await page.getByRole('heading', { name: 'My Grades' }).waitFor({ timeout: 60000 });
  if (teamsGrades && teamsGrades !== 'error' && teamsGrades !== 'none') await page.locator('[data-teams-grade]').waitFor({ timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(500);
  return { context, page };
};
const section = (page) => page.locator('[data-teams-grade]');
const item = (page, key) => page.locator(`[data-teams-item="${key}"]`);
const keys = (page) => page.locator('[data-teams-item]').evaluateAll((items) => items.map((entry) => entry.dataset.teamsItem));
const calls = (page) => page.evaluate(() => (window.__mmTeamsGradesCalls || []).filter((call) => call.kind === 'whatIf'));
const smallControls = (locator) => locator.locator('button, select, input').evaluateAll((controls) => controls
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
const LOWERING = ['col-test-1', 'col-daily-4', 'col-daily-6', 'col-daily-5', 'col-daily-2'];

/* --------------------------------------------------------------- grade */
if (wanted('grade')) {
  for (const device of [CHROMEBOOK, PHONE]) {
    const { context, page } = await openGrades(device);
    const words = flat(await section(page).innerText());
    check(/^ALGEBRA II — PERIOD 3 — MARKING PERIOD 3 My TEAMS grade 68 /i.test(words), `${device.name}: Grades opens on My TEAMS grade, with TEAMS's average`, words.slice(0, 90));
    check(/This is your average in TEAMS\. It is the grade on your report card\. Last checked \w{3}, \w{3} \d{1,2}, \d{1,2}:\d\d/.test(words), `${device.name}: it says what the number is and when it was last checked`);
    check(words.includes(`Projected average: 61. ${PROJECTED_DISCLAIMER}`), `${device.name}: the projection carries the server's disclaimer, word for word`);
    const order = await page.evaluate(() => {
      const teams = document.querySelector('[data-teams-grade]')?.getBoundingClientRect().top;
      const mathMaster = [...document.querySelectorAll('section[aria-label="Current marking period grade"]')][0]?.getBoundingClientRect().top;
      return { teams, mathMaster };
    });
    check(order.teams < order.mathMaster, `${device.name}: above the MathMaster grade`, JSON.stringify(order));
    check(await noSidewaysScroll(page), `${device.name}: nothing scrolls sideways`);
    const small = await smallControls(section(page));
    check(!small.length, `${device.name}: every control in the section is at least 44px tall`, small.join(', '));
    await page.getByRole('button', { name: 'Hide grade' }).click();
    await page.waitForTimeout(300);
    const hidden = flat(await section(page).innerText());
    check(!/\b(68|61|42|55|60)\b/.test(hidden) && !/about \d+ points?/.test(hidden) && !/Projected/.test(hidden), `${device.name}: Hide grade masks every TEAMS number`, hidden.slice(0, 140));
    check(/Unit 3 Test: Linear Functions/.test(hidden) && /Retest/.test(hidden), `${device.name}: and leaves the names and the way to fix them`);
    await context.close();
  }
}

/* ------------------------------------------------------------ lowering */
if (wanted('lowering')) {
  for (const device of [CHROMEBOOK, PHONE]) {
    const { context, page } = await openGrades(device);
    check(await page.locator('[data-teams-filter="lowering"]').getAttribute('aria-pressed') === 'true', `${device.name}: the screen opens on what is lowering the grade`);
    check(JSON.stringify(await keys(page)) === JSON.stringify(LOWERING), `${device.name}: costliest first, in the server's order`, (await keys(page)).join(' '));
    const impacts = await page.locator('[data-teams-impact]').allInnerTexts();
    check(impacts[0] === 'Lowering your grade by about 6 points.' && impacts.length === 5, `${device.name}: each says what it is costing`, impacts.join(' | '));
    const test42 = flat(await item(page, 'col-test-1').innerText());
    check(/42/.test(test42) && /You can raise this grade: Retest\./.test(test42), `${device.name}: a 42 names its make-up`, test42);
    check(JSON.stringify(await item(page, 'col-test-1').locator('[data-teams-action]').allInnerTexts()) === JSON.stringify(['Retest', 'Open this work']), `${device.name}: and leads with the make-up`);
    const sixty = flat(await item(page, 'col-daily-2').innerText());
    check(/You can raise this grade: Exit ticket Recovery\./.test(sixty) && !/DOL/.test(sixty), `${device.name}: a 60 is raised by its make-up, named in a student's words`, sixty);
    check(JSON.stringify(await item(page, 'col-daily-4').locator('[data-teams-action]').allInnerTexts()) === JSON.stringify(['Open this work']), `${device.name}: missing work has the one button that opens it`);
    check(!/[Rr]eopened|How to raise a grade/.test(flat(await section(page).innerText())), `${device.name}: nothing says "reopened" while the server sends no reopen`);
    const missing = flat(await item(page, 'col-daily-4').innerText());
    check(/Missing/.test(missing) && !/\b0\b(?! in)/.test(missing.replace('counts as 0 in your projected average', '')), `${device.name}: missing work says Missing and shows no invented score`, missing);
    const paper = item(page, 'col-daily-6');
    check(!(await paper.locator('button').count()) && /Ask your teacher how to make it up/.test(await paper.innerText()), `${device.name}: a grade with nothing to open says who can help, with no dead button`);
    await shot(page, device === PHONE ? 'lowering-phone' : 'lowering-chromebook');

    await page.locator('[data-teams-filter="missing"]').click();
    await page.waitForTimeout(200);
    check(JSON.stringify(await keys(page)) === JSON.stringify(['col-daily-4', 'col-daily-6']), `${device.name}: Missing shows the two missing grades`, (await keys(page)).join(' '));
    await page.locator('[data-teams-filter="notCounted"]').click();
    await page.waitForTimeout(200);
    const notCounted = flat(await section(page).innerText());
    check(/Turned in, not in TEAMS yet/.test(notCounted) && /Not counted yet/.test(notCounted) && /Not graded yet/.test(notCounted) && (await keys(page)).length === 3, `${device.name}: Not counted yet shows what is not in the average, and why`);
    const ungraded = flat(await item(page, 'col-daily-12').innerText());
    check(/Not graded yet/.test(ungraded) && !/Missing/.test(ungraded), `${device.name}: a teacher's assignment nobody has a grade in is "Not graded yet", not missing`, ungraded);
    await page.locator('[data-teams-filter="all"]').click();
    await page.waitForTimeout(200);
    const groups = await page.locator('[data-teams-group]').evaluateAll((list) => list.map((group) => `${group.querySelector('h3')?.textContent}:${group.querySelectorAll('[data-teams-item]').length}`));
    check(JSON.stringify(groups) === JSON.stringify(['Daily work:12', 'Tests:2']), `${device.name}: All grades lists every grade by category`, groups.join(' '));
    const excused = flat(await item(page, 'col-daily-9').innerText());
    check(/EX/.test(excused) && /Excused/.test(excused), `${device.name}: EX is shown as the teacher typed it, and is "Excused"`, excused);
    const code = flat(await item(page, 'col-daily-11').innerText());
    check(/INC/.test(code) && !/Excused/.test(code) && /Ask your teacher what it means/.test(code), `${device.name}: another code is shown as the code, never "Excused"`, code);
    check(await noSidewaysScroll(page), `${device.name}: nothing scrolls sideways with every grade listed`);
    const small = await smallControls(section(page));
    check(!small.length, `${device.name}: every control is at least 44px tall`, small.join(', '));
    await context.close();
  }
}

/* -------------------------------------------------------------- reopen */
if (wanted('reopen')) {
  // Plan step 6 (not built: the server sends no reopen yet). When it does:
  const device = PHONE;
  const { context, page } = await openGrades(device, { teamsGrades: '1' });
  const test42 = flat(await item(page, 'col-test-1').innerText());
  check(/Reopened: earn up to 50 until \w{3}, \w{3} \d{1,2}\. Or use the make-up: Retest\./.test(test42), `${device.name}: a reopened 42 says it can earn up to 50, until when, and names its make-up`, test42);
  check(JSON.stringify(await item(page, 'col-test-1').locator('[data-teams-action]').allInnerTexts()) === JSON.stringify(['Retest', 'Open the reopened work']), `${device.name}: and leads with the make-up`);
  check(JSON.stringify(await item(page, 'col-daily-4').locator('[data-teams-action]').allInnerTexts()) === JSON.stringify(['Open the reopened work']), `${device.name}: missing work that is reopened has the one button that opens it`);
  check(!/[Rr]eopened/.test(flat(await item(page, 'col-daily-2').innerText())), `${device.name}: a grade the server did not reopen says nothing of it`);
  const rule = flat(await page.locator('[data-teams-raise-rule]').innerText());
  check(/^How to raise a grade Reopened work: You can earn up to 50 on reopened work\. Your higher grade counts, so trying again cannot lower it\. Make-up: use the button next to the grade\.$/.test(rule), `${device.name}: the rule is said once`, rule);
  check(await noSidewaysScroll(page), `${device.name}: nothing scrolls sideways`);
  await context.close();
}

/* ----------------------------------------------------------------- fix */
if (wanted('fix')) {
  for (const device of [CHROMEBOOK, PHONE]) {
    {
      // (The reopen fixture: its two lessons are open, so the work can be done.)
      const { context, page } = await openGrades(device, { teamsGrades: '1' });
      // The missing Practice: its lesson is open again, and one press is in it.
      await item(page, 'col-daily-4').getByRole('button', { name: 'Open the reopened work', exact: true }).click();
      await page.locator('.mathmaster-question-stage').first().waitFor({ timeout: 60000 }).catch(() => {});
      check(await page.locator('.mathmaster-question-stage').count() === 1, `${device.name}: one press on a grade opens its work in MathMaster`);
      const where = await page.evaluate(() => [...document.querySelectorAll('select[aria-label="Choose a question"]')].find((select) => select.selectedOptions.length)?.selectedOptions[0]?.textContent || '');
      check(/^Practice Q/.test(where), `${device.name}: on the Practice the grade is missing for`, where);
      check(/^Back to Grades$/.test(await page.locator('.mathmaster-unified-nav-back').getAttribute('aria-label') || ''), `${device.name}: and Back returns to Grades`);
      await context.close();
    }
    {
      const { context, page } = await openGrades(device);
      // Its Recovery is not open to this student now: the result page says what stands.
      await item(page, 'col-daily-2').getByRole('button', { name: 'Exit ticket Recovery', exact: true }).click();
      await page.getByRole('heading', { name: /Linear Functions — Review/ }).first().waitFor({ timeout: 60000 }).catch(() => {});
      const body = flat(await page.locator('body').innerText());
      check(/Linear Functions — Review/.test(body) && !(await page.locator('.mathmaster-question-stage').count()), `${device.name}: a make-up Recovery that is not open lands on the lesson's result page`, body.slice(0, 120));
      await context.close();
    }
  }
}

/* -------------------------------------------------------------- whatIf */
if (wanted('whatIf')) {
  for (const device of [CHROMEBOOK, PHONE]) {
    const { context, page } = await openGrades(device);
    const whatIf = page.locator('[data-teams-what-if]');
    await whatIf.getByRole('button', { name: /What if I earn/ }).click();
    await page.waitForTimeout(300);
    const test = whatIf.getByLabel('Unit 3 Test: Linear Functions');
    const practice = whatIf.getByLabel('2. Exit ticket: Two-step equations');
    check(/You can type 42 to 70\./.test(await whatIf.locator('[data-teams-what-if-item="col-test-1"]').innerText()), `${device.name}: each box says the range still possible`);
    check(await whatIf.getByRole('button', { name: 'See my average' }).isDisabled(), `${device.name}: nothing to ask until a score is typed`);

    // Above what is still possible: refused, and never sent.
    await test.fill('100');
    await practice.fill('90');
    check(!(await whatIf.getByLabel('4. Practice: Slope from two points').count()), `${device.name}: no box for a grade the server gave no range for`);
    await whatIf.getByRole('button', { name: 'See my average' }).click();
    await page.waitForTimeout(400);
    check(/Type a number from 42 to 70\./.test(await whatIf.locator('[role="alert"]').first().innerText().catch(() => '')), `${device.name}: a score above what is possible is refused, with the range`);
    check(await test.getAttribute('aria-invalid') === 'true', `${device.name}: and its box is marked`);
    check((await calls(page)).length === 0, `${device.name}: nothing was sent`, JSON.stringify(await calls(page)));
    await shot(page, device === PHONE ? 'what-if-refused-phone' : 'what-if-refused-chromebook');

    // Inside the range: sent as typed, and the server's answer is what is said.
    await test.fill('70');
    await whatIf.getByRole('button', { name: 'See my average' }).click();
    await whatIf.getByText('With those scores, your average would be 74.').waitFor({ timeout: 10000 }).catch(() => {});
    const answer = flat(await whatIf.locator('[data-teams-what-if-answer]').innerText());
    check(answer === `With those scores, your average would be 74. ${WHAT_IF_DISCLAIMER}`, `${device.name}: the screen says the average the server answered, with the server's disclaimer word for word`, answer);
    const sent = await calls(page);
    check(sent.length === 1 && JSON.stringify(sent[0].scores) === JSON.stringify({ 'col-test-1': 70, 'col-daily-2': 90 }), `${device.name}: exactly the typed scores were sent, once`, JSON.stringify(sent));
    check(/My TEAMS grade 68 /.test(flat(await section(page).innerText())), `${device.name}: TEAMS's own average is unchanged on the screen`);
    await shot(page, device === PHONE ? 'what-if-answer-phone' : 'what-if-answer-chromebook');

    // A different question gets the server's different answer.
    await practice.fill('');
    await whatIf.getByRole('button', { name: 'See my average' }).click();
    await whatIf.getByText('With those scores, your average would be 70.').waitFor({ timeout: 10000 }).catch(() => {});
    check(/would be 70\./.test(await whatIf.locator('[data-teams-what-if-answer]').innerText()), `${device.name}: asking again shows the new answer`);
    await whatIf.getByRole('button', { name: 'Clear' }).click();
    await page.waitForTimeout(200);
    check(flat(await whatIf.locator('[data-teams-what-if-answer]').innerText()) === '' && await test.inputValue() === '', `${device.name}: Clear empties the boxes and the answer`);
    check(await noSidewaysScroll(page), `${device.name}: nothing scrolls sideways`);
    const small = await smallControls(whatIf);
    check(!small.length, `${device.name}: every what-if control is at least 44px tall`, small.join(', '));
    await context.close();
  }
}

/* -------------------------------------------------------------- lockIn */
if (wanted('lockIn')) {
  const sends = (page) => page.evaluate(() => (window.__mmTeamsGradesCalls || []).filter((call) => call.kind === 'send'));
  const sendOf = (page, key) => item(page, key).locator('[data-teams-send]');
  const lockIn = (page, key) => sendOf(page, key).locator('[data-teams-send-button]');
  const showAll = async (page) => {
    await page.locator('[data-teams-filter="all"]').click();
    await page.waitForTimeout(300);
  };
  for (const device of [CHROMEBOOK, PHONE]) {
    {
      const { context, page } = await openGrades(device);
      await showAll(page);
      const average = flat(await section(page).locator('[data-teams-average]').first().innerText().catch(() => ''));
      // Turned in, not in TEAMS yet: there is something to ask for.
      const turnedIn = lockIn(page, 'col-daily-7');
      check(await turnedIn.count() === 1 && flat(await turnedIn.innerText()) === 'Lock it in' && await turnedIn.getAttribute('aria-disabled') === null, `${device.name}: work turned in and not in TEAMS yet has "Lock it in"`);
      check(await turnedIn.getAttribute('aria-label') === 'Lock it in: 7. Practice: Zeros and intercepts', `${device.name}: named for the grade it sends`, await turnedIn.getAttribute('aria-label'));
      check(/Asks your teacher to send this grade to TEAMS next\. It does not change your grade\./.test(flat(await sendOf(page, 'col-daily-7').innerText())), `${device.name}: and says what it does, and that it changes no grade`);
      const box = await turnedIn.boundingBox();
      check(box.height >= 44 && box.width >= 44, `${device.name}: a 44px target`, `${Math.round(box.width)}×${Math.round(box.height)}`);

      await turnedIn.focus();
      await page.keyboard.press('Enter');
      await page.locator('[data-teams-item="col-daily-7"] [data-teams-send="requested"]').waitFor({ timeout: 10000 }).catch(() => {});
      const said = flat(await sendOf(page, 'col-daily-7').locator('[data-teams-send-status]').innerText());
      check(/^Asked \d{1,2}:\d{2} [AP]M$/.test(said), `${device.name}: one press, and the grade says "Asked <time>"`, said);
      check(JSON.stringify(await sends(page)) === JSON.stringify([{ kind: 'send', classId: 'c-alg2-p3', key: 'col-daily-7' }]), `${device.name}: the server was asked once, for exactly that class and grade`, JSON.stringify(await sends(page)));
      check(await turnedIn.getAttribute('aria-disabled') === 'true' && await page.evaluate(() => document.activeElement?.hasAttribute('data-teams-send-button')), `${device.name}: its button can no longer be pressed, and the keyboard kept its place`);
      await page.keyboard.press('Enter');
      await turnedIn.click({ force: true });
      await page.waitForTimeout(400);
      check((await sends(page)).length === 1, `${device.name}: pressing it again asks for nothing`);
      check(flat(await section(page).locator('[data-teams-average]').first().innerText().catch(() => '')) === average && /Turned in, not in TEAMS yet/.test(flat(await item(page, 'col-daily-7').innerText())), `${device.name}: no grade and no average changed`);
      check(flat(await sendOf(page, 'col-daily-7').locator('[data-teams-send-problem]').innerText()) === '', `${device.name}: and nothing is said to have gone wrong`);

      // Asked for before this visit: it says when, and cannot be pressed.
      const earlier = flat(await sendOf(page, 'col-daily-3').locator('[data-teams-send-status]').innerText());
      check(/^Asked \d{1,2}:\d{2} [AP]M$/.test(earlier) && await lockIn(page, 'col-daily-3').getAttribute('aria-disabled') === 'true', `${device.name}: a grade asked for earlier says when and cannot be asked for again`, earlier);
      await lockIn(page, 'col-daily-3').click({ force: true });
      await page.waitForTimeout(300);
      check((await sends(page)).length === 1, `${device.name}: pressing that one asks for nothing either`);
      // Sent: when, and no button.
      const sent = flat(await sendOf(page, 'col-daily-1').innerText());
      check(/^Sent to TEAMS \w{3}, \w{3} \d{1,2}, \d{1,2}:\d{2} [AP]M$/.test(sent) && await lockIn(page, 'col-daily-1').count() === 0, `${device.name}: a grade already sent says when, with no button`, sent);
      // The teacher has to review it: the server's one sentence, and no button.
      const cannot = flat(await sendOf(page, 'col-daily-10').innerText());
      check(cannot === SEND_REASONS.NEEDS_REVIEW && cannot === 'Your teacher needs to review this grade.' && await lockIn(page, 'col-daily-10').count() === 0, `${device.name}: a grade the teacher has to review says only that, with no button`, cannot);
      // Nothing to send and nothing to say: nothing is drawn.
      check(await sendOf(page, 'col-daily-2').count() === 0, `${device.name}: a grade with nothing to send says nothing about it`);
      check(await page.locator('[data-teams-send-button]').count() === 2, `${device.name}: two buttons in all: the one to ask for and the one asked for`);
      check(await noSidewaysScroll(page), `${device.name}: nothing scrolls sideways`);
      await shot(page, `journey-${device === PHONE ? 'phone' : 'chromebook'}-lock-it-in`, { fullPage: true });

      // Read again ("Check again"): the server still says it is requested.
      await section(page).getByRole('button', { name: 'Check again' }).click();
      await page.waitForTimeout(800);
      await showAll(page);
      check(await sendOf(page, 'col-daily-7').getAttribute('data-teams-send') === 'requested', `${device.name}: read again, it is still requested`);
      await context.close();
    }
    {
      // The server refuses: its own sentence, and the grade as it was.
      const { context, page } = await openGrades(device, { teamsGrades: 'refuse' });
      await showAll(page);
      await lockIn(page, 'col-daily-7').click();
      const problem = sendOf(page, 'col-daily-7').locator('[data-teams-send-problem]');
      await page.waitForFunction(() => document.querySelector('[data-teams-item="col-daily-7"] [data-teams-send-problem]')?.textContent, null, { timeout: 10000 }).catch(() => {});
      check(flat(await problem.innerText()) === SEND_REASONS.NOTHING_TO_SEND && await problem.getAttribute('role') === 'alert', `${device.name}: a refusal is the server's own sentence, announced`, flat(await problem.innerText()));
      check(await sendOf(page, 'col-daily-7').getAttribute('data-teams-send') === 'none' && await lockIn(page, 'col-daily-7').getAttribute('aria-disabled') === null, `${device.name}: and the grade is as it was, to ask again later`);
      await context.close();
    }
  }
}

/* --------------------------------------------------------------- quiet */
if (wanted('quiet')) {
  const device = PHONE;
  {
    const { context, page } = await openGrades(device, { teamsGrades: '' });
    await page.waitForTimeout(800);
    check(!(await section(page).count()) && !/TEAMS/.test(await page.locator('body').innerText()), `${device.name}: with no TEAMS answer the screen says nothing of TEAMS`);
    check(/Current MathMaster grade/.test(await page.locator('body').innerText()), `${device.name}: and the MathMaster grade is where it was`);
    await context.close();
  }
  {
    const { context, page } = await openGrades(device, { teamsGrades: 'error' });
    const line = page.locator('[data-teams-grade-error]');
    await line.waitFor({ timeout: 20000 }).catch(() => {});
    check(/Your TEAMS grade did not load\. Your MathMaster grades are below\./.test(await line.innerText().catch(() => '')), `${device.name}: a failed call is one quiet line`);
    check(await line.getByRole('button', { name: 'Try again' }).isVisible().catch(() => false), `${device.name}: with a way to ask again`);
    await context.close();
  }
  {
    const { context, page } = await openGrades(device, { teamsGrades: 'empty' });
    const words = flat(await section(page).innerText());
    check(/My TEAMS grade No average yet/.test(words) && /No grades in TEAMS for this class yet\./.test(words), `${device.name}: a class with nothing graded says so, never 0`, words.slice(0, 120));
    check(!/Projected|What if|How to raise/.test(words), `${device.name}: and offers no projection, what-if or rule`);
    await context.close();
  }
  {
    // No TEAMS grades at all ("NG"): no projected average and no what-if; the
    // missing work is still listed.
    const { context, page } = await openGrades(device, { teamsGrades: 'ng' });
    const words = flat(await section(page).innerText());
    check(/My TEAMS grade No average yet TEAMS has no average for you yet\./.test(words), `${device.name}: no TEAMS average is said in words, never 0`, words.slice(0, 120));
    check(!/[Pp]rojected|What if/.test(words) && !(await page.locator('[data-teams-what-if]').count()), `${device.name}: and there is no projected average and no what-if`);
    await page.locator('[data-teams-filter="missing"]').click();
    await page.waitForTimeout(200);
    check(JSON.stringify(await keys(page)) === JSON.stringify(['col-daily-4', 'col-daily-6']), `${device.name}: the missing work is still listed`, (await keys(page)).join(' '));
    await shot(page, 'journey-phone-no-average', { fullPage: true });
    await context.close();
  }
  {
    // Nothing to show: the server's sentence for why, and nothing else of the card.
    const { context, page } = await openGrades(device, { teamsGrades: 'none' });
    const none = page.locator('[data-teams-grade-none]');
    await none.waitFor({ timeout: 20000 }).catch(() => {});
    check(flat(await none.innerText().catch(() => '')) === `My TEAMS grade ${NOTHING_TO_SHOW.NOT_LINKED}`, `${device.name}: with nothing to show, the server's sentence says why`, flat(await none.innerText().catch(() => '')));
    check(!(await section(page).count()) && /Current MathMaster grade/.test(await page.locator('body').innerText()), `${device.name}: and the MathMaster grade is where it was`);
    await shot(page, 'journey-phone-nothing-to-show');
    await context.close();
  }
}

/* ----------------------------------------------------------------- top */
// The focus ring of whatever has the keyboard: [outline style, width in px].
const focusRing = (page) => page.evaluate(() => {
  const active = document.activeElement;
  const style = active ? getComputedStyle(active) : null;
  return { open: active?.getAttribute('data-teams-open') || null, send: active?.hasAttribute('data-teams-send-button') || false, item: active?.closest('[data-teams-item]')?.dataset.teamsItem || null, outline: style ? [style.outlineStyle, parseFloat(style.outlineWidth)] : null, visible: active?.matches(':focus-visible') || false };
});
if (wanted('top')) {
  for (const device of [CHROMEBOOK, PHONE]) {
    const { context, page } = await openGrades(device);
    const top = async (selector) => (await page.locator(selector).first().boundingBox())?.y ?? Infinity;
    const whatIfButton = page.locator('[data-teams-what-if-open]');
    check(await page.locator('[data-teams-what-if]').count() === 1, `${device.name}: one what-if on the card`);
    check(flat(await whatIfButton.innerText()).startsWith('What if I earn… See what your average could be.'), `${device.name}: a clearly labelled "What if I earn…" button`, flat(await whatIfButton.innerText()));
    const [projected, whatIf, filters, firstGrade] = [await top('[data-teams-projected]'), await top('[data-teams-what-if-open]'), await top('[data-teams-filter]'), await top('[data-teams-item]')];
    check(projected < whatIf && whatIf < filters && whatIf < firstGrade, `${device.name}: under the projected average, above the filters and every grade`, JSON.stringify({ projected, whatIf, filters, firstGrade }));
    const box = await whatIfButton.boundingBox();
    if (device === CHROMEBOOK) check(box.y + box.height <= device.viewport.height, `${device.name}: on the first screen, with no scrolling`, `bottom at ${Math.round(box.y + box.height)}px`);
    else console.log(`     (${device.name}: the what-if button's bottom is at ${Math.round(box.y + box.height)}px of ${device.viewport.height})`);
    await whatIfButton.click();
    await page.locator('[data-teams-what-if-item]').first().waitFor({ timeout: 20000 });
    const opened = await top('[data-teams-what-if-item]');
    check(opened > whatIf && opened < await top('[data-teams-filter]'), `${device.name}: it opens right there, under its button`);
    check(await whatIfButton.getAttribute('aria-expanded') === 'true', `${device.name}: and says it is open`);
    await whatIfButton.click();

    // The lock-in line: under the what-if, and "Show it" goes to the grade.
    const line = page.locator('[data-teams-lock-in-line]');
    check(flat(await line.innerText()) === '1 grade can be locked in. Locking in asks your teacher to send it to TEAMS next. It does not change your grade. Show it', `${device.name}: "1 grade can be locked in." near the top`, flat(await line.innerText()));
    check(await top('[data-teams-lock-in-line]') > whatIf && await top('[data-teams-lock-in-line]') < await top('[data-teams-filter]'), `${device.name}: under the what-if, above the grades`);
    await line.getByRole('button', { name: 'Show it' }).click();
    await page.waitForTimeout(400);
    check(await page.locator('[data-teams-filter="lockIn"]').getAttribute('aria-pressed') === 'true' && JSON.stringify(await keys(page)) === JSON.stringify(['col-daily-7']), `${device.name}: Show it lists the grade that can be locked in`, (await keys(page)).join(' '));
    const shown = await focusRing(page);
    check(shown.send && shown.item === 'col-daily-7', `${device.name}: and the keyboard is on its "Lock it in"`, JSON.stringify(shown));
    const lockBox = await item(page, 'col-daily-7').locator('[data-teams-send-button]').boundingBox();
    check(lockBox && lockBox.y >= 0 && lockBox.y + lockBox.height <= device.viewport.height, `${device.name}: on the screen`, JSON.stringify(lockBox));
    await shot(page, `top-lock-in-shown-${device === PHONE ? 'phone' : 'chromebook'}`);
    // Locking it in from there: the grade stays in the list, says "Asked …",
    // and the keyboard stays on its button (now one that cannot be pressed).
    await page.keyboard.press('Enter');
    await item(page, 'col-daily-7').locator('[data-teams-send="requested"]').waitFor({ timeout: 10000 }).catch(() => {});
    await page.waitForTimeout(300);
    const after = await focusRing(page);
    check(JSON.stringify(await keys(page)) === JSON.stringify(['col-daily-7']) && await page.locator('[data-teams-filter="lockIn"]').getAttribute('aria-pressed') === 'true', `${device.name}: locked in from the list, the grade stays in it`, (await keys(page)).join(' '));
    check(/^Asked \d{1,2}:\d\d/.test(flat(await item(page, 'col-daily-7').locator('[data-teams-send-status]').innerText())), `${device.name}: and says it was asked for`);
    check(after.send && after.item === 'col-daily-7' && await item(page, 'col-daily-7').locator('[data-teams-send-button]').getAttribute('aria-disabled') === 'true', `${device.name}: and the keyboard stays on its button`, JSON.stringify(after));
    check(!(await page.locator('[data-teams-lock-in-line]').count()), `${device.name}: with none left, the lock-in line at the top is gone`);

    // Tap a grade: one button over its name and score; Tab reaches it with a ring.
    await page.locator('[data-teams-filter="lowering"]').click();
    await page.waitForTimeout(200);
    const row = item(page, 'col-daily-2');
    const rowButton = row.locator('[data-teams-open]');
    check(await rowButton.getAttribute('aria-label') === 'Exit ticket Recovery: 2. Exit ticket: Two-step equations, 60 out of 100', `${device.name}: the grade's button is named for what it opens`, await rowButton.getAttribute('aria-label'));
    const rowBox = await rowButton.boundingBox();
    check(rowBox.height >= 44, `${device.name}: and is at least 44px tall`, `${Math.round(rowBox.height)}px`);
    check(JSON.stringify(await row.locator('[data-teams-action]').allInnerTexts()) === JSON.stringify(['Exit ticket Recovery', 'Open this work']), `${device.name}: the buttons under it stay`);
    check(await rowButton.locator('button, a, input, select').count() === 0, `${device.name}: nothing to press inside it`);
    check(!(await item(page, 'col-daily-6').locator('[data-teams-open]').count()), `${device.name}: a grade with nothing to open stays text`);
    await page.locator('[data-teams-filter="lowering"]').focus();
    let ring = null;
    for (let presses = 0; presses < 30; presses += 1) {
      await page.keyboard.press('Tab');
      ring = await focusRing(page);
      if (ring.item === 'col-daily-2') break;
    }
    check(ring.open === 'makeup' && ring.visible && ring.outline[0] !== 'none' && ring.outline[1] >= 2, `${device.name}: Tab reaches the grade's button, with a visible focus ring`, JSON.stringify(ring));
    await rowButton.scrollIntoViewIfNeeded();
    await shot(page, `top-row-focus-${device === PHONE ? 'phone' : 'chromebook'}`);
    // A press on the score: its make-up (a Recovery not open now: the result page).
    const score = row.locator('[data-teams-score]');
    if (device === PHONE) await score.tap(); else await score.click();
    await page.getByRole('heading', { name: /Linear Functions — Review/ }).first().waitFor({ timeout: 60000 }).catch(() => {});
    check(/Linear Functions — Review/.test(flat(await page.locator('body').innerText())), `${device.name}: tapping the score opens what the first button opens`);
    await context.close();
  }
  {
    // "Hide grade": the row's button keeps no number in its name.
    const { context, page } = await openGrades(PHONE);
    await page.getByRole('button', { name: 'Hide grade' }).click();
    await page.waitForTimeout(300);
    const names = await page.locator('[data-teams-open]').evaluateAll((list) => list.map((button) => button.getAttribute('aria-label')));
    check(names.length > 0 && names.every((name) => !/\d+ out of/.test(name)), `${PHONE.name}: with Hide grade, no score in a grade's button`, names.join(' | '));
    await context.close();
  }
}

/* ------------------------------------------------------------ contrast */
if (wanted('contrast')) {
  for (const device of [CHROMEBOOK, PHONE]) {
    for (const colorScheme of ['light', 'dark']) {
      const { context, page } = await openGrades(device, { colorScheme });
      await page.locator('[data-teams-what-if]').getByRole('button', { name: /What if I earn/ }).click();
      await page.locator('[data-teams-filter="all"]').click();
      await settleForAudit(page);
      const result = await auditAccessibility(page, { name: 'my-teams-grade', viewport: `${device.name} ${colorScheme}`, include: ['[data-teams-grade]'] });
      check(!Object.keys(result.counts).length, `${device.name}, ${colorScheme}: axe finds no WCAG A/AA violation in My TEAMS grade`, JSON.stringify(result.counts));
      await context.close();
    }
  }
}

/* --------------------------------------------------------- screenshots */
if (SHOTS) {
  // The PR's pictures: 390×844 and 1440×900, light and dark.
  const SIZES = [
    { id: '390x844', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
    { id: '1440x900', viewport: { width: 1440, height: 900 } },
  ];
  for (const size of SIZES) {
    for (const colorScheme of ['light', 'dark']) {
      const device = { name: size.id, ...size };
      const tag = `${size.id}-${colorScheme}`;
      const { context, page } = await openGrades(device, { colorScheme });
      await shot(page, `${tag}-1-my-teams-grade`);
      // The top of the card: the what-if open right under the projected average.
      await page.locator('[data-teams-what-if-open]').click();
      await page.locator('[data-teams-what-if-item]').first().waitFor({ timeout: 20000 });
      await page.waitForTimeout(300);
      await shot(page, `${tag}-0-top-what-if-open`);
      await page.locator('[data-teams-what-if-open]').click();
      await page.locator('[data-teams-lock-in-line]').scrollIntoViewIfNeeded();
      await shot(page, `${tag}-7-lock-in-line`);
      // A grade's button, reached with the keyboard.
      await page.locator('[data-teams-filter="lowering"]').focus();
      for (let presses = 0; presses < 30; presses += 1) {
        await page.keyboard.press('Tab');
        if (await page.evaluate(() => document.activeElement?.closest('[data-teams-item]')?.dataset.teamsItem === 'col-daily-2' && document.activeElement.hasAttribute('data-teams-open'))) break;
      }
      await page.locator('[data-teams-item="col-daily-2"]').scrollIntoViewIfNeeded();
      await page.waitForTimeout(200);
      await shot(page, `${tag}-8-grade-button-focus`);
      await page.evaluate(() => window.scrollTo(0, 0));
      await shot(page, `${tag}-2-what-is-lowering-it-full-page`, { fullPage: true });
      await page.locator('[data-teams-filter="all"]').click();
      await page.locator('[data-teams-filter="all"]').scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
      await shot(page, `${tag}-3-all-grades-full-page`, { fullPage: true });
      // "Lock it in": before a press, and after it (Asked <time>).
      const turnedIn = page.locator('[data-teams-item="col-daily-7"]');
      await turnedIn.scrollIntoViewIfNeeded();
      await page.waitForTimeout(200);
      await shot(page, `${tag}-5-lock-it-in`);
      await turnedIn.locator('[data-teams-send-button]').click();
      await turnedIn.locator('[data-teams-send="requested"]').waitFor({ timeout: 10000 }).catch(() => {});
      await page.mouse.move(0, 0);
      await page.waitForTimeout(300);
      await shot(page, `${tag}-6-lock-it-in-requested`);
      const whatIf = page.locator('[data-teams-what-if]');
      await whatIf.getByRole('button', { name: /What if I earn/ }).click();
      await whatIf.getByLabel('Unit 3 Test: Linear Functions').fill('70');
      await whatIf.getByLabel('2. Exit ticket: Two-step equations').fill('90');
      await whatIf.getByRole('button', { name: 'See my average' }).click();
      await whatIf.getByText('With those scores, your average would be 74.').waitFor({ timeout: 10000 }).catch(() => {});
      await whatIf.scrollIntoViewIfNeeded();
      await page.waitForTimeout(300);
      await shot(page, `${tag}-4-what-if`);
      await context.close();
    }
  }
}

await browser.close();
if (failures.length) {
  console.error(`\n${failures.length} failure(s):\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
console.log('\nteamsGradeJourneys: all passed');
