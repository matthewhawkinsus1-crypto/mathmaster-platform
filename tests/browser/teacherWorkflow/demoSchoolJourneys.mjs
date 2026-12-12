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
// The tour of the owner's demo video, at 1280x720, with `&demo=1`: the new
// teacher view's Home, a class's Live view, Grading, a student with work, an
// assignment, Families, the classic Grade Export and Weekly Path, and the
// student's own My Math Path and a lesson. On each, the rendered text is scanned: none of
// demoSchool.js's forbidden words (harness, sample, sandbox, in-memory, mock,
// fake, example, a test student…), not the real district's name or the
// platform administrator's address (read from the code, never typed here),
// and no error on the page or in the console. The fields the screens draw
// from are checked in node by tests/platform/demoSchoolFixture.test.mjs.
import { createRequire } from 'node:module';
import { DEMO_FORBIDDEN_WORDS } from './demoSchool.js';
import { DISTRICT_PROFILE_DATA } from '../../../functions/shared/districtProfileData.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const { ROOT_ADMIN_EMAIL } = createRequire(import.meta.url)('../../../functions/shared/rolePolicyIdentity.cjs');
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:8080';
// The address `npm run demo:school` opens (scripts/demo-school.mjs DEMO_SCHOOL_PATH).
const PAGE = `${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1&fullClass=1&demo=1&questions=systems`;
const REAL = [ROOT_ADMIN_EMAIL, ...Object.values(DISTRICT_PROFILE_DATA).flatMap((profile) => [profile?.name, profile?.shortName])]
  .filter(Boolean).map((name) => String(name).toLowerCase());

const launchOptions = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launchOptions);

const failures = [];
const passed = [];
const open = async (query = '') => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text().slice(0, 200)); });
  page.on('pageerror', (error) => errors.push(`page error: ${String(error).slice(0, 200)}`));
  await page.goto(PAGE + query, { waitUntil: 'networkidle' });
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

// The new teacher view.
let session = await open();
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
  await page.getByRole('button', { name: /Lesson 3: Elimination/ }).first().click({ timeout: 10000 });
});
await page.close();
session = await open();
await session.page.getByRole('button', { name: 'Try the new teacher view' }).click();
await step(session, 'Families', async () => rail(session.page, 'Families'));
await session.page.close();

// The classic view's Grade Export and Weekly Path.
session = await open();
const classic = (label) => session.page.locator('nav button, aside button').filter({ hasText: new RegExp(`^\\W*${label}\\s*$`) }).first().click({ timeout: 10000 });
await step(session, 'Grade Export', async () => classic('Grade Export'));
await step(session, 'Weekly Path', async () => classic('Weekly Path'));
await session.page.close();

// The student's own My Math Path. Its weekly goal's callable has no stand-in in the harness; it is said only in the
// console, never on the screen, so that one console line is allowed here and nothing else.
session = await open('&as=student');
await step(session, 'Student: My Math Path', async () => session.page.getByRole('button', { name: /My Math Path/ }).or(session.page.getByRole('link', { name: /My Math Path/ })).first().click({ timeout: 10000 }),
  { allowErrors: /resolveWeeklyPathGoalSnapshot/ });
await session.page.close();

// The student's lesson, opened from Home's "Continue": the Systems Workspace.
session = await open('&as=student');
await step(session, 'Student: a lesson', async () => session.page.getByRole('button', { name: 'Continue' }).first().click({ timeout: 10000 }));
const unshown = await session.page.getByText('This question could not be displayed').count().catch(() => 0);
if (unshown) failures.push('Student: a lesson: a question says it could not be displayed');
await session.page.close();

await browser.close();
if (failures.length) {
  console.error(`The demo school shows what it must not:\n  ${failures.join('\n  ')}`);
  process.exit(1);
}
console.log(`passed: ${passed.join(', ')}. The demo school's screens show no test, no real district and no real person.`);
