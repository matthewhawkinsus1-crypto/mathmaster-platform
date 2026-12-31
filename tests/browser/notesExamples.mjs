/*
 * FINISH THE EXAMPLE, in a real browser: the student's card and the teacher's
 * side in Pre-Flight, on a laptop and a phone, by keyboard alone.
 *
 *   npx vite --config tests/browser/notesExamples.vite.config.mjs --host 127.0.0.1 --port 5197 --strictPort &
 *   node tests/browser/notesExamples.mjs
 *
 * SHOTS=<folder> also saves pictures.
 */
import assert from 'node:assert/strict';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const origin = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5197';
const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
let passed = 0;
const check = (what, name) => { assert.ok(what, name); passed += 1; console.log(`ok ${name}`); };

try {
  for (const [width, height, device] of [[1366, 768, 'laptop'], [360, 740, 'phone']]) {
    const at = (name) => `${device}: ${name}`;
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 2 });
    const open = async (query, ready) => {
      const page = await context.newPage();
      page.on('pageerror', (error) => { throw error; });
      await page.goto(`${origin}/tests/browser/classworkNotes.html${query}`, { waitUntil: 'networkidle' });
      await page.locator(ready).first().waitFor();
      return page;
    };
    const shot = (page, name) => (process.env.SHOTS ? page.screenshot({ path: `${process.env.SHOTS}/examples-${name}-${device}.png`, fullPage: true }) : null);
    const wide = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);

    /* ------------------------------------------------------- the student */
    let page = await open('?opening=1&examples=1', '[data-notes-card]');
    const said = () => page.locator('[data-notes-said]').innerText();
    const box = () => page.locator('[data-notes-type]');
    const answer = async (typed) => { await box().fill(typed); await box().press('Enter'); };
    for (let card = 0; card < 3; card += 1) await page.locator('[data-notes-next]').click();
    await page.locator('[data-notes-example]').waitFor();
    check(await page.locator('[data-notes-example] p').count() === 7, at('the worked equation, a line for each step'));
    check(await page.locator('[data-notes-blank]').count() === 3 && await page.locator('[data-notes-word]').count() === 0, at('three blanks, and no words to pick from'));
    check(await page.locator('[data-watch-it]').count() === 0 && await page.getByRole('button', { name: /watch it/i }).count() === 0, at('no Watch it on this card'));
    const text = await page.locator('[data-notes-example]').innerText();
    check(!/12/.test(text), at('what is hidden is not on the page'));
    check((await box().boundingBox()).height >= 44, at('the box is big enough to press'));
    await shot(page, 'student-start');
    await answer('');
    check(/Type your answer first/.test(await said()), at('an empty box is not a miss'));
    await answer('2x');
    check(await page.locator('[data-notes-filled]').count() === 1 && /Yes, 2x\. Now the next blank/.test(await said()), at('the right amount goes in'));
    check(await page.evaluate(() => document.activeElement?.hasAttribute('data-notes-type')), at('and the next box is ready to type in'));
    check(await box().inputValue() === '', at('and empty'));
    await answer('-12');
    check(/whole line, with an equals sign/.test(await said()) && await page.locator('[data-notes-show]').count() === 0, at('half a line is told what the blank is, and is not a miss'));
    await page.locator('[data-notes-blank="2"]').press('Enter');
    check(await box().inputValue() === '' && await page.evaluate(() => document.activeElement?.hasAttribute('data-notes-type')), at('another blank can be chosen, and starts empty'));
    await page.locator('[data-notes-blank="1"]').press('Enter');
    await answer('x = -4');
    check(/Not yet/.test(await said()), at('another step’s line is not this one'));
    await answer('3x = 12');
    check(await page.locator('[data-notes-show]').count() === 1, at('after two misses, Show me'));
    await answer('−12 = 3x');
    check(await page.locator('[data-notes-filled]').count() === 2, at('the same line the other way round counts'));
    await answer('x = 1');
    await answer('x = 2');
    await page.locator('[data-notes-show]').press('Enter');
    check(/It is x = -4\. This card is done/.test(await said()) && await box().count() === 0, at('Show me fills it in, and the card is done'));
    check(await page.evaluate(() => document.activeElement?.hasAttribute('data-notes-place')), at('focus goes to the top of the card'));
    check(await wide(page), at('nothing scrolls sideways'));
    await shot(page, 'student-done');
    await page.reload({ waitUntil: 'networkidle' });
    await page.locator('[data-notes-card]').waitFor();
    for (let card = 0; card < 3; card += 1) await page.locator('[data-notes-next]').click();
    check(await page.locator('[data-notes-filled]').count() === 3, at('it is all still there after a reload'));
    check((await page.evaluate(() => window.__mmGrades)).length === 0, at('nothing was graded'));
    await page.close();

    /* ------------------------------------------------------- the teacher */
    page = await open('?setup=1', '[data-notes-on]');
    await page.locator('[data-notes-on]').press('Space');
    const equation = page.locator('[data-notes-equation]');
    const told = () => page.locator('[data-notes-example-said]').innerText();
    await equation.waitFor();
    const add = async (typed) => { await equation.fill(typed); await equation.press('Enter'); };
    await add('3(x - 2) = 12');
    check(/cannot work this one out yet/.test(await told()) && /x \+ 4 = 9, 2x \+ 4 = -8 or 5x \+ 3 = 2x - 9/.test(await told()) && /parentheses/.test(await told()), at('a refused equation says which kinds it takes'));
    check(await page.evaluate(() => !window.__mmSetup.examples), at('and nothing is saved'));
    check(await equation.inputValue() === '3(x - 2) = 12', at('and what was typed stays, to change'));
    await shot(page, 'teacher-refused');
    await add('4x + 7 = 31');
    check(/is a problem in this lesson/.test(await told()) && await page.evaluate(() => !window.__mmSetup.examples), at('a problem on the assignment is refused'));
    await add('5x + 3 = 2x - 9');
    await page.locator('[data-notes-example-made]').waitFor();
    check(await page.locator('[data-notes-hide]').count() === 6 && await page.locator('[data-notes-hide]:checked').count() === 3, at('the steps are worked out, three hidden to start'));
    check(!/usual/.test(await page.locator('[data-classwork-notes-setup]').innerText()), at('one example is enough for notes'));
    await page.locator('[data-notes-hide="3"]').press('Space');
    check(await page.locator('[data-notes-hide]:checked').count() === 4 && await page.locator('[data-notes-hide]:disabled').count() === 2, at('four is the most: the rest cannot be ticked'));
    check(await page.evaluate(() => window.__mmSetup.examples[0].lines[3]) === 'Subtract [[3]] from both sides.', at('what is ticked is what is stored'));
    await add('5x+3=2x-9');
    check(/already have this/.test(await told()) && await page.locator('[data-notes-example-made]').count() === 1, at('the same equation twice is one example'));
    await page.locator('[data-notes-lines]').fill('A [[solution]] makes the equation true.');
    check(await page.evaluate(() => window.__mmSetup.examples.length === 1 && window.__mmSetup.cards.length === 1), at('typing a word card keeps the example'));
    const pick = page.locator('[data-notes-examples-setup]').locator('xpath=..').locator('select').first();
    await pick.selectOption({ index: 1 });
    check(await page.evaluate(() => window.__mmSetup.watch.some(Boolean) && window.__mmSetup.examples.length === 1), at('and so does picking a Watch it example'));
    const words = (count) => page.locator('[data-notes-lines]').fill(Array.from({ length: count }, (_, index) => `Card ${index} has a [[word]].`).join('\n'));
    await words(12);
    check(/the last example is left out/.test(await page.locator('[data-notes-warnings]').innerText()), at('twelve word cards: the teacher is told the example is left out'));
    await words(11);
    check(await page.getByText(/left out/).count() === 0, at('eleven: there is room for it'));
    await page.locator('[data-notes-lines]').fill('A [[solution]] makes the equation true.');
    await page.locator('[data-notes-on]').press('Space');
    await page.locator('[data-notes-on]').press('Space');
    check(await page.evaluate(() => window.__mmSetup.examples.length === 1), at('and so does turning notes off and on'));
    check(await wide(page), at('nothing scrolls sideways for the teacher'));
    await shot(page, 'teacher');
    await page.evaluate(() => window.__mmMakeProblem('5x + 3 = 2x - 9'));
    await page.locator('[data-notes-example-on-assignment]').waitFor();
    check(true, at('an example that has become a problem is named'));
    await page.locator('[data-notes-example-remove]').press('Enter');
    check(await page.locator('[data-notes-example-made]').count() === 0 && /Removed 5x \+ 3 = 2x - 9/.test(await told()), at('and can be removed'));
    await context.close();
  }
  console.log(`${passed} checks passed`);
} finally {
  await browser.close();
}
