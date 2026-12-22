// SUBMIT GRADES THE ANSWER ON SCREEN, EVEN WHEN THE PAGE HAS STALLED.
//
//   npx vite --config tests/browser/teacherWorkflow/vite.config.mjs &
//   node tests/browser/teacherWorkflow/submitWhatIsShown.mjs
//
//   (TEACHER_HARNESS_ORIGIN, PLAYWRIGHT_MODULE, CHROMIUM_PATH as in the other journeys.)
//
// THE STALL IT INJECTS: the page's own main thread is blocked for 1200 ms by a
// busy loop (page.evaluate, a timer), as a slow Chromebook's is while it draws
// or loads. It begins before the first key; for a first answer, before the last
// (the engine had seen "3/", an empty denominator, and took it for complete).
// Nothing in the product is touched and nothing else is slowed. The student
// types 3/4 at 120 ms a key and submits 200 ms after the last key. Keys are
// sent without waiting for the page, so they queue as a real keyboard's do.
// Three times, each in a fresh school:
//
//   over an earlier complete answer (1/9), with Enter
//   over an earlier complete answer (1/9), with the Submit button
//   as a first answer, in an empty box, with Enter
//
// Then three questions of other kinds, each changed over an earlier complete
// answer in a stall that begins before the first key:
//
//   a question in two parts, its second part changed in Review all parts
//   a composed question (three steps), its second step changed: its steps
//     report through one more effect than a box does, so it needs the engine
//     to wait until the answer has held still, not only for the keys
//   an exit ticket, one try: Enter twice, 700 ms of stall
//
// What the server records must be what the box shows. (For a first answer the
// Submit button is still disabled, so a click in the stall sends nothing: the
// student presses it again. That is not checked here.) Exit code 1 if not.
import { newSchoolContext } from './schoolClock.mjs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || '/opt/node22/lib/node_modules/playwright/index.mjs');
const ORIGIN = process.env.TEACHER_HARNESS_ORIGIN || 'http://127.0.0.1:5188';
const STUDENT = '910004';
const STALL_MS = 1200;
const browser = await chromium.launch({ args: ['--no-sandbox'], ...(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}) });
const sleep = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });
const failures = [];

const submitDuringStall = async (how, { earlier = '1/9' } = {}) => {
  const context = await newSchoolContext(browser, { viewport: { width: 1366, height: 768 } });
  const page = await context.newPage();
  await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?${new URLSearchParams({ as: 'student', studentId: STUDENT, questions: 'real', server: '1', p3StartMin: '30', reset: '1' })}`, { timeout: 180000 });
  await page.getByRole('button', { name: /^(Start|Continue)/ }).first().click({ timeout: 180000 });
  const field = page.locator('.mathmaster-question-stage math-field').first();
  await field.waitFor({ timeout: 60000 });
  const prompt = await page.locator('.mathmaster-question-stage').innerText();
  if (!/in lowest terms/.test(prompt)) throw new Error(`Not the fraction question: ${prompt.slice(0, 120)}`);
  await field.click();
  if (earlier) {
    await page.keyboard.type(earlier, { delay: 120 });
    await sleep(2000);
    await field.click();
    await page.keyboard.press('Control+a');
  }
  const box = await page.getByRole('button', { name: /^Submit/ }).last().boundingBox();
  const cdp = await context.newCDPSession(page);
  const sent = [];
  const key = (name, code, vk, text) => ['keyDown', 'keyUp'].forEach((type) => sent.push(cdp.send('Input.dispatchKeyEvent', { type, key: name, code, windowsVirtualKeyCode: vk, ...(type === 'keyDown' ? { text } : {}) })));
  const stall = async () => {
    await page.evaluate((ms) => { setTimeout(() => { const end = performance.now() + ms; while (performance.now() < end); }, 30); }, STALL_MS);
    await sleep(90);
  };
  if (earlier) await stall();
  key('3', 'Digit3', 51, '3'); await sleep(120);
  key('/', 'Slash', 191, '/'); await sleep(120);
  if (!earlier) await stall();
  key('4', 'Digit4', 52, '4'); await sleep(200);
  if (how === 'Enter') key('Enter', 'Enter', 13, '\r');
  else ['mousePressed', 'mouseReleased'].forEach((type) => sent.push(cdp.send('Input.dispatchMouseEvent', { type, x: box.x + box.width / 2, y: box.y + box.height / 2, button: 'left', clickCount: 1 })));
  await Promise.all(sent);
  const recorded = () => page.evaluate((id) => {
    const record = window.__mmHarnessStore.get(`grades/${id}`)?.gradesByAssignment?.['a-today']?.['1'];
    return record?.lastResponseKey ? JSON.parse(record.lastResponseKey)[0].value : null;
  }, STUDENT);
  let graded = null;
  for (let tries = 0; tries < 60 && !graded; tries += 1) { await sleep(250); graded = await recorded(); }
  const shown = await page.evaluate(() => document.querySelector('.mathmaster-question-stage math-field')?.value ?? null);
  const ok = graded === '\\frac34' && (shown === null || shown === graded);
  const label = `${how}, ${earlier ? `over ${earlier}` : 'a first answer'}`;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}: the box shows ${shown}, the server graded ${graded}`);
  if (!ok) failures.push(label);
  await context.close();
};

/*
 * The other kinds. `question` replaces the lesson's second Classwork question;
 * `fill` answers it whole, with `earlier` in the box that is then changed.
 */
const KEYS = { '[': ['BracketLeft', 219], ']': ['BracketRight', 221], ',': ['Comma', 188] };
const changeDuringStall = async ({ label, path = 'classwork/2', params = {}, question = null, fill, earlier, later, enters = 0, stallMs = STALL_MS, record: index = '2' }) => {
  const context = await newSchoolContext(browser, { viewport: { width: 1366, height: 768 } });
  const page = await context.newPage();
  const search = { as: 'student', studentId: STUDENT, questions: 'real', server: '1', p3StartMin: '30', ...params };
  await page.goto(`${ORIGIN}/tests/browser/teacherWorkflow/index.html?${new URLSearchParams({ ...search, reset: '1' })}`, { timeout: 180000 });
  await page.getByText('Log Out').first().waitFor({ timeout: 180000 });
  if (question) {
    await page.evaluate((spec) => {
      const lesson = structuredClone(window.__mmHarnessStore.get('assignments/a-today'));
      const questions = lesson.sections.find((section) => section.role === 'classwork').questions;
      questions[1] = { ...spec, questionId: questions[1].questionId, activityRole: 'classwork' };
      window.__mmHarnessStore.set('assignments/a-today', lesson);
    }, question);
  }
  await page.goto(`${ORIGIN}/assignments/a-today/${path}?${new URLSearchParams(search)}`, { timeout: 180000 });
  const fields = page.locator('.mathmaster-question-stage math-field');
  await fields.first().waitFor({ timeout: 60000 });
  await sleep(800);
  const field = await fill({ page, fields });
  await sleep(1500);
  await field.click();
  await page.keyboard.press('Control+a');
  const submit = page.getByRole('button', { name: /^Submit/ }).last();
  if (!await submit.isEnabled()) throw new Error(`${label}: the whole answer is not in yet`);
  // Where the button is once the page has stopped moving under it (the click is sent to a place, not to the button).
  let box = await submit.boundingBox();
  for (let still = 0, tries = 0; still < 3 && tries < 40; tries += 1) {
    await sleep(100);
    const now = await submit.boundingBox();
    still = JSON.stringify(now) === JSON.stringify(box) ? still + 1 : 0;
    box = now;
  }
  await field.evaluate((element) => { window.__mmChanged = element; });
  const cdp = await context.newCDPSession(page);
  const sent = [];
  const key = (name, code, vk, text) => ['keyDown', 'keyUp'].forEach((type) => sent.push(cdp.send('Input.dispatchKeyEvent', { type, key: name, code, windowsVirtualKeyCode: vk, ...(type === 'keyDown' ? { text } : {}) })));
  await page.evaluate((ms) => { setTimeout(() => { const end = performance.now() + ms; while (performance.now() < end); }, 30); }, stallMs);
  await sleep(90);
  for (const character of later) {
    const [code, vk] = KEYS[character] || [`Digit${character}`, character.charCodeAt(0)];
    key(character, code, vk, character);
    await sleep(later.length > 1 ? 90 : 120);
  }
  await sleep(100);
  for (let press = 0; press < enters; press += 1) { key('Enter', 'Enter', 13, '\r'); await sleep(120); }
  if (!enters) ['mousePressed', 'mouseReleased'].forEach((type) => sent.push(cdp.send('Input.dispatchMouseEvent', { type, x: box.x + box.width / 2, y: box.y + box.height / 2, button: 'left', clickCount: 1 })));
  await Promise.all(sent);
  const recorded = () => page.evaluate(({ id, at }) => window.__mmHarnessStore.get(`grades/${id}`)?.gradesByAssignment?.['a-today']?.[at]?.lastResponseKey || null, { id: STUDENT, at: index });
  let graded = null;
  for (let tries = 0; tries < 60 && !graded; tries += 1) { await sleep(250); graded = await recorded(); }
  const shown = await page.evaluate(() => window.__mmChanged?.value ?? null);
  const ok = plain(graded).includes(later) && !plain(graded).includes(earlier) && (shown === null || plain(shown) === later);
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${label}, over ${earlier}: the box shows ${plain(shown)}, the server graded ${plain(graded)}`);
  if (!ok) failures.push(label);
  await context.close();
};
// The answer as typed: MathLive spells [0,7] \\left\\lbrack0,7\\right\\rbrack.
const plain = (value) => String(value || '').replace(/\\+(?:left|right)/g, '').replace(/\\+lbrack/g, '[').replace(/\\+rbrack/g, ']');
const type = async (page, field, text) => { await field.click(); await page.keyboard.type(text, { delay: 60 }); };

for (const how of ['Enter', 'the Submit button']) await submitDuringStall(how);
await submitDuringStall('Enter', { earlier: null });
await changeDuringStall({
  label: 'a question in two parts, the Submit button',
  earlier: '88',
  later: '4',
  // Slope, Next part, y-intercept, Review all parts; then Change on the second.
  fill: async ({ page, fields }) => {
    await type(page, fields.first(), '7');
    await page.keyboard.press('Enter');
    await page.getByText('Part 2 of 2').first().waitFor();
    await type(page, fields.first(), '88');
    await page.keyboard.press('Enter');
    await page.locator('.mathmaster-question-stage').getByRole('button', { name: /^Change/ }).nth(1).click();
    return fields.first();
  },
});
await changeDuringStall({
  label: 'a composed question, the Submit button',
  earlier: '[0,6]',
  later: '[0,7]',
  question: {
    type: 'graphAnalysis',
    recipe: { name: 'functionCharacteristics', ask: ['domain', 'range', 'behavior'] },
    prompt: 'Analyze the restricted linear graph.',
    graph: { xMin: -5, xMax: 7, yMin: -1, yMax: 8, xStep: 1, yStep: 1 },
    functionSpec: { type: 'linear', m: -1, b: 5, domain: { min: -2, max: 5, minClosed: true, maxClosed: true } },
    functionFamily: 'Linear',
    correctDomain: '-2 <= x <= 5',
    correctRange: '0 <= y <= 7',
    behavior: 'Decreasing everywhere',
  },
  fill: async ({ page, fields }) => {
    await type(page, fields.nth(0), '[-2,5]');
    await type(page, fields.nth(1), '[0,6]');
    await page.locator('.mathmaster-question-stage').getByRole('button', { name: 'Decreasing everywhere', exact: true }).first().click();
    return fields.nth(1);
  },
});
await changeDuringStall({
  label: 'an exit ticket, Enter twice',
  path: 'dol/1',
  params: { p3EndMin: '14' },
  record: '5',
  earlier: '4',
  later: '5',
  enters: 2,
  stallMs: 700,
  fill: async ({ page, fields }) => { await type(page, fields.first(), '4'); return fields.first(); },
});
await browser.close();
process.exit(failures.length ? 1 : 0);
