// THE PLANE AND INEQUALITY REPLAY, MOVING
// (docs/plans/2026-12-22-moving-mini-explanations-design.md, section 3).
//
//   npx vite --config tests/browser/stepAlgebraReplayMoving.vite.config.mjs --host 127.0.0.1 --port 5199 --strictPort &
//   AUDIT_ORIGIN=http://127.0.0.1:5199 node tests/browser/planeReplayMoving.mjs
//
// The switch is on in that server and nowhere else. An inequality's example
// and a system of lines, in the real QuestionEngine, on a laptop and a 360 px
// phone: each step's new parts start out of sight, come in one at a time and
// end drawn; what an earlier step drew never moves; a step that adds nothing
// is still; with reduce motion every part is there at once; it all fits.
//
// Exits non-zero on any failure. Screenshots: tests/browser/artifacts/planeReplayMoving.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ORIGIN = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5199';
const ARTIFACTS = path.join(path.dirname(fileURLToPath(import.meta.url)), 'artifacts/planeReplayMoving');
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
const open = async (device, q, contextOptions = {}) => {
  const context = await browser.newContext({ viewport: device.viewport, ...contextOptions });
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  page.on('pageerror', (error) => check(false, `${device.name} ${q}: page error`, String(error)));
  await page.goto(`${ORIGIN}/tests/browser/feedbackTeaches.html?q=${q}&role=classwork`, { waitUntil: 'networkidle' });
  const player = page.locator('[data-example-dialog] [data-worked-example-player]');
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
await browser.close();
console.log(failures.length ? `\n${failures.length} FAILED:\n- ${failures.join('\n- ')}` : '\nAll passed.');
process.exit(failures.length ? 1 : 0);
