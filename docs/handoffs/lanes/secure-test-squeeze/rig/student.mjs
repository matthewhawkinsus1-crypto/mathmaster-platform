// Signs a made-up student in, opens their practice test, and waits until the question is really on the screen.
import fs from 'node:fs';
export const APP = process.env.APP || 'http://127.0.0.1:5299/';
export const school = JSON.parse(fs.readFileSync('/tmp/local-rig-school.json', 'utf8'));
export const LAUNCH = { calculator: '[data-graphing-calculator-launcher]', sheet: '[data-sat-reference-launcher]' };
export const PANEL = { calculator: '[data-exam-tool-panel="graphingCalculator"]', sheet: '[data-exam-tool-panel="referenceSheet"]' };
export const signIn = async (page, studentId) => {
  page.setDefaultTimeout(20000);
  await page.goto(APP, { timeout: 90000 });
  await page.fill('input[name=studentId]', studentId, { timeout: 90000 }); await page.fill('input[name=passcode]', '2580'); await page.locator('.mm-login__submit').click();
  const first = page.locator('input[name=classCode]');
  await Promise.race([first.waitFor(), page.locator('nav[aria-label="Student navigation"]').first().waitFor()]);
  if (await first.isVisible().catch(() => false)) { await page.fill('input[name=classCode]', school.classCode); await page.fill('input[name=confirmPasscode]', '2580'); await page.locator('.mm-login__submit').click(); await page.locator('nav[aria-label="Student navigation"]').first().waitFor({ timeout: 60000 }); }
};
export const openTest = async (page) => {
  await page.goto(`${APP}tests`);
  await page.getByRole('button', { name: /^(Start|Resume|Continue)/ }).first().click({ timeout: 60000 });
  const start = page.getByRole('button', { name: /^(Start|Resume) (practice )?test/i });
  await start.waitFor(); await start.click();
  await page.locator('[data-secure-question-column] main').waitFor({ timeout: 60000 });
};
export const goTo = async (page, index) => {
  await page.locator('[data-secure-exam-header] button[aria-controls="secure-question-list"], [data-secure-exam-header] button[aria-expanded]').first().click();
  await page.locator('[data-secure-navigator] section button').nth(index).click();
  await page.locator('[data-secure-navigator]').waitFor({ state: 'detached' }).catch(() => page.locator('[data-secure-navigator]').getByRole('button', { name: 'Close' }).click());
  await page.waitForTimeout(700);
};
// The card is the bordered box the question sits in; `text` is how wide the question's own words can run.
export const measure = (page) => page.evaluate(() => {
  const box = (n) => { const r = n?.getBoundingClientRect(); return r ? { left: Math.round(r.left), right: Math.round(r.right), width: Math.round(r.width), top: Math.round(r.top) } : null; };
  const column = document.querySelector('[data-secure-question-column]'); const main = column.querySelector('main'); const css = getComputedStyle(column);
  const card = main.querySelector(':scope > section') || main.firstElementChild;
  return { root: box(document.getElementById('root')), column: box(column), pad: [css.paddingLeft, css.paddingRight], main: box(main), card: box(card), calculator: box(document.querySelector('[data-exam-tool-panel="graphingCalculator"]')), sheet: box(document.querySelector('[data-exam-tool-panel="referenceSheet"]')), sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth };
});
