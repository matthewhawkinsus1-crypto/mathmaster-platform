// A CLOSED LESSON'S RECOVERY IS NOT READY.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/closedRecoveryNotReadyJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// Assignment details said, in green, "Ready: a student who needs it can recover the
// Warm-Up and the DOL", on a lesson that closed days ago, above a count of the
// students for whom it was closed. An open lesson still says "Ready".
//
// Exit code 1 on any finding.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { newSchoolContext } from './schoolClock.mjs';
import { RECOVERY_ASSIGNMENT_ID, RECOVERY_ASSIGNMENT_TITLE, RECOVERY_SHARED_ASSIGNMENT_ID, RECOVERY_SHARED_ASSIGNMENT_TITLE } from './recoveryFixture.js';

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

const STORE = 'mm-teacher-workflow-harness-db-v1';
const DAY = 24 * 60 * 60 * 1000;

const hubOf = async (page) => {
  await page.goto(`${PAGE}?reset=1&recovery=p0&weeklyPath=ok`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
};
const details = async (page, title = RECOVERY_ASSIGNMENT_TITLE) => {
  await open(page, /Assignments/);
  await page.locator('#root').getByText(/^Current/).first().waitFor();
  const fold = page.locator('#root').getByText(/^Closed this marking period/).last();
  if (!(await page.locator('#root').getByText(title).count())) await fold.click();
  await page.locator('#root').getByText(title).first().waitFor();
  await page.locator('#root').getByText(title).first().click();
  const hub = page.locator('[data-assignment-hub]');
  await hub.waitFor();
  return hub;
};

for (const [width, height] of [[1366, 768], [390, 844]]) {
  const label = width > 640 ? 'laptop' : 'phone';
  const context = await newSchoolContext(browser, { viewport: { width, height } });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${label}: page error ${error.message}`));
  await hubOf(page);
  const openHub = await details(page);
  const open0 = (await openHub.locator('[data-assignment-hub-recovery]').innerText()).replace(/\s+/g, ' ');
  check(/DOL Recovery Ready/i.test(open0), `${label}: while the lesson is open it says "Ready"`, open0.slice(0, 260));
  // The same lessons, ten days on: every date they hold moved back.
  await page.evaluate(([key, id, by]) => {
    const rows = JSON.parse(localStorage.getItem(key));
    const back = (value) => {
      if (Array.isArray(value)) return value.map(back);
      if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([field, entry]) => [field, back(entry)]));
      if (typeof value === 'string' && /^\d{4}-\d\d-\d\d(T.*Z)?$/.test(value)) return new Date(Date.parse(value) - by).toISOString().slice(0, value.length);
      return typeof value === 'number' && value > 1e12 ? value - by : value;
    };
    localStorage.setItem(key, JSON.stringify(rows.map(([where, data]) => (id.includes(where) ? [where, back(data)] : [where, data]))));
  }, [STORE, [`assignments/${RECOVERY_ASSIGNMENT_ID}`, `assignments/${RECOVERY_SHARED_ASSIGNMENT_ID}`], 10 * DAY]);
  await page.goto(`${PAGE}?recovery=p0&weeklyPath=ok`, { waitUntil: 'domcontentloaded' });
  await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
  const hub = await details(page);
  const box = hub.locator('[data-assignment-hub-recovery]');
  const said = async () => (await box.innerText()).replace(/\s+/g, ' ');
  const before = await said();
  check(!/\bready\b/i.test(before), `${label}: a closed lesson does not say "Ready"`, before.slice(0, 260));
  check(before.includes('The final submission date has passed, so Recovery is closed.') && /DOL Recovery Closed/.test(before), `${label}: it says it is closed`, before.slice(0, 260));
  await box.scrollIntoViewIfNeeded();
  await shot(page, `closed-${label}`);
  await hub.getByRole('button', { name: /^Show who can recover/ }).click();
  await hub.locator('.tw-stat').first().waitFor();
  const after = await said();
  check(!/\bready\b/i.test(after), `${label}: nor beside the students`, after.slice(0, 260));
  // A lesson where a student finished a Recovery in time: for the class, "the original stands" would be untrue.
  await page.goto(`${PAGE}?recovery=p0&weeklyPath=ok`, { waitUntil: 'domcontentloaded' });
  await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
  const shared = await details(page, RECOVERY_SHARED_ASSIGNMENT_TITLE);
  const top = async () => (await shared.locator('[data-recovery-verdict]').innerText()).trim();
  check(await top() === 'The final submission date has passed, so Recovery is closed.', `${label}: with a finished Recovery, the class is told only that Recovery is closed`, await top());
  await shared.getByRole('button', { name: /^Show who can recover/ }).click();
  await shared.locator('.tw-stat').filter({ hasText: 'Completed' }).last().click();
  const finished = (await shared.locator('[data-assignment-hub-recovery]').innerText()).replace(/\s+/g, ' ');
  check(/Finished\./.test(finished) && !/original stands/.test(finished), `${label}: the finished student is not under "the original stands"`, finished.slice(0, 200));
  await shot(page, `closed-shared-${label}`);
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nA closed lesson does not offer a Recovery.');
