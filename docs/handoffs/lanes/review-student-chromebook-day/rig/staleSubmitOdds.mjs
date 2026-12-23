// How likely is finding 1? Many tries on a PRODUCTION build of the teacher-workflow harness (no emulator).
//   node staleSubmitOdds.mjs <origin> <tries> <cpu slowdown> <draft|second|first> <enter|click> <stall ms> <gap ms>
// Types 3/4 at 110 ms a key and submits `gap` ms after the last key; keys are not awaited, so they queue like a
// real keyboard's. `draft`: the box holds an earlier 1/9. `second`: 1/9 was submitted and missed. `first`: empty box.
// `stall` blocks the page's main thread starting just before the LAST key (0: none).
import { chromium } from './lib.mjs';
import { guard } from './block.mjs';
const [origin, tries, cpu, mode, how, stall, gap] = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--no-sandbox'] });
const sleep = (ms) => new Promise((r) => setTimeout(r, Number(ms)));
const context = await browser.newContext({ serviceWorkers: 'block', viewport: { width: 1366, height: 768 }, timezoneId: 'America/Chicago' }); await guard(context);
const page = await context.newPage();
const cdp = await page.context().newCDPSession(page);
const url = `${origin}/tests/browser/teacherWorkflow/index.html?as=student&studentId=910004&questions=real&server=1&p3StartMin=30&reset=1`;
const count = {};
const rec = () => page.evaluate(() => { const r = window.__mmHarnessStore.get('grades/910004')?.gradesByAssignment?.['a-today']?.['1']; return r?.lastResponseKey ? { v: JSON.parse(r.lastResponseKey)[0].value, n: r.attemptCount } : null; });
for (let i = 0; i < Number(tries); i += 1) {
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  if (i) await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
  await page.goto(url); await page.getByRole('button', { name: /^(Start|Continue)/ }).first().click();
  const field = page.locator('.mathmaster-question-stage math-field').first(); await field.waitFor(); await field.click();
  if (mode !== 'first') { await page.keyboard.type('1/9', { delay: 60 }); await sleep(500); }
  if (mode === 'second') { await page.keyboard.press('Enter'); for (let k = 0; k < 40 && !(await rec()); k += 1) await sleep(100); await sleep(500); await field.click(); }
  if (mode !== 'first') await page.keyboard.press('Control+a');
  const box = await page.getByRole('button', { name: /^Submit/ }).last().boundingBox();
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: Number(cpu) }); await sleep(200);
  const sent = []; const key = (name, code, vk, text) => { sent.push(cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: name, code, windowsVirtualKeyCode: vk, text })); sent.push(cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: name, code, windowsVirtualKeyCode: vk })); };
  key('3', 'Digit3', 51, '3'); await sleep(110); key('/', 'Slash', 191, '/'); await sleep(110);
  if (Number(stall)) { sent.push(page.evaluate((ms) => { setTimeout(() => { const end = performance.now() + ms; while (performance.now() < end); }, 0); }, Number(stall))); await sleep(15); }
  key('4', 'Digit4', 52, '4'); await sleep(gap);
  if (how === 'enter') key('Enter', 'Enter', 13, '\r'); else ['mousePressed', 'mouseReleased'].forEach((type) => sent.push(cdp.send('Input.dispatchMouseEvent', { type, x: box.x + box.width / 2, y: box.y + box.height / 2, button: 'left', clickCount: 1 })));
  await Promise.all(sent); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 }); await sleep(900);
  const r = await rec(); const need = mode === 'second' ? 2 : 1;
  const got = !r || r.n < need ? 'not submitted' : r.v === '\\frac34' ? 'right' : `WRONG ${r.v}`;
  count[got] = (count[got] || 0) + 1;
}
console.log(`cpu ${cpu}x ${mode} ${how} stall ${stall} gap ${gap}: ${JSON.stringify(count)}`);
await browser.close(); process.exit(0);
