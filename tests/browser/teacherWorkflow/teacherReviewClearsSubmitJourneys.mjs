// "TEACHER REVIEW" NEVER LIES ON SUBMIT.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/teacherReviewClearsSubmitJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// View as Student has the student's own bar at the foot of the screen, with Submit at
// its right end. The teacher's "Teacher review" button was fixed to the same corner: on
// a phone, a tablet and a 1024 pixel screen a tap on Submit opened Teacher review. Here,
// at each width: it covers no control of that bar, at the top of the page and at its
// foot; a tap in the middle of Submit sends the answer; on a phone it covers no key of
// the number keypad; and Teacher review still opens, whole and on the screen.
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
const BARS = '.mathmaster-desktop-action-bar, .portrait-action-bar, .landscape-action-bar';

for (const [width, height] of [[1366, 768], [1024, 768], [820, 1180], [768, 1024], [600, 900], [390, 844], [320, 640], [844, 390]]) {
  const at = `${width}x${height}`;
  const context = await newSchoolContext(browser, { viewport: { width, height }, isMobile: width < 700, hasTouch: width < 700 });
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${at}: page error ${error.message}`));
  await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1&questions=real`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.getByText('IN SESSION NOW').first().waitFor({ timeout: 90000 });
  await page.goto(`${ORIGIN}/teacher/preview/a-today`, { timeout: 180000 });
  const review = page.getByRole('button', { name: /^Teacher review/ });
  await review.waitFor({ timeout: 120000 });
  await page.locator('math-field').first().waitFor({ timeout: 60000 });
  await page.waitForTimeout(800);
  const panel = page.getByRole('complementary', { name: 'Teacher question review' });
  const look = () => page.evaluate((bars) => {
    const corner = document.querySelector('[data-teacher-question-review] > button').getBoundingClientRect();
    const controls = [...document.querySelectorAll(bars)].flatMap((bar) => [...bar.querySelectorAll('button')])
      .filter((node) => node.checkVisibility() && node.getBoundingClientRect().width > 0);
    const covered = controls.filter((node) => {
      const box = node.getBoundingClientRect();
      return box.left < corner.right && box.right > corner.left && box.top < corner.bottom && box.bottom > corner.top;
    }).map((node) => node.innerText.replace(/\s+/g, ' '));
    const submit = controls.filter((node) => /^Submit/.test(node.innerText.trim())).at(-1);
    const box = submit?.getBoundingClientRect();
    const hit = box && document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
    return { covered, submitSeen: Boolean(box && box.bottom <= window.innerHeight + 1 && box.top >= 0), tapIsSubmit: Boolean(hit && !hit.closest('[data-teacher-question-review]')), onScreen: corner.top >= 0 && corner.bottom <= window.innerHeight && corner.right <= window.innerWidth };
  }, BARS);
  const clear = async (where) => {
    const seen = await look();
    check(seen.covered.length === 0 && seen.onScreen && (!seen.submitSeen || seen.tapIsSubmit), `${at}: ${where}, Teacher review is on the screen and covers nothing in the bar`, JSON.stringify(seen));
    return seen;
  };
  const first = await clear('as the question opens');
  if (width < height) check(first.submitSeen, `${at}: Submit is on the screen to be tapped`);
  if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `review-${at}.png`) });
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(400);
  await clear('at the foot of the page');
  // An answer, sent with a tap in the middle of Submit.
  await page.evaluate(() => window.scrollTo(0, 0));
  const field = page.locator('math-field:visible').first();
  await field.click();
  await page.keyboard.type('7');
  await page.waitForTimeout(600);
  if (width < 700) {
    // The number keypad opens for any number box in a question; this lesson has none, so one is lent to it.
    await page.evaluate(() => {
      const box = Object.assign(document.createElement('input'), { type: 'text', inputMode: 'numeric', id: 'lent-number-box' });
      document.querySelector('.math-tool-workspace').prepend(box);
    });
    await page.locator('#lent-number-box').click();
    const pad = page.getByRole('group', { name: 'Number keypad' });
    await pad.waitFor({ timeout: 15000 });
    await page.waitForTimeout(600);
    const [keys, corner] = [await pad.boundingBox(), await review.boundingBox()];
    check(corner.y + corner.height <= keys.y || corner.y >= keys.y + keys.height, `${at}: it covers no key of the number keypad`, JSON.stringify([keys, corner]));
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `keypad-${at}.png`) });
    await pad.getByRole('button', { name: /Done/ }).click();
    await page.evaluate(() => document.getElementById('lent-number-box').remove());
    await page.waitForTimeout(500);
  }
  const submit = page.locator('button.mathmaster-bar-submit:visible').first();
  await submit.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await clear('with an answer typed');
  const middle = await submit.boundingBox();
  await page.mouse.click(middle.x + middle.width / 2, middle.y + middle.height / 2);
  await page.waitForTimeout(1500);
  check(await panel.count() === 0, `${at}: a tap on Submit does not open Teacher review`);
  check(await page.locator('[data-attempt-results]').count() > 0, `${at}: a tap on Submit sends the answer`);
  await review.click();
  await panel.waitFor({ timeout: 30000 });
  const box = await panel.boundingBox();
  check(box.y >= 0 && box.x >= 0 && box.x + box.width <= width, `${at}: the open panel is whole on the screen`, JSON.stringify(box));
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nTeacher review stands clear of the student bar at every width.');
