// A CLASS MADE IN THE APP TODAY, AND ITS STUDENTS' FIRST SIGN-INS, WITH THE SWITCHES AS SHIPPED.
//
//   npm run test:new-class-browser:emulator
//
// Release R2 takes a student's district from their class, so a class or a roster row made without one would lock
// its students out. Nothing below is seeded: the administrator makes the classes, the students and the class codes
// on the app's own screens (realRulesSchool.mjs: the real app, the real callables, the repository's firestore.rules),
// and the students sign in on the app's own sign-in screen.
//
//   1. the administrator makes two classes and three students
//   2. the teacher of both makes a class code for each
//   3. two students sign in for the first time with their ID, the code and a new PIN
//   4. the third links an account the platform has never seen, by ID and code. The Google window itself needs
//      Google, so the account signs in by email; from there on the app and the callable are the same
//   5. the administrator sets the second class to "No teacher yet" and takes a student out of the first: both
//      students sign in again
//   6. a second district's record becomes active: both are refused, in words that say what to do, and the student
//      whose class has a teacher still signs in
//
// Exit code 1 on any finding. REAL_RULES_SHOTS=<dir> saves a screenshot of a journey that stops.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { ROOT_ADMIN_EMAIL } from '../../support/standInAdministrator.mjs';
import { TEACHER_EMAIL } from '../teacherWorkflow/fixture.js';
import { DISTRICT_FIELD } from '../../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../../functions/shared/districtProfile.mjs';
import { newSchoolPage, openRealRulesSchool, repo } from './realRulesSchool.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const HERE = resolveDistrictProfile().id;
const PASSWORD = 'harness-only';
const PIN = '4826';
const TAUGHT = 'Journey class one';
const UNTAUGHT = 'Journey class two';
const [PIN_STUDENT, LINK_STUDENT, UNTAUGHT_STUDENT] = ['770001', '770002', '770003'];
const LINK_EMAIL = 'journey.student@harness.example';
const SHOTS = process.env.REAL_RULES_SHOTS || '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${ok || !detail ? '' : ` — ${detail}`}`);
  if (!ok) failures.push(label);
};
const school = await openRealRulesSchool();
const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
const browser = await chromium.launch(launch);
const signedIn = (page) => page.getByRole('button', { name: /^Log Out$/i }).first().waitFor({ timeout: 120_000 });
const withPage = async (name, run) => {
  const { context, page } = await newSchoolPage(browser);
  try { return await run(page); } catch (error) {
    if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true }).catch(() => {});
    throw new Error(`${name}: ${error.message}\nrefusals: ${page.realRules.refusals.slice(0, 4).join(' | ')}\non screen: ${(await page.locator('body').innerText().catch(() => '')).slice(0, 700)}`);
  } finally { await context.close(); }
};
const byEmail = async (page, email) => {
  await page.goto(`${school.origin}/`, { timeout: 180_000 });
  await page.getByRole('button', { name: "I'm a teacher" }).click({ timeout: 180_000 });
  await page.getByRole('button', { name: 'Use email and password instead' }).click();
  await page.getByPlaceholder('you@school.org').fill(email);
  await page.locator('input[name="password"]').fill(PASSWORD);
  await page.locator('.mm-login__submit').first().click();
};
const byPin = async (page, studentId, code = null) => {
  await page.goto(`${school.origin}/`, { timeout: 180_000 });
  await page.getByPlaceholder('e.g. S1042').first().fill(studentId, { timeout: 180_000 });
  await page.getByLabel('PIN', { exact: true }).fill(PIN);
  await page.locator('.mm-login__submit').first().click();
  if (code) {
    await page.locator('input[name="classCode"]').first().fill(code);
    for (const box of await page.locator('.mm-login__pin').all()) await box.fill(PIN);
    await page.locator('.mm-login__submit').first().click();
  }
};
const labelOf = async (uid) => (await school.adminAuth.getUser(uid)).customClaims?.[DISTRICT_FIELD];
const row = async (studentId) => (await school.db.doc(`grades/${studentId}`).get()).data();
const classNamed = async (name) => (await school.db.collection('classes').where('name', '==', name).get()).docs[0];

try {
  await school.seed();
  await school.db.doc(`teacherDirectory/${TEACHER_EMAIL}`).set({ email: TEACHER_EMAIL, active: true });
  await school.adminAuth.createUser({ uid: 'journey-admin', email: ROOT_ADMIN_EMAIL, emailVerified: true, password: PASSWORD });
  await school.adminAuth.createUser({ uid: 'journey-teacher', email: TEACHER_EMAIL, emailVerified: true, password: PASSWORD });
  await school.adminAuth.createUser({ uid: 'journey-google', email: LINK_EMAIL, emailVerified: true, password: PASSWORD });

  const openAdministration = async (page) => {
    await byEmail(page, ROOT_ADMIN_EMAIL);
    await signedIn(page);
    await page.getByRole('button', { name: /^Administration/ }).first().click();
  };
  const field = (page, name) => page.locator('label', { hasText: new RegExp(`^${name}`) });
  const saveClass = async (page, name) => {
    await page.getByRole('button', { name: /^(Create class|Save changes)$/ }).first().click();
    await page.getByText(`${name} saved.`).first().waitFor({ timeout: 60_000 });
  };
  await withPage('1-administrator', async (page) => {
    await openAdministration(page);
    for (const name of [TAUGHT, UNTAUGHT]) {
      await field(page, 'CLASS NAME').locator('input').fill(name);
      await field(page, 'PERIOD').locator('select').selectOption({ index: 2 });
      await field(page, 'TEACHER OF RECORD').locator('select').selectOption(TEACHER_EMAIL);
      await saveClass(page, name);
      const made = (await classNamed(name)).data();
      check(made[DISTRICT_FIELD] === HERE, `"${name}", made on the screen, carries the district`, JSON.stringify(made));
    }
    await page.getByRole('tab', { name: /Accounts/ }).first().click();
    for (const [studentId, className] of [[PIN_STUDENT, TAUGHT], [LINK_STUDENT, TAUGHT], [UNTAUGHT_STUDENT, UNTAUGHT]]) {
      const form = page.locator('form', { hasText: 'District/SIS Student ID' });
      await field(form, 'District/SIS').locator('input').fill(studentId);
      await field(form, 'First name').locator('input').fill('Journey');
      await field(form, 'Last name').locator('input').fill('Student');
      await field(form, 'Class').locator('select').selectOption((await classNamed(className)).id);
      await form.locator('button[type="submit"]').click();
      await page.getByRole('status').filter({ hasText: studentId }).first().waitFor({ timeout: 60_000 });
      // The form empties only after the lists behind it are read again: what is typed before that is lost.
      await form.locator('input[pattern="[0-9]{1,20}"]:placeholder-shown').waitFor({ timeout: 60_000 });
      check((await row(studentId))?.[DISTRICT_FIELD] === HERE, `student ${studentId}'s roster row, made on the screen, carries the district`);
    }
  });

  const codes = await withPage('2-teacher', async (page) => {
    await byEmail(page, TEACHER_EMAIL);
    await signedIn(page);
    await page.goto(`${school.origin}/teacher/access`);
    const made = {};
    for (const name of [TAUGHT, UNTAUGHT]) {
      const card = page.locator('section', { hasText: 'Class join codes' }).locator('div', { hasText: name }).filter({ has: page.getByRole('button', { name: /Create code/ }) }).last();
      await card.getByRole('button', { name: 'Create code' }).click({ timeout: 60_000 });
      const said = page.getByRole('status').filter({ hasText: `${name} join code is now` }).first();
      await said.waitFor({ timeout: 60_000 });
      made[name] = (await said.innerText()).match(/is now ([A-Z0-9]+)\./)[1];
      const stored = (await school.db.collection('classJoinCodes').where('classId', '==', (await classNamed(name)).id).get()).docs;
      check(stored.length === 1 && stored[0].data()[DISTRICT_FIELD] === HERE, `the code for "${name}" carries the district`);
    }
    return made;
  });

  for (const [studentId, name] of [[PIN_STUDENT, TAUGHT], [UNTAUGHT_STUDENT, UNTAUGHT]]) {
    await withPage(`3-first-${studentId}`, async (page) => { await byPin(page, studentId, codes[name]); await signedIn(page); });
    check(await labelOf(`student:${studentId}`) === HERE, `student ${studentId}'s first sign-in, with the code and a new PIN, is in the district`);
  }
  await withPage('4-link', async (page) => {
    await byEmail(page, LINK_EMAIL);
    await page.getByText('Your account is not added yet').first().waitFor({ timeout: 60_000 });
    await page.getByRole('button', { name: "I'm a student" }).click();
    await page.getByPlaceholder('e.g. K7M4QP').first().fill(codes[TAUGHT], { timeout: 60_000 });
    await page.getByPlaceholder('e.g. S1042').first().fill(LINK_STUDENT);
    await page.getByRole('button', { name: 'Connect my account' }).click();
    await signedIn(page);
  });
  check(await labelOf('journey-google') === HERE, 'the linked account is in the district');

  await withPage('5-administrator', async (page) => {
    await openAdministration(page);
    const card = (name) => page.locator('div', { hasText: name }).filter({ has: page.getByRole('button', { name: 'Edit', exact: true }) }).last();
    await card(UNTAUGHT).getByRole('button', { name: 'Edit', exact: true }).click();
    await field(page, 'TEACHER OF RECORD').locator('select').selectOption('');
    await saveClass(page, UNTAUGHT);
    await card(TAUGHT).getByRole('button', { name: 'Manage roster' }).click();
    const student = page.locator(`[data-student-row="${PIN_STUDENT}"]`).first();
    await student.getByRole('button', { name: 'Remove from class' }).click();
    await page.getByText(`was removed from ${TAUGHT}`).first().waitFor({ timeout: 60_000 });
  });
  check(!(await classNamed(UNTAUGHT)).data().teacherOfRecord && !(await row(UNTAUGHT_STUDENT)).assignedTeacherEmail, 'the second class and its student name no teacher');
  check(!(await row(PIN_STUDENT)).classId, 'the first student is in no class');
  for (const studentId of [PIN_STUDENT, UNTAUGHT_STUDENT]) {
    await withPage(`5-again-${studentId}`, async (page) => { await byPin(page, studentId); await signedIn(page); });
    check(true, `student ${studentId} signs in again`);
  }

  await school.db.doc('districts/district-b').set({ id: 'district-b', status: 'active' });
  createRequire(path.join(repo, 'functions/package.json'))('./lib/districtRecords.js').clearDistrictRecordCache();
  for (const [studentId, words] of [[PIN_STUDENT, /This student is not in a class/], [UNTAUGHT_STUDENT, /names no teacher/]]) {
    await withPage(`6-refused-${studentId}`, async (page) => { await byPin(page, studentId); await page.getByText(words).first().waitFor({ timeout: 60_000 }); });
    check(true, `a second district active: student ${studentId} is refused, and the screen says why`);
  }
  await withPage('6-linked', async (page) => { await byEmail(page, LINK_EMAIL); await signedIn(page); });
  check(true, 'a second district active: the student whose class has a teacher signs in');
} catch (error) {
  check(false, 'the journey ran to its end', String(error?.stack || error));
} finally {
  await browser.close();
  await school.close();
}
console.log(failures.length ? `\n${failures.length} finding(s)` : '\nA class made in the app today, and its students, sign in.');
process.exit(failures.length ? 1 : 0);
