// A QUESTION WITH THE STUDENT'S OWN NUMBERS KEEPS THE ANSWER TYPED INTO IT (1366x768).
//
//   node tests/browser/ownNumbersKeepAnswer.mjs        (starts its own Vite)
//
// WHAT HOLDS. A question built again unchanged is the same question: the answer typed into it stays, Submit stays on,
// and the calculator, a hint, the reference sheet and the scratchpad stay as the student left them. A new problem, and
// a question the teacher has changed, start clean and close what was open. ?other: the same, with other numbers.
//
// Exits 1 on any finding. Nothing reaches a network.
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PORT = 5251;
const ORIGIN = `http://127.0.0.1:${PORT}`;
const vite = spawn('npx', ['vite', '--config', 'tests/browser/emulator/vite.config.mjs', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'], { cwd: repo, stdio: 'ignore', detached: true });
process.on('exit', () => { try { process.kill(-vite.pid, 'SIGKILL'); } catch { /* gone */ } });
for (let attempt = 0; attempt < 120; attempt += 1) {
  try { if ((await fetch(ORIGIN)).status < 500) break; } catch { /* not up yet */ }
  await new Promise((resolve) => { setTimeout(resolve, 500); });
}

let failures = 0;
const check = (ok, name, detail = '') => { if (!ok) failures += 1; console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${!ok && detail ? `: ${detail}` : ''}`); };
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1366, height: 768 }, serviceWorkers: 'block' });
await context.route('**/*', (route) => (/^https?:\/\/(localhost|127\.0\.0\.1)/.test(route.request().url()) || !/^https?:/.test(route.request().url()) ? route.continue() : route.abort()));
const page = await context.newPage();
page.on('pageerror', (error) => check(false, 'no page error', error.message));
// Each case is a student who has not been here before: what the page keeps of the last one is cleared.
const visit = async (query = '') => {
  await page.goto(`${ORIGIN}/tests/browser/ownNumbersKeepAnswer.html${query}`, { timeout: 180000 });
  await page.evaluate(() => { window.localStorage.clear(); window.sessionStorage.clear(); });
  await page.reload();
  await box.waitFor({ timeout: 120000 });
};
const box = page.locator('math-field').first();
const submit = page.getByRole('button', { name: /^Submit/ }).first();
const prompt = () => page.evaluate(() => /For what x is[^?]*/.exec(document.body.innerText.replace(/\s+/g, ' '))?.[0] || '');

await visit();
check(await submit.isDisabled(), 'opened: nothing typed, Submit is off');
check(await page.evaluate(() => window.__deliveries > 0 && window.__versionNoted === false), 'the question shown is reported, and not built again yet');
await box.click();
await page.keyboard.type('x>5', { delay: 40 });
await page.waitForFunction(() => [...document.querySelectorAll('button')].some((button) => /^Submit/.test(button.textContent) && !button.disabled), null, { timeout: 5000 }).catch(() => {});
check(await submit.isEnabled(), 'a complete answer: Submit is on');
const before = await prompt();
await page.evaluate(() => window.__renderAgain());
await page.waitForTimeout(2500);
check(await page.evaluate(() => window.__versionNoted) && await prompt() === before, 'built again: the same question');
check(await submit.isEnabled(), 'Submit stays on');
check(await box.evaluate((field) => field.value) === 'x>5', 'the answer is still in the box');

// A new problem is a new question, though it may deal the same words.
await page.evaluate(() => window.__newProblem());
await page.waitForTimeout(1500);
check(await submit.isDisabled() && await box.evaluate((field) => field.value) === '', 'a new problem starts clean: an empty box, and Submit is off');
await box.click();
await page.keyboard.type('x>7', { delay: 40 });
await page.waitForTimeout(500);
check(await submit.isEnabled(), 'and takes an answer');

// The same holds with other numbers.
await visit('?other');
check(await page.evaluate(() => window.__wrapped), 'other numbers: the question is ready');
await box.click();
await page.keyboard.type('x>5', { delay: 40 });
await page.waitForTimeout(500);
const shownFirst = await prompt();
await page.evaluate(() => window.__renderAgain());
await page.waitForTimeout(2500);
check(await page.evaluate(() => window.__versionNoted) && await prompt() === shownFirst, 'other numbers: built again, the same question');
check(await submit.isEnabled() && await box.evaluate((field) => field.value) === 'x>5', 'other numbers: Submit stays on, with the answer');

// What the student had open stays open, with the work in it, and closes for a new problem.
const strokes = () => page.evaluate(() => Number(document.querySelector('[data-scratchpad-stroke-count]')?.dataset.scratchpadStrokeCount ?? -1));
const tool = (label) => page.locator('.mathmaster-work-bar-tool').filter({ hasText: label });
const PANELS = [
  ['the calculator', async () => { await tool(/alculator/).click(); }, async () => await tool(/alculator/).getAttribute('aria-expanded') === 'true'],
  ['the reference sheet', async () => { await tool('📐').click(); }, async () => await page.locator('[data-reference-sheet]').count() > 0],
  ['the hint they are reading', async () => { await page.getByRole('button', { name: /^Hint/ }).first().click(); await page.locator('[data-hint-panel] button:visible').filter({ hasText: 'Show a hint' }).click(); }, async () => await page.getByText('Divide both sides by the number beside x.').filter({ visible: true }).count() > 0],
  ['the scratchpad, with work not saved', async () => {
    await tool('Scratchpad').click();
    const paper = await page.locator('[data-scratchpad-stroke-count] canvas').boundingBox();
    await page.mouse.move(paper.x + 100, paper.y + 100);
    await page.mouse.down();
    await page.mouse.move(paper.x + 300, paper.y + 140, { steps: 5 });
    await page.mouse.up();
  }, async () => await strokes() === 1],
];
for (const [name, open, isOpen] of PANELS) {
  await visit();
  await open();
  await page.waitForTimeout(500);
  const opened = await isOpen();
  await page.evaluate(() => window.__renderAgain());
  await page.waitForTimeout(1500);
  check(opened && await page.evaluate(() => window.__versionNoted) && await isOpen(), `${name} stays open when the question is built again`, JSON.stringify([opened, await isOpen()]));
  await page.evaluate(() => window.__newProblem());
  await page.waitForTimeout(1500);
  check(!(await isOpen()), `${name} closes for a new problem`);
}

// What really is new clears the last try's message: a new problem with the very same words, and a teacher's edit.
for (const [name, change] of [['a new problem with the same words', '__newProblem'], ['a question the teacher has changed', '__teacherEdits']]) {
  await visit('?plain');
  await box.click();
  await page.keyboard.type('x>9', { delay: 40 });
  await page.waitForTimeout(500);
  await submit.click();
  await page.waitForTimeout(1000);
  const message = () => page.evaluate(() => /not quite|incorrect|try again|tries left/i.exec(document.querySelector('[data-question-feedback], [role="status"], [aria-live]')?.parentElement?.innerText || document.body.innerText)?.[0] || '');
  const shown = await message();
  await page.evaluate((what) => window[what](), change);
  await page.waitForTimeout(1200);
  check(shown !== '' && await message() === '', `${name}: the last try's message goes`, JSON.stringify([shown, await message()]));
}
await browser.close();
console.log(failures ? `${failures} finding(s)` : 'No findings');
process.exit(failures ? 1 : 0);
