// A CLASS SET TO 5 OR 6 SESSIONS CAN START ITS WEEK.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/weeklyCountAsSetJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// A teacher set Weekly Path to 5 sessions. Each student's app still planned 4, the
// server refused the week, and "Start session 1" answered "This weekly commitment
// has not been assigned yet." The student's app now reads the class's number, and
// its first try waits for it. The teacher's own clicks set the number here; the
// refusal and the count are the server's rule (weeklyPathSlotAuthority.mjs).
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

const STORE = 'mm-teacher-workflow-harness-db-v1';
const STUDENT = '910002';
const stored = (page) => page.evaluate((key) => Object.fromEntries(JSON.parse(localStorage.getItem(key))), STORE);
for (const [count, width, height] of [[5, 1366, 768], [6, 390, 844], [3, 1366, 768], [null, 1366, 768]]) {
  const label = `${count ? `set to ${count}` : 'nothing set'}, ${width > 640 ? 'laptop' : 'phone'}`;
  const context = await newSchoolContext(browser, { viewport: { width: 1366, height: 768 } });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${label}: page error ${error.message}`));
  const refused = [];
  page.on('console', (message) => { if (/Could not freeze/.test(message.text())) refused.push(message.text().split('\n')[0]); });
  await page.goto(`${PAGE}?reset=1&weeklyPath=ok`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
  const classId = (await stored(page))[`grades/${STUDENT}`].classId;
  if (count) {
    await open(page, /Weekly Path/);
    await page.getByRole('heading', { name: 'Weekly Path goal' }).waitFor({ timeout: 60000 });
    await page.locator('button[aria-pressed]').filter({ hasText: new RegExp(`^${count}$`) }).click();
    const save = page.getByRole('button', { name: /^Save/ });
    if (await save.count()) await save.first().click();
    await page.waitForFunction(([key, id, sessions]) => {
      const goals = Object.fromEntries(JSON.parse(localStorage.getItem(key)))['settings/weeklyPathGoals'];
      return goals?.byClass?.[id]?.sessions === sessions;
    }, [STORE, classId, count], { timeout: 20000 });
  }
  await page.setViewportSize({ width, height });
  await page.goto(`${PAGE}?weeklyPath=ok&weekFreeze=1&weeklySettingsMs=2500&as=student&studentId=${STUDENT}`, { waitUntil: 'domcontentloaded' });
  await page.getByText(/Welcome,/).first().waitFor({ timeout: 60000 });
  const path = page.getByRole('tab', { name: /My Math Path/ }).or(page.getByRole('link', { name: /My Math Path/ })).or(page.getByRole('button', { name: /My Math Path/ })).or(page.getByRole('menuitem', { name: /My Math Path/ })).first();
  if (!(await path.isVisible())) await page.getByRole('button', { name: /More/ }).first().click();
  await path.click();
  await page.getByText('Your Weekly Math Path').waitFor({ timeout: 60000 });
  // The setting answers 2.5 seconds late: the week waits for it.
  const asked = count || 4;
  const text = async () => (await page.locator('#root').innerText()).replace(/\s+/g, ' ');
  for (let i = 0; i < 60 && !Object.keys(await stored(page)).some((where) => where.startsWith(`weeklyPathGoalSnapshots/${STUDENT}__`)); i += 1) await page.waitForTimeout(250);
  const week = Object.entries(await stored(page)).find(([where]) => where.startsWith(`weeklyPathGoalSnapshots/${STUDENT}__`))?.[1];
  check(week?.sessions?.length === asked, `${label}: the week is set, with ${asked} sessions`, week ? `${week.sessions.length} sessions` : `not set. ${refused[0] || ''}`);
  check(refused.length === 0, `${label}: the server refused nothing`, refused[0]);
  const said = await text();
  check(new RegExp(`0 of ${asked} done`, 'i').test(said), `${label}: the student is asked for ${asked}`, said.match(/\d of \d done/i)?.[0]);
  await shot(page, `week-${count || 'none'}-${width > 640 ? 'laptop' : 'phone'}`);
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nA class starts the week its teacher set.');
