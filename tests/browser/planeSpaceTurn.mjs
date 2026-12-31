/*
 * PLANE SPACE, "TURN THE PLANES", IN A REAL BROWSER — WITH THE SWITCH ON.
 * Real Chromium at 1366x768, the item mounted through QuestionEngine
 * (planeSpace.html?item=turn) on a dev server whose build constant turns the
 * switch on:
 *
 *   npx vite --config tests/browser/planeSpaceOn.vite.config.mjs --host 127.0.0.1 --port 5198 --strictPort &
 *   node tests/browser/planeSpaceTurn.mjs            (SHOTS=<folder> to write the pictures)
 *
 * With the keyboard alone: the whole system is solved in seven moves, and what
 * is sent for marking is the list of moves and nothing else. With the mouse
 * alone: a plane is chosen in the picture, turned, renamed, a move is taken
 * back, and an unfinished answer is marked letter by letter. Throughout: a
 * multiple being tried turns the plane in the picture before it is a move;
 * every form on screen still has the same solution (which the tool never
 * writes); and the picture is never cut off.
 */
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const origin = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5198';
const shots = process.env.SHOTS || null;
const launchOptions = {};
if (process.env.CHROMIUM_PATH) launchOptions.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launchOptions.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launchOptions);
if (shots) mkdirSync(shots, { recursive: true });

const VIEWPORT = { width: 1366, height: 768 };
const ROOT = '.mm-plane-space';
const SYSTEM = [[1, 1, 1, 6], [2, -1, 1, 3], [1, 2, -1, 2]];
const SOLUTION = [1, 2, 3]; // known to this test only: the tool is never told it
const open = async () => {
  const page = await browser.newPage({ viewport: VIEWPORT, deviceScaleFactor: shots ? 2 : 1 });
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error?.message || error)));
  await page.goto(`${origin}/tests/browser/planeSpace.html?item=turn`, { waitUntil: 'networkidle' });
  await page.locator(`${ROOT}[data-plane-space-mode="turn"] canvas`).waitFor();
  await page.waitForTimeout(300);
  return { page, errors };
};
const shot = async (page, name) => { if (shots) await page.screenshot({ path: path.join(shots, `${name}.png`) }); };
const planes = async (page) => JSON.parse(await page.locator(ROOT).getAttribute('data-plane-space-planes'));
const moveCount = async (page) => Number(await page.locator(ROOT).getAttribute('data-plane-space-moves'));
const equation = (page, name) => page.locator(`[data-plane-space-choose="${name}"] .ps-equation`).innerText();
const pressed = (page) => page.locator('[data-plane-space-choose][aria-pressed="true"]').getAttribute('data-plane-space-choose');
const said = (page) => page.locator('[data-plane-space-description]').innerText();
const log = (page) => page.locator('[data-plane-space-log]').innerText();
const graded = (page) => page.evaluate(() => window.__mmGraded);
const settle = (page) => page.waitForTimeout(450);
/** Every equation shown still has the solution the system started with: no move changes it. */
const sameSolution = async (page) => {
  for (const row of await planes(page)) assert.equal(row[0] * SOLUTION[0] + row[1] * SOLUTION[1] + row[2] * SOLUTION[2], row[3], `${row} lost the solution`);
  assert.equal(await page.locator(ROOT).getAttribute('data-plane-space-meeting'), 'point');
};
const paintedOnEdge = (page) => page.locator(`${ROOT} canvas`).evaluate((canvas) => {
  const context = canvas.getContext('2d');
  const { width, height } = canvas;
  let painted = 0;
  const count = (x, y, w, h) => { const data = context.getImageData(x, y, w, h).data; for (let index = 3; index < data.length; index += 4) if (data[index] > 0) painted += 1; };
  count(0, 0, width, 3); count(0, height - 3, width, 3); count(0, 0, 3, height); count(width - 3, 0, 3, height);
  return painted;
});

const tabTo = async (page, selector) => {
  // Forward first, then back: a keyboard user goes whichever way is shorter.
  for (const key of ['Tab', 'Shift+Tab']) {
    for (let press = 0; press < 60; press += 1) {
      if (await page.evaluate((wanted) => document.activeElement?.matches(wanted) === true, selector)) return;
      await page.keyboard.press(key);
    }
  }
  assert.fail(`Tab never reached ${selector}`);
};
const keyPress = async (page, selector, times = 1, key = 'Enter') => {
  await tabTo(page, selector);
  for (let press = 0; press < times; press += 1) await page.keyboard.press(key);
};

/* ------------------------------------------------------------ keyboard alone */
{
  const { page, errors } = await open();
  assert.deepEqual(await planes(page), SYSTEM);
  await sameSolution(page);
  assert.equal(await paintedOnEdge(page), 0, 'nothing is cut off at the start');
  assert.match(await said(page), /All three planes meet in one point\..*0 of 3 equations name one letter alone\./s);
  assert.match(await log(page), /Moves \(0 of 40\): none yet\./);

  // No move is not an answer: Submit is closed and says so.
  await keyPress(page, '[data-plane-space-submit]');
  assert.equal(await page.locator('[data-plane-space-submit]').getAttribute('aria-disabled'), 'true');
  assert.equal((await page.locator('[data-plane-space-submit]').innerText()).trim(), 'Submit — enter an answer first');
  assert.deepEqual(await graded(page), []);

  /** One "add" move, entirely by keyboard: the plane to change, the plane to add, how many times, Do this move. */
  const addMove = async (target, source, k) => {
    await keyPress(page, `[data-plane-space-choose="${target}"]`);
    assert.equal(await pressed(page), target);
    await keyPress(page, `[data-plane-space-partner="${source}"]`, 1, 'Space');
    assert.equal(await page.locator(`[data-plane-space-partner="${source}"]`).getAttribute('aria-pressed'), 'true');
    const before = await moveCount(page);
    await keyPress(page, `[data-plane-space-dial="${k < 0 ? 'down' : 'up'}"]`, Math.abs(k));
    // The multiple being tried already turns the plane in the picture, and is not yet a move.
    assert.equal(await moveCount(page), before);
    assert.match(await page.locator('[data-plane-space-preview]').innerText(), new RegExp(`^${target} \u2192 ${target} [+\u2212] .*${source} would make plane ${target}: `));
    await sameSolution(page);
    await keyPress(page, '[data-plane-space-lock]');
    assert.equal(await moveCount(page), before + 1);
    assert.equal(await page.locator('[data-plane-space-dial-value]').innerText(), '0', 'the dial rests again');
    await sameSolution(page);
  };

  // The lock button does nothing while the dial rests.
  assert.equal(await page.locator('[data-plane-space-lock]').isDisabled(), true);

  await addMove('B', 'A', -2);
  assert.equal(await equation(page, 'B'), '\u22123y \u2212 z = \u22129');
  assert.match(await said(page), /Move 1: B \u2192 B \u2212 2\u00b7A\. Plane B is now \u22123y \u2212 z = \u22129\. It crosses the y-axis at 3 and the z-axis at 9\. The z-axis crossing is outside the box\. It does not cross the x-axis\. 0 of 3 equations name one letter alone\./);
  await addMove('C', 'A', -1);
  assert.equal(await equation(page, 'C'), 'y \u2212 2z = \u22124');
  await addMove('B', 'C', 3);
  assert.equal(await equation(page, 'B'), '\u22127z = \u221221');

  // Rename B: divide by its common factor. The plane does not move; its name does.
  const before = await planes(page);
  await keyPress(page, '[data-plane-space-divide]');
  assert.equal(await equation(page, 'B'), 'z = 3');
  assert.deepEqual((await planes(page))[1], before[1].map((value) => value / -7 + 0));
  assert.match(await said(page), /Move 4: B \u2192 B \u00f7 \(\u22127\)\..*1 of 3 equations names one letter alone\./);
  await sameSolution(page);

  await addMove('C', 'B', 2);
  assert.equal(await equation(page, 'C'), 'y = 2');
  await addMove('A', 'B', -1);
  await addMove('A', 'C', -1);
  assert.equal(await equation(page, 'A'), 'x = 1');
  assert.match(await said(page), /3 of 3 equations name one letter alone\./);
  assert.match(await log(page), /Moves \(7 of 40\): 1\. B \u2192 B \u2212 2\u00b7A; 2\. C \u2192 C \u2212 A; 3\. B \u2192 B \+ 3\u00b7C; 4\. B \u2192 B \u00f7 \(\u22127\); 5\. C \u2192 C \+ 2\u00b7B; 6\. A \u2192 A \u2212 B; 7\. A \u2192 A \u2212 C/);
  await settle(page);
  assert.equal(await paintedOnEdge(page), 0, 'nothing is cut off at the end');
  await shot(page, 'turn-keyboard-solved');

  await keyPress(page, '[data-plane-space-submit]');
  await page.locator('[data-plane-space-result]').waitFor();
  const [record] = await graded(page);
  assert.equal(record.isCorrect, true);
  assert.deepEqual(record.parts.map((part) => [part.id, part.isCorrect]), [
    ['alone-x', true], ['alone-y', true], ['alone-z', true], ['legal', true], ['last-form', true], ['moves-1', true],
  ]);
  assert.equal(record.parts.find((part) => part.id === 'last-form').response, 'A: x = 1; B: z = 3; C: y = 2');
  assert.match(await page.locator('[data-plane-space-result]').innerText(), /Each equation names one letter alone/);
  assert.equal(await page.locator('[data-plane-space-part]').count(), 3, 'the result names the three letters, and not the evidence parts');
  assert.deepEqual(errors, []);
  await shot(page, 'turn-keyboard-submitted');
  await page.close();
}

/* --------------------------------------------------------------- mouse alone */
{
  const { page, errors } = await open();
  const canvas = page.locator(`${ROOT} canvas`);
  const box = await canvas.boundingBox();
  const click = (selector) => page.locator(selector).click();
  /** Press the picture where plane `name` is on top. */
  const grab = async (name) => {
    for (let y = 0.2; y < 0.85; y += 0.05) {
      for (let x = 0.2; x < 0.85; x += 0.05) {
        await page.mouse.click(box.x + box.width * x, box.y + box.height * y);
        if (await pressed(page) === name) return [box.x + box.width * x, box.y + box.height * y];
      }
    }
    return assert.fail(`no press on the picture chose plane ${name}`);
  };

  // Pressing a plane in the picture chooses it; dragging in the picture turns the view and never the planes.
  const onC = await grab('C');
  await page.mouse.move(onC[0], onC[1]);
  await page.mouse.down();
  await page.mouse.move(onC[0] + 80, onC[1] - 40, { steps: 6 });
  await page.mouse.up();
  assert.deepEqual(await planes(page), SYSTEM);
  assert.equal(await moveCount(page), 0);
  await click('[data-plane-space-view="home"]');

  // C -> C - A, tried first the wrong way round and corrected on the dial before it is a move.
  await click('[data-plane-space-partner="A"]');
  await click('[data-plane-space-dial="up"]');
  assert.deepEqual((await planes(page))[2], [2, 3, 0, 8], 'the picture shows C + A while it is being tried');
  await click('[data-plane-space-dial="down"]');
  assert.deepEqual(await planes(page), SYSTEM, 'the dial back at 0 shows the system as it stands');
  await click('[data-plane-space-dial="down"]');
  await click('[data-plane-space-lock]');
  assert.equal(await equation(page, 'C'), 'y \u2212 2z = \u22124');
  assert.equal(await moveCount(page), 1);

  // Rename C twice (times 2, then divide by 2): two moves, the same plane.
  await click('[data-plane-space-scale="2"]');
  assert.equal(await equation(page, 'C'), '2y \u2212 4z = \u22128');
  await click('[data-plane-space-divide]');
  assert.equal(await equation(page, 'C'), 'y \u2212 2z = \u22124');
  assert.equal(await moveCount(page), 3);
  await sameSolution(page);

  // Undo takes back one move at a time.
  await click('.mathmaster-universal-undo.mathmaster-work-bar-tool');
  assert.equal(await moveCount(page), 2);
  assert.equal(await equation(page, 'C'), '2y \u2212 4z = \u22128');
  await click('.mathmaster-universal-undo.mathmaster-work-bar-tool');
  assert.equal(await moveCount(page), 1);

  // An unfinished answer is marked letter by letter, by the grader's replay of the one move.
  await click('[data-plane-space-submit]');
  await page.locator('[data-plane-space-result]').waitFor();
  const [record] = await graded(page);
  assert.equal(record.isCorrect, false);
  assert.deepEqual(record.parts.filter((part) => part.graded !== false).map((part) => part.isCorrect), [false, false, false]);
  assert.equal(record.parts.find((part) => part.id === 'moves-1').response, '1. C \u2192 C \u2212 A');
  assert.match(await page.locator('[data-plane-space-result]').innerText(), /Not every equation names one letter alone yet/);
  await shot(page, 'turn-mouse-unfinished');

  // Start over: the system as it was given, no moves, the verdict off the screen.
  await click('[data-plane-space-reset]');
  assert.deepEqual(await planes(page), SYSTEM);
  assert.equal(await moveCount(page), 0);
  assert.equal(await page.locator('[data-plane-space-result]').count(), 0);
  assert.deepEqual(errors, []);
  await page.close();
}

await browser.close();
console.log('Plane Space, Turn the planes: keyboard alone and mouse alone both passed at 1366x768.');
