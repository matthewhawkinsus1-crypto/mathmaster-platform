// A LATE ANSWER TO AN EARLIER SIGN-IN CHANGES NOTHING, IN A REAL BROWSER.
//
//   npm run test:late-sign-in-answer-browser:emulator
//
// The real app, its own sign-in screen, real tokens (realRulesSchool.mjs). The
// answer to a teacher's sign-in is held until they are gone, then let through:
//
//   1  a student has signed in on this page: they stay in
//   2  the same, and the question fails instead: they stay in
//   3  nobody has signed in: the sign-in screen stays
//
// Exit code 1 on any finding.
import { PIN, newSchoolPage, openRealRulesSchool, probe } from './realRulesSchool.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');

const STUDENT = '910001';
const PASSWORD = 'made-up-password';

const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures.push(label);
};

const school = await openRealRulesSchool({ pinStudents: [STUDENT] });
const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
const browser = await chromium.launch(launch);

try {
  const fixture = await school.seed();
  const teacher = String(fixture['classes/c-alg2-p3'].teacherOfRecord);
  await school.db.doc(`teacherDirectory/${teacher}`).set({ email: teacher, active: true, accessLevel: 'teacher' }, { merge: true });
  const { uid: teacherUid } = await school.adminAuth.createUser({ email: teacher, emailVerified: true, password: PASSWORD });

  const during = async (name, { studentComes, fails }) => {
    console.log(`\n== ${name}`);
    const { context, page } = await newSchoolPage(browser);
    const words = async (where) => (await where.locator('body').innerText()).replace(/\s+/g, ' ');
    const shot = async (when) => { if (process.env.REAL_RULES_SHOTS) await page.screenshot({ path: `${process.env.REAL_RULES_SHOTS}/late-${name.slice(0, 1)}-${when}.png` }); };
    try {
      let held = null;
      await page.route(/\/resolveSignedInRole$/, (route) => {
        if (held || route.request().method() !== 'POST') return route.fallback();
        held = route;
        return undefined;
      });
      await page.goto(`${school.origin}/`, { timeout: 180_000 });
      await page.locator('.mm-login__roles button', { hasText: 'Teacher' }).click({ timeout: 180_000 });
      const passwordWay = page.getByPlaceholder('you@school.org');
      if (!await passwordWay.isVisible()) await page.locator('.mm-login__link').first().click();
      await passwordWay.fill(teacher);
      await page.locator('input[type="password"]').first().fill(PASSWORD);
      await page.locator('.mm-login__remember input').check();
      await page.locator('.mm-login__submit').first().click();
      for (const end = Date.now() + 30_000; !held && Date.now() < end;) await page.waitForTimeout(100);
      check(Boolean(held), 'the teacher waits on this page');

      const other = await context.newPage();
      await other.goto(`${school.origin}/`, { timeout: 180_000 });
      await other.getByRole('button', { name: /Log Out/i }).first().click({ timeout: 120_000 });
      await other.locator('.mm-login__submit, .mm-login__google').first().waitFor({ timeout: 60_000 });
      await other.close();
      await page.bringToFront();
      await page.locator('.mm-login__roles button', { hasText: 'Student' }).click({ timeout: 60_000 });
      check(await probe(page, 'signedInAs') === null, 'logged out in the other tab, they are out here too');

      if (studentComes) {
        await page.getByPlaceholder('e.g. S1042').first().fill(STUDENT);
        await page.getByLabel('PIN', { exact: true }).fill(PIN);
        await page.locator('.mm-login__submit').first().click();
        await page.locator('section[aria-labelledby="what-now-heading"]').first().waitFor({ timeout: 120_000 });
      }
      const before = await probe(page, 'signedInAs');
      check(before !== teacherUid && Boolean(before) === studentComes, studentComes ? 'the student is in' : 'nobody is in');
      await shot('before');

      if (fails) await held.abort(); else await held.fallback();
      await page.waitForTimeout(6000);
      await shot('after');
      const after = await probe(page, 'signedInAs');
      check(after === before, 'the sign-in is as it was', after === before ? '' : `now ${after === teacherUid ? 'the teacher' : after || 'nobody'}`);
      if (studentComes) check(await page.locator('section[aria-labelledby="what-now-heading"]').first().isVisible(), 'the student\'s Home is still there', (await words(page)).slice(0, 160));
      else check(await page.getByPlaceholder('e.g. S1042').first().isVisible(), 'the sign-in screen is still there', (await words(page)).slice(0, 160));
      check(page.realRules.pageErrors.length === 0, 'no error on the page', page.realRules.pageErrors.slice(0, 3).join(' | '));
    } catch (error) {
      await shot('stopped');
      check(false, `${name}: ran to its end`, String(error?.message || error).slice(0, 400));
    } finally { await context.close(); }
  };

  await during('1. a student is in when the answer comes', { studentComes: true, fails: false });
  await during('2. a student is in when the question fails', { studentComes: true, fails: true });
  await during('3. nobody is in when the answer comes', { studentComes: false, fails: false });
} catch (error) {
  check(false, 'the journey ran to its end', String(error?.stack || error));
} finally {
  await browser.close();
  await school.close();
}

console.log(failures.length ? `\n${failures.length} finding(s):\n${failures.map((line) => `  - ${line}`).join('\n')}` : '\nA late answer to an earlier sign-in changed nothing.');
process.exit(failures.length ? 1 : 0);
