// THE STEP ALGEBRA REPLAY, MOVING
// (docs/plans/2026-12-22-moving-mini-explanations-design.md, section 4).
//
//   npx vite --config tests/browser/stepAlgebraReplayMoving.vite.config.mjs --host 127.0.0.1 --port 5199 --strictPort &
//   AUDIT_ORIGIN=http://127.0.0.1:5199 node tests/browser/stepAlgebraReplayMoving.mjs
//
// The switch is on in that server whatever the shipped constant says. The lesson's own replay, in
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
//     dark theme and in forced colours;
//   the words, the terms (a crossed-out one too), the tile and the lines have
//     4.5:1 contrast in the light and the dark theme;
//   Read aloud is named for its step and says it, with its why;
//   Enter on Next plays a step, focus stays on Next, and the polite live region
//     holds every step whole: the move, on both sides, and the line it ends on;
//   the lesson's own moves come in order, each from the line the last one ended
//     on, and the check puts the value into the first equation;
//   the next question on the skill gets the first move only, "Step 1 of 4";
//   in forced colours the tile, the line crossing out and the new line keep an edge.
//
// Exits non-zero on any failure. Screenshots: tests/browser/artifacts/stepAlgebraReplayMoving.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ORIGIN = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5199';
const ARTIFACTS = path.join(path.dirname(fileURLToPath(import.meta.url)), 'artifacts/stepAlgebraReplayMoving');
mkdirSync(ARTIFACTS, { recursive: true });
const { chromium } = await import('./guardedBrowser.mjs');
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

const open = async (device, { role = 'classwork', q = 'replay', contextOptions = {}, textScale = 1, theme = null, support = '' } = {}) => {
  const context = await browser.newContext({ viewport: device.viewport, ...contextOptions });
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  page.on('pageerror', (error) => check(false, `${device.name}: page error`, String(error)));
  if (textScale !== 1) {
    const cdp = await context.newCDPSession(page);
    await cdp.send('Page.setFontSizes', { fontSizes: { standard: Math.round(16 * textScale), fixed: Math.round(13 * textScale) } });
  }
  await page.goto(`${ORIGIN}/tests/browser/feedbackTeaches.html?q=${q}&role=${role}${support ? `&support=${support}` : ''}`, { waitUntil: 'networkidle' });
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

// Every step, at 200% text on the narrowest phone, and its contrast in both themes.
const contrastProblems = (player) => player.evaluate((root) => {
  const parse = (value) => { const match = value.match(/rgba?\(([^)]+)\)/); if (!match) return null; const [r, g, b, a = '1'] = match[1].split(/[,/ ]+/).filter(Boolean); return { r: Number(r), g: Number(g), b: Number(b), a: Number(a) }; };
  const luminance = ({ r, g, b }) => { const channel = (value) => { const s = value / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; }; return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b); };
  const over = (top, under) => ({ r: top.r * top.a + under.r * (1 - top.a), g: top.g * top.a + under.g * (1 - top.a), b: top.b * top.a + under.b * (1 - top.a), a: 1 });
  const found = [];
  let measured = 0;
  root.querySelectorAll('[data-moving-words], [data-moving-term], [data-moving-tile], [data-moving-line]').forEach((element) => {
    if (!element.textContent.trim() || element.getBoundingClientRect().width <= 1) return;
    measured += 1;
    const layers = [];
    let opacity = 1;
    for (let node = element; node; node = node.parentElement) {
      opacity *= Number(getComputedStyle(node).opacity);
      const colour = parse(getComputedStyle(node).backgroundColor);
      if (colour && colour.a > 0 && !(layers.at(-1)?.a >= 1)) layers.push(colour);
    }
    const background = layers.reverse().reduce((under, top) => over(top, under), { r: 255, g: 255, b: 255, a: 1 });
    const text = parse(getComputedStyle(element).color);
    const [light, dark] = [luminance(over({ ...text, a: text.a * opacity }, background)), luminance(background)].sort((a, b) => b - a);
    const ratio = (light + 0.05) / (dark + 0.05);
    if (ratio < 4.5) found.push(`"${element.textContent.trim().slice(0, 24)}" ${ratio.toFixed(2)}:1`);
  });
  if (measured < 3) found.push(`only ${measured} parts measured`);
  return found;
});
for (const [name, device, options] of [
  ['200% text at 320 px', { name: 'narrow', viewport: { width: 320, height: 640 } }, { textScale: 2 }],
  ['light theme', LAPTOP, { theme: 'light', contextOptions: { colorScheme: 'light' } }],
  ['dark theme', LAPTOP, { theme: 'dark', contextOptions: { colorScheme: 'dark' } }],
]) {
  const { page, context, player } = await open(device, { ...options, contextOptions: { ...options.contextOptions, reducedMotion: 'reduce' } });
  await player.waitFor();
  for (let slide = 2; slide <= 5; slide += 1) {
    await next(player);
    await page.waitForTimeout(200);
    check(await player.locator('[data-moving-board]').count() === 1, `${name}, step ${slide - 1}: the moving board is there`);
    if (options.textScale) await fits(page, player, `${name}, step ${slide - 1}`);
    else {
      const problems = await contrastProblems(player);
      check(problems.length === 0, `${name}, step ${slide - 1}: 4.5:1 contrast, what is crossed out too`, problems.join('; '));
    }
  }
  await context.close();
}

// What stepAlgebraReplay.mjs holds of the still example, asked of the moving one.
const told = (player) => player.evaluate((root) => {
  const flat = (element) => (element?.textContent || '').replace(/\s+/g, ' ').trim();
  const words = (element) => (element?.innerText || '').replace(/\s+/g, ' ').trim();
  const region = root.querySelector('[data-example-slide]');
  const spoken = region.querySelector('[data-moving-spoken]');
  const edge = (element, side) => { const style = getComputedStyle(element); return style[`border${side}Style`] !== 'none' && parseFloat(style[`border${side}Width`]) >= 1; };
  return {
    board: root.querySelector('[data-moving-board]')?.dataset.movingBoard || '',
    label: words(root.querySelector('[data-example-slide-label]')), move: words(root.querySelector('[data-moving-words]')),
    text: words(region), next: words(root.querySelector('[data-example-next]')), faded: root.hasAttribute('data-example-faded'), count: Number(root.dataset.exampleSlideCount),
    spoken: flat(spoken), heard: region.getAttribute('aria-live') === 'polite' && region.getAttribute('aria-atomic') === 'true' && Boolean(spoken) && !spoken.closest('[aria-hidden="true"]') && getComputedStyle(spoken).display !== 'none',
    // Each side's terms, then the line it ends on, as drawn, no spaces: "5x+3=2x-9".
    from: [...root.querySelectorAll('[data-moving-side]')].map((side) => [...side.querySelectorAll('math-span')].map(flat).join('').replace(/[\s{}]/g, '')).join('='),
    to: [...(root.querySelector('[data-moving-line="after"]')?.querySelectorAll('math-span') || [])].map(flat).join('').replace(/[\s{}]/g, ''),
    tiles: [...root.querySelectorAll('[data-moving-tile]')].map((tile) => edge(tile, 'Left')), strikes: [...root.querySelectorAll('[data-moving-strike="on"]')].map((line) => edge(line, 'Top')),
    after: root.querySelector('[data-moving-line="after"]') ? edge(root.querySelector('[data-moving-line="after"]'), 'Left') : false,
  };
});
for (const [device, forced] of [[LAPTOP, false], [PHONE, false], [LAPTOP, true]]) {
  const { page, context, player } = await open(device, { contextOptions: { reducedMotion: 'reduce', ...(forced ? { forcedColors: 'active' } : {}) } });
  await player.waitFor();
  const where = `${device.name}${forced ? ', forced colours' : ''}, the whole example`;
  const steps = [];
  for (let slide = 2; slide <= 5; slide += 1) {
    await next(player);
    await page.waitForTimeout(150);
    steps.push(await told(player));
  }
  if (forced) {
    check(steps.every((step) => step.after && step.tiles.every(Boolean) && step.strikes.every(Boolean)) && steps[0].tiles.length === 2 && steps[0].strikes.length === 2, `${where}: the tile, the line crossing out and the new line keep an edge`, JSON.stringify(steps.map(({ after, tiles, strikes }) => ({ after, tiles, strikes }))));
    await context.close();
    continue;
  }
  check(steps.map((step) => step.label).join(' | ') === 'Step 1 of 4 | Step 2 of 4 | Step 3 of 4 | Step 4 of 4' && steps.map((step) => step.board).join(' ') === 'move move move check', `${where}: three moves, then the check`, steps.map((step) => `${step.label} ${step.board}`).join(' | '));
  check(/^Subtract .* on both sides \| Subtract .* on both sides \| Divide by .* on both sides \| Check .* in the first equation$/.test(steps.map((step) => step.move).join(' | ')), `${where}: the lesson's own moves, in order, and the check goes back to the first equation`, steps.map((step) => step.move).join(' | '));
  check(steps[0].from.length > 3 && steps[1].from === steps[0].to && steps[2].from === steps[1].to, `${where}: each move starts from the line the last one ended on`, steps.slice(0, 3).map((step) => `${step.from} to ${step.to}`).join(' | '));
  check(steps[0].from.includes('=') && !/4x\+7/.test(steps.map((step) => step.from + step.to).join(' ')), `${where}: it is a sibling, not the student's equation`);
  check(steps.every((step) => step.heard && /=/.test(step.spoken)) && steps.slice(0, 3).every((step) => /on both sides:/.test(step.spoken)) && /^Check: .* into .* Both sides equal /.test(steps[3].spoken), `${where}: the live region reads each step whole, the move and its result`, steps.map((step) => step.spoken).join(' | '));
  check(steps.every((step) => /Why:/.test(step.text)), `${where}: every step says why`);
  await next(player);
  await page.waitForTimeout(150);
  const last = await told(player);
  check(/Answer:/.test(last.text) && last.next === 'Your turn', `${where}: then the answer and "Your turn"`, last.text.slice(0, 80));
  await context.close();
}
for (const device of [LAPTOP, PHONE]) {
  const { page, context, player } = await open(device, { q: 'replay2', contextOptions: { reducedMotion: 'reduce' } });
  await player.waitFor();
  const first = await told(player);
  await next(player);
  await page.waitForTimeout(150);
  const state = await told(player);
  check(first.faded && first.count === 2 && state.board === 'move' && state.label === 'Step 1 of 4', `${device.name}, the next question on the skill: the first move only, "Step 1 of 4"`, JSON.stringify([first.count, state.label]));
  check(/The rest is yours/.test(state.text) && state.next === 'Your turn' && !/Answer:/.test(await player.innerText()), `${device.name}, the next question on the skill: the rest is left to the student, and no answer is shown`);
  await context.close();
}

{
  const { page, context, player } = await open(LAPTOP, { contextOptions: { reducedMotion: 'reduce' } });
  await player.waitFor();
  await player.locator('[data-example-next]').focus();
  await page.keyboard.press('Enter');
  await page.waitForTimeout(200);
  if (await player.locator('[data-why-skip]').count()) { await page.keyboard.press('Enter'); await page.waitForTimeout(200); }
  const state = await player.evaluate((root) => {
    const region = root.querySelector('[data-example-slide]');
    return {
      slide: Number(root.dataset.exampleSlideNumber), onNext: Boolean(document.activeElement?.hasAttribute('data-example-next')),
      live: region.getAttribute('aria-live'), atomic: region.getAttribute('aria-atomic'),
      said: region.querySelector('[data-moving-spoken]')?.textContent || '', hidden: Boolean(region.querySelector('[data-moving-spoken]')?.closest('[aria-hidden="true"]')),
    };
  });
  check(state.slide === 2 && state.onNext, 'keyboard: Enter plays the first step, and focus stays on Next', JSON.stringify(state));
  check(state.live === 'polite' && state.atomic === 'true' && !state.hidden && /on both sides:.*=/.test(state.said), 'the live region holds the move and its result, whole', state.said);
  await context.close();
}

// Read aloud: named for its step, and it says the step's sentence and its why.
{
  const { page, context, player } = await open(LAPTOP, { support: 'read', contextOptions: { reducedMotion: 'reduce' } });
  await player.waitFor();
  await page.evaluate(() => {
    window.__mmSpoken = [];
    if (window.speechSynthesis) window.speechSynthesis.speak = (utterance) => { window.__mmSpoken.push(utterance.text); };
  });
  await next(player);
  await page.waitForTimeout(200);
  const read = player.locator('button', { hasText: 'Read' });
  check(await read.count() === 1 && await read.first().getAttribute('aria-label') === 'Read the worked example, step 1 of 4 aloud', 'Read aloud is on the step, and its name says which');
  await read.first().click();
  await page.waitForTimeout(300);
  const spoken = (await page.evaluate(() => window.__mmSpoken)).join(' ').replace(/\s+/g, ' ');
  check(/Step 1 of 4/.test(spoken) && /on both sides/.test(spoken) && /Why:/.test(spoken), 'Read aloud says the step as a sentence, then its why', spoken.slice(0, 160));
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
