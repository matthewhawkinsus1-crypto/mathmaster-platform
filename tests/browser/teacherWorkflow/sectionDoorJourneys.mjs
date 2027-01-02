// A closed Warm-Up or exit ticket is the way into its second try: the
// assignment's navigator in the REAL App (in-memory Firebase), with every
// Recovery decided and started by the real shared server code.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs
//   node tests/browser/teacherWorkflow/sectionDoorJourneys.mjs
//
// Three synthetic students of Algebra I — Period 1, on a lesson whose Warm-Up
// and exit ticket closed two days ago (`&recovery=doors`,
// sectionDoorFixture.js), on a Chromebook (1366×768) and a phone (390×844):
//
//   locked    910981 has a second try to earn on both. Each closed tab is a
//             button, not a greyed lock: it reads "Recovery · 1 of 7", and
//             pressing it changes no question and draws, under the tabs, what
//             unlocks it — the bar, where she stands, which practice counts,
//             until when — with "Go to Practice Q2", which lands on that
//             question, and "Practice for … Recovery", which opens the
//             Recovery's own practice. Focus stays on the tab; every button is
//             44px. On a phone, where the header that carries the Recovery
//             notice is hidden, the status chip says it and leads to the same
//             note, and nothing scrolls sideways.
//   ready     910982 practised to mastery. The exit ticket's tab reads
//             "Recovery ready" and ONE press starts the second try: the server
//             (the real runSectionRecoveryAction) records it started, and the
//             Recovery's questions are on screen. His Warm-Up, with no
//             Recovery, is the locked tab it always was and says why.
//   started   910983 started it. The question list offers "Continue Exit
//             ticket Recovery" (the Chromebook's compact row has no tabs),
//             a phone's status chip does, and each opens it.
//   overview  the Overview's closed section carries the same button.
//   contrast  axe finds no WCAG 2.1 A/AA violation in the door's tab, its
//             note or the phone's chip, in light and in dark.
//
// ONLY=locked,ready runs some. SECTION_DOOR_SHOTS=<folder> also saves
// screenshots of the main states (light and dark, 390×844 and 1440×900).
// Exit code 1 on any failure.

import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { newSchoolContext } from './schoolClock.mjs';
import { NEW_VIEW, openFromHome, showQuestionList, studentSignedIn } from './studentView.mjs';
import { auditAccessibility, settleForAudit } from '../accessibilityAudit.mjs';

const { chromium } = await import('../guardedBrowser.mjs');

const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
const SHOTS = process.env.SECTION_DOOR_SHOTS || '';
const LESSON = 'a-section-doors';
const LOCKED = '910981';
const READY = '910982';
const STARTED = '910983';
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

/** Signs a student in on a fresh school and opens the lesson from Home. */
const openLesson = async (device, student, { colorScheme = 'light' } = {}) => {
  const context = await newSchoolContext(browser, { viewport: device.viewport, isMobile: device.isMobile, hasTouch: device.hasTouch, colorScheme });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${device.name}: page error ${error.message}`));
  const search = new URLSearchParams({ reset: '1', as: 'student', studentId: student, recovery: 'doors' });
  await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?${search}`, { timeout: 180000 });
  await studentSignedIn(page);
  // Home lists the Recovery once the student's Recovery decisions have
  // loaded: the lesson is opened after that, as a student would find it.
  if (NEW_VIEW) await page.waitForTimeout(1500);
  else await page.locator('[data-recovery-home]').waitFor({ timeout: 60000 });
  await openFromHome(page, /^Continue$/);
  await page.locator('.mathmaster-question-stage').first().waitFor({ timeout: 60000 });
  await page.waitForTimeout(1200);
  // The one-time "Recovery opportunities" toast sits over a phone's navigator.
  await dismissToasts(page);
  return { context, page };
};
const dismissToasts = async (page) => {
  for (const close of await page.getByRole('button', { name: 'Dismiss notification' }).all()) await close.click().catch(() => {});
  await page.waitForTimeout(200);
};

const tab = (page, name) => page.locator('.mathmaster-section-tab', { hasText: name });
const note = (page) => page.locator('[data-section-door-note]');
const showProgress = async (page) => {
  await showQuestionList(page);
};
const place = (page) => page.evaluate(() => {
  const select = [...document.querySelectorAll('select[aria-label="Choose a question"]')].find((element) => element.selectedOptions.length);
  return select?.selectedOptions[0]?.textContent || '';
});
const shortButtons = (locator) => locator.locator('button').evaluateAll((buttons) => buttons
  .map((button) => ({ label: (button.getAttribute('aria-label') || button.textContent || '').trim(), box: button.getBoundingClientRect() }))
  .filter(({ box }) => box.height > 0 && (box.height < 44 || box.width < 44))
  .map(({ label, box }) => `${label} ${Math.round(box.width)}×${Math.round(box.height)}`));
const noSidewaysScroll = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
const recoveryStatus = (page, student) => page.evaluate(({ id, lesson }) => window.__mmHarnessStore.get(`grades/${id}`)?.sectionRecoveryByAssignment?.[lesson]?.dol?.status || null, { id: student, lesson: LESSON });
const runnerHeading = async (page) => {
  await page.getByRole('heading', { name: /Recovery/ }).filter({ visible: true }).first().waitFor({ timeout: 60000 }).catch(() => {});
  return flat(await page.locator('h1, h2').filter({ visible: true }).first().innerText().catch(() => ''));
};
const shot = async (page, name) => {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  // A picture of the question, not of its "Loading this question…" line.
  await page.waitForFunction(() => !/Loading this question|Opening Recovery/.test(document.body.innerText), null, { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(SHOTS, `${name}.png`) });
};

/* -------------------------------------------------------------- locked */
if (wanted('locked')) {
  {
    const device = CHROMEBOOK;
    const { context, page } = await openLesson(device, LOCKED);
    await showProgress(page);
    const warmup = tab(page, 'Warm-Up');
    const exitTicket = tab(page, 'Exit ticket (DOL)');
    check(/Recovery · 1 of 7/.test(flat(await warmup.innerText())), `${device.name}: the closed Warm-Up's tab says how far its second try is`, flat(await warmup.innerText()));
    check(/Recovery · 2 of 7/.test(flat(await exitTicket.innerText())), `${device.name}: and so does the exit ticket's`, flat(await exitTicket.innerText()));
    const state = await warmup.evaluate((button) => ({ ariaDisabled: button.getAttribute('aria-disabled'), disabled: button.disabled, cursor: getComputedStyle(button).cursor, door: button.dataset.sectionDoor }));
    check(state.ariaDisabled !== 'true' && !state.disabled && state.cursor === 'pointer' && state.door === 'practice', `${device.name}: it is a button, not a greyed lock`, JSON.stringify(state));
    const spoken = await warmup.evaluate((button) => document.getElementById(button.getAttribute('aria-describedby'))?.textContent || '');
    check(/closed now\. Press to see what unlocks a second try\.$/.test(spoken), `${device.name}: a screen reader hears it is closed and what pressing does`, spoken);

    // From Classwork, so "Go to Practice" has somewhere to go.
    await tab(page, 'Classwork').click();
    await page.waitForTimeout(600);
    const before = await place(page);
    await warmup.focus();
    await page.keyboard.press('Enter');
    await note(page).waitFor({ timeout: 10000 }).catch(() => {});
    const words = flat(await note(page).innerText().catch(() => ''));
    check(/^Unlock Warm-Up Recovery/.test(words), `${device.name}: pressing it draws what unlocks the second try`, words.slice(0, 80));
    check(/Your Warm-Up was given in class on \w{3}, \w{3} \d{1,2} and is now closed/.test(words), `${device.name}: it says when the Warm-Up closed`);
    check(/Get 7 of your last 8 practice questions right on your own to unlock it\. So far you have 1 right of your last 1\. That is at least 7 more practice questions to answer\./.test(words), `${device.name}: the bar, where she stands, and how many more at the least`);
    check(/Practice Q1, Q2 and Q5 in this assignment count when you answer them without a hint or help/.test(words), `${device.name}: which practice counts, by number`);
    check(/Open until \w{3}, \w{3} \d{1,2}, \d{1,2}:\d\d/.test(words), `${device.name}: until when`);
    check(await note(page).locator('[role="meter"]').getAttribute('aria-valuetext') === '1 of 7 right', `${device.name}: the meter is the shared count`);
    check(await place(page) === before, `${device.name}: no question changed: a locked section never opens`, `${before} → ${await place(page)}`);
    check(await page.evaluate(() => document.activeElement?.classList.contains('mathmaster-section-tab')), `${device.name}: focus stays on the tab`);
    check(!(await page.locator('.mathmaster-section-lock-note').count()), `${device.name}: the plain "closed" line is not drawn as well`);
    const labels = await note(page).locator('button').allInnerTexts();
    check(JSON.stringify(labels) === JSON.stringify(['×', 'Go to Practice Q2', 'Practice for Warm-Up Recovery']), `${device.name}: the buttons lead to the practice that counts`, JSON.stringify(labels));
    const short = await shortButtons(note(page));
    check(!short.length, `${device.name}: every button in the note is at least 44px`, short.join(', '));
    await shot(page, 'locked-note-chromebook');

    await note(page).getByRole('button', { name: 'Go to Practice Q2' }).click();
    await page.waitForTimeout(900);
    check(await place(page) === 'Practice Q2', `${device.name}: "Go to Practice Q2" lands on that question`, await place(page));
    check(!(await note(page).count()), `${device.name}: and the note is put away`);

    // The exit ticket's door leads to its own next counting question, and to
    // the Recovery's own practice.
    await exitTicket.click();
    await note(page).waitFor({ timeout: 10000 }).catch(() => {});
    const exitLabels = await note(page).locator('button').allInnerTexts();
    check(JSON.stringify(exitLabels) === JSON.stringify(['×', 'Go to Practice Q4', 'Practice for Exit ticket Recovery']), `${device.name}: the exit ticket's door has its own practice`, JSON.stringify(exitLabels));
    await note(page).getByRole('button', { name: 'Close this note' }).click();
    await page.waitForTimeout(300);
    check(!(await note(page).count()), `${device.name}: × closes the note`);
    await exitTicket.click();
    await note(page).getByRole('button', { name: 'Practice for Exit ticket Recovery' }).click();
    const heading = await runnerHeading(page);
    check(/Exit ticket Recovery practice/.test(heading), `${device.name}: "Practice for Exit ticket Recovery" opens the Recovery's practice`, heading);
    check(await recoveryStatus(page, LOCKED) === null, `${device.name}: nothing was started or unlocked by looking`, String(await recoveryStatus(page, LOCKED)));
    await context.close();
  }
  {
    const device = PHONE;
    const { context, page } = await openLesson(device, LOCKED);
    const chip = page.locator('.mathmaster-assignment-status-chip');
    const chipText = flat(await chip.innerText());
    check(/^Warm-Up Recovery · 1 of 7 right \+1$/.test(chipText), `${device.name}: the status chip names the second try (the header is hidden here)`, chipText);
    check(await chip.evaluate((element) => element.classList.contains('is-recovery')), `${device.name}: in its own colour`);
    await shot(page, 'locked-chip-phone');
    await chip.click();
    await page.waitForTimeout(400);
    const panel = page.locator('#mathmaster-assignment-status-panel');
    const panelText = flat(await panel.innerText());
    check(/Unlock Warm-Up Recovery/.test(panelText) && /Unlock Exit ticket Recovery/.test(panelText), `${device.name}: its panel lists both`, panelText.slice(0, 120));
    await panel.getByRole('button', { name: 'See how to unlock it' }).first().click();
    await note(page).waitFor({ timeout: 10000 }).catch(() => {});
    check(/^Unlock Warm-Up Recovery/.test(flat(await note(page).innerText().catch(() => ''))), `${device.name}: "See how to unlock it" draws the same note`);
    check(!(await panel.count()), `${device.name}: and folds the panel away`);
    const short = await shortButtons(note(page));
    check(!short.length, `${device.name}: every button in the note is at least 44px`, short.join(', '));
    check(await noSidewaysScroll(page), `${device.name}: nothing scrolls sideways with the note open`);
    await shot(page, 'locked-note-phone');
    await note(page).getByRole('button', { name: 'Close this note' }).click();

    // With the tabs on screen each closed tab speaks for itself.
    await showProgress(page);
    check(/Recovery · 1 of 7/.test(flat(await tab(page, 'Warm-Up').innerText())), `${device.name}: with "Show progress" open the tab says it`);
    check(!/Recovery/.test(flat(await chip.innerText())), `${device.name}: and the chip leaves it to the tabs`, flat(await chip.innerText()));
    check(await noSidewaysScroll(page), `${device.name}: nothing scrolls sideways with the tabs open`);
    await tab(page, 'Warm-Up').click();
    await note(page).waitFor({ timeout: 10000 }).catch(() => {});
    await shot(page, 'locked-tabs-phone');
    await note(page).getByRole('button', { name: 'Practice for Warm-Up Recovery' }).click();
    const heading = await runnerHeading(page);
    check(/Warm-Up Recovery practice/.test(heading), `${device.name}: "Practice for Warm-Up Recovery" opens the Recovery's practice`, heading);
    await context.close();
  }
}

/* --------------------------------------------------------------- ready */
if (wanted('ready')) {
  for (const device of [CHROMEBOOK, PHONE]) {
    const { context, page } = await openLesson(device, READY);
    await showProgress(page);
    // No Recovery on his Warm-Up: the locked tab it always was (RUN-8).
    const warmup = tab(page, 'Warm-Up');
    check(await warmup.getAttribute('aria-disabled') === 'true' && /Closed/.test(await warmup.innerText()), `${device.name}: a closed section with no second try is still a locked tab`, flat(await warmup.innerText()));
    // (Playwright will not click an aria-disabled button; a student's press reaches it.)
    await warmup.focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(300);
    check(/closed now/.test(await page.locator('.mathmaster-section-lock-note').innerText().catch(() => '')), `${device.name}: and still says why`);
    check(!(await note(page).count()), `${device.name}: with no door drawn for it`);

    const exitTicket = tab(page, 'Exit ticket (DOL)');
    const words = flat(await exitTicket.innerText());
    check(/Recovery ready/.test(words) && !/🔒/.test(words), `${device.name}: the exit ticket's tab says its second try is ready`, words);
    const spoken = await exitTicket.evaluate((button) => document.getElementById(button.getAttribute('aria-describedby'))?.textContent || '');
    check(/Press to start your second try\.$/.test(spoken), `${device.name}: a screen reader hears what pressing does`, spoken);
    check(await recoveryStatus(page, READY) === 'unlocked', `${device.name}: before the press the server's record is unlocked`, String(await recoveryStatus(page, READY)));
    await shot(page, device === PHONE ? 'ready-tabs-phone' : 'ready-tabs-chromebook');
    await exitTicket.click();
    const heading = await runnerHeading(page);
    check(/^Exit ticket Recovery$/.test(heading), `${device.name}: one press opens the second try`, heading);
    await page.getByText('Question 1 of 3').filter({ visible: true }).first().waitFor({ timeout: 60000 }).catch(() => {});
    check(await page.getByText('Question 1 of 3').filter({ visible: true }).first().isVisible().catch(() => false), `${device.name}: with its new questions on screen`);
    check(await recoveryStatus(page, READY) === 'inProgress', `${device.name}: started by the server, not the browser`, String(await recoveryStatus(page, READY)));
    check(await noSidewaysScroll(page), `${device.name}: nothing scrolls sideways`);
    await context.close();
  }
}

/* ------------------------------------------------------------- started */
if (wanted('started')) {
  {
    const device = CHROMEBOOK;
    const { context, page } = await openLesson(device, STARTED);
    // The compact row has no tabs: the question list carries the door.
    const picker = page.locator('select[aria-label="Choose a question"]:visible').first();
    const options = await picker.locator('option').evaluateAll((list) => list.map((option) => `${option.textContent}${option.disabled ? ' [off]' : ''}`));
    check(options.includes('Exit ticket (DOL) Q1 · Closed [off]'), `${device.name}: the closed questions stay closed in the list`, options.join(' | '));
    check(options[options.length - 1] === 'Continue Exit ticket Recovery', `${device.name}: and the list offers the second try`, options[options.length - 1]);
    await picker.selectOption('door:dol');
    const heading = await runnerHeading(page);
    check(/^Exit ticket Recovery$/.test(heading), `${device.name}: choosing it continues the second try`, heading);
    await context.close();
  }
  {
    const device = PHONE;
    const { context, page } = await openLesson(device, STARTED);
    const chip = page.locator('.mathmaster-assignment-status-chip');
    check(flat(await chip.innerText()) === 'Exit ticket Recovery started', `${device.name}: the status chip says the second try is started`, flat(await chip.innerText()));
    await chip.click();
    await page.waitForTimeout(400);
    const panel = page.locator('#mathmaster-assignment-status-panel');
    const short = await shortButtons(panel);
    check(!short.length, `${device.name}: the panel's buttons are at least 44px`, short.join(', '));
    await shot(page, 'started-chip-phone');
    await panel.getByRole('button', { name: 'Continue Exit ticket Recovery' }).click();
    const heading = await runnerHeading(page);
    check(/^Exit ticket Recovery$/.test(heading), `${device.name}: its button continues the second try`, heading);
    await context.close();
  }
}

/* ------------------------------------------------------------ overview */
if (wanted('overview')) {
  const device = CHROMEBOOK;
  const { context, page } = await openLesson(device, READY);
  await page.locator('.mathmaster-overview-button').click();
  await page.waitForTimeout(500);
  const card = page.locator('.mathmaster-question-navigation section[aria-label="Exit ticket (DOL) questions"]');
  const button = card.getByRole('button', { name: 'Start Exit ticket Recovery' });
  check(await button.isVisible().catch(() => false), `${device.name}: the Overview's closed exit ticket offers its second try`);
  const box = await button.boundingBox().catch(() => null);
  check(box && box.height >= 44, `${device.name}: on a 44px button`, JSON.stringify(box));
  await button.click();
  const heading = await runnerHeading(page);
  check(/^Exit ticket Recovery$/.test(heading), `${device.name}: which opens it`, heading);
  await context.close();
}

/* ------------------------------------------------------------ contrast */
if (wanted('contrast')) {
  for (const device of [CHROMEBOOK, PHONE]) {
    for (const colorScheme of ['light', 'dark']) {
      const { context, page } = await openLesson(device, LOCKED, { colorScheme });
      const audit = async (name, include) => {
        await settleForAudit(page);
        const result = await auditAccessibility(page, { name, viewport: `${device.name} ${colorScheme}`, include });
        check(!Object.keys(result.counts).length, `${device.name}, ${colorScheme}: axe finds no WCAG A/AA violation in ${name}`, JSON.stringify(result.counts));
      };
      if (device === PHONE) await audit('the status chip', ['.mathmaster-assignment-status-chip']);
      await showProgress(page);
      await tab(page, 'Warm-Up').click();
      await note(page).waitFor({ timeout: 10000 }).catch(() => {});
      await audit('the closed tabs and the note under them', ['.mathmaster-section-tab.has-door', '[data-section-door-note]']);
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
      {
        const { context, page } = await openLesson(device, LOCKED, { colorScheme });
        if (size.isMobile) await shot(page, `${tag}-1-locked-status-chip`);
        await showProgress(page);
        await tab(page, 'Warm-Up').click();
        await note(page).waitFor({ timeout: 10000 }).catch(() => {});
        await shot(page, `${tag}-2-locked-what-unlocks-it`);
        await context.close();
      }
      {
        const { context, page } = await openLesson(device, READY, { colorScheme });
        await showProgress(page);
        await shot(page, `${tag}-3-ready-tab`);
        if (size.isMobile) {
          await tab(page, 'Exit ticket (DOL)').click();
          await runnerHeading(page);
          await page.getByText('Question 1 of 3').filter({ visible: true }).first().waitFor({ timeout: 60000 }).catch(() => {});
          await page.waitForTimeout(800);
          await shot(page, `${tag}-4-ready-one-press-later`);
        }
        await context.close();
      }
    }
  }
}

await browser.close();
if (failures.length) {
  console.error(`\n${failures.length} failure(s):\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
console.log('\nsectionDoorJourneys: all passed');
