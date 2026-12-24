// GRADES OPENS ON A LESSON THE CLASS HAS BEGUN (polish walk, row 439), in the
// teacher app (in-memory Firebase, synthetic school).
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/gradesOpensOnWorkJourneys.mjs
//
// A lesson due yesterday, late work still taken, that nobody began: Grades
// opened on it, a class of "not started", with the lessons that have grades
// further down the list.
//
//   opening        Grades opens on a lesson with work, and says so in the bar
//   class first    the same when the class was chosen on another page, and
//                  Grades opens before its grades have loaded
//   the empty one  is still in the list, and can be chosen, and stays chosen
//   nothing begun  a class with no work at all still opens on a lesson
//
// Exits non-zero on any failure. Pictures: SHOTS, or tests/browser/artifacts/gradesOpensOnWork.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const SHOTS = process.env.SHOTS || path.join(path.dirname(fileURLToPath(import.meta.url)), '../artifacts/gradesOpensOnWork');
mkdirSync(SHOTS, { recursive: true });
const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launch.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launch);

const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail && !ok ? ` — ${detail}` : ''}`);
  if (!ok) failures.push(label);
};
const HOME = `${ORIGIN}/tests/browser/teacherWorkflow/index.html`;

for (const { name, ...device } of [
  { name: 'laptop', viewport: { width: 1366, height: 900 } },
  { name: 'phone', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
]) {
  const openGrades = async ({ nobody = false, classFirst = false } = {}) => {
    const context = await newSchoolContext(browser, device);
    const page = await context.newPage();
    page.on('pageerror', (error) => check(false, `${name}: page error`, error.message));
    await page.goto(`${HOME}?reset=1`, { waitUntil: 'networkidle' });
    await page.evaluate((noWork) => {
      const store = window.__mmHarnessStore;
      const lesson = store.get('assignments/a-today');
      const day = 86_400_000;
      const at = (days) => new Date(Date.now() + days * day).toISOString();
      // Whatever says when the lesson runs is replaced; the rest is the lesson's own.
      store.set('assignments/a-empty', JSON.parse(JSON.stringify({
        ...lesson, id: 'a-empty', title: 'Nobody Began This One', dueAt: at(-1), dueDate: at(-1), lateDueAt: at(1.5), lateDueDate: at(1.5),
      }).replaceAll('a-today', 'a-empty')));
      if (noWork) store.paths('grades/').filter((where) => where.split('/').length === 2).forEach((where) => store.set(where, { ...store.get(where), gradesByAssignment: {} }));
    }, nobody);
    await page.goto(HOME, { waitUntil: 'networkidle' });
    const go = async (tab) => {
      const button = page.getByRole('button', { name: new RegExp(`${tab}$`) }).filter({ visible: true });
      // A phone keeps the sidebar behind its menu button.
      if (!await button.count()) await page.getByRole('button', { name: /menu|navigation/i }).filter({ visible: true }).first().click();
      await button.first().click();
    };
    // The class chosen on another page: Grades then opens before its grades have loaded.
    if (classFirst) {
      await go('Assignments');
      await page.getByRole('button', { name: /^All classes/ }).filter({ visible: true }).first().click();
      await page.getByText('Algebra II — Period 3', { exact: true }).filter({ visible: true }).first().click();
    }
    await go('Grades');
    if (!classFirst) await page.locator('[aria-label="Classes"] button', { hasText: 'Algebra II — Period 3' }).first().click();
    await page.waitForTimeout(3000);
    return page;
  };
  const picker = (page) => page.locator('.tw-gradebook-bar select').first();
  const chosen = (page) => picker(page).evaluate((select) => select.options[select.selectedIndex].text);
  const notStarted = async (page) => /(\d+) NOT STARTED/i.exec((await page.getByLabel('Assignment and class summary').innerText()).replace(/\s+/g, ' '))?.[1];

  let page = await openGrades();
  const opened = await chosen(page);
  check(!/Nobody Began/.test(opened) && !/Choose an assignment/.test(opened), `${name}: Grades opens on a lesson with work`, opened);
  check(Number(await notStarted(page)) < 8, `${name}: it is not a class of "not started"`, `${await notStarted(page)} of 8`);
  await page.screenshot({ path: path.join(SHOTS, `grades-opens-${name}.png`) });
  await picker(page).selectOption({ label: await picker(page).evaluate((select) => [...select.options].find((option) => /Nobody Began/.test(option.text)).text) });
  await page.waitForTimeout(2000);
  check(/Nobody Began/.test(await chosen(page)) && await notStarted(page) === '8', `${name}: the one nobody began can be chosen, and stays`, await chosen(page));
  await page.context().close();

  page = await openGrades({ classFirst: true });
  check(!/Nobody Began|Choose an/.test(await chosen(page)) && Number(await notStarted(page)) < 8, `${name}: the same with the class chosen before, before the grades load`, await chosen(page));
  await page.context().close();

  page = await openGrades({ nobody: true });
  check(/Nobody Began/.test(await chosen(page)), `${name}: with no work at all, the open one due soonest, as before`, `${await chosen(page)}, ${await notStarted(page)} not started`);
  await page.context().close();
}

await browser.close();
if (failures.length) {
  console.error(`\n${failures.length} failure(s):\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
console.log('\nWhere Grades opens: all checks pass.');
