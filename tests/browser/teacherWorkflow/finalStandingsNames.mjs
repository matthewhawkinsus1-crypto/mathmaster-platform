// THE WINNERS HAVE NAMES ON A TEACHER'S PHONE (polish walk, row 600): the real
// final standings on a page of its own (finalStandings.html).
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/finalStandingsNames.mjs
//
// At each size, with and without the students' names, and with text at 200%:
// every name is shown whole, the winners have their reward, and nothing in a
// row covers anything else or leaves the row. On a laptop a row stays one line,
// and a usual game name does at every size but 200% text.
// The projector's and a student's rows keep their four columns, on one line.
// Exits non-zero on any failure. Pictures: SHOTS.
import { mkdirSync } from 'node:fs';
import path from 'node:path';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const PAGE = `${process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188'}/tests/browser/teacherWorkflow/finalStandings.html`;
const SHOTS = process.env.SHOTS || '';
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const launch = { args: ['--no-sandbox'] };
if (process.env.CHROMIUM_PATH) launch.executablePath = process.env.CHROMIUM_PATH;
else if (!process.env.PLAYWRIGHT_MODULE) launch.executablePath = '/opt/pw-browsers/chromium';
const browser = await chromium.launch(launch);

const failures = [];
const check = (ok, label, detail = '') => {
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}${detail && !ok ? ` — ${detail}` : ''}`);
  if (!ok) failures.push(label);
};

const SIZES = [['small phone', 320], ['phone', 360], ['phone', 390], ['phone, 200% text', 390, true], ['large phone', 430], ['tablet', 820], ['laptop', 1366]];
const LARGE = ':root { --mm-text-scale: 2; --mm-px: 2px; }';

for (const [device, width, large] of SIZES) for (const names of [false, true]) {
  const name = `${device} ${width}${names ? ', with names' : ''}`;
  const context = await browser.newContext({ viewport: { width, height: 844 } });
  const page = await context.newPage();
  page.on('pageerror', (error) => check(false, `${name}: page error`, error.message));
  await page.goto(`${PAGE}${names ? '?names=1' : ''}`, { waitUntil: 'domcontentloaded', timeout: 180000 });
  if (large) await page.addStyleTag({ content: LARGE });
  await page.locator('ol[aria-label="Final standings"] li').first().waitFor({ timeout: 90000 });
  await page.waitForTimeout(300);
  const seen = await page.locator('ol[aria-label="Final standings"] li').evaluateAll((list) => list.map((row) => {
    const box = row.getBoundingClientRect();
    // Each piece of text a person sees: where its letters are, and whether its own box cuts them.
    const pieces = [];
    const walker = document.createTreeWalker(row, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const holder = node.parentElement;
      if (!node.textContent.trim() || holder.getBoundingClientRect().width <= 1 && getComputedStyle(holder).position === 'absolute') continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const { left, right, top, bottom } = range.getBoundingClientRect();
      pieces.push({ text: node.textContent.trim(), left, right, top, bottom, cut: holder.scrollWidth > holder.clientWidth + 1 && getComputedStyle(holder).overflowX !== 'visible' });
    }
    const out = pieces.filter((piece) => piece.left < box.left - 1 || piece.right > box.right + 1 || piece.top < box.top - 1 || piece.bottom > box.bottom + 1);
    const over = pieces.flatMap((a, i) => pieces.slice(i + 1).filter((b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 4 && b.top < a.bottom - 4).map((b) => `${a.text} / ${b.text}`));
    return { words: pieces.map((piece) => piece.text), cut: pieces.filter((piece) => piece.cut).map((piece) => piece.text), out: out.map((piece) => piece.text), over, height: box.height, lines: Math.round((pieces[1].bottom - pieces[1].top) / parseFloat(getComputedStyle(row).fontSize) / 1.25) };
  }));
  const cut = seen.flatMap((row) => row.cut);
  check(seen.length === 6 && cut.length === 0, `${name}: every name is shown whole`, JSON.stringify(cut));
  check(seen.slice(0, 3).every((row) => row.words.some((word) => /Practice Pass/.test(word))), `${name}: the winners have their reward`, JSON.stringify(seen.map((row) => row.words)));
  check(seen.every((row) => !row.out.length && !row.over.length), `${name}: nothing covers anything or leaves its row`, JSON.stringify(seen.map((row) => [row.out, row.over])));
  if (!large) check(seen.filter((row) => row.words.includes('Bright Eagle 36') || row.words.includes('Sigma Orbit 39')).every((row) => row.lines === 1), `${name}: a usual game name is on one line`, JSON.stringify(seen.map((row) => row.lines)));
  check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${name}: the page does not scroll sideways`);
  if (width === 1366) check(seen.every((row) => row.height <= 46), `${name}: a row is one line`, JSON.stringify(seen.map((row) => row.height)));
  if (SHOTS) await page.locator('ol[aria-label="Final standings"]').screenshot({ path: path.join(SHOTS, `standings-${width}${large ? '-large' : ''}${names ? '-names' : ''}.png`) });
  await context.close();
}

for (const look of ['projector', 'student']) {
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  await page.goto(`${PAGE}?look=${look}`, { waitUntil: 'domcontentloaded' });
  await page.locator('ol[aria-label="Final standings"] li').first().waitFor({ timeout: 90000 });
  const rowsSeen = await page.locator('ol[aria-label="Final standings"] li').evaluateAll((list) => list.map((row) => {
    const points = row.querySelector('.mm-shell-bump').getBoundingClientRect();
    const count = [...row.querySelectorAll('span')].find((span) => /^\d+ ✓$/.test(span.textContent)).getBoundingClientRect();
    const tracks = getComputedStyle(row).gridTemplateColumns.split(' ').map(parseFloat);
    const inner = row.getBoundingClientRect();
    return { columns: tracks.length, last: Math.abs(tracks[3] - points.width) <= 1, end: Math.abs(inner.right - 13 - points.right) <= 1, between: points.left - count.right };
  }));
  check(rowsSeen.length === 6 && rowsSeen.every((row) => row.columns === 4 && row.last && row.end && Math.abs(row.between - 10) <= 1), `${look}: place, name, count and points are four columns`, JSON.stringify(rowsSeen));
  await page.close();
}

await browser.close();
if (failures.length) {
  console.error(`\n${failures.length} failure(s):\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
console.log('\nThe final standings show every name: all checks pass.');
