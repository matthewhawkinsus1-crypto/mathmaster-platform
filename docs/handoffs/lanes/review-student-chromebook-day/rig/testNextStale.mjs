// A secure Test has no Submit per question: what does Next save when the page has not caught up with the last keys?
//   node testNextStale.mjs <student> <tries per case, up to 24 in all> <case> [<case> ...]
//   case: earlier|first , stall ms , cpu slowdown , ms from the last key to Next    e.g. earlier,600,1,400
//   the stall begins just before the last key; 'whole' in place of 'earlier' begins it before the first
// The Test must be seeded and assigned first (journeys/i3.mjs or seedTest + assignTestCycleSessions).
// Types 77 (110 ms a key) over 1, or into an empty box, then clicks Next; reads what the server holds for that question
// just after, and again at the end, and what the box shows on going back.
import { device, tab, enter, log, browser, db } from './work.mjs';
const [id, triesArg, ...cases] = process.argv.slice(2); const tries = Number(triesArg);
const c = await device(); const p = await tab(c); await enter(p, id);
await p.goto(`${process.env.RIG_ORIGIN || 'http://127.0.0.1:5300'}/test-cycle/lane-test`);
for (let i = 0; i < 2; i += 1) { await p.getByRole('button', { name: /^(Start Test|Resume)/ }).first().click(); await p.waitForTimeout(3000); }
const session = (await db.collection('examSessions').where('studentId', '==', id).get()).docs[0].ref;
const sleep = (ms) => new Promise((r) => setTimeout(r, Number(ms)));
const at = async () => Number(((await p.locator('button:has-text("Question ")').first().innerText()).match(/Question (\d+)/) || [])[1]);
const held = async () => { const order = (await session.get()).data().navigation?.itemOrder || []; const docs = Object.fromEntries((await session.collection('items').get()).docs.map((d) => [d.id, d.data().draftResponse?.responsePayload?.responses?.answer ?? null])); return order.map((q) => docs[q]); };
const cdp = await c.newCDPSession(p); const plan = []; const out = {};
for (const one of cases) {
  const [mode, stall, cpu, gap] = one.split(',');
  for (let i = 0; i < tries; i += 1) {
    const n = await at(); const f = p.locator('math-field').first(); await f.click();
    if (mode !== 'first') { await p.keyboard.type('1', { delay: 50 }); await sleep(2500); await f.click(); await p.keyboard.press('Control+a'); }
    const next = p.getByRole('button', { name: /^Next/ }).first(); const b = await next.boundingBox(); if (!b || b.y + b.height > 768) { await next.scrollIntoViewIfNeeded(); await sleep(400); } let box = await next.boundingBox();
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: Number(cpu) }); await sleep(150);
    const sent = []; const key = () => { sent.push(cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: '7', code: 'Digit7', windowsVirtualKeyCode: 55, text: '7' })); sent.push(cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: '7', code: 'Digit7', windowsVirtualKeyCode: 55 })); };
    const block = async () => { if (!Number(stall)) return; sent.push(p.evaluate((ms) => { setTimeout(() => { const e = performance.now() + ms; while (performance.now() < e); }, 0); }, Number(stall))); await sleep(15); };
    if (mode === 'whole') await block();
    key(); await sleep(110);
    if (mode === 'first') { await sleep(900); box = await next.boundingBox(); } // the save line has appeared and moved Next
    if (mode !== 'whole') await block();
    key(); await sleep(gap);
    ['mousePressed', 'mouseReleased'].forEach((type) => sent.push(cdp.send('Input.dispatchMouseEvent', { type, x: box.x + box.width / 2, y: box.y + box.height / 2, button: 'left', clickCount: 1 })));
    await Promise.all(sent); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
    for (let k = 0; k < 60 && (await at()) === n; k += 1) await sleep(150);
    const moved = (await at()) !== n; await sleep(300); plan.push({ one, n, now: (await held())[n - 1], moved }); if (!moved) { await next.click(); await sleep(2500); }
  }
}
await sleep(4000); const end = await held();
for (let i = plan.length - 1; i >= 0; i -= 1) { const { n } = plan[i]; for (let k = 0; k < 30 && (await at()) !== n; k += 1) { await p.getByRole('button', { name: /Previous$/ }).first().click(); await sleep(700); } plan[i].box = await p.evaluate(() => document.querySelector('math-field')?.value ?? null); }
plan.forEach(({ one, n, now, moved, box }) => { const key = `at once ${now} | at the end ${end[n - 1]} | box on going back ${box}${moved ? '' : ' | did not move'}`; out[one] ||= {}; out[one][key] = (out[one][key] || 0) + 1; });
log(id, JSON.stringify(out, null, 1)); await browser.close(); process.exit(0);
