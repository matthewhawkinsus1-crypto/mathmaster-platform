// A STUDENT'S FIRST SIGN-IN AND WHO MAY SET IT UP, IN A REAL BROWSER.
//
//   npm run test:student-first-sign-in-browser:emulator
//
// The real app, its own screens, the real callables and rules
// (realRulesSchool.mjs): a student with a PIN connects Google; their teacher
// resets the PIN and the student's open page says so; a student who uses
// Google is given a first PIN by their teacher.
//
// Exit code 1 on any finding. REAL_RULES_SHOTS=<directory> keeps pictures.
import { ROOT_ADMIN_EMAIL } from '../../support/standInAdministrator.mjs';
import { DISTRICT_FIELD } from '../../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../../functions/shared/districtProfile.mjs';
import { PIN, newSchoolPage, openRealRulesSchool, probe, signInStudent } from './realRulesSchool.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');

const PASSWORD = 'made-up-password';
const CLASS = 'c-alg2-p3';
const CODE = 'FRSTGN';
const NEW_PIN = '7391';

const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail && !ok ? ` — ${detail}` : ''}`);
  if (!ok) failures.push(label);
};

const HAS_PIN = '910001';
const school = await openRealRulesSchool({ pinStudents: [HAS_PIN] });
const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
const browser = await chromium.launch(launch);
let shots = 0;
const shot = async (page, name) => { if (process.env.REAL_RULES_SHOTS) await page.screenshot({ path: `${process.env.REAL_RULES_SHOTS}/first-${shots += 1}-${name}.png` }); };
const said = async (page) => (await page.locator('body').innerText()).replace(/\s+/g, ' ');
const says = async (page, words, label) => {
  const seen = await page.getByText(words).first().waitFor({ timeout: 60_000 }).then(() => true, () => false);
  check(seen, label, seen ? '' : (await said(page)).slice(0, 400));
};
const home = (page) => page.locator('section[aria-labelledby="what-now-heading"]').first();

try {
  const fixture = await school.seed();
  const teacher = String(fixture[`classes/${CLASS}`].teacherOfRecord);
  const usesGoogle = Object.entries(fixture).map(([place, data]) => [/^grades\/(\d+)$/.exec(place)?.[1], data])
    .find(([id, data]) => id && id !== HAS_PIN && data.classId === CLASS && data.assignedTeacherEmail === teacher)[0];
  await school.db.doc(`teacherDirectory/${teacher}`).set({ email: teacher, active: true, accessLevel: 'teacher' }, { merge: true });
  await school.db.doc(`classJoinCodes/${CODE}`).set({ code: CODE, classId: CLASS, classPeriod: '3', active: true, [DISTRICT_FIELD]: resolveDistrictProfile().id });
  // Signed in with an address and password, which the sign-in screen has a form for; to the app it is a verified address, as a Google account's is.
  const mailOf = (id) => `s${id}@student.example.test`;
  for (const email of [teacher, ROOT_ADMIN_EMAIL, mailOf(HAS_PIN), mailOf(usesGoogle)]) await school.adminAuth.createUser({ email, emailVerified: true, password: PASSWORD });

  const withAddress = async (page, email) => {
    await page.goto(`${school.origin}/`, { timeout: 180_000 });
    await page.locator('.mm-login__roles button', { hasText: 'teacher' }).click({ timeout: 180_000 });
    const box = page.getByPlaceholder('you@school.org');
    if (!await box.isVisible()) await page.locator('.mm-login__link').first().click();
    await box.fill(email);
    await page.locator('input[type="password"]').first().fill(PASSWORD);
    await page.locator('.mm-login__submit').first().click();
  };
  const connect = async (page, id) => {
    await withAddress(page, mailOf(id));
    await page.locator('.mm-login__roles button', { hasText: 'student' }).click({ timeout: 60_000 });
    // The sign-in form has the same box: typed in before this form is up, the ID is lost with it.
    await page.getByRole('heading', { name: 'Connect your account' }).waitFor({ timeout: 60_000 });
    await page.getByPlaceholder('e.g. S1042').fill(id);
    await page.getByPlaceholder('e.g. K7M4QP').fill(CODE);
    await page.locator('.mm-login__submit').click();
  };

  console.log('\n== 1. a student with a PIN connects Google');
  const student = await newSchoolPage(browser, { viewport: { width: 390, height: 844 } });
  await connect(student.page, HAS_PIN);
  await says(student.page, 'This student ID has a PIN. Type your PIN too', 'the screen asks for the PIN');
  const pinBox = student.page.getByLabel('PIN', { exact: false }).last();
  check(await student.page.evaluate(() => document.activeElement?.name) === 'linkPasscode', 'the PIN box has the cursor');
  check(!await student.page.locator('#mm-login-error').isVisible(), 'it is not shown as a mistake');
  await shot(student.page, 'pin-asked');
  await pinBox.fill('1357');
  await student.page.locator('.mm-login__submit').click();
  await says(student.page, 'do not match', 'a wrong PIN is said');
  await shot(student.page, 'pin-wrong');
  await pinBox.fill(PIN);
  await student.page.locator('.mm-login__submit').click();
  await home(student.page).waitFor({ timeout: 120_000 });
  check(true, 'the right PIN: their Home');

  console.log('\n== 2. their teacher resets the PIN');
  const pinPage = await newSchoolPage(browser);
  await signInStudent(pinPage.page, { studentId: HAS_PIN });
  await home(pinPage.page).waitFor({ timeout: 120_000 });
  const desk = await newSchoolPage(browser);
  await withAddress(desk.page, teacher);
  await desk.page.getByText('Log Out').first().waitFor({ timeout: 120_000 });
  const openAccounts = async () => {
    await desk.page.goto(`${school.origin}/`, { timeout: 180_000 });
    await desk.page.getByRole('button', { name: /Student Access/ }).first().click({ timeout: 120_000 });
    await desk.page.getByLabel('Search students').waitFor({ timeout: 120_000 });
  };
  await openAccounts();
  const row = (id) => desk.page.getByLabel('Search students').fill(id).then(() => desk.page.locator('[data-sign-in-row]').first());
  let theirs = await row(HAS_PIN);
  check(/Google account linked \w+ \d+, \d{4}/.test(await theirs.innerText()), 'the row says when Google was linked', await theirs.innerText());
  await shot(desk.page, 'teacher-row');
  await theirs.getByRole('button', { name: 'Reset PIN' }).click();
  await says(desk.page, 'signed out everywhere within the hour', 'the teacher is told what happens');
  await shot(desk.page, 'teacher-reset');
  for (const [name, { page }] of [['the page with the PIN', pinPage], ['the page with Google', student]]) {
    const stands = await probe(page, 'askWhetherSignInStands');
    check(stands !== 'stands', `${name} is out`, stands);
    await says(page, 'You were signed out. Sign in again to carry on.', `${name} says so`);
  }
  await shot(pinPage.page, 'signed-out');
  const setUp = async (page, id) => {
    await page.locator('.mm-login__roles button', { hasText: 'student' }).click();
    await page.getByPlaceholder('e.g. S1042').first().fill(id);
    await page.getByLabel('PIN', { exact: true }).fill(NEW_PIN);
    await page.locator('.mm-login__submit').first().click();
    await page.getByPlaceholder('e.g. K7M4QP').fill(CODE, { timeout: 60_000 });
    await page.locator('input[name="confirmPasscode"]').fill(NEW_PIN);
    await page.locator('.mm-login__submit').first().click();
  };
  await setUp(pinPage.page, HAS_PIN);
  await home(pinPage.page).waitFor({ timeout: 120_000 });
  check(true, 'the student chooses a new PIN and is back at their Home');
  await pinPage.page.getByRole('button', { name: /Log Out/i }).first().click();
  await pinPage.page.getByPlaceholder('e.g. S1042').first().waitFor({ timeout: 60_000 });
  check(!/You were signed out/.test(await said(pinPage.page)), 'after their own Log Out the screen says nothing of it');

  console.log('\n== 3. a student who uses Google wants a PIN');
  const other = await newSchoolPage(browser);
  await connect(other.page, usesGoogle);
  await home(other.page).waitFor({ timeout: 120_000 });
  check(true, 'connected with no PIN asked: they have none');
  const wantsPin = await newSchoolPage(browser);
  await wantsPin.page.goto(`${school.origin}/`, { timeout: 180_000 });
  await setUp(wantsPin.page, usesGoogle);
  await says(wantsPin.page, 'This student ID signs in with Google. Press Continue with Google.', 'they are sent to Google, or to their teacher');
  await shot(wantsPin.page, 'uses-google');
  await openAccounts();
  theirs = await row(usesGoogle);
  check(/No PIN yet/i.test(await theirs.innerText()), 'the teacher sees no PIN yet', await theirs.innerText());
  await theirs.getByRole('button', { name: 'Reset PIN' }).click();
  await says(desk.page, 'can now set a new PIN with the class code, in the next 7 days', 'and can press Reset PIN');
  await wantsPin.page.locator('.mm-login__submit').first().click();
  await home(wantsPin.page).waitFor({ timeout: 120_000 });
  check(true, 'the student sets their PIN');
  console.log('\n== 4. set-up codes, one for each student');
  const office = await newSchoolPage(browser);
  await withAddress(office.page, ROOT_ADMIN_EMAIL);
  await office.page.getByRole('button', { name: /^Administration/ }).first().click({ timeout: 120_000 });
  await office.page.getByRole('tab', { name: /Accounts/ }).first().click().catch(() => {});
  await office.page.getByRole('button', { name: 'Turn set-up codes on' }).click({ timeout: 120_000 });
  await says(office.page, 'Set-up codes are on.', 'the administrator turns them on');
  await openAccounts();
  await desk.page.getByRole('button', { name: 'Print set-up codes' }).click({ timeout: 60_000 });
  await desk.page.locator('[data-set-up-slip]').first().waitFor({ timeout: 60_000 });
  const slips = desk.page.locator('[role="dialog"] [data-set-up-slip]');
  const total = await slips.count();
  check(total > 10, 'a slip for each student still to set up', String(total));
  await shot(desk.page, 'codes-made');
  await desk.page.emulateMedia({ media: 'print' });
  const paper = await desk.page.pdf({ format: 'Letter' });
  if (process.env.REAL_RULES_SHOTS) (await import('node:fs')).writeFileSync(`${process.env.REAL_RULES_SHOTS}/slips.pdf`, paper);
  check(!await desk.page.locator('#root').isVisible() && await desk.page.locator('.mm-slips-paper [data-set-up-slip]').first().isVisible(), 'only the slips are printed');
  await desk.page.emulateMedia({ media: null });
  const first = await slips.first().innerText();
  const [id, code] = [/Student ID: (\S+)/.exec(first)[1], /[A-Z0-9]{4}-[A-Z0-9]{4}/.exec(first)[0]];
  await desk.page.keyboard.press('Escape');
  await says(desk.page, 'These codes can\'t be shown again.', 'closing says the codes cannot be shown again');
  await desk.page.getByRole('button', { name: 'Close for good' }).click();
  const withSlip = await newSchoolPage(browser, { viewport: { width: 390, height: 844 } });
  await withSlip.page.goto(`${school.origin}/`, { timeout: 180_000 });
  await withSlip.page.getByRole('button', { name: 'First time here?' }).click({ timeout: 120_000 });
  await withSlip.page.getByPlaceholder('e.g. S1042').first().fill(id);
  await withSlip.page.getByLabel('Code from your teacher').fill(CODE);
  await withSlip.page.getByLabel('Choose a PIN', { exact: true }).fill(NEW_PIN);
  await withSlip.page.locator('input[name="confirmPasscode"]').fill(NEW_PIN);
  await shot(withSlip.page, 'code-form');
  await withSlip.page.locator('.mm-login__submit').first().click();
  await says(withSlip.page, 'That code did not work. Check it, or ask your teacher for a new one.', 'the class code is not used any more');
  await withSlip.page.getByLabel('Code from your teacher').fill(code);
  await withSlip.page.locator('.mm-login__submit').first().click();
  await home(withSlip.page).waitFor({ timeout: 120_000 });
  check(true, 'the code on the slip: they are in');
  await openAccounts();
  theirs = await row(HAS_PIN);
  await theirs.getByRole('button', { name: 'New set-up code' }).click();
  await desk.page.getByRole('heading', { name: 'Set-up code', exact: true }).waitFor({ timeout: 60_000 });
  check(await slips.count() === 1, 'one student, one slip');
  await shot(desk.page, 'one-code');

  for (const [name, { page }] of Object.entries({ student, pinPage, desk, other, wantsPin, office, withSlip })) { page.realRules.refusals.forEach((line) => console.log(`note ${name}: ${line}`)); check(page.realRules.pageErrors.length === 0, `no error on the page (${name})`, page.realRules.pageErrors.slice(0, 3).join(' | ')); }
} catch (error) {
  for (const context of browser.contexts()) for (const page of context.pages()) await shot(page, 'stopped').catch(() => {});
  check(false, 'the journey ran to its end', String(error?.stack || error).slice(0, 700));
} finally {
  await browser.close();
  await school.close();
}

console.log(failures.length ? `\n${failures.length} finding(s):\n${failures.map((line) => `  - ${line}`).join('\n')}` : '\nEvery first sign-in went as it should.');
process.exit(failures.length ? 1 : 0);
