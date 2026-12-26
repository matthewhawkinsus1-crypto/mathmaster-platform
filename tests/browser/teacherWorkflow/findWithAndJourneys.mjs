// FIND FINDS "TEKS & MASTERY".
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/findWithAndJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// In the new teacher view, Find answered "Nothing matches that" to the page's own
// name, because it looked for the "&" as a word. Here: the page is found by that
// name and opens, and a search that matches nothing still says so.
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
  await page.getByRole('button', { name: /Try the new teacher view/ }).first().click();
  await page.waitForTimeout(1500);
  await page.getByRole('button', { name: /Find/ }).first().click();
  const box = page.getByRole('dialog').locator('input').first();
  await box.waitFor({ timeout: 30000 });
  await box.fill('TEKS & Mastery');
  await page.waitForTimeout(700);
  const dialog = page.getByRole('dialog').first();
  const said = (await dialog.innerText()).replace(/\s+/g, ' ');
  check(!/Nothing matches/.test(said) && /Mastery/.test(said), `${label}: "TEKS & Mastery" finds the page`, said.slice(0, 200));
  await shot(page, `find-${label}`);
  await box.fill('TEKS & zzzz');
  await page.waitForTimeout(700);
  check(/Nothing matches/.test(await dialog.innerText()), `${label}: a search that matches nothing still says so`, (await dialog.innerText()).slice(0, 200));
  await box.fill('TEKS & Mastery');
  await page.waitForTimeout(700);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(2500);
  check(!(await dialog.isVisible().catch(() => false)) && await page.getByRole('heading', { name: /Mastery/ }).count() > 0, `${label}: Enter opens it`, (await page.getByRole('heading').allInnerTexts()).slice(0, 6).join(' / '));
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nFind finds the page.');
