// HOW NEW LESSONS START (docs/plans/teacher-settings-design.md, step 1), SWITCHED ON.
//
//   npx vite --config tests/browser/teacherWorkflow/startingValues.vite.config.mjs --port 5294 &
//   TEACHER_HARNESS_ORIGIN=http://127.0.0.1:5294 node tests/browser/teacherWorkflow/startingValuesJourneys.mjs
//
//   (PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs; SHOTS=<dir> keeps the pictures; ONLY=laptop|phone.)
//
// The callable is the server's own store over the harness's documents. On a
// laptop in light and a phone in dark, in the classic view and the new one:
//
//   - the page opens by keyboard, says where each value comes from, refuses a
//     value the list does not allow, saves for all classes and for one class,
//     and asks before unsaved changes are lost; no control is under 44px,
//     nothing scrolls sideways, axe finds nothing;
//   - Create and Assign starts with the chosen sections, and leaves a box the
//     teacher changed alone;
//   - a new lesson's review is filled for the class ticked, says so, and keeps
//     what the teacher typed; the saved lesson holds the shown values, and
//     nothing of how they were filled;
//   - a class that starts differently is named; "usual values" puts them back;
//   - the changes are listed and undone, and lessons already made are as they were;
//   - a lesson with a Test keeps the usual dates and says so;
//   - a save that would leave a class with no sections is refused by name;
//     stored choices that already do are said, and stop no other change;
//   - choices that cannot load say so, and Try again reads them.
//
// Exit code 1 on any finding.
import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5294';
const PAGE = `${ORIGIN}/tests/browser/teacherWorkflow/index.html`;
const SHOTS = process.env.SHOTS || '';
const SLOW = 300_000; // The whole Pre-Flight runs on the page's main thread.
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launch.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launch);
const NAME = 'L1_Day1_Interval_Domain_Range.json';
const LESSON = readFileSync(path.join(repo, 'teacher-import-jsons/algebra2-honors-module1', NAME), 'utf8');

const TEST_CYCLE = readFileSync(path.join(repo, 'teacher-import-jsons/algebra2-polynomials-radicals-honors/6_Unit_Test_Polynomials_Radicals_Honors.json'), 'utf8');

const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail && !ok ? `: ${detail}` : ''}`);
  if (!ok) failures.push(label);
};

const walk = async (device) => {
  const context = await newSchoolContext(browser, { viewport: { width: device.width, height: device.height }, colorScheme: device.dark ? 'dark' : 'light', isMobile: device.name === 'phone', hasTouch: device.name === 'phone', deviceScaleFactor: SHOTS ? 2 : 1 });
  const page = await context.newPage();
  page.setDefaultTimeout(60_000);
  const say = (label) => `${device.name}: ${label}`;
  page.on('pageerror', (error) => check(false, say('no page error'), error.message));
  const shot = async (name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${device.name}-${name}.png`) }); };
  const dialog = page.getByRole('dialog', { name: 'How new lessons start' });
  const row = (id) => dialog.locator(`[data-setting="${id}"]`);
  const box = (id) => row(id).locator('input, select');
  const review = page.locator('[aria-label="Lesson pre-flight review"]');
  const get = (at) => page.evaluate((where) => window.__mmHarnessStore.get(where), at);
  const saveButton = dialog.getByRole('button', { name: 'Save', exact: true });
  const saved = () => dialog.getByText(/^Saved for /).waitFor();
  const step = async (name) => { if (device.name === 'phone') await review.getByRole('navigation', { name: 'Review steps' }).getByRole('button', { name }).click({ timeout: SLOW }); };
  const passes = async (where, selector, axeOn = selector) => {
    const small = await page.locator(selector).locator('button, input, select, summary').evaluateAll((nodes) => nodes.filter((node) => node.getClientRects().length && node.getBoundingClientRect().height < 44).map((node) => node.innerText || node.id));
    check(!small.length, say(`${where}: every control is at least 44px tall`), small.join(', '));
    check(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), say(`${where}: no sideways scroll`));
    if (!await page.evaluate(() => Boolean(window.axe))) await page.addScriptTag({ path: createRequire(import.meta.url).resolve('axe-core/axe.min.js') });
    const axe = await page.evaluate((at) => window.axe.run(at, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }).then((report) => report.violations.map((rule) => `${rule.id}: ${rule.nodes.map((node) => `${node.target} ${node.failureSummary}`).join('; ')}`)), axeOn);
    check(!axe.length, say(`${where}: axe finds nothing`), axe.join(', '));
  };
  const toCreator = async () => {
    await page.locator('nav, aside').getByRole('button', { name: /Assignments$/ }).first().click();
    const summary = page.locator('summary', { hasText: 'Create and Assign' }).first();
    await summary.waitFor();
    if (!(await summary.evaluate((node) => node.parentElement.open))) await summary.click();
  };
  try {
    await page.goto(`${PAGE}?reset=1`, { waitUntil: 'domcontentloaded', timeout: 120_000 });
    await page.getByText('IN SESSION NOW').waitFor({ timeout: 90_000 });
    await page.waitForTimeout(600);
    const [first, second] = await page.evaluate(() => {
      const store = window.__mmHarnessStore;
      return store.paths('classes/').map((at) => ({ id: at.split('/')[1], ...store.get(at) }))
        .filter((entry) => entry.teacherOfRecord === 'teacher@harness.example' && entry.status !== 'archived').map((entry) => ({ id: entry.id, name: entry.name || entry.period }));
    });
    const lessonsBefore = await page.evaluate(() => { const store = window.__mmHarnessStore; return Object.fromEntries(store.paths('assignments/').map((at) => [at, JSON.stringify(store.get(at))])); });

    // It cannot load, then can.
    await page.evaluate(() => { window.__mmHarness.failCallables = { teachingSettings: 99 }; });
    await toCreator();
    const strip = page.locator('[data-starting-values="creator"]');
    await strip.getByRole('alert').waitFor();
    check(/could not load.*MathMaster’s usual values/.test(await strip.innerText()), say('choices that cannot load say so, and what the lesson has'));
    await page.evaluate(() => { window.__mmHarness.failCallables = {}; });
    await strip.getByRole('button', { name: 'Try again' }).click();
    await strip.getByText('The sections and questions below start with these.').waitFor();
    await passes('Create and Assign', '[data-starting-values="creator"]');
    await shot('creator');

    // The page, by keyboard.
    const opener = strip.getByRole('button', { name: 'Change how new lessons start' });
    await opener.focus();
    await page.keyboard.press('Enter');
    await box('dueDays').waitFor();
    check(await dialog.evaluate((node) => node.contains(document.activeElement)), say('the page opens by keyboard, with the focus in it'));
    const forWhom = dialog.getByLabel('These are for');
    await forWhom.selectOption('');
    check(/MathMaster’s usual value\./.test(await row('dueDays').innerText()), say('a value nobody chose says it is the usual one'));
    check(/can change grades/.test(await row('lateDays').innerText()), say('and a setting that can change a grade says so'));
    await passes('the page', '.nls-page');
    const apart = await row('dueDays').evaluate((node) => node.querySelector('input').getBoundingClientRect().top - node.getBoundingClientRect().top);
    check(apart < 160, say('a box is under its name and sentence, with no hole between'), `${Math.round(apart)}px`);
    await shot('page');
    await box('dueDays').fill('99');
    await saveButton.click();
    check(await box('dueDays').evaluate((node) => node === document.activeElement && node.getAttribute('aria-invalid') === 'true') && /Choose /.test(await row('dueDays').innerText()), say('a value that is not allowed is refused beside its box'));
    await box('dueDays').fill('2');
    await box('lateDays').fill('5');
    await box('classworkQuestions').fill('13');
    await saveButton.click();
    await saved();
    check((await get('teacherTeachingSettings/teacher@harness.example')).values.dueDays === 2, say('it is saved for all my classes'));
    await forWhom.selectOption(first.id);
    check(/From your choice for all classes\./.test(await row('dueDays').innerText()) && await box('dueDays').inputValue() === '2', say('one class says its value comes from all classes'));
    await box('dueDays').fill('3');
    await box('warmupClosesAfter').fill('12');
    await box('exitTicketMinutes').fill('8');
    check(await forWhom.isDisabled(), say('another class cannot be chosen over unsaved changes'));
    await page.keyboard.press('Escape');
    await dialog.getByText('Your changes are not saved.').waitFor();
    check(await saveButton.evaluate((node) => node === document.activeElement), say('leaving asks first, with Save ready'));
    await shot('leaving');
    await page.keyboard.press('Enter');
    await saved();
    const own = (await get(`classTeachingSettings/${first.id}`)).values;
    check(JSON.stringify(own) === JSON.stringify({ dueDays: 3, warmupClosesAfter: 12, exitTicketMinutes: 8 }), say('only what was chosen is saved for the class'), JSON.stringify(own));
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'detached' });
    check(await opener.evaluate((node) => node === document.activeElement), say('and the focus goes back to the button'));
    const counts = () => page.locator('.mm-dashboard-content input[type="number"]').evaluateAll((nodes) => nodes.map((node) => node.value));
    const at = (await counts()).indexOf('13');
    check(at >= 0, say('Create and Assign has the chosen number of questions'), (await counts()).join(','));
    await page.locator('.mm-dashboard-content input[type="number"]').nth(at).fill('9');
    await strip.locator('select').selectOption(second.id);
    await page.waitForTimeout(300);
    check((await counts())[at] === '9', say('and a number the teacher typed stays when another class is chosen'), (await counts()).join(','));

    // A new lesson.
    await page.locator('input[type="file"][accept="application/json,.json"]').setInputFiles({ name: NAME, mimeType: 'application/json', buffer: Buffer.from(LESSON) });
    await review.waitFor({ timeout: SLOW });
    await step(/Classes/);
    const filled = review.locator('[data-starting-values="review"]');
    await filled.getByText('for all your classes').waitFor({ timeout: SLOW });
    const picker = review.locator('fieldset', { hasText: 'Assign to MathMaster classes' });
    const tick = async (entry) => { await picker.locator('label').filter({ hasText: entry.name }).first().click({ timeout: SLOW }); await page.waitForTimeout(800); };
    await tick(first);
    await filled.getByText(`for ${first.name}`).waitFor({ timeout: SLOW });
    const words = await filled.innerText();
    check(/Days until it is due: /.test(words) && /12/.test(words) && /8/.test(words), say('the review is filled for the class, and says with what'), words);
    await passes('the review', '[data-starting-values="review"]');
    await filled.scrollIntoViewIfNeeded();
    await shot('review');
    const dates = () => review.locator('input[type="datetime-local"]').evaluateAll((nodes) => nodes.map((node) => node.value));
    await tick(second);
    await filled.getByText('differently').waitFor({ timeout: SLOW });
    check((await filled.innerText()).includes(`${second.name} starts differently`), say('a class that starts differently is named'), await filled.innerText());
    await tick(second);
    await filled.getByRole('button', { name: 'Use MathMaster’s usual values' }).click({ timeout: SLOW });
    await filled.getByText('This lesson has MathMaster’s usual dates and minutes.').waitFor({ timeout: SLOW });
    await filled.getByRole('button', { name: 'Use my starting values' }).click({ timeout: SLOW });
    await filled.getByText(`for ${first.name}`).waitFor({ timeout: SLOW });
    await step(/Delivery|Timing|When/);
    const close = review.getByLabel('Close after class starts (minutes)');
    await close.waitFor({ timeout: SLOW });
    check(await close.inputValue() === '12', say('the Warm-Up close has a box, filled in'), await close.inputValue());
    await close.fill('15');
    await close.scrollIntoViewIfNeeded();
    await shot('warm-up');
    const shownDates = await dates();
    await step(/Check/);
    await review.locator('footer').getByRole('button', { name: /Assign|Create|Publish|^Save/ }).last().click({ timeout: SLOW });
    await review.waitFor({ state: 'detached', timeout: SLOW });
    const made = await page.evaluate((before) => { const store = window.__mmHarnessStore; return store.paths('assignments/').filter((at) => at.split('/').length === 2 && !before.includes(at)).map((at) => store.get(at))[0]; }, Object.keys(lessonsBefore));
    check(made?.warmup?.closeMinutesAfterStart === 15 && Number(made?.dolConfig?.minutesBeforeEnd ?? made?.dol?.minutesBeforeEnd) === 8, say('the lesson holds what the review showed'), JSON.stringify([made?.warmup, made?.dolConfig, made?.dol, shownDates]));
    check(!/startingValues/.test(JSON.stringify(made)), say('and nothing of how it was filled'));
    const due = made && new Date(made.dueAt);
    const days = due && Math.round((due - await page.evaluate(() => Date.now())) / 86_400_000);
    check(days >= 3 && days <= 4, say('its due date is the class\'s'), String(made?.dueAt));
    const lessonsAfter = await page.evaluate((all) => { const store = window.__mmHarnessStore; return all.filter(([at, text]) => JSON.stringify(store.get(at)) !== text).map(([at]) => at); }, Object.entries(lessonsBefore));
    check(!lessonsAfter.length, say('lessons already made are as they were'), lessonsAfter.join(', '));

    // A Test Cycle, with late work for 5 days chosen for all classes.
    await toCreator();
    await page.locator('input[type="file"][accept="application/json,.json"]').setInputFiles({ name: 'Unit_Test.json', mimeType: 'application/json', buffer: Buffer.from(TEST_CYCLE) });
    await review.waitFor({ timeout: SLOW });
    // On a phone the notices lie over the review's steps: close them, as a teacher would.
    const notices = page.getByRole('button', { name: 'Dismiss notification' });
    await page.getByText('Assignment read').waitFor({ timeout: SLOW });
    while (await notices.count()) { await notices.first().click(); await page.waitForTimeout(400); }
    await step(/Classes/);
    await filled.getByText('Tests keep their own dates').waitFor({ timeout: SLOW });
    check(!/Filled in from/.test(await filled.innerText()), say('a lesson with a Test is not said to be filled in'), await filled.innerText());
    await passes('the review of a Test Cycle', '[data-starting-values="review"]');
    await filled.scrollIntoViewIfNeeded();
    await shot('test-cycle');
    await step(/Details/);
    const usualLate = await page.evaluate(() => { const at = new Date(Date.now()); at.setDate(at.getDate() + 7); return `${at.getFullYear()}-${String(at.getMonth() + 1).padStart(2, '0')}-${String(at.getDate()).padStart(2, '0')}T23:59`; });
    check((await dates()).includes(usualLate), say('and its last late day is the usual one'), `${await dates()} not ${usualLate}`);

    // The new view: Setup, Class settings; and undo.
    // The harness loses a Date over a reload (the database gives its own time back): keep the lesson's as text.
    await page.evaluate((title) => { const store = window.__mmHarnessStore; const at = store.paths('assignments/').find((entry) => store.get(entry).title === title && store.get(entry).warmup?.closeMinutesAfterStart === 15); store.update(at, { createdAt: new Date().toISOString() }); }, made.title);
    await page.evaluate(() => localStorage.setItem('mathmaster:newTeacherView:harness-teacher-uid', 'on'));
    await page.goto(PAGE, { waitUntil: 'domcontentloaded' });
    const press = async (locator) => { await locator.waitFor({ state: 'attached' }); await locator.evaluate((button) => button.click()); };
    await press(page.locator('nav[aria-label="Teacher places"] button[data-place="setup"]').first());
    await press(page.locator('.tn-tabs').getByRole('button', { name: 'Class settings', exact: true, includeHidden: true }));
    const choose = page.getByRole('region', { name: 'New lessons' }).getByRole('button', { name: 'Choose' });
    if (!(await choose.waitFor({ timeout: 20_000 }).then(() => true, () => false))) { await shot('new-view-missing'); check(false, say('Class settings has it in the new view'), page.url()); return; }
    await passes('Class settings', 'section[aria-labelledby="tn-settings-starting-values"]');
    await shot('class-settings');
    await choose.focus();
    await page.keyboard.press('Enter');
    await box('dueDays').waitFor();
    await dialog.getByLabel('These are for').selectOption(first.id);
    await dialog.locator('summary', { hasText: 'What changed' }).click();
    const undo = dialog.getByRole('button', { name: /^Undo the change/ }).first();
    await undo.waitFor();
    await undo.scrollIntoViewIfNeeded();
    await shot('changes');
    await undo.click();
    await dialog.getByText(/^Undone\. 1 lesson made since then keeps/).waitFor();
    check(JSON.stringify((await get(`classTeachingSettings/${first.id}`)).values) === '{}', say('Undo puts the old values back, and says which lessons keep theirs'));
    check(await box('dueDays').inputValue() === '2', say('and the boxes show it'));
    await passes('the changes', '.nls-page');

    // A class's choice and one for all classes that together leave no section.
    check(/Tests keep their own dates/.test(await dialog.innerText()), say('the page says Tests keep their own dates'));
    await box('classworkOn').selectOption('false');
    await saveButton.click();
    await saved();
    await dialog.getByLabel('These are for').selectOption('');
    for (const id of ['warmupOn', 'practiceOn', 'dolOn']) await box(id).selectOption('false');
    const no = dialog.getByRole('alert').filter({ hasText: 'would have no sections' });
    await no.waitFor();
    check((await no.innerText()).startsWith(first.name) && await saveButton.isDisabled(), say('a save that leaves a class with no sections is refused, by name'), await no.innerText());
    await shot('refused');
    await dialog.getByRole('button', { name: 'Cancel changes' }).click();
    // Stored that way all the same: the class came from another teacher.
    await page.evaluate((id) => { const store = window.__mmHarnessStore; const at = `classTeachingSettings/${id}`; store.update(at, { values: { warmupOn: false, classworkOn: false, practiceOn: false, dolOn: false } }); }, first.id);
    await page.keyboard.press('Escape');
    await dialog.waitFor({ state: 'detached' });
    await choose.click();
    await box('dueDays').waitFor();
    await dialog.getByLabel('These are for').selectOption(first.id);
    const mended = dialog.locator('[data-mended]');
    await mended.waitFor();
    check(/usual four/.test(await mended.innerText()) && await box('warmupOn').inputValue() === 'false', say('stored choices that leave no section are said, with what a new lesson has instead'), await mended.innerText());
    await mended.scrollIntoViewIfNeeded();
    await shot('mended');
    await passes('the page saying so', '.nls-page');
    await box('dueDays').fill('4');
    await saveButton.click();
    await saved();
    check((await get(`classTeachingSettings/${first.id}`)).values.dueDays === 4, say('and another change for the class is still saved'));
    await box('warmupOn').selectOption('true');
    await saveButton.click();
    await saved();
    check(await mended.count() === 0, say('and turning one on settles it'));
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
console.log('\nNew lessons start the way their teacher chose, and nothing else changed.');
