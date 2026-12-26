// A LINE THAT DOES NOTHING IS NOT DRAWN AS A BUTTON.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/classMembershipIsTextJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// On a student's page a teacher who is not an administrator saw a button,
// "Class membership is managed in Administration". Pressing it did nothing. Here
// it is a line of text, and the working button beside it stays one.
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
  const open = async (name) => {
    const item = page.locator('nav, aside').getByRole('button', { name }).first();
    if (!(await item.isVisible())) await page.getByRole('button', { name: /menu/i }).first().click();
    await item.click();
  };

  await open(/Students$/);
  await page.getByRole('row', { name: /Garza, Oakley/ }).first().getByRole('button', { name: 'Open', exact: true }).click();
  const line = page.getByText('Class membership is managed in Administration');
  await line.waitFor({ timeout: 60000 });
  check(await page.getByRole('button', { name: /Class membership is managed/ }).count() === 0, `${label}: it is not a button`);
  check(await line.isVisible(), `${label}: the line is still there`);
  check(await page.getByRole('button', { name: 'Support evidence report' }).isVisible(), `${label}: the real button beside it is still one`);
  await line.evaluate((node) => node.scrollIntoView({ block: 'center' }));
  await shot(page, `membership-${label}`);
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nA line that does nothing is a line.');
