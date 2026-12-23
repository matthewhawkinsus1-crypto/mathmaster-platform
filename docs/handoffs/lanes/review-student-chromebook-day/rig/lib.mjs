// The lane's Chromebook: 1366x768 screen (1366x633 left for the page under
// ChromeOS's shelf and Chrome's bars is `inner: true`), no touch, Chicago time.
import { createRequire } from 'node:module';
import path from "node:path"; import { mkdirSync } from "node:fs";
import { fileURLToPath } from 'node:url';
import { guard } from './block.mjs';
const require = createRequire(import.meta.url);
export const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
export const ORIGIN = process.env.RIG_ORIGIN || 'http://127.0.0.1:5300';
export const SHOTS = process.env.RIG_SHOTS || path.join(process.env.TMPDIR || "/tmp", "chromebook-day-shots"); mkdirSync(SHOTS, { recursive: true });
export const browser = await chromium.launch({ args: ['--no-sandbox'] });
const t0 = Date.now();
export const log = (...a) => console.log(`[${((Date.now() - t0) / 1000).toFixed(1)}s]`, ...a);
export const device = async ({ height = 768, storageState } = {}) => {
  const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1366, height }, hasTouch: false, isMobile: false, timezoneId: 'America/Chicago', locale: 'en-US', ...(storageState ? { storageState } : {}) });
  await guard(context); // every non-local request is refused and logged
  return context;
};
export const tab = async (context, name = 'A') => {
  const page = await context.newPage();
  // RIG_NEW_VIEW=1 (on a build made with RIG_NEW_STUDENT_VIEW=1): every student is opted in to the new student view, as ?studentView=new leaves them.
  if (process.env.RIG_NEW_VIEW) await page.addInitScript(() => { try { for (let i = 1; i < 25; i += 1) localStorage.setItem(`mathmaster:newStudentView:${910000 + i}`, 'on'); } catch { /* blocked */ } });
  page.on('pageerror', (e) => log(`${name} PAGEERROR`, e.message.slice(0, 200)));
  page.on('console', (m) => { if (m.type() === 'error' && process.env.CONSOLE) log(`${name} console`, m.text().slice(0, 220)); });
  page.on('dialog', async (d) => { log(`${name} DIALOG`, d.type(), d.message()); await d.accept().catch(() => {}); });
  return page;
};
export const net = async (page, preset) => {
  const c = await page.context().newCDPSession(page);
  await c.send('Network.enable');
  const p = { slow: { latency: 400, downloadThroughput: 60e3, uploadThroughput: 30e3 }, crowded: { latency: 1500, downloadThroughput: 20e3, uploadThroughput: 10e3 }, off: { offline: true, latency: 0, downloadThroughput: 0, uploadThroughput: 0 }, ok: { latency: 0, downloadThroughput: -1, uploadThroughput: -1 } }[preset];
  await c.send('Network.emulateNetworkConditions', { offline: false, ...p });
  return c;
};
export const text = (page, sel = 'body') => page.evaluate((s) => (document.querySelector(s)?.innerText || '').replace(/\n+/g, ' | ').replace(/[ \t]+/g, ' '), sel);
export const shot = async (page, name) => { await page.screenshot({ path: path.join(SHOTS, `${name}.png`) }); log('shot', name); };
export const signIn = async (page, { id = '910008', pin = '2580', code = 'K7M4QP', first = true, url = ORIGIN } = {}) => {
  await page.goto(url);
  await page.locator('input[name=studentId]').waitFor();
  await page.locator('input[name=studentId]').fill(id);
  if (first) await page.getByRole('button', { name: 'First time here?' }).click();
  if (first) await page.locator('input[name=classCode]').fill(code);
  await page.locator('input[name=passcode]').fill(pin);
  if (first) await page.locator('input[name=confirmPasscode]').fill(pin);
  await page.keyboard.press('Enter');
};
export const nav = async (page, name) => { await page.locator('nav, [role=tablist]').getByText(name, { exact: true }).first().click({ timeout: 4000 }); await page.waitForTimeout(4000); };
export const home = (page) => page.getByText('Log Out').first().waitFor({ timeout: 60000 });
// Anything clipped, covered or outside the screen sideways.
export const layout = (page) => page.evaluate(() => {
  const out = [];
  const de = document.documentElement;
  if (de.scrollWidth > innerWidth + 1) out.push(`sideways scroll ${de.scrollWidth}`);
  document.querySelectorAll('button,a[href],input,select,textarea,math-field,[role=button]').forEach((el) => {
    const r = el.getBoundingClientRect(); const cs = getComputedStyle(el);
    if (!r.width || cs.visibility === 'hidden' || cs.opacity === '0') return;
    const label = (el.innerText || el.getAttribute('aria-label') || el.tagName).trim().slice(0, 40);
    if (r.right > innerWidth + 2 || r.left < -2) out.push(`off side: ${label}`);
    if (el.scrollWidth > el.clientWidth + 3 && cs.overflow !== 'visible' && !/INPUT|MATH-FIELD|TEXTAREA/.test(el.tagName)) out.push(`cut words: ${label}`);
    const x = r.left + r.width / 2; const y = r.top + r.height / 2;
    if (y > 0 && y < innerHeight && x > 0 && x < innerWidth) {
      const top = document.elementFromPoint(x, y);
      if (top && !el.contains(top) && !top.contains(el)) out.push(`covered: ${label} by ${top.tagName}.${String(top.className?.baseVal ?? top.className).slice(0, 40)}`);
    }
  });
  return out;
});
