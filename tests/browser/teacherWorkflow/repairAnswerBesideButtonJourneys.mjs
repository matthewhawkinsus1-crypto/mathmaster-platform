// THE ANSWER TO "STAGE PASTED REPAIR" IS BY ITS BUTTON.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/repairAnswerBesideButtonJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// A teacher's preview of a lesson, Teacher review. What the panel said about a
// pasted repair was at the foot of a long panel, out of sight of the button. Here:
// it is just under the button, on screen, and said once; what "Save teacher flag"
// says is still under that button.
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
  // The harness's lesson names no course, and a repair needs one.
  await page.evaluate(() => {
    const store = window.__mmHarnessStore;
    store.importDoc('assignments/a-today', { ...store.exportDoc('assignments/a-today'), courseId: 'algebra2' });
  });
  await page.goto(PAGE.replace('/tests/browser/teacherWorkflow/index.html', '/teacher/preview/a-today'), { timeout: 180000 });
  await page.getByRole('button', { name: /^Teacher review/ }).click({ timeout: 120000 });
  const panel = page.getByRole('complementary', { name: 'Teacher question review' });
  await panel.waitFor({ timeout: 30000 });
  await panel.getByLabel('Repair note').fill('The second blank asks for the wrong form.');
  const save = panel.getByRole('button', { name: 'Save teacher flag' });
  await save.click();
  const said = panel.getByRole('status');
  const gap = async (button) => {
    const [from, to] = [await button.boundingBox(), await said.boundingBox()];
    return Math.round(to.y - from.y - from.height);
  };
  await said.filter({ hasNotText: 'Saving' }).waitFor({ timeout: 30000 });
  check((await gap(save)) >= 0 && (await gap(save)) < 30, `${label}: what "Save teacher flag" says is under it`, String(await gap(save)));
  await panel.getByLabel('Paste Repair JSON').fill('not a repair');
  const stage = panel.getByRole('button', { name: 'Stage Pasted Repair' });
  await stage.click({ timeout: 10000 });
  await page.waitForTimeout(1500);
  check(await said.count() === 1, `${label}: the answer is said once`, String(await said.count()));
  check((await gap(stage)) >= 0 && (await gap(stage)) < 30, `${label}: the answer to the pasted repair is under its button`, `${await gap(stage)} px: ${await said.innerText()}`);
  await shot(page, `repair-${label}`);
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nThe answer is by its button.');
