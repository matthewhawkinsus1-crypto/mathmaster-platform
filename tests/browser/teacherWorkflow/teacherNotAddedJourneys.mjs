// A TEACHER WHOSE EMAIL IS NOT ADDED YET IS NOT TAKEN FOR A STUDENT.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/teacherNotAddedJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// A new teacher pressed "I'm a teacher", then Google, and was asked for a
// student ID and a class code, and told to have a teacher add them "in
// Access", which is no screen's name; a teacher cannot add one either. The
// account here is one the server knows nothing of (a fake; nothing reaches a
// project). On a laptop and a phone:
//
//   - the teacher is told what to do and is asked for no student ID;
//   - a student sees the form that connects their account, as before;
//   - either can switch to the other, and the teacher can go back to sign in.
//
// Exit code 1 on any finding.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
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

for (const device of [{ name: 'laptop', width: 1366, height: 768 }, { name: 'phone', width: 390, height: 844 }]) {
  for (const who of ['teacher', 'student']) {
    const where = `${device.name}, ${who}`;
    const context = await newSchoolContext(browser, { viewport: { width: device.width, height: device.height } });
    const page = await context.newPage();
    page.on('pageerror', (error) => failures.push(`${where}: page error ${error.message}`));
    // An account with no role, and a server that has never heard of it and takes a second to say so.
    await page.route('**/teacherWorkflow/fakeAuth.js*', async (route) => {
      const response = await route.fetch();
      await route.fulfill({ response, body: (await response.text()).replace(/role: ["']teacher["'],/, '') });
    });
    await page.route('**/teacherWorkflow/fakeFunctions.js*', async (route) => {
      const response = await route.fetch();
      await route.fulfill({ response, body: (await response.text()).replace('export const httpsCallable = ', "export const httpsCallable = (f, name, ...rest) => (name === 'resolveSignedInRole' ? async () => { await new Promise((done) => setTimeout(done, 1200)); return { data: { role: null, needsLink: true, email: 'new.person@school.example' } }; } : realCallable(f, name, ...rest));\nconst realCallable = ") });
    });
    await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1&signedOut=1`, { waitUntil: 'domcontentloaded', timeout: 180000 });
    const as = (role) => page.getByRole('button', { name: `I'm a ${role}`, exact: true });
    await as(who).click({ timeout: 60000 });
    await page.getByRole('button', { name: 'Continue with Google' }).click();
    // The sign-in screen is taken down while the account is looked up: what was pressed on it has to outlive it.
    check(await page.locator('.mm-login__card').waitFor({ state: 'detached', timeout: 5000 }).then(() => true, () => false), `${where}: the sign-in screen gives way while the account is looked up`);
    await page.getByText('new.person@school.example').waitFor({ timeout: 30000 });
    const card = page.locator('.mm-login__card');
    const idBox = card.getByLabel('Student ID', { exact: true });
    const words = await card.innerText();
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `not-added-${device.name}-${who}.png`) });
    if (who === 'teacher') {
      check(await idBox.count() === 0, `${where}: no student ID is asked for`);
      check(/teacher access/.test(words) && /MathMaster administrator/.test(words), `${where}: the page says who can add the email`);
      check(await card.getByRole('button', { name: 'Back to sign in' }).count() === 1, `${where}: there is a way back`);
    } else {
      check(await idBox.count() === 1 && await card.getByRole('button', { name: 'Connect my account' }).count() === 1, `${where}: the form that connects an account is there`);
    }
    check(!/in Access\b/.test(words), `${where}: no page called Access is named`);
    const other = who === 'teacher' ? 'student' : 'teacher';
    check(await as(other).count() === 1, `${where}: can say "I'm a ${other}" instead`);
    if (await as(other).count()) {
      await as(other).click();
      check((await idBox.count() === 1) === (other === 'student'), `${where}: and gets the page for a ${other}`);
      await as(who).click();
    }
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    check(overflow <= 0, `${where}: nothing runs off the side`, `${overflow}px`);
    await card.getByRole('button', { name: who === 'teacher' ? 'Back to sign in' : 'Sign in as someone else' }).click({ timeout: 3000 }).catch(() => {});
    check(await page.getByRole('heading', { name: 'Welcome back' }).waitFor({ timeout: 10000 }).then(() => true, () => false), `${where}: back at sign in`);
    await context.close();
  }
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nA teacher whose email is not added yet is told what to do.');
