/*
 * A CALCULATOR TECHNIQUE ITEM, IN A REAL BROWSER — WITH THE SWITCH ON
 * (docs/plans/2026-12-17-staar-calculator-technique-trainings.md; G1, solve
 * by graphing each side). Real Chromium, 1366×768 and 390×844, the item
 * mounted through QuestionEngine (calculatorTechnique.html) on a dev server
 * whose build constant turns the switch on:
 *
 *   npx vite --config tests/browser/calculatorTechniqueOn.vite.config.mjs --host 127.0.0.1 --port 5199 --strictPort &
 *   node tests/browser/calculatorTechnique.mjs            (SHOTS=docs/design to write the pictures)
 *
 * Learn mode, entirely by keyboard: the question's own graphing calculator
 * opens from the work bar; typing in a line records NOTHING (no keystroke
 * reaches the record) until the line is left; the equation is split into its
 * two sides; the window is set to show the crossing; the crossing's gray point
 * is read by its button; the answer is typed; each stage ticks as it is done;
 * Check sends only the calculator's state and the named actions, and the
 * result names each stage. Show mode lists the routine and ticks nothing. A
 * grade 7 class gets no calculator (the rule is not overridden), and neither
 * does an assessment context.
 */
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const origin = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5199';
const shots = process.env.SHOTS || null;
const launchOptions = {};
if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launchOptions);

const PANEL = '[data-graphing-calculator]';
const BAR = 'button.mathmaster-work-bar-tool';
const NAMED = new Set(['line-added', 'line-edited', 'line-split', 'window-set', 'zoom-fit', 'table-opened', 'point-tapped']);
const url = (query) => `${origin}/tests/browser/calculatorTechnique.html?${query}`;
if (shots) mkdirSync(shots, { recursive: true });

const open = async (viewport, query) => {
  const page = await browser.newPage({ viewport, deviceScaleFactor: shots ? 2 : 1 });
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error?.message || error)));
  await page.goto(url(query), { waitUntil: 'networkidle' });
  await page.locator('[data-technique-checklist]').waitFor();
  return { page, errors };
};
const actions = (page) => page.locator('[data-technique-checklist]').getAttribute('data-technique-actions');
const done = (page) => page.locator('[data-technique-stage]').evaluateAll((items) => Object.fromEntries(items.map((item) => [item.dataset.techniqueStage, item.dataset.techniqueStageDone])));
const shot = async (page, name) => {
  if (shots) await page.screenshot({ path: path.join(shots, `${name}.png`), fullPage: false });
};
const focusAndPress = async (page, locator, key = 'Enter') => {
  await locator.focus();
  await page.keyboard.press(key);
};

for (const [width, height, device] of [[1366, 768, 'laptop'], [390, 844, 'phone']]) {
  const at = `${width}x${height}`;
  const { page, errors } = await open({ width, height }, 'mode=learn&role=practice');
  assert.equal(await page.locator('[data-technique-checklist]').getAttribute('data-technique-checklist'), 'learn');
  assert.equal(await actions(page), '', `${at}: nothing recorded before the student starts`);
  assert.deepEqual(Object.values(await done(page)), ['false', 'false', 'false', 'false', 'false']);
  await shot(page, `calculator-technique-learn-start-${device}`);

  // The question's own graphing calculator, by keyboard.
  const opener = page.locator(`${BAR}[aria-label="Graphing calculator"]`);
  assert.equal(await opener.count(), 1, `${at}: the item uses the question's graphing calculator`);
  await focusAndPress(page, opener);
  await page.locator(PANEL).waitFor();
  await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Line 1');

  // NO KEYSTROKES: typing in a line records nothing, key by key.
  for (const key of '0.4x+15=55') {
    await page.keyboard.type(key);
    assert.equal(await actions(page), '', `${at}: the key "${key}" reached the record`);
  }
  // Leaving the line closes the step: one named action.
  await page.keyboard.press('Tab');
  await page.waitForFunction(() => document.querySelector('[data-technique-checklist]')?.dataset.techniqueActions === 'line-added');

  // Split the equation into its two sides (the button, by keyboard).
  await focusAndPress(page, page.locator('[data-graphing-split]'));
  await page.waitForFunction(() => /line-split/.test(document.querySelector('[data-technique-checklist]')?.dataset.techniqueActions || ''));
  await page.waitForFunction(() => document.querySelector('[data-technique-stage="right-graphed"]')?.dataset.techniqueStageDone === 'true');
  assert.equal((await done(page))['left-graphed'], 'true', `${at}: left side ticked`);
  assert.equal((await done(page))['window-shows-crossing'], 'false', `${at}: the default window does not show (100, 55)`);

  // The window, set to show the crossing (the settings form, by keyboard).
  await focusAndPress(page, page.locator('[data-graphing-settings-toggle]'));
  for (const [key, value] of [['xMin', '0'], ['xMax', '150'], ['yMin', '0'], ['yMax', '80']]) {
    const field = page.locator(`[data-graphing-window-field="${key}"]`);
    await field.focus();
    await field.press('ControlOrMeta+a');
    await page.keyboard.type(value);
  }
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.querySelector('[data-technique-stage="window-shows-crossing"]')?.dataset.techniqueStageDone === 'true');
  const settingsDone = page.locator('[data-graphing-window]').getByRole('button', { name: 'Done' });
  if (await settingsDone.count()) await focusAndPress(page, settingsDone);

  // The crossing's gray point, read by its button (the keyboard's way to a tap).
  const crossing = page.locator('[data-graphing-points] button[aria-label="Intersection of lines 1 and 2: (100, 55)"]');
  await crossing.waitFor({ timeout: 10000 }).catch(async (error) => {
    console.error(at, 'points:', await page.locator('[data-graphing-points] button').evaluateAll((buttons) => buttons.map((entry) => entry.getAttribute('aria-label'))));
    throw error;
  });
  await focusAndPress(page, crossing);
  await page.waitForFunction(() => document.querySelector('[data-technique-stage="crossing-read"]')?.dataset.techniqueStageDone === 'true');
  await shot(page, `calculator-technique-learn-calculator-${device}`);

  // Close the calculator; type the answer.
  await page.locator(PANEL).getByRole('button', { name: 'Close graphing calculator' }).click();
  await page.waitForFunction((selector) => !document.querySelector(selector), PANEL);
  const answer = page.locator('[data-technique-answer]');
  await answer.focus();
  await page.keyboard.type('100');
  await page.waitForFunction(() => document.querySelector('[data-technique-stage="answer-from-point"]')?.dataset.techniqueStageDone === 'true');
  assert.match(await page.locator('[data-technique-coach]').textContent(), /Every step of the routine is done/);
  await shot(page, `calculator-technique-learn-ready-${device}`);

  // Check.
  const recorded = (await actions(page)).split(',');
  recorded.forEach((type) => assert.ok(NAMED.has(type), `${at}: "${type}" is not a named action`));
  await page.locator('[data-technique-answer]').press('Enter');
  await page.waitForFunction(() => window.__mmGraded.length === 1, null, { timeout: 10000 });
  const graded = await page.evaluate(() => window.__mmGraded[0]);
  assert.equal(graded.isCorrect, true, `${at}: every stage, full credit`);
  await page.locator('[data-technique-result]').waitFor();
  const resultStages = await page.locator('[data-technique-result-stage]').evaluateAll((items) => items.map((item) => [item.dataset.techniqueResultStage, item.dataset.passed]));
  assert.deepEqual(resultStages.map(([, passed]) => passed), ['true', 'true', 'true', 'true', 'true']);
  // What was sent is the state and the named actions: nothing that looks like a key press.
  const sent = JSON.stringify(graded);
  assert.doesNotMatch(sent, /"key"|keydown|keystroke/i, `${at}: no keystroke in the submission`);
  await shot(page, `calculator-technique-learn-result-${device}`);
  assert.deepEqual(errors, [], `${at}: no page errors`);
  await page.close();

  // Show mode: the routine is listed and nothing ticks.
  const showPage = await open({ width, height }, 'mode=show&role=practice');
  assert.equal(await showPage.page.locator('[data-technique-checklist]').getAttribute('data-technique-checklist'), 'show');
  assert.equal(await showPage.page.locator('[data-technique-stage-done]').count(), 0, `${at}: Show mode ticks nothing`);
  assert.equal(await showPage.page.locator('[data-technique-coach]').count(), 0, `${at}: and coaches nothing`);
  await shot(showPage.page, `calculator-technique-show-${device}`);
  await showPage.page.close();

  // The calculator rule is not overridden: a grade 7 class gets no calculator at all.
  const grade7 = await open({ width, height }, 'mode=learn&role=practice&course=grade7');
  assert.equal(await grade7.page.locator(`${BAR}[aria-label="Graphing calculator"]`).count(), 0, `${at}: grade 7, no graphing calculator`);
  assert.equal(await grade7.page.locator(`${BAR}[aria-label="Calculator"]`).count(), 0, `${at}: grade 7, no calculator of any kind`);
  await grade7.page.close();
  // Nor does an assessment context get the item's graphing calculator.
  const secure = await open({ width, height }, 'mode=learn&role=practice&ctx=sat');
  assert.equal(await secure.page.locator(`${BAR}[aria-label="Graphing calculator"]`).count(), 0, `${at}: an assessment context, no graphing calculator`);
  await secure.page.close();
  console.log(`ok ${at}: learn by keyboard, no keystrokes recorded, show, grade 7 and an assessment context`);
}

await browser.close();
console.log('calculator technique journey: all passed');
