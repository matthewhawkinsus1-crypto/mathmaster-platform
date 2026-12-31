// A SKILL THE CLASS HAS NOT REACHED IS "EXTRA PRACTICE", NOT "REVIEW".
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/notReachedIsNotReviewJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// My Math Path called a skill "Review" on the week's card and at the head of
// the practice itself, though the class had not come to it yet. Here, for a new
// Grade 8 student: both say "Extra practice", and a current skill keeps its name.
//
// Exit code 1 on any finding.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const PAGE = `${process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188'}/tests/browser/teacherWorkflow/notReachedIsNotReview.html`;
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
const shot = (page, name) => (SHOTS ? page.screenshot({ path: path.join(SHOTS, `${name}.png`) }) : null);

for (const [label, width, height] of [['laptop', 1366, 900], ['phone', 390, 844]]) {
  const context = await newSchoolContext(browser, { viewport: { width, height } });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${label}: page error ${error.message}`));
  await page.goto(PAGE, { waitUntil: 'domcontentloaded', timeout: 180000 });
  const cards = page.locator('li').filter({ hasText: /Weekly session \d of \d/ });
  await cards.first().waitFor({ timeout: 40000 }).catch(async (error) => { console.log((await page.locator('body').innerText()).slice(0, 900)); throw error; });
  await page.waitForTimeout(800);
  const names = await cards.evaluateAll((all) => all.map((card) => card.innerText.split('\n')[0]));
  check(names.includes('Current learning'), `${label}: the class's own skills keep their name`, names.join(', '));
  check(names.includes('Extra practice') && !names.includes('Review'), `${label}: a skill the class has not reached is Extra practice on the week`, names.join(', '));
  const card = cards.filter({ hasText: 'Extra practice with a skill from your course.' }).first();
  await card.evaluate((node) => window.scrollTo(0, node.getBoundingClientRect().top + window.scrollY - 120));
  await shot(page, `week-${label}`);
  await card.getByRole('button', { name: /^Start session/ }).click();
  const head = page.getByText(/WEEKLY PATH ·/).first();
  await head.waitFor({ timeout: 60000 });
  check(/WEEKLY PATH · Extra practice ·/.test(await head.innerText()), `${label}: and at the head of the practice`, await head.innerText());
  check(await page.getByText('What is', { exact: false }).count() > 0 && await page.getByText('This question could not be displayed').count() === 0, `${label}: over a question that opens`);
  await shot(page, `practice-${label}`);
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nOnly what the class has covered is called Review.');
