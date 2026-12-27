// THE DEMO SCHOOL'S SCREENS SHOW NO TEST, NO REAL DISTRICT AND NO REAL PERSON
// (docs/plans/2026-12-12-demo-school.md).
//
//   npm run demo:school &            (or the harness's own dev server)
//   npm run test:demo-school
//
//   (TEACHER_HARNESS_ORIGIN=<origin> if not http://127.0.0.1:8080;
//    PLAYWRIGHT_MODULE=<path to playwright/index.mjs> and CHROMIUM_PATH=<chrome>
//    when the defaults are not installed.)
//
// THE FOUR SHOTS of the owner's video (docs/plans/2026-12-12-demo-school.md),
// each driven by the clicks the script gives, on both sides where it has two:
//   1  the Algebra I class of twelve on the balance lesson; a student who has
//      not started places −7 on one side (the board says "Balance not
//      restored"), restores it, and solves 4x + 7 = 31; the teacher then sees
//      that student's steps
//   2  the teacher's view of the featured student's steps (their slip, then
//      the solution: Correct 100%), and a classmate's partial credit
//   3  the TEKS on each question of the practice in the question editor; the
//      class's balance-lesson work by TEKS in TEKS & Mastery (Student Matrix,
//      Item Analysis); then
//      Library → Assign → Review → Create & Assign; a student in the STAAR
//      review's STAAR-mode Practice
//   4  the Algebra II student's 3×3 system with one elimination step done
//      (R₁ = x + 3z = 18), and the same system's three planes
//
// Then the tour of the owner's demo video, at 1280x720, with `&demo=1`: the new
// teacher view's Home, a class's Live view, Grading, a student with work, an
// assignment, Families, the classic Algebra II gradebook, Grade Export (last
// week's lesson, exported) and Weekly Path, and the
// student's own My Math Path and a lesson. On each, the rendered text is scanned: none of
// demoSchool.js's forbidden words (harness, sample, sandbox, in-memory, mock,
// fake, example, a test student…), not the real district's name or the
// platform administrator's address (known to the code by its fingerprint),
// and no error on the page or in the console. The fields the screens draw
// from are checked in node by tests/platform/demoSchoolFixture.test.mjs.
import { createRequire } from 'node:module';
import { DISTRICT_PROFILE_DATA } from '../../../functions/shared/districtProfileData.mjs';
import { balancedMove, cancelFactor, cancelTerm, chooseOperation, setMathField, settle, simplifySide, typeOperand } from '../stepAlgebraDriver.mjs';
import { newSchoolContext } from './schoolClock.mjs';

// The demo school's own students and assignments, read from the school this
// page builds: demoSchool.js decides it is the demo school from the page's
// address, so the address is set before it is loaded.
globalThis.window = { location: { search: '?reset=1&fullClass=1&demo=1&questions=systems' } };
const { DEMO_ASSIGNMENTS, DEMO_FORBIDDEN_WORDS } = await import('./demoSchool.js');
const { buildTeacherWorkflowFixture } = await import('./fixture.js');
const { demoShotStudents } = await import('./demoSchoolSeed.js');
delete globalThis.window;
const SHOT = demoShotStudents(buildTeacherWorkflowFixture({ now: Date.now(), Timestamp: { fromMillis: (ms) => ({ toMillis: () => ms }) }, params: new URLSearchParams('?reset=1&fullClass=1&demo=1&questions=systems') }));

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const { isRootAdminEmail } = createRequire(import.meta.url)('../../../functions/shared/rolePolicyIdentity.cjs');
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:8080';
// The address `npm run demo:school` opens (scripts/demo-school.mjs DEMO_SCHOOL_PATH).
const PAGE = `${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1&fullClass=1&demo=1&questions=systems`;
const REAL = Object.values(DISTRICT_PROFILE_DATA).flatMap((profile) => [profile?.name, profile?.shortName])
  .filter(Boolean).map((name) => String(name).toLowerCase());

const launchOptions = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launchOptions);

const failures = [];
const passed = [];
// A page of its own, or (`context`) one that shares another page's school, as
// a second tab of the owner's browser does.
const open = async (query = '', { context = null, path = null } = {}) => {
  // Every page on the school clock (schoolClock.mjs): a school morning, as every harness journey runs.
  const page = await (context || await newSchoolContext(browser, { viewport: { width: 1280, height: 720 } })).newPage();
  const errors = [];
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text().slice(0, 200)); });
  page.on('pageerror', (error) => errors.push(`page error: ${String(error).slice(0, 200)}`));
  await page.goto(path ? `${ORIGIN}${path}` : PAGE + query, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);
  return { page, errors };
};
const scan = async ({ page, errors }, name, { allowErrors = null } = {}) => {
  await page.waitForTimeout(1500);
  const text = (await page.innerText('body')).replace(/\s+/g, ' ');
  const problems = [];
  const word = text.match(DEMO_FORBIDDEN_WORDS);
  if (word) problems.push(`says "${word[0]}": …${text.slice(Math.max(0, word.index - 60), word.index + 60)}…`);
  REAL.filter((real) => text.toLowerCase().includes(real)).forEach((real) => problems.push(`names a real district or person (${real.length} characters)`));
  if ((text.match(/[\w.+-]+@[\w.-]+\w/g) || []).some(isRootAdminEmail)) problems.push('names the platform administrator');
  const unexpected = errors.filter((error) => !(allowErrors && allowErrors.test(error)));
  if (unexpected.length) problems.push(`errors: ${unexpected.join(' | ')}`);
  if (text.length < 200) problems.push(`looks empty (${text.length} characters)`);
  errors.length = 0;
  if (problems.length) failures.push(`${name}: ${problems.join('; ')}`);
  else passed.push(name);
};
const rail = (page, label) => page.locator('nav').first().locator('a, button').filter({ hasText: new RegExp(`^\\s*${label}\\s*$`) }).first().click({ timeout: 10000 });
const step = async (session, name, action, options) => {
  try {
    await action();
    await scan(session, name, options);
  } catch (error) {
    failures.push(`${name}: could not reach it (${String(error.message).split('\n')[0].slice(0, 160)})`);
  }
};

const expect = (name, ok, message) => { if (!ok) failures.push(`${name}: ${message}`); };
const bodyText = async (page) => (await page.innerText('body')).replace(/\s+/g, ' ');
// The demo school's address without `reset=1`: the school as the earlier tab left it.
const SAME_SCHOOL = '?fullClass=1&demo=1&questions=systems';
const asStudent = (id) => `&as=student&studentId=${id}`;
// The classic view's rail.
const classicRail = (page, label) => page.locator('nav button, aside button').filter({ hasText: new RegExp(`^\\W*${label}\\s*$`) }).first().click({ timeout: 10000 });
// Students → search → the student's own row → their profile.
const openStudentProfile = async (page, student) => {
  await classicRail(page, 'Students');
  await page.getByPlaceholder('Search student or class').fill(student.lastName);
  await page.getByRole('button', { name: student.roster }).first().click({ timeout: 10000 });
  const drawer = page.locator('aside[aria-label^="Learning profile for"]');
  await drawer.waitFor({ timeout: 30000 });
  return drawer;
};
// The profile's balance lesson → Work → a question's Response Inspector.
const inspectBalanceQuestion = async (page, drawer, number) => {
  await drawer.locator('li', { hasText: 'Two-Step Equations on the Balance' }).getByRole('button', { name: 'Work' }).click({ timeout: 10000 });
  await page.locator('article', { hasText: `Question ${number}` }).getByRole('button', { name: 'Inspect Response / Override Grade' }).first().click({ timeout: 30000 });
  const dialog = page.getByRole('dialog', { name: 'Student Response Inspector' });
  await dialog.waitFor({ timeout: 30000 });
  await settle(page, 1200);
  return dialog;
};
// A student's lesson card on Home → Start.
const startLesson = async (page, title) => {
  const card = page.locator('article, section, li').filter({ has: page.getByText(title, { exact: true }) }).filter({ has: page.getByRole('button', { name: 'Start', exact: true }) }).last();
  await card.getByRole('button', { name: 'Start', exact: true }).click({ timeout: 10000 });
  await settle(page, 2500);
};

// ---------------------------------------------------------------- SHOT 1
// The class of twelve on the balance lesson (classic Grades), then the student
// who has not started does the work live, and the teacher sees it.
let session = await open();
await step(session, 'Shot 1: the class on the balance lesson', async () => {
  await classicRail(session.page, 'Grades');
  await session.page.getByRole('button', { name: /Algebra I — Period 1/ }).first().click({ timeout: 10000 });
  const chooser = session.page.getByLabel('Gradebook assignment');
  const option = await chooser.locator('option', { hasText: 'Two-Step Equations on the Balance' }).first().getAttribute('value');
  await chooser.selectOption(option);
  await settle(session.page, 1500);
  const text = await bodyText(session.page);
  expect('Shot 1', /12 STUDENTS/i.test(text), 'the Algebra I class does not show twelve students on the balance lesson');
});
await session.page.close();

const shared = await newSchoolContext(browser, { viewport: { width: 1280, height: 720 } });
session = await open(asStudent(SHOT.fresh.id), { context: shared });
await step(session, 'Shot 1: the student flags a one-side move, then solves 4x + 7 = 31', async () => {
  const { page } = session;
  await startLesson(page, 'Two-Step Equations on the Balance');
  const host = page.locator('main').first();
  expect('Shot 1', (await bodyText(page)).includes('Solve 4x + 7 = 31 on the balance'), 'Start did not open 4x + 7 = 31');
  await chooseOperation(page, host, 'Subtract');
  await typeOperand(page, host, '7');
  await host.locator('button.algebra-pickup-button').click();
  await host.locator('[aria-label$="on the left side"]').first().click();
  await settle(page, 500);
  const flagged = await page.locator('.algebra-balance-status').allInnerTexts();
  expect('Shot 1', flagged.some((text) => text.includes('Balance not restored')), `a move on one side was not flagged (${JSON.stringify(flagged)})`);
  await scan(session, 'Shot 1: the board flags the one-side move');
  await host.locator('[aria-label$="on the right side"]').first().click();
  await settle(page, 600);
  expect('Shot 1', !(await page.locator('.algebra-balance-status').count()), 'the flag stayed after the move was placed on both sides');
  await cancelTerm(page, host, '- 7');
  await simplifySide(page, host, 'right', '24');
  await balancedMove(page, host, 'Divide by', '4');
  await cancelFactor(page, host);
  await simplifySide(page, host, 'right', '6');
  await page.getByRole('button', { name: /^Submit — uses 1 of 3 tries/ }).first().click({ timeout: 10000 });
  await settle(page, 2500);
});
const teacherTab = await open(SAME_SCHOOL, { context: shared, path: `/tests/browser/teacherWorkflow/index.html${SAME_SCHOOL}` });
await step(teacherTab, 'Shot 1: the teacher sees the student\'s steps', async () => {
  const drawer = await openStudentProfile(teacherTab.page, SHOT.fresh);
  const dialog = await inspectBalanceQuestion(teacherTab.page, drawer, 2);
  const text = (await dialog.innerText()).replace(/\s+/g, ' ');
  expect('Shot 1', text.includes('Correct / 100%'), 'the solve the student submitted is not Correct 100% for the teacher');
  expect('Shot 1', /Subtracted 7 from both sides.*Divided both sides by 4/.test(text), 'the teacher does not see the student\'s two steps');
});
await shared.close();

// ---------------------------------------------------------------- SHOT 2
session = await open();
await step(session, 'Shot 2: the featured student\'s steps', async () => {
  const drawer = await openStudentProfile(session.page, SHOT.featured);
  const dialog = await inspectBalanceQuestion(session.page, drawer, 2);
  const text = (await dialog.innerText()).replace(/\s+/g, ' ');
  expect('Shot 2', text.includes(SHOT.featured.name) && text.includes('Solve 4x + 7 = 31'), 'the inspector is not on the featured student\'s 4x + 7 = 31');
  expect('Shot 2', text.includes('Submitted Snapshot') && text.includes('Correct / 100%'), 'the submitted snapshot and its 100% are not shown');
  expect('Shot 2', /Subtracted 7 from both sides 4x \+ 7 = 31 → becomes 4 x = 24 Divided both sides by 4 4 x = 24 → becomes x = 6/.test(text), 'the steps the student took are not shown as the board recorded them');
});
await session.page.close();
session = await open();
await step(session, 'Shot 2: a classmate\'s partial credit', async () => {
  const drawer = await openStudentProfile(session.page, SHOT.partial);
  await drawer.locator('li', { hasText: 'Two-Step Equations on the Balance' }).getByRole('button', { name: 'Work' }).click({ timeout: 10000 });
  await session.page.locator('article', { hasText: 'Question 2' }).first().waitFor({ timeout: 30000 });
  const question = (await session.page.locator('article', { hasText: 'Question 2' }).first().innerText()).replace(/\s+/g, ' ');
  expect('Shot 2', question.includes('33% credit'), `the classmate who stopped after one step does not show 33% credit (${question.slice(0, 120)})`);
});
await session.page.close();

// ---------------------------------------------------------------- SHOT 3
session = await open();
await step(session, 'Shot 3: the practice\'s TEKS in the question editor', async () => {
  const { page } = session;
  await classicRail(page, 'Assignments');
  await page.getByText(/^Library copies/).first().click();
  await page.getByRole('button', { name: 'More actions for Two-Step Equations — Practice' }).click({ timeout: 10000 });
  await page.getByRole('menuitem', { name: 'Edit Questions' }).or(page.getByRole('button', { name: 'Edit Questions' })).first().click({ timeout: 10000 });
  await settle(page, 2000);
  const text = await bodyText(page);
  expect('Shot 3', (text.match(/TEKS A\.5A/g) || []).length >= 4, 'the four questions do not each show TEKS A.5A');
  expect('Shot 3', !text.includes('Metadata incomplete'), 'a question says its metadata is incomplete');
});
await session.page.close();
// The class's graded work by TEKS (decision 69): TEKS & Mastery reads today's
// lessons, so the balance lesson's work fills the Student Matrix and Item Analysis.
session = await open();
await step(session, 'Shot 3: the class\'s work by TEKS in TEKS & Mastery', async () => {
  const { page } = session;
  await classicRail(page, 'TEKS & Mastery');
  const classes = page.getByLabel('Class', { exact: true });
  const period1 = await classes.locator('option', { hasText: 'Algebra I — Period 1' }).first().getAttribute('value');
  await classes.selectOption(period1);
  await settle(page, 2000);
  const records = Number((await bodyText(page)).match(/(\d+) Algebra I question records/)?.[1] || 0);
  expect('Shot 3', records > 0, 'TEKS & Mastery reads 0 Algebra I question records for the class');
  const matrix = (await page.getByRole('region', { name: 'Student mastery matrix' }).innerText()).replace(/\s+/g, ' ');
  expect('Shot 3', matrix.includes('A.5A'), 'the Student Matrix has no A.5A column');
  expect('Shot 3', new RegExp(`${SHOT.featured.roster.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} .{0,80}\\d+%`).test(matrix), `the Student Matrix shows no percentage for ${SHOT.featured.roster}`);
  await page.getByRole('button', { name: 'Item Analysis', exact: true }).click();
  await settle(page, 1500);
  const items = (await bodyText(page)).match(/Two-Step Equations on the Balance Q1 · stepAlgebra A\.5A DOK 2 \S+ · B3 \S+ (\d+)/);
  expect('Shot 3', Number(items?.[1] || 0) > 0, 'Item Analysis shows no responses to the balance lesson\'s Q1');
});
await session.page.close();
session = await open();
await step(session, 'Shot 3: assigning the practice from the Library', async () => {
  const { page } = session;
  await classicRail(page, 'Library');
  await page.locator('div').filter({ hasText: /^Two-Step Equations — Practice/ }).filter({ has: page.getByRole('button', { name: /^Assign/ }) }).last()
    .getByRole('button', { name: /^Assign/ }).first().click({ timeout: 10000 });
  await page.getByRole('checkbox', { name: /Algebra I — Period 1/ }).check({ timeout: 10000 });
  await page.getByRole('button', { name: 'Save Dates' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Create & Assign' }).waitFor({ timeout: 30000 });
});
await step(session, 'Shot 3: the practice is assigned', async () => {
  const { page } = session;
  await page.getByRole('dialog').getByRole('button', { name: 'Create & Assign' }).click();
  await settle(page, 2500);
  const text = await bodyText(page);
  expect('Shot 3', /Two-Step Equations — Practice .{0,120}Classes: Algebra I — Period 1/.test(text), 'Create & Assign did not give the practice to Algebra I — Period 1');
});
await session.page.close();
session = await open(asStudent(SHOT.fresh.id));
await step(session, 'Shot 3: the STAAR review in STAAR mode', async () => {
  const { page } = session;
  await startLesson(page, 'Linear Equations and Functions — STAAR Review');
  await page.locator('select').first().selectOption({ label: 'Practice Q1' });
  await settle(page, 2500);
  if (await page.locator('[data-staar-warning="yes"]').count()) await page.locator('[data-staar-warning="yes"]').click();
  await page.locator('[data-staar-shell]').first().waitFor({ timeout: 30000 });
});
await session.page.close();

// ---------------------------------------------------------------- SHOT 4
session = await open(asStudent(SHOT.algebra2.id));
await step(session, 'Shot 4: one elimination step on the 3×3 system', async () => {
  const { page } = session;
  await page.goto(`${ORIGIN}/assignments/${DEMO_ASSIGNMENTS.threeBy3}/classwork/2${SAME_SCHOOL}${asStudent(SHOT.algebra2.id)}`, { waitUntil: 'networkidle' });
  await settle(page, 2500);
  const workflow = page.locator('.mathmaster-reduction-workflow');
  await workflow.locator('button[aria-label="Eliminate y"]').first().click({ timeout: 30000 });
  await workflow.getByRole('button', { name: 'Equation 1 and Equation 2', exact: true }).first().click();
  const round = page.locator('.mathmaster-elim-round[data-round="round1"]');
  await round.locator('button[aria-label="Add Equation 2 to Equation 1"]').click();
  await round.locator('button[aria-label^="Mark the y term"]').first().click();
  await settle(page, 250);
  await round.locator('button[aria-label^="Mark the y term"]').first().click();
  await settle(page, 500);
  for (const [label, value] of [['Combined x term', 'x'], ['Combined z term', '3z'], ['Combined right side', '18']]) {
    await setMathField(page, round.locator(`math-field[aria-label="${label}"]`), value);
  }
  await round.getByRole('button', { name: 'Check my combination' }).click();
  await settle(page, 900);
  expect('Shot 4', await round.evaluate((element) => element.classList.contains('is-complete')), 'the first elimination round did not complete');
  expect('Shot 4', (await round.innerText()).replace(/\s+/g, ' ').includes('x + 3z = 18'), 'R₁ is not x + 3z = 18');
});
await step(session, 'Shot 4: the three planes of the same system', async () => {
  const { page } = session;
  await page.locator('select').first().selectOption({ label: 'Classwork Q1' });
  await settle(page, 3000);
  const text = await bodyText(page);
  expect('Shot 4', text.includes('Three-Plane Systems') && text.includes('Show plane 3'), 'the three-plane view did not open');
  expect('Shot 4', (await page.locator('main svg polygon, main svg path').count()) > 3, 'the planes are not drawn');
});
await session.page.close();

// ---------------------------------------------------------------- the tour
// The new teacher view.
session = await open();
const { page } = session;
await page.getByRole('button', { name: 'Try the new teacher view' }).click();
await step(session, 'Home', async () => {});
await step(session, 'Live view', async () => {
  await rail(page, 'Class');
  await page.getByRole('button', { name: /Algebra II — Period 3/ }).first().click({ timeout: 10000 });
  await page.getByRole('button', { name: 'Live view' }).click({ timeout: 10000 });
});
await step(session, 'Grading', async () => {
  await rail(page, 'Grading');
  await page.locator('select').first().selectOption({ label: 'Algebra II — Period 3' });
});
await step(session, 'A student with work', async () => {
  await rail(page, 'Students');
  await page.locator('main li, main tr, main div').filter({ hasText: /Garza, Oakley/ }).last().getByRole('button', { name: 'Open' }).first().click({ timeout: 10000 });
  await page.getByRole('tab', { name: 'Assignments', exact: true }).click({ timeout: 10000 });
});
await step(session, 'An assignment', async () => {
  await rail(page, 'Plan');
  await page.getByRole('button', { name: /3×3 Systems: Planes & Elimination/ }).first().click({ timeout: 10000 });
});
await page.close();
session = await open();
await session.page.getByRole('button', { name: 'Try the new teacher view' }).click();
await step(session, 'Families', async () => rail(session.page, 'Families'));
await session.page.close();

// The classic view's Grade Export and Weekly Path.
session = await open();
const classic = (label) => session.page.locator('nav button, aside button').filter({ hasText: new RegExp(`^\\W*${label}\\s*$`) }).first().click({ timeout: 10000 });
await step(session, 'The Algebra II gradebook', async () => {
  const { page } = session;
  await classic('Grades');
  await page.getByRole('button', { name: /Algebra II — Period 3/ }).first().click({ timeout: 10000 });
  const chooser = page.getByLabel('Gradebook assignment');
  await chooser.selectOption(await chooser.locator('option', { hasText: 'Remainder & Factor Theorems' }).first().getAttribute('value'));
  await settle(page, 1500);
  const text = await bodyText(page);
  expect('The Algebra II gradebook', /30 STUDENTS 23 COMPLETE 7 IN PROGRESS/i.test(text), 'last week\'s lesson does not show 23 finished and 7 part done of 30');
  expect('The Algebra II gradebook', /90% ?R/.test(text), 'no exit ticket grade shows its Recovery');
});
await step(session, 'Grade Export', async () => {
  await classic('Grade Export');
  await settle(session.page, 1500);
  const text = await bodyText(session.page);
  expect('Grade Export', text.includes('Remainder & Factor Theorems') && /exported 1 time/i.test(text), 'last week\'s lesson and its export are not listed');
});
await step(session, 'Weekly Path', async () => classic('Weekly Path'));
await session.page.close();

// The student's own My Math Path (its weekly goal is frozen by the harness's stand-in for
// resolveWeeklyPathGoalSnapshot, fakeFunctions.js).
session = await open('&as=student');
await step(session, 'Student: My Math Path', async () => session.page.getByRole('button', { name: /My Math Path/ }).or(session.page.getByRole('link', { name: /My Math Path/ })).first().click({ timeout: 10000 }));
await session.page.close();

// The student's lesson, today's, opened from Home's "Start Warm-Up": the Systems Workspace.
session = await open('&as=student');
await step(session, 'Student: a lesson', async () => session.page.getByRole('button', { name: 'Start Warm-Up' }).first().click({ timeout: 10000 }));
const unshown = await session.page.getByText('This question could not be displayed').count().catch(() => 0);
if (unshown) failures.push('Student: a lesson: a question says it could not be displayed');
await session.page.close();

await browser.close();
if (failures.length) {
  console.error(`The demo school shows what it must not:\n  ${failures.join('\n  ')}`);
  process.exit(1);
}
console.log(`passed: ${passed.join(', ')}. The demo school's screens show no test, no real district and no real person.`);
