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

for (const how of ['Enter', 'the Submit button']) await submitDuringStall(how);
await submitDuringStall('Enter', { earlier: null });
await browser.close();
process.exit(failures.length ? 1 : 0);
