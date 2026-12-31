/*
 * WHO FINISHED THE NOTES, in a real browser (notesProgressMain.jsx): laptop and phone, by keyboard alone.
 *
 *   npx vite --config tests/browser/notesWatchIt.vite.config.mjs --host 127.0.0.1 --port 5197 --strictPort &
 *   node tests/browser/notesProgress.mjs
 */
import assert from 'node:assert/strict';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const origin = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5197';
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
let passed = 0;
const check = (what, name) => { assert.ok(what, name); passed += 1; console.log(`ok ${name}`); };

try {
  for (const [width, height, device] of [[1366, 768, 'laptop'], [360, 740, 'phone']]) {
    const open = async (query = '') => {
      const page = await browser.newPage({ viewport: { width, height } });
      page.on('pageerror', (error) => { throw error; });
      await page.goto(`${origin}/tests/browser/notesProgress.html${query}`, { waitUntil: 'networkidle' });
      await page.locator('[data-notes-progress]').waitFor();
      return page;
    };
    const line = (page) => page.locator('[data-notes-progress-line]').innerText();
    const at = (name) => `${device}: ${name}`;

    let page = await open();
    check(await page.evaluate(() => window.__asked) === undefined, at('nothing is asked until the teacher presses the button'));
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await page.locator('[data-notes-progress-list]').waitFor();
    check(await line(page) === '1 of 6 finished. 1 started. 3 not started yet. 1 not known.', at('the counts, in one line'));
    const rows = (await page.locator('[data-notes-progress-list] li').allInnerTexts()).map((row) => row.replace(/\s*\n\s*/g, ': '));
    assert.deepEqual(rows, [
      'Reyes-Holt, Caspian Alexander-Montgomery: Not started yet', 'Tran, Anneliese: Not started yet', 'A student not on this list yet: Not started yet',
      'Okonjo, Bram: Not known',
      'Farrow, Ximena: Started · 2 of 3 blanks', 'Lindqvist, Tobiah: Finished · used Show me once',
    ]);
    check(true, at('who has not started comes first, and Show me is said'));
    check(await page.getByText('Ask the student.').count() === 1, at('and what "not known" means'));
    check(await page.evaluate(() => document.activeElement?.innerText) === 'Refresh', at('focus stays on the button'));
    await page.keyboard.press('Enter');
    await page.getByText('2 of 6 finished. 0 started. 3 not started yet. 1 not known.').waitFor();
    check(true, at('Refresh asks again'));
    check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), at('nothing scrolls sideways'));
    await page.close();

    page = await open('?fail=1');
    await page.locator('[data-notes-progress-ask]').click();
    await page.getByRole('alert').waitFor();
    check(/could not be reached/.test(await page.getByRole('alert').innerText()), at('a failure is said'));
    await page.locator('[data-notes-progress-ask]').click();
    await page.locator('[data-notes-progress-list]').waitFor();
    check(await page.getByRole('alert').count() === 0, at('and the same button tries again'));
    await page.close();

    page = await open('?none=1');
    await page.locator('[data-notes-progress-ask]').click();
    await page.getByText('This assignment has no notes now.').waitFor();
    check(await page.locator('[data-notes-progress-list]').count() === 0, at('notes turned off since: nobody is listed'));
    await page.close();
  }
  console.log(`\nAll ${passed} passed.`);
} finally { await browser.close(); }
