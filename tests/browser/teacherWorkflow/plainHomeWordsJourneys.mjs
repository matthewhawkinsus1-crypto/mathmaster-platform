// HOME AND THE CLASS PAGE SAY WHAT A TEACHER CAN USE, NOT HOW THE APP LOADS.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/plainHomeWordsJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// The foot of Home, the first page a teacher opens, explained the program's
// memory; the class page did too. On a laptop and a phone: neither does, Home
// says what it does not check and where to look, and the class page says where
// the grades are.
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
const INSIDES = /Live classroom ready|lightweight|in memory|live roster|academic-history/gi;

for (const device of [{ name: 'laptop', width: 1366, height: 768 }, { name: 'phone', width: 390, height: 844 }]) {
  const context = await newSchoolContext(browser, { viewport: { width: device.width, height: device.height } });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${device.name}: page error ${error.message}`));
  await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
  await page.waitForTimeout(1200);
  const words = () => page.locator('body').innerText();
  const insides = async () => ((await words()).match(INSIDES) || []).join(', ');
  check(!(await insides()), `${device.name}: Home does not explain the program`, await insides());
  const line = page.getByText('Students who are falling behind are not checked on Home: open Students to see them.');
  check(await line.count() === 1, `${device.name}: Home says what it does not check, and where to look`);
  if (SHOTS) {
    await page.evaluate(() => { [...document.querySelectorAll('h2')].find((node) => /Needs your attention|Live classroom ready/.test(node.textContent))?.scrollIntoView({ block: 'center' }); });
    await page.screenshot({ path: path.join(SHOTS, `home-${device.name}.png`) });
  }
  const open = page.locator('nav, aside').getByRole('button', { name: /Classes$/ }).first();
  if (!(await open.isVisible())) await page.getByRole('button', { name: /menu/i }).first().click();
  await open.click();
  await page.getByRole('button', { name: /active assignment/ }).first().click();
  await page.getByText('Students active now').waitFor({ timeout: 30000 });
  check(!(await insides()), `${device.name}: the class page does not explain the program`, await insides());
  check(/open the full Gradebook/.test(await words()), `${device.name}: the class page says where the grades are`);
  if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `class-${device.name}.png`) });
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nHome and the class page speak to a teacher.');
