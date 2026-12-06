// DRAWN QUESTION FIGURES IN THE REAL QUESTION ENGINE.
//
//   npx vite --host 127.0.0.1 --port 5199 --strictPort &
//   AUDIT_ORIGIN=http://127.0.0.1:5199 node tests/browser/questionFigures.mjs
//
// At 1440×900 and 390×844, light and dark: each sample question
// (tests/platform/fixtures/questionFiguresSample.json) draws one figure,
// role="img" named by its description, no wider than its column, with no
// sideways page scroll; the triangle shows this student's numbers; the figure
// opens in Work View where the screen offers it. Also the printed worksheet's
// rendering of all three. Exits non-zero on any failure.
//
// Screenshots: ARTIFACTS_DIR, else tests/browser/artifacts/questionFigures.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { screenshotKeepingTouch } from './support/touchEmulation.mjs';

const ORIGIN = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5199';
const ARTIFACTS = process.env.ARTIFACTS_DIR || path.join(path.dirname(fileURLToPath(import.meta.url)), 'artifacts/questionFigures');
mkdirSync(ARTIFACTS, { recursive: true });
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
const browser = await chromium.launch(launch);

const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures.push(label);
};

const DEVICES = [
  { name: 'chromebook-1440', viewport: { width: 1440, height: 900 } },
  { name: 'phone-390', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
];
const QUESTIONS = ['triangle', 'angles', 'rectangle'];

for (const device of DEVICES) {
  for (const theme of ['light', 'dark']) {
    const context = await browser.newContext({ viewport: device.viewport, deviceScaleFactor: 2, isMobile: device.isMobile, hasTouch: device.hasTouch, colorScheme: theme });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(String(error)));
    for (const q of QUESTIONS) {
      const label = `${device.name} ${theme} ${q}`;
      await page.goto(`${ORIGIN}/tests/browser/questionFigures.html?q=${q}&theme=${theme}`);
      const figure = page.locator('svg[data-question-figure]');
      await figure.first().waitFor({ timeout: 30000 });
      check(await figure.count() === 1, `${label}: one figure`);
      const name = await figure.first().getAttribute('aria-label');
      check((await figure.first().getAttribute('role')) === 'img' && Boolean(name), `${label}: role="img" with its description`, name || '');
      const box = await figure.first().boundingBox();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      check(overflow <= 0, `${label}: no sideways scroll`, `overflow ${overflow}px`);
      check(box.width <= device.viewport.width - 16, `${label}: fits the column`, `${Math.round(box.width)}px`);
      const fontPx = await page.evaluate(() => {
        const text = document.querySelector('svg[data-question-figure] text[data-figure-part="side"], svg[data-question-figure] text[data-figure-part="angle"]');
        return text ? text.getBoundingClientRect().height : 0;
      });
      check(fontPx >= 13, `${label}: labels readable`, `${fontPx.toFixed(1)}px tall`);
      const stroke = await page.evaluate(() => getComputedStyle(document.querySelector('svg[data-question-figure]')).color);
      check(theme === 'dark' ? !/rgb\(0, 0, 0\)/.test(stroke) : true, `${label}: lines follow the theme's text colour`, stroke);
      if (q === 'triangle') {
        const sides = await page.locator('svg[data-question-figure] text[data-figure-part="side"]').allTextContents();
        const prompt = await page.locator('.mathmaster-question-prompt').first().textContent();
        const n = /perimeter of the triangle is (\d+)x/.exec(prompt)?.[1];
        check(Boolean(n) && sides.length === 3 && !sides.join(' ').includes('{{'), `${label}: this student's numbers`, `${sides.join(' | ')} · perimeter ${n}x`);
      }
      // From the top, the whole page: a scrolled phone shot puts the figure under the sticky task bar.
      await page.evaluate(() => window.scrollTo(0, 0));
      await screenshotKeepingTouch(page, { path: path.join(ARTIFACTS, `${q}-${device.name}-${theme}.png`), fullPage: Boolean(device.isMobile) });
    }
    if (device.name === 'chromebook-1440' && theme === 'light') {
      // Work View: the question's opener; the figure is inside it, as a static graph is.
      await page.goto(`${ORIGIN}/tests/browser/questionFigures.html?q=triangle`);
      const opener = page.getByRole('button', { name: /Open Work View/ }).first();
      if (await opener.count()) {
        // By keyboard: on a desktop the sticky task bar sits over the opener's hit area.
        await opener.focus();
        await page.keyboard.press('Enter');
        const inWorkView = page.locator('[role="dialog"] svg[data-question-figure]');
        await inWorkView.first().waitFor({ timeout: 10000 }).catch(() => {});
        check(await inWorkView.count() === 1, 'Work View shows the figure');
        await screenshotKeepingTouch(page, { path: path.join(ARTIFACTS, 'triangle-work-view-chromebook-1440.png') });
        await page.keyboard.press('Escape');
      } else {
        check(false, 'Work View opener offered beside the figure');
      }
      await page.goto(`${ORIGIN}/tests/browser/questionFigures.html?print=1`);
      await page.locator('[data-print-preview] svg[data-question-figure]').nth(2).waitFor({ timeout: 10000 });
      check(await page.locator('[data-print-preview] svg[data-question-figure]').count() === 3, 'the worksheet prints all three figures');
      await screenshotKeepingTouch(page.locator('[data-print-preview]'), { path: path.join(ARTIFACTS, 'worksheet-print.png') });
    }
    check(errors.length === 0, `${device.name} ${theme}: no page errors`, errors.join(' | '));
    await context.close();
  }
}

await browser.close();
if (failures.length) {
  console.log(`\n${failures.length} failure(s)`);
  process.exit(1);
}
console.log('\nall passed');
