/*
 * THE NEW TEACHER VIEW AT TABLET WIDTHS.
 *
 * The classic page stacks its navigation over the content at 860px and below
 * (App.css); the new view's own phone layout starts at 760. Between the two,
 * an upright iPad (768 to 834) drew the rail in a full-height band above the
 * page and every screen began half a screen down. At each width around both
 * limits, every place must start at the top, beside the rail (on a
 * phone the rail is the bar at the foot), its tabs in sight, and nothing scroll
 * sideways.
 *
 *   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
 *   node tests/browser/teacherWorkflow/newTeacherViewWidths.mjs
 */
import path from 'node:path';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const SHOTS = process.env.SHOTS_DIR || null;
const WIDTHS = [390, 744, 760, 761, 768, 820, 834, 860, 861, 880, 1024, 1180, 1366];
const PLACES = ['home', 'class', 'grading', 'teams', 'families', 'students', 'plan', 'setup'];
const PHONE = 760;

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--no-sandbox'] });
const findings = [];
const queue = [...WIDTHS];
const walk = async (width) => {
  const context = await newSchoolContext(browser, { viewport: { width, height: 1112 }, hasTouch: true });
  await context.addInitScript(() => { try { window.localStorage.setItem('mathmaster:newTeacherView:harness-teacher-uid', 'on'); } catch { /* not remembered */ } });
  const page = await context.newPage();
  page.on('pageerror', (error) => findings.push(`${width}: page error: ${error.message}`));
  await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1&p3Over=1`, { waitUntil: 'load' });
  await page.locator('.tn-top').waitFor({ timeout: 60_000 });
  for (const place of PLACES) {
    const item = page.locator(`.tn-rail__item[data-place="${place}"]:visible`).first();
    if (!await item.count()) await page.locator('.tn-rail__more > summary').click();
    await item.click();
    await page.locator(`.tn-rail__item[data-place="${place}"][aria-current="page"]`).first().waitFor({ state: 'attached', timeout: 20_000 });
    const box = await page.evaluate(() => {
      window.scrollTo(0, 0);
      const of = (selector) => document.querySelector(selector).getBoundingClientRect();
      const [top, rail] = [of('.tn-top'), of('.tn-rail')];
      return { top: top.top, left: top.left, railTop: rail.top, railRight: rail.right, tabs: [...document.querySelectorAll('.tn-tabs')].map((row) => row.scrollWidth - row.clientWidth)[0] || 0, sideways: document.documentElement.scrollWidth - window.innerWidth };
    });
    const at = `${width} ${place}`;
    if (box.top > 8) findings.push(`${at}: the page starts ${Math.round(box.top)}px down`);
    if (width > PHONE && (box.railTop > 8 || box.left < box.railRight - 1)) findings.push(`${at}: the rail is not beside the page`);
    if (width <= PHONE && box.railTop < 556) findings.push(`${at}: the rail is not at the foot of the screen`);
    // Every tab of the two places with six is in sight from an upright iPad up.
    if (width >= 768 && ['grading', 'teams'].includes(place) && box.tabs > 0) findings.push(`${at}: ${box.tabs}px of its tabs are out of sight`);
    if (box.sideways > 0) findings.push(`${at}: scrolls sideways by ${box.sideways}px`);
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `width-${width}-${place}.png`) });
  }
  await context.close();
};
await Promise.all([0, 1].map(async () => { while (queue.length) await walk(queue.shift()); }));
await browser.close();
findings.forEach((line) => console.log(`FAIL ${line}`));
console.log(`${WIDTHS.length} widths, ${PLACES.length} places each: ${findings.length} findings.`);
process.exit(findings.length ? 1 : 0);
