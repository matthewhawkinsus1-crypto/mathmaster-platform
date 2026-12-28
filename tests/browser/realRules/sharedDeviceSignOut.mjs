// WHAT A SHARED DEVICE KEEPS AFTER A SIGN-OUT, IN A REAL BROWSER.
//
//   npm run test:shared-device-sign-out-browser:emulator
//
// The real app, its own sign-in screen, the real firestore.rules
// (realRulesSchool.mjs). A student is practising a closed lesson, with an answer
// marked, a scratch page drawn and an answer typed and not sent, when their session ends by something other
// than Log Out on this page:
//
//   tab      they log out in their other tab
//   expired  their visit's time runs out
//   replaced the next student is signed in over them, with no sign-in screen between
//
// The next student is signed in on the same page, with no reload: they start at their
// own Home, and that lesson's practice is untouched and its scratch page empty for
// them, on the screen and on the server. Then the first student comes back: their
// practice and their scratch page are there.
//
// SHARED_DEVICE_ONLY=tab|expired|replaced runs one. Exit code 1 on any finding.
import { PIN, newSchoolPage, openRealRulesSchool, probe } from './realRulesSchool.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');

const FIRST = '910001';
const SECOND = '910003';
const LESSON = 'a-lastweek';
const PAD = '[aria-label="Full-screen scratchpad"]';
const LEASE = 'mathmaster.classroomStudentSessionExpiresAt';

const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures.push(label);
};

const school = await openRealRulesSchool({ pinStudents: [FIRST, SECOND] });
const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
const browser = await chromium.launch(launch);

/** The practice the server holds for a student on the lesson: { questionIndex: 'status/attempts' }. */
const practiceOnServer = async (studentId) => {
  const stored = (await school.db.doc(`studentWorkspaceDrafts/${studentId}__${LESSON}`).get()).data();
  return Object.fromEntries(Object.entries(stored?.practice || {}).map(([index, row]) => [index, `${row?.status}/${row?.totalAttempts}`]));
};

const during = async (how) => {
  const name = { tab: 'logged out in another tab', expired: 'the visit ran out', replaced: 'the next student signed in over them' }[how];
  console.log(`\n== ${name}`);
  await school.seed();
  const { context, page } = await newSchoolPage(browser);
  const shot = async (when) => { if (process.env.REAL_RULES_SHOTS) await page.screenshot({ path: `${process.env.REAL_RULES_SHOTS}/${how}-${when}.png` }); };
  const home = page.locator('section[aria-labelledby="what-now-heading"]').first();
  const stage = page.locator('.mathmaster-question-stage').first();
  const signedIn = async () => {
    await page.getByText('Log Out').first().or(stage).first().waitFor({ timeout: 120_000 });
    await page.waitForTimeout(2500);
  };
  const signIn = async (studentId) => {
    await page.getByPlaceholder('e.g. S1042').first().fill(studentId, { timeout: 180_000 });
    await page.getByLabel('PIN', { exact: true }).fill(PIN);
    await page.locator('.mm-login__remember input').check();
    await page.locator('.mm-login__submit').first().click();
    await signedIn();
  };
  const openPractice = async () => {
    await page.getByRole('link', { name: /^Grades$/ }).first().click({ timeout: 60_000 });
    await page.waitForTimeout(800);
    await page.getByRole('button', { name: /^(Try it again — no credit|Practice)$/ }).first().click({ timeout: 60_000 });
    await stage.locator('math-field').first().waitFor({ timeout: 60_000 });
    await page.waitForTimeout(3000);
  };
  /** The first question, as the question list states it ("… question 1: not started"). */
  const firstQuestion = () => page.evaluate(() => {
    document.querySelector('.mathmaster-assignment-unified-nav.is-collapsed .mathmaster-focus-view-button')?.click();
    return new Promise((resolve) => { setTimeout(() => resolve([...document.querySelectorAll('.mathmaster-question-number')]
      .map((button) => button.getAttribute('aria-label') || '').find((label) => label.startsWith('Warm-Up question 1:')) || ''), 400); });
  });
  const canvas = page.locator(`${PAD} canvas`).first();
  const ink = () => canvas.evaluate((node) => {
    const { data } = node.getContext('2d').getImageData(0, 0, node.width, node.height);
    let dark = 0;
    for (let at = 0; at < data.length; at += 4) if (data[at + 3] > 40 && data[at] + data[at + 1] + data[at + 2] < 380) dark += 1;
    return dark;
  });
  const goTo = async (section) => {
    await firstQuestion(); // opens the question list, which has the sections above it
    await page.getByRole('button', { name: new RegExp(`^${section}`) }).first().click();
    await stage.locator('math-field').first().waitFor({ timeout: 30_000 });
    await page.waitForTimeout(1500);
  };
  const typed = () => stage.locator('math-field').first().evaluate((field) => field.value);
  /** Open the scratch page, draw on it if asked, close it; how much ink was on it. */
  const scratch = async ({ draw = false } = {}) => {
    await page.getByRole('button', { name: /scratchpad/i }).filter({ visible: true }).first().click();
    await canvas.waitFor({ timeout: 20_000 });
    await page.waitForTimeout(700);
    if (draw) {
      const box = await canvas.boundingBox();
      const at = (x, y) => [box.x + box.width * x, box.y + box.height * y];
      await page.mouse.move(...at(0.2, 0.3));
      await page.mouse.down();
      await page.mouse.move(...at(0.7, 0.5), { steps: 12 });
      await page.mouse.move(...at(0.3, 0.7), { steps: 12 });
      await page.mouse.up();
    }
    const dots = await ink();
    await page.locator(PAD).getByRole('button', { name: /^(Save & )?Close$/ }).last().click();
    await page.locator(PAD).waitFor({ state: 'detached' });
    return dots;
  };
  try {
    await page.goto(`${school.origin}/`, { timeout: 180_000 });
    await signIn(FIRST);
    // Loaded once more before a second tab opens: beside the tab that typed the sign-in,
    // it is refused its account in this harness (storedCopyJourney.mjs, "two tabs").
    await page.reload();
    await page.getByText('Log Out').first().waitFor({ timeout: 120_000 });
    await page.evaluate(() => { window.__samePage = true; });
    await openPractice();
    const blank = await scratch();
    // Drawn before the answer is sent: a question answered correctly is locked, its scratch page read-only.
    const drawn = await scratch({ draw: true });
    await stage.locator('math-field').first().click();
    await page.keyboard.type('5');
    await page.getByRole('button', { name: /^Submit/ }).first().click();
    await page.waitForTimeout(3500);
    check(/: correct/.test(await firstQuestion()) && drawn > blank + 100, 'the first student has practised, and drawn', `${await firstQuestion()}; ${drawn - blank} dots of ink`);
    const theirs = await practiceOnServer(FIRST);
    check(/^correct/.test(theirs[0] || ''), 'their practice is saved as theirs', JSON.stringify(theirs));

    await goTo('Classwork');
    await stage.locator('math-field').first().click();
    await page.keyboard.type('37');
    await page.waitForTimeout(500);
    const unsent = await typed();
    check(/37/.test(unsent), 'and an answer is typed and not sent in Classwork', unsent);

    if (how === 'expired') await page.evaluate((key) => window.localStorage.setItem(key, String(Date.now() - 60_000)), LEASE);
    if (how === 'replaced') {
      await probe(page, 'signInOver', { studentId: SECOND, passcode: PIN });
      await page.waitForTimeout(2500);
      await signedIn();
    } else {
      const other = await context.newPage();
      await other.goto(`${school.origin}/`, { timeout: 180_000 });
      if (how === 'tab') await other.getByRole('button', { name: /Log Out/i }).first().click({ timeout: 120_000 });
      await other.locator('.mm-login__submit').first().waitFor({ timeout: 120_000 });
      await other.close();
      await page.bringToFront();
      await page.getByPlaceholder('e.g. S1042').first().waitFor({ timeout: 60_000 });
      check(await probe(page, 'signedInAs') === null, 'the session has ended on this page');
      await signIn(SECOND);
    }
    check(/910003/.test(JSON.stringify(await probe(page, 'signedInAs'))), 'the next student is signed in on this page');
    await shot('second');
    check(await home.isVisible() && !await stage.isVisible(), 'the next student starts at their own Home', await page.evaluate(() => window.location.pathname));
    check(await page.evaluate(() => window.location.pathname) === '/', 'and the address is Home\'s');
    if (await stage.isVisible()) await page.waitForTimeout(3000); else await openPractice();
    check(/^Warm-Up question 1: (?!correct)/.test(await firstQuestion()), 'that practice is not started for them', await firstQuestion());
    await goTo('Classwork');
    check(!/37/.test(await typed()), 'nor is the typed answer there', await typed());
    await goTo('Warm-Up');
    const seen = await scratch();
    check(seen <= blank + 20, 'the scratch page is empty', `${seen - blank} dots of ink`);
    await page.waitForTimeout(4000);
    const saved = await practiceOnServer(SECOND);
    check(!Object.values(saved).some((row) => !/^unattempted\//.test(row)), 'no practice is saved as theirs that they did not do', JSON.stringify(saved));

    await page.goBack();
    await page.waitForTimeout(600);
    await page.getByRole('button', { name: /^Log Out$/i }).first().click({ timeout: 60_000 });
    await signIn(FIRST);
    check(await home.isVisible(), 'the first student comes back to their own Home');
    await openPractice();
    check(/: correct/.test(await firstQuestion()), 'their practice is there', await firstQuestion());
    const again = await scratch();
    check(again > blank + (drawn - blank) / 2, 'and so is their scratch page', `${again - blank} dots of ink`);
    await goTo('Classwork');
    check(await typed() === unsent, 'and the answer they had typed and not sent', await typed());
    check(await page.evaluate(() => window.__samePage === true), 'the page was never loaded again');
    check(page.realRules.pageErrors.length === 0, 'no error on the page', page.realRules.pageErrors.slice(0, 3).join(' | '));
  } catch (error) {
    await shot('stopped');
    check(false, `${name}: ran to its end`, String(error?.message || error).slice(0, 500));
  } finally { await context.close(); }
};

try {
  const only = process.env.SHARED_DEVICE_ONLY;
  for (const how of ['tab', 'expired', 'replaced']) if (!only || only === how) await during(how);
} catch (error) {
  check(false, 'the journey ran to its end', String(error?.stack || error));
} finally {
  await browser.close();
  await school.close();
}

console.log(failures.length ? `\n${failures.length} finding(s):\n${failures.map((line) => `  - ${line}`).join('\n')}` : '\nNothing of one student was there for the next, and all of it was there for them.');
process.exit(failures.length ? 1 : 0);
