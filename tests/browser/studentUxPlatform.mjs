// THE STUDENT UX PLATFORM PASS, DONE AS A STUDENT DOES IT.
//
//   npx vite --host 127.0.0.1 --port 5199 --strictPort &
//   AUDIT_ORIGIN=http://127.0.0.1:5199 node tests/browser/studentUxPlatform.mjs [journey ...]
//   (PLAYWRIGHT_MODULE=<playwright/index.mjs> and CHROMIUM_PATH=<chrome> when the
//    defaults are not installed; ARTIFACTS_DIR overrides the screenshot folder.)
//
// studentUxPlatformMain.jsx compiles one assignment through the teacher import
// chain and mounts it in App.jsx's assignment-screen / shell / stage wrappers:
// the PR #397 warm-ups, board and DOL board, Step Algebra, Graphing 2, Linear
// Table Workbench, a three-part answer, a table-card sort, one ordinary answer
// and a submit-only DOL answer. Every journey drives rendered controls only —
// clicks, taps, keys — and reads back the saved draft solely to prove what a
// reload restores.
//
//   open-laptop   1366×768: what has focus and where the page sits when each
//                 question opens; chrome language; the bar's measured height.
//   open-ipad     820×1180 touch: nothing opens a keyboard on arrival.
//   rapid-switch  click one math field and type AT ONCE, slowed 4× like a busy
//                 Chromebook: Backspace, digits and a fraction land in the
//                 field that was clicked, and the finished one is untouched.
//   enter         Enter walks the blanks and never spends an attempt by
//                 surprise; one-box questions still submit on Enter; a DOL
//                 asks for a second, deliberate Enter; the board checks the
//                 card, never the board; a box beside a choice is one part of
//                 two, so Enter brings Submit into focus there.
//   phone         390×844 touch: one-row bar with Submit; −2/3 typed with the
//                 keypad's fraction key into a box that stays above the keys;
//                 one math keypad at a time; group names; no sideways scroll.
//   keypad-done   390×844 and 844×390 touch: a tap on the number keypad's
//                 Done closes it and leaves focus on the page, as it always
//                 has: no ring, no keypad back, no keyboard handed, and the box
//                 opens it again on the next tap. Done from the keyboard is the
//                 keyboard sweep's (keyboardSweep.mjs, keypadDoneProbe).
//   graphs        lines clipped to the plot; the directions shown once; the
//                 board's platform Undo; enlarge and drag.
//   sort          the table-card sort done correctly on a phone, then checked.
//   persistence   typed, plotted and sorted work survives a reload, and every
//                 stored record passes the real draft sanitizer.
//   wide          1920×1080 (a Chromebook zoomed out): multi-column tools use
//                 the width; ordinary questions do not.
//   identity      the signed-in identity bar at 344, 390 and 479px (one line,
//                 ~38px, pinned, every name kept) and on iPad and Chromebook;
//                 its star drawn, not typed (PQ-021, PQ-030).
//   opener        "⤢ Open Work View" covers no text or control of a
//                 multi-part answer or Step Algebra, phone to Chromebook
//                 (PQ-025); and on a 344, a 390 and a 320px phone, and a 390px
//                 phone at 200% text (where the button is most of the row and
//                 takes one of its own), none of any legacy question type
//                 (?legacy=1), nor of the card that says a question "could not
//                 be displayed" (PH01).
//   staged        a composed question in phone Work View: the header is the
//                 task (PQ-026), all seven table rows typed on the number
//                 keypad stay on screen above the keys (PQ-037); then the
//                 phone turns on its side and the step gets the height
//                 (PQ-020), and turns back with the work intact.
//   sticky-reveal 1366×768: Enter walks to a blank below a tall task card and
//                 the blank lands below the card, not under it (PQ-031).
//   keypad-short  390×664 and 375×667: typing in a staged Work View with the
//                 number keypad up folds the chrome so the step keeps ≥140px
//                 and the box being typed into is wholly on screen; Done
//                 unfolds it; at 390×844 the chrome does not fold; and on a
//                 768×1024 tablet the row of actions sits above the keys.
//   keypad-slow   the same typing with the processor slowed 20×, at 390×664 and
//                 375×667: the box ends above the keys, though the step's room
//                 changes after the keypad opened (then once more at full
//                 speed, from under the keys); at 768×1024 and 844×390 the
//                 box is moved once and no more.
//   rail          where Graphing 2's seven Work View actions sit (PH08, PH11):
//                 on a phone on its side, all on screen at 844×390, 740×360
//                 and 667×375, and with two more the rail scrolls and shows a
//                 soft edge; on a tablet held upright (744×1133 to 1024×1366)
//                 a row under the work, which has the whole width; on a tablet
//                 on its side and a Chromebook the rail beside it.
//
// Exit code 1 on any finding. Screenshots: tests/browser/artifacts/studentUxPlatform/.

import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { readOpenerCover } from './support/openerCover.mjs';

const ORIGIN = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5199';
const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, '../..');
const ARTIFACTS = process.env.ARTIFACTS_DIR || path.join(ROOT, 'tests/browser/artifacts/studentUxPlatform');
const { chromium } = await import('./guardedBrowser.mjs');
const { sanitizeWorkspaceDraftValue } = await import(path.join(ROOT, 'functions/shared/workspaceDraftSchema.mjs'));

const LAPTOP = { viewport: { width: 1366, height: 768 } };
const IPAD = { viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true };
const PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
// A PHONE HELD UPRIGHT HAS NO "OPEN WORK VIEW" (2026-12-02): the button is
// withdrawn at 600px and narrower (EnlargeableFigure hideOpenerOnPhone), and
// the tool is worked in the page. Work View is still reached on a phone by
// turning it on its side, and an open Work View stays open when the phone is
// turned back upright. So a journey about Work View on an upright phone opens
// it the way a student still can: on its side, then upright.
const PHONE_WIDTH_MAX = 600;
const openWorkViewAsHeld = async (page, width, height) => {
  const upright = width <= PHONE_WIDTH_MAX;
  if (upright) {
    await page.setViewportSize({ width: Math.max(height, PHONE_WIDTH_MAX + 40), height: width });
    await settle(page, 900);
  }
  await page.locator('.mathmaster-work-view-host[data-open="false"] > .mathmaster-work-view-body > .mathmaster-work-view-surface > button', { hasText: /Enlarge|Open Work View/ }).first().tap();
  await page.waitForSelector('.mathmaster-work-view-host[data-open="true"]');
  await settle(page, 700);
  if (upright) {
    await page.setViewportSize({ width, height });
    await settle(page, 900);
  }
};
const WIDE = { viewport: { width: 1920, height: 1080 } };

const findings = [];
const notes = [];
let journeyName = '';
const check = (value, message) => {
  if (!value) findings.push(`[${journeyName}] ${message}`);
  return Boolean(value);
};
const note = (message) => notes.push(`[${journeyName}] ${message}`);
const settle = (page, ms = 350) => page.waitForTimeout(ms);

// ------------------------------------------------------------------ helpers
const open = async (page, id, run = `${journeyName}-${Date.now()}`) => {
  await page.goto(`${ORIGIN}/tests/browser/studentUxPlatform.html?q=${id}&run=${run}`, { timeout: 120000 });
  await page.waitForFunction((qid) => window.__ux && document.querySelector(`[data-question-id="${qid}"]`), id, { timeout: 120000 });
  await settle(page, 2500);
};
const go = async (page, id) => {
  await page.evaluate((qid) => window.__ux.go(qid), id);
  await page.waitForFunction((qid) => document.querySelector(`[data-question-id="${qid}"]`), id, { timeout: 60000 });
  await settle(page, 2500);
};
const shot = async (page, name) => {
  mkdirSync(ARTIFACTS, { recursive: true });
  await page.screenshot({ path: path.join(ARTIFACTS, `${name}.png`) });
};
const deepActive = (page) => page.evaluate(() => {
  let active = document.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  const host = active?.getRootNode?.()?.host;
  const owner = host || active;
  return owner ? { tag: owner.tagName.toLowerCase(), label: owner.getAttribute?.('aria-label') || owner.textContent?.trim().slice(0, 30) || '' } : null;
});
const mathValues = (page) => page.evaluate(() => [...document.querySelectorAll('.mathmaster-question-engine math-field:not([data-calculator-expression])')].map((field) => field.value));
const grades = (page) => page.evaluate(() => window.__ux.grades());
// Waits until the clicked field REALLY has focus, like a person watching the
// caret, except in rapid-switch, which deliberately does not.
const focusField = async (field) => {
  await field.scrollIntoViewIfNeeded();
  await field.click();
  await field.evaluate((element) => new Promise((resolve) => {
    const started = performance.now();
    const tick = () => (document.activeElement === element || performance.now() - started > 3000 ? resolve() : requestAnimationFrame(tick));
    tick();
  }));
};
const typeInto = async (page, field, text) => {
  await focusField(field);
  await page.keyboard.type(text, { delay: 30 });
  await settle(page, 200);
};

// ------------------------------------------------------------------ journeys
const JOURNEYS = {
  async 'open-laptop'(browser) {
    const page = await (await browser.newContext(LAPTOP)).newPage();
    await open(page, 'lmr-wu-1');
    const ids = await page.evaluate(() => window.__ux.ids());
    const ONE_BOX = new Set(['ux-simple', 'ux-dol-simple', 'ux-multi']);
    for (const id of ids) {
      await go(page, id);
      await page.evaluate(() => window.scrollTo(0, 0));
      await go(page, id);
      const active = await deepActive(page);
      const scrollY = await page.evaluate(() => Math.round(window.scrollY));
      if (ONE_BOX.has(id)) check(active?.tag === 'math-field', `${id}: a question with its own answer box opens ready to type on a laptop (focus: ${JSON.stringify(active)})`);
      else check(!active || ['body', 'html'].includes(active.tag), `${id}: opened with focus on ${JSON.stringify(active)} — a multi-part workspace has no "the" box`);
      check(scrollY === 0, `${id}: the page jumped to ${scrollY}px on open, past the prompt`);
      // On the page, or in the question's Notes where it has them (a tool's steps are notes too).
      let chrome = await page.evaluate(() => document.querySelector('.mathmaster-question-alignment')?.innerText || '');
      const notes = page.locator('button[data-notes-control]').first();
      if (!chrome && await notes.isVisible().catch(() => false)) {
        await notes.click();
        await page.locator('[data-notes-sheet]').waitFor({ timeout: 10000 });
        chrome = await page.evaluate(() => document.querySelector('[data-notes-about] .mathmaster-question-alignment')?.innerText || '');
        await page.locator('[data-notes-done]').click();
        await page.locator('[data-notes-sheet]').waitFor({ state: 'detached', timeout: 10000 });
        await page.evaluate(() => { document.activeElement?.blur?.(); window.scrollTo(0, 0); });
      }
      check(!/TEKS|CCMR/.test(chrome) && /Learning goal/.test(chrome), `${id}: student chrome reads "${chrome.replace(/\s+/g, ' ')}"`);
      const bar = await page.evaluate(() => {
        const element = document.querySelector('.mathmaster-desktop-action-bar');
        const style = getComputedStyle(document.documentElement);
        return element ? { height: element.getBoundingClientRect().height, published: parseFloat(style.getPropertyValue('--mm-action-bar-height')), padding: parseFloat(style.scrollPaddingBottom) } : null;
      });
      if (bar) {
        check(Math.abs(bar.published - bar.height) < 1.5, `${id}: the bar publishes ${bar.published}px for a ${bar.height}px bar`);
        check(bar.padding >= bar.height + 12, `${id}: scroll padding ${bar.padding}px does not clear a ${bar.height}px bar`);
      }
    }
    await go(page, 'lmr-dol-1');
    await shot(page, 'laptop-dol-board-open');
    note('every question opened at the top; one-box questions focused; multi-part workspaces did not');
  },

  async 'open-ipad'(browser) {
    const page = await (await browser.newContext(IPAD)).newPage();
    await open(page, 'lmr-cw-2');
    const ids = await page.evaluate(() => window.__ux.ids());
    for (const id of ids) {
      await go(page, id);
      const active = await deepActive(page);
      check(!active || ['body', 'html'].includes(active.tag), `${id}: a touch device opened with focus on ${JSON.stringify(active)} (keyboard/keypad before reading)`);
      const keypads = await page.evaluate(() => document.querySelectorAll('.mathmaster-math-input-tools, .mathmaster-mobile-numeric-keypad').length);
      check(keypads === 0, `${id}: ${keypads} keypad(s) open on arrival`);
    }
    await go(page, 'lmr-cw-2');
    await shot(page, 'ipad-board-open');
  },

  async 'rapid-switch'(browser) {
    const context = await browser.newContext(LAPTOP);
    const page = await context.newPage();
    await open(page, 'ux-multi');
    const fields = page.locator('.mathmaster-question-engine math-field');
    await typeInto(page, fields.nth(0), '5');
    const cdp = await context.newCDPSession(page);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    // No waiting for focus: click and type at once, as a quick student does.
    const clickAndType = async (index, keys) => {
      const box = await fields.nth(index).boundingBox();
      await page.mouse.click(box.x + 24, box.y + box.height / 2);
      for (const key of keys) await page.keyboard.press(key);
    };
    await clickAndType(1, ['Backspace', '4']);
    await clickAndType(2, ['3', '/', '4']);
    await clickAndType(0, ['End']);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    await settle(page, 800);
    const values = await mathValues(page);
    check(values[0] === '5', `the finished slope was edited by keys meant for other boxes: ${JSON.stringify(values)}`);
    check(values[1] === '4', `the y-intercept did not get its own typing: ${JSON.stringify(values)}`);
    check(/\\frac\{?3\}?\{?4\}?/.test(values[2] || ''), `a fraction typed straight after the click went elsewhere: ${JSON.stringify(values)}`);
    note(`values after rapid switching at 4× CPU throttle: ${JSON.stringify(values)}`);
  },

  async enter(browser) {
    const page = await (await browser.newContext(LAPTOP)).newPage();
    // A three-part answer: Enter walks the blanks, then asks before submitting.
    await open(page, 'ux-multi');
    const fields = page.locator('.mathmaster-question-engine math-field');
    await typeInto(page, fields.nth(0), '-2/3');
    await page.keyboard.press('Enter');
    await settle(page);
    check((await deepActive(page))?.label === 'y-intercept', `Enter in a filled box should move to the next blank (focus: ${JSON.stringify(await deepActive(page))})`);
    await page.keyboard.type('4');
    await page.keyboard.press('Enter');
    await settle(page);
    await page.keyboard.type('6');
    await page.keyboard.press('Enter');
    await settle(page);
    check((await grades(page)).length === 0, 'Enter in the last box of a multi-part question submitted it');
    const focused = await deepActive(page);
    check(focused?.tag === 'button' && /Submit/.test(focused.label), `Enter in the last box should bring Submit into focus (focus: ${JSON.stringify(focused)})`);
    await shot(page, 'laptop-enter-focuses-submit');
    await page.keyboard.press('Enter');
    await settle(page, 800);
    check((await grades(page)).length === 1, 'a second, deliberate Enter on Submit did not submit');

    // One box: the single-answer convention is kept.
    await go(page, 'ux-simple');
    await typeInto(page, page.locator('.mathmaster-question-engine math-field').first(), '2');
    await page.keyboard.press('Enter');
    await settle(page, 800);
    check((await grades(page)).some((grade) => grade.questionId === 'ux-simple'), 'Enter in a one-box question no longer submits it');

    // DOL: never on a reflexive Enter.
    await go(page, 'ux-dol-simple');
    await typeInto(page, page.locator('.mathmaster-question-engine math-field').first(), '-3');
    await page.keyboard.press('Enter');
    await settle(page, 500);
    check(!(await grades(page)).some((grade) => grade.questionId === 'ux-dol-simple'), 'Enter submitted a one-try DOL answer without a second press');
    await page.keyboard.press('Enter');
    await settle(page, 800);
    check((await grades(page)).some((grade) => grade.questionId === 'ux-dol-simple'), 'the second Enter on the focused Submit did not submit the DOL answer');

    // The board: Enter checks the card, never the board.
    await go(page, 'lmr-cw-2');
    const before = (await grades(page)).length;
    const slope = page.locator('[data-lmr-card="slope"] math-field').first();
    await typeInto(page, slope, '-2');
    await page.keyboard.press('Enter');
    await settle(page, 600);
    check((await grades(page)).length === before, 'Enter in a board card submitted the board');
    const verdict = await page.locator('[data-lmr-card="slope"]').innerText();
    check(/correct|Correct|✓/.test(verdict), `Enter did not check the slope card: "${verdict.slice(0, 120)}"`);

    // A registry tool: Enter in the first of several boxes never submits.
    await go(page, 'ux-ltw');
    const m = page.locator('input[aria-label="Slope m"]');
    await m.scrollIntoViewIfNeeded();
    await m.fill('-2/3');
    await m.press('Enter');
    await settle(page);
    check((await grades(page)).every((grade) => grade.questionId !== 'ux-ltw'), 'Enter in the table workbench slope box submitted the tool');
    check((await deepActive(page))?.label === 'y-intercept b', `Enter in the slope box should move to the y-intercept box (focus: ${JSON.stringify(await deepActive(page))})`);

    // A multi-answer question with a choice part and one box: the choice is a part
    // of the answer too, so Enter in the box brings Submit into focus, as two boxes
    // do; it used to submit the question (one box counted). The keyboard sweep's
    // page mounts it through QuestionEngine and records each grade.
    const mixedPage = await (await browser.newContext(LAPTOP)).newPage();
    const spec = {
      prompt: 'Answer both parts.',
      graph: null,
      answerFields: [
        { id: 'kind', label: 'Discrete or continuous?', type: 'choice', options: ['discrete', 'continuous'], answer: 'continuous' },
        { id: 'slope', label: 'Slope', answer: '3' },
      ],
    };
    await mixedPage.goto(`${ORIGIN}/tests/browser/keyboardSweep.html?tool=multiAnswer&variant=ux-mixed&spec=${encodeURIComponent(JSON.stringify(spec))}`, { timeout: 120000 });
    await mixedPage.waitForSelector('.mathmaster-question-engine [role="radiogroup"]', { timeout: 120000 });
    await settle(mixedPage, 1200);
    const graded = () => mixedPage.evaluate(() => window.__KB_GRADES__.filter((grade) => grade.kind === 'grade').length);
    await mixedPage.locator('[role="radiogroup"] button').nth(1).click();
    await typeInto(mixedPage, mixedPage.locator('.mathmaster-question-engine math-field').first(), '3');
    await mixedPage.keyboard.press('Enter');
    await settle(mixedPage, 800);
    check((await graded()) === 0, 'Enter in the box beside a choice submitted the question');
    const onSubmit = await deepActive(mixedPage);
    check(onSubmit?.tag === 'button' && /Submit/.test(onSubmit.label), `Enter beside a choice should bring Submit into focus (focus: ${JSON.stringify(onSubmit)})`);
    await mixedPage.keyboard.press('Enter');
    await settle(mixedPage, 800);
    check((await graded()) === 1, 'a second, deliberate Enter on Submit did not submit the question with a choice');
    await mixedPage.context().close();
  },

  async phone(browser) {
    const page = await (await browser.newContext(PHONE)).newPage();
    await open(page, 'ux-multi');
    const bar = await page.locator('.portrait-action-bar').boundingBox();
    check(bar && bar.height <= 64, `the phone bar with Submit is ${bar?.height}px — two rows over the work`);
    const names = await page.locator('.portrait-action-bar button').evaluateAll((buttons) => buttons.map((button) => button.getAttribute('aria-label') || button.innerText.trim()));
    check(names.some((name) => /Undo/.test(name)) && names.some((name) => /Scratchpad/.test(name)), `icon-only tools must keep their names: ${JSON.stringify(names)}`);
    check(await page.evaluate(() => document.querySelectorAll('.mathmaster-math-input-tools').length) === 0, 'a math keypad was open before any field was touched');
    const fields = page.locator('.mathmaster-question-engine math-field');
    await fields.nth(0).tap();
    await settle(page, 500);
    const afterFirst = await page.evaluate(() => document.querySelectorAll('.mathmaster-math-input-tools').length);
    await fields.nth(1).tap();
    await settle(page, 500);
    const afterSecond = await page.evaluate(() => document.querySelectorAll('.mathmaster-math-input-tools').length);
    check(afterFirst === 1 && afterSecond === 1, `one keypad at a time expected, got ${afterFirst} then ${afterSecond}`);
    await shot(page, 'phone-multi-one-keypad');

    // −2/3 on the number keypad, into a box that stays above the keys.
    await go(page, 'ux-ltw');
    const slope = page.locator('input[aria-label="Slope m"]');
    await slope.scrollIntoViewIfNeeded();
    await slope.tap();
    await page.waitForSelector('.mathmaster-mobile-numeric-keypad', { timeout: 10000 });
    const key = (label) => page.locator('.mathmaster-mobile-numeric-keypad button', { hasText: new RegExp(`^${label}$`) }).first();
    await key('±').tap();
    await key('2').tap();
    await page.locator('.mathmaster-keypad-fraction').tap();
    await key('3').tap();
    await settle(page, 400);
    check(await slope.inputValue() === '-2/3', `the keypad typed "${await slope.inputValue()}" for ± 2 / 3`);
    const geometry = await page.evaluate(() => ({
      field: document.querySelector('input[aria-label="Slope m"]').getBoundingClientRect().bottom,
      keys: document.querySelector('.mathmaster-mobile-numeric-keypad').getBoundingClientRect().top,
    }));
    check(geometry.field <= geometry.keys, `the box being typed into is under the keypad (${Math.round(geometry.field)} > ${Math.round(geometry.keys)})`);
    check(!(await page.locator('.portrait-action-bar').isVisible()), 'the bar stayed under the keypad instead of yielding its row');
    await shot(page, 'phone-ltw-fraction-keypad');
    await page.locator('.mathmaster-keypad-done').tap();
    await settle(page, 300);
    check(await page.locator('.portrait-action-bar').isVisible(), 'the bar did not come back after Done');

    // Situations are sorted into situations.
    await go(page, 'lmr-wu-2');
    const slots = await page.locator('[role="radiogroup"] [role="radio"]').allInnerTexts();
    check(slots.every((text) => /Situation [AB]/.test(text)), `WU-2 group names: ${JSON.stringify(slots)}`);
    for (const id of ['lmr-wu-2', 'ux-rm-table', 'lmr-cw-2', 'ux-ltw']) {
      await go(page, id);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      check(overflow <= 1, `${id}: ${overflow}px of sideways scroll on a phone`);
    }
  },

  // DONE ON THE NUMBER KEYPAD, BY TOUCH (keypad-done). A tap on Done closes the keypad and leaves focus on the page,
  // as it always has, upright and on its side: no ring, no keypad back, no keyboard handed, and a tap on the box opens
  // it again. Done pressed from the keyboard now goes on (to the work bar's first control, or on its side back to the
  // box): this question's keypad is not reached by Tab, since the equation box after the slope closes it, so that is
  // the keyboard sweep's, on the phone's keypad scenes (keyboardSweep.mjs keypadDoneProbe).
  async 'keypad-done'(browser) {
    const slopeBox = 'input[aria-label="Slope m"]';
    // What the screen shows after the tap: the keypad, what has focus and whether it shows a ring, the bar, and the
    // keyboards a student could be handed.
    const seen = (page) => page.evaluate((selector) => {
      const nameOf = (element) => (!element || element === document.body ? 'page' : (element.getAttribute('aria-label') || element.textContent.trim().slice(0, 40) || element.localName));
      const bar = document.querySelector('.portrait-action-bar');
      const ring = document.querySelector(':focus-visible');
      return {
        keypad: Boolean(document.querySelector('.mathmaster-mobile-numeric-keypad')),
        focus: nameOf(document.activeElement),
        ring: ring ? nameOf(ring) : null,
        bar: Boolean(bar && bar.getClientRects().length),
        mathKeyboard: Boolean(window.mathVirtualKeyboard?.visible),
        inputmode: document.querySelector(selector)?.getAttribute('inputmode'),
      };
    }, slopeBox);
    const key = (page, label) => page.locator('.mathmaster-mobile-numeric-keypad button', { hasText: new RegExp(`^${label}$`) }).first();
    for (const [at, viewport] of [['390x844', { width: 390, height: 844 }], ['844x390', { width: 844, height: 390 }]]) {
      const page = await (await browser.newContext({ ...PHONE, viewport })).newPage();
      await open(page, 'ux-ltw');
      const slope = page.locator(slopeBox);
      await slope.scrollIntoViewIfNeeded();
      await slope.tap();
      await page.waitForSelector('.mathmaster-mobile-numeric-keypad', { timeout: 10000 });
      await settle(page, 400);
      await key(page, '3').tap();
      await page.locator('.mathmaster-keypad-done').tap();
      await settle(page, 600);
      const after = await seen(page);
      check(!after.keypad, `${at}: a tap on Done left the keypad open`);
      if (at === '390x844') check(after.bar, `${at}: the bar did not come back after a tap on Done`);
      check(after.focus === 'page' && !after.ring, `${at}: a tap on Done moved focus to "${after.focus}" (ring on ${after.ring}); it leaves focus on the page, with no ring`);
      check(!after.mathKeyboard && after.inputmode === 'none', `${at}: a tap on Done handed a keyboard (MathLive's ${after.mathKeyboard ? 'showing' : 'hidden'}, the box's inputmode "${after.inputmode}")`);
      await settle(page, 800);
      check(!(await seen(page)).keypad, `${at}: the keypad came back after a tap on Done`);
      if (at === '390x844') await shot(page, 'keypad-done-tap-390x844');
      // And the box opens it again on the next tap, as before.
      await slope.tap();
      await settle(page, 500);
      check((await seen(page)).keypad, `${at}: a tap on the box after Done did not open the keypad`);
      check(await slope.inputValue() === '3', `${at}: the keypad typed "${await slope.inputValue()}" for 3`);
    }
  },

  async graphs(browser) {
    const page = await (await browser.newContext(LAPTOP)).newPage();
    await open(page, 'ux-graph2');
    const plane = page.locator('svg[role="application"]').first();
    await plane.scrollIntoViewIfNeeded();
    const box = await plane.boundingBox();
    // (0, 3) then (1, 1): a steep line that leaves the window through the top
    // and the bottom.
    const [vbW, vbH] = (await plane.getAttribute('viewBox')).split(' ').slice(2).map(Number);
    const bounds = { xMin: -10, xMax: 10, yMin: -10, yMax: 10 };
    const at = ([x, y]) => ({
      x: box.x + ((42 + ((x - bounds.xMin) / (bounds.xMax - bounds.xMin)) * (vbW - 84)) * box.width) / vbW,
      y: box.y + ((vbH - 42 - ((y - bounds.yMin) / (bounds.yMax - bounds.yMin)) * (vbH - 84)) * box.height) / vbH,
    });
    for (const point of [[0, 3], [1, 1]]) {
      const p = at(point);
      await page.mouse.click(p.x, p.y);
      await settle(page, 300);
    }
    const clip = await page.evaluate(() => {
      const svg = document.querySelector('svg[role="application"]');
      const line = [...svg.querySelectorAll('line')].find((element) => element.getAttribute('stroke') === '#1a73e8' && element.getAttribute('stroke-width') === '3');
      const group = line?.closest('g[clip-path]');
      const id = group?.getAttribute('clip-path')?.match(/#([^)]+)/)?.[1];
      const rect = id ? document.getElementById(id)?.querySelector('rect') : null;
      const plotRect = svg.querySelector(':scope > rect');
      return {
        line: Boolean(line),
        clipped: Boolean(rect),
        matches: rect && plotRect && ['x', 'y', 'width', 'height'].every((attr) => rect.getAttribute(attr) === plotRect.getAttribute(attr)),
        help: document.querySelectorAll('.mathmaster-plot-help').length,
      };
    });
    check(clip.line, 'the student line was not drawn after two points');
    check(clip.clipped && clip.matches, `the student line is not clipped to the plot rectangle: ${JSON.stringify(clip)}`);
    check(clip.help === 1, `one set of plotting directions expected, found ${clip.help}`);
    await shot(page, 'laptop-graphing2-clipped');

    // The board: three planes, no repeated directions, and one Undo that works.
    await go(page, 'lmr-cw-2');
    check(await page.evaluate(() => document.querySelectorAll('.mathmaster-plot-help').length) === 0, 'the board repeats the plotting directions under its graphs');
    const platformUndo = page.locator('.mathmaster-desktop-action-bar .mathmaster-universal-undo');
    check(!(await platformUndo.isEnabled()), 'the platform Undo is enabled before any change');
    for (const key of ['graph1', 'graph2']) {
      const target = page.locator(`[data-lmr-plane="${key}"] svg[role="application"]`);
      await target.scrollIntoViewIfNeeded();
      const b = await target.boundingBox();
      await page.mouse.click(b.x + b.width * 0.5, b.y + b.height * 0.35);
      await settle(page, 300);
    }
    check(/Graph 2/.test(await platformUndo.getAttribute('title') || ''), 'the platform Undo does not name the graph it will undo');
    await platformUndo.click();
    await settle(page, 300);
    const work = await page.evaluate(() => window.__ux.work('lmr-cw-2') || {});
    check((work.graph2Points || []).length === 0 && (work.graph1Points || []).length === 1, `platform Undo undid the wrong graph: ${JSON.stringify({ g1: work.graph1Points, g2: work.graph2Points })}`);
    // Drag the Graph 1 point, then undo the drag with the one platform Undo
    // (a graph has no Undo of its own, owner decision 2026-10-23).
    const g1 = page.locator('[data-lmr-plane="graph1"] svg[role="application"]');
    const g1box = await g1.boundingBox();
    await page.mouse.move(g1box.x + g1box.width * 0.5, g1box.y + g1box.height * 0.35);
    await page.mouse.down();
    await page.mouse.move(g1box.x + g1box.width * 0.62, g1box.y + g1box.height * 0.5, { steps: 6 });
    await page.mouse.up();
    await settle(page, 300);
    const dragged = (await page.evaluate(() => window.__ux.work('lmr-cw-2')?.graph1Points))?.[0];
    await page.locator('.mathmaster-work-bar-tool.mathmaster-universal-undo:visible').first().click();
    await settle(page, 300);
    const undone = (await page.evaluate(() => window.__ux.work('lmr-cw-2')?.graph1Points))?.[0];
    check(JSON.stringify(dragged) !== JSON.stringify(undone), `the platform Undo did not take back the drag (${JSON.stringify(dragged)} → ${JSON.stringify(undone)})`);
    // Enlarged, the plane is still clipped and still plots.
    await page.locator('[aria-label^="Enlarge Graph 1"], button:has-text("Enlarge"), button:has-text("Open Work View")').first().click();
    await settle(page, 500);
    await shot(page, 'laptop-board-graph-enlarged');
    await page.keyboard.press('Escape');
  },

  async sort(browser) {
    const page = await (await browser.newContext(PHONE)).newPage();
    await open(page, 'ux-rm-table');
    const question = await page.evaluate(() => window.__ux.question('ux-rm-table'));
    check(await page.locator('.mathmaster-line-card[data-card-kind="table"]').count() === 2, 'the two table cards are missing');
    const names = await page.locator('.mathmaster-line-card').evaluateAll((cards) => cards.map((card) => card.getAttribute('aria-label')));
    check(names.every((name) => /: .+\. In /.test(name)), `a card's name does not say what it shows: ${names.find((name) => !/: .+\. In /.test(name))}`);
    // Sort every card: the phone plan is Situation A, the candle Situation B.
    // Read from each card's accessible name — which is the point: a student
    // using a screen reader can do this task now.
    // The names are spoken math (pass 3, A11Y-3: "2x plus 10", "m equals 2"),
    // which is what a screen reader reads and a voice-control student says.
    // A price is said as money ("10 dollars a month": platform-polish-3).
    const planFacts = /10 (?:dollars )?a month|2x plus 10|m equals 2\.|values 0, 10;|through the point 0, 10\b/;
    for (const slot of [0, 1]) {
      await page.locator('[role="radiogroup"] [role="radio"]').nth(slot).tap();
      const cards = page.locator('.mathmaster-line-card');
      for (let index = 0; index < await cards.count(); index += 1) {
        const label = await cards.nth(index).getAttribute('aria-label');
        const isPlan = planFacts.test(label);
        if ((slot === 0) === isPlan && /In not sorted yet/.test(label)) {
          await cards.nth(index).scrollIntoViewIfNeeded();
          await cards.nth(index).tap();
          await settle(page, 120);
        }
      }
    }
    await shot(page, 'phone-table-sort-done');
    await page.getByRole('button', { name: /^Submit — / }).first().tap();
    await settle(page, 800);
    const graded = (await grades(page)).find((grade) => grade.questionId === 'ux-rm-table');
    check(graded?.isCorrect === true, `a correct sort was not graded correct: ${JSON.stringify(graded)} (sets: ${question?.sets?.map((set) => set.id).join(', ')})`);
  },

  async persistence(browser) {
    const context = await browser.newContext(LAPTOP);
    const page = await context.newPage();
    const run = `persist-${Date.now()}`;
    await open(page, 'ux-multi', run);
    const fields = page.locator('.mathmaster-question-engine math-field');
    await typeInto(page, fields.nth(0), '-2/3');
    await typeInto(page, fields.nth(1), '4');
    await go(page, 'lmr-cw-2');
    await typeInto(page, page.locator('[data-lmr-card="slope"] math-field').first(), '-2');
    await go(page, 'ux-ltw');
    await page.locator('input[aria-label="Slope m"]').fill('-2/3');
    await settle(page, 400);
    await page.reload({ timeout: 120000 });
    await page.waitForFunction(() => window.__ux, null, { timeout: 120000 });
    await settle(page, 2500);
    // The reload lands on the URL's question; the student goes back to each.
    await go(page, 'ux-ltw');
    check(await page.locator('input[aria-label="Slope m"]').inputValue() === '-2/3', 'the table workbench slope was lost on reload');
    await go(page, 'ux-multi');
    const values = await mathValues(page);
    // MathLive writes a one-digit fraction as \frac23.
    check(/-\\frac\{?2\}?\{?3\}?/.test(values[0] || '') && values[1] === '4', `typed answers were lost on reload: ${JSON.stringify(values)}`);
    await go(page, 'lmr-cw-2');
    const board = await page.locator('[data-lmr-card="slope"] math-field').first().evaluate((field) => field.value);
    check(board === '-2', `the board slope was lost on reload: ${board}`);
    const drafts = await page.evaluate(() => window.__ux.drafts());
    let records = 0;
    for (const [key, entry] of Object.entries(drafts)) {
      const verdict = sanitizeWorkspaceDraftValue(entry?.value);
      records += 1;
      check(verdict.ok, `draft ${key} would not reach the server: ${verdict.reason}`);
    }
    check(records >= 3, `expected the three questions' drafts, found ${records}`);
    const rejections = await page.evaluate(() => window.__ux.draftRejections());
    check(rejections.length === 0, `the draft-sync audit refused: ${JSON.stringify(rejections)}`);
    note(`${records} stored draft records, all accepted by the sanitizer`);
  },

  async wide(browser) {
    const page = await (await browser.newContext(WIDE)).newPage();
    await open(page, 'lmr-cw-2');
    const board = await page.evaluate(() => {
      const top = (title) => [...document.querySelectorAll('h3, strong, span')].find((element) => element.textContent.trim() === title)?.getBoundingClientRect().top;
      return {
        shell: document.querySelector('.mathmaster-tool-shell').getBoundingClientRect().width,
        task: document.querySelector('.mathmaster-desktop-question-anchor').getBoundingClientRect().width,
        rows: [top('Equations'), top('Table'), top('Key features')].map(Math.round),
      };
    });
    check(board.shell >= 1400, `the board did not use the wide screen (${board.shell}px)`);
    check(board.task <= 1120, `the task card stretched to ${board.task}px`);
    check(new Set(board.rows).size === 1, `Equations, Table and Key features are not one row: ${JSON.stringify(board.rows)}`);
    await shot(page, 'wide-board');
    await go(page, 'ux-multi');
    const plain = await page.evaluate(() => document.querySelector('.mathmaster-assignment-shell').getBoundingClientRect().width);
    check(plain <= 1120, `an ordinary question widened to ${plain}px`);
  },

  async identity(browser) {
    // Whose work is on the screen stays on the screen — compactly. Phones get
    // one ~38px line (was 67px at 390, 86px at 344); wider screens keep
    // "Not you?" (PQ-021). The star is an svg (PQ-030).
    for (const [width, height, phone] of [[344, 882, true], [390, 844, true], [479, 900, true], [820, 1180, true], [1366, 768, false]]) {
      const context = await browser.newContext(phone ? { viewport: { width, height }, hasTouch: true, isMobile: true } : { viewport: { width, height } });
      const page = await context.newPage();
      await page.goto(`${ORIGIN}/tests/browser/studentUxPlatform.html?q=ux-multi&identity=1&run=identity-${width}-${Date.now()}`, { timeout: 120000 });
      await page.waitForFunction(() => window.__ux && document.querySelector('[data-student-identity]'), null, { timeout: 120000 });
      await settle(page, 1500);
      const bar = await page.evaluate(() => {
        const node = document.querySelector('[data-student-identity]');
        const middle = (element) => { const r = element.getBoundingClientRect(); return r.top + r.height / 2; };
        const name = node.querySelector('.mm-identity-name');
        const points = node.querySelector('[aria-label$="Class Points"]');
        const logout = [...node.querySelectorAll('button')].find((button) => button.textContent.trim() === 'Log Out');
        const notYou = node.querySelector('.mm-identity-not-you');
        return {
          height: Math.round(node.getBoundingClientRect().height),
          offset: getComputedStyle(document.documentElement).getPropertyValue('--mm-student-identity-stack-offset').trim(),
          sticky: getComputedStyle(node).position === 'sticky',
          oneRow: Boolean(name && points && logout) && [points, logout].every((element) => Math.abs(middle(element) - middle(name)) <= 6),
          nameText: name?.textContent || '',
          pointsName: points?.getAttribute('aria-label') || '',
          pointsText: (points?.textContent || '').replace(/\s+/g, ' ').trim(),
          pointsDrawn: Boolean(points?.querySelector('svg')) && !/⭐/.test(points?.textContent || ''),
          notYouShown: Boolean(notYou && notYou.getBoundingClientRect().width > 0),
          overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        };
      });
      const where = `${width}×${height}`;
      check(bar.sticky, `${where}: the identity bar is not pinned`);
      check(bar.height <= 40, `${where}: the identity bar is ${bar.height}px`);
      check(bar.offset === `${bar.height}px`, `${where}: the bar publishes ${bar.offset} for a ${bar.height}px bar`);
      check(bar.oneRow, `${where}: the name, the points and Log Out are not one row`);
      check(bar.nameText === 'Claude QA Student • Period 3', `${where}: the name reads "${bar.nameText}"`);
      check(bar.pointsName === '120 Class Points' && bar.pointsText === '120 Class Points', `${where}: the points read ${JSON.stringify([bar.pointsName, bar.pointsText])}`);
      check(bar.pointsDrawn, `${where}: the points star is not drawn`);
      check(bar.notYouShown === (width >= 480), `${where}: "Not you?" ${bar.notYouShown ? 'shown' : 'hidden'} (expected only from 480px)`);
      check(bar.overflowX <= 1, `${where}: ${bar.overflowX}px of sideways scroll`);
      check(await page.getByRole('button', { name: 'Log Out', exact: true }).count() === 1, `${where}: no button named "Log Out"`);
      await shot(page, `identity-${width}x${height}`);
      await context.close();
    }
  },

  async opener(browser) {
    // The opener floats over the top-right corner of the question. Nothing the
    // student reads or presses may be under it: "Complete Each Pa|rt" at 390,
    // Step Algebra's "Reset work" at 1366×768 (PQ-025).
    //
    // PH01: and on a phone, every legacy question type the engine mounts: the
    // "Fractions" heading and the top of its box, a grader's own heading, a
    // graph's first line, the card that says a question "could not be displayed"
    // were all under it (15 of the 22 types at 390×844). Read by
    // support/openerCover.mjs, which counts only what is drawn under the button.
    const covered = async (page) => {
      const { opener, covered: hits } = await readOpenerCover(page);
      return opener ? hits : ['(no opener)'];
    };
    for (const [width, height, textScale] of [[344, 882, 1], [390, 844, 1], [320, 640, 1], [390, 844, 2]]) {
      const context = await browser.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true });
      const page = await context.newPage();
      if (textScale !== 1) {
        // The browser's text-size setting, before the page loads (it does not survive a second navigation).
        const cdp = await context.newCDPSession(page);
        await cdp.send('Page.enable');
        await cdp.send('Page.setFontSizes', { fontSizes: { standard: 16 * textScale, fixed: 13 * textScale } });
      }
      await page.goto(`${ORIGIN}/tests/browser/studentUxPlatform.html?q=legacy-fraction&legacy=1&run=opener-legacy-${Date.now()}`, { timeout: 120000 });
      await page.waitForFunction(() => window.__ux && document.querySelector('[data-question-id="legacy-fraction"]'), null, { timeout: 120000 });
      await settle(page, 2500);
      const where = `${width}×${height}${textScale !== 1 ? ` at ${textScale * 100}% text` : ''}`;
      if (textScale !== 1) {
        const root = await page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
        check(root >= 16 * textScale * 0.95, `${where}: the text-size setting applied (root font ${root}px); the measurement is void without it`);
      }
      const ids = (await page.evaluate(() => window.__ux.ids())).filter((id) => id.startsWith('legacy-'));
      check(ids.length >= 20 && ids.includes('legacy-unsupported'), `${where}: the legacy section has every question type (${ids.length} found)`);
      // An upright phone has no button to cover anything (2026-12-02): it is
      // said per type, so a type that still drew one is named.
      for (const id of ids) {
        await go(page, id);
        const { opener } = await readOpenerCover(page);
        check(!opener, `${where} ${id}: an upright phone still shows the Open Work View button`);
      }
      await context.close();
    }
    for (const [width, height, phone] of [[344, 882, true], [390, 844, true], [820, 1180, true], [1366, 768, false]]) {
      const context = await browser.newContext(phone ? { viewport: { width, height }, hasTouch: true, isMobile: true } : { viewport: { width, height } });
      const page = await context.newPage();
      await open(page, 'ux-multi');
      for (const id of ['ux-multi', 'ux-simple', 'ux-step']) {
        if (id !== 'ux-multi') await go(page, id);
        if (width <= PHONE_WIDTH_MAX) {
          const { opener } = await readOpenerCover(page);
          check(!opener, `${width}×${height} ${id}: an upright phone still shows the Open Work View button`);
          continue;
        }
        const hits = await covered(page);
        check(hits.length === 0, `${width}×${height} ${id}: the Enlarge button covers ${hits.join(', ')}`);
      }
      await shot(page, `opener-step-${width}x${height}`);
      await context.close();
    }
  },

  async staged(browser) {
    const context = await browser.newContext(PHONE);
    const page = await context.newPage();
    await page.goto(`${ORIGIN}/tests/browser/studentUxPlatform.html?q=ux-staged-table&identity=1&staged=1&run=staged-${Date.now()}`, { timeout: 120000 });
    await page.waitForFunction(() => window.__ux && document.querySelector('[data-question-id="ux-staged-table"] .workflow-focus'), null, { timeout: 120000 });
    await settle(page, 2500);

    // Upright, the phone has no Open Work View button, and the table is typed
    // in the page: every row, on the number keypad, is on screen above the keys.
    check(await page.locator('button:visible', { hasText: /Open Work View/ }).count() === 0, 'an upright phone still shows Open Work View');
    {
      const inline = page.locator('[data-question-id="ux-staged-table"] input[aria-label^="Row "]');
      const rows = await inline.count();
      check(rows === 7, `in the page: expected the seven-row table, found ${rows} rows`);
      for (let index = 0; index < rows; index += 1) {
        const cell = inline.nth(index);
        const done = page.locator('.mathmaster-keypad-done');
        if (await done.count()) {
          await done.tap();
          await settle(page, 250);
        }
        await cell.evaluate((element) => element.scrollIntoView({ block: 'end' }));
        await settle(page, 150);
        await cell.tap();
        await page.waitForSelector('.mathmaster-mobile-numeric-keypad', { timeout: 10000 });
        await settle(page, 450);
        const seen = await cell.evaluate((element) => {
          const r = element.getBoundingClientRect();
          const keys = document.querySelector('.mathmaster-mobile-numeric-keypad').getBoundingClientRect();
          const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
          return {
            box: `${Math.round(r.top)}-${Math.round(r.bottom)}`,
            keys: Math.round(keys.top),
            visible: r.top >= 0 && r.bottom <= keys.top + 1 && Boolean(top && (top === element || element.contains(top))),
            active: document.activeElement === element,
          };
        });
        check(seen.visible && seen.active, `in the page, row ${index + 1}: the box being typed into is not on screen (box ${seen.box}, keys from ${seen.keys})`);
      }
      await page.locator('.mathmaster-keypad-done').tap();
      await settle(page, 300);
      await shot(page, 'staged-phone-in-the-page');
    }

    // On its side the button is back. Embedded: it sits beside the step chips,
    // not on them (PQ-025).
    await page.setViewportSize({ width: 844, height: 390 });
    await settle(page, 900);
    const chipRow = await page.evaluate(() => {
      const opener = [...document.querySelectorAll('button')].find((button) => /open work view/i.test(button.textContent || ''));
      if (!opener) return -1;
      const o = opener.getBoundingClientRect();
      const n = document.querySelector('.workflow-focus__navigator').getBoundingClientRect();
      return Math.max(0, Math.min(o.right, n.right) - Math.max(o.left, n.left)) * Math.max(0, Math.min(o.bottom, n.bottom) - Math.max(o.top, n.top));
    });
    check(chipRow === 0, chipRow < 0 ? 'on its side the phone has no Open Work View button' : `the Enlarge button overlaps the step chips by ${Math.round(chipRow)}px²`);
    await page.setViewportSize({ width: 390, height: 844 });
    await settle(page, 900);

    await openWorkViewAsHeld(page, 390, 844);

    // The header is the task, all of it (PQ-026).
    const header = await page.evaluate(() => {
      const host = document.querySelector('.mathmaster-work-view-host[data-open="true"]');
      const task = host.querySelector('.mathmaster-work-view-persistent-task');
      return {
        title: Boolean(host.querySelector('.mathmaster-work-view-title')),
        hidden: task ? task.scrollHeight - task.clientHeight : -1,
        height: Math.round(host.querySelector('.mathmaster-work-view-header').getBoundingClientRect().height),
      };
    });
    check(!header.title, 'the Work View header still says "Question Work View" above the task');
    check(header.hidden >= 0 && header.hidden <= 1, `${header.hidden}px of the task is cut off in the header`);
    // Four whole lines of task at most (81px); the old title-plus-2.4-lines
    // header was 78px and cut its third line in half.
    check(header.height <= 82, `the Work View header is ${header.height}px on a phone`);

    // Every row, typed on the number keypad, stays on screen above the keys (PQ-037).
    const cells = page.locator('.mathmaster-work-view-host[data-open="true"] input[aria-label^="Row "]');
    const count = await cells.count();
    check(count === 7, `expected the seven-row table, found ${count} rows`);
    const key = (label) => page.locator('.mathmaster-mobile-numeric-keypad button', { hasText: new RegExp(`^${label}$`) }).first();
    for (let index = 0; index < count; index += 1) {
      const cell = cells.nth(index);
      // The worst case, and a common one: the student pressed Done, scrolled
      // the next row just into view at the bottom of the step, and taps it —
      // then the keypad takes the bottom of the screen and the step shrinks.
      const done = page.locator('.mathmaster-keypad-done');
      if (await done.count()) {
        await done.tap();
        await settle(page, 250);
      }
      await cell.evaluate((element) => element.scrollIntoView({ block: 'end' }));
      await settle(page, 150);
      await cell.tap();
      await page.waitForSelector('.mathmaster-mobile-numeric-keypad', { timeout: 10000 });
      await settle(page, 450);
      const value = String(4 + 2 * index);
      for (const digit of value) await key(digit).tap();
      await settle(page, 150);
      const seen = await cell.evaluate((element) => {
        const r = element.getBoundingClientRect();
        const keys = document.querySelector('.mathmaster-mobile-numeric-keypad').getBoundingClientRect();
        const body = element.closest('.workflow-focus__workspace-body').getBoundingClientRect();
        const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        return {
          box: `${Math.round(r.top)}-${Math.round(r.bottom)}`,
          keys: Math.round(keys.top),
          body: `${Math.round(body.top)}-${Math.round(body.bottom)}`,
          visible: r.bottom <= keys.top + 1 && r.top >= body.top - 1 && r.bottom <= body.bottom + 1 && Boolean(top && (top === element || element.contains(top))),
          active: document.activeElement === element,
        };
      });
      check(seen.visible && seen.active, `row ${index + 1}: the box being typed into is not on screen (box ${seen.box}, step body ${seen.body}, keys from ${seen.keys})`);
      check(await cell.inputValue() === value, `row ${index + 1}: the keypad typed "${await cell.inputValue()}" for ${value}`);
      if (index === count - 1) await shot(page, 'staged-phone-keypad-last-row');
    }
    await page.locator('.mathmaster-keypad-done').tap();
    await settle(page, 300);

    const next = page.getByRole('button', { name: 'Next step', exact: true });
    check(await next.isEnabled(), 'Next step stayed disabled after the table was filled');
    await next.tap();
    await settle(page, 900);

    // On its side, the step gets the height (PQ-020): the instruction joins the
    // header, the step heading joins the Previous/Next row.
    const sideways = async (width, height) => {
      await page.setViewportSize({ width, height });
      await settle(page, 900);
      return page.evaluate(() => {
        const host = document.querySelector('.mathmaster-work-view-host[data-open="true"]');
        if (!host) return { open: false };
        const box = (element) => element?.getBoundingClientRect();
        const body = box(host.querySelector('.workflow-focus__workspace-body'));
        const footer = host.querySelector('.workflow-focus__footer');
        const heading = host.querySelector('.workflow-focus__workspace-heading');
        const planes = [...host.querySelectorAll('.workflow-focus__workspace-body svg')].map((svg) => svg.getBoundingClientRect())
          .filter((r) => r.width > 60 && r.height > 60).sort((a, b) => b.width * b.height - a.width * a.height);
        const plane = planes[0];
        const shown = plane ? Math.max(0, Math.min(plane.bottom, body.bottom, innerHeight) - Math.max(plane.top, body.top, 0)) : 0;
        const buttons = [...host.querySelectorAll('.workflow-focus__nav-button')].map((button) => button.getBoundingClientRect());
        return {
          open: true,
          height: host.dataset.height,
          body: Math.round(body.height),
          headingInFooter: Boolean(heading && footer.contains(heading)),
          instructionInHeader: Boolean(host.querySelector('.mathmaster-work-view-header .mathmaster-work-view-instruction')),
          stepButtons: buttons.length === 2 && buttons.every((r) => r.height >= 44 && r.top >= 0 && r.bottom <= innerHeight + 1),
          plane: plane ? Math.round((shown / plane.height) * 100) : 0,
          overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        };
      });
    };
    for (const [width, height, minimum] of [[844, 390, 250], [740, 360, 220]]) {
      const view = await sideways(width, height);
      const where = `${width}×${height}`;
      check(view.open, `${where}: Work View closed when the phone turned`);
      if (!view.open) break;
      check(view.height === 'short', `${where}: not laid out as a short Work View (${view.height})`);
      check(view.body >= minimum, `${where}: the step gets ${view.body}px (want ≥ ${minimum})`);
      check(view.headingInFooter && view.instructionInHeader, `${where}: the chrome did not fold (heading in footer ${view.headingInFooter}, instruction in header ${view.instructionInHeader})`);
      check(view.stepButtons, `${where}: Previous/Next are not both on screen at full size`);
      check(view.plane >= 95, `${where}: ${view.plane}% of the plane is on screen`);
      check(view.overflowX <= 1, `${where}: ${view.overflowX}px of sideways scroll`);
      await shot(page, `staged-sideways-${width}x${height}`);
    }

    // Still on its side: nothing stands under the step offering a hint (the
    // standing offer was withdrawn on 2026-12-02), and Help opens the Hint
    // panel with its words and button.
    check(await page.locator('.mathmaster-work-view-host[data-open="true"] [data-first-hint-offer]').count() === 0, 'sideways: a hint offer still takes the step\'s height under it');
    const helpButton = page.locator('.mathmaster-work-view-host[data-open="true"] .mathmaster-work-view-header button', { hasText: /^Help$/ });
    await helpButton.tap();
    await settle(page, 500);
    const helpDrawer = page.locator('.mathmaster-work-view-host[data-open="true"] section[aria-label="Help and instructions"][data-open="true"]');
    check(await helpDrawer.getByRole('button', { name: 'Show a hint', exact: true }).isVisible().catch(() => false), 'sideways: Help does not offer "Show a hint"');
    check(/Hints never lower your grade\./.test(await helpDrawer.textContent().catch(() => '')), 'sideways: Help does not say what a hint costs');
    await helpButton.tap();
    await settle(page, 400);

    // Back upright, still open, and the table still holds the student's work.
    await page.setViewportSize({ width: 390, height: 844 });
    await settle(page, 900);
    check(await page.locator('.mathmaster-work-view-host[data-open="true"]').count() === 1, 'Work View closed when the phone turned back');
    await page.getByRole('button', { name: 'Previous step', exact: true }).tap();
    await settle(page, 900);
    const kept = await cells.evaluateAll((inputs) => inputs.map((input) => input.value));
    check(JSON.stringify(kept) === JSON.stringify(['4', '6', '8', '10', '12', '14', '16']), `the table lost the student's work across the turns: ${JSON.stringify(kept)}`);
    await context.close();
  },

  async 'sticky-reveal'(browser) {
    // A blank the platform walks to with Enter lands BELOW the pinned task card,
    // whatever its height: scroll padding comes from the card's measured height
    // (PQ-031). A long task is stood in for by a taller card.
    const page = await (await browser.newContext(LAPTOP)).newPage();
    await open(page, 'ux-multi');
    for (const cardHeight of [null, 184]) {
      const placed = await page.evaluate(async (height) => {
        const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
        const anchor = document.querySelector('.mathmaster-desktop-question-anchor');
        anchor.style.minHeight = height ? `${height}px` : '';
        if (!document.querySelector('[data-reveal-room]')) {
          const room = document.createElement('div');
          room.dataset.revealRoom = '1';
          room.style.height = '2400px';
          document.querySelector('.mathmaster-assignment-shell').appendChild(room);
        }
        await wait(250);
        const fields = [...document.querySelectorAll('.mathmaster-question-engine math-field')];
        fields.forEach((field) => { field.value = ''; });
        // The second blank 30px under the card; the first one has the caret.
        window.scrollBy(0, fields[1].getBoundingClientRect().top - (anchor.getBoundingClientRect().bottom - 30));
        await wait(200);
        fields[0].focus({ preventScroll: true });
        await wait(200);
        return Math.round(anchor.getBoundingClientRect().height);
      }, cardHeight);
      await page.keyboard.press('Enter');
      await settle(page, 600);
      const after = await page.evaluate(() => {
        const anchor = document.querySelector('.mathmaster-desktop-question-anchor').getBoundingClientRect();
        const fields = [...document.querySelectorAll('.mathmaster-question-engine math-field')];
        const second = fields[1];
        return {
          active: second === document.activeElement || second.contains(document.activeElement),
          under: Math.round(anchor.bottom - second.getBoundingClientRect().top),
        };
      });
      check(after.active, `card ${placed}px: Enter did not walk to the next blank`);
      check(after.under <= 0, `card ${placed}px: the blank Enter walked to is ${after.under}px under the task card`);
    }
    await shot(page, 'sticky-reveal-tall-card');
  },

  async 'keypad-short'(browser) {
    // A small phone typing into a staged Work View: with MathMaster's number
    // keypad up the step has the height above the keys, so the chrome folds as
    // it does on a phone held sideways. At 390×664 the regular chrome left the
    // step 28px and the box being typed into 16px on screen (PQ-037). A taller
    // phone keeps the regular chrome with the keypad up.
    // A tablet held upright (768×1024, PH11) has its actions in a row under the
    // work, and with the keypad up that row sits directly above the keys.
    for (const [width, height, folds] of [[390, 664, true], [375, 667, true], [390, 844, false], [768, 1024, false]]) {
      const where = `${width}×${height}`;
      const context = await browser.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true });
      const page = await context.newPage();
      await page.goto(`${ORIGIN}/tests/browser/studentUxPlatform.html?q=ux-staged-table&identity=1&staged=1&run=keypad-${width}x${height}-${Date.now()}`, { timeout: 120000 });
      await page.waitForFunction(() => window.__ux && document.querySelector('[data-question-id="ux-staged-table"] .workflow-focus'), null, { timeout: 120000 });
      await settle(page, 2000);
      await openWorkViewAsHeld(page, width, height);
      const view = () => page.evaluate(() => {
        const host = document.querySelector('.mathmaster-work-view-host[data-open="true"]');
        const body = host.querySelector('.workflow-focus__workspace-body').getBoundingClientRect();
        const keys = document.querySelector('.mathmaster-mobile-numeric-keypad')?.getBoundingClientRect();
        const box = document.activeElement?.matches?.('input') ? document.activeElement.getBoundingClientRect() : null;
        const hit = box ? document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2) : null;
        const row = host.querySelector('.mathmaster-work-view-actions')?.getBoundingClientRect();
        return {
          height: host.dataset.height,
          body: Math.round(body.height),
          // The row of actions is not under the keys (a side rail has no row to be under).
          rowClear: !keys || !row || host.dataset.controls !== 'bottom' || row.bottom <= keys.top + 1,
          box: box ? `${Math.round(box.top)}-${Math.round(box.bottom)}` : null,
          boxShown: Boolean(box && box.top >= body.top - 1 && box.bottom <= body.bottom + 1
            && (!keys || box.bottom <= keys.top + 1) && hit && (hit === document.activeElement || document.activeElement.contains(hit))),
        };
      });
      const closed = await view();
      check(closed.height === 'regular', `${where}: keypad down, the Work View is ${closed.height}, not regular`);
      const cells = page.locator('.mathmaster-work-view-host[data-open="true"] input[aria-label^="Row "]');
      const last = cells.nth((await cells.count()) - 1);
      await last.evaluate((element) => element.scrollIntoView({ block: 'end' }));
      await settle(page, 150);
      await last.tap();
      await page.waitForSelector('.mathmaster-mobile-numeric-keypad', { timeout: 10000 });
      await settle(page, 700);
      const typing = await view();
      if (folds) {
        check(typing.height === 'short', `${where}: keypad up, the chrome did not fold (${typing.height})`);
        check(typing.body >= 140, `${where}: keypad up, the step gets ${typing.body}px (want ≥ 140)`);
      } else {
        check(typing.height === 'regular', `${where}: keypad up, the chrome folded although ${height - 274}px are left above the keys`);
      }
      check(typing.boxShown, `${where}: the box being typed into is not wholly on screen (${typing.box}, step ${typing.body}px)`);
      check(typing.rowClear, `${where}: the row of actions is under the keypad`);
      if (width === 390 && height === 664) await shot(page, 'keypad-short-390x664');
      await page.locator('.mathmaster-keypad-done').tap();
      await settle(page, 500);
      const after = await view();
      check(after.height === 'regular' && after.body >= closed.body - 1, `${where}: after Done the Work View stayed ${after.height} with ${after.body}px (was ${closed.body}px)`);
      await context.close();
    }
  },

  async 'keypad-slow'(browser) {
    // The same typing on a slow phone. Folded, a step with too little room is
    // laid out at its full height, which moves its boxes down. A slow phone does
    // that after the opening keypad has brought the box into view, and at
    // 390×664 the box ended at y 566-610 with the keys from 390 and stayed there.
    // The tablet held upright and the phone on its side have room: the opening
    // keypad brings the box up once there, and nothing moves it again.
    for (const [width, height, small] of [[390, 664, true], [375, 667, true], [768, 1024, false], [844, 390, false]]) {
      const where = `${width}×${height}, slow`;
      const context = await browser.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true });
      const page = await context.newPage();
      await page.goto(`${ORIGIN}/tests/browser/studentUxPlatform.html?q=ux-staged-table&identity=1&staged=1&run=keypad-slow-${width}x${height}-${Date.now()}`, { timeout: 120000 });
      await page.waitForFunction(() => window.__ux && document.querySelector('[data-question-id="ux-staged-table"] .workflow-focus'), null, { timeout: 120000 });
      await settle(page, 2000);
      await openWorkViewAsHeld(page, width, height);
      const cells = page.locator('.mathmaster-work-view-host[data-open="true"] input[aria-label^="Row "]');
      const last = cells.nth((await cells.count()) - 1);
      await last.evaluate((element) => element.scrollIntoView({ block: 'end' }));
      await settle(page, 150);
      // Every place the box has from the tap on, frame by frame.
      await page.evaluate(() => {
        window.__boxPlaces = [];
        const read = () => {
          const keys = document.querySelector('.mathmaster-mobile-numeric-keypad')?.getBoundingClientRect();
          const box = document.activeElement?.matches?.('input') ? document.activeElement.getBoundingClientRect() : null;
          if (keys && box) {
            const beside = keys.left >= box.right || keys.right <= box.left;
            const place = { top: Math.round(box.top), bottom: Math.round(box.bottom), clear: box.top >= 0 && (beside ? box.bottom <= window.innerHeight : box.bottom <= keys.top + 1) };
            const before = window.__boxPlaces.at(-1);
            if (!before || before.top !== place.top || before.clear !== place.clear) window.__boxPlaces.push(place);
          }
          window.__boxFrame = requestAnimationFrame(read);
        };
        read();
      });
      const cdp = await context.newCDPSession(page);
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 20 });
      await last.tap();
      await page.waitForSelector('.mathmaster-mobile-numeric-keypad', { timeout: 30000 });
      await settle(page, 4000);
      await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
      const places = await page.evaluate(() => { cancelAnimationFrame(window.__boxFrame); return window.__boxPlaces; });
      const end = places.at(-1);
      const said = places.map((place) => `${place.top}-${place.bottom}${place.clear ? '' : ' (under)'}`).join(', then ');
      check(end?.clear, `${where}: the box being typed into ended under the keypad (${said})`);
      if (!small) check(places.length <= 2, `${where}: the box was moved more than once (${said})`);
      note(`${where}: ${said}`);
      if (small) {
        // The same without the race, at full speed. The box is put under the
        // keys, and only then is the step's room said again: it comes back up.
        const again = await page.evaluate(async () => {
          const keys = document.querySelector('.mathmaster-mobile-numeric-keypad').getBoundingClientRect();
          const under = () => document.activeElement.getBoundingClientRect().bottom > keys.top + 1;
          const wait = (ms) => new Promise((done) => { setTimeout(done, ms); });
          const step = document.activeElement.closest('.workflow-focus');
          document.querySelector('.mathmaster-work-view-host[data-open="true"] .mathmaster-work-view-surface').scrollTop = 0;
          await wait(400);
          const before = under();
          step.setAttribute('data-step-room', 'flow');
          await wait(400);
          return { before, after: under() };
        });
        check(again.before, `${where}: scrolled back to the top, the box is not under the keypad, so the next check would say nothing`);
        check(!again.after, `${where}: the step's room changed and the box stayed under the keypad`);
      }
      await context.close();
    }
  },

  async rail(browser) {
    // PH08 (C1-115, B-74): Graphing 2's Work View rail on a phone on its side
    // holds seven actions, and at 740×360 seven 44px targets are 308px of a
    // 311px rail, so an eighth was below the screen with nothing to say the rail
    // scrolls. Every action it has is on screen; with two more it scrolls, shows
    // a soft edge on the side that has more, and the last is reached by scrolling.
    for (const [width, height] of [[844, 390], [740, 360], [667, 375]]) {
      const context = await browser.newContext({ viewport: { width, height }, hasTouch: true, isMobile: true });
      const page = await context.newPage();
      await open(page, 'ux-graph2');
      await page.locator('.mathmaster-work-view-host[data-open="false"] > .mathmaster-work-view-body > .mathmaster-work-view-surface > button', { hasText: /Enlarge|Open Work View/ }).first().tap();
      await settle(page, 1500);
      const where = `${width}×${height}`;
      const readRail = () => page.evaluate(() => {
        const rail = document.querySelector('.mathmaster-work-view-host[data-open="true"] .mathmaster-work-view-actions');
        const buttons = rail ? [...rail.querySelectorAll('button')].filter((button) => button.getBoundingClientRect().width > 0) : [];
        const last = buttons[buttons.length - 1];
        return {
          found: Boolean(rail),
          side: rail?.closest('[data-controls]')?.getAttribute('data-controls') === 'side',
          count: buttons.length,
          below: buttons.filter((button) => button.getBoundingClientRect().bottom > innerHeight + 0.5).map((button) => button.textContent.trim().slice(0, 20)),
          scrolls: rail ? rail.scrollHeight > rail.clientHeight + 1 : false,
          edges: rail ? (getComputedStyle(rail).backgroundImage.match(/linear-gradient/g) || []).length : 0,
          lastBottom: last ? Math.round(last.getBoundingClientRect().bottom) : null,
        };
      });
      const real = await readRail();
      if (!check(real.found && real.side, `${where}: Work View is not open with a side rail`)) { await context.close(); continue; }
      check(real.count >= 6 && real.below.length === 0, `${where}: Graphing 2's ${real.count} actions are not all on screen (below the edge: ${real.below.join(', ') || 'none'})`);
      check(!real.scrolls, `${where}: a rail that fits scrolls`);
      // Two more actions than it has: a rail with more than fits.
      await page.evaluate(() => {
        const rail = document.querySelector('.mathmaster-work-view-host[data-open="true"] .mathmaster-work-view-actions');
        const model = rail.querySelector('button');
        for (const label of ['Extra one', 'Extra two']) {
          const clone = model.cloneNode(true);
          clone.textContent = label;
          rail.appendChild(clone);
        }
      });
      await settle(page, 300);
      const more = await readRail();
      check(more.scrolls, `${where}: with two more actions the rail scrolls`);
      check(more.edges >= 4, `${where}: the rail shows a soft edge where it has more (${more.edges} gradient layers)`);
      const reached = await page.evaluate(() => {
        const rail = document.querySelector('.mathmaster-work-view-host[data-open="true"] .mathmaster-work-view-actions');
        rail.scrollTop = rail.scrollHeight;
        const buttons = [...rail.querySelectorAll('button')].filter((button) => button.getBoundingClientRect().width > 0);
        const bottom = buttons[buttons.length - 1].getBoundingClientRect().bottom;
        return { bottom: Math.round(bottom), top: Math.round(buttons[buttons.length - 1].getBoundingClientRect().top), inner: innerHeight };
      });
      check(reached.bottom <= reached.inner + 1 && reached.top >= 0, `${where}: scrolling the rail does not bring its last action fully on screen (${JSON.stringify(reached)})`);
      await shot(page, `rail-${width}x${height}`);
      await context.close();
    }

    // PH11 (A2-50): a tablet held upright has height to spare and no width. At
    // 820×1180 a 240px rail down the right held seven buttons and was blank under
    // them, and the plane had 580px. Upright, the actions are a row under the work,
    // which has the whole width; on its side and on a Chromebook the rail stays.
    const TABLETS = [
      [744, 1133, 'bottom'], [768, 1024, 'bottom'], [820, 1180, 'bottom'], [834, 1194, 'bottom'], [1024, 1366, 'bottom'],
      [1024, 768, 'side'], [1180, 820, 'side'], [1366, 768, 'side'],
    ];
    for (const [width, height, want] of TABLETS) {
      const touch = width < 1366;
      const context = await browser.newContext({ viewport: { width, height }, hasTouch: touch, isMobile: touch });
      const page = await context.newPage();
      await open(page, 'ux-graph2');
      await page.locator('.mathmaster-work-view-host[data-open="false"] > .mathmaster-work-view-body > .mathmaster-work-view-surface > button', { hasText: /Enlarge|Open Work View/ }).first().click();
      await settle(page, 1500);
      const where = `${width}×${height}`;
      const seen = await page.evaluate(() => {
        const host = document.querySelector('.mathmaster-work-view-host[data-open="true"]');
        const rail = host?.querySelector('.mathmaster-work-view-actions');
        const surface = host?.querySelector('.mathmaster-work-view-surface');
        if (!host || !rail || !surface) return null;
        const box = (element) => { const r = element.getBoundingClientRect(); return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height }; };
        const buttons = [...rail.querySelectorAll('button')].filter((button) => button.getBoundingClientRect().width > 0).map(box);
        const caption = rail.querySelector('.mathmaster-work-view-capabilities');
        return {
          layout: host.dataset.layout,
          controls: host.dataset.controls,
          rail: box(rail),
          surface: box(surface),
          count: buttons.length,
          outside: buttons.filter((button) => button.left < -0.5 || button.right > innerWidth + 0.5 || button.bottom > innerHeight + 0.5).length,
          captionShown: Boolean(caption && getComputedStyle(caption).display !== 'none' && caption.getBoundingClientRect().height > 0),
          sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          inner: { width: innerWidth, height: innerHeight },
        };
      });
      if (!check(seen, `${where}: Work View did not open`)) { await context.close(); continue; }
      check(seen.layout === 'desktop', `${where}: a tablet is the full view, not the phone's (${seen.layout})`);
      check(seen.controls === want, `${where}: the actions are on the ${seen.controls}, want ${want}`);
      check(seen.count >= 6 && seen.outside === 0, `${where}: ${seen.outside} of Graphing 2's ${seen.count} actions are off the screen`);
      check(seen.sideways <= 1, `${where}: ${seen.sideways}px of sideways scroll with Work View open`);
      if (want === 'bottom') {
        check(seen.rail.width >= seen.inner.width - 1, `${where}: the row is ${Math.round(seen.rail.width)}px of a ${seen.inner.width}px screen`);
        check(seen.rail.top >= seen.surface.bottom - 1, `${where}: the row (top ${Math.round(seen.rail.top)}) sits over the work (bottom ${Math.round(seen.surface.bottom)})`);
        check(seen.surface.width >= seen.inner.width - 2, `${where}: the work is ${Math.round(seen.surface.width)}px of a ${seen.inner.width}px screen, want all of it`);
        check(seen.rail.height <= seen.inner.height * 0.25 + 1, `${where}: the row takes ${Math.round(seen.rail.height)}px of ${seen.inner.height}`);
        check(seen.captionShown, `${where}: the line saying what the view does is missing from the row`);
      } else {
        check(seen.rail.width <= 260 && seen.surface.right <= seen.rail.left + 1, `${where}: the rail (${Math.round(seen.rail.width)}px) is not beside the work`);
      }
      await shot(page, `rail-tablet-${width}x${height}`);
      await context.close();
    }
  },
};

// ------------------------------------------------------------------ runner
const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
const selected = process.argv.slice(2).filter((arg) => !arg.startsWith('--'));
const names = selected.length ? selected : Object.keys(JOURNEYS);
const report = [];
for (const name of names) {
  journeyName = name;
  const browser = await chromium.launch(launch);
  const before = findings.length;
  const started = Date.now();
  try {
    await JOURNEYS[name](browser);
  } catch (error) {
    findings.push(`[${name}] journey failed: ${String(error?.message || error).split('\n')[0]}`);
  } finally {
    await browser.close();
  }
  const own = findings.slice(before);
  report.push({ journey: name, ok: own.length === 0, seconds: Math.round((Date.now() - started) / 1000), findings: own });
  console.log(`${own.length ? 'FAIL' : 'ok  '} ${name} (${Math.round((Date.now() - started) / 1000)}s)`);
  own.forEach((finding) => console.log(`     ${finding}`));
}
mkdirSync(ARTIFACTS, { recursive: true });
writeFileSync(path.join(ARTIFACTS, 'report.json'), `${JSON.stringify({ origin: ORIGIN, report, notes }, null, 2)}\n`);
notes.forEach((line) => console.log(`note ${line}`));
process.exit(findings.length ? 1 : 0);
