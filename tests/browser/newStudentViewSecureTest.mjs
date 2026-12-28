/*
 * A SECURE TEST IN THE NEW STUDENT VIEW HAS TODAY'S WAYS OUT, AND NO OTHER.
 *
 * With the build switch forced on for this test only, a course Test (from its Test Cycle card) and a practice test
 * (from Tests) are started by the student's own press against the secure-exam sandbox, once in today's view and once in
 * the new one, at 1366 and at 390 wide. While it is in progress, while a teacher has paused it, and while integrity
 * events have paused it:
 *   - everything that can be pressed, and everything Tab reaches, is exactly what it is in today's view: no part of the
 *     frame (the places, More, Up, the save status) is there, nor under the pointer where the places were;
 *   - the saved words on the page are today's;
 *   - the browser's Back and Forward, a typed address (the browser asks, and No stays), the new view's own link written
 *     into the address, and the keys that might open something all leave the student in the Test;
 *   - there are as many integrity events as in today's view, also when the student was in the new view's full screen
 *     before the test: taking the frame away must not leave it, which would count as one.
 * No place is there in either view: today's navigation is not drawn over a test (App.jsx, Tests & Exams). When it is
 * turned in the frame is back.
 *
 * And each practice test there is (SAT, ACT, TSIA2, ASVAB) in today's view: its places are gone from the start to the
 * student's own Submit, and back after it and on the list.
 *
 *   node tests/browser/newStudentViewSecureTest.mjs [--only=1366,course,own]
 *
 * CI runs it in student-runtime-browser-gates / pass3-student-screens-2.
 */
import { isDeepStrictEqual } from 'node:util';
import { arg, startNewStudentView } from './support/newStudentViewHarness.mjs';
import { INNER_SCREENS_TEST_CYCLE_TITLE } from './teacherWorkflow/innerScreensFixture.js';

const ONLY = arg('only')?.split(',') || null;
const { browser, origin, openStudent } = await startNewStudentView();
// Theo: his class has the Test Cycle of the inner-screens scenario.
const STUDENT = '910975';
const SIZES = {
  1366: { viewport: { width: 1366, height: 768 } },
  390: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
};
const FRAME = '[data-student-frame-top], [data-student-frame-places], [data-student-more], [data-place], [data-student-up], [data-student-live], [data-student-account], .sv-account, .sv-points, .sv-saved';

const failures = [];
let checks = 0;
const check = (ok, words, detail = '') => {
  checks += 1;
  console.log(`${ok ? '✓' : '✗'} ${words}${ok || detail === '' ? '' : ` — ${typeof detail === 'string' ? detail : JSON.stringify(detail)}`}`);
  if (!ok) failures.push(words);
};

// The service as the app has it: the harness's stand-in, which hands on the real module's sandbox.
const exam = (page, name, args = {}) => page.evaluate(async ([fn, input]) => (await import('/tests/browser/teacherWorkflow/fakeSecureExamService.js'))[fn](input), [name, args]);
const inTest = (page) => page.evaluate(async () => (await import('/src/platform/assessment/secureExamPresence.js')).isSecureExamActive()
  && Boolean(document.querySelector('[data-secure-exam-header]')));
const waitFor = async (page, ask, ms = 45000) => {
  const end = Date.now() + ms;
  while (Date.now() < end) { if (await ask()) return true; await page.waitForTimeout(250); }
  return false;
};
// A control as a student meets it, with what changes by itself (a clock) taken out.
const NAME = `(node) => ((node.getAttribute('aria-label') || node.innerText || node.value || node.localName).trim().replace(/\\s+/g, ' ').replace(/\\d+:\\d\\d(:\\d\\d)?/g, 'clock'))`;
// All but today's navigation, whose links are counted apart (`nav`), and a passing notice's own close button.
const pressable = (page) => page.evaluate((name) => {
  const nameOf = eval(name);
  return [...document.querySelectorAll('a[href], button, input, select, textarea, summary, math-field, [tabindex]:not([tabindex="-1"]), [role="button"], [role="link"]')]
    .filter((node) => node.getClientRects().length && getComputedStyle(node).visibility !== 'hidden' && !node.closest('[inert], .mm-student-nav, .mm-toast-viewport') && !node.disabled)
    .map(nameOf);
}, NAME);
const byTab = async (page) => {
  const seen = new Set();
  for (let step = 0; step < 45; step += 1) {
    await page.keyboard.press('Tab');
    seen.add(await page.evaluate((name) => {
      if (document.activeElement?.closest('.mm-student-nav')) return 'a place';
      return document.activeElement === document.body ? 'page' : eval(name)(document.activeElement);
    }, NAME));
  }
  return [...seen].sort();
};
const savedWords = (page) => page.evaluate(() => [...new Set((document.body.innerText.match(/[^\n]*\b(saved|offline)\b[^\n]*/gi) || []).map((line) => line.trim()))].sort());
const frameParts = (page) => page.evaluate((parts) => [...document.querySelectorAll(parts)].map((node) => node.outerHTML.slice(0, 90)), FRAME);

/** One student, one Test, start to finish: what was seen at each step. */
const play = async ({ view, width, kind }) => {
  const today = view === 'today';
  const { context, page, errors } = await openStudent({ studentId: STUDENT, today, params: { innerScreens: '1', recovery: 'p0' }, ...SIZES[width] });
  const seen = {};
  // One id for both views: the sandbox picks its questions by it.
  const id = 'sv-secure-test';
  await exam(page, 'createSecureExamSession', { examSessionId: id, examType: kind === 'course' ? 'courseTest' : 'act', title: 'A secure Test' });
  // Asking to start a test that is under way changes nothing and answers with it.
  const events = async () => (await exam(page, 'startSecureExamSession', { examSessionId: id })).session.violationCount;

  // The new view's full screen, on before the test: a laptop's own button, on the practice test only.
  if (!today && width === '1366' && kind === 'practice') { await page.locator('[data-student-full-screen]').click(); await page.waitForTimeout(400); }
  seen.fullFirst = await page.evaluate(() => Boolean(document.fullscreenElement));
  // The frame's own way there (a place, or one inside More) where it has one; today's navigation where it does not.
  const go = async (place, words) => {
    const ours = page.locator(`a[data-place="${place}"], button[data-place="${place}"]`);
    const more = page.locator('.sv-bar [data-place="more"]');
    if (!today && !await ours.count() && await more.count()) await more.click();
    if (await ours.count()) { await ours.last().click(); return; }
    const link = page.locator('.mm-student-nav').getByRole('link', { name: words }).first();
    if (!await link.isVisible()) await page.locator('.mm-student-nav button').first().click();
    await link.click();
  };
  const places = today ? [] : await page.evaluate(() => [...document.querySelectorAll('.sv-place')].map((node) => { const r = node.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }));
  if (kind === 'course') {
    await page.evaluate((examSessionId) => window.__mmHarnessStore.set('harness/openTest', { examSessionId }), id);
    await go('assignments', /^Assignments/);
    await page.getByText(INNER_SCREENS_TEST_CYCLE_TITLE, { exact: true }).first().waitFor({ timeout: 30000 });
    await page.getByText(INNER_SCREENS_TEST_CYCLE_TITLE, { exact: true }).first().locator('xpath=ancestor::*[.//button][1]').getByRole('button').first().click();
    // The new view's phone opens the assignment's page first, whose button opens the card.
    const start = page.getByRole('button', { name: 'Start Test' }).first();
    const onPage = page.locator('[data-student-next] .svn-dock button');
    await start.or(onPage).first().waitFor({ timeout: 30000 });
    if (!await start.count()) await onPage.first().click();
    // The card's own button, then the start screen's.
    await page.getByRole('button', { name: 'Start Test' }).first().click();
    await page.locator('[data-secure-start-rules]').waitFor({ timeout: 30000 });
    
    await page.getByRole('button', { name: 'Start Test' }).first().click();
  } else {
    // The sandbox keeps its sessions in the page, and the scenario's own list has other tests: this one is opened here.
    await page.evaluate(() => window.__mmHarnessStore.remove('assignments/a-unit4-test-cycle'));
    await go('secureExams', /^Tests/);
    await page.locator('[data-secure-session-status="not_started"]').getByRole('button', { name: 'Start' }).click();
    await page.getByRole('button', { name: /^Start/ }).last().click();
  }
  seen.started = await waitFor(page, () => inTest(page));
  // Whether the Test took the full screen: a browser may refuse it, and then leaving it is nobody's event.
  seen.fullAtStart = await page.evaluate(() => Boolean(document.fullscreenElement));
  await page.waitForTimeout(500);

  const look = async (state) => {
    // A passing notice is read once it has passed. Each Back above leaves one for ten seconds ("Your test is still
    // open": `seen.held` holds that it was shown), and its second line has the word "saved". On a busy machine it
    // was still up in one view and gone in the other when the teacher's pause was read, and the saved words differed
    // (6 of 12 runs under load, 27 December 2026).
    await waitFor(page, async () => !(await page.locator('.mm-toast-viewport .mm-toast').count()), 20000);
    // The keypad and the boards arrive after the question: two looks alike, a second apart.
    let before = null;
    await waitFor(page, async () => { const now = JSON.stringify(await pressable(page)); const settled = now === before; before = now; if (!settled) await page.waitForTimeout(1000); return settled; }, 20000);
    seen[state] = {
      frame: await frameParts(page),
      bar: await page.locator('.mm-identity-bar').count(),
      under: await page.evaluate(([points, parts]) => points.filter(([x, y]) => document.elementFromPoint(x, y)?.closest(parts)).length, [places, FRAME]),
      nav: await page.evaluate(() => [...document.querySelectorAll('.mm-student-nav a, .mm-student-nav button')].filter((node) => node.getClientRects().length).length),
      pressable: await pressable(page),
      tab: await byTab(page),
      saved: await savedWords(page),
      events: await events(),
    };
  };
  const path = await page.evaluate(() => window.location.pathname);
  const still = async () => await inTest(page) && await page.evaluate(() => window.location.pathname) === path;
  await look('in progress');

  seen.back = [];
  for (const way of ['back', 'back', 'forward', 'back']) {
    await page.evaluate((name) => window.history[name](), way);
    await page.waitForTimeout(700);
    seen.back.push(await still());
  }
  seen.held = /Your test is still open/.test(await page.evaluate(() => document.body.innerText));
  // The notice's own words, read now, while it is certainly up: the looks below wait for it to go.
  seen.notices = await page.evaluate(() => [...new Set([...document.querySelectorAll('.mm-toast-viewport .mm-toast .mm-toast__body')].map((node) => node.innerText.trim().replace(/\s+/g, ' ')))].sort());
  await page.evaluate(() => document.activeElement?.blur?.());
  for (const key of ['Escape', '/', '?', 'g', 'h', 'Control+k', 'Control+/', 'Alt+1', 'Alt+ArrowUp']) await page.keyboard.press(key);
  await page.waitForTimeout(500);
  seen.keys = await still();
  // The new view's own link, written into the address with no reload (which view a page draws is decided once a load).
  await page.evaluate((query) => { window.history.replaceState(window.history.state, '', query); window.dispatchEvent(new HashChangeEvent('hashchange')); }, today ? '?studentView=new' : '?classic=1');
  await page.waitForTimeout(500);
  seen.link = await still() && (await frameParts(page)).length === 0;
  // A typed address: the browser asks first, and the student stays.
  let asked = 0;
  const stay = (dialog) => { asked += dialog.type() === 'beforeunload' ? 1 : 0; dialog.dismiss().catch(() => {}); };
  page.on('dialog', stay);
  for (const address of ['/grades', '/assignments', '/?studentView=new']) {
    await page.keyboard.press('a');
    await page.goto(`${origin}${address}`, { timeout: 8000 }).catch(() => {});
  }
  page.off('dialog', stay);
  seen.typed = { asked, still: await still() };
  // The count is read once it has stopped moving: two readings alike, a second apart. The browser's leave-page
  // question ends full screen (in the headless shell CI runs; not in every Chromium), which is one integrity event
  // in each view, and it lands a few hundredths of a second after the question. Read at once, one view had it and
  // the other not yet: "1 against 0", with either view the higher (27 December 2026).
  let counted = null;
  await waitFor(page, async () => { const now = await events(); const settled = now === counted; counted = now; if (!settled) await page.waitForTimeout(1000); return settled; }, 20000);
  seen.eventsAfterTries = counted;
  seen.fullAfterTries = await page.evaluate(() => Boolean(document.fullscreenElement));

  await exam(page, 'proctorExamAction', { examSessionId: id, action: 'lock' });
  seen.teacherPaused = await waitFor(page, async () => /paused/i.test(await page.evaluate(() => document.querySelector('[role="alertdialog"], [role="dialog"]')?.innerText || '')));
  await look('paused by the teacher');
  await exam(page, 'proctorExamAction', { examSessionId: id, action: 'unlock' });
  await waitFor(page, async () => !(await page.locator('[data-secure-exam-surface][inert]').count()));
  const lockAt = await events();
  // Each a slip of its own: leaving events within 750 ms of one another are one slip (examIntegrityLogger.js).
  for (let count = lockAt; count < 3; count += 1) { await page.evaluate(() => window.dispatchEvent(new Event('blur'))); await page.waitForTimeout(900); }
  seen.integrityPaused = await waitFor(page, async () => await page.locator('[data-secure-exam-surface][inert]').count() > 0);
  await look('paused by integrity events');
  await exam(page, 'proctorExamAction', { examSessionId: id, action: 'unlock' });
  await waitFor(page, async () => !(await page.locator('[data-secure-exam-surface][inert]').count()));

  // Turned in (the sandbox's own finish, seen by the screen's next question to the server).
  await exam(page, 'proctorExamAction', { examSessionId: id, action: 'forceSubmit' });
  seen.finished = await waitFor(page, async () => await page.locator('[data-secure-finished]').count() > 0);
  await page.waitForTimeout(500);
  // One bar: the frame's, with today's identity bar hidden beside it.
  seen.after = (await frameParts(page)).length > 0 && await page.evaluate(() => ![...document.querySelectorAll('.mm-identity-bar')].some((node) => node.getClientRects().length));
  seen.errors = errors;
  await context.close();
  return seen;
};

const without = (list, other) => (Array.isArray(list) ? list.filter((entry) => !other.includes(entry)) : list);
const same = (words, a, b) => check(isDeepStrictEqual(a, b), words, { todayOnly: without(a, b), newOnly: without(b, a) });
// Both kinds of Test at once: most of the time is the screen's own 30-second look for a teacher's pause.
const compare = async (width, kind) => {
  if (ONLY && !ONLY.includes(width) && !ONLY.includes(kind)) return;
  const at = `${kind === 'course' ? 'a course Test' : 'a practice test'} at ${width}`;
  try {
    const [now, next] = await Promise.all([play({ view: 'today', width, kind }), play({ view: 'new', width, kind })]);
    if (width === '1366' && kind === 'practice') check(next.fullFirst, `${at}: the new view was in full screen before it`);
    for (const [view, seen] of [['today', now], ['new', next]]) {
      check(seen.started && seen.teacherPaused && seen.integrityPaused && seen.finished, `${at}, ${view}: started, paused twice and turned in`, [seen.started, seen.teacherPaused, seen.integrityPaused, seen.finished]);
      check(seen.back.every(Boolean) && seen.held, `${at}, ${view}: the browser's Back and Forward stay in the Test and say so`, [seen.back, seen.held]);
      check(seen.link, `${at}, ${view}: the other view's link in the address changes nothing`);
      check(seen.keys, `${at}, ${view}: no key opens anything`);
      check(seen.typed.asked === 3 && seen.typed.still, `${at}, ${view}: a typed address is asked about, and No stays`, seen.typed);
      check(seen.errors.length === 0, `${at}, ${view}: no page error`, seen.errors);
    }
    check(now.notices.length > 0, `${at}: the notice a Back leaves is on the page when it is read`, now.notices);
    same(`${at}: the notice a Back leaves has today's words`, now.notices, next.notices);
    for (const state of ['in progress', 'paused by the teacher', 'paused by integrity events']) {
      check(next[state].frame.length === 0 && next[state].under === 0, `${at}, ${state}: no part of the frame, on the page or under the pointer`, [next[state].frame, next[state].under]);
      for (const [view, seen] of [['today', now], ['new', next]]) check(seen[state].nav === 0 && !seen[state].tab.includes('a place'), `${at}, ${view}, ${state}: no place, by pointer or by Tab`, [seen[state].nav, seen[state].tab]);
      check(next[state].bar === 1, `${at}, ${state}: today's identity bar`);
      check(now[state].pressable.length > 0 && now[state].tab.length > 0, `${at}, ${state}: there is something to press`);
      same(`${at}, ${state}: what can be pressed is today's`, now[state].pressable, next[state].pressable);
      same(`${at}, ${state}: what Tab reaches is today's`, now[state].tab, next[state].tab);
      same(`${at}, ${state}: the saved words are today's`, now[state].saved, next[state].saved);
      same(`${at}, ${state}: as many integrity events as today`, now[state].events, next[state].events);
    }
    check(next['in progress'].events === 0, `${at}: starting it is no integrity event`, next['in progress'].events);
    same(`${at}: trying every way out is as many integrity events as today`, now.eventsAfterTries, next.eventsAfterTries);
    // And the count is the full screen's own account: a view the tries took out of full screen has an event for it.
    for (const [view, seen] of [['today', now], ['new', next]]) check(!seen.fullAtStart || seen.fullAfterTries || seen.eventsAfterTries >= 1, `${at}, ${view}: taken out of full screen by the tries is at least one integrity event`, [seen.fullAtStart, seen.fullAfterTries, seen.eventsAfterTries]);
    check(next.after, `${at}: the frame is back when it is turned in`);
  } catch (error) { check(false, `${at}: ran to its end`, String(error.message).split('\n').slice(0, 3).join(' ')); }
};
for (const width of Object.keys(SIZES)) await Promise.all(['course', 'practice'].map((kind) => compare(width, kind)));

/** Today's view, a practice test from the student's Start to the student's Submit. */
const takeOne = async (examType) => {
  const { context, page, errors } = await openStudent({ studentId: '910001', today: true, ...SIZES[1366] });
  await exam(page, 'createSecureExamSession', { examSessionId: `own-${examType}`, examType, title: 'A practice test', requiredQuestions: 2 });
  const places = () => page.locator('.mm-student-nav a:visible').count();
  const at = `${examType}, today`;
  await page.locator('.mm-student-nav').getByRole('link', { name: /^Tests/ }).first().click();
  await page.locator('[data-secure-session-status="not_started"]').getByRole('button', { name: 'Start' }).click();
  await page.locator('[data-secure-start-rules]').waitFor({ timeout: 30000 });
  check(await places() === 6, `${at}: before it starts the places are there, so a student may still go back`);
  await page.getByRole('button', { name: /^Start/ }).last().click();
  check(await waitFor(page, () => inTest(page)) && await places() === 0, `${at}: once it starts, none`);
  check(!(await byTab(page)).includes('a place'), `${at}: Tab reaches none`);
  await page.evaluate(() => window.history.back());
  for (const key of ['Escape', '/', '?', 'Control+k', 'Alt+1']) await page.keyboard.press(key);
  await page.waitForTimeout(700);
  check(await inTest(page) && await places() === 0, `${at}: Back and the keys leave the student in it`);
  // The student's own way out: every module's review, then Submit.
  const submit = page.getByRole('button', { name: 'Submit practice test' });
  for (let step = 0; step < 90 && !await submit.count(); step += 1) {
    const on = page.getByRole('button', { name: /^(Review and submit|Start module 2|Next)/ });
    await on.first().click({ timeout: 10000 });
    await page.waitForTimeout(150);
  }
  await submit.click();
  await page.locator('[data-secure-finished]').waitFor({ timeout: 30000 });
  await page.waitForTimeout(400);
  check(await places() === 6, `${at}: turned in, the places are back`);
  await page.getByRole('button', { name: 'Back to Tests & Exams' }).click();
  await page.locator('[data-secure-session-status="submitted"]').waitFor({ timeout: 30000 });
  check(await places() === 6 && errors.length === 0, `${at}: the exam's own way back still goes to the list`, errors);
  await context.close();
};
if (!ONLY || ONLY.includes('own')) {
  await Promise.all(['digitalSAT', 'act', 'tsia2', 'asvab'].map(async (examType) => {
    try { await takeOne(examType); } catch (error) { check(false, `${examType}, today: ran to its end`, String(error.message).split('\n').slice(0, 3).join(' ')); }
  }));
}
await browser.close();
if (failures.length) { console.error(`\n${failures.length} of ${checks} failed.`); process.exit(1); }
console.log(`\n${checks} checks passed.`);
process.exit(0);
