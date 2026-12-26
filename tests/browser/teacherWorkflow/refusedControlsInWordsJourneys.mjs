// A CLASS CONTROL THAT IS REFUSED SAYS SO IN WORDS.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/refusedControlsInWordsJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// A teacher closed Classwork in the middle of class, the change did not save,
// and the pop-up under "Could not close Classwork" was the database's own
// "Missing or insufficient permissions." Here each control on Home, the
// feedback release in Grades, a bulk move in Assignments, the course settings and
// an attendance mark are each refused once:
// the pop-up has the app's own sentence. Then the control works. With no
// internet a change waits, and the page says that it is not sent yet.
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

const RAW = 'Missing or insufficient permissions.';
const SAID = 'Something went wrong on our side. Try again in a moment.';
const KEY = 'mm-teacher-workflow-harness-db-v1';

for (const [label, width, height] of [['laptop', 1366, 768], ['phone', 390, 844]]) {
  const context = await newSchoolContext(browser, { viewport: { width, height } });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${label}: page error ${error.message}`));
  const home = async (query) => {
    await page.goto(`${PAGE}?${query}`, { waitUntil: 'domcontentloaded', timeout: 180000 });
    await page.getByText('IN SESSION NOW').first().waitFor({ timeout: 90000 });
    await page.waitForTimeout(2000);
  };
  const go = async (name) => {
    const place = page.locator('nav, aside').getByRole('button', { name }).first();
    if (!(await place.isVisible())) await page.getByRole('button', { name: /menu/i }).first().click();
    await place.click();
    await page.waitForTimeout(1500);
  };
  const refuse = () => page.evaluate(() => window.__mmHarnessStore.refuseNextUpdate());
  const refused = async (title, what) => {
    const toast = page.locator('.mm-toast', { hasText: title }).first();
    await toast.waitFor({ timeout: 15000 }).catch(() => {});
    const said = (await toast.count()) ? await toast.innerText() : 'no pop-up';
    check(said.includes(SAID) && !said.includes(RAW), `${label}: ${what} refused, says so in words`, JSON.stringify(said));
    return toast;
  };
  const clear = async () => { for (const close of await page.locator('.mm-toast button').all()) await close.click().catch(() => {}); };
  const press = async (name) => {
    await page.locator('main').getByRole('button', { name, exact: true }).first().click();
    // "Not today" asks for the other day first.
    if (name === 'Not today…') await page.getByRole('button', { name: 'Move DOL', exact: true }).click();
    const dialog = page.getByRole('alertdialog').or(page.getByRole('dialog')).last();
    await dialog.waitFor({ timeout: 10000 });
    return dialog;
  };

  await home('reset=1');
  for (const [name, title] of [['Close', 'Could not close Warm-Up'], ['Close Classwork', 'Could not close Classwork'], ['Open now', 'Could not open DOL'], ['Not today…', 'Could not change the DOL'], ['+1 attempt', 'Could not grant DOL attempt']]) {
    const dialog = await press(name);
    await refuse();
    await dialog.getByRole('button').last().click();
    const toast = await refused(title, name);
    if (SHOTS && name === 'Close Classwork') { await toast.scrollIntoViewIfNeeded(); await page.screenshot({ path: path.join(SHOTS, `refused-${label}.png`) }); }
    await clear();
  }
  await (await press('Close Classwork')).getByRole('button', { name: 'Close Classwork' }).click();
  await page.locator('.mm-toast', { hasText: 'Classwork closed' }).waitFor({ timeout: 15000 }).catch(() => {});
  check(await page.locator('.mm-toast', { hasText: 'Classwork closed' }).count() === 1, `${label}: the next try closes Classwork`);

  if (label === 'laptop') {
    // A setting and an attendance mark, each refused once; then the mark saves.
    const refuseWrite = (where) => page.evaluate((path) => window.__mmHarnessStore.refuseNextWrite(path), where);
    await go(/Class & Bell Schedule/);
    await refuseWrite('settings/');
    await page.getByRole('button', { name: 'Save Course Settings', exact: true }).click();
    const setting = await refused('Could not save course settings', 'the course settings');
    if (SHOTS) { await setting.scrollIntoViewIfNeeded(); await page.screenshot({ path: path.join(SHOTS, 'refused-setting.png') }); }
    await clear();
    // The bell times: refused, nothing at all was said.
    await refuseWrite('settings/');
    const saveDays = page.getByRole('button', { name: 'Save A/B Schedule', exact: true });
    await saveDays.click();
    const bells = await refused('Could not save the A/B schedule', 'the bell schedule');
    if (SHOTS) { await bells.scrollIntoViewIfNeeded().catch(() => {}); await page.screenshot({ path: path.join(SHOTS, 'refused-bells.png') }); }
    await clear();
    await saveDays.click();
    await page.locator('.mm-toast', { hasText: 'A/B schedule saved' }).waitFor({ timeout: 15000 }).catch(() => {});
    check(await page.locator('.mm-toast', { hasText: 'A/B schedule saved' }).count() === 1, `${label}: the next try saves the bell schedule`);
    await clear();
    // With no internet the change is neither saved nor refused: it waits, and the page says so until it is sent.
    const NOT_SENT = 'It will be sent when the internet is back. Keep this page open.';
    const offline = async (on) => { await context.setOffline(on); await page.evaluate((value) => window.__mmHarnessStore.holdWrites(value), on); };
    await offline(true);
    await saveDays.click();
    const waiting = page.locator('.mm-toast', { hasText: 'Not sent yet.' });
    await waiting.waitFor({ timeout: 15000 }).catch(() => {});
    check((await waiting.allInnerTexts()).join().includes(NOT_SENT), `${label}: with no internet the bell schedule says it is not sent yet`);
    check(await page.locator('.mm-toast', { hasText: 'A/B schedule saved' }).count() === 0, `${label}: and does not say it is saved`);
    if (SHOTS) { await page.waitForTimeout(600); await page.screenshot({ path: path.join(SHOTS, 'not-sent.png') }); }
    await offline(false);
    await page.locator('.mm-toast', { hasText: 'A/B schedule saved' }).waitFor({ timeout: 15000 }).catch(() => {});
    check(await page.locator('.mm-toast', { hasText: 'A/B schedule saved' }).count() === 1, `${label}: when the internet is back it is saved, and says so`);
    await clear();
    await go(/Attendance History/);
    const late = page.locator('main').getByRole('button', { name: 'Late', exact: true }).first();
    await refuseWrite('');
    await late.waitFor({ timeout: 20000 });
    await refuseWrite('studentSupportEvents/');
    await late.click();
    await refused('Could not save the attendance record', 'an attendance mark');
    await clear();
    await late.click();
    await page.locator('.mm-toast', { hasText: 'Attendance correction saved' }).waitFor({ timeout: 15000 }).catch(() => {});
    check(await page.locator('.mm-toast', { hasText: 'Attendance correction saved' }).count() === 1, `${label}: the next try records it`);
    await clear();
    await go(/Assignments/);
    await page.locator('[data-assignment-card] input[aria-label^="Select "]').first().check();
    await page.evaluate((raw) => window.__mmHarnessStore.failNextBatchCommit(raw, 'permission-denied'), RAW);
    const folders = page.locator('.mm-bulkbar select').first();
    const names = await folders.locator('option').allInnerTexts();
    await folders.selectOption({ index: names.length - 1 });
    await refused('Bulk update failed', 'a bulk move');
    await clear();

    // A Quiz whose feedback waits for the teacher.
    await home('reset=1&colleague=1');
    await page.evaluate((key) => {
      const db = JSON.parse(localStorage.getItem(key));
      const lesson = db.find(([where]) => where === 'assignments/a-shared')[1];
      lesson.sections = lesson.sections.map((section) => ({ ...section, role: 'quiz', type: 'quiz', activityRole: 'quiz', questions: (section.questions || []).map((question) => ({ ...question, activityRole: 'quiz' })) }));
      localStorage.setItem(key, JSON.stringify(db));
    }, KEY);
    await home('colleague=1');
    await go(/Grades$/);
    const release = page.getByRole('button', { name: 'Release Feedback to Students' });
    const pick = page.locator('main select').filter({ hasText: 'Choose an assignment' }).first();
    await pick.waitFor({ timeout: 20000 });
    if (await pick.isDisabled()) await page.getByRole('button', { name: /Algebra I — Period 1/ }).first().click();
    await page.waitForTimeout(1000);
    await pick.selectOption('a-shared');
    await release.click();
    const dialog = page.getByRole('alertdialog').or(page.getByRole('dialog')).last();
    await dialog.waitFor({ timeout: 10000 });
    await refuse();
    await dialog.getByRole('button').last().click();
    await refused('Could not release assessment feedback', 'the feedback release');
  }
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nA refused control says so in words.');
