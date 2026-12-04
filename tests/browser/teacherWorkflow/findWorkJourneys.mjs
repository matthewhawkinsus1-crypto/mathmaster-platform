// Finding the work: what is late or missing, what is due today, what can
// still be raised — and one press to it. The REAL App (in-memory Firebase).
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs
//   node tests/browser/teacherWorkflow/findWorkJourneys.mjs
//
// One synthetic student of Algebra II — Period 3 (910002), on a Chromebook
// (1366×768) and a phone (390×844). `&teamsGrades=1` gives the class two
// lessons that are past due and open again in the marking period's reopen
// window (teamsGradesFixture.js); the stand-in for the grades callable
// (fakeMyTeamsGradesService.js) says the server reopened them.
//
//   glance    Home counts what is waiting in one row under the next action:
//             "2 Late or missing", "2 Second chances", and no button for a
//             count of nothing. The Assignments link carries the same number
//             ("Assignments 2 late or missing") and a phone's navigation is
//             still one row. One press on a count opens Assignments on exactly
//             the rows it counted; "Show everything" brings the tabs back.
//             Every row says what it can still earn, in the owner's words:
//             "Reopened: earn up to 50 until <date>".
//   open      Pressing anywhere on a row's card opens its work, on the question
//             the student left; the assignment says the reopen too (its
//             header on a Chromebook, its status chip on a phone). Its own
//             Back opens Assignments, with the counts one press away. The
//             row's other button ("See results") still opens the results, not
//             the work, and browser Back from there finds the list as it was
//             left: the same filter, the same rows (NAV-21).
//   fallback  The grades callable failing changes nothing a student needs:
//             the same rows say "Late — still earns credit until <last day>"
//             and nothing says "reopened". After the window
//             (`&teamsGrades=closed`) Home has no row of counts, the link no
//             number, and nothing says "reopened".
//   contrast  axe finds no WCAG 2.1 A/AA violation in Home's row of counts,
//             the navigation's mark or the filtered list, in light and dark.
//
// ONLY=glance,open runs some. FIND_WORK_SHOTS=<folder> also saves screenshots
// (light and dark, 390×844 and 1440×900) of the school as it is today: the
// same two lessons late and still open, and no reopen from the server
// (`&teamsGrades=late`). Exit code 1 on any failure.

import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { newSchoolContext } from './schoolClock.mjs';
import { auditAccessibility, settleForAudit } from '../accessibilityAudit.mjs';
import { screenshotKeepingTouch } from '../support/touchEmulation.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');

const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
const SHOTS = process.env.FIND_WORK_SHOTS || '';
const STUDENT = '910002';
const SLOPE = 'a-teams-slope';
const UNIT3 = 'a-teams-unit3';
const SLOPE_TITLE = 'Slope from Two Points — Lesson 6';
const CHROMEBOOK = { name: 'Chromebook 1366×768', viewport: { width: 1366, height: 768 } };
const PHONE = { name: 'phone 390×844', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };
// "Reopened: earn up to 50 until Fri, Dec 11": the date is the school clock's.
const REOPENED_LINE = /^Reopened: earn up to 50 until [A-Z][a-z]{2}, [A-Z][a-z]{2} \d{1,2}$/;
const LATE_LINE = /^Late — still earns credit until [A-Z][a-z]{2}, [A-Z][a-z]{2} \d{1,2}, \d{1,2}:\d{2} [AP]M$/;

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
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** Signs the student in on a fresh school and waits for Home. */
const openHome = async (device, { teamsGrades = '1', colorScheme = 'light' } = {}) => {
  const context = await newSchoolContext(browser, { viewport: device.viewport, isMobile: device.isMobile, hasTouch: device.hasTouch, colorScheme });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${device.name}: page error ${error.message}`));
  const search = new URLSearchParams({ reset: '1', as: 'student', studentId: STUDENT, questions: 'real', teamsGrades });
  await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?${search}`, { timeout: 180000 });
  await page.getByText('Log Out').first().waitFor({ timeout: 180000 });
  await page.locator('#what-now-heading').waitFor({ timeout: 60000 });
  // The row of counts arrives after Home's first draw, and the grades (what
  // is reopened) a moment after that: wait for whichever this school has.
  if (teamsGrades === '1') await page.locator('[data-glance=secondChance]').waitFor({ timeout: 60000 }).catch(() => {});
  else if (teamsGrades === 'error' || teamsGrades === 'late') await page.locator('[data-glance=lateOrMissing]').waitFor({ timeout: 60000 }).catch(() => {});
  else await page.waitForTimeout(2500);
  await page.waitForTimeout(400);
  return { context, page };
};

const glance = (page) => page.locator('[data-glance]').evaluateAll((buttons) => buttons.map((button) => [button.dataset.glance, (button.innerText || '').replace(/\s+/g, ' ').replace(/\s*→$/, '').trim()]));
const rows = (page) => page.locator('[data-assignment-row]').evaluateAll((cards) => cards.map((card) => {
  const line = card.querySelector('[data-standing]');
  return {
    id: card.dataset.assignmentRow,
    standing: line?.dataset.standing || null,
    secondChance: line?.dataset.secondChance === 'true',
    line: (line?.innerText || '').replace(/\s+/g, ' ').trim(),
    buttons: [...card.querySelectorAll('button')].map((button) => (button.innerText || '').trim()),
  };
}));
const pressed = (page) => page.locator('[data-attention][aria-pressed=true]').evaluateAll((chips) => chips.map((chip) => chip.dataset.attention));
const shortControls = (locator) => locator.evaluateAll((controls) => controls
  .map((control) => ({ label: (control.getAttribute('aria-label') || control.textContent || '').replace(/\s+/g, ' ').trim(), box: control.getBoundingClientRect() }))
  .filter(({ box }) => box.height > 0 && (box.height < 44 || box.width < 44))
  .map(({ label, box }) => `${label} ${Math.round(box.width)}×${Math.round(box.height)}`));
const noSidewaysScroll = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
const openFilter = async (page, attention) => {
  await page.locator(`[data-glance=${attention}]`).click();
  await page.getByRole('heading', { level: 1, name: 'My Assignments' }).waitFor({ timeout: 60000 });
  await page.locator('[data-attention-shown]').waitFor({ timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(400);
};
const place = (page) => page.evaluate(() => {
  const select = [...document.querySelectorAll('select[aria-label="Choose a question"]')].find((element) => element.selectedOptions.length);
  return select?.selectedOptions[0]?.textContent || '';
});
const shot = async (page, name, { fullPage = false } = {}) => {
  if (!SHOTS) return;
  mkdirSync(SHOTS, { recursive: true });
  await page.waitForFunction(() => !/Loading this question/.test(document.body.innerText), null, { timeout: 60000 }).catch(() => {});
  await page.waitForTimeout(400);
  await screenshotKeepingTouch(page, { path: path.join(SHOTS, `${name}.png`), fullPage });
};

/* -------------------------------------------------------------- glance */
if (wanted('glance')) {
  for (const device of [CHROMEBOOK, PHONE]) {
    const { context, page } = await openHome(device);
    const counts = await glance(page);
    check(same(counts, [['lateOrMissing', '2 Late or missing'], ['secondChance', '2 Second chances']]), `${device.name}: Home counts what is late or missing and what can still be raised, and draws no count of nothing`, JSON.stringify(counts));
    check(same(await shortControls(page.locator('[data-glance]')), []), `${device.name}: each count is a 44px target`);
    const next = flat(await page.locator('[aria-labelledby=what-now-heading]').innerText());
    check(/Reopened: earn up to 50 until [A-Z][a-z]{2}, [A-Z][a-z]{2} \d{1,2} Continue$/.test(next) && !/Late work accepted until/.test(next), `${device.name}: the next action says what its reopened work can still earn`, next.slice(-110));

    // The navigation's mark is the same number, and is in the link's name.
    const link = page.getByRole('link', { name: 'Assignments 2 late or missing', exact: true });
    check(await link.count() === 1 && flat(await page.locator('[data-nav-attention]').innerText()) === '2', `${device.name}: the Assignments link says "2 late or missing"`);
    if (device === PHONE) {
      // Home, Assignments, Grades and More: their tops within a few pixels of each other.
      const tops = await page.locator('nav.mm-student-nav > a, nav.mm-student-nav > button, nav.mm-student-nav > * > a, nav.mm-student-nav > * > button').evaluateAll((items) => items.filter((item) => item.getBoundingClientRect().height > 0).map((item) => Math.round(item.getBoundingClientRect().top)));
      check(tops.length >= 4 && Math.max(...tops) - Math.min(...tops) < 12, `${device.name}: and the navigation is still one row`, JSON.stringify(tops));
    }

    // One press: Assignments, on exactly the rows it counted.
    await openFilter(page, 'lateOrMissing');
    let shown = await rows(page);
    check(same(await pressed(page), ['lateOrMissing']) && shown.length === 2, `${device.name}: one press on "Late or missing" opens Assignments on the 2 rows it counted`, JSON.stringify(shown.map((row) => row.id)));
    check(shown.every((row) => row.standing === 'lateOrMissing' && REOPENED_LINE.test(row.line)), `${device.name}: each row says what it can still earn, and until when`, JSON.stringify(shown.map((row) => row.line)));
    check(same(shown.map((row) => row.id).sort(), [SLOPE, UNIT3]), `${device.name}: they are the two lessons past due`);
    const said = flat(await page.locator('[data-attention-shown]').innerText());
    check(/^Late or missing: 2 assignments, from every tab and marking period\./.test(said), `${device.name}: the list says what it is showing`, said);
    check(await page.getByRole('tab').count() === 0, `${device.name}: with the tabs out of the way`);
    check(same(await shortControls(page.locator('[data-attention], [data-attention-clear]')), []), `${device.name}: the filters are 44px targets`);
    if (device === PHONE) check(await noSidewaysScroll(page), `${device.name}: nothing scrolls sideways`);

    await page.locator('[data-attention=secondChance]').click();
    await page.waitForTimeout(400);
    shown = await rows(page);
    check(same(await pressed(page), ['secondChance']) && shown.length === 2 && shown.every((row) => row.secondChance), `${device.name}: "Second chances" shows the 2 rows that can still be raised`, JSON.stringify(shown.map((row) => [row.id, row.secondChance])));

    await page.locator('[data-attention-clear]').click();
    await page.waitForTimeout(400);
    check(same(await pressed(page), []) && await page.getByRole('tab').count() === 4 && (await rows(page)).length > 0, `${device.name}: "Show everything" brings the tabs back`);
    await context.close();
  }
}

/* ---------------------------------------------------------------- open */
if (wanted('open')) {
  for (const device of [CHROMEBOOK, PHONE]) {
    const { context, page } = await openHome(device);
    await openFilter(page, 'lateOrMissing');
    const card = page.locator(`[data-assignment-row="${SLOPE}"]`);
    // The title is not a button: the whole card opens the row's main one.
    const title = await card.locator('h2').boundingBox();
    await page.mouse.click(title.x + 12, title.y + title.height / 2);
    await page.locator('.mathmaster-question-stage').first().waitFor({ timeout: 60000 }).catch(() => {});
    check(await page.locator('.mathmaster-question-stage').count() === 1, `${device.name}: pressing a row's card anywhere opens its work`);
    const where = await place(page);
    check(/^Practice Q1/.test(where), `${device.name}: on the question the student left`, where);
    if (device === PHONE) {
      const chip = flat(await page.locator('.mathmaster-assignment-status-chip').first().innerText().catch(() => ''));
      check(/^Reopened: earn up to 50 until [A-Z][a-z]{2}, [A-Z][a-z]{2} \d{1,2}/.test(chip), `${device.name}: the assignment's status chip says the reopen first`, chip);
    } else {
      const header = await page.locator('[data-reopened-work]').evaluateAll((notes) => notes.map((element) => (element.innerText || '').replace(/\s+/g, ' ').trim()));
      check(header.length === 1 && /^Reopened: earn up to 50 until [A-Z][a-z]{2}, [A-Z][a-z]{2} \d{1,2} You can earn up to 50 on reopened work\. Your higher grade counts/.test(header[0]), `${device.name}: the assignment's header says the reopen, and that the higher grade is kept`, JSON.stringify(header));
    }
    await shot(page, `journey-${device === PHONE ? 'phone' : 'chromebook'}-open`);

    // The assignment's own Back: Assignments, with the counts one press away.
    check(await page.locator('.mathmaster-unified-nav-back').getAttribute('aria-label') === 'Back to Assignments', `${device.name}: its Back says where it goes`);
    await page.locator('.mathmaster-unified-nav-back').click();
    await page.getByRole('heading', { level: 1, name: 'My Assignments' }).waitFor({ timeout: 60000 }).catch(() => {});
    await page.locator('[data-attention=lateOrMissing]').waitFor({ timeout: 60000 }).catch(() => {});
    check(await page.locator('[data-attention]').count() === 2, `${device.name}: Back opens Assignments, with the counts one press away`);

    // The row's other button is still its own.
    await page.locator('[data-attention=lateOrMissing]').click();
    await page.waitForTimeout(400);
    await page.locator(`[data-assignment-row="${SLOPE}"]`).getByRole('button', { name: 'See results' }).click();
    await page.getByRole('heading', { name: SLOPE_TITLE }).first().waitFor({ timeout: 60000 }).catch(() => {});
    await page.waitForTimeout(600);
    check(await page.getByRole('heading', { name: SLOPE_TITLE }).count() >= 1 && await page.locator('.mathmaster-question-stage').count() === 0, `${device.name}: "See results" opens the results, not the work`);
    // Browser Back: the list as it was left.
    await page.goBack();
    await page.getByRole('heading', { level: 1, name: 'My Assignments' }).waitFor({ timeout: 60000 }).catch(() => {});
    await page.waitForTimeout(800);
    check(same(await pressed(page), ['lateOrMissing']) && (await rows(page)).length === 2, `${device.name}: browser Back finds the list as it was left, filter and rows`, JSON.stringify(await pressed(page)));
    await context.close();
  }
}

/* ------------------------------------------------------------ fallback */
if (wanted('fallback')) {
  for (const device of [CHROMEBOOK, PHONE]) {
    {
      // The grades callable fails: the lessons are still late and still open.
      const { context, page } = await openHome(device, { teamsGrades: 'error' });
      const counts = await glance(page);
      check(same(counts, [['lateOrMissing', '2 Late or missing']]), `${device.name}, grades unavailable: Home still counts what is late`, JSON.stringify(counts));
      const next = flat(await page.locator('[aria-labelledby=what-now-heading]').innerText());
      check(/Late · Late work accepted until: /.test(next), `${device.name}, grades unavailable: the next action says its last day`, next.slice(-110));
      await openFilter(page, 'lateOrMissing');
      const shown = await rows(page);
      check(shown.length === 2 && shown.every((row) => LATE_LINE.test(row.line)), `${device.name}, grades unavailable: each late row says it still earns credit, and until when`, JSON.stringify(shown.map((row) => row.line)));
      check(!/[Rr]eopened/.test(await page.locator('body').innerText()), `${device.name}, grades unavailable: nothing says "reopened"`);
      await context.close();
    }
    {
      // After the window: both lessons are past their last day.
      const { context, page } = await openHome(device, { teamsGrades: 'closed' });
      check(same(await glance(page), []) && await page.locator('[data-work-at-a-glance]').count() === 0, `${device.name}, after the window: Home has no row of counts`);
      check(await page.locator('[data-nav-attention]').count() === 0 && await page.getByRole('link', { name: 'Assignments', exact: true }).count() === 1, `${device.name}, after the window: the Assignments link has no number`);
      check(!/[Rr]eopened/.test(await page.locator('body').innerText()), `${device.name}, after the window: Home says nothing of a reopen`);
      await page.getByRole('link', { name: 'Assignments', exact: true }).click();
      await page.getByRole('heading', { level: 1, name: 'My Assignments' }).waitFor({ timeout: 60000 });
      await page.waitForTimeout(800);
      check(await page.locator('[data-attention-filters]').count() === 0 && await page.getByRole('tab').count() === 4, `${device.name}, after the window: the list has its tabs and no filter of nothing`);
      for (const name of [/^Active/, /^Completed/, /^Closed/]) {
        await page.getByRole('tab', { name }).click();
        await page.waitForTimeout(300);
        const text = await page.locator('body').innerText();
        if (/[Rr]eopened/.test(text)) check(false, `${device.name}, after the window: the list says nothing of a reopen`, String(name));
      }
      check(true, `${device.name}, after the window: no tab of the list says "reopened"`);
      await context.close();
    }
  }
}

/* ------------------------------------------------------------ contrast */
if (wanted('contrast')) {
  for (const device of [CHROMEBOOK, PHONE]) {
    for (const colorScheme of ['light', 'dark']) {
      const { context, page } = await openHome(device, { colorScheme });
      const audit = async (name, include) => {
        await settleForAudit(page);
        const result = await auditAccessibility(page, { name, viewport: `${device.name} ${colorScheme}`, include });
        check(!Object.keys(result.counts).length, `${device.name}, ${colorScheme}: axe finds no WCAG A/AA violation in ${name}`, JSON.stringify(result.counts));
      };
      await audit('Home\'s row of counts, its next action and the navigation', ['[data-work-at-a-glance]', '[aria-labelledby=what-now-heading]', 'nav[aria-label="Student sections"]']);
      await openFilter(page, 'lateOrMissing');
      await audit('the filtered list', ['main']);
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
      const { context, page } = await openHome(device, { colorScheme, teamsGrades: 'late' });
      await shot(page, `${tag}-1-home-counts`);
      await openFilter(page, 'lateOrMissing');
      await shot(page, `${tag}-2-late-or-missing`);
      await page.locator('[data-attention-clear]').click();
      await page.waitForTimeout(500);
      await shot(page, `${tag}-3-everything`);
      const title = await page.locator(`[data-assignment-row="${SLOPE}"] h2`).boundingBox();
      await page.mouse.click(title.x + 12, title.y + title.height / 2);
      await page.locator('.mathmaster-question-stage').first().waitFor({ timeout: 60000 }).catch(() => {});
      await page.waitForTimeout(1200);
      if (size.isMobile) await page.locator('.mathmaster-assignment-status-chip').first().click().catch(() => {});
      else await page.evaluate(() => window.scrollTo(0, 0));
      await shot(page, `${tag}-4-in-the-assignment`);
      await context.close();
    }
  }
}

await browser.close();
if (failures.length) {
  console.error(`\nfindWorkJourneys: ${failures.length} failure(s)`);
  failures.forEach((failure) => console.error(`  - ${failure}`));
  process.exit(1);
}
console.log('\nfindWorkJourneys: all passed');
