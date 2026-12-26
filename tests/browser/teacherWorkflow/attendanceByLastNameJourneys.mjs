// ATTENDANCE LISTS STUDENTS BY LAST NAME, AS STUDENTS DOES.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/attendanceByLastNameJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// Attendance went by first name, while Students, Weekly Path and the Discipline
// Tracker go by last name, so a teacher reading a class list down one page lost
// their place on the other. Here: the live room's attendance and Attendance
// History list the class in the order Students uses.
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

  const names = (root) => root.evaluateAll((all) => all.map((item) => item.textContent.trim()).filter((said) => /^[A-Z][a-z]+ [A-Z][a-z]+$/.test(said)));
  const byLast = (list) => [...list].sort((a, b) => a.split(' ').pop().localeCompare(b.split(' ').pop()) || a.localeCompare(b));
  await inRoom();
  const room = await names(page.getByText("Today's Live Attendance").locator('..').locator('strong'));
  check(room.length >= 6, `${label}: the live room lists the class`, room.length);
  check(JSON.stringify(room) === JSON.stringify(byLast(room)), `${label}: the live room goes by last name`, room.join(', '));
  await shot(page, `last-name-room-${label}`);
  await inHistory();
  const history = await names(page.locator('strong'));
  check(history.length >= 6, `${label}: Attendance History lists the class`, history.length);
  check(JSON.stringify(history) === JSON.stringify(byLast(history)), `${label}: Attendance History goes by last name`, history.join(', '));
  await shot(page, `last-name-history-${label}`);
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nAttendance goes by last name.');
