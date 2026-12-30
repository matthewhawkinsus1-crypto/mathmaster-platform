// A NEW DISTRICT, SET UP ON SCREEN BY ITS OWN ADMINISTRATOR (docs/plans/2026-12-29-new-district-setup.md).
//
//   npx vite --config tests/browser/teacherWorkflow/districtSetup.vite.config.mjs --port 5294 &
//   TEACHER_HARNESS_ORIGIN=http://127.0.0.1:5294 node tests/browser/teacherWorkflow/districtSetupJourneys.mjs
//
//   (PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs; SHOTS=<dir> keeps the pictures.)
//
// The real app with both switches on (districtSetup.vite.config.mjs), over a made-up district that holds only its
// administrator. The three callables that add people are stand-ins (fakeDistrictSetup.js): this proves the screens.
//
// Exit code 1 on any finding.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const PAGE = `${process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5294'}/tests/browser/teacherWorkflow/index.html`;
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
const text = (page) => page.evaluate(() => document.body.innerText);
const TEACHER = 'imogen.vale@quillfen.example';

for (const [name, width, height] of [['desktop', 1440, 900], ['chromebook', 1366, 768], ['phone', 390, 844]]) {
  const context = await newSchoolContext(browser, { viewport: { width, height }, deviceScaleFactor: SHOTS ? 2 : 1 });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${name}: page error ${error.message}`));
  const shot = (what) => (SHOTS ? page.screenshot({ path: path.join(SHOTS, `${what}-${name}.png`) }) : null);
  const says = async (label, sentence) => {
    await page.getByText(sentence, { exact: false }).first().waitFor({ timeout: 15_000 }).catch(() => {});
    check((await text(page)).includes(sentence), `${name}: ${label}`, `"${sentence}" is not on the page`);
  };
  const focused = () => page.evaluate(() => document.activeElement?.closest('[data-setup-form]')?.dataset.setupForm || null);
  const inView = () => page.evaluate(() => { const box = document.activeElement.getBoundingClientRect(); return box.top >= 0 && box.bottom <= window.innerHeight; });
  const steps = page.getByRole('region', { name: 'Set up your district' });
  const tab = (label) => page.getByRole('tab', { name: label, exact: true }).click();

  await page.goto(`${PAGE}?reset=1&districtAdmin=1&emptyDistrict=1`, { waitUntil: 'domcontentloaded', timeout: 180_000 });
  await says('Home sends the administrator to Administration', 'Create your district’s first class in Administration.');
  check(!/Ask your administrator/.test(await text(page)), `${name}: Home does not tell the administrator to ask their administrator`);
  await shot('1-home');

  // Home's own button, not only the switch at the top.
  const homeButton = page.getByRole('button', { name: 'Open Administration', exact: true });
  check(await homeButton.count() === 1, `${name}: Home's own "Open Administration" is there for the administrator`);
  await (await homeButton.count() ? homeButton : page.getByRole('button', { name: 'Administration', exact: true })).first().click();
  await steps.waitFor({ timeout: 60_000 });
  check(await steps.getByRole('button').count() === 1 && await steps.getByRole('button', { name: 'Add teachers' }).count() === 1, `${name}: at first only teachers can be added`);
  check(/Add a teacher first\./.test(await steps.innerText()) && /Create a class first\./.test(await steps.innerText()), `${name}: the other two say what comes first`);
  check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${name}: nothing runs off the side`);
  await shot('2-set-up-your-district');

  // Teachers.
  await steps.getByRole('button', { name: 'Add teachers' }).click();
  await page.getByRole('heading', { name: 'Teacher accounts' }).waitFor();
  await page.waitForFunction(() => document.activeElement?.closest('[data-setup-form]'), null, { timeout: 15_000 }).catch(() => {});
  check(await focused() === 'teacher' && await inView(), `${name}: the button puts the person in the teacher form, in sight`, String(await focused()));
  const addTeacher = async (address) => { await page.getByLabel('Teacher email to grant access').fill(address); await page.getByRole('button', { name: 'Grant teacher access' }).click(); };
  await addTeacher('teacher.elsewhere@other.example');
  await says('a teacher of another district is refused in the server’s words', 'A district administrator acts on the students, classes and staff of their own district only. Nothing was changed.');
  check(!/another district already|belongs to/.test(await text(page)), `${name}: and nothing says where that person is`);
  await shot('3-refused');
  await addTeacher(TEACHER);
  await says('a teacher is added', `${TEACHER} can now sign in as a teacher.`);
  check(await page.getByLabel('Teacher email to grant access').inputValue() === '', `${name}: the box is empty for the next teacher`);
  await shot('4-teacher-added');
  await says('students wait for a class', 'Create a class under Classes before adding a student.');

  // A class.
  await tab('Classes');
  await steps.waitFor();
  check(/Add your teachers\.[\s\S]*Done/.test(await steps.innerText()), `${name}: teachers are done`);
  await steps.getByRole('button', { name: 'Create a class' }).click();
  check(await focused() === 'class' && await inView(), `${name}: the button puts the person in the class form, in sight`);
  await page.getByLabel('CLASS NAME').fill('Algebra I, 2nd Period');
  await page.locator('[data-setup-form="class"] label', { hasText: /^PERIOD/ }).locator('select').selectOption('Period 2');
  const teachers = await page.getByLabel('TEACHER OF RECORD').evaluate((select) => [...select.options].map((option) => option.value).filter(Boolean));
  check(teachers.length === 2 && teachers.includes(TEACHER), `${name}: the teachers offered are the district's own`, teachers.join(', '));
  await page.getByLabel('TEACHER OF RECORD').selectOption(TEACHER);
  await page.getByRole('button', { name: 'Create class', exact: true }).click();
  await says('the class is saved', 'Algebra I, 2nd Period saved.');
  await shot('5-class-created');

  // A student.
  await steps.getByRole('button', { name: 'Add students' }).click();
  await page.waitForFunction(() => document.activeElement?.closest('[data-setup-form]'), null, { timeout: 15_000 }).catch(() => {});
  check(await focused() === 'student' && await inView(), `${name}: the button puts the person in the student form, in sight`, String(await focused()));
  const form = page.locator('[data-setup-form="student"]');
  const addStudent = async (id) => {
    await form.getByLabel('District/SIS Student ID').fill(id);
    await form.getByLabel('First name').fill('Perrin');
    await form.getByLabel('Last name').fill('Ashgrove');
    await form.locator('select').selectOption({ index: 1 });
    await form.getByRole('button', { name: 'Create Student Account' }).click();
  };
  check(await form.getByRole('button', { name: 'Create Student Account' }).isDisabled(), `${name}: a student with nothing typed cannot be sent`);
  await addStudent('7700001');
  await says('a number that is taken is refused', 'That student ID already exists in MathMaster.');
  await addStudent('1500123');
  await says('a student is added', 'was created and is ready for sign-in setup.');
  await shot('6-student-added');

  // Done: the list goes, the tab stays.
  await tab('Classes');
  await page.getByRole('heading', { name: 'Create a class' }).waitFor();
  await page.waitForTimeout(700);
  check(await steps.count() === 0, `${name}: with a teacher, a class and a student the list is gone`);
  await tab('Accounts');
  await page.waitForTimeout(900);
  check(await focused() === null, `${name}: a tab the person chose does not move them into a form`);

  check(!(await page.locator('select option').allTextContents()).includes('No class'), `${name}: a student cannot be taken out of every class here`);

  // The lists cannot be read: neither tab says this district, which has people, is empty.
  // (Every read fails until Refresh: the harness draws a screen twice, and one failure would leave the other's answer.)
  for (const [tabName, word] of [['Classes', 'classes'], ['Accounts', 'accounts']]) {
    await page.evaluate(() => { window.__mmHarness.failCallables = { listSignInAccess: 99 }; });
    await tab(tabName);
    await says(`${word} that cannot be read say so`, 'Loading your district failed. Try again in a moment.');
    const said = await text(page);
    check(!/Set up your district|no (?:students|teachers|classes) yet|\b0 students|Add a teacher|Create a class under/.test(said), `${name}: and nothing is called empty (${word})`);
    await shot(`8-could-not-load-${word}`);
    check(!/student on the roster|Algebra I, 2nd Period/.test(said), `${name}: the lists really were not read (${word})`);
    await page.evaluate(() => { window.__mmHarness.failCallables = {}; });
    await page.getByRole('button', { name: 'Refresh', exact: true }).first().click();
    await says(`Refresh brings the ${word} back`, tabName === 'Classes' ? 'Algebra I, 2nd Period' : '1 student on the roster');
  }

  // Home again: the district has a class, and this administrator teaches none.
  await page.goto(`${PAGE}?districtAdmin=1&emptyDistrict=1`, { waitUntil: 'domcontentloaded' });
  await says('Home says whose classes are where', 'Your district’s classes are in Administration.');
  check(!/Ask your administrator/.test(await text(page)), `${name}: and still asks no one else`);
  await shot('7-home-after');
  await context.close();

  // A teacher who administers nothing reads what teachers read today, with both switches on.
  const other = await newSchoolContext(browser, { viewport: { width, height } });
  const theirs = await other.newPage();
  theirs.on('pageerror', (error) => failures.push(`${name}: page error ${error.message}`));
  await theirs.addInitScript(() => {
    const key = 'mm-teacher-workflow-harness-db-v1'; const saved = localStorage.getItem(key);
    if (saved) localStorage.setItem(key, JSON.stringify(JSON.parse(saved).filter(([where]) => !/^(classes|users|students|grades|assignments|livePresence|presence)\//.test(where))));
  });
  await theirs.goto(`${PAGE}?reset=1`, { waitUntil: 'domcontentloaded', timeout: 180_000 });
  await theirs.getByText('IN SESSION NOW').waitFor({ timeout: 60_000 });
  await theirs.goto(PAGE, { waitUntil: 'domcontentloaded' });
  await theirs.getByText('No classes yet.').first().waitFor({ timeout: 60_000 });
  check(/Ask your administrator to create a class/.test(await text(theirs)) && await theirs.getByRole('button', { name: 'Administration', exact: true }).count() === 0, `${name}: a teacher who is no administrator reads what they read today`);
  await other.close();
}
await browser.close();
if (failures.length) {
  console.log(`\n${failures.length} finding(s):\n${failures.join('\n')}`);
  process.exit(1);
}
console.log('\nA new district can be set up on screen by its own administrator (screens only; the server is a stand-in).');
