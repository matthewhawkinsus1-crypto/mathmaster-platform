// Student pass 3, Batches 5 and 7 — "where you stand, and room to work":
// the assignment screen's chrome in the REAL App (in-memory Firebase).
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs
//   node tests/browser/teacherWorkflow/assignmentChromeJourneys.mjs
//
// Each journey is a student, 910002 (synthetic), on today's lesson
// (`?questions=real`), at 1366×768 and/or 390×844:
//
//   room        the navigator starts as one compact row on both sizes; the
//               sticky chrome ends by y=240 on a Chromebook (y=301 before),
//               and a phone question gets at least 480px (373px before),
//               less the save line under it (W7-8).
//   phoneRow    phone: back, Previous and Next are 44px; no text in the
//               navigator under 12px; with "Show progress" open the question
//               numbers are 44px too (RUN-15).
//   focusView   "Show progress" and "Focus view", pressed with a real pointer,
//               leave the work where it was on screen (RUN-7).
//   tabClear    Chromebook, keyboard only: Tab through a Number Line question
//               (a legacy type; its "Show a hint" sits in the context panel
//               right under the task card) and no stop of the question is under
//               the sticky task card or the navigator (CI09: the keyboard
//               sweep's host had no navigator and read two stops as covered).
//   warmup      phone, Warm-Up open: no banner over the task card, the time is
//               in the section pill, no toast over Submit, Submit can be
//               tapped; from Classwork the status chip offers the Warm-Up (RUN-14).
//   carriedIn   both sizes: "Warm-Up is active" and "Exit ticket (DOL) is
//               open" are raised on Home; pressing Start closes each as the
//               student arrives (it stayed on for ten seconds, over the
//               work). A student whose plan hides countdowns is told, without
//               the time left.
//   warmupBand  Chromebook, Warm-Up open, the page scrolled: in Classwork the
//               yellow band stays, with the navigator below it, and Previous,
//               the question list and Next can be pressed (it lay over them);
//               in the Warm-Up there is no band, and its time is in the
//               section pill.
//   cleanEdges  Chromebook, a tool question scrolled halfway: nothing of the
//               work shows beside or through the pinned task card and the work
//               bar (both were narrower than the work, and see-through).
//   statusChip  phone: a late lesson and a closed one say so in the chip, and
//               the chip opens the full line (NAV-5).
//   sections    Classwork the teacher closed reads "Closed by your teacher"
//               and still opens, read-only; the Exit ticket (DOL) tab is
//               focusable, says when it opens, and pressing it shows why (RUN-8).
//   warmupWarnings  with "Show progress" open, the Warm-Up's time and its
//               2:00 warning are still in the navigator.
//   dolTimer    an open Exit ticket (DOL) warns a student without extra time
//               at 2:00 and 0:30 (a student with extra time is counted
//               against their own close, decision D7) in an
//               assertive region, shows seconds in its last minute and says
//               unfinished answers are not turned in (RUN-10).
//   lobbyInvite the teacher opens a Live Challenge lobby while the student is
//               inside the lesson, away from Home: a Chromebook shows the
//               invite banner, a phone's status chip says "Challenge lobby
//               open"; either way "Enter Challenge Lobby" takes the student
//               to the lobby (NAV-25). When the game is over, the line that
//               names its rewards can be read on its card. The game's screen reads snapshot
//               metadata the plain harness does not fake, so this journey
//               runs on the accessibility App harness (the same App and
//               fixture, metadata filled in):
//                 TEACHER_HARNESS_PORT=5189 npx vite --config tests/browser/accessibilityAppHarness.vite.config.mjs
//               (LIVE_CHALLENGE_HARNESS_ORIGIN, default http://127.0.0.1:5189).
//
// ON THE NEW STUDENT VIEW (studentView.mjs) the same questions are asked of a different layout. A Chromebook has
// three columns, the task, the work and the tools, under one list of questions that is always in sight: so there is no
// "Show progress" there (focusView asks that the list is in sight), the task and the work stand side by side (cleanEdges
// asks only that nothing shows through them), a comparison's Submit comes under its answers (comparisonInView), and the
// work's narrower column may take three cards on two rows (operationBoxes asks for its boxes only). What a banner says
// on today's Chromebook, the Warm-Up's time or an open lobby, is in the top bar and in the chip a phone has.
//
// ONLY=room,warmup runs some. Exit code 1 on any failure.

import { newSchoolContext } from './schoolClock.mjs';
import { NEW_VIEW, openFromHome, placeControl, showQuestionList, studentSignedIn } from './studentView.mjs';

const { chromium } = await import('../guardedBrowser.mjs');

const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const LIVE_CHALLENGE_ORIGIN = process.env.LIVE_CHALLENGE_HARNESS_ORIGIN || 'http://127.0.0.1:5189';
const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
const STUDENT = '910002';
// A classmate in the same class with no extra time (fixture: no profile).
const NO_EXTRA_TIME = '910003';
const LESSON = 'a-today';
const CLASS_IDS = ['c-alg2-p3', 'c-lab-p3'];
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

/**
 * Signs the student in on a fresh school, applies `prepare` to the harness
 * database (before the lesson opens), and opens today's lesson.
 */
const openLesson = async (device, { params = {}, prepare = null, prepareArgs = {}, button = /^(Continue|Resume Question|Start)/, group = null, student = STUDENT, origin = ORIGIN } = {}) => {
  const context = await newSchoolContext(browser, { viewport: device.viewport, isMobile: device.isMobile, hasTouch: device.hasTouch });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${device.name}: page error ${error.message}`));
  const search = new URLSearchParams({ reset: '1', as: 'student', studentId: student, questions: 'real', ...params });
  await page.goto(`${origin}/tests/browser/teacherWorkflow/index.html?${search}`, { timeout: 180000 });
  await studentSignedIn(page);
  await page.waitForTimeout(800);
  if (prepare) {
    await page.evaluate(prepare, { lesson: LESSON, student: STUDENT, classIds: CLASS_IDS, ...prepareArgs });
    await page.waitForTimeout(600);
  }
  if (group && NEW_VIEW) await openClosedLesson(page);
  else if (group) { await page.getByRole('button', { name: group }).first().click(); await page.waitForTimeout(400); }
  if (NEW_VIEW && !group) await openFromHome(page, button);
  else if (!NEW_VIEW) await page.getByRole('button', { name: button }).first().click();
  await page.locator('.mathmaster-question-stage').first().waitFor({ timeout: 60000 });
  await page.waitForTimeout(1500);
  return { context, page };
};

// A closed lesson on the new view: its row, on whichever of the Assignments' tabs has it, then its page's own button.
async function openClosedLesson(page) {
  await (await placeControl(page, 'Assignments')).click();
  const row = page.locator(`[data-next-row="${LESSON}"]:visible`).first();
  await page.locator('.svn-tab').first().waitFor();
  for (const tab of await page.locator('.svn-tab').all()) {
    await tab.click();
    await page.waitForTimeout(300);
    if (await row.count()) break;
  }
  await row.click();
  await page.getByRole('button', { name: /^Second chances/ }).filter({ visible: true }).first().click();
  await page.getByRole('button', { name: /^Try these questions again/ }).filter({ visible: true }).first().click();
}

const workTop = (page) => page.evaluate(() => {
  const stage = document.querySelector('.mathmaster-question-stage');
  const work = stage?.querySelector('[data-work-view-focus="true"]') || stage?.querySelector('.math-tool-workspace') || stage;
  return work.getBoundingClientRect().top;
});
// A real pointer, where the button is: no scroll-into-view first.
const pointerClick = async (page, locator) => {
  const box = await locator.boundingBox();
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
};
const tapReaches = (page, selector) => page.evaluate((target) => {
  const element = [...document.querySelectorAll(target)].find((candidate) => candidate.getBoundingClientRect().height > 0);
  if (!element) return false;
  const box = element.getBoundingClientRect();
  const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
  return Boolean(hit && (hit === element || element.contains(hit)));
}, selector);
// The lesson's Classwork is one question of the journey's own (merged over what a stored question carries), and nothing is answered yet.
const askOnly = ({ lesson, student, question }) => {
  const store = window.__mmHarnessStore;
  const sections = store.get(`assignments/${lesson}`).sections.map((section) => (section.role === 'classwork'
    ? { ...section, questions: [{ prompt: 'Complete the activity.', ...question, questionId: `${lesson}-only`, activityRole: 'classwork' }] }
    : section));
  store.update(`assignments/${lesson}`, { sections });
  const grades = store.get(`grades/${student}`) || {};
  store.update(`grades/${student}`, { gradesByAssignment: { ...(grades.gradesByAssignment || {}), [lesson]: {} } });
};
// One question in Classwork, the Warm-Up over, on a Chromebook.
const openOnly = (question) => openLesson(CHROMEBOOK, { params: { p3StartMin: '40' }, prepare: askOnly, prepareArgs: { question } });
// A Chromebook's window, and about what Chrome's and ChromeOS's bars leave of it.
const CHROMEBOOK_HEIGHTS = [768, 633];
const setHeight = async (page, height) => {
  await page.setViewportSize({ width: 1366, height });
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
};

const clearLesson = ({ lesson, student }) => {
  const grades = window.__mmHarnessStore.get(`grades/${student}`) || {};
  window.__mmHarnessStore.update(`grades/${student}`, { gradesByAssignment: { ...(grades.gradesByAssignment || {}), [lesson]: {} } });
};

/* ---------------------------------------------------------------- room */
if (wanted('room')) {
  for (const device of [CHROMEBOOK, PHONE]) {
    const { context, page } = await openLesson(device);
    const nav = await page.evaluate(() => {
      const element = document.querySelector('.mathmaster-assignment-unified-nav');
      const anchor = document.querySelector('.mathmaster-desktop-question-anchor');
      const stage = document.querySelector('.mathmaster-question-stage');
      const work = stage?.querySelector('[data-work-view-focus="true"]') || stage?.querySelector('.math-tool-workspace');
      const bar = [...document.querySelectorAll('.mathmaster-desktop-action-bar, .portrait-action-bar')].find((candidate) => candidate.getBoundingClientRect().height > 0);
      return {
        compact: element.classList.contains('is-collapsed'),
        height: element.getBoundingClientRect().height,
        chromeEnd: anchor?.getBoundingClientRect().height ? anchor.getBoundingClientRect().bottom : null,
        workTop: work?.getBoundingClientRect().top,
        barTop: bar?.getBoundingClientRect().top,
        // The whole question on one screen: its work and the bar under it end inside the window.
        wholeQuestionShown: Boolean(work && bar) && work.getBoundingClientRect().top >= 0 && bar.getBoundingClientRect().bottom <= window.innerHeight + 1,
        // The lines under the question ("Draft saved." …). On a phone they
        // share the stage with it and the question gives up their height.
        statusHeight: stage?.querySelector('.mathmaster-question-stage-status')?.getBoundingClientRect().height || 0,
        text: element.innerText.replace(/\s+/g, ' '),
      };
    });
    if (NEW_VIEW && device === CHROMEBOOK) check(await page.locator('.mathmaster-question-number').first().isVisible() && !(await page.locator('.mathmaster-focus-view-button').isVisible()), `${device.name}: the question list is in sight, with nothing to open`);
    else check(nav.compact, `${device.name}: the navigator opens as one compact row`);
    check(!/if submitted now|on-time access|personalized versions/i.test(nav.text), `${device.name}: no grade projection or program words in the navigator`, nav.text.slice(0, 120));
    if (device === PHONE) {
      check(nav.height <= (NEW_VIEW ? 73 : 64), `${device.name}: the navigator is one row`, `${Math.round(nav.height)}px (179px before)`);
      // 480px is what the compact chrome leaves the question (499px measured,
      // 373px before it). Since W7-8 the save line under the question is on
      // the phone's screen too, and takes its own height from the question:
      // the chrome's room is the question's plus that line's, and the line
      // is one line, not a block (a 200%-text notice is capped elsewhere).
      const room = nav.barTop - nav.workTop;
      check(nav.statusHeight <= 40, `${device.name}: the lines under the question take one line's height`, `${Math.round(nav.statusHeight)}px`);
      check(room + nav.statusHeight >= 480, `${device.name}: the question gets at least 480px, less the save line under it`, `${Math.round(room)}px + ${Math.round(nav.statusHeight)}px for the line, work y=${Math.round(nav.workTop)} (373px at y=410 before)`);
    } else {
      // The chrome must not take the question's room. Where the page scrolls it is pinned by y=240; where the
      // whole question is on one screen (it is, since the cards and chips above the work went on 2026-12-02) the
      // page has nowhere further to scroll, and the chrome ends wherever it sits with the question under it.
      check(nav.chromeEnd != null && (nav.chromeEnd <= 240 || nav.wholeQuestionShown), `${device.name}: the sticky chrome ends by y=240, or the whole question is on the screen`, `y=${Math.round(nav.chromeEnd)}, whole question shown: ${nav.wholeQuestionShown} (y=301 before)`);
    }
    await context.close();
  }
}

/* --------------------------------------------------------- graphFits */
// graphFits: a question's own graph can be seen whole at some place of the scroll, between the pinned task and the
// work bar. An inline height switched the app's cap off, so at 633 a Graphing Lines graph was 85% there at best and
// Interpret a Point's, under a two-line task, 71%. On a phone held sideways the graph keeps a size that can be read.
if (wanted('graphFits')) {
  const { QUESTION_TYPE_CATALOG } = await import('../../../src/platform/contract/questionTypeCatalog.js');
  for (const type of ['graphing', 'graphStory', 'multiAnswer', 'contextInterpretation']) {
    const { context, page } = await openOnly({ ...QUESTION_TYPE_CATALOG[type].example, type });
    for (const height of CHROMEBOOK_HEIGHTS) {
      await setHeight(page, height);
      const graph = await page.evaluate(async (newView) => {
        const plane = document.querySelector('.mathmaster-question-stage svg.mathmaster-responsive-canvas[data-mm-plane]');
        if (!plane) return null;
        const tall = plane.getBoundingClientRect().height;
        let shown = 0;
        for (let y = 0; y < document.documentElement.scrollHeight; y += 12) {
          window.scrollTo(0, y);
          await new Promise((resolve) => { requestAnimationFrame(resolve); });
          const box = plane.getBoundingClientRect();
          if (newView) {
            // Its own column: what is seen of it is what nothing lies over, down its middle.
            const across = box.left + box.width / 2;
            let clear = 0;
            for (let y2 = 2; y2 < tall; y2 += 4) { const hit = document.elementFromPoint(across, box.top + y2); if (hit && (plane.contains(hit) || hit.contains(plane))) clear += 4; }
            shown = Math.max(shown, Math.min(clear, tall));
            continue;
          }
          const top = document.querySelector('.mathmaster-desktop-question-anchor').getBoundingClientRect().bottom;
          const foot = document.querySelector('.mathmaster-desktop-action-bar').getBoundingClientRect().top;
          shown = Math.max(shown, Math.min(box.bottom, foot) - Math.max(box.top, top));
        }
        return { tall: Math.round(tall), shown: Math.round(shown) };
      }, NEW_VIEW);
      check(graph && graph.tall >= 220 && graph.shown >= graph.tall * 0.97, `1366×${height}: the ${type} graph can be seen whole`, `${graph?.shown} of ${graph?.tall}px`);
    }
    await context.close();
  }
  const { context, page } = await openLesson({ viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true }, { params: { p3StartMin: '40' }, prepare: askOnly, prepareArgs: { question: { ...QUESTION_TYPE_CATALOG.graphing.example, type: 'graphing' } } });
  const sideways = await page.evaluate(() => document.querySelector('.mathmaster-question-stage svg.mathmaster-responsive-canvas[data-mm-plane]')?.getBoundingClientRect().height || 0);
  check(sideways >= 300, 'phone 844×390, held sideways: the graph keeps a size that can be read', `${Math.round(sideways)}px tall`);
  await context.close();
}

/* ------------------------------------------------------------ phoneRow */
if (wanted('phoneRow')) {
  const { context, page } = await openLesson(PHONE);
  const sizes = await page.evaluate((newView) => {
    const nav = document.querySelector('.mathmaster-assignment-unified-nav');
    // (The new view has Previous and Next beside Submit, under the thumb.)
    const size = (selector, anywhere = false) => {
      const element = [...(anywhere ? document : nav).querySelectorAll(selector)].find((candidate) => candidate.getBoundingClientRect().height > 0);
      const box = element?.getBoundingClientRect();
      return box ? [Math.round(box.width), Math.round(box.height)] : null;
    };
    return { back: size('.mathmaster-unified-nav-back'), previous: size('button[aria-label="Previous question"]', newView), next: size('button[aria-label="Next question"]', newView), place: nav.querySelector('.mathmaster-collapsed-current-location')?.innerText.replace(/\s+/g, ' ') };
  }, NEW_VIEW);
  const more = page.locator('.mathmaster-assignment-status-chip');
  const moreBox = await more.boundingBox();
  sizes.more = moreBox ? [Math.round(moreBox.width), Math.round(moreBox.height)] : null;
  for (const [name, box] of Object.entries({ back: sizes.back, Previous: sizes.previous, Next: sizes.next, More: sizes.more })) {
    check(box && box[0] >= 44 && box[1] >= 44, `${PHONE.name}: ${name} is at least 44×44`, JSON.stringify(box));
  }
  check(/Classwork\s*Q1 of 2/.test(sizes.place || ''), `${PHONE.name}: the row says the section and "Q1 of 2"`, sizes.place);
  const smallText = (await page.evaluate(() => {
    const nav = document.querySelector('.mathmaster-assignment-unified-nav');
    return [...nav.querySelectorAll('*')]
      .filter((element) => element.getBoundingClientRect().height > 0 && [...element.childNodes].some((node) => node.nodeType === 3 && node.textContent.trim()))
      .map((element) => [element.textContent.trim().slice(0, 20), parseFloat(getComputedStyle(element).fontSize)]);
  })).filter(([, px]) => px < 12);
  check(!smallText.length, `${PHONE.name}: no navigator text under 12px`, JSON.stringify(smallText));
  // "More" is where a phone finds the grade and Support tools (the header
  // that carries them is hidden on a phone).
  check(/More/.test(await more.innerText()), `${PHONE.name}: with nothing urgent, the chip says "More"`);
  await more.click();
  await page.waitForTimeout(300);
  const panel = page.locator('#mathmaster-assignment-status-panel');
  check(/Grade so far: \d+%/.test(await panel.innerText().catch(() => '')), `${PHONE.name}: More shows "Grade so far"`);
  check(await panel.getByRole('button', { name: /Support tools/ }).isVisible().catch(() => false), `${PHONE.name}: More shows Support tools`);
  await more.click();
  await page.waitForTimeout(200);
  await page.locator('.mathmaster-focus-view-button').click();
  await page.waitForTimeout(500);
  const numbers = await page.evaluate(() => [...document.querySelectorAll('.mathmaster-question-number')].map((button) => {
    const box = button.getBoundingClientRect();
    return [Math.round(box.width), Math.round(box.height)];
  }));
  check(numbers.length > 0 && numbers.every(([width, height]) => width >= 44 && height >= 44), `${PHONE.name}: with progress shown, question numbers are 44px`, JSON.stringify(numbers));
  const smallExpanded = (await page.evaluate(() => {
    const nav = document.querySelector('.mathmaster-assignment-unified-nav');
    return [...nav.querySelectorAll('.mathmaster-section-tab small, .mathmaster-current-section-summary span, .mathmaster-section-tab-label')]
      .map((element) => [element.textContent.trim().slice(0, 20), parseFloat(getComputedStyle(element).fontSize)]);
  })).filter(([, px]) => px < 12);
  check(!smallExpanded.length, `${PHONE.name}: tab and progress text at least 12px`, JSON.stringify(smallExpanded));
  // The locked tab's reason, and the button that closes it, on a phone.
  // (Playwright will not click an aria-disabled button; a student can.)
  await page.locator('.mathmaster-section-tab', { hasText: 'Exit ticket (DOL)' }).focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  const closeNote = await page.locator('.mathmaster-section-lock-note button').boundingBox();
  check(closeNote && closeNote.width >= 44 && closeNote.height >= 44, `${PHONE.name}: the reason's close button is 44×44`, JSON.stringify(closeNote && [Math.round(closeNote.width), Math.round(closeNote.height)]));
  await context.close();
}

/* ---------------------------------------------------- noEmptyFormula */
// noEmptyFormula: a question to solve with no formula of its own draws no empty box under its heading; one with a
// formula still shows it.
if (wanted('noEmptyFormula')) {
  for (const [name, formula] of [['with no formula', undefined], ['with a formula', 'A = l*w']]) {
    const { context, page } = await openOnly({ type: 'literal', prompt: 'Solve 5x − 5 = 20 for x.', solveFor: 'x', acceptedAnswers: ['5'], ...(formula ? { formula } : {}) });
    for (const height of CHROMEBOOK_HEIGHTS) {
      await setHeight(page, height);
      // Every box between the heading and the answer that has a background of its own: its words, if any.
      const boxes = await page.evaluate(() => {
        const heading = [...document.querySelectorAll('.mathmaster-question-stage h2')].find((element) => element.textContent === 'Literal Equations');
        return [...heading.parentElement.children]
          .filter((element) => element !== heading && !element.querySelector('math-field') && element.getBoundingClientRect().height > 8 && getComputedStyle(element).backgroundColor !== 'rgba(0, 0, 0, 0)')
          .map((element) => element.textContent.trim());
      });
      check(boxes.every(Boolean), `1366×${height}: no empty box, ${name}`, JSON.stringify(boxes));
      if (formula) check(boxes.length === 1, `1366×${height}: the formula is shown, ${name}`, JSON.stringify(boxes));
    }
    await context.close();
  }
}

/* ----------------------------------------------------------- focusView */
/*
 * HOW STILL IS "IN PLACE": 3px. The navigator's toggle scrolls the page by
 * however far the work moved (useAssignmentNavigatorToggle.js), but a page
 * already at its bottom can only scroll as far as it grew, and
 * `.mathmaster-assignment-screen`'s min-height (one window) absorbs any
 * growth that only fills it. On the fixture's Wednesday Dec 9 the assignment
 * shell was 766.17px against 768px, so opening the progress panel (+63.08px)
 * grew the page 61.25px and left the work 2.08px lower — invisible, but over
 * the 2px this allowed, and only on that date (the school clock is "the most
 * recent Wednesday", so it failed every run for a week). What RUN-7 fixed was
 * the work jumping by the panel's whole height (60px and more); 3px still
 * catches that.
 */
const WORK_IN_PLACE_PX = 3;
if (wanted('focusView') && NEW_VIEW) {
  const { context, page } = await openLesson(CHROMEBOOK);
  check(await page.locator('.mathmaster-section-tab').first().isVisible() && await page.locator('.mathmaster-question-number').first().isVisible(), `${CHROMEBOOK.name}: the sections and the questions are in sight all the time`);
  await context.close();
} else if (wanted('focusView')) {
  for (const questions of ['real', 'systems']) {
    const { context, page } = await openLesson(CHROMEBOOK, { params: { questions } });
    const toggle = page.locator('.mathmaster-focus-view-button');
    const before = await workTop(page);
    await pointerClick(page, toggle);
    await page.waitForTimeout(600);
    const shown = await workTop(page);
    check(Math.abs(shown - before) <= WORK_IN_PLACE_PX, `${CHROMEBOOK.name} (${questions}): "Show progress" leaves the work in place`, `${before.toFixed(2)} → ${shown.toFixed(2)}`);
    await pointerClick(page, toggle);
    await page.waitForTimeout(600);
    const focused = await workTop(page);
    check(Math.abs(focused - before) <= WORK_IN_PLACE_PX, `${CHROMEBOOK.name} (${questions}): "Focus view" leaves the work in place`, `${before.toFixed(2)} → ${focused.toFixed(2)}`);
    await context.close();
  }
}

/* ------------------------------------------------------ complexWords */
// complexWords: the Complex Plane writes i, i² and 3 + i as a student does, and names its axes Re and Im.
if (wanted('complexWords')) {
  for (const [turns, z, title, value] of [[1, { re: 3, im: 1 }, 'Multiply by i', '3 + i'], [2, { re: 2, im: -1 }, 'Multiply by i²', '2 − i'], [3, { re: 1, im: 11 }, 'Multiply by i³', '1 + 11i']]) {
    const { context, page } = await openOnly({ type: 'complexPlaneLab', mode: 'rotation', z, quarterTurns: turns });
    for (const height of CHROMEBOOK_HEIGHTS) {
      await setHeight(page, height);
      const work = page.locator('.mathmaster-tool-shell');
      const words = (await work.innerText()).replace(/\s+/g, ' ');
      check(await work.getByRole('heading', { name: title, exact: true }).count() === 1, `1366×${height}: the card says "${title}"`, words.slice(0, 160));
      check(words.includes(`Starting point: ${value} `) && !/\^|(^|[^\d.])1i/.test(words), `1366×${height}: the number is written ${value}`, words.slice(0, 200));
      const axes = await page.evaluate(() => [...document.querySelectorAll('.mathmaster-tool-shell svg.mathmaster-responsive-canvas text')].map((text) => text.textContent).filter((text) => /^[A-Za-z]+$/.test(text) && text !== 'z'));
      check(axes.join() === 'Re,Im', `1366×${height}: the axes are Re and Im`, axes.join());
    }
    await context.close();
  }
}

/* ------------------------------------------------------------- tabClear */
if (wanted('tabClear')) {
  const { context, page } = await openLesson(CHROMEBOOK, {
    // Every open section's questions become the catalog's Number Line example.
    prepare: ({ lesson }) => {
      const stored = window.__mmHarnessStore.exportDoc(`assignments/${lesson}`);
      const numberLine = { type: 'numberLine', prompt: 'Which number line shows x = -2?', choices: [{ id: 'a', points: [-2] }, { id: 'b', points: [2] }], answer: 'a' };
      const sections = (stored.sections || []).map((section) => (section.role === 'dol' ? section : {
        ...section,
        questions: section.questions.map((question) => ({ ...numberLine, questionId: question.questionId, activityRole: question.activityRole })),
      }));
      window.__mmHarnessStore.importDoc(`assignments/${lesson}`, { ...stored, sections });
    },
  });
  await page.evaluate(() => {
    window.scrollTo(0, 0);
    [...document.querySelectorAll('a')].find((link) => /skip to main/i.test(link.textContent || ''))?.focus();
  });
  await page.waitForTimeout(300);
  const stops = [];
  const walk = async (key, presses) => {
    for (let press = 0; press < presses; press += 1) {
      await page.keyboard.press(key);
      await page.waitForTimeout(250);
      const stop = await page.evaluate(() => {
        const element = document.activeElement;
        if (!element || element === document.body) return null;
        const box = element.getBoundingClientRect();
        const taken = [];
        for (const across of [0.1, 0.3, 0.5, 0.7, 0.9]) {
          for (const down of [0.2, 0.5, 0.8]) {
            const x = box.left + box.width * across;
            const y = box.top + box.height * down;
            if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) continue;
            const top = document.elementFromPoint(x, y);
            taken.push(Boolean(top && (top === element || element.contains(top) || top.contains(element))));
          }
        }
        return {
          name: (element.getAttribute('aria-label') || element.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 40),
          inQuestion: Boolean(element.closest('.mathmaster-question-stage')),
          sampled: taken.length,
          covered: taken.filter((clear) => !clear).length,
        };
      });
      if (stop) stops.push({ ...stop, key });
    }
  };
  // Forward, past the number line and the work bar; then back the way it came.
  // Backwards matters: a control scrolled into view from above lands at the top
  // of the screen, under the sticky card, unless the page keeps room for it.
  // (The new view has its places and its question list first.)
  await walk('Tab', NEW_VIEW ? 60 : 22);
  await walk('Shift+Tab', NEW_VIEW ? 60 : 22);
  const inQuestion = stops.filter((stop) => stop.inQuestion);
  check(inQuestion.some((stop) => stop.name === 'Show a hint') && inQuestion.some((stop) => stop.name.startsWith('Select ')), `${CHROMEBOOK.name}: the walk reached the hint row and the number line's points`, inQuestion.map((stop) => stop.name).join(' | '));
  check(inQuestion.some((stop) => stop.key === 'Shift+Tab' && stop.name.startsWith('Select ')), `${CHROMEBOOK.name}: and came back through them with Shift+Tab`);
  const hidden = inQuestion.filter((stop) => stop.sampled > 0 && stop.covered / stop.sampled >= 0.2);
  check(!hidden.length, `${CHROMEBOOK.name}: no stop of the question is under the sticky task card or the navigator, either way`, hidden.map((stop) => `${stop.key} ${stop.name} ${stop.covered}/${stop.sampled}`).join(' | '));
  await context.close();
}

/* --------------------------------------------------- operationBoxes */
// operationBoxes: Function Operations' answer boxes show their whole sample words, and with four operations no card
// is left alone in a row beside a blank.
if (wanted('operationBoxes')) {
  const functions = { f: { type: 'linear', a: 2, b: 1 }, g: { type: 'linear', a: -1, b: 4 }, x: 2 };
  for (const operations of [undefined, ['sum', 'difference', 'product']]) {
    const { context, page } = await openOnly({ type: 'functionOperationsLab', mode: 'operations', ...functions, ...(operations ? { operations } : {}) });
    for (const height of CHROMEBOOK_HEIGHTS) {
      await setHeight(page, height);
      const seen = await page.evaluate(() => {
        const pen = document.createElement('canvas').getContext('2d');
        const boxes = [...document.querySelectorAll('.mathmaster-tool-grid math-field')].map((field) => {
          const words = field.getAttribute('placeholder') || field.placeholder || '';
          const sample = field.shadowRoot?.querySelector('[part="placeholder"], .ML__placeholder, .ML__content-placeholder');
          const style = getComputedStyle(sample || field);
          pen.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
          return { words: words.replace(/\\\\text\{|\}/g, ''), field: field.clientWidth - 24, needs: Math.round(pen.measureText(words.replace(/\\text\{|\}/g, '')).width) };
        });
        const tops = [...document.querySelectorAll('.mathmaster-tool-grid > *')].map((card) => Math.round(card.getBoundingClientRect().top));
        return { boxes, rows: Object.values(tops.reduce((rows, top) => ({ ...rows, [top]: (rows[top] || 0) + 1 }), {})) };
      });
      check(seen.boxes.length >= 3 && seen.boxes.every((box) => box.words && box.needs <= box.field), `1366×${height}: every answer box shows all its sample words`, JSON.stringify(seen.boxes[0]));
      if (!NEW_VIEW) check(new Set(seen.rows).size === 1, `1366×${height}: no card is alone in its row`, JSON.stringify(seen.rows));
    }
    await context.close();
  }
}

/* -------------------------------------------------------------- warmup */
if (wanted('warmup')) {
  // Class started five minutes ago: the Warm-Up is open, and this student
  // has not done it.
  const { context, page } = await openLesson(PHONE, { params: { p3StartMin: '5' }, prepare: clearLesson });
  // The lesson resumes in Classwork; the chip there offers the Warm-Up.
  const chip = page.locator('.mathmaster-assignment-status-chip');
  check(/Warm-Up open/.test(await chip.innerText().catch(() => '')), `${PHONE.name}: from Classwork, the status chip says the Warm-Up is open`);
  await chip.click();
  await page.waitForTimeout(300);
  const go = page.getByRole('button', { name: 'Go to the Warm-Up' });
  check(await go.isVisible(), `${PHONE.name}: the chip opens a line that goes to the Warm-Up`);
  await go.click();
  await page.waitForTimeout(1200);
  const prompt = await page.evaluate(() => document.querySelector('.mathmaster-question-stage')?.innerText || '');
  check(/Solve 2y = 10/.test(prompt), `${PHONE.name}: it opens the Warm-Up`, prompt.slice(0, 60));
  const banner = await page.evaluate(() => {
    const element = document.querySelector('.mathmaster-warmup-banner');
    return element ? element.getBoundingClientRect().height : 0;
  });
  check(banner === 0, `${PHONE.name}: no Warm-Up banner over the task card`, `${banner}px`);
  const pill = await page.locator('.mathmaster-assignment-unified-nav [data-section-time-left]').first().innerText().catch(() => '');
  check(/⏱\s*(\d+ min|0:\d\d)/.test(pill), `${PHONE.name}: the Warm-Up's time is in the section pill`, pill);
  await page.waitForTimeout(2500);
  const toast = await page.getByText(/Warm-Up is active|Warm-Up reminder/).count();
  check(toast === 0, `${PHONE.name}: no Warm-Up toast inside the lesson`);
  check(await tapReaches(page, '.portrait-action-bar'), `${PHONE.name}: the Submit bar can be tapped`);
  if (process.env.SCREENSHOTS) await page.screenshot({ path: `${process.env.SCREENSHOTS}/warmup-phone.png` });
  await context.close();
}

/* ----------------------------------------------------------- carriedIn */
if (wanted('carriedIn')) {
  const NOTICES = [
    { said: /Warm-Up is active/, params: { p3StartMin: '2' }, start: /^Start Warm-Up/ },
    // Period 3 ends in twelve minutes: the exit ticket is open for seven more.
    { said: /Exit ticket \(DOL\) is open/, params: { p3StartMin: '38', p3EndMin: '12' }, start: /Start.*(DOL|Exit ticket)|^Open.*(DOL|Exit ticket)/i },
  ];
  // Neither has opened today's lesson; the fixture's support plan for 910005 hides countdowns.
  const arrive = async (device, { said, params, start, hides = false }) => {
    const context = await newSchoolContext(browser, { viewport: device.viewport, isMobile: device.isMobile, hasTouch: device.hasTouch });
    const page = await context.newPage();
    page.on('pageerror', (error) => failures.push(`${device.name}: page error ${error.message}`));
    const search = new URLSearchParams({ reset: '1', as: 'student', studentId: hides ? '910005' : '910004', questions: 'real', ...params });
    await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?${search}`, { timeout: 180000 });
    const words = `${device.name}, ${said.source.replace(/\\/g, '')}${hides ? ', countdowns hidden' : ''}`;
    const notice = page.getByText(said).first();
    await notice.waitFor({ timeout: 60000 });
    // The whole notice: its title and the line under it.
    const text = await notice.evaluate((node) => (node.closest('[role="alert"], [role="status"]') || node.parentElement).innerText.replace(/\s+/g, ' '));
    check(/\bremains\b/.test(text) === !hides, `${words}: ${hides ? 'told without the time left' : 'told with the time left'}`, text);
    await page.getByRole('button', { name: start }).first().click();
    await page.locator('.mathmaster-question-stage').first().waitFor({ timeout: 60000 });
    const gone = await notice.waitFor({ state: 'detached', timeout: 1500 }).then(() => true, () => false);
    check(gone, `${words}: raised on Home, it closes as the student arrives`);
    await context.close();
  };
  for (const device of [CHROMEBOOK, PHONE]) for (const notice of NOTICES) await arrive(device, notice);
  for (const notice of NOTICES) await arrive(CHROMEBOOK, { ...notice, hides: true });
}

/* ---------------------------------------------------------- warmupBand */
if (wanted('warmupBand')) {
  const { context, page } = await openLesson(CHROMEBOOK, { params: { p3StartMin: '5' }, prepare: clearLesson });
  // A long question, so the page scrolls until the navigator is pinned.
  await page.addStyleTag({ content: '.mathmaster-question-stage { padding-bottom: 900px !important; }' });
  const pinned = () => page.evaluate(() => {
    window.scrollTo(0, 700);
    return new Promise((resolve) => { setTimeout(() => {
      const nav = document.querySelector('.mathmaster-assignment-unified-nav');
      const band = document.querySelector('.mathmaster-warmup-banner');
      const controls = [...nav.querySelectorAll('button, select')].filter((control) => control.getBoundingClientRect().height > 0);
      resolve({
        scrolled: window.scrollY,
        navTop: nav.getBoundingClientRect().top,
        band: band && band.getBoundingClientRect().height > 0 ? band.getBoundingClientRect().bottom : 0,
        controls: controls.length,
        covered: controls.filter((control) => {
          const box = control.getBoundingClientRect();
          const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
          return !(hit === control || control.contains(hit));
        }).map((control) => (control.innerText || 'question list').trim().slice(0, 20)),
      });
    }, 400); });
  });
  const inClasswork = await pinned();
  if (NEW_VIEW) {
    const timer = await page.evaluate(() => { const top = document.querySelector('.sv-top'); return { says: top.innerText.replace(/\s+/g, ' '), y: top.getBoundingClientRect().top }; });
    check(inClasswork.scrolled > 100 && /Warm-Up open · \d+:\d\d left/.test(timer.says) && timer.y >= 0, `${CHROMEBOOK.name}: in Classwork the Warm-Up's time stays in the top bar as the page scrolls`, JSON.stringify(inClasswork));
  } else check(inClasswork.scrolled > 400 && inClasswork.band > 0, `${CHROMEBOOK.name}: in Classwork the Warm-Up band stays as the page scrolls`, JSON.stringify(inClasswork));
  check(inClasswork.controls >= 5 && !inClasswork.covered.length && inClasswork.navTop >= inClasswork.band, `${CHROMEBOOK.name}: every control of the navigator is below it and can be pressed`, inClasswork.covered.join(', '));
  await page.getByRole('button', { name: 'Go to Warm-Up' }).click();
  await page.waitForTimeout(1200);
  const inWarmup = await pinned();
  check(/Solve 2y = 10/.test(await page.locator('.mathmaster-question-stage').first().innerText()), `${CHROMEBOOK.name}: the band opens the Warm-Up`);
  check(inWarmup.scrolled > (NEW_VIEW ? 100 : 400) && !inWarmup.band && !inWarmup.covered.length, `${CHROMEBOOK.name}: in the Warm-Up there is no band, and nothing covers the navigator`, JSON.stringify(inWarmup));
  check(await page.locator('.mathmaster-assignment-unified-nav [data-section-time-left]').first().isVisible(), `${CHROMEBOOK.name}: the Warm-Up's time is in the section pill`);
  await context.close();
  // The STAAR test screen says it in its own line, so the band behind it takes
  // no height (it pushed the question's pinned card down).
  const staarContext = await newSchoolContext(browser, { viewport: CHROMEBOOK.viewport });
  const staar = await staarContext.newPage();
  const query = '?reset=1&as=student&studentId=910004&questions=staar&server=1&p3StartMin=5';
  await staar.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html${query}`, { timeout: 180000 });
  await studentSignedIn(staar);
  await staar.goto(`${ORIGIN}/assignments/a-today/practice/1${query}`, { timeout: 180000 });
  await staar.locator('.staar-shell').getByText('The Warm-Up is open.').waitFor({ timeout: 60000 });
  const behind = await staar.evaluate(() => document.querySelector('.mathmaster-warmup-banner')?.getBoundingClientRect().height ?? 0);
  check(behind === 0, `${CHROMEBOOK.name}: on the STAAR test screen the band takes no height`, `${behind}px`);
  await staarContext.close();
}

/* ---------------------------------------------------------- cleanEdges */
if (wanted('cleanEdges')) {
  const { context, page } = await openLesson(CHROMEBOOK, { params: { questions: 'systems' }, prepare: clearLesson });
  for (const [name, selector] of [['the task card', '.mathmaster-desktop-question-anchor'], ['the work bar', '.mathmaster-desktop-action-bar']]) {
    const seen = await page.evaluate(async (target) => {
      const stage = document.querySelector('.mathmaster-question-stage');
      const bar = stage.querySelector(target);
      window.scrollTo(0, 260);
      await new Promise((resolve) => { setTimeout(resolve, 400); });
      const style = getComputedStyle(bar);
      const box = bar.getBoundingClientRect();
      const middle = box.top + box.height / 2;
      // What is drawn across the whole question at the bar's own height.
      const work = document.querySelector('.math-tool-workspace, .mathmaster-question-tool-workspace').getBoundingClientRect();
      const beside = [];
      for (let x = Math.ceil(work.left) + 1; x < work.right - 1; x += 6) {
        const hit = document.elementFromPoint(x, middle);
        if (hit && hit !== bar && !bar.contains(hit) && stage.contains(hit)) beside.push(Math.round(x));
      }
      return { pinned: window.scrollY, beside, image: style.backgroundImage, colour: style.backgroundColor };
    }, selector);
    if (!NEW_VIEW) check(seen.pinned > 100 && !seen.beside.length, `${CHROMEBOOK.name}: nothing of the work shows beside ${name}`, seen.beside.length ? `x = ${seen.beside[0]} … ${seen.beside.at(-1)}` : '');
    check(seen.image === 'none' && /^rgb\(/.test(seen.colour), `${CHROMEBOOK.name}: nothing shows through ${name}`, `${seen.colour} ${seen.image}`);
  }
  await context.close();
}

/* ------------------------------------------------- comparisonInView */
// comparisonInView: while a student plots two sequences, from the top of the work to its foot, the comparison's
// Submit can be seen and clicked beside the graph. It had gone up behind the pinned task card.
if (wanted('comparisonInView')) {
  const { context, page } = await openOnly({ type: 'sequenceExplorer', mode: 'compare', studentActions: ['plotSequence'], left: { kind: 'arithmetic', first: 5, difference: 4 }, right: { kind: 'geometric', first: 1, ratio: 2 }, compareN: 7, leftLabel: 'Arithmetic A', rightLabel: 'Geometric B' });
  const reached = () => page.evaluate(() => {
    const submit = document.querySelector('.mathmaster-tool-shell [data-mm-enter-action="submit"]');
    const box = submit.getBoundingClientRect();
    const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
    return Boolean(hit && submit.contains(hit));
  });
  for (const height of CHROMEBOOK_HEIGHTS) {
    await setHeight(page, height);
    // From the graph's first row on: above it, the work has only just come into the window.
    const places = await page.evaluate(() => {
      const plane = document.querySelector('.mathmaster-tool-shell svg.mathmaster-responsive-canvas').getBoundingClientRect();
      const foot = document.documentElement.scrollHeight - window.innerHeight;
      const first = Math.min(foot, plane.top + window.scrollY - document.querySelector('.mathmaster-desktop-question-anchor').getBoundingClientRect().height - 110);
      return [first, (first + foot) / 2, foot];
    });
    for (const [index, place] of places.entries()) {
      await page.evaluate((y) => window.scrollTo(0, y), place);
      await page.waitForTimeout(250);
      if (!NEW_VIEW || index === 2) check(await reached(), `1366×${height}: Submit is beside the plotting at ${['its first row', 'its middle', 'its foot'][index]}`, `scrolled ${Math.round(place)}px`);
    }
  }
  await setHeight(page, 768);
  await page.getByRole('button', { name: /Open Work View/ }).first().click();
  await page.waitForTimeout(700);
  check(await reached(), '1366×768: in Work View the comparison starts at the top of its column');
  await context.close();
}

/* ------------------------------------------------------ warmupWarnings */
if (wanted('warmupWarnings')) {
  // Class started eight minutes ago: the Warm-Up closes in under two minutes.
  // With "Show progress" open (it stays open until Focus view), the Warm-Up's
  // time and its warning are still there (review of 6955c74).
  const { context, page } = await openLesson(PHONE, { params: { p3StartMin: '8' }, prepare: clearLesson });
  await page.locator('.mathmaster-assignment-status-chip').click();
  await page.waitForTimeout(300);
  await page.getByRole('button', { name: 'Go to the Warm-Up' }).click();
  await page.waitForTimeout(1000);
  await page.locator('.mathmaster-focus-view-button').click();
  await page.waitForTimeout(500);
  check(await page.locator('.mathmaster-assignment-unified-nav').evaluate((nav) => !nav.classList.contains('is-collapsed')), `${PHONE.name}: progress is shown`);
  const pill = await page.locator('.mathmaster-assignment-unified-nav [data-section-time-left]').first().innerText().catch(() => '');
  check(/⏱\s*(\d+ min|0:\d\d)/.test(pill), `${PHONE.name}: with progress shown, the Warm-Up's time is still in the navigator`, pill);
  let said = '';
  for (let waited = 0; waited < 10 && !/left on the Warm-Up/.test(said); waited += 1) {
    await page.waitForTimeout(1000);
    said = await page.evaluate(() => [...document.querySelectorAll('.mathmaster-assignment-unified-nav [data-section-time-left] [role="alert"]')].map((region) => region.textContent).join(' | '));
  }
  check(/(Less than )?2 minutes left on the Warm-Up\. When time ends, only completed answers are turned in/.test(said), `${PHONE.name}: with progress shown, the Warm-Up's warning is said`, said);
  await context.close();
}

/* ---------------------------------------------------- labSubmitRail */
// labSubmitRail: Work View's side list has the modeling lab's Submit, as it has every other tool's. It waits for the
// same work as the lab's own button, and a press of it submits once.
if (wanted('labSubmitRail')) {
  const { QUESTION_TYPE_CATALOG } = await import('../../../src/platform/contract/questionTypeCatalog.js');
  const { context, page } = await openOnly({ ...QUESTION_TYPE_CATALOG.modelingLab.example, type: 'modelingLab' });
  await page.getByRole('button', { name: /Open Work View/ }).first().click();
  await page.waitForTimeout(700);
  const rail = page.locator('[data-work-view-action="submit-modeling-lab"]');
  for (const height of CHROMEBOOK_HEIGHTS) {
    await setHeight(page, height);
    const box = await rail.boundingBox().catch(() => null);
    check(box && box.y >= 0 && box.y + box.height <= height, `1366×${height}: Submit is in Work View's side list, on the screen`, JSON.stringify(box));
  }
  const waiting = async () => (await rail.count() ? rail.evaluate((button) => button.disabled || button.getAttribute('aria-disabled') === 'true') : null);
  check(await waiting() === true, 'before a trial and a justification, Submit waits');
  await page.getByRole('button', { name: /Record Trial/ }).click();
  await page.getByPlaceholder(/Use your trial evidence/).fill('The growth factor matches the trial.');
  await page.waitForTimeout(300);
  check(await waiting() === false, 'with a trial and a justification, Submit is ready');
  if (await rail.count()) await rail.click();
  await page.waitForTimeout(1200);
  const after = (await page.locator('.mathmaster-interactive-lab').innerText()).replace(/\s+/g, ' ');
  check(/Submitting securely|not confirmed|Trying again cannot count it twice/i.test(after) || await page.locator('[data-lab-result]').count() > 0, 'its press submits the lab', after.slice(-160));
  await context.close();
}

/* ---------------------------------------------------------- statusChip */
if (wanted('statusChip')) {
  const late = await openLesson(PHONE, {
    prepare: ({ lesson }) => {
      // Dates are Timestamps in the harness database ({ __ts } serialized).
      const stored = window.__mmHarnessStore.exportDoc(`assignments/${lesson}`);
      window.__mmHarnessStore.importDoc(`assignments/${lesson}`, { ...stored, dueAt: { __ts: Date.now() - 3 * 86400_000 } });
    },
  });
  const chip = late.page.locator('.mathmaster-assignment-status-chip');
  const chipText = await chip.innerText().catch(() => '');
  const chipBox = await chip.boundingBox();
  check(chipBox && chipBox.height >= 44, `${PHONE.name}: the status chip is 44px tall`, JSON.stringify(chipBox && Math.round(chipBox.height)));
  // One word beside the navigator's controls (2026-12-02): the date it closes on is in the panel the chip opens.
  check(/^Late$/.test(chipText.trim()), `${PHONE.name}: a late lesson says so in the status chip`, chipText);
  check(await chip.getAttribute('aria-expanded') === 'false', `${PHONE.name}: the chip says it opens something`);
  await chip.click();
  await late.page.waitForTimeout(300);
  const panel = await late.page.locator('#mathmaster-assignment-status-panel').innerText().catch(() => '');
  check(/before this assignment closes/.test(panel), `${PHONE.name}: the chip opens the full late line`, panel.slice(0, 120));
  await late.context.close();

  const closed = await openLesson(PHONE, {
    prepare: ({ lesson }) => {
      const stored = window.__mmHarnessStore.exportDoc(`assignments/${lesson}`);
      window.__mmHarnessStore.importDoc(`assignments/${lesson}`, { ...stored, dueAt: { __ts: Date.now() - 6 * 86400_000 }, lateDueAt: { __ts: Date.now() - 4 * 86400_000 } });
    },
    // Home offers a closed lesson as practice, in its own group.
    group: /Closed — try again \(no credit\)/,
    button: /Try it again/i,
  });
  const closedChip = await closed.page.locator('.mathmaster-assignment-status-chip').innerText().catch(() => '');
  check(/^Closed$/i.test(closedChip.trim()), `${PHONE.name}: a closed lesson's chip names the state, "Closed"`, closedChip);
  // Opening it shows what the work in front of the student earns now.
  await closed.page.locator('.mathmaster-assignment-status-chip').click();
  await closed.page.waitForTimeout(300);
  const closedPanel = await closed.page.locator('#mathmaster-assignment-status-panel').innerText().catch(() => '');
  check(/Closed — practice here earns no credit/i.test(closedPanel), `${PHONE.name}: the chip opens "Closed — practice here earns no credit"`, closedPanel.slice(0, 200));
  await closed.context.close();

  const desktop = await openLesson(CHROMEBOOK, {
    prepare: ({ lesson }) => {
      const stored = window.__mmHarnessStore.exportDoc(`assignments/${lesson}`);
      window.__mmHarnessStore.importDoc(`assignments/${lesson}`, { ...stored, dueAt: { __ts: Date.now() - 3 * 86400_000 } });
    },
  });
  const desktopChip = desktop.page.locator('.mathmaster-assignment-status-chip');
  if (NEW_VIEW) check(/^Late$/.test((await desktopChip.innerText()).trim()), `${CHROMEBOOK.name}: a late lesson says so in the status chip`);
  else check(!(await desktopChip.isVisible()), `${CHROMEBOOK.name}: no chip beside the banners`);
  await desktop.context.close();
}

/* ------------------------------------------------------ labTeksLine */
// labTeksLine: a student's modeling lab says nothing of a standard it has none of, and still names one it has.
if (wanted('labTeksLine')) {
  const { QUESTION_TYPE_CATALOG } = await import('../../../src/platform/contract/questionTypeCatalog.js');
  const { example } = QUESTION_TYPE_CATALOG.modelingLab;
  for (const [teksAlignments, line] of [[[], ''], [['A.9C'], 'TEKS A.9C']]) {
    const { context, page } = await openOnly({ ...example, type: 'modelingLab', labDefinition: { ...example.labDefinition, teksAlignments } });
    for (const height of CHROMEBOOK_HEIGHTS) {
      await setHeight(page, height);
      const heading = (await page.locator('.mathmaster-interactive-lab-heading').innerText()).replace(/\s+/g, ' ').trim();
      check(line ? heading.includes(line) : !/TEKS/.test(heading), `1366×${height}: the lab's first row ${line ? `names ${line}` : 'has no TEKS line'}`, heading);
    }
    await context.close();
  }
}

/* ------------------------------------------------------------ sections */
if (wanted('sections')) {
  const { context, page } = await openLesson(CHROMEBOOK, {
    prepare: ({ lesson, classIds }) => window.__mmHarnessStore.update(`assignments/${lesson}`, {
      sectionAccess: { classwork: { defaultState: 'open', overridesByClassId: Object.fromEntries(classIds.map((classId) => [classId, { state: 'closed' }])) } },
    }),
  });
  await showQuestionList(page);
  if (!NEW_VIEW) await page.waitForTimeout(500);
  const classwork = page.locator('.mathmaster-section-tab', { hasText: 'Classwork' });
  const classworkText = (await classwork.innerText()).replace(/\s+/g, ' ');
  check(/Closed by your teacher/.test(classworkText), `${CHROMEBOOK.name}: the Classwork tab says the teacher closed it`, classworkText);
  check(await classwork.getAttribute('aria-disabled') !== 'true', `${CHROMEBOOK.name}: teacher-closed Classwork still opens`);
  await classwork.click();
  await page.waitForTimeout(800);
  const stage = await page.evaluate(() => document.querySelector('.mathmaster-question-stage')?.innerText.replace(/\s+/g, ' ') || '');
  check(/lowest terms/.test(stage) && /closed the Classwork section/.test(stage), `${CHROMEBOOK.name}: it opens read-only, with its saved work`, stage.slice(0, 160));

  const dol = page.locator('.mathmaster-section-tab', { hasText: 'Exit ticket (DOL)' });
  // (Playwright's isDisabled() counts aria-disabled; the DOM property is what keeps it focusable.)
  const dolTab = await dol.evaluate((button) => ({ ariaDisabled: button.getAttribute('aria-disabled'), disabled: button.disabled, tabIndex: button.tabIndex }));
  check(dolTab.ariaDisabled === 'true' && !dolTab.disabled && dolTab.tabIndex >= 0, `${CHROMEBOOK.name}: the DOL tab is focusable, marked unavailable`, JSON.stringify(dolTab));
  check(/Opens \d{1,2}:\d\d/.test(await dol.innerText()), `${CHROMEBOOK.name}: the DOL tab says when it opens`, (await dol.innerText()).replace(/\s+/g, ' '));
  const description = await dol.evaluate((button) => document.getElementById(button.getAttribute('aria-describedby'))?.textContent || '');
  check(/opens at/.test(description), `${CHROMEBOOK.name}: a screen reader hears why`, description);
  await dol.focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  const note = await page.locator('.mathmaster-section-lock-note').innerText().catch(() => '');
  check(/opens at/.test(note), `${CHROMEBOOK.name}: pressing it shows the reason on screen`, note);
  await context.close();
}

/* ------------------------------------------------------------ dolTimer */
if (wanted('dolTimer')) {
  for (const device of [CHROMEBOOK, PHONE]) {
    // A teacher's recovery window that closes `seconds` from now.
    const openDolFor = ({ lesson, classIds, seconds }) => {
      const now = Date.now();
      const stored = window.__mmHarnessStore.exportDoc(`assignments/${lesson}`);
      window.__mmHarnessStore.importDoc(`assignments/${lesson}`, {
        ...stored,
        dol: {
          ...(stored.dol || {}),
          recoveryByClassId: Object.fromEntries(classIds.map((classId) => [classId, { openedAt: new Date(now - 60_000).toISOString(), closesAt: new Date(now + seconds * 1000).toISOString(), openedBy: 'harness-teacher', reason: 'teacher-extend' }])),
        },
      });
    };
    // 910003 has no extra time: their exit ticket closes with the class's.
    // (910002 has extra time — decision D7 gives them their own, later close;
    // see the extra-time check below.)
    const { context, page } = await openLesson(device, { prepare: openDolFor, prepareArgs: { seconds: 126 }, student: NO_EXTRA_TIME });
    const alertText = () => page.evaluate(() => [...document.querySelectorAll('[data-section-time-left] [role="alert"]')].map((region) => region.textContent).join(' | '));
    const pill = () => page.locator('.mathmaster-unified-nav-alert [data-section-time-left]').first().innerText().catch(() => '');
    check(/^Exit ticket open · 2 min/.test(await pill()), `${device.name}: the DOL pill shows the time left`, await pill());
    let said = '';
    for (let waited = 0; waited < 15 && !/2 minutes left/.test(said); waited += 1) { await page.waitForTimeout(1000); said = await alertText(); }
    check(/^2 minutes left on the exit ticket\. When time ends, only completed answers are turned in/.test(said), `${device.name}: at 2:00 an assertive region says so`, said);
    check(/only completed answers are turned in/.test(await pill()), `${device.name}: the unfinished-work line is on screen`);
    await page.evaluate(openDolFor, { lesson: LESSON, classIds: CLASS_IDS, seconds: 36 });
    for (let waited = 0; waited < 15 && !/30 seconds left/.test(said); waited += 1) { await page.waitForTimeout(1000); said = await alertText(); }
    check(/30 seconds left on the exit ticket\./.test(said), `${device.name}: at 0:30 it says so again`, said);
    check(/· 0:[0-3]\d/.test(await pill()), `${device.name}: seconds in the last minute`, await pill());
    if (process.env.SCREENSHOTS) await page.screenshot({ path: `${process.env.SCREENSHOTS}/dol-${device === PHONE ? 'phone' : 'chromebook'}.png` });
    await context.close();

    // A student with extra time is counted down, and warned, against THEIR
    // close. Where the app says it ("Your exit ticket closes at H:MM — extra
    // time.", decision D7), the pill must agree with that time.
    const extended = await openLesson(device, { prepare: openDolFor, prepareArgs: { seconds: 126 } });
    const extendedPill = await extended.page.locator('.mathmaster-unified-nav-alert [data-section-time-left]').first().innerText().catch(() => '');
    const closeLine = await extended.page.evaluate(() => {
      const match = document.body.innerText.match(/Your exit ticket closes at (\d{1,2}):(\d{2}) — extra time\./);
      if (!match) return null;
      const close = new Date();
      let hours = Number(match[1]);
      // The page's clock decides AM/PM: the close is the next H:MM after now.
      close.setHours(hours, Number(match[2]), 0, 0);
      while (close.getTime() < Date.now() - 60_000) { hours += 12; close.setHours(hours, Number(match[2]), 0, 0); }
      return { text: match[0], minutesLeft: (close.getTime() - Date.now()) / 60_000 };
    });
    if (closeLine) {
      const pillMinutes = Number((extendedPill.match(/· (\d+) min/) || [])[1]);
      check(Number.isFinite(pillMinutes) && Math.abs(pillMinutes - closeLine.minutesLeft) <= 1.5,
        `${device.name}: with extra time, the DOL pill counts to the student's own close`, `${extendedPill.split('\n')[0]} vs "${closeLine.text}"`);
    } else {
      console.log(`note ${device.name}: no extra-time close line on this build (decision D7 not merged); the pill reads ${extendedPill.split('\n')[0]}`);
    }
    await extended.context.close();
  }
}

/* --------------------------------------------------------- lobbyInvite */
if (wanted('lobbyInvite')) {
  // What the teacher's "Open lobby" writes for this student (as the
  // accessibility certification's live-challenge scene does), once the
  // student is already inside the lesson.
  const openLobby = ({ student }) => {
    const roomId = 'chrome-lobby-room';
    const playerKey = 'chrome-lobby-player';
    window.__mmHarnessStore.set(`liveChallengeRooms/${roomId}`, {
      schemaVersion: 2, roomId, title: 'Period 3 Live Challenge', status: 'lobby',
      roundCount: 2, roundSeconds: 30, currentRound: -1, currentQuestion: null, roundStartedAt: null, roundEndsAt: null,
    });
    window.__mmHarnessStore.set(`liveChallengeRooms/${roomId}/players/${playerKey}`, {
      playerKey, alias: 'Swift Otter', joined: false, score: 0, correctCount: 0, roundsAnswered: 0, streak: 0, answeredRound: -1,
    });
    window.__mmHarnessStore.set(`liveChallengeInvites/${student}`, {
      roomId, title: 'Period 3 Live Challenge', alias: 'Swift Otter', playerKey, status: 'invited',
    });
  };
  const entersLobby = async (page, device, button) => {
    await button.click();
    const waiting = await page.getByText('Waiting for your teacher to start').first().waitFor({ timeout: 30000 }).then(() => true, () => false);
    check(waiting, `${device.name}: "Enter Challenge Lobby" from inside the lesson opens the lobby`);
    // The lobby card says "Waiting for your teacher to start" whether or not
    // the join went through, so the join itself is checked: the student's row
    // and invite say joined, and the lobby counts them.
    const joinedRow = () => page.evaluate(() => ({
      player: window.__mmHarnessStore.get('liveChallengeRooms/chrome-lobby-room/players/chrome-lobby-player')?.joined === true,
      invite: window.__mmHarnessStore.get('liveChallengeInvites/910002')?.status || null,
    }));
    let joined = await joinedRow();
    for (let waited = 0; waited < 10 && !(joined.player && joined.invite === 'joined'); waited += 1) {
      await page.waitForTimeout(500);
      joined = await joinedRow();
    }
    check(joined.player && joined.invite === 'joined', `${device.name}: the join went through: the student's row is joined and the invite says joined`, JSON.stringify(joined));
    const counted = await page.getByText('1 player in').first().waitFor({ timeout: 5000 }).then(() => true, () => false);
    check(counted, `${device.name}: the lobby counts the student ("1 player in")`);
    const lobby = await page.evaluate(() => ({ text: document.body.innerText, unimplemented: window.__mmHarness?.unimplementedCalls || [] }));
    // (Background calls the harness does not fake, such as clock calibration,
    // are not the join.)
    check(!lobby.unimplemented.includes('joinLiveChallenge') && !/no fake for the callable|Cannot read properties|permission-denied|not-found|failed-precondition|Could not join/.test(lobby.text), `${device.name}: the lobby opens without an error`, JSON.stringify(lobby.unimplemented));
    check(await (NEW_VIEW ? page.locator('.sv-up:visible', { hasText: /^Your assignment$/ }) : page.getByRole('button', { name: 'Back to your assignment' })).count() > 0, `${device.name}: the lobby's way out goes back to the assignment`);
  };

  // The game over, as the server leaves the room: what it put up is said on
  // the white rewards card, in words that can be read on it (4.5 to 1). They
  // took the dark game page's near-white, so the prize line was invisible.
  const readsThePrizes = async (page, device) => {
    await page.evaluate(() => window.__mmHarnessStore.update('liveChallengeRooms/chrome-lobby-room', {
      status: 'finished', phase: 'finished', currentRound: 1, finishedAt: Date.now(), rewardSummary: { placement: [], classPoints: true },
    }));
    const offer = page.locator('[data-rw-offer]');
    const shown = await offer.waitFor({ timeout: 30000 }).then(() => true, () => false);
    if (!check(shown, `${device.name}: the finished game says what its rewards were`)) return;
    const contrast = await offer.evaluate((node) => {
      const light = (color) => {
        const [r, g, b] = color.match(/[\d.]+/g).map(Number).map((value) => value / 255).map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
        return 0.2126 * r + 0.7152 * g + 0.0722 * b;
      };
      const pair = [getComputedStyle(node).color, getComputedStyle(node.closest('.rw-card')).backgroundColor].map(light).sort((a, b) => b - a);
      return (pair[0] + 0.05) / (pair[1] + 0.05);
    });
    check(contrast >= 4.5, `${device.name}: the line that names the rewards can be read on its card`, `${contrast.toFixed(2)} to 1`);
    if (process.env.SCREENSHOTS) {
      await offer.evaluate((node) => node.scrollIntoView({ block: 'center' }));
      await page.screenshot({ path: `${process.env.SCREENSHOTS}/game-over-${device === PHONE ? 'phone' : 'chromebook'}.png` });
    }
  };

  if (!NEW_VIEW) {
    const desktop = await openLesson(CHROMEBOOK, { origin: LIVE_CHALLENGE_ORIGIN });
    check(!(await desktop.page.locator('[data-live-challenge-invite]').count()), `${CHROMEBOOK.name}: no lobby invite before the lobby opens`);
    await desktop.page.evaluate(openLobby, { student: STUDENT });
    const banner = desktop.page.locator('[data-live-challenge-invite]');
    const shown = await banner.first().waitFor({ timeout: 15000 }).then(() => true, () => false);
    check(shown, `${CHROMEBOOK.name}: the lobby invite shows inside the lesson`);
    check(/Your teacher opened the Live Challenge lobby/.test(await banner.innerText().catch(() => '')), `${CHROMEBOOK.name}: the invite says the teacher opened the lobby`, (await banner.innerText().catch(() => '')).replace(/\s+/g, ' ').slice(0, 120));
    const enter = banner.getByRole('button', { name: 'Enter Challenge Lobby' });
    const enterBox = await enter.boundingBox({ timeout: 5000 }).catch(() => null);
    check(enterBox && enterBox.height >= 44, `${CHROMEBOOK.name}: "Enter Challenge Lobby" is at least 44px tall`, JSON.stringify(enterBox && Math.round(enterBox.height)));
    if (process.env.SCREENSHOTS) await desktop.page.screenshot({ path: `${process.env.SCREENSHOTS}/lobby-invite-chromebook.png` });
    if (enterBox) await entersLobby(desktop.page, CHROMEBOOK, enter);
    if (enterBox) await readsThePrizes(desktop.page, CHROMEBOOK);
    await desktop.context.close();
  }

  for (const device of NEW_VIEW ? [CHROMEBOOK, PHONE] : [PHONE]) {
    const opened = await openLesson(device, { origin: LIVE_CHALLENGE_ORIGIN });
    await opened.page.evaluate(openLobby, { student: STUDENT });
    const chip = opened.page.locator('.mathmaster-assignment-status-chip');
    let chipText = '';
    for (let waited = 0; waited < 15 && !/Challenge lobby open/.test(chipText); waited += 1) {
      await opened.page.waitForTimeout(1000);
      chipText = await chip.innerText().catch(() => '');
    }
    check(/Challenge lobby open/.test(chipText), `${device.name}: the status chip says the Challenge lobby is open`, chipText);
    await chip.click();
    await opened.page.waitForTimeout(300);
    const panel = opened.page.locator('#mathmaster-assignment-status-panel');
    check(/Your teacher opened the Live Challenge lobby/.test(await panel.innerText().catch(() => '')), `${device.name}: the chip opens the invite line`);
    if (process.env.SCREENSHOTS) await opened.page.screenshot({ path: `${process.env.SCREENSHOTS}/lobby-invite-${device === PHONE ? 'phone' : 'chromebook'}.png` });
    const enterButton = panel.getByRole('button', { name: 'Enter Challenge Lobby' });
    if (check(await enterButton.count() > 0, `${device.name}: the invite line offers "Enter Challenge Lobby"`)) {
      await entersLobby(opened.page, device, enterButton);
      await readsThePrizes(opened.page, device);
    }
    await opened.context.close();
  }
}

await browser.close();
if (failures.length) {
  console.log(`\n${failures.length} failure(s):\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
console.log('\nAll assignment chrome journeys passed.');
