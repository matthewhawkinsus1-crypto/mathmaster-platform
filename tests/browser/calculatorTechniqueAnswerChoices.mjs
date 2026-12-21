/*
 * G9, TEST THE ANSWER CHOICES (evidence only), IN A REAL BROWSER — WITH THE
 * SWITCH ON. Real Chromium, 1366×768 and 390×844: an ordinary multiple-choice
 * item (calculatorTechnique.html?item=mc) in the real QuestionEngine, on a dev
 * server whose build constant turns the switch on:
 *
 *   npx vite --config tests/browser/calculatorTechniqueOn.vite.config.mjs --host 127.0.0.1 --port 5199 --strictPort &
 *   node tests/browser/calculatorTechniqueAnswerChoices.mjs
 *
 * By keyboard: the question's graphing calculator opens from the work bar; two
 * choices are tried as substitutions, 3(2)+2 and 3(4)+2; the calculator is
 * closed; the choice is picked and submitted. The submission's supportUsage
 * carries { techniqueId: 'testTheAnswerChoices', choicesChecked: 2 } beside
 * calculatorUsed, and nothing that looks like a key press. Without the
 * calculator nothing is kept; under an assessment context no graphing
 * calculator is offered, so nothing can be.
 */
import assert from 'node:assert/strict';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const origin = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5199';
const launchOptions = {};
if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launchOptions);
const PANEL = '[data-graphing-calculator]';
const BAR = 'button.mathmaster-work-bar-tool';

const open = async (viewport, query) => {
  const page = await browser.newPage({ viewport });
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error?.message || error)));
  await page.goto(`${origin}/tests/browser/calculatorTechnique.html?item=mc&role=practice${query}`, { waitUntil: 'networkidle' });
  await page.getByRole('radio', { name: '4' }).waitFor();
  return { page, errors };
};
const pickAndSubmit = async (page) => {
  await page.getByRole('radio', { name: '4' }).focus();
  await page.keyboard.press('Enter');
  await page.locator('button.mathmaster-bar-submit').focus();
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.__mmGraded.length === 1, null, { timeout: 10000 });
  return page.evaluate(() => window.__mmGraded[0]);
};

for (const [width, height] of [[1366, 768], [390, 844]]) {
  const at = `${width}x${height}`;
  const { page, errors } = await open({ width, height }, '');
  const opener = page.locator(`${BAR}[aria-label="Graphing calculator"]`);
  assert.equal(await opener.count(), 1, `${at}: the item's graphing calculator is offered`);
  await opener.focus();
  await page.keyboard.press('Enter');
  await page.locator(PANEL).waitFor();
  await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Line 1');
  await page.keyboard.type('3(2)+2');
  // Enter starts the next line, as on a handheld.
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Line 2');
  await page.keyboard.type('3(4)+2');
  await page.keyboard.press('Tab');
  await page.locator(PANEL).getByRole('button', { name: 'Close graphing calculator' }).focus();
  await page.keyboard.press('Enter');
  await page.waitForFunction((selector) => !document.querySelector(selector), PANEL);

  const graded = await pickAndSubmit(page);
  assert.equal(graded.isCorrect, true, `${at}: the answer is graded as before`);
  assert.equal(graded.supportUsage.calculatorUsed, true);
  assert.deepEqual(graded.supportUsage.calculatorTechniqueEvidence, { techniqueId: 'testTheAnswerChoices', choicesChecked: 2 }, `${at}: two choices tried`);
  assert.doesNotMatch(JSON.stringify(graded), /"key"|keydown|keystroke|3\(2\)\+2/i, `${at}: no key press and no line text in the submission`);
  assert.deepEqual(errors, []);
  await page.close();

  // No calculator, no evidence.
  const plain = await open({ width, height }, '');
  const plainGraded = await pickAndSubmit(plain.page);
  assert.equal('calculatorTechniqueEvidence' in (plainGraded.supportUsage || {}), false, `${at}: nothing kept without the calculator`);
  await plain.page.close();

  // An assessment context: no graphing calculator is offered at all.
  const assessed = await open({ width, height }, '&ctx=sat');
  assert.equal(await assessed.page.locator(`${BAR}[aria-label="Graphing calculator"]`).count(), 0, `${at}: no graphing calculator under an assessment context`);
  await assessed.page.close();
  console.log(`ok ${at}`);
}
await browser.close();
console.log('G9 answer choices evidence: ok');
