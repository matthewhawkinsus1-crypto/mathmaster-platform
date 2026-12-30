// A NEW TEACHER'S FIRST DAY, SWITCHED ON, in the real app with in-memory fakes.
//
//   npx vite --config tests/browser/teacherFirstDay/vite.config.mjs &
//   node tests/browser/teacherFirstDay/journeys.mjs        (SHOTS=<dir> keeps the pictures)
//
// Laptop and phone, the usual view and the new one: no class; a class and no lesson; a school as usual.
// Then the starter lesson looked over, created for the class, and the first day over. Exit code 1 on any finding.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { newSchoolContext } from '../teacherWorkflow/schoolClock.mjs';

const ONLY = process.env.ONLY || ''; // e.g. ONLY=laptop
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const PAGE = `${process.env.TEACHER_FIRST_DAY_ORIGIN || 'http://127.0.0.1:5191'}/tests/browser/teacherWorkflow/index.html`;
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
const STORE = 'mm-teacher-workflow-harness-db-v1';
const STEP = 'Your next step: give your class its first lesson';
const ALARMS = /need a look|Not started|Has not started|No class is in session|No classes have been created yet|Submission recovery|Needs your attention|present students working/;

/** The fake school with some of its records taken away, before the page reads it. */
const open = async (size, view, empty) => {
  const context = await newSchoolContext(browser, { viewport: size });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`page error ${error.message}`));
  await page.goto(`${PAGE}?reset=1`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
  await page.evaluate(({ key, what, next }) => {
    const gone = new RegExp(`^(${what})/`);
    // No bell times either: a class in session keeps its live room, for attendance.
    const kept = JSON.parse(localStorage.getItem(key)).filter(([where]) => !gone.test(where) && !(what && where === 'settings/classSchedule'));
    localStorage.setItem(key, JSON.stringify(kept));
    if (next) Object.keys(localStorage).forEach((name) => { if (/view/i.test(name)) localStorage.removeItem(name); });
  }, { key: STORE, what: empty, next: view === 'new' });
  await page.goto(PAGE, { waitUntil: 'domcontentloaded' });
  if (view === 'new') await page.getByRole('button', { name: 'Try the new teacher view' }).click({ timeout: 60000 });
  return { context, page };
};
const words = (page) => page.evaluate(() => document.querySelector('main')?.innerText || '');
const shot = (page, name) => (SHOTS ? page.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage: true }) : null);
const fits = (page) => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);
const NO_CLASS = 'classes|users|students|grades|assignments|livePresence|presence';
const NO_LESSON = 'assignments|livePresence|presence';

for (const [name, size] of [['laptop', { width: 1366, height: 768 }], ['phone', { width: 390, height: 844 }]]) {
  if (ONLY && ONLY !== name) continue;
  for (const view of ['usual', 'new']) {
    const label = `${name}, ${view} view`;
    {
      const { context, page } = await open(size, view, NO_CLASS);
      await page.getByRole('heading', { name: 'No classes yet' }).waitFor({ timeout: 60000 }).catch(() => {});
      await page.waitForTimeout(1500);
      const said = await words(page);
      check((said.match(/No classes yet/g) || []).length === 1 && /ask your administrator to give you one/.test(said), `${label}: no class: told once, and whom to ask`, said.slice(0, 300));
      check(!ALARMS.test(said), `${label}: no class: no alarm`, ALARMS.exec(said)?.[0]);
      check(await fits(page), `${label}: no class: nothing scrolls sideways`);
      await shot(page, `no-class-${name}-${view}`);
      // Two places that need no class. Home is opened again between them.
      for (const [button, there] of [['Open Demo Experience', /demo/i], ['Open the Library', /Start with a ready lesson/]]) {
        await page.getByRole('button', { name: button }).click();
        await page.waitForTimeout(1500);
        const shown = await words(page);
        check(there.test(shown) && !/No classes yet/.test(shown), `${label}: no class: "${button}" opens it`, shown.slice(0, 200));
        if (button !== 'Open the Library') await page.getByRole('button', { name: 'Home', exact: true }).first().click();
      }
      await context.close();
    }
    {
      const { context, page } = await open(size, view, NO_LESSON);
      await page.getByRole('heading', { name: STEP }).waitFor({ timeout: 60000 }).catch(() => {});
      await page.waitForTimeout(1500);
      const said = await words(page);
      check((await page.getByRole('heading', { name: STEP }).count()) === 1, `${label}: a class and no lesson: one next step`, said.slice(0, 300));
      check(!ALARMS.test(said), `${label}: a class and no lesson: no alarm`, ALARMS.exec(said)?.[0]);
      check(await fits(page), `${label}: a class and no lesson: nothing scrolls sideways`);
      await shot(page, `no-lesson-${name}-${view}`);
      if (view === 'usual') {
        // No bell times, so no class is ever in session: attendance is still one press away, and nobody is late.
        await page.getByRole('group', { name: 'Attendance' }).getByRole('button', { name: 'Algebra I — Period 1' }).click();
        await page.getByRole('button', { name: 'Attendance', exact: true }).click();
        await page.getByText("Today's Live Attendance").waitFor({ timeout: 15000 });
        const late = page.getByRole('button', { name: /Late/ }).first();
        await late.click();
        await page.waitForTimeout(800);
        const room = await words(page);
        check(!/need a look|Not started|Has not started/.test(room), `${label}: attendance with no bell times, and nobody is called late to a lesson`, room.slice(0, 300));
        await shot(page, `attendance-${name}-${view}`);
        await page.getByRole('group', { name: 'Attendance' }).getByRole('button', { name: 'Algebra I — Period 1' }).click();
        check((await page.getByRole('heading', { name: 'Live Class' }).count()) === 0, `${label}: pressed again, the room closes`);
      }
      await page.getByRole('button', { name: 'Open the Library' }).click();
      await page.getByRole('heading', { name: 'Start with a ready lesson' }).waitFor({ timeout: 30000 });
      const library = await words(page);
      check(/Two-Step Equations: Undo, Then Check/.test(library) && !/match this filter|Repair Center|No V5/.test(library), `${label}: the empty Library offers the starter lesson and nothing else`, library.slice(0, 300));
      check(await fits(page), `${label}: the Library: nothing scrolls sideways`);
      await shot(page, `library-${name}-${view}`);
      await page.getByRole('button', { name: 'Look it over' }).click();
      const review = page.getByRole('dialog').filter({ hasText: 'Two-Step Equations: Undo, Then Check' }).first();
      await review.waitFor({ timeout: 60000 });
      check(true, `${label}: it opens in the ordinary review`);
      await shot(page, `review-${name}-${view}`);
      const stored = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).filter(([where]) => where.startsWith('assignments/')).length, STORE);
      check(stored === 0, `${label}: looking saves nothing`, `${stored} stored`);
      if (name === 'laptop') {
        // Created for one class: it is that district's own record, and the first day is over.
        await review.getByLabel(/Algebra I — Period 1/).first().check();
        await review.getByRole('button', { name: /^Create & Assign/ }).click();
        await review.waitFor({ state: 'detached', timeout: 60000 }).catch(() => {});
        const made = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).filter(([where]) => /^assignments\/[^/]+$/.test(where)).map(([, record]) => record), STORE);
        const [record] = made;
        const teacher = await page.evaluate((key) => JSON.parse(localStorage.getItem(key)).find(([where, value]) => where.startsWith('classes/') && value.name === 'Algebra I — Period 1')?.[1]?.district, STORE);
        check(made.length === 1 && record.title === 'Two-Step Equations: Undo, Then Check' && record.assignedClassIds?.length === 1, `${label}: created once, for the one class`, JSON.stringify(made).slice(0, 300));
        check(Boolean(teacher) && record?.district === teacher, `${label}: the record carries its class's district`, `${record?.district} and ${teacher}`);
        await page.getByRole('button', { name: 'Home', exact: true }).first().click();
        await page.waitForTimeout(1500);
        check(!(await words(page)).includes(STEP), `${label}: with the first lesson given, Home is as it always was`);
        await shot(page, `after-${name}-${view}`);
      }
      await context.close();
    }
    {
      const { context, page } = await open(size, view, '');
      await page.waitForTimeout(3000);
      check(!(await words(page)).includes(STEP), `${label}: a teacher with lessons: no step`);
      await context.close();
    }
  }
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s): ${failures.join('; ')}`); process.exit(1); }
console.log('\nA new teacher has one next step, and no alarm about work that does not exist.');
