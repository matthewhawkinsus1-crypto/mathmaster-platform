// THE MOVING EXAMPLES AND THE NOTE CARDS INSIDE THE NEW STUDENT VIEW
// (docs/plans/2026-12-22-moving-mini-explanations-design.md and
// 2026-12-22-guided-notes-design.md, with NEW_STUDENT_VIEW).
//
//   npx vite --config tests/browser/teacherWorkflow/movingNotesNewView.vite.config.mjs --host 127.0.0.1 --port 5290 --strictPort &
//   AUDIT_ORIGIN=http://127.0.0.1:5290 node tests/browser/movingNotesInNewView.mjs
//
// The three switches are on in that server and nowhere else. The real app, a
// made-up student and lesson (movingNotesLesson.js), on a 1366 x 768 laptop
// and a 360 x 740 phone: Classwork opens with the notes; then the question's
// example moves; then a graph's. At each stop: every control can be pressed
// where it is drawn (nothing of the frame lies over it), nothing is wider than
// the screen, and the example's Play and Next are in view without scrolling.
//
// Exits non-zero on any failure. Screenshots: tests/browser/artifacts/movingNotesInNewView.
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { newSchoolContext } from './teacherWorkflow/schoolClock.mjs';

const ORIGIN = process.env.AUDIT_ORIGIN || 'http://127.0.0.1:5290';
const ARTIFACTS = path.join(path.dirname(fileURLToPath(import.meta.url)), 'artifacts/movingNotesInNewView');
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
// Which of these cannot be pressed at their middle as the screen stands, and by how much the page is too wide.
// Each one named must be drawn: a button that is not there cannot be pressed either.
const covered = (page, selectors) => page.evaluate((list) => ({
  bad: list.flatMap((css) => {
    const nodes = [...document.querySelectorAll(css)].filter((node) => node.getClientRects().length);
    return nodes.length ? nodes : [css];
  }).flatMap((node) => {
    if (typeof node === 'string') return [`no ${node} is drawn`];
    const box = node.getBoundingClientRect();
    const top = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
    return top && (node === top || node.contains(top)) ? [] : [`"${node.innerText.trim().slice(0, 24)}" at ${Math.round(box.top)}-${Math.round(box.bottom)} is under ${top ? `${top.tagName.toLowerCase()}.${String(top.className).slice(0, 40)}` : 'the edge of the screen'}`];
  }),
  wide: document.documentElement.scrollWidth - document.documentElement.clientWidth,
}), selectors);
// The new view's own places, on the page as it stands: without them this is the classic view, and proves nothing here.
const inNewView = (page) => page.locator('[data-student-frame-places]').first().waitFor({ state: 'attached' }).then(() => true, () => false);
const canPress = async (page, selectors, label) => {
  const { bad, wide } = await covered(page, selectors);
  check(bad.length === 0 && wide <= 1, label, [...bad, wide > 1 ? `${wide}px too wide` : ''].filter(Boolean).join('; '));
};
const moved = (page) => page.waitForFunction(() => { const board = document.querySelector('[data-moving-board]'); return Boolean(board) && board.dataset.movingBeat === board.dataset.movingLast; }, null, { timeout: 8000 }).then(() => true, () => false);

for (const [name, width, height, phone] of [['laptop', 1366, 768, false], ['phone', 360, 740, true]]) {
  const context = await newSchoolContext(browser, { viewport: { width, height }, isMobile: phone, hasTouch: phone });
  await context.addInitScript(() => { window.__mmKeepExample = true; });
  await context.route('**/*', (route) => (/^(https?|wss?):\/\/127\.0\.0\.1[:/]|^(data|blob):/.test(route.request().url()) ? route.continue() : route.abort()));
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  page.on('pageerror', (error) => check(false, `${name}: page error`, String(error)));
  const shot = (what) => page.screenshot({ path: path.join(ARTIFACTS, `${name}-${what}.png`) });
  // The first page waits for the harness to bundle the app.
  await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1&as=student&studentId=910006&studentView=new&questions=moving`, { waitUntil: 'load', timeout: 180000 });
  await page.locator('[data-student-frame-places]').first().waitFor({ timeout: 90000 });
  await page.goto(`${ORIGIN}/assignments/a-today/classwork/1?as=student&studentId=910006&questions=moving`, { waitUntil: 'load' });

  const cards = page.locator('[data-classwork-notes]');
  await cards.waitFor();
  check(await cards.isVisible() && await inNewView(page), `${name}: Classwork opens with the notes, inside the new view`);
  await canPress(page, ['[data-notes-word]', '[data-classwork-notes] button', '[data-notes-start]'], `${name}: every word, Next note and Go to Classwork can be pressed`);
  await shot('1-notes');
  await page.locator('[data-notes-word="equation"]').click();
  await page.locator('[data-notes-word="expressions"]').click();
  check(await page.locator('[data-notes-filled]').count() === 2, `${name}: the words go in`);
  await page.locator('[data-notes-start]').click();

  for (const [index, what] of [[1, 'equation'], [2, 'graph']]) {
    if (index === 2) await page.goto(`${ORIGIN}/assignments/a-today/classwork/2?as=student&studentId=910006&questions=moving`, { waitUntil: 'load' });
    const player = page.locator('[data-example-dialog] [data-worked-example-player]');
    await player.waitFor();
    check(await inNewView(page), `${name}, ${what}: the question is inside the new view`);
    await canPress(page, ['[data-example-next]', '[data-example-dialog] [data-support-sheet-close]'], `${name}, ${what}: the example's Next and its way out can be pressed`);
    let moving = 0;
    for (let step = 1; step <= 14; step += 1) {
      if (!(await player.locator('[data-example-next]').count())) break;
      await player.locator('[data-example-next]').click();
      const skip = player.locator('[data-why-skip]');
      if (await skip.count()) await skip.click();
      if (await player.getAttribute('data-example-slide-kind') !== 'step') break;
      if (!(await player.locator('[data-moving-board]').count())) continue;
      const start = await player.locator('[data-moving-board]').evaluate((board) => Number(board.dataset.movingLast));
      if (start > 0) moving += 1;
      check(await moved(page), `${name}, ${what}, step ${step}: it moves and ends finished`);
      await page.waitForTimeout(450);
      // Play stays for the whole of an example that moves, on its still steps too.
      const { bad, wide } = await covered(page, ['[data-example-dialog] [data-moving-play]', '[data-example-dialog] [data-example-next]']);
      check(bad.length === 0 && wide <= 1, `${name}, ${what}, step ${step}: Play and Next are in view and can be pressed`, bad.join('; '));
      // The words are what the picture means: a student must not have to scroll to find them.
      const room = await player.evaluate((root) => ['[data-moving-words]', '[data-moving-board] svg, [data-moving-stage]'].map((css) => Math.round(
        root.querySelector('[data-example-controls]').getBoundingClientRect().top - root.querySelector(css).getBoundingClientRect().bottom)));
      check(room.every((left) => left >= 0), `${name}, ${what}, step ${step}: its words and its whole picture are in view above the buttons`, `room ${room}px`);
      if (step === 2) await shot(`${index + 1}-${what}`);
      if (await player.locator('[data-example-your-turn]').count()) break;
    }
    check(moving > 0, `${name}, ${what}: steps moved`, moving);
    await page.locator('[data-example-dialog] [data-support-sheet-close]').click();
    await page.locator('[data-example-dialog]').waitFor({ state: 'detached' });
    await shot(`${index + 1}-${what}-question`);
    if (index === 1) {
      const notes = page.locator('[data-notes-control]');
      // The new question frame keeps a phone's tools in a sheet behind one button.
      const tools = page.locator('[data-question-tools]');
      if (await tools.count()) await tools.click();
      await notes.scrollIntoViewIfNeeded();
      await notes.click();
      await page.locator('[data-notes-sheet] [data-classwork-notes]').waitFor();
      check(await page.locator('[data-notes-sheet] [data-notes-filled]').count() === 2, `${name}: the Notes button holds what was filled in`);
      await canPress(page, ['[data-notes-sheet] [data-support-sheet-close]'], `${name}: the notes sheet's way out can be pressed`);
      await shot('2-notes-sheet');
      await page.locator('[data-notes-sheet] [data-support-sheet-close]').click();
    }
  }
  await context.close();
}
await browser.close();
console.log(failures.length ? `\n${failures.length} FAILED:\n- ${failures.join('\n- ')}` : '\nAll passed.');
process.exit(failures.length ? 1 : 0);
