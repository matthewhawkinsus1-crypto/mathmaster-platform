// NO DATABASE TEXT ON A MATH PATH.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/noDatabaseTextJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// When the server refused to give a student's mastery record, My Math Path showed
// the database's own words in a red box ("evaluation error at L1204:26"). Here:
// the screen's own sentence, for the teacher and for the student.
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
const open = async (page, name) => {
  const item = page.locator('nav, aside').getByRole('button', { name }).first();
  if (!(await item.isVisible())) await page.getByRole('button', { name: /menu/i }).first().click();
  await item.click();
};

const RAW = "evaluation error at L1204:26 for 'get' @ L1204, false for 'get' @ L1311";
const refuse = async (page) => page.route(/teacherWorkflow\/fakeFirestore\.js/, async (route) => {
  const response = await route.fetch();
  const body = (await response.text()).replace(/traceCall\(['"]getDoc['"], ref\.path\);/, `$& if (/mastery/i.test(ref.path)) { const refused = new Error(${JSON.stringify(RAW)}); refused.name = 'FirebaseError'; refused.code = 'permission-denied'; throw refused; }`);
  await route.fulfill({ response, body });
});
for (const who of ['teacher', 'student']) {
  const context = await newSchoolContext(browser, { viewport: { width: 1366, height: 768 } });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${who}: page error ${error.message}`));
  await refuse(page);
  if (who === 'teacher') {
    await page.goto(`${PAGE}?reset=1`, { waitUntil: 'domcontentloaded', timeout: 180000 });
    await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
    await open(page, /Students$/);
    await page.locator('table tbody tr').filter({ hasText: 'Harper' }).first().getByRole('button', { name: 'Open', exact: true }).click({ timeout: 30000 });
    await page.getByRole('tab', { name: 'My Math Path', exact: true }).click({ timeout: 30000 });
  } else {
    await page.goto(`${PAGE}?reset=1&as=student&studentId=910001&questions=real`, { waitUntil: 'domcontentloaded', timeout: 180000 });
    await page.getByText(/Welcome, /).first().waitFor({ timeout: 60000 });
    await page.getByRole('link', { name: /My Math Path/ }).or(page.getByRole('button', { name: /My Math Path/ })).first().click();
  }
  const alert = page.getByRole('alert').filter({ hasText: /\S/ }).first();
  await alert.waitFor({ timeout: 45000 }).catch(() => {});
  const words = (await page.locator('main').last().innerText());
  check(!/evaluation error|@ L\d/.test(words), `${who}: no database text`, (words.match(/.*evaluation error.*/) || [''])[0]);
  check(/Mastery data is unavailable\./.test(words), `${who}: the screen's own sentence is there`);
  await alert.scrollIntoViewIfNeeded().catch(() => {});
  await shot(page, `path-refused-${who}`);
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nA refusal is said in words.');
