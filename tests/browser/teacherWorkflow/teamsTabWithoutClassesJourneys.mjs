// A TEAMS TAB IS NEVER A BLANK PAGE.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/teamsTabWithoutClassesJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// In the new teacher view, a teacher with no class yet who opened TEAMS found the
// word "Sync", or "Differences", and nothing under it.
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

const STORE = 'mm-teacher-workflow-harness-db-v1';
const SAID = 'No classes to show. If you should have one, reload this page.';
for (const [width, height] of [[1366, 768], [390, 844]]) {
  const label = width > 640 ? 'laptop' : 'phone';
  const context = await newSchoolContext(browser, { viewport: { width, height } });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${label}: page error ${error.message}`));
  const teams = async () => {
    const place = page.getByRole('navigation').getByRole('button', { name: 'TEAMS', exact: true }).or(page.getByRole('navigation').getByRole('link', { name: 'TEAMS', exact: true })).first();
    if (!(await place.isVisible())) await page.getByRole('button', { name: /more|menu/i }).first().click();
    await place.click();
    await page.locator('#grade-transfer-heading').waitFor({ timeout: 60000 });
    await page.waitForTimeout(2500);
  };
  const tab = async (name) => {
    await page.getByRole('tab', { name, exact: true }).or(page.getByRole('button', { name, exact: true })).or(page.getByRole('link', { name, exact: true })).first().click();
    await page.getByRole('heading', { name, exact: true }).waitFor();
    await page.waitForTimeout(800);
    return page.locator('section[aria-labelledby="grade-transfer-heading"]').innerText();
  };
  await page.goto(`${PAGE}?reset=1`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
  await page.getByRole('button', { name: 'Try the new teacher view' }).click();
  await page.locator('.tn-roster').waitFor({ timeout: 60000 });
  await teams();
  for (const name of ['Differences', 'Sync']) check(!(await tab(name)).includes(SAID), `${label}: with classes, ${name} does not say there are none`);
  await page.addInitScript((key) => {
    const saved = localStorage.getItem(key);
    if (saved) localStorage.setItem(key, JSON.stringify(JSON.parse(saved).filter(([where]) => !/^(classes|users|students|grades|assignments|livePresence|presence)\//.test(where))));
  }, STORE);
  await page.goto(PAGE, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(6000);
  await teams();
  for (const name of ['Differences', 'Sync']) {
    const text = await tab(name);
    check(text.split(SAID).length === 2 && !text.includes('You have no classes yet'), `${label}: with no class, ${name} says so, once`, JSON.stringify(text.slice(0, 200)));
    await shot(page, `teams-${name}-${label}`);
  }
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nA TEAMS tab always says something.');
