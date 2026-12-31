// A FINISHED RECOVERY SAYS ITS LIMIT.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/recoverySaysTheCapJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// A student finished a Recovery with 100%, and the grade recorded is 90%: the most
// a Recovery counts for. Assignment details said "The higher of the original and
// the Recovery is recorded", which is not what the numbers show.
//
// Exit code 1 on any finding.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { newSchoolContext } from './schoolClock.mjs';
import { RECOVERY_SHARED_ASSIGNMENT_TITLE } from './recoveryFixture.js';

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


const hubOf = async (page) => {
  await page.goto(`${PAGE}?reset=1&recovery=p0&weeklyPath=ok`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
};
const details = async (page) => {
  await open(page, /Assignments/);
  await page.locator('#root').getByText(RECOVERY_SHARED_ASSIGNMENT_TITLE).first().waitFor();
  await page.locator('#root').getByText(RECOVERY_SHARED_ASSIGNMENT_TITLE).first().click();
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
  const hub = await details(page);
  await hub.getByRole('button', { name: /^Show who can recover/ }).click();
  const completed = hub.locator('.tw-stat').filter({ hasText: 'Completed' }).last();
  await completed.click();
  const text = (await hub.locator('[data-assignment-hub-recovery]').innerText()).replace(/\s+/g, ' ');
  check(/Finished\. Recovery 100% recorded at the 90% recovery cap \(original \d+%\)\./.test(text), `${label}: 100% recorded as 90% is explained`, text.slice(-260));
  check(!/The higher of the original and the Recovery is recorded/.test(text), `${label}: it does not say the higher score was recorded`);
  await completed.scrollIntoViewIfNeeded();
  await shot(page, `cap-${label}`);
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nA finished Recovery says why it counts for 90%.');
