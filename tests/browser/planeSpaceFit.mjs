/*
 * PLANE SPACE ON A SCHOOL CHROMEBOOK: 1366x768, THE APP'S OWN BARS AROUND IT.
 * Real Chromium, the item mounted through QuestionEngine inside the
 * assignment's header, sticky navigator and stage (planeSpace.html?shell=app),
 * on a dev server whose build constant turns the switch on:
 *
 *   npx vite --config tests/browser/planeSpaceOn.vite.config.mjs --host 127.0.0.1 --port 5198 --strictPort &
 *   node tests/browser/planeSpaceFit.mjs            (SHOTS=<folder> to write the pictures)
 *
 *   FIT       with the tool scrolled up under the sticky navigator and task,
 *             the picture and every control, Submit included, are on screen
 *             at once, above the bar of support buttons; no word is cut
 *             short; nothing scrolls sideways. In the light theme, the dark
 *             theme and high contrast, for Build it and Turn the planes.
 *   KEYBOARD  Tab alone reaches every control of the tool, in reading order,
 *             and each one it lands on is in view, not under a bar.
 *   THEMES    the picture is redrawn in the theme's own colours; each plane's
 *             edge stands out from the background (3 to 1 or better) and the
 *             ink reads on it (4.5 to 1); with forced colours the planes are
 *             outlines in the system's colours.
 *   MOTION    a plane glides to its new place; with reduced motion it is there
 *             at once.
 *   SOUND     silent until the student turns it on.
 *   TEACHER   the teacher's preview says how the item is marked and what View
 *             Student Work will show; a student's screen does not.
 *   WORDS     the picture has a text alternative that names every equation
 *             and how the planes meet, and a live region says each change.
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
const open = async (query, { media = null, init = null } = {}) => {
  const context = await browser.newContext({ viewport: VIEWPORT, deviceScaleFactor: shots ? 2 : 1, ...media });
  const page = await context.newPage();
  if (init) await page.addInitScript(init);
  const errors = [];
  page.on('pageerror', (error) => errors.push(String(error?.message || error)));
  await page.goto(`${origin}/tests/browser/planeSpace.html?${query}`, { waitUntil: 'networkidle' });
  await page.locator(`${ROOT} canvas`).waitFor();
  await page.waitForTimeout(400);
  return { page, errors, close: () => context.close() };
};
const shot = async (page, name) => { if (shots) await page.screenshot({ path: path.join(shots, `${name}.png`) }); };

/** Scroll the tool up under the sticky navigator and task, as a student does to work on it. */
const bringToolUp = async (page) => {
  await page.evaluate((root) => {
    const tool = document.querySelector(root);
    const anchor = document.querySelector('.mathmaster-desktop-question-anchor');
    const nav = document.querySelector('.mathmaster-assignment-unified-nav');
    // First so the sticky bars are stuck, then exactly under them.
    window.scrollTo(0, tool.getBoundingClientRect().top + window.scrollY - 300);
    const under = Math.max(anchor ? anchor.getBoundingClientRect().bottom : 0, nav.getBoundingClientRect().bottom);
    window.scrollBy(0, tool.getBoundingClientRect().top - under - 6);
  }, ROOT);
  await page.waitForTimeout(350);
};
/** The band of the window left for the question: under the sticky navigator and task, above the support buttons. */
const band = (page) => page.evaluate(() => {
  const box = (selector) => document.querySelector(selector)?.getBoundingClientRect() || null;
  const nav = box('.mathmaster-assignment-unified-nav');
  const anchor = box('.mathmaster-desktop-question-anchor');
  const bar = box('.mathmaster-desktop-action-bar');
  return { top: Math.max(nav.bottom, anchor ? anchor.bottom : 0), bottom: bar ? bar.top : window.innerHeight, navStuck: nav.top < 20, barShown: Boolean(bar) };
});
/** Every control and reading of the tool, with where it is and whether its words fit. */
const pieces = (page) => page.evaluate((root) => {
  const tool = document.querySelector(root);
  const wanted = [...tool.querySelectorAll('canvas, button, output, [data-plane-space-description], [data-plane-space-log], [data-plane-space-preview], [data-plane-space-axis-note], legend, .ps-label')];
  return wanted.map((element) => {
    const box = element.getBoundingClientRect();
    return {
      name: (element.getAttribute('aria-label') || element.textContent || element.tagName).trim().slice(0, 50) || element.tagName,
      tag: element.tagName,
      top: box.top, bottom: box.bottom, left: box.left, right: box.right,
      clipped: element.tagName !== 'CANVAS' && !element.matches('[data-plane-space-log]') && (element.scrollWidth > element.clientWidth + 1 || element.scrollHeight > element.clientHeight + 1) && element.clientWidth > 0,
    };
  });
}, ROOT);
const assertFits = async (page, label) => {
  await bringToolUp(page);
  const room = await band(page);
  assert.equal(room.navStuck, true, `${label}: the navigator is stuck to the top, as it is while a student works`);
  assert.equal(room.barShown, true, `${label}: the bar of support buttons is on screen`);
  for (const piece of await pieces(page)) {
    assert.ok(piece.top >= room.top - 1 && piece.bottom <= room.bottom + 1, `${label}: "${piece.name}" (${piece.tag}) is at ${Math.round(piece.top)} to ${Math.round(piece.bottom)}, outside the room left by the app's bars (${Math.round(room.top)} to ${Math.round(room.bottom)})`);
    assert.ok(piece.left >= 0 && piece.right <= VIEWPORT.width, `${label}: "${piece.name}" is inside the window's width`);
    assert.equal(piece.clipped, false, `${label}: "${piece.name}" has words cut short`);
  }
  const sideways = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  assert.ok(sideways <= 0, `${label}: nothing scrolls sideways`);
  return room;
};
const paintedOnEdge = (page) => page.locator(`${ROOT} canvas`).evaluate((canvas) => {
  const context = canvas.getContext('2d');
  const { width, height } = canvas;
  let painted = 0;
  const count = (x, y, w, h) => { const data = context.getImageData(x, y, w, h).data; for (let index = 3; index < data.length; index += 4) if (data[index] > 0) painted += 1; };
  count(0, 0, width, 3); count(0, height - 3, width, 3); count(0, 0, 3, height); count(width - 3, 0, 3, height);
  return painted;
});

/* ----------------------------------------------------------------------- FIT */
for (const item of ['onePoint', 'throughPoint', 'turn']) {
  for (const [theme, query] of [['light', ''], ['dark', '&theme=dark'], ['high contrast', '&contrast=high']]) {
    const { page, errors, close } = await open(`item=${item}&shell=app${query}`);
    const label = `${item}, ${theme}`;
    const room = await assertFits(page, label);
    assert.ok(room.bottom - room.top >= 400, `${label}: the app's bars leave the question real room (${Math.round(room.bottom - room.top)}px)`);
    assert.equal(await paintedOnEdge(page), 0, `${label}: the picture is not cut off`);
    const picture = await page.locator(`${ROOT} canvas`).boundingBox();
    assert.ok(picture.width >= 360 && Math.abs(picture.width - picture.height) < 2, `${label}: the picture is a ${Math.round(picture.width)}px square`);
    await shot(page, `fit-${item}-${theme.replace(' ', '-')}`);
    assert.deepEqual(errors, [], label);
    await close();
  }
}

// Turn the planes at its fullest: seven moves in the log, long equations, a multiple being tried.
{
  const { page, errors, close } = await open('item=turn&shell=app');
  const click = (selector) => page.locator(selector).click();
  const addMove = async (target, source, k) => {
    await click(`[data-plane-space-choose="${target}"]`);
    await click(`[data-plane-space-partner="${source}"]`);
    for (let press = 0; press < Math.abs(k); press += 1) await click(`[data-plane-space-dial="${k < 0 ? 'down' : 'up'}"]`);
    await click('[data-plane-space-lock]');
  };
  await addMove('B', 'A', 12);
  await addMove('C', 'B', 12);
  await addMove('A', 'C', -12);
  await click('[data-plane-space-scale="3"]');
  await click('[data-plane-space-scale="-1"]');
  await addMove('B', 'C', -7);
  await addMove('C', 'A', 5);
  await click('[data-plane-space-partner="B"]');
  for (let press = 0; press < 9; press += 1) await click('[data-plane-space-dial="down"]');
  await page.waitForTimeout(500);
  await assertFits(page, 'turn, seven moves and large numbers');
  assert.equal(await paintedOnEdge(page), 0, 'the picture is not cut off with a plane being turned');
  await shot(page, 'fit-turn-full');
  assert.deepEqual(errors, []);
  await close();
}

/* ------------------------------------------------------------------ KEYBOARD */
for (const item of ['onePoint', 'turn']) {
  const { page, close } = await open(`item=${item}&shell=app`);
  await bringToolUp(page);
  // Start just before the tool, then Tab through it and out the far side.
  await page.evaluate((root) => {
    const first = document.querySelector(root).querySelector('button');
    const before = document.createElement('button');
    before.id = 'before-plane-space';
    first.closest(root).before(before);
    before.focus();
  }, ROOT);
  const reached = [];
  for (let press = 0; press < 60; press += 1) {
    await page.keyboard.press('Tab');
    const at = await page.evaluate((root) => {
      const element = document.activeElement;
      if (!element || !element.closest(root)) return null;
      const box = element.getBoundingClientRect();
      const top = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
      return { key: element.getAttribute('data-plane-space-choose') ? `choose ${element.getAttribute('data-plane-space-choose')}` : [...element.attributes].filter((attribute) => attribute.name.startsWith('data-plane-space') || attribute.name === 'data-step').map((attribute) => `${attribute.name}=${attribute.value}`).join(' '), covered: !(top === element || element.contains(top)), outline: getComputedStyle(element).outlineStyle !== 'none' };
    }, ROOT);
    if (!at) { if (reached.length) break; continue; }
    assert.equal(at.covered, false, `${item}: "${at.key}" has the focus and is not under a bar`);
    assert.equal(at.outline, true, `${item}: "${at.key}" shows where the focus is`);
    reached.push(at.key);
  }
  const enabled = await page.evaluate((root) => [...document.querySelector(root).querySelectorAll('button')].filter((button) => !button.disabled && !button.closest('fieldset[disabled]')).length, ROOT);
  assert.equal(reached.length, enabled, `${item}: Tab reaches every control that can be pressed (${reached.length} of ${enabled})`);
  // Reading order: the view buttons, the planes, the controls for the chosen plane, then Submit.
  const order = (key) => reached.findIndex((entry) => entry.includes(key));
  assert.ok(order('data-plane-space-view=left') < order('choose A') && order('choose C') < order('data-plane-space-submit'), `${item}: the order is picture, planes, controls, Submit (${reached.join(' | ')})`);
  await close();
}

/* -------------------------------------------------------------------- THEMES */
const luminance = ([r, g, b]) => { const f = (v) => { const c = v / 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const contrast = (a, b) => { const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x); return (hi + 0.05) / (lo + 0.05); };
/** The tool's colours as the browser resolves them in this theme. */
const palette = (page) => page.evaluate((root) => {
  const tool = document.querySelector(root);
  const probe = document.createElement('canvas');
  probe.width = 1; probe.height = 1;
  const context = probe.getContext('2d', { willReadFrequently: true });
  const rgb = (value) => { context.clearRect(0, 0, 1, 1); context.fillStyle = '#000'; context.fillStyle = value; context.fillRect(0, 0, 1, 1); return [...context.getImageData(0, 0, 1, 1).data].slice(0, 3); };
  const style = getComputedStyle(tool);
  const read = (name) => style.getPropertyValue(name).trim();
  return {
    planes: ['--ps-plane-a', '--ps-plane-b', '--ps-plane-c'].map((name) => rgb(read(name))),
    onPlane: rgb(read('--ps-on-plane')),
    ink: rgb(read('--ps-ink')),
    axis: rgb(read('--ps-axis')),
    background: rgb(getComputedStyle(tool.querySelector('.ps-stage')).backgroundColor),
    fillAlpha: Number(read('--ps-fill-alpha')),
  };
}, ROOT);
/** How many pixels of the picture are exactly a colour (an edge drawn in it has thousands). */
const pixelsOf = (page, colour) => page.locator(`${ROOT} canvas`).evaluate((canvas, [r, g, b]) => {
  const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
  let count = 0;
  for (let index = 0; index < data.length; index += 4) if (data[index + 3] === 255 && Math.abs(data[index] - r) < 3 && Math.abs(data[index + 1] - g) < 3 && Math.abs(data[index + 2] - b) < 3) count += 1;
  return count;
}, colour);

const seen = {};
for (const [theme, query] of [['light', ''], ['dark', '&theme=dark'], ['high contrast', '&contrast=high']]) {
  const { page, close } = await open(`item=turn${query}`);
  const colours = await palette(page);
  seen[theme] = colours;
  colours.planes.forEach((plane, index) => {
    assert.ok(contrast(plane, colours.background) >= 3, `${theme}: plane ${'ABC'[index]}'s edge stands out from the background (${contrast(plane, colours.background).toFixed(2)} to 1)`);
    assert.ok(contrast(colours.onPlane, plane) >= 4.5, `${theme}: plane ${'ABC'[index]}'s letter reads on its badge (${contrast(colours.onPlane, plane).toFixed(2)} to 1)`);
  });
  assert.ok(contrast(colours.ink, colours.background) >= 4.5, `${theme}: the axis letters and numbers read (${contrast(colours.ink, colours.background).toFixed(2)} to 1)`);
  assert.ok(contrast(colours.axis, colours.background) >= 3, `${theme}: the axes stand out`);
  // The picture really is drawn in these colours.
  for (const plane of colours.planes) assert.ok(await pixelsOf(page, plane) > 150, `${theme}: the picture is drawn in the theme's plane colours`);
  await close();
}
assert.notDeepEqual(seen.light.planes, seen.dark.planes, 'the dark theme has its own plane colours');
assert.ok(seen['high contrast'].fillAlpha < seen.light.fillAlpha, 'high contrast thins the fills so the edges carry the picture');

// The theme changes while the question is open: the picture is redrawn without being touched.
{
  const { page, close } = await open('item=turn');
  const light = await palette(page);
  assert.ok(await pixelsOf(page, light.planes[0]) > 150);
  await page.evaluate(() => document.documentElement.setAttribute('data-theme', 'dark'));
  await page.waitForTimeout(400);
  const dark = await palette(page);
  assert.ok(await pixelsOf(page, dark.planes[0]) > 150, 'the picture was redrawn in the dark theme\'s colours');
  assert.ok(await pixelsOf(page, light.planes[0]) < 20, 'and no longer in the light theme\'s');
  await close();
}

// Forced colours (Windows high contrast): outlines in the system's colours, each plane still told apart by its letter and edge pattern.
{
  const { page, errors, close } = await open('item=turn', { media: { forcedColors: 'active' } });
  const colours = await palette(page);
  assert.equal(colours.fillAlpha, 0, 'forced colours: no see-through fills');
  assert.ok(contrast(colours.planes[0], colours.background) >= 4.5, 'forced colours: the edges are the system\'s text colour on its background');
  assert.ok(await pixelsOf(page, colours.planes[0]) > 150);
  assert.deepEqual(errors, []);
  await shot(page, 'forced-colours');
  await close();
}

/* -------------------------------------------------------------------- MOTION */
const canvasHash = (page) => page.locator(`${ROOT} canvas`).evaluate((canvas) => {
  const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data;
  let hash = 0;
  for (let index = 0; index < data.length; index += 16) hash = (hash * 31 + data[index] + data[index + 1] * 3 + data[index + 3] * 7) % 2147483647;
  return hash;
});
for (const reduced of [false, true]) {
  const { page, close } = await open('item=onePoint', { media: { reducedMotion: reduced ? 'reduce' : 'no-preference' } });
  // The canvas is read from inside the page on the frame after the press, and again once everything has settled.
  const frames = await page.evaluate(async (root) => {
    const canvas = document.querySelector(`${root} canvas`);
    const hash = () => { const data = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data; let value = 0; for (let index = 0; index < data.length; index += 16) value = (value * 31 + data[index] + data[index + 1] * 3 + data[index + 3] * 7) % 2147483647; return value; };
    const frame = () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    document.querySelector('[data-plane-space-stepper="x"] [data-step="up"]').click();
    await frame();
    await frame();
    const soon = hash();
    await new Promise((resolve) => setTimeout(resolve, 900));
    return { soon, settled: hash() };
  }, ROOT);
  assert.equal(frames.settled, await canvasHash(page));
  if (reduced) assert.equal(frames.soon, frames.settled, 'reduced motion: the plane is in its new place at once');
  else assert.notEqual(frames.soon, frames.settled, 'the plane glides: it is on its way just after the press');
  await close();
}

/* --------------------------------------------------------------------- SOUND */
{
  const countSounds = () => {
    window.__mmTones = 0;
    const Real = window.AudioContext;
    window.AudioContext = class extends Real {
      createOscillator() { window.__mmTones += 1; return super.createOscillator(); }
    };
  };
  const { page, close } = await open('item=onePoint', { init: countSounds });
  const tones = () => page.evaluate(() => window.__mmTones);
  const sound = page.locator('[data-plane-space-sound]');
  assert.equal(await sound.getAttribute('aria-pressed'), 'false', 'sound is off to begin with');
  assert.match(await sound.innerText(), /Sound: off/);
  await page.locator('[data-plane-space-stepper="x"] [data-step="up"]').click();
  await page.locator('[data-plane-space-stepper="d"] [data-step="up"]').click();
  assert.equal(await tones(), 0, 'silent until the student turns sound on');
  await sound.click();
  assert.equal(await sound.getAttribute('aria-pressed'), 'true');
  await page.locator('[data-plane-space-stepper="y"] [data-step="up"]').click();
  assert.ok(await tones() >= 1, 'a change makes a sound once sound is on');
  await sound.click();
  const heard = await tones();
  await page.locator('[data-plane-space-stepper="y"] [data-step="down"]').click();
  assert.equal(await tones(), heard, 'and is silent again when it is turned off');
  await close();
}

/* --------------------------------------------------------------------- WORDS */
{
  const { page, close } = await open('item=onePoint');
  const canvas = page.locator(`${ROOT} canvas`);
  assert.equal(await canvas.getAttribute('role'), 'img');
  assert.match(await pictureWords(canvas), /^Three planes in a box; plane A is chosen\. Plane A: z = \u22123\. It crosses the z-axis at \u22123\. It does not cross the x-axis or the y-axis\. Plane B: z = 0\. It passes through the centre of the box and holds the whole of the x-axis and y-axis\. Plane C: z = 3\. It crosses the z-axis at 3\. It does not cross the x-axis or the y-axis\. How the planes meet: A and B are parallel and never meet\..*No point is on all three\.$/s);
  const region = page.locator('[data-plane-space-description]');
  assert.equal(await region.getAttribute('role'), 'status');
  assert.equal(await region.getAttribute('aria-live'), 'polite');
  await page.locator('[data-plane-space-choose="B"]').click();
  await page.locator('[data-plane-space-stepper="x"] [data-step="up"]').click();
  assert.match(await region.innerText(), /A and B meet in a line\./);
  assert.match(await pictureWords(canvas), /Plane B: x \+ z = 0\./);
  // Every button has a name a screen reader can say: its words, or a label where it shows only a sign.
  const unnamed = await page.evaluate((root) => [...document.querySelector(root).querySelectorAll('button')].filter((button) => !(button.getAttribute('aria-label') || '').trim() && !/[a-z]{3}/i.test(button.textContent)).map((button) => button.outerHTML.slice(0, 80)), ROOT);
  assert.deepEqual(unnamed, []);
  assert.match(await page.locator('[data-plane-space-stepper="x"] [data-step="up"]').getAttribute('aria-label'), /^Plane B, the number with x: 1 more\. It is 1\.$/);
  await close();
}

/* ------------------------------------------------------------------- TEACHER */
// A teacher looking at the item before assigning is told how it is marked; a student is not.
for (const [item, words] of [['onePoint', /no answer key: any three planes that meet the task are right/], ['turn', /replays the student's own moves on this system, refuses a move that is not a legal one/]]) {
  const teacher = await open(`item=${item}&view=teacher`);
  const note = teacher.page.locator('[data-plane-space-teacher-note]');
  assert.equal(await note.count(), 1, `${item}: the teacher's preview carries the note`);
  assert.match(await note.innerText(), /^For the teacher\. /);
  assert.match(await note.innerText(), words);
  assert.match(await note.innerText(), /View Student Work/);
  const clipped = await note.evaluate((element) => element.scrollWidth > element.clientWidth + 1);
  assert.equal(clipped, false);
  await shot(teacher.page, `teacher-${item}`);
  assert.deepEqual(teacher.errors, []);
  await teacher.close();
  const student = await open(`item=${item}`);
  assert.equal(await student.page.locator('[data-plane-space-teacher-note]').count(), 0, `${item}: a student never sees the teacher's note`);
  await student.close();
}

await browser.close();
console.log('Plane Space at 1366x768 with the app\'s bars: fit, keyboard, themes, forced colours, reduced motion, sound, words and the teacher\'s note all passed.');
