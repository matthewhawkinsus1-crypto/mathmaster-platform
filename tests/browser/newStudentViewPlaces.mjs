/*
 * MY PATH, RECOVERY, THE TEST CYCLE, TESTS AND REWARDS IN THE NEW STUDENT
 * VIEW, IN A BROWSER (the student view build, slice 6).
 *
 * With the build switch on (newStudentView.vite.config.mjs; the app's own
 * switch stays false), on a 1366 x 768 laptop and a 390 wide phone, light and
 * dark, each place:
 *   - has nothing axe reports (WCAG A and AA) and does not scroll sideways;
 *   - shows one way out, never none and never two, and one heading that names it;
 *   - has no control smaller than the design's 32 px (laptop) and 44 px (phone)
 *     that today's view does not have at that size.
 * Then what must be today's:
 *   - the reads and the server calls of opening each place, counted, are the
 *     same as in today's view;
 *   - by keyboard alone: a Recovery answer is saved, kept after leaving with
 *     the Up button and coming back; a My Path answer sends what it sends today;
 *   - grades 6 and 7 are offered no calculator in a My Path session;
 *   - on a phone, a Start that cannot start says why on the screen;
 *   - "Hide grade", pressed once on Grades, hides the grade on every place that shows one, each checked by name, and
 *     "Show grade" brings every one back;
 *   - leaving a started Test, class or practice, by the rail, the bottom bar, More, Tab, Back and a typed address: no
 *     way out that today does not have;
 *   - a secure practice test, once started, is today's screen: no frame, the
 *     same words, every control in the same place.
 *
 *   node tests/browser/newStudentViewPlaces.mjs [--shots=<dir>] [--part=looks,reads,recovery,room,path,hide,leave,secure]
 *
 * NEW_STUDENT_VIEW_HARNESS_ORIGIN names a running harness; without it one is
 * started and stopped (support/newStudentViewHarness.mjs).
 */
import { mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { auditAccessibility } from './accessibilityAudit.mjs';
import { newSchoolContext } from './teacherWorkflow/schoolClock.mjs';
import { arg, startNewStudentView } from './support/newStudentViewHarness.mjs';

const SHOTS = arg('shots');
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const { browser, origin } = await startNewStudentView();
const failures = [];
const check = (name, ok, detail = '') => {
  console.log(`${ok ? '✓' : '✗'} ${name}${ok || !detail ? '' : ` — ${detail}`}`);
  if (!ok) failures.push(name);
};
const LAPTOP = { width: 1366, height: 768 };
const PHONE = { width: 390, height: 844 };
const VIEWS = [[LAPTOP, false], [LAPTOP, true], [PHONE, false], [PHONE, true]].map(([size, dark]) => ({ size, dark, phone: size.width < 600, name: `${size.width}${dark ? ' dark' : ''}` }));

const openPage = async ({ size, dark = false, path, today = false, before = async () => {} }) => {
  const phone = size.width < 600;
  const context = await newSchoolContext(browser, { viewport: size, isMobile: phone, hasTouch: phone, colorScheme: dark ? 'dark' : 'light', reducedMotion: 'reduce', deviceScaleFactor: SHOTS ? 2 : 1 });
  await context.route('**/*', (route) => (/^((https?|wss?):\/\/(localhost|127\.0\.0\.1)[:/]|data:|blob:)/.test(route.request().url()) ? route.continue() : route.abort()));
  const page = await context.newPage();
  const errors = [];
  await before(page);
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(`${origin}${path}${path.includes('?') ? '&' : '?'}${today ? 'today=1&classic=1' : 'studentView=new'}`, { waitUntil: 'load', timeout: 180000 });
  return { context, page, errors };
};
const SCHOOL = 'reset=1&as=student&studentId=910975&recovery=p0&innerScreens=1';
const press = (page, words) => page.getByRole('button', { name: words }).first().click({ timeout: 15000 });
// The assignment page's own button, behind "Second chances"; today's result page has it in view.
const openRecovery = (words) => async (page) => {
  const go = page.getByRole('button', { name: words }).first();
  const section = page.getByRole('button', { name: /^Second chances/ }).last();
  await go.or(section).first().waitFor({ timeout: 60000 });
  // The page asks which late answers wait a moment after it opens, in both views. Left before that, one view had asked
  // and the other had not, and the count of what each asks differed by chance.
  await page.waitForFunction(() => window.__mmHarnessStore.stats().subscriptions.studentSubmissionReceipts, null, { timeout: 15000 });
  if (!(await go.isVisible())) await section.click();
  await go.click({ timeout: 15000 });
};
const PLACES = [
  { name: 'My Path', path: `/path?${SCHOOL}`, ready: 'text=Your Weekly Math Path', up: false },
  { name: 'My Path progress', path: `/path/progress?${SCHOOL}`, ready: 'text=Your progress over time', up: false },
  { name: 'Tests', path: `/tests?${SCHOOL}`, ready: '#exam-group-simulations', up: false },
  { name: 'Rewards', path: `/rewards?${SCHOOL}`, ready: '#practice-pass-heading', up: false },
  { name: 'Test Cycle', path: `/test-cycle/a-unit4-test-cycle?${SCHOOL}`, ready: '[data-test-cycle-stage="corrections"]', up: true },
  { name: 'Corrections', path: `/test-cycle/a-unit4-test-cycle?${SCHOOL}`, ready: '[data-test-cycle-corrections="working"] math-field', up: true, steps: (page) => press(page, 'Start Corrections') },
  { name: 'Recovery', path: `/assignments/a-recovery-c/results?${SCHOOL}`, ready: '[data-recovery-runner="assessment"] math-field', up: true, question: true, steps: openRecovery(/^Continue Exit ticket Recovery/) },
  { name: 'Recovery practice', path: `/assignments/a-recovery-b/results?${SCHOOL}`, ready: '[data-recovery-runner="practice"] math-field', up: true, question: true, steps: openRecovery(/^Practice for Exit ticket Recovery/) },
  { name: 'Path session', path: '/tests/browser/newStudentViewPlaces.html?kind=tool', ready: 'math-field', up: true, question: true },
  { name: 'Path session, plain question', path: '/tests/browser/newStudentViewPlaces.html?kind=generic', ready: 'math-field', up: true },
];
// A page opened as today's must be today's: nothing of the new frame, and Log Out in sight, which the new view keeps in
// its account menu. (A Path session is drawn on a page of its own, without the app's top.)
const todayIsDrawn = async (page, what) => {
  const seen = await page.evaluate(() => ({
    frame: document.documentElement.dataset.studentFrame || document.documentElement.dataset.questionLayout || null,
    parts: document.querySelectorAll('.sv-top, .sv-rail, .sv-bar, [data-student-place]').length,
    logOut: [...document.querySelectorAll('button')].some((element) => element.checkVisibility() && element.innerText.trim() === 'Log Out'),
    app: !window.location.pathname.startsWith('/tests/browser/'),
  }));
  check(`${what}: today's view is on screen where it is compared`, !seen.frame && !seen.parts && seen.logOut === seen.app, JSON.stringify(seen));
};
const openPlace = async (place, options) => {
  const opened = await openPage({ ...options, path: place.path });
  await place.steps?.(opened.page);
  await opened.page.waitForSelector(place.ready, { timeout: 60000 });
  if (!options.today) await opened.page.waitForFunction((question) => document.documentElement.dataset.studentFrame === 'drawn' && (!question || document.documentElement.dataset.questionLayout), Boolean(place.question), { timeout: 15000 });
  await opened.page.waitForTimeout(900);
  if (options.today) await todayIsDrawn(opened.page, `${place.name || 'Path session, answered'}, ${options.size.width}${options.dark ? ' dark' : ''}`);
  return opened;
};

// Opened from a button far down the page, a question must still be on the screen (a fault this slice had).
const opensAtItsTop = async (view) => {
  for (const place of PLACES.filter((entry) => entry.steps)) {
    const { context, page } = await openPlace(place, { size: { ...view.size, height: 600 } });
    const top = await page.evaluate(() => [scrollY, document.documentElement.scrollHeight - innerHeight]);
    check(`${place.name}, ${view.name}: opens at its top`, top[0] === 0 && top[1] > 0, JSON.stringify(top));
    await context.close();
  }
};

// On a slow connection the week's Start buttons are there before My Path knows which practice is ready. Pressed then, a
// session cannot start, and My Path says why above the list. The read of what is ready is held here, unanswered.
const holdWhatIsReady = (page) => page.route(/teacherWorkflow\/fakeFirestore\.js/, async (route) => {
  const response = await route.fetch();
  const text = await response.text();
  const body = text.replace(/traceCall\(['"]getDoc['"], ref\.path\);/, '$& if (ref.path.startsWith("pathCoverage/")) await new Promise(() => {});');
  if (body === text) throw new Error('the harness reads a document another way now: hold pathCoverage there');
  await route.fulfill({ response, body });
});
const startAnswers = async () => {
  const { context, page } = await openPlace(PLACES[0], { size: PHONE, before: holdWhatIsReady });
  const start = page.getByRole('button', { name: /^Start session [2-9] of/ }).last();
  await start.scrollIntoViewIfNeeded({ timeout: 15000 });
  await page.evaluate(() => window.scrollBy(0, 200));
  const from = await page.evaluate(() => scrollY);
  await start.click({ timeout: 15000 });
  const notice = page.locator('[data-student-place] [role="status"]').filter({ hasText: 'still checking which course practice is ready' });
  await notice.waitFor({ timeout: 15000 });
  await page.waitForTimeout(500);
  const seen = await notice.evaluate((element) => {
    const box = element.getBoundingClientRect();
    const over = document.elementFromPoint(box.x + 30, box.y + box.height / 2);
    return { top: Math.round(box.top), bottom: Math.round(box.bottom), clear: element.contains(over), bar: Math.round(document.querySelector('.sv-bar').getBoundingClientRect().top), head: Math.round(document.querySelector('.sv-top').getBoundingClientRect().bottom) };
  });
  check('My Path, 390: a Start that cannot start says why where the student is looking', from > 300 && seen.clear && seen.top >= seen.head && seen.bottom <= seen.bar, JSON.stringify([from, seen]));
  if (SHOTS) await page.screenshot({ path: `${SHOTS}/start-notice-phone.png` });
  await context.close();
};

// Each place that shows a student their own grade: the words around it, and in brackets the number or its mask.
const GRADED = [
  { name: 'Home', place: 'Home', at: '[data-student-next="home"]', says: /(\d+%|••)[^%•]*MathMaster/ },
  { name: 'Assignments', place: 'Assignments', at: '[data-next-grade]', says: /Zeros and Intercepts[^%•]*?(\d+%|••)/ },
  { name: 'Grades', place: 'Grades', at: '[data-hide-grade]', says: /Zeros and Intercepts[^%•]*?(\d+%|••)/ },
  { name: 'My Path, "Grade so far"', place: 'My Path', at: 'text=/^Grade so far$/i', says: /grade so far\s*([\d.]+|••)\s*\/ 100/i },
  { name: 'Test Cycle, its sentence', place: 'Test Cycle', at: '[data-test-cycle-stage] dl', says: /Your test was (\d+%|••) \(passing is 70%\)/ },
  { name: 'Test Cycle, the Test\'s score', place: 'Test Cycle', at: '[data-test-cycle-stage] dl', says: /Original Test\s*(\d+%|••)/ },
  { name: 'Test Cycle, the recorded grade', place: 'Test Cycle', at: '[data-test-cycle-stage] dl', says: /Recorded grade\s*(\d+%|••)/ },
  { name: 'Test Cycle, the Test\'s results', place: 'Test Cycle', at: '[data-results-score]', open: 'Review my Test', says: /Score\s*(\d+%|••)/i },
];
// A finished practice test's results, from Tests: the harness's review and its first practice test, made a finished ACT.
const practiceTestDone = (page) => page.route('**/innerScreensFixture.js*', async (route) => {
  const response = await route.fetch();
  let source = await response.text();
  for (const [was, is] of [
    [/examType: ["']courseTest["']/, "examType: 'act'"],
    [/sessions: \[/, "sessions: [{ ...practiceTest({ examSessionId: INNER_SCREENS_TEST_SESSION_ID, examType: 'act', title: 'ACT Math — done', status: 'submitted', answered: 10 }), feedbackReleased: true },"],
  ]) {
    if (!was.test(source)) throw new Error('innerScreensFixture.js no longer has the line this check changes');
    source = source.replace(was, is);
  }
  await route.fulfill({ response, body: source });
});
const estimateHidden = async (view) => {
  const { context, page, errors } = await openPage({ ...view, path: `/grades?${SCHOOL}`, before: practiceTestDone });
  const menu = (words) => page.locator('.sv-rail, .sv-bar').locator('a, button').filter({ hasText: words, visible: true }).first();
  const toggle = () => page.locator('[data-hide-grade]').first().click({ timeout: 60000 });
  const read = async () => {
    // Tests is in More on a phone. A page still taking its reads closes an open More, so it is opened again.
    const tests = page.locator('button, a, [role="menuitem"]').filter({ hasText: /^\W*Tests/, visible: true }).first();
    for (let i = 0; view.phone && i < 5 && !(await tests.isVisible()); i += 1) { await page.waitForTimeout(1500); await menu(/^\W*More\W*$/).click({ timeout: 15000 }); await page.waitForTimeout(500); }
    await tests.click({ timeout: 15000 });
    await press(page, 'See your results');
    await page.waitForSelector('#results-estimate', { timeout: 20000 });
    await page.waitForTimeout(500);
    const text = (await page.evaluate(() => document.querySelector('[data-student-place]').innerText)).replace(/\s+/g, ' ').replaceAll('•• grade hidden', '••');
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/estimate-${view.phone ? 'phone' : 'laptop'}-${text.includes('••') ? 'hidden' : 'shown'}.png` });
    await menu(/^\W*Grades/).click({ timeout: 15000 });
    return { estimate: text.match(/About (\d+–\d+|••) on the/)?.[1], says: / whole range is |is inside that range/.test(text), score: text.match(/Score (\d+%|••)/i)?.[1], count: /\d+ of \d+ questions? correct/.test(text), skills: text.match(/\d+ of \d+ correct/i)?.[0], basis: /Based on/.test(text) };
  };
  const before = await read();
  await toggle();
  const hidden = await read();
  await toggle();
  const after = await read();
  const seen = JSON.stringify([before, hidden, after]);
  check(`A practice test's results, ${view.name}: "Hide grade" hides the score, its count, the score estimate and what it says about a benchmark`, /^\d/.test(before.estimate) && before.says && before.count && hidden.estimate === '••' && !hidden.says && !hidden.count && hidden.score === '••', seen);
  check(`A practice test's results, ${view.name}: the skill counts stay`, Boolean(before.skills) && hidden.skills === before.skills && hidden.basis, seen);
  check(`A practice test's results, ${view.name}: "Show grade" brings it all back`, JSON.stringify(after) === JSON.stringify(before), seen);
  check(`A practice test's results, ${view.name}: no error`, !errors.length, errors.join(' | '));
  await context.close();
};

const hiddenEverywhere = async (view) => {
  const { context, page, errors } = await openPage({ ...view, path: `/grades?${SCHOOL}` });
  // By the page's own menu, as a student moves: a reload shows grades again, as today.
  const menu = (words) => page.locator('.sv-rail, .sv-bar').locator('a, button').filter({ hasText: words, visible: true }).first();
  const control = (words) => page.locator('main, [data-student-next]').locator('a, button').filter({ hasText: words, visible: true }).first();
  const go = async (place) => {
    if (place === 'Test Cycle') {
      await menu(/^\W*Assignments/).click({ timeout: 15000 });
      await control(/^\W*(Open Review|Unit 4 Test)/).click({ timeout: 15000 });
      const card = page.locator('[data-test-cycle-stage]').first();
      await card.or(control(/^\W*Open Review/)).first().waitFor({ timeout: 15000 });
      if (!(await card.isVisible())) await control(/^\W*Open Review/).click({ timeout: 15000 });
      await card.waitFor({ timeout: 15000 });
    } else await menu(new RegExp(`^\\W*${place}`)).click({ timeout: 15000 });
  };
  const read = async (place) => {
    const on = (selector) => page.locator(selector).first().isVisible();
    if (place.place !== 'Test Cycle') await go(place.place);
    else if (!(await on(place.at))) {
      if (!(await on('[data-test-cycle-stage]'))) await go(place.place);
      if (place.open) await press(page, place.open);
    }
    await page.locator(place.at).first().waitFor({ timeout: 20000 });
    await page.waitForTimeout(700);
    const text = await page.evaluate(() => (document.querySelector('[data-student-place]') || document.querySelector('main') || document.body).innerText.replace(/\s+/g, ' ').replaceAll('•• grade hidden', '••'));
    return text.match(place.says)?.[1] || `not said: ${text.slice(0, 300)}`;
  };
  const all = async () => { const seen = []; for (const place of GRADED) seen.push(await read(place).catch((error) => `not opened: ${error.message.split('\n')[0]}`)); return seen; };
  const toggle = async () => { await go('Grades'); await page.locator('[data-hide-grade]').first().click({ timeout: 30000 }); };
  await page.locator('[data-hide-grade]').first().waitFor({ timeout: 60000 });
  const before = await all();
  await toggle();
  const hidden = await all();
  await toggle();
  const after = await all();
  GRADED.forEach((place, index) => {
    check(`${place.name}, ${view.name}: "Hide grade" hides it`, /^\d/.test(before[index]) && hidden[index] === '••', JSON.stringify([before[index], hidden[index]]));
    check(`${place.name}, ${view.name}: "Show grade" brings it back`, /^\d/.test(before[index]) && after[index] === before[index], JSON.stringify([before[index], after[index]]));
  });
  check(`hiding grades, ${view.name}: no error`, !errors.length, errors.join(' | '));
  await context.close();
};

const measure = () => {
  const seen = (element) => element.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && element.getBoundingClientRect().width > 1;
  const words = (element) => (element.getAttribute('aria-label') || element.textContent).replace(/\s+/g, ' ').trim();
  return {
    sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    exits: [...document.querySelectorAll('[data-place-exit], .sv-top button[data-student-up]')].filter(seen).map(words),
    headings: [...document.querySelectorAll('h1')].filter((element) => element.checkVisibility()).map((element) => element.textContent),
    controls: [...document.querySelectorAll('[data-student-place] button, [data-authenticated-student-shell] button')].filter(seen).map((element) => ({ name: words(element), height: Math.round(element.getBoundingClientRect().height) })),
  };
};

// The h1s a screen reader hears: drawn, or hidden from sight only.
const mainHeadings = (page) => page.evaluate(() => [...document.querySelectorAll('h1')].filter((heading) => heading.checkVisibility({ visibilityProperty: true }) && !heading.closest('[aria-hidden="true"]')).map((heading) => heading.textContent.trim()));

const audit = async (view) => {
  for (const place of PLACES) {
    const label = `${place.name}, ${view.name}`;
    try {
      const { context, page, errors } = await openPlace(place, view);
      const seen = await page.evaluate(measure);
      // Opened by its address or by a button, a place is in the new look, and stays in it.
      check(`${label}: drawn in the new look`, await page.evaluate(() => document.querySelectorAll('[data-student-place]').length) === 1);
      check(`${label}: no sideways scroll`, seen.sideways <= 0, `${seen.sideways}px`);
      check(`${label}: ${place.up ? 'one way out' : 'a place has no Up'}`, seen.exits.length === (place.up ? 1 : 0), JSON.stringify(seen.exits));
      check(`${label}: drawn ${view.dark ? 'dark' : 'light'}`, await page.evaluate(() => document.documentElement.dataset.theme) === (view.dark ? 'dark' : 'light'));
      check(`${label}: a heading`, seen.headings.length >= 1, JSON.stringify(seen.headings));
      const main = await mainHeadings(page);
      let mainToday = 1;
      if (main.length > 1) {
        const before = await openPlace(place, { ...view, today: true });
        mainToday = (await mainHeadings(before.page)).length;
        await before.context.close();
      }
      check(`${label}: one main heading for a screen reader, or as many as today`, main.length >= 1 && main.length <= mainToday, JSON.stringify([main, mainToday]));
      const small = seen.controls.filter((control) => control.height < (view.phone ? 44 : 32));
      if (small.length) {
        const before = await openPlace(place, { ...view, today: true });
        const then = (await before.page.evaluate(measure)).controls;
        const worse = small.filter((control) => !then.some((entry) => entry.name === control.name && entry.height <= control.height));
        check(`${label}: no control smaller than the design that is not today's`, !worse.length, JSON.stringify(worse));
        await before.context.close();
      }
      if (view.phone && place.question) {
        // The question is a screen tall and starts below the page's own heading: its Submit once waited under a blank screen's end.
        const send = await page.evaluate(() => {
          const button = [...document.querySelectorAll('.portrait-action-bar button')].find((entry) => /^(Submit|Save answer)/.test(entry.textContent.trim()));
          const box = button?.getBoundingClientRect();
          const answer = document.querySelector('.portrait-action-bar')?.parentElement.querySelector('math-field')?.getBoundingClientRect();
          return box && answer ? { answer: Math.round(answer.height), above: Math.round(box.top - answer.bottom), bottom: Math.round(box.bottom), window: window.innerHeight } : null;
        });
        check(`${label}: the answer's box and Submit under it are on the screen as the question opens`, send !== null && send.bottom <= send.window && send.answer >= 40 && send.above >= 0, JSON.stringify(send));
      }
      const found = await auditAccessibility(page, { name: label, viewport: view.name });
      const violations = Object.values(found.details);
      check(`${label}: axe`, violations.length === 0, JSON.stringify(violations.map((entry) => [entry.ruleId, entry.targets, entry.examples[0]?.summary])).slice(0, 400));
      check(`${label}: no error`, !errors.length, errors.join(' | '));
      if (SHOTS) await page.screenshot({ path: `${SHOTS}/${place.name.toLowerCase().replace(/[^a-z]+/g, '-')}-${view.phone ? 'phone' : 'laptop'}${view.dark ? '-dark' : ''}.png` });
      await context.close();
    } catch (error) { check(`${label}: opens`, false, String(error.message).split('\n')[0]); }
  }
};

// What a place asks for: every document read, query, listener and server call, by name, from the page's start.
const asked = (page) => page.evaluate(() => {
  const { reads, queries, subscriptions, callables, clientWrites } = window.__mmHarnessStore.stats();
  return { reads, queries, subscriptions, callables, writes: clientWrites.map((entry) => entry.path || JSON.stringify(entry)).sort() };
});
// One read is gone, and not by this slice: today's Home, drawn for a moment before any of these, reads the Path's coverage
// for its Recommended skills, which the new Home leaves to My Path (slice 4).
const sameReads = async () => {
  for (const place of PLACES.filter((entry) => entry.path.startsWith('/') && !entry.path.startsWith('/tests/browser'))) {
    try {
      const [now, before] = await Promise.all([openPlace(place, { size: LAPTOP }), openPlace(place, { size: LAPTOP, today: true })]);
      await Promise.all([now, before].map(({ page }) => page.waitForTimeout(2500)));
      const [a, b] = await Promise.all([asked(now.page), asked(before.page)]);
      const differs = Object.keys(a).flatMap((kind) => [...new Set([...Object.keys(a[kind]), ...Object.keys(b[kind])])]
        .filter((key) => JSON.stringify(a[kind][key]) !== JSON.stringify(b[kind][key]) && !(kind === 'reads' && key.startsWith('pathCoverage/') && !a[kind][key])).map((key) => `${kind} ${key}: ${JSON.stringify(b[kind][key])} today, ${JSON.stringify(a[kind][key])} new`));
      const total = (value) => Object.values(value).reduce((sum, entry) => sum + Number(entry || 0), 0);
      check(`${place.name}: the same reads, listeners, calls and writes as today (${total(a.reads)} reads, ${total(a.queries)} queries, ${total(a.subscriptions)} listeners, ${total(a.callables)} calls, ${a.writes.length} writes)`, !differs.length, differs.join('; ').slice(0, 700));
      await Promise.all([now.context.close(), before.context.close()]);
    } catch (error) { check(`${place.name}: reads counted`, false, String(error.message).split('\n')[0]); }
  }
};

const focusOn = (page) => page.evaluate(() => { const element = document.activeElement; return element === document.body ? '' : (element?.getAttribute('aria-label') || element?.textContent || element?.localName || '').replace(/\s+/g, ' ').trim(); });
const tabTo = async (page, words, limit = 60) => {
  for (let i = 0; i < limit; i += 1) {
    if (words.test(await focusOn(page))) return true;
    await page.keyboard.press('Tab');
  }
  return false;
};
// A place's question has no strip of its own, so in full screen and in a short window (a laptop zoomed to 200%) the top
// bar stays: the way out, and the button that ends full screen, with the focus still on it.
const roomToLeave = async () => {
  for (const name of ['Recovery', 'Recovery practice', 'Path session']) {
    const place = PLACES.find((entry) => entry.name === name);
    const seen = (page) => page.evaluate(() => {
      const drawn = (selector) => [...document.querySelectorAll(selector)].filter((element) => element.checkVisibility({ visibilityProperty: true })).map((element) => (element.getAttribute('aria-label') || element.innerText).trim());
      return { full: Boolean(document.fullscreenElement), focus: (document.activeElement?.getAttribute('aria-label') || document.activeElement?.innerText || '').trim().slice(0, 30), buttons: drawn('[data-student-full-screen]'), ways: [...drawn('.sv-top button[data-student-up]'), ...drawn('[data-place-exit]')], rail: drawn('.sv-rail').length };
    });
    // The frame's page is a grid: a top bar left in the wrong column squeezes the question into what is over, with Submit or
    // the answer off the screen. So the bar and the question each have the window's width, and nothing in it is past the edge.
    const squeezed = (page) => page.evaluate(() => {
      const wide = document.documentElement.clientWidth;
      const box = (element) => { const { left, right } = element.getBoundingClientRect(); return [Math.round(left), Math.round(right)]; };
      const question = document.querySelector('.svp [data-place-question]');
      const controls = [...question.querySelectorAll('button, math-field, input')].filter((element) => element.checkVisibility({ visibilityProperty: true }) && element.getBoundingClientRect().width > 1);
      const wrong = [['the top bar', document.querySelector('.sv-top')], ['the question', question]].filter(([, element]) => { const [left, right] = box(element); return right - left < wide * 0.9; });
      return { controls: controls.length, wrong: [...wrong, ...controls.map((element) => [(element.innerText || element.tagName).trim().slice(0, 20), element]).filter(([, element]) => { const [left, right] = box(element); return left < 0 || right > wide; })].map(([name, element]) => `${name} ${box(element).join(' to ')} of ${wide}`) };
    });
    const fits = (found) => found.controls > 4 && found.wrong.length === 0;
    const { context, page } = await openPlace(place, { size: LAPTOP });
    const label = `${name}, 1366`;
    // From the top of the page: Tab past its end is the browser's own bar, and a page without the focus is refused full screen.
    await page.locator('.sv-top button[data-student-up]').focus();
    check(`${label}: Tab reaches Full screen`, await tabTo(page, /^Full screen$/, 60), await focusOn(page));
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.fullscreenElement, null, { timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(500);
    const during = await seen(page);
    const large = await squeezed(page);
    check(`${label}: in full screen the bar and the question have the window's width`, fits(large), JSON.stringify(large));
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name.toLowerCase().replace(/ /g, '-')}-full.png` });
    check(`${label}: in full screen, one "Exit full screen", still in focus, one way out, and no rail`, during.full && during.buttons.join() === 'Exit full screen' && during.focus === 'Exit full screen' && during.ways.length === 1 && during.rail === 0, JSON.stringify(during));
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => !document.fullscreenElement, null, { timeout: 5000 }).catch(() => {});
    await page.waitForTimeout(500);
    const after = await seen(page);
    check(`${label}: the same press ends it, and the page is as it was`, !after.full && after.buttons.join() === 'Full screen' && after.focus === 'Full screen' && after.rail > 0, JSON.stringify(after));
    await context.close();
    const small = await openPlace(place, { size: { width: 683, height: 384 } });
    const zoomed = await seen(small.page);
    if (SHOTS) await small.page.screenshot({ path: `${SHOTS}/${name.toLowerCase().replace(/ /g, '-')}-zoomed.png` });
    check(`${name}, a laptop at 200%: one way out`, zoomed.ways.length === 1, JSON.stringify(zoomed));
    const little = await squeezed(small.page);
    check(`${name}, a laptop at 200%: the bar and the question have the window's width`, fits(little), JSON.stringify(little));
    await small.context.close();
  }
};

const recoveryByKeyboard = async (view) => {
  const { context, page } = await openPlace(PLACES.find((place) => place.name === 'Recovery'), view);
  const label = `Recovery by keyboard, ${view.name}`;
  await page.locator('[data-recovery-runner] math-field').first().focus();
  await page.keyboard.type('3');
  check(`${label}: Tab reaches Save answer`, await tabTo(page, /^Save answer$/));
  await page.keyboard.press('Enter');
  const saved = await page.waitForSelector('[data-recovery-item-state="saved"]', { timeout: 15000 }).then(() => true, () => false);
  check(`${label}: the answer is saved to the account`, saved);
  const upWords = view.phone ? /^Back$/ : /^Up to |^Back to /;
  check(`${label}: Tab reaches the way out`, await tabTo(page, upWords, 120), await focusOn(page));
  await page.keyboard.press('Enter');
  check(`${label}: it leaves the Recovery for the assignment`, await page.waitForSelector('[data-recovery-runner]', { state: 'detached', timeout: 15000 }).then(() => true, () => false));
  check(`${label}: the question's layout goes with it`, await page.evaluate(() => !document.documentElement.dataset.questionLayout));
  if (view.phone) {
    await openRecovery(/^Continue Exit ticket Recovery/)(page);
    // The dock's arrows are today's own Next and Previous.
    const at = (number) => page.waitForFunction((which) => new RegExp(`Question ${which} of 3`).test(document.querySelector('[data-recovery-runner]')?.innerText || ''), number, { timeout: 5000 }).then(() => true, () => false);
    await press(page, 'Next question');
    const second = await at(2);
    await press(page, 'Previous question');
    check(`${label}: the dock's Next and Previous go to the next question and back`, second && await at(1), String(second));
  }
  if (!view.phone) {
    await openRecovery(/^Continue Exit ticket Recovery/)(page);
    check(`${label}: the answer is there on coming back`, await page.waitForSelector('[data-recovery-item-state="saved"]', { timeout: 15000 }).then(() => true, () => false));
    await press(page, 'Next question').catch(() => press(page, 'Next'));
    check(`${label}: Next is today's own`, /Question 2 of 3/.test(await page.locator('[data-recovery-runner]').innerText()));
    check(`${label}: the question frame counts with it`, await page.waitForFunction(() => /question 2 of 3/i.test(document.querySelector('[data-question-heading]')?.textContent || ''), null, { timeout: 5000 }).then(() => true, () => false));
  }
  await context.close();
};
// Corrections go back to the Test's own page, and that page to the list: each by the top bar's Up, today's buttons out of sight.
const cycleByKeyboard = async (view) => {
  const { context, page } = await openPlace(PLACES.find((place) => place.name === 'Corrections'), view);
  const label = `Corrections by keyboard, ${view.name}`;
  check(`${label}: Tab reaches Up`, await tabTo(page, /^Up to My assignment/, 120), await focusOn(page));
  await page.keyboard.press('Enter');
  check(`${label}: it is the Test's page again`, await page.waitForSelector('[data-test-cycle-stage="corrections"]', { timeout: 15000 }).then(() => true, () => false));
  check(`${label}: then Up to the list`, await tabTo(page, /^Up to Assignments/, 120), await focusOn(page));
  await page.keyboard.press('Enter');
  check(`${label}: and the list opens`, await page.waitForURL(/\/assignments(\?|$)/, { timeout: 15000 }).then(() => true, () => false), page.url());
  await context.close();
};
const pathSends = async ({ kind, size }) => {
  const sent = [];
  for (const today of [true, false]) {
    const place = { path: `/tests/browser/newStudentViewPlaces.html?kind=${kind}`, ready: 'math-field', question: kind === 'tool' };
    const { context, page } = await openPlace(place, { size, today });
    await page.locator('math-field').first().focus();
    await page.keyboard.type('1');
    await tabTo(page, kind === 'tool' ? /^Submit/ : /^Check my answer/);
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => window.__places.sent.length > 0, null, { timeout: 10000 }).catch(() => {});
    sent.push(await page.evaluate(() => JSON.stringify(window.__places.sent)));
    if (!today) {
      await tabTo(page, size.width < 600 && kind === 'tool' ? /Back to My Math Path/ : /^Up to |^Back to My Path/, 120);
      await page.keyboard.press('Enter');
      check(`Path session (${kind}), ${size.width}: the way out presses today's`, await page.evaluate(() => window.__places.left === 1 && !window.__places.went.length));
    }
    await context.close();
  }
  check(`Path session (${kind}), ${size.width}: an answer sends exactly what it sends today`, sent[0] !== '[]' && sent[0] === sent[1], `${sent[0]} | ${sent[1]}`.slice(0, 500));
};
const calculators = async () => {
  for (const [course, offered] of [['grade6', false], ['grade7', false], ['algebra1', true]]) for (const kind of ['tool', 'generic']) {
    const { context, page } = await openPlace({ path: `/tests/browser/newStudentViewPlaces.html?kind=${kind}&course=${course}`, ready: 'math-field', question: kind === 'tool' }, { size: LAPTOP });
    const found = await page.getByRole('button', { name: /calculator/i }).filter({ visible: true }).evaluateAll((buttons) => buttons.filter((button) => !/not available|no calculator/i.test(button.getAttribute('aria-label') || button.title || '')).map((button) => button.getAttribute('aria-label') || button.textContent));
    check(`${course}, Path session (${kind}): ${offered ? 'a calculator' : 'no calculator'}`, Boolean(found.length) === offered, JSON.stringify(found));
    await context.close();
  }
};
const secureTest = async (size) => {
  const look = async (today) => {
    const { context, page } = await openPlace(PLACES.find((place) => place.name === 'Tests'), { size, today });
    await press(page, 'Start');
    await press(page, 'Start test');
    // The frame's stylesheet lets the app use the whole window (`#root`, slice 1b), here too. That is the frame's, so
    // today's page is given it as well, and what is compared is everything else.
    if (today) await page.addStyleTag({ content: '#root { width: auto !important; max-width: none !important; border-inline: 0 !important; }' });
    await page.waitForSelector('text=/Question 1/', { timeout: 20000 });
    await page.waitForTimeout(1200);
    const seen = await page.evaluate(() => ({
      frame: document.documentElement.dataset.studentFrame || null,
      bars: document.querySelectorAll('.sv-top, .sv-rail, .sv-bar').length,
      layout: document.documentElement.dataset.questionLayout || null,
      controls: [...document.querySelectorAll('button, math-field, input, h1, h2')].filter((element) => element.checkVisibility()).map((element) => {
        const box = element.getBoundingClientRect(); const style = getComputedStyle(element);
        return [(element.getAttribute('aria-label') || element.textContent).replace(/\d+:\d\d/g, 'TIME').trim().slice(0, 60), Math.round(box.x), Math.round(box.y), Math.round(box.width), Math.round(box.height), style.fontSize, style.color, style.textAlign].join(' / ');
      }),
    }));
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/secure-${size.width}-${today ? 'today' : 'new'}.png` });
    await context.close();
    return seen;
  };
  const [before, now] = [await look(true), await look(false)];
  check(`A secure test, ${size.width}: no frame, no bar, no question layout`, !now.frame && !now.bars && !now.layout, JSON.stringify([now.frame, now.bars, now.layout]));
  const differs = now.controls.filter((entry, index) => entry !== before.controls[index]);
  check(`A secure test, ${size.width}: every control and heading is where it is today (${now.controls.length})`, before.controls.length > 5 && before.controls.length === now.controls.length && !differs.length, `${before.controls.length} today; ${differs.slice(0, 3).join(' ;; ')}`);
};

// A started Test, and every way a student might leave it, in both views. A class Test (its Test Cycle page) has no way
// out on the page at all. A practice Test (the Tests page) has today's row of buttons above it in today's view, so there
// the rule is only that the new view adds none.
const WAYS_OUT = /^(Home|Assignments|Grades|My (Math )?Path|Rewards|My Rewards|Tests|Tests & Exams|More|Up to .*|Back to .*|Back)\b/;
// The harness's Unit 4 Test is released already. This serves its card at the Test, not started.
const classTestReady = (page) => page.route('**/innerScreensFixture.js*', async (route) => {
  const response = await route.fetch();
  const [was, source] = ['examSessionId: testSessionId,', await response.text()];
  if (!source.includes(was)) throw new Error('innerScreensFixture.js no longer has the line this check changes');
  // The card's own is the last; the one before it is the record it is worked out from.
  const at = source.lastIndexOf(was);
  await route.fulfill({ response, body: `${source.slice(0, at)}examSessionId: 'places-class-test', stage: 'test', secure: true, canEnter: true, actionLabel: 'Start Test',${source.slice(at + was.length)}` });
});
const tryToLeave = async (kind, size) => {
  const attempt = async (today) => {
    // From Home by the page's own buttons, as a student arrives: the browser's Back then has a page of the app to go to.
    const { context, page } = await openPage({ size, today, path: `/?${SCHOOL}`, before: kind === 'class' ? classTestReady : undefined });
    const control = (words) => page.locator('button, a, [role="menuitem"]').filter({ hasText: words, visible: true }).first();
    if (kind === 'class') {
      await control(/^\W*(Open Review|Unit 4 Test)/).click({ timeout: 60000 });
      // On a phone the new Home opens the assignment page first; its button goes on to the Test Cycle.
      const start = page.getByRole('button', { name: 'Start Test' }).first();
      await start.or(control(/^\W*Open Review/)).first().waitFor({ timeout: 30000 });
      if (!(await start.isVisible())) await control(/^\W*Open Review/).click({ timeout: 15000 });
      await start.click({ timeout: 30000 });
    } else {
      const tests = control(/^\W*Tests/);
      const more = control(/^\W*More\W*$/);
      await tests.or(more).first().waitFor({ timeout: 60000 });
      // Home draws itself again as its reads arrive, which closes an open More.
      await page.waitForTimeout(4000);
      if (!(await tests.isVisible())) await more.click();
      await tests.click({ timeout: 15000 });
      await page.waitForSelector('#exam-group-simulations', { timeout: 30000 });
      await press(page, 'Start');
    }
    const asks = [];
    page.on('dialog', async (dialog) => { asks.push(dialog.type()); await dialog.accept().catch(() => {}); });
    const inTest = () => page.evaluate(() => Boolean(document.querySelector('[data-secure-focus-guard]')) && /Question 1/.test(document.body.innerText));
    const ways = () => page.evaluate((source) => [...document.querySelectorAll('a[href], button, [role="link"], [role="menuitem"], [role="tab"]')]
      .filter((element) => element.checkVisibility()).map((element) => (element.getAttribute('aria-label') || element.innerText || '').replace(/\s+/g, ' ').trim())
      .filter((words) => new RegExp(source).test(words)), WAYS_OUT.source);
    if (today) await todayIsDrawn(page, `Before a ${kind} Test, ${size.width}`);
    const seen = { framedBefore: await page.evaluate(() => document.querySelectorAll('.sv-top, .sv-rail, .sv-bar').length) };
    await page.getByRole('button', { name: /^Start test$/i }).last().click({ timeout: 15000 });
    await page.waitForSelector('text=/Question 1/', { timeout: 20000 });
    await page.waitForTimeout(1200);
    seen.started = await inTest();
    // The rail, the bottom bar, More, and any other control named after a place.
    seen.ways = await ways();
    seen.bars = await page.evaluate(() => document.querySelectorAll('.sv-top, .sv-rail, .sv-bar, .sv-more, [data-student-place]').length);
    // Tab, all the way round and back.
    const reached = new Set();
    for (let i = 0; i < 45; i += 1) { await page.keyboard.press(i < 30 ? 'Tab' : 'Shift+Tab'); reached.add((await focusOn(page)).replace(/\d+:\d\d/g, 'TIME').slice(0, 60)); }
    seen.reached = [...reached].sort();
    seen.reachedWays = seen.reached.filter((words) => WAYS_OUT.test(words));
    seen.afterTab = await inTest();
    // The browser's Back, twice.
    const address = page.url();
    seen.entries = await page.evaluate(() => window.history.length);
    for (let i = 0; i < 2; i += 1) { await page.evaluate(() => window.history.back()); await page.waitForTimeout(700); }
    seen.afterBack = await inTest() && page.url() === address;
    seen.toldOnBack = await page.getByText('Your test is still open').first().isVisible().catch(() => false);
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/leave-${kind}-${size.width}-${today ? 'today' : 'new'}.png` });
    // A typed address. The browser asks first, in both views, and a student who says yes has left, as today.
    await page.goto(`${origin}/grades?as=student&studentId=910975&innerScreens=1&${today ? 'today=1&classic=1' : 'studentView=new'}`, { waitUntil: 'load' });
    seen.asks = asks;
    await context.close();
    return seen;
  };
  const [before, now] = [await attempt(true), await attempt(false)];
  const name = `Leaving a started ${kind} Test, ${size.width}`;
  check(`${name}: the frame was there before it started, and the Test is running`, now.framedBefore > 0 && now.started && before.started, JSON.stringify([now.framedBefore, now.started, before.started]));
  check(`${name}: no rail, bottom bar, More or other way to a place`, !now.bars && (kind === 'class' ? !now.ways.length : JSON.stringify(now.ways) === JSON.stringify(before.ways)), JSON.stringify([now.bars, now.ways, before.ways]));
  check(`${name}: Tab reaches what it reaches today, and no place`, now.afterTab && !now.reachedWays.length && now.reached.length > 5 && JSON.stringify(now.reached) === JSON.stringify(before.reached), JSON.stringify([now.reachedWays, now.reached.filter((entry) => !before.reached.includes(entry)), before.reached.filter((entry) => !now.reached.includes(entry))]));
  check(`${name}: the browser's Back stays in the Test and says so`, now.afterBack && now.toldOnBack && before.afterBack && before.toldOnBack, JSON.stringify([now.afterBack, now.toldOnBack, now.entries, before.afterBack, before.toldOnBack, before.entries]));
  check(`${name}: a typed address is asked about first, as today`, now.asks.includes('beforeunload') && JSON.stringify(now.asks) === JSON.stringify(before.asks), JSON.stringify([now.asks, before.asks]));
};

// A Live Challenge joined from Grades: its lobby, an ordinary round, a full-screen round (a Rush, which keeps its own
// Exit), and the game cancelled by the teacher. The top bar has the way out, it goes where today's button goes, and the
// game says what it says today. This harness serves no rush graphs, so the Rush stays on its "Loading…".
// A real choice question of the Path bank, issued by the server's own code (as accessibilityCertification.mjs does).
const roundQuestion = async () => {
  const mathPath = createRequire(import.meta.url)('../../functions/lib/mathPath.js');
  const bank = new URL('../../functions/seeds/pathQuestionBank/', import.meta.url);
  for (const file of readdirSync(bank).filter((name) => name.endsWith('.json')).sort()) {
    const parsed = JSON.parse(readFileSync(new URL(file, bank), 'utf8'));
    for (const item of Array.isArray(parsed) ? parsed : (parsed.documents || parsed.items || parsed.questions || [])) {
      const made = await mathPath.instantiateQuestion(item, `places|${item.id}`);
      const plan = made?.question && mathPath.isChoiceOnlyPathQuestion(made.question) ? await mathPath.buildIssuePlan(made.question) : null;
      if (plan?.issuable) return { ...mathPath.buildSanitizedQuestion(made.question, { questionInstanceId: 'challenge_places-room_r1', attemptsAllowed: 1, attemptsUsed: 0, toolPayload: plan.toolPayload }), challengeRound: 0 };
    }
  }
  throw new Error('No choice question in the Path bank for the Live Challenge round.');
};
const liveChallenge = async (view) => {
  const room = { schemaVersion: 2, roomId: 'places-room', title: 'Period 3 Live Challenge', status: 'lobby', roundCount: 2, roundSeconds: 30, currentRound: -1, currentQuestion: null, roundStartedAt: null, roundEndsAt: null };
  const question = await roundQuestion();
  const game = async (today) => {
    const { context, page, errors } = await openPage({ ...view, today, path: `/grades?${SCHOOL}` });
    const set = (path, value) => page.evaluate(([where, what]) => window.__mmHarnessStore.set(where, what), [path, value]);
    await page.waitForFunction(() => window.__mmHarnessStore && document.querySelector('h1'), null, { timeout: 60000 });
    await page.waitForTimeout(3000);
    if (today) await todayIsDrawn(page, `Live Challenge, ${view.name}`);
    const join = async () => {
      await set('liveChallengeRooms/places-room', room);
      await set('liveChallengeRooms/places-room/players/places-player', { playerKey: 'places-player', alias: 'Swift Otter', joined: false, score: 0, correctCount: 0, roundsAnswered: 0, streak: 0, answeredRound: -1 });
      await set('liveChallengeInvites/910975', { roomId: 'places-room', title: room.title, alias: 'Swift Otter', playerKey: 'places-player', status: 'invited' });
      const enter = page.getByRole('button', { name: 'Enter Challenge Lobby' }).filter({ visible: true }).first();
      await enter.waitFor({ timeout: 20000 });
      await enter.focus();
      await page.keyboard.press('Enter');
      await page.getByText('Waiting for your teacher to start').first().waitFor({ timeout: 30000 });
      await page.waitForTimeout(1200);
    };
    await join();
    const look = (name) => page.evaluate((shot) => {
      const seen = (element) => element.checkVisibility({ visibilityProperty: true });
      const said = (element) => (element.getAttribute('aria-label') || element.innerText).replace(/\s+/g, ' ').trim();
      const up = document.querySelector('.sv-top button[data-student-up]');
      return { shot, up: up && seen(up) ? said(up) : null, back: [...document.querySelectorAll('.mm-gp-arena-page button')].filter((button) => seen(button) && /^(Back|Exit)/.test(said(button))).map(said), box: document.querySelector('[data-student-place]')?.dataset.studentPlace || null, says: document.querySelector('[data-mm-student-stage]')?.innerText.replace(/\s+/g, ' ').replace(/Back to Grades ?/g, '').trim(), wide: document.documentElement.scrollWidth > innerWidth };
    }, name);
    const shoot = async (name) => { if (SHOTS && !today) await page.screenshot({ path: `${SHOTS}/live-${name}-${view.name}.png` }); };
    const lobby = await look('lobby');
    await shoot('lobby');
    const leave = async () => {
      const button = today ? page.getByRole('button', { name: 'Back to Grades' }).first() : page.locator('.sv-top button[data-student-up]');
      await button.focus();
      await page.keyboard.press('Enter');
      await page.waitForTimeout(1500);
      return new URL(page.url()).pathname;
    };
    const left = await leave();
    await join();
    // Started two seconds ago by the page's own (school) clock.
    const started = async (more) => { const startsAt = await page.evaluate(() => Date.now()) - 2000; return { ...room, status: 'running', currentRound: 0, roundVersion: 1, roundState: 'open', phase: 'answering', startsAt, endsAt: startsAt + 600000, roundStartedAt: startsAt, roundEndsAt: startsAt + 600000, ...more }; };
    await set('liveChallengeRooms/places-room', await started({ roundToken: 'places-1', currentQuestion: question }));
    await page.locator('[role="radio"], input[type="radio"]').first().waitFor({ timeout: 30000 });
    await page.waitForTimeout(1200);
    const round = await look('round');
    await shoot('round');
    await set('liveChallengeRooms/places-room', await started({ roundToken: 'places-2', challengeMode: 'graphFeatureRush', currentQuestion: { questionInstanceId: 'challenge_places-room_r1', prompt: 'Tap each feature you are asked for.', challengeRound: 0 } }));
    await page.waitForSelector('.mm-rush-shell', { timeout: 30000 });
    await page.waitForTimeout(1200);
    const rush = await look('rush');
    await shoot('rush');
    const shell = await page.evaluate(() => { const box = document.querySelector('.mm-rush-shell').getBoundingClientRect(); const top = document.querySelector('.sv-top')?.getBoundingClientRect(); return { top: Math.round(box.top), under: top ? Math.round(top.bottom) : null }; });
    // What a student sees over the round that is not the round's, at points all over it.
    const over = await page.evaluate(() => {
      const round = document.querySelector('.mm-rush-shell');
      const box = round.getBoundingClientRect();
      const found = new Set();
      for (let x = box.left + 6; x < box.right; x += 24) for (let y = box.top + 6; y < box.bottom; y += 24) {
        const at = document.elementFromPoint(x, y);
        if (at && !round.contains(at)) found.add(`${at.tagName}.${String(at.className?.baseVal ?? at.className).split(' ')[0]} ${at.innerText?.slice(0, 30) || ''}`);
      }
      return [...found];
    });
    // Tab from the top bar, right round: nothing outside the round and the top bar takes the focus.
    const strays = [];
    await page.locator('.mm-rush-exit').focus();
    for (let step = 0; step < 40; step += 1) {
      await page.keyboard.press('Tab');
      const stray = await page.evaluate(() => { const at = document.activeElement; return !at || at === document.body || at.closest('.mm-rush-shell, .sv-top') ? null : (at.getAttribute('aria-label') || at.innerText || at.tagName).slice(0, 40); });
      if (stray && !strays.includes(stray)) strays.push(stray);
    }
    await set('liveChallengeRooms/places-room', await started({ roundVersion: 2, status: 'cancelled', roundState: 'closed' }));
    await page.getByText('This challenge was cancelled.').waitFor({ timeout: 15000 });
    await page.waitForTimeout(800);
    const cancelled = await look('cancelled');
    await shoot('cancelled');
    const leftAgain = await leave();
    await context.close();
    return { lobby, round, rush, shell, over, strays, cancelled, left, leftAgain, errors };
  };
  const before = await game(true);
  const now = await game(false);
  const name = `Live Challenge, ${view.name}`;
  const seen = JSON.stringify([now, before]);
  check(`${name}: the lobby's one way out is the top bar's, and names where it goes`, now.lobby.box === 'liveChallenge' && now.lobby.up === 'Up to Grades' && now.lobby.back.length === 0 && before.lobby.back.length === 1, seen);
  check(`${name}: it goes where today's button goes, from the lobby and from a cancelled game`, now.left === before.left && now.leftAgain === before.leftAgain && /grades/.test(now.left), seen);
  check(`${name}: the game says what it says today, lobby and cancelled`, Boolean(before.lobby.says) && now.lobby.says === before.lobby.says && now.cancelled.says === before.cancelled.says, seen);
  check(`${name}: in a round the top bar still has it, and today's button is not drawn twice`, now.round.up === 'Up to Grades' && !now.round.back.length && before.round.back.length === 1, seen);
  check(`${name}: over a full-screen round too, which starts under the top bar and keeps its own Exit`, now.rush.up === 'Up to Grades' && now.rush.back.join() === before.rush.back.join() && now.shell.top === now.shell.under, seen);
  check(`${name}: nothing of the page is drawn over a full-screen round, but what is today`, now.over.every((seenOver) => before.over.includes(seenOver)), JSON.stringify([now.over, before.over]));
  check(`${name}: Tab reaches nothing behind a full-screen round, but what it does today`, now.strays.every((stray) => before.strays.includes(stray)), JSON.stringify([now.strays, before.strays]));
  check(`${name}: no sideways scroll, no error`, !now.lobby.wide && !now.round.wide && !now.cancelled.wide && !now.errors.length, seen);
};

// `--part=looks,reads,…` runs some of them.
const runs = Object.entries({
  ...Object.fromEntries(VIEWS.map((view) => [`looks ${view.name}`, () => audit(view)])),
  reads: sameReads,
  recovery: async () => {
    await startAnswers();
    await opensAtItsTop(VIEWS.find((entry) => entry.phone));
    for (const view of VIEWS.filter((entry) => !entry.dark)) { await recoveryByKeyboard(view); await cycleByKeyboard(view); } },
  room: roomToLeave,
  hide: async () => { for (const view of VIEWS.filter((entry) => !entry.dark)) { await hiddenEverywhere(view); await estimateHidden(view); } },
  path: async () => { for (const size of [LAPTOP, PHONE]) for (const kind of ['tool', 'generic']) await pathSends({ kind, size }); },
  'leave class': async () => { for (const size of [LAPTOP, PHONE]) await tryToLeave('class', size); },
  'leave practice': async () => { for (const size of [LAPTOP, PHONE]) await tryToLeave('practice', size); },
  live: async () => { for (const view of VIEWS.filter((entry) => !entry.dark)) await liveChallenge(view); },
  secure: async () => { await calculators(); await secureTest(LAPTOP); await secureTest(PHONE); },
}).filter(([name]) => !arg('part') || arg('part').split(',').some((part) => name.startsWith(part))).map(([, run]) => run);
let next = 0;
await Promise.all([0, 1, 2, 3].map(async () => {
  while (next < runs.length) {
    const run = runs[next];
    next += 1;
    try { await run(); } catch (error) { check('a journey runs to its end', false, String(error.stack || error).slice(0, 400)); }
  }
}));
await browser.close();
console.log(failures.length ? `\n${failures.length} failed` : '\nAll passed.');
process.exit(failures.length ? 1 : 0);
