// A KEYBOARD USER KEEPS THEIR PLACE WHILE MARKING ATTENDANCE.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/attendanceKeepsPlaceJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// After each mark the pressed button was switched off while it saved, which dropped
// the keyboard's place: no button was marked as the one in use.
// (In Chromium the next Tab still found
// its way to the next button.) Here, in the live room and on Attendance History: the mark is saved, the
// keyboard is still on the button pressed, and Tab goes on to the next one. And
// while a mark is saving, the student's buttons are faded and more presses save
// nothing more. Enter held down saves one mark, not one after another.
//
// Exit code 1 on any finding.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const PAGE = `${process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188'}/tests/browser/teacherWorkflow/index.html`;
const SHOTS = process.env.SHOTS || '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launch.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launch);
const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail && !ok ? `: ${detail}` : ''}`);
  if (!ok) failures.push(label);
};
const shot = (page, name) => (SHOTS ? page.screenshot({ path: path.join(SHOTS, `${name}.png`) }) : null);

for (const [label, width, height] of [['laptop', 1366, 900], ['phone', 390, 844]]) {
  const context = await newSchoolContext(browser, { viewport: { width, height } });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${label}: page error ${error.message}`));
  await page.goto(`${PAGE}?reset=1`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.getByText('IN SESSION NOW').first().waitFor({ timeout: 90000 });
  const inRoom = async () => {
    await page.getByRole('button', { name: 'Attendance', exact: true }).first().click();
    await page.getByText("Today's Live Attendance").waitFor({ timeout: 60000 });
  };
  const inHistory = async () => {
    const item = page.locator('nav, aside').getByRole('button', { name: /Attendance History/ }).first();
    if (!(await item.isVisible())) await page.getByRole('button', { name: /menu/i }).first().click();
    await item.click();
    await page.getByRole('button', { name: 'Show history' }).first().waitFor({ timeout: 60000 });
  };

  const where = () => page.evaluate(() => { const at = document.activeElement; return `${at.tagName} ${(at.innerText || at.getAttribute('aria-label') || '').trim().slice(0, 40)}`; });
  for (const [place, open] of [['the live room', inRoom], ['Attendance History', inHistory]]) {
    await open();
    const late = page.getByRole('button', { name: 'Late', exact: true }).first();
    await late.scrollIntoViewIfNeeded();
    await late.focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(1500);
    check(await late.getAttribute('aria-pressed') === 'true', `${label}, ${place}: the mark is saved`);
    check(await where() === 'BUTTON Late', `${label}, ${place}: the keyboard stays on the button`, await where());
    await shot(page, `keeps-place-${place === 'the live room' ? 'room' : 'history'}-${label}`);
    await page.keyboard.press('Tab');
    check(/^BUTTON (Absent|Excused)$/.test(await where()), `${label}, ${place}: Tab goes on to the next one`, await where());
    // Three presses at once, before the first is saved.
    const events = () => page.evaluate(() => window.__mmHarnessStore.paths('').filter((entry) => /upport|ttendance/.test(entry)).length);
    const before = await events();
    const faded = await page.getByRole('button', { name: 'Present', exact: true }).first().evaluate(async (button) => {
      // The page redraws right after each press, and the save takes longer.
      const redrawn = () => new Promise((resolve) => { queueMicrotask(resolve); });
      button.click();
      await redrawn();
      const { opacity } = getComputedStyle(button);
      button.click();
      await redrawn();
      button.click();
      return opacity;
    });
    await page.waitForTimeout(1500);
    check(faded === '0.55', `${label}, ${place}: the buttons are faded while a mark is saving`, faded);
    check(await events() === before + 1, `${label}, ${place}: three presses save one mark`, `${await events() - before} records`);
    // Enter held for three seconds, as a key that sticks or a finger that rests: the keyboard sends it again and again.
    const held = await events();
    await late.focus();
    for (let sent = 0; sent < 30; sent += 1) {
      await page.keyboard.down('Enter');
      await page.waitForTimeout(100);
    }
    await page.keyboard.up('Enter');
    await page.waitForTimeout(1500);
    check(await events() === held + 1, `${label}, ${place}: a held Enter saves one mark`, `${await events() - held} records`);
    check(await where() === 'BUTTON Late', `${label}, ${place}: and the keyboard is still on the button`, await where());
    await page.keyboard.press('Enter');
    await page.waitForTimeout(1500);
    check(await events() === held + 2, `${label}, ${place}: a new press is a new mark, as before`, `${await events() - held} records`);
  }
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nThe keyboard keeps its place.');
