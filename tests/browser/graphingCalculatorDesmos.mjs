/*
 * THE DESMOS-LIKE CALCULATOR, PHASE 1, IN A REAL BROWSER
 * (docs/plans/2026-12-05-desmos-like-calculator.md) — real Chromium at
 * 1440×900 (a Chromebook-class screen: the 604×604 floating panel) and
 * 390×844 (a phone: full screen), light and dark.
 *
 *   npx vite --host 127.0.0.1 --port 5199 --strictPort &
 *   node tests/browser/graphingCalculatorDesmos.mjs
 *   SHOTS=docs/screenshots/claude/graphing-calculator-desmos-1-20261205 node tests/browser/graphingCalculatorDesmos.mjs
 *
 * The core STAAR technique, end to end: type y = 2x + 3 and y = 7, select a
 * line, tap the gray intersection and read (2, 7); tap the other line on the
 * graph and see its own points; type an equation, 2(x + 4) = 3(x + 9), set a
 * window that reaches its solution, tap it and read (−19, −30), then split it
 * into two lines and find the same point; the table of values; zoom and the
 * default view; drag and keyboard-move the floating panel; and no gray points
 * where the policy turns them off.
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
const point = (page, name) => page.locator(`[data-graphing-points] button[aria-label="${name}"]`);
const shot = async (page, name) => {
  if (shots) await page.screenshot({ path: path.join(shots, `${name}.png`) });
};

// The pixel on screen of a graph point, from the board's view.
const screenOf = async (page, x, y) => page.evaluate(([px, py]) => {
  const board = document.querySelector('[data-graphing-board]');
  const rect = board.getBoundingClientRect();
  const fields = Object.fromEntries([...document.querySelectorAll('[data-graphing-window-field]')].map((input) => [input.dataset.graphingWindowField, Number(input.value.replace('−', '-'))]));
  return {
    x: rect.left + ((px - fields.xMin) / (fields.xMax - fields.xMin)) * rect.width,
    y: rect.top + ((fields.yMax - py) / (fields.yMax - fields.yMin)) * rect.height,
  };
}, [x, y]);

const results = [];
for (const [width, height] of [[1440, 900], [390, 844]]) {
  for (const theme of ['light', 'dark']) {
    const at = `${width}x${height} ${theme}`;
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: shots ? 2 : 1 });
    const errors = [];
    page.on('pageerror', (error) => errors.push(String(error?.message || error)));
    await page.goto(url(`layout=floating&theme=${theme}`), { waitUntil: 'networkidle' });
    await page.locator(PANEL).waitFor();
    await page.waitForSelector('[data-graphing-board="ready"]');
    const phone = width < 720;

    // Floating: 604×604 on a Chromebook-class screen, the whole screen on a phone.
    assert.equal(await page.locator(PANEL).getAttribute('data-graphing-calculator'), phone ? 'fullscreen' : 'floating', at);
    const box = await page.locator(PANEL).boundingBox();
    if (phone) assert.deepEqual([box.width, box.height], [width, height], `${at}: full screen`);
    else assert.deepEqual([Math.round(box.width), Math.round(box.height)], [604, 604], `${at}: 604×604`);
    const noScroll = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
    assert.ok(noScroll, `${at}: no sideways scroll`);

    // The core technique: two lines, select one, tap the gray intersection.
    await line(page, 1).fill('y = 2x + 3');
    await line(page, 1).press('Enter');
    await line(page, 2).fill('y = 7');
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
    await shot(page, `01-intersection-${width}-${theme}`);

    // Tap line 2 on the graph itself: it is selected and shows its own points.
    const onLine2 = await screenOf(page, -6, 7);
    await page.mouse.click(onLine2.x, onLine2.y);
    await page.waitForFunction(() => document.querySelector('[data-graphing-points]')?.getAttribute('aria-label') === 'Points on line 2');
    assert.equal(await point(page, 'Y-intercept: (0, 7)').count(), 1, `${at}: line 2's y-intercept`);
    assert.equal(await point(page, 'X-intercept: (−1.5, 0)').count(), 0, `${at}: line 1's points are gone`);
    // A tap on empty graph lets go of the line.
    const empty = await screenOf(page, 7, -7);
    await page.mouse.click(empty.x, empty.y);
    await page.waitForFunction(() => !document.querySelector('[data-graphing-points]'));

    // Graph both sides of an equation; its solution is off the default screen.
    await line(page, 2).fill('');
    await page.getByRole('button', { name: 'Remove line 2' }).click();
    await line(page, 1).fill('2(x + 4) = 3(x + 9)');
    assert.match(await page.locator('[data-graphing-line="1"]').textContent(), /Both sides graphed as the blue solid line/);
    await line(page, 1).focus();
    await page.waitForFunction(() => /Move or zoom/.test(document.querySelector('[data-graphing-point-hint]')?.textContent || ''));
    // The window: x from −30 to 10, y from −80 to 10.
    await page.locator('[data-graphing-window] summary').click();
    for (const [key, value] of [['xMin', '-30'], ['xMax', '10'], ['yMin', '-80'], ['yMax', '10']]) {
      await page.locator(`[data-graphing-window-field="${key}"]`).fill(value);
    }
    await page.getByRole('button', { name: 'Set window' }).click();
    await point(page, 'Solution: (−19, −30)').waitFor();
    await point(page, 'Solution: (−19, −30)').click();
    assert.match(await label.textContent(), /^\(−19, −30\)solution$/);
    await shot(page, `02-equation-both-sides-${width}-${theme}`);

    // Make each side its own line: the same point, now an intersection.
    await page.locator('[data-graphing-split]').click();
    assert.equal(await line(page, 1).inputValue(), 'y = 2(x + 4)');
    assert.equal(await line(page, 2).inputValue(), 'y = 3(x + 9)');
    await point(page, 'Intersection of lines 1 and 2: (−19, −30)').waitFor();

    // A window the calculator cannot show says why and changes nothing.
    await page.locator('[data-graphing-window-field="xMax"]').fill('-40');
    await page.getByRole('button', { name: 'Set window' }).click();
    await page.getByText('The smallest x must be less than the largest x.').waitFor();
    assert.equal(await page.locator('[data-graphing-window-field="xMin"]').inputValue(), '−30');

    // Default view, then zoom in: the window boxes follow the view.
    await page.getByRole('button', { name: 'Default view' }).click();
    await page.waitForFunction(() => document.querySelector('[data-graphing-window-field="xMax"]').value === '10');
    await page.getByRole('button', { name: 'Zoom in' }).click();
    await page.waitForFunction(() => document.querySelector('[data-graphing-window-field="xMax"]').value === '5');

    // The table of values, for line 1.
    await page.getByRole('button', { name: 'Default view' }).click();
    await page.locator('details:has(summary:text("Table of values")) summary').click();
    const rows = await page.locator('[data-graphing-table] tbody tr').allTextContents();
    assert.deepEqual(rows.slice(0, 3), ['−32', '−24', '−16'], `${at}: y = 2(x + 4) from x = −3`);
    await page.locator('[data-graphing-table]').scrollIntoViewIfNeeded();
    await shot(page, `03-table-${width}-${theme}`);

    // The floating panel moves: drag its title, and the Move button's arrows.
    if (!phone) {
      const before = await page.locator(PANEL).boundingBox();
      const handle = page.locator('[data-graphing-drag-handle] h2');
      const grip = await handle.boundingBox();
      await page.mouse.move(grip.x + 10, grip.y + 10);
      await page.mouse.down();
      await page.mouse.move(grip.x - 290, grip.y + 110, { steps: 6 });
      await page.mouse.up();
      const dragged = await page.locator(PANEL).boundingBox();
      assert.ok(Math.abs(dragged.x - (before.x - 300)) < 2 && Math.abs(dragged.y - (before.y + 100)) < 2, `${at}: dragged ${JSON.stringify(before)} → ${JSON.stringify(dragged)}`);
      await page.locator('[data-graphing-move]').focus();
      await page.keyboard.press('ArrowLeft');
      const nudged = await page.locator(PANEL).boundingBox();
      assert.ok(Math.abs(nudged.x - (dragged.x - 24)) < 2, `${at}: an arrow key moves it 24px`);
      // Dragged far past the edge, it stays on screen.
      const grip2 = await handle.boundingBox();
      await page.mouse.move(grip2.x + 10, grip2.y + 10);
      await page.mouse.down();
      await page.mouse.move(grip2.x + 3000, grip2.y + 3000, { steps: 4 });
      await page.mouse.up();
      const kept = await page.locator(PANEL).boundingBox();
      assert.ok(kept.x + kept.width <= width && kept.y + kept.height <= height, `${at}: kept on screen`);
    }

    assert.deepEqual(errors, [], `${at}: no page errors`);
    results.push(`${at}: ok`);
    await page.close();
  }
}

// Where the policy turns key points off, there are no gray points.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(url('layout=floating&keyPoints=0'), { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-graphing-board="ready"]');
  await line(page, 1).fill('y = 2x + 3');
  await line(page, 1).press('Enter');
  await line(page, 2).fill('y = 7');
  await line(page, 1).focus();
  await page.waitForTimeout(300);
  assert.equal(await page.locator('[data-graphing-points]').count(), 0, 'keyPoints off: no gray points');
  assert.equal(await page.locator('[data-graphing-point-hint]').count(), 0);
  // PR #705 review: an equation's caption, and what a screen reader hears,
  // read the same whether it has no solution, every x, or one: no answer given away.
  await line(page, 2).fill('');
  await page.getByRole('button', { name: 'Remove line 2' }).click();
  const neutral = 'Both sides graphed as the blue solid line.';
  for (const equation of ['2x + 1 = 2x + 3', '2(x + 1) = 2x + 2', '2(x + 4) = 3(x + 9)']) {
    await line(page, 1).fill(equation);
    await line(page, 1).focus();
    await page.waitForFunction((text) => document.querySelector('[data-graphing-announcement]')?.textContent === text, `Line 1: ${neutral}`);
    const caption = await page.locator(`[id="${await line(page, 1).getAttribute('aria-describedby')}"]`).textContent();
    // The caption, then the "Make each side its own line" button inside it.
    assert.equal(caption.replace('Make each side its own line', ''), neutral, `keyPoints off, ${equation}: the caption`);
    assert.doesNotMatch(await page.locator(PANEL).textContent(), /no solution|every x|never meet|cross at the solution/i, `keyPoints off, ${equation}`);
  }
  results.push('keyPoints off: no gray points; one neutral caption and announcement for every equation');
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
  await line(page, 1).fill('y = 2x + 3');
  await line(page, 1).press('Enter');
  await line(page, 2).fill('y = 7');
  // Touch: tap line 2 on the graph, then tap its gray crossing.
  const onLine2 = await screenOf(page, -6, 7);
  await page.touchscreen.tap(onLine2.x, onLine2.y);
  await page.waitForFunction(() => document.querySelector('[data-graphing-points]')?.getAttribute('aria-label') === 'Points on line 2');
  await point(page, 'Intersection of lines 1 and 2: (2, 7)').tap();
  assert.match(await page.locator('[data-graphing-point-label]').textContent(), /^\(2, 7\)intersection$/, 'touch: the tapped point shows its coordinates');
  // Keyboard only: Tab from the line box reaches the gray points; Enter shows one.
  await line(page, 1).focus();
  await page.waitForFunction(() => document.querySelector('[data-graphing-points]')?.getAttribute('aria-label') === 'Points on line 1');
  const yIntercept = point(page, 'Y-intercept: (0, 3)');
  await yIntercept.focus();
  await page.keyboard.press('Enter');
  assert.equal(await yIntercept.getAttribute('aria-pressed'), 'true', 'keyboard: Enter shows the point');
  assert.match(await page.locator('[data-graphing-point-label]').textContent(), /^\(0, 3\)y-intercept$/);
  // No solution and every x: said plainly, never "move or zoom".
  await line(page, 2).fill('');
  await page.getByRole('button', { name: 'Remove line 2' }).click();
  await line(page, 1).fill('2x + 1 = 2x + 3');
  await line(page, 1).focus();
  await page.waitForFunction(() => /never meet, wherever you look: the equation has no solution/.test(document.querySelector('[data-graphing-point-hint]')?.textContent || ''));
  assert.match(await page.locator('[data-graphing-line="1"]').textContent(), /They never meet: no solution\./, 'the line caption agrees');
  await page.waitForFunction(() => document.querySelector('[data-graphing-announcement]')?.textContent === 'Line 1: Both sides graphed as the blue solid line. They never meet: no solution.');
  await shot(page, '05-no-solution-390-touch-light');
  await line(page, 1).fill('2(x + 1) = 2x + 2');
  await page.waitForFunction(() => /every x is a solution/.test(document.querySelector('[data-graphing-point-hint]')?.textContent || ''));
  assert.doesNotMatch(await page.locator('[data-graphing-point-hint]').textContent(), /Move or zoom/);
  // y = 0x + 5, slope 0, is read.
  await line(page, 1).fill('y = 0x + 5');
  await point(page, 'Y-intercept: (0, 5)').waitFor();
  assert.deepEqual(errors, [], 'touch phone: no page errors');
  results.push('390x844 touch: tap a line and a point, keyboard Enter on a point, no-solution and every-x hints, y = 0x + 5');
  await context.close();
}

// The docked layout still docks (the secure exam's and an assignment's).
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(url('layout=docked'), { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-graphing-board="ready"]');
  assert.equal(await page.locator(PANEL).getAttribute('data-graphing-calculator'), 'drawer');
  await line(page, 1).fill('y = x^2 - 4');
  await line(page, 1).focus();
  await point(page, 'X-intercept: (2, 0)').waitFor();
  await shot(page, '04-docked-1440-light');
  results.push('docked: drawer with gray points');
  await page.close();
}

await browser.close();
console.log(results.join('\n'));
