/*
 * A TAP ON THE WORK IS NOT LOST BECAUSE THE LANGUAGE TOOLS ARRIVED (a slow phone, a student whose own plan gives them one).
 *
 * Their row ("Language tools: Vocabulary") is a file of its own, and it came after the question: the work under it
 * moved down 44 pixels, and a finger that was on an operation came up on something else. Nothing happened.
 *
 * Here the row's file is held back until a finger is down on Divide, then let through before the finger comes up:
 * the operation is chosen, and neither it nor the button moves. On two phones, one of them again with a second tool that takes
 * the row to two lines, and on a laptop.
 *
 *   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
 *   node tests/browser/languageToolsKeepTheirPlace.mjs [--shots=<dir>]
 *
 * For a built copy, TEACHER_HARNESS_ORIGIN is its address, with the harness page copied to its index.html (the
 * question is opened by its own address).
 */
import { newSchoolContext } from './teacherWorkflow/schoolClock.mjs';

const { chromium } = await import('./guardedBrowser.mjs');

const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const shots = process.argv.find((arg) => arg.startsWith('--shots='))?.slice(8);
const QUERY = 'as=student&studentId=910002&questions=runtime';
const DEVICES = {
  'phone 390': { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true },
  'phone 320': { viewport: { width: 320, height: 640 }, hasTouch: true, isMobile: true },
  // A device with a voice has Read aloud too: the row is two lines here.
  'phone 320, with a voice': { voice: true, viewport: { width: 320, height: 640 }, hasTouch: true, isMobile: true },
  'laptop': { viewport: { width: 1366, height: 768 }, hasTouch: true },
};
const TRAY = '[data-student-support-tray]';

const browser = await chromium.launch();
let failed = 0;
const check = (ok, label, detail = '') => {
  if (!ok) failed += 1;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail ? ` (${detail})` : ''}`);
};

for (const [name, { voice = false, ...device }] of Object.entries(DEVICES)) {
  const context = await newSchoolContext(browser, device);
  await context.addInitScript((speaks) => {
    Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: speaks ? { getVoices: () => [], speak() {}, cancel() {}, addEventListener() {}, removeEventListener() {} } : undefined });
    if (speaks) window.SpeechSynthesisUtterance ||= function SpeechSynthesisUtterance() {};
  }, voice);
  const page = await context.newPage();
  let letThrough;
  const held = new Promise((resolve) => { letThrough = resolve; });
  let asked = 0;
  await page.route(/\/SupportToolsTray(-[\w-]+)?\.jsx?(\?.*)?$/, async (route) => { asked += 1; await held; await route.continue(); });
  await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?${QUERY}&reset=1`, { timeout: 180_000 });
  await page.locator('[data-authenticated-student-shell]').waitFor({ timeout: 120_000 });
  // Their plan gives them Vocabulary in place of Read aloud: then Read aloud is in the row, not in the question's bar.
  if (voice) {
    await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/fixture.js`);
    await page.evaluate(() => {
      const store = 'mm-teacher-workflow-harness-db-v1';
      const records = JSON.parse(localStorage.getItem(store));
      const { profile } = records.find(([key]) => key === 'grades/910002')[1];
      Object.assign(profile, JSON.parse(JSON.stringify(profile).replaceAll('"text-to-speech"', '"glossary-lookup"')));
      localStorage.setItem(store, JSON.stringify(records));
    });
  }
  await page.goto(`${ORIGIN}/assignments/a-today/classwork/3?${QUERY}`, { timeout: 180_000 });
  const divide = page.locator('button[aria-label="Choose Divide by operation"]:visible').first();
  await divide.waitFor({ timeout: 120_000 });
  await page.waitForFunction(() => !document.querySelector('[data-example-dialog]'), null, { timeout: 60_000 });
  await page.waitForTimeout(1500);
  check(asked > 0 && await page.locator(TRAY).count() === 0, `${name}: the Language tools are still on their way`);
  await divide.scrollIntoViewIfNeeded();
  const before = await divide.boundingBox();
  if (shots) await page.screenshot({ path: `${shots}/${name}-before.png` });
  const cdp = await context.newCDPSession(page);
  const point = { x: Math.round(before.x + before.width / 2), y: Math.round(before.y + before.height / 2) };
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
  letThrough();
  await page.locator(TRAY).first().waitFor({ timeout: 30_000 });
  await page.waitForTimeout(300);
  const after = await divide.boundingBox();
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  const moved = Math.round((after?.y ?? NaN) - before.y);
  const row = await page.locator(TRAY).first().evaluate((tray) => ({ tools: tray.querySelectorAll('button').length, tall: Math.round(tray.getBoundingClientRect().height) }));
  check(row.tools === (voice ? 2 : 1), `${name}: the row has ${voice ? 'two tools' : 'one tool'}`, `${row.tools} tools, ${row.tall}px`);
  check(moved === 0, `${name}: the operation stays under the finger as they arrive`, `moved ${moved}px`);
  if (shots) await page.screenshot({ path: `${shots}/${name}-after.png` });
  const chosen = await page.locator('.algebra-operation-composer').first().waitFor({ timeout: 5000 }).then(() => true, () => false);
  check(chosen, `${name}: the tap chooses Divide`);
  await context.close();
}
await browser.close();
console.log(failed ? `${failed} failed` : 'all ok');
process.exit(failed ? 1 : 0);
