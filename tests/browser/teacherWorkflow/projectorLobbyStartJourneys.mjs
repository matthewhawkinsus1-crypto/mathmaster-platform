// THE LOBBY'S START CHALLENGE CAN BE REACHED AT LARGE TEXT: the real
// LiveChallengeArenaProjector on a page of its own (projectorLobby.html).
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/projectorLobbyStartJourneys.mjs
//
// At each screen, with the browser's own text size at 100%, 150% and 200%: the
// count shows whole, and Start Challenge comes whole into view and is pressed,
// by mouse and by keyboard alone.
// Exits non-zero on any failure. Pictures: SHOTS.
import { mkdirSync } from 'node:fs';
import path from 'node:path';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const PAGE = `${process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188'}/tests/browser/teacherWorkflow/projectorLobby.html`;
const SHOTS = process.env.SHOTS || '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launch.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launch);

const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail && !ok ? ` — ${detail}` : ''}`);
  if (!ok) failures.push(label);
};


for (const [name, viewport] of [['laptop', { width: 1366, height: 768 }], ['large screen', { width: 1920, height: 1080 }], ['phone', { width: 390, height: 844 }]]) {
  for (const scale of [1, 1.5, 2]) {
    const where = `${name}, ${scale * 100}% text`;
    const context = await browser.newContext({ viewport });
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await cdp.send('Page.setFontSizes', { fontSizes: { standard: 16 * scale, fixed: Math.round(13 * scale) } });
    page.on('pageerror', (error) => check(false, `${where}: page error`, error.message));
    await page.goto(PAGE, { waitUntil: 'domcontentloaded', timeout: 180000 });
    const start = page.getByRole('button', { name: 'Start Challenge' });
    await start.waitFor({ timeout: 60000 });
    if (SHOTS) await page.waitForTimeout(2500); // the page settles first
    if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `projector-lobby-${name.replace(' ', '-')}-${scale * 100}.png`) });
    // As a teacher does it: the wheel over the lobby, until the button is there or nothing moves any more.
    const inView = () => start.evaluate((element) => {
      const box = element.getBoundingClientRect();
      const at = (x, y) => element.contains(document.elementFromPoint(x, y));
      return at(box.left + 8, box.top + 4) && at(box.right - 8, box.bottom - 4);
    });
    if (name === 'laptop' && scale < 2) check(await inView(), `${where}: Start Challenge is there with no scrolling`);
    const count = page.locator('[data-mm-lobby-count]');
    const atFirst = await count.evaluate((element) => { const box = element.getBoundingClientRect(); return element.contains(document.elementFromPoint(box.left + box.width / 2, box.top + 4)); });
    check(atFirst, `${where}: how many are ready is whole at the start`);
    await page.mouse.move(viewport.width * 0.25, viewport.height * 0.6);
    for (let turn = 0; turn < 12 && !(await inView()); turn += 1) { await page.mouse.wheel(0, 120); await page.waitForTimeout(80); }
    const reached = await inView();
    check(reached, `${where}: Start Challenge can be brought whole into view`);
    if (reached) await start.click({ timeout: 3000 });
    check(await page.evaluate(() => document.body.dataset.started) === 'yes', `${where}: and pressed`);
    // By keyboard alone, from the first button: Tab comes to Start Challenge, and Enter presses it.
    await page.evaluate(() => { delete document.body.dataset.started; });
    await page.getByRole('button', { name: 'Enable Audio' }).focus();
    const stops = [];
    for (let turn = 0; turn < 8 && stops.at(-1) !== 'Start Challenge'; turn += 1) {
      await page.keyboard.press('Tab');
      stops.push(await page.evaluate(() => document.activeElement.getAttribute('aria-label') || document.activeElement.innerText.trim().slice(0, 30)));
    }
    await page.keyboard.press('Enter');
    check(await page.evaluate(() => document.body.dataset.started) === 'yes', `${where}: and reached and pressed by keyboard alone`, stops.join(' > '));
    await context.close();
  }
}

await browser.close();
if (failures.length) {
  console.error(`\n${failures.length} failure(s):\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
console.log('\nStart Challenge can be reached.');
