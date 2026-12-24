// A STUDENT'S LEVEL IS SHOWN ONLY WHERE IT IS KNOWN (polish walk, row 477), in
// the teacher app (in-memory Firebase, synthetic school).
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/homeBadgeSaysOnlyWhatIsKnownJourneys.mjs
//
// Home and the live room do not load students' levels, and every student there
// read "Establishing Baseline", however much they had done.
//
//   Home, today's view         the class's students, and no level on any of them
//   the live room, new view    the same
//   Students                   the levels are loaded there, and still shown
//   Home again                 the class's students are still there
//
// Exits non-zero on any failure. Pictures: SHOTS, or tests/browser/artifacts/homeBadge.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const SHOTS = process.env.SHOTS || path.join(path.dirname(fileURLToPath(import.meta.url)), '../artifacts/homeBadge');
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
const NOT_KNOWN = 'Establishing Baseline';

for (const { name, ...device } of [
  { name: 'laptop', viewport: { width: 1366, height: 900 } },
  { name: 'phone', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
]) {
  const open = async (view) => {
    const context = await newSchoolContext(browser, device);
    const page = await context.newPage();
    page.on('pageerror', (error) => check(false, `${name}: page error`, error.message));
    await page.addInitScript((value) => localStorage.setItem('mathmaster:newTeacherView:harness-teacher-uid', value), view);
    await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(2500);
    return page;
  };
  const unknowns = (page) => page.getByText(NOT_KNOWN, { exact: true }).filter({ visible: true }).count();
  const tiles = (page) => page.getByText('Val Jensen', { exact: true }).filter({ visible: true }).count();

  let page = await open('off');
  check(await tiles(page) > 0, `${name}, today's Home: the class's students are there`);
  check(await unknowns(page) === 0, `${name}, today's Home: nobody is "${NOT_KNOWN}"`, String(await unknowns(page)));
  await page.getByText('Val Jensen', { exact: true }).filter({ visible: true }).first().scrollIntoViewIfNeeded();
  await page.screenshot({ path: path.join(SHOTS, `home-badge-${name}.png`) });

  if (name === 'laptop') {
    await page.getByRole('button', { name: /Students$/ }).first().click();
    await page.waitForTimeout(3000);
    const table = page.getByRole('region', { name: 'Students', exact: true });
    const levels = await table.locator('tbody tr').evaluateAll((rows) => rows.map((row) => row.innerText.replace(/\s+/g, ' ')));
    const LEVEL = /Establishing Baseline|On Level|Advanced|Above Level|Below Level|Needs Intervention|Approaching|Developing/i;
    check(levels.length > 0 && levels.every((row) => LEVEL.test(row)), `${name}, Students: every student still has a level`, JSON.stringify(levels.slice(0, 3)));
    await page.getByRole('button', { name: /Home$/ }).first().click();
    await page.waitForTimeout(2000);
    check(await tiles(page) > 0, `${name}, Home again: the class's students are there`);
  }
  await page.context().close();

  page = await open('on');
  await page.getByRole('button', { name: 'Live room' }).filter({ visible: true }).first().click();
  await page.waitForTimeout(1500);
  check(await tiles(page) > 0, `${name}, the live room in the new view: the class's students are there`);
  check(await unknowns(page) === 0, `${name}, the live room in the new view: nobody is "${NOT_KNOWN}"`, String(await unknowns(page)));
  await page.context().close();
}

await browser.close();
if (failures.length) {
  console.error(`\n${failures.length} failure(s):\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
console.log('\nLevels on Home: all checks pass.');
