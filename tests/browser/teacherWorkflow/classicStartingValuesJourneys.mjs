// "HOW NEW LESSONS START" IN THE CLASSIC VIEW'S CLASS SETTINGS (CLASSIC_STARTING_VALUES), SWITCHED ON AND OFF.
//
//   npx vite --config tests/browser/teacherWorkflow/classicStartingValues.vite.config.mjs --host 127.0.0.1 --port 5296 --strictPort &
//   npx vite --config tests/browser/teacherWorkflow/startingValues.vite.config.mjs --host 127.0.0.1 --port 5294 --strictPort &
//   node tests/browser/teacherWorkflow/classicStartingValuesJourneys.mjs
//
//   (CLASSIC_ON_ORIGIN, CLASSIC_OFF_ORIGIN, CHROMIUM_PATH; SHOTS=<dir> keeps the pictures; ONLY=laptop|phone.)
//
// Made-up people only: the harness's own teacher and classes. The callable is
// the server's own store over the harness's documents. On a laptop in light
// and a phone in dark, in the Classic view:
//
//   - switched on, Class & Bell Schedule opens with the row: its name, what it
//     does and what students will notice; no control under 44px, nothing
//     scrolls sideways, axe finds nothing;
//   - the button opens the same page the new view opens, by keyboard; it
//     offers only the teacher's own classes; a change is saved by the server's
//     store for the one class picked, is in "What changed", and is undone there;
//   - no lesson that exists is changed by any of it;
//   - switched on in the new view, that view's Schedule (the same screen) has no such row;
//   - switched off, the same screen has no such row, and nothing else is missing.
//
// Exit code 1 on any finding.
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import('../guardedBrowser.mjs');
const ON = process.env.CLASSIC_ON_ORIGIN || 'http://127.0.0.1:5296';
const OFF = process.env.CLASSIC_OFF_ORIGIN || 'http://127.0.0.1:5294';
const pageOf = (origin) => `${origin}/tests/browser/teacherWorkflow/index.html`;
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

const walk = async (device) => {
  const context = await newSchoolContext(browser, { viewport: { width: device.width, height: device.height }, colorScheme: device.dark ? 'dark' : 'light', isMobile: device.name === 'phone', hasTouch: device.name === 'phone' });
  const page = await context.newPage();
  page.setDefaultTimeout(60_000);
  const say = (label) => `${device.name}: ${label}`;
  page.on('pageerror', (error) => check(false, say('no page error'), error.message));
  const shot = async (name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${device.name}-${name}.png`) }); };
  const get = (at) => page.evaluate((where) => window.__mmHarnessStore.get(where), at);
  const lessons = () => page.evaluate(() => { const store = window.__mmHarnessStore; return JSON.stringify(store.paths('assignments/').map((at) => [at, store.get(at)])); });
  const open = async (origin) => {
    await page.goto(`${pageOf(origin)}?reset=1`, { waitUntil: 'domcontentloaded', timeout: 120_000 });
    await page.getByText('IN SESSION NOW').waitFor({ timeout: 90_000 });
    await page.waitForTimeout(600);
    const tab = page.locator('nav, aside').getByRole('button', { name: /Class & Bell Schedule$/ }).first();
    await tab.waitFor({ state: 'attached' });
    await tab.evaluate((button) => button.click());
    await page.getByRole('heading', { name: 'Class & Bell Schedule Settings' }).waitFor();
  };
  const row = page.locator('[data-starting-values="classic"]');
  const dialog = page.getByRole('dialog', { name: 'How new lessons start' });
  const box = (id) => dialog.locator(`[data-setting="${id}"]`).locator('input, select');
  try {
    // Switched on.
    await open(ON);
    check(await page.evaluate(() => document.documentElement.dataset.teacherView !== 'new'), say('this is the Classic view'));
    await row.waitFor({ timeout: 30_000 });
    const words = await row.innerText();
    check(/^How new lessons start/.test(words.trim()), say('the row says what it is'), words);
    check(/due date, late work, sections, questions, and Warm-Up and exit ticket minutes/.test(words), say('one line says what it does'));
    check(/Students notice nothing until you give a new lesson, and a lesson you have already given does not change\./.test(words), say('one line says what students will notice'));
    const order = await page.evaluate(() => {
      const mine = document.querySelector('[data-starting-values="classic"]').getBoundingClientRect().top;
      const heading = [...document.querySelectorAll('h2')].find((node) => node.textContent === 'Class & Bell Schedule Settings').getBoundingClientRect().top;
      return heading < mine;
    });
    check(order, say('it stands under the heading, before the class and bell settings'));
    const small = await row.locator('button, input, select, summary').evaluateAll((nodes) => nodes.filter((node) => node.getClientRects().length && node.getBoundingClientRect().height < 44).map((node) => node.innerText));
    check(!small.length, say('every control in the row is at least 44px tall'), small.join(', '));
    check(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), say('no sideways scroll'));
    await page.addScriptTag({ path: createRequire(import.meta.url).resolve('axe-core/axe.min.js') });
    const axe = await page.evaluate(() => window.axe.run('[data-starting-values="classic"]', { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }).then((report) => report.violations.map((rule) => `${rule.id}: ${rule.nodes.map((node) => `${node.target} ${node.failureSummary}`).join('; ')}`)));
    check(!axe.length, say('axe finds nothing in the row'), axe.join(', '));
    await shot('classic-row');

    const classes = await page.evaluate(() => {
      const store = window.__mmHarnessStore;
      return store.paths('classes/').map((at) => ({ id: at.split('/')[1], ...store.get(at) }))
        .filter((entry) => entry.teacherOfRecord === 'teacher@harness.example' && entry.status !== 'archived').map((entry) => entry.id);
    });
    const before = await lessons();

    // The same page, by keyboard.
    const choose = row.getByRole('button', { name: 'Choose' });
    await choose.focus();
    await page.keyboard.press('Enter');
    await box('dueDays').waitFor();
    check(await dialog.evaluate((node) => node.contains(document.activeElement)), say('the page opens by keyboard, with the focus in it'));
    const forWhom = dialog.getByLabel('These are for');
    // This Classic screen is about every class, so the page opens on all of them and the teacher picks one.
    check(await forWhom.inputValue() === '', say('with no class in hand it opens on all the teacher’s classes'), await forWhom.inputValue());
    const offered = await forWhom.locator('option').evaluateAll((options) => options.map((option) => option.value).filter(Boolean));
    check(offered.length > 0 && offered.every((id) => classes.includes(id)), say('and offers only the teacher’s own classes'), offered.join(', '));
    const classId = offered[0];
    await forWhom.selectOption(classId);
    await box('dueDays').fill('3');
    await dialog.getByRole('button', { name: 'Save', exact: true }).click();
    await dialog.getByText(/^Saved for /).waitFor();
    const stored = await get(`classTeachingSettings/${classId}`);
    check(stored?.values?.dueDays === 3 && stored.updatedByEmail === 'teacher@harness.example', say('the change is stored for that class, with who made it'), JSON.stringify(stored));
    const others = await page.evaluate((mine) => window.__mmHarnessStore.paths('classTeachingSettings/').filter((at) => at.split('/').length === 2 && at !== `classTeachingSettings/${mine}`), classId);
    check(!others.length && !(await get('teacherTeachingSettings/teacher@harness.example')), say('and for no other class, nor for all classes'), others.join(', '));
    await shot('classic-saved');

    // What changed, and undo.
    await dialog.locator('.nls-changes summary').click();
    const undo = dialog.locator('.nls-changes').getByRole('button', { name: /Undo/ }).first();
    await undo.waitFor();
    await undo.click();
    await dialog.getByText(/Undone|undone/).first().waitFor();
    const after = await get(`classTeachingSettings/${classId}`);
    check(after && !Object.hasOwn(after.values || {}, 'dueDays') && after.revision === 2, say('the change is undone, as a second change on the record'), JSON.stringify(after));
    check(await lessons() === before, say('no lesson that exists was changed'));

    // Switched on, in the new view: its Schedule is this same screen, and the row is not there (the page is in Class settings).
    const fresh = await context.newPage();
    fresh.setDefaultTimeout(60_000);
    await fresh.addInitScript(() => localStorage.setItem('mathmaster:newTeacherView:harness-teacher-uid', 'on'));
    await fresh.goto(`${pageOf(ON)}?reset=1`, { waitUntil: 'domcontentloaded', timeout: 120_000 });
    await fresh.locator('html[data-teacher-view="new"]').waitFor({ timeout: 90_000 });
    await fresh.locator('nav[aria-label="Teacher places"] button[data-place="setup"]').first().evaluate((button) => button.click());
    await fresh.locator('.tn-tabs').getByRole('button', { name: 'Schedule', exact: true }).evaluate((button) => button.click());
    await fresh.getByText('Course & rigor by class').waitFor();
    check(await fresh.locator('[data-starting-values="classic"]').count() === 0, say('in the new view the Schedule screen has no such row'));
    await fresh.close();

    // Switched off: the same screen without the row.
    await open(OFF);
    check(await row.count() === 0, say('switched off, the Classic screen has no such row'));
    check(await page.getByText('How new lessons start').count() === 0, say('and does not name it anywhere on that screen'));
    check(await page.getByRole('heading', { name: 'Class & Bell Schedule Settings' }).count() === 1, say('and its heading and settings are still there'));
    await shot('classic-off');
  } catch (error) {
    check(false, say('the walk ran to the end'), error.message.split('\n').slice(0, 3).join(' '));
    await shot('stopped');
  }
  await context.close();
};
await Promise.all([{ name: 'laptop', width: 1366, height: 768 }, { name: 'phone', width: 390, height: 844, dark: true }]
  .filter((device) => !process.env.ONLY || device.name === process.env.ONLY).map(walk));
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nThe Classic view reaches "How new lessons start", and switched off it is as it was.');
