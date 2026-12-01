// RADICAL WORKSHOP — THE EXAMPLE ITEMS SOLVED, MISSED AND GRADED AS A STUDENT MEETS THEM.
//
//   npx vite --host 127.0.0.1 --port 5199 --strictPort &
//   AUDIT_ORIGIN=http://127.0.0.1:5199 node tests/browser/radicalWorkshop.mjs [journey ...]
//   AUDIT_ORIGIN=http://127.0.0.1:5199 ONLY=solves,phone node tests/browser/radicalWorkshop.mjs
//
//   (PLAYWRIGHT_MODULE=<path to playwright/index.mjs> and CHROMIUM_PATH=<chrome> when the defaults are not installed.)
//
// It runs in CI: .github/workflows/student-runtime-browser-gates.yml, job radical-workshop
// (tests/platform/pass3BrowserDriversInCi.test.mjs). A name that is no journey is refused (exit 2)
// before any browser starts. docs/platform/RADICAL_EXPRESSIONS_TOOL.md.
//
// The example items (tests/platform/fixtures/radicalWorkshopItems.json) are compiled through the
// teacher import chain by radicalWorkshopMain.jsx and mounted in the real QuestionEngine (no
// Firebase). Every journey works ONLY through rendered controls, and every attempt the app records
// is graded again by the SERVER's grader (gradeServerResponse) from the app's own tool response: the
// verdict and the partial credit must be the ones the student was shown.
//
// Journeys:
//   lesson     every item opens the Radical Workshop, Pre-Flight accepted the file, no page error
//   solves     all ten items solved (square and cube roots, numeric and monomial radicands, both
//              conversions, a layout the prompt fixes), each Correct, each agreed by the server
//   simplest   equal-but-not-simplest and adversarial wrong answers: wrong, a try spent, the message
//              names the condition (a perfect square left inside, a missing |y|, the index on top)
//   blocker    a slot the workshop cannot read keeps Submit off, says why, and spends no try
//   keyboard   slots are named and Tab walks them in reading order; Enter moves on, then submits
//   phone      at 390×844 every item fits with no sideways scroll, every slot is a 44-px target,
//              and a cube root is solved there
//   resume     typed slots and the chosen layout survive a reload
//   dol        on the exit ticket no verdict and no fix list is shown, and the try is spent
//   translate  a student with Translate gets the fix list in Spanish, mathematics unchanged
//
// Exit code 1 on any finding. Screenshots and report.json: tests/browser/artifacts/radicalWorkshop/ (git-ignored).

import { mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { gradeServerResponse } from '../../functions/shared/serverGrading/serverResponseGrading.mjs';
import { screenshotKeepingTouch } from './support/touchEmulation.mjs';

const ORIGIN = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5199';
const here = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(here, '../..');
const ARTIFACTS = process.env.ARTIFACTS_DIR || path.join(ROOT, 'tests/browser/artifacts/radicalWorkshop');
const PLAYWRIGHT_MODULE = process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs';
const CHROMIUM_PATH = process.env.CHROMIUM_PATH || undefined;

const JOURNEYS = ['lesson', 'solves', 'simplest', 'blocker', 'keyboard', 'phone', 'resume', 'dol', 'translate'];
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

const LAPTOP = { width: 1366, height: 768 };
const PHONE = { width: 390, height: 844 };

// Each item's simplest answer, written here by hand — not read from the grader it checks.
const SOLUTIONS = {
  'rw-cw-1': { 'Largest perfect square factor': '36', 'What is left over': '2', 'Outside the root': '6', 'Inside the root': '2' },
  'rw-cw-2': { 'Largest perfect square factor': '36x^4y^2', 'What is left over': '2x', 'Outside the root': '18x^2|y|', 'Inside the root': '2x' },
  'rw-cw-3': { 'Largest perfect cube factor': '-27x^3', 'What is left over': '2x', 'Outside the root': '-3x', 'Inside the root': '2x' },
  'rw-cw-4': { Coefficient: '5', Base: 'x', 'Exponent numerator': '3', 'Exponent denominator': '4' },
  'rw-cw-5': { layout: 'Power under the root', 'Index of the root': '3', Base: 'x', Power: '2' },
  'rw-pr-1': { 'Largest perfect square factor': '25a^2b^6', 'What is left over': '2a', 'Outside the root': '5ab^3', 'Inside the root': '2a' },
  'rw-pr-2': { Base: 'y', 'Exponent numerator': '2', 'Exponent denominator': '3' },
  'rw-pr-3': { layout: 'Power on the root', Coefficient: '7', 'Index of the root': '2', Base: 'm', Power: '3' },
  'rw-dol-1': { 'Outside the root': '4|n|', 'Inside the root': '3' },
  'rw-dol-2': { Base: 'w', 'Exponent numerator': '2', 'Exponent denominator': '3' },
};

const browser = await chromium.launch({ executablePath: CHROMIUM_PATH });

const session = async (viewport, { support = '', run = journey } = {}) => {
  const page = await browser.newPage({ viewport, hasTouch: viewport === PHONE, isMobile: viewport === PHONE });
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error)));
  const url = `${ORIGIN}/tests/browser/radicalWorkshop.html?run=${run}-${Date.now()}${support ? `&support=${support}` : ''}`;
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => Boolean(window.__radicalWorkshop), null, { timeout: 60000 });
  const go = async (id) => {
    await page.evaluate((questionId) => window.__radicalWorkshop.go(questionId), id);
    await page.waitForSelector(`[data-question-id="${id}"]`);
    await page.getByText('Radical Workshop', { exact: true }).first().waitFor({ timeout: 30000 });
    await page.waitForTimeout(400);
  };
  const tool = () => page.locator('.mathmaster-tool-shell, [data-question-id]').first();
  const fill = async (answers) => {
    if (answers.layout) await page.getByRole('button', { name: answers.layout, exact: true }).click();
    for (const [label, value] of Object.entries(answers)) {
      if (label === 'layout') continue;
      await page.getByLabel(label, { exact: true }).fill(value);
    }
  };
  const submitButton = () => page.locator('[data-primary-answer-action="true"]').first();
  const submit = async () => {
    const before = await page.evaluate(() => window.__radicalWorkshop.grades().length);
    await submitButton().click();
    await page.waitForFunction((count) => window.__radicalWorkshop.grades().length > count, before, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(500);
    return page.evaluate(() => window.__radicalWorkshop.grades().at(-1) || null);
  };
  const fixList = () => page.locator('[data-radical-fix-list] li').allInnerTexts();
  const fixKeys = () => page.locator('[data-radical-fix-list] li').evaluateAll((items) => items.map((item) => item.getAttribute('data-radical-fix')));
  const verdict = () => page.locator('.mathmaster-result-pill').first().innerText().catch(() => '');
  return { page, errors, go, tool, fill, submit, submitButton, fixList, fixKeys, verdict };
};

/** The server's grade of what the app recorded must be what the student was shown. */
const serverAgrees = async (page, grade, label) => {
  check(Boolean(grade?.toolResponse), `${label}: the app recorded a tool response`);
  if (!grade?.toolResponse) return null;
  const question = await page.evaluate((id) => window.__radicalWorkshop.generated(id), grade.questionId);
  const server = gradeServerResponse({ question, response: grade.toolResponse });
  check(server.graded === true, `${label}: the server grades it (${server.reason || 'graded'})`);
  check(server.isCorrect === grade.isCorrect, `${label}: the server's verdict (${server.isCorrect}) is the one shown (${grade.isCorrect})`);
  const percent = server.isCorrect ? 100 : Math.round(server.score * 100);
  if (grade.partialCreditPercent !== null && grade.partialCreditPercent !== undefined) {
    check(percent === grade.partialCreditPercent, `${label}: the server's partial credit (${percent}%) is the recorded one (${grade.partialCreditPercent}%)`);
  }
  return server;
};

// A full-page shot drops a phone's touch emulation; the helper puts it back.
const shot = (page, name) => screenshotKeepingTouch(page, { path: path.join(ARTIFACTS, `${name}.png`), fullPage: true });

/* ------------------------------------------------------------------ journeys */

const journeys = {
  async lesson() {
    const s = await session(LAPTOP);
    const preflight = await s.page.evaluate(() => window.__radicalWorkshop.preflight());
    check(preflight.isValid && preflight.errors.length === 0, `Pre-Flight accepts the example file (${preflight.errors.join('; ') || 'no errors'})`);
    const ids = await s.page.evaluate(() => window.__radicalWorkshop.ids());
    check(ids.length === 10, `ten items (${ids.length})`);
    for (const id of ids) {
      await s.go(id);
      const question = await s.page.evaluate((questionId) => window.__radicalWorkshop.question(questionId), id);
      check(question.type === 'radicalWorkshop', `${id} compiles to the Radical Workshop (${question.type}, ${question.mode})`);
      check(await s.page.locator('input[aria-label]').count() >= 2 || question.mode === 'toRadical', `${id} shows its named slots`);
    }
    check(s.errors.length === 0, `no page error (${s.errors.join(' | ')})`);
    await s.page.close();
  },

  async solves() {
    const s = await session(LAPTOP);
    for (const [id, answers] of Object.entries(SOLUTIONS)) {
      if (id.startsWith('rw-dol')) continue;
      await s.go(id);
      await s.fill(answers);
      const grade = await s.submit();
      check(grade?.isCorrect === true, `${id} solved through the slots is correct`);
      check(/Correct/.test(await s.verdict()), `${id} shows Correct`);
      await serverAgrees(s.page, grade, id);
      await shot(s.page, `solved-${id}`);
    }
    check(s.errors.length === 0, `no page error (${s.errors.join(' | ')})`);
    await s.page.close();
  },

  async simplest() {
    const s = await session(LAPTOP);
    const misses = [
      ['rw-cw-1', { 'Largest perfect square factor': '4', 'What is left over': '18', 'Outside the root': '2', 'Inside the root': '18' }, ['notLargest', 'perfectFactorInside'], /perfect square/],
      ['rw-cw-2', { 'Largest perfect square factor': '36x^4y^2', 'What is left over': '2x', 'Outside the root': '18x^2y', 'Inside the root': '2x' }, ['absMissing'], /absolute value/],
      ['rw-cw-2', { 'Largest perfect square factor': '36x^4y^2', 'What is left over': '2x', 'Outside the root': '6x^2|y|', 'Inside the root': '2x' }, ['coefficientDropped'], /already outside/],
      ['rw-cw-4', { Coefficient: '5', Base: 'x', 'Exponent numerator': '4', 'Exponent denominator': '3' }, ['swapped'], /denominator/],
      ['rw-pr-2', { Base: 'y', 'Exponent numerator': '4', 'Exponent denominator': '6' }, ['notReduced'], /lowest terms/],
    ];
    for (const [id, answers, keys, words] of misses) {
      await s.go(id);
      await s.fill(answers);
      const grade = await s.submit();
      check(grade?.isCorrect === false, `${id} ${JSON.stringify(answers)} is not correct`);
      const shown = await s.fixKeys();
      check(keys.every((key) => shown.includes(key)), `${id}: the fix list names ${keys.join(', ')} (${shown.join(', ')})`);
      check(words.test((await s.fixList()).join(' ')), `${id}: the message says ${words}`);
      const record = await s.page.evaluate((questionId) => window.__radicalWorkshop.records()[questionId], id);
      check(record?.attemptCount >= 1, `${id}: the try is spent (${record?.attemptCount})`);
      await serverAgrees(s.page, grade, `${id} miss`);
      await shot(s.page, `miss-${id}-${keys[0]}`);
    }
    check(s.errors.length === 0, `no page error (${s.errors.join(' | ')})`);
    await s.page.close();
  },

  async blocker() {
    const s = await session(LAPTOP);
    await s.go('rw-cw-1');
    await s.fill({ 'Largest perfect square factor': '36', 'What is left over': '2', 'Outside the root': '6x^', 'Inside the root': '2' });
    check(await s.submitButton().isDisabled(), 'Submit is off while a slot cannot be read');
    const message = await s.page.locator('[data-radical-format-message]').innerText().catch(() => '');
    check(/Outside the root/.test(message) && /No try has been used/.test(message), `it says which slot and that no try was used ("${message}")`);
    await s.page.getByLabel('Outside the root', { exact: true }).fill('0.5');
    check(/exact value/.test(await s.page.locator('[data-radical-format-message]').innerText().catch(() => '')), 'a decimal is asked for exactly');
    const grades = await s.page.evaluate(() => window.__radicalWorkshop.grades().length);
    check(grades === 0, `nothing was recorded (${grades})`);
    await s.page.getByLabel('Outside the root', { exact: true }).fill('6');
    check(!(await s.submitButton().isDisabled()), 'a readable slot turns Submit back on');
    await s.page.close();
  },

  async keyboard() {
    const s = await session(LAPTOP);
    await s.go('rw-cw-2');
    const order = ['Largest perfect square factor', 'What is left over', 'Outside the root', 'Inside the root'];
    await s.page.getByLabel(order[0], { exact: true }).focus();
    const walked = [await s.page.evaluate(() => document.activeElement?.getAttribute('aria-label'))];
    for (let i = 1; i < order.length; i += 1) {
      await s.page.keyboard.press('Tab');
      walked.push(await s.page.evaluate(() => document.activeElement?.getAttribute('aria-label')));
    }
    check(JSON.stringify(walked) === JSON.stringify(order), `Tab walks the slots in reading order (${walked.join(' → ')})`);
    const given = await s.page.locator('[data-radical-given]').first().getAttribute('aria-label');
    check(/^3 times the square root of 72/.test(given || '') && !/[\\{}^]/.test(given || ''), `the given radical is named in words ("${given}")`);
    // Typed with the keyboard, Enter moving on to the next slot, then Enter on the button submits.
    await s.page.getByLabel(order[0], { exact: true }).focus();
    for (const [index, value] of ['36x^4y^2', '2x', '18x^2|y|', '2x'].entries()) {
      await s.page.keyboard.type(value);
      await s.page.keyboard.press('Enter');
      const focused = await s.page.evaluate(() => document.activeElement?.getAttribute('aria-label') || document.activeElement?.textContent?.trim());
      if (index < 3) check(focused === order[index + 1], `Enter in "${order[index]}" moves to "${order[index + 1]}" (${focused})`);
    }
    let grades = await s.page.evaluate(() => window.__radicalWorkshop.grades().length);
    check(grades === 0, `no Enter in a slot submitted (${grades})`);
    const focused = await s.page.evaluate(() => document.activeElement?.getAttribute('data-primary-answer-action'));
    check(focused === 'true', 'the last Enter lands on Submit');
    await s.page.keyboard.press('Enter');
    await s.page.waitForTimeout(800);
    grades = await s.page.evaluate(() => window.__radicalWorkshop.grades());
    check(grades.length === 1 && grades[0].isCorrect === true, 'Enter on Submit submits the right answer');
    await s.page.close();
  },

  async phone() {
    const s = await session(PHONE);
    for (const id of Object.keys(SOLUTIONS)) {
      await s.go(id);
      if (SOLUTIONS[id].layout) await s.page.getByRole('button', { name: SOLUTIONS[id].layout, exact: true }).click();
      const width = await s.page.evaluate(() => document.documentElement.scrollWidth);
      check(width <= PHONE.width, `${id}: no sideways scroll at 390 px (${width})`);
      const small = await s.page.locator('[data-question-id] input[aria-label]').evaluateAll((inputs) => inputs
        .map((input) => ({ label: input.getAttribute('aria-label'), box: input.getBoundingClientRect() }))
        .filter(({ box }) => box.height < 44 || box.width < 40)
        .map(({ label, box }) => `${label} ${Math.round(box.width)}×${Math.round(box.height)}`));
      check(small.length === 0, `${id}: every slot is a 44-px target (${small.join(', ') || 'all'})`);
      const outside = await s.page.locator('[data-question-id] input[aria-label]').evaluateAll((inputs) => inputs
        .filter((input) => { const box = input.getBoundingClientRect(); return box.right > window.innerWidth + 1 || box.left < -1; })
        .map((input) => input.getAttribute('aria-label')));
      check(outside.length === 0, `${id}: every slot is on screen (${outside.join(', ') || 'all'})`);
      await shot(s.page, `phone-${id}`);
    }
    await s.go('rw-cw-3');
    await s.fill(SOLUTIONS['rw-cw-3']);
    const grade = await s.submit();
    check(grade?.isCorrect === true, 'a cube root is solved on the phone');
    await serverAgrees(s.page, grade, 'phone rw-cw-3');
    check(s.errors.length === 0, `no page error (${s.errors.join(' | ')})`);
    await s.page.close();
  },

  async resume() {
    const s = await session(LAPTOP, { run: 'resume' });
    await s.go('rw-cw-5');
    await s.fill({ layout: 'Power on the root', 'Index of the root': '3', Base: 'x' });
    await s.page.waitForTimeout(1500);
    const url = s.page.url();
    await s.page.goto(url.replace(/([?&])q=[^&]*/, '$1').concat('&q=rw-cw-5'), { waitUntil: 'networkidle' });
    await s.page.waitForFunction(() => Boolean(window.__radicalWorkshop), null, { timeout: 60000 });
    await s.go('rw-cw-5');
    const pressed = await s.page.getByRole('button', { name: 'Power on the root', exact: true }).getAttribute('aria-pressed');
    check(pressed === 'true', 'the chosen layout comes back after a reload');
    check(await s.page.getByLabel('Index of the root', { exact: true }).inputValue() === '3', 'the index comes back');
    check(await s.page.getByLabel('Base', { exact: true }).inputValue() === 'x', 'the base comes back');
    check(await s.page.getByLabel('Power', { exact: true }).inputValue() === '', 'an empty slot stays empty');
    const grades = await s.page.evaluate(() => window.__radicalWorkshop.grades().length);
    check(grades === 0, 'nothing was submitted by leaving');
    await s.page.close();
  },

  async dol() {
    const s = await session(LAPTOP);
    await s.go('rw-dol-1');
    await s.fill({ 'Outside the root': '4n', 'Inside the root': '3' });
    const grade = await s.submit();
    check(grade?.isCorrect === false, 'the wrong exit-ticket answer is recorded as wrong');
    check((await s.page.locator('[data-radical-fix-list]').count()) === 0, 'no fix list on the exit ticket');
    check(!/Correct|Not yet/.test(await s.verdict()), 'no verdict on the exit ticket');
    await serverAgrees(s.page, grade, 'dol');
    await shot(s.page, 'dol-withheld');
    await s.page.close();
  },

  async translate() {
    const s = await session(LAPTOP, { support: 'translate' });
    await s.go('rw-cw-2');
    await s.fill({ 'Largest perfect square factor': '4x^4y^2', 'What is left over': '18x', 'Outside the root': '6x^2|y|', 'Inside the root': '18x' });
    await s.submit();
    const translate = s.page.getByRole('button', { name: 'Translate the feedback' }).first();
    check(await translate.count() > 0, 'the feedback offers Translate');
    if (await translate.count()) {
      await translate.click();
      await s.page.waitForTimeout(600);
      const spanish = await s.page.locator('[data-translated-text][lang="es"]').first().innerText().catch(() => '');
      check(/cuadrado perfecto/.test(spanish), `the fix list is shown in Spanish ("${spanish.slice(0, 140)}")`);
      check(/18x|18\s*x|18𝑥/.test(spanish.replace(/\s+/g, ' ')) || spanish.includes('18'), 'its mathematics is kept');
      await shot(s.page, 'translated');
    }
    check(s.errors.length === 0, `no page error (${s.errors.join(' | ')})`);
    await s.page.close();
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
console.log(findings.length ? `\n${findings.length} finding(s):\n  ${findings.join('\n  ')}` : `\nEvery Radical Workshop journey passed (${RUN.join(', ')}).`);
process.exit(findings.length ? 1 : 0);
