/*
 * PLANE SPACE, "BUILD IT", IN A REAL BROWSER — WITH THE SWITCH ON.
 * Real Chromium at 1366x768 (a school Chromebook, which has no touch screen),
 * the item mounted through QuestionEngine (planeSpace.html) on a dev server
 * whose build constant turns the switch on:
 *
 *   npx vite --config tests/browser/planeSpaceOn.vite.config.mjs --host 127.0.0.1 --port 5198 --strictPort &
 *   node tests/browser/planeSpace.mjs            (SHOTS=<folder> to write the pictures)
 *
 * Twice over, once with the keyboard alone and once with the mouse alone:
 * choose a plane, tilt it, slide it, turn the view, submit. Then: the picture
 * is never cut off, whichever way it is turned; the words under the equations
 * follow every change; untouched planes are not an answer; a wrong build is
 * marked wrong part by part; Undo takes back one whole drag; and what is sent
 * for marking is the twelve whole numbers and nothing else.
 */
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { pictureWords } from './planeSpacePictureWords.mjs';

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
const open = async (query) => {
  const page = await browser.newPage({ viewport: VIEWPORT, deviceScaleFactor: shots ? 2 : 1 });
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error?.message || error)));
  await page.goto(`${origin}/tests/browser/planeSpace.html?${query}`, { waitUntil: 'networkidle' });
  await page.locator(`${ROOT} canvas`).waitFor();
  await page.waitForTimeout(300);
  return { page, errors };
};
const shot = async (page, name) => { if (shots) await page.screenshot({ path: path.join(shots, `${name}.png`) }); };
const planes = async (page) => JSON.parse(await page.locator(ROOT).getAttribute('data-plane-space-planes'));
const meeting = (page) => page.locator(ROOT).getAttribute('data-plane-space-meeting');
const description = (page) => page.locator('[data-plane-space-description]').innerText();
const pressed = (page) => page.locator('[data-plane-space-choose][aria-pressed="true"]').getAttribute('data-plane-space-choose');
const graded = (page) => page.evaluate(() => window.__mmGraded);
const settle = (page) => page.waitForTimeout(450);

/** Move focus with Tab alone until it is on `selector` (a keyboard user's only way there). */
const tabTo = async (page, selector, { back = false } = {}) => {
  for (let press = 0; press < 80; press += 1) {
    if (await page.evaluate((wanted) => document.activeElement?.matches(wanted) === true, selector)) return;
    await page.keyboard.press(back ? 'Shift+Tab' : 'Tab');
  }
  assert.fail(`Tab never reached ${selector}`);
};
const keyPress = async (page, selector, times = 1, key = 'Enter') => {
  await tabTo(page, selector);
  for (let press = 0; press < times; press += 1) await page.keyboard.press(key);
};

/** How much of the picture's outer ring is painted: 0 when nothing touches the edge. */
const paintedOnEdge = (page) => page.locator(`${ROOT} canvas`).evaluate((canvas) => {
  const context = canvas.getContext('2d');
  const { width, height } = canvas;
  const ring = 3;
  let painted = 0;
  const count = (x, y, w, h) => { const data = context.getImageData(x, y, w, h).data; for (let index = 3; index < data.length; index += 4) if (data[index] > 0) painted += 1; };
  count(0, 0, width, ring); count(0, height - ring, width, ring); count(0, 0, ring, height); count(width - ring, 0, ring, height);
  return painted;
});
const paintedInside = (page) => page.locator(`${ROOT} canvas`).evaluate((canvas) => {
  const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
  let painted = 0;
  for (let index = 3; index < data.length; index += 4) if (data[index] > 0) painted += 1;
  return painted / (canvas.width * canvas.height);
});
/** Everything the tool shows is inside the window's width, and nothing scrolls sideways. */
const fitsWidth = async (page) => {
  const box = await page.evaluate((root) => {
    const tool = document.querySelector(root).getBoundingClientRect();
    return { left: tool.left, right: tool.right, scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth };
  }, ROOT);
  assert.ok(box.left >= 0 && box.right <= VIEWPORT.width, `the tool is inside the window (${box.left} to ${box.right})`);
  assert.ok(box.scroll <= box.client, 'nothing scrolls sideways');
};

/* ------------------------------------------------------------ keyboard alone */
{
  const { page, errors } = await open('item=onePoint');
  assert.deepEqual(await planes(page), [[0, 0, 1, -3], [0, 0, 1, 0], [0, 0, 1, 3]]);
  assert.equal(await meeting(page), 'none');
  assert.match(await description(page), /A and B are parallel and never meet\..*No point is on all three\./s);
  assert.ok(await paintedInside(page) > 0.05, 'the picture is drawn');
  assert.equal(await paintedOnEdge(page), 0, 'nothing is cut off at the start');
  await fitsWidth(page);
  await shot(page, 'build-start');

  // Untouched planes are not an answer: Submit is closed, says so and records nothing.
  await keyPress(page, '[data-plane-space-submit]');
  assert.equal(await page.locator('[data-plane-space-submit]').getAttribute('aria-disabled'), 'true');
  assert.equal((await page.locator('[data-plane-space-submit]').innerText()).trim(), 'Submit — enter an answer first');
  assert.deepEqual(await graded(page), []);

  // Choose B, tilt it (x number up), choose C, tilt it (y number up, twice, then one back).
  await tabTo(page, '[data-plane-space-choose="B"]', { back: true });
  await page.keyboard.press('Enter');
  assert.equal(await pressed(page), 'B');
  await keyPress(page, '[data-plane-space-stepper="x"] [data-step="up"]');
  assert.deepEqual((await planes(page))[1], [1, 0, 1, 0]);
  assert.match(await description(page), /A and B meet in a line\./);
  await tabTo(page, '[data-plane-space-choose="C"]', { back: true });
  await page.keyboard.press('Space');
  assert.equal(await pressed(page), 'C');
  await keyPress(page, '[data-plane-space-stepper="y"] [data-step="up"]', 2);
  await keyPress(page, '[data-plane-space-stepper="y"] [data-step="down"]');
  // Slide C (its "equals" down by two).
  await keyPress(page, '[data-plane-space-stepper="d"] [data-step="down"]', 2);
  assert.deepEqual(await planes(page), [[0, 0, 1, -3], [1, 0, 1, 0], [0, 1, 1, 1]]);
  assert.equal(await meeting(page), 'point');
  assert.match(await description(page), /All three meet in one point\./);

  // A number cannot leave what the controls reach, and a plane cannot lose x, y and z together.
  await tabTo(page, '[data-plane-space-choose="A"]', { back: true });
  await page.keyboard.press('Enter');
  assert.equal(await page.locator('[data-plane-space-stepper="z"] [data-step="down"]').isDisabled(), true, 'A is z = -3: taking z away would leave no plane');

  // Turn the view every way; the picture is never cut off.
  for (const [button, times] of [['left', 7], ['up', 9], ['right', 13], ['down', 20]]) {
    await keyPress(page, `[data-plane-space-view="${button}"]`, times);
    await settle(page);
    assert.equal(await paintedOnEdge(page), 0, `nothing is cut off after turning ${button}`);
  }
  await keyPress(page, '[data-plane-space-view="home"]');
  await settle(page);
  await shot(page, 'build-keyboard-one-point');

  // Submit. What is recorded is the grader's verdict on the twelve numbers.
  await keyPress(page, '[data-plane-space-submit]');
  await page.locator('[data-plane-space-result]').waitFor();
  const [record] = await graded(page);
  assert.equal(record.isCorrect, true);
  assert.deepEqual(record.parts.map((part) => [part.id, part.isCorrect]), [['one-point', true], ['built', true]]);
  assert.equal(record.parts[1].response, 'A: z = \u22123; B: x + z = 0; C: y + z = 1');
  assert.match(await page.locator('[data-plane-space-result]').innerText(), /Your planes meet the way the task asks/);
  assert.deepEqual(errors, []);
  await shot(page, 'build-keyboard-submitted');
  await page.close();
}

/* --------------------------------------------------------------- mouse alone */
{
  const { page, errors } = await open('item=noSolutionNoParallel');
  const canvas = page.locator(`${ROOT} canvas`);
  let box = await canvas.boundingBox();
  const find = async () => { box = await canvas.boundingBox(); };
  const knob = async () => (await canvas.getAttribute('data-plane-space-knob')).split(',').map(Number);
  /** Press the picture where plane `name` is on top: found the way a student finds it, by pressing. */
  const grab = async (name) => {
    await find();
    for (let y = 0.2; y < 0.85; y += 0.05) {
      for (let x = 0.2; x < 0.85; x += 0.05) {
        await page.mouse.click(box.x + box.width * x, box.y + box.height * y);
        if (await pressed(page) === name) return [box.x + box.width * x, box.y + box.height * y];
      }
    }
    return assert.fail(`no press on the picture chose plane ${name}`);
  };
  const drag = async (from, by) => {
    await page.mouse.move(from[0], from[1]);
    await page.mouse.down();
    await page.mouse.move(from[0] + by[0] / 2, from[1] + by[1] / 2, { steps: 4 });
    await page.mouse.move(from[0] + by[0], from[1] + by[1], { steps: 4 });
    await page.mouse.up();
    await settle(page);
  };
  const start = await planes(page);

  // Pressing a plane chooses it and changes nothing.
  const onB = await grab('B');
  assert.deepEqual(await planes(page), start);

  // Dragging the plane slides it: only its "equals" changes, by whole numbers.
  await drag(onB, [0, -70]);
  const slid = await planes(page);
  assert.deepEqual(slid[1].slice(0, 3), [0, 0, 1]);
  assert.ok(Number.isInteger(slid[1][3]) && slid[1][3] > 0, `B slid up (${slid[1][3]})`);
  assert.deepEqual([slid[0], slid[2]], [start[0], start[2]]);

  // One drag is one Undo.
  await page.locator('.mathmaster-universal-undo.mathmaster-work-bar-tool').click();
  assert.deepEqual(await planes(page), start);

  // Dragging a plane's knob tilts it to whole numbers the controls can reach.
  const tilt = async (name, by) => {
    await grab(name);
    await settle(page);
    await find();
    const [x, y] = await knob();
    await drag([box.x + x, box.y + y], by);
    return (await planes(page))['ABC'.indexOf(name)];
  };
  const tilted = await tilt('A', [90, 30]);
  assert.notDeepEqual(tilted.slice(0, 3), [0, 0, 1], 'A is tilted');
  assert.ok(tilted.every(Number.isInteger) && tilted.slice(0, 3).every((value) => Math.abs(value) <= 3) && Math.abs(tilted[3]) <= 15);
  await tilt('B', [-80, 40]);
  await tilt('C', [20, 90]);
  assert.equal(await paintedOnEdge(page), 0, 'nothing is cut off after the drags');

  // Dragging the empty box turns the view and changes no plane.
  const before = await planes(page);
  await drag([box.x + 12, box.y + 12], [120, 60]);
  assert.deepEqual(await planes(page), before);
  assert.equal(await paintedOnEdge(page), 0, 'nothing is cut off after turning the view by dragging');
  await page.locator('[data-plane-space-view="home"]').click();
  await shot(page, 'build-mouse-tilted');

  // Submit by mouse. Whatever was built, the record agrees with the words on screen.
  const words = await description(page);
  const said = await meeting(page);
  await page.locator('[data-plane-space-submit]').click();
  await page.locator('[data-plane-space-result]').waitFor();
  const [record] = await graded(page);
  const noParallel = !/parallel|same plane/.test(words);
  assert.equal(record.parts.find((part) => part.id === 'no-parallel').isCorrect, noParallel);
  assert.equal(record.parts.find((part) => part.id === 'no-point').isCorrect, said === 'none');
  assert.equal(record.isCorrect, noParallel && said === 'none');
  assert.equal(await page.locator('[data-plane-space-part]').count(), 2, 'the result names each requirement, and not the evidence part');
  assert.deepEqual(errors, []);
  await shot(page, 'build-mouse-submitted');

  // Start over puts the planes back and takes the verdict off the screen.
  await page.locator('[data-plane-space-reset]').click();
  assert.deepEqual(await planes(page), start);
  assert.equal(await page.locator('[data-plane-space-result]').count(), 0);
  await page.close();
}

/* -------------------------------------------- the star, and the dot with no numbers */
{
  const { page, errors } = await open('item=throughPoint');
  assert.match(await pictureWords(page.locator(`${ROOT} canvas`)), /Plane A: z = \u22123\..*No point is on all three\./s);
  // Build x = 2, y = 1, z = 3 with the buttons: the planes meet at the star.
  const set = async (name, moves) => {
    await page.locator(`[data-plane-space-choose="${name}"]`).click();
    for (const [stepper, direction, times] of moves) {
      for (let press = 0; press < times; press += 1) await page.locator(`[data-plane-space-stepper="${stepper}"] [data-step="${direction}"]`).click();
    }
  };
  await set('A', [['x', 'up', 1], ['z', 'down', 1], ['d', 'up', 5]]);
  await set('B', [['y', 'up', 1], ['z', 'down', 1], ['d', 'up', 1]]);
  assert.deepEqual(await planes(page), [[1, 0, 0, 2], [0, 1, 0, 1], [0, 0, 1, 3]]);
  assert.equal(await meeting(page), 'point');
  // No coordinates of the meeting point are written anywhere in the tool; the star's are the task's own.
  const text = await page.locator(ROOT).innerText();
  assert.doesNotMatch(text, /\(\s*2\s*,\s*1\s*,\s*3\s*\)/);
  await page.locator('[data-plane-space-submit]').click();
  await page.locator('[data-plane-space-result]').waitFor();
  const [record] = await graded(page);
  assert.equal(record.isCorrect, true);
  assert.deepEqual(record.parts.map((part) => part.id), ['through-A', 'through-B', 'through-C', 'only-point', 'built']);
  assert.deepEqual(errors, []);
  await shot(page, 'build-through-point');
  await page.close();
}

await browser.close();
console.log('Plane Space, Build it: keyboard alone, mouse alone and the starred point all passed at 1366x768.');
