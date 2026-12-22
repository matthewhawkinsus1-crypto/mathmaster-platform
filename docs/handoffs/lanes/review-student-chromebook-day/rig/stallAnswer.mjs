// The same check while the page stalls (a weak Chromebook busy drawing or loading): the
// student types at `key` ms a key and presses Enter, not waiting for the page to catch up.
//   node stallAnswer.mjs <student> <stall ms> <ms between keys> <gap before Enter ms>
import { device, tab, enter, at, boxes, field, said, log, browser, db } from './work.mjs';
const [id, stall, key, gap, how = 'enter'] = process.argv.slice(2); // how: enter | click (the Submit button)
const c = await device(); const p = await tab(c); await enter(p, id, at('classwork', 1));
const cdp = await c.newCDPSession(p); if (process.env.CPU) await cdp.send('Emulation.setCPUThrottlingRate', { rate: Number(process.env.CPU) });
const sleep = (ms) => new Promise((r) => setTimeout(r, Number(ms)));
const send = (k) => { const code = k === '/' ? 'Slash' : k === 'Enter' ? 'Enter' : `Digit${k}`; const vk = k === '/' ? 191 : k === 'Enter' ? 13 : k.charCodeAt(0); const t = k === 'Enter' ? '\r' : k;
  cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: vk, text: t }); cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk }); };
for (const answer of ['3/5', '3/8', '3/4']) {
  await field(p).click(); await p.keyboard.press('Control+a'); await p.keyboard.type('1/9', { delay: 120 }); await p.waitForTimeout(3000);
  await field(p).click(); await p.keyboard.press('Control+a'); await p.waitForTimeout(150);
  const box = await p.getByRole('button', { name: /^Submit/ }).last().boundingBox();
  p.evaluate((ms) => { setTimeout(() => { const end = performance.now() + ms; while (performance.now() < end); }, 0); }, Number(stall)); await sleep(60);
  for (const k of answer) { send(k); await sleep(key); } await sleep(gap);
  if (how === 'click') { for (const kind of ['mousePressed', 'mouseReleased']) cdp.send('Input.dispatchMouseEvent', { type: kind, x: box.x + box.width / 2, y: box.y + box.height / 2, button: 'left', clickCount: 1 }); } else send('Enter');
  await p.waitForTimeout(Number(stall) + 2500);
  const r = (await db.doc(`grades/${id}`).get()).data()?.gradesByAssignment?.['a-today']?.['1'];
  const graded = JSON.parse(r?.lastResponseKey || '[{}]')[0].value; const shown = (await boxes(p))[0];
  log(`cpu ${process.env.CPU || 1}x ${how} stall ${stall}ms key ${key}ms gap ${gap}ms: typed ${answer} shown ${shown} graded ${graded} tries ${r?.attemptCount} ${shown === graded ? 'ok' : '*** GRADED ANOTHER ANSWER'}`);
}
await browser.close(); process.exit(0);
