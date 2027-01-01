/*
 * THE CALCULATOR ON A SCHOOL CHROMEBOOK, IN BOTH STUDENT VIEWS: 1366 WIDE, AND 560, 600, 633, 681 AND 768 TALL.
 *
 * A Chromebook's page is 768 tall only on paper: the browser's bars, a bookmarks bar and the shelf leave 560 to 681.
 * Each line below is a fault that was there at one or more of those heights. At all five:
 *   student  calculator  in both student views, opened or dragged to the top corner, the calculator is below the name bar
 *                        with every key whole (today's view: its top was under the bar at 600 and 560, and 0 . a/b = cut
 *                        in half at 560; the new view: 1 2 3 0 and = were out of sight at 600, and 0 and = at 633).
 *                        At 633 and 600 the same with the browser's text at 125%
 *
 *   node tests/browser/newViewsSchoolHeights.mjs [--only=calculator] [--heights=560,633] [--shots=<dir>]
 *
 * It starts its own harness (support/newStudentViewHarness.mjs), or uses NEW_STUDENT_VIEW_HARNESS_ORIGIN's. To measure
 * what CI measures, run it with FONTCONFIG_FILE="$PWD/tests/browser/support/ciFonts.conf".
 */
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { arg, startNewStudentView } from './support/newStudentViewHarness.mjs';

const HEIGHTS = (arg('heights') || '768,681,633,600,560').split(',').map(Number);
const ONLY = arg('only')?.split(',') || null;
const SHOTS = arg('shots');
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const { browser, origin, openStudent } = await startNewStudentView();
// The same school with the browser's own text size at 125%, on the server just started.
process.env.NEW_STUDENT_VIEW_HARNESS_ORIGIN = origin;
const larger = await startNewStudentView({ args: ['--blink-settings=defaultFontSize=20'] });
const failures = [];
const check = (ok, words, detail = '') => {
  console.log(`${ok ? '✓' : '✗'} ${words}${ok || !detail ? '' : ` — ${detail}`}`);
  if (!ok) failures.push(words);
};
const size = (height) => ({ viewport: { width: 1366, height } });
const shot = (page, name) => (SHOTS ? page.screenshot({ path: path.join(SHOTS, `${name}.png`) }) : null);

const openQuestion = async (height, questions, label, today, open = openStudent) => {
  const view = await open({ studentId: '910002', today, params: { questions }, ...size(height) });
  const { page } = view;
  await page.getByRole('button', { name: /^(Continue|Start)/ }).first().click();
  const pick = page.getByLabel('Choose a question').first();
  await pick.waitFor({ timeout: 30000 });
  await pick.selectOption({ label });
  await page.waitForTimeout(1500);
  return view;
};
const calculator = async (height, today, open = openStudent) => {
  const view = `${today ? 'today' : 'new view'}${open === openStudent ? '' : ' at 125% text'}`;
  const { page, context } = await openQuestion(height, 'real', 'Classwork Q1', today, open);
  await page.getByRole('button', { name: 'Calculator', exact: true }).first().click();
  const panel = page.locator('.mathmaster-calculator-panel');
  await panel.waitFor();
  await page.waitForTimeout(500);
  const look = () => panel.evaluate((node) => {
    const bar = Math.max(...[...document.querySelectorAll('.sv-top, .mm-identity-bar')].filter((node) => node.checkVisibility()).map((node) => node.getBoundingClientRect().bottom));
    const whole = (el) => {
      const r = el.getBoundingClientRect();
      return [r.top + 2, r.bottom - 2].every((y) => el.contains(document.elementFromPoint(r.left + r.width / 2, y)));
    };
    const keys = [...node.querySelectorAll('button')];
    return { below: Math.round(node.getBoundingClientRect().top - bar), cut: keys.filter((key) => !whole(key)).map((key) => key.getAttribute('aria-label') || key.innerText), least: Math.min(...keys.map((key) => key.getBoundingClientRect().height)) };
  });
  const good = (seen) => seen.below >= 0 && !seen.cut.length && seen.least >= 32;
  const opened = await look();
  await shot(page, `calculator-${view}-${height}`);
  check(good(opened), `${height}: ${view}, the calculator opens below the name bar with every key whole`, JSON.stringify(opened));
  const handle = await page.getByRole('button', { name: 'Move calculator' }).boundingBox();
  await page.mouse.move(handle.x + 10, handle.y + 10);
  await page.mouse.down();
  await page.mouse.move(handle.x - 200, 5, { steps: 6 });
  await page.mouse.up();
  await page.waitForTimeout(200);
  const dragged = await look();
  check(good(dragged), `${height}: ${view}, dragged to the top, it stays below the name bar`, JSON.stringify(dragged));
  await context.close();
};

const JOURNEYS = {
  calculator: async (height) => {
    for (const today of [false, true]) await calculator(height, today);
    // Larger text makes the panel's heading and entry line taller, and its keys gave up too little for them.
    if ([633, 600].includes(height)) for (const today of [false, true]) await calculator(height, today, larger.openStudent);
  },
};

const jobs = Object.entries(JOURNEYS).filter(([name]) => !ONLY || ONLY.includes(name)).flatMap(([name, run]) => HEIGHTS.map((height) => [name, height, run]));
if (!jobs.length) { console.error(`no journey is called ${ONLY}; there are ${Object.keys(JOURNEYS).join(', ')}`); process.exit(1); }
// Three at a time: each page runs the whole app.
await Promise.all([0, 1, 2].map(async () => {
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    const [name, height, run] = job;
    try { await run(height); } catch (error) { check(false, `${height}: ${name}`, error.message.split('\n').slice(0, 2).join(' ')); }
  }
}));
await browser.close();
await larger.browser.close();
if (failures.length) { console.error(`\n${failures.length} failure(s).`); process.exit(1); }
console.log('\nThe calculator fits a school Chromebook at every height measured.');
process.exit(0);
