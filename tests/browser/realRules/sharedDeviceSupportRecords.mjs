// ONE CHROMEBOOK, ONE STUDENT AFTER ANOTHER, UNDER THE REAL firestore.rules:
// EACH STUDENT'S SUPPORT RECORDS ARE THEIR OWN.
//
//   npm run test:shared-device-supports-browser:emulator
//
// The real app in a real browser (realRulesSchool.mjs). A student signs in with
// their PIN, opens the class's lesson and signs out; the next signs in on the same
// page, with no reload, and opens the same lesson. The profiles are from before
// versioning, so no revision id tells the two apart. What the server holds
// afterwards is read with the Admin SDK.
//
//   1  both have supports: each has the same opening records, each their own
//   2  the first has none: the second's are recorded all the same
//   3  the first signs in once more and opens it again: nothing is recorded twice
//
// Exit code 1 on any finding.
import { PIN, newSchoolPage, openRealRulesSchool } from './realRulesSchool.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');

const FIRST = '910001';
const SECOND = '910003';
const LESSON = 'a-today';
const EARLIER_PROFILE = { inclusionStatus: false, accommodations: ['high-contrast', 'graph-paper'], modifications: [], translationLanguage: null };
const EXPECTED = ['graph-paper available', 'high-contrast provided'];

const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures.push(label);
};

const school = await openRealRulesSchool({ pinStudents: [FIRST, SECOND] });
const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
const browser = await chromium.launch(launch);

const records = async (studentId) => (await school.db.collection(`grades/${studentId}/supportEvidence`).get()).docs
  .map((entry) => entry.data()).filter((entry) => entry.assignmentId === LESSON).map((entry) => `${entry.supportId} ${entry.eventType}`).sort();
/** The records, once there are as many as expected or eight seconds have gone. */
const recordsSoon = async (studentId) => {
  let last = [];
  for (const end = Date.now() + 8000; Date.now() < end;) {
    last = await records(studentId);
    if (last.length >= EXPECTED.length) break;
    await new Promise((resolve) => { setTimeout(resolve, 250); });
  }
  return last;
};
const same = (actual, expected) => JSON.stringify(actual) === JSON.stringify(expected);

try {
  const during = async (name, firstProfile, run) => {
    console.log(`\n== ${name}`);
    const fixture = await school.seed();
    await school.db.doc(`grades/${FIRST}`).update({ profile: firstProfile });
    await school.db.doc(`grades/${SECOND}`).update({ profile: EARLIER_PROFILE });
    const title = fixture[`assignments/${LESSON}`].title;
    const { context, page } = await newSchoolPage(browser);
    const signIn = async (studentId) => {
      await page.getByPlaceholder('e.g. S1042').first().fill(studentId, { timeout: 180_000 });
      await page.getByLabel('PIN', { exact: true }).fill(PIN);
      await page.locator('.mm-login__submit').first().click();
      await page.getByText('Log Out').first().waitFor({ timeout: 120_000 });
    };
    const openLesson = async () => {
      const next = page.locator('section[aria-labelledby="what-now-heading"]').filter({ hasText: title });
      await next.getByRole('button', { name: /^(Continue|Resume|Start)/ }).first().click({ timeout: 60_000 });
      await page.locator('.mathmaster-question-stage').first().waitFor({ timeout: 60_000 });
    };
    const signOut = async () => {
      await page.goBack();
      await page.getByRole('button', { name: /^Log Out$/i }).first().click({ timeout: 60_000 });
      await page.getByPlaceholder('e.g. S1042').first().waitFor({ timeout: 60_000 });
    };
    try {
      await page.goto(`${school.origin}/`, { timeout: 180_000 });
      await page.evaluate(() => { window.__samePage = true; });
      await run({ signIn, openLesson, signOut });
      check(await page.evaluate(() => window.__samePage === true), `${name}: the page was never loaded again`);
      check(page.realRules.pageErrors.length === 0, `${name}: no error on the page`, page.realRules.pageErrors.slice(0, 3).join(' | '));
    } catch (error) {
      if (process.env.REAL_RULES_SHOTS) await page.screenshot({ path: `${process.env.REAL_RULES_SHOTS}/shared-device.png` });
      check(false, `${name}: ran to its end`, String(error?.message || error).slice(0, 400));
    } finally { await context.close(); }
  };

  await during('1 and 3. both students have supports', EARLIER_PROFILE, async ({ signIn, openLesson, signOut }) => {
    await signIn(FIRST); await openLesson();
    const first = await recordsSoon(FIRST);
    check(same(first, EXPECTED), 'the first student\'s opening is recorded', JSON.stringify(first));
    await signOut();
    await signIn(SECOND); await openLesson();
    const second = await recordsSoon(SECOND);
    check(same(second, EXPECTED), 'the second student\'s opening is recorded', JSON.stringify(second));
    await signOut();
    await signIn(FIRST); await openLesson();
    await new Promise((resolve) => { setTimeout(resolve, 3000); });
    const again = await records(FIRST);
    check(same(again, EXPECTED), 'opened once more by the first student, nothing is recorded twice', JSON.stringify(again));
  });

  await during('2. the first student has no supports', { ...EARLIER_PROFILE, accommodations: [] }, async ({ signIn, openLesson, signOut }) => {
    await signIn(FIRST); await openLesson();
    await new Promise((resolve) => { setTimeout(resolve, 3000); });
    check(same(await records(FIRST), []), 'the first student has nothing recorded');
    await signOut();
    await signIn(SECOND); await openLesson();
    const second = await recordsSoon(SECOND);
    check(same(second, EXPECTED), 'the second student\'s opening is recorded', JSON.stringify(second));
  });
} catch (error) {
  check(false, 'the journey ran to its end', String(error?.stack || error));
} finally {
  await browser.close();
  await school.close();
}

console.log(failures.length ? `\n${failures.length} finding(s):\n${failures.map((line) => `  - ${line}`).join('\n')}` : '\nEach student on a shared Chromebook has their own support records.');
process.exit(failures.length ? 1 : 0);
