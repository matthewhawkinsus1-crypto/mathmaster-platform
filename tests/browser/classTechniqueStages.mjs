/*
 * THE TEACHER'S CLASS VIEW OF A CALCULATOR TECHNIQUE ITEM, IN A REAL BROWSER
 * — WITH THE SWITCH ON (T5; listClassTechniqueStages). Real Chromium,
 * 1366×768 and 390×844, the panel mounted alone (classTechniqueStages.html) on
 * a dev server whose build constant turns the switch on:
 *
 *   npx vite --config tests/browser/calculatorTechniqueOn.vite.config.mjs --host 127.0.0.1 --port 5199 --strictPort &
 *   node tests/browser/classTechniqueStages.mjs          (SHOTS=docs/design/calculator-techniques to write the pictures)
 *
 * By keyboard only: the panel asks nothing until the teacher presses "Count
 * the stages"; it then shows, per technique question, each stage's counts in
 * a table; it says a technique question is not recovered from a draft; a
 * refusal is announced. Nothing scrolls the page sideways on a phone.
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
if (shots) mkdirSync(shots, { recursive: true });

const open = async (viewport, query = '') => {
  const page = await browser.newPage({ viewport, deviceScaleFactor: shots ? 2 : 1 });
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error?.message || error)));
  await page.goto(`${origin}/tests/browser/classTechniqueStages.html${query}`, { waitUntil: 'networkidle' });
  await page.locator('[data-class-technique-stages]').waitFor();
  return { page, errors };
};

for (const [width, height, device] of [[1366, 768, 'laptop'], [390, 844, 'phone']]) {
  const at = `${width}x${height}`;
  const { page, errors } = await open({ width, height });
  assert.equal(await page.locator('[data-technique-question]').count(), 0, `${at}: nothing is asked before the teacher presses the button`);
  assert.match(await page.locator('[data-class-technique-stages]').innerText(), /not recovered from a saved draft/, `${at}: the page says a technique question is not recovered from a draft`);
  if (shots) await page.screenshot({ path: path.join(shots, `class-stages-start-${device}.png`) });

  // Keyboard: Tab to the button, Enter.
  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement?.textContent), 'Count the stages', `${at}: the button is the first stop`);
  await page.keyboard.press('Enter');
  await page.locator('[data-technique-question]').first().waitFor();
  assert.equal(await page.locator('[data-technique-question]').count(), 2, `${at}: both technique questions, not the ordinary one`);

  const first = page.locator('[data-technique-question="1"]');
  assert.match(await first.innerText(), /Question 2: Solve by graphing each side/);
  assert.match(await first.innerText(), /12 students answered; 8 did every stage\./);
  assert.match(await first.innerText(), /1 grade was changed by a teacher/);
  const cells = async (stage) => (await first.locator(`[data-technique-stage="${stage}"] td`).allInnerTexts()).map(Number);
  assert.deepEqual(await cells('left-graphed'), [10, 2]);
  assert.deepEqual(await cells('crossing-read'), [8, 4]);
  assert.deepEqual(await cells('answer-from-point'), [12, 0]);
  assert.match(await page.locator('[data-technique-question="2"]').innerText(), /9 students answered/);

  // The tables scroll by keyboard (a region with a tab stop) and the page itself never scrolls sideways.
  assert.equal(await page.locator('[data-technique-question] [role="region"][tabindex="0"]').count(), 2);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${at}: no sideways scroll`);
  assert.equal(await page.evaluate(() => document.activeElement?.textContent), 'Count again', `${at}: focus stays on the button`);
  if (shots) await page.screenshot({ path: path.join(shots, `class-stages-counts-${device}.png`), fullPage: true });
  assert.deepEqual(errors, []);
  await page.close();

  const refused = await open({ width, height }, '?fail=1');
  await refused.page.keyboard.press('Tab');
  await refused.page.keyboard.press('Enter');
  await refused.page.locator('[data-class-technique-error]').waitFor();
  assert.equal(await refused.page.locator('[role="alert"]').innerText(), 'Calculator technique trainings are off.');
  assert.deepEqual(refused.errors, []);
  await refused.page.close();
  console.log(`ok ${at}`);
}
await browser.close();
console.log('class technique stages: ok');
