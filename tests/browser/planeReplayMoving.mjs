// THE PLANE AND INEQUALITY REPLAY, MOVING
// (docs/plans/2026-12-22-moving-mini-explanations-design.md, section 3).
//
//   npx vite --config tests/browser/stepAlgebraReplayMoving.vite.config.mjs --host 127.0.0.1 --port 5199 --strictPort &
//   AUDIT_ORIGIN=http://127.0.0.1:5199 node tests/browser/planeReplayMoving.mjs
//
// The switch is on in that server whatever the shipped constant says. An inequality's example
// and a system of lines, in the real QuestionEngine, on a laptop and a 360 px
// phone: each step's new parts start out of sight, come in one at a time and
// end drawn; what an earlier step drew never moves; a step that adds nothing
// is still; with reduce motion every part is there at once; it all fits. And
// what planeReplay.mjs holds of the still example: the tool's own moves, in
// order, each with the right points, line and shading, said in words with why.
//
// Exits non-zero on any failure. Screenshots: tests/browser/artifacts/planeReplayMoving.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ORIGIN = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5199';
const ARTIFACTS = path.join(path.dirname(fileURLToPath(import.meta.url)), 'artifacts/planeReplayMoving');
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
const open = async (device, q, contextOptions = {}, role = 'classwork', support = '') => {
  const context = await browser.newContext({ viewport: device.viewport, ...contextOptions });
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  page.on('pageerror', (error) => check(false, `${device.name} ${q}: page error`, String(error)));
  await page.goto(`${ORIGIN}/tests/browser/feedbackTeaches.html?q=${q}&role=${role}${support ? `&support=${support}` : ''}`, { waitUntil: 'networkidle' });
  const player = page.locator('[data-example-dialog] [data-worked-example-player]');
  // By itself on Classwork, or when the student asks ("Try a similar one").
  if (role !== 'classwork') {
    await page.locator('[data-hint-control]').first().click();
    await page.locator('.mathmaster-hint-panel button', { hasText: 'Try a similar one' }).first().click();
  }
  await player.waitFor();
  return { page, context, player };
};
const next = async (player) => {
  await player.locator('[data-example-next]').click();
  const skip = player.locator('[data-why-skip]');
  if (await skip.count()) await skip.click();
};
// What is drawn: each part of the figure, and whether it can be seen.
const drawn = (player) => player.evaluate((root) => {
  const board = root.querySelector('[data-moving-board]');
  const parts = [...root.querySelectorAll('[data-example-plane] [data-example-plane-point], [data-example-plane] [data-example-plane-line], [data-example-plane] [data-example-plane-region], [data-example-plane] [data-example-plane-move]')];
  return {
    kind: root.dataset.exampleSlideKind, beat: Number(board?.dataset.movingBeat), last: Number(board?.dataset.movingLast), parts: board?.dataset.movingParts || '',
    hidden: parts.filter((part) => Number(getComputedStyle(part).opacity) < 0.05).length,
    seen: parts.filter((part) => Number(getComputedStyle(part).opacity) > 0.95).length, all: parts.length,
    words: root.querySelector('[data-moving-words]')?.innerText || '',
    play: (() => { const box = root.querySelector('[data-moving-play]')?.getBoundingClientRect(); return !box || Boolean(document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)?.closest('[data-moving-play]')); })(),
    wide: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  };
});
const finished = (page) => page.waitForFunction(() => { const board = document.querySelector('[data-moving-board]'); return Boolean(board) && board.dataset.movingBeat === board.dataset.movingLast; }, null, { timeout: 8000 }).then(() => true, () => false);

for (const [device, q] of [[LAPTOP, 'plane'], [PHONE, 'plane'], [LAPTOP, 'planesys']]) {
  const { page, context, player } = await open(device, q);
  const where = `${device.name} ${q}`;
  let shaded = false;
  for (let step = 1; step <= 14; step += 1) {
    await next(player);
    const first = await drawn(player);
    if (first.kind !== 'step') break;
    const adds = first.parts.split(' ').filter(Boolean).length;
    if (adds) {
      check(first.hidden > 0 && first.beat < first.last, `${where}, step ${step}: what is new (${first.parts}) starts out of sight, the rest is drawn`, `${first.hidden} hidden, ${first.seen} drawn`);
      if (step === 2) { await page.waitForTimeout(950); await page.screenshot({ path: path.join(ARTIFACTS, `${device.name}-${q}-part-way.png`) }); }
    } else check(first.hidden === 0, `${where}, step ${step}: it adds nothing, so it is still`);
    await finished(page);
    await page.waitForTimeout(550);
    const done = await drawn(player);
    check(done.seen === done.all && done.all > 0 && done.words.length > 0 && done.play && done.wide <= 1, `${where}, step ${step}: it ends with everything drawn, said in one line, Play in view, nothing sideways`, `${done.seen} of ${done.all}: ${done.words}`);
    if (/regions/.test(done.parts) && !shaded) { shaded = true; await page.screenshot({ path: path.join(ARTIFACTS, `${device.name}-${q}-shaded.png`) }); }
    if (await player.locator('[data-example-your-turn]').count()) break;
  }
  await context.close();
}
{
  const { page, context, player } = await open(LAPTOP, 'plane', { reducedMotion: 'reduce' });
  await next(player);
  await page.waitForTimeout(80);
  const state = await drawn(player);
  check(state.hidden === 0 && state.beat === state.last, 'reduce motion: every part is there at once', JSON.stringify(state));
  await context.close();
}
// What the step added, and what is on the plane at its end: points, lines (d dashed, s solid), regions.
const told = (player) => player.evaluate((root) => {
  const svg = root.querySelector('[data-example-plane]');
  const box = svg?.getBoundingClientRect();
  const own = root.getBoundingClientRect();
  const words = (element) => (element?.innerText || '').replace(/\s+/g, ' ').trim();
  const all = (what) => [...(svg?.querySelectorAll(`[data-example-plane-${what}]`) || [])];
  const region = root.querySelector('[data-example-slide]');
  const says = region.querySelector('[data-moving-words]');
  return {
    kind: root.dataset.exampleSlideKind, faded: root.hasAttribute('data-example-faded'), label: words(root.querySelector('[data-example-slide-label]')),
    drawn: `${all('point').length} ${all('line').map((line) => (line.getAttribute('stroke-dasharray') ? 'd' : 's')).join('') || '-'} ${all('region').length}${all('move').length ? ` ${all('move').length} arrows` : ''}`,
    named: all('line').every((line) => (line.dataset.examplePlaneLine === 'dashed') === Boolean(line.getAttribute('stroke-dasharray'))),
    regionEdges: all('region').filter((region) => getComputedStyle(region).stroke !== 'none').length,
    picture: svg?.getAttribute('role') === 'img' && /^Coordinate plane\./.test(svg.getAttribute('aria-label') || '') && box.width >= 180 && Math.abs(box.width - box.height) <= 2 && box.left >= own.left - 1 && box.right <= own.right + 1,
    says: words(says), heard: region.getAttribute('aria-live') === 'polite' && region.getAttribute('aria-atomic') === 'true' && Boolean(says) && !says.closest('[aria-hidden="true"]'),
    text: words(region), next: words(root.querySelector('[data-example-next]')),
  };
});
const INEQUALITY = [['1 - 0', /the y-intercept is .* Plot the point/], ['2 - 0 2 arrows', /The slope is .* go up .* and right .* Plot the point/], ['2 d 0', /Draw the dashed line through/], ['1 d 0', /Test the point .* is (true|false)/], ['1 d 1', /shade the side/], ['1 d 1', /Check the point .* (So it is a solution|not a solution)/]];
const LINE = (before) => [[`1 ${before || '-'} 0`, /the y-intercept is .* Plot the point/], [`2 ${before || '-'} 0 2 arrows`, /The slope is .* go (up|down) .* and right .* Plot the point/], [`2 ${before}s 0`, /Draw the line through/]];
const SYSTEM = [...LINE(''), ...LINE('s'), ['1 ss 0', /cross at a single point/], ['1 ss 0', /Check: put .* into each equation/]];
for (const [q, name, expected] of [['plane', 'an inequality', INEQUALITY], ['planesys', 'a system', SYSTEM]]) {
  for (const device of [LAPTOP, PHONE]) {
    const { page, context, player } = await open(device, q, { reducedMotion: 'reduce' });
    const steps = [];
    let state;
    for (let guard = 0; guard < 16; guard += 1) {
      await next(player);
      await page.waitForTimeout(120);
      state = await told(player);
      if (state.kind !== 'step') break;
      steps.push(state);
    }
    const where = `${device.name}, ${name}`;
    check(steps.length === expected.length && steps.every((step, index) => step.drawn === expected[index][0] && expected[index][1].test(step.says) && step.label === `Step ${index + 1} of ${expected.length}`), `${where}: the tool's own moves, in order, each with what it draws`, steps.map((step) => `${step.drawn}: ${step.says}`).join(' | '));
    check(steps.every((step) => step.picture && step.named && step.regionEdges === 0), `${where}: each step has a square, named picture; a dashed line stays dashed and the shading has no edge`);
    check(steps.every((step) => step.heard && /Why:/.test(step.text)), `${where}: the live region reads each step whole, and it says why`);
    check(/Answer:/.test(state.text) && state.next === 'Your turn', `${where}: then the answer and "Your turn"`);
    if (q === 'planesys') check(!/one solution|no solution|infinitely many/i.test(steps.map((step) => step.text).join(' ')), `${where}: it never says how many solutions a system has: that is the student's to decide`);
    await context.close();
  }
}
{
  const { page, context, player } = await open(LAPTOP, 'plane2', { reducedMotion: 'reduce' });
  await next(player);
  await page.waitForTimeout(120);
  const state = await told(player);
  check(state.faded && state.drawn === '1 - 0' && /^Step 1 of \d$/.test(state.label) && /The rest is yours/.test(state.text) && state.next === 'Your turn', 'the next inequality: only the y-intercept is plotted, the rest is left to the student', JSON.stringify([state.drawn, state.label]));
  await context.close();
}
// The keyboard only: Tab reaches Next, Enter plays a step, focus stays on Next.
{
  const { page, context, player } = await open(LAPTOP, 'plane', { reducedMotion: 'reduce' });
  await page.evaluate(() => { document.activeElement?.blur?.(); });
  const onNext = () => page.evaluate(() => Boolean(document.activeElement?.hasAttribute('data-example-next')));
  let reached = false;
  for (let presses = 0; presses < 60 && !reached; presses += 1) { await page.keyboard.press('Tab'); reached = await onNext(); }
  check(reached, 'keyboard: Tab reaches Next');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(150);
  if (await player.locator('[data-why-skip]').count()) { await page.keyboard.press('Enter'); await page.waitForTimeout(150); }
  const state = await told(player);
  check(state.label === 'Step 1 of 6' && state.heard && await onNext(), 'keyboard: Enter plays the first step, focus stays on Next, and the live region holds the step', JSON.stringify([state.label, state.says]));
  await context.close();
}
// Read aloud: named for its step, and it says the step's sentence and its why.
{
  const { page, context, player } = await open(LAPTOP, 'plane', { reducedMotion: 'reduce' }, 'classwork', 'read');
  await page.evaluate(() => {
    window.__mmSpoken = [];
    if (window.speechSynthesis) window.speechSynthesis.speak = (utterance) => { window.__mmSpoken.push(utterance.text); };
  });
  await next(player);
  await page.waitForTimeout(200);
  const read = player.locator('button', { hasText: 'Read' });
  check(await read.count() === 1 && await read.first().getAttribute('aria-label') === 'Read the worked example, step 1 of 6 aloud', 'Read aloud is on the step, and its name says which');
  await read.first().click();
  await page.waitForTimeout(300);
  const spoken = (await page.evaluate(() => window.__mmSpoken)).join(' ').replace(/\s+/g, ' ');
  check(/Step 1 of 6/.test(spoken) && /the y-intercept is/.test(spoken) && /Why:/.test(spoken), 'Read aloud says the step as a sentence, then its why', spoken.slice(0, 160));
  await context.close();
}
// The other forms, each step finished: a figure, its words, nothing sideways.
for (const [q, role] of [['planestd', 'classwork'], ['planerw', 'practice'], ['planeps', 'practice'], ['planethree', 'practice']]) {
  for (const device of [LAPTOP, PHONE]) {
    const { page, context, player } = await open(device, q, { reducedMotion: 'reduce' }, role);
    let steps = 0;
    let parts = 0;
    const wrong = [];
    for (let guard = 0; guard < 16; guard += 1) {
      await next(player);
      await page.waitForTimeout(80);
      const state = await drawn(player);
      if (state.kind !== 'step') break;
      steps += 1;
      parts = state.all;
      // A first step that only solves for y has nothing on the plane yet.
      if (!(state.seen === state.all && state.words && state.wide <= 1)) wrong.push(`step ${steps}: ${JSON.stringify(state)}`);
      if (await player.locator('[data-example-your-turn]').count()) break;
    }
    check(steps >= 4 && parts > 0 && !wrong.length, `${device.name} ${q}: every step is drawn, said in words, nothing sideways`, `${steps} steps ${wrong.join('; ')}`);
    await context.close();
  }
}
await browser.close();
console.log(failures.length ? `\n${failures.length} FAILED:\n- ${failures.join('\n- ')}` : '\nAll passed.');
process.exit(failures.length ? 1 : 0);
