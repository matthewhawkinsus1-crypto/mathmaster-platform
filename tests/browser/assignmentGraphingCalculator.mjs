/*
 * THE ASSIGNMENT'S CALCULATOR SETTING, IN A REAL BROWSER (pass 3, PR-25 and
 * PR-26) — real Chromium, 1366×768 and 390×844, the question mounted through
 * QuestionEngine (assignmentGraphingCalculator.html).
 *
 *   npx vite --host 127.0.0.1 --port 5199 --strictPort &
 *   node tests/browser/assignmentGraphingCalculator.mjs
 *
 * An assignment set to "graphing": the work bar's control is named "Graphing
 * calculator" (what the prompt names), opens a calculator a student can type
 * f(x) into, which graphs it and gives the zeros, minimum and maximum and a
 * trace; Enter there never submits the question; Escape closes it and gives
 * focus back, also when it is pressed before focus is in the calculator; on a wide screen the question moves clear of the drawer; the
 * submission records calculatorUsed. Over Work View it is on top and Escape
 * closes only it. Without the setting the keypad drawer opens as before, and
 * the graphing code is never downloaded. Inside an assessment context (a
 * secure SAT item) the engine offers no graphing calculator of its own. On an
 * exit ticket the item with no calculator of its own keeps basic (B-96), an
 * item set to "teacher choice" takes the assignment's with no key points and
 * no verdict, and an item authored "basic" keeps basic.
 */
import assert from 'node:assert/strict';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const origin = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5199';
const launchOptions = {};
if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launchOptions);

const PANEL = '[data-graphing-calculator]';
const KEYPAD = '.mathmaster-calculator-panel';
const BAR = 'button.mathmaster-work-bar-tool';
const url = (query) => `${origin}/tests/browser/assignmentGraphingCalculator.html?${query}`;

const open = async (viewport, query) => {
  const page = await browser.newPage({ viewport });
  const errors = [];
  const requested = [];
  page.on('pageerror', (error) => errors.push(String(error?.message || error)));
  page.on('request', (request) => requested.push(request.url()));
  await page.goto(url(query), { waitUntil: 'networkidle' });
  await page.locator(BAR).first().waitFor();
  return { page, errors, requested };
};
const graphingCodeRequested = (requested) => requested.some((entry) => /AssignmentGraphingCalculator|GraphingCalculatorPanel/.test(entry));
const activeLabel = (page) => page.evaluate(() => document.activeElement?.getAttribute('aria-label') || document.activeElement?.textContent?.trim() || '');

for (const [width, height] of [[1366, 768], [390, 844]]) {
  const at = `${width}x${height}`;
  const { page, errors, requested } = await open({ width, height }, 'calc=graphing');

  // The control a prompt names: "the built-in graphing calculator".
  const opener = page.locator(`${BAR}[aria-label="Graphing calculator"]`);
  assert.equal(await opener.count(), 1, `${at}: the work bar names the graphing calculator`);
  assert.equal(await page.locator(`${BAR}[aria-label="Calculator"]`).count(), 0, `${at}: and offers no second calculator`);
  assert.ok(graphingCodeRequested(requested), `${at}: its code loads for a graphing question`);

  // Open by keyboard: focus in Line 1.
  await opener.focus();
  await page.keyboard.press('Enter');
  await page.locator(PANEL).waitFor();
  await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Line 1');
  assert.equal(await opener.getAttribute('aria-expanded'), 'true', `${at}: the control knows it is open`);
  assert.equal(await page.locator(PANEL).getAttribute('data-graphing-calculator'), width < 720 ? 'fullscreen' : 'floating');

  // Enter f(x): it graphs, and the key points are there, as gray points on the
  // selected line (Desmos-like, phase 2). A power is typed as on test day: the
  // right arrow leaves the exponent.
  const point = (name) => page.locator(`[data-graphing-points] button[aria-label="${name}"]`);
  await page.keyboard.type('f(x)=x^2');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.type('-4');
  await page.waitForSelector('[data-graphing-board="ready"]');
  await point('X-intercept: (2, 0)').waitFor({ timeout: 10000 }).catch(async (error) => {
    console.error(at, 'line 1 =', await page.getByRole('textbox', { name: 'Line 1', exact: true }).inputValue(), '| points:', await page.locator('[data-graphing-points] button').evaluateAll((buttons) => buttons.map((entry) => entry.getAttribute('aria-label'))));
    throw error;
  });
  assert.equal(await page.locator('[data-graphing-key-points]').count(), 1, `${at}: this calculator shows key points`);
  assert.match(await page.locator('[data-graphing-line="1"] [data-graphing-status]').textContent(), /Graphed in blue, numbered 1 on the graph/, `${at}: the line says how it is drawn`);
  assert.equal(await point('X-intercept: (−2, 0)').count(), 1, `${at}: zeros`);
  assert.equal(await point('Y-intercept and minimum: (0, −4)').count(), 1, `${at}: minimum`);
  assert.equal(await page.locator('[data-graphing-point~="maximum"]').count(), 0, `${at}: no maximum`);

  // Enter in a line goes to a new line, and never submits the question.
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Line 2');
  await page.keyboard.type('y=-(x-1)^2');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.type('+3');
  assert.equal(await page.getByRole('textbox', { name: 'Line 2', exact: true }).inputValue(), 'y=-(x-1)^(2)+3');
  await point('Maximum: (1, 3)').waitFor();

  // Where the two lines meet (TL18): x² − 4 = −(x − 1)² + 3 at (1 ± √13)/2. Practice: solution hints are on.
  await point('Intersection of lines 1 and 2: (−1.3028, −2.3028)').waitFor();
  assert.equal(await point('Intersection of lines 1 and 2: (2.3028, 1.3028)').count(), 1, `${at}: where the lines meet`);

  // Trace by tapping the graph (TL18): a tap on line 1 where x = −3 (clear of
  // the gray points) selects it and marks the point there with its
  // coordinates; a drag pans and leaves the trace alone.
  const board = page.locator('[data-graphing-board="ready"]');
  await board.scrollIntoViewIfNeeded();
  const area = await board.boundingBox();
  const view = await board.evaluate((element) => {
    const [, xMin, xMax, yMin, yMax] = element.getAttribute('aria-label').replaceAll('−', '-').match(/x from (-?\d+(?:\.\d+)?) to (-?\d+(?:\.\d+)?), y from (-?\d+(?:\.\d+)?) to (-?\d+(?:\.\d+)?)/).map(Number);
    return { xMin, xMax, yMin, yMax };
  });
  await page.mouse.click(area.x + ((-3 - view.xMin) / (view.xMax - view.xMin)) * area.width, area.y + ((view.yMax - 5) / (view.yMax - view.yMin)) * area.height);
  await page.locator('[data-graphing-trace-label]').waitFor();
  assert.equal(await page.locator('[data-graphing-trace-label]').textContent(), '(−3, 5)', `${at}: the tapped point on line 1`);
  assert.equal(await page.locator('[data-graphing-line="1"]').getAttribute('data-active'), 'true', `${at}: the tapped line is selected`);
  // (JSXGraph's axes keep four hidden points of their own.)
  const markedPoints = () => board.evaluate((element) => [...element.querySelectorAll('ellipse')].filter((dot) => getComputedStyle(dot).display !== 'none').length);
  assert.equal(await markedPoints(), 1, `${at}: the traced point is marked on its line`);
  await page.mouse.move(area.x + area.width * 0.6, area.y + area.height * 0.9);
  await page.mouse.down();
  await page.mouse.move(area.x + area.width * 0.4, area.y + area.height * 0.9, { steps: 6 });
  await page.mouse.up();
  await page.waitForFunction(() => !/x from −10 to 10,/.test(document.querySelector('[data-graphing-board]')?.getAttribute('aria-label') || ''), null, { timeout: 5000 });
  assert.equal(await page.locator('[data-graphing-trace-label]').textContent(), '(−3, 5)', `${at}: a drag pans and leaves the trace alone`);
  await page.locator(PANEL).getByRole('button', { name: 'Default view' }).click();
  await page.waitForFunction(() => /x from −10 to 10,/.test(document.querySelector('[data-graphing-board]')?.getAttribute('aria-label') || ''));

  await page.getByRole('textbox', { name: 'Line 1', exact: true }).focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(() => window.__mmGraded.length), 0, `${at}: Enter in the calculator submitted nothing`);

  // Over the question (phase 7): a 604×604 panel that moves nothing on the page; the whole screen on a phone.
  // On an ordinary assignment it opens at the lower-RIGHT (owner's decision), clear of the answer box; only the
  // STAAR screen opens it at the lower-left, as the test's does (staarModeJourneys.mjs).
  const panelBox = await page.locator(PANEL).boundingBox();
  if (width >= 720) {
    assert.deepEqual([Math.round(panelBox.width), Math.round(panelBox.height)], [604, 604], `${at}: 604×604`);
    assert.deepEqual([Math.round(panelBox.x + panelBox.width), Math.round(panelBox.y + panelBox.height)], [width - 16, height - 16], `${at}: at the lower-right`);
    assert.equal(await page.locator('[data-graphing-switch]').count(), 0, `${at}: no chooser to go back to outside the STAAR screen`);
  } else assert.deepEqual([panelBox.width, panelBox.height], [width, height], `${at}: the whole screen on a phone`);
  const answerOpen = await page.getByLabel('Positive zero').first().boundingBox();

  // A FOCUSED ANSWER BOX IS NEVER BEHIND IT (WCAG 2.4.11). Drag the panel over the answer box, then Tab-focus the
  // box: the panel moves so the box is in view.
  if (width >= 720) {
    const answer = page.getByLabel('Positive zero').first();
    await answer.scrollIntoViewIfNeeded();
    const target = await answer.boundingBox();
    // Grab the header by its title (a button does not start a drag), then put the panel on the box.
    const title = await page.locator(`${PANEL} h2`).boundingBox();
    const grab = { x: title.x + title.width / 2, y: title.y + title.height / 2 };
    await page.mouse.move(grab.x, grab.y);
    await page.mouse.down();
    await page.mouse.move(target.x + 20, grab.y - (panelBox.y - Math.max(16, target.y - 40)), { steps: 8 });
    await page.mouse.up();
    const overlap = (a, b) => a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
    const covering = await page.locator(PANEL).boundingBox();
    assert.ok(overlap(covering, await answer.boundingBox()), `${at}: (set-up) the panel now covers the answer box`);
    await answer.focus();
    // The panel moves off it: clear of it wherever a corner or a place beside it allows, else to the corner that
    // covers least, with the page scrolled to put the box above the panel when it can scroll. Never entirely hidden
    // (2.4.11), and here (a 490px box on a 768px-high window that cannot scroll) most of it, the start included.
    const visibleShare = async () => {
      const [p, b] = [await page.locator(PANEL).boundingBox(), await answer.boundingBox()];
      const hiddenWidth = Math.max(0, Math.min(b.x + b.width, p.x + p.width) - Math.max(b.x, p.x));
      const hiddenHeight = Math.max(0, Math.min(b.y + b.height, p.y + p.height) - Math.max(b.y, p.y));
      return { share: 1 - (hiddenWidth * hiddenHeight) / (b.width * b.height), startShown: b.x < p.x || b.x >= p.x + p.width || b.y + b.height <= p.y || b.y >= p.y + p.height };
    };
    for (let tries = 0; tries < 50 && (await visibleShare()).share < 0.5; tries += 1) await page.waitForTimeout(100);
    const seen = await visibleShare();
    assert.ok(seen.share >= 0.5 && seen.startShown, `${at}: the focused answer box is not behind the calculator (${Math.round(seen.share * 100)}% in view)`);
  }

  // Escape closes it; focus back on the control.
  await page.getByRole('textbox', { name: 'Line 1', exact: true }).focus();
  await page.keyboard.press('Escape');
  await page.waitForFunction((s) => !document.querySelector(s), PANEL);
  const answerClosed = await page.getByLabel('Positive zero').first().boundingBox();
  assert.deepEqual([Math.round(answerOpen.x), Math.round(answerOpen.width)], [Math.round(answerClosed.x), Math.round(answerClosed.width)], `${at}: opening it moved nothing in the question`);
  await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Graphing calculator', null, { timeout: 5000 })
    .catch(async (error) => {
      console.error(at, 'focus after Escape is on', await page.evaluate(() => document.activeElement?.outerHTML?.slice(0, 200)));
      throw error;
    });
  assert.equal(await opener.getAttribute('aria-expanded'), 'false');

  // The lines are kept while the question is open.
  await opener.click();
  await page.locator(PANEL).waitFor();
  assert.equal(await page.getByRole('textbox', { name: 'Line 1', exact: true }).inputValue(), 'f(x)=x^(2)-4', `${at}: lines kept`);
  await page.getByRole('button', { name: 'Close graphing calculator' }).click();
  await page.waitForFunction((s) => !document.querySelector(s), PANEL);
  // close() hands focus back on the next frame, after the panel has gone: wait for it, as for Escape.
  await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Graphing calculator', null, { timeout: 5000 }).catch(() => {});
  assert.equal(await activeLabel(page), 'Graphing calculator', `${at}: Close gives focus back`);

  // The answer, submitted: calculatorUsed is recorded.
  const box = page.getByLabel('Positive zero').first();
  await box.click();
  await page.keyboard.type('2');
  // With the answer complete, Enter in the calculator still submits nothing.
  await opener.click();
  await page.locator(PANEL).waitFor();
  await page.getByRole('textbox', { name: 'Line 1', exact: true }).focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(300);
  assert.equal(await page.evaluate(() => window.__mmGraded.length), 0, `${at}: Enter in the calculator with a complete answer submitted nothing`);
  await page.keyboard.press('Escape');
  await page.waitForFunction((s) => !document.querySelector(s), PANEL);
  await page.locator('button:visible', { hasText: /^Submit/ }).first().click();
  await page.waitForFunction(() => window.__mmGraded.length === 1);
  const graded = await page.evaluate(() => window.__mmGraded[0]);
  assert.equal(graded.supportUsage?.calculatorUsed, true, `${at}: calculatorUsed recorded ${JSON.stringify(graded.supportUsage)}`);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), true, `${at}: no horizontal scroll`);

  await page.screenshot({ path: `tests/browser/artifacts/assignment-graphing-calculator-${width}.png` });
  assert.deepEqual(errors, [], `${at}: no page errors`);
  await page.close();
  console.log(`assignment graphing calculator ${at}: ok`);
}

/*
 * CLOSED AND OPENED AGAIN, THE GRAPH IS STILL DRAWN, AND IS WHAT IT SAYS IT IS.
 *
 * The rows are kept when the panel closes; the board is freed and made again.
 * Reopened, it came back with its axes, its gray points and a description
 * naming every line, and no line until a row was edited (chromebook-day
 * review, finding 20). A line, a vertical line and a shaded inequality: each
 * drawn again where it was, and the description names what is drawn, no more
 * and no less. Twice, by the close button and by Escape.
 */
for (const [width, height] of [[1366, 768], [390, 844]]) {
  const at = `${width}x${height}`;
  const { page, errors } = await open({ width, height }, 'calc=graphing');
  const opener = page.locator(`${BAR}[aria-label="Graphing calculator"]`);
  await opener.click();
  await page.locator(PANEL).waitFor();
  await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Line 1');
  await page.keyboard.type('y=2x+1');
  for (const [number, text] of [[2, 'x=4'], [3, 'y<-x+3']]) {
    await page.keyboard.press('Enter');
    await page.waitForFunction((n) => document.activeElement?.getAttribute('aria-label') === `Line ${n}`, number);
    await page.keyboard.type(text);
  }
  await page.waitForSelector('[data-graphing-board="ready"]');
  // What is drawn (each line's colour and place, the shaded sides) and what the graph says is drawn.
  const picture = () => page.evaluate(() => {
    const board = document.querySelector('[data-graphing-board]');
    const box = board.getBoundingClientRect();
    const shown = (part) => [...board.querySelectorAll(`[data-mm-plane-part="${part}"]`)].filter((element) => {
      const rect = element.getBoundingClientRect();
      return getComputedStyle(element).display !== 'none' && rect.width + rect.height > 0;
    });
    const place = (element) => {
      const rect = element.getBoundingClientRect();
      return [rect.left - box.left, rect.top - box.top, rect.width, rect.height].map(Math.round);
    };
    const said = board.getAttribute('aria-label');
    return {
      lines: shown('line').map((element) => ({ colour: getComputedStyle(element).stroke, place: place(element) })),
      shaded: shown('shade').length,
      named: [...said.matchAll(/line (\d+), .*?, in (\w+)/g)].map((match) => `${match[1]} ${match[2]}`),
    };
  });
  // Drawn and still: the same twice, a moment apart.
  const settled = async () => {
    let last = await picture();
    for (let tries = 0; tries < 20; tries += 1) {
      await page.waitForTimeout(200);
      const now = await picture();
      if (JSON.stringify(now) === JSON.stringify(last)) return now;
      last = now;
    }
    return last;
  };
  const agrees = (seen, when) => {
    assert.deepEqual(seen.named.map((entry) => entry.split(' ')[0]), ['1', '2', '3'], `${at}, ${when}: the description names the three lines`);
    assert.equal(seen.lines.length, seen.named.length, `${at}, ${when}: every line the description names is drawn, and no other`);
    assert.equal(new Set(seen.lines.map((line) => line.colour)).size, new Set(seen.named.map((entry) => entry.split(' ')[1])).size, `${at}, ${when}: in as many colours as it says`);
    assert.equal(seen.shaded, 1, `${at}, ${when}: the inequality's side is shaded`);
  };
  const before = await settled();
  agrees(before, 'first opened');
  for (const [when, close] of [
    ['reopened after the close button', () => page.locator(PANEL).getByRole('button', { name: /^Close/ }).first().click()],
    ['reopened after Escape', async () => { await page.getByRole('textbox', { name: 'Line 1', exact: true }).focus(); await page.keyboard.press('Escape'); }],
  ]) {
    await close();
    await page.locator(PANEL).waitFor({ state: 'detached' });
    await opener.click();
    await page.waitForSelector('[data-graphing-board="ready"]');
    const again = await settled();
    agrees(again, when);
    assert.deepEqual(again.lines, before.lines, `${at}, ${when}: each line where it was`);
  }
  assert.deepEqual(errors, [], `${at}: no page error`);
  await page.close();
  console.log(`closed and opened again, ${at}: the graph is drawn, ok`);
}

// A slow connection: the calculator's code arrives after the student pressed
// the control. It opens with focus in Line 1, and Escape still returns focus.
{
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error?.message || error)));
  let release;
  const held = new Promise((resolve) => { release = resolve; });
  await page.route(/AssignmentGraphingCalculator\.jsx/, async (route) => { await held; await route.continue(); });
  await page.goto(url('calc=graphing'), { waitUntil: 'domcontentloaded' });
  const opener = page.locator(`${BAR}[aria-label="Graphing calculator"]`);
  await opener.waitFor();
  await opener.focus();
  await page.keyboard.press('Enter');
  assert.equal(await page.locator(PANEL).count(), 0, 'held: nothing yet');
  release();
  await page.locator(PANEL).waitFor();
  await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Line 1');
  await page.keyboard.press('Escape');
  await page.waitForFunction((s) => !document.querySelector(s), PANEL);
  await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Graphing calculator', null, { timeout: 5000 });
  assert.deepEqual(errors, [], 'late chunk: no page errors');
  await page.close();
  console.log('assignment graphing calculator, code arriving late: ok');
}

// A closed question: a calculator open when the answer closed it stays as the
// student left it (as the keypad does), and once closed it does not come back
// on its own — not on Enter on the closed card, not on a re-render.
{
  const { page, errors } = await open({ width: 1366, height: 768 }, 'calc=graphing');
  await page.getByLabel('Positive zero').first().click();
  await page.keyboard.type('2');
  const opener = page.locator(`${BAR}[aria-label="Graphing calculator"]`);
  await opener.click();
  await page.locator(PANEL).waitFor();
  await page.evaluate(() => [...document.querySelectorAll('button')].find((button) => /^Submit/.test(button.textContent.trim()) && button.getClientRects().length).click());
  await page.waitForFunction(() => window.__mmGraded.length === 1);
  await page.getByRole('button', { name: 'Close graphing calculator' }).click();
  await page.waitForFunction((s) => !document.querySelector(s), PANEL);
  // close() hands focus back on the next frame, after the panel has gone: wait for it before clicking away. A
  // hand-back landing after the click put Enter on the control, which reopened the calculator (CI, PR #515).
  await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Graphing calculator', null, { timeout: 5000 }).catch(() => {});
  await page.mouse.click(1300, 400);
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1200);
  assert.equal(await page.locator(PANEL).count(), 0, 'closed question: the calculator does not reopen');
  assert.equal(await opener.getAttribute('aria-expanded'), 'false');
  assert.deepEqual(errors, [], 'closed question: no page errors');
  await page.close();
  console.log('closed question: the calculator stays closed, ok');
}

// What to change after a refused line, in the keypad calculator's words (TOOL-8,
// shared since W6-4), shown under the line and said by the polite region; a
// "#" refuses the line instead of graphing what came before it. The lines
// hold only what the student typed: no placeholder "0" or "Error" for a paste
// to land after (W5-4's Clear/Error repair has nothing to repair here).
{
  const { page, errors } = await open({ width: 1366, height: 768 }, 'calc=graphing');
  await page.locator(`${BAR}[aria-label="Graphing calculator"]`).click();
  await page.locator(PANEL).waitFor();
  const line = page.getByRole('textbox', { name: 'Line 1', exact: true });
  const status = page.locator('[data-graphing-line="1"] [data-graphing-status]');
  for (const [text, said] of [
    ['y = (x + 2', 'A bracket is not closed. Add the missing “)”.'],
    ['y = 2x)', 'A “)” has no “(” to match it.'],
    ['y = 2x # 3', 'It could not read “#”. Use x, numbers, + − × ÷, brackets and the function keys.'],
  ]) {
    await line.fill(text);
    await page.waitForFunction(({ s, t }) => document.querySelector(s)?.textContent?.trim() === t, { s: '[data-graphing-line="1"] [data-graphing-status]', t: said });
    assert.equal(await status.getAttribute('data-graphing-status'), 'error', `${text}: refused, not graphed`);
    assert.equal(await line.getAttribute('aria-invalid'), 'true', `${text}: the line is marked invalid`);
    await page.waitForFunction((t) => [...document.querySelectorAll('[data-graphing-calculator] [aria-live="polite"]')].some((node) => node.textContent.includes(t)), said, { timeout: 5000 });
  }
  // Emptied after an error, then a paste: it reads what was pasted.
  await line.fill('');
  await line.focus();
  await page.keyboard.insertText('(2+3)*2');
  await page.waitForFunction((s) => document.querySelector(s)?.textContent?.trim() === '= 10', '[data-graphing-line="1"] [data-graphing-status]');
  assert.equal(await line.inputValue(), '(2+3)*2', 'the line holds the paste and nothing before it');
  // Removing the only line gives an empty one.
  await page.getByRole('button', { name: 'Remove line 1' }).click();
  assert.equal(await page.getByRole('textbox', { name: 'Line 1', exact: true }).inputValue(), '');
  assert.deepEqual(errors, [], 'reasons: no page errors');
  await page.close();
  console.log('assignment graphing calculator: refusals say what to change, ok');
}

// The calculator's code cannot load: the keypad stands in, and the control is named for it.
{
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error?.message || error)));
  await page.route(/AssignmentGraphingCalculator\.jsx/, (route) => route.abort());
  await page.goto(url('calc=graphing'), { waitUntil: 'networkidle' });
  await page.locator(`${BAR}[aria-label="Calculator"]`).waitFor();
  assert.equal(await page.locator(`${BAR}[aria-label="Graphing calculator"]`).count(), 0, 'failed load: not called a graphing calculator');
  await page.locator(`${BAR}[aria-label="Calculator"]`).click();
  await page.locator(KEYPAD).waitFor();
  // The keypad says it stands in (W6-4), never that the question draws graphs.
  assert.equal((await page.locator(`${KEYPAD} [data-calculator-graphing-note]`).textContent()).trim(),
    'The graphing calculator could not load, so this calculator stands in. It does the arithmetic but cannot draw graphs.', 'failed load: the keypad says why it is here');
  assert.doesNotMatch(await page.locator(KEYPAD).innerText(), /drawn in the question/);
  assert.deepEqual(errors, [], 'failed load: no page errors');
  await page.close();
  console.log('assignment graphing calculator, code that cannot load: keypad, ok');
}

// Over Work View: on top, and one Escape closes the calculator only.
{
  const { page, errors } = await open({ width: 1366, height: 768 }, 'calc=graphing&tool=graphing2');
  const modals = () => page.locator('[aria-modal="true"]').count();
  const before = await modals();
  await page.locator('button:has-text("Open Work View")').first().focus();
  await page.keyboard.press('Enter');
  await page.waitForFunction((n) => document.querySelectorAll('[aria-modal="true"]').length > n, before);
  const railOpener = page.locator('[aria-modal="true"] button:visible', { hasText: /Graphing calculator/ }).first();
  await railOpener.focus();
  await page.keyboard.press('Enter');
  await page.locator(PANEL).waitFor();
  await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Line 1');
  const panelBox = await page.locator(PANEL).boundingBox();
  const onTop = await page.evaluate(({ x, y }) => Boolean(document.elementFromPoint(x, y)?.closest('[data-graphing-calculator]')), { x: panelBox.x + panelBox.width / 2, y: panelBox.y + 120 });
  assert.ok(onTop, 'the graphing calculator is drawn above Work View');
  await page.keyboard.press('Escape');
  await page.waitForFunction((s) => !document.querySelector(s), PANEL);
  assert.ok(await modals() > before, 'Work View stays open after the calculator closes');
  await page.waitForFunction(() => Boolean(document.activeElement?.closest('[aria-modal="true"]')), null, { timeout: 5000 }).catch(() => {});
  assert.ok(await page.evaluate(() => Boolean(document.activeElement?.closest('[aria-modal="true"]'))), 'focus is back inside Work View');
  assert.deepEqual(errors, [], 'Work View: no page errors');
  await page.close();
  console.log('assignment graphing calculator over Work View: ok');
}

// Without the setting: the keypad drawer, as before, and no graphing code.
for (const query of ['calc=off', 'calc=inherit', 'calc=scientific']) {
  const { page, errors, requested } = await open({ width: 1366, height: 768 }, query);
  const opener = page.locator(`${BAR}[aria-label="Calculator"]`);
  assert.equal(await opener.count(), 1, `${query}: the work bar's Calculator`);
  await opener.click();
  await page.locator(KEYPAD).waitFor();
  const title = await page.locator(KEYPAD).textContent();
  assert.match(title, query === 'calc=scientific' ? /SCIENTIFIC CALCULATOR/ : /BASIC CALCULATOR/, `${query}: the drawer's mode`);
  assert.equal(await page.locator(PANEL).count(), 0);
  assert.equal(graphingCodeRequested(requested), false, `${query}: the graphing calculator was not downloaded`);
  assert.deepEqual(errors, []);
  await page.close();
  console.log(`no graphing setting (${query}): keypad drawer, ok`);
}

// An assessment context brings its own tools: the engine adds no graphing calculator.
{
  const { page, errors, requested } = await open({ width: 1366, height: 768 }, 'calc=graphing&ctx=sat');
  assert.equal(await page.locator(`${BAR}[aria-label="Graphing calculator"]`).count(), 0, 'secure SAT item: no engine graphing calculator');
  assert.equal(await page.locator(`${BAR}[aria-label="Calculator"]`).count(), 1);
  assert.equal(graphingCodeRequested(requested), false);
  // A host that draws no graphing calculator: the keypad says what it does (W6-4).
  await page.locator(`${BAR}[aria-label="Calculator"]`).click();
  await page.locator(KEYPAD).waitFor();
  assert.equal((await page.locator(`${KEYPAD} [data-calculator-graphing-note]`).textContent()).trim(), 'This calculator does the arithmetic. It cannot draw graphs.', 'assessment context: the keypad line');
  assert.deepEqual(errors, []);
  await page.close();
  console.log('assessment context: unchanged, ok');
}

// Exit ticket: an item with no calculator of its own keeps the basic keypad —
// the assignment's "graphing" may narrow it, never widen it (B-96). An item set
// to "teacher choice" with no choice made takes the assignment's as that
// choice: graph, trace and table, but no zeros, minimum or maximum (the vertex
// an item asks for); nothing about the answer is shown before Submit; an item
// that authored graphing itself keeps the key points; one authored basic keeps basic.
{
  const unauthored = await open({ width: 1366, height: 768 }, 'calc=graphing&role=dol');
  assert.equal(await unauthored.page.locator(`${BAR}[aria-label="Graphing calculator"]`).count(), 0, 'DOL item with no calculator of its own: the assignment does not widen it');
  await unauthored.page.locator(`${BAR}[aria-label="Calculator"]`).click();
  assert.match(await unauthored.page.locator(KEYPAD).textContent(), /BASIC CALCULATOR/, 'DOL item with no calculator of its own keeps basic');
  assert.equal(graphingCodeRequested(unauthored.requested), false, 'and the graphing code is never downloaded');
  assert.deepEqual(unauthored.errors, []);
  await unauthored.page.close();

  const { page, errors } = await open({ width: 1366, height: 768 }, 'calc=graphing&role=dol&mode=teacherChoice');
  await page.locator(`${BAR}[aria-label="Graphing calculator"]`).click();
  await page.locator(PANEL).waitFor();
  // The panel moves the focus into Line 1 on the next frame; keys typed before it go nowhere.
  await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Line 1');
  await page.keyboard.type('f(x)=x^2');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.type('-4');
  await page.waitForSelector('[data-graphing-line="1"] [data-graphing-status="function"]');
  await page.waitForSelector('[data-graphing-board="ready"]');
  // The trace still works, as a handheld's does: the arrow keys move a point along the line.
  await page.locator('[data-graphing-board-frame]').focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await page.waitForFunction(() => document.querySelector('[data-graphing-announcement]')?.textContent === 'Line 1: (2, 0)');
  assert.equal(await page.locator('[data-graphing-key-points]').count(), 0, 'DOL, graphing from the assignment: no key points');
  assert.equal(await page.locator('[data-graphing-points]').count(), 0, 'DOL: no gray points on the selected line');
  assert.equal(await page.locator('[data-graphing-point-hint]').count(), 0);
  assert.doesNotMatch(await page.locator(PANEL).innerText(), /minimum|maximum|zeros|intercept|solution/i, 'DOL: no zeros, minimum or maximum anywhere in the panel');
  assert.doesNotMatch(await page.locator(PANEL).evaluate((panel) => [...panel.querySelectorAll('[aria-label]')].map((element) => element.getAttribute('aria-label')).join(' | ')), /minimum|maximum|intercept|solution/i, 'DOL: nor in any name a screen reader says');
  await page.keyboard.press('Escape');
  await page.getByLabel('Positive zero').first().click();
  await page.keyboard.type('3');
  const text = await page.locator('body').innerText();
  assert.doesNotMatch(text, /\b(correct|incorrect|not quite|try again)\b/i, 'DOL: no verdict before Submit');
  assert.deepEqual(errors, []);
  await page.close();

  // A closed question of an exit ticket that is still open: App releases that
  // one question's feedback (its record is correct or out of tries). Its
  // calculator still lists nothing — a vertex here would answer the next one.
  for (const [query, listed] of [['calc=graphing&role=dol&mode=teacherChoice&released=1', false], ['calc=graphing&role=dol&mode=teacherChoice&review=1', true]]) {
    const run = await open({ width: 1366, height: 768 }, query);
    await run.page.locator(`${BAR}[aria-label="Graphing calculator"]`).click();
    await run.page.locator(PANEL).waitFor();
    // The panel moves the focus into Line 1 on the next frame; keys typed before it go nowhere.
    await run.page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Line 1');
    await run.page.keyboard.type('y=1/2');
    await run.page.keyboard.press('ArrowRight');
    await run.page.keyboard.type('abs(x-4');
    await run.page.keyboard.press('ArrowRight');
    await run.page.keyboard.type('-2');
    assert.equal(await run.page.getByRole('textbox', { name: 'Line 1', exact: true }).inputValue(), 'y=(1)/(2)abs(x-4)-2');
    await run.page.waitForSelector('[data-graphing-line="1"] [data-graphing-status="function"]');
    await run.page.waitForSelector('[data-graphing-board="ready"]');
    if (listed) await run.page.locator('[data-graphing-points] button[aria-label="Minimum: (4, −2)"]').waitFor();
    else await run.page.waitForTimeout(400);
    assert.equal(await run.page.locator('[data-graphing-points]').count(), listed ? 1 : 0, `${query}: gray points`);
    assert.equal(await run.page.locator('[data-graphing-key-points]').count(), listed ? 1 : 0, `${query}: key points ${listed ? 'listed once the exit ticket is released' : 'withheld on a closed question of an open exit ticket'}`);
    assert.deepEqual(run.errors, []);
    await run.page.close();
  }

  const authoredGraphing = await open({ width: 1366, height: 768 }, 'calc=off&role=dol&mode=graphing');
  await authoredGraphing.page.locator(`${BAR}[aria-label="Graphing calculator"]`).click();
  await authoredGraphing.page.locator(PANEL).waitFor();
  // The panel moves the focus into Line 1 on the next frame; keys typed before it go nowhere.
  await authoredGraphing.page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Line 1');
  await authoredGraphing.page.keyboard.type('f(x)=x^2');
  await authoredGraphing.page.keyboard.press('ArrowRight');
  await authoredGraphing.page.keyboard.type('-4');
  await authoredGraphing.page.locator('[data-graphing-points] button[aria-label="X-intercept: (2, 0)"]').waitFor();
  await authoredGraphing.page.close();

  const authored = await open({ width: 1366, height: 768 }, 'calc=graphing&role=dol&mode=basic');
  assert.equal(await authored.page.locator(`${BAR}[aria-label="Calculator"]`).count(), 1, 'DOL item authored basic keeps basic');
  await authored.page.locator(`${BAR}[aria-label="Calculator"]`).click();
  assert.match(await authored.page.locator(KEYPAD).textContent(), /BASIC CALCULATOR/);
  await authored.page.close();
  console.log('exit ticket: assignment setting with the stricter rule, ok');
}

// AN ESCAPE BEFORE FOCUS IS IN THE CALCULATOR (WCAG 2.1.1). Focus goes into Line 1 a frame after it opens; an
// Escape before that lands on the button that opened it, and closes the calculator, nothing behind it. Shown with
// that frame held back, on a question and over Work View.
{
  const { page, errors } = await open({ width: 1366, height: 768 }, 'calc=graphing&tool=graphing2');
  const modals = () => page.locator('[aria-modal="true"]').count();
  await page.evaluate(() => { window.__heard = 0; document.addEventListener('keydown', (event) => { if (event.key === 'Escape') window.__heard += 1; }); });
  const escapeEarly = async (opener, where) => {
    await opener.focus();
    await page.evaluate(() => {
      const request = window.requestAnimationFrame;
      const held = [];
      window.requestAnimationFrame = (callback) => held.push(callback);
      window.__releaseFrames = () => { window.requestAnimationFrame = request; held.forEach((callback) => request.call(window, callback)); };
    });
    await page.keyboard.press('Enter');
    await page.locator(PANEL).waitFor({ state: 'attached' });
    assert.ok(await opener.evaluate((button) => button === document.activeElement), `${where}: focus is still on the button`);
    const before = [await modals(), await page.evaluate(() => window.__heard)];
    await page.keyboard.press('Escape');
    assert.equal(await page.locator(PANEL).count(), 0, `${where}: an Escape before focus is in the calculator closes it`);
    await page.evaluate(() => window.__releaseFrames());
    await page.evaluate(() => new Promise((done) => { requestAnimationFrame(() => requestAnimationFrame(done)); }));
    assert.ok(await opener.evaluate((button) => button === document.activeElement), `${where}: focus stays on the button that opened it`);
    assert.deepEqual([await modals(), await page.evaluate(() => window.__heard)], before, `${where}: nothing behind it closes or hears that Escape`);
  };
  await escapeEarly(page.locator(`${BAR}[aria-label="Graphing calculator"]`), 'on a question');
  const none = await modals();
  await page.locator('button:has-text("Open Work View")').first().focus();
  await page.keyboard.press('Enter');
  await page.waitForFunction((n) => document.querySelectorAll('[aria-modal="true"]').length > n, none);
  await page.waitForTimeout(200);
  await escapeEarly(page.locator('[aria-modal="true"] button:visible', { hasText: /calculator/i }).first(), 'over Work View');
  // The calculator closed, Escape is Work View's again.
  await page.keyboard.press('Escape');
  await page.waitForFunction((n) => document.querySelectorAll('[aria-modal="true"]').length === n, none);
  // With nothing held back and nothing waited for: Enter, then Escape 0 to 900 ms later, the page slowed 12 times.
  // (The calculator once opened a moment after its button was pressed: an Escape between the two was lost.)
  await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: 12 });
  const opener = page.locator(`${BAR}[aria-label="Graphing calculator"]`);
  const stayedOpen = [];
  for (const after of [0, 0, 0, 10, 20, 40, 80, 150, 450, 900]) {
    await opener.focus();
    await page.keyboard.press('Enter');
    if (after) await page.waitForTimeout(after);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(1500);
    if (await page.locator(PANEL).count()) {
      stayedOpen.push(after);
      await page.locator(PANEL).getByRole('button', { name: 'Close graphing calculator' }).click();
      await page.waitForFunction((s) => !document.querySelector(s), PANEL);
    } else assert.ok(await opener.evaluate((button) => button === document.activeElement), `Escape ${after} ms after opening: focus is on the button`);
    await page.waitForTimeout(300);
  }
  assert.deepEqual(stayedOpen, [], 'ms after opening at which one Escape left the calculator open, page slowed 12 times');
  assert.deepEqual(errors, []);
  await page.close();
  console.log('Escape before focus is in the calculator: ok');
}

await browser.close();
console.log('assignmentGraphingCalculator: all checks passed');
