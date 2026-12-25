// My Math Path, "Your Weekly Math Path": the page never recommends a skill and
// then refuses it.
//
//   - "Do this next" is a session whose skill has published practice
//   - a session whose skill has none yet says so, in the Path map's own words,
//     and offers no Start and no "Recommended for you"
//   - every Start on the page opens a session, never the refusal
//   - with no practice published at all, no card claims to be next
//   - when the check of what is published fails, the page says that, on every
//     tab, never that the practice is missing
//
// On a laptop and a phone, in the real App. HOW TO RUN: as liveTileMath.mjs,
// with TEACHER_HARNESS_ORIGIN on the teacherWorkflow server.
// SCREENSHOTS=<folder> writes pictures.
import { CURATED_STUDENT_LABELS } from '../../../functions/shared/pathSkillLabels.mjs';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const PREPARED = 'Practice for this skill is being prepared. Your teacher can see when it is ready.';
const REFUSED = 'does not have enough published course practice';
// The skill the made-up school's week starts with.
const THIN = { code: 'A2.8A', label: 'Choosing the right model' };
const findings = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail ? ` — ${detail}` : ''}`);
  if (!ok) findings.push(label);
};
const coverageWithout = (...missing) => ({
  courseId: 'algebra2',
  skills: Object.fromEntries(Object.keys(CURATED_STUDENT_LABELS).filter((code) => !missing.includes(code)).map((code) => [code, { studentReady: true }])),
});

const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH, args: ['--no-sandbox'] } : { args: ['--no-sandbox'] });
for (const [name, options] of [['laptop', { viewport: { width: 1366, height: 1000 } }], ['phone', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }]]) {
  const context = await newSchoolContext(browser, { ...options, deviceScaleFactor: 2 });
  await context.route('**/*', (route) => (/^https?:\/\/(localhost|127\.0\.0\.1)[:/]/.test(route.request().url()) || !/^https?:/.test(route.request().url()) ? route.continue() : route.abort()));
  const page = await context.newPage();
  const openPath = async (coverage, more = '') => {
    await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1&as=student&studentId=910002${more}`, { timeout: 180_000 });
    await page.getByText('Log Out').first().waitFor({ timeout: 180_000 });
    if (coverage) {
      // Home reads the index once a session, so the app is opened again on it.
      await page.evaluate((index) => window.__mmHarnessStore.set('pathCoverage/algebra2', index), coverage);
      await page.waitForTimeout(500);
      await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?as=student&studentId=910002`, { timeout: 180_000 });
      await page.getByText('Log Out').first().waitFor({ timeout: 180_000 });
    }
    await page.waitForTimeout(800);
    await page.getByText('My Math Path', { exact: true }).first().evaluate((node) => node.click());
    await page.getByText('Your Weekly Math Path').first().waitFor({ timeout: 60_000 });
    await page.getByText('Weekly session 1 of 4').first().waitFor({ timeout: 60_000 });
    await page.waitForTimeout(1500);
  };
  const cards = () => page.evaluate(() => [...document.querySelectorAll('li')].filter((card) => /Weekly session \d of \d/.test(card.textContent) && !card.querySelector('li li')).map((card) => ({
    text: card.innerText, next: /Do this next/i.test(card.innerText), start: [...card.querySelectorAll('button')].filter((button) => /^(Start|Resume) session/.test(button.textContent)).length,
  })));

  // One thin skill among ready ones.
  await openPath(coverageWithout(THIN.code));
  const week = await cards();
  const thin = week.find((card) => card.text.includes(THIN.label));
  check(week.length === 4 && Boolean(thin), `${name}: the week has the thin skill in it`, String(week.length));
  check(thin?.text.includes(PREPARED), `${name}: its card says the practice is being prepared`);
  check(thin?.start === 0 && !/Recommended for you/.test(thin?.text || ''), `${name}: its card offers no Start and is not "Recommended for you"`);
  check(week.filter((card) => card.next).length === 1 && !thin?.next, `${name}: "Do this next" is one session that can be started`);
  check(week.filter((card) => card.start === 1).length === 3, `${name}: the other three can be started`);
  if (process.env.SCREENSHOTS) {
    await page.getByText('Weekly session 1 of 4').first().evaluate((node) => window.scrollTo(0, node.getBoundingClientRect().top + window.scrollY - 330));
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${process.env.SCREENSHOTS}/weekly-${name}.png` });
  }
  await page.locator('li').filter({ hasText: /Do this next/i }).getByRole('button', { name: /^Start session/ }).first().evaluate((button) => button.click());
  await page.waitForTimeout(1500);
  check(!(await page.locator('body').innerText()).includes(REFUSED), `${name}: starting it is not refused`);
  check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `${name}: nothing runs off the side`);

  // No practice published at all: the made-up school as it comes.
  await openPath(null);
  const none = await cards();
  check(none.length === 4 && none.every((card) => card.text.includes(PREPARED) && card.start === 0 && !card.next), `${name}: with no practice published, no card claims to be next or offers a Start`);

  // The check itself fails.
  const NOT_CHECKED = 'We could not check which practice is ready. Open this page again.';
  const said = () => page.locator('body').innerText();
  await openPath(null, '&pathCoverageFails=1');
  const unchecked = await cards();
  check(unchecked.length === 4 && unchecked.every((card) => card.text.includes(NOT_CHECKED) && card.start === 0 && !card.next), `${name}: when the check fails every weekly card says so and offers no Start`);
  check(!/being prepared|Coming soon/i.test(await said()), `${name}: and nothing on the page says the practice is missing`);
  if (process.env.SCREENSHOTS) {
    await page.getByText('Weekly session 1 of 4').first().evaluate((node) => window.scrollTo(0, node.getBoundingClientRect().top + window.scrollY - 330));
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${process.env.SCREENSHOTS}/unchecked-${name}.png` });
  }
  await page.getByRole('button', { name: 'CCMR', exact: true }).or(page.getByRole('tab', { name: 'CCMR', exact: true })).first().evaluate((node) => node.click());
  await page.waitForTimeout(1000);
  check((await said()).includes(NOT_CHECKED) && !/None of the skills you are ready for/.test(await said()), `${name}: the CCMR tab says so too, not that no skill matches`);
  await context.close();
}
await browser.close();
if (findings.length) { console.log(`\n${findings.length} finding(s)`); process.exit(1); }
console.log('\nThe weekly Path recommends only what it can start.');
