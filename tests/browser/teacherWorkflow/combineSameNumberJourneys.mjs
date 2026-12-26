// COMBINING ACCOUNTS: A DISTRICT ID THAT STAYS DOES NOT "CHANGE".
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/combineSameNumberJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// Sign-in Access, "Combine with another account": when the kept account already
// had the number typed, the plan said it "changes from 1234567 to 1234567". Here:
// the number alone; a number that does change still says from what to what. The
// server's dry run is answered by the check: the harness has none.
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
const STORE = `export const combineStudentAccounts = async () => ({});
export const previewStudentAccountMerge = async ({ districtId }) => ({ ok: true, blocking: [], warnings: [], assignments: [], districtId: { from: '1234567', to: districtId } });`;
for (const [label, width, height] of [['laptop', 1366, 900], ['phone', 390, 844]]) {
  const context = await newSchoolContext(browser, { viewport: { width, height } });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${label}: page error ${error.message}`));
  await page.route('**/src/platform/admin/studentAccountMergeStore.js*', (route) => route.fulfill({ contentType: 'text/javascript', body: STORE }));
  await page.goto(`${PAGE}?reset=1&rootAdmin=1`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.getByText('IN SESSION NOW').first().waitFor({ timeout: 90000 });
  const open = async (name) => {
    const item = page.locator('nav, aside').getByRole('button', { name }).first();
    if (!(await item.isVisible())) await page.getByRole('button', { name: /menu/i }).first().click();
    await item.click();
  };
  await page.locator('[aria-label="Root administrator workspace"]').getByRole('button', { name: 'Administration' }).click();
  await page.getByRole('heading', { name: 'MathMaster Administration' }).waitFor({ timeout: 60000 });
  await page.getByRole('button', { name: 'Accounts & sign-in' }).or(page.getByRole('tab', { name: 'Accounts & sign-in' })).first().click();
  const button = page.getByRole('button', { name: /^Combine .* with another account$/ }).first();
  await button.waitFor({ timeout: 60000 });
  await button.click();
  const dialog = page.getByRole('dialog');
  await dialog.getByLabel('Account to retire').selectOption({ index: 1 });
  const plan = dialog.getByRole('region', { name: 'What would change' });
  const ask = async (number) => {
    await dialog.getByRole('textbox').first().fill(number);
    await dialog.getByRole('button', { name: 'Show what would change' }).click();
    await plan.waitFor({ timeout: 10000 });
    return (await plan.getByText('District ID:', { exact: true }).locator('xpath=..').innerText()).trim();
  };
  const other = await ask('7654321');
  check(/changes from 1234567 to 7654321\./.test(other), `${label}: a number that changes says from what to what`, other);
  const same = await ask('1234567');
  check(/^District ID: 1234567\. Grade exports and TEAMS use this number\.$/.test(same), `${label}: a number that stays is said once`, same);
  await plan.scrollIntoViewIfNeeded();
  await shot(dialog, `combine-${label}`);
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nA number that stays is not said to change.');
