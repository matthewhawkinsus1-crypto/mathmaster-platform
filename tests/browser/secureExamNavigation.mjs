// Drive a secure test the way a student moves through it — in a real browser,
// at Chromebook (1366×768) and phone (390×844) sizes.
//
// HOW TO RUN (it starts its own Vite unless SECURE_NAV_ORIGIN points at one):
//
//   PLAYWRIGHT_BROWSERS_PATH=/opt/pw-browsers node tests/browser/secureExamNavigation.mjs
//   SECURE_NAV_SHOTS=/some/dir …        # where screenshots go
//   SECURE_NAV_ORIGIN=http://localhost:5241 …   # reuse a running harness server
//   SECURE_NAV_JOURNEYS=backtrack,practice …     # run only these journeys
//
// WHAT IS REAL. The student's Tests & Exams list, the secure container, its
// header, question list, review screen and pause screens, RichQuestionRuntime
// and QuestionEngine with a real registry tool — the production components —
// against src/services/secureExamService.js in its MOCK_LOCAL sandbox, which
// plays the navigation contract (see that file's header). Nothing reaches a
// network: firebase.js is the emulator module and every non-local request is
// aborted.
//
// WHAT IT CHECKS, as a student would notice it:
//   - the start screen states the new rules (move, skip, mark, change until
//     Submit) and none of the old ones ("one attempt", "cannot go back") or
//     the jargon ("monitored web delivery");
//   - "Question N of M" follows the question on screen, not a count;
//   - Next skips ahead, Previous goes back, and a typed answer is still there;
//   - "Back to questions" from the review (and from the module review) shows
//     the answer as the student left it — a choice, a typed answer, and a
//     two-part answer whose untouched part survives a later change, all the
//     way to the record the teacher releases;
//   - mark for review shows in the header and the question list;
//   - the question list opens from the header, fits a phone, and shows
//     answered / no answer / marked / not opened / current;
//   - a Digital SAT practice test reviews module 1 before module 2 opens, and
//     module 1 is closed after that;
//   - the review before Submit lists blank and marked questions and says blank
//     ones count as zero; a practice test's results open from the finished
//     screen;
//   - a Rich Tool's final action reads "Save answer", saves a draft, shows no
//     verdict and leaves the tool open;
//   - a teacher pause mid-move shows the pause, never a question that will not
//     load — above an enlarged question too — and resuming reopens the SAME
//     question;
//   - an answer the older one-way runtime locked says so, and Next moves on;
//   - the second time the student leaves the window they are warned (naming
//     copy, paste and right-click too), with a way back to full screen; the
//     third time pauses the test with its own words; time running out ends the
//     test as timed out;
//   - a teacher's pause reaches a student who is only reading; the pause takes
//     focus and nothing typed reaches the answer under it; afterwards focus is
//     back where the student was;
//   - the question list keeps keyboard focus, and Tab never walks off the page
//     (which the integrity logger would count as leaving the test);
//   - the start screen states the student's own time — extended time before
//     Start, even from a card that does not know it, and the time LEFT when
//     they come back to a test whose clock kept running;
//   - the finished and pause titles do not overlap when they wrap on a phone,
//     and are readable on their backgrounds, in the light and the dark theme;
//   - nothing says right, wrong or correct while any question can be answered;
//   - a student whose plan grants a glossary on a test gets Vocabulary on a
//     Rich Tool item, terms and definitions without worked examples (H-16);
//   - an item that cannot be drawn says so inside the page's one main
//     landmark, without "your grade is not affected" or a copyable report, and
//     the rest of the Test still works: Try again, Next, Previous with the
//     answer kept, the review and Submit;
//   - a tool that throws inside the question engine says the same, not the
//     engine's own panel ("your grade is not affected", "Start this question
//     fresh", a copyable report), and Try again draws the tool again;
//   - a part with a step (SP-4b) opens on the step, with no answer box: points
//     picked on the plane from the keyboard, moves made in Step Algebra. The
//     box opens once the step is done, right or not, and nothing says which
//     (no Check my step, no Answer without this step); a reopened Test brings
//     the step back; the released record keeps it beside the answer, and the
//     score is the answers' alone. See every part at once opens the box at once;
//   - with the connection gone, Start and Submit say so in plain words, never
//     the bare code word "internal"; back online, Submit turns the test in;
//   - no sideways scroll, and every control in these screens at least 44px.

import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { screenshotKeepingTouch } from './support/touchEmulation.mjs';
import { answerParts, openPart, partValues } from './support/partByPart.mjs';
import { solveLinearInEquationWorkspace } from './equationWorkspacePlanner.mjs';

const { chromium } = await import('./guardedBrowser.mjs');

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../..');
const PORT = Number(process.env.SECURE_NAV_PORT || 5243);
const ORIGIN = process.env.SECURE_NAV_ORIGIN || `http://localhost:${PORT}`;
const SHOTS = process.env.SECURE_NAV_SHOTS || '/tmp/claude-0/shots-a1';
mkdirSync(SHOTS, { recursive: true });

const DEVICES = [
  { id: 'chromebook', width: 1366, height: 768, mobile: false },
  { id: 'phone', width: 390, height: 844, mobile: true },
];
const MIN_TAP = 44;
// Words that would tell a student whether an answer is right. None may appear
// while any question can still be answered.
const VERDICT = /\b(correct|incorrect|not quite|wrong|right answer|answer key|solution)\b/i;

const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });
const log = (...parts) => console.log(`[${new Date().toISOString().slice(11, 19)}]`, ...parts);
const findings = [];
const passes = [];
const check = (ok, label, detail = '') => {
  (ok ? passes : findings).push(detail ? `${label} — ${detail}` : label);
  log(ok ? 'PASS' : 'FAIL', label, detail);
};

let server = null;
if (!process.env.SECURE_NAV_ORIGIN) {
  server = spawn('npx', ['vite', '--config', 'tests/browser/secureExamNavigation.vite.config.mjs', '--port', String(PORT), '--strictPort'], {
    cwd: repo,
    env: { ...process.env, VITE_MATHMASTER_EXECUTION_MODE: 'mockLocal' },
    stdio: 'ignore',
    detached: true,
  });
  process.on('exit', () => { try { process.kill(-server.pid, 'SIGKILL'); } catch { /* gone */ } });
  for (let attempt = 0; attempt < 120; attempt += 1) {
    try { if ((await fetch(ORIGIN)).status < 500) break; } catch { /* not up yet */ }
    await wait(500);
  }
}

const browser = await chromium.launch();
let blockedRequests = 0;
let coldServer = true;

const layout = async (page, label) => {
  const result = await page.evaluate((minTap) => {
    const visible = (element) => {
      const rect = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      return rect.width > 0 && rect.height > 0 && style.visibility !== 'hidden' && style.display !== 'none';
    };
    // Only the controls this package owns: the header, the move bar, the
    // question list, the review screen, the pause and warning, the start and
    // finished screens. (The question's own tool has its own certification.)
    const scopes = ['[data-secure-exam-header]', 'nav[aria-label="Move between questions"]', '[data-secure-navigator]', '[data-secure-review]', '[data-secure-integrity-warning]', '[data-secure-finished]', '[data-secure-start-rules]'];
    const controls = scopes.flatMap((selector) => [...document.querySelectorAll(`${selector} button, ${selector} ~ button`)])
      .filter((element, index, all) => all.indexOf(element) === index && visible(element) && !element.disabled);
    return {
      scrollWidth: document.documentElement.scrollWidth,
      clientWidth: document.documentElement.clientWidth,
      small: controls.map((element) => {
        const rect = element.getBoundingClientRect();
        return { text: (element.textContent || '').trim().slice(0, 40), width: Math.round(rect.width), height: Math.round(rect.height) };
      }).filter((entry) => Math.min(entry.width, entry.height) < minTap),
    };
  }, MIN_TAP);
  check(result.scrollWidth <= result.clientWidth, `${label}: no sideways scroll`, `${result.scrollWidth} vs ${result.clientWidth}`);
  check(result.small.length === 0, `${label}: controls at least ${MIN_TAP}px`, result.small.map((entry) => `${entry.text} ${entry.width}x${entry.height}`).join(', '));
};

const shot = async (page, device, name) => {
  await screenshotKeepingTouch(page, { path: path.join(SHOTS, `${device.id}-${name}.png`), fullPage: true });
};
const bodyText = (page) => page.evaluate(() => document.body.innerText || '');
const headerPosition = async (page) => (await page.locator('[data-secure-navigator-toggle]').textContent()).replace('▾', '').trim();
const noVerdict = async (page, label) => {
  const text = await bodyText(page);
  const match = text.match(VERDICT);
  check(!match, `${label}: nothing says right or wrong`, match ? `found "${match[0]}"` : '');
};
const waitSaved = (page) => page.waitForSelector('[data-secure-save-state="saved"]', { timeout: 8000 });
const next = (page) => page.locator('[data-secure-nav="next"]').click();
const previous = (page) => page.locator('[data-secure-nav="previous"]').click();
const atQuestion = (page, text) => page.waitForFunction((expected) => document.querySelector('[data-secure-navigator-toggle]')?.textContent.includes(expected), text);
// A title that wraps must not overlap itself: line height at least its font size.
// …and readable: at least 4.5:1 against the first solid background behind it.
const titleFits = async (page, selector, label) => {
  const metrics = await page.evaluate((sel) => {
    const title = document.querySelector(sel);
    if (!title) return null;
    const style = getComputedStyle(title);
    const rgb = (value) => (value.match(/[\d.]+/g) || []).map(Number);
    const luminance = ([r, g, b]) => [r, g, b].map((channel) => channel / 255)
      .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
      .reduce((sum, c, index) => sum + c * [0.2126, 0.7152, 0.0722][index], 0);
    let backdrop = title.parentElement;
    while (backdrop && !((rgb(getComputedStyle(backdrop).backgroundColor)[3] ?? 1) > 0.5 && getComputedStyle(backdrop).backgroundColor !== 'rgba(0, 0, 0, 0)')) backdrop = backdrop.parentElement;
    const [high, low] = [luminance(rgb(style.color)), luminance(rgb(backdrop ? getComputedStyle(backdrop).backgroundColor : 'rgb(255, 255, 255)'))].sort((a, b) => b - a);
    return {
      fontSize: parseFloat(style.fontSize), lineHeight: parseFloat(style.lineHeight), height: Math.round(title.getBoundingClientRect().height),
      contrast: Math.round(((high + 0.05) / (low + 0.05)) * 10) / 10,
    };
  }, selector);
  check(Boolean(metrics) && metrics.lineHeight >= metrics.fontSize * 1.1, `${label}: title lines do not overlap`, JSON.stringify(metrics));
  check(Boolean(metrics) && metrics.contrast >= 4.5, `${label}: title is readable`, JSON.stringify(metrics));
};
// Where keyboard focus is: inside `selector`, or (no selector) anywhere in the page but a focus guard.
const focusIn = (page, selector = null) => page.evaluate((sel) => {
  const element = document.activeElement;
  if (!element || element === document.body || element.hasAttribute('data-secure-focus-guard')) return false;
  return sel ? Boolean(element.closest(sel)) : document.hasFocus();
}, selector);
const violations = async (page) => (await page.evaluate(() => window.__secureHarness.session()))?.violationCount ?? null;

/*
 * A TYPED ANSWER, as the student meets it: the math editor (MathLive's
 * math-field) for a number, set or interval field, a text box otherwise
 * (SecureMathAnswerField / secureAnswerEntry.js). `legend` picks the field of
 * a multi-part item by its label. Typing is real keystrokes into the field.
 */
const typedAnswer = (page, legend = null) => {
  const scope = legend ? page.locator('main fieldset', { has: page.locator('legend', { hasText: legend }) }) : page.locator('main');
  const box = scope.locator('[data-secure-answer-editor]').first();
  const isText = () => box.evaluate((element) => element.tagName === 'INPUT');
  return {
    count: () => scope.locator('[data-secure-answer-editor]').count(),
    isVisible: () => box.isVisible(),
    inputValue: () => box.evaluate((element) => (element.tagName === 'INPUT' ? element.value : element.querySelector('math-field')?.value ?? '')),
    focus: async () => { if (await isText()) await box.focus(); else await box.locator('math-field').focus(); },
    fill: async (value) => {
      if (await isText()) { await box.fill(value); return; }
      const field = box.locator('math-field');
      await field.focus();
      await field.evaluate((element) => element.executeCommand?.('selectAll'));
      await page.keyboard.type(value);
    },
  };
};

const openPage = async (context, scenario, device, query = '') => {
  const page = await context.newPage();
  const errors = [];
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('pageerror', (error) => errors.push(String(error?.message || error)));
  page.on('dialog', (dialog) => dialog.accept());
  await page.goto(`${ORIGIN}/tests/browser/secureExamNavigation.html?scenario=${scenario}${query}`, { waitUntil: 'load', timeout: coldServer ? 180000 : 30000 });
  coldServer = false;
  await page.waitForFunction(() => window.__secureHarness?.ready === true || window.__secureHarness?.error, null, { timeout: 60000 });
  const harnessError = await page.evaluate(() => window.__secureHarness?.error || null);
  check(!harnessError, `${device.id} ${scenario}: harness mounted`, harnessError || '');
  check(await page.evaluate(() => window.__secureHarness.mode) === 'mockLocal', `${device.id} ${scenario}: sandbox mode`);
  return { page, errors };
};

/* ------------------- no tries counted on a secure tool item ------------------ */

// RUN-21 / H-11: a secure test's tool item said "1 of 1 try left" over a
// "Save answer" that costs nothing. On a Digital SAT, an ACT and a course
// test the same tool item names no tries before or after Save answer: the
// action says "Save answer", the container says the answer is saved, and the
// answer can change until the test is submitted.
const TRIES_WORDS = /\btr(?:y|ies)\s+left|\bone try\b|only try|last try|\btries\b|\battempts?\b/i;
const toolTriesJourney = async (context, device) => {
  for (const exam of ['digitalSAT', 'act', 'courseTest']) {
    // eslint-disable-next-line no-await-in-loop
    const { page, errors } = await openPage(context, 'toolTries', device, `&exam=${exam}`);
    const label = (name) => `${device.id} toolTries ${exam} ${name}`;
    /* eslint-disable no-await-in-loop */
    await page.waitForSelector('[data-secure-start-rules]');
    await page.getByRole('button', { name: /^Start/ }).first().click();
    await page.getByText('Write it in notation').waitFor({ timeout: 20000 });
    const runtime = page.locator('[data-rich-question-runtime]').first();
    let text = await runtime.innerText();
    check(!TRIES_WORDS.test(text), label('the tool item counts no tries before Save answer'), (text.match(TRIES_WORDS) || [''])[0]);
    check(await page.locator('.mathmaster-question-attempt-strip').count() === 0, label('no tries strip over the item'));
    // The button says what it holds here: how the tool is worked, never a
    // lesson's notes. Nothing is taken away, Scratchpad included.
    const directions = runtime.locator('[data-notes-control]');
    check(await directions.count() === 1 && await directions.getAttribute('aria-label') === 'How to use this tool' && !/\bNotes\b/.test(await runtime.innerText()), label('the button is "How to use this tool", not "Notes"'), await directions.getAttribute('aria-label').catch(() => 'no button'));
    const spokenOrShown = await directions.locator('.mathmaster-action-label').evaluate((node) => node.getBoundingClientRect().width > 1);
    if (device.id === 'chromebook') check(spokenOrShown && /How to use this tool/.test(await directions.innerText()), label('and it is written on it'));
    check(await runtime.getByRole('button', { name: /Scratchpad/ }).count() === 1, label('Scratchpad stays'));
    await directions.click();
    const steps = page.locator('[data-notes-sheet] [data-notes-directions]');
    check(/Place an endpoint/.test(await steps.innerText()) && await page.locator('[data-notes-sheet] [data-reference-card]').count() === 0, label('it opens the tool\'s own steps and nothing of a lesson'));
    check(await page.locator('[data-notes-sheet]').getByRole('heading', { name: 'How to use this tool' }).count() === 1, label('under the same name as its button'));
    await shot(page, device, `toolTries-${exam}-directions`);
    await page.locator('[data-notes-done]').click();
    const notation = page.locator('math-field').first();
    await notation.click();
    await page.keyboard.type('[-3,5)');
    const save = runtime.locator('button', { hasText: 'Save answer' }).first();
    check(await save.count() === 1 && !/Submit/.test(await save.innerText()), label('the final action is "Save answer", not a Submit that costs a try'));
    if (await save.isEnabled()) await save.click();
    await page.waitForSelector('[data-secure-save-state="saved"]', { timeout: 8000 });
    await wait(400);
    text = await runtime.innerText();
    check(!TRIES_WORDS.test(text), label('the tool item counts no tries after Save answer'), (text.match(TRIES_WORDS) || [''])[0]);
    check(/Answer saved/.test(await bodyText(page)), label('the container says the answer is saved'));
    await shot(page, device, `toolTries-${exam}`);
    check(!errors.length, label('no console errors'), errors.join(' | '));
    await page.close();
    /* eslint-enable no-await-in-loop */
  }
};

/* ------------------------- supports on a tool item ------------------------- */

// A student whose plan grants a glossary on a test keeps it on a Rich Tool
// item: the tray offers Vocabulary, and each term comes with its definition
// and never the glossary's worked example (student pass 3, H-16).
const supportsJourney = async (context, device) => {
  const { page, errors } = await openPage(context, 'course', device, '&supports=glossary');
  const label = (name) => `${device.id} supports ${name}`;
  await page.waitForSelector('[data-secure-start-rules]');
  await page.getByRole('button', { name: 'Start Test' }).click();
  await page.waitForSelector('[data-secure-navigator-toggle]');
  await next(page);
  await page.getByText('Write it in notation').waitFor({ timeout: 20000 });
  const vocabulary = page.locator('[data-rich-question-runtime] [data-support-tool="vocabulary"]').first();
  const offered = await vocabulary.isVisible().catch(() => false);
  check(offered, label('the tool item\'s tray offers Vocabulary'));
  // Translate is offered once the sentence's Spanish has been looked up, a moment after the other tools: read at once,
  // it was sometimes not there yet. So both are waited for, 10 seconds at most, and both are asked for. On a tool item
  // Read aloud is the question's own button, beside the prompt.
  const stillOffered = await Promise.all([
    page.locator('[data-rich-question-runtime]').getByRole('button', { name: 'Read aloud', exact: true }),
    page.locator('[data-rich-question-runtime] [data-support-tool="translate"]'),
  ].map((tool) => tool.first().waitFor({ timeout: 10000 }).then(() => true, () => false)));
  check(stillOffered.every(Boolean), label('Read aloud and Translate are still offered'), stillOffered.every(Boolean) ? '' : `Read aloud ${stillOffered[0]}, Translate ${stillOffered[1]}`);
  check(await page.locator('[data-support-tool="break-it-down"], [data-support-tool="say-it"]').count() === 0, label('nothing a test does not allow'));
  if (offered) {
    await vocabulary.click();
    await page.waitForSelector('[data-support-panel="vocabulary"] dt', { timeout: 10000 });
    const panel = await page.locator('[data-support-panel="vocabulary"]').first().innerText();
    const terms = await page.locator('[data-support-panel="vocabulary"] [data-vocabulary-term]').count();
    check(terms > 0, label('the panel lists terms with their definitions'), `${terms} terms`);
    // The prompt's words only: the interval tool's own list ("boundary") would
    // define its method (H-16 review B2).
    const termIds = await page.locator('[data-support-panel="vocabulary"] [data-vocabulary-term]').evaluateAll((nodes) => nodes.map((node) => node.dataset.vocabularyTerm));
    check(!termIds.includes('boundary'), label('only the prompt\'s words, not the tool\'s'), termIds.join(', '));
    // The tool's own words are there as labels, with no definition (TS07).
    const labelIds = await page.locator('[data-support-panel="vocabulary"] [data-vocabulary-label]').evaluateAll((nodes) => nodes.map((node) => node.dataset.vocabularyLabel));
    check(labelIds.includes('boundary'), label('the tool\'s words are listed as labels'), labelIds.join(', '));
    check(!/separates the solutions/i.test(panel) && /boundary line/i.test(panel), label('a label has no definition'), panel.slice(0, 200));
    check(!/Example/i.test(panel), label('no worked example on a test'), panel.slice(0, 200));
    check(/·/.test(panel), label('the Spanish term is beside the English one'), panel.slice(0, 120));
    // A definition may use the word "solution"; what matters is that none
    // says whether an answer is right.
    check(!/\b(correct|incorrect|wrong|right answer|answer key)\b/i.test(panel), label('the panel judges nothing'));
    await shot(page, device, 'supports-01-tool-vocabulary');
    await layout(page, label('tool item with vocabulary open'));
    // Close it if it is still open (a full-page screenshot resizes the
    // viewport, and the engine's tray may already have closed it).
    if (await vocabulary.getAttribute('aria-expanded') === 'true') await vocabulary.click();
    const closed = await page.locator('[data-support-panel="vocabulary"]').first().waitFor({ state: 'detached', timeout: 8000 }).then(() => true).catch(() => false);
    check(closed, label('Vocabulary closes again'));
  }
  await noVerdict(page, label('the tool item'));
  check(!errors.length, label('no page errors'), errors[0] || '');
  await page.close();
};

/* ------------------------------ practice test ----------------------------- */

const practiceJourney = async (context, device) => {
  const { page, errors } = await openPage(context, 'practice', device);
  const label = (name) => `${device.id} practice ${name}`;
  await page.waitForSelector('[data-secure-status-label]');
  let text = await bodyText(page);
  check(/Not started/.test(text) && /Results are ready right after you submit\./.test(text), label('list says Not started and when results come'));
  check(!/not_started|in_progress|locked_/.test(text), label('list shows no raw status'));
  await shot(page, device, 'practice-01-list');
  await layout(page, label('list'));

  await page.getByRole('button', { name: 'Start', exact: true }).click();
  await page.waitForSelector('[data-secure-start-rules]');
  text = await bodyText(page);
  check(/skip a question/.test(text) && /change any answer until you submit/.test(text) && /2 modules/.test(text), label('start screen states the new rules'));
  check(/The timer shows module 1's own time first, as on test day\./.test(text), label('start screen says the timer shows module 1\'s own time first (TS03)'));
  check(!/one attempt per question|cannot go back|monitored web delivery|lockdown/i.test(text), label('start screen has none of the old rules or jargon'));
  await shot(page, device, 'practice-02-start');
  await layout(page, label('start'));

  await page.getByRole('button', { name: 'Start test' }).click();
  await page.waitForSelector('[data-secure-navigator-toggle]');
  check(await headerPosition(page) === 'Question 1 of 4', label('header shows question 1 of 4'), await headerPosition(page));
  // A Digital SAT practice test carries its real tools in the toolbar: the
  // reference sheet the header used to only mention, and a graphing calculator.
  const toolbar = page.locator('[data-secure-exam-header]');
  const sheetButton = toolbar.getByRole('button', { name: /Reference sheet/ });
  const graphButton = toolbar.getByRole('button', { name: /Graphing calculator/ });
  check(await sheetButton.isVisible() && await graphButton.isVisible(), label('toolbar has the reference sheet and the graphing calculator'));
  // ONE calculator (H-19): the toolbar's graphing calculator, named for what
  // it does — not a second "Calculator" inside the question that says graphs
  // are not its job.
  const calculatorControls = await page.locator('button').evaluateAll((buttons) => buttons
    .filter((button) => button.getBoundingClientRect().width > 0 && /calculator/i.test(`${button.getAttribute('aria-label') || ''} ${button.textContent || ''}`))
    .map((button) => (button.getAttribute('aria-label') || button.textContent).replace(/\s+/g, ' ').trim()));
  check(calculatorControls.length === 1 && /Graphing calculator/.test(calculatorControls[0]), label('one calculator, the graphing calculator'), calculatorControls.join(' | '));
  // (The keypad's graphing line reads "…cannot draw graphs." since W6-4.)
  check(!/Graphs are drawn in the question itself|cannot draw graphs/.test(await bodyText(page)), label('nothing says graphs are not the calculator\'s job'));
  await sheetButton.click();
  const sheet = page.locator('[role="dialog"]').filter({ hasText: /degrees of arc in a circle is 360/ });
  const sheetShown = await sheet.first().waitFor({ timeout: 5000 }).then(() => true).catch(() => false);
  check(sheetShown && !(await sheet.first().getAttribute('aria-modal') === 'true'), label('the reference sheet opens beside the question, not as a modal'));
  const clearOfToolbar = await page.evaluate(() => {
    const toolbar = document.querySelector('[data-secure-exam-header]').getBoundingClientRect();
    const drawer = [...document.querySelectorAll('[role="dialog"]')].find((element) => /degrees of arc/.test(element.textContent)).getBoundingClientRect();
    return { toolbarBottom: Math.round(toolbar.bottom), drawerTop: Math.round(drawer.top) };
  });
  check(clearOfToolbar.drawerTop >= clearOfToolbar.toolbarBottom - 1, label('the open sheet leaves the timer and tool buttons uncovered'), JSON.stringify(clearOfToolbar));
  await shot(page, device, 'practice-03a-reference-sheet');
  await sheetButton.click();
  await graphButton.click();
  const graph = page.locator('[role="dialog"]').filter({ has: page.getByRole('button', { name: 'Close graphing calculator' }) });
  check(await graph.first().waitFor({ timeout: 5000 }).then(() => true).catch(() => false), label('the graphing calculator opens'));
  // A practice test's calculator lists zeros, minimum and maximum, as the
  // Digital SAT's Desmos does (TS04); a teacher's secure Test does not.
  check(await graph.first().locator('[data-graphing-key-points]').count() === 1, label('the practice calculator offers zeros, minimum and maximum'));
  await shot(page, device, 'practice-03a-graphing-calculator');
  await page.getByRole('button', { name: 'Close graphing calculator' }).click();
  text = await bodyText(page);
  check(!/Record answer|Answer to continue/.test(text), label('no per-question record button'));
  check(await page.locator('[data-secure-nav="previous"]').isDisabled(), label('Previous is off on question 1'));
  await shot(page, device, 'practice-03-question1');
  await layout(page, label('question 1'));

  // Answer question 1 (typed or chosen, whichever it is).
  const answerCurrent = async () => {
    const radios = page.getByRole('radio');
    if (await radios.count()) await radios.nth(1).check();
    else await typedAnswer(page).fill('3');
    await waitSaved(page);
  };
  await answerCurrent();
  const readAnswer = async () => (await typedAnswer(page).count()
    ? typedAnswer(page).inputValue()
    : page.getByRole('radio').nth(1).isChecked());
  const q1Value = await readAnswer();
  await noVerdict(page, label('question 1 answered'));

  // Review, then back: the question comes back with its answer, not blank.
  await page.locator('[data-secure-nav="review"]').click();
  await page.waitForSelector('[data-secure-review="submit"]');
  await page.getByRole('button', { name: 'Back to questions' }).click();
  await atQuestion(page, 'Question 1 of 4');
  const backValue = await readAnswer();
  check(backValue === q1Value && backValue !== false && backValue !== '', label('Back to questions keeps question 1\'s answer'), `${backValue}`);
  await shot(page, device, 'practice-03b-back-from-review');

  await next(page);
  await page.waitForFunction(() => document.querySelector('[data-secure-navigator-toggle]')?.textContent.includes('Question 2 of 4'));
  check(true, label('Next opens question 2'));
  // Mark question 2 for review and leave it blank.
  await page.getByRole('button', { name: /Mark for review/ }).click();
  await page.waitForSelector('button[aria-pressed="true"]');
  check(/Marked for review/.test(await page.locator('[data-secure-exam-header]').innerText()), label('header shows the mark'));
  await shot(page, device, 'practice-04-question2-marked');

  await previous(page);
  await page.waitForFunction(() => document.querySelector('[data-secure-navigator-toggle]')?.textContent.includes('Question 1 of 4'));
  const restored = await typedAnswer(page).count()
    ? await typedAnswer(page).inputValue()
    : await page.getByRole('radio').nth(1).isChecked();
  check(restored === q1Value, label('Previous returns to question 1 with its answer'), `${restored}`);

  // The question list, from the header.
  await page.locator('[data-secure-navigator-toggle]').click();
  await page.waitForSelector('[data-secure-navigator]');
  const cells = await page.evaluate(() => [...document.querySelectorAll('[data-secure-navigator] [data-question-status]')].map((cell) => ({
    status: cell.getAttribute('data-question-status'), flagged: cell.getAttribute('data-question-flagged') === 'true', disabled: cell.disabled,
    current: cell.getAttribute('aria-current') === 'step', label: cell.getAttribute('aria-label'),
  })));
  check(cells.length === 4, label('list has 4 squares'));
  check(cells[0]?.status === 'answered' && cells[0]?.current, label('square 1: answered, current'), JSON.stringify(cells[0]));
  check(cells[1]?.status === 'unanswered' && cells[1]?.flagged, label('square 2: no answer, marked'), JSON.stringify(cells[1]));
  check(cells[2]?.status === 'notOpened' && !cells[2]?.disabled, label('square 3: not opened, reachable (module 2 start)'), JSON.stringify(cells[2]));
  check(cells[3]?.status === 'notOpened' && cells[3]?.disabled, label('square 4: not opened, out of reach'), JSON.stringify(cells[3]));
  await noVerdict(page, label('question list'));
  await shot(page, device, 'practice-05-question-list');
  await layout(page, label('question list'));
  // Escape closes the list, from inside it and from the "Question N of 4" button (QA m5).
  await page.keyboard.press('Escape');
  check(await page.waitForSelector('[data-secure-navigator]', { state: 'detached', timeout: 5000 }).then(() => true).catch(() => false), label('Escape inside the list closes it'));
  await page.locator('[data-secure-navigator-toggle]').click();
  await page.waitForSelector('[data-secure-navigator]');
  await page.locator('[data-secure-navigator-toggle]').focus();
  await page.keyboard.press('Escape');
  check(await page.waitForSelector('[data-secure-navigator]', { state: 'detached', timeout: 5000 }).then(() => true).catch(() => false), label('Escape on the question button closes the list'));
  const timerName = await page.locator('[data-secure-timer]').getAttribute('aria-label');
  check(/^(Untimed test|Show the timer|(Module \d+ time|Time) left \d+:\d{2}\. (Hide the timer|Shown for the last five minutes))$/.test(timerName || ''), label('the timer button says what it shows and does'), timerName);
  // In module 1 the timer is module 1's own time (TS03): its share of the
  // 7 minutes this 4-question practice test has.
  const moduleTimer = await page.locator('[data-secure-timer]').innerText();
  const moduleSeconds = (([, m, s]) => Number(m) * 60 + Number(s))(/(\d+):(\d{2})/.exec(moduleTimer) || [0, 0, 0]);
  check((timerName || '').startsWith('Module 1 time left') && /^Module 1 · \d+:\d{2}$/.test(moduleTimer) && moduleSeconds > 0 && moduleSeconds <= 210, label('module 1 shows its own time (TS03)'), `${timerName} | ${moduleTimer}`);
  await page.locator('[data-secure-navigator-toggle]').click();
  await page.waitForSelector('[data-secure-navigator]');

  // Square 3 starts module 2: the module review comes first.
  await page.locator('[data-secure-navigator] [data-question-status]').nth(2).click();
  await page.waitForSelector('[data-secure-review="moduleEnd"]');
  text = await bodyText(page);
  check(/End of module 1/.test(text) && /won't be able to return to module 1/.test(text), label('module review warns before leaving module 1'));
  check(/Question 2/.test(text) && /marked for review/.test(text) && /no answer yet/.test(text), label('module review lists question 2'));
  check(/count as zero/.test(text), label('module review says blanks count as zero'));
  await shot(page, device, 'practice-06-module-end');
  await layout(page, label('module review'));

  // Go back from the review, answer question 2, then continue into module 2.
  await page.getByRole('button', { name: /Go to question 2: no answer yet/ }).click();
  await page.waitForFunction(() => document.querySelector('[data-secure-navigator-toggle]')?.textContent.includes('Question 2 of 4'));
  await answerCurrent();
  const q2Value = await readAnswer();
  await next(page);
  await page.waitForSelector('[data-secure-review="moduleEnd"]');
  // Back from the module review: question 2 keeps the answer just given.
  await page.getByRole('button', { name: 'Back to questions' }).click();
  await atQuestion(page, 'Question 2 of 4');
  const q2Back = await readAnswer();
  check(q2Back === q2Value && q2Back !== false && q2Back !== '', label('Back from the module review keeps question 2\'s answer'), `${q2Back}`);
  await next(page);
  await page.waitForSelector('[data-secure-review="moduleEnd"]');
  await page.getByRole('button', { name: 'Start module 2' }).click();
  await page.waitForFunction(() => document.querySelector('[data-secure-navigator-toggle]')?.textContent.includes('Question 3 of 4'));
  check(await page.locator('[data-secure-nav="previous"]').isDisabled(), label('module 1 is closed: Previous is off on question 3'));
  // Module 2, the last: the test's own time again (TS03).
  const testTimer = await page.locator('[data-secure-timer]').getAttribute('aria-label');
  check(/^Time left \d+:\d{2}\./.test(testTimer || '') && !/Module/.test(await page.locator('[data-secure-timer]').innerText()), label('module 2 shows the test\'s own time (TS03)'), testTimer);
  await page.locator('[data-secure-navigator-toggle]').click();
  await page.waitForSelector('[data-secure-navigator]');
  const closed = await page.evaluate(() => [...document.querySelectorAll('[data-secure-navigator] [data-question-status]')].slice(0, 2).every((cell) => cell.disabled));
  check(closed && /Module 1 — finished/.test(await page.locator('[data-secure-navigator]').innerText()), label('list shows module 1 finished and closed'));
  await shot(page, device, 'practice-07-module2-list');
  await page.getByRole('button', { name: 'Close' }).click();

  // Skip question 3; question 4's Next is the review.
  await next(page);
  await page.waitForFunction(() => document.querySelector('[data-secure-navigator-toggle]')?.textContent.includes('Question 4 of 4'));
  check(/Review answers/.test(await page.locator('[data-secure-nav="next"]').innerText()), label('the last question leads to the review'));
  await next(page);
  await page.waitForSelector('[data-secure-review="submit"]');
  text = await bodyText(page);
  check(/You answered 2 of 4 questions/.test(text), label('review counts answered of total'), text.match(/You answered[^.]*\./)?.[0] || '');
  check(/2 questions have no answer\. Questions left blank count as zero\./.test(text), label('review warns blanks count as zero'));
  check(/Module 1 is finished/.test(text), label('review explains module 1 is closed'));
  await noVerdict(page, label('review'));
  await shot(page, device, 'practice-08-review');
  await layout(page, label('review'));

  await page.getByRole('button', { name: 'Submit practice test' }).click();
  await page.waitForSelector('[data-secure-finished]');
  text = await bodyText(page);
  check(/Practice test submitted/.test(text) && /Your results are ready\./.test(text), label('finished screen: results ready'));
  await titleFits(page, '[data-secure-finished] h1', label('finished screen'));
  await shot(page, device, 'practice-09-finished');
  await layout(page, label('finished'));
  await page.getByRole('button', { name: 'See your results' }).click();
  await page.waitForFunction(() => !document.querySelector('[data-secure-finished]') && /released|results|score/i.test(document.body.innerText));
  check(true, label('See your results opens the released review'));
  await shot(page, device, 'practice-10-results');
  check(errors.length === 0, label('no console errors'), errors.slice(0, 3).join(' | '));
  await page.close();
};

/* ------------------------------- course test ------------------------------ */

const courseJourney = async (context, device) => {
  const { page, errors } = await openPage(context, 'course', device);
  const label = (name) => `${device.id} course ${name}`;
  await page.waitForSelector('[data-secure-start-rules]');
  let text = await bodyText(page);
  check(/You have 45 minutes, starting when you press Start\. The timer stays on screen\. This includes your extended time\./.test(text) && /There is no calculator/.test(text) && /Questions left blank count as zero/.test(text), label('start screen: extended time before Start, calculator, blanks'));
  await shot(page, device, 'course-01-start');

  await page.getByRole('button', { name: 'Start Test' }).click();
  await page.waitForSelector('[data-secure-navigator-toggle]');
  const header = await page.locator('[data-secure-exam-header]').innerText();
  check(/4[45]:\d\d/.test(header) && /Includes your extended time/.test(header), label('timer shows 45 minutes with extended time'), header.replace(/\s+/g, ' '));
  await page.getByRole('radio').nth(2).check();
  await waitSaved(page);
  await next(page);
  await page.waitForFunction(() => document.querySelector('[data-secure-navigator-toggle]')?.textContent.includes('Question 2 of 5'));

  // The Rich Tool item: its final action saves a draft and judges nothing.
  await page.getByText('Write it in notation').waitFor({ timeout: 20000 });
  text = await bodyText(page);
  check(/Save answer/.test(text) && !/Record answer/.test(text), label('the tool\'s final action is "Save answer"'));
  // The typed endpoint and the notation are both the tool's math boxes (the
  // endpoint since the 2026-11-06 re-walk): each is found by its name, and
  // typed into as a student types.
  const typeEndpoint = async (value) => {
    const field = page.locator('math-field[aria-label="Exact endpoint value"]:visible').first();
    await field.focus();
    await field.evaluate((element) => element.executeCommand?.('selectAll'));
    if (value) await page.keyboard.type(value);
    else await page.keyboard.press('Backspace');
  };
  await typeEndpoint('-3');
  await page.getByRole('button', { name: 'Place endpoint' }).click();
  // Not "⤢ Open Work View", which also has "Open" in it.
  await page.getByRole('button', { name: /Open/ }).filter({ hasNotText: 'Work View' }).first().click();
  await typeEndpoint('5');
  await page.getByRole('button', { name: 'Place endpoint' }).click();
  const notation = page.locator('math-field[aria-label="Interval notation"]').first();
  await notation.click();
  await page.keyboard.type('[-3,5)');
  const save = page.locator('[data-rich-question-runtime] button', { hasText: 'Save answer' }).first();
  const saveEnabled = await save.isEnabled();
  check(saveEnabled, label('Save answer is available once there is work'));
  if (saveEnabled) await save.click();
  await page.waitForSelector('[data-secure-save-state="saved"]', { timeout: 8000 });
  await wait(500);
  await noVerdict(page, label('after Save answer'));
  check(!/Recording|Response submitted|Feedback opens later|Question complete/.test(await bodyText(page)), label('Save answer records nothing'));
  check(await page.getByRole('button', { name: 'Place endpoint' }).isEnabled(), label('the tool stays open after Save answer'));
  await shot(page, device, 'course-02-tool-saved');
  await layout(page, label('tool item'));
  const toolValue = () => page.locator('math-field[aria-label="Interval notation"]').first().evaluate((element) => element.value);

  // A pause must cover an enlarged question too (Work View is a fixed layer
  // above the page): typing there autosaves, the save is refused as paused,
  // and the pause screen is what the student sees.
  const enlarge = page.getByRole('button', { name: /Open Work View/ });
  if (await enlarge.count()) {
    await enlarge.first().click();
    await page.waitForSelector('.mathmaster-work-view-host[data-open="true"]', { timeout: 8000 });
    await page.evaluate(() => window.__secureHarness.proctor('lock'));
    await typeEndpoint('1');
    await page.waitForSelector('[data-secure-pause="teacher"]', { timeout: 8000 });
    const onTop = await page.evaluate(() => {
      const hit = document.elementFromPoint(window.innerWidth / 2, window.innerHeight / 2);
      return Boolean(hit && hit.closest('[data-secure-pause]'));
    });
    check(onTop, label('the pause covers an enlarged question'));
    await page.screenshot({ path: path.join(SHOTS, `${device.id}-course-03a-pause-over-work-view.png`) });
    await page.evaluate(() => window.__secureHarness.proctor('unlock'));
    await page.waitForSelector('[data-secure-pause]', { state: 'detached', timeout: 12000 });
    await page.keyboard.press('Escape').catch(() => {});
    const close = page.getByRole('button', { name: /Close/ });
    if (await page.locator('.mathmaster-work-view-host[data-open="true"]').count() && await close.count()) await close.first().click();
    await page.waitForSelector('.mathmaster-work-view-host[data-open="true"]', { state: 'detached', timeout: 8000 }).catch(() => {});
    await typeEndpoint('');
  }

  // A teacher pause that lands on a move: the pause shows, not a dead question.
  await page.evaluate(() => window.__secureHarness.proctor('lock'));
  await next(page);
  await page.waitForSelector('[data-secure-pause="teacher"]', { timeout: 8000 });
  text = await bodyText(page);
  check(/Your teacher paused the test/.test(text) && /Your answers are saved and your time is stopped\. Wait here/.test(text), label('teacher pause has its own words, and says the time is stopped'));
  check(!/Preparing the next secure item/.test(text), label('a pause never strands the student on "Preparing…"'));
  check(await focusIn(page, '[data-secure-pause]'), label('the pause screen takes focus'));
  await titleFits(page, '[data-secure-pause] h1', label('teacher pause'));
  await shot(page, device, 'course-03-teacher-pause');
  // The clock stops with the pause: the header's time left does not move, and
  // the student gets back exactly what they had.
  const timerName = () => page.locator('[data-secure-timer]').getAttribute('aria-label');
  const secondsIn = (name) => { const match = /Time left (\d+):(\d{2})/.exec(name || ''); return match ? Number(match[1]) * 60 + Number(match[2]) : null; };
  await page.waitForFunction(() => /stopped while your teacher/.test(document.querySelector('[data-secure-timer]')?.getAttribute('aria-label') || ''), null, { timeout: 8000 }).catch(() => {});
  const pausedName = await timerName();
  await page.waitForTimeout(2500);
  check(/stopped while your teacher has the test paused/.test(pausedName || '') && (await timerName()) === pausedName, label('the clock stops while the teacher has the test paused'), pausedName);
  // Paused for longer than the screen's 5-second check: none of it comes off
  // the student's time (only the moments before the screen sees the resume).
  await page.waitForTimeout(6000);
  await page.evaluate(() => window.__secureHarness.proctor('unlock'));
  await page.waitForSelector('[data-secure-pause]', { state: 'detached', timeout: 12000 });
  const resumedLeft = secondsIn(await timerName());
  check(resumedLeft !== null && secondsIn(pausedName) - resumedLeft <= 6, label('the time paused is not taken from the student'), `${secondsIn(pausedName)} → ${resumedLeft}`);
  await page.getByText('Write it in notation').waitFor({ timeout: 12000 });
  check(await headerPosition(page) === 'Question 2 of 5', label('resume reopens the same question'), await headerPosition(page));
  check(await toolValue() === '[-3,5)', label('the saved work is still there after the pause'), await toolValue());

  // Leaving the window: told it counted on the first time (TS06), warned on
  // the second, paused on the third. The first is leaving full screen (Start
  // entered it), the second a lost focus.
  const startedFullscreen = await page.evaluate(() => Boolean(document.fullscreenElement));
  if (startedFullscreen) await page.evaluate(() => document.exitFullscreen());
  else await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await page.waitForSelector('[data-secure-integrity-warning]', { timeout: 8000 });
  text = await page.locator('[data-secure-integrity-warning]').innerText();
  check(/That counted: leaving the test window, or trying to copy, paste or right-click \(1 of 3\)/.test(text), label('the first leave says it counted, with the count'), text);
  await wait(900);
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await page.waitForFunction(() => /One more time/.test(document.querySelector('[data-secure-integrity-warning]')?.innerText || ''), null, { timeout: 8000 }).catch(() => {});
  text = await page.locator('[data-secure-integrity-warning]').innerText();
  check(/One more time leaving the test window, or trying to copy, paste or right-click, will pause the test for your teacher\./.test(text), label('second leave warns before the pause, naming everything that counts'));
  check(/Return to full screen/.test(text), label('the warning offers a way back to full screen'), `started in full screen: ${startedFullscreen}`);
  await shot(page, device, 'course-04-integrity-warning');
  await layout(page, label('integrity warning'));
  const back = page.getByRole('button', { name: 'Return to full screen' });
  if (await back.count()) {
    await back.click();
    await wait(600);
    const fullscreenNow = await page.evaluate(() => Boolean(document.fullscreenElement));
    check(fullscreenNow && !(await back.count()), label('Return to full screen goes back to full screen'), `fullscreen: ${fullscreenNow}`);
  }
  await wait(900);
  await page.evaluate(() => window.dispatchEvent(new Event('blur')));
  await page.waitForSelector('[data-secure-pause="integrity"]', { timeout: 8000 });
  text = await bodyText(page);
  check(/Your test is paused/.test(text) && /left the test window or tried to copy, paste or right-click 3 times in all/.test(text) && /Raise your hand/.test(text), label('integrity pause has its own words'));
  check(!/Your teacher paused the test/.test(text), label('an integrity pause is not called the teacher\'s'));
  await titleFits(page, '[data-secure-pause] h1', label('integrity pause'));
  await shot(page, device, 'course-05-integrity-pause');
  await page.evaluate(() => window.__secureHarness.proctor('unlock'));
  await page.waitForSelector('[data-secure-pause]', { state: 'detached', timeout: 12000 });
  await page.waitForSelector('[data-secure-navigator-toggle]');
  check(await headerPosition(page) === 'Question 2 of 5', label('integrity resume reopens the same question'));

  // Skip ahead, review and submit.
  await next(page);
  await page.waitForFunction(() => document.querySelector('[data-secure-navigator-toggle]')?.textContent.includes('Question 3 of 5'));
  await typedAnswer(page).fill('6');
  await waitSaved(page);
  await page.locator('[data-secure-nav="review"]').click();
  await page.waitForSelector('[data-secure-review="submit"]');
  text = await bodyText(page);
  check(/You answered 3 of 5 questions/.test(text), label('review counts the tool answer'), text.match(/You answered[^.]*\./)?.[0] || '');
  check(/not opened yet \(questions 4–5\)/.test(text), label('review lists the questions not opened yet'));
  await noVerdict(page, label('review'));
  await shot(page, device, 'course-06-review');
  await page.getByRole('button', { name: 'Submit test' }).click();
  await page.waitForSelector('[data-secure-finished]');
  text = await bodyText(page);
  check(/Test submitted/.test(text) && /teacher releases results/.test(text) && !/See your results/.test(text), label('course test finish: results held for the teacher'));
  await titleFits(page, '[data-secure-finished] h1', label('course finished screen'));
  await shot(page, device, 'course-07-finished');
  check(errors.length === 0, label('no console errors'), errors.slice(0, 3).join(' | '));
  await page.close();
};

/* --------------- an item that cannot be drawn keeps the Test --------------- */

// One item that threw while it was drawn replaced the whole Test screen: the
// header, the question list, Next and Submit. The item now says it did not
// load, and the student keeps the Test. React reports the error the boundary
// caught, and the boundary records it: those two console errors are expected.
const EXPECTED_ITEM_FAILURE = /Question could not be prepared|QuestionResolutionBoundary|reading 'id'/;
/* ------------- a tool that is gone holds nothing out of reach (r8) ------------- */

// Review r8 of the secure exam's tools:
//   - A course Test sets its calculator per item. With the calculator open on a
//     graphing item, Next onto an item with no tools took the calculator away
//     while the exam still thought it open. On a phone, or a Chromebook made
//     narrow, the question was then inert with nothing on the screen to close:
//     no answer, no Next, no Submit.
//   - On a phone the question list stayed in reach under a tool's sheet. The
//     list and a sheet now never share the screen.
//   - Escape on the pause screen closed the reference sheet behind it.
const toolGoneJourney = async (context, device) => {
  const toolState = (page) => page.evaluate(() => {
    const column = document.querySelector('[data-secure-question-column]');
    return {
      position: document.querySelector('[data-secure-navigator-toggle]')?.textContent?.replace('▾', '').trim() || null,
      inert: Boolean(column?.closest('[inert]')),
      padding: column ? `${column.style.paddingLeft || '0px'} ${column.style.paddingRight || '0px'}` : null,
      panels: [...document.querySelectorAll('[data-exam-tool-panel]')].map((panel) => panel.getAttribute('data-exam-tool-panel')),
      calculator: document.querySelector('[data-secure-exam-header] [data-graphing-calculator-launcher]')?.getAttribute('aria-expanded') ?? 'none',
      list: Boolean(document.querySelector('[data-secure-navigator]')),
    };
  });
  const start = async (page) => {
    // The window stays as it is: a full-screen window cannot be resized, and
    // this walk narrows one (full screen has its own journeys).
    await page.evaluate(() => { Element.prototype.requestFullscreen = function requestFullscreen() { return Promise.resolve(); }; });
    await page.getByRole('button', { name: 'Start Test' }).click();
    await page.waitForSelector('[data-secure-navigator-toggle]');
  };
  const openTool = async (page, tool) => {
    await page.locator(`[data-secure-exam-header] ${tool === 'referenceSheet' ? '[data-sat-reference-launcher]' : '[data-graphing-calculator-launcher]'}`).click();
    await page.locator(`[data-exam-tool-panel="${tool}"]`).waitFor({ timeout: 10000 });
    await page.waitForTimeout(300);
  };
  const at = (page, ordinal) => page.waitForFunction((n) => new RegExp(`Question ${n} of`).test(document.querySelector('[data-secure-navigator-toggle]')?.textContent || ''), ordinal, { timeout: 15000 });
  const typeHere = async (page, value) => {
    const box = page.locator('[data-secure-question-column] input:not([type="hidden"]), [data-secure-question-column] textarea').first();
    await box.click({ timeout: 5000 });
    await box.fill(value);
    return box.inputValue();
  };

  const { page, errors } = await openPage(context, 'toolGone', device);
  const label = (name) => `${device.id} toolGone ${name}`;
  await start(page);
  await openTool(page, 'graphingCalculator');
  let state = await toolState(page);
  check(state.panels.includes('graphingCalculator') && state.inert === Boolean(device.mobile), label('the calculator is open on the graphing item'), JSON.stringify(state));
  // An Escape the page receives, on the calculator's own toolbar button or inside it, neither leaves nor pauses the
  // Test. On the button it closes a phone's sheet; a laptop's drawer, beside the question, stays.
  // NOT SHOWN HERE: in full screen the browser keeps a student's Escape for itself. It leaves full screen, which the
  // Test counts, and the page never gets the key. This walk has no full screen, and its keys go straight to the page.
  const testState = () => page.evaluate(async () => {
    const session = await window.__secureHarness.session();
    return JSON.stringify({ screen: document.querySelector('[data-secure-exam-status]')?.getAttribute('data-secure-exam-status'), server: session.status, violations: session.violationCount || 0, notice: Boolean(document.querySelector('[data-secure-integrity-warning]')), dialogs: document.querySelectorAll('[role="alertdialog"]').length, at: document.querySelector('[data-secure-navigator-toggle]')?.textContent });
  });
  const running = await testState();
  check(/"screen":"in_progress","server":"in_progress","violations":0,"notice":false,"dialogs":0/.test(running), label('(set-up) the Test is running'), running);
  const calculatorButton = page.locator('[data-secure-exam-header] [data-graphing-calculator-launcher]');
  await calculatorButton.focus();
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  state = await toolState(page);
  check(state.panels.includes('graphingCalculator') === !device.mobile, label('Escape on the calculator\'s button closes a phone\'s sheet, and leaves a laptop\'s drawer'), JSON.stringify(state));
  check(await testState() === running, label('Escape on the calculator\'s button: the Test runs on'), await testState());
  if (device.mobile) await openTool(page, 'graphingCalculator');
  await page.locator('[data-exam-tool-panel="graphingCalculator"] input').first().focus();
  await page.keyboard.press('Escape');
  await page.waitForTimeout(300);
  state = await toolState(page);
  check(!state.panels.length && await calculatorButton.evaluate((button) => button === document.activeElement), label('Escape inside the calculator closes it, focus back on its button'), JSON.stringify(state));
  check(await testState() === running, label('Escape inside the calculator: the Test runs on'), await testState());
  await page.keyboard.press('Escape');
  check(await testState() === running, label('a second Escape: the Test runs on'), await testState());
  await openTool(page, 'graphingCalculator');
  if (!device.mobile) {
    await next(page);
    await at(page, 2);
    await page.waitForTimeout(400);
    state = await toolState(page);
    check(!state.panels.length && state.calculator === 'none' && state.padding === '0px 0px' && !state.inert, label('Next onto an item with no tools: no drawer, no room kept for one, the question in reach'), JSON.stringify(state));
    await page.setViewportSize({ width: 700, height: 768 });
    await page.waitForTimeout(500);
    state = await toolState(page);
    check(!state.inert, label('made as narrow as a phone, the question is still in reach'), JSON.stringify(state));
  } else {
    // The list takes the screen the sheet holds: the sheet closes.
    await page.locator('[data-secure-navigator-toggle]').click();
    await page.locator('[data-secure-navigator]').waitFor({ timeout: 10000 });
    await page.waitForTimeout(300);
    state = await toolState(page);
    check(state.list && !state.panels.length && state.calculator === 'false', label('opening the question list closes the sheet'), JSON.stringify(state));
    await page.locator('[data-secure-navigator] button[aria-label^="Question 2"]').click();
    await at(page, 2);
    await page.waitForTimeout(400);
    state = await toolState(page);
    check(!state.panels.length && !state.inert, label('the item with no tools is in reach'), JSON.stringify(state));
  }
  const typed = await typeHere(page, '-3/4').catch((error) => `not typed: ${String(error?.message || error).split('\n')[0]}`);
  check(typed === '-3/4', label('the student can answer it'), typed);
  await next(page);
  const moved = await at(page, 3).then(() => true, () => false);
  check(moved, label('and move on with Next'));
  if (moved) {
    await page.waitForTimeout(400);
    state = await toolState(page);
    check(state.calculator === 'false' && !state.panels.length && !state.inert, label('the next graphing item offers the calculator, closed'), JSON.stringify(state));
    if (device.mobile) {
      // And a sheet that opens closes the list.
      await page.locator('[data-secure-navigator-toggle]').click();
      await page.locator('[data-secure-navigator]').waitFor({ timeout: 10000 });
      await openTool(page, 'graphingCalculator');
      state = await toolState(page);
      check(!state.list && state.panels.includes('graphingCalculator') && state.inert, label('opening a sheet closes the question list'), JSON.stringify(state));
    }
  }
  check(!errors.length, label('no console errors'), errors.slice(0, 3).join(' | '));
  if (findings.some((finding) => finding.startsWith(`${device.id} toolGone`))) await shot(page, device, 'toolgone-01');
  await page.close();

  if (device.mobile) {
    // A Digital SAT on a phone: the reference sheet is open when the teacher
    // pauses the test. Escape on the pause screen leaves it as it was.
    const sat = await openPage(context, 'toolGone', device, '&exam=sat');
    const satLabel = (name) => `${device.id} toolGone sat ${name}`;
    await start(sat.page);
    await openTool(sat.page, 'referenceSheet');
    // The screen learns of the pause on its next call: beside the sheet that
    // is the toolbar's Mark for review.
    await sat.page.evaluate(() => window.__secureHarness.proctor('lock'));
    await sat.page.locator('[data-secure-exam-header] button', { hasText: 'Mark for review' }).click();
    await sat.page.waitForSelector('[data-secure-pause]', { timeout: 15000 });
    await sat.page.keyboard.press('Escape');
    await sat.page.waitForTimeout(300);
    await sat.page.evaluate(() => window.__secureHarness.proctor('unlock'));
    await sat.page.waitForSelector('[data-secure-pause]', { state: 'detached', timeout: 15000 });
    await sat.page.waitForTimeout(300);
    const after = await toolState(sat.page);
    check(after.panels.includes('referenceSheet'), satLabel('Escape on the pause screen leaves the reference sheet open behind it'), JSON.stringify(after));
    check(!sat.errors.length, satLabel('no console errors'), sat.errors.slice(0, 3).join(' | '));
    await sat.page.close();

    // A small phone held sideways: the toolbar and the keypad leave the graph no height. Drawing a line there threw,
    // and the error page took the question, the timer and Submit. The Test stays, and the line is drawn once the
    // phone is turned. (Every size, and the lesson: graphingCalculatorNoRoom.mjs.)
    const flat = await openPage(context, 'toolGone', device);
    const flatLabel = (name) => `${device.id} toolGone sideways ${name}`;
    const graph = () => flat.page.evaluate(() => ({
      timer: Boolean(document.querySelector('[data-secure-exam-header]')),
      height: Math.round(document.querySelector('.gc-graph')?.getBoundingClientRect().height ?? -1),
      lines: document.querySelectorAll('.gc-graph [data-mm-plane-part="line"]').length,
      typed: document.querySelector('.gc-row input')?.value ?? null,
      ...(() => {
        // The drawing's size against its box, and how steep y=x is on the screen (1 is right).
        const [box, path] = [document.querySelector('.gc-board'), document.querySelector('.gc-graph [data-mm-plane-part="line"]')];
        if (!path?.getTotalLength) return {};
        const drawn = box.querySelector('svg').getBoundingClientRect();
        const [first, last] = [path.getPointAtLength(0), path.getPointAtLength(path.getTotalLength())];
        return { off: Math.max(Math.abs(drawn.width - box.clientWidth), Math.abs(drawn.height - box.clientHeight)), steep: Math.round((100 * (first.y - last.y)) / (last.x - first.x)) / 100 };
      })(),
    }));
    await flat.page.setViewportSize({ width: 667, height: 375 });
    await start(flat.page);
    await flat.page.locator('[data-secure-exam-header] [data-graphing-calculator-launcher]').click();
    await flat.page.locator('[data-graphing-board="ready"]').waitFor({ state: 'attached', timeout: 15000 });
    await flat.page.waitForTimeout(400);
    await flat.page.keyboard.type('y=x');
    await flat.page.waitForTimeout(1200);
    let seen = await graph();
    check(seen.timer && seen.typed === 'y=x', flatLabel('a line typed with no room for the graph: the Test stays'), JSON.stringify(seen));
    await flat.page.setViewportSize({ width: device.width, height: device.height });
    await flat.page.waitForTimeout(1200);
    seen = await graph();
    check(seen.timer && seen.height > 0 && seen.lines === 1 && seen.typed === 'y=x', flatLabel('turned upright, the line is drawn'), JSON.stringify(seen));
    check(seen.off < 1 && Math.abs(seen.steep - 1) < 0.05, flatLabel('turned upright, the graph is drawn for its own size, y=x as steep as it is'), JSON.stringify(seen));
    // Upright on a small phone the keys and the graph left the list no room: the line being typed was out of sight.
    for (const [width, height] of [[360, 740], [375, 667], [360, 640]]) {
      await flat.page.setViewportSize({ width, height });
      await flat.page.waitForTimeout(700);
      const line = await flat.page.evaluate(() => {
        const row = document.querySelector('.gc-row');
        const { left, top, bottom, width: wide } = row.getBoundingClientRect();
        const spots = Array.from({ length: 9 }, (_, at) => top + 2 + (at * (bottom - top - 4)) / 8);
        return { seen: spots.filter((y) => row.contains(document.elementFromPoint(left + wide / 2, y))).length, of: spots.length, keys: Boolean(document.querySelector('.gc-keys')), graph: document.querySelector('.gc-graph').clientHeight };
      });
      check(line.keys && line.seen === line.of && line.graph > 0, `${device.id} toolGone ${width} x ${height} the line being typed is in sight above the keys, and some of the graph`, JSON.stringify(line));
    }
    check(!flat.errors.length, flatLabel('no console errors'), flat.errors.slice(0, 3).join(' | '));
    await flat.page.close();
  }
};

const brokenItemJourney = async (context, device) => {
  const { page, errors } = await openPage(context, 'brokenItem', device);
  const label = (name) => `${device.id} brokenItem ${name}`;
  const position = () => page.locator('[data-secure-navigator-toggle]').textContent({ timeout: 3000 }).then((text) => text.replace('▾', '').trim(), () => null);
  await page.getByRole('button', { name: 'Start Test' }).click();
  await page.waitForSelector('[data-secure-navigator-toggle]');
  await page.getByRole('radio').nth(2).check();
  await waitSaved(page);
  await next(page);
  const panel = page.locator('[data-question-resolution-failure]');
  await page.waitForFunction(() => document.querySelector('[data-question-resolution-failure]') || !document.querySelector('[data-secure-navigator-toggle]'), null, { timeout: 15000 }).catch(() => {});
  const kept = (await position()) === 'Question 2 of 3';
  check(kept, label('the Test keeps its header and the question list'), kept ? '' : `on screen: ${(await bodyText(page)).replace(/\s+/g, ' ').slice(0, 160)}`);
  const said = await panel.count() === 1;
  check(said, label('the item says it did not load'));
  if (!kept || !said) {
    await shot(page, device, 'broken-01-lost');
    await page.close();
    return;
  }
  let text = await bodyText(page);
  check(/This question did not load/.test(text) && /let your teacher know/.test(text) && /Your saved answers are kept exactly as they are\./.test(text), label('it says what to do and that the saved answers are kept'));
  check(!/grade is not affected/.test(text), label('it promises nothing about the grade'));
  check(!/Copy details for your teacher|Technical details/.test(text), label('no copyable report on a secure Test'));
  const landmarks = await page.evaluate(() => ({ mains: document.querySelectorAll('main').length, inMain: Boolean(document.querySelector('[data-question-resolution-failure]')?.closest('main')) }));
  check(landmarks.mains === 1 && landmarks.inMain, label('the panel is the page\'s one main landmark'), JSON.stringify(landmarks));
  const moves = await page.evaluate(() => ['previous', 'next', 'review'].filter((name) => document.querySelector(`[data-secure-nav="${name}"]`)));
  check(moves.length === 3, label('Previous, Next and the review are still there'), moves.join(','));
  const small = await panel.locator('button').evaluateAll((buttons, minTap) => buttons
    .map((button) => ({ text: button.textContent.trim(), rect: button.getBoundingClientRect() }))
    .filter(({ rect }) => Math.min(rect.width, rect.height) < minTap)
    .map(({ text, rect }) => `${text} ${Math.round(rect.width)}x${Math.round(rect.height)}`), MIN_TAP);
  check(small.length === 0, label(`its buttons at least ${MIN_TAP}px`), small.join(', '));
  await layout(page, label('the item that did not load'));
  await noVerdict(page, label('the item that did not load'));
  await shot(page, device, 'broken-01-item');

  // Try again draws the item afresh; it still cannot be drawn, and the Test stays.
  await panel.getByRole('button', { name: 'Try again' }).click();
  await wait(300);
  check(await panel.count() === 1 && (await position()) === 'Question 2 of 3', label('Try again: the item says so again, the Test stays'));

  // The next item is drawn as usual, and the first keeps its answer.
  await next(page);
  await atQuestion(page, 'Question 3 of 3');
  check(await panel.count() === 0, label('the next item starts clean'));
  await typedAnswer(page).fill('6');
  await waitSaved(page);
  await previous(page);
  await atQuestion(page, 'Question 2 of 3');
  await panel.waitFor({ timeout: 8000 });
  await previous(page);
  await atQuestion(page, 'Question 1 of 3');
  check(await page.getByRole('radio').nth(2).isChecked(), label('the first item keeps its answer'));

  // The review counts the item as unanswered, and the Test can be submitted.
  await page.locator('[data-secure-nav="review"]').click();
  await page.waitForSelector('[data-secure-review="submit"]');
  text = await bodyText(page);
  check(/You answered 2 of 3 questions/.test(text), label('the review counts what was answered'), text.match(/You answered[^.]*\./)?.[0] || '');
  await page.getByRole('button', { name: 'Submit test' }).click();
  await page.waitForSelector('[data-secure-finished]');
  check(/Test submitted/.test(await bodyText(page)), label('the Test is submitted'));
  const unexpected = errors.filter((message) => !EXPECTED_ITEM_FAILURE.test(message));
  check(unexpected.length === 0, label('no other console errors'), unexpected.slice(0, 3).join(' | '));
  await page.close();
};

/* -------------- a tool that throws inside the question engine -------------- */

// The probe's own throw, and React's and the boundaries' reports of it.
const EXPECTED_TOOL_FAILURE = /reading 'map'|QuestionResolutionBoundary|Question module crashed|above error occurred|CrashProbe/;

const toolThrowsJourney = async (context, device) => {
  const { page, errors } = await openPage(context, 'toolThrows', device);
  const label = (name) => `${device.id} toolThrows ${name}`;
  const position = () => page.locator('[data-secure-navigator-toggle]').textContent({ timeout: 3000 }).then((text) => text.replace('▾', '').trim(), () => null);
  await page.getByRole('button', { name: 'Start Test' }).click();
  await page.waitForSelector('[data-secure-navigator-toggle]');
  await page.getByRole('radio').nth(2).check();
  await waitSaved(page);
  await next(page);
  await page.waitForFunction(() => document.querySelector('[data-question-resolution-failure]')
    || /could not be displayed/.test(document.body.innerText)
    || !document.querySelector('[data-secure-navigator-toggle]'), null, { timeout: 15000 }).catch(() => {});
  const kept = (await position()) === 'Question 2 of 3';
  check(kept, label('the Test keeps its header and the question list'));
  let text = await bodyText(page);
  check(/This question did not load/.test(text) && /let your teacher know/.test(text) && /Your saved answers are kept exactly as they are\./.test(text),
    label('the item says what the Test can promise'), text.replace(/\s+/g, ' ').slice(0, 220));
  check(!/could not be displayed|grade is not affected/.test(text), label('not the engine\'s own panel, which promises the grade'));
  check(!/Start this question fresh/.test(text), label('no "Start this question fresh", which would set aside the answer the Test is saving'));
  check(!/Copy details for your teacher|Technical details/.test(text), label('no copyable report on a secure Test'));
  const landmarks = await page.evaluate(() => ({ mains: document.querySelectorAll('main').length, inMain: Boolean(document.querySelector('[data-question-resolution-failure]')?.closest('main')) }));
  check(landmarks.mains === 1 && landmarks.inMain, label('the panel is inside the page\'s one main landmark'), JSON.stringify(landmarks));
  const moves = await page.evaluate(() => ['previous', 'next', 'review'].filter((name) => document.querySelector(`[data-secure-nav="${name}"]`)));
  check(moves.length === 3, label('Previous, Next and the review are still there'), moves.join(','));
  await noVerdict(page, label('the tool that threw'));
  await shot(page, device, 'tool-throws-01');

  // Try again draws the tool again, and once it can be drawn, it is.
  await page.evaluate(() => { window.__mmCrash = false; });
  await page.locator('[data-question-resolution-failure]').getByRole('button', { name: 'Try again' }).click();
  await page.locator('[data-probe-tool]').waitFor({ timeout: 8000 }).catch(() => {});
  check(await page.locator('[data-probe-tool]').count() === 1 && (await position()) === 'Question 2 of 3', label('Try again draws the tool once it can be drawn'));
  text = await bodyText(page);
  check(!/This question did not load/.test(text), label('the panel is gone'));

  // The rest of the Test still works, and the first item keeps its answer.
  await next(page);
  await atQuestion(page, 'Question 3 of 3');
  await previous(page);
  await atQuestion(page, 'Question 2 of 3');
  await previous(page);
  await atQuestion(page, 'Question 1 of 3');
  check(await page.getByRole('radio').nth(2).isChecked(), label('the first item keeps its answer'));
  const unexpected = errors.filter((message) => !EXPECTED_TOOL_FAILURE.test(message));
  check(unexpected.length === 0, label('no other console errors'), unexpected.slice(0, 3).join(' | '));
  await page.close();
};

/* --------------------------- time runs out ------------------------------ */

const timeoutJourney = async (context, device) => {
  const { page, errors } = await openPage(context, 'timeout', device);
  const label = (name) => `${device.id} timeout ${name}`;
  await page.getByRole('button', { name: 'Start Test' }).click();
  await page.waitForSelector('[data-secure-navigator-toggle]');
  await page.locator('main [data-secure-answer-editor], main input[type="radio"]').first().waitFor();
  await page.waitForSelector('[data-secure-finished="time_expired"]', { timeout: 20000 });
  const text = await bodyText(page);
  check(/Time is up/.test(text) && /turned in when time ran out/.test(text), label('the test ends as timed out'));
  await shot(page, device, 'timeout-01-finished');
  check(errors.length === 0, label('no console errors'), errors.slice(0, 3).join(' | '));
  await page.close();
};

/* ------------- back to questions, focus, reading while paused ------------- */

const backtrackJourney = async (context, device) => {
  const { page, errors } = await openPage(context, 'backtrack', device);
  const label = (name) => `${device.id} backtrack ${name}`;
  const slope = () => typedAnswer(page, 'Slope');
  const regressionX = () => page.locator('input[aria-label="Regression row 1 x"]');
  const openRegression = async () => {
    if (!(await regressionX().isVisible())) await page.locator('summary', { hasText: 'Linear regression calculator' }).click();
  };
  const reviewAndBack = async (question) => {
    await page.locator('[data-secure-nav="review"]').click();
    await page.waitForSelector('[data-secure-review="submit"]');
    await page.getByRole('button', { name: 'Back to questions' }).click();
    await atQuestion(page, question);
  };

  // The card only knows the base 20 minutes; the screen finds the student's 30.
  await page.waitForSelector('[data-secure-start-rules]');
  const extendedOnStart = await page.waitForFunction(() => /You have 30 minutes, starting when you press Start\. The timer stays on screen\. This includes your extended time\./.test(document.body.innerText), null, { timeout: 8000 }).then(() => true).catch(() => false);
  check(extendedOnStart, label('start screen: the student\'s extended time, from a card that did not know it'));
  await shot(page, device, 'backtrack-01-start');
  // Opened again with a slow list: the screen says it is checking, and never
  // states the card's base 20 minutes while it waits (QA m2).
  await page.evaluate(() => { window.__secureSandboxDelays = { list: 2000 }; window.__secureHarness.remount(); });
  await page.waitForSelector('[data-secure-start-loading]', { timeout: 3000 }).catch(() => {});
  const waiting = await bodyText(page);
  check(/Checking where your test stands/.test(waiting) && !/20 minutes/.test(waiting) && await page.getByRole('button', { name: 'Start Test' }).isDisabled(), label('start screen: loading, not the full time, until the session arrives'), waiting.slice(0, 160));
  await page.waitForSelector('[data-secure-start-rules]', { timeout: 6000 });
  check(/You have 30 minutes, starting when you press Start/.test(await bodyText(page)), label('start screen: then the student\'s own time'));
  // A list slower than the screen waits: the card's facts stand in, and Start works.
  await page.evaluate(() => { window.__secureSandboxDelays = { list: 9000 }; window.__secureHarness.remount(); });
  await page.waitForSelector('[data-secure-start-loading]', { timeout: 3000 }).catch(() => {});
  const stoppedWaiting = await page.waitForSelector('[data-secure-start-rules]', { timeout: 7000 }).then(() => true).catch(() => false);
  check(stoppedWaiting && await page.getByRole('button', { name: 'Start Test' }).isEnabled(), label('start screen: a slow list never keeps the student from starting'));
  await page.evaluate(() => { window.__secureSandboxDelays = null; window.__secureHarness.remount(); });
  await page.waitForFunction(() => /You have 30 minutes, starting when you press Start/.test(document.body.innerText), null, { timeout: 8000 });
  await page.getByRole('button', { name: 'Start Test' }).click();
  await page.waitForSelector('[data-secure-navigator-toggle]');
  const header = await page.locator('[data-secure-exam-header]').innerText();
  check(/(30:00|29:\d\d)/.test(header) && /Includes your extended time/.test(header), label('the timer has the time the start screen promised'), header.replace(/\s+/g, ' '));

  // A choice.
  await page.getByRole('radio').nth(2).check();
  await waitSaved(page);
  await reviewAndBack('Question 1 of 3');
  check(await page.getByRole('radio').nth(2).isChecked(), label('Back to questions keeps a choice'));
  await shot(page, device, 'backtrack-02-choice-after-back');

  // A window that changes width under the open list (a Chromebook zoomed to
  // 200% or snapped to half the screen, a phone turned sideways) is not the
  // student moving: the list keeps focus. The answer box under it used to take
  // focus back whenever the window crossed 768px without a touch pointer,
  // where its keypad changes (MathInput's autofocus ran again), so Escape left
  // the list open and the next key went into the answer. In CI a full-page
  // screenshot's momentary 1x1 viewport did it, to "Escape inside the list
  // closes it" (practice). (This harness's phone reports a fine pointer after
  // its first full-page screenshot, so turning it crosses the line too.)
  const changesWidth = async (name) => {
    const turned = device.mobile ? { width: device.height, height: device.width } : { width: 700, height: device.height };
    // The page is resized, not its window: Start put the window in full screen, which newer Chromium refuses to resize,
    // and leaving full screen for this would count as leaving the test.
    const cdp = await page.context().newCDPSession(page);
    const scale = await page.evaluate(() => window.devicePixelRatio);
    for (const size of [turned, { width: device.width, height: device.height }]) {
      await cdp.send('Emulation.setDeviceMetricsOverride', { ...size, deviceScaleFactor: scale, mobile: Boolean(device.mobile) });
      await page.waitForFunction((width) => window.innerWidth === width, size.width);
      // Time for a focus the resize asked for to land: the re-render, the frame
      // it focuses in, and MathLive's own 60 ms.
      await page.evaluate(() => new Promise((resolve) => { requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, 150))); }));
    }
    const focusAfterResize = await page.evaluate(() => {
      const element = document.activeElement;
      return element?.closest('[data-secure-navigator]') ? '' : `focus is on ${element?.closest('fieldset')?.querySelector('legend')?.textContent || element?.tagName}`;
    });
    check(await focusIn(page, '[data-secure-navigator]'), name, focusAfterResize);
  };

  // A typed answer. Its box has no step, and takes the cursor as it opens.
  await next(page);
  await atQuestion(page, 'Question 2 of 3');
  check(await page.waitForFunction(() => Boolean(document.activeElement?.closest('[data-secure-answer-editor]')), null, { timeout: 8000 }).then(() => true).catch(() => false), label('a question with one box to type in opens with the cursor in it'));
  await typedAnswer(page).fill('6');
  await waitSaved(page);
  await reviewAndBack('Question 2 of 3');
  check(await typedAnswer(page).inputValue() === '6', label('Back to questions keeps a typed answer'));
  // Its box asks for focus when it opens, which is what a change of width could ask for again.
  await page.locator('[data-secure-navigator-toggle]').click();
  await page.waitForSelector('[data-secure-navigator]');
  await changesWidth(label('over a typed answer, the list keeps focus when the window changes width'));
  await page.keyboard.press('Escape');
  check(await page.waitForSelector('[data-secure-navigator]', { state: 'detached', timeout: 5000 }).then(() => true, () => false), label('and Escape closes it'));

  // Two parts and the regression calculator.
  await next(page);
  await atQuestion(page, 'Question 3 of 3');
  // A secure Test's field item opens one part at a time (SP-1b): the
  // student answers Slope, presses Next part, answers Intercept, and reviews.
  const fillPart = async (box, value) => {
    if (await box.evaluate((element) => element.tagName === 'INPUT')) { await box.fill(value); return; }
    await box.focus();
    await box.evaluate((element) => element.executeCommand?.('selectAll'));
    await page.keyboard.type(value);
  };
  const parts = () => partValues(page, { root: 'main' });
  check(await page.locator('main [data-part-state]').count() === 1 && !(await page.getByRole('button', { name: 'Record answer & continue' }).count()), label('a two-part item opens one part at a time'));
  // Enter in an answered part is Next part (the math editor routes Enter only
  // to a handler it is given).
  await fillPart(page.locator('main [data-part-state="open"] math-field, main [data-part-state="open"] input[type="text"]').first(), '4');
  await page.keyboard.press('Enter');
  const enterMoved = await page.waitForFunction(() => document.querySelector('main [data-part-state="open"]')?.getAttribute('data-part-index') === '1', null, { timeout: 5000 }).then(() => true).catch(() => false);
  check(enterMoved, label('Enter in an answered part opens the next part'));
  await answerParts(page, ['3'], { root: 'main', type: fillPart });
  await page.getByRole('heading', { name: 'Review all parts, then submit' }).waitFor();
  check((await parts()).join('|') === '4|3', label('Review all parts lists both parts'), (await parts()).join('|'));
  await openRegression();
  await regressionX().fill('1');
  await waitSaved(page);
  await reviewAndBack('Question 3 of 3');
  await openRegression();
  const afterBack = [...(await parts()), await regressionX().inputValue()];
  check(afterBack.join('|') === '4|3|1', label('Back to questions keeps both parts and the calculator\'s data'), afterBack.join('|'));
  await shot(page, device, 'backtrack-03-two-part-after-back');
  // Change one part only; the other must survive on the server.
  await openPart(page, 0, { root: 'main' });
  await slope().fill('5');
  await waitSaved(page);
  await previous(page);
  await atQuestion(page, 'Question 2 of 3');
  await next(page);
  await atQuestion(page, 'Question 3 of 3');
  await openRegression();
  const fromServer = [...(await parts()), await regressionX().inputValue()];
  check(fromServer.join('|') === '5|3|1', label('changing one part keeps the other, reopened from the server'), fromServer.join('|'));

  // The question list is a panel on the page: it takes focus, the question it
  // was opened over stays as it was, and Tab never walks off the page.
  const before = await violations(page);
  await page.locator('[data-secure-navigator-toggle]').click();
  await page.waitForSelector('[data-secure-navigator]');
  check(await focusIn(page, '[data-secure-navigator]'), label('the question list takes focus when it opens'));
  await changesWidth(label('the list keeps focus when the window changes width'));
  const listShape = await page.evaluate(() => {
    const list = document.querySelector('[data-secure-navigator]');
    return {
      modal: Boolean(list.closest('[aria-modal="true"]')) || list.getAttribute('role') === 'dialog',
      inertBehind: Boolean(document.querySelector('[data-secure-exam-surface][inert]')),
      expanded: document.querySelector('[data-secure-navigator-toggle]')?.getAttribute('aria-expanded'),
      controls: document.querySelector('[data-secure-navigator-toggle]')?.getAttribute('aria-controls') === list.id,
    };
  });
  check(!listShape.modal && !listShape.inertBehind && listShape.expanded === 'true' && listShape.controls, label('the list is an expanded panel on the page, not a modal'), JSON.stringify(listShape));
  check((await parts())[0] === '5', label('the question stays mounted, with its answer, under the open list'), (await parts()).join('|'));
  let strayed = 0;
  for (let press = 0; press < 30; press += 1) {
    await page.keyboard.press(press % 7 === 6 ? 'Shift+Tab' : 'Tab');
    if (!(await focusIn(page))) strayed += 1;
  }
  check(strayed === 0, label('Tab stays on the page with the list open'), `${strayed} of 30 presses left it`);
  await page.locator('[data-secure-navigator] button', { hasText: 'Close' }).focus();
  await page.keyboard.press('Escape');
  await page.waitForSelector('[data-secure-navigator]', { state: 'detached' });
  check(await page.evaluate(() => document.activeElement?.hasAttribute('data-secure-navigator-toggle')), label('closing the list returns focus to its button'));
  let offPage = 0;
  for (let press = 0; press < 60; press += 1) {
    await page.keyboard.press(press % 9 === 8 ? 'Shift+Tab' : 'Tab');
    if (!(await focusIn(page))) offPage += 1;
  }
  await wait(1200);
  const after = await violations(page);
  check(offPage === 0, label('Tab comes round instead of leaving the page'), `${offPage} of 60 presses left it`);
  check(before === after && !(await page.locator('[data-secure-integrity-warning]').count()), label('tabbing around is never counted as leaving the test'), `violations ${before} -> ${after}`);

  // Leave and come back: the clock kept running, and the screen says what is left.
  await page.evaluate(() => window.__secureHarness.remount());
  await page.waitForSelector('[data-secure-start-rules]');
  const resumeRule = await page.waitForFunction(() => /has kept running: about \d+ minutes? (is|are) left\./.test(document.body.innerText), null, { timeout: 8000 }).then(() => true).catch(() => false);
  check(resumeRule && !/starting when you press Start/.test(await bodyText(page)), label('coming back: the time left, not the whole allowance'));
  await shot(page, device, 'backtrack-04-resume-start');
  await page.getByRole('button', { name: 'Start Test' }).click();
  await atQuestion(page, 'Question 3 of 3');
  check((await parts()).join('|') === '5|3', label('resumes on the same question with its answer'), (await parts()).join('|'));

  // A teacher's pause while the student is only reading (with the Slope
  // part open, so there is an answer box to come back to).
  await openPart(page, 0, { root: 'main' });
  await slope().focus();
  await page.evaluate(() => window.__secureHarness.proctor('lock'));
  const pausedAt = Date.now();
  const pauseShown = await page.waitForSelector('[data-secure-pause="teacher"]', { timeout: 45000 }).then(() => true).catch(() => false);
  check(pauseShown, label('a teacher\'s pause reaches a student who is only reading'), `${Math.round((Date.now() - pausedAt) / 1000)}s`);
  check(await focusIn(page, '[data-secure-pause]'), label('the pause takes focus'));
  const uncovered = await page.evaluate(() => {
    const [w, h] = [window.innerWidth, window.innerHeight];
    return [[8, 8], [w - 8, 8], [8, h - 8], [w - 8, h - 8], [w / 2, h / 2]]
      .filter(([x, y]) => !document.elementFromPoint(x, y)?.closest('[data-secure-pause]'))
      .map(([x, y]) => `${Math.round(x)},${Math.round(y)}`);
  });
  check(uncovered.length === 0, label('the pause covers the whole screen, corner to corner'), uncovered.join(' '));
  await page.screenshot({ path: path.join(SHOTS, `${device.id}-backtrack-05a-pause-viewport.png`) });
  let behindPause = 0;
  for (let press = 0; press < 6; press += 1) {
    await page.keyboard.press(press % 2 ? 'Shift+Tab' : 'Tab');
    if (!(await focusIn(page, '[data-secure-pause]'))) behindPause += 1;
  }
  check(behindPause === 0, label('Tab cannot reach the test behind the pause'), `${behindPause} of 6 presses did`);
  await page.keyboard.type('9');
  check(await slope().inputValue() === '5', label('typing during the pause reaches no answer'), await slope().inputValue());
  await titleFits(page, '[data-secure-pause] h1', label('teacher pause'));
  await shot(page, device, 'backtrack-05-paused-while-reading');
  await page.evaluate(() => window.__secureHarness.proctor('unlock'));
  await page.waitForSelector('[data-secure-pause]', { state: 'detached', timeout: 15000 });
  await page.waitForFunction(() => !document.querySelector('[data-secure-exam-surface][inert]'));
  // MathLive moves focus into a math field 60 ms after it is asked to
  // (MathfieldPrivate.onFocus defers keyboardDelegate.focus()), so wait for it
  // to land rather than sample the instant the pause is gone.
  const focusBack = await page.waitForFunction(() => Boolean(document.activeElement?.closest('fieldset')?.querySelector('legend')?.textContent.includes('Slope')), null, { timeout: 2000 }).then(() => true).catch(() => false);
  check(focusBack, label('after the pause, focus is back on the answer'), await page.evaluate(() => document.activeElement?.tagName));
  check(await slope().inputValue() === '5', label('the answer is unchanged by the pause'));

  // Submit; the record the teacher releases has every part.
  await page.locator('[data-secure-nav="review"]').click();
  await page.waitForSelector('[data-secure-review="submit"]');
  await page.getByRole('button', { name: 'Submit test' }).click();
  await page.waitForSelector('[data-secure-finished]');
  await titleFits(page, '[data-secure-finished] h1', label('finished screen'));
  await page.evaluate(() => window.__secureHarness.proctor('releaseFeedback'));
  const record = await page.evaluate(async () => (await window.__secureHarness.review()).review.items.map((item) => item.responsePayload?.responses || {}));
  check(JSON.stringify(record) === JSON.stringify([{ answer: 'c' }, { answer: '6' }, { slope: '5', intercept: '3' }]), label('the submitted record keeps every answer and both parts'), JSON.stringify(record));
  check(errors.length === 0, label('no console errors'), errors.slice(0, 3).join(' | '));
  await page.close();
};

/* -------------------------- the dark theme -------------------------------- */

const darkJourney = async (context, device) => {
  const { page, errors } = await openPage(context, 'course', device, '&theme=dark');
  const label = (name) => `${device.id} dark ${name}`;
  await page.getByRole('button', { name: 'Start Test' }).click();
  await page.waitForSelector('[data-secure-navigator-toggle]');
  await page.getByRole('radio').nth(1).check();
  await waitSaved(page);
  await page.evaluate(() => window.__secureHarness.proctor('lock'));
  await next(page);
  await page.waitForSelector('[data-secure-pause="teacher"]', { timeout: 8000 });
  await titleFits(page, '[data-secure-pause] h1', label('teacher pause'));
  await shot(page, device, 'dark-01-teacher-pause');
  await page.evaluate(() => window.__secureHarness.proctor('unlock'));
  await page.waitForSelector('[data-secure-pause]', { state: 'detached', timeout: 15000 });
  await page.locator('[data-secure-nav="review"]').click();
  await page.waitForSelector('[data-secure-review="submit"]');
  await page.getByRole('button', { name: 'Back to questions' }).click();
  await atQuestion(page, 'Question 1 of 5');
  check(await page.getByRole('radio').nth(1).isChecked(), label('Back to questions keeps the answer'));
  await page.locator('[data-secure-nav="review"]').click();
  await page.waitForSelector('[data-secure-review="submit"]');
  await shot(page, device, 'dark-02-review');
  await page.getByRole('button', { name: 'Submit test' }).click();
  await page.waitForSelector('[data-secure-finished]');
  await titleFits(page, '[data-secure-finished] h1', label('finished screen'));
  await shot(page, device, 'dark-03-finished');
  check(errors.length === 0, label('no console errors'), errors.slice(0, 3).join(' | '));
  await page.close();
};

/* ------------------- an answer the one-way runtime locked ------------------ */

const legacyJourney = async (context, device) => {
  const { page, errors } = await openPage(context, 'legacy', device);
  const label = (name) => `${device.id} legacy ${name}`;
  await page.getByRole('button', { name: 'Resume' }).click();
  await page.getByRole('button', { name: 'Resume test' }).click();
  await page.waitForSelector('[data-secure-navigator-toggle]');
  check(await headerPosition(page) === 'Question 2 of 3', label('resumes where the student left off'), await headerPosition(page));
  await previous(page);
  await page.waitForFunction(() => document.querySelector('[data-secure-navigator-toggle]')?.textContent.includes('Question 1 of 3'));
  const text = await bodyText(page);
  check(/This answer was recorded earlier and can't be changed\./.test(text), label('a locked answer says so instead of reopening'));
  check(!/Preparing the next secure item/.test(text), label('no dead "Preparing…" screen'));
  check(!(await page.getByRole('button', { name: /Mark for review/ }).count()), label('a locked answer cannot be marked'));
  await page.locator('[data-secure-navigator-toggle]').click();
  const first = await page.locator('[data-secure-navigator] [data-question-status]').first().getAttribute('data-question-status');
  check(first === 'recorded', label('the list shows it as recorded'), first);
  await shot(page, device, 'legacy-01-recorded');
  await page.getByRole('button', { name: 'Close' }).click();
  await next(page);
  await page.waitForFunction(() => document.querySelector('[data-secure-navigator-toggle]')?.textContent.includes('Question 2 of 3'));
  check(true, label('Next moves on from a locked answer'));
  check(errors.length === 0, label('no console errors'), errors.slice(0, 3).join(' | '));
  await page.close();
};

/* ------------------------------- show the step ------------------------------- */

// SP-4b: a secure Test's field opens on its step, as a DOL does. Nothing on
// the screen judges the step; the box opens once it is done.
const STEP_VERDICT = /not on the (line|graph)|are on the (line|graph)|do not match|match them|solves? the equation|not right|choose again|Count again|Check my step|Answer without this step/i;
const stepJourney = async (context, device) => {
  const { page, errors } = await openPage(context, 'step', device);
  const label = (name) => `${device.id} step ${name}`;
  const theStep = () => page.locator('main [data-show-the-step]').first();
  const stepStatus = async () => (await theStep().locator('[data-step-status]').innerText()).replace(/\s+/g, ' ').trim();
  const answerEditors = () => page.locator('main [data-secure-answer-editor]').count();
  const press = async (...keys) => { for (const key of keys) { await page.keyboard.press(key); await wait(30); } };
  const pickFrom = async ([x, y], from = [0, 0]) => press(
    ...Array.from({ length: Math.abs(x - from[0]) }, () => (x > from[0] ? 'ArrowRight' : 'ArrowLeft')),
    ...Array.from({ length: Math.abs(y - from[1]) }, () => (y > from[1] ? 'ArrowUp' : 'ArrowDown')),
    'Enter',
  );
  const boxOpens = () => page.waitForFunction(() => document.querySelector('main [data-show-the-step]')?.getAttribute('data-step-open') === 'true'
    && document.querySelectorAll('main [data-secure-answer-editor]').length > 0, null, { timeout: 8000 }).then(() => true).catch(() => false);
  const judged = async (where) => {
    const text = await page.locator('main').innerText();
    const match = text.match(STEP_VERDICT);
    check(!match, label(`${where}: nothing judges the step`), match ? `found "${match[0]}"` : '');
    await noVerdict(page, label(where));
  };

  await page.waitForSelector('[data-secure-start-rules]');
  await page.getByRole('button', { name: 'Start Test' }).click();
  await page.waitForSelector('[data-secure-navigator-toggle]');
  await theStep().waitFor({ timeout: 20000 });
  // A step's own boxes: typed in key by key, as a student does, and read back,
  // so a key that went elsewhere fails here and is not blamed on the record.
  const entry = (name) => theStep().locator(`[data-step-entry="${name}"]`);
  const typeEntry = async (value) => { await page.keyboard.press('ControlOrMeta+A'); await page.keyboard.type(value, { delay: 60 }); };
  const riseAndRun = async () => `${await entry('rise').inputValue()}|${await entry('run').inputValue()}`;
  const cursorIn = (selector) => page.evaluate((sel) => Boolean(document.activeElement?.closest(sel)), selector);
  check(await theStep().getAttribute('data-show-the-step') === 'pickPoints', label('the first part opens on its step'));
  check(await answerEditors() === 0, label('there is no answer box before the step'));
  check(await theStep().locator('[data-step-check], [data-step-skip]').count() === 0, label('no Check my step and no way round it on a secure Test'));
  check(await page.getByRole('button', { name: 'Next part' }).isDisabled(), label('Next part waits for the step'));
  await judged('before the step');
  await shot(page, device, 'step-01-points');

  // Two points from the keyboard, the second off the line: on a Test the
  // box opens all the same, and nothing says so.
  await theStep().locator('svg[data-mm-plane]').focus();
  await pickFrom([0, 3]);
  await pickFrom([1, 2], [0, 3]);
  // The step counts as done at the first digit of the run, and the answer box
  // opens under it. It took the cursor, and the other digits.
  await entry('rise').click();
  await typeEntry('-12');
  await page.keyboard.press('Tab');
  await typeEntry('125');
  check(await boxOpens(), label('the box opens while the run is being typed'));
  await wait(300);
  check(await riseAndRun() === '-12|125', label('a run of three digits stays in its own box'), await riseAndRun());
  check(await typedAnswer(page).inputValue() === '', label('and none of it is in the answer'), await typedAnswer(page).inputValue());
  check(await cursorIn('[data-step-entry="run"]'), label('the cursor stays where the student is typing'));
  await typeEntry('');
  await page.keyboard.press('Backspace');
  await page.waitForFunction(() => document.querySelector('main [data-show-the-step]')?.getAttribute('data-step-open') === 'false', null, { timeout: 8000 });
  await typeEntry('12');
  await wait(300);
  check(await riseAndRun() === '-12|12' && await typedAnswer(page).inputValue() === '', label('and a run of two, once the box has shut and opened again'), await riseAndRun());
  await page.keyboard.press('Tab');
  check(await cursorIn('[data-secure-answer-editor]'), label('Tab from the step goes to the answer box'));
  await theStep().locator('[data-step-entry="rise"]').fill('-1');
  await theStep().locator('[data-step-entry="run"]').fill('1');
  check(await boxOpens(), label('the box opens once the step is done'));
  check(await stepStatus() === 'Step recorded. Now answer the part below.', label('the step says it is recorded, and no more'), await stepStatus());
  await judged('a step done with a point off the line');
  await waitSaved(page);
  await shot(page, device, 'step-02-box-open');
  // Take the stray point back and pick one on the line: still no verdict.
  await theStep().locator('svg[data-mm-plane]').focus();
  await press('Enter');
  await pickFrom([1, 1], [1, 2]);
  // At once, while the answer box is opening again.
  await entry('rise').click();
  await typeEntry('-2');
  await page.keyboard.press('Tab');
  await typeEntry('1');
  check(await riseAndRun() === '-2|1', label('the corrected rise and run are in their own boxes'), await riseAndRun());
  await judged('the step done right');
  // The parts, typed as the other journeys type a secure field.
  const fillPart = async (box, value) => {
    if (await box.evaluate((element) => element.tagName === 'INPUT')) { await box.fill(value); return; }
    await box.focus();
    await box.evaluate((element) => element.executeCommand?.('selectAll'));
    await page.keyboard.type(value);
  };
  await answerParts(page, ['-2', '3'], { root: 'main', type: fillPart });
  await page.getByRole('heading', { name: 'Review all parts, then submit' }).waitFor();
  check((await partValues(page, { root: 'main' })).join('|') === '-2|3', label('both parts are answered after the step'), (await partValues(page, { root: 'main' })).join('|'));
  await waitSaved(page);

  // The moves, in Step Algebra's own workspace, loaded for this step only.
  await next(page);
  await atQuestion(page, 'Question 2 of 2');
  await page.waitForFunction(() => document.querySelector('main [data-show-the-step]')?.getAttribute('data-show-the-step') === 'stepMoves', null, { timeout: 20000 });
  await theStep().locator('.algebra-embedded').waitFor({ timeout: 20000 });
  check(await answerEditors() === 0, label('no answer box before a move'));
  await judged('Step Algebra before a move');
  // The box opens at the first move, with the rest of the solving still to do.
  await page.evaluate(() => document.addEventListener('focusin', (event) => { if (event.target.closest?.('[data-secure-answer-editor]')) window.__answerTookCursor = true; }));
  await solveLinearInEquationWorkspace(page, theStep());
  check(await boxOpens(), label('the box opens once a move is made'));
  check(await stepStatus() === 'Step recorded. Now answer the part below.', label('the moves are recorded with no verdict'), await stepStatus());
  check(await page.evaluate(() => window.__answerTookCursor !== true), label('the answer box never took the cursor from the moves'));
  await judged('Step Algebra after the moves');
  await typedAnswer(page).fill('-5');
  await waitSaved(page);
  await shot(page, device, 'step-03-moves');

  // Leave the Test and open it again: the step is back, and the box with it.
  await page.evaluate(() => window.__secureHarness.remount());
  await page.waitForSelector('[data-secure-start-rules], [data-secure-navigator-toggle]', { timeout: 15000 });
  if (await page.getByRole('button', { name: /^(Resume|Continue|Start)/ }).count()) await page.getByRole('button', { name: /^(Resume|Continue|Start)/ }).first().click();
  await page.waitForSelector('[data-secure-navigator-toggle]');
  if (!/Question 1 of 2/.test(await headerPosition(page))) { await previous(page); await atQuestion(page, 'Question 1 of 2'); }
  // Answered, it reopens as its parts' lines; Change opens the part and its step.
  await page.getByRole('heading', { name: 'Review all parts, then submit' }).waitFor({ timeout: 20000 });
  await openPart(page, 0, { root: 'main' });
  await theStep().waitFor({ timeout: 20000 });
  const pointsAgain = (await theStep().locator('[data-step-points]').innerText()).trim();
  check(pointsAgain === 'Your points: (0, 3) and (1, 1).', label('a reopened Test brings the step back'), pointsAgain);
  check(await riseAndRun() === '-2|1', label('with its corrected rise and run'), await riseAndRun());
  check(await boxOpens(), label('and the box with it'));

  // Submit: the record keeps each step beside its answer; the score is the answers'.
  await page.locator('[data-secure-nav="review"]').click();
  await page.waitForSelector('[data-secure-review="submit"]');
  await page.getByRole('button', { name: 'Submit test' }).click();
  await page.waitForSelector('[data-secure-finished]');
  await page.evaluate(() => window.__secureHarness.proctor('releaseFeedback'));
  const record = await page.evaluate(async () => (await window.__secureHarness.review()).review.items.map((item) => ({
    responses: item.responsePayload?.responses || {}, score: item.grading?.score ?? item.score ?? null, isCorrect: item.grading?.isCorrect ?? item.isCorrect ?? null,
  })));
  const [points, moves] = record;
  check(points?.responses?.['slope::step'] === '(0, 3) (1, 1); rise -2; run 1' && points.responses.slope === '-2' && points.responses.intercept === '3', label('the record keeps the points beside the answers'), JSON.stringify(points?.responses));
  check(/^4x \+ 7 = x - 8/.test(moves?.responses?.['answer::step'] || '') && moves.responses.answer === '-5', label('the record keeps the moves beside the answer'), JSON.stringify(moves?.responses));
  check(record.every((item) => item.isCorrect !== false), label('each item is marked on its answers'), JSON.stringify(record.map((item) => [item.score, item.isCorrect])));
  check(errors.length === 0, label('no console errors'), errors.slice(0, 3).join(' | '));
  await page.close();

  // Reopened on another device: the drafts hold the answers, and the device
  // holds no step state (no points for the first item; for the second, its
  // saved line and no Step Algebra workspace). An answer already given is
  // never locked behind redoing the step: the box is open, with the answer.
  const other = await openPage(context, 'step', device);
  const otherPage = other.page;
  await otherPage.waitForSelector('[data-secure-start-rules]');
  await otherPage.getByRole('button', { name: 'Start Test' }).click();
  await otherPage.waitForSelector('[data-secure-navigator-toggle]');
  await otherPage.locator('main [data-show-the-step]').first().waitFor({ timeout: 20000 });
  const MOVES_LINE = '4x + 7 = x - 8 ; 3x + 7 = -8 ; 3x = -15 ; x = -5';
  await otherPage.evaluate(async (line) => {
    await window.__secureHarness.saveDraft(0, { slope: '-2', intercept: '3' });
    await window.__secureHarness.saveDraft(1, { answer: '-5', 'answer::step': line });
    // The other device: none of this one's own drafts.
    window.localStorage.clear();
    window.__secureHarness.remount();
  }, MOVES_LINE);
  await otherPage.waitForSelector('[data-secure-start-rules], [data-secure-navigator-toggle]', { timeout: 15000 });
  if (await otherPage.getByRole('button', { name: /^(Resume|Continue|Start)/ }).count()) await otherPage.getByRole('button', { name: /^(Resume|Continue|Start)/ }).first().click();
  await otherPage.waitForSelector('[data-secure-navigator-toggle]');
  if (!/Question 1 of 2/.test(await headerPosition(otherPage))) { await previous(otherPage); await atQuestion(otherPage, 'Question 1 of 2'); }
  const keptAnswers = await otherPage.waitForFunction(() => [...document.querySelectorAll('main [data-part-state]')].map((part) => part.getAttribute('data-part-value')).join('|') === '-2|3', null, { timeout: 8000 }).then(() => true).catch(() => false);
  check(keptAnswers, label('another device: an item answered without its step state opens with both answers, not behind the step'), (await partValues(otherPage, { root: 'main' })).join('|'));
  await openPart(otherPage, 0, { root: 'main' });
  const carried = (await otherPage.locator('main [data-show-the-step] [data-step-status]').first().innerText()).replace(/\s+/g, ' ').trim();
  check(await otherPage.locator('main [data-show-the-step]').first().getAttribute('data-step-open') === 'true' && await otherPage.locator('main [data-part-state="open"] [data-secure-answer-editor]').count() === 1,
    label('another device: the part opened again shows its answer box open'));
  check(/^Your answer from before is kept\. Your step was not carried over/.test(carried), label('another device: the step says it was not carried over, and is neither done nor skipped'), carried);
  check(!(await otherPage.evaluate(async () => (await window.__secureHarness.draft(0))?.['slope::step'])), label('another device: no step line is written for it until the student does the step'));
  await next(otherPage);
  await atQuestion(otherPage, 'Question 2 of 2');
  await otherPage.locator('main [data-show-the-step="stepMoves"] .algebra-embedded').waitFor({ timeout: 20000 });
  await wait(800);
  check(await typedAnswer(otherPage).inputValue() === '-5', label('another device: the moves item opens with its answer'), await typedAnswer(otherPage).inputValue());
  const keptLine = await otherPage.evaluate(async () => (await window.__secureHarness.draft(1))?.['answer::step']);
  check(keptLine === MOVES_LINE, label('another device: Step Algebra opening empty does not erase the moves the draft records'), keptLine);
  check(other.errors.length === 0, label('another device: no console errors'), other.errors.slice(0, 3).join(' | '));
  await otherPage.close();

  // See every part at once: the box is open from the start, the step still there.
  const supported = await openPage(context, 'step', device, '&supports=everyPart');
  const supportedPage = supported.page;
  await supportedPage.waitForSelector('[data-secure-start-rules]');
  await supportedPage.getByRole('button', { name: 'Start Test' }).click();
  await supportedPage.locator('main [data-show-the-step]').first().waitFor({ timeout: 20000 });
  const opened = await supportedPage.waitForFunction(() => document.querySelectorAll('main [data-secure-answer-editor]').length === 2, null, { timeout: 8000 }).then(() => true).catch(() => false);
  check(opened, label('See every part at once: every box is open from the start'));
  check(/This step is optional for you\./.test(await supportedPage.locator('main [data-show-the-step] [data-step-status]').first().innerText()), label('See every part at once: the step says it is optional'));
  check(supported.errors.length === 0, label('See every part at once: no console errors'), supported.errors.slice(0, 3).join(' | '));
  await supportedPage.close();
};

/* ------------------------------ no connection ----------------------------- */

// Polish walk row 236. The sandbox never loses its connection, so the service
// module is served with one line added: while `__offline` is set, Start and
// Submit fail as the Firebase SDK fails with no connection (code and message
// "internal"; tests/platform/connectionLostWords.test.mjs reads it from the SDK).
const offlineJourney = async (context, device) => {
  await context.route(/\/src\/services\/secureExamService\.js/, async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace(/(export const (?:startSecureExamSession|finalizeSecureExam) = async \(.*\) => \{)/g,
      '$1 if (window.__offline) throw Object.assign(new Error("internal"), { code: "functions/internal" });');
    await route.fulfill({ response, body });
  });
  const { page } = await openPage(context, 'course', device);
  const label = (name) => `${device.id} offline ${name}`;
  const offline = (value) => page.evaluate((next_) => { window.__offline = next_; }, value);
  const alert = async () => {
    await page.waitForFunction(() => /Check your connection|\binternal\b/.test(document.body.innerText), null, { timeout: 8000 }).catch(() => {});
    return (await page.locator('[role="alert"]').allInnerTexts()).filter((text) => text.trim()).join(' | ').trim();
  };
  await page.waitForSelector('[data-secure-start-rules]');
  await offline(true);
  await page.getByRole('button', { name: 'Start Test' }).click();
  let said = await alert();
  check(said === 'Your test couldn\'t start. Check your connection, then try again.', label('Start says to check the connection'), said);
  await offline(false);
  await page.getByRole('button', { name: 'Start Test' }).click();
  await page.waitForSelector('[data-secure-navigator-toggle]');
  for (let step = 0; step < 12 && !(await page.locator('[data-secure-review="submit"]').count()); step += 1) {
    await next(page);
    await wait(500);
  }
  await offline(true);
  await page.getByRole('button', { name: 'Submit test' }).click();
  said = await alert();
  check(said === 'Your test isn\'t turned in yet. Your saved answers are kept. Check your connection, then submit again.', label('Submit says the test is not turned in, and what to do'), said);
  await shot(page, device, 'offline-01-submit');
  await offline(false);
  await page.getByRole('button', { name: 'Submit test' }).click();
  await page.waitForSelector('[data-secure-finished]');
  check(true, label('back online, Submit turns it in'));
  await page.close();
};

/* ------------------------------ status list ------------------------------- */

const dashboardJourney = async (context, device) => {
  const { page, errors } = await openPage(context, 'dashboard', device);
  const label = (name) => `${device.id} list ${name}`;
  await page.waitForSelector('[data-secure-status-label]');
  const labels = await page.locator('[data-secure-status-label]').allInnerTexts();
  for (const expected of ['Not started', 'In progress', 'Paused by your teacher', 'Paused — ask your teacher', 'Results ready', 'Submitted', 'Submitted by your teacher']) {
    check(labels.includes(expected), label(`shows "${expected}"`), labels.join(', '));
  }
  const text = await bodyText(page);
  check(!/not_started|in_progress|locked_proctor|locked_integrity|force_submitted|time_expired/.test(text), label('no raw status anywhere'));
  check(/See your results/.test(text) && /Waiting for results/.test(text), label('released results open; held ones wait'));
  check(/includes your extended time/.test(text), label('extended time is named'));
  const notStartedRow = await page.locator('article', { hasText: 'ACT Mathematics — not started' }).innerText();
  check(/Not started/.test(notStartedRow) && /\(includes your extended time\)/.test(notStartedRow), label('a test not started yet states the student\'s extended time'), notStartedRow.replace(/\s+/g, ' '));
  await shot(page, device, 'list-01-statuses');
  await layout(page, label('statuses'));
  // A test the teacher paused (polish walk row 520): nothing resumes, and the clock is stopped, so neither is said.
  const pausedRow = page.locator('article[data-secure-session-status="locked_proctor"]');
  const pausedWords = (await pausedRow.innerText()).replace(/\s+/g, ' ');
  check(/Your teacher paused this test\. Your answers are saved\. You can go on when your teacher continues it\./.test(pausedWords) && !/Resume/.test(pausedWords), label('a paused test says when the student can go on, and does not offer Resume'), pausedWords);
  check(/This test is paused\. Your answers are saved\. Raise your hand/.test(await page.locator('article[data-secure-session-status="locked_integrity"]').innerText()), label('a test paused for leaving the window says to raise a hand'));
  await pausedRow.getByRole('button').click();
  await page.waitForSelector('[data-secure-start-rules]');
  const pausedStart = await bodyText(page);
  check(/Your timer is stopped: about \d+ minutes? (is|are) left\. It starts again when your teacher continues the test\./.test(pausedStart) && !/kept running|Resume test/.test(pausedStart), label('the start screen of a paused test says the timer is stopped'), pausedStart.slice(0, 500));
  await shot(page, device, 'list-02-paused-start');
  await layout(page, label('paused start'));
  await page.locator('[data-secure-start-rules] ~ button').click();
  check(await page.waitForSelector('[data-secure-pause="teacher"]', { timeout: 20000 }).then(() => true).catch(() => false), label('opened, it waits on the pause'));
  check(errors.length === 0, label('no console errors'), errors.slice(0, 3).join(' | '));
  await page.close();
};

for (const device of DEVICES) {
  const context = await browser.newContext({
    viewport: { width: device.width, height: device.height },
    isMobile: device.mobile,
    hasTouch: device.mobile,
    deviceScaleFactor: device.mobile ? 2 : 1,
  });
  await context.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(ORIGIN) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
    blockedRequests += 1;
    return route.abort();
  });
  const only = (process.env.SECURE_NAV_JOURNEYS || '').split(',').map((name) => name.trim()).filter(Boolean);
  const journeys = [practiceJourney, courseJourney, toolTriesJourney, supportsJourney, backtrackJourney, stepJourney, darkJourney, timeoutJourney, brokenItemJourney, toolThrowsJourney, toolGoneJourney, legacyJourney, dashboardJourney, offlineJourney]
    .filter((journey) => !only.length || only.includes(journey.name.replace(/Journey$/, '')));
  for (const journey of journeys) {
    try {
      // eslint-disable-next-line no-await-in-loop
      await journey(context, device);
    } catch (error) {
      check(false, `${device.id} ${journey.name} ran to the end`, String(error?.message || error).split('\n')[0]);
    }
  }
  await context.close();
}

await browser.close();
log(`blocked ${blockedRequests} non-local request(s) — no production contact`);
log(`${passes.length} passed, ${findings.length} failed. Screenshots: ${SHOTS}`);
if (findings.length) {
  findings.forEach((finding) => log('  -', finding));
  process.exit(1);
}
process.exit(0);
