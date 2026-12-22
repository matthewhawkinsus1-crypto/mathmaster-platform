/*
 * THE REAL LESSON WITH PLANE SPACE ON, IN A BROWSER AT 1366x768.
 * "3×3 Systems: Planes & Elimination" (docs/assignments), imported the way a
 * teacher's paste is and mounted through QuestionEngine, on a dev server whose
 * build constant turns the switch on:
 *
 *   npx vite --config tests/browser/planeSpaceOn.vite.config.mjs --host 127.0.0.1 --port 5198 --strictPort &
 *   node tests/browser/planeSpaceLesson.mjs            (SHOTS=<folder> to write the pictures)
 *
 *   CLASSWORK 1  is "Build it": by the keyboard alone, three stacked planes are
 *                brought to one point and marked right.
 *   PRACTICE 4   is "Turn the planes" on the lesson's own system: by the mouse
 *                alone, eight moves leave x, y and z each alone, and it is
 *                marked right. The solution's numbers are nowhere on the page
 *                until the student's own moves produce them.
 *   BOTH         fit between the app's bars with the lesson's own words above them.
 *   CLASSWORK 3 and the exit ticket's second question are still the written
 *                reflection, four options, the right one not first.
 */
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const origin = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5198';
const shots = process.env.SHOTS || null;
const launchOptions = {};
if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launchOptions);
if (shots) mkdirSync(shots, { recursive: true });

const ROOT = '.mm-plane-space';
const open = async (id, waitFor = `${ROOT} canvas`) => {
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, deviceScaleFactor: shots ? 2 : 1 });
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error?.message || error)));
  await page.goto(`${origin}/tests/browser/planeSpace.html?lesson=${id}&shell=app`, { waitUntil: 'networkidle' });
  await page.locator(waitFor).first().waitFor();
  await page.waitForTimeout(400);
  return { page, errors };
};
const shot = async (page, name) => { if (shots) await page.screenshot({ path: path.join(shots, `${name}.png`) }); };
const graded = (page) => page.evaluate(() => window.__mmGraded);
const question = (page) => page.evaluate(() => window.__mmQuestion);

/**
 * With the lesson's own (longer) words in the sticky task above it, the picture and every control,
 * Submit included, are still on screen at once between the app's bars. The same measure as
 * planeSpaceFit.mjs, which holds it for the short sample items in every theme.
 */
const assertFits = async (page, label) => {
  await page.evaluate((root) => {
    const tool = document.querySelector(root);
    window.scrollTo(0, tool.getBoundingClientRect().top + window.scrollY - 300);
    const under = Math.max(document.querySelector('.mathmaster-desktop-question-anchor')?.getBoundingClientRect().bottom || 0, document.querySelector('.mathmaster-assignment-unified-nav').getBoundingClientRect().bottom);
    window.scrollBy(0, tool.getBoundingClientRect().top - under - 6);
  }, ROOT);
  await page.waitForTimeout(350);
  const found = await page.evaluate((root) => {
    const box = (selector) => document.querySelector(selector)?.getBoundingClientRect() || null;
    const top = Math.max(box('.mathmaster-assignment-unified-nav').bottom, box('.mathmaster-desktop-question-anchor')?.bottom || 0);
    const bottom = box('.mathmaster-desktop-action-bar')?.top ?? window.innerHeight;
    const outside = [...document.querySelector(root).querySelectorAll('canvas, button, output, [data-plane-space-description], [data-plane-space-log], [data-plane-space-preview]')]
      .map((element) => ({ name: (element.getAttribute('aria-label') || element.textContent || element.tagName).trim().slice(0, 40), box: element.getBoundingClientRect() }))
      .filter(({ box: at }) => at.top < top - 1 || at.bottom > bottom + 1 || at.left < 0 || at.right > window.innerWidth)
      .map(({ name, box: at }) => `${name} (${Math.round(at.top)} to ${Math.round(at.bottom)})`);
    return { top: Math.round(top), bottom: Math.round(bottom), outside, sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth };
  }, ROOT);
  assert.deepEqual(found.outside, [], `${label}: outside the room the app's bars leave (${found.top} to ${found.bottom})`);
  assert.ok(found.sideways <= 0, `${label}: nothing scrolls sideways`);
};

/* ------------------------------------------------- classwork 1: Build it, by keyboard */
{
  const { page, errors } = await open('3x3-d1-cw-1');
  const asked = await question(page);
  assert.equal(asked.type, 'planeSpace');
  assert.equal(asked.mode, 'build');
  assert.equal(asked.activityRole, 'classwork');
  assert.equal(await page.locator(ROOT).getAttribute('data-plane-space-mode'), 'build');
  assert.match(await page.locator('body').innerText(), /Build it\. The three planes start out stacked like floors/);
  assert.doesNotMatch(await page.locator('body').innerText(), /A different point on each plane|Three separate intercepts/, 'nothing of the multiple-choice form is on the page');
  assert.equal(await page.locator(ROOT).getAttribute('data-plane-space-meeting'), 'none');
  await assertFits(page, 'classwork 1');
  // The keyboard alone: focus is moved to a control and Enter presses it.
  const press = async (selector, times = 1) => {
    await page.locator(selector).focus();
    for (let count = 0; count < times; count += 1) await page.keyboard.press('Enter');
    await page.waitForTimeout(120);
  };
  // A: x = 1.  B: y = 2.  C stays z = 3.
  await press('[data-plane-space-choose="A"]');
  await press('[data-plane-space-stepper="x"] [data-step="up"]');
  await press('[data-plane-space-stepper="z"] [data-step="down"]');
  await press('[data-plane-space-stepper="d"] [data-step="up"]', 4);
  await press('[data-plane-space-choose="B"]');
  await press('[data-plane-space-stepper="y"] [data-step="up"]');
  await press('[data-plane-space-stepper="z"] [data-step="down"]');
  await press('[data-plane-space-stepper="d"] [data-step="up"]', 2);
  assert.deepEqual(JSON.parse(await page.locator(ROOT).getAttribute('data-plane-space-planes')), [[1, 0, 0, 1], [0, 1, 0, 2], [0, 0, 1, 3]]);
  assert.equal(await page.locator(ROOT).getAttribute('data-plane-space-meeting'), 'point');
  assert.match(await page.locator('[data-plane-space-description]').innerText(), /All three meet in one point\./);
  await shot(page, 'lesson-cw-1-built');
  await press('[data-plane-space-submit]');
  await page.waitForFunction(() => window.__mmGraded.length === 1);
  const [sent] = await graded(page);
  assert.equal(sent.isCorrect, true);
  assert.deepEqual(errors, []);
  await page.close();
}

/* --------------------------------------------- practice 4: Turn the planes, by mouse */
{
  const { page, errors } = await open('3x3-d1-pr-4');
  const asked = await question(page);
  assert.equal(asked.type, 'planeSpace');
  assert.equal(asked.mode, 'turn');
  assert.equal(asked.activityRole, 'practice');
  assert.deepEqual(asked.system, { A: [2, 3, -1, 9], B: [3, -2, 2, -3], C: [1, 4, 3, 6] });
  assert.equal(Object.keys(asked).some((key) => /answer|solution|expected/i.test(key)), false, 'the question in the browser holds no key');
  const words = await page.locator('body').innerText();
  assert.match(words, /Turn the planes\. Add a multiple of one equation to another/);
  assert.match(words, /2x \+ 3y \u2212 z = 9/);
  assert.doesNotMatch(words, /The three planes share one common point|share no common point/, 'nothing of the multiple-choice form is on the page');
  assert.doesNotMatch(words, /\(1, 2, \u22121\)|x = 1\b|y = 2\b|z = \u22121\b/, 'the solution is not on the page before the student finds it');
  await assertFits(page, 'practice 4');
  const click = (selector) => page.locator(selector).click();
  const add = async (target, source, k) => {
    await click(`[data-plane-space-choose="${target}"]`);
    await click(`[data-plane-space-partner="${source}"]`);
    for (let count = 0; count < Math.abs(k); count += 1) await click(`[data-plane-space-dial="${k < 0 ? 'down' : 'up'}"]`);
    await click('[data-plane-space-lock]');
    await page.waitForTimeout(150);
  };
  const divide = async (target) => { await click(`[data-plane-space-choose="${target}"]`); await click('[data-plane-space-divide]'); await page.waitForTimeout(150); };
  await add('A', 'C', -2);
  await add('B', 'C', -3);
  await divide('B');
  await add('A', 'B', 7);
  await divide('A');
  await add('B', 'A', -2);
  await add('C', 'A', -4);
  await add('C', 'B', -3);
  assert.deepEqual(JSON.parse(await page.locator(ROOT).getAttribute('data-plane-space-planes')), [[0, 1, 0, 2], [0, 0, 1, -1], [1, 0, 0, 1]]);
  assert.equal(await page.locator(ROOT).getAttribute('data-plane-space-moves'), '8');
  await assertFits(page, 'practice 4, solved, eight moves in the log');
  await shot(page, 'lesson-pr-4-solved');
  await click('[data-plane-space-submit]');
  await page.waitForFunction(() => window.__mmGraded.length === 1);
  const [sent] = await graded(page);
  assert.equal(sent.isCorrect, true);
  // The server's reading of the moves: each letter alone, every move legal, all eight listed.
  assert.deepEqual(sent.parts.map((part) => [part.id, part.isCorrect]), [['alone-x', true], ['alone-y', true], ['alone-z', true], ['legal', true], ['last-form', true], ['moves-1', true]]);
  assert.equal(sent.parts.find((part) => part.id === 'last-form').response, 'A: y = 2; B: z = \u22121; C: x = 1');
  assert.equal(sent.parts.find((part) => part.id === 'legal').response, '8 moves, each a legal one.');
  assert.deepEqual(errors, []);
  await page.close();
}

/* ------------------------------- the two that stay: written reflection, right one not first */
for (const [id, right] of [['3x3-d1-cw-3', 'The ordered triple satisfies all three equations, so the point lies on all three planes.'], ['3x3-d1-dol-2', 'Its coordinates make all three equations true at the same time.']]) {
  const { page, errors } = await open(id, 'body');
  const asked = await question(page);
  assert.equal(asked.type, 'systemsWorkspace');
  assert.equal(asked.mode, 'spatial');
  const [field] = asked.answerFields;
  assert.equal(field.answer, right);
  assert.ok(field.options.indexOf(right) > 0, `${id}: the right option is not first`);
  assert.equal(await page.locator(ROOT).count(), 0, `${id} is not a Plane Space item`);
  await page.close();
  assert.deepEqual(errors.filter((error) => !/WebGL|three/i.test(error)), [], id);
}

await browser.close();
console.log('The real lesson with Plane Space on: Build it by keyboard, Turn the planes by mouse, and the two written reflections all passed at 1366x768.');
