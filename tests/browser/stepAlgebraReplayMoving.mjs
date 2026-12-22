// THE STEP ALGEBRA REPLAY, MOVING
// (docs/plans/2026-12-22-moving-mini-explanations-design.md, section 4).
//
//   npx vite --config tests/browser/stepAlgebraReplayMoving.vite.config.mjs --host 127.0.0.1 --port 5199 --strictPort &
//   AUDIT_ORIGIN=http://127.0.0.1:5199 node tests/browser/stepAlgebraReplayMoving.mjs
//
// The switch is on in that server and nowhere else. The lesson's own replay, in
// the real QuestionEngine (the feedbackTeaches harness), on a laptop and a
// 360 px phone:
//
//   it opens on the problem and nothing moves until the student presses Next;
//   a step plays once and stops on its finished line; Pause holds it; Back
//     shows the step finished; "Watch this step again" plays it again;
//   "Play" goes through the steps and stops at the end, with no loop; Back stops it;
//   "reduce motion" and "No movement": the finished step at once;
//   on the DOL there is none of it;
//   nothing scrolls sideways or is cut off on the phone, at 200% text, in the
//     dark theme and in forced colours.
//
// Exits non-zero on any failure. Screenshots: tests/browser/artifacts/stepAlgebraReplayMoving.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ORIGIN = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5199';
const ARTIFACTS = path.join(path.dirname(fileURLToPath(import.meta.url)), 'artifacts/stepAlgebraReplayMoving');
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
const LAPTOP = { name: 'laptop', viewport: { width: 1366, height: 768 } };
const PHONE = { name: 'phone', viewport: { width: 360, height: 740 } };

const open = async (device, { role = 'classwork', q = 'replay', contextOptions = {}, textScale = 1, theme = null } = {}) => {
  const context = await browser.newContext({ viewport: device.viewport, ...contextOptions });
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  page.on('pageerror', (error) => check(false, `${device.name}: page error`, String(error)));
  if (textScale !== 1) {
    const cdp = await context.newCDPSession(page);
    await cdp.send('Page.setFontSizes', { fontSizes: { standard: Math.round(16 * textScale), fixed: Math.round(13 * textScale) } });
  }
  await page.goto(`${ORIGIN}/tests/browser/feedbackTeaches.html?q=${q}&role=${role}`, { waitUntil: 'networkidle' });
  if (theme) await page.evaluate((scheme) => { document.documentElement.dataset.theme = scheme; document.documentElement.style.colorScheme = scheme; }, theme);
  await page.locator('[data-feedback-fixture]').waitFor();
  await page.waitForTimeout(600);
  return { page, context, player: page.locator('[data-example-dialog] [data-worked-example-player]') };
};
const next = async (player) => {
  await player.locator('[data-example-next]').click();
  const skip = player.locator('[data-why-skip]');
  if (await skip.count()) await skip.click();
};
const seen = (player) => player.evaluate((root) => {
  const board = root.querySelector('[data-moving-board]');
  const shown = (selector) => { const element = root.querySelector(selector); return element ? Number(getComputedStyle(element).opacity) : null; };
  return {
    slide: Number(root.dataset.exampleSlideNumber), count: Number(root.dataset.exampleSlideCount),
    beat: board ? Number(board.dataset.movingBeat) : null, last: board ? Number(board.dataset.movingLast) : null,
    tile: shown('[data-moving-tile]'), after: shown('[data-moving-line="after"]'), struck: root.querySelectorAll('[data-moving-strike="on"]').length,
    play: root.querySelector('[data-moving-play]')?.textContent || '', turn: Boolean(root.querySelector('[data-example-your-turn]')),
  };
});
const until = (page, test, ms = 8000) => page.waitForFunction(test, null, { timeout: ms }).then(() => true, () => false);
const finished = () => { const board = document.querySelector('[data-moving-board]'); return Boolean(board) && board.dataset.movingBeat === board.dataset.movingLast; };
const fits = async (page, player, where) => {
  const problems = await player.evaluate((root) => {
    const found = [];
    const wide = document.documentElement.clientWidth;
    if (document.documentElement.scrollWidth > wide + 1) found.push('the page scrolls sideways');
    for (const element of root.querySelectorAll('button, p, label, summary, li, [data-moving-stage]')) {
      const box = element.getBoundingClientRect();
      if (box.width > 1 && (box.left < -1 || box.right > wide + 1)) found.push(`${element.tagName} "${element.textContent.trim().slice(0, 24)}" leaves the screen`);
    }
    for (const button of root.querySelectorAll('button, summary, label')) if (button.getBoundingClientRect().height && button.getBoundingClientRect().height < 43.5) found.push(`"${button.textContent.trim()}" is ${button.getBoundingClientRect().height} px high`);
    // Play is in view without scrolling: a point in its middle is the button itself.
    const play = root.querySelector('[data-moving-play]')?.getBoundingClientRect();
    if (play && !document.elementFromPoint(play.left + play.width / 2, play.top + play.height / 2)?.closest('[data-moving-play]')) found.push('Play is out of view');
    const stage = root.querySelector('[data-moving-stage]');
    if (/[{}\\$]/.test(stage?.innerText || '')) found.push(`the picture shows raw LaTeX: ${stage.innerText.replace(/\s+/g, ' ')}`);
    if (stage && stage.scrollWidth > stage.clientWidth + 1) found.push(`the picture is ${stage.scrollWidth} px wide in ${stage.clientWidth}`);
    return found;
  });
  check(problems.length === 0, `${where}: it all fits`, problems.join('; '));
};

for (const device of [LAPTOP, PHONE]) {
  const { page, context, player } = await open(device);
  await player.waitFor();
  await page.waitForTimeout(3000);
  let state = await seen(player);
  check(state.slide === 1 && state.beat === null, `${device.name}: opened by itself, it waits on the problem`, JSON.stringify(state));
  await next(player);
  state = await seen(player);
  check(state.slide === 2 && state.beat < state.last && state.after < 0.05, `${device.name}: Next starts the step from its first line`, JSON.stringify(state));
  check(await until(page, finished), `${device.name}: the step finishes`);
  await page.waitForTimeout(600);
  state = await seen(player);
  check(state.tile === 1 && state.after === 1 && state.struck === 2, `${device.name}: the tile landed, the pair is crossed out, the new line is there`, JSON.stringify(state));
  await fits(page, player, `${device.name}, a finished step`);
  await page.screenshot({ path: path.join(ARTIFACTS, `${device.name}.png`) });
  await page.waitForTimeout(3500);
  state = await seen(player);
  check(state.slide === 2 && state.beat === state.last, `${device.name}: it stops there: no loop, and it does not go on by itself`, JSON.stringify(state));
  await player.locator('[data-moving-again]').click();
  await page.waitForTimeout(700);
  await player.locator('[data-moving-play="pause"]').click();
  const paused = await seen(player);
  await page.waitForTimeout(2000);
  state = await seen(player);
  check(paused.beat < paused.last && state.beat === paused.beat && state.play === 'Play', `${device.name}: "Watch this step again" plays it again, and Pause holds it`, JSON.stringify([paused.beat, state.beat]));
  await next(player);
  await player.locator('[data-example-back]').click();
  state = await seen(player);
  check(state.slide === 2 && state.beat === state.last, `${device.name}: Back shows the step finished`, JSON.stringify(state));
  await player.locator('details[data-moving-words-list] summary').click();
  await fits(page, player, `${device.name}, "More ways to see it" open`);
  await player.locator('[data-moving-still]').check();
  await next(player);
  await page.waitForTimeout(80);
  state = await seen(player);
  check(state.slide === 3 && state.beat === state.last && state.after === 1 && state.play === '', `${device.name}: with "No movement" ticked a step is there at once`, JSON.stringify(state));
  await context.close();
}

{
  const { page, context, player } = await open(LAPTOP);
  await player.waitFor();
  // "Why this step?" is the student's: Play stops at it. It is skipped once, and Play goes on.
  await player.locator('[data-moving-play="play"]').click();
  const asked = await until(page, () => Boolean(document.querySelector('[data-why-skip]')), 20000);
  if (asked) {
    await page.waitForTimeout(3500);
    check(await player.locator('[data-why-skip]').count() === 1, 'Play stops at "Why this step?" and waits for the student');
    await player.locator('[data-why-skip]').click();
    await player.locator('[data-moving-play]').click();
    if (await player.locator('[data-moving-play="play"]').count()) await player.locator('[data-moving-play="play"]').click();
  }
  // Back takes over from Play: the step gone back to stays, however long the student looks at it.
  await until(page, () => Number(document.querySelector('[data-worked-example-player]').dataset.exampleSlideNumber) >= 3, 20000);
  const from = (await seen(player)).slide;
  await player.locator('[data-example-back]').click();
  await page.waitForTimeout(6000);
  const held = await seen(player);
  check(held.slide === from - 1 && held.play === 'Play', 'Back while it plays: it stops, and the step gone back to stays', JSON.stringify([from, held]));
  await player.locator('[data-moving-play="play"]').click();
  const began = Date.now();
  check(await until(page, () => Boolean(document.querySelector('[data-example-your-turn]')), 45000), 'Play goes through every step to the end', `${Math.round((Date.now() - began) / 100) / 10} s`);
  await page.waitForTimeout(4500);
  const state = await seen(player);
  check(state.turn && state.slide === state.count && state.play === 'Play', 'and stops there, on "Your turn"', JSON.stringify(state));
  await context.close();
}

{
  const { page, context, player } = await open(LAPTOP, { contextOptions: { reducedMotion: 'reduce' } });
  await player.waitFor();
  await next(player);
  await page.waitForTimeout(80);
  const state = await seen(player);
  check(state.beat === state.last && state.tile === 1 && state.after === 1 && state.play === '', 'reduce motion: the finished step at once, and nothing to play', JSON.stringify(state));
  await context.close();
}

for (const [name, options] of [
  ['200% text on the phone', { textScale: 2 }],
  ['dark theme on the phone', { theme: 'dark' }],
  ['forced colours on the phone', { contextOptions: { forcedColors: 'active' } }],
]) {
  const { page, context, player } = await open(PHONE, options);
  await player.waitFor();
  await next(player);
  await until(page, finished);
  await page.waitForTimeout(600);
  await fits(page, player, name);
  await page.screenshot({ path: path.join(ARTIFACTS, `${name.replace(/\W+/g, '-')}.png`) });
  await context.close();
}

{
  const { page, context } = await open(LAPTOP, { role: 'dol' });
  check(await page.locator('[data-worked-example-player], [data-moving-board], [data-moving-controls]').count() === 0, 'on the DOL there is no example and nothing that moves');
  await context.close();
}

await browser.close();
console.log(failures.length ? `\n${failures.length} FAILED:\n- ${failures.join('\n- ')}` : '\nAll passed.');
process.exit(failures.length ? 1 : 0);
