/*
 * THE SOLVER AS A SUPPORT, INSIDE THE NEW STUDENT VIEW (draft, tests only; needs slice 5).
 *
 * The real app, signed in as a synthetic student, `?studentView=new`. The fixture has no question the resolver
 * admits, so this seeds one through the harness's store before the lesson opens: a typed A.5A question, and
 * `toolPolicy.solverSupport`. Nothing of the fixture is edited.
 *
 *   node tests/browser/solverSupportNewStudentView.mjs [--shots=<dir>]
 *
 * Held, on a phone (390x844) and a laptop (1366x768), and on the phone for the student with every accommodation:
 *   - the new view's frame is drawn, and the button is under the answer box in Classwork and in Practice;
 *   - Start, the board and a move work; Close and Submit can be reached: nothing lies over them, the phone's
 *     places bar included; the page does not scroll sideways;
 *   - the move spends no try, and the answer can still be submitted;
 *   - no button with the assignment's setting off, with the district off, or on the DOL.
 * It does not show the attempt recorded as supported: the harness's server passes no district switch to the
 * builder. tests/integration/solverSupportRecord.test.mjs holds that on the real function.
 */
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { balancedMove, cancelTerm } from './stepAlgebraDriver.mjs';
import { newSchoolContext } from './teacherWorkflow/schoolClock.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const PORT = 5292;
const ORIGIN = `http://127.0.0.1:${PORT}`;
const SHOTS = process.argv.find((entry) => entry.startsWith('--shots='))?.slice(8) || null;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });

const server = spawn('npx', ['vite', '--config', 'tests/browser/solverSupportNewStudentView.vite.config.mjs', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'], { cwd: repo, stdio: 'ignore', detached: true });
process.on('exit', () => { try { process.kill(-server.pid, 'SIGKILL'); } catch { /* gone */ } });
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => process.exit(1));
let up = false;
for (let attempt = 0; attempt < 240 && !up; attempt += 1) {
  try { up = (await fetch(`${ORIGIN}/tests/browser/teacherWorkflow/index.html`)).ok; } catch { /* not up yet */ }
  if (!up) await new Promise((resolve) => { setTimeout(resolve, 500); });
}
assert.ok(up, `the harness did not start on ${ORIGIN}`);

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || (process.env.PLAYWRIGHT_MODULE ? undefined : '/opt/pw-browsers/chromium') });

const LESSON = 'assignments/a-today';
const DEVICES = {
  phone: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
  laptop: { viewport: { width: 1366, height: 768 } },
};

/** Opens today's lesson on a section whose every question is the seeded one. */
const open = async ({ device, student = '910003', section = 'classwork', setting = true, district = 'on' }) => {
  const context = await newSchoolContext(browser, { ...DEVICES[device], reducedMotion: 'reduce', deviceScaleFactor: SHOTS ? 2 : 1 });
  await context.route('**/*', (route) => (/^(data|blob):|^(https?|wss?):\/\/(localhost|127\.0\.0\.1)[:/]/.test(route.request().url()) ? route.continue() : route.abort()));
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?reset=1&as=student&studentId=${student}&questions=real&studentView=new&district=${district}`, { timeout: 180000 });
  await page.getByText('Log Out').first().waitFor({ state: 'attached', timeout: 180000 });
  const seeded = await page.evaluate(({ lesson, role, on, id }) => {
    const store = window.__mmHarnessStore;
    const stored = store.get(lesson);
    // Only the section under test is left, so the lesson opens on it.
    const sections = stored.sections.filter((entry) => entry.role === role).map((entry) => ({
      ...entry,
      questions: entry.questions.map(({ questionId, activityRole }) => ({
        questionId, activityRole, type: 'multiAnswer', standard: 'A.5A',
        prompt: 'What value of w makes the equation 3(w + 3) = 2(w − 8) true?',
        answerFields: [{ id: 'w', label: 'w', answer: '-25', inputProfile: 'number', answerFormat: 'number' }],
      })),
    }));
    // The DOL opens only near the end of class: with no class window it is open now.
    store.update(lesson, { sections, dol: { enabled: false }, toolPolicy: { ...stored.toolPolicy, ...(on ? { solverSupport: true } : {}) } });
    // Nobody has worked it: a finished question never shows the button, so it would prove nothing.
    const grades = `grades/${id}`;
    const record = store.get(grades);
    if (record) {
      const { [lesson.split('/')[1]]: _worked, ...rest } = record.gradesByAssignment || {};
      store.set(grades, { ...record, gradesByAssignment: rest });
    }
    return sections.length;
  }, { lesson: LESSON, role: section, on: setting, id: student });
  assert.equal(seeded, 1, `the lesson has one ${section} section`);
  await page.waitForTimeout(800);
  // Home offers no Start for a lesson that is only a DOL: it is opened by its own address.
  if (section === 'dol') await page.goto(`${ORIGIN}/assignments/a-today/dol/1?as=student&studentId=${student}&questions=real&studentView=new&district=${district}`, { timeout: 180000 });
  else await page.getByRole('button', { name: /^(Continue|Resume Question|Start)/ }).first().click();
  await page.locator('.mathmaster-question-stage').first().waitFor({ timeout: 60000 });
  await page.locator('math-field').first().waitFor({ timeout: 60000 });
  await page.waitForTimeout(1500);
  assert.equal(await page.evaluate(() => document.documentElement.dataset.studentView), 'new', 'the new view is drawn');
  return { page, errors, close: () => context.close() };
};

/** Scrolled to, is the element's middle its own (nothing over it) and on the screen? */
const reachable = async (page, locator) => {
  await locator.evaluate((element) => element.scrollIntoView({ block: 'center' }));
  await page.waitForTimeout(500); // a picture or a hit test straight after a scripted scroll is too early
  return locator.evaluate((element) => {
    const box = element.getBoundingClientRect();
    const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
    return Boolean(hit && (element === hit || element.contains(hit)));
  });
};
const button = (page) => page.locator('[data-solver-support-button]');

for (const [device, student, section] of [['phone', '910003', 'classwork'], ['phone', '910003', 'practice'], ['laptop', '910003', 'classwork'], ['laptop', '910003', 'practice'], ['phone', '910005', 'classwork']]) {
  const at = `${device} ${student} ${section}`;
  const { page, errors, close } = await open({ device, student, section });
  const shot = (name) => (SHOTS ? page.screenshot({ path: path.join(SHOTS, `${at.replaceAll(' ', '-')}-${name}.png`) }) : null);
  assert.equal(await button(page).count(), 1, `${at}: the button`);
  assert.ok(await reachable(page, button(page)), `${at}: the button can be reached`);
  await shot('1-button');
  await button(page).click();
  await page.locator('[data-solver-support-equation]').fill('3w + 9 = 2w - 16');
  const start = page.locator('[data-solver-support-start]');
  assert.ok(await reachable(page, start), `${at}: Start can be reached`);
  await shot('2-panel');
  await start.click();
  const board = page.locator('[data-solver-support-board]');
  await board.locator('.algebra-expression-anchor').first().waitFor({ timeout: 15000 });
  await page.waitForTimeout(500);
  await balancedMove(page, board, 'Subtract', '2w');
  await cancelTerm(page, board, '- 2 w');
  await page.waitForTimeout(600);
  await shot('3-after-a-move');
  assert.ok(await reachable(page, board.getByRole('button', { name: 'Close the solver' })), `${at}: Close can be reached`);
  const submit = page.locator('.mathmaster-bar-submit').first();
  assert.match(await submit.innerText(), /1 of 3/, `${at}: the move spent no try`);
  await page.locator('math-field').first().evaluate((field) => { field.setValue('-25'); field.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.waitForTimeout(400);
  assert.ok(await reachable(page, submit), `${at}: Submit can be reached`);
  assert.ok(await submit.isEnabled(), `${at}: the answer can be submitted`);
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth), false, `${at}: no sideways scroll`);
  assert.deepEqual(errors, [], `${at}: no page error`);
  await close();
  console.log(`✓ ${at}`);
}

for (const [name, options] of [['the setting off', { setting: false }], ['the district off', { district: 'off' }], ['the DOL', { section: 'dol' }]]) {
  const { page, close } = await open({ device: 'phone', ...options });
  await page.waitForTimeout(1500);
  if (options.section === 'dol') assert.match(await page.locator('body').innerText(), /\bDOL\b|exit ticket/i, `${name}: the DOL question is open`);
  if (SHOTS) await page.screenshot({ path: path.join(SHOTS, `none-${name.replaceAll(' ', '-')}.png`) });
  assert.match(await page.locator('.mathmaster-bar-submit').first().innerText(), /1 of \d|only try/, `${name}: the question is open and unanswered`);
  assert.equal(await button(page).count(), 0, `${name}: no button`);
  await close();
  console.log(`✓ no button: ${name}`);
}
await browser.close();
process.exit(0);
