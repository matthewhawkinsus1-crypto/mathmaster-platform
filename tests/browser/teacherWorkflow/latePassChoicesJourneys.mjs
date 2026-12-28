// WHAT A CLASS'S LATE PASS DOES (teacher settings, step 5), SWITCHED ON.
//
//   npx vite --config tests/browser/teacherWorkflow/latePassChoices.vite.config.mjs --host 127.0.0.1 --port 5296 --strictPort &
//   TEACHER_HARNESS_ORIGIN=http://127.0.0.1:5296 node tests/browser/teacherWorkflow/latePassChoicesJourneys.mjs
//
//   (PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs; SHOTS=<dir> keeps the pictures.)
//
// On a laptop in light and a phone in dark: a teacher lets passes do both,
// for 48 hours, on Practice only. A student with one pass then finds, in My
// Rewards, late work that is still open and loses points, and reads what the
// pass gives and until when before using it. The pass itself is decided and
// tested in tests/platform/latePassChoices.test.mjs; the harness answers in
// the server's words. Exit code 1 on any finding.
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5296';
const SHOTS = process.env.SHOTS || '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const SCENARIO = 'd7=1&p3StartMin=20&p3EndMin=30&questions=real&server=1';
const STUDENT = '910007';
const findings = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail && !ok ? `: ${detail}` : ''}`);
  if (!ok) findings.push(label);
};
const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launch.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launch);

for (const device of [{ name: 'laptop', width: 1366, height: 768 }, { name: 'phone', width: 390, height: 844, phone: true }]) {
  const context = await newSchoolContext(browser, { viewport: { width: device.width, height: device.height }, colorScheme: device.phone ? 'dark' : 'light', isMobile: Boolean(device.phone), hasTouch: Boolean(device.phone), deviceScaleFactor: SHOTS ? 2 : 1 });
  const page = await context.newPage();
  page.setDefaultTimeout(60_000);
  const say = (label) => `${device.name}: ${label}`;
  page.on('pageerror', (error) => check(false, say('no page error'), error.message));
  const shot = async (name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${device.name}-${name}.png`) }); };
  const get = (at) => page.evaluate((where) => window.__mmHarnessStore.get(where), at);
  const axe = async (where, selector) => {
    if (!await page.evaluate(() => Boolean(window.axe))) await page.addScriptTag({ path: createRequire(import.meta.url).resolve('axe-core/axe.min.js') });
    const found = await page.evaluate((at) => window.axe.run(at, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }).then((report) => report.violations.map((rule) => `${rule.id}: ${rule.nodes.map((node) => node.failureSummary).join('; ')}`)), selector);
    check(!found.length, say(`${where}: axe finds nothing`), found.join(', '));
    check(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), say(`${where}: no sideways scroll`));
  };
  try {
    // The teacher's choice.
    await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1&${SCENARIO}`, { waitUntil: 'domcontentloaded', timeout: 180_000 });
    await page.getByText(/IN SESSION NOW/i).first().waitFor({ state: 'attached', timeout: 90_000 });
    await page.locator('nav, aside').getByRole('button', { name: /Classes$/ }).first().click();
    await page.getByRole('button', { name: /^Algebra II — Period 3/ }).first().click();
    const card = page.locator('[data-qa="late-pass-choices"]');
    await card.waitFor({ timeout: 90_000 });
    await card.scrollIntoViewIfNeeded();
    check(!/24 hours/.test(await page.locator('[data-qa="late-pass-class-settings"]').innerText()), say('the card above names no fixed hours'));
    check(/Never a Warm-Up, an exit ticket or a Test\./.test(await card.innerText()), say('the choice says what a pass never opens'));
    await card.getByLabel('What a Late Pass does').selectOption('both');
    await card.getByLabel('How long it lasts').selectOption('48');
    await card.getByLabel('Sections it is for').selectOption('practice');
    await shot('choices');
    await axe('the choices', '[data-qa="late-pass-choices"]');
    await card.getByRole('button', { name: 'Save', exact: true }).click();
    await card.getByText(/^Saved\./).waitFor();
    const { does, hours, opens } = await get('latePassClassPolicies/c-alg2-p3');
    check(does === 'both' && hours === 48 && opens === 'practice', say('and is saved for the class'), JSON.stringify([does, hours, opens]));

    // A lesson two days late and open for two more, given with 10 points off a day; one pass.
    await page.evaluate((student) => {
      const day = (days, hour, minute) => { const at = new Date(Date.now()); at.setDate(at.getDate() + days); at.setHours(hour, minute, 0, 0); return at.toISOString(); };
      const rules = { latePointsEachDay: 10, lateLowestCredit: 50, lateDaysCounted: 'school', latePassDoes: 'reopen', latePassHours: 24, latePassSections: 'both' };
      const store = window.__mmHarnessStore;
      store.update('assignments/a-today', { releaseAt: day(-5, 9, 0), dueAt: day(-2, 23, 59), lateDueAt: day(2, 23, 59), lessonRules: { byClassId: { 'c-alg2-p3': { version: 1, givenAt: day(-5, 9, 0), rules } } } });
      store.set('rewardGrants/lp-walk', { grantId: 'lp-walk', rewardCode: 'latePass', category: 'pass', studentId: student, classId: 'c-alg2-p3', status: 'available', awardedAt: day(-6, 9, 0), expiresAt: day(20, 9, 0), source: { type: 'program', id: 'walk' }, history: [] });
    }, STUDENT);
    const title = (await get('assignments/a-today')).title;

    // The student, in My Rewards.
    await page.goto(`${ORIGIN}/rewards?${SCENARIO}&as=student&studentId=${STUDENT}`, { timeout: 180_000 });
    await page.getByRole('button', { name: /Use a Late Pass/ }).first().click({ timeout: 90_000 });
    const dialog = page.getByRole('dialog');
    await dialog.getByText('Work you can use it on').waitFor();
    check(!/24 hours/.test(await dialog.innerText()), say('the dialog names no fixed hours'), await dialog.innerText());
    await dialog.getByRole('radio', { name: new RegExp(title.replace(/[^\w ]/g, '.')) }).check();
    await dialog.getByRole('button', { name: 'Next' }).click();
    await dialog.getByRole('heading', { name: /^Full credit on .* until / }).waitFor();
    check(/Full credit on Practice: the late work you did, and what you do by /.test(await dialog.innerText()), say('what the pass gives is said before it is used'), await dialog.innerText());
    await shot('confirm');
    await axe('the confirm step', '[role="dialog"]');
    check((await get('rewardGrants/lp-walk')).status === 'available', say('nothing is spent by asking'));
    await dialog.getByRole('button', { name: 'Use my Late Pass' }).click();
    await dialog.getByText(/and it counts as on time\./).waitFor();
    check((await get('rewardGrants/lp-walk')).status === 'redeemed', say('and it is used once the student says so'));
    await shot('used');
  } catch (error) {
    await shot('stopped');
    check(false, say('the walk finished'), error.message);
  }
  await context.close();
}
await browser.close();
console.log(findings.length ? `${findings.length} finding(s)` : 'The class chooses what a Late Pass does, and the student reads it before using one.');
process.exit(findings.length ? 1 : 0);
