// CLASSWORK NOTES: FILL IN THE WORD
// (docs/plans/2026-12-22-guided-notes-design.md, slice 1).
//
//   npx vite --config tests/browser/classworkNotes.vite.config.mjs --host 127.0.0.1 --port 5199 --strictPort &
//   AUDIT_ORIGIN=http://127.0.0.1:5199 node tests/browser/classworkNotes.mjs
//
// A student: the cards come before the first Classwork question and are never
// a locked door; a wrong word is "not yet", Show me after two; what is filled
// in is there after a reload and behind the Notes button in Classwork and
// Practice; nothing on a DOL; nothing is graded; keyboard only; a 360 px phone;
// 200% text; dark. A teacher: off until ticked, cards by hand and from tips.
//
// Exits non-zero on any failure. Screenshots: tests/browser/artifacts/classworkNotes.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ORIGIN = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5199';
const ARTIFACTS = path.join(path.dirname(fileURLToPath(import.meta.url)), 'artifacts/classworkNotes');
mkdirSync(ARTIFACTS, { recursive: true });
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
const browser = await chromium.launch(launch);
const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail !== '' ? ` — ${String(detail).replace(/\s+/g, ' ')}` : ''}`);
  if (!ok) failures.push(label);
};
const LAPTOP = { width: 1366, height: 768 };
const PHONE = { width: 360, height: 740 };
const context = async (viewport, { textScale = 1, dark = false } = {}) => {
  const made = await browser.newContext({ viewport });
  const page = await made.newPage();
  page.setDefaultTimeout(20000);
  page.on('pageerror', (error) => check(false, 'page error', String(error)));
  if (textScale !== 1) await (await made.newCDPSession(page)).send('Page.setFontSizes', { fontSizes: { standard: 16 * textScale, fixed: 13 * textScale } });
  return {
    page,
    go: async (query) => {
      await page.goto(`${ORIGIN}/tests/browser/classworkNotes.html?${query}`, { waitUntil: 'networkidle' });
      if (dark) await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });
      await page.waitForTimeout(400);
    },
    close: () => made.close(),
  };
};
const fits = async (page, where) => {
  const problems = await page.evaluate(() => {
    const found = [];
    const wide = document.documentElement.clientWidth;
    if (document.documentElement.scrollWidth > wide + 1) found.push('the page scrolls sideways');
    for (const button of document.querySelectorAll('[data-classwork-notes] button')) {
      const box = button.getBoundingClientRect();
      if (box.height < 43.5) found.push(`"${button.textContent || button.ariaLabel}" is ${box.height} px high`);
      if (box.right > wide + 1) found.push(`"${button.textContent}" leaves the screen`);
    }
    return found;
  });
  check(problems.length === 0, `${where}: it all fits`, problems.join('; '));
};
const word = (page, name) => page.locator(`[data-notes-word="${name}"]`).click();
const said = (page) => page.locator('[data-notes-said]').innerText();

{
  const { page, go, close } = await context(LAPTOP);
  await go('opening=1');
  const cards = page.locator('[data-classwork-notes]');
  await cards.waitFor();
  check(await page.locator('[data-notes-start]').innerText() === 'Go to Classwork' && !(await page.getByText('Solve').count()), 'Classwork opens with the notes, and the way on is there from the first card');
  await fits(page, 'laptop');
  await page.screenshot({ path: path.join(ARTIFACTS, 'laptop.png') });
  await word(page, 'solution');
  check(/^Not yet/.test(await said(page)) && !(await page.locator('[data-notes-show]').count()), 'a wrong word: not yet', await said(page));
  await word(page, 'solution');
  check(await page.locator('[data-notes-show]').count() === 1, 'after two misses there is Show me');
  await page.locator('[data-notes-show]').click();
  check(await said(page) === 'The word is equation. Now the next blank.', 'Show me gives the word, and does not say the student found it', await said(page));
  await word(page, 'expressions');
  check(await said(page) === 'Yes, expressions. This card is done.', 'the right word gets a yes', await said(page));
  check(await page.locator('[data-notes-filled]').count() === 2 && !(await page.locator('[data-notes-blank]').count()), 'the finished card reads as a sentence', await page.locator('[data-notes-card]').innerText());
  await page.locator('[data-notes-next]').click();
  await go('opening=1');
  await cards.waitFor();
  check(await page.locator('[data-notes-filled]').count() === 2, 'after a reload the filled-in words are there');
  await page.locator('[data-notes-next]').click();
  await page.locator('[data-notes-next]').click();
  check(await page.locator('[data-notes-start]').innerText() === 'Start Classwork' && /2 blanks are still empty/.test(await page.locator('[data-notes-left]').innerText()), 'the last card says what is empty and lets the student start');
  await page.locator('[data-notes-start]').click();
  await page.locator('[data-notes-control]').waitFor();
  check(!(await cards.count()) && await page.evaluate(() => /Solve/.test(document.body.innerText)), 'then the question, with no notes on it');
  await page.locator('[data-notes-control]').click();
  await page.locator('[data-notes-sheet] [data-classwork-notes]').waitFor();
  check(await page.locator('[data-notes-sheet] [data-notes-filled]').count() === 2, 'the Notes button holds the filled-in notes');
  await page.screenshot({ path: path.join(ARTIFACTS, 'behind-the-notes-button.png') });
  await go('opening=1');
  await page.locator('[data-notes-control]').waitFor();
  check(!(await cards.count()), 'started once, a reload goes straight to the question');
  await go('role=practice');
  await page.locator('[data-notes-control]').click();
  await page.locator('[data-notes-sheet] [data-classwork-notes]').waitFor();
  check(await page.locator('[data-notes-sheet] [data-notes-filled]').count() === 2, 'and in Practice');
  await go('role=dol&opening=1');
  if (await page.locator('[data-notes-control]').count()) await page.locator('[data-notes-control]').click();
  check(!(await cards.count()), 'never on a DOL');
  check(await page.evaluate(() => window.__mmGrades.length) === 0, 'nothing was graded');
  await close();
}
{
  const { page, go, close } = await context(LAPTOP);
  await go('opening=1&support=read');
  await page.locator('[data-classwork-notes]').waitFor();
  // Keyboard only: to the first word, and in.
  for (let press = 0; press < 12 && !(await page.evaluate(() => document.activeElement?.dataset?.notesWord === 'equation')); press += 1) await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  check(await page.locator('[data-notes-filled]').count() === 1, 'the keyboard alone fills a blank');
  const read = page.locator('[data-supported-text-actions] button');
  check(await read.count() === await page.evaluate(() => ('speechSynthesis' in window ? 1 : 0)), 'a student whose plan has Read aloud has it on a card');
  await close();
}
for (const [name, viewport, options] of [['phone', PHONE, {}], ['200% text on the phone', PHONE, { textScale: 2 }], ['dark', PHONE, { dark: true }]]) {
  const { page, go, close } = await context(viewport, options);
  await go('opening=1');
  await page.locator('[data-classwork-notes]').waitFor();
  await fits(page, name);
  await page.screenshot({ path: path.join(ARTIFACTS, `${name.replace(/\W+/g, '-')}.png`) });
  await close();
}
{
  const { page, go, close } = await context(LAPTOP);
  await go('setup=1');
  check(!(await page.locator('[data-notes-on]').isChecked()) && !(await page.locator('[data-notes-lines]').count()), 'a teacher finds it off');
  await page.locator('[data-notes-on]').check();
  await page.locator('[data-notes-from-tips]').click();
  await page.locator('[data-notes-lines]').press('End');
  await page.locator('[data-notes-lines]').pressSequentially('\nA line with no blank.');
  const value = await page.evaluate(() => window.__mmSetup);
  check(value.on === true && value.cards.length === 2 && value.cards[0].startsWith('An [[equation]]'), 'cards from the tips and by hand', JSON.stringify(value));
  check(/Card 2 has no blank/.test(await page.locator('[data-notes-warnings]').innerText()), 'a warning, and nothing is stopped');
  await page.screenshot({ path: path.join(ARTIFACTS, 'teacher.png') });
  await close();
}
await browser.close();
console.log(failures.length ? `\n${failures.length} FAILED:\n- ${failures.join('\n- ')}` : '\nAll passed.');
process.exit(failures.length ? 1 : 0);
