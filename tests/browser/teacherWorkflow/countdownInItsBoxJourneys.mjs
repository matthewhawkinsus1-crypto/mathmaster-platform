// THE 3-2-1 STAYS INSIDE ITS BOX (polish walk, row 83): the real
// LiveChallengeStudent on a page of its own (raceStart.html), a classic round
// about to start.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/countdownInItsBoxJourneys.mjs
//
// At each size, and with text at 200%: everything the countdown shows is
// inside its box, and what comes after it starts just below it; at GO the
// question is there, as far under the round's banner as the box was, and GO
// takes no tap.
// Exits non-zero on any failure. Pictures: SHOTS.
import { mkdirSync } from 'node:fs';
import path from 'node:path';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const PAGE = `${process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188'}/tests/browser/teacherWorkflow/raceStart.html`;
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


const SIZES = [['laptop', { width: 1366, height: 768 }], ['laptop, 200% text', { width: 1366, height: 768 }, true], ['tablet', { width: 820, height: 1180 }], ['phone', { width: 390, height: 844 }], ['small phone', { width: 320, height: 568 }]];
const LARGE = ':root { --mm-text-scale: 2; --mm-px: 2px; }';
const slug = (name) => name.replace(/[^a-z0-9]+/g, '-');

for (const [name, viewport, large] of SIZES) {
  const context = await browser.newContext({ viewport });
  const page = await context.newPage();
  page.on('pageerror', (error) => check(false, `${name}: page error`, error.message));
  // Opened once to load the code, so the second load's seconds are the round's.
  await page.goto(`${PAGE}?in=600`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  await page.locator('[data-mm-round-countdown="counting"]').waitFor({ timeout: 90000 });
  await page.goto(`${PAGE}?in=14`, { waitUntil: 'domcontentloaded' });
  if (large) await page.addStyleTag({ content: LARGE });
  await page.locator('[data-mm-round-countdown="counting"]').waitFor({ timeout: 13000 });
  await page.waitForTimeout(900); // the number has finished growing in
  const seen = await page.evaluate(() => {
    const box = document.querySelector('[data-mm-round-countdown="counting"]');
    if (!box) return null;
    const { top, bottom, left, right } = box.getBoundingClientRect();
    const out = [...box.querySelectorAll('*')].filter((element) => {
      const rect = element.getBoundingClientRect();
      return rect.width > 0 && (rect.top < top - 1 || rect.bottom > bottom + 1 || rect.left < left - 1 || rect.right > right + 1);
    }).map((element) => element.innerText.replace(/\s+/g, ' ').slice(0, 40));
    return { gap: top - box.parentElement.previousElementSibling.getBoundingClientRect().bottom, bottom, words: box.innerText.replace(/\s+/g, ' '), out, after: box.parentElement.nextElementSibling?.getBoundingClientRect().top ?? null };
  });
  check(seen && /Get ready/.test(seen.words), `${name}: the countdown is on the screen`, JSON.stringify(seen));
  check(seen && seen.out.length === 0, `${name}: all of it is inside its box`, JSON.stringify(seen?.out));
  check(seen && (seen.after === null || (seen.after >= seen.bottom - 1 && seen.after <= seen.bottom + 40)), `${name}: what comes next starts just below the box`, JSON.stringify(seen));
  if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `countdown-${slug(name)}.png`) });
  const go = await page.waitForFunction(() => {
    const flash = document.querySelector('[data-mm-round-countdown="go"]');
    const question = document.querySelector('[data-mm-question-at-go]') ? null : [...document.querySelectorAll('h2')].find((heading) => /120 miles/.test(heading.textContent))?.closest('section');
    return flash && question ? { taps: getComputedStyle(flash).pointerEvents, gap: question.getBoundingClientRect().top - flash.parentElement.previousElementSibling.getBoundingClientRect().bottom } : false;
  }, null, { timeout: 20000, polling: 'raf' }).then((handle) => handle.jsonValue(), () => null);
  check(go && Math.abs(go.gap - seen.gap) <= 1, `${name}: at GO the question is where the box was`, JSON.stringify({ go, was: seen?.gap }));
  check(go?.taps === 'none', `${name}: GO takes no tap`, JSON.stringify(go));
  await context.close();
}

await browser.close();
if (failures.length) {
  console.error(`\n${failures.length} failure(s):\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
console.log('\nThe 3-2-1 stays inside its box: all checks pass.');
