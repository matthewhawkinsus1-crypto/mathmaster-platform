// A LIVE TILE AND THE INSPECTOR SHOW MATHS AS MATHS.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/liveTileMathJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// A tile on Home showed the question's code ("$\sqrt{20} = 10$"), sometimes cut
// in half, after an unexplained "¶", and called one question "Q2" in one corner
// and "Q1" in the next line. The Response Inspector showed the same code. On a
// laptop and a phone: no code, no "¶", one number, and the inspector typesets.
// The new teacher view's Live room is read too.
//
// Exit code 1 on any finding.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { INSPECTOR_CLASSMATE_ID, INSPECTOR_STUDENT_ID } from './inspectorFixture.js';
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
const SHORT = 'Isaiah says $\\sqrt{20} = 10$. Is he right?';
const SIGNS = 'The angle is $40^\\circ$. Is $x\\ge0$ true?';
// The device sends the first 80 characters (src/App.jsx), here half a formula.
const LONG = 'Two friends each bought the same notebooks and pens; together they paid $\\frac{3}{4}x + 12$ dollars.'.slice(0, 80);

for (const device of [{ name: 'laptop', width: 1366, height: 768 }, { name: 'phone', width: 390, height: 844 }]) {
  const context = await newSchoolContext(browser, { viewport: { width: device.width, height: device.height } });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${device.name}: page error ${error.message}`));
  await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1&inspector=1`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.getByText('IN SESSION NOW').waitFor({ timeout: 60000 });
  await page.evaluate(({ first, second, short, long }) => {
    const store = window.__mmHarnessStore;
    store.update(`presence/${first}`, { questionLabel: short, representation: 'text' });
    store.update(`presence/${second}`, { questionLabel: long, representation: 'text' });
    const { sections } = store.get('assignments/a-today');
    sections[1].questions[0].prompt = short;
    store.update('assignments/a-today', { sections });
  }, { first: INSPECTOR_STUDENT_ID, second: INSPECTOR_CLASSMATE_ID, short: SHORT, long: LONG });
  const tile = page.locator(`[data-live-tile="${INSPECTOR_STUDENT_ID}"]`);
  const other = page.locator(`[data-live-tile="${INSPECTOR_CLASSMATE_ID}"]`);
  await tile.getByText('Isaiah').waitFor({ timeout: 30000 });
  await other.getByText('Two friends').waitFor({ timeout: 30000 });
  const words = await tile.innerText();
  check(/Isaiah says √20 = 10\. Is he right\?/.test(words), `${device.name}: the tile reads the maths as signs`, words);
  const cut = await other.innerText();
  check(/together they paid…/.test(cut) && !/[$\\]/.test(words + cut), `${device.name}: no code, and no half formula`, cut);
  check(!/¶/.test(words + cut), `${device.name}: no "¶"`);
  for (const [who, said] of [['first', words], ['second', cut]]) {
    const numbers = [...new Set(said.match(/\bQ\d+/g) || [])];
    check(numbers.length === 1, `${device.name}: the ${who} tile gives its question one number`, numbers.join(', '));
  }
  if (SHOTS) {
    await tile.evaluate((node) => node.scrollIntoView({ block: 'center' }));
    await page.screenshot({ path: path.join(SHOTS, `tile-${device.name}.png`) });
  }
  await tile.locator('[data-live-inspect]').click();
  const dialog = page.getByRole('dialog', { name: 'Student Response Inspector' });
  await dialog.locator('[data-inspector-field-view]').waitFor({ timeout: 60000 });
  const summary = dialog.locator('section[aria-labelledby="inspector-summary"]');
  await page.waitForTimeout(800);
  check(!/\$\\sqrt/.test(await summary.innerText()), `${device.name}: the inspector shows no code`, await summary.innerText());
  check(await summary.locator('math-span, math-field, math-div').count() > 0, `${device.name}: the inspector typesets the question`);
  if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `inspector-${device.name}.png`) });
  // The new teacher view's Home opens the same tiles under "Live room".
  await dialog.getByRole('button', { name: 'Close', exact: true }).first().click();
  await dialog.waitFor({ state: 'detached' });
  const newView = page.getByRole('button', { name: 'Try the new teacher view' });
  await newView.scrollIntoViewIfNeeded();
  await newView.click();
  await page.getByRole('button', { name: 'Live room', exact: true }).click();
  await tile.getByText('Isaiah').waitFor({ timeout: 60000 });
  const inNew = await tile.innerText();
  check(/Isaiah says √20 = 10\. Is he right\?/.test(inNew) && !/[$\\¶]/.test(inNew), `${device.name}: the new view's Live room reads the same`, inNew);
  check(new Set(inNew.match(/\bQ\d+/g) || []).size === 1, `${device.name}: one number there too`, inNew);
  if (SHOTS) {
    await tile.evaluate((node) => node.scrollIntoView({ block: 'center' }));
    await page.screenshot({ path: path.join(SHOTS, `live-room-${device.name}.png`) });
  }
  // A sign that touches a number, and a degree sign.
  await page.evaluate(({ id, signs }) => window.__mmHarnessStore.update(`presence/${id}`, { questionLabel: signs }), { id: INSPECTOR_STUDENT_ID, signs: SIGNS });
  await tile.getByText('The angle').waitFor({ timeout: 30000 });
  const signs = await tile.innerText();
  check(/The angle is 40°\. Is x≥0 true\?/.test(signs), `${device.name}: "\\ge0" and "^\\circ" read as signs`, signs);
  if (SHOTS) {
    await tile.evaluate((node) => node.scrollIntoView({ block: 'center' }));
    await page.screenshot({ path: path.join(SHOTS, `signs-${device.name}.png`) });
  }
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nMaths on the live view reads as maths.');
