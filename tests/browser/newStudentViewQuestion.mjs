/*
 * THE NEW STUDENT VIEW'S QUESTION FRAME, BY KEYBOARD ALONE (the build's slice 5;
 * src/app/student/next/StudentQuestionFrame.jsx).
 *
 * With the build switch on (the harness config below defines it; the app's own
 * switch stays false), on a lesson with one question of every answer format
 * (tests/browser/teacherWorkflow/questionFormatsLesson.js), no mouse and no touch:
 *   answers   each format is answered and submitted in the new frame, and again
 *             in today's view with the same keys: both are marked right, and
 *             what the app recorded for the question is the same;
 *   tools     every tool the question draws opens and closes, and focus comes
 *             back to it (on a phone, to Tools); a question with no calculator
 *             opens none, and a grade 6 class has none without a student's own
 *             accommodation, as in today's view; the STAAR section keeps its
 *             own screen, with its notepad and line reader;
 *   frame     one way out in view, before and after the page scrolls; full
 *             screen and back; the phone's dock and Tools sheet; nothing
 *             scrolls sideways; what has focus is never under the strip;
 *   elements  what else a lesson carries is in the frame, on a laptop and a
 *             phone: the Warm-Up's and exit ticket's time and their close, the
 *             doors to a second try, the worked example, Tips in Notes, read aloud and
 *             translation, tries and feedback, what a teacher's Pre-Flight changes, the dates and grades of the
 *             lesson's header, and work that is not saved;
 *   a11y      axe-core (WCAG 2 A and AA) finds nothing on the page, in light
 *             and dark, on a laptop and a phone.
 *
 *   node tests/browser/newStudentViewQuestion.mjs [--part=answers|tools|frame|elements|a11y] [--only=<words>] [--shots=<dir>]
 *
 * It starts its own harness on port 5290 and stops it at the end, or uses the
 * one NEW_STUDENT_VIEW_HARNESS_ORIGIN names. Exit code 1 on any finding.
 */
import { spawn } from 'node:child_process';
import { mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { installDeviceStorageFault, setDeviceStorageFull } from './teacherWorkflow/deviceStorageFault.mjs';
import { newSchoolContext } from './teacherWorkflow/schoolClock.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PORT = 5290;
const ORIGIN = process.env.NEW_STUDENT_VIEW_HARNESS_ORIGIN || `http://127.0.0.1:${PORT}`;
const arg = (name) => process.argv.find((entry) => entry.startsWith(`--${name}=`))?.slice(name.length + 3) || null;
const PART = arg('part');
// One case by its words, while working on it.
const ONLY = arg('only');
const SHOTS = arg('shots');
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

if (!process.env.NEW_STUDENT_VIEW_HARNESS_ORIGIN) {
  const server = spawn('npx', ['vite', '--config', 'tests/browser/teacherWorkflow/newStudentView.vite.config.mjs', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'], { cwd: repo, stdio: 'ignore', detached: true });
  // Stopped at the end, on a failure and on a signal: the server is its own process group.
  process.on('exit', () => { try { process.kill(-server.pid, 'SIGKILL'); } catch { /* gone */ } });
  for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => process.exit(1));
  let up = false;
  for (let attempt = 0; attempt < 240 && !up; attempt += 1) {
    try { up = (await fetch(`${ORIGIN}/tests/browser/teacherWorkflow/index.html`)).ok; } catch { /* not up yet */ }
    if (!up) await wait(500);
  }
  if (!up) { console.error(`the harness did not start on ${ORIGIN}`); process.exit(1); }
}

const { chromium } = await import('./guardedBrowser.mjs');
const launchOptions = {};
if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launchOptions);

const failures = [];
let checks = 0;
const check = (ok, label, detail = '') => {
  checks += 1;
  if (!ok) failures.push(label);
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail && !ok ? ` — ${detail}` : ''}`);
  return Boolean(ok);
};
const LAPTOP = { viewport: { width: 1366, height: 768 } };
const PHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true };

/** A signed-in made-up student's own browser, on one question. */
const openQuestion = async (where, { device = LAPTOP, view = 'studentView=new', theme = 'light', student = '910004', grade6 = false, assignment = 'a-today', clock = 'p3StartMin=20', prepare = null, whileLate = null, settings = null, lesson = 'questions=formats&server=1' } = {}) => {
  const context = await newSchoolContext(browser, { ...device, colorScheme: theme });
  const page = await context.newPage();
  await prepare?.(page);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  // The class is 20 minutes in, so the Warm-Up is over and its notices are not on the screen.
  const query = `as=student&studentId=${student}&${lesson}&${clock}&${view}`;
  await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?${query}&reset=1`, { timeout: 180_000 });
  await page.locator('[data-authenticated-student-shell]').waitFor({ timeout: 60_000 });
  // The school's records are changed below with the app gone from the page: while it is open it saves its own copy of
  // them, and could put them back.
  if (grade6 || settings) await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/fixture.js`);
  if (grade6) {
    // The app builds with this rule on (courseCalculatorSwitch.js); the harness leaves it undefined, so it is set here.
    await page.addInitScript(() => { globalThis.__COURSE_CALCULATOR_RULE__ = true; });
    await page.evaluate(() => {
      const store = 'mm-teacher-workflow-harness-db-v1';
      const records = JSON.parse(localStorage.getItem(store).replace(/"course":"algebra[12]"/g, '"course":"grade6"'));
      // Made-up student 910005's own plan gives a calculator; 910004's does not.
      const plan = records.find(([key]) => key === 'grades/910005')[1].profile;
      plan.accommodations = [...(plan.accommodations || []), 'calculator-graphing'];
      localStorage.setItem(store, JSON.stringify(records));
    });
  }
  // What a teacher's Pre-Flight saved: `lesson` on the assignment, `question` on each question.
  if (settings) {
    await page.evaluate(({ id, set }) => {
      const store = 'mm-teacher-workflow-harness-db-v1';
      const records = JSON.parse(localStorage.getItem(store));
      const lesson = records.find(([key]) => key === `assignments/${id}`)[1];
      Object.assign(lesson, set.lesson);
      lesson.sections.forEach((section) => {
        section.questions.forEach((question) => Object.assign(question, set.question));
      });
      // `only`: a lesson of this one question, so it is the last.
      if (set.only) lesson.sections = lesson.sections.filter((section) => section.role === set.only[0]).map((section) => ({ ...section, questions: [section.questions[set.only[1] - 1]] }));
      localStorage.setItem(store, JSON.stringify(records));
    }, { id: assignment, set: settings });
  }
  // `whileLate`: what happens on the page before the frame's own file has come.
  // The file is answered at once with one that waits in the page: a request held open here is thrown away by
  // Playwright 1.55 (CI's) once 10,000 others are alive, as the guarded browser's list of requests makes them.
  // The real file is asked for after the wait, so its style sheet is late too. The app takes its default export only.
  if (whileLate) {
    await page.addInitScript(() => { window.__mmFrameFile = new Promise((resolve) => { window.__mmFrameFileComes = resolve; }); });
    await page.route(/next\/StudentQuestionFrame\.jsx(?!.*__mmReal)/, (route) => {
      const real = JSON.stringify(`${route.request().url()}${route.request().url().includes('?') ? '&' : '?'}__mmReal`);
      return route.fulfill({ contentType: 'text/javascript', body: `await window.__mmFrameFile;\nexport default (await import(${real})).default;` });
    });
  }
  await page.goto(`${ORIGIN}/assignments/${assignment}/${where}?${query}`, { timeout: 180_000 });
  await page.locator('.math-tool-workspace').first().waitFor({ timeout: 60_000 });
  if (whileLate) {
    check(await page.evaluate(() => !document.documentElement.dataset.questionLayout), 'frame: the page opens without waiting for the frame');
    await whileLate(page);
    await page.evaluate(() => window.__mmFrameFileComes());
  }
  if (view === 'studentView=new' && !where.startsWith('practice')) await page.waitForSelector('html[data-question-layout]', { timeout: 30_000 });
  await page.waitForTimeout(1800);
  return { page, errors, close: () => context.close() };
};

const active = (page) => page.evaluate(() => {
  const element = document.activeElement;
  return element?.getAttribute('aria-label') || element?.textContent?.trim().slice(0, 60) || element?.tagName;
});
/** Presses Tab until what has focus is the one named, as a student looks for it; false when it is never reached. */
const tabTo = async (page, name, { key = 'Tab', max = 90 } = {}) => {
  for (let press = 0; press < max; press += 1) {
    await page.keyboard.press(key);
    const found = await page.evaluate(({ source, flags, selector }) => {
      const element = document.activeElement;
      if (!element || element === document.body) return false;
      if (selector) return element.matches(selector);
      const words = `${element.getAttribute('aria-label') || ''}|${element.labels?.[0]?.textContent || ''}|${element.textContent || ''}`;
      return new RegExp(source, flags).test(words);
    }, typeof name === 'string' ? { selector: name } : { source: name.source, flags: name.flags });
    if (found) return true;
  }
  return false;
};
const press = async (page, name, key = 'Enter', options = {}) => {
  const reached = await tabTo(page, name, options);
  if (!reached) throw new Error(`Tab never reached ${name}`);
  await page.keyboard.press(key);
  await page.waitForTimeout(250);
};
const typeIn = async (page, name, text) => {
  if (!await tabTo(page, name)) throw new Error(`Tab never reached ${name}`);
  await page.keyboard.type(text);
  await page.waitForTimeout(150);
};
const keys = async (page, ...list) => { for (const key of list) await page.keyboard.press(key); };

const SUBMIT = /^\|?\|?(Submit)|^Submit/;
// How a student answers each format, with nothing but keys. The number is the question's place in Classwork.
const FORMATS = [
  ['a typed answer', 1, async (page) => {
    await typeIn(page, 'math-field[aria-label="Slope"]', '2');
    await press(page, /Next part/);
    await typeIn(page, 'math-field[aria-label="y-intercept"]', '5');
    await press(page, '.mathmaster-bar-submit');
  }],
  ['one choice', 2, async (page) => {
    // A radio group is one Tab stop, and the arrow keys move in it.
    if (!await tabTo(page, '.math-tool-workspace [role="radio"]')) throw new Error('Tab never reached the choices');
    for (let step = 0; step < 3 && !/y = 4x \+ 1/.test(await active(page)); step += 1) await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Space');
    await press(page, '.mathmaster-bar-submit');
  }],
  ['select two', 3, async (page) => {
    for (const answer of ['a', 'c']) {
      const label = { a: /y\s*=\s*3\s*x\s*[-−]\s*4/, c: /3\s*x\s*[-−]\s*y\s*=\s*4/ }[answer];
      await press(page, label, 'Space');
    }
    await press(page, SUBMIT);
  }],
  ['a drop-down in a sentence', 4, async (page) => {
    await press(page, '.mm-rf-dropdown-button');
    for (let step = 0; step < 4; step += 1) {
      const option = await page.evaluate(() => { const list = document.activeElement; const id = list?.getAttribute('aria-activedescendant'); return (id ? document.getElementById(id) : list)?.textContent || ''; });
      if (/parallel/.test(option)) break;
      await page.keyboard.press('ArrowDown');
    }
    await page.keyboard.press('Enter');
    await press(page, SUBMIT);
  }],
  ['tiles in boxes', 5, async (page) => {
    await press(page, /Tile negative 5/);
    await press(page, /Top of the fraction/);
    await tabTo(page, /^Tile 2/, { key: 'Shift+Tab' });
    await page.keyboard.press('Enter');
    await press(page, /Bottom of the fraction/);
    await press(page, SUBMIT);
  }],
  ['a table to complete', 6, async (page) => {
    await press(page, /^3, 4: In the solution set/, 'Space');
    if (!await tabTo(page, /^0, 7:/)) throw new Error('Tab never reached the second row');
    if (/: In the/.test(await active(page))) await page.keyboard.press('ArrowRight');
    await page.keyboard.press('Space');
    await press(page, SUBMIT);
  }],
  ['a graphed line', 7, async (page) => {
    if (!await tabTo(page, /^Coordinate plane/)) throw new Error('Tab never reached the plane');
    await keys(page, 'ArrowUp', 'ArrowUp', 'ArrowUp', 'Enter', 'ArrowRight', 'ArrowDown', 'ArrowDown', 'Enter');
    await press(page, SUBMIT);
  }],
  ['step by step', 8, async (page) => {
    for (const [operation, value, cancels, left] of [['Subtract', '7', /plus 7, select to cancel/, '24'], ['Divide', '4', /^4,.*cancel/, '6']]) {
      await press(page, new RegExp(`Choose ${operation}`));
      await page.keyboard.type(value);
      await page.keyboard.press('Enter');
      await page.waitForTimeout(400);
      for (const side of ['left', 'right']) {
        if (!await tabTo(page, new RegExp(`${side} side`, 'i'), { key: 'Shift+Tab' })) throw new Error(`Shift+Tab never reached the ${side} side`);
        await page.keyboard.press('Enter');
        await page.waitForTimeout(500);
      }
      await page.waitForTimeout(700);
      // The opposite terms (or equal factors) are marked, and what is left is worked out.
      await press(page, cancels);
      await page.waitForTimeout(1500);
      await typeIn(page, 'math-field:not([read-only])', left);
      await press(page, /Check my simplification/);
      await page.waitForTimeout(1500);
    }
    await press(page, '.mathmaster-bar-submit');
  }],
];

// What the app keeps for the question in the made-up school's store, without times and ids that differ on every run.
const recordOf = (page, number) => page.evaluate((place) => {
  const saved = JSON.parse(localStorage.getItem('mm-teacher-workflow-harness-db-v1') || '[]');
  const grades = saved.find(([key]) => key === 'grades/910004')?.[1];
  const tracker = grades?.gradesByAssignment?.['a-today'] || {};
  // The Warm-Up's one question is stored before Classwork's.
  return tracker[place] ?? null;
}, number);
const VOLATILE = /(At|Ms|Id|Ids|Key|Token|Hash|Seconds|Duration|Time|Timestamp|Version|timeSpent|deviceId|clientSequence)$/;
const settled = (value) => {
  if (Array.isArray(value)) return value.map(settled);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value).filter(([key]) => !VOLATILE.test(key)).sort(([a], [b]) => a.localeCompare(b)).map(([key, inner]) => [key, settled(inner)]));
};
const pool = async (jobs, size) => {
  const queue = [...jobs];
  await Promise.all(Array.from({ length: size }, async () => {
    while (queue.length) {
      const [label, job] = queue.shift();
      try { await job(); } catch (error) { check(false, label, error.message.split('\n')[0]); }
    }
  }));
};

const answers = () => FORMATS.map(([name, number, answer]) => [`answers: ${name}`, async () => {
  const seen = {};
  await Promise.all(['studentView=new', 'classic=1'].map(async (view) => {
    const { page, errors, close } = await openQuestion(`classwork/${number}`, { view });
    try {
      await answer(page);
      for (let tries = 0; tries < 30 && !((await recordOf(page, number))?.totalAttempts > 0); tries += 1) await wait(300);
      seen[view] = { record: await recordOf(page, number), errors };
      if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `answer-${number}-${view.split('=')[0]}.png`) });
    } catch (error) {
      if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `answer-${number}-${view.split('=')[0]}-failed.png`) });
      throw new Error(`${view}: ${error.message}`);
    } finally { await close(); }
  }));
  const next = seen['studentView=new'];
  const today = seen['classic=1'];
  check(next.record?.totalAttempts === 1 && next.record?.isCorrect !== false && /correct/i.test(String(next.record?.status)), `answers: ${name}, answered by keyboard and marked right`, JSON.stringify(next.record)?.slice(0, 300));
  check(next.record && JSON.stringify(settled(next.record)) === JSON.stringify(settled(today.record)), `answers: ${name}, recorded as today's view records it`, `${JSON.stringify(settled(next.record))}\n      ${JSON.stringify(settled(today.record))}`);
  check(next.errors.length === 0, `answers: ${name}, no page error`, next.errors.join('; '));
}]);

// A question of several steps: its first step by keyboard, and the next one opens in the same frame.
const staged = () => [['answers: a question in steps', async () => {
  const { page, errors, close } = await openQuestion('classwork/9');
  await tabTo(page, 'input[aria-label^="Row 1"]');
  for (const value of ['12', '10', '8', '6', '4', '2', '0']) { await page.keyboard.type(value); await page.keyboard.press('Tab'); }
  const next = /Next step/.test(await active(page)) || await tabTo(page, /Next step/);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1200);
  check(next && /Construct the graph/.test(await page.locator('.mathmaster-desktop-question-anchor').textContent()), 'answers: a question in steps, the table by keyboard, then the graph step is the current question');
  check(errors.length === 0, 'answers: a question in steps, no page error', errors.join('; '));
  await close();
}]];

const opened = (page, selector) => page.locator(selector).filter({ visible: true }).count().then((count) => count > 0);
// What each of the question's own tools opens. `closes`: how a student closes it from the keyboard.
const TOOLS = [
  ['Scratchpad', 1, /Scratchpad/, '[data-scratchpad-stroke-count]', 'Escape'],
  ['Calculator', 1, /[Cc]alculator/, '[data-graphing-calculator]', 'Escape'],
  ['References', 1, /References/, '[data-reference-sheet]', 'Escape'],
  ['Notes', 3, /^Notes/, '[data-notes-sheet]', 'Escape'],
  ['Hint', 1, /^Hint/, '[data-hint-panel]', 'again'],
  ['More', 1, '[data-work-bar-more-toggle]', '[data-start-question-over]', 'Escape'],
];
const tools = () => [['laptop', LAPTOP], ['phone', PHONE]].flatMap(([device, options]) => TOOLS.map(([name, number, label, what, closes]) => [`tools: ${name} on a ${device}`, async () => {
  const { page, errors, close } = await openQuestion(`classwork/${number}`, { device: options });
  const phone = device === 'phone';
  const at = `tools: ${name} on a ${device}`;
  const openTool = async () => { if (phone) await press(page, '[data-question-tools]'); await press(page, label); await page.waitForTimeout(phone || name !== 'Calculator' ? 1200 : 2500); };
  await openTool();
  check(await opened(page, what), `${at} opens by keyboard`);
  if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `tool-${name}-${device}.png`) });
  if (phone && name !== 'More') check(!await opened(page, '[data-question-tools-sheet]'), `${at} closes the sheet it was opened from`);
  if (closes === 'again') await openTool(); else { await page.keyboard.press('Escape'); await page.waitForTimeout(600); }
  check(!await opened(page, what), `${at} closes by keyboard`);
  const back = await page.evaluate((selector) => document.activeElement?.matches(selector), phone && name !== 'More' ? '[data-question-tools]' : '.mathmaster-work-bar-tool');
  check(back, `${at}, then focus is back ${phone && name !== 'More' ? 'on Tools' : 'on it'}`, await active(page));
  check(errors.length === 0, `${at}, no page error`, errors.join('; '));
  await close();
}])).concat([
  // Escape in the first moment, before focus has gone into the calculator: it is on the button that opened it, and that
  // has to be Tools. The sheet's own button is hidden by then, and hears no key. The second opening, so nothing loads.
  ['tools: Escape at once', async () => {
    const { page, errors, close } = await openQuestion('classwork/1', { device: PHONE });
    const at = 'tools: Calculator on a phone, opened again and Escape at once';
    for (const once of [false, true]) {
      await press(page, '[data-question-tools]');
      if (!await tabTo(page, /[Cc]alculator/)) throw new Error('Tab never reached the calculator');
      await page.keyboard.press('Enter');
      if (!once) { await page.locator('[data-graphing-calculator]').waitFor(); await page.waitForTimeout(1200); }
      await page.keyboard.press('Escape');
      await page.waitForTimeout(800);
    }
    check(!await opened(page, '[data-graphing-calculator]'), `${at}: it is closed`);
    check(await page.evaluate(() => document.activeElement?.matches('[data-question-tools]')), `${at}: focus is on Tools`, await active(page));
    check(errors.length === 0, `${at}: no page error`, errors.join('; '));
    await close();
  }],
  ['tools: no calculator', async () => {
    await Promise.all([['laptop', LAPTOP], ['phone', PHONE]].map(async ([device, options]) => {
      const { page, close } = await openQuestion('classwork/2', { device: options });
      if (device === 'phone') await press(page, '[data-question-tools]');
      await press(page, /Calculator unavailable/);
      await page.waitForTimeout(1500);
      check(!await opened(page, '[data-graphing-calculator], [data-calculator-drawer], [data-work-view-floating-tool]'), `tools: a question that allows no calculator opens none (${device})`);
      await close();
    }));
  }],
  // Grades 6 and 7: no calculator unless the student's own accommodation gives one. The question here allows a graphing one.
  ['tools: grade 6', async () => {
    const offered = {};
    await Promise.all(['910004', '910005'].flatMap((student) => [['new', 'studentView=new', LAPTOP], ['new phone', 'studentView=new', PHONE], ['today', 'classic=1', LAPTOP]].map(async ([name, view, device]) => {
      const { page, close } = await openQuestion('classwork/1', { view, device, student, grade6: true });
      // Every calculator button of the question's own tools, by what it says and whether it can be pressed.
      offered[`${student} ${name}`] = await page.evaluate(() => [...document.querySelectorAll('.mathmaster-work-bar-tool, .mathmaster-desktop-action-bar-tools button, .sv-q-sheet__tools button')]
        .map((button) => `${button.getAttribute('aria-label') || button.textContent.trim()}${button.disabled || button.getAttribute('aria-disabled') === 'true' ? ' (off)' : ''}`).filter((text) => /calculator/i.test(text)).sort().join('; '));
      await close();
    })));
    if (process.env.DUMP) console.log(offered);
    const usable = (text) => text.split('; ').some((entry) => entry && !/unavailable|not (allowed|available)|no calculator|\(off\)/i.test(entry));
    check(!usable(offered['910004 new']) && !usable(offered['910004 new phone']) && !usable(offered['910004 today']), 'tools: grade 6, no accommodation: no calculator, in either view', JSON.stringify(offered));
    check(usable(offered['910005 today']) && usable(offered['910005 new']) && usable(offered['910005 new phone']), 'tools: grade 6, with a calculator accommodation: the calculator is there, as in today\'s view', JSON.stringify(offered));
  }],
  ['tools: the STAAR section', async () => {
    const { page, errors, close } = await openQuestion('practice/1');
    check(await opened(page, '[data-staar-shell]') && !await page.locator('html[data-question-layout]').count(), 'tools: a STAAR section keeps the STAAR screen, with no question frame');
    await press(page, '[data-staar-tool="notepad"]');
    check(await opened(page, '.staar-notepad-area'), 'tools: the notepad opens by keyboard on the STAAR screen');
    await page.keyboard.press('Escape');
    await press(page, '[data-staar-tool="lineReader"]');
    check(await page.locator('[data-staar-tool="lineReader"]').getAttribute('aria-pressed') === 'true', 'tools: the line reader turns on by keyboard on the STAAR screen');
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'staar.png') });
    check(errors.length === 0, 'tools: the STAAR section, no page error', errors.join('; '));
    await close();
  }],
]);

const visibleWaysOut = (page) => page.evaluate(() => [...document.querySelectorAll('[data-student-up="question"], .mathmaster-unified-nav-back')]
  .filter((element) => { const box = element.getBoundingClientRect(); return element.checkVisibility() && box.height > 0 && box.bottom > 0 && box.top < innerHeight; }).map((element) => element.className));
const sideways = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
const frame = () => [
  ...[['the graphing calculator', 1, '[data-graphing-calculator]', '[data-graphing-move]'], ['the keypad calculator', 8, '.mathmaster-calculator-panel', '[data-calculator-move]']].flatMap(([name, number, panel, mover]) => [768, 650].map((height) => [`frame: ${name} at 1366 by ${height}`, async () => {
    const label = `frame: ${name} at 1366 by ${height}`;
    const { page, errors, close } = await openQuestion(`classwork/${number}`, { device: { viewport: { width: 1366, height } } });
    const boxes = () => page.evaluate((query) => [query, '.mathmaster-assignment-unified-nav', '.mathmaster-desktop-question-anchor', '.math-tool-workspace', '.mathmaster-desktop-action-bar', '.sv-rail']
      .map((part) => { const { left, top, right, bottom } = document.querySelector(part).getBoundingClientRect(); return { part, left, top, right, bottom }; }), panel);
    const apart = ([one, ...others]) => others.filter((other) => one.left < other.right && other.left < one.right && one.top < other.bottom && other.top < one.bottom).map((other) => other.part);
    await press(page, /alculator$/);
    await page.waitForTimeout(2500);
    for (const where of ['as it opens', 'at the top of the page', 'further down']) {
      if (where !== 'as it opens') { await page.evaluate((y) => window.scrollTo(0, y), where === 'further down' ? 400 : 0); await page.waitForTimeout(400); }
      const all = await boxes();
      check(apart(all).length === 0 && all[0].bottom <= height && all[0].left >= 0, `${label}, ${where}, covers nothing and is all in the window`, JSON.stringify([apart(all), all[0]]));
    }
    check(await sideways(page) <= 0, `${label}, the page does not scroll sideways`);
    if (SHOTS) { await page.evaluate(() => window.scrollTo(0, 67)); await page.waitForTimeout(400); await page.screenshot({ path: path.join(SHOTS, `calculator-${number}-${height}.png`) }); }
    // Moved with the mouse by its Move button's row, it follows the pointer and the task goes back beside the work.
    const before = (await boxes())[0];
    const grip = await page.locator(`${panel} ${name.includes('keypad') ? '[title="Drag calculator"]' : '[data-graphing-drag-handle]'}`).boundingBox();
    const at = { x: grip.x + grip.width / 2, y: grip.y + 4 };
    await page.mouse.move(at.x, at.y); await page.mouse.down(); await page.mouse.move(at.x + 150, at.y - 30, { steps: 5 }); await page.mouse.up();
    await page.waitForTimeout(500);
    const after = await boxes();
    check(Math.abs(after[0].left - before.left - 150) <= 2 && Math.abs(after[0].top - before.top + 30) <= 40 && after[2].right <= after[3].left, `${label}, dragged, follows the pointer`, JSON.stringify([before, after[0]]));
    // Closed, and opened again on another question: where the student left it.
    await page.locator(`${panel} ${mover}`).focus(); await page.keyboard.press('Escape'); await page.waitForTimeout(400);
    await page.locator('.mathmaster-question-number').nth(2).click(); await page.waitForTimeout(3000);
    if (number === 1) { await page.locator('.mathmaster-question-number').nth(0).click(); await page.waitForTimeout(3000); }
    await press(page, /alculator$/); await page.waitForTimeout(2500);
    const next = await page.locator('.mathmaster-calculator-panel, [data-graphing-calculator]').first().boundingBox();
    check(Math.abs(next.x - after[0].left) <= 2 && Math.abs(next.y - after[0].top) <= 2, `${label}, reopened after another question, is where it was left`, JSON.stringify([after[0], next]));
    check(errors.length === 0, `${label}, no page error`, errors.join('; '));
    await close();
  }])),
  ...[[1366, 768], [1366, 650], [1366, 633], [1366, 600], [1366, 560], [1100, 700]].map(([width, height]) => [`frame: the graphing calculator's keys at ${width} by ${height}`, async () => {
    // A Chromebook's page is 560 to 681 tall under the browser's own bars. Nothing lies on any key, and the resize
    // button has its own place beside them: it lay on the middle of Enter, and a press there added no line.
    const { page, close } = await openQuestion('classwork/1', { device: { viewport: { width, height } } });
    const at = `at ${width} by ${height}`;
    await press(page, /alculator$/);
    await page.locator('[data-graphing-keys-toggle]').click();
    await page.waitForTimeout(700);
    const look = () => page.evaluate(() => {
      const corner = document.querySelector('[data-graphing-resize]').getBoundingClientRect();
      return [...document.querySelectorAll('[data-graphing-calculator] .gc-key')].map((key) => {
        const { left, top, right, bottom, width: wide, height: tall } = key.getBoundingClientRect();
        const points = [[0.5, 0.5], [0.1, 0.1], [0.9, 0.1], [0.1, 0.9], [0.9, 0.9]];
        return { name: key.getAttribute('aria-label') || key.innerText, wide, tall,
          whole: points.every(([x, y]) => key.contains(document.elementFromPoint(left + wide * x, top + tall * y))),
          clear: right <= corner.left || bottom <= corner.top };
      });
    });
    const lines = () => page.locator('[data-graphing-calculator] [data-graphing-row-id].gc-row').count();
    for (const where of ['as its keys come up', 'moved by the student']) {
      if (where !== 'as its keys come up') {
        await page.locator('[data-graphing-move]').focus(); await page.keyboard.press('ArrowUp'); await page.keyboard.press('ArrowRight');
        await page.waitForTimeout(400);
      }
      for (const [tab, count] of [['numbers', width < 1300 ? 36 : 35], ['functions', 25], ['letters', width < 1300 ? 40 : 35]]) {
        await page.locator(`[data-keypad-tab="${tab}"]`).click();
        const all = await look();
        const wrong = all.filter((key) => !key.whole || !key.clear || key.tall < 33 || key.wide < 44);
        check(all.length === count && wrong.length === 0, `frame: ${at} every key of the graphing calculator's ${tab} is in sight with nothing on it, ${where}`, JSON.stringify([all.length, wrong]));
      }
      await page.locator('[data-keypad-tab="numbers"]').click();
      const before = await lines();
      const enter = await page.locator('[data-graphing-calculator] [data-key="enter"]').boundingBox();
      await page.mouse.click(enter.x + enter.width / 2, enter.y + enter.height / 2);
      await page.waitForTimeout(300);
      check(await lines() === before + 1, `frame: ${at} a press in the middle of Enter adds a line, ${where}`, JSON.stringify([before, await lines()]));
    }
    await close();
  }]),
  ['frame: a screen with no strip of its own', async () => {
    // Recovery and My Path show questions with no assignment navigator: the frame must hold there too.
    const { page, errors, close } = await openQuestion('classwork/8', { prepare: (target) => target.addInitScript(() => {
      new MutationObserver(() => document.querySelectorAll('.mathmaster-assignment-unified-nav').forEach((nav) => nav.classList.remove('mathmaster-assignment-unified-nav'))).observe(document, { subtree: true, childList: true });
    }) });
    await press(page, /alculator$/);
    await page.waitForTimeout(1500);
    const seen = await page.evaluate(() => {
      const box = (query) => document.querySelector(query)?.getBoundingClientRect();
      const [calculator, work] = [box('.mathmaster-calculator-panel'), box('.math-tool-workspace')];
      return { layout: document.documentElement.dataset.questionLayout, strip: Boolean(document.querySelector('.mathmaster-assignment-unified-nav')), beside: calculator?.right <= work?.left };
    });
    check(seen.layout === 'columns' && !seen.strip && seen.beside && errors.length === 0, 'frame: a screen with no strip of its own keeps the frame, and its calculator is beside the work', JSON.stringify([seen, errors]));
    await close();
  }],
  ['frame: a slow connection', async () => {
    // The frame's file comes after the page has opened at its question. `scrolled`: the student had read on by then.
    await Promise.all([false, true].map(async (scrolled) => {
      const { page, close } = await openQuestion('classwork/8', { whileLate: async (target) => {
        await target.waitForTimeout(2200);
        if (scrolled) { await target.mouse.move(700, 500); await target.mouse.wheel(0, 400); }
        await target.waitForTimeout(300);
      } });
      const [strip, work] = await page.evaluate(() => [document.querySelector('.mathmaster-assignment-unified-nav').getBoundingClientRect().bottom, document.querySelector('.math-tool-workspace').getBoundingClientRect().top]);
      check(scrolled ? work < strip : work >= strip - 1, scrolled ? 'frame: a frame that comes late does not move a student who has scrolled on' : 'frame: a frame that comes late still opens with the first row below the strip', `strip ends ${Math.round(strip)}, work starts ${Math.round(work)}`);
      await close();
    }));
  }],
  ['frame: a calculator opened before the frame comes', async () => {
    // It goes beside the work with the frame, not over Submit and the tools; one the student has moved stays theirs.
    await Promise.all([false, true].map(async (moved) => {
      const place = (page) => page.evaluate(() => { const { left, top, right } = document.querySelector('[data-graphing-calculator]').getBoundingClientRect(); return { left, top, right }; });
      let before = null;
      const { page, errors, close } = await openQuestion('classwork/1', { whileLate: async (target) => {
        await target.waitForTimeout(1500);
        await press(target, /[Gg]raphing calculator/);
        await target.locator('[data-graphing-calculator="floating"]').waitFor({ timeout: 15_000 });
        await target.waitForTimeout(1200);
        if (moved) { await press(target, '[data-graphing-move]', 'ArrowUp'); await keys(target, 'ArrowUp'); await target.waitForTimeout(300); }
        before = await place(target);
      } });
      const after = await place(page);
      const [work, tools] = await page.evaluate(() => ['.math-tool-workspace', '.mathmaster-desktop-action-bar'].map((part) => document.querySelector(part).getBoundingClientRect().left));
      if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `calculator-first-${moved ? 'moved' : 'as-opened'}.png`) });
      if (moved) check(Math.abs(after.top - before.top) <= 1 && errors.length === 0, 'frame: a calculator the student has moved stays where it is when the frame comes', JSON.stringify([before, after, errors]));
      else check(before.right > tools && after.right <= work && errors.length === 0, 'frame: a calculator opened before the frame comes goes beside the work with it', JSON.stringify([before, after, work, tools, errors]));
      await close();
    }));
  }],
  ['frame: full screen is remembered', async () => {
    // One saved choice for the whole view (studentFullScreen.js): closing a question ends full screen and keeps it.
    const { page, errors, close } = await openQuestion('classwork/1');
    const state = () => page.evaluate(() => ({ full: Boolean(document.fullscreenElement), saved: Object.entries(localStorage).filter(([key]) => key.startsWith('mathmaster:studentView:fullScreen:')).map(([, value]) => value).join() }));
    const back = () => page.locator('.mathmaster-unified-nav-back').filter({ visible: true }).first();
    await page.locator('[data-question-full-screen="off"]').filter({ visible: true }).first().click();
    await page.waitForTimeout(800);
    const chosen = await state();
    await back().click();
    await page.waitForFunction(() => !document.documentElement.dataset.questionLayout);
    await page.waitForTimeout(800);
    const closed = await state();
    check(chosen.full && chosen.saved === 'on' && !closed.full && closed.saved === 'on', 'frame: closing a question ends full screen and keeps the choice', JSON.stringify([chosen, closed]));
    await page.goBack();
    await page.waitForSelector('html[data-question-layout]');
    await page.waitForTimeout(1500);
    const before = await state();
    await page.locator('.math-tool-workspace').first().click({ position: { x: 5, y: 5 } });
    await page.waitForTimeout(800);
    const again = await state();
    check(!before.full && again.full, 'frame: the next question is full screen again from the first press', JSON.stringify([before, again]));
    await page.locator('[data-question-full-screen="on"]').filter({ visible: true }).first().click();
    await page.waitForTimeout(800);
    const ended = await state();
    check(!ended.full && ended.saved === '' && errors.length === 0, 'frame: the button ends it and forgets the choice', JSON.stringify([ended, errors]));
    await close();
  }],
  ['frame: Log Out from an open question', async () => {
    // Where the frame's own bars are not drawn, it is in the strip's More: the frame's button, with its question.
    await Promise.all([['a phone', PHONE, false], ['a short window', { viewport: { width: 683, height: 384 } }, false], ['a laptop in full screen', LAPTOP, true]].map(async ([name, device, full]) => {
      const { page, errors, close } = await openQuestion('classwork/1', { device });
      if (full) await press(page, /Full screen$/);
      await press(page, '.mathmaster-assignment-status-chip');
      const button = page.locator('[data-question-account] button').filter({ visible: true });
      const line = await page.locator('[data-question-account]').innerText().catch(() => '');
      check(/Late work accepted until/.test(await page.locator('.mathmaster-assignment-status-panel').innerText()), `frame: on ${name}, More has the dates of the lesson's header`);
      check(/Devon Mercer/.test(line) && /Log Out/.test(line), `frame: on ${name}, More says who is signed in and has Log Out`, line);
      const box = await button.boundingBox();
      check(box && box.y >= 0 && box.y + box.height <= device.viewport.height && box.height >= 44, `frame: on ${name}, Log Out is on the screen and 44px tall`, JSON.stringify(box));
      await button.focus();
      await page.keyboard.press('Enter');
      // Logged out is: the question gone, full screen ended and the question's layout off the page. The browser
      // ends full screen a moment after the question is gone (22 to 23 ms where it was measured, 28 December 2026):
      // read as soon as the question went, a laptop in full screen was still in it, 10 runs of 10. So all three
      // are waited for, ten seconds at most, and then all three are read and held, as before.
      await page.waitForFunction(() => !document.querySelector('.math-tool-workspace') && !document.fullscreenElement && !document.documentElement.dataset.questionLayout, null, { timeout: 10_000 }).catch(() => {});
      const after = await page.evaluate(() => ({ question: Boolean(document.querySelector('.math-tool-workspace')), full: Boolean(document.fullscreenElement), layout: document.documentElement.dataset.questionLayout || '' }));
      check(!after.question && !after.full && after.layout === '' && errors.length === 0, `frame: on ${name}, it logs out and leaves nothing of the question behind`, JSON.stringify([after, errors]));
      await close();
    }));
    // Work not sent yet: it asks first, in the window and over everything, and Escape stays.
    await Promise.all([['a phone', PHONE, false], ['a short window', { viewport: { width: 683, height: 384 } }, false], ['a laptop in full screen', LAPTOP, true]].map(async ([name, device, full]) => {
      const { page, close } = await openQuestion('classwork/1', { device, lesson: 'questions=real', prepare: installDeviceStorageFault });
      await setDeviceStorageFull(page, true);
      await typeIn(page, '.mathmaster-question-stage math-field', '8');
      await page.locator('[data-save-line]').waitFor({ state: 'attached', timeout: 15_000 });
      if (full) await press(page, /Full screen$/);
      await press(page, '.mathmaster-assignment-status-chip');
      await page.locator('[data-question-account] > button').focus();
      await page.keyboard.press('Enter');
      await page.locator('[data-logout-confirm]').waitFor({ timeout: 5_000 }).catch(() => {});
      const asked = await page.evaluate(() => {
        const box = document.querySelector('[data-logout-confirm]');
        if (!box) return null;
        const { top, bottom, left, right } = box.getBoundingClientRect();
        const seen = [...box.querySelectorAll('button')].filter((button) => { const at = button.getBoundingClientRect(); return button.contains(document.elementFromPoint(at.left + at.width / 2, at.top + at.height / 2)); }).length;
        const fixed = document.createElement('div'); fixed.style.cssText = 'position:fixed;inset:0;visibility:hidden'; box.parentElement.append(fixed);
        const window_ = fixed.getBoundingClientRect(); fixed.remove();
        return { inside: top >= 0 && left >= 0 && bottom <= innerHeight + 1 && right <= innerWidth + 1, window: Math.round(window_.height) === innerHeight, seen, focus: document.activeElement.innerText };
      });
      if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `logout-asks-${device.viewport.width}.png`) });
      check(asked?.inside && asked.window && asked.seen === 2 && /Stay/.test(asked.focus), `frame: on ${name}, with work not sent, Log Out asks first, in the window`, JSON.stringify(asked));
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
      check(await page.locator('[data-logout-confirm]').count() === 0 && await page.evaluate(() => /Log Out/.test(document.activeElement.innerText) && Boolean(document.querySelector('.math-tool-workspace'))), `frame: on ${name}, Escape stays, back on Log Out`);
      await close();
    }));
    const { page, close } = await openQuestion('classwork/1');
    await press(page, '.mathmaster-assignment-status-chip');
    check(await page.locator('[data-question-account]').count() === 0, 'frame: with the top bar in view, More does not repeat its Log Out');
    await close();
  }],
  ['frame: Tab goes from the task to the work to the tools', async () => {
    await Promise.all([1, 3].map(async (number) => {
      const { page, close } = await openQuestion(`classwork/${number}`);
      await page.evaluate(() => [...document.querySelectorAll('button')].find((button) => /^(Hide|Show) task/.test(button.innerText) && button.checkVisibility()).focus());
      const went = [];
      for (let press_ = 0; press_ < 14; press_ += 1) {
        await page.keyboard.press('Tab');
        went.push(await page.evaluate(() => (document.activeElement.closest('.math-tool-workspace') ? 'work' : document.activeElement.closest('.mathmaster-desktop-action-bar') ? 'tools' : 'other')));
      }
      check(went.indexOf('work') === 0 && went.indexOf('tools') > went.lastIndexOf('work'), `frame: Classwork ${number}, Tab reaches the work before the tools`, went.join(' '));
      await close();
    }));
  }],
  ['frame: the due time', async () => {
    await Promise.all([['a laptop', LAPTOP], ['a phone', PHONE], ...[['a laptop at 200%', 683, 384], ['a laptop at 250%', 546, 307], ['a narrow laptop', 1000, 700]].map(([name, width, height]) => [name, { viewport: { width, height } }])].flatMap(([name, device]) => [true, false].map(async (set) => {
      const { page, errors, close } = await openQuestion('classwork/1', { device, settings: { lesson: set ? { dueAt: '2027-06-01T23:59' } : { dueAt: null, lateDueAt: null }, question: {} } });
      const seen = await page.evaluate(() => {
        const due = document.querySelector('[data-question-due]');
        if (!due) return null;
        const box = due.getBoundingClientRect();
        const over = [...due.parentElement.children].filter((part) => part !== due && part.checkVisibility()).some((part) => { const other = part.getBoundingClientRect(); return other.right > box.left + 1 && other.left < box.right - 1 && other.bottom > box.top + 1 && other.top < box.bottom - 1; });
        const rows = new Set([...due.parentElement.children].filter((part) => part !== due && part.checkVisibility()).map((part) => { const at = part.getBoundingClientRect(); return Math.round((at.top + at.height / 2) / 24); })).size;
        return { rows, list: due.parentElement.querySelector('select')?.getBoundingClientRect().width || 0, text: due.innerText, inside: box.left >= 0 && box.right <= window.innerWidth && box.top >= 0 && box.width > 0, over, sideways: document.documentElement.scrollWidth > window.innerWidth };
      });
      check(set ? /Due: .*11:59/.test(seen?.text) && seen.inside && !seen.over && !seen.sideways : seen === null, `frame: ${set ? 'the due time is on the screen, outside More' : 'with no due date nothing is said'}, on ${name}`, JSON.stringify(seen));
      if (set && name === 'a narrow laptop') check(seen.rows === 1 && seen.list >= 150, 'frame: a narrow laptop keeps the strip\'s buttons in one row, and its list can be read', JSON.stringify(seen));
      check(errors.length === 0, `frame: the due time (${set ? 'set' : 'none'}) on ${name}, no page error`, errors.join('; '));
      if (SHOTS && set) await page.screenshot({ path: path.join(SHOTS, `due-${device.viewport.width}.png`) });
      await close();
    })));
  }],
  ['frame: the last day for late work', async () => {
    const { page, close } = await openQuestion('classwork/1', { device: { viewport: { width: 1200, height: 700 } }, settings: { lesson: { dueAt: '2025-01-06T23:59', lateDueAt: '2027-06-01T23:59' }, question: {} } });
    const seen = await page.evaluate(() => {
      const due = document.querySelector('[data-question-due]');
      const row = due?.parentElement;
      const cut = [...row.querySelectorAll('button')].filter((button) => button.checkVisibility() && [button, ...button.querySelectorAll('*')].some((part) => part.scrollWidth > part.clientWidth + 1 && getComputedStyle(part).overflowX !== 'visible')).map((button) => button.innerText);
      return due && { text: due.innerText, inside: due.getBoundingClientRect().right <= window.innerWidth, cut };
    });
    check(/Late work accepted until: .*11:59/.test(seen?.text) && seen.inside && seen.cut.length === 0, 'frame: after the due time, the last day for late work is on the screen', JSON.stringify(seen));
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'due-late.png') });
    await close();
  }],
  ['frame: the way on is whole', async () => {
    // The button that takes Submit's place once a question is closed (the polish walk's row N72, "Continue to your re").
    const WINDOWS = [['a laptop', LAPTOP], ['a laptop, larger text', LAPTOP, '910005'], ['the narrowest columns', { viewport: { width: 1200, height: 700 } }], ['a small window', { viewport: { width: 1000, height: 700 } }], ['a short window', { viewport: { width: 683, height: 384 } }], ['a phone', PHONE]];
    const LESSONS = [[/^Continue to your results/, ['classwork', 2]], [/^Next question/, null]];
    await pool(WINDOWS.flatMap(([name, device, student]) => LESSONS.map(([words, only]) => [`frame: the way on, ${name}`, async () => {
      const { page, close } = await openQuestion(only ? 'classwork/1' : 'classwork/2', { device, student, ...(only ? { settings: { lesson: {}, question: {}, only } } : {}) });
      await FORMATS[1][2](page);
      const button = page.locator('.mathmaster-bar-continue:visible').first();
      await button.waitFor({ timeout: 10_000 }).catch(() => {});
      const seen = await button.evaluate((way) => {
        const text = document.createRange(); text.selectNodeContents(way);
        const box = way.getBoundingClientRect(); const bar = (way.closest('.mathmaster-desktop-action-bar, .portrait-action-bar') || way.parentElement).getBoundingClientRect();
        // A word cut inside the button, past its edge, or past the bar that holds it.
        const out = [...text.getClientRects()].filter((line) => line.width > 1 && (line.right > Math.min(box.right, bar.right, window.innerWidth) + 1 || line.left < box.left - 1)).length;
        return { name: way.getAttribute('aria-label'), shows: way.innerText, out, cut: way.scrollWidth - way.clientWidth, high: Math.round(box.height), wide: Math.round(box.width) };
      }).catch((error) => ({ error: error.message.slice(0, 200) }));
      if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `way-on-${name.replace(/\W+/g, '-')}-${only ? 'results' : 'next'}.png`) });
      check(words.test(seen.name) && seen.out === 0 && seen.cut <= 1, `frame: on ${name}, "${words.source.slice(1)}" is whole`, JSON.stringify(seen));
      await close();
    }])), 4);
  }],
  ['frame: More keeps its word', async () => {
    // 620 by 384 is where the row is tightest before it takes a second line.
    await Promise.all([620, 640, 683].map(async (width) => {
      const { page, close } = await openQuestion('classwork/1', { device: { viewport: { width, height: 384 } } });
      const cut = await page.evaluate(() => { const chip = document.querySelector('.mathmaster-assignment-status-chip'); return chip.scrollWidth - chip.clientWidth; });
      check(cut <= 1, `frame: More is not cut in a window ${width} wide`, String(cut));
      await close();
    }));
  }],
  ['frame: one main heading', async () => {
    // The assignment's name, heard only (class mathmaster-assignment-name-heard, the accessibility lane's): not a second
    // one where this frame has its own, and left alone where it has none.
    await Promise.all([['a laptop', LAPTOP, false], ['a phone', PHONE, false], ['a short window', { viewport: { width: 683, height: 384 } }, true]].map(async ([name, device, heard]) => {
      const { page, close } = await openQuestion('classwork/1', { device });
      const seen = await page.evaluate(() => {
        const own = [...document.querySelectorAll('h1')].filter((heading) => heading.checkVisibility()).length;
        const heading = document.createElement('h1'); heading.className = 'mathmaster-assignment-name-heard'; heading.textContent = 'Its name';
        document.querySelector('.mathmaster-assignment-screen').append(heading);
        return { own, heard: heading.checkVisibility() };
      });
      check(seen.heard === heard && (heard || seen.own === 1), `frame: on ${name}, a screen reader has one main heading`, JSON.stringify(seen));
      await close();
    }));
  }],
  ['frame: a long heading', async () => {
    const { page, close } = await openQuestion('classwork/1');
    const covers = await page.evaluate(() => {
      const heading = document.querySelector('.mathmaster-multipart-heading');
      heading.textContent = 'Find the slope and the y-intercept of the line through both points';
      const words = document.createRange(); words.selectNodeContents(heading);
      const button = document.querySelector('.mathmaster-work-view-opener').getBoundingClientRect();
      return [...words.getClientRects()].some((line) => line.right > button.left && line.left < button.right && line.bottom > button.top && line.top < button.bottom);
    });
    check(!covers, 'frame: Open Work View does not cover a long heading');
    await close();
  }],
  ['frame: the question opens in view', async () => {
    await Promise.all([3, 7, 8].map(async (number) => {
      const { page, close } = await openQuestion(`classwork/${number}`);
      await page.waitForTimeout(1500);
      const [strip, work] = await page.evaluate(() => [document.querySelector('.mathmaster-assignment-unified-nav').getBoundingClientRect().bottom, document.querySelector('.math-tool-workspace').getBoundingClientRect().top]);
      check(work >= strip - 1, `frame: Classwork ${number} opens with its first row below the strip`, `strip ends ${Math.round(strip)}, work starts ${Math.round(work)}`);
      await close();
    }));
  }],
  ['frame: the laptop', async () => {
    const { page, errors, close } = await openQuestion('classwork/9');
    const columns = await page.evaluate(() => ['.mathmaster-desktop-question-anchor', '.math-tool-workspace', '.mathmaster-desktop-action-bar'].map((part) => { const box = document.querySelector(part).getBoundingClientRect(); return { left: box.left, right: box.right, top: box.top }; }));
    check(columns[0].right <= columns[1].left && columns[1].right <= columns[2].left && columns.every((box) => box.top < 260), 'frame: the task, the work and the tools are side by side', JSON.stringify(columns));
    check(await sideways(page) <= 0, 'frame: the laptop page does not scroll sideways');
    await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(400);
    let ways = await visibleWaysOut(page);
    check(ways.length === 1 && /sv-up/.test(ways[0]), 'frame: at the top of the page the one way out is the top bar\'s', ways.join());
    await page.evaluate(() => window.scrollTo(0, 400)); await page.waitForTimeout(400);
    ways = await visibleWaysOut(page);
    check(ways.length === 1 && /sv-up/.test(ways[0]), 'frame: further down, the one way out is still the top bar\'s, which stays on screen (slice 1c)', ways.join());
    // Round the whole page with Tab and back: what has focus is never under the strip.
    const hidden = [];
    for (const key of ['Tab', 'Shift+Tab']) {
      for (let step = 0; step < 45; step += 1) {
        await page.keyboard.press(key);
        await page.waitForTimeout(40);
        const under = await page.evaluate(() => {
          const element = document.activeElement;
          const nav = document.querySelector('.mathmaster-assignment-unified-nav');
          if (!element || element === document.body || nav.contains(element) || !element.closest('.mathmaster-question-stage')) return null;
          const box = element.getBoundingClientRect();
          return box.top < nav.getBoundingClientRect().bottom - 1 ? `${element.getAttribute('aria-label') || element.textContent.slice(0, 30)} at ${Math.round(box.top)}` : null;
        });
        if (under) hidden.push(under);
      }
    }
    check(hidden.length === 0, 'frame: nothing Tab reaches is under the strip', hidden.join('; '));
    // Backwards from the work: a headless browser refuses full screen once Tab has run off the end of the page (it
    // has no controls of its own for Tab to pass through), so the question is opened again with focus in the work.
    await page.reload(); await page.waitForSelector('html[data-question-layout]'); await page.waitForTimeout(2000);
    await press(page, '[data-question-full-screen="off"]', 'Enter', { key: 'Shift+Tab' });
    await page.waitForTimeout(700);
    check(await page.evaluate(() => Boolean(document.fullscreenElement) && 'questionFull' in document.documentElement.dataset) && !await opened(page, '.sv-rail') && !await opened(page, '.sv-top'), 'frame: full screen leaves the strip and the question');
    check((await visibleWaysOut(page)).length === 1, 'frame: full screen has one way out');
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'full-laptop.png') });
    check(/Exit full screen/.test(await active(page)), 'frame: focus stays on the full screen button', await active(page));
    await page.keyboard.press('Enter');
    await page.waitForTimeout(700);
    // A browser that refuses: the question still gets the window, and focus is not lost.
    await page.evaluate(() => { document.documentElement.requestFullscreen = () => Promise.reject(new TypeError('not granted')); });
    await page.keyboard.press('Enter'); await page.waitForTimeout(400);
    check(await page.evaluate(() => !document.fullscreenElement && 'questionFull' in document.documentElement.dataset) && /Exit full screen/.test(await active(page)), 'frame: where the browser refuses full screen, the question still gets the window and focus stays', await active(page));
    await page.keyboard.press('Enter'); await page.waitForTimeout(400);
    check(await page.evaluate(() => !document.fullscreenElement) && await opened(page, '.sv-rail') && await page.locator('.mathmaster-section-tabs').count() === 1, 'frame: out of full screen, the rail and the whole strip are back');
    await press(page, /^Next question/);
    await page.locator('[data-staar-shell]').waitFor({ timeout: 20_000 }).catch(() => {});
    check(/practice/.test(new URL(page.url()).pathname) && await page.locator('html[data-question-layout]').count() === 0, 'frame: Next goes on to the next section, and a STAAR section has no question frame', page.url());
    check(errors.length === 0, 'frame: the laptop, no page error', errors.join('; '));
    await close();
  }],
  ['frame: the phone', async () => {
    const { page, errors, close } = await openQuestion('classwork/3', { device: PHONE });
    const dock = await page.evaluate(() => { const box = document.querySelector('.portrait-action-bar').getBoundingClientRect(); return { bottom: Math.round(box.bottom), screen: innerHeight, places: document.querySelector('.sv-bar')?.checkVisibility() ?? false }; });
    check(dock.bottom === dock.screen && !dock.places, 'frame: the dock is the bottom of the phone, with nothing over it', JSON.stringify(dock));
    check(await sideways(page) <= 0, 'frame: the phone page does not scroll sideways');
    check((await visibleWaysOut(page)).length === 1, 'frame: the phone has one way out');
    await press(page, '[data-question-tools]');
    const inside = await page.evaluate(() => {
      const sheet = document.querySelector('[data-question-tools-sheet]');
      const box = sheet.getBoundingClientRect();
      const tiles = [...sheet.querySelectorAll('button')].map((button) => button.getBoundingClientRect());
      return { focus: sheet.contains(document.activeElement), bottom: Math.round(box.bottom), small: tiles.filter((tile) => tile.height < 44).length, over: document.elementFromPoint(195, box.top + 30)?.closest('[data-question-tools-sheet]') !== null };
    });
    check(inside.focus && inside.bottom === 844 && inside.small === 0 && inside.over, 'frame: the Tools sheet opens over the question, with focus in it and every control 44px or taller', JSON.stringify(inside));
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'sheet-phone.png') });
    let left = false;
    for (let step = 0; step < 14; step += 1) { await page.keyboard.press('Tab'); left ||= await page.evaluate(() => !document.querySelector('[data-question-tools-sheet]').contains(document.activeElement)); }
    check(!left, 'frame: Tab stays in the open sheet');
    await press(page, '[data-question-tools-sheet] [data-question-full-screen="off"]');
    await page.waitForTimeout(700);
    check(await page.evaluate(() => Boolean(document.fullscreenElement)) && !await opened(page, '[data-question-tools-sheet]') && !await opened(page, '.mm-identity-bar') && await opened(page, '.portrait-action-bar'), 'frame: full screen from the sheet leaves the strip, the question and the dock');
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'full-phone.png') });
    await press(page, '[data-question-full-screen="on"]');
    await page.waitForTimeout(500);
    await press(page, '[data-question-tools]');
    await page.keyboard.press('Escape'); await page.waitForTimeout(300);
    check(!await opened(page, '[data-question-tools-sheet]') && await page.evaluate(() => document.activeElement?.matches('[data-question-tools]')), 'frame: Escape closes the sheet, and focus is on Tools');
    await press(page, '.sv-q-dock[aria-label="Next question"]');
    await page.waitForTimeout(1500);
    check(/Q4 of 9/.test(await page.locator('.mathmaster-location-short').textContent()), 'frame: › in the dock goes to the next question');
    check(errors.length === 0, 'frame: the phone, no page error', errors.join('; '));
    await close();
  }],
  ['frame: References open on a laptop', async () => {
    const { page, errors, close } = await openQuestion('classwork/1');
    await press(page, /References$/);
    await page.waitForTimeout(2000);
    const seen = await page.evaluate(() => {
      const box = (element) => { const { left, top, right, bottom } = element.getBoundingClientRect(); return { left, top, right, bottom }; };
      const title = [...document.querySelectorAll('.math-tool-workspace :is(h2, h3)')].find((element) => element.checkVisibility());
      const words = document.createRange(); words.selectNodeContents(title);
      const sheet = box(document.querySelector('[data-reference-sheet="drawer"]'));
      return { title: box(words), opener: box(document.querySelector('.mathmaster-work-view-opener')), sheet, work: box(document.querySelector('.math-tool-workspace')), tools: box(document.querySelector('.mathmaster-desktop-action-bar')) };
    });
    const clear = (one, two) => one.right <= two.left || two.right <= one.left || one.bottom <= two.top || two.bottom <= one.top;
    check(clear(seen.title, seen.opener), 'frame: with References open, Open Work View is not on the title', JSON.stringify(seen));
    check(seen.work.right - seen.work.left >= 450 && clear(seen.work, seen.tools) && seen.tools.right <= seen.sheet.left, 'frame: with References open, the work has room and nothing is under the sheet', JSON.stringify(seen));
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, 'references-laptop.png') });
    check(errors.length === 0, 'frame: with References open, no page error', errors.join('; '));
    await close();
  }],
  // A 1366 by 768 laptop at 200% and at 250% zoom, and a phone on its side: the question has the window.
  ...[['a laptop at 200%', 683, 384], ['a laptop at 250%', 546, 307], ['a phone on its side', 740, 360]].map(([name, width, height]) => [`frame: a short window, ${name}`, async () => {
    const label = `frame: a short window, ${name}`;
    const { page, errors, close } = await openQuestion('classwork/1', { device: { viewport: { width, height } } });
    const seen = await page.evaluate(() => {
      const shown = (element) => Boolean(element?.checkVisibility() && element.getBoundingClientRect().height);
      const strip = document.querySelector('.mathmaster-assignment-unified-nav');
      return {
        bars: ['.sv-rail', '.sv-top', '.sv-bar'].filter((part) => [...document.querySelectorAll(part)].some(shown)),
        cut: [...strip.querySelectorAll('button, select')].filter((element) => shown(element) && (element.getBoundingClientRect().right > innerWidth + 1 || element.getBoundingClientRect().left < 0)).map((element) => element.innerText || element.ariaLabel),
        work: innerHeight - strip.getBoundingClientRect().bottom,
        // The strip's full-screen button is its picture, with its name for a screen reader.
        picture: (() => { const button = strip.querySelector('.sv-q-full--strip'); return Boolean(button && /Full screen/.test(button.textContent) && button.getBoundingClientRect().width <= 60); })(),
        more: (({ scrollWidth, clientWidth }) => scrollWidth - clientWidth)(strip.querySelector('.mathmaster-assignment-status-chip')),
        over: [...strip.querySelectorAll('button, select, strong')].filter((element) => shown(element) && getComputedStyle(element.parentElement).clipPath === 'none').flatMap((element, at, all) => all.slice(at + 1).filter((other) => {
          const [a, b] = [element.getBoundingClientRect(), other.getBoundingClientRect()];
          return Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
        }).map((other) => `${element.innerText} and ${other.innerText}`)),
      };
    });
    check(seen.bars.length === 0 && seen.work >= height * 0.5, `${label}, has no places and no top bar over the work`, JSON.stringify(seen));
    check(seen.cut.length === 0, `${label}, no button of the strip is off the window`, seen.cut.join('; '));
    check(seen.picture, `${label}, the strip's full-screen button is its picture, and keeps its name`);
    check(seen.more <= 1 && seen.over.length === 0, `${label}, More says its whole word and nothing in the strip is over anything else`, JSON.stringify([seen.more, seen.over]));
    check((await visibleWaysOut(page)).length === 1 && await sideways(page) <= 0, `${label}, has one way out and does not scroll sideways`);
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `short-${width}.png`) });
    await page.locator('.mathmaster-unified-nav-back').focus(); await page.keyboard.press('Enter');
    await page.waitForFunction(() => !document.documentElement.dataset.questionLayout);
    check(await opened(page, '.sv-rail') || await opened(page, '.sv-bar'), `${label}, out of the question the places are back`);
    check(errors.length === 0, `${label}, no page error`, errors.join('; '));
    await close();
  }]),
  ['frame: a narrow laptop', async () => {
    const { page, close } = await openQuestion('classwork/1', { device: { viewport: { width: 1024, height: 768 } } });
    check(await page.locator('html[data-question-layout="stack"]').count() === 1 && await sideways(page) <= 0, 'frame: a narrow window keeps the task above the work, and does not scroll sideways');
    await close();
  }],
  ['frame: large text and high contrast', async () => {
    await Promise.all([['laptop', LAPTOP], ['phone', PHONE]].map(async ([device, options]) => {
      const { page, errors, close } = await openQuestion('classwork/1', { device: options, student: '910005' });
      if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `accommodations-${device}.png`) });
      check(await sideways(page) <= 0 && errors.length === 0, `frame: a student with large text, high contrast and read-aloud, on a ${device}: nothing sideways, no page error`, errors.join('; '));
      await close();
    }));
  }],
  ['frame: larger text is larger once', async () => {
    // The page's root is 120% for this student (platform/layout/largerText.js): the frame's own buttons are 1.2 times
    // another student's, not 1.44, and the strip's status keeps its last word.
    await Promise.all([['a laptop', LAPTOP], ['the narrowest columns', { viewport: { width: 1200, height: 700 } }], ['a phone', PHONE]].map(async ([name, device]) => {
      const [plain, large] = await Promise.all(['910004', '910005'].map(async (student) => {
        const { page, close } = await openQuestion('classwork/1', { device, student });
        const seen = await page.evaluate(() => {
          const button = [...document.querySelectorAll('.mathmaster-desktop-action-bar-tools > button, .sv-q-dock')].find((entry) => entry.checkVisibility());
          const chip = document.querySelector('.mathmaster-assignment-status-chip');
          return { size: parseFloat(getComputedStyle(button).fontSize), words: chip.innerText, cut: chip.scrollWidth - chip.clientWidth };
        });
        await close();
        return seen;
      }));
      check(Math.abs(large.size / plain.size - 1.2) < 0.02, `frame: on ${name}, larger text makes a tool's button 1.2 times the size`, JSON.stringify([plain.size, large.size]));
      check(large.words && large.cut <= 1 && plain.cut <= 1, `frame: on ${name}, the strip's status is whole`, JSON.stringify([plain, large]));
    }));
  }],
  ['frame: a section closed while a draft is being saved', async () => {
    // The strip's save line, which only full screen shows, says what the line under the question says, and never "You
    // may keep working." in a section that has closed (saveStatusModel.js, saveLineWhenClosed). The teacher closes
    // Classwork at the moment the draft is on the device and on its way.
    const { page, errors, close } = await openQuestion('classwork/1', { lesson: 'questions=real', prepare: (target) => target.addInitScript(() => {
      window.__saveLines = [];
      const words = (selector) => document.querySelector(selector)?.textContent.trim() || '';
      new MutationObserver(() => {
        const now = [words('[data-save-line]'), words('.sv-q-saved')];
        if (window.__saveLines.at(-1)?.join() !== now.join()) window.__saveLines.push(now);
        if (!window.__closeOnDraft || !/ You may keep working\.$/.test(now[1])) return;
        const classId = window.__closeOnDraft; window.__closeOnDraft = null;
        window.__mmHarnessStore.update('assignments/a-today', { sectionAccess: { classwork: { overridesByClassId: { [classId]: { state: 'closed', changedAt: new Date().toISOString() } } } } });
      }).observe(document, { subtree: true, childList: true, characterData: true });
    }) });
    await page.locator('[data-question-full-screen="off"]').filter({ visible: true }).first().click();
    await page.locator('html[data-question-full]').waitFor({ state: 'attached', timeout: 10_000 });
    // The save waits until the closed section has been drawn, however slow the machine.
    await page.evaluate(() => { window.__closeOnDraft = window.__mmHarnessStore.get('grades/910004').classId; window.__mmHarnessStore.holdWrites(true); });
    await typeIn(page, '.mathmaster-question-stage math-field', '8');
    const DRAFT = 'Draft saved on this device.';
    await page.waitForFunction((line) => window.__saveLines.some(([, strip]) => strip === line), DRAFT, { timeout: 15_000 }).catch(() => {});
    const lines = await page.evaluate(() => window.__saveLines);
    await page.evaluate(() => { window.__mmHarnessStore.holdWrites(false); });
    const strip = lines.map(([, words]) => words);
    const open = strip.indexOf(`${DRAFT} You may keep working.`);
    check(open >= 0 && strip.indexOf(DRAFT) > open, 'frame: in full screen, a section that closes no longer says to keep working', JSON.stringify(lines));
    check(lines.every(([under, above]) => under === above) && errors.length === 0, 'frame: in full screen, the strip and the line under the question say the same', JSON.stringify([lines, errors]));
    await close();
  }],
  ['frame: a long status in full screen', async () => {
    // The longest real one, a reopened lesson's (myTeamsGrades.js, describeReopenedWork), written into the chip.
    await Promise.all([[1366, '910005'], [1200, '910005'], [1200, '910004']].map(async ([width, student]) => {
      const { page, close } = await openQuestion('classwork/1', { device: { viewport: { width, height: 768 } }, student });
      await page.locator('[data-question-full-screen="off"]').filter({ visible: true }).first().click();
      await page.locator('html[data-question-full]').waitFor({ state: 'attached', timeout: 10_000 });
      const seen = await page.evaluate(() => {
        const way = () => [...document.querySelectorAll('[data-question-full-screen="on"]')].find((entry) => entry.checkVisibility()).getBoundingClientRect();
        const before = way().right;
        const chip = document.querySelector('.mathmaster-assignment-status-chip');
        chip.textContent = 'Reopened: earn up to 85 until Fri, Jan 16, 11:59 PM +1';
        const out = way();
        return { before, cut: chip.scrollWidth - chip.clientWidth, chip: chip.getBoundingClientRect().right, right: out.right, window: window.innerWidth };
      });
      check(seen.cut <= 1 && seen.chip <= seen.window && seen.right <= seen.window && Math.abs(seen.right - seen.before) <= 1, `frame: in full screen ${width} wide, ${student === '910005' ? 'larger text, ' : ''}a long status is whole and "Exit full screen" stays at the right, in the window`, JSON.stringify(seen));
      await close();
    }));
  }],
  ['frame: Hide task beside an open calculator', async () => {
    // With a tool beside the page the task is above the work: its button is on it, seen and pressed, and not under the tools.
    await Promise.all([[/^\|?\|?.*Graphing calculator/, 'the graphing calculator'], [/References/, 'References']].map(async ([tool, name]) => {
      const { page, close } = await openQuestion('classwork/1');
      await press(page, tool);
      await page.waitForTimeout(1200);
      const seen = await page.evaluate(() => {
        const button = [...document.querySelectorAll('button')].find((entry) => /^(Hide|Show) task/.test(entry.innerText) && entry.checkVisibility());
        const card = button.closest('.mathmaster-desktop-question-anchor').getBoundingClientRect();
        const at = button.getBoundingClientRect();
        return { inside: at.left >= card.left && at.right <= card.right && at.top >= card.top, seen: button.contains(document.elementFromPoint(at.left + at.width / 2, at.top + at.height / 2)) };
      });
      check(seen.inside && seen.seen, `frame: with ${name} open, Hide task is on the task and nothing is over it`, JSON.stringify(seen));
      await close();
    }));
  }],
];

const shown = (page, selector) => page.locator(selector).filter({ visible: true }).allInnerTexts().then((texts) => texts.join(' | ').replace(/\s+/g, ' '));
// Inside the window, and nothing drawn over its middle.
const inSight = (page, selector) => page.evaluate((query) => [...document.querySelectorAll(query)].some((element) => {
  const box = element.getBoundingClientRect();
  if (!element.checkVisibility() || box.height === 0 || box.top < 0 || box.bottom > innerHeight) return false;
  const top = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
  return Boolean(top && (element.contains(top) || top.contains(element)));
}), selector);
const elements = () => [['laptop', LAPTOP], ['phone', PHONE]].flatMap(([device, options]) => {
  const on = (name) => `elements: ${name}, on a ${device}`;
  const row = (name, open, look) => [on(name), async () => {
    const { page, close } = await openQuestion(open.where, { device: options, ...open });
    await look(page, on(name));
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `element-${name.replace(/\W+/g, '-')}-${device}.png`) });
    await close();
  }];
  return [
    row('Warm-Up time', { where: 'warmup/1', clock: 'p3StartMin=2' }, async (page, label) => {
      check(/\d+ min/.test(await shown(page, '.mathmaster-assignment-unified-nav')) && /When time ends/.test(await shown(page, '.mathmaster-question-stage-status')), label);
    }),
    row('Warm-Up open while in Classwork', { where: 'classwork/1', clock: 'p3StartMin=2' }, async (page, label) => check(/Warm-Up open/.test(await shown(page, '.mathmaster-assignment-status-chip')), label)),
    row('exit ticket time', { where: 'dol/1', clock: 'p3StartMin=60&p3EndMin=9' }, async (page, label) => {
      // The notice that it opened may cover it for a moment, as in today's view.
      if (await opened(page, '.mm-toast')) { await page.locator('.mm-toast button').first().press('Enter'); await page.waitForTimeout(700); }
      check(/Exit ticket open . \d+ min/.test(await shown(page, '.mathmaster-unified-nav-alert')) && await inSight(page, '.mathmaster-unified-nav-alert'), label);
    }),
    row('after class has ended', { where: 'classwork/1', clock: 'p3Over=1' }, async (page, label) => {
      if (device === 'phone') await press(page, /Show progress/);
      check(/Class ended/.test(await shown(page, '.mathmaster-section-tabs')) && /Time is up/.test(await shown(page, '.mathmaster-section-tabs')), label);
    }),
    row('the door to a second try', { where: 'practice/1', assignment: 'a-section-doors', student: '910982', clock: 'recovery=doors' }, async (page, label) => {
      if (device === 'phone') await press(page, /Show progress/);
      check(/Recovery ready/.test(await shown(page, '.mathmaster-section-tabs')), label);
    }),
    row('the worked example', { where: 'classwork/1', prepare: (page) => page.addInitScript(() => { window.__mmKeepExample = true; }) }, async (page, label) => {
      check(await inSight(page, '[data-example-dialog]') && await page.evaluate(() => document.querySelector('[data-example-dialog]').contains(document.activeElement)), `${label}, opens over the frame with focus in it`);
      await page.keyboard.press('Escape'); await page.waitForTimeout(500);
      // On a phone, on the step's heading, with no keypad over it (owner decision Q905).
      const [landed, where] = device === 'phone' ? ['h1, h2, h3, h4, h5, h6', "step's heading"] : ['math-field', 'answer box'];
      check(!await opened(page, '[data-example-dialog]') && await page.evaluate((selector) => document.activeElement.matches(selector), landed) && !(device === 'phone' && await opened(page, '.mathmaster-mobile-numeric-keypad')), `${label}, closes by keyboard and the cursor is ${device === 'phone' ? 'on' : 'in'} the ${where}`, await active(page));
    }),
    row('Tips, in Notes', { where: 'classwork/3' }, async (page, label) => {
      if (device === 'phone') await press(page, '[data-question-tools]');
      await press(page, /^Notes/);
      const tips = () => shown(page, '[data-notes-sheet]');
      const first = await tips();
      await press(page, /Next (note|tip)/);
      check(/m is the slope/.test(first) && /compare each slope with 3/.test(await tips()), `${label}, open and step on by keyboard`, `${first.slice(0, 250)} THEN ${(await tips()).slice(0, 250)}`);
    }),
    row('Pre-Flight, Tips off', { where: 'classwork/3', settings: { lesson: { guidedNotesBySection: { classwork: 'off' } } } }, async (page, label) => {
      if (device === 'phone') await press(page, '[data-question-tools]');
      await press(page, /^Notes/);
      const text = await shown(page, '[data-notes-sheet]');
      check(/How to do this/.test(text) && !/m is the slope/.test(text), label, text);
    }),
    row('Pre-Flight, a basic calculator', { where: 'classwork/1', settings: { question: { calculatorPolicy: 'basic' } } }, async (page, label) => {
      if (device === 'phone') await press(page, '[data-question-tools]');
      await press(page, /Calculator/);
      await page.waitForTimeout(1500);
      check(/Basic calculator/i.test(await page.evaluate(() => document.body.innerText)) && !await opened(page, '[data-graphing-calculator]'), label);
    }),
    ...[['squareRoot', 'square root', /Square root calculator/i, '√', 'sin'], ['scientific', 'scientific', /Scientific calculator/i, 'sin', null]].map(([mode, name, title, key, never]) => row(`Pre-Flight, a ${name} calculator`, { where: 'classwork/1', settings: { question: { calculatorPolicy: mode } } }, async (page, label) => {
      if (device === 'phone') await press(page, '[data-question-tools]');
      await press(page, /alculator$/);
      await page.waitForTimeout(1500);
      const text = await shown(page, '.mathmaster-calculator-panel');
      check(title.test(text) && text.includes(key) && !(never && text.includes(never)) && !await opened(page, '[data-graphing-calculator]'), label, text.slice(0, 300));
    })),
    // Asked for by its address, a closed section gives the next open one, as in today's view; from there its tab is shut.
    row('a section the teacher closed for this class', { where: 'warmup/1', clock: 'p3StartMin=2', settings: { lesson: { sectionAccess: { classwork: { defaultState: 'open', overridesByClassId: { 'c-alg2-p3': { state: 'closed' } } } } } } }, async (page, label) => {
      if (device === 'phone') await press(page, /Show progress/);
      const tab = page.locator('.mathmaster-section-tab', { hasText: 'Classwork' }).first();
      const text = await tab.innerText();
      await tab.focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(3000);
      const stage = await shown(page, '.mathmaster-question-stage');
      const submits = await page.getByRole('button', { name: /^Submit/ }).filter({ visible: true }).evaluateAll((buttons) => buttons.filter((button) => !button.disabled).length);
      const typed = await page.locator('.math-tool-workspace math-field').first().evaluate((field) => field.readOnly || Boolean(field.closest('fieldset:disabled, [inert]')));
      check(/Closed by your teacher/.test(text) && /classwork\/1/.test(page.url()) && submits === 0 && typed, `${label}, can be read and not answered`, `${text}; ${page.url()}; ${submits} Submit; closed ${typed}; ${stage.slice(0, 300)}`);
    }),
    ...[[1, /1 of 3/, 'three on a typed answer'], [2, /only try/, 'one on a choice']].map(([number, words, name]) => row(`tries, ${name}`, { where: `classwork/${number}` }, async (page, label) => {
      const text = await shown(page, '.mathmaster-bar-submit');
      check(words.test(text), label, text);
    })),
    row('an example closed on work that takes no cursor', { where: 'classwork/8', prepare: (page) => page.addInitScript(() => { window.__mmKeepExample = true; }) }, async (page, label) => {
      await page.keyboard.press('Escape'); await page.waitForTimeout(700);
      check(!await opened(page, '[data-example-dialog]') && await page.evaluate(() => document.activeElement.matches('[data-work-heading]')), `${label}, gives focus to the work's own heading`, await active(page));
    }),
    row('an example closed on work with no cursor and no heading marked for it', { where: 'classwork/8', prepare: (page) => page.addInitScript(() => { window.__mmKeepExample = true; }) }, async (page, label) => {
      await page.evaluate(() => document.querySelectorAll('[data-work-heading]').forEach((heading) => heading.removeAttribute('data-work-heading')));
      await page.keyboard.press('Escape'); await page.waitForTimeout(700);
      // A phone goes to the first heading of the work it draws, marked or not (owner decision Q905).
      check(!await opened(page, '[data-example-dialog]') && await page.evaluate((selector) => document.activeElement.matches(selector), device === 'phone' ? '.mathmaster-question-tool-workspace :is(h1, h2, h3, h4, h5, h6, [role="heading"])' : '[data-hint-control]'), `${label}, gives focus to ${device === 'phone' ? "the work's first heading" : 'Hint'}`, await active(page));
    }),
    row('tries and feedback', { where: 'classwork/2' }, async (page, label) => {
      await tabTo(page, '.math-tool-workspace [role="radio"]');
      for (let step = 0; step < 3 && !/equally steep/.test(await active(page)); step += 1) await page.keyboard.press('ArrowDown');
      await page.keyboard.press('Space');
      await press(page, '.mathmaster-bar-submit');
      await page.waitForTimeout(2500);
      const text = await shown(page, '.mathmaster-question-stage');
      check(/Incorrect/.test(text) && /only try/.test(text) && /worked solution/i.test(text), label, text.slice(0, 300));
    }),
    row('read aloud, words and translation', { where: 'classwork/1', assignment: 'a-eb', student: '910960', clock: 'eb=1' }, async (page, label) => {
      if (device === 'phone') await press(page, '[data-question-tools]');
      const text = await shown(page, '.mathmaster-question-stage');
      check(/Translate/.test(text) && /Vocabulary|Glossary|Words/i.test(text) && /Read/i.test(text), label, text.slice(0, 400));
    }),
    row('the lesson header\'s dates and grades', { where: 'classwork/1' }, async (page, label) => {
      await press(page, '.mathmaster-assignment-status-chip');
      const text = await shown(page, '.mathmaster-assignment-status-panel');
      check(/Due:/.test(text) && /Late work accepted until/.test(text) && /Daily classwork: In progress/.test(text) && /Grade so far/.test(text), label, text);
    }),
    row('work that is not saved', { where: 'classwork/1', lesson: 'questions=real', prepare: installDeviceStorageFault }, async (page, label) => {
      await setDeviceStorageFull(page, true);
      await typeIn(page, '.mathmaster-question-stage math-field', '8');
      await page.locator('[data-save-line]').waitFor({ state: 'attached', timeout: 15_000 });
      await page.waitForTimeout(1500);
      check(/Not saved/.test(await shown(page, '[data-save-line]')) && await inSight(page, '[data-save-line]'), `${label}, is said in sight`, await shown(page, '[data-save-line]'));
    }),
  ];
});

const AXE = readFileSync(path.join(repo, 'node_modules/axe-core/axe.min.js'), 'utf8');
const a11y = () => ['light', 'dark'].flatMap((theme) => [['laptop', LAPTOP], ['phone', PHONE]].map(([device, options]) => [`a11y: ${device}, ${theme}`, async () => {
  const { page, close } = await openQuestion('classwork/1', { device: options, theme });
  const scan = async (state) => {
    await page.evaluate(AXE);
    const found = await page.evaluate(async () => {
      const result = await window.axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] });
      return result.violations.flatMap((violation) => violation.nodes.map((node) => `${violation.id}: ${node.target.join(' ')}`));
    });
    check(found.length === 0, `a11y: ${device}, ${theme}, ${state}: axe finds nothing`, found.slice(0, 6).join(' | '));
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `a11y-${device}-${theme}-${state.replace(/\W+/g, '-')}.png`) });
  };
  await scan('the question');
  if (device === 'phone') { await press(page, '[data-question-tools]'); await scan('the Tools sheet'); }
  await close();
}]));

const PARTS = { answers: () => [...answers(), ...staged()], tools, frame, elements, a11y };
const wanted = PART ? [PART] : Object.keys(PARTS);
await pool(wanted.flatMap((name) => PARTS[name]()).filter(([label]) => !ONLY || label.includes(ONLY)), 4);
await browser.close();
console.log(`${checks - failures.length} of ${checks} checks passed`);
process.exit(failures.length ? 1 : 0);
