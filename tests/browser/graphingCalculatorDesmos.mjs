/*
 * THE DESMOS-LIKE CALCULATOR IN A REAL BROWSER
 * (docs/plans/2026-12-05-desmos-like-calculator.md) — real Chromium at
 * 1440×900 (a Chromebook-class screen: the 604×604 floating panel) and
 * 390×844 (a phone: full screen), light and dark, and at 1366×768.
 *
 *   npx vite --host 127.0.0.1 --port 5199 --strictPort &
 *   node tests/browser/graphingCalculatorDesmos.mjs
 *   SHOTS=docs/screenshots/claude/graphing-calculator-desmos-6-20261207 node tests/browser/graphingCalculatorDesmos.mjs
 *
 * PHASE 1, the core STAAR technique, end to end: type y = 2x + 3 and y = 7,
 * select a line, tap the gray intersection and read (2, 7); tap the other
 * line on the graph and see its own points; type an equation,
 * 2(x + 4) = 3(x + 9), set a window that reaches its solution, tap it and
 * read (−19, −30), then split it into two lines and find the same point; no
 * gray points where the policy turns them off.
 *
 * PHASE 2, the test-day layout and typing: the list beside the graph (above
 * it on a phone); a fraction typed with "/" and a power with "^", drawn as
 * math, the cursor staying inside until the right arrow; the on-screen keys
 * in three tabs; undo, redo, clear all; hide and show a line; a line's
 * colour; Graph settings (the window), zoom and Default view; a table; trace
 * by tapping a line and by the arrow keys; hide and show the list; every
 * control at least 44px.
 *
 * PHASE 3, tables and points: a table made from a line, with an x column to
 * type in; a table of typed points, plotted; points typed on a line; Zoom to
 * fit; a tapped point's coordinates.
 *
 * PHASE 4, inequalities and restrictions: a shaded side with a dashed or solid
 * edge, two regions overlapping, a line drawn only where its restriction
 * holds, and no crossing of two boundaries where solution hints are off.
 *
 * PHASE 5, sliders and named functions: y = mx + b offers sliders for m and
 * b; a slider writes its own line; f(x) = … is used on another line.
 *
 * PHASE 6, a fit to a table: y1 ~ mx1 + b shows m, b, r² and r and draws the
 * line; it follows the table; and it is not worked out where key points are
 * off.
 *
 * PHASE 7, opening like the STAAR test's: the 604×604 panel at the
 * lower-left, its header (the title, Full size, Close), resized from its
 * corner handle by dragging or by arrow keys, full size and back, moved by
 * its title, never off screen and never too small to use.
 */
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const origin = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5199';
const shots = process.env.SHOTS || '';
if (shots) mkdirSync(shots, { recursive: true });
const launchOptions = {};
if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launchOptions);

const PANEL = '[data-graphing-calculator]';
const url = (query) => `${origin}/tests/browser/graphingCalculatorDesmos.html?${query}`;
const line = (page, n) => page.getByRole('textbox', { name: `Line ${n}`, exact: true });
// The list hands focus on at the next frame (after a row is added or removed). A fill waits for that, so it
// replaces the line instead of landing beside a cursor that focus has just put back (seen in CI, PR #742).
const settle = (page) => page.evaluate(() => new Promise((resolve) => { requestAnimationFrame(() => requestAnimationFrame(resolve)); }));
const fill = async (page, n, text) => {
  await settle(page);
  await line(page, n).fill(text);
};
const row = (page, n) => page.locator(`[data-graphing-line="${n}"]`);
const point = (page, name) => page.locator(`[data-graphing-points] button[aria-label="${name}"]`);
const button = (page, name) => page.locator(PANEL).getByRole('button', { name, exact: true });
const shot = async (page, name) => {
  if (shots) await page.screenshot({ path: path.join(shots, `${name}.png`) });
};
// Add opens a menu: a line, or a table.
const add = async (page, what) => {
  const rows = await page.locator('[data-graphing-line]').count();
  await page.locator('[data-graphing-add]').click();
  await page.locator(`[data-graphing-add-${what}]`).click();
  // The calculator moves the focus into the new row on the next animation frame. Wait for it before
  // typing: on a slow runner the first keys otherwise land on the closing menu (CI, #748 and main 4f93ea15a).
  // The NEW row, not just some row: after a line is removed the focus is already in another one, and a
  // wait for "a row has it" passes at once and the keys go to the old row.
  await page.waitForFunction((next) => document.activeElement?.closest('[data-graphing-line]')?.getAttribute('data-graphing-line') === String(next), rows + 1, { timeout: 15000 });
};
const cell = (page, n, name) => page.locator(`[data-graphing-line="${n}"] [data-cell="${name}"]`);
const said = (page, text) => page.waitForFunction((t) => document.querySelector('[data-graphing-announcement]')?.textContent === t, text);

// The view on screen, read from the graph's own description.
const viewOf = (page) => page.evaluate(() => {
  const label = document.querySelector('[data-graphing-board]').getAttribute('aria-label').replaceAll('−', '-');
  const [, xMin, xMax, yMin, yMax] = label.match(/x from (-?\d+(?:\.\d+)?) to (-?\d+(?:\.\d+)?), y from (-?\d+(?:\.\d+)?) to (-?\d+(?:\.\d+)?)/).map(Number);
  return { xMin, xMax, yMin, yMax };
});
const waitForView = (page, test) => page.waitForFunction((source) => {
  const label = document.querySelector('[data-graphing-board]')?.getAttribute('aria-label')?.replaceAll('−', '-') || '';
  const match = label.match(/x from (-?\d+(?:\.\d+)?) to (-?\d+(?:\.\d+)?), y from (-?\d+(?:\.\d+)?) to (-?\d+(?:\.\d+)?)/);
  // eslint-disable-next-line no-new-func
  return match ? new Function('xMin', 'xMax', 'yMin', 'yMax', `return ${source}`)(...match.slice(1).map(Number)) : false;
}, test);
// The pixel on screen of a graph point.
const screenOf = async (page, x, y) => {
  const view = await viewOf(page);
  const rect = await page.locator('[data-graphing-board]').boundingBox();
  return {
    x: rect.x + ((x - view.xMin) / (view.xMax - view.xMin)) * rect.width,
    y: rect.y + ((view.yMax - y) / (view.yMax - view.yMin)) * rect.height,
  };
};
// The window, typed into Graph settings.
const setWindow = async (page, values) => {
  if (!(await page.locator('[data-graphing-window]').count())) await button(page, 'Graph settings').click();
  for (const [key, value] of Object.entries(values)) await page.locator(`[data-graphing-window-field="${key}"]`).fill(String(value));
  await button(page, 'Set window').click();
};
const closeSettings = async (page) => {
  if (await page.locator('[data-graphing-window]').count()) await button(page, 'Graph settings').click();
};
const strokes = (page) => page.evaluate(() => [...document.querySelectorAll('[data-graphing-board] svg path')].map((element) => String(element.getAttribute('stroke') || '').toLowerCase()));
// The shaded regions on the board (filled, see-through) and the dashed lines.
const drawn = (page) => page.evaluate(() => {
  const paths = [...document.querySelectorAll('[data-graphing-board] svg path')];
  const look = (path) => getComputedStyle(path);
  return {
    shaded: paths.filter((path) => path.getAttribute('data-mm-plane-part') === 'shade' && look(path).fill !== 'none' && Number(look(path).fillOpacity) > 0 && Number(look(path).fillOpacity) < 1).length,
    dashed: paths.filter((path) => path.getAttribute('data-mm-plane-part') === 'line' && look(path).strokeDasharray !== 'none').length,
  };
});
const smallControls = (page) => page.evaluate((scope) => [...document.querySelector(scope).querySelectorAll('button, input:not(.gc-math-input), select')]
  .map((element) => ({ name: (element.getAttribute('aria-label') || element.textContent || element.tagName).trim().slice(0, 30), rect: element.getBoundingClientRect() }))
  .filter(({ rect }) => rect.width > 0 && rect.height > 0 && Math.min(rect.width, rect.height) < 43.5)
  .map(({ name, rect }) => `${name} ${Math.round(rect.width)}×${Math.round(rect.height)}`), PANEL);

const results = [];
for (const [width, height] of [[1440, 900], [390, 844]]) {
  for (const theme of ['light', 'dark']) {
    const at = `${width}x${height} ${theme}`;
    const phone = width < 720;
    // A phone is a touch screen: the calculator's own keys are its keyboard.
    const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: shots ? 2 : 1, ...(phone ? { hasTouch: true, isMobile: true } : null) });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(String(error?.message || error)));
    await page.goto(url(`layout=floating&theme=${theme}`), { waitUntil: 'networkidle' });
    await page.locator(PANEL).waitFor();
    await page.waitForSelector('[data-graphing-board="ready"]');

    // Floating: 604×604 on a Chromebook-class screen, the whole screen on a phone.
    assert.equal(await page.locator(PANEL).getAttribute('data-graphing-calculator'), phone ? 'fullscreen' : 'floating', at);
    const box = await page.locator(PANEL).boundingBox();
    if (phone) assert.deepEqual([box.width, box.height], [width, height], `${at}: full screen`);
    else {
      assert.deepEqual([Math.round(box.width), Math.round(box.height)], [604, 604], `${at}: 604×604`);
      // PHASE 7: it opens at the lower-left, over the question, as the test's does.
      assert.deepEqual([Math.round(box.x), Math.round(box.y + box.height)], [16, height - 16], `${at}: at the lower-left`);
      assert.equal((await page.locator(`${PANEL} h2`).textContent()), 'Graphing Calculator');
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${at}: no sideways scroll`);

    // THE LAYOUT: the list beside the graph, a bit over half the panel; on a phone the graph above the list.
    const listBox = await page.locator('.gc-list').boundingBox();
    const graphBox = await page.locator('.gc-graph').boundingBox();
    if (phone) assert.ok(graphBox.y + graphBox.height <= listBox.y + 1, `${at}: the graph is above the list`);
    else {
      assert.ok(listBox.x + listBox.width <= graphBox.x + 1, `${at}: the list is left of the graph`);
      assert.ok(listBox.width / box.width > 0.5 && listBox.width / box.width < 0.6, `${at}: the list is a bit over half (${listBox.width})`);
    }
    // The view opens on x from −10 to 10 with square units.
    await waitForView(page, 'xMin === -10 && xMax === 10 && yMax !== 10');
    const first = await viewOf(page);
    assert.deepEqual([first.xMin, first.xMax], [-10, 10], `${at}: x from −10 to 10`);
    const board = await page.locator('[data-graphing-board]').boundingBox();
    assert.ok(Math.abs((first.yMax - first.yMin) / board.height - 20 / board.width) < 0.002, `${at}: one unit is as tall as it is wide`);
    if (!phone) assert.ok(first.yMax > 15 && first.yMax < 25, `${at}: about −20 to 20 in the 604 panel (${first.yMax})`);
    assert.equal(await button(page, 'Default view').count(), 0, `${at}: no Default view button until the view moves`);
    // The keys are open on a touch screen, closed where there is a keyboard.
    assert.equal(await page.locator('[data-graphing-keypad]').count(), phone ? 1 : 0, `${at}: the keys`);

    // TYPED AS MATH: y = 2/3 → x + 1 is a stacked fraction; y = x^2 → − 4 a raised power.
    await line(page, 1).focus();
    await page.keyboard.type('y=2/3');
    assert.equal(await line(page, 1).inputValue(), 'y=(2)/(3)', `${at}: a slash makes a fraction`);
    await page.keyboard.type('x');
    assert.equal(await line(page, 1).inputValue(), 'y=(2)/(3x)', `${at}: the cursor stays in the bottom`);
    await page.keyboard.press('Backspace');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.type('x+1');
    assert.equal(await line(page, 1).inputValue(), 'y=(2)/(3)x+1', `${at}: the right arrow leaves the fraction`);
    assert.equal(await row(page, 1).locator('.gc-frac').count(), 1, `${at}: drawn stacked`);
    assert.equal((await row(page, 1).locator('.gc-math-view').textContent()).replace(/\s/g, ''), 'y=23x+1', `${at}: no brackets drawn round the parts`);
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Line 2');
    await page.keyboard.type('y=x^2');
    await page.keyboard.press('ArrowRight');
    await page.keyboard.type('-4');
    assert.equal(await line(page, 2).inputValue(), 'y=x^(2)-4', `${at}: a caret makes a power`);
    assert.equal(await row(page, 2).locator('.gc-sup').count(), 1, `${at}: drawn raised`);
    await page.locator('[data-graphing-tag="2"]').waitFor();
    assert.equal(await page.locator('[data-graphing-tag]').count(), 2, `${at}: each line carries its number on the graph`);
    // The line says its colour and number to a screen reader.
    assert.match(await row(page, 2).locator('[data-graphing-status]').textContent(), /Graphed in red, numbered 2 on the graph\./);
    assert.equal(await row(page, 1).locator('[id$="-reads"]').textContent(), 'Reads: y equals fraction 2 over 3 end fraction x plus 1.');
    await point(page, 'Y-intercept and minimum: (0, −4)').waitFor();
    await shot(page, `01-typed-as-math-${width}-${theme}`);

    // THE KEYS: three tabs; a pressed key types what a typed key does.
    if (!phone) await button(page, 'Show the keys').click();
    await page.locator('[data-graphing-keypad="numbers"]').waitFor();
    await add(page, 'line');
    await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Line 3');
    for (const name of ['2', 'Fraction', '4', 'Move right', 'Plus', 'Square root', '9']) await page.locator(`[data-graphing-keypad] button[aria-label="${name}"]`).click();
    assert.equal(await line(page, 3).inputValue(), '(2)/(4)+sqrt(9)', `${at}: the keys type a fraction and a root`);
    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('aria-label')), 'Line 3', `${at}: a key press keeps the cursor in the line`);
    assert.equal((await row(page, 3).locator('[data-graphing-value]').textContent()).trim(), '= 3.5', `${at}: a calculation shows its value`);
    await page.getByRole('tab', { name: 'Functions' }).click();
    await page.locator('[data-graphing-keypad="functions"]').waitFor();
    // Select all, then Delete: the whole line goes (and the row stays, because it was not empty).
    await page.keyboard.press('Control+a');
    await page.locator('[data-graphing-keypad] button[aria-label="Delete"]').click();
    assert.equal(await line(page, 3).inputValue(), '', `${at}: select all, then Delete`);
    await page.locator('[data-graphing-keypad] button[aria-label="Sine"]').click();
    await page.getByRole('tab', { name: 'Letters' }).click();
    await page.locator('[data-graphing-keypad] button[aria-label="x"]').click();
    assert.equal(await line(page, 3).inputValue(), 'sin(x)', `${at}: f(x) and ABC`);
    assert.deepEqual(await smallControls(page), [], `${at}: every control is at least 44px`);
    await shot(page, `02-keys-${width}-${theme}`);
    await page.getByRole('tab', { name: 'Numbers and signs' }).click();
    if (!phone) {
      await button(page, 'Hide the keys').click();
      assert.equal(await page.locator('[data-graphing-keypad]').count(), 0);
    }

    // UNDO AND REDO: a whole typed line is one step.
    assert.equal(await button(page, 'Redo').isDisabled(), true, `${at}: nothing to redo yet`);
    await button(page, 'Undo').click();
    assert.equal(await line(page, 3).inputValue(), '', `${at}: undo takes the line's typing back`);
    await button(page, 'Undo').click();
    assert.equal(await page.locator('[data-graphing-line]').count(), 2, `${at}: and then the added line`);
    await button(page, 'Redo').click();
    await button(page, 'Redo').click();
    assert.equal(await line(page, 3).inputValue(), 'sin(x)', `${at}: redo brings both back`);
    await line(page, 3).focus();
    await page.keyboard.press('Control+z');
    assert.equal(await line(page, 3).inputValue(), '', `${at}: Ctrl+Z is the list's undo`);
    await button(page, 'Remove line 3').click();
    assert.equal(await page.locator('[data-graphing-line]').count(), 2);
    // The list hands the focus on at the next frame (see settle): read it after that, not before.
    await settle(page);
    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('aria-label')), 'Line 2', `${at}: focus stays in the list`);

    // HIDE AND SHOW: a hidden line is off the graph and has no points.
    const dark = theme === 'dark';
    const red = dark ? '#f28b82' : '#c5221f';
    assert.ok((await strokes(page)).includes(red), `${at}: line 2 is drawn in red`);
    await button(page, 'Show line 2 on the graph').click();
    await page.waitForFunction(() => !document.querySelector('[data-graphing-tag="2"]'));
    assert.equal(await button(page, 'Show line 2 on the graph').getAttribute('aria-pressed'), 'false');
    assert.ok(!(await strokes(page)).includes(red), `${at}: hidden, it is not drawn`);
    await button(page, 'Show line 2 on the graph').click();
    await page.locator('[data-graphing-tag="2"]').waitFor();

    // EDIT LIST: a colour for each line, and Clear all (undo brings the lines back).
    await button(page, 'Edit list').click();
    await row(page, 2).getByRole('radio', { name: 'purple' }).check({ force: true });
    await page.waitForFunction((color) => [...document.querySelectorAll('[data-graphing-board] svg path')].some((element) => String(element.getAttribute('stroke')).toLowerCase() === color), dark ? '#c58af9' : '#8430ce');
    await shot(page, `03-edit-list-${width}-${theme}`);
    await button(page, 'Clear all').click();
    assert.equal(await page.locator('[data-graphing-line]').count(), 1, `${at}: clear all leaves one empty line`);
    assert.equal(await line(page, 1).inputValue(), '');
    await button(page, 'Undo').click();
    assert.equal(await line(page, 2).inputValue(), 'y=x^(2)-4', `${at}: undo brings the lines back`);
    await button(page, 'Clear all').waitFor({ state: 'detached' });

    // PHASE 1's technique: two lines, select one, tap the gray intersection.
    // (A phone's graph is short with the keys open: hidden, y reaches past 7.)
    if (phone) await button(page, 'Hide the keys').click();
    await fill(page, 1, 'y = 2x + 3');
    await fill(page, 2, 'y = 7');
    assert.equal(await line(page, 1).inputValue(), 'y=2x+3', `${at}: a pasted line is read into the typed form`);
    await line(page, 1).focus();
    await point(page, 'Intersection of lines 1 and 2: (2, 7)').waitFor();
    assert.equal(await page.locator('[data-graphing-points]').getAttribute('aria-label'), 'Points on line 1');
    assert.equal(await point(page, 'X-intercept: (−1.5, 0)').count(), 1, `${at}: x-intercept`);
    assert.equal(await point(page, 'Y-intercept: (0, 3)').count(), 1, `${at}: y-intercept`);
    await point(page, 'Intersection of lines 1 and 2: (2, 7)').click();
    const label = page.locator('[data-graphing-point-label]');
    await label.waitFor();
    assert.match(await label.textContent(), /^\(2, 7\)intersection$/, `${at}: the label shows the coordinates`);
    assert.equal(await point(page, 'Intersection of lines 1 and 2: (2, 7)').getAttribute('aria-pressed'), 'true');
    await shot(page, `04-intersection-${width}-${theme}`);

    // Tap line 2 on the graph itself: it is selected, shows its own points, and is traced where it was tapped.
    const onLine2 = await screenOf(page, -6, 7);
    await page.mouse.click(onLine2.x, onLine2.y);
    await page.waitForFunction(() => document.querySelector('[data-graphing-points]')?.getAttribute('aria-label') === 'Points on line 2');
    assert.equal(await point(page, 'Y-intercept: (0, 7)').count(), 1, `${at}: line 2's y-intercept`);
    assert.equal(await point(page, 'X-intercept: (−1.5, 0)').count(), 0, `${at}: line 1's points are gone`);
    assert.equal(await page.locator('[data-graphing-trace-label]').textContent(), '(−6, 7)', `${at}: the tapped point shows its coordinates`);
    // By keyboard: the arrow keys move the traced point a round step at a time.
    await line(page, 1).focus();
    await page.locator('[data-graphing-board-frame]').focus();
    await page.keyboard.press('ArrowRight');
    await said(page, 'Line 1: (1, 5)');
    await page.keyboard.press('ArrowRight');
    await said(page, 'Line 1: (2, 7)');
    await page.keyboard.press('Shift+ArrowLeft');
    await said(page, 'Line 1: (1.9, 6.8)');
    assert.equal(await page.locator('[data-graphing-trace-label]').textContent(), '(1.9, 6.8)');
    // A tap on empty graph lets go of the line.
    const empty = await screenOf(page, 7, -7);
    await page.mouse.click(empty.x, empty.y);
    await page.waitForFunction(() => !document.querySelector('[data-graphing-points]') && !document.querySelector('[data-graphing-trace-label]'));

    // Graph both sides of an equation; its solution is off the default screen.
    await button(page, 'Remove line 2').click();
    await fill(page, 1, '2(x + 4) = 3(x + 9)');
    assert.match(await row(page, 1).textContent(), /Both sides graphed as the blue line/);
    await line(page, 1).focus();
    await page.waitForFunction(() => /Move or zoom/.test(document.querySelector('[data-graphing-point-hint]')?.textContent || ''));
    // GRAPH SETTINGS, the window: x from −30 to 10, y from −80 to 10.
    await setWindow(page, { xMin: -30, xMax: 10, yMin: -80, yMax: 10 });
    await closeSettings(page);
    await point(page, 'Solution: (−19, −30)').waitFor();
    await point(page, 'Solution: (−19, −30)').click();
    assert.match(await label.textContent(), /^\(−19, −30\)solution$/);
    await shot(page, `05-equation-both-sides-${width}-${theme}`);

    // Make each side its own line: the same point, now an intersection.
    await page.locator('[data-graphing-split]').click();
    assert.equal(await line(page, 1).inputValue(), 'y=2(x+4)');
    assert.equal(await line(page, 2).inputValue(), 'y=3(x+9)');
    await point(page, 'Intersection of lines 1 and 2: (−19, −30)').waitFor();
    await button(page, 'Undo').click();
    assert.equal(await line(page, 1).inputValue(), '2(x+4)=3(x+9)', `${at}: the split is one step to undo`);
    await button(page, 'Redo').click();

    // A window the calculator cannot show says why and changes nothing.
    await setWindow(page, { xMax: -40 });
    await page.getByText('The smallest x must be less than the largest x.').waitFor();
    assert.equal(await page.locator('[data-graphing-window-field="xMin"]').inputValue(), '−30');
    await shot(page, `06-graph-settings-${width}-${theme}`);
    // Default view (the house appears once the view has moved), then zoom in.
    await closeSettings(page);
    await button(page, 'Default view').click();
    await waitForView(page, 'xMin === -10 && xMax === 10');
    assert.equal(await button(page, 'Default view').count(), 0, `${at}: at the default view the house is gone`);
    await button(page, 'Zoom in').click();
    await waitForView(page, 'xMin === -5 && xMax === 5');
    await button(page, 'Zoom out').click();
    await waitForView(page, 'xMin === -10 && xMax === 10');
    // Escape closes Graph settings first, not the calculator.
    await button(page, 'Graph settings').click();
    await page.locator('[data-graphing-window-field="xMin"]').focus();
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('[data-graphing-window]').count(), 0);
    assert.equal(await page.locator(PANEL).count(), 1, `${at}: Escape closed the settings, not the calculator`);

    // PHASE 3. A TABLE MADE FROM A LINE (Edit list, Table): x from −2 to 2 and the line's values, with an x column to type in.
    await button(page, 'Edit list').click();
    await row(page, 1).locator('[data-graphing-table-toggle]').click();
    await button(page, 'Edit list').click();
    const values = () => row(page, 2).locator('[data-cell-value]').allTextContents();
    assert.deepEqual((await values()).slice(0, 5), ['4', '6', '8', '10', '12'], `${at}: y = 2(x + 4) from x = −2 to 2`);
    assert.equal(await row(page, 2).locator('.gc-datatable thead').textContent(), 'x12(x+4)', `${at}: the y column is headed by the line's rule`);
    await cell(page, 2, 'x-5').fill('1/2');
    assert.equal((await values())[5], '9', `${at}: a typed x of 1/2 is a number`);
    assert.equal(await row(page, 2).locator('[data-cell]').count(), 7, `${at}: and a new empty row follows`);
    await cell(page, 2, 'x-0').fill('');
    assert.equal((await values())[0], '', `${at}: an empty x is not 0`);
    await cell(page, 2, 'x-0').fill('two');
    assert.equal(await cell(page, 2, 'x-0').getAttribute('aria-invalid'), 'true', `${at}: a cell that is not a number says so`);
    await cell(page, 2, 'x-0').fill('-2');
    await shot(page, `07-table-from-a-line-${width}-${theme}`);
    // A TABLE OF POINTS (Add, Table): each row with an x and a y is a point; Zoom to fit shows them all.
    await add(page, 'table');
    await page.waitForFunction(() => document.activeElement?.getAttribute('data-cell') === 'x-0');
    for (const [name, value] of [['x-0', '1'], ['y-0', '40'], ['x-1', '3'], ['y-1', '90'], ['x-2', '6'], ['y-2', '140']]) await cell(page, 4, name).fill(value);
    assert.equal(await page.locator('[data-graphing-line="4"] .gc-datatable').getAttribute('aria-label'), 'Table 2');
    assert.equal(await cell(page, 4, 'y-1').getAttribute('aria-label'), 'Table 2, y, row 2');
    assert.match(await row(page, 4).locator('[data-graphing-status]').textContent(), /3 points plotted in purple, numbered 4 on the graph\./);
    await button(page, 'Zoom to fit').click();
    await waitForView(page, 'yMax > 140 && yMin < -1 && xMin < -2 && xMax > 6');
    await page.locator('[data-graphing-tag="4"]').waitFor();
    // Tap a plotted point: its row is selected and its coordinates show.
    const plotted = await screenOf(page, 3, 90);
    await page.mouse.click(plotted.x, plotted.y);
    await page.locator('[data-graphing-plotted-label]').waitFor();
    assert.equal(await page.locator('[data-graphing-plotted-label]').textContent(), '(3, 90)', `${at}: a tapped point shows its coordinates`);
    assert.equal(await row(page, 4).getAttribute('data-active'), 'true');
    // POINTS TYPED ON A LINE.
    await add(page, 'line');
    await page.keyboard.type('(4,120),(0,20)');
    assert.equal(await line(page, 5).inputValue(), '(4,120),(0,20)');
    assert.match(await row(page, 5).locator('[data-graphing-status]').textContent(), /2 points plotted in orange/);
    assert.match(await page.locator('[data-graphing-board]').getAttribute('aria-label'), /line 5, the points \(4, 120\), \(0, 20\), in orange/);
    assert.deepEqual(await smallControls(page), [], `${at}: every control is at least 44px, tables open`);
    await row(page, 4).scrollIntoViewIfNeeded();
    await shot(page, `08-table-of-points-${width}-${theme}`);
    // Undo takes the points and the table's typing back; the tables are deleted like any row.
    await button(page, 'Undo').click();
    assert.equal(await line(page, 5).inputValue(), '', `${at}: undo takes the typed points back`);
    await button(page, 'Remove line 5').click();
    await button(page, 'Remove line 4').click();
    await button(page, 'Remove line 2').click();
    assert.equal(await line(page, 2).inputValue(), 'y=3(x+9)', `${at}: the lines are as they were`);
    assert.equal(await button(page, 'Zoom to fit').count(), 0, `${at}: nothing to fit, no Zoom to fit`);
    await button(page, 'Default view').click();
    await waitForView(page, 'xMin === -10 && xMax === 10');

    // PHASE 4. INEQUALITIES: the side that holds is shaded; < and > have a dashed edge; two shadings overlap.
    await add(page, 'line');
    await page.keyboard.type('y<2x+1');
    // The status follows the typing on the next render; a slow runner can still show the half-typed line (CI, #748).
    await page.waitForFunction(() => (document.querySelector('[data-graphing-line="3"] [data-graphing-status]')?.textContent || '').startsWith('Shaded below the dashed line'), null, { timeout: 15000 });
    assert.match(await row(page, 3).locator('[data-graphing-status]').textContent(), /^Shaded below the dashed line \(the line is not part of it\), in green, numbered 3 on the graph\.$/);
    await page.waitForFunction(() => [...document.querySelectorAll('[data-graphing-board] svg path')].some((path) => path.getAttribute('data-mm-plane-part') === 'shade'));
    assert.deepEqual(await drawn(page), { shaded: 1, dashed: 1 }, `${at}: one shaded region, one dashed edge`);
    await page.keyboard.press('Enter');
    // The new row has the focus on the next frame; keys typed before it would land in line 3 (CI, main dc69e97c5).
    await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Line 4');
    await page.keyboard.type('y>=-x+4');
    assert.equal(await line(page, 4).inputValue(), 'y≥-x+4', `${at}: >= is typed as ≥`);
    assert.match(await row(page, 4).locator('[data-graphing-status]').textContent(), /^Shaded above the solid line, in purple/);
    await page.waitForFunction(() => [...document.querySelectorAll('[data-graphing-board] svg path')].filter((path) => path.getAttribute('data-mm-plane-part') === 'shade').length === 2);
    assert.deepEqual(await drawn(page), { shaded: 2, dashed: 1 }, `${at}: two regions; ≥ has a solid edge`);
    // The boundaries are lines to the gray points: where they cross (practice: solution hints on).
    await point(page, 'Intersection of lines 3 and 4: (1, 3)').waitFor();
    // The shading follows the view.
    await button(page, 'Zoom out').click();
    await waitForView(page, 'xMin === -20 && xMax === 20');
    assert.equal((await drawn(page)).shaded, 2, `${at}: still shaded after zooming`);
    await button(page, 'Default view').click();
    await waitForView(page, 'xMin === -10 && xMax === 10');
    await shot(page, `08b-inequalities-${width}-${theme}`);
    // A RESTRICTION: the line only where it holds. Its points are found only there.
    await fill(page, 3, 'y = x^2 - 4 {0 <= x <= 5}');
    assert.equal(await line(page, 3).inputValue(), 'y=x^(2)-4{0≤x≤5}', `${at}: a restriction is kept as typed`);
    await line(page, 3).focus();
    await point(page, 'X-intercept: (2, 0)').waitFor();
    assert.equal(await point(page, 'X-intercept: (−2, 0)').count(), 0, `${at}: no intercept where the line is not drawn`);
    assert.equal((await drawn(page)).shaded, 1, `${at}: line 3 is a line again, not a region`);
    // A vertical piece, and what is not a region says how to write one.
    await fill(page, 4, 'x = 3 {0 <= y <= 5}');
    assert.match(await row(page, 4).locator('[data-graphing-status]').textContent(), /^Vertical line at x = 3/);
    await shot(page, `08c-restrictions-${width}-${theme}`);
    await fill(page, 4, '2x + 3 < 7');
    assert.equal(await row(page, 4).locator('[data-graphing-status]').textContent(), 'To shade a region, write it with y, like y < 2x + 1, or with x and a number, like x > 3.');
    assert.equal(await line(page, 4).getAttribute('aria-invalid'), 'true');
    await button(page, 'Remove line 4').click();
    await button(page, 'Remove line 3').click();
    assert.deepEqual(await drawn(page), { shaded: 0, dashed: 0 });

    // PHASE 5. SLIDERS: a letter with no number offers a slider; moving it moves every graph that uses the letter.
    await add(page, 'line');
    await page.keyboard.type('y=mx+b');
    assert.equal(await line(page, 3).inputValue(), 'y=mx+b');
    assert.equal(await row(page, 3).locator('[data-graphing-status]').textContent(), '"m" has no value yet. Give it one on its own line, like m = 1.');
    assert.equal((await row(page, 3).locator('[data-graphing-add-sliders]').textContent()).trim(), 'Add sliders: m, b');
    await row(page, 3).locator('[data-graphing-add-sliders]').click();
    assert.deepEqual([await line(page, 4).inputValue(), await line(page, 5).inputValue()], ['m=1', 'b=1'], `${at}: a line for each letter`);
    assert.equal(await row(page, 3).locator('[data-graphing-add-sliders]').count(), 0, `${at}: nothing more to offer`);
    await line(page, 3).focus();
    await point(page, 'Y-intercept: (0, 1)').waitFor();
    const slider = (name) => page.locator(`[data-graphing-slider="${name}"]`);
    assert.deepEqual([await slider('m').getAttribute('min'), await slider('m').getAttribute('max'), await slider('m').getAttribute('step')], ['-10', '10', '0.1']);
    await slider('m').fill('2.5');
    await slider('b').focus();
    for (let n = 0; n < 5; n += 1) await page.keyboard.press('ArrowLeft');
    assert.deepEqual([await line(page, 4).inputValue(), await line(page, 5).inputValue()], ['m=2.5', 'b=0.5'], `${at}: the slider writes its line`);
    assert.equal(await slider('b').getAttribute('aria-valuetext'), 'b is 0.5');
    await line(page, 3).focus();
    await point(page, 'X-intercept: (−0.2, 0)').waitFor();
    // Typing the number moves the slider; one drag is one undo step.
    await fill(page, 5, 'b = -3');
    assert.equal(await slider('b').inputValue(), '-3');
    await shot(page, `08d-sliders-${width}-${theme}`);
    // NAMED FUNCTIONS: f(x) = … on one line is used on another.
    await fill(page, 3, 'f(x) = x^2 - 4');
    await fill(page, 4, 'f(3)');
    assert.equal((await row(page, 4).locator('[data-graphing-value]').textContent()).trim(), '= 5', `${at}: f(3)`);
    await fill(page, 5, 'y = f(x) + 4');
    await line(page, 5).focus();
    await point(page, 'X-intercept and y-intercept and minimum: (0, 0)').waitFor();
    await shot(page, `08e-named-function-${width}-${theme}`);
    await button(page, 'Remove line 5').click();
    await button(page, 'Remove line 4').click();
    await button(page, 'Remove line 3').click();

    // PHASE 6. A FIT TO A TABLE: y1 ~ mx1 + b finds the line closest to the table's points and draws it.
    await add(page, 'table');
    await page.waitForFunction(() => document.activeElement?.getAttribute('data-cell') === 'x-0');
    for (const [name, value] of [['x-0', '1'], ['y-0', '2'], ['x-1', '2'], ['y-1', '3'], ['x-2', '3'], ['y-2', '5'], ['x-3', '4'], ['y-3', '4']]) await cell(page, 3, name).fill(value);
    await add(page, 'line');
    await page.keyboard.type('y1~mx1+b');
    assert.equal(await line(page, 4).inputValue(), 'y1~mx1+b');
    assert.equal(await row(page, 4).locator('.gc-sub').count(), 2, `${at}: y1 and x1 are drawn as names`);
    const fit = row(page, 4).locator('[data-graphing-fit-result]');
    await fit.waitFor();
    assert.equal((await fit.textContent()).replace(/\s+/g, ' '), 'm = 0.8b = 1.5r² = 0.64r = 0.8', `${at}: the line of best fit`);
    assert.match(await row(page, 4).locator('[data-graphing-status]').textContent(), /^Fitted to table 1: m is 0\.8, b is 1\.5\. Drawn in purple, numbered 4 on the graph\.$/);
    await page.locator('[data-graphing-tag="4"]').waitFor();
    // It is a line: its y-intercept is b.
    await line(page, 4).focus();
    await point(page, 'Y-intercept: (0, 1.5)').waitFor();
    // Change a point and the fit follows.
    await cell(page, 3, 'y-3').fill('8');
    // (1, 2), (2, 3), (3, 5), (4, 8): Sxy = 10, Sxx = 5, so m = 2 and b = 4.5 − 2 · 2.5 = −0.5.
    await page.waitForFunction(() => /^m = 2b = −0\.5/.test(document.querySelector('[data-graphing-fit-result]')?.textContent || ''));
    await row(page, 4).scrollIntoViewIfNeeded();
    await shot(page, `08f-best-fit-${width}-${theme}`);
    // What cannot be fitted says why.
    await fill(page, 4, 'y1 ~ mx + b');
    assert.equal(await row(page, 4).locator('[data-graphing-status]').textContent(), 'Use x1, the table\'s x column, in the rule: y1 ~ mx1 + b.');
    assert.equal(await row(page, 4).locator('[data-graphing-add-sliders]').count(), 0, `${at}: a fit's letters are found, not given sliders`);
    await button(page, 'Remove line 4').click();
    await button(page, 'Remove line 3').click();

    // HIDE THE LIST: the graph takes the whole calculator; Show list brings it back.
    const narrowGraph = await page.locator('.gc-graph').boundingBox();
    await button(page, 'Hide list').click();
    await page.waitForFunction(() => !document.querySelector('.gc-list'));
    const wideGraph = await page.locator('.gc-graph').boundingBox();
    assert.ok(phone ? wideGraph.height > narrowGraph.height + 100 : wideGraph.width > narrowGraph.width + 200, `${at}: the graph grows`);
    const hiddenView = await viewOf(page);
    assert.deepEqual([hiddenView.xMin, hiddenView.xMax], [-10, 10], `${at}: x keeps its range`);
    await shot(page, `08a-list-hidden-${width}-${theme}`);
    await button(page, 'Show list').click();
    await page.locator('.gc-list').waitFor();
    assert.equal(await line(page, 1).inputValue(), 'y=2(x+4)', `${at}: the lines are still there`);

    // PHASE 7. The floating panel is resized from its corner handle (drag, or its arrow keys), goes full size and
    // back, and moves by its title (drag, or the Move button's arrows), always kept on screen.
    if (!phone) {
      const start = await page.locator(PANEL).boundingBox();
      const handle = await page.locator('[data-graphing-resize]').boundingBox();
      await page.mouse.move(handle.x + handle.width / 2, handle.y + handle.height / 2);
      await page.mouse.down();
      await page.mouse.move(handle.x + handle.width / 2 + 150, handle.y + handle.height / 2 - 100, { steps: 6 });
      await page.mouse.up();
      const resized = await page.locator(PANEL).boundingBox();
      assert.deepEqual([Math.round(resized.width), Math.round(resized.height)], [754, 504], `${at}: resized from its corner`);
      assert.deepEqual([Math.round(resized.x), Math.round(resized.y)], [Math.round(start.x), Math.round(start.y)], `${at}: its top-left corner stays put`);
      const resizedView = await viewOf(page);
      assert.deepEqual([resizedView.xMin, resizedView.xMax], [-10, 10], `${at}: resized, x keeps its range`);
      await page.locator('[data-graphing-resize]').focus();
      await page.keyboard.press('ArrowLeft');
      await page.keyboard.press('ArrowDown');
      const keyed = await page.locator(PANEL).boundingBox();
      assert.deepEqual([Math.round(keyed.width), Math.round(keyed.height)], [730, 528], `${at}: the handle's arrow keys resize it`);
      // Dragged tiny, it stops at a size it can still be used at.
      const small = await page.locator('[data-graphing-resize]').boundingBox();
      await page.mouse.move(small.x + 22, small.y + 22);
      await page.mouse.down();
      await page.mouse.move(small.x - 900, small.y - 900, { steps: 4 });
      await page.mouse.up();
      const least = await page.locator(PANEL).boundingBox();
      assert.deepEqual([Math.round(least.width), Math.round(least.height)], [360, 420], `${at}: never smaller than it can be used at`);
      assert.equal(await page.locator(PANEL).locator('.gc-work').getAttribute('data-stacked'), 'true', `${at}: narrow, the graph goes above the list`);
      await shot(page, `09-resized-small-${width}-${theme}`);
      // Full size, and back to the size it was.
      await button(page, 'Full size').click();
      const full = await page.locator(PANEL).boundingBox();
      assert.deepEqual([Math.round(full.x), Math.round(full.y), Math.round(full.width), Math.round(full.height)], [8, 8, width - 16, height - 16], `${at}: full size fills the window`);
      assert.equal(await page.locator('[data-graphing-resize]').count(), 0, `${at}: full size has no resize handle`);
      await shot(page, `10-full-size-${width}-${theme}`);
      await button(page, 'Full size').click();
      const restored = await page.locator(PANEL).boundingBox();
      assert.deepEqual([Math.round(restored.width), Math.round(restored.height)], [360, 420], `${at}: and back to the size it was`);
      // Back to 604×604 with the handle's keys, then move it.
      await page.locator('[data-graphing-resize]').focus();
      for (let n = 0; n < 3; n += 1) await page.keyboard.press('Shift+ArrowRight');
      for (let n = 0; n < 2; n += 1) await page.keyboard.press('Shift+ArrowDown');
      const before = await page.locator(PANEL).boundingBox();
      assert.deepEqual([Math.round(before.width), Math.round(before.height)], [648, 612], `${at}: Shift+arrows resize in bigger steps`);
      const title = page.locator('[data-graphing-drag-handle] h2');
      const grip = await title.boundingBox();
      await page.mouse.move(grip.x + 10, grip.y + 10);
      await page.mouse.down();
      await page.mouse.move(grip.x + 310, grip.y - 90, { steps: 6 });
      await page.mouse.up();
      const dragged = await page.locator(PANEL).boundingBox();
      assert.ok(Math.abs(dragged.x - (before.x + 300)) < 2 && Math.abs(dragged.y - (before.y - 100)) < 2, `${at}: dragged ${JSON.stringify(before)} → ${JSON.stringify(dragged)}`);
      await page.locator('[data-graphing-move]').focus();
      await page.keyboard.press('ArrowLeft');
      const nudged = await page.locator(PANEL).boundingBox();
      assert.ok(Math.abs(nudged.x - (dragged.x - 24)) < 2, `${at}: an arrow key moves it 24px`);
      // Dragged far past the edge, it stays on screen.
      const grip2 = await title.boundingBox();
      await page.mouse.move(grip2.x + 10, grip2.y + 10);
      await page.mouse.down();
      await page.mouse.move(grip2.x + 3000, grip2.y + 3000, { steps: 4 });
      await page.mouse.up();
      const kept = await page.locator(PANEL).boundingBox();
      assert.ok(kept.x + kept.width <= width && kept.y + kept.height <= height, `${at}: kept on screen`);
      assert.deepEqual(await smallControls(page), [], `${at}: the header's and the handle's controls are at least 44px`);
    }

    assert.deepEqual(errors, [], `${at}: no page errors`);
    results.push(`${at}: ok`);
    console.log(`${at}: ok`);
    await context.close();
  }
}

// Where the policy turns key points off, there are no gray points.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(url('layout=floating&keyPoints=0'), { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-graphing-board="ready"]');
  await fill(page, 1, 'y = 2x + 3');
  await line(page, 1).press('Enter');
  await fill(page, 2, 'y = 7');
  await line(page, 1).focus();
  await page.waitForTimeout(300);
  assert.equal(await page.locator('[data-graphing-points]').count(), 0, 'keyPoints off: no gray points');
  assert.equal(await page.locator('[data-graphing-point-hint]').count(), 0);
  // The trace still reads the line where the student taps it, as a handheld's does.
  const onLine = await screenOf(page, 1, 5);
  await page.mouse.click(onLine.x, onLine.y);
  await page.locator('[data-graphing-trace-label]').waitFor();
  assert.equal(await page.locator('[data-graphing-points]').count(), 0, 'keyPoints off: a traced line still has no gray points');
  // A fit to a table is not worked out where key points are off (an exit ticket, a quiz): the points are still
  // plotted, since the student typed them, but no line, no m and b, no r².
  await add(page, 'table');
  for (const [name, value] of [['x-0', '1'], ['y-0', '2'], ['x-1', '2'], ['y-1', '3'], ['x-2', '3'], ['y-2', '5']]) await cell(page, 3, name).fill(value);
  await add(page, 'line');
  await page.keyboard.type('y1~mx1+b');
  await page.waitForFunction(() => document.querySelector('[data-graphing-line="4"] [data-graphing-status]')?.textContent === 'A best-fit line is not shown on this kind of work.');
  assert.equal(await page.locator('[data-graphing-fit-result]').count(), 0, 'keyPoints off: no fit');
  assert.equal(await page.locator('[data-graphing-tag="4"]').count(), 0, 'keyPoints off: no fitted line on the graph');
  assert.equal(await page.locator('[data-graphing-tag="3"]').count(), 1, 'keyPoints off: the table\'s own points are plotted');
  assert.doesNotMatch(await page.locator(PANEL).textContent(), /r² =|m = /, 'keyPoints off: no fitted numbers anywhere');
  await button(page, 'Remove line 4').click();
  await button(page, 'Remove line 3').click();
  // PR #705 review: an equation's caption, and what a screen reader hears,
  // read the same whether it has no solution, every x, or one: no answer given away.
  await button(page, 'Remove line 2').click();
  const neutral = 'Both sides graphed as the blue line.';
  for (const equation of ['2x + 1 = 2x + 3', '2(x + 1) = 2x + 2', '2(x + 4) = 3(x + 9)']) {
    await fill(page, 1, equation);
    await line(page, 1).focus();
    await said(page, `Line 1: ${neutral}`);
    const caption = await page.locator('[data-graphing-line="1"] [data-graphing-status]').textContent();
    assert.equal(caption, neutral, `keyPoints off, ${equation}: the caption`);
    assert.doesNotMatch(await page.locator(PANEL).textContent(), /no solution|every x|never meet|cross at the solution/i, `keyPoints off, ${equation}`);
  }
  results.push('keyPoints off: no gray points; one neutral caption and announcement for every equation');
  await page.close();
}

// Assessment work with key points on (PR #705 review): intercepts and turns,
// but no crossing, no solution point and no solution count.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(url('layout=floating&solutionHints=0'), { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-graphing-board="ready"]');
  await fill(page, 1, 'y = 2x + 3');
  await line(page, 1).press('Enter');
  await fill(page, 2, 'y = 7');
  await line(page, 1).focus();
  await point(page, 'Y-intercept: (0, 3)').waitFor();
  assert.equal(await page.locator('[data-graphing-point~="intersection"]').count(), 0, 'solutionHints off: no crossing');
  await fill(page, 2, '2x + 1 = 2x + 3');
  await line(page, 2).focus();
  await page.waitForTimeout(300);
  assert.doesNotMatch(await page.locator(PANEL).textContent(), /no solution|every x|never meet|cross at the solution/i, 'solutionHints off: no solution count');
  assert.equal(await page.locator('[data-graphing-point~="solution"]').count(), 0);
  // A system of inequalities is drawn (it is what the student typed), but where its boundaries cross is not given.
  await fill(page, 1, 'y < 2x + 1');
  await fill(page, 2, 'y >= -x + 4');
  await line(page, 1).focus();
  await point(page, 'Y-intercept: (0, 1)').waitFor();
  assert.equal((await drawn(page)).shaded, 2, 'solutionHints off: both regions are shaded');
  assert.equal(await page.locator('[data-graphing-point~="intersection"]').count(), 0, 'solutionHints off: no crossing of the two boundaries');
  assert.doesNotMatch(await page.locator(PANEL).textContent(), /solution/i);
  // A best-fit line is a solution readout too: no fit without solution hints, even with key points on (review of #747).
  await add(page, 'table');
  await page.waitForFunction(() => document.activeElement?.getAttribute('data-cell') === 'x-0');
  for (const [name, value] of [['x-0', '1'], ['y-0', '2'], ['x-1', '2'], ['y-1', '3'], ['x-2', '3'], ['y-2', '5']]) await cell(page, 3, name).fill(value);
  await add(page, 'line');
  await page.keyboard.type('y1~mx1+b');
  await page.waitForTimeout(300);
  assert.equal(await page.locator('[data-graphing-fit-result]').count(), 0, 'solutionHints off: no fit');
  assert.doesNotMatch(await page.locator(PANEL).textContent(), /r² =|m = /, 'solutionHints off: no fitted numbers anywhere');
  results.push('solutionHints off: intercepts only; no crossing, solution point, solution count or best-fit line');
  await page.close();
}

// REVIEW FIXES (#742–#747), typed key by key as a student types them.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error?.message || error)));
  await page.goto(url('layout=floating'), { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-graphing-board="ready"]');
  const typeLine = async (n, keys) => {
    await settle(page);
    await line(page, n).focus();
    await page.keyboard.press('Control+A');
    await page.keyboard.press('Backspace');
    await page.keyboard.type(keys);
  };
  const status = async (n) => (await row(page, n).locator('[data-graphing-status]').textContent()).trim();
  // π beside a letter: p, i is π, and πx is π times x.
  for (const [keys, shown] of [['y=pix', 'y=πx'], ['y=2pix', 'y=2πx'], ['y=xpi', 'y=xπ'], ['y=sin(pix', 'y=sin(πx)'], ['y=2pi(x', 'y=2π(x)']]) {
    await typeLine(1, keys);
    assert.equal(await line(page, 1).inputValue(), shown, `typed ${keys}`);
    await page.waitForTimeout(150);
    assert.match(await status(1), /^Graphed in /, `${shown}: graphed, not "${await status(1)}"`);
  }
  // A letter given other letters' numbers: its value, no slider, and "Add sliders" never offers the letter itself.
  await typeLine(1, 'C=5h+20');
  await page.waitForTimeout(150);
  assert.equal((await row(page, 1).locator('[data-graphing-add-sliders]').textContent()).trim(), 'Add slider: h', 'offers h, not c');
  await row(page, 1).locator('[data-graphing-add-sliders]').click();
  assert.equal(await line(page, 2).inputValue(), 'h=1');
  await page.waitForFunction(() => document.querySelector('[data-graphing-line="1"] [data-graphing-status]')?.textContent === '= 25');
  assert.equal(await page.locator('[data-graphing-slider="c"]').count(), 0, 'no slider for c = 5h + 20');
  assert.equal(await page.locator('[data-graphing-slider="h"]').count(), 1, 'h = 1 has its slider');
  assert.doesNotMatch(await page.locator(PANEL).textContent(), /NaN/);
  await typeLine(2, 'a=2+3');
  await page.waitForTimeout(150);
  assert.equal(await page.locator('[data-graphing-slider="a"]').count(), 0, 'a = 2 + 3: no slider to overwrite it');
  assert.equal(await status(2), '= 5');
  // With a slider for a, asin(x) is a times sin(x).
  await typeLine(2, 'a=2');
  await add(page, 'line');
  await page.keyboard.type('y=asin(x');
  assert.equal(await line(page, 3).inputValue(), 'y=asin(x)', 'typed into the new line');
  // Wait for the line itself before its points: a slow runner graphs it after the 5 s a point used to get (CI, #748).
  await page.waitForFunction(() => (document.querySelector('[data-graphing-line="3"] [data-graphing-status]')?.textContent || '').startsWith('Graphed in '), null, { timeout: 15000 })
    .catch(async (error) => { throw new Error(`y = a·sin(x) never graphed: line 3 is "${await line(page, 3).inputValue().catch(() => '?')}", its status "${await status(3).catch(() => '?')}" (${error.message})`); });
  await line(page, 3).focus();
  await point(page, 'Maximum: (1.5708, 2)').waitFor({ timeout: 15000 });
  // A slider typed past its range keeps that range while it is dragged back.
  await typeLine(2, 'a=25');
  await page.waitForTimeout(150);
  const slider = page.locator('[data-graphing-slider="a"]');
  assert.equal(await slider.getAttribute('max'), '30');
  await slider.focus();
  for (let n = 0; n < 100; n += 1) await page.keyboard.press('ArrowLeft');
  assert.equal(await line(page, 2).inputValue(), 'a=15');
  assert.equal(await slider.getAttribute('max'), '30', 'held: the range does not jump under the thumb');
  await line(page, 2).focus();
  await page.waitForFunction(() => document.querySelector('[data-graphing-slider="a"]')?.getAttribute('max') === '20');
  assert.deepEqual(errors, []);
  results.push('review fixes: π beside a letter, a letter from other letters, a·sin(x), a slider\'s range while held');
  await page.close();
}

// PR #705 review: a phone with a TOUCH screen (taps, not clicks), keyboard
// only on the gray points, and an equation with no solution or with every x.
{
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: shots ? 2 : 1 });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error?.message || error)));
  await page.goto(url('layout=floating&theme=light'), { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-graphing-board="ready"]');
  // On a touch screen the calculator's own keys are the keyboard: the phone's stays down.
  assert.equal(await line(page, 1).getAttribute('inputmode'), 'none');
  await fill(page, 1, 'y = 2x + 3');
  await line(page, 1).press('Enter');
  await fill(page, 2, 'y = 7');
  // With the keys hidden, the phone's own keyboard may be used.
  await button(page, 'Hide the keys').tap();
  assert.equal(await line(page, 1).getAttribute('inputmode'), 'text');
  // Touch: tap line 2 on the graph, then tap its gray crossing.
  const onLine2 = await screenOf(page, -6, 7);
  await page.touchscreen.tap(onLine2.x, onLine2.y);
  await page.waitForFunction(() => document.querySelector('[data-graphing-points]')?.getAttribute('aria-label') === 'Points on line 2');
  await point(page, 'Intersection of lines 1 and 2: (2, 7)').tap();
  assert.match(await page.locator('[data-graphing-point-label]').textContent(), /^\(2, 7\)intersection$/, 'touch: the tapped point shows its coordinates');
  // A tap on a line of math puts the cursor there.
  await row(page, 1).locator('.gc-math').tap();
  assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('aria-label')), 'Line 1', 'touch: a tap on the math focuses its line');
  // Keyboard only: Tab from the line box reaches the gray points; Enter shows one.
  await page.waitForFunction(() => document.querySelector('[data-graphing-points]')?.getAttribute('aria-label') === 'Points on line 1');
  const yIntercept = point(page, 'Y-intercept: (0, 3)');
  await yIntercept.focus();
  await page.keyboard.press('Enter');
  assert.equal(await yIntercept.getAttribute('aria-pressed'), 'true', 'keyboard: Enter shows the point');
  assert.match(await page.locator('[data-graphing-point-label]').textContent(), /^\(0, 3\)y-intercept$/);
  // No solution and every x: said plainly, never "move or zoom".
  await button(page, 'Remove line 2').tap();
  await fill(page, 1, '2x + 1 = 2x + 3');
  await line(page, 1).focus();
  await page.waitForFunction(() => /never meet, wherever you look: the equation has no solution/.test(document.querySelector('[data-graphing-point-hint]')?.textContent || ''));
  assert.match(await row(page, 1).textContent(), /They never meet: no solution\./, 'the line caption agrees');
  await said(page, 'Line 1: Both sides graphed as the blue line. They never meet: no solution.');
  await shot(page, '11-no-solution-390-touch-light');
  await fill(page, 1, '2(x + 1) = 2x + 2');
  await page.waitForFunction(() => /every x is a solution/.test(document.querySelector('[data-graphing-point-hint]')?.textContent || ''));
  assert.doesNotMatch(await page.locator('[data-graphing-point-hint]').textContent(), /Move or zoom/);
  // y = 0x + 5, slope 0, is read.
  await fill(page, 1, 'y = 0x + 5');
  await point(page, 'Y-intercept: (0, 5)').waitFor();
  assert.deepEqual(errors, [], 'touch phone: no page errors');
  results.push('390x844 touch: own keys, tap a line and a point, keyboard Enter on a point, no-solution and every-x hints, y = 0x + 5');
  await context.close();
}

// The docked layout still docks (the secure exam's): the graph above the list in its 480px drawer.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(url('layout=docked'), { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-graphing-board="ready"]');
  assert.equal(await page.locator(PANEL).getAttribute('data-graphing-calculator'), 'drawer');
  await fill(page, 1, 'y = x^2 - 4');
  await line(page, 1).focus();
  await point(page, 'X-intercept: (2, 0)').waitFor();
  const graphBox = await page.locator('.gc-graph').boundingBox();
  const listBox = await page.locator('.gc-list').boundingBox();
  assert.ok(graphBox.y + graphBox.height <= listBox.y + 1, 'docked: the graph is above the list');
  await shot(page, '12-docked-1440-light');
  results.push('docked: drawer with gray points');
  await page.close();
}

// A school Chromebook (1366×768): the 604×604 panel fits, twenty lines stay smooth.
{
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error?.message || error)));
  await page.goto(url('layout=floating'), { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-graphing-board="ready"]');
  const box = await page.locator(PANEL).boundingBox();
  assert.deepEqual([Math.round(box.width), Math.round(box.height)], [604, 604], '1366x768: 604×604');
  assert.ok(box.y >= 0 && box.y + box.height <= 768, '1366x768: all of it on screen');
  await line(page, 1).focus();
  for (let n = 1; n <= 20; n += 1) {
    await page.keyboard.type(`y=${n}x-${n}`);
    if (n < 20) {
      await page.keyboard.press('Enter');
      // Type into the new row, not the one just left: it has the focus on the next frame.
      await page.waitForFunction((next) => document.activeElement?.getAttribute('aria-label') === `Line ${next}`, n + 1);
    }
  }
  assert.equal(await page.locator('[data-graphing-line]').count(), 20);
  assert.equal(await page.locator('[data-graphing-add]').isDisabled(), true, 'twenty lines at most');
  await page.locator('[data-graphing-tag="20"]').waitFor();
  // Typing one more character redraws all twenty lines: well inside a frame budget a student would notice.
  const started = Date.now();
  await page.keyboard.type('+1');
  await page.waitForFunction(() => document.querySelector('[data-graphing-line="20"] input').value === 'y=20x-20+1');
  const took = Date.now() - started;
  assert.ok(took < 1500, `1366x768: two keys with twenty lines took ${took}ms`);
  await shot(page, '13-chromebook-1366-twenty-lines');
  assert.deepEqual(errors, [], '1366x768: no page errors');
  results.push(`1366x768: 604×604 on screen, twenty lines (two keys in ${took}ms)`);
  await page.close();
}

// THE FOCUS GOES TO A NEW ROW WHEN IT IS DRAWN, NOT AT THE NEXT FRAME. A frame that comes late (a loaded
// Chromebook redrawing a graph, over about 100 ms) used to let a quick typist's first key land in the row they
// had just left. Every frame is held back 250 ms here and the keys are typed AT ONCE after each action, with
// no wait for the focus (the other phases wait, as a slower runner needs; this one is the student who does not).
for (const [width, height] of [[1440, 900], [390, 844]]) {
  for (const theme of ['light', 'dark']) {
    const at = `late frame ${width}x${height} ${theme}`;
    const phone = width < 720;
    const context = await browser.newContext({ viewport: { width, height }, ...(phone ? { hasTouch: true, isMobile: true } : null) });
    await context.addInitScript((delay) => {
      const frame = window.requestAnimationFrame.bind(window);
      window.requestAnimationFrame = (callback) => window.setTimeout(() => frame(callback), delay);
    }, 250);
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(String(error?.message || error)));
    await page.goto(url(`layout=floating&theme=${theme}`), { waitUntil: 'networkidle' });
    await page.waitForSelector('[data-graphing-board="ready"]');
    // The panel's own focus on opening comes at a frame too: that is the one wait here.
    await page.waitForFunction(() => document.activeElement?.getAttribute('aria-label') === 'Line 1');
    // ENTER, then type at once: the text goes in the new row.
    await page.keyboard.type('y=x');
    await page.keyboard.press('Enter');
    await page.keyboard.type('y=2x');
    assert.equal(await line(page, 1).inputValue(), 'y=x', `${at}: Enter, then typing at once leaves the row it left alone`);
    assert.equal(await line(page, 2).inputValue(), 'y=2x', `${at}: Enter, then typing at once goes in the new row`);
    // The Add menu: a new line, and a new table, take the first key too.
    await page.locator('[data-graphing-add]').click();
    await page.locator('[data-graphing-add-line]').click();
    await page.keyboard.type('y=3');
    assert.equal(await line(page, 3).inputValue(), 'y=3', `${at}: Add > Line, then typing at once goes in the new line`);
    assert.equal(await line(page, 2).inputValue(), 'y=2x', `${at}: and not in the line before`);
    await page.locator('[data-graphing-add]').click();
    await page.locator('[data-graphing-add-table]').click();
    await page.keyboard.type('7');
    assert.equal(await cell(page, 4, 'x-0').inputValue(), '7', `${at}: Add > Table, then typing at once goes in the table's first cell`);
    // A removal: the focus goes to the row before, and the first key goes there.
    await button(page, 'Remove line 4').click();
    await page.keyboard.type('0');
    assert.equal(await line(page, 3).inputValue(), 'y=30', `${at}: after Remove, typing at once goes in the row the focus moves to`);
    // Clear all: the focus is on the one empty line.
    await button(page, 'Edit list').click();
    await button(page, 'Clear all').click();
    await page.keyboard.type('y=5');
    assert.equal(await line(page, 1).inputValue(), 'y=5', `${at}: after Clear all, typing at once goes in the empty line`);
    assert.deepEqual(errors, [], `${at}: no page errors`);
    results.push(`${at}: Enter, Add > Line, Add > Table, Remove, Clear all, each typed at once with every frame 250 ms late: ok`);
    await context.close();
  }
}

await browser.close();
console.log(results.slice(4).join('\n'));
