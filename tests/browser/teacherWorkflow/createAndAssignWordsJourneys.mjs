// CREATE AND ASSIGN, IN A TEACHER'S WORDS.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/createAndAssignWordsJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// The screen where a lesson is made spoke to a programmer ("NO CODE REQUIRED",
// "parseable", "protected server AI"), numbered its steps twice, and answered
// a first try with "Unexpected token 'S'". On a laptop and a phone:
//
//   - the screen says none of those things, and a step has one number;
//   - Build, and Copy, with nothing filled in name the box to fill in;
//   - a lesson's own words, pasted, are met with where to put them;
//   - a browser that refuses the paste is answered with what to do;
//   - a file that is not an assignment, and a damaged one, still say so, and a
//     damaged one still offers the request that fixes it.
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
const PROGRAMMERS_WORDS = /NO CODE REQUIRED|\.json|parseable|blocking question|protected server|renderability|instructional structure|fidelity|Preflight|authentic CCMR target/i;
const CODE_ERROR = /Unexpected token|not valid JSON|Failed to execute|Clipboard'/;
const LESSON_WORDS = 'Slope lesson. Students find the slope of a line from two points and from a graph.';

for (const device of [{ name: 'laptop', width: 1366, height: 768 }, { name: 'phone', width: 390, height: 844 }]) {
  const context = await newSchoolContext(browser, { viewport: { width: device.width, height: device.height } });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${device.name}: page error ${error.message}`));
  // What the teacher copied, or the browser's refusal, in its own words.
  await page.addInitScript(() => {
    window.__copied = null;
    navigator.clipboard.readText = async () => {
      if (window.__copied === null) throw new DOMException("Failed to execute 'readText' on 'Clipboard': Read permission denied.", 'NotAllowedError');
      return window.__copied;
    };
  });
  await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
  const open = page.locator('nav, aside').getByRole('button', { name: /Assignments$/ }).first();
  if (!(await open.isVisible())) await page.getByRole('button', { name: /menu/i }).first().click();
  await open.click();
  const creator = page.locator('details', { has: page.locator('summary', { hasText: 'Create and Assign' }) }).first();
  await creator.locator('summary').first().waitFor({ timeout: 20000 });
  if (!(await creator.evaluate((node) => node.open))) await creator.locator('summary').first().click();
  await creator.getByRole('button', { name: /Paste AI Assignment/ }).waitFor({ timeout: 20000 });
  const words = await creator.innerText();
  const found = words.match(new RegExp(PROGRAMMERS_WORDS, 'gi')) || [];
  check(!found.length, `${device.name}: the screen speaks to a teacher`, found.join(', '));
  const headings = await creator.getByRole('heading').allInnerTexts();
  check(headings.includes('Lesson and purpose') && headings.includes('Review the AI result in MathMaster'), `${device.name}: a step whose number stands beside it is not numbered again`, headings.join(' | '));
  if (SHOTS) await creator.screenshot({ path: path.join(SHOTS, `create-${device.name}.png`) });

  const notice = async () => { await page.waitForTimeout(500); return page.locator('body').innerText(); };
  for (const button of [/Build Assignment in MathMaster/, /Copy Complete AI Build Request/]) {
    await creator.getByRole('button', { name: button }).click();
    check(/Fill in “What are students learning or practicing\?” first/.test(await notice()), `${device.name}: ${button.source}, with nothing filled in, names the box to fill in`);
  }
  const paste = creator.getByRole('button', { name: /Paste AI Assignment/ });
  await paste.click();
  const refused = await notice();
  check(!CODE_ERROR.test(refused) && /use Upload Assignment File/.test(refused), `${device.name}: a paste the browser refuses is answered with what to do`);

  const panel = creator.getByRole('alert').filter({ hasText: 'This assignment needs attention' });
  await page.evaluate((text) => { window.__copied = text; }, LESSON_WORDS);
  await paste.click();
  await panel.waitFor({ timeout: 20000 });
  const plain = await panel.innerText();
  check(!CODE_ERROR.test(plain) && /ordinary writing/.test(plain) && /What are students learning or practicing\?/.test(plain), `${device.name}: a lesson's own words are met with where to put them`, plain);
  if (SHOTS) await panel.screenshot({ path: path.join(SHOTS, `plain-${device.name}.png`) });

  // The end of a real answer lost: still refused, still with the way to fix it.
  await page.evaluate(() => { window.__copied = '{"schemaVersion": 5, "title": "Slope", "sections": [{"role": "classwork"'; });
  await paste.click();
  await panel.getByRole('button', { name: /Copy AI Fix Request/ }).waitFor({ timeout: 20000 });
  check(/missing or cannot be read/.test(await panel.innerText()), `${device.name}: a damaged assignment says so and offers the request that fixes it`);
  // A finished assignment that went through a word processor: curly quotes, and no straight one before a colon.
  await panel.getByRole('button', { name: /Copy AI Fix Request/ }).waitFor();
  await creator.locator('input[type="file"]').first().setInputFiles({ name: 'curly.json', mimeType: 'application/json', buffer: Buffer.from('{“schemaVersion”: 5, “title”: “Slope”, “sections”: []}') });
  await panel.filter({ hasText: 'curly.json' }).waitFor({ timeout: 20000 });
  const curly = await panel.innerText();
  check(!/ordinary writing|older format/.test(curly) && /missing or cannot be read/.test(curly) && await panel.getByRole('button', { name: /Copy AI Fix Request/ }).count() === 1, `${device.name}: an assignment whose quotes were curled is not called ordinary writing`, curly);
  await creator.locator('input[type="file"]').first().setInputFiles({ name: 'lesson.docx', mimeType: 'application/octet-stream', buffer: Buffer.from('x') });
  check(/That is not an assignment file/.test(await notice()), `${device.name}: another kind of file is named for what it is not`);
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nCreate and Assign speaks to a teacher, first try included.');
