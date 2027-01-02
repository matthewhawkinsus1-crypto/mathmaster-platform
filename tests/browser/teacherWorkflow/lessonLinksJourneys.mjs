// THE WEB LINKS THAT CAME WITH A LESSON, ANSWERED IN PRE-FLIGHT (LESSON_LINK_CHECK).
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/lessonLinksJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// A teacher brings in a lesson with two web addresses in it, on a laptop and a
// phone. The Check step lists both, as words, and the lesson cannot be saved.
// Each is answered by keyboard: after an answer the focus is on the first
// button left in the panel, and after the last one on a line that says so.
// From both, Tab goes on from there.
//
// Exit code 1 on any finding.
import { mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import('../guardedBrowser.mjs');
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

const lesson = JSON.parse(readFileSync(new URL('../../../teacher-import-jsons/algebra2-honors-module1/L1_Day1_Interval_Domain_Range.json', import.meta.url), 'utf8'));
const POSTED = 'https://extra-help.example.com/lines';
const ASKED = 'https://www.example.org/hint';
lesson.classroomIntegration = { ...(lesson.classroomIntegration || { enabled: true }), additionalLinks: [{ title: 'Extra help', url: POSTED }] };
lesson.sections.find(({ role }) => role === 'classwork').questions[0].prompt += ` See ${ASKED} first.`;

for (const [label, width, height, colorScheme] of [['laptop', 1366, 900, 'light'], ['phone', 390, 844, 'dark']]) {
  const context = await newSchoolContext(browser, { viewport: { width, height }, colorScheme });
  const page = await context.newPage();
  page.on('pageerror', (error) => check(false, `${label}: page error`, error.message));
  await page.goto(`${PAGE}?reset=1`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.getByText('IN SESSION NOW').first().waitFor({ timeout: 180000 });
  const tab = page.locator('nav, aside').getByRole('button', { name: /Assignments/ }).first();
  if (!(await tab.isVisible())) await page.getByRole('button', { name: /menu/i }).first().click();
  await tab.click();
  const creator = page.locator('summary', { hasText: 'Create and Assign' }).first();
  await creator.waitFor({ timeout: 60000 });
  if (!(await creator.evaluate((summary) => summary.parentElement.open))) await creator.click();
  await page.locator('input[type="file"][accept="application/json,.json"]').setInputFiles({ name: 'lesson.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(lesson)) });
  const review = page.locator('[aria-label="Lesson pre-flight review"]');
  await review.waitFor({ timeout: 300000 });
  await review.getByRole('navigation', { name: 'Review steps' }).getByRole('button', { name: /Check/ }).click();
  const panel = review.locator('[data-lesson-links-panel]');
  await panel.waitFor({ timeout: 120000 });
  const save = review.getByRole('button', { name: /^Save/ }).last();
  const said = await panel.innerText();
  check(said.includes(POSTED) && said.includes(ASKED), `${label}: both addresses are listed`, said);
  check(await panel.locator('a').count() === 0, `${label}: as words, not as links`);
  check(await save.isDisabled(), `${label}: the lesson waits for the answers`);
  const short = await panel.getByRole('button').evaluateAll((all) => all.filter((each) => each.getBoundingClientRect().height < 43.9).length);
  check(short === 0, `${label}: every button is at least 44px tall`);
  await panel.scrollIntoViewIfNeeded();
  if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `lesson-links-${label}.png`) });

  const focused = () => page.evaluate(() => ({ inPanel: Boolean(document.activeElement?.closest('[data-lesson-links-panel]')), text: (document.activeElement?.innerText || document.activeElement?.tagName || '').slice(0, 60) }));
  const press = async (name) => { await panel.getByRole('button', { name }).focus(); await page.keyboard.press('Enter'); await page.waitForTimeout(400); };
  await press(`Keep ${ASKED}`);
  let on = await focused();
  check(on.inPanel && on.text === 'Remove', `${label}: after Keep the focus is on what is left`, JSON.stringify(on));
  await page.keyboard.press('Tab');
  check((await page.evaluate(() => document.activeElement?.getAttribute('aria-label'))) === `Keep ${POSTED}`, `${label}: and Tab goes on from there`);
  await press(`Remove ${POSTED}`);
  on = await focused();
  check(on.inPanel && on.text === 'You have looked at every web link.', `${label}: after the last answer the panel says so, with the focus on it`, JSON.stringify(on));
  if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `lesson-links-answered-${label}.png`) });
  await page.keyboard.press('Tab');
  check((await page.evaluate(() => document.activeElement?.getAttribute('aria-label'))) !== 'Close pre-flight', `${label}: and Tab goes on from there, not back to the top`);
  check(await save.isEnabled(), `${label}: and the lesson can be saved`);
  check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${label}: nothing scrolls sideways`);
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nEvery web link is answered, and the keyboard keeps its place.');
