// A WARM-UP AND AN EXIT TICKET THAT CLOSED UNANSWERED (polish walk row 232).
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/closedUnansweredJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN=<origin> if not http://127.0.0.1:5188;
//    SCREENSHOT_DIR=<dir> to keep the pictures.)
//
// Period 3 is minutes from its bell, so today's Warm-Up and exit ticket are
// both closed. 910007 answered neither; 910003 answered the Warm-Up. For
// 910007 the overview (on a phone, the section tabs) counts nothing as done and
// never says "All submitted", and neither question speaks of a saved response. For 910003 the Warm-Up is
// complete, as before. Then 910007 has missed the Warm-Up once: its
// closed question speaks of the saved work. Exit code 1 on any finding.

import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const SHOTS = process.env.SCREENSHOT_DIR || '';
const SCENARIO = 'd7=1&p3StartMin=40&p3EndMin=3&questions=real';
const launchOptions = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launchOptions);
const findings = [];
let checks = 0;
const expect = (condition, detail) => { checks += 1; if (!condition) findings.push(detail); };
const squash = (value) => String(value || '').replace(/\s+/g, ' ').trim();

for (const viewport of [{ width: 1366, height: 768 }, { width: 390, height: 844 }]) {
  const at = `${viewport.width}:`;
  const context = await newSchoolContext(browser, { viewport, deviceScaleFactor: 2 });
  const page = await context.newPage();
  page.on('pageerror', (error) => findings.push(`${at} page error: ${error.message}`));
  await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1&${SCENARIO}`, { timeout: 180_000 });
  await page.getByText(/IN SESSION NOW/i).first().waitFor({ state: 'attached', timeout: 90_000 });
  const shot = async (name) => { if (SHOTS) await page.screenshot({ path: `${SHOTS}/${name}-${viewport.width}.png` }); };

  // The Overview is a laptop's; a phone has the section tabs, behind "Show progress".
  const phone = viewport.width < 600;
  const home = phone ? '.mathmaster-section-tab' : '.mathmaster-question-navigation section[aria-label$="questions"]';
  const show = async () => {
    if (await page.locator(home).first().isVisible().catch(() => false)) return;
    await (phone ? page.getByRole('button', { name: 'Show progress' }) : page.locator('.mathmaster-overview-button')).first().click();
    await page.locator(home).first().waitFor({ timeout: 20_000 });
    await page.waitForTimeout(500);
  };
  const section = (name) => page.locator(home).filter({ hasText: name }).first();
  const open = async (studentId) => {
    await page.goto(`${ORIGIN}/assignments/a-today/classwork/1?${SCENARIO}&as=student&studentId=${studentId}`, { timeout: 180_000 });
    await page.locator('.mathmaster-assignment-unified-nav').first().waitFor({ timeout: 90_000 });
    await page.waitForTimeout(1500);
    await show();
  };

  await open('910007');
  await shot('sections');
  for (const [name, file, closed] of [
    [/^Warm-Up/i, 'warmup', /^The Warm-Up is closed for this class\./],
    [/^Exit ticket/i, 'exit-ticket', /^(Time is up for|Your teacher closed) this exit ticket\./],
  ]) {
    await show();
    const counted = squash(`${await section(name).innerText()} ${await section(name).getAttribute('title') || ''}`);
    expect(!/all submitted|1 of 1 done|1\/1/i.test(counted), `${at} ${file}: counted as done: ${counted}`);
    if (!phone) expect(/0 of 1 done/i.test(counted) && /not started/i.test(counted), `${at} ${file}: ${counted}`);
    await (phone ? section(name) : section(name).getByRole('button', { name: /question 1/i }).first()).click();
    const strip = page.locator('.mathmaster-question-attempt-strip').first();
    await strip.waitFor({ timeout: 60_000 });
    await page.waitForTimeout(800);
    const reason = squash(await strip.innerText());
    expect(closed.test(reason), `${at} ${file}: the reason is not first: ${reason}`);
    expect(!/saved (response|work) is available/i.test(squash(await page.locator('body').innerText())), `${at} ${file}: a saved response is claimed`);
    await shot(file);
  }

  await open('910003');
  const answered = squash(await section(/Warm-Up/i).innerText());
  expect(/✓|complete/i.test(answered), `${at} an answered Warm-Up is no longer complete: ${answered}`);
  // A student who answered, and missed, is still told that their work is there, never that no answer can be turned in.
  await page.evaluate(() => {
    const store = window.__mmHarnessStore;
    const record = store.get('grades/910007');
    const missed = { status: 'attempted', attemptCount: 1, totalAttempts: 1, partialCredit: 0, timeSpent: 40 };
    store.set('grades/910007', { ...record, gradesByAssignment: { ...record.gradesByAssignment, 'a-today': { ...record.gradesByAssignment?.['a-today'], 0: missed } } });
  });
  await open('910007');
  await (phone ? section(/Warm-Up/i) : section(/Warm-Up/i).getByRole('button', { name: /question 1/i }).first()).click();
  await page.locator('.mathmaster-question-attempt-strip').first().waitFor({ timeout: 60_000 });
  await page.waitForTimeout(800);
  const told = squash(await page.locator('body').innerText());
  expect(/Your saved work is available for review/i.test(told), `${at} an answered Warm-Up does not speak of the saved work`);
  expect(!/No answer can be turned in now/i.test(told), `${at} an answered Warm-Up says that no answer can be turned in`);
  await shot('warmup-answered');
  await context.close();
}
await browser.close();
console.log(JSON.stringify({ checks, findings }, null, 2));
if (findings.length) process.exitCode = 1;
