// ON A PHONE, ONE WHO HAS NOT STARTED IS ONE LINE (polish walk row 641).
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/notStartedIsOneLineJourneys.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in journeys.mjs;
//   SHOTS=<dir> keeps the pictures.)
//
// With 22 of 26 not started, the live room was 17 phone screens of one card, and
// the students at work came after all of them. On a phone each is now one line,
// and a press opens the same card. A raised hand, a student at work, the
// projector's large tiles and a laptop keep the whole card. Both teacher views
// draw the same room.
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
const flat = (text) => text.replace(/\s+/g, ' ').trim();
const STORE = 'mm-teacher-workflow-harness-db-v1';

for (const view of ['usual', 'new']) for (const [size, width, height] of [['phone', 390, 844], ['laptop', 1366, 768]]) {
  const label = `${size}, ${view} view`;
  const context = await newSchoolContext(browser, { viewport: { width, height } });
  if (view === 'new') await context.addInitScript(() => localStorage.setItem('mathmaster:newTeacherView:harness-teacher-uid', 'on'));
  const page = await context.newPage();
  page.on('pageerror', (error) => failures.push(`${label}: page error ${error.message}`));
  await page.goto(`${PAGE}?reset=1&presenceBeat=manual&p3StartMin=20`, { waitUntil: 'domcontentloaded', timeout: 180_000 });
  if (view === 'new') await page.getByRole('button', { name: 'Live room', exact: true }).first().click({ timeout: 90_000 });
  const tiles = page.locator('[data-live-tile]');
  await tiles.first().waitFor({ state: 'attached', timeout: 90_000 });
  await page.waitForFunction(() => Boolean(window.__mmHarnessStore));
  await page.waitForTimeout(1500);

  const db = await page.evaluate((key) => Object.fromEntries(JSON.parse(localStorage.getItem(key))), STORE);
  const inClass = Object.keys(db).filter((where) => /^grades\/[^/]+$/.test(where) && db[where].classId === 'c-alg2-p3').map((where) => where.split('/')[1]);
  const never = inClass.filter((id) => !db[`presence/${id}`]);
  const working = inClass.filter((id) => db[`presence/${id}`]);
  const line = (id) => page.locator(`[data-not-started-line="${id}"]`);
  const lines = page.locator('[data-not-started-line]');
  const tile = (id) => page.locator(`[data-live-tile="${id}"]`);
  check(never.length >= 2 && working.length >= 1, `${label}: the made-up class has both kinds`, `${never.length} and ${working.length}`);
  check(await tiles.count() === inClass.length, `${label}: every student is in the room`, `${await tiles.count()} of ${inClass.length}`);

  if (size === 'laptop') {
    check(await lines.count() === 0 && await tile(never[0]).isVisible(), `${label}: every student has the whole card`);
    await context.close();
    continue;
  }

  const [first, second] = never;
  check(await lines.count() === never.length, `${label}: each student who has not started is one line`, `${await lines.count()} of ${never.length}`);
  const box = await line(first).boundingBox();
  check(box.height >= 44 && box.height <= 60, `${label}: a line is one line, and tall enough to press`, `${Math.round(box.height)}px`);
  const said = flat(await line(first).locator('> summary').innerText());
  check(/^\S.* Not started$/.test(said), `${label}: it says the name and "Not started"`, said);
  check(!(await tile(first).isVisible()), `${label}: the card is folded away`);
  check(await tile(working[0]).isVisible() && await line(working[0]).count() === 0, `${label}: a student at work keeps the whole card`);
  const side = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check(side <= 0, `${label}: nothing runs off the side`, `${side}px`);
  await line(first).scrollIntoViewIfNeeded();
  await shot(page, `lines-${view}`);

  await line(first).locator('> summary').click();
  const buttons = await tile(first).locator('button').allTextContents();
  check(await tile(first).isVisible() && ['+ Points', 'Use this move', 'Watch Practice', 'Small-group candidate', 'Parent follow-up'].every((words) => buttons.includes(words)), `${label}: a press opens the card, with every button`, buttons.join(', '));
  check(!(await tile(second).isVisible()), `${label}: and only that one`);
  await line(second).locator('> summary').focus();
  await page.keyboard.press('Enter');
  check(await tile(second).isVisible(), `${label}: Enter opens one too`);
  await shot(page, `opened-${view}`);

  // Another student's record changes: what the teacher opened stays open.
  const record = await page.evaluate((id) => window.__mmHarnessStore.get(`presence/${id}`), working[0]);
  await page.evaluate(([id, live]) => window.__mmHarnessStore.set(`presence/${id}`, { ...live, answeredCount: 3 }), [working[0], record]);
  await page.waitForTimeout(1200);
  check(await tile(first).isVisible(), `${label}: the card stays open when the class moves`);

  // They start, with a hand up: the whole card, at once, with nothing to press.
  await page.evaluate(([id, live]) => window.__mmHarnessStore.set(`presence/${id}`, { ...live, studentId: id, helpRequestedAt: live.updatedAt }), [second, record]);
  await page.waitForTimeout(1200);
  check(await line(second).count() === 0 && /Hand raised/.test(flat(await tile(second).innerText())), `${label}: a raised hand is a whole card`, flat(await tile(second).innerText()));

  await page.getByRole('button', { name: 'Large room tiles' }).click();
  check(await lines.count() === 0 && await tile(first).isVisible(), `${label}: the large room tiles are as they were`);
  await context.close();
}
await browser.close();
if (failures.length) { console.log(`\n${failures.length} finding(s)`); process.exit(1); }
console.log('\nOn a phone, one who has not started is one line, and a press opens the card.');
