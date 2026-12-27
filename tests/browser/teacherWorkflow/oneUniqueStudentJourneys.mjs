// ONE STUDENT IS "STUDENT" ON ANALYTICS (polish walk, row 442), in the real App
// (in-memory Firebase, synthetic school), as its teacher.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/oneUniqueStudentJourneys.mjs
//
// "Students with supports" counts students under its percentage. With one it
// read "1 unique students". The count and the percentage are what they were.
//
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

for (const { name, ...device } of [
  { name: 'laptop', viewport: { width: 1366, height: 900 } },
  { name: 'phone', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
]) {
  const context = await newSchoolContext(browser, device);
  const page = await context.newPage();
  page.on('pageerror', (error) => check(false, `${name}: page error`, error.message));
  await page.goto(`${PAGE}?reset=1`, { waitUntil: 'networkidle' });
  const supports = async () => {
    const tab = page.getByRole('button', { name: /Analytics$/ }).filter({ visible: true });
    const menu = page.locator('button[aria-expanded="false"]').filter({ hasText: /☰|Menu/i, visible: true });
    await tab.or(menu).first().waitFor({ timeout: 30_000 });
    // A phone keeps the sidebar behind its menu button.
    if (!await tab.count()) await menu.first().click();
    await tab.first().click();
    const card = page.getByText('Students with supports', { exact: true }).locator('xpath=..');
    await card.waitFor({ timeout: 30_000 });
    await page.waitForTimeout(1000);
    return (await card.innerText()).split('\n').map((line) => line.trim()).filter(Boolean).slice(1);
  };
  const many = await supports();
  check(many[1] === '2 unique students', `${name}: two are "students"`, many.join(' | '));
  // One of the two no longer has supports, and the page is opened again.
  await page.evaluate(() => {
    const store = window.__mmHarnessStore;
    const path = store.paths('grades/').find((entry) => entry.split('/').length === 2 && store.get(entry).profile?.accommodations?.length);
    store.set(path, { ...store.get(path), profile: {} });
  });
  await page.goto(PAGE, { waitUntil: 'networkidle' });
  const one = await supports();
  check(one[1] === '1 unique student' && /^\d+%$/.test(one[0]), `${name}: one is "student"`, one.join(' | '));
  if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `one-student-${name}.png`) });
  await context.close();
}

await browser.close();
if (failures.length) {
  console.error(`\n${failures.length} failure(s):\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
console.log('\nOne student is "student" on Analytics: all checks pass.');
