/*
 * THE NEW TEACHER VIEW, MEASURED BESIDE THE CLASSIC ONE
 * (docs/plans/2026-12-07-teacher-view-redesign.md, section 7).
 *
 * Opens the in-memory teacher harness (synthetic school, no Firebase) at one
 * teacher's real load and prints, for each screen in each view, what the
 * 2026-12-07 audit measured on the live site: screens tall, words, buttons,
 * and the time until the text stopped changing. With --shots <dir> it also
 * saves a screenshot of each, light and dark, at 1366x768 and 390x844.
 *
 *   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
 *   node tests/browser/teacherViewMeasure.mjs [--shots <dir>] [--full-load]
 *
 * --full-load is the plan's own size: 8 classes, 170 students, 110 lessons.
 *
 * It measures and reports; it asserts nothing, so it is not a CI gate.
 */
import path from 'node:path';
// The school's clock, as every driver of this harness (a Wednesday, 11:00 in Chicago): the fixture builds
// the bell schedule from the browser's clock, so the numbers mean the same thing on every run.
import { newSchoolContext } from './teacherWorkflow/schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const ORIGIN = `http://127.0.0.1:${process.env.TEACHER_HARNESS_PORT || 5188}`;
const PAGE = `${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1&gradeExport=scale&fullClass=1${process.argv.includes('--full-load') ? '&load=full' : ''}`;
const SWITCH_KEY = 'mathmaster:newTeacherView:harness-teacher-uid';
const shotsAt = process.argv.indexOf('--shots');
const shotsDir = shotsAt > 0 ? path.resolve(process.argv[shotsAt + 1]) : null;

// [name, extra query, the place to open once Home has drawn (new view: its id; classic view: the sidebar's label)]
const SCENES = [
  ['home-no-class', '&p3Over=1', null, null],
  ['home-in-class', '&p3StartMin=20', null, null],
  ['grading', '&p3Over=1', ['grading'], ['Grades']],
  ['teams', '&p3Over=1', ['teams'], ['Grade Export']],
  ['families', '&p3Over=1', ['families'], ['Parent Contacts']],
  ['students', '&p3Over=1', ['students'], ['Students']],
];
const VIEWPORTS = [['desktop', 1366, 768], ['phone', 390, 844]];

const settle = async (page) => {
  const started = Date.now();
  let last = '';
  let stableSince = Date.now();
  while (Date.now() - started < 30_000) {
    const text = await page.evaluate(() => document.body.innerText);
    if (text !== last) { last = text; stableSince = Date.now(); }
    else if (Date.now() - stableSince >= 1500 && !/Loading|Opening/.test(text)) break;
    await page.waitForTimeout(250);
  }
  return Date.now() - started - 1500;
};

const measure = (page) => page.evaluate(() => {
  const content = document.querySelector('.mm-dashboard-content') || document.body;
  const frame = content.getBoundingClientRect().top + window.scrollY;
  return {
    screens: Number((document.documentElement.scrollHeight / window.innerHeight).toFixed(1)),
    words: (content.innerText || '').split(/\s+/).filter(Boolean).length,
    // Visible ones, as the audit counted: a button inside a closed fold is not on screen.
    buttons: [...content.querySelectorAll('button, summary, [role="tab"], [role="button"]')].filter((element) => element.checkVisibility()).length,
    frameHeight: Math.round(frame),
    navigation: document.querySelectorAll('nav[aria-label="Teacher places"] > button, nav[aria-label="Teacher dashboard navigation"] button[title]').length,
    sideways: document.documentElement.scrollWidth > window.innerWidth,
  };
});

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined, args: ['--no-sandbox'] });
const rows = [];
for (const view of ['classic', 'new']) {
  for (const [device, width, height] of VIEWPORTS) {
    for (const scheme of shotsDir ? ['light', 'dark'] : ['light']) {
      const context = await newSchoolContext(browser, { viewport: { width, height }, colorScheme: scheme });
      if (view === 'new') await context.addInitScript((key) => { try { window.localStorage.setItem(key, 'on'); } catch { /* the choice is only not remembered */ } }, SWITCH_KEY);
      for (const [scene, query, newPress, classicPress] of SCENES) {
        const page = await context.newPage();
        await page.goto(`${PAGE}${query}`, { waitUntil: 'load' });
        await page.getByRole('heading', { name: /^Good (morning|afternoon|evening)$/ }).waitFor();
        let ready = await settle(page);
        const press = view === 'new' ? newPress : classicPress;
        if (press) {
          for (const name of press) {
            const nav = view === 'new'
              ? page.locator(`nav[aria-label="Teacher places"] button[data-place="${name}"]`).first()
              : page.locator(`nav[aria-label="Teacher dashboard navigation"] button[title="${name}"]`);
            await nav.evaluate((element) => element.click());
          }
          ready = await settle(page);
        }
        if (scheme === 'light') rows.push({ view, device, scene, readyMs: ready, ...(await measure(page)) });
        if (shotsDir) await page.screenshot({ path: path.join(shotsDir, `${scene}-${view}-${device}-${scheme}.png`) });
        await page.close();
      }
      await context.close();
    }
  }
}
await browser.close();

console.log('| Screen | Device | View | Screens | Words | Buttons | Frame px | Ready ms |');
console.log('|---|---|---|---|---|---|---|---|');
for (const scene of SCENES.map((entry) => entry[0])) {
  for (const device of VIEWPORTS.map((entry) => entry[0])) {
    for (const row of rows.filter((entry) => entry.scene === scene && entry.device === device)) {
      console.log(`| ${scene} | ${device} | ${row.view} | ${row.screens} | ${row.words} | ${row.buttons} | ${row.frameHeight} | ${row.readyMs} |${row.sideways ? ' scrolls sideways' : ''}`);
    }
  }
}
