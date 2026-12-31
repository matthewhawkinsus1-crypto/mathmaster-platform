// "Watch it" on a note card, in a real browser, with the switches it needs on:
//
//   npx vite --config tests/browser/notesWatchIt.vite.config.mjs --host 127.0.0.1 --port 5197 --strictPort &
//   node tests/browser/notesWatchIt.mjs
//
// A student: the button is on the card with an example and on no other; nothing
// is fetched before the press; it plays by itself to the end, pauses, slows,
// stops moving; the card comes back as it was; keyboard only; reduced motion; a
// 360 px phone; 200% text; dark; behind the Notes button; nothing graded or
// kept. A teacher: only questions whose example moves are offered.
//
// Exits non-zero on any failure. Screenshots: tests/browser/artifacts/notesWatchIt.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ORIGIN = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5197';
const ARTIFACTS = path.join(path.dirname(fileURLToPath(import.meta.url)), 'artifacts/notesWatchIt');
mkdirSync(ARTIFACTS, { recursive: true });
const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
const browser = await chromium.launch(launch);
const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail !== '' ? `: ${String(detail).replace(/\s+/g, ' ')}` : ''}`);
  if (!ok) failures.push(label);
};
const open = async ({ width = 1366, height = 768, textScale = 1, dark = false, still = false, query = 'opening=1&watch=1' } = {}) => {
  const context = await browser.newContext({ viewport: { width, height }, reducedMotion: still ? 'reduce' : 'no-preference' });
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  page.on('pageerror', (error) => check(false, 'page error', String(error)));
  const fetched = [];
  page.on('request', (request) => fetched.push(new URL(request.url()).pathname));
  if (textScale !== 1) await (await context.newCDPSession(page)).send('Page.setFontSizes', { fontSizes: { standard: 16 * textScale, fixed: 13 * textScale } });
  await page.goto(`${ORIGIN}/tests/browser/classworkNotes.html?${query}`, { waitUntil: 'networkidle' });
  if (dark) await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });
  return { page, fetched, close: () => context.close(), shot: (name) => page.screenshot({ path: path.join(ARTIFACTS, `${name}.png`) }) };
};
const place = (page) => page.locator('[data-notes-watch] [data-example-progress]').innerText();
const focused = (page) => page.evaluate(() => document.activeElement?.innerText || document.activeElement?.tagName || '');
const secondCard = async (page) => { await page.locator('[data-classwork-notes]').waitFor(); await page.locator('[data-notes-next]').click(); };
const press = async (page) => { await page.locator('[data-notes-watch-it]').click(); await page.locator('[data-notes-watch] [data-worked-example-player]').waitFor(); };
const drafts = (page) => page.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()));

{
  const { page, fetched, close, shot } = await open();
  await page.locator('[data-classwork-notes]').waitFor();
  check(!(await page.locator('[data-notes-watch-it]').count()), 'a card with no example has no button');
  await secondCard(page);
  await page.locator('[data-notes-word="slope"]').click();
  check(await page.locator('[data-notes-watch-it]').innerText() === '▶ Watch it', 'the card with one has Watch it');
  check(!fetched.some((file) => /NotesWatch|noteExamples|WorkedExamplePlayer/.test(file)), 'nothing of it is fetched before the press');
  const before = await drafts(page);
  await press(page);
  check(!(await page.locator('[data-notes-card]').count()) && !(await page.locator('[data-notes-next]').isVisible()), 'the example takes the card\'s place, with one Back and one Next');
  check(!(await page.locator('[data-notes-said]').isVisible()), 'and nothing about the card is left under it');
  check(await focused(page) === 'Watch one worked out', 'focus goes to its name', await focused(page));
  check(await page.locator('[data-moving-play]').getAttribute('data-moving-play') === 'pause', 'it is playing');
  await page.waitForFunction(() => /^2 of/.test(document.querySelector('[data-notes-watch] [data-example-progress]').innerText));
  await page.locator('[data-moving-play]').click();
  const paused = await place(page);
  await page.waitForTimeout(3500);
  check(await place(page) === paused && await page.locator('[data-moving-play]').innerText() === 'Play', 'Pause holds it', paused);
  await page.locator('[data-moving-again]').click();
  check(await page.locator('[data-moving-again]').innerText() === 'Watch this step again', 'a step can be watched again');
  await page.locator('[data-moving-words-list] summary').click();
  await page.locator('[data-moving-slower]').check();
  await page.locator('[data-moving-still]').check();
  check(!(await page.locator('[data-moving-play]').count()), 'No movement stops it');
  await page.locator('[data-moving-still]').uncheck();
  await page.locator('[data-moving-slower]').uncheck();
  await shot('laptop');
  // Movement allowed again, the step finishes first.
  await page.locator('[data-moving-play="play"]').click();
  await page.locator('[data-notes-watch] [data-example-your-turn]').waitFor({ timeout: 30000 });
  check(await page.locator('[data-example-next]').innerText() === 'Back to the note', 'it plays to its end, and the last button is Back to the note');
  await page.locator('[data-example-next]').click();
  await page.waitForTimeout(200);
  check(/Notes · 2 of 3/.test(await page.locator('[data-notes-place]').innerText()) && await page.locator('[data-notes-card]').count() === 1 && await focused(page) === '▶ Watch it', 'the card is back, and focus with it');
  check(await drafts(page) === before, 'nothing about watching is kept');
  await page.locator('[data-notes-next]').click();
  check(!(await page.locator('[data-notes-watch-it]').count()), 'a question no longer in the lesson gives no button');
  await page.locator('[data-notes-start]').click();
  await page.locator('[data-notes-control]').click();
  await page.locator('[data-notes-sheet] [data-notes-next]').click();
  await press(page);
  check(await page.locator('[data-notes-sheet] [data-notes-watch]').count() === 1, 'and behind the Notes button');
  await shot('behind-the-notes-button');
  check(await page.evaluate(() => window.__mmGrades.length) === 0, 'nothing was graded');
  await close();
}
{
  const { page, close } = await open();
  await secondCard(page);
  for (let step = 0; step < 14 && await focused(page) !== '▶ Watch it'; step += 1) await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await page.locator('[data-notes-watch] [data-worked-example-player]').waitFor();
  for (let step = 0; step < 14 && await focused(page) !== 'Pause'; step += 1) await page.keyboard.press('Tab');
  await page.keyboard.press('Space');
  check(await focused(page) === 'Play', 'the keyboard alone opens and pauses it', await focused(page));
  for (let step = 0; step < 14 && await focused(page) !== 'Close'; step += 1) await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(200);
  check(await focused(page) === '▶ Watch it', 'and closes it');
  await close();
}
{
  const { page, close } = await open({ still: true });
  await secondCard(page);
  await press(page);
  await page.waitForTimeout(3000);
  check(!(await page.locator('[data-moving-play]').count()) && /^1 of/.test(await place(page)), 'a device that asks for less motion: nothing starts');
  await page.locator('[data-example-next]').click();
  check(/^2 of/.test(await place(page)), 'and each finished step is one press');
  await close();
}
for (const [name, options] of [['phone', { width: 360, height: 740 }], ['200% text on the phone', { width: 360, height: 740, textScale: 2 }], ['dark', { width: 360, height: 740, dark: true }]]) {
  const { page, close, shot } = await open(options);
  await secondCard(page);
  await press(page);
  await page.waitForFunction(() => /^2 of/.test(document.querySelector('[data-notes-watch] [data-example-progress]').innerText));
  await page.locator('[data-moving-play]').click();
  const problems = await page.evaluate(() => {
    const wide = document.documentElement.clientWidth;
    const found = document.documentElement.scrollWidth > wide + 1 ? ['the page scrolls sideways'] : [];
    for (const button of document.querySelectorAll('[data-notes-watch] button')) {
      const box = button.getBoundingClientRect();
      if (box.height < 43.5) found.push(`"${button.innerText}" is ${box.height} px high`);
      if (box.right > wide + 1) found.push(`"${button.innerText}" leaves the screen`);
    }
    return found;
  });
  check(!problems.length, `${name}: it all fits`, problems.join('; '));
  await shot(name.replace(/\W+/g, '-'));
  await close();
}
// DOES WATCHING COUNT AS HELP? (Q726) What a submitted try records, three ways.
for (const [label, atTheStart, onTheQuestion, helped] of [
  ['nothing watched', false, false, false],
  ['watched at the start of Classwork: not marked as help', true, false, false],
  ['watched from Notes on the question: marked as help', false, true, true],
]) {
  const { page, close } = await open({ query: 'opening=1&watch=1&ask=plain' });
  await secondCard(page);
  if (atTheStart) { await press(page); await page.locator('[data-notes-watch-close]').click(); }
  await page.locator('[data-notes-start]').click();
  await page.locator('[data-notes-control]').click();
  await page.locator('[data-notes-sheet] [data-notes-next]').click();
  if (onTheQuestion) { await press(page); await page.locator('[data-notes-watch-close]').click(); }
  await page.keyboard.press('Escape');
  await page.locator('[data-notes-sheet]').waitFor({ state: 'detached' });
  await page.locator('main input:not([type="checkbox"]), main math-field').first().click();
  await page.keyboard.type('4');
  await page.locator('.mathmaster-bar-submit').click();
  await page.waitForFunction(() => window.__mmGrades.length === 1);
  const [{ isCorrect, supportUsage }] = await page.evaluate(() => window.__mmGrades);
  check(isCorrect === true && (supportUsage?.workedExampleUsed === true) === helped, label, `right ${isCorrect}, example used ${supportUsage?.workedExampleUsed === true}`);
  await close();
}
{
  const { page, close } = await open({ query: 'role=dol&opening=1&watch=1' });
  check(!(await page.locator('[data-notes-watch-it]').count()), 'never on a DOL');
  await close();
}
{
  const { page, close, shot } = await open({ query: 'setup=1' });
  await page.locator('[data-notes-on]').check();
  await page.locator('[data-notes-lines]').fill('To undo adding, [[subtract]] on both sides.\nA [[solution]] makes it true.');
  const choices = page.locator('[data-notes-watch-choice]');
  await choices.first().waitFor();
  const offered = await choices.first().locator('option').allInnerTexts();
  check(offered.length === 2 && offered[0] === 'No Watch it button' && /^Classwork question 2\. Plays: Solve .+ for x$/.test(offered[1]), 'a teacher is offered only the question whose example moves', offered.join(' | '));
  check(!(await page.evaluate(() => window.__mmSetup.watch.some(Boolean))), 'and no card has one until it is picked');
  await choices.first().selectOption('q2');
  await page.locator('[data-notes-lines]').fill('A new [[card]] in front.\nTo undo adding, [[subtract]] on both sides.\nA [[solution]] makes it true.');
  check(await page.evaluate(() => window.__mmSetup.watch.join()) === ',q2,', 'a card added in front leaves the example with its own card', await page.evaluate(() => window.__mmSetup.watch.join()));
  await shot('teacher');
  await page.evaluate(() => window.__mmMoveToDol());
  await page.locator('[data-notes-watch-lost]').waitFor();
  check(/^Card 2 has no Watch it button now/.test(await page.locator('[data-notes-watch-lost]').innerText()), 'the question is moved to the DOL: the teacher is told which card lost its example');
  check(!(await page.evaluate(() => window.__mmSetup.watch.some(Boolean))), 'and the old pick is not kept to be saved');
  await close();
}
await browser.close();
console.log(failures.length ? `\n${failures.length} FAILED:\n- ${failures.join('\n- ')}` : '\nAll passed.');
process.exit(failures.length ? 1 : 0);
