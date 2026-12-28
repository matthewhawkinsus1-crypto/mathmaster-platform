// STAAR MODE IN THE REAL APP: A PRACTICE REVIEW SHOWN ON THE STAAR TEST SCREEN.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/staarModeJourneys.mjs
//
//   SHOTS=<dir>      where the screenshots go (default
//                    docs/screenshots/claude/staar-mode-shell-20261205)
//   DEVICES=chromebook,phone   THEMES=light,dark   (default: all of each)
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs.)
//
// The real App.jsx with `firebase/*` faked; today's lesson is staarLesson.js
// (`?questions=staar`): an ordinary Warm-Up and Classwork, and a Practice in
// STAAR mode with a typed answer, two typed equations, a graphed line, a graphed
// system and a system of inequalities. A student (910004, no support plan), at 1440×900 and
// 390×844, in the light and dark theme:
//
//   - the Practice opens on the STAAR screen: Items, progress, title and name,
//     Help, Pause; Back (faded on question 1), Next, Save and the eight tools;
//     the #216E8B number badge; the TestShell font at 17px;
//   - Next on an unanswered question warns; No stays, Yes goes on; a screen
//     reader hears "question 2 of 5" (the live regions are not made inert);
//   - an answer typed but not checked (Submit not pressed) is "Not checked
//     yet" in the Items strip, apart from a blank question's ▲;
//   - the question menu opens over the question, not behind its task card, and
//     all three of its lines can be pressed;
//   - Mark for Review puts a flag by the number and in the Items strip, where
//     an unanswered question has its ▲;
//   - a wrong answer is told it is wrong at once, with tries left and a Hint
//     (Practice keeps its rules), and a right one is told so; Last Saved shows;
//   - References, Calculator (floated, 604 wide), Notepad (kept per question),
//     Line Reader, Zoom In (×1.29) and Yellow on Blue work;
//   - the graphed line and the systems are drawn the STAAR way (400px, blue
//     border, magenta axes);
//   - after the last question, Next opens the review page; Submit Test asks
//     first, naming each answer not checked yet with a "Check it" button that
//     goes to that question and puts focus on its own Submit (which the
//     student presses: Submit Test never checks an answer, and spends no try),
//     and the unanswered ones;
//   - the Classwork, with no presentation, is the ordinary screen;
//   - a teacher's preview of the Practice keeps the Teacher review panel above
//     the test screen;
//   - no sideways scrolling, and no page errors.
//
// Exit code 1 on any finding.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../../..');
const SHOTS = process.env.SHOTS || path.join(repo, 'docs/screenshots/claude/staar-mode-shell-20261205');
mkdirSync(SHOTS, { recursive: true });
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
// `server=1`: the harness ingests a Submit as the server does, so "Last Saved" can be seen.
const AS = 'as=student&studentId=910004&questions=staar&server=1';
const DEVICES = [
  { name: 'chromebook', viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 },
  { name: 'phone', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
].filter((device) => !process.env.DEVICES || process.env.DEVICES.split(',').includes(device.name));
const THEMES = (process.env.THEMES || 'light,dark').split(',');

const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
const browser = await chromium.launch(launch);

const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures.push(`${label}${detail ? `: ${detail}` : ''}`);
  return Boolean(ok);
};

const SHELL = '[data-staar-shell]';
const tool = (id) => `${SHELL} [data-staar-tool="${id}"]`;
// The badge's number (its words for a screen reader say "Question 2").
const badge = (page) => page.locator(`${SHELL} .staar-badge`).textContent().then((text) => (text.match(/\d+$/) || [''])[0], () => '');
const noSidewaysScroll = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1
  && [...document.querySelectorAll('.staar-scroll, .staar-toolbar, .staar-topbar')].every((element) => element.scrollWidth <= element.clientWidth + 1));
const pressTool = async (page, id, phone) => {
  if (phone && !['back', 'next', 'save'].includes(id)) {
    await page.locator(tool('toolsMenu')).click();
    await page.locator(`${SHELL} .staar-tools-menu [data-staar-tool="${id}"]`).click();
  } else {
    await page.locator(tool(id)).click();
  }
};
// Polls until `read()` gives what `ok` accepts (or the time is up); returns the last value.
const eventually = async (read, ok, ms = 10_000) => {
  const until = Date.now() + ms;
  let value = await read();
  while (!ok(value) && Date.now() < until) {
    await new Promise((resolve) => { setTimeout(resolve, 200); });
    value = await read();
  }
  return value;
};
const shot = (page, name) => page.screenshot({ path: path.join(SHOTS, `${name}.png`) });

// The answer box of a typed question, typed into the way a student does.
const typeAnswer = async (page, text) => {
  const field = page.locator(`${SHELL} math-field`).first();
  await field.click();
  await page.keyboard.press('Control+A');
  await page.keyboard.press('Backspace');
  await page.keyboard.type(text);
};
// The answer box a screen reader calls `label`.
const typeInto = async (page, label, text) => {
  const field = page.locator(`${SHELL} math-field[aria-label="${label}"]`);
  await field.waitFor({ timeout: 60_000 });
  await field.click();
  await page.keyboard.press('Control+A');
  await page.keyboard.press('Backspace');
  await page.keyboard.type(text);
};
const pillState = (page, number) => page.locator(`${SHELL} .staar-items-strip [data-staar-item="${number}"]`).evaluate((node) => ({ answered: node.dataset.answered, unchecked: node.dataset.unchecked || '', label: node.getAttribute('aria-label') }));
// The Items strip's pill, opening the strip for it and leaving it as it was.
const readPill = async (page, number) => {
  const button = page.locator(`${SHELL} .staar-items-button`);
  const wasOpen = await button.getAttribute('aria-expanded') === 'true';
  if (!wasOpen) await button.click();
  const value = await pillState(page, number);
  if (!wasOpen) await button.click();
  return value;
};
// The question menu, opened: which of its three lines something else lies over
// (the task card, pinned under the header, took the clicks on a laptop).
const coveredInMenu = (page) => page.locator(`${SHELL} [data-staar-menu]`).evaluateAll((lines) => lines.filter((line) => {
  const box = line.getBoundingClientRect();
  return [[0.05, 0.2], [0.5, 0.5], [0.95, 0.8]].some(([x, y]) => !line.contains(document.elementFromPoint(box.left + box.width * x, box.top + box.height * y)));
}).map((line) => line.dataset.staarMenu));
const submitAnswer = async (page) => {
  await page.locator(`${SHELL} button:has-text("Submit")`).last().click();
};

for (const device of DEVICES) {
  for (const theme of THEMES) {
    const at = `${device.name}/${theme}`;
    const phone = device.name === 'phone';
    const { name: _name, ...options } = device;
    const context = await newSchoolContext(browser, { ...options, colorScheme: theme });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(String(error?.message || error)));
    await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?${AS}&reset=1`, { timeout: 180_000 });
    await page.waitForTimeout(2000);
    await page.goto(`${ORIGIN}/assignments/a-today/practice/1?${AS}`, { timeout: 180_000 });
    await page.locator(SHELL).waitFor({ timeout: 120_000 });
    await page.locator(`${SHELL} math-field`).first().waitFor({ timeout: 60_000 });
    await page.waitForTimeout(800);
    const tag = `${device.viewport.width}x${device.viewport.height}-${theme}`;

    check(await page.evaluate(() => document.documentElement.dataset.theme) === theme, `${at}: the App is in the ${theme} theme`);
    // The chrome.
    const look = await page.evaluate(() => {
      const shell = document.querySelector('[data-staar-shell]');
      const style = getComputedStyle(shell);
      const badgeStyle = getComputedStyle(shell.querySelector('.staar-badge'));
      const ring = shell.querySelector('[data-staar-tool="next"] .staar-tool-ring');
      return {
        font: style.fontFamily, size: style.fontSize, line: style.lineHeight,
        badgeBg: badgeStyle.backgroundColor, badgeSize: badgeStyle.fontSize,
        ring: ring ? [ring.getBoundingClientRect().width, getComputedStyle(ring).color] : null,
        top: shell.getBoundingClientRect().top,
      };
    });
    check(/^Verdana, Arial, Helvetica, sans-serif$/.test(look.font), `${at}: TestShell font stack`, look.font);
    check(look.size === '17px' && look.line === '23.8px', `${at}: 17px / 1.4`, `${look.size} ${look.line}`);
    check(look.badgeBg === 'rgb(33, 110, 139)' || theme === 'dark', `${at}: #216E8B badge`, look.badgeBg);
    check(look.badgeSize === '20.4px', `${at}: 20.4px badge number`, look.badgeSize);
    check(look.ring && Math.round(look.ring[0]) === 34 && look.ring[1] === 'rgb(0, 166, 81)', `${at}: 34px green-glyph circles`, JSON.stringify(look.ring));
    check(look.top === 0, `${at}: the test screen covers the page, the identity bar included`);
    check(await badge(page) === '1', `${at}: question 1`);
    check(await page.locator(tool('back')).isDisabled(), `${at}: Back is faded on question 1`);
    const toolIds = await page.locator(`${SHELL} .staar-toolbar [data-staar-tool]`).evaluateAll((nodes) => nodes.map((node) => node.dataset.staarTool));
    check(phone
      ? JSON.stringify(toolIds) === JSON.stringify(['back', 'next', 'save', 'toolsMenu'])
      : JSON.stringify(toolIds) === JSON.stringify(['back', 'next', 'save', 'references', 'calculator', 'notepad', 'graphDraw', 'lineReader', 'zoomOut', 'zoomIn', 'settings']), `${at}: the toolbar`, toolIds.join(','));
    // The question's own work bar keeps its Hint and Submit, and draws no second calculator or scratchpad.
    check(await page.locator(`${SHELL} .mathmaster-work-bar-tool[aria-label="Scratchpad"]`).count() === 0, `${at}: no second scratchpad in the work bar`);
    check(await noSidewaysScroll(page), `${at}: no sideways scrolling`);
    await shot(page, `01-question-${tag}`);

    // Next on an unanswered question warns; No stays; Yes goes on.
    await page.locator(tool('next')).click();
    const warning = page.locator(`${SHELL} [role="alertdialog"]`);
    check(await warning.isVisible(), `${at}: Next on an unanswered question warns`);
    check(/You have not answered one or more parts of a question\./.test(await warning.innerText()), `${at}: in the test's words`);
    if (!phone && theme === 'light') await shot(page, `02-not-answered-warning-${tag}`);
    await page.locator('[data-staar-warning="no"]').click();
    check(await badge(page) === '1' && !(await warning.isVisible()), `${at}: No stays on the question`);
    await page.locator(tool('next')).click();
    await page.locator('[data-staar-warning="yes"]').click();
    check(await eventually(() => badge(page), (value) => value === '2') === '2', `${at}: Yes goes to question 2`);
    // A screen reader is told where it went: the workspace's announcer (and the
    // app's other live regions) stay out of the `inert` behind the test screen.
    const heard = await eventually(() => page.evaluate(() => {
      const announcer = document.querySelector('[data-question-announcer]');
      return {
        text: announcer?.textContent || '',
        silenced: [...document.querySelectorAll('[data-question-announcer], [data-screen-announcement], [data-classroom-announcement]')].some((node) => node.closest('[inert]')),
      };
    }), (value) => /question 2 of 5/.test(value.text));
    check(/question 2 of 5/.test(heard.text) && !heard.silenced, `${at}: a screen reader hears "question 2 of 5"`, JSON.stringify(heard));

    // Both of question 2's equations typed, and Submit NOT pressed: a draft,
    // which counts for nothing until it is checked.
    // (The question shows one part at a time: Next part between them.)
    await typeInto(page, 'An equation for the cost of Pass A', 'y=2x+6');
    await page.locator(`${SHELL} button:has-text("Next part")`).first().click();
    await typeInto(page, 'An equation for the cost of Pass B', 'y=3x+2');
    await page.waitForTimeout(600);

    // Mark for Review: a flag by the number and in the Items strip.
    const menuButton = page.locator(`${SHELL} .staar-qmenu-button`);
    for (const [where, top] of [['at the top of the question', 0], ['with the question scrolled', 260]]) {
      await page.locator(`${SHELL} .staar-scroll`).evaluate((node, to) => { node.scrollTop = to; }, top);
      await menuButton.click();
      const covered = await coveredInMenu(page);
      check(!covered.length, `${at}: nothing lies over the question menu, ${where}`, covered.join(', '));
      await menuButton.click();
    }
    await page.locator(`${SHELL} .staar-scroll`).evaluate((node) => { node.scrollTop = 0; });
    await menuButton.click();
    if (!phone && theme === 'light') await shot(page, `03-question-menu-${tag}`);
    await page.locator('[data-staar-menu="mark"]').click();
    check(await page.locator(`${SHELL} .staar-qflag`).isVisible(), `${at}: marked for review shows a flag`);
    await page.locator(`${SHELL} .staar-items-button`).click();
    const pill2 = page.locator(`${SHELL} .staar-items-strip [data-staar-item="2"]`);
    check(await pill2.getAttribute('data-marked') === 'true', `${at}: the Items strip flags question 2`);
    check(await page.locator(`${SHELL} .staar-items-strip [data-staar-item="1"]`).getAttribute('data-answered') === 'false', `${at}: and marks question 1 unanswered (▲)`);
    const typed = await pillState(page, 2);
    check(typed.answered === 'false' && typed.unchecked === 'true' && /Question 2, not checked yet, marked for review/.test(typed.label), `${at}: question 2, typed but not checked, is "Not checked yet"`, JSON.stringify(typed));
    const blank = await pillState(page, 1);
    check(blank.unchecked === '' && /Question 1, not answered/.test(blank.label), `${at}: question 1, blank, stays "Not answered"`, JSON.stringify(blank));
    check(/Not checked yet/.test(await page.locator(`${SHELL} .staar-items-strip .staar-legend`).innerText()), `${at}: the legend says what the mark means`);
    await shot(page, `04-items-strip-${tag}`);
    await page.locator(`${SHELL} .staar-items-strip [data-staar-item="1"]`).click();
    check(await eventually(() => badge(page), (value) => value === '1') === '1', `${at}: an Items pill goes to its question`);
    await page.locator(`${SHELL} math-field`).first().waitFor();

    // Practice keeps its rules: a wrong answer is told so at once, with tries and a hint.
    await typeAnswer(page, '9');
    await submitAnswer(page);
    await page.waitForTimeout(1500);
    const afterMiss = await page.locator(`${SHELL} .staar-question`).innerText();
    check(/not correct|try again|Not quite|incorrect|tries? left/i.test(afterMiss), `${at}: a wrong answer is told at once, with tries left`, afterMiss.slice(0, 160).replace(/\s+/g, ' '));
    check(await page.locator(`${SHELL} [data-hint-control]`).count() > 0, `${at}: the Hint is still offered`);
    // "Last Saved" only once MathMaster has the answer, never while it is on
    // its way. While it is, the tab still shows the student's name; Save sends it.
    const early = await page.locator(`${SHELL} .staar-name-tab`).innerText();
    const earlyLine = await page.locator('[data-save-line]').innerText().catch(() => '');
    check(!(early.startsWith('Last Saved') && /sending it to MathMaster|not recorded yet/.test(earlyLine)), `${at}: never "Last Saved" while the answer is on its way`, `${early} | ${earlyLine}`);
    await page.locator(tool('save')).click();
    const tab = await eventually(() => page.locator(`${SHELL} .staar-name-tab`).innerText(), (value) => value.startsWith('Last Saved: '), 20_000);
    const recorded = await page.locator('[data-save-line]').innerText().catch(() => '');
    check(/^Last Saved: \d{1,2}:\d{2}/.test(tab) && !/sending it to MathMaster|not recorded yet/.test(recorded), `${at}: Last Saved once MathMaster has the answer`, `${tab} | ${recorded}`);
    await shot(page, `05-feedback-wrong-${tag}`);
    await typeAnswer(page, '11');
    await submitAnswer(page);
    await page.waitForTimeout(1500);
    const afterRight = await page.locator(`${SHELL} .staar-question`).innerText();
    check(/correct/i.test(afterRight) && !/not correct/i.test(afterRight.split('\n').slice(0, 3).join(' ')), `${at}: a right answer is told so`, afterRight.slice(0, 120).replace(/\s+/g, ' '));
    await page.locator(`${SHELL} .staar-items-button`).click();
    check(await page.locator(`${SHELL} .staar-items-strip [data-staar-item="1"]`).getAttribute('data-answered') === 'true', `${at}: question 1 is answered in the Items strip`);
    await page.locator(`${SHELL} .staar-items-button`).click();

    // Tools.
    await pressTool(page, 'references', phone);
    const sheet = page.locator(`${SHELL} [data-staar-floating]`);
    check(await sheet.isVisible(), `${at}: References opens`);
    const sections = await sheet.locator('[data-reference-sheet-section]').evaluateAll((nodes) => nodes.map((node) => node.dataset.referenceSheetSection));
    check(JSON.stringify(sections) === JSON.stringify(['factoring', 'exponents', 'linear', 'quadratic']), `${at}: the Algebra I sheet, in order`, sections.join(','));
    if (!phone) {
      const box = await sheet.boundingBox();
      check(Math.round(box.width) === 604 && Math.round(box.height) === 604, `${at}: a 604×604 panel`, `${box.width}×${box.height}`);
      const title = await sheet.locator('.staar-floating-title').boundingBox();
      await page.mouse.move(title.x + 60, title.y + 10);
      await page.mouse.down();
      await page.mouse.move(title.x - 300, title.y + 60, { steps: 4 });
      await page.mouse.up();
      const moved = await sheet.boundingBox();
      check(Math.abs(moved.x - (box.x - 360)) < 6, `${at}: it moves by its title bar`, `${box.x} → ${moved.x}`);
    }
    await shot(page, `06-references-${tag}`);
    await sheet.locator('.staar-floating-close').click();

    const calculatorEnabled = phone
      ? await (async () => { await page.locator(tool('toolsMenu')).click(); const enabled = !(await page.locator(`${SHELL} .staar-tools-menu [data-staar-tool="calculator"]`).isDisabled()); await page.locator(tool('toolsMenu')).click(); return enabled; })()
      : !(await page.locator(tool('calculator')).isDisabled());
    check(calculatorEnabled, `${at}: the question offers its calculator`);
    if (calculatorEnabled) {
      await pressTool(page, 'calculator', phone);
      // CHOOSE A CALCULATOR, as on the test: a small panel at the lower-left with a button for each.
      const chooser = page.locator('[data-staar-calculator-chooser]');
      const chosen = await chooser.waitFor({ timeout: 10_000 }).then(() => true, () => false);
      check(chosen, `${at}: Calculator opens "Choose a Calculator" first`);
      if (chosen) {
        check((await chooser.locator('h2').textContent()) === 'Choose a Calculator' && await chooser.locator('[data-staar-calculator-choice]').count() === 2, `${at}: with a button for each calculator`);
        const where = await chooser.boundingBox();
        if (!phone) check(where.x < 40 && where.y + where.height > 900 - 40, `${at}: at the lower-left`, `${where.x},${where.y}`);
        await shot(page, `07a-choose-a-calculator-${tag}`);
        if (!phone) {
          // Closed without choosing: focus is back on the button that opened it, not on nothing.
          await page.keyboard.press('Escape');
          await chooser.waitFor({ state: 'detached', timeout: 5_000 }).catch(() => {});
          check(await page.evaluate(() => document.activeElement?.getAttribute('data-staar-tool')) === 'calculator', `${at}: Escape closes the chooser and focus is back on Calculator`);
          await pressTool(page, 'calculator', phone);
          await chooser.waitFor({ timeout: 10_000 }).catch(() => {});
        }
        await chooser.locator('[data-staar-calculator-choice="graphing"]').click();
      }
      // (The keypad stands in while the graphing calculator's code loads.)
      const graphing = await page.locator('[data-graphing-calculator]').waitFor({ timeout: 60_000 }).then(() => true, () => false);
      check(graphing, `${at}: Graphing Calculator opens the graphing calculator`);
      await page.waitForTimeout(800);
      if (!phone && await page.locator('[data-graphing-calculator="floating"]').count()) {
        const panel = page.locator('[data-graphing-calculator="floating"]');
        const box = await panel.boundingBox();
        check(Math.round(box.width) === 604 && Math.round(box.height) === 604, `${at}: the graphing calculator floats at 604×604`, `${box.width}×${box.height}`);
        check(box.x <= 20 && Math.abs(box.y + box.height - (900 - 16)) <= 2, `${at}: at the lower-left, over the question`, `${box.x},${box.y}`);
        const title = await page.locator('[data-graphing-calculator="floating"] > header h2').boundingBox();
        await page.mouse.move(title.x + 40, title.y + 8);
        await page.mouse.down();
        await page.mouse.move(title.x + 240, title.y - 32, { steps: 4 });
        await page.mouse.up();
        const moved = await panel.boundingBox();
        check(Math.abs(moved.x - (box.x + 200)) < 6 && Math.abs(moved.y - (box.y - 40)) < 6, `${at}: and moves by its title bar`, `${box.x},${box.y} → ${moved.x},${moved.y}`);
        // The header's way back to the chooser, then the keypad calculator.
        await panel.locator('[data-graphing-switch]').click();
        const back = await chooser.waitFor({ timeout: 5_000 }).then(() => true, () => false);
        check(back && await page.locator('[data-graphing-calculator]').count() === 0, `${at}: Choose a different calculator goes back to the chooser`);
        if (back) {
          await chooser.locator('[data-staar-calculator-choice="keypad"]').click();
          const keypad = await page.locator('[data-calculator-expression]').waitFor({ timeout: 10_000 }).then(() => true, () => false);
          check(keypad && await page.locator('[data-graphing-calculator]').count() === 0, `${at}: Keypad Calculator opens the keypad calculator`);
          await pressTool(page, 'calculator', phone);
          await page.waitForTimeout(300);
          await pressTool(page, 'calculator', phone);
          await chooser.locator('[data-staar-calculator-choice="graphing"]').click();
          await page.locator('[data-graphing-calculator]').waitFor({ timeout: 10_000 }).catch(() => {});
        }
      }
      await shot(page, `07-calculator-${tag}`);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }

    await pressTool(page, 'notepad', phone);
    await page.locator(`${SHELL} .staar-notepad-area`).fill('4w - 12 = 2w + 10');
    if (!phone && theme === 'light') await shot(page, `08-notepad-${tag}`);
    await page.locator('[data-staar-notepad="save"]').click();
    await pressTool(page, 'notepad', phone);
    check(await page.locator(`${SHELL} .staar-notepad-area`).inputValue() === '4w - 12 = 2w + 10', `${at}: the note is kept for the question`);
    check(await page.locator(`${SHELL} .staar-notepad-area`).getAttribute('maxlength') === '10000', `${at}: 10,000 characters`);
    await page.keyboard.press('Escape');

    await pressTool(page, 'lineReader', phone);
    check(await page.locator(`${SHELL} [data-staar-line-reader]`).isVisible(), `${at}: the Line Reader shows its band`);
    if (!phone) await page.mouse.move(700, 470);
    await shot(page, `09-line-reader-${tag}`);
    await pressTool(page, 'lineReader', phone);

    await pressTool(page, 'zoomIn', phone);
    const zoomed = await page.locator(`${SHELL} .staar-column`).evaluate((node) => getComputedStyle(node).fontSize);
    check(Math.abs(Number.parseFloat(zoomed) - 17 * 1.29) < 0.05, `${at}: Zoom In is ×1.29 (17px → 21.93px)`, zoomed);
    await shot(page, `10-zoom-in-${tag}`);
    await pressTool(page, 'zoomOut', phone);

    await pressTool(page, 'settings', phone);
    await page.locator(`${SHELL} input[value="yellowOnBlue"]`).check();
    await page.keyboard.press('Escape');
    const scheme = await page.locator(`${SHELL} .staar-scroll`).evaluate((node) => [getComputedStyle(node).backgroundColor, getComputedStyle(node).color]);
    check(scheme[0] === 'rgb(0, 0, 128)' && scheme[1] === 'rgb(255, 255, 0)', `${at}: Yellow on Blue`, scheme.join(' / '));
    if (theme === 'light') await shot(page, `11-yellow-on-blue-${tag}`);
    // The scheme reaches the graphing calculator too, which is drawn outside the screen's own element.
    if (calculatorEnabled) {
      await pressTool(page, 'calculator', phone);
      await page.locator('[data-staar-calculator-choice="graphing"]').click();
      const panel = page.locator('[data-graphing-calculator]');
      await panel.waitFor({ timeout: 20_000 }).catch(() => {});
      const look = await panel.locator('.gc-work').evaluate((node) => [getComputedStyle(node).backgroundColor, getComputedStyle(node).color]).catch(() => []);
      check(look[0] === 'rgb(0, 0, 128)' && look[1] === 'rgb(255, 255, 0)', `${at}: Yellow on Blue on the graphing calculator`, look.join(' / '));
      if (theme === 'light') await shot(page, `11a-yellow-on-blue-calculator-${tag}`);
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
    }
    await pressTool(page, 'settings', phone);
    await page.locator(`${SHELL} input[value="whiteOnBlack"]`).check();
    await page.keyboard.press('Escape');
    if (theme === 'light' && !phone) await shot(page, `12-white-on-black-${tag}`);
    await pressTool(page, 'settings', phone);
    await page.locator(`${SHELL} input[value="default"]`).check();
    await page.keyboard.press('Escape');

    // The graphs, the STAAR way.
    for (const [number, name] of [[3, 'graph-line'], [4, 'graph-system'], [5, 'inequalities']]) {
      await page.locator(`${SHELL} .staar-items-button`).click();
      await page.locator(`${SHELL} .staar-items-strip [data-staar-item="${number}"]`).click();
      // The question before it has a plane too: this question's is looked for once this question is on screen.
      await page.locator(`${SHELL} .staar-badge`).filter({ hasText: new RegExp(`${number}$`) }).waitFor({ timeout: 60_000 });
      const plane = page.locator(`${SHELL} svg[data-mm-plane]`).first();
      await plane.waitFor({ timeout: 60_000 }).catch(() => {});
      await page.waitForTimeout(700);
      if (await plane.count()) {
        const drawn = await plane.evaluate((svg) => ({
          border: getComputedStyle(svg).borderTopColor,
          width: svg.getBoundingClientRect().width,
          axis: getComputedStyle(svg.querySelector('[data-mm-plane-part="axis"]')).stroke,
        }));
        check(drawn.border === 'rgb(0, 0, 255)', `${at}: question ${number}'s grid has the blue border`, drawn.border);
        check(drawn.width <= 401, `${at}: question ${number}'s grid is at most 400px`, String(drawn.width));
        check(drawn.axis === 'rgb(228, 22, 116)', `${at}: magenta axes`, drawn.axis);
        await plane.scrollIntoViewIfNeeded();
      } else {
        check(false, `${at}: question ${number} draws a plane`);
      }
      if (number === 3) {
        // Two points on the line, placed the way a student does.
        const box = await plane.boundingBox();
        if (box) {
          await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.4);
          await page.mouse.click(box.x + box.width * 0.65, box.y + box.height / 2);
          await page.waitForTimeout(400);
          const point = await page.locator(`${SHELL} [data-mm-plane-part="point"], ${SHELL} [data-mm-plane-part="held"]`).first().evaluate((node) => getComputedStyle(node).fill).catch(() => '');
          check(point === 'rgb(30, 98, 100)', `${at}: #1E6264 points`, point);
        }
      }
      await shot(page, `13-${name}-${tag}`);
    }

    // After the last question, Next opens the review page.
    await page.locator(tool('next')).click();
    if (await page.locator('[data-staar-warning="yes"]').count()) await page.locator('[data-staar-warning="yes"]').click();
    const review = page.locator(`${SHELL} .staar-review`);
    check(await review.isVisible(), `${at}: Next after the last question opens the review page`);
    check(/Congratulations, you reached the end of the test!/.test(await review.innerText()), `${at}: in the test's words`);
    const pills = await review.locator('[data-staar-item]').evaluateAll((nodes) => nodes.map((node) => `${node.dataset.staarItem}:${node.dataset.answered}${node.dataset.unchecked ? ':unchecked' : ''}${node.dataset.marked ? ':flag' : ''}`));
    check(pills.length === 5 && pills[0] === '1:true' && pills[1] === '2:false:unchecked:flag', `${at}: every question as a pill with its marks`, pills.join(' '));
    check(/Not checked yet: question[s]? [\d, ]*2/.test(await review.locator('[data-staar-review-unchecked]').innerText().catch(() => '')), `${at}: the review page names the answers not checked yet`);
    await shot(page, `14-review-page-${tag}`);
    await review.locator('[data-staar-submit]').click();
    const confirm = page.locator(`${SHELL} [role="dialog"]:has-text("Submit Test")`);
    const confirmText = await confirm.innerText().catch(() => '');
    check(/You have not answered \d questions? \(/.test(confirmText), `${at}: Submit first says what is unanswered`);
    check(/Question 2: not checked yet/.test(confirmText) && await confirm.locator('[data-staar-check-item="2"]').isVisible(), `${at}: and names question 2, not checked yet, with "Check it"`, confirmText.slice(0, 200).replace(/\s+/g, ' '));
    if (theme === 'light') await shot(page, `15-submit-confirm-${tag}`);
    // Check it: back to question 2, focus on its own Submit; nothing is checked for the student.
    await confirm.locator('[data-staar-check-item="2"]').click();
    const focused = await eventually(() => page.evaluate(() => ({
      badge: (document.querySelector('[data-staar-shell] .staar-badge')?.textContent.match(/\d+$/) || [''])[0],
      submit: Boolean(document.activeElement?.closest?.('.mathmaster-bar-submit')),
      label: document.activeElement?.getAttribute('aria-label') || document.activeElement?.textContent || '',
    })), (value) => value.badge === '2' && value.submit);
    check(focused.badge === '2' && focused.submit, `${at}: "Check it" opens question 2 with focus on its Submit`, JSON.stringify(focused));
    if (theme === 'light') await shot(page, `15b-check-it-focus-${tag}`);
    const stillDraft = await readPill(page, 2);
    check(stillDraft.answered === 'false' && stillDraft.unchecked === 'true', `${at}: and does not check it (no try spent)`, JSON.stringify(stillDraft));
    // The student presses it: now it counts, and is no longer "Not checked yet".
    await page.locator(`${SHELL} .mathmaster-bar-submit`).click();
    const checked = await eventually(() => readPill(page, 2), (value) => value.answered === 'true' && value.unchecked === '', 15_000);
    check(checked.answered === 'true' && checked.unchecked === '', `${at}: once the student checks it, question 2 is answered`, JSON.stringify(checked));

    check(await noSidewaysScroll(page), `${at}: still no sideways scrolling`);

    // A section without the option is the ordinary screen.
    await page.goto(`${ORIGIN}/assignments/a-today/classwork/1?${AS}`, { timeout: 180_000 });
    await page.locator('.mathmaster-question-stage').waitFor({ timeout: 60_000 });
    await page.waitForTimeout(800);
    check(await page.locator(SHELL).count() === 0, `${at}: the Classwork is the ordinary screen`);
    check(await page.locator('.mathmaster-assignment-unified-nav').count() === 1, `${at}: with its ordinary navigation`);
    if (theme === 'light') await shot(page, `16-ordinary-classwork-${tag}`);

    check(!errors.length, `${at}: no page errors`, errors.slice(0, 3).join(' | '));
    await context.close();
  }
}

// A teacher's preview of the STAAR Practice: the Teacher review panel (flag or
// fix a question) is above the test screen, where the teacher can press it.
if (DEVICES.some((device) => device.name === 'chromebook')) {
  const context = await newSchoolContext(browser, { viewport: { width: 1440, height: 900 }, colorScheme: 'light' });
  const page = await context.newPage();
  const TEACHER = 'questions=staar&server=1';
  await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?${TEACHER}&reset=1`, { timeout: 180_000 });
  await page.waitForTimeout(2000);
  await page.goto(`${ORIGIN}/teacher/preview/a-today?${TEACHER}`, { timeout: 180_000 });
  const picker = page.locator('select:has(option:text-is("Practice Q1"))').first();
  await picker.waitFor({ timeout: 120_000 });
  await picker.selectOption({ label: 'Practice Q1' });
  await page.locator(SHELL).waitFor({ timeout: 120_000 });
  await page.waitForTimeout(1500);
  const onTop = await page.evaluate(() => {
    // Found by what it says, not by an attribute: the panel portalled to the page.
    const panel = [...document.querySelectorAll('body > div')].find((node) => getComputedStyle(node).position === 'fixed' && /Teacher review/.test(node.textContent));
    const box = panel?.getBoundingClientRect();
    if (!box || !box.width) return { found: false };
    const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
    return { found: true, onTop: panel.contains(hit), hit: hit?.className?.toString?.() || hit?.tagName };
  });
  check(onTop.found && onTop.onTop, 'teacher preview: the Teacher review panel is above the STAAR screen', JSON.stringify(onTop));
  await shot(page, '17-teacher-preview-review-panel-1440x900-light');
  await context.close();
}

await browser.close();
if (failures.length) {
  console.log(`\n${failures.length} finding(s):\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
console.log('\nSTAAR mode journeys: every check passed.');
