/*
 * GAPS OUR OWN ACCESSIBILITY REPORT NAMED, OR MISSED (docs/accessibility/VPAT_2.5_WCAG_MathMaster.md), closed and held.
 *
 *   2.5.3  a control's spoken name starts with the words it shows: "Combine with another account" (Accounts)
 *   2.2.2  a mark that blinks on its own stops within five seconds: Live Challenge's status dot, read on the
 *          teacher's round (the student's screens draw it by the same rule)
 *   1.4.1, 1.3.3, 3.3.1  the area model says which cells are wrong in words, and to a screen reader, not by red alone
 *
 *   TEACHER_HARNESS_ORIGIN (default http://127.0.0.1:5188), AUDIT_ORIGIN (default http://127.0.0.1:5199),
 *   PLAYWRIGHT_MODULE / CHROMIUM_PATH as the certification.
 */
import assert from 'node:assert/strict';
import { newScreenContext } from './accessibilityCertification.mjs';
import { TEACHER_SCREENS } from './accessibilityTeacherScreens.mjs';

const origins = {
  app: process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188',
  audit: process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5199',
};
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const launch = {};
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launch.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launch);

const onScene = async (screens, screenId, sceneIds, run) => {
  const screen = screens.find((entry) => entry.id === screenId);
  const context = await newScreenContext(browser, screen, { viewport: { width: 1366, height: 768 }, reducedMotion: 'no-preference' });
  try {
    const page = await context.newPage();
    if (screen.open) await screen.open(page, origins);
    let first = true;
    for (const id of sceneIds) {
      await screen.scenes.find((scene) => scene.id === id).run(page, origins, { first });
      first = false;
    }
    return await run(page);
  } finally {
    await context.close();
  }
};

const stillBlinking = async (page) => {
  const blinking = () => page.evaluate(() => document.getAnimations()
    .filter((animation) => animation.animationName === 'mmShellPulse' && animation.playState === 'running').length);
  const drawn = await page.locator('.mm-shell-pulse').count();
  await page.waitForTimeout(5000);
  return { drawn, after5s: await blinking() };
};
const blinkStops = ({ drawn, after5s }) => {
  assert.ok(drawn > 0, 'the screen draws the mark this reads');
  assert.equal(after5s, 0, `${after5s} mark(s) still blink after five seconds`);
};

const CASES = {
  'Accounts: "Combine with another account" is said as it is shown (2.5.3)': () => onScene(TEACHER_SCREENS, 'teacher-admin', ['accounts'], async (page) => {
    await page.getByRole('button', { name: /^Combine/ }).first().waitFor({ timeout: 60_000 });
    const names = await page.getByRole('button', { name: /^Combine/ }).evaluateAll((buttons) => buttons.map((button) => ({
      shown: button.innerText.replace(/…$/, '').trim(), said: button.getAttribute('aria-label') || button.innerText,
    })));
    assert.ok(names.length > 1, 'the accounts are listed');
    for (const { shown, said } of names) assert.ok(said.startsWith(shown), `it shows "${shown}" and is called "${said}"`);
    assert.equal(new Set(names.map(({ said }) => said)).size, names.length, 'and each still names its student');
  }),
  'Live Challenge, the teacher\'s round: the status dot stops blinking (2.2.2)': () => onScene(TEACHER_SCREENS, 'teacher-live-challenge', ['setup', 'lobby', 'round'], async (page) => blinkStops(await stillBlinking(page))),
  'The area model says which cells are wrong, in words and to a screen reader (1.4.1, 1.3.3, 3.3.1)': async () => {
    const spec = { mode: 'multiplyArea', leftFactor: 'x + 2', rightFactor: 'x + 3', prompt: 'Multiply.' };
    const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    try {
      const page = await context.newPage();
      await page.goto(`${origins.audit}/tests/browser/keyboardSweep.html?tool=polynomialWorkshop&spec=${encodeURIComponent(JSON.stringify(spec))}`, { timeout: 180_000 });
      const box = (name) => page.locator(`math-field[aria-label^="${name}"]`).first();
      await box('Row 1, column 1').waitFor({ timeout: 180_000 });
      const typed = { 'Row 1, column 1': 'x^2', 'Row 1, column 2': '3', 'Row 2, column 1': '2x', 'Row 2, column 2': '5', 'Product in simplest form': 'x' };
      const submit = async (values) => {
        for (const [name, value] of Object.entries(values)) {
          await box(name).evaluate((field, text) => { field.setValue(text); field.dispatchEvent(new Event('input', { bubbles: true })); }, value);
        }
        await page.getByRole('button', { name: /^Submit/ }).first().click();
        await page.getByText(/multiply the signs and the numbers/).first().waitFor({ timeout: 30_000 });
      };
      await submit(Object.fromEntries(Object.keys(typed).map((name) => [name, '7'])));
      assert.match(await page.locator('body').innerText(), /Check every cell: multiply/, 'four wrong cells of four are not listed one by one');
      await submit(typed);
      assert.match(await page.locator('body').innerText(), /Check row 1, column 2; row 2, column 2: multiply/);
      const invalid = await page.locator('math-field[aria-invalid="true"]').evaluateAll((fields) => fields.map((field) => field.getAttribute('aria-label').split(':')[0]));
      assert.deepEqual(invalid, ['Row 1, column 2', 'Row 2, column 2', 'Product in simplest form']);
    } finally {
      await context.close();
    }
  },
};

let failed = 0;
for (const [name, run] of Object.entries(CASES)) {
  try {
    await run();
    console.log(`ok   ${name}`);
  } catch (error) {
    failed += 1;
    console.log(`FAIL ${name}\n     ${error.message.split('\n').slice(0, 6).join('\n     ')}`);
  }
}
await browser.close();
if (failed) process.exitCode = 1;
else console.log('accessibilityReportGaps: all checks passed');
