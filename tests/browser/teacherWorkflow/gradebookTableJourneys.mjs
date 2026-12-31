// THE GRADEBOOK'S TABLE CAN BE READ.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/gradebookTableJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// The column heads ran into each other ("ClassworkPracticeDOL"), a pill such
// as "1/6 ANSWERED" broke over two lines, and a student with no work yet had
// three lines saying so. On a laptop and a phone: every two heads have a gap
// between their words, no pill breaks, a student with nothing recorded has
// one dash, and on a laptop "Details" is still within the table's frame.
// The scores are read too: they are the same. And a student's Details counts
// the questions they were given, not their tries at them.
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

for (const device of [{ name: 'laptop', width: 1366, height: 900 }, { name: 'phone', width: 390, height: 844 }]) {
  const context = await newSchoolContext(browser, { viewport: { width: device.width, height: device.height } });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${device.name}: page error ${error.message}`));
  await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
  const open = page.locator('nav, aside').getByRole('button', { name: /Grades$/ }).first();
  if (!(await open.isVisible())) await page.getByRole('button', { name: /menu/i }).first().click();
  await open.click();
  const frame = page.getByRole('region', { name: 'Gradebook scores by student' });
  const pick = page.locator('select').filter({ hasText: 'Choose an assignment' }).first();
  await pick.waitFor({ timeout: 20000 });
  if (await pick.isDisabled()) await page.getByRole('button', { name: /Algebra II — Period 3/ }).first().click();
  await pick.selectOption({ index: 1 });
  await frame.waitFor({ timeout: 30000 });
  await page.waitForTimeout(1500);
  const read = await frame.evaluate((region) => {
    const words = (node) => { const range = document.createRange(); range.selectNodeContents(node); return range.getBoundingClientRect(); };
    const heads = [...region.querySelectorAll('thead th')].filter((th) => !th.querySelector('.mm-visually-hidden')).map((th) => ({ text: th.textContent, box: words(th) }));
    const touching = heads.slice(1).filter((head, index) => head.box.left - heads[index].box.right < 6).map((head) => head.text);
    const pills = [...region.querySelectorAll('td span')].filter((span) => /ANSWERED$|ON THOSE$/.test(span.textContent));
    const broken = pills.filter((span) => new Set([...(() => { const range = document.createRange(); range.selectNodeContents(span); return range.getClientRects(); })()].map((rect) => Math.round(rect.top))).size > 1).length;
    const rows = [...region.querySelectorAll('tbody tr')].map((tr) => [...tr.children].map((td) => td.innerText.trim()));
    const last = [...region.querySelectorAll('tbody button')].filter((button) => button.textContent === 'Details')[0];
    return { touching, pills: pills.length, broken, rows, inside: last.getBoundingClientRect().right <= region.getBoundingClientRect().right + 1 };
  });
  check(!read.touching.length, `${device.name}: every two column heads have a gap between them`, read.touching.join(', '));
  check(read.pills > 0 && read.broken === 0, `${device.name}: no pill breaks over two lines`, `${read.broken} of ${read.pills}`);
  const idle = read.rows.filter((row) => /0\/\d+ ANSWERED/.test(row[1]));
  check(idle.length > 0 && idle.every((row) => row[7] === '—'), `${device.name}: a student with nothing recorded has one dash`, idle[0]?.[7]);
  check(read.rows.some((row) => /^17%/.test(row[1]) && row[2] === '100%'), `${device.name}: the scores are the ones they were`, JSON.stringify(read.rows[1]));
  if (device.name === 'laptop') check(read.inside, 'laptop: Details is within the table\'s frame');
  await frame.scrollIntoViewIfNeeded();
  if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `gradebook-${device.name}.png`) });

  // Details: nine tries at six questions are six questions, as many as the cards under the line.
  await pick.selectOption({ label: await pick.locator('option').filter({ hasText: 'Linear Functions — Review' }).first().innerText() });
  await page.getByRole('button', { name: 'Check delivered rigor' }).click();
  await page.getByText('Reading delivery history…').waitFor({ state: 'detached', timeout: 30000 });
  await frame.getByRole('button', { name: 'Details for Garza, Oakley' }).click();
  const given = page.getByText('What this student was given', { exact: true });
  await given.waitFor({ timeout: 30000 });
  const said = await given.locator('xpath=following-sibling::*[1]').innerText();
  const cards = await page.getByText(/^Question \d+ · /).count();
  check(cards > 0 && said === `The ${cards} questions answered so far were delivered exactly as authored.`, `${device.name}: a question tried more than once is counted once`, `"${said}" over ${cards} cards`);
  if (SHOTS) { await given.scrollIntoViewIfNeeded(); await page.screenshot({ path: path.join(SHOTS, `given-${device.name}.png`) }); }
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nThe gradebook\'s table can be read.');
