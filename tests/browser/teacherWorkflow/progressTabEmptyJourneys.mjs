// A STUDENT'S PROGRESS TAB SAYS WHAT WILL APPEAR, AND WHERE THE WORK IS (polish row 655).
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/progressTabEmptyJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// For a student with no answers tagged to a standard, the tab held one rule
// about Advanced and "Not enough tagged evidence yet." A visitor read an empty
// page. It now says in plain words what fills it and gives one button to the
// work that is there. In the usual teacher view and the new one, on a laptop
// and a phone.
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
const open = async (page, name) => {
  // The menu has the item twice in the new view on a phone (the bar and the "More" sheet): press the one in sight.
  const visible = async () => {
    const items = page.locator('nav').getByRole('button', { name });
    for (let index = 0; index < await items.count(); index += 1) if (await items.nth(index).isVisible()) return items.nth(index);
    return null;
  };
  let item = await visible();
  if (!item) { await page.locator('nav summary').filter({ hasText: 'More' }).click(); item = await visible(); }
  await item.click();
};

for (const view of ['usual', 'new']) {
  for (const [width, height] of [[1366, 768], [390, 844]]) {
    const label = `${view} view, ${width > 640 ? 'laptop' : 'phone'}`;
    const context = await newSchoolContext(browser, { viewport: { width, height } });
    const page = await context.newPage();
    page.on('pageerror', (error) => failures.push(`${label}: page error ${error.message}`));
    await page.goto(`${PAGE}?reset=1`, { waitUntil: 'domcontentloaded', timeout: 180000 });
    await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
    if (view === 'new') {
      await page.getByRole('button', { name: 'Try the new teacher view' }).click();
      await page.waitForTimeout(1500);
    }
    await open(page, /Students$/);
    const names = page.getByRole('region', { name: 'Students' }).locator('tbody tr button');
    await names.first().waitFor({ timeout: 30000 });
    await names.first().click();
    const full = page.getByRole('button', { name: 'Open full student record' });
    if (await full.isVisible().catch(() => false)) await full.click();
    await page.getByRole('tab', { name: 'Progress' }).click();
    const empty = page.locator('[data-progress-empty]');
    check(await empty.isVisible().catch(() => false), `${label}: the tab says it has nothing yet`, (await page.locator('#root').innerText()).slice(-200));
    const words = await empty.innerText({ timeout: 1000 }).catch(() => '');
    check(/Nothing to show here yet\./.test(words), `${label}: in plain words`, words);
    check(/answered questions that are tagged to a standard/.test(words), `${label}: it says what fills the page`, words);
    check(!/Not enough tagged evidence yet/.test(await page.locator('body').innerText()), `${label}: the old line is gone`);
    check(!(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)), `${label}: the page does not scroll sideways`);
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `progress-${label.replace(/[ ,]+/g, '-')}.png`) });
    await empty.getByRole('button', { name: 'Open Assignments' }).click({ timeout: 3000 }).catch(() => {});
    check(await page.getByRole('tab', { name: 'Assignments' }).getAttribute('aria-selected') === 'true', `${label}: the button opens Assignments`);
    await context.close();
  }
}
await browser.close();
if (failures.length) { console.error(`\n${failures.length} finding(s):\n${failures.join('\n')}`); process.exit(1); }
console.log('\nA student\'s empty Progress tab says what will appear and where the work is.');
