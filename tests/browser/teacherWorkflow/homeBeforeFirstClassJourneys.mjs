// HOME, BEFORE A TEACHER'S FIRST CLASS.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/homeBeforeFirstClassJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// A teacher with no class was told to "Choose an active class above" with none
// above, shown "0 of 0 present students working" and eight invented periods,
// one of them marked NOW. Here none of that; the class bar still says there is
// no class. A teacher with classes has the room as before.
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

for (const [width, height] of [[1366, 768], [390, 844]]) {
  const label = width > 640 ? 'laptop' : 'phone';
  const context = await newSchoolContext(browser, { viewport: { width, height } });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${label}: page error ${error.message}`));
  await page.goto(`${PAGE}?reset=1`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
  check((await page.getByRole('heading', { name: 'Live Class', exact: true }).count()) === 1 && (await page.locator('nav[aria-label="Today\'s classes"] button').count()) > 0, `${label}: with classes, the day and the live room are there`);
  // The same teacher before their first class: no class, no student.
  await page.addInitScript((key) => {
    const saved = localStorage.getItem(key);
    if (saved) localStorage.setItem(key, JSON.stringify(JSON.parse(saved).filter(([where]) => !/^(classes|users|students|grades|assignments|livePresence|presence)\//.test(where))));
  }, STORE);
  await page.goto(PAGE, { waitUntil: 'domcontentloaded' });
  await page.getByText('No classes yet.').waitFor({ timeout: 60000 });
  await page.waitForTimeout(2500);
  const text = await page.evaluate(() => document.body.innerText);
  for (const said of ['Choose an active class above', 'present students working', 'Choose a class above', 'NOW']) check(!text.includes(said), `${label}: no "${said}"`);
  check((await page.locator('nav[aria-label="Today\'s classes"] button').count()) === 0, `${label}: no invented periods`);
  check(/Submission recovery/.test(text) && /No classes yet\./.test(text), `${label}: the class bar and the rest of Home are there`);
  await shot(page, `first-day-${label}`);
  await context.close();
  // A teacher of no class, in a school that has classes: Home still says who to ask, with no empty room to watch.
  const other = await newSchoolContext(browser, { viewport: { width, height } });
  const theirs = await other.newPage();
  theirs.on('pageerror', (error) => failures.push(`${label}: page error ${error.message}`));
  await theirs.goto(`${PAGE}?reset=1&colleague=all`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  const card = theirs.locator('.tw-card', { hasText: 'No class is in session right now.' });
  await card.waitFor({ timeout: 60000 }).catch(() => {});
  await theirs.waitForTimeout(1500);
  const said = await theirs.evaluate(() => document.body.innerText);
  check((await card.count()) === 1 && /You are not the teacher of any class yet\./.test(await card.first().innerText()), `${label}: a teacher of no class is told who to ask`);
  check(!said.includes('present students working') && !said.includes('Choose an active class above'), `${label}: and has no empty live room`);
  await shot(theirs, `no-class-of-theirs-${label}`);
  await other.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nHome asks a new teacher for nothing they cannot do.');
