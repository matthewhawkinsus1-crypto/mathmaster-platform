// A secure Test saves the answer on screen, however the student leaves it, when
// the page has stalled over the last keys (chromebook-day review, finding 22).
//
//   node tests/browser/secureTestSavesWhatIsShown.mjs        (starts its own Vite)
//   SECURE_NAV_ORIGIN=http://localhost:5241 node …           (a running secure-navigation harness)
//
// THE FAULT. A box reports a key from a timer. On a page held up by its own
// work, Next ran before the report: it saved the answer before the last keys
// and took the question away, so the rest was never reported. The student saw
// 77 in the box; the Test held 1, or 7, and was graded on it.
//
// WHAT IS REAL. The production secure container, question runtime and math
// editor, over src/services/secureExamService.js in its MOCK_LOCAL sandbox (the
// secureExamNavigation harness, ?scenario=course). The keys and the click are
// real input events, sent while the page is busy; the stall is a script that
// holds the page, begun before the keys. Nothing reaches a network.
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PORT = Number(process.env.SECURE_NAV_PORT || 5247);
const ORIGIN = process.env.SECURE_NAV_ORIGIN || `http://localhost:${PORT}`;
const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });
if (!process.env.SECURE_NAV_ORIGIN) {
  const server = spawn('npx', ['vite', '--config', 'tests/browser/secureExamNavigation.vite.config.mjs', '--port', String(PORT), '--strictPort'], {
    cwd: repo, env: { ...process.env, VITE_MATHMASTER_EXECUTION_MODE: 'mockLocal' }, stdio: 'ignore', detached: true,
  });
  process.on('exit', () => { try { process.kill(-server.pid, 'SIGKILL'); } catch { /* gone */ } });
  for (let attempt = 0; attempt < 120; attempt += 1) {
    try { if ((await fetch(ORIGIN)).status < 500) break; } catch { /* not up yet */ }
    await wait(500);
  }
}

let failed = 0;
const check = (ok, label, detail = '') => { if (!ok) failed += 1; console.log(ok ? 'PASS' : 'FAIL', label, detail); };
const browser = await chromium.launch();
const TYPED = 3; // the course scenario's third question: one number box

const openAt = async (position, height = 768) => {
  const context = await browser.newContext({ viewport: { width: 1366, height } });
  const page = await context.newPage();
  page.on('dialog', (dialog) => dialog.accept());
  await page.goto(`${ORIGIN}/tests/browser/secureExamNavigation.html?scenario=course`, { waitUntil: 'load', timeout: 180000 });
  await page.waitForFunction(() => window.__secureHarness?.ready === true, null, { timeout: 60000 });
  await page.getByRole('button', { name: 'Start Test' }).click();
  await at(page, 1);
  for (let now = 1; now < position; now += 1) { await page.locator('[data-secure-nav="next"]').click(); await at(page, now + 1); }
  return { context, page, cdp: await context.newCDPSession(page) };
};
const at = (page, position) => page.locator('[data-secure-navigator-toggle]', { hasText: `Question ${position} of` }).waitFor({ timeout: 20000 });
const draftAt = (page, position) => page.evaluate((index) => window.__secureHarness.draft(index), position - 1);
const box = (page) => page.locator('main math-field').first();
const settledBox = async (locator) => {
  // Only when it cannot be pressed where it is: the next key scrolls the page back to the box.
  await locator.evaluate((element) => {
    const area = element.getBoundingClientRect();
    if (!element.contains(document.elementFromPoint(area.x + area.width / 2, area.y + area.height / 2))) element.scrollIntoView({ block: 'center' });
  });
  await wait(400);
  for (let last = null, tries = 0; tries < 40; tries += 1) {
    const now = JSON.stringify(await locator.boundingBox());
    if (now === last) return JSON.parse(now);
    last = now; await wait(100);
  }
  throw new Error('the control never stood still');
};
const middle = (area) => ({ x: area.x + area.width / 2, y: area.y + area.height / 2 });

/** Type 77 into the focused box and press `target` while the page is held for `stall` ms. */
const typeAndLeaveInStall = async ({ page, cdp }, target, stall) => {
  const point = middle(await settledBox(target));
  const sent = [];
  const input = (method, params) => sent.push(cdp.send(method, params));
  sent.push(page.evaluate((ms) => { setTimeout(() => { const end = performance.now() + ms; while (performance.now() < end); }, 0); }, stall));
  await wait(30);
  for (let key = 0; key < 2; key += 1) {
    input('Input.dispatchKeyEvent', { type: 'keyDown', key: '7', code: 'Digit7', windowsVirtualKeyCode: 55, text: '7' });
    input('Input.dispatchKeyEvent', { type: 'keyUp', key: '7', code: 'Digit7', windowsVirtualKeyCode: 55 });
    await wait(80);
  }
  await wait(200);
  for (const type of ['mousePressed', 'mouseReleased']) input('Input.dispatchMouseEvent', { type, ...point, button: 'left', clickCount: 1 });
  await Promise.all(sent);
};
const answerOne = async (page) => {
  await box(page).click(); await page.keyboard.type('1');
  await page.locator('[data-secure-save-state="saved"]').waitFor(); await wait(700);
  await box(page).click(); await page.keyboard.press('Control+a');
};

const WAYS = process.env.TOOL ? [] : [
  ['Next', (page) => page.locator('[data-secure-nav="next"]'), (page) => at(page, TYPED + 1)],
  ['Previous', (page) => page.locator('[data-secure-nav="previous"]'), (page) => at(page, TYPED - 1)],
  ['Review and submit', (page) => page.locator('[data-secure-nav="review"]'), (page) => page.getByRole('button', { name: 'Submit test' }).waitFor({ timeout: 20000 })],
];
for (const stall of [600, 800]) {
  for (const [name, target, arrived] of WAYS) {
    const test = await openAt(TYPED);
    await answerOne(test.page);
    await typeAndLeaveInStall(test, target(test.page), stall);
    await arrived(test.page);
    const held = await draftAt(test.page, TYPED);
    check(held?.answer === '77', `${name}, ${stall} ms: 77 typed over 1 is what the Test holds`, JSON.stringify(held));
    if (name === 'Next') {
      const following = await draftAt(test.page, TYPED + 1);
      check(!following, `${name}, ${stall} ms: nothing is saved onto the next question`, JSON.stringify(following));
    }
    await test.context.close();
  }
}

{ // The question list, open beside the box.
  const test = await openAt(TYPED);
  await answerOne(test.page);
  await test.page.locator('[data-secure-navigator-toggle]').click();
  const cell = test.page.getByRole('button', { name: /^Question 1\b/ }).first();
  await cell.waitFor();
  await box(test.page).focus(); await test.page.keyboard.press('Control+a');
  await typeAndLeaveInStall(test, cell, 800);
  await at(test.page, 1);
  const held = await draftAt(test.page, TYPED);
  check(held?.answer === '77', 'the question list, 800 ms: 77 typed over 1 is what the Test holds', JSON.stringify(held));
  await test.context.close();
}

{ // To the end: what is graded.
  const test = await openAt(TYPED);
  await answerOne(test.page);
  await typeAndLeaveInStall(test, test.page.locator('[data-secure-nav="review"]'), 800);
  await test.page.getByRole('button', { name: 'Submit test' }).click();
  await test.page.getByText('Test submitted').first().waitFor({ timeout: 20000 });
  await test.page.evaluate(() => window.__secureHarness.proctor('releaseFeedback'));
  const review = JSON.stringify(await test.page.evaluate(() => window.__secureHarness.review()));
  check(review.includes('"77"') && !review.includes('"answer":"1"'), 'Submit test: 77 is in the released record, 1 is not', (review.match(/"answer":"[^"]*"/g) || []).join(' '));
  await test.context.close();
}

{ // A tool reports later than a box: a render, an effect and a second timer after the key.
  const test = await openAt(2, 1200); // the box and Next both in view: no key scrolls Next away
  const notation = test.page.locator('math-field').last();
  await notation.waitFor();
  await notation.click(); await test.page.keyboard.type('[-3,5)');
  await test.page.locator('[data-secure-save-state="saved"]').waitFor(); await wait(700);
  await notation.click(); await test.page.keyboard.press('End'); await test.page.keyboard.press('Backspace'); await test.page.keyboard.press('Backspace');
  await wait(900);
  await typeAndLeaveInStall(test, test.page.locator('[data-secure-nav="next"]'), 800);
  await at(test.page, 3);
  const held = JSON.stringify((await test.page.evaluate(() => window.__secureHarness.draftPayload(1)))?.raw ?? null);
  check(held.includes('77'), 'a tool item, Next, 800 ms: the 77 typed into its notation is what the Test holds', held.slice(0, 300));
  await test.context.close();
}

{ // Two presses while the page is held move one question, not two.
  const test = await openAt(TYPED);
  await answerOne(test.page);
  const point = middle(await settledBox(test.page.locator('[data-secure-nav="next"]')));
  const sent = [test.page.evaluate(() => { setTimeout(() => { const end = performance.now() + 500; while (performance.now() < end); }, 0); })];
  await wait(30);
  for (const clickCount of [1, 2]) for (const type of ['mousePressed', 'mouseReleased']) sent.push(test.cdp.send('Input.dispatchMouseEvent', { type, ...point, button: 'left', clickCount }));
  await Promise.all(sent); await wait(1500);
  check((await test.page.locator('[data-secure-navigator-toggle]').innerText()).includes(`Question ${TYPED + 1} of`), 'two presses move one question');
  await test.context.close();
}

await browser.close();
console.log(failed ? `${failed} failed` : 'all passed');
process.exit(failed ? 1 : 0);
