// THE GOOGLE CLASSROOM PAGE COUNTS ITS STEPS IN ORDER, IN A TEACHER'S WORDS.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/classroomStepsJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// A teacher who had not connected yet saw step 1 and then step 8: steps 2 to 7
// wait for the connection, and the list of grades sent, always there, was
// numbered as the eighth. Before connecting and after, on a laptop and a phone:
// the numbers run 1, 2, 3…; the grades sent are there, with no number; and the
// page does not say "passback", "Classroom V2" or "sync events".
//
// Exit code 1 on any finding.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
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

for (const device of [{ name: 'laptop', width: 1366, height: 768 }, { name: 'phone', width: 390, height: 844 }]) {
  for (const connected of [false, true]) {
    const where = `${device.name}, ${connected ? 'connected' : 'not connected'}`;
    const context = await newSchoolContext(browser, { viewport: { width: device.width, height: device.height } });
    const page = await context.newPage();
    page.on('pageerror', (error) => failures.push(`${where}: page error ${error.message}`));
    await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1`, { waitUntil: 'domcontentloaded', timeout: 180000 });
    await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
    if (connected) await page.evaluate(() => { window.__mmHarness.classroomConnected = true; });
    const open = page.locator('nav, aside').getByRole('button', { name: /Google Classroom$/ }).first();
    if (!(await open.isVisible())) await page.getByRole('button', { name: /menu/i }).first().click();
    await open.click();
    await page.getByRole('heading', { name: 'Google Classroom Manager' }).waitFor({ timeout: 30000 });
    if (connected) await page.getByRole('heading', { name: /^2\. / }).waitFor({ timeout: 30000 });
    await page.waitForTimeout(800);
    const manager = page.getByRole('heading', { name: 'Google Classroom Manager' }).locator('xpath=../..');
    const headings = await manager.getByRole('heading', { level: 3 }).allInnerTexts();
    const numbers = headings.map((heading) => Number(/^(\d+)\./.exec(heading)?.[1])).filter(Boolean);
    check(numbers.length >= (connected ? 3 : 1) && numbers.every((number, index) => number === index + 1), `${where}: the steps count up from 1 with none missing`, headings.join(' | '));
    check(headings.at(-1) === 'Grades sent to Google Classroom', `${where}: the grades sent are listed last, and are not a step`, headings.at(-1));
    const jargon = (await manager.innerText()).match(/passback|Classroom V2|sync events?/gi) || [];
    check(!jargon.length, `${where}: the page speaks to a teacher`, jargon.join(', '));
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `classroom-${device.name}-${connected ? 'on' : 'off'}.png`) });
    await context.close();
  }
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nThe Google Classroom page counts its steps in order.');
