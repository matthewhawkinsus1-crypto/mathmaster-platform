// THE DISCIPLINE TRACKER NAMES NO DISTRICT'S OWN FORM (polish walk, row 378; owner, Q292).
// In the real App (in-memory Firebase, synthetic school), as its teacher.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/conductFormWordsJourneys.mjs
//
//   the opening sentence   says "the district's conduct form", whole and once,
//                          and the form's own title is nowhere on the screen
// Laptop and phone. Exits non-zero on any failure. Pictures: SHOTS.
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
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail && !ok ? ` — ${detail}` : ''}`);
  if (!ok) failures.push(label);
};
const open = async (page, tab) => {
  const button = page.getByRole('button', { name: new RegExp(`${tab}$`) }).filter({ visible: true });
  // A phone keeps the sidebar behind its menu button.
  const menu = page.locator('button[aria-expanded="false"]').filter({ hasText: /☰|Menu/i, visible: true });
  await button.or(menu).first().waitFor({ timeout: 30_000 });
  if (!await button.count()) await menu.first().click();
  await button.first().click();
};

for (const { name, ...device } of [
  { name: 'laptop', viewport: { width: 1366, height: 768 } },
  { name: 'phone', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
]) {
  const context = await newSchoolContext(browser, device);
  const page = await context.newPage();
  page.on('pageerror', (error) => check(false, `${name}: page error`, error.message));
  await page.goto(`${PAGE}?reset=1`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.getByText('IN SESSION NOW').first().waitFor({ timeout: 90000 });
  await open(page, 'Discipline Tracker');
  const screen = page.locator('[data-discipline-tracker]');
  await screen.waitFor({ timeout: 60000 });
  const words = (await screen.locator('p').first().innerText()).replace(/\s+/g, ' ').trim();
  check(words === "Tap a violation as it happens. MathMaster saves the time and sends each student's violations to the district's conduct form after the class period ends.", `${name}: the opening sentence`, words);
  check(!/Campus Violation/i.test(await screen.innerText()), `${name}: the form's own title is not on the screen`);
  if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `conduct-form-${name}.png`) });
  await context.close();
}

await browser.close();
if (failures.length) { console.error(`\n${failures.length} check(s) failed.`); process.exit(1); }
console.log('\nThe words of the Discipline Tracker: all checks pass.');
