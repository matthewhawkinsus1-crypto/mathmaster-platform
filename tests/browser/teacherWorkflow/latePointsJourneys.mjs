// POINTS OFF FOR LATE DAYS (teacher settings, step 4), SWITCHED ON.
//
//   npx vite --config tests/browser/teacherWorkflow/latePoints.vite.config.mjs --host 127.0.0.1 --port 5295 --strictPort &
//   TEACHER_HARNESS_ORIGIN=http://127.0.0.1:5295 node tests/browser/teacherWorkflow/latePointsJourneys.mjs
//
//   (PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs; SHOTS=<dir> keeps the pictures.)
//
// On a laptop in light and a phone in dark: a teacher chooses 10 points a
// school day and a lowest of 50 for one class. On a lesson given with that,
// two school days late, a student reads the rule before the work, answers
// right, and reads "2 days late: 80% credit"; the record holds it, and the
// lesson's grade page says the rule. A lesson with today's rules says nothing.
// The answers are marked by the harness's stand-in for the server, which runs
// the server's own marking. Exit code 1 on any finding.
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5295';
const SHOTS = process.env.SHOTS || '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const SCENARIO = 'd7=1&p3StartMin=20&p3EndMin=30&questions=real&server=1';
const STUDENT = '910007';
const RULE = 'Each school day late, an answer keeps 10% less of the credit it earned. It always keeps at least 50% of that credit.';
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
    await page.locator('nav, aside').getByRole('button', { name: /Assignments$/ }).first().click();
    const summary = page.locator('summary', { hasText: 'Create and Assign' }).first();
    await summary.waitFor();
    if (!(await summary.evaluate((node) => node.parentElement.open))) await summary.click();
    await page.locator('[data-starting-values="creator"]').getByRole('button', { name: 'Change how new lessons start' }).click();
    const dialog = page.getByRole('dialog', { name: 'How new lessons start' });
    const row = (id) => dialog.locator(`[data-setting="${id}"]`);
    await row('latePointsEachDay').waitFor();
    await dialog.getByLabel('These are for').selectOption('c-alg2-p3');
    check(/This can change grades on new lessons/.test(await row('latePointsEachDay').innerText()), say('the setting says it can change grades'));
    await row('latePointsEachDay').locator('input').fill('10');
    await row('lateLowestCredit').locator('input').fill('50');
    await row('latePointsEachDay').scrollIntoViewIfNeeded();
    await shot('settings');
    await axe('the page', '.nls-page');
    await dialog.getByRole('button', { name: 'Save', exact: true }).click();
    await dialog.getByText(/^Saved for /).waitFor();
    const chosen = (await get('classTeachingSettings/c-alg2-p3')).values;
    check(JSON.stringify(chosen) === JSON.stringify({ latePointsEachDay: 10, lateLowestCredit: 50 }), say('and is saved for the class'), JSON.stringify(chosen));

    // The lesson as the server gave it (lessonRulesStore.mjs), due at the end of Monday; the harness's day is a Wednesday.
    await page.evaluate((rules) => {
      const day = (days, hour, minute) => { const at = new Date(Date.now()); at.setDate(at.getDate() + days); at.setHours(hour, minute, 0, 0); return at.toISOString(); };
      const given = { version: 1, givenAt: day(-5, 9, 0), rules };
      window.__mmHarnessStore.update('assignments/a-today', { releaseAt: day(-5, 9, 0), dueAt: day(-2, 23, 59), lateDueAt: day(2, 23, 59), lessonRules: { byClassId: { 'c-alg2-p3': given } } });
    }, { lateDaysCounted: 'school', latePassDoes: 'reopen', latePassHours: 24, latePassSections: 'both', ...chosen });

    // The student: the rule first.
    await page.goto(`${ORIGIN}/assignments/a-today/practice/2?${SCENARIO}&as=student&studentId=${STUDENT}`, { timeout: 180_000 });
    await page.locator('.mathmaster-assignment-unified-nav').first().waitFor({ timeout: 90_000 });
    if (device.phone) {
      await page.locator('.mathmaster-assignment-status-chip').click();
      const panel = page.locator('#mathmaster-assignment-status-panel');
      await panel.getByText(RULE).waitFor().catch(() => {});
      check((await panel.innerText()).includes(RULE), say('the rule is in the status panel, before the work'), await panel.innerText());
      await shot('rule');
      await axe('the status panel', '#mathmaster-assignment-status-panel');
      await page.locator('.mathmaster-assignment-status-chip').click();
    } else {
      const strip = page.locator('[data-assignment-notice="lateRule"]');
      await strip.waitFor();
      check((await strip.innerText()).includes(RULE), say('the rule is above the work'), await strip.innerText());
      await shot('rule');
      await axe('the rule', '[data-assignment-notice="lateRule"]');
    }
    // Where do y = x + 1 and y = 3 meet?
    check(await page.locator('[data-late-points]').count() === 0, say('an unanswered question says nothing about points'));
    await page.locator('math-field').first().click();
    await page.keyboard.type('(2,3)', { delay: 40 });
    await page.getByRole('button', { name: /^Submit/ }).first().click();
    const late = page.locator('[data-late-points]').first();
    await late.waitFor({ timeout: 40_000 }).catch(() => {});
    check(await late.count() && /^2 days late: 80% credit\.$/.test((await late.innerText()).trim()), say('after it is marked, the question says what being late cost'), await late.count() ? await late.innerText() : '(nothing)');
    await late.scrollIntoViewIfNeeded().catch(() => {});
    await shot('marked');
    const tracker = (await get(`grades/${STUDENT}`)).gradesByAssignment?.['a-today'] || {};
    const marked = Object.values(tracker).find((record) => record?.latePoints);
    check(marked?.status === 'correct' && ['days', 'keeps', 'floor'].map((key) => marked.latePoints[key]).join() === '2,80,0', say('and the record holds it'), JSON.stringify(tracker));

    // The lesson's grade page, with the student's family.
    await page.goto(`${ORIGIN}/assignments/a-today/results?${SCENARIO}&as=student&studentId=${STUDENT}`, { timeout: 180_000 });
    const rules = page.locator('[data-lesson-rules]');
    await rules.waitFor({ timeout: 40_000 }).catch(() => {});
    check(await rules.count() && (await rules.innerText()).includes(RULE) && /when this lesson was given on/.test(await rules.innerText()), say('the grade page says the rule and when the lesson was given'), await rules.count() ? await rules.innerText() : page.url());
    if (await rules.count()) { await rules.scrollIntoViewIfNeeded(); await axe('the rules on the grade page', '[data-lesson-rules]'); }
    await shot('grade-page');

    // A lesson with today's rules.
    await page.goto(`${ORIGIN}/assignments/a-yesterday/classwork/1?${SCENARIO}&as=student&studentId=${STUDENT}`, { timeout: 180_000 });
    await page.locator('.mathmaster-assignment-unified-nav').first().waitFor({ timeout: 90_000 });
    await page.waitForTimeout(1500);
    check(!/late, an answer keeps/.test(await page.locator('body').innerText()), say('a lesson with today’s rules says nothing'));
  } catch (error) {
    await shot('stopped');
    check(false, say('the walk finished'), error.message);
  }
  await context.close();
}
await browser.close();
console.log(findings.length ? `${findings.length} finding(s)` : 'Late points read right before the work, after it, and on the grade page.');
process.exit(findings.length ? 1 : 0);
