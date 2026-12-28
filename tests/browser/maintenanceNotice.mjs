/*
 * CLOSING MATHMASTER, IN A BROWSER: the notice, and the closed screen over a
 * student's open question (src/app/shell/Closing.jsx;
 * docs/plans/2026-12-28-maintenance-mode.md). The real app, with the build
 * switch forced on for this test only.
 *
 *   student   the notice says when; Hide hides it; at the time the closed
 *             screen covers everything: no click, key, Tab or Escape gets past
 *             it, it offers no reload, and what was typed is still there, with
 *             the focus, once the server says open
 *   phone     the same screen at 360 px, dark: nothing scrolls sideways
 *   let in    the administrator sees a line and works on
 *
 *   node tests/browser/maintenanceNotice.mjs [--shots=<dir>]
 *
 * CI runs it in student-runtime-browser-gates / pass3-student-screens.
 */
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { newSchoolContext } from './teacherWorkflow/schoolClock.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PORT = 5291;
const origin = `http://127.0.0.1:${PORT}`;
const SHOTS = process.argv.find((entry) => entry.startsWith('--shots='))?.slice(8) || null;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

const server = spawn('npx', ['vite', '--config', 'tests/browser/teacherWorkflow/maintenance.vite.config.mjs', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'], { cwd: repo, stdio: 'ignore', detached: true });
process.on('exit', () => { try { process.kill(-server.pid, 'SIGKILL'); } catch { /* gone */ } });
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => process.exit(1));
let up = false;
for (let attempt = 0; attempt < 240 && !up; attempt += 1) {
  try { up = (await fetch(`${origin}/tests/browser/teacherWorkflow/index.html`)).ok; } catch { /* not up yet */ }
  if (!up) await new Promise((resolve) => { setTimeout(resolve, 500); });
}
if (!up) { console.error(`the harness did not start on ${origin}`); process.exit(1); }

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const browser = await chromium.launch(process.env.PLAYWRIGHT_MODULE ? {} : { executablePath: process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium' });

const failures = [];
const check = (ok, words, detail = '') => {
  console.log(`${ok ? '✓' : '✗'} ${words}${ok || detail === '' ? '' : ` — ${typeof detail === 'string' ? detail : JSON.stringify(detail)}`}`);
  if (!ok) failures.push(words);
};

const open = async ({ params, ready, before = null, ...options }) => {
  const context = await newSchoolContext(browser, { reducedMotion: 'reduce', deviceScaleFactor: SHOTS ? 2 : 1, ...options });
  await context.route('**/*', (route) => {
    const url = route.request().url();
    return /^(https?|wss?):\/\/127\.0\.0\.1[:/]/.test(url) || /^(data|blob):/.test(url) ? route.continue() : route.abort();
  });
  if (before) await before(context);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(`${origin}/tests/browser/teacherWorkflow/index.html?${new URLSearchParams({ reset: '1', ...params })}`, { waitUntil: 'load', timeout: 180000 });
  await page.waitForSelector(ready, { timeout: 90000 });
  return { context, page, errors };
};
/** The record the tool writes, the closing `inSeconds` from the page's own time. */
const closeIn = (page, inSeconds) => page.evaluate((seconds) => {
  const at = (ms) => ({ __ts: Date.now() + ms });
  window.__mmHarnessStore.importDoc('platformFlags/maintenance', {
    closed: true, kind: 'data', setAt: at(-90000000), noticeFrom: at(-90000000), closesAt: at(seconds * 1000), reopensAt: at(seconds * 1000 + 7200000), confirmedAt: at(Math.min(0, seconds * 1000) - 1000),
  });
}, inSeconds);
const reopen = (page) => page.evaluate(() => window.__mmHarnessStore.importDoc('platformFlags/maintenance', null));
const CLOSED = 'dialog[data-maintenance="closed"]';
const NOTICE = '[data-maintenance="notice"]';
const sideways = (page) => page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
const shot = async (page, name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${name}.png`) }); };

try {
  {
    const { context, page, errors } = await open({ params: { as: 'student', studentId: '910004', p3StartMin: '2' }, ready: '.mm-student-nav', viewport: { width: 1366, height: 768 }, colorScheme: 'light' });
    check(await page.locator('[data-maintenance]').count() === 0, 'student: with no closing, nothing is drawn');
    // A box of the student's own on the page, as an answer box is: typed in, and with the focus.
    await page.evaluate(() => {
      const box = Object.assign(document.createElement('input'), { id: 'typed-here' });
      box.setAttribute('aria-label', 'typed here');
      document.querySelector('#root').append(box);
      window.keysHeard = 0;
      window.addEventListener('keydown', () => { window.keysHeard += 1; });
    });
    await closeIn(page, 12);
    await page.waitForSelector(NOTICE);
    const said = await page.locator(NOTICE).innerText();
    check(/^MathMaster closes for an update at \d+:\d\d [AP]M, and should be back by \d+:\d\d [AP]M\. Submit or save your work now\./.test(said), 'student: the notice says when it closes and when it is back', said);
    await shot(page, 'student-notice');
    await page.getByRole('button', { name: 'Hide this notice' }).click();
    check(await page.locator(NOTICE).count() === 0, 'student: Hide hides it');
    await page.locator('#typed-here').fill('x = 5');
    await page.waitForSelector(CLOSED, { timeout: 20000 });
    const words = await page.locator(CLOSED).innerText();
    check(/MathMaster is closed for an update\s+It should be back by \d+:\d\d [AP]M\.\s+Leave this page open\. Your work is still here/.test(words), 'student: the closed screen says so, and when it is back', words);
    check(await page.locator(`${CLOSED} :is(button, a, input)`).count() === 0 && !/reload|refresh/i.test(words), 'student: it offers no button and no reload');
    const under = await page.evaluate((selector) => {
      const places = [[5, 5], [innerWidth / 2, innerHeight / 2], [innerWidth - 5, innerHeight - 5], [innerWidth - 5, 5], [5, innerHeight - 5]];
      return places.filter(([x, y]) => !document.elementFromPoint(x, y)?.closest(selector)).length;
    }, CLOSED);
    check(under === 0, 'student: it covers every corner');
    const heard = await page.evaluate(() => window.keysHeard);
    for (const key of ['Tab', 'Tab', 'Escape', 'Escape', 'Escape', 'Enter', '7']) await page.keyboard.press(key); // eslint-disable-line no-await-in-loop
    const after = await page.evaluate((selector) => ({
      open: document.querySelector(selector)?.open, value: document.querySelector('#typed-here').value, focusUnder: document.activeElement?.id === 'typed-here', heard: window.keysHeard,
    }), CLOSED);
    check(after.open === true, 'student: Escape does not close it');
    check(after.value === 'x = 5' && !after.focusUnder && after.heard === heard, 'student: no key reaches the page under it', { ...after, before: heard });
    await shot(page, 'student-closed');
    await reopen(page);
    await page.waitForSelector(CLOSED, { state: 'detached', timeout: 45000 });
    const back = await page.evaluate(() => ({ value: document.querySelector('#typed-here').value, focus: document.activeElement?.id }));
    check(back.value === 'x = 5' && back.focus === 'typed-here', 'student: opened again without a reload, the work and the focus where they were', back);
    check(errors.length === 0, 'student: no page error', errors);
    await context.close();
  }
  {
    const { context, page, errors } = await open({ params: { as: 'student', studentId: '910005', p3StartMin: '2' }, ready: '.mm-student-nav', viewport: { width: 360, height: 740 }, isMobile: true, hasTouch: true, colorScheme: 'dark' });
    await closeIn(page, 20);
    await page.waitForSelector(NOTICE);
    check(!await sideways(page), 'phone: the notice makes nothing scroll sideways');
    await shot(page, 'phone-notice');
    await page.waitForSelector(CLOSED, { timeout: 30000 });
    const fits = await page.evaluate((selector) => { const box = document.querySelector(`${selector} section`).getBoundingClientRect(); return box.left >= 0 && box.right <= innerWidth && box.top >= 0 && box.bottom <= innerHeight; }, CLOSED);
    check(fits && !await sideways(page), 'phone: the closed screen fits');
    await shot(page, 'phone-closed');
    check(errors.length === 0, 'phone: no page error', errors);
    await context.close();
  }
  {
    const { context, page, errors } = await open({ params: {}, ready: '#root main, #root nav', viewport: { width: 1366, height: 768 }, colorScheme: 'light' });
    await page.evaluate(() => { window.__mmHarness.maintenanceLetIn = true; });
    await closeIn(page, -60);
    await page.waitForSelector('[data-maintenance="let-in"]', { timeout: 30000 });
    check(/closed for everyone else until \d+:\d\d [AP]M\. You are let in\./.test(await page.locator('[data-maintenance="let-in"]').innerText()), 'let in: a line says so');
    check(await page.locator(CLOSED).count() === 0, 'let in: no closed screen');
    await shot(page, 'let-in');
    check(errors.length === 0, 'let in: no page error', errors);
    await context.close();
  }
  {
    // One of the app's own dialogs is open, and typed in, when MathMaster closes.
    const { context, page, errors } = await open({ params: {}, ready: '#root main, #root nav', viewport: { width: 1366, height: 768 }, colorScheme: 'light' });
    await page.keyboard.press('Control+k');
    const box = page.locator('[aria-modal="true"] input').first();
    await box.waitFor();
    await box.fill('elim');
    await closeIn(page, -60);
    await page.waitForSelector(CLOSED, { timeout: 30000 });
    for (const key of ['Tab', '7', 'Escape', '8']) await page.keyboard.press(key); // eslint-disable-line no-await-in-loop
    const inside = () => page.evaluate((selector) => ({ open: document.querySelector(selector)?.open, focusUnder: Boolean(document.activeElement?.closest('#root, [aria-modal="true"]:not(dialog)')) }), CLOSED);
    const now = await inside();
    check(now.open === true && !now.focusUnder && await box.inputValue() === 'elim', 'a dialog open under it: it stays as it was, and does not take the focus', now);
    await page.evaluate(() => document.querySelector('[aria-modal="true"]:not(dialog) input').focus());
    check(!(await inside()).focusUnder, 'a dialog open under it: it cannot be given the focus');
    await reopen(page);
    await page.waitForSelector(CLOSED, { state: 'detached', timeout: 45000 });
    check(await box.inputValue() === 'elim' && await box.evaluate((input) => input === document.activeElement), 'a dialog open under it: opened again with its words and the focus');
    check(errors.length === 0, 'a dialog open under it: no page error', errors);
    await context.close();
  }
  // The closed screen's own file does not load, or breaks: the app is as on any day.
  for (const [words, file, body] of [
    ['its file does not load', /\/src\/app\/shell\/Closing\.jsx/, null],
    ['it breaks', /\/src\/platform\/maintenance\/maintenanceWatch\.js/, "export const createMaintenanceWatch = () => { throw new Error('broken on purpose'); };"],
  ]) {
    let asked = 0;
    const before = (context) => context.route(file, (route) => { asked += 1; return body ? route.fulfill({ contentType: 'text/javascript', body }) : route.abort(); });
    const { context, page } = await open({ params: { as: 'student', studentId: '910004', p3StartMin: '2' }, ready: '.mm-student-nav', viewport: { width: 1366, height: 768 }, colorScheme: 'light', before });
    await closeIn(page, -60);
    await page.waitForTimeout(3000);
    check(asked > 0 && await page.locator('.mm-student-nav').isVisible() && await page.locator('[data-maintenance]').count() === 0, `${words}: the student's page is as usual`, { asked });
    await context.close();
  }
} finally {
  await browser.close();
}
console.log(failures.length ? `\n${failures.length} failed` : '\nAll passed');
process.exit(failures.length ? 1 : 0);
