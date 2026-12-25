// STUDENT ACCESS READS AS A LIST (polish walk, row 157), in the real App
// (in-memory Firebase, synthetic school), as its teacher.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/studentAccessReadsLeftJourneys.mjs
//
//   opening words    start at the left, as the cards under them do
//   a class          its period is said once
//   no code yet      in ordinary letters; a real code is still the large one
//   a student        the row does not repeat the teacher's own email
//   someone else's   an administrator's list still names another teacher
//
// Laptop and phone. Exits non-zero on any failure.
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
const size = (locator) => locator.evaluate((element) => Number.parseFloat(getComputedStyle(element).fontSize));
const open = async (page, tab) => {
  const button = page.getByRole('button', { name: new RegExp(`${tab}$`) }).filter({ visible: true });
  // A phone keeps the sidebar behind its menu button.
  const menu = page.locator('button[aria-expanded="false"]').filter({ hasText: /☰|Menu/i, visible: true });
  await button.or(menu).first().waitFor({ timeout: 30_000 });
  if (!await button.count()) await menu.first().click();
  await button.first().click();
};
const OWN = 'Teacher: teacher@harness.example';

for (const { name, ...device } of [
  { name: 'laptop', viewport: { width: 1366, height: 900 } },
  { name: 'phone', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
]) {
  const context = await newSchoolContext(browser, device);
  const page = await context.newPage();
  page.on('pageerror', (error) => check(false, `${name}: page error`, error.message));
  await page.goto(`${PAGE}?reset=1`, { waitUntil: 'networkidle' });
  await open(page, 'Student Access');
  const heading = page.getByRole('heading', { name: 'Student Access', exact: true });
  await heading.waitFor({ timeout: 30_000 });
  await page.getByText(/students on the roster/).waitFor({ timeout: 30_000 });
  const words = page.getByText(/^Students sign in with a school Google account/);
  check(await words.evaluate((element) => getComputedStyle(element).textAlign) === 'left' && await heading.evaluate((element) => getComputedStyle(element).textAlign) === 'left', `${name}: the opening words start at the left`);
  const card = page.getByText('Algebra II — Period 3', { exact: true }).filter({ visible: true }).first();
  check(await card.count() === 1 && await page.getByText(/Period (\d) · Period \1$/).count() === 0, `${name}: a class says its period once`);
  const none = page.getByText('none yet', { exact: true }).first();
  check(await size(none) < 17, `${name}: "none yet" is in ordinary letters`, `${await size(none)}px`);
  if (SHOTS) await heading.evaluate((element) => element.scrollIntoView({ block: 'center' }));
  if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `student-access-${name}.png`) });
  const main = page.getByRole('main');
  check(!(await main.innerText()).includes(OWN), `${name}: no row repeats the teacher's own email`);
  check(/Period \d/.test(await page.locator('[data-district-id-status]').first().locator('xpath=..').innerText()), `${name}: a row still says the student's period`);
  await context.close();

  // A class with a code, seen by the root administrator, who has every teacher's students.
  const second = await newSchoolContext(browser, device);
  const admin = await second.newPage();
  admin.on('pageerror', (error) => check(false, `${name}, with a code: page error`, error.message));
  await admin.goto(`${PAGE}?reset=1&rootAdmin=1`, { waitUntil: 'networkidle' });
  await admin.evaluate(() => {
    const store = window.__mmHarnessStore;
    store.set('grades/910003', { ...store.get('grades/910003'), assignedTeacherEmail: 'colleague@harness.example' });
    store.set('classJoinCodes/HX7K2M', { classId: 'c-alg2-p3', className: 'Algebra II — Period 3', classPeriod: 'Period 3', active: true });
  });
  await open(admin, 'Student Access');
  const code = admin.getByText('HX7K2M', { exact: true });
  await code.waitFor({ timeout: 30_000 });
  check(await size(code) >= 24, `${name}: a real code is still large`, `${await size(code)}px`);
  const text = await admin.getByRole('main').innerText();
  check(text.includes('Teacher: colleague@harness.example') && !text.includes(OWN), `${name}: another teacher's student still says whose`);
  await second.close();
}

await browser.close();
if (failures.length) {
  console.error(`\n${failures.length} failure(s):\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
console.log('\nStudent Access reads as a list: all checks pass.');
