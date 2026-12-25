// THE TEACHER'S OWN COMPUTER IS OFFLINE, AND THE SCREEN SAYS SO (polish row 669).
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/teacherOfflineNoticeJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// When the teacher's internet drops, students age to "not signed in" and
// nothing said whose connection it was. Home and Classes (its list of classes;
// the same line is on a class's own page) now carry one line
// while the browser reports it is offline, and lose it when it is back. In
// the usual teacher view and the new one, on a laptop and a phone. No
// student's status is changed by it: this harness's stand-in presence does
// not age, so the ageing itself is not shown here.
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
const WORDS = 'This computer is offline. Who is here, and what each student is doing, may be out of date until the connection is back.';
// The screen without its running clocks ("9:56 left"), which move whether or not it is offline.
const steady = (text) => text.replace(/\d{1,2}:\d{2}/g, '0:00').replace(/\s+/g, ' ').trim();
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
    const notice = page.locator('[data-teacher-offline]');
    for (const screen of ['Home', view === 'new' ? 'Class' : 'Classes']) {
      // Each screen is opened while online, so its code is loaded before the connection goes.
      await open(page, new RegExp(`${screen}$`));
      await page.waitForTimeout(1200);
      check(await notice.count() === 0, `${label}, ${screen}: online, there is no line`);
      const before = steady(await page.locator('main, #root').first().innerText());
      await context.setOffline(true);
      await notice.waitFor({ timeout: 5000 }).catch(() => {});
      check(await notice.count() === 1 && await notice.isVisible(), `${label}, ${screen}: offline, the screen says so`);
      check((await notice.innerText({ timeout: 1000 }).catch(() => '')) === WORDS, `${label}, ${screen}: in these words`, await notice.innerText({ timeout: 1000 }).catch(() => ''));
      check(await notice.getAttribute('role', { timeout: 1000 }).catch(() => '') === 'status', `${label}, ${screen}: a screen reader hears it`);
      const during = steady((await page.locator('main, #root').first().innerText()).replace(WORDS, ''));
      check(during === before, `${label}, ${screen}: nothing else on the screen changed`);
      check(!(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1)), `${label}, ${screen}: the page does not scroll sideways`);
      if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `offline-${label.replace(/[ ,]+/g, '-')}-${screen}.png`) });
      await context.setOffline(false);
      await notice.waitFor({ state: 'detached', timeout: 5000 }).catch(() => {});
      check(await notice.count() === 0, `${label}, ${screen}: back online, the line goes`);
    }
    await context.close();
  }
}
await browser.close();
if (failures.length) { console.error(`\n${failures.length} finding(s):\n${failures.join('\n')}`); process.exit(1); }
console.log('\nOffline, the teacher\'s presence screens say whose connection it is.');
