// THE MATH TOOLS LIST IS NEVER UNDER THE TOOL.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/mathToolsListStaysPutJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// Between 861 and about 1060px the tool sits below the list, and the list
// stuck to the window as the page scrolled: the tool was drawn over it and the
// names under it could not be pressed. At six widths: scrolled down the page,
// nothing covers a name that is on screen. Beside the tool it still sticks.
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

for (const width of [900, 1024, 1090, 1101, 1366, 390]) {
  const context = await newSchoolContext(browser, { viewport: { width, height: 768 } });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${width}: page error ${error.message}`));
  await page.goto(`${PAGE}?reset=1`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
  await open(page, /Math Tools Lab$/);
  const list = page.locator('.mm-tools-lab-list');
  await list.waitFor({ timeout: 30000 });
  await page.waitForTimeout(2500);
  const close = page.getByRole('button', { name: /Close full screen/ });
  if (await close.count()) await close.first().click();
  await list.getByRole('button', { name: 'Number Line and Intervals' }).evaluate((button) => button.click());
  await page.waitForTimeout(1500);
  if (await close.count()) await close.first().click();
  const covered = [];
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  let read = 0;
  for (let y = 0; y < height; y += 300) {
    const seen = await page.evaluate((top) => {
      window.scrollTo(0, top);
      return [...document.querySelectorAll('.mm-tools-lab-list button')].flatMap((button) => {
        const at = button.getBoundingClientRect();
        const [x, middle] = [at.left + at.width / 2, at.top + at.height / 2];
        if (middle < 0 || middle > window.innerHeight) return [];
        const hit = document.elementFromPoint(x, middle);
        return [{ name: button.textContent.trim(), covered: Boolean(hit?.closest('.mm-tools-lab-tool')) }];
      });
    }, y);
    read += seen.length;
    covered.push(...seen.filter((entry) => entry.covered).map((entry) => entry.name));
    if (y === 1200) await shot(page, `lab-${width}`);
  }
  check(read > 20 && !covered.length, `${width}: no name in the list is under the tool`, `${new Set(covered).size} covered, such as ${covered[0]}`);
  const beside = await page.evaluate(() => { window.scrollTo(0, 0); const [list, tool] = ['.mm-tools-lab-list', '.mm-tools-lab-tool'].map((name) => document.querySelector(name)); return { beside: tool.getBoundingClientRect().left >= list.getBoundingClientRect().right, position: getComputedStyle(list).position }; });
  if (width >= 1101) check(!beside.beside || beside.position === 'sticky', `${width}: beside the tool, the list still sticks`, JSON.stringify(beside));
  check(beside.beside || beside.position === 'static', `${width}: above the tool, it does not`, JSON.stringify(beside));
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nEvery tool in the list can be pressed.');
