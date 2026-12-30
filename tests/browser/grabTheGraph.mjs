/*
 * GRAB THE GRAPH, BY MOUSE AND BY KEYBOARD ALONE, AT 1366x768.
 *
 *   node tests/browser/grabTheGraph.mjs [--shots=<dir>]
 *
 * The switch ships off, so this starts its own two servers with it on, for
 * this test only, and stops them at the end:
 *   grabTheGraphOn.vite.config.mjs    one question in the real QuestionEngine
 *   grabTheGraphApp.vite.config.mjs   the real app, its bars around the panel
 *
 *   mouse      the equation, the boxes and the curve follow the drag before it
 *              is let go; one Undo takes back one drag; Escape puts a held
 *              handle back; an arm is taken hold of anywhere along it; an arm
 *              dragged under the vertex flips the graph; Submit marks it right
 *   feedback   after Submit the lab says what to compare, or that it matches
 *   keyboard   from the boxes to Submit with no pointer: a drawn focus ring,
 *              arrows on both handles, the equation said once it settles
 *   stillPage  an arrow key on a handle does not scroll the page
 *   typing     the boxes move the handles, and what is sent is, character for
 *              character, what dragging to the same graph sends
 *   reload     the graph comes back where it was left
 *   units      a unit up is as long as a unit across, in the panel and the app
 *   looks      handles on the curve at every size; dark, forced colours,
 *              reduced motion; no sideways scroll on a phone
 *   touch      a finger on emulated phones and a tablet, upright and sideways:
 *              it drags both handles without scrolling the page, a second
 *              finger changes nothing, and a swipe on the empty grid scrolls
 *   workView   the same handles in Work View, which Escape still closes
 *   elsewhere  another family, a target off the grid: today's panel
 *   app        between the pinned task and the bar, the boxes, the whole grid
 *              and Submit are on the screen together; a finished question's
 *              handles do nothing
 */
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { newSchoolContext } from './teacherWorkflow/schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const SHOTS = process.argv.find((arg) => arg.startsWith('--shots='))?.slice('--shots='.length) || null;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });

const servers = [];
process.on('exit', () => servers.forEach((server) => { try { process.kill(-server.pid, 'SIGKILL'); } catch { /* gone */ } }));
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => process.exit(1));
const serve = async (config, port, page) => {
  servers.push(spawn('npx', ['vite', '--config', `tests/browser/${config}`, '--host', '127.0.0.1', '--port', String(port), '--strictPort'], { cwd: repo, stdio: 'ignore', detached: true }));
  for (let attempt = 0; attempt < 240; attempt += 1) {
    try { if ((await fetch(`http://127.0.0.1:${port}${page}`)).ok) return `http://127.0.0.1:${port}${page}`; } catch { /* not up yet */ }
    await wait(500);
  }
  throw new Error(`${config} did not start on ${port}`);
};
const [ONE, APP] = await Promise.all([
  serve('grabTheGraphOn.vite.config.mjs', 5291, '/tests/browser/grabTheGraph.html'),
  serve('grabTheGraphApp.vite.config.mjs', 5292, '/tests/browser/teacherWorkflow/index.html'),
]);

const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
const browser = await chromium.launch(launch);
const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail ? ` — ${detail}` : ''}`);
  if (!ok) failures.push(label);
};
const same = (actual, wanted, label) => check(JSON.stringify(actual) === JSON.stringify(wanted), label, `${JSON.stringify(actual)}${JSON.stringify(actual) === JSON.stringify(wanted) ? '' : `, wanted ${JSON.stringify(wanted)}`}`);

const CHROMEBOOK = { viewport: { width: 1366, height: 768 } };
const THIRD = { mode: 'match', family: 'absolute', target: { a: 1 / 3, h: 2, k: -3 }, initial: { a: 1, h: 0, k: 0 }, graphBounds: { xMin: -8, xMax: 8, yMin: -8, yMax: 8 }, prompt: 'Match the target graph.' };
let runs = 0;
const open = async (spec = THIRD, options = CHROMEBOOK, run = null) => {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  page.on('pageerror', (error) => { check(false, 'no page error', error.message); });
  runs += 1;
  await page.goto(`${ONE}?run=${run || `r${runs}`}&spec=${encodeURIComponent(JSON.stringify(spec))}`, { waitUntil: 'networkidle' });
  await page.locator('svg.mathmaster-responsive-canvas').first().waitFor();
  await page.waitForTimeout(300);
  return page;
};
const shot = async (page, name) => { if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `${name}.png`) }); };
const equation = (page) => page.locator('[data-grab-equation]').innerText();
const boxes = (page) => page.locator('[data-grab-the-graph] input[type="number"]').evaluateAll((list) => list.map((box) => box.value));
const sent = (page) => page.evaluate(() => window.__GRADES__.map((args) => ({ right: args[0], value: args[5]?.toolResponse?.value })));
const submit = (page) => page.locator('[data-grab-the-graph]').getByRole('button', { name: /^(Submit|Check)/ }).click();

/** Where a point of the grid is on the screen, read from the plane's own drawing. */
const onScreen = (page, x, y, bounds = THIRD.graphBounds) => page.evaluate(([gx, gy, b]) => {
  const plane = document.querySelector('[data-grab-the-graph] svg[data-mm-plane]');
  const paper = plane.querySelector('[data-mm-plane-part="paper"]').getBoundingClientRect();
  return [paper.left + ((gx - b.xMin) / (b.xMax - b.xMin)) * paper.width, paper.bottom - ((gy - b.yMin) / (b.yMax - b.yMin)) * paper.height];
}, [x, y, bounds]);
const dragTo = async (page, from, to, { release = true, bounds = THIRD.graphBounds } = {}) => {
  await page.mouse.move(...await onScreen(page, ...from, bounds));
  await page.mouse.down();
  await page.mouse.move(...await onScreen(page, (from[0] + to[0]) / 2, (from[1] + to[1]) / 2, bounds), { steps: 4 });
  await page.mouse.move(...await onScreen(page, ...to, bounds), { steps: 6 });
  if (release) await page.mouse.up();
  await page.waitForTimeout(60);
};
/** How far each handle's middle is from where the plane draws (h, k) and the arm's point. */
const handleGap = async (page, name, x, y, bounds) => {
  const box = await page.locator(`[data-grab-handle="${name}"] [data-mm-plane-part]:not([data-mm-plane-part="cursor"])`).first().boundingBox();
  const [wx, wy] = await onScreen(page, x, y, bounds);
  return Math.hypot(box.x + box.width / 2 - wx, box.y + box.height / 2 - wy);
};

const mouse = async () => {
  const page = await open();
  await shot(page, 'mouse-1-open');
  same([await equation(page), await boxes(page)], ['y = |x|', ['1', '0', '0']], 'mouse: opens at y = |x|');
  await dragTo(page, [0, 0], [2, -3], { release: false });
  same([await equation(page), await boxes(page)], ['y = |x − 2| − 3', ['1', '2', '-3']], 'mouse: held, the equation and the boxes already follow the vertex');
  check(await handleGap(page, 'vertex', 2, -3) < 1.5, 'mouse: held, the vertex is on the grid point under the pointer');
  await shot(page, 'mouse-2-vertex-held');
  await page.mouse.up();
  same(await equation(page), 'y = |x − 2| − 3', 'mouse: let go, it stays');
  await dragTo(page, [3, -2], [5, -2]);
  same([await equation(page), await boxes(page)], ['y = (1/3)|x − 2| − 3', ['0.3333', '2', '-3']], 'mouse: the arm 3 across and 1 up makes a one third');
  await shot(page, 'mouse-3-matched');

  const undo = page.locator('.mathmaster-universal-undo:visible').first();
  await undo.click();
  same(await boxes(page), ['1', '2', '-3'], 'mouse: one Undo takes back the whole arm drag');
  await undo.click();
  same(await boxes(page), ['1', '0', '0'], 'mouse: the next takes back the whole vertex drag');

  await dragTo(page, [0, 0], [4, 4], { release: false });
  await page.keyboard.press('Escape');
  await page.mouse.up();
  same(await boxes(page), ['1', '0', '0'], 'mouse: Escape puts a held handle back');

  await dragTo(page, [0, 0], [4, 4], { release: false });
  await page.locator('[data-grab-handle="vertex"]').evaluate((node) => node.dispatchEvent(new PointerEvent('pointercancel', { pointerId: 1, bubbles: true })));
  await page.waitForTimeout(60);
  await page.mouse.up();
  same(await boxes(page), ['1', '0', '0'], 'mouse: a drag the browser cancels leaves nothing behind');

  await dragTo(page, [-6, 6], [-6, 3]);
  same(await equation(page), 'y = (1/2)|x|', 'mouse: the left arm is taken hold of far from its handle');
  await dragTo(page, [-6, 3], [-3, -6]);
  same(await equation(page), 'y = −2|x|', 'mouse: an arm dragged below the vertex flips the graph');
  await shot(page, 'mouse-4-flipped');
  await page.mouse.click(...await onScreen(page, 6, 6));
  same(await equation(page), 'y = −2|x|', 'mouse: a press on the empty grid changes nothing');

  await dragTo(page, [0, 0], [2, -3]);
  // The handle kept its run (3 to the left), so it is now at (-1, -9), off the grid: take the arm itself.
  await dragTo(page, [4, -7], [5, -2]);
  await submit(page);
  await page.waitForTimeout(500);
  same(await sent(page), [{ right: true, value: '{"a":"0.3333","h":"2","k":"-3"}' }], 'mouse: Submit is marked right and sends a, h and k as text');
  await page.context().close();
};

const keyboard = async () => {
  const page = await open();
  const focused = () => page.evaluate(() => document.activeElement?.getAttribute('data-grab-handle') || document.activeElement?.tagName.toLowerCase());
  const keys = async (list) => { for (const key of list) await page.keyboard.press(key); };
  let tabs = 0;
  while (await focused() !== 'vertex' && tabs < 60) { await page.keyboard.press('Tab'); tabs += 1; }
  check(await focused() === 'vertex', 'keyboard: Tab reaches the vertex', `${tabs} presses`);
  check(await page.locator('[data-grab-handle="vertex"] [data-grab-focus]').isVisible(), 'keyboard: the focused vertex has a drawn ring');
  same(await page.locator('[data-grab-said]').textContent(), '', 'keyboard: nothing is announced before a change');
  await keys(['ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowRight', 'Shift+ArrowDown', 'ArrowDown']);
  same(await boxes(page), ['1', '2', '-3'], 'keyboard: arrows move half a unit, Shift with an arrow five steps');
  await page.waitForTimeout(600);
  same(await page.locator('[data-grab-said]').textContent(), 'y equals the absolute value of x minus 2, minus 3. Vertex (2, -3).', 'keyboard: the equation is said once it settles');
  await page.keyboard.press('Tab');
  check(await focused() === 'arm', 'keyboard: the next Tab is the arm');
  check(await page.locator('[data-grab-handle="arm"] [data-grab-focus]').isVisible() && !(await page.locator('[data-grab-handle="vertex"] [data-grab-focus]').count()), 'keyboard: the ring moved with the focus');
  await keys(['ArrowDown', 'ArrowDown']);
  same(await equation(page), 'y = −(1/2)|x − 2| − 3', 'keyboard: down past the vertex flips the graph, never flat');
  await keys(['ArrowUp', 'ArrowUp', 'ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowRight']);
  same(await equation(page), 'y = (1/3)|x − 2| − 3', 'keyboard: the arm to 3 across and 1 up is one third');
  await shot(page, 'keyboard-matched');
  await page.waitForTimeout(600);
  same(await page.locator('[data-grab-said]').textContent(), 'y equals 1 over 3, times the absolute value of x minus 2, minus 3. Vertex (2, -3).', 'keyboard: one third is said');
  await page.keyboard.press('Tab');
  check(await page.evaluate(() => document.activeElement?.closest('[data-grab-the-graph]') && document.activeElement.tagName === 'BUTTON'), 'keyboard: the next Tab is Submit, and focus is not trapped');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(500);
  same(await sent(page), [{ right: true, value: '{"a":"0.3333","h":"2","k":"-3"}' }], 'keyboard: Submit sends what the mouse sent');
  await page.context().close();
};

// An arrow key moves the handle and only the handle: the page has room to scroll both ways and stays where it is.
const stillPage = async () => {
  const page = await open(THIRD, { viewport: { width: 1366, height: 500 } });
  for (const name of ['vertex', 'arm']) {
    await page.locator(`[data-grab-handle="${name}"]`).evaluate((node) => { node.scrollIntoView({ block: 'center' }); node.focus({ preventScroll: true }); });
    await page.waitForTimeout(300);
    const at = () => page.evaluate(() => Math.round(window.scrollY));
    const [from, end] = [await at(), await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight)];
    check(from > 60 && end - from > 60, `still page: there is room to scroll both ways from the ${name}`, `${from} of ${end}`);
    const before = await equation(page);
    const seen = [];
    for (const key of ['ArrowDown', 'ArrowUp', 'Shift+ArrowDown', 'Shift+ArrowUp']) {
      await page.keyboard.press(key);
      await page.waitForTimeout(250);
      seen.push(await at());
      if (key === 'ArrowDown') check(await equation(page) !== before, `still page: the arrow moves the ${name}`);
    }
    same(seen, [from, from, from, from], `still page: arrow keys on the ${name} do not scroll the page`);
  }
  await page.context().close();
};

const typing = async () => {
  const page = await open();
  const fields = page.locator('[data-grab-the-graph] input[type="number"]');
  await fields.nth(0).fill('0.3333');
  await fields.nth(1).fill('2');
  await fields.nth(2).fill('-3');
  same(await equation(page), 'y = (1/3)|x − 2| − 3', 'typing: the equation follows the boxes');
  // No run to keep: the arm's handle takes the nearest grid point of the arm, 1.5 across and half up.
  check(await handleGap(page, 'vertex', 2, -3) < 1.5 && await handleGap(page, 'arm', 3.5, -2.5) < 1.5, 'typing: the handles follow the boxes');
  await page.reload({ waitUntil: 'networkidle' });
  await page.waitForTimeout(500);
  same([await equation(page), await boxes(page)], ['y = (1/3)|x − 2| − 3', ['0.3333', '2', '-3']], 'reload: the graph comes back where it was left');
  await submit(page);
  await page.waitForTimeout(500);
  same(await sent(page), [{ right: true, value: '{"a":"0.3333","h":"2","k":"-3"}' }], 'typing: sends what dragging sent');
  await page.context().close();

  const wrong = await open();
  await dragTo(wrong, [0, 0], [1, 1]);
  await submit(wrong);
  await wrong.waitForTimeout(500);
  same((await sent(wrong)).map((entry) => entry.right), [false], 'a graph that is not on the target is marked wrong');
  await wrong.context().close();
};

/** How long a unit up is, as a share of a unit across. */
const unitShape = (page, bounds = THIRD.graphBounds) => page.evaluate((b) => {
  const paper = document.querySelector('[data-grab-the-graph] [data-mm-plane-part="paper"]').getBoundingClientRect();
  return (paper.height / (b.yMax - b.yMin)) / (paper.width / (b.xMax - b.xMin));
}, bounds);
const units = async () => {
  const usual = { xMin: -7, xMax: 7, yMin: -7, yMax: 9 };
  for (const [name, spec, bounds] of [['-8 to 8', THIRD, THIRD.graphBounds], ['the usual window', { ...THIRD, graphBounds: undefined }, usual]]) {
    for (const [size, options] of [['1366x768', CHROMEBOOK], ['a phone', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }]]) {
      const page = await open(spec, options);
      const shape = await unitShape(page, bounds);
      check(Math.abs(shape - 1) < 0.02, `units: ${name}, ${size}: up is as long as across`, shape.toFixed(3));
      await dragTo(page, [0, 0], [2, -3], { bounds });
      same(await equation(page), 'y = |x − 2| − 3', `units: ${name}, ${size}: the vertex lands where it is dragged`);
      check(await handleGap(page, 'vertex', 2, -3, bounds) < 1.5 && await handleGap(page, 'arm', 3, -2, bounds) < 1.5, `units: ${name}, ${size}: both handles are on the curve`);
      await shot(page, `units-${bounds.xMax}-${size.replace(/ /g, '-')}`);
      await page.context().close();
    }
  }
};

const looks = async () => {
  for (const [name, options] of [
    ['dark', { ...CHROMEBOOK, colorScheme: 'dark' }],
    ['forced', { ...CHROMEBOOK, forcedColors: 'active', reducedMotion: 'reduce' }],
    ['forced-dark', { ...CHROMEBOOK, forcedColors: 'active', colorScheme: 'dark' }],
    ['phone', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }],
  ]) {
    const page = await open(THIRD, options);
    if (name === 'dark') await page.evaluate(() => { document.documentElement.dataset.theme = 'dark'; });
    await page.locator('[data-grab-handle="vertex"]').focus();
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(150);
    check(await handleGap(page, 'vertex', 0.5, 0) < 1.5, `${name}: the vertex is on the curve's corner`);
    const seen = await page.evaluate(() => {
      const paint = (selector, property) => getComputedStyle(document.querySelector(selector))[property];
      return {
        paper: paint('[data-grab-the-graph] [data-mm-plane-part="paper"]', 'fill'),
        ring: paint('[data-grab-focus]', 'stroke'),
        arm: paint('[data-grab-handle="arm"] rect', 'fill'),
        layer: paint('[data-grab-the-graph] svg[role="group"]', 'backgroundColor'),
        moving: document.querySelector('[data-grab-the-graph]').getAnimations({ subtree: true }).length,
        sideways: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      };
    });
    check(seen.ring !== seen.paper && seen.arm !== seen.paper && seen.layer === 'rgba(0, 0, 0, 0)', `${name}: ring and handles show on the grid, and the layer hides nothing`, JSON.stringify(seen));
    check(seen.moving === 0, `${name}: nothing animates`);
    check(seen.sideways <= 0, `${name}: no sideways scroll`);
    await shot(page, `looks-${name}`);
    await page.context().close();
  }
};

// Real touch events (Chromium's own input, not the mouse): the browser decides between a drag and a scroll as on a device.
const touch = async () => {
  for (const [name, viewport] of [['a phone', { width: 390, height: 844 }], ['a phone sideways', { width: 844, height: 390 }], ['a tablet', { width: 820, height: 1180 }]]) {
    const page = await open(THIRD, { viewport, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
    // Room to scroll both ways, so a drag that scrolled the page would show.
    await page.evaluate(() => { document.body.style.padding = '600px 0'; document.querySelector('[data-grab-the-graph] svg[data-mm-plane]').scrollIntoView({ block: 'center' }); });
    await page.waitForTimeout(400);
    const finger = await page.context().newCDPSession(page);
    const send = (type, ...points) => finger.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([x, y], id) => ({ x, y, id })) });
    // Where the graph is on the screen: on a phone the tool's own area scrolls, on a tablet the page.
    const scrolled = () => page.evaluate(() => Math.round(document.querySelector('[data-grab-the-graph] svg[data-mm-plane]').getBoundingClientRect().top));
    const slide = async (start, end, { second = null, lift = true } = {}) => {
      await send('touchStart', start);
      if (second) await send('touchStart', start, second);
      for (let step = 1; step <= 10; step += 1) {
        const now = [0, 1].map((axis) => start[axis] + ((end[axis] - start[axis]) * step) / 10);
        await send('touchMove', ...(second ? [now, second] : [now]));
        await wait(16);
      }
      if (lift) await send('touchEnd');
      await page.waitForTimeout(150);
    };
    const grid = (x, y) => onScreen(page, x, y);
    const from = await scrolled();
    await slide(await grid(0, 0), await grid(2, -3), { lift: false });
    same([await equation(page), await boxes(page)], ['y = |x − 2| − 3', ['1', '2', '-3']], `touch: ${name}: the equation and the boxes follow the finger`);
    await shot(page, `touch-${name.replace(/ /g, '-')}-held`);
    await send('touchEnd');
    await slide(await grid(3, -2), await grid(5, -2));
    same(await equation(page), 'y = (1/3)|x − 2| − 3', `touch: ${name}: a finger drags the arm`);
    same(await scrolled(), from, `touch: ${name}: nothing scrolls under both drags`);
    await slide(await grid(2, -3), await grid(1, 1), { second: await grid(-6, -6) });
    same(await equation(page), 'y = (1/3)|x − 1| + 1', `touch: ${name}: a second finger resting on the grid does not take the handle`);
    await slide(await grid(-6, -3), await grid(-6, -7));
    check(await scrolled() !== from, `touch: ${name}: a swipe on the empty grid scrolls`, `${from} to ${await scrolled()}`);
    same(await equation(page), 'y = (1/3)|x − 1| + 1', `touch: ${name}: and changes nothing on the graph`);
    await page.context().close();
  }
};

const workView = async () => {
  const page = await open();
  await page.getByRole('button', { name: 'Open Work View' }).first().click();
  await page.locator('.mathmaster-work-view-host[data-open="true"] [data-grab-the-graph]').waitFor();
  await page.waitForTimeout(500);
  await dragTo(page, [0, 0], [2, -3]);
  await page.locator('[data-grab-handle="arm"]').focus();
  for (const key of ['ArrowRight', 'ArrowRight', 'ArrowRight', 'ArrowRight']) await page.keyboard.press(key);
  same(await equation(page), 'y = (1/3)|x − 2| − 3', 'workView: the vertex drags and the arm takes the arrow keys');
  check(await handleGap(page, 'vertex', 2, -3) < 1.5 && await handleGap(page, 'arm', 5, -2) < 1.5, 'workView: the handles are on the curve at its larger size');
  await shot(page, 'work-view');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);
  check(await page.locator('.mathmaster-work-view-host[data-open="true"]').count() === 0, 'workView: Escape closes it when nothing is held');
  same(await boxes(page), ['0.3333', '2', '-3'], 'workView: closing it keeps the graph');
  await page.context().close();
};

const feedback = async () => {
  const page = await open();
  const said = (words) => page.locator('[data-grab-the-graph] *', { hasText: words });
  const [notYet, correct] = ['Compare one parameter at a time', 'every transformation feature matches'];
  check(await said(notYet).count() === 0 && await said(correct).count() === 0, 'feedback: no message before Submit');
  await dragTo(page, [0, 0], [2, -3]);
  await submit(page);
  check(await said(notYet).first().waitFor({ timeout: 5000 }).then(() => true, () => false), 'feedback: a wrong answer says what to compare');
  await shot(page, 'feedback-1-wrong');
  await dragTo(page, [3, -2], [5, -2]);
  await submit(page);
  check(await said(correct).first().waitFor({ timeout: 5000 }).then(() => true, () => false), 'feedback: a right answer is said to match');
  await shot(page, 'feedback-2-right');
  check(await page.getByText(/^Not (quite|yet)/).count() === 0, 'feedback: nothing on the page still says it is wrong');
  same((await sent(page)).map(({ right }) => right), [false, true], 'feedback: the two answers sent');
  await page.context().close();
};

const elsewhere = async () => {
  for (const [name, spec] of [
    ['a quadratic', { ...THIRD, family: 'quadratic', target: { a: 2, h: 1, k: 1 } }],
    ['a target off the grid', { ...THIRD, target: { a: 1, h: 0.3, k: 1 } }],
    ['a b box', { ...THIRD, target: { a: 1, b: 2, h: 1, k: 1 } }],
    ['identify', { ...THIRD, mode: 'identify', function: { type: 'absolute', a: 2, h: 1, k: 1 } }],
  ]) {
    const page = await open(spec);
    check(await page.locator('[data-grab-the-graph], [data-grab-handle]').count() === 0 && await page.locator('input[type="number"]').count() >= 3, `elsewhere: ${name} keeps today's panel`);
    await page.context().close();
  }
};

const inTheApp = async () => {
  const context = await newSchoolContext(browser, CHROMEBOOK);
  const page = await context.newPage();
  page.on('pageerror', (error) => { check(false, 'app: no page error', error.message); });
  await page.goto(`${APP}?${new URLSearchParams({ reset: '1', as: 'student', studentId: '910002', questions: 'dividing', p3StartMin: '40' })}`, { timeout: 120000 });
  await page.getByText('Log Out').first().waitFor({ timeout: 120000 });
  await page.getByRole('button', { name: /^(Continue|Resume Question|Start)/ }).first().click();
  await page.locator('[data-grab-the-graph]').waitFor({ timeout: 60000 });
  await page.waitForTimeout(1200);
  await shot(page, 'app-1-open');
  const bounds = { xMin: -8, xMax: 8, yMin: -8, yMax: 8 };
  // What a student does: scroll the panel to the middle of the free space, once.
  await page.locator('[data-grab-the-graph]').evaluate((panel) => {
    const free = (window.innerHeight - 65 + 200) / 2;
    const box = panel.getBoundingClientRect();
    window.scrollBy(0, box.top + box.height / 2 - free);
  });
  await page.waitForTimeout(500);
  await shot(page, 'app-2-scrolled');
  // On the screen and not under a bar: the topmost element at each spot is the panel's own.
  const covered = await page.evaluate(() => {
    const panel = document.querySelector('[data-grab-the-graph]');
    const paper = panel.querySelector('[data-mm-plane-part="paper"]').getBoundingClientRect();
    const spots = [...panel.querySelectorAll('input, button, [data-grab-equation]')].map((node) => { const r = node.getBoundingClientRect(); return [node.textContent || node.tagName, r.left + r.width / 2, r.top + 2, r.bottom - 2]; });
    const seen = (x, y) => y >= 0 && y < window.innerHeight && panel.contains(document.elementFromPoint(x, y));
    const hidden = spots.filter(([, x, top, bottom]) => !seen(x, top) || !seen(x, bottom)).map(([name]) => name);
    if (!seen(paper.left + 3, paper.top + 3) || !seen(paper.right - 3, paper.bottom - 3) || !seen(paper.left + 3, paper.bottom - 3)) hidden.push('the grid');
    return hidden;
  });
  same(covered, [], 'app: boxes, equation, whole grid and Submit are on a 1366x768 screen together');
  const shape = await unitShape(page, bounds);
  check(Math.abs(shape - 1) < 0.02, 'app: a unit up is as long as a unit across', shape.toFixed(3));
  await dragTo(page, [0, 0], [3, -2]);
  same(await equation(page), 'y = |x − 3| − 2', 'app: the vertex drags');
  await page.locator('[data-grab-handle="arm"]').focus();
  for (const key of ['ArrowRight', 'ArrowRight']) await page.keyboard.press(key);
  same(await equation(page), 'y = (1/2)|x − 3| − 2', 'app: the arm takes the arrow keys');
  check(await handleGap(page, 'arm', 5, -1, bounds) < 1.5, 'app: the arm stands on the curve');
  await submit(page);
  await page.locator('[data-work-read-only="true"]').waitFor({ timeout: 30000 });
  await page.waitForTimeout(500);
  await shot(page, 'app-3-finished');
  const before = await equation(page);
  await page.locator('[data-grab-handle="vertex"]').focus();
  await page.keyboard.press('ArrowRight');
  await dragTo(page, [3, -2], [0, 0]);
  same(await equation(page), before, 'app: a finished question\'s handles do nothing');
  await context.close();
};

const scenes = { mouse, feedback, keyboard, stillPage, typing, units, looks, touch, workView, elsewhere, app: inTheApp };
// Side by side, each in its own browser context.
await Promise.all(Object.entries(scenes).map(([name, scene]) => scene().catch((error) => check(false, `${name} ran to its end`, error.message.split('\n')[0]))));
await browser.close();
console.log(failures.length ? `\n${failures.length} FAILED` : '\nAll Grab the Graph checks passed.');
process.exit(failures.length ? 1 : 0);
