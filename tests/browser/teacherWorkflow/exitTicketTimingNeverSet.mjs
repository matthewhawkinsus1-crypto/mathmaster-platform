// EXIT TICKET TIMING THAT NOBODY SET, IN THE REAL ASSIGNMENT REVIEW (audit four on ROW-405).
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs --host 127.0.0.1 --port 5391 --strictPort &
//   TEACHER_HARNESS_ORIGIN=http://127.0.0.1:5391 node tests/browser/teacherWorkflow/exitTicketTimingNeverSet.mjs
//
// A made-up older lesson has an exit ticket and no stored `dol.enabled`. "Review / Edit Setup" shows the timing
// ticked, as the server runs it. Saving without touching it writes no `dol.enabled` and keeps the day the timer
// already used. Unticking it writes `false`; ticking it again writes `true`. The app runs with `firebase/*` replaced
// by in-memory fakes, so nothing can reach a Firebase project. Exit 1 on any finding.
import { mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const ARTIFACTS = process.env.SCREENSHOT_DIR || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../artifacts/exitTicketTimingNeverSet');
mkdirSync(ARTIFACTS, { recursive: true });
const SLOW = 300_000; // each change to the review runs the whole Pre-Flight again
const LESSON_NAME = 'L1_Day1_Interval_Domain_Range.json';
const LESSON_TEXT = readFileSync(path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../teacher-import-jsons/algebra2-honors-module1', LESSON_NAME), 'utf8');
const TITLE = JSON.parse(LESSON_TEXT).assignment.title;
const DUE_DAY = '2027-01-08';

const findings = [];
let checks = 0;
const browser = await chromium.launch({ args: ['--no-sandbox'], ...(process.env.PLAYWRIGHT_MODULE ? {} : { executablePath: process.env.CHROMIUM_PATH || '/opt/pw-browsers/chromium' }) });
for (const device of [
  { name: 'laptop', viewport: { width: 1366, height: 768 }, deviceScaleFactor: 2 },
  { name: 'phone', viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
]) {
  const { name, ...options } = device;
  const check = (what, ok, seen) => { checks += 1; if (!ok) findings.push(`${name}: ${what} (${JSON.stringify(seen)})`); };
  const context = await newSchoolContext(browser, options);
  const page = await context.newPage();
  page.on('pageerror', (error) => findings.push(`${name}: page error: ${error.message}`));
  try {
    await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1`, { waitUntil: 'domcontentloaded' });
    await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
    const review = page.locator('[aria-label="Lesson pre-flight review"]');
    const box = review.getByRole('checkbox', { name: /Use the class-period DOL window/ });
    const saveAs = async (words) => {
      if (name === 'phone') await review.getByRole('navigation', { name: 'Review steps' }).getByRole('button', { name: /Check/ }).click();
      await review.locator('footer').getByRole('button', { name: words }).click({ timeout: SLOW });
      await review.waitFor({ state: 'detached', timeout: SLOW });
    };
    // A real lesson, imported and saved to the Library, then made an older one: no timing choice, no exit ticket day.
    await page.locator('nav, aside').getByRole('button', { name: /Assignments$/ }).first().click();
    const paths = () => page.evaluate(() => window.__mmHarnessStore.paths('assignments/'));
    const before = await paths();
    await page.locator('summary', { hasText: 'Create and Assign' }).first().click();
    await page.locator('input[type="file"][accept="application/json,.json"]').setInputFiles({ name: LESSON_NAME, mimeType: 'application/json', buffer: Buffer.from(LESSON_TEXT) });
    await review.waitFor({ timeout: SLOW });
    await saveAs(/^(Save to Library|Save)$/);
    await page.waitForFunction((count) => window.__mmHarnessStore.paths('assignments/').length > count, before.length, { timeout: SLOW });
    const PATH_NAME = (await paths()).find((entry) => !before.includes(entry));
    await page.evaluate(([target, day]) => {
      const store = window.__mmHarnessStore;
      const { dol, releaseAt, ...lesson } = store.get(target);
      const { enabled, instructionDate, instructionDatesByClassPeriod, ...older } = dol;
      store.set(target, { ...lesson, dueAt: day, dol: older });
    }, [PATH_NAME, DUE_DAY]);
    const stored = () => page.evaluate((target) => window.__mmHarnessStore.get(target).dol, PATH_NAME);
    const open = async () => {
      const menu = page.getByRole('button', { name: `More actions for ${TITLE}` }).first();
      const group = page.locator('details', { has: page.locator('summary', { hasText: 'Library copies' }) }).last();
      if (!(await menu.isVisible())) await group.locator('summary').first().click();
      await menu.scrollIntoViewIfNeeded();
      await menu.click();
      await page.getByRole('menuitem', { name: 'Review / Edit Setup' }).first().click();
      await review.waitFor({ timeout: SLOW });
      await review.getByRole('navigation', { name: 'Review steps' }).getByRole('button', { name: /Delivery/ }).click();
      await box.scrollIntoViewIfNeeded({ timeout: SLOW });
    };
    const save = async () => { await saveAs(/^Save Setup$/); return stored(); };

    await open();
    check('never set opens ticked', await box.isChecked());
    const day = await review.getByLabel('DOL instructional date').inputValue({ timeout: 2000 }).catch(() => null);
    check('it shows the day the timer uses', day === DUE_DAY, { day });
    await page.screenshot({ path: path.join(ARTIFACTS, `${name}-1-never-set.png`) });
    const untouched = await save();
    check('saving stores no choice', !('enabled' in untouched), untouched);
    check('saving keeps the day', untouched.instructionDate === DUE_DAY, untouched);

    await open();
    check('it opens ticked again', await box.isChecked());
    await box.setChecked(false, { timeout: SLOW });
    check('unticking stores off', (await save()).enabled === false, await stored());
    await open();
    check('a stored off opens unticked', !(await box.isChecked()));
    await box.setChecked(true, { timeout: SLOW });
    check('ticking stores on', (await save()).enabled === true, await stored());
  } catch (error) {
    findings.push(`${name}: stopped: ${error.message.split('\n')[0]}`);
    await page.screenshot({ path: path.join(ARTIFACTS, `${name}-stopped.png`) }).catch(() => {});
  }
  await context.close();
}
await browser.close();
console.log(`${checks} checks`);
if (findings.length) {
  console.log(`${findings.length} finding(s):\n  ${findings.join('\n  ')}`);
  process.exit(1);
}
console.log('A timing nobody set stays unset through Assignment Review, and a choice is stored.');
