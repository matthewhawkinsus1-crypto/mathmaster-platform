// ANSWER FORMATS — STAAR'S NON-MULTIPLE-CHOICE ANSWER TYPES, SOLVED, MISSED AND GRADED AS A STUDENT MEETS THEM.
//
//   npx vite --host 127.0.0.1 --port 5199 --strictPort &
//   AUDIT_ORIGIN=http://127.0.0.1:5199 node tests/browser/responseFormats.mjs [journey ...]
//   AUDIT_ORIGIN=http://127.0.0.1:5199 ONLY=solves,phone node tests/browser/responseFormats.mjs
//
//   (PLAYWRIGHT_MODULE=<path to playwright/index.mjs> and CHROMIUM_PATH=<chrome> when the defaults are not installed.)
//
// The sample assignment (docs/assignments/staar-answer-formats/Algebra1_STAAR_Answer_Formats_Sample.json)
// is compiled through the teacher import chain by responseFormatsMain.jsx and mounted in the real
// QuestionEngine (no Firebase). Every journey works ONLY through rendered controls, and every attempt
// the app records is graded again by the SERVER's grader (gradeServerResponse) from the app's own tool
// response: the verdict and the partial credit must be the ones the student was shown.
// docs/platform/RESPONSE_FORMATS_TOOL.md.
//
// Journeys:
//   lesson      every item opens Answer Formats, Pre-Flight accepted the file, no page error
//   solves      all ten items solved with the mouse (a drag for one tile item), each Correct, each agreed by the server
//   misses      a wrong answer (0), the per-part partial credit of a perPart item (50%, 75%), and an
//               all-or-nothing item with one part wrong (0) — each agreed by the server
//   incomplete  a partly answered item keeps Submit off and says why; selecting three of "Select TWO" too
//   keyboard    every format answered with the keyboard alone (Space, arrows, Enter), then submitted
//   phone       at 390×844 every item fits with no sideways scroll, and a tile item is solved by tapping
//   looks       the MathMaster look and the STAAR look, light and dark, at 1440×900 and 390×844 (screenshots)
//   dol         on an exit ticket no verdict and no part marks are shown, and the try is spent
//   resume      choices survive a reload
//
// Exit code 1 on any finding. Screenshots and report.json: ARTIFACTS_DIR, default
// tests/browser/artifacts/responseFormats/ (git-ignored).

import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { screenshotKeepingTouch } from './support/touchEmulation.mjs';

const ORIGIN = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5199';
const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, '../..');
const ARTIFACTS = path.resolve(ROOT, process.env.ARTIFACTS_DIR || 'tests/browser/artifacts/responseFormats');
const PLAYWRIGHT_MODULE = process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs';
const CHROMIUM_PATH = process.env.CHROMIUM_PATH || undefined;

const JOURNEYS = ['lesson', 'solves', 'misses', 'incomplete', 'keyboard', 'phone', 'looks', 'dol', 'resume', 'order', 'keyless'];
const asked = [...process.argv.slice(2), ...(process.env.ONLY || '').split(',')].map((name) => name.trim()).filter(Boolean);
const unknown = asked.filter((name) => !JOURNEYS.includes(name));
if (unknown.length) {
  console.error(`No such journey: ${unknown.join(', ')}. Journeys: ${JOURNEYS.join(', ')}.`);
  process.exit(2);
}
const RUN = asked.length ? JOURNEYS.filter((name) => asked.includes(name)) : JOURNEYS;

const { chromium } = await import(PLAYWRIGHT_MODULE);
mkdirSync(ARTIFACTS, { recursive: true });

const findings = [];
const report = [];
let journey = '';
const check = (value, message) => {
  console.log(`${value ? 'ok  ' : 'FAIL'} ${journey}: ${message}`);
  report.push({ journey, ok: Boolean(value), message });
  if (!value) findings.push(`[${journey}] ${message}`);
};

const DESKTOP = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };

// Each item's answer, written here by hand — not read from the grader it checks.
//   select: option ids · menus: { dropdownId: option position (1-based) } · tiles: [[tileId, boxId]] · table: { rowId: columnId }
const SOLUTIONS = {
  'saf-q01': { select: ['a', 'b'] },
  'saf-q02': { select: ['a', 'c'] },
  'saf-q03': { menus: { relation: 1, reason: 1 } },
  'saf-q04': { menus: { solution: 1, count: 1 } },
  'saf-q05': { menus: { visits: 2, cheaper: 2 } },
  'saf-q06': { tiles: [['0', 'low'], ['le', 'op1'], ['le', 'op2'], ['240', 'high']] },
  'saf-q07': { tiles: [['t2', 'width'], ['t4', 'length']], drag: true },
  'saf-q08': { tiles: [['p7', 'num'], ['n3', 'den']] },
  'saf-q09': { table: { p23: 'both', p05: 'first', p11: 'second', p44: 'neither' } },
  'saf-q10': { table: { e1: 'c1', e2: 'c1', e3: 'c2', e4: 'c2' } },
};

const browser = await chromium.launch({ executablePath: CHROMIUM_PATH });

const session = async (viewport, { query = '', run = journey } = {}) => {
  const phone = viewport === PHONE;
  const context = await browser.newContext({ viewport, hasTouch: phone, isMobile: phone, deviceScaleFactor: 1 });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  const url = `${ORIGIN}/tests/browser/responseFormats.html?run=${run}-${Date.now()}${query}`;
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => Boolean(window.__responseFormats), null, { timeout: 60000 });
  const go = async (id) => {
    await page.evaluate((questionId) => window.__responseFormats.go(questionId), id);
    await page.waitForSelector(`[data-question-id="${id}"] [data-response-format]`, { timeout: 30000 });
    // The question's saved draft is read back just after the tool mounts; a
    // press before that lands is replaced by it (as for every registry tool).
    await page.waitForTimeout(900);
  };
  const press = async (locator) => (phone ? locator.tap() : locator.click());
  const answer = async (id, { keyboardMenus = false } = {}) => {
    const solution = SOLUTIONS[id];
    for (const option of solution.select || []) await press(page.locator(`[data-rf-option="${option}"]`));
    for (const [dropdown, position] of Object.entries(solution.menus || {})) {
      const button = page.locator(`[data-rf-dropdown="${dropdown}"] [role="combobox"]`);
      if (keyboardMenus) {
        await button.focus();
        await page.keyboard.press('Enter');
        for (let step = 0; step < position; step += 1) await page.keyboard.press('ArrowDown');
        await page.keyboard.press('Enter');
      } else {
        await press(button);
        await press(page.locator(`[data-rf-dropdown="${dropdown}"] [role="option"]`).nth(position));
      }
    }
    for (const [tile, box] of solution.tiles || []) {
      if (solution.drag && !phone) await page.dragAndDrop(`[data-rf-tile="${tile}"]`, `[data-rf-box="${box}"]`);
      else {
        await press(page.locator(`[data-rf-tile="${tile}"]`));
        await press(page.locator(`[data-rf-box="${box}"]`));
      }
    }
    for (const [row, column] of Object.entries(solution.table || {})) await press(page.locator(`[data-rf-cell="${row}:${column}"]`));
  };
  const submitButton = () => page.locator('[data-question-id] [data-primary-answer-action="true"]').first();
  const submit = async () => {
    const before = await page.evaluate(() => window.__responseFormats.grades().length);
    await press(submitButton());
    await page.waitForFunction((count) => window.__responseFormats.grades().length > count, before, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(450);
    return page.evaluate(() => window.__responseFormats.grades().at(-1) || null);
  };
  const verdict = () => page.locator('.mathmaster-result-pill').first().innerText().catch(() => '');
  // The partial credit the gradebook RECORDED for the item (attempt policy), not only the one the tool supplied.
  const recordedCredit = (id) => page.evaluate((questionId) => window.__responseFormats.records()[questionId]?.partialCredit ?? null, id);
  // How far the page, or the tool itself, reaches past the right edge. The
  // student page clips sideways overflow, so a scroll width alone can read 0
  // while the tool is cut off: the tool's own right edge is measured too.
  const sideways = () => page.evaluate(() => {
    const shell = document.querySelector('[data-question-id] .mathmaster-tool-shell');
    const toolRight = shell ? Math.ceil(shell.getBoundingClientRect().right) : 0;
    return Math.max(document.documentElement.scrollWidth, toolRight) - window.innerWidth;
  });
  // A full-page shot drops a phone's touch emulation; the helper puts it back.
  const shot = async (name, { full = true } = {}) => screenshotKeepingTouch(page, { path: path.join(ARTIFACTS, `${name}.png`), fullPage: full });
  return { page, context, errors, go, answer, submit, submitButton, verdict, sideways, shot, press, recordedCredit };
};

/** The server's grade of what the app recorded must be what the student was shown. */
const serverAgrees = async (page, grade, label) => {
  check(Boolean(grade?.toolResponse), `${label}: the app recorded a tool response`);
  if (!grade?.toolResponse) return null;
  const question = await page.evaluate((id) => window.__responseFormats.generated(id), grade.questionId);
  const server = gradeServerResponse({ question, response: grade.toolResponse });
  check(server.graded === true, `${label}: the server grades it (${server.reason || 'graded'})`);
  check(server.isCorrect === grade.isCorrect, `${label}: the server's verdict (${server.isCorrect}) is the one shown (${grade.isCorrect})`);
  const percent = server.isCorrect ? 100 : Math.round(server.score * 100);
  if (grade.partialCreditPercent !== null && grade.partialCreditPercent !== undefined) {
    check(percent === grade.partialCreditPercent, `${label}: the server's partial credit (${percent}%) is the recorded one (${grade.partialCreditPercent}%)`);
  }
  return server;
};

const IDS = Object.keys(SOLUTIONS);

const journeys = {
  async lesson() {
    const s = await session(DESKTOP);
    const preflight = await s.page.evaluate(() => window.__responseFormats.preflight());
    check(preflight.isValid && preflight.errors.length === 0 && preflight.warnings.length === 0, `Pre-Flight accepts the sample with no warning (${[...preflight.errors, ...preflight.warnings].join('; ') || 'clean'})`);
    const ids = await s.page.evaluate(() => window.__responseFormats.ids());
    check(ids.join() === IDS.join(), `ten items in order (${ids.length})`);
    const modes = [];
    for (const id of ids) {
      await s.go(id);
      modes.push(await s.page.locator('[data-response-format]').first().getAttribute('data-response-format'));
    }
    check(modes.join() === 'multiselect,multiselect,inlineChoice,inlineChoice,inlineChoice,tileBoxes,tileBoxes,tileBoxes,matchTable,matchTable', `each item opens its format (${modes.join(', ')})`);
    check(s.errors.length === 0, `no page error (${s.errors.join(' | ')})`);
    await s.context.close();
  },

  async solves() {
    const s = await session(DESKTOP);
    for (const id of IDS) {
      await s.go(id);
      await s.answer(id);
      const grade = await s.submit();
      check(grade?.isCorrect === true, `${id}: the right answer is Correct`);
      check(/Correct/.test(await s.verdict()), `${id}: the student is shown Correct`);
      await serverAgrees(s.page, grade, id);
      if (['saf-q01', 'saf-q03', 'saf-q07', 'saf-q09'].includes(id)) await s.shot(`desktop-light-${id}-correct`);
    }
    check(s.errors.length === 0, `no page error (${s.errors.join(' | ')})`);
    await s.context.close();
  },

  async misses() {
    const s = await session(DESKTOP);
    // All or nothing: one of two right is 0.
    await s.go('saf-q01');
    await s.press(s.page.locator('[data-rf-option="a"]'));
    await s.press(s.page.locator('[data-rf-option="c"]'));
    let grade = await s.submit();
    check(grade?.isCorrect === false && (grade?.partialCreditPercent ?? 0) === 0, `saf-q01 (all or nothing): one right and one wrong earns 0 (${grade?.partialCreditPercent}%)`);
    check(/Not yet/.test(await s.verdict()), 'saf-q01: the student is shown Not yet');
    check(await s.page.locator('[data-rf-option="c"] [data-rf-mark="wrong"]').count() === 1 && await s.page.locator('[data-rf-option="a"] [data-rf-mark="right"]').count() === 1, 'saf-q01: the wrong pick is marked ✗ and the right one ✓');
    check(await s.recordedCredit('saf-q01') === 0, `saf-q01: the gradebook records 0% (${await s.recordedCredit('saf-q01')}%)`);
    await serverAgrees(s.page, grade, 'saf-q01 miss');
    await s.shot('desktop-light-saf-q01-not-yet');
    // Editing clears the marks: nothing on screen describes work that is no longer there.
    await s.press(s.page.locator('[data-rf-option="c"]'));
    check(await s.page.locator('[data-rf-mark]').count() === 0, 'saf-q01: changing an answer clears the marks');

    // perPart multiselect: one of two right is 50%.
    await s.go('saf-q02');
    await s.press(s.page.locator('[data-rf-option="a"]'));
    await s.press(s.page.locator('[data-rf-option="e"]'));
    grade = await s.submit();
    check(grade?.isCorrect === false && grade?.partialCreditPercent === 50, `saf-q02 (perPart): one of two right earns 50% (${grade?.partialCreditPercent}%)`);
    check(await s.recordedCredit('saf-q02') === 50, `saf-q02: the gradebook records 50% (${await s.recordedCredit('saf-q02')}%)`);
    await serverAgrees(s.page, grade, 'saf-q02 partial');

    // perPart table: three rows of four right is 75%.
    await s.go('saf-q10');
    for (const [row, column] of Object.entries({ e1: 'c1', e2: 'c1', e3: 'c1', e4: 'c2' })) await s.press(s.page.locator(`[data-rf-cell="${row}:${column}"]`));
    grade = await s.submit();
    check(grade?.isCorrect === false && grade?.partialCreditPercent === 75, `saf-q10 (perPart): three rows of four earn 75% (${grade?.partialCreditPercent}%)`);
    check(await s.recordedCredit('saf-q10') === 75, `saf-q10: the gradebook records 75% (${await s.recordedCredit('saf-q10')}%)`);
    await serverAgrees(s.page, grade, 'saf-q10 partial');
    await s.shot('desktop-light-saf-q10-partial');

    // All-or-nothing tiles: one box wrong is 0, and only that box is marked ✗.
    await s.go('saf-q06');
    for (const [tile, box] of [['0', 'low'], ['lt', 'op1'], ['le', 'op2'], ['240', 'high']]) {
      await s.press(s.page.locator(`[data-rf-tile="${tile}"]`));
      await s.press(s.page.locator(`[data-rf-box="${box}"]`));
    }
    grade = await s.submit();
    check(grade?.isCorrect === false && (grade?.partialCreditPercent ?? 0) === 0, `saf-q06: 0 < y ≤ 240 earns 0 (${grade?.partialCreditPercent}%)`);
    check(await s.page.locator('[data-rf-mark="wrong"]').count() === 1, 'saf-q06: exactly one box is marked ✗');
    check(await s.recordedCredit('saf-q06') === 0, `saf-q06: the gradebook records 0%, not the 3 of 4 parts (${await s.recordedCredit('saf-q06')}%)`);
    check(!/partial credit so far/.test(await s.page.locator('[data-question-id]').innerText()), 'saf-q06: no "partial credit so far" on an all-or-nothing item');
    await serverAgrees(s.page, grade, 'saf-q06 miss');
    await s.shot('desktop-light-saf-q06-not-yet');

    // The key itself, −7 over 3 (the solves journey answers with the accepted alternative, 7 over −3).
    await s.go('saf-q08');
    for (const [tile, box] of [['n7', 'num'], ['p3', 'den']]) {
      await s.press(s.page.locator(`[data-rf-tile="${tile}"]`));
      await s.press(s.page.locator(`[data-rf-box="${box}"]`));
    }
    grade = await s.submit();
    check(grade?.isCorrect === true, 'saf-q08: −7 over 3 is Correct');
    await serverAgrees(s.page, grade, 'saf-q08 key');
    check(s.errors.length === 0, `no page error (${s.errors.join(' | ')})`);
    await s.context.close();
  },

  async incomplete() {
    const s = await session(DESKTOP);
    await s.go('saf-q09');
    await s.press(s.page.locator('[data-rf-cell="p23:both"]'));
    check(await s.submitButton().isDisabled(), 'saf-q09: a table with empty rows keeps Submit off');
    check(/not complete/.test(await s.page.locator('.mm-rf-notice').first().innerText()), 'saf-q09: and says a table with an empty row is not complete');
    await s.go('saf-q07');
    await s.press(s.page.locator('[data-rf-tile="t2"]'));
    await s.press(s.page.locator('[data-rf-box="width"]'));
    check(await s.submitButton().isDisabled(), 'saf-q07: one box of two keeps Submit off');
    check(await s.page.locator('[data-rf-tile="t2"].is-used').count() === 1, 'saf-q07: the used single-use tile fades');
    await s.go('saf-q01');
    for (const option of ['a', 'b', 'c']) await s.press(s.page.locator(`[data-rf-option="${option}"]`));
    check(await s.submitButton().isDisabled(), 'saf-q01: three selected of "Select TWO" keeps Submit off');
    check(/uncheck 1/.test(await s.page.locator('.mm-rf-notice').first().innerText()), 'saf-q01: and says to uncheck one');
    const grades = await s.page.evaluate(() => window.__responseFormats.grades().length);
    check(grades === 0, 'no try was spent on an incomplete answer');
    await s.context.close();
  },

  async keyboard() {
    const s = await session(DESKTOP);
    // Multiselect: Tab to a card, Space checks it.
    await s.go('saf-q01');
    await s.page.locator('[data-rf-option="a"] input').focus();
    await s.page.keyboard.press('Space');
    await s.page.locator('[data-rf-option="b"] input').focus();
    await s.page.keyboard.press('Space');
    const names = await s.page.locator('[data-rf-option] input').evaluateAll((inputs) => inputs.map((input) => input.getAttribute('aria-label')));
    const slopeName = await s.page.locator('[data-rf-option="a"] input').getAttribute('aria-label');
    check(names.every(Boolean) && /negative 3 over 4/.test(slopeName), `each checkbox has a spoken name, the math in words (${slopeName})`);
    let grade = await s.submit();
    check(grade?.isCorrect === true, 'saf-q01 by keyboard: Correct');

    // Drop-downs: Enter opens, ArrowDown moves, Enter chooses; Escape closes without choosing.
    await s.go('saf-q03');
    const combo = s.page.locator('[data-rf-dropdown="relation"] [role="combobox"]');
    await combo.focus();
    await s.page.keyboard.press('Enter');
    check(await combo.getAttribute('aria-expanded') === 'true', 'Enter opens the menu');
    check(await s.page.locator('[role="listbox"] [role="option"]').count() === 4, 'the menu lists an empty first row and three options');
    await s.shot('desktop-light-saf-q03-menu-open', { full: false });
    await s.page.keyboard.press('Escape');
    check(await combo.getAttribute('aria-expanded') === 'false', 'Escape closes it');
    await s.answer('saf-q03', { keyboardMenus: true });
    check(/parallel/.test(await combo.getAttribute('aria-label')), `the combobox's name says the choice (${await combo.getAttribute('aria-label')})`);
    grade = await s.submit();
    check(grade?.isCorrect === true, 'saf-q03 by keyboard: Correct');

    // Tiles: Enter on a tile picks it up, Enter on a box places it.
    await s.go('saf-q07');
    for (const [tile, box] of SOLUTIONS['saf-q07'].tiles) {
      await s.page.locator(`[data-rf-tile="${tile}"]`).focus();
      await s.page.keyboard.press('Enter');
      check(await s.page.locator(`[data-rf-tile="${tile}"]`).getAttribute('aria-pressed') === 'true', `tile ${tile} is picked up (aria-pressed)`);
      await s.page.locator(`[data-rf-box="${box}"]`).focus();
      await s.page.keyboard.press('Enter');
    }
    check(/Placed 22/.test(await s.page.locator('[data-rf-announcement]').innerText()), 'the placement is announced');
    grade = await s.submit();
    check(grade?.isCorrect === true, 'saf-q07 by keyboard: Correct');
    // Delete empties a box.
    await s.go('saf-q08');
    await s.page.locator('[data-rf-tile="n7"]').focus();
    await s.page.keyboard.press('Enter');
    await s.page.locator('[data-rf-box="num"]').focus();
    await s.page.keyboard.press('Enter');
    await s.page.keyboard.press('Delete');
    check(!(await s.page.locator('[data-rf-box="num"]').getAttribute('class')).includes('is-filled'), 'Delete empties a filled box');

    // Table: a row is a radio group; arrow keys move along it.
    await s.go('saf-q09');
    await s.page.locator('[data-rf-cell="p23:first"]').focus();
    await s.page.keyboard.press('Space');
    await s.page.keyboard.press('ArrowRight');
    await s.page.keyboard.press('ArrowRight');
    check(await s.page.locator('[data-rf-cell="p23:both"]').isChecked(), 'arrow keys move the row\'s choice');
    for (const [row, column] of Object.entries(SOLUTIONS['saf-q09'].table).slice(1)) {
      await s.page.locator(`[data-rf-cell="${row}:${column}"]`).focus();
      await s.page.keyboard.press('Space');
    }
    grade = await s.submit();
    check(grade?.isCorrect === true, 'saf-q09 by keyboard: Correct');
    check(s.errors.length === 0, `no page error (${s.errors.join(' | ')})`);
    await s.context.close();
  },

  async phone() {
    const s = await session(PHONE);
    for (const id of IDS) {
      await s.go(id);
      check(await s.sideways() <= 0, `${id}: no sideways scroll at 390 px (${await s.sideways()} px)`);
    }
    await s.go('saf-q06');
    await s.answer('saf-q06');
    const grade = await s.submit();
    check(grade?.isCorrect === true, 'saf-q06 solved by tapping on a phone');
    await serverAgrees(s.page, grade, 'saf-q06 phone');
    await s.go('saf-q04');
    await s.press(s.page.locator('[data-rf-dropdown="count"] [role="combobox"]'));
    const menu = await s.page.locator('[role="listbox"]').boundingBox();
    check(menu && menu.x >= 0 && menu.x + menu.width <= PHONE.width, `the open menu fits the phone (${menu ? Math.round(menu.x + menu.width) : 'none'} px)`);
    check(s.errors.length === 0, `no page error (${s.errors.join(' | ')})`);
    await s.context.close();
  },

  async looks() {
    for (const [viewport, device] of [[DESKTOP, 'desktop'], [PHONE, 'phone']]) {
      for (const theme of ['light', 'dark']) {
        for (const look of ['default', 'staar']) {
          const query = `${theme === 'dark' ? '&theme=dark' : ''}${look === 'staar' ? '&presentation=staar' : ''}`;
          const s = await session(viewport, { query, run: `looks-${device}-${theme}-${look}` });
          for (const id of ['saf-q01', 'saf-q04', 'saf-q06', 'saf-q08', 'saf-q09']) {
            await s.go(id);
            const applied = await s.page.locator('.mm-rf').first().evaluate((node) => getComputedStyle(node).fontFamily);
            if (look === 'staar') check(/Verdana/.test(applied), `${device} ${theme} ${id}: the STAAR look applies from data-presentation (${applied.slice(0, 30)})`);
            else check(!/Verdana/.test(applied), `${device} ${theme} ${id}: the MathMaster look by default`);
            // A partly answered state shows placed tiles, a chosen drop-down and checked boxes.
            if (id === 'saf-q06') {
              for (const [tile, box] of [['0', 'low'], ['le', 'op1']]) {
                await s.press(s.page.locator(`[data-rf-tile="${tile}"]`));
                await s.press(s.page.locator(`[data-rf-box="${box}"]`));
              }
              await s.press(s.page.locator('[data-rf-tile="240"]'));
            }
            if (id === 'saf-q04') {
              await s.press(s.page.locator('[data-rf-dropdown="solution"] [role="combobox"]'));
              await s.press(s.page.locator('[data-rf-dropdown="solution"] [role="option"]').nth(1));
              await s.press(s.page.locator('[data-rf-dropdown="count"] [role="combobox"]'));
            }
            if (id === 'saf-q01') await s.press(s.page.locator('[data-rf-option="a"]'));
            if (id === 'saf-q09') await s.press(s.page.locator('[data-rf-cell="p23:both"]'));
            if (look === 'staar' && id === 'saf-q06' && device === 'desktop') {
              const tile = await s.page.locator('[data-rf-tile="12"]').boundingBox();
              const box = await s.page.locator('[data-rf-box="high"]').boundingBox();
              check(Math.round(tile.height) === 27, `STAAR tile is 27 px tall (${tile.height})`);
              check(Math.round(box.width) === 64, `STAAR answer box is 64 px wide (${box.width})`);
            }
            if (look === 'staar' && id === 'saf-q04' && device === 'desktop') {
              const button = await s.page.locator('[data-rf-dropdown="solution"] [role="combobox"]').boundingBox();
              check(Math.round(button.width) === 195 && Math.round(button.height) === 27, `STAAR drop-down is 195×27 (${button.width}×${button.height})`);
              const row = await s.page.locator('[role="listbox"] [role="option"]').first().boundingBox();
              check(Math.round(row.height) === 36, `STAAR menu rows are 36 px (${row.height})`);
            }
            check(await s.sideways() <= 0, `${device} ${theme} ${look} ${id}: no sideways scroll`);
            await s.shot(`${device}-${theme}-${look}-${id}`, { full: device === 'phone' });
          }
          check(s.errors.length === 0, `${device} ${theme} ${look}: no page error (${s.errors.join(' | ')})`);
          await s.context.close();
        }
      }
    }
  },

  async dol() {
    const s = await session(DESKTOP, { query: '&role=dol' });
    await s.go('saf-q09');
    for (const [row, column] of Object.entries({ p23: 'both', p05: 'first', p11: 'first', p44: 'neither' })) await s.press(s.page.locator(`[data-rf-cell="${row}:${column}"]`));
    const grade = await s.submit();
    check(grade?.isCorrect === false, 'the wrong exit-ticket answer is recorded as wrong');
    check(!/Correct|Not yet/.test(await s.verdict()), 'no verdict on the exit ticket');
    check(await s.page.locator('[data-rf-mark]').count() === 0, 'no part marks on the exit ticket');
    await serverAgrees(s.page, grade, 'dol');
    await s.shot('desktop-light-dol-withheld');
    await s.context.close();
  },

  async resume() {
    const run = `resume-${Date.now()}`;
    const s = await session(DESKTOP, { run });
    const url = s.page.url();
    await s.go('saf-q06');
    for (const [tile, box] of [['0', 'low'], ['le', 'op1']]) {
      await s.press(s.page.locator(`[data-rf-tile="${tile}"]`));
      await s.press(s.page.locator(`[data-rf-box="${box}"]`));
    }
    await s.go('saf-q03');
    await s.answer('saf-q03');
    await s.page.waitForTimeout(600);
    await s.page.goto(`${url.replace(/&q=[^&]*/, '')}&q=saf-q06`, { waitUntil: 'networkidle' });
    await s.page.waitForSelector('[data-question-id="saf-q06"] [data-response-format]');
    await s.page.waitForTimeout(500);
    const filled = await s.page.locator('.mm-rf-box.is-filled').count();
    check(filled === 2, `placed tiles survive a reload (${filled} of 2)`);
    await s.go('saf-q03');
    check(/parallel/.test(await s.page.locator('[data-rf-dropdown="relation"] [role="combobox"]').getAttribute('aria-label')), 'a chosen drop-down survives a reload');
    await s.context.close();
  },

  // PR #709 review: multiselect cards are drawn in a stable shuffled order
  // (the authored first card, often a key, is never first) that does not
  // move between tries or on a reload; a drop-down keeps its authored order.
  async order() {
    const s = await session(DESKTOP);
    const cards = () => s.page.locator('[data-rf-option]').evaluateAll((nodes) => nodes.map((node) => node.dataset.rfOption));
    await s.go('saf-q01');
    const first = await cards();
    check([...first].sort().join() === 'a,b,c,d,e' && first[0] !== 'a', `multiselect cards are shuffled, authored first card not first (${first.join(',')})`);
    await s.answer('saf-q01');
    await s.page.locator('[data-rf-option="a"]').click();
    await s.page.locator('[data-rf-option="c"]').click();
    const grade = await s.submit();
    check(grade?.isCorrect === false, 'a wrong pair is still wrong in the shuffled order');
    check((await cards()).join() === first.join(), 'the order does not move after a try');
    await s.page.reload({ waitUntil: 'networkidle' });
    await s.page.waitForFunction(() => Boolean(window.__responseFormats));
    await s.go('saf-q01');
    check((await cards()).join() === first.join(), 'the order is the same after a reload');
    await s.go('saf-q01');
    await s.answer('saf-q01');
    check(true, 'answered by id in any order');
    await s.go('saf-q04');
    await s.press(s.page.locator('[data-rf-dropdown="solution"] [role="combobox"]'));
    const menu = await s.page.locator('[data-rf-dropdown="solution"] [role="option"]').allInnerTexts();
    // Each row's text may carry its spoken words too ("negative 1"): compare the numbers.
    const numbers = menu.slice(1).map((label) => (label.match(/\d+/) || [''])[0]);
    check(numbers.join('|') === '9|3|1|27' && /^(-|−|negative)/.test(menu[3].trim()), `a drop-down keeps its authored order (${menu.slice(1).join('|')})`);
    check(s.errors.length === 0, `no page error (${s.errors.join(' | ')})`);
    await s.context.close();
  },

  // PR #709 review: the student's copy with its key split off still draws
  // every format (it used to say "This question could not be read"), and
  // the multiselect still says how many to select.
  async keyless() {
    const s = await session(DESKTOP, { query: '&keyless=1' });
    for (const id of IDS) {
      await s.go(id);
      const unreadable = await s.page.getByText('This question could not be read').count();
      check(unreadable === 0, `${id}: the keyless copy draws`);
    }
    await s.go('saf-q01');
    check(/Select\s*TWO\s*correct answers/.test(await s.page.locator('.mm-rf-instruction').first().innerText()), 'the keyless multiselect says Select TWO');
    await s.shot('desktop-light-keyless-saf-q01');
    check(s.errors.length === 0, `no page error (${s.errors.join(' | ')})`);
    await s.context.close();
  },
};

for (const name of RUN) {
  journey = name;
  try {
    await journeys[name]();
  } catch (error) {
    check(false, `journey threw: ${String(error?.stack || error).split('\n').slice(0, 3).join(' ')}`);
  }
}

await browser.close();
writeFileSync(path.join(ARTIFACTS, 'report.json'), `${JSON.stringify({ origin: ORIGIN, journeys: RUN, findings, report }, null, 2)}\n`);
console.log(findings.length ? `\n${findings.length} finding(s):\n  ${findings.join('\n  ')}` : `\nEvery Answer Formats journey passed (${RUN.join(', ')}).`);
process.exit(findings.length ? 1 : 0);
