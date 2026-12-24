// ONE WAY ON FROM A CLOSED QUESTION (polish walk, row 415), in the real App
// (in-memory Firebase, synthetic school, `questions=real`), as student 910002.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/oneNextButtonJourneys.mjs
//
// A closed question had two buttons for one thing: a big "Next Question" card
// and "Next question →" in the bar. Now the bar's button is the only one. At
// three widths, light and dark, Classwork Q1 is closed by three misses:
//
//   one button   exactly one button on the question goes on, whole, on screen,
//                big enough to tap, and nothing lies over it
//   Enter        goes on to Q2 from the closed question, as before
//   the button   goes on to Q2 when it is pressed
//   Work View    opened again on the closed question: no second way on inside it,
//                and closing it leaves the bar's button
//
// Exits non-zero on any failure. Pictures: SHOTS, or tests/browser/artifacts/oneNextButton.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const SHOTS = process.env.SHOTS || path.join(path.dirname(fileURLToPath(import.meta.url)), '../artifacts/oneNextButton');
mkdirSync(SHOTS, { recursive: true });
const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launch.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launch);

const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail && !ok ? ` — ${detail}` : ''}`);
  if (!ok) failures.push(label);
};
const settle = (page, ms = 400) => page.waitForTimeout(ms);
const Q2 = /A line passes through \(0, 4\) and \(3, 2\)/;

const DEVICES = [
  { name: 'desktop', viewport: { width: 1366, height: 768 }, colorScheme: 'light' },
  { name: 'desktop-dark', viewport: { width: 1366, height: 768 }, colorScheme: 'dark' },
  { name: 'tablet', viewport: { width: 900, height: 700 }, colorScheme: 'light' },
  { name: 'phone', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, colorScheme: 'light' },
];

// Every button on the question that goes on, by its name or its class, wherever it stands in the page.
const waysOn = (page) => page.evaluate(() => [...document.querySelectorAll('.mathmaster-question-engine button')]
  .filter((button) => button.getClientRects().length && /next question|you got it|keep going/i.test(`${button.getAttribute('aria-label') || ''} ${button.innerText}`))
  .map((button) => {
    const box = button.getBoundingClientRect();
    const top = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
    return {
      words: button.innerText.replace(/\s+/g, ' ').trim(),
      whole: box.top >= 0 && box.left >= 0 && box.bottom <= innerHeight + 1 && box.right <= innerWidth + 1,
      tall: Math.round(box.height),
      clear: Boolean(top && button.contains(top)),
    };
  }));

for (const { name, ...device } of DEVICES) {
  // A new student's browser each time, so it opens on Q1.
  const closeQ1 = async () => {
    const context = await newSchoolContext(browser, device);
    const page = await context.newPage();
    page.on('pageerror', (error) => check(false, `${name}: page error`, error.message));
    await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1&as=student&studentId=910002&questions=real`, { waitUntil: 'networkidle' });
    await settle(page, 2500);
    await page.getByRole('button', { name: /^(Continue|Resume Question|Start)/ }).first().click();
    for (const wrong of ['1/2', '2/3', '3/5']) {
      const field = page.locator('.mathmaster-question-tool-workspace math-field:visible').first();
      await field.waitFor({ timeout: 20000 });
      await settle(page, 800);
      await field.click();
      await page.keyboard.press('Control+A');
      await page.keyboard.press('Backspace');
      await page.keyboard.type(wrong);
      await settle(page, 300);
      await page.locator('button.mathmaster-bar-submit:visible').first().click();
      await settle(page, 1500);
    }
    check(await page.locator('[data-closed-question-card]:visible').count() === 1, `${name}: Classwork Q1 is closed`);
    return page;
  };
  const onQ2 = async () => Q2.test(await page.locator('body').innerText());

  let page = await closeQ1();
  const found = await waysOn(page);
  check(found.length === 1, `${name}: exactly one button goes on to the next question`, JSON.stringify(found));
  check(/^Next( question)? ?→?$/i.test(found.at(-1)?.words || ''), `${name}: it is the bar's`, JSON.stringify(found));
  check(found.length > 0 && found.every((button) => button.whole && button.clear && button.tall >= 44), `${name}: whole, on screen, at least 44 px, nothing over it`, JSON.stringify(found));
  // The picture is the end of the question, where the card was.
  await page.locator('[data-attempt-results]').first().evaluate((area) => area.scrollIntoView({ block: 'end' }));
  await page.mouse.wheel(0, 400);
  await settle(page, 500);
  await page.screenshot({ path: path.join(SHOTS, `one-next-button-${name}.png`) });

  const opener = page.getByRole('button', { name: /Work View|Enlarge/i }).filter({ visible: true }).first();
  if (await opener.count()) {
    await opener.click();
    await settle(page, 900);
    const inside = await page.locator('.mathmaster-work-view-host[data-open="true"] button', { hasText: /next question/i }).filter({ visible: true }).count();
    check(inside === 0, `${name}: Work View opened again has no second way on`, String(inside));
    await page.screenshot({ path: path.join(SHOTS, `one-next-button-${name}-work-view.png`) });
    await page.keyboard.press('Escape');
    await settle(page, 900);
    check((await waysOn(page)).length === 1, `${name}: closing it leaves the bar's button`, JSON.stringify(await waysOn(page)));
  } else console.log(`note ${name}: no Work View on this closed question`);

  await page.locator('[data-closed-question-card]').first().focus();
  await page.keyboard.press('Enter');
  await settle(page, 1200);
  check(await onQ2(), `${name}: Enter goes on to Classwork Q2`);

  await page.context().close();

  page = await closeQ1();
  await page.locator('.mathmaster-question-engine button[data-way-on="next"]:visible').first().click();
  await settle(page, 1200);
  check(await onQ2(), `${name}: the button goes on to Classwork Q2`);
  await page.context().close();
}

await browser.close();
if (failures.length) {
  console.error(`\n${failures.length} failure(s):\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
console.log('\nOne way on from a closed question: all checks pass.');
