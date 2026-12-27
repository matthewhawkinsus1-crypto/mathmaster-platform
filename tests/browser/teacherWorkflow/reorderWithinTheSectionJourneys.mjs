// THE QUESTION ARROWS STAY INSIDE THEIR SECTION.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/reorderWithinTheSectionJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// Edit Questions, no student work yet. The down arrow on a section's last question
// moved the card past the next section's first question; Save put it back and said
// nothing. Here: the arrow is off at the section's edge, and a move inside a
// section is what Save stores.
//
// Exit code 1 on any finding.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { editorPreflightAssignment } from '../../platform/helpers/editorPreflightFixtures.mjs';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const PAGE = `${process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188'}/tests/browser/teacherWorkflow/index.html`;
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
const LESSON = editorPreflightAssignment();
for (const [label, width, height] of [['laptop', 1366, 900], ['phone', 390, 844]]) {
  const context = await newSchoolContext(browser, { viewport: { width, height } });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${label}: page error ${error.message}`));
  await page.goto(`${PAGE}?reset=1`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.getByText('IN SESSION NOW').first().waitFor({ timeout: 90000 });
  const open = async (name) => {
    const item = page.locator('nav, aside').getByRole('button', { name }).first();
    if (!(await item.isVisible())) await page.getByRole('button', { name: /menu/i }).first().click();
    await item.click();
  };
  // A whole lesson, in the place of the harness's thin library copy.
  await page.evaluate((lesson) => {
    const store = window.__mmHarnessStore;
    store.importDoc('assignments/a-library', { ...lesson, ...store.exportDoc('assignments/a-library'), id: 'a-library', sections: lesson.sections });
  }, LESSON);
  await page.goto(PAGE, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.getByText('IN SESSION NOW').first().waitFor({ timeout: 90000 });
  await open(/Assignments/);
  await page.locator('[data-assignment-group]').filter({ hasText: 'Library copies' }).locator('summary, button').first().click();
  await page.getByRole('button', { name: /^More actions for Quadratics/ }).click();
  await page.getByRole('menuitem', { name: /Edit Questions/ }).click();
  await page.locator('[data-question-card="1"]').waitFor({ timeout: 60000 });
  const stored = () => page.evaluate(() => window.__mmHarnessStore.get('assignments/a-library').sections.map((section) => section.questions.map((question) => question.questionId)));
  const before = await stored();
  const firsts = []; const lasts = [];
  before.reduce((at, ids) => { firsts.push(at + 1); lasts.push(at + ids.length); return at + ids.length; }, 0);
  check(before.length > 2, `${label}: the lesson has sections`, JSON.stringify(before.map((ids) => ids.length)));
  const off = (sign) => page.locator('[data-question-card]').evaluateAll((cards, wanted) => cards.filter((card) => [...card.querySelectorAll('button')].find((button) => button.innerText === wanted).disabled).map((card) => card.dataset.questionCard).join(), sign);
  check(await off('↑') === firsts.join(), `${label}: up is off on each section's first question, and only there`, `${await off('↑')} for ${firsts}`);
  check(await off('↓') === lasts.join(), `${label}: down is off on each section's last question, and only there`, `${await off('↓')} for ${lasts}`);
  const down = (card) => page.locator(`[data-question-card="${card}"]`).getByRole('button', { name: '↓', exact: true });
  await down(lasts[0]).evaluate((node) => node.scrollIntoView({ block: 'center' }));
  await shot(page, `reorder-${label}`);
  await down(firsts[1]).click();
  await page.getByRole('button', { name: 'Save Assignment Questions', exact: true }).click();
  await page.locator('[data-question-card="1"]').waitFor({ state: 'detached', timeout: 60000 }).catch(() => {});
  const [one, two, ...rest] = before[1];
  const wanted = JSON.stringify(before.map((ids, index) => (index === 1 ? [two, one, ...rest] : ids)));
  check(JSON.stringify(await stored()) === wanted, `${label}: a move inside a section is what Save stores`, JSON.stringify((await stored())[1]));
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nThe arrows stay inside their section.');
