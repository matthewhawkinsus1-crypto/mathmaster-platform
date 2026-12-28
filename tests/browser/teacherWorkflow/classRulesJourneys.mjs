// RULES A CLASS CHOOSES (teacher settings, step 3), SWITCHED ON.
//
//   npx vite --config tests/browser/teacherWorkflow/classRules.vite.config.mjs --host 127.0.0.1 --port 5298 --strictPort &
//   TEACHER_HARNESS_ORIGIN=http://127.0.0.1:5298 node tests/browser/teacherWorkflow/classRulesJourneys.mjs
//
//   (PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs; SHOTS=<dir> keeps the pictures.)
//
// On a laptop in light and a phone in dark: a teacher chooses, for one class,
// unlimited tries on Classwork and Practice, a weekly Path that is half for how
// well, and a retest for everyone below 75 worth up to 85. A new Test's review
// is filled with the retest and says so, and the usual values put it back. On a
// lesson given with that, a student who missed Practice three times reads that
// tries are unlimited and answers again; on a lesson with today's rules the
// question is closed. Exit code 1 on any finding.
import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5298';
const SHOTS = process.env.SHOTS || '';
const SLOW = 300_000;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const TEST_CYCLE = readFileSync(path.join(repo, 'teacher-import-jsons/algebra2-polynomials-radicals-honors/6_Unit_Test_Polynomials_Radicals_Honors.json'));
const SCENARIO = 'd7=1&p3StartMin=20&p3EndMin=30&questions=real&server=1';
const STUDENT = '910007';
const CLASS = 'c-alg2-p3';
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
    // The teacher's choices.
    await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1&${SCENARIO}`, { waitUntil: 'domcontentloaded', timeout: 180_000 });
    await page.getByText(/IN SESSION NOW/i).first().waitFor({ state: 'attached', timeout: 90_000 });
    await page.locator('nav, aside').getByRole('button', { name: /Assignments$/ }).first().click();
    const summary = page.locator('summary', { hasText: 'Create and Assign' }).first();
    await summary.waitFor();
    if (!(await summary.evaluate((node) => node.parentElement.open))) await summary.click();
    await page.locator('[data-starting-values="creator"]').getByRole('button', { name: 'Change how new lessons start' }).click();
    const dialog = page.getByRole('dialog', { name: 'How new lessons start' });
    const row = (id) => dialog.locator(`[data-setting="${id}"]`);
    await row('recoveryOffered').waitFor();
    await dialog.getByLabel('These are for').selectOption(CLASS);
    await row('classworkPracticeTries').locator('select').selectOption('unlimited');
    await row('recoveryExitTicketMost').locator('input').fill('80');
    await row('weeklyPathFinishing').locator('input').fill('40');
    await dialog.getByRole('button', { name: 'Save', exact: true }).click();
    check(/Choose .*50/.test(await row('weeklyPathFinishing').innerText()) && !(await get(`classTeachingSettings/${CLASS}`)), say('less than half for finishing is refused'), await row('weeklyPathFinishing').innerText());
    await row('weeklyPathFinishing').locator('input').fill('50');
    await row('retestBelow').locator('input').fill('75');
    await row('retestMost').locator('input').fill('85');
    await row('recoveryOffered').scrollIntoViewIfNeeded();
    await shot('settings');
    await axe('the page', '.nls-page');
    await dialog.getByRole('button', { name: 'Save', exact: true }).click();
    await dialog.getByText(/^Saved for /).waitFor();
    const chosen = (await get(`classTeachingSettings/${CLASS}`)).values;
    check(JSON.stringify(Object.entries(chosen).sort()) === JSON.stringify(Object.entries({ classworkPracticeTries: 'unlimited', recoveryExitTicketMost: 80, weeklyPathFinishing: 50, retestBelow: 75, retestMost: 85 }).sort()), say('and they are saved for the class'), JSON.stringify(chosen));
    await page.keyboard.press('Escape');

    // A new Test.
    const review = page.locator('[aria-label="Lesson pre-flight review"]');
    await page.locator('input[type="file"][accept="application/json,.json"]').setInputFiles({ name: 'Unit_Test.json', mimeType: 'application/json', buffer: TEST_CYCLE });
    await review.waitFor({ timeout: SLOW });
    await page.getByText('Assignment read').waitFor({ timeout: SLOW });
    const notices = page.getByRole('button', { name: 'Dismiss notification' });
    while (await notices.count()) { await notices.first().click(); await page.waitForTimeout(400); }
    if (device.phone) await review.getByRole('navigation', { name: 'Review steps' }).getByRole('button', { name: /Classes/ }).click({ timeout: SLOW });
    const name = (await get(`classes/${CLASS}`)).name;
    await review.locator('fieldset', { hasText: 'Assign to MathMaster classes' }).locator('label').filter({ hasText: name }).first().click({ timeout: SLOW });
    const filled = review.locator('[data-starting-values="review"]');
    await filled.getByText('A retest is allowed below: 75 percent').waitFor({ timeout: SLOW });
    check(/The most a retest can earn: 85 percent/.test(await filled.innerText()), say('a new Test is filled with the class’s retest, and says so'), await filled.innerText());
    await filled.scrollIntoViewIfNeeded();
    await shot('new-test');
    await axe('the review', '[data-starting-values="review"]');
    await filled.getByRole('button', { name: 'Use MathMaster’s usual values' }).click({ timeout: SLOW });
    await filled.getByText('This lesson has MathMaster’s usual dates and minutes.').waitFor({ timeout: SLOW });
    check(!/75 percent/.test(await filled.innerText()), say('the usual values put it back'));

    // The lessons as the server gave them (lessonRulesStore.mjs), Practice missed three times on both.
    await page.evaluate(({ classId, rules, studentId }) => {
      const store = window.__mmHarnessStore;
      const day = (days) => new Date(Date.now() + days * 86_400_000).toISOString();
      store.update('assignments/a-today', { releaseAt: day(-5), dueAt: day(2), lateDueAt: day(4), lessonRules: { byClassId: { [classId]: { version: 1, givenAt: day(-5), rules } } } });
      const missed = (status) => ({ status, attemptCount: 3, totalAttempts: 3, lastAttemptAt: day(-1) });
      const grade = store.get(`grades/${studentId}`);
      store.set(`grades/${studentId}`, { ...grade, gradesByAssignment: { ...grade.gradesByAssignment, 'a-today': Object.fromEntries(Array.from({ length: 12 }, (_, index) => [index, missed('attempted')])) } });
    }, { classId: CLASS, studentId: STUDENT, rules: { recoveryOffered: true, recoveryWarmupMost: 85, recoveryExitTicketMost: 80, classworkPracticeTries: 'unlimited' } });
    const open = async (what) => {
      await page.goto(`${ORIGIN}/assignments/a-today/${what}?${SCENARIO}&as=student&studentId=${STUDENT}`, { timeout: 180_000 });
      await page.locator('.mathmaster-assignment-unified-nav').first().waitFor({ timeout: 90_000 });
      await page.waitForFunction(() => /your task/i.test(document.body.innerText), null, { timeout: 60_000 });
      await page.waitForTimeout(1500);
      return page.locator('body').innerText();
    };
    check(/unlimited tries/i.test(await open('practice/2')), say('a student who missed it three times reads that tries are unlimited'));
    await page.locator('math-field').first().click();
    await page.keyboard.type('(2,3)', { delay: 40 });
    await shot('fourth-try');
    await page.getByRole('button', { name: /^Submit/ }).first().click();
    await page.waitForFunction(({ at }) => Object.values(window.__mmHarnessStore.get(at).gradesByAssignment['a-today']).some((record) => record.status === 'correct'), { at: `grades/${STUDENT}` }, { timeout: 40_000 }).catch(() => {});
    const right = Object.values((await get(`grades/${STUDENT}`)).gradesByAssignment['a-today']).find((record) => record.status === 'correct');
    check(right?.attemptCount === 4, say('and the fourth try is marked, and right'), JSON.stringify(right));
    await shot('marked');

    // Today's rules on the same lesson: three tries, used up.
    await page.evaluate(() => window.__mmHarnessStore.update('assignments/a-today', { lessonRules: null }));
    check(!/unlimited tries/i.test(await open('practice/1')), say('with today’s rules it does not say so'));
    check(await page.getByRole('button', { name: /^Submit/ }).count() === 0 || !(await page.getByRole('button', { name: /^Submit/ }).first().isEnabled()), say('and a question missed three times takes no more'));
  } catch (error) {
    await shot('stopped');
    check(false, say('the walk finished'), error.message);
  }
  await context.close();
}
await browser.close();
console.log(findings.length ? `${findings.length} finding(s)` : 'A class’s rules reach the lesson, the Test and the student.');
process.exit(findings.length ? 1 : 0);
