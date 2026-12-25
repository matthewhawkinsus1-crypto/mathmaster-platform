// HOME WHILE A CLASS SITS A TEST.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/testInClassJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// A student in a Test sends Home no live record, so Home called every one of
// them late: red, "Not started", "Check the device and the sign-in". During the
// Test's own class time their tiles are plain, and one line says why. A lesson
// is open too, one student is in it and one has a hand up. With no class time
// set, or on another day of the Test, Home is as it was.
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
const flat = (text) => text.replace(/\s+/g, ' ');

// One lesson and one Test are open. Two students are in the lesson, one with a hand up; six send nothing.
const aTest = ({ availability }) => {
  const store = window.__mmHarnessStore;
  const now = Date.now();
  const iso = (ms) => new Date(ms).toISOString();
  const DAY = 86_400_000;
  const lesson = store.get('assignments/a-today');
  const open = { releaseAt: iso(now - DAY), dueAt: iso(now + DAY), lateDueAt: iso(now + 2 * DAY) };
  store.set('assignments/a-today', { ...lesson, ...open });
  const date = new Date(now + (availability.day || 0) * DAY);
  const pad = (value) => String(value).padStart(2, '0');
  const window_ = availability.days ? { id: 'c', mode: 'custom', opensAt: now - availability.days * DAY, closesAt: now + availability.days * DAY } : { id: 'd', mode: 'classPeriod', dateKey: `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` };
  store.set('assignments/a-test', {
    ...lesson, ...open, id: 'a-test', title: 'Unit 3 Test', assessmentPolicy: { mode: 'testCycle', passingScore: 70 },
    testAvailability: availability.set === false ? null : { policy: 'classTime', classWindows: Object.fromEntries(lesson.assignedClassIds.map((id) => [id, [window_]])) },
  });
  const keys = JSON.parse(localStorage.getItem('mm-teacher-workflow-harness-db-v1')).map(([key]) => key).filter((key) => key.startsWith('presence/'));
  keys.forEach((key, index) => store.set(key, index < 2
    ? { ...store.get(key), startedAt: now - 600_000, lastInteractionAt: now, updatedAt: now, pageVisible: true, helpRequestedAt: index ? null : now }
    : { ...store.get(key), startedAt: now - DAY - 600_000, lastInteractionAt: now - DAY, updatedAt: now - DAY, helpRequestedAt: null }));
};
const LINE = 'Unit 3 Test is open. Home cannot see who is testing. Open the Test to see each student.';
const CASES = [
  ['class time', { availability: {} }, true],
  ['no class time set', { availability: { set: false } }, false],
  ['open for four days', { availability: { days: 2 } }, false],
  ['the day after the Test', { availability: { day: -1 } }, false],
];

for (const [width, height] of [[1366, 768], [390, 844]]) {
  for (const view of ['usual', 'new']) {
    for (const [name, setup, calm] of CASES) {
      const label = `${width > 640 ? 'laptop' : 'phone'}, ${view} view, ${name}`;
      const context = await newSchoolContext(browser, { viewport: { width, height }, deviceScaleFactor: SHOTS ? 2 : 1 });
      if (view === 'new') await context.addInitScript(() => localStorage.setItem('mathmaster:newTeacherView:harness-teacher-uid', 'on'));
      const page = await context.newPage();
      page.on('pageerror', (error) => failures.push(`${label}: page error ${error.message}`));
      await page.goto(`${PAGE}?reset=1&presenceBeat=manual&p3StartMin=20`, { waitUntil: 'domcontentloaded', timeout: 180_000 });
      const room = page.locator(view === 'new' ? '.tn-now__room' : '#home-live-class');
      await room.waitFor({ timeout: 60_000 });
      await page.waitForFunction(() => Boolean(window.__mmHarnessStore?.get?.('assignments/a-today')));
      await page.waitForTimeout(1500);
      await page.evaluate(aTest, setup);
      await page.waitForTimeout(1500);
      if (view === 'usual') {
        // On a phone each who has not started is one line; a press opens the card.
        const lines = room.locator('[data-not-started-line] > summary');
        const folded = width <= 640 && !calm ? 6 : 0;
        check(await lines.count() === folded, `${label}: ${folded ? 'the six are one line each' : 'every card is whole'}`, String(await lines.count()));
        for (const line of await lines.all()) await line.click();
      }
      const said = flat(await room.innerText());
      const times = (words) => said.split(words).length - 1;
      check(times(LINE) === (calm ? 1 : 0), `${label}: ${calm ? 'one line says the Test is open' : 'no line about a Test'}`, said.slice(0, 300));
      if (view === 'usual') {
        const looks = Number((said.match(/(\d+) need a look/) || [])[1] || 0);
        check(looks === (calm ? 1 : 7), `${label}: ${calm ? 'only the raised hand needs a look' : 'as it was, seven need a look'}`, said.slice(0, 200));
        check(times('Not in a lesson') === (calm ? 6 : 0) && times('Check the device') === (calm ? 0 : 6), `${label}: ${calm ? 'six tiles read "Not in a lesson", once each, with no advice' : 'the six still read as they did'}`, said.slice(0, 900));
        check(!calm || !/No assignment open|Not started/.test(said), `${label}: ${calm ? 'nothing untrue on a tile' : 'unchanged'}`, said.slice(0, 900));
      } else {
        const count = async (words) => Number(await room.locator('.tn-count').filter({ hasText: words }).locator('.tn-count__value').innerText());
        check(await count('need you') === (calm ? 1 : 7) && await count('not started') === (calm ? 0 : 6), `${label}: ${calm ? '1 needs you, 0 not started' : 'as it was, 7 need you'}`, said.slice(0, 300));
        await room.locator('.tn-count').filter({ hasText: 'all here' }).click();
        const all = flat(await room.innerText());
        check(all.split('Not in a lesson').length - 1 === (calm ? 6 : 0) && all.split(LINE).length - 1 === (calm ? 1 : 0), `${label}: "all here" lists ${calm ? 'the six, under the same line' : 'them as before'}`, all.slice(0, 500));
      }
      check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `${label}: no sideways scroll`);
      if (SHOTS && name === 'class time') {
        await room.scrollIntoViewIfNeeded();
        await room.evaluate((element) => window.scrollTo(0, element.getBoundingClientRect().top + window.scrollY - 90));
        await page.screenshot({ path: path.join(SHOTS, `test-${view}-${width}.png`) });
      }
      await context.close();
    }
  }
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nDuring a Test, Home is calm and says why.');
