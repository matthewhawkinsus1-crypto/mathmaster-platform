// HOME ASKS A TEACHER TO CHOOSE A CLASS ONLY WHEN THERE IS ONE TO CHOOSE.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/noClassToChooseJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// Home's attention card ended "Choose a class above to include this week's
// learning-path completion" for a teacher whose class bar says "No classes
// yet." On a laptop and a phone: a teacher with classes still reads it; a
// teacher who teaches none of the school's classes does not, and the card itself
// stays. In a school with no class at all the card lists that as an alert and
// never asked; it is held here so that it never does.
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
const check = (ok, label) => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}`);
  if (!ok) failures.push(label);
};
const STORE = 'mm-teacher-workflow-harness-db-v1';
const ASKED = 'Choose a class above to include this week’s learning-path completion.';

for (const [width, height] of [[1366, 768], [390, 844]]) {
  const label = width > 640 ? 'laptop' : 'phone';
  const open = async (query) => {
    const context = await newSchoolContext(browser, { viewport: { width, height } });
    const page = await context.newPage();
    page.on('pageerror', (error) => failures.push(`${label}: page error ${error.message}`));
    await page.goto(`${PAGE}?reset=1${query}`, { waitUntil: 'domcontentloaded', timeout: 180000 });
    return { context, page };
  };
  const card = (page) => page.locator('section').filter({ has: page.getByRole('heading', { name: /^(Live classroom ready|Needs your attention)$/ }) }).last();
  const read = async (page, name) => {
    await card(page).waitFor({ timeout: 60000 });
    await page.waitForTimeout(2500);
    await card(page).scrollIntoViewIfNeeded();
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${name}-${label}.png`) });
    return card(page).innerText();
  };

  const school = await open('');
  await school.page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
  check((await read(school.page, 'with-classes')).includes(ASKED), `${label}: a teacher with classes is asked to choose one`);
  // The same school before it has a class.
  await school.page.addInitScript((key) => {
    const saved = localStorage.getItem(key);
    if (saved) localStorage.setItem(key, JSON.stringify(JSON.parse(saved).filter(([where]) => !/^(classes|users|students|grades|assignments|livePresence|presence)\//.test(where))));
  }, STORE);
  await school.page.goto(PAGE, { waitUntil: 'domcontentloaded' });
  await school.page.getByText('No classes yet.').waitFor({ timeout: 60000 });
  check(!(await read(school.page, 'no-class-at-all')).includes('Choose a class'), `${label}: with no class in the school, nobody is asked to choose one`);
  await school.context.close();

  const theirs = await open('&colleague=all');
  await theirs.page.getByText('No classes yet.').waitFor({ timeout: 60000 });
  check(!(await read(theirs.page, 'none-of-theirs')).includes('Choose a class'), `${label}: a teacher who teaches none of the classes is not asked to choose one`);
  await theirs.context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nHome asks for a class only when there is one to choose.');
