// THE DEMO SCHOOL'S ADMINISTRATOR: EVERY SCREEN OF THE WALK, DRIVEN
// (docs/plans/2026-12-27-administrator-walk-through.md).
//
//   npm run demo:administrator &
//   npm run test:demo-administrator
//
//   SHOTS=<folder>   also takes the walk-through's screenshots, 1366 wide
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE and CHROMIUM_PATH as demoSchoolJourneys.mjs has them.)
//
// The page is on the school clock (schoolClock.mjs), the most recent school Wednesday at 11:00; the screenshots are at
// 11:00 on Wednesday 20 January 2027, a day the calls are on (AT=<ISO time> for another moment). On each screen: no error on the page or in the console, none of the
// demo school's forbidden words, not the real district's name or the platform administrator's address, no call the
// page could not answer, and what the screen is shown for is there. Then the changes an administrator might be
// asked to make on a call are made, and read back from the next screen.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { DISTRICT_PROFILE_DATA } from '../../../functions/shared/districtProfileData.mjs';
import { newSchoolContext, schoolNow } from './schoolClock.mjs';
import { DEMO_FORBIDDEN_WORDS } from './demoSchool.js';
import { DEMO_ADMINISTRATOR, DEMO_DISTRICT_CLASSES, DEMO_STAFF, districtClassName } from './demoDistrict.js';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const { isRootAdminEmail } = createRequire(import.meta.url)('../../../functions/shared/rolePolicyIdentity.cjs');
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:8080';
const PAGE = `${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1&fullClass=1&demo=1&questions=systems&as=administrator`;
const SHOTS = process.env.SHOTS ? path.resolve(process.env.SHOTS) : null;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const REAL = Object.values(DISTRICT_PROFILE_DATA).flatMap((profile) => [profile?.name, profile?.shortName]).filter(Boolean).map((name) => String(name).toLowerCase());
const CLASS = districtClassName(DEMO_DISTRICT_CLASSES.find(({ classId }) => classId === 'c-estrada-p2'));

const launchOptions = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launchOptions);
const context = await newSchoolContext(browser, { viewport: { width: 1366, height: 900 }, deviceScaleFactor: SHOTS ? 2 : 1 });
const AT = process.env.AT || (SHOTS ? '2027-01-20T17:00:00Z' : null);
// Another moment: the school clock, moved on.
if (AT) await context.addInitScript((shift) => {
  const RealDate = Date;
  const now = () => RealDate.now() + shift;
  globalThis.Date = new Proxy(RealDate, {
    construct: (target, args, newTarget) => Reflect.construct(target, args.length ? args : [now()], newTarget),
    apply: () => new RealDate(now()).toString(),
    get: (target, key) => (key === 'now' ? now : Reflect.get(target, key)),
  });
}, Date.parse(AT) - schoolNow());

const failures = [];
const passed = [];
const errors = [];
const page = await context.newPage();
page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text().slice(0, 200)); });
page.on('pageerror', (error) => errors.push(`page error: ${String(error).slice(0, 200)}`));

// Until the page's words stop changing: a screen of 240 students takes a moment.
const settled = async () => {
  let before = '';
  for (let look = 0; look < 40; look += 1) {
    await page.waitForTimeout(500);
    const text = (await page.innerText('body')).replace(/\s+/g, ' ');
    if (text === before && !/Opening the screen|Loading/.test(text)) return text;
    before = text;
  }
  return before;
};
/** Open a screen, check it, and (`shot`) take its picture. `says`: what must be there; `never`: what must not. */
const step = async (name, action, { says = [], never = [], shot = null, at = null } = {}) => {
  try {
    await action();
    const text = await settled();
    const problems = [];
    const word = text.match(DEMO_FORBIDDEN_WORDS);
    if (word) problems.push(`says "${word[0]}": …${text.slice(Math.max(0, word.index - 60), word.index + 60)}…`);
    if (REAL.some((real) => text.toLowerCase().includes(real))) problems.push('names a real district');
    if ((text.match(/[\w.+-]+@[\w.-]+\w/g) || []).some(isRootAdminEmail)) problems.push('names the platform administrator');
    if (/bluebonnet/i.test(text)) problems.push('names the state\'s own lessons');
    says.forEach((wanted) => { if (!(wanted instanceof RegExp ? wanted.test(text) : text.includes(wanted))) problems.push(`does not say ${wanted}`); });
    never.forEach((unwanted) => { const found = text.match(unwanted); if (found) problems.push(`says "${found[0]}"`); });
    if (errors.length) problems.push(`errors: ${errors.join(' | ')}`);
    errors.length = 0;
    const unanswered = await page.evaluate(() => window.__mmHarness.unimplementedCalls);
    if (unanswered.length) problems.push(`calls with no answer: ${JSON.stringify(unanswered)}`);
    if (SHOTS && shot) {
      if (at) await at().evaluate((element) => { element.scrollIntoView({ block: 'start' }); window.scrollBy(0, -90); });
      else await page.evaluate(() => window.scrollTo(0, 0));
      await page.mouse.move(1360, 5);
      await page.waitForTimeout(400);
      await page.screenshot({ path: path.join(SHOTS, `${shot}.jpg`), type: 'jpeg', quality: 72 });
    }
    if (problems.length) failures.push(`${name}: ${problems.join('; ')}`);
    else passed.push(name);
  } catch (error) {
    failures.push(`${name}: could not reach it (${String(error.message).split('\n')[0].slice(0, 200)})`);
    errors.length = 0;
  }
};
const rail = (label) => page.locator('nav button, aside button').filter({ hasText: new RegExp(`^\\W*${label}\\s*(\\(\\d+\\))?\\s*$`) }).first().click({ timeout: 20000 });
const press = (name, exact = true) => page.getByRole('button', { name, exact }).first().click({ timeout: 20000 });
const tab = (name) => page.getByRole('tab', { name, exact: true }).or(page.getByRole('button', { name, exact: true })).first().click({ timeout: 20000 });

// ------------------------------------------------------------- the ten minutes
await step('Home', () => page.goto(PAGE, { waitUntil: 'load', timeout: 180000 }).then(() => page.getByRole('button', { name: 'Administration', exact: true }).first().waitFor({ timeout: 180000 })), {
  says: ['13 classes today', /2\d of 30 present students working/, 'IN SESSION NOW', 'Juniper Ridge · Algebra II, Period 3'], shot: '01-home',
});
await step('Classes', () => rail('Classes'), { says: ['Cedar Hollow', 'Stillwater', 'Juniper Ridge', CLASS], shot: '02-classes' });
const openClass = (name) => page.getByRole('main').getByText(name, { exact: true }).first().click({ timeout: 20000 });
await step('The class that is meeting', () => openClass('Juniper Ridge · Algebra II, Period 3'), { says: ['30 students', 'Three Equations, Three Unknowns, Part 2'], never: [/STUDENTS ACTIVE NOW 0/], shot: '03-class' });
await step('Another class\'s gradebook', async () => { await page.getByText('All Classes').first().click({ timeout: 20000 }); await openClass(CLASS); await press(/View Full Gradebook/, false); }, { says: ['Gradebook and Evidence', 'IN PROGRESS'], shot: '04-grades' });
await step('A lesson that is over', async () => {
  const lessons = page.locator('select').filter({ has: page.locator('option', { hasText: 'Multi-Step Equations, Part 2' }) }).first();
  await lessons.selectOption({ index: await lessons.locator('option').evaluateAll((options) => options.findIndex((option) => /Multi-Step Equations, Part 2/.test(option.textContent))) });
}, { says: ['Multi-Step Equations, Part 2', /Average \d\d%/], shot: '05-grades-lesson' });
await step('Student Matrix', () => rail('TEKS & Mastery'), { says: ['22 students', 'Meets', 'Approaches', 'Masters'], shot: '06-teks-matrix', at: () => page.getByText('Slide the table sideways').first() });
await step('Item Analysis', () => tab('Item Analysis'), { says: ['Multi-Step Equations, Part 1', 'DOK'], shot: '07-teks-items', at: () => page.getByRole('button', { name: 'Item Analysis', exact: true }).first() });
await step('Weekly Path', () => rail('Weekly Path'), { says: ['Weekly grade', 'Sessions per week'], shot: '08-weekly-path', at: () => page.getByText('This week', { exact: true }).first() });
await step('Path content coverage', async () => { await press('Administration'); await tab('Path content coverage'); await settled(); await press('Algebra I'); }, {
  says: ['My Math Path content coverage', /49/], shot: '09-coverage', at: () => page.getByText(/49/).last(),
});
await step('Accounts: teachers', async () => { await tab('Accounts & sign-in'); await page.getByText(DEMO_ADMINISTRATOR.email).nth(1).waitFor({ timeout: 30000 }); }, {
  says: ['240 students on the roster', ...DEMO_STAFF.map(({ email }) => email), /Not signed in|not signed in|never|Never/], shot: '10-teachers',
  at: () => page.getByRole('heading', { name: /Teacher accounts|Teachers/ }).first(),
});
await step('Accounts: students', () => page.getByPlaceholder(/Search by student ID/).fill('Adeyemi'), { says: ['Adeyemi, Amina', 'Adeyemi, Omar'], shot: '11-student-accounts' });

// -------------------------------------------- the administrator's other screens
await step('Classes & rosters', () => tab('Classes & rosters'), { says: ['Failures, last 14 days', 'Roster migration check', CLASS], shot: '12-classes-and-rosters' });
await step('Assignment AI health', async () => { await tab('Assignment AI health'); await press('Run AI connection check'); }, { says: ['It is not connected to an AI provider'], shot: '13-ai-health' });
await step('No reset tab', async () => {}, { never: [/Pre-production reset/] });

// ------------------------------- changes someone may ask to see, and the record
await step('Give a teacher access', async () => {
  await tab('Accounts & sign-in');
  const email = page.locator('input[type="email"]').first();
  await email.fill('gfontaine@demo.mathmasterlearning.org');
  await email.press('Enter');
  await page.getByText('gfontaine@demo.mathmasterlearning.org').first().waitFor({ timeout: 20000 });
}, { says: ['gfontaine@demo.mathmasterlearning.org'] });
await step('…and it is in the record of changes', async () => {
  const event = await page.evaluate(() => window.__mmHarnessStore.paths('adminAuditLog/').map((entry) => window.__mmHarnessStore.get(entry)).find(({ target }) => target === 'gfontaine@demo.mathmasterlearning.org'));
  if (event?.action !== 'teacher_access_granted' || event.actorEmail !== DEMO_ADMINISTRATOR.email) failures.push(`the audit log has ${JSON.stringify(event)}`);
});

// ------------------------------------- shown as they are on the live site today
// Work on today's lessons is counted by TEKS & Mastery alone; these two wait for the owner's switch (decision 69, B).
// The walk leaves them out. When this fails because they fill, put them in the walk.
await step('Analytics (left out of the walk)', async () => { await press('Teacher View'); await rail('Analytics'); }, { says: [/Establishing baseline|Not enough work yet/], shot: '14-analytics-left-out' });
await step('Demand & Complexity (left out of the walk)', async () => { await rail('TEKS & Mastery'); await tab('Demand & Complexity'); }, { says: ['Never asked of this class'], shot: '15-demand-left-out' });

await browser.close();
if (failures.length) {
  console.error(`The administrator's walk is not ready:\n  ${failures.join('\n  ')}\npassed: ${passed.join(', ')}`);
  process.exit(1);
}
console.log(`passed: ${passed.join(', ')}.`);
