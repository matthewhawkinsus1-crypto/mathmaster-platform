// "WORTH A CONVERSATION" NAMES A STUDENT AS A PERSON WOULD.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/conversationNamesTheStudentJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// A student with nothing to look at read "Nothing from Ellis, Gray's attempts needs
// attention." Here: "Nothing from Gray Ellis's attempts needs attention."
//
// Exit code 1 on any finding.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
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
  // On a phone, one who has not started is one line; a press opens the card.
  if (label === 'phone') await page.locator('[data-not-started-line="910008"] > summary').click();
  await page.locator('[data-live-tile="910008"]').first().getByRole('button').first().click();
  const line = page.locator('[data-student-profile-drawer="910008"] [data-worth-a-conversation]').getByText(/^Nothing from/);
  await line.waitFor({ timeout: 60000 });
  const said = (await line.innerText()).trim();
  check(said === "Nothing from Gray Ellis's attempts needs attention.", `${label}: the name reads first name first`, said);
  await line.evaluate((node) => node.scrollIntoView({ block: 'center' }));
  await shot(page, `conversation-${label}`);
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nIt names the student as a person would.');
