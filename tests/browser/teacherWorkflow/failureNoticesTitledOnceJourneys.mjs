// FAILURE NOTICES HAS ONE TITLE.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/failureNoticesTitledOnceJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// The new view, Families, Failure notices: the title stood twice, one above the
// other. Here: once, the screen's own part is still named by it, no heading level
// is skipped, and the usual view's Parent Contacts keeps its title and levels.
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
  await page.addInitScript(() => localStorage.setItem('mathmaster:newTeacherView:harness-teacher-uid', 'on'));
  await page.goto(`${PAGE}?reset=1`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.locator('nav[aria-label="Teacher places"]').first().waitFor({ timeout: 180000 });
  const go = async (place, tab) => {
    await page.locator(`nav[aria-label="Teacher places"] [data-place="${place}"]`).first().evaluate((button) => button.click());
    if (tab) await page.locator('.tn-tabs button').filter({ hasText: tab }).first().click();
  };
  await go('families', 'Failure notices');
  const part = page.locator('[data-teams-notices]');
  await part.waitFor({ timeout: 60000 });
  const titles = page.getByRole('heading', { name: 'Failure notices', exact: true });
  check(await titles.count() === 1, `${label}: one title`, String(await titles.count()));
  check(await page.getByRole('region', { name: 'Failure notices' }).count() === 1, `${label}: the part is still named by it`);
  await part.getByRole('heading', { name: /^Below / }).waitFor({ timeout: 30000 });
  const levels = await page.getByRole('heading').evaluateAll((nodes) => nodes.map((node) => Number(node.getAttribute('aria-level') || node.tagName[1])));
  const skipped = levels.filter((level, index) => level > (index ? levels[index - 1] : 0) + 1);
  check(levels.length > 3 && !skipped.length, `${label}: no heading level is skipped`, levels.join(' '));
  await shot(page, `notices-${label}`);
  await context.close();

  // Today's view has no other title: the screen keeps its own, a level above its parts.
  const usual = await newSchoolContext(browser, { viewport: { width, height } });
  const today = await usual.newPage();
  await today.goto(`${PAGE}?reset=1`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await today.getByText('IN SESSION NOW').first().waitFor({ timeout: 90000 });
  const item = today.locator('nav, aside').getByRole('button', { name: /Parent Contacts/ }).first();
  if (!(await item.isVisible())) await today.getByRole('button', { name: /menu/i }).first().click();
  await item.click();
  await today.getByRole('button', { name: 'Failure notices', exact: true }).or(today.getByRole('tab', { name: 'Failure notices', exact: true })).first().click();
  const region = today.getByRole('region', { name: 'Failure notices' });
  check(await region.getByRole('heading', { name: 'Failure notices', level: 3 }).waitFor({ timeout: 30000 }).then(() => true, () => false), `${label}: today's view keeps the title`);
  check(await region.getByRole('heading', { name: /^Below /, level: 4 }).waitFor({ timeout: 30000 }).then(() => true, () => false), `${label}: and its parts stay a level under it`);
  await usual.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nOne title.');
