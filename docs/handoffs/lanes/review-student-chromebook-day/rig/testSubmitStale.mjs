// The last answer of a secure Test, typed over an earlier one in an 800 ms stall, then "Review and submit", then "Submit test".
//   node testSubmitStale.mjs <student>    (seeded and assigned first, as testNextStale.mjs)
import { device, tab, enter, log, browser, db, text } from './work.mjs';
const id = process.argv[2]; const c = await device(); const p = await tab(c); await enter(p, id);
await p.goto(`${process.env.RIG_ORIGIN || 'http://127.0.0.1:5300'}/test-cycle/lane-test`); for (let i = 0; i < 2; i += 1) { await p.getByRole('button', { name: /^(Start Test|Resume)/ }).first().click(); await p.waitForTimeout(3000); }
const session = (await db.collection('examSessions').where('studentId', '==', id).get()).docs[0].ref; const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const f = p.locator('math-field').first(); await f.click(); await p.keyboard.type('1'); await sleep(2500); await f.click(); await p.keyboard.press('Control+a');
const go = p.getByRole('button', { name: 'Review and submit' }); await go.scrollIntoViewIfNeeded(); await sleep(400); const box = await go.boundingBox(); const cdp = await c.newCDPSession(p); const sent = [];
sent.push(p.evaluate(() => { setTimeout(() => { const e = performance.now() + 800; while (performance.now() < e); }, 0); })); await sleep(15);
for (let i = 0; i < 2; i += 1) { ['keyDown', 'keyUp'].forEach((type) => sent.push(cdp.send('Input.dispatchKeyEvent', { type, key: '7', code: 'Digit7', windowsVirtualKeyCode: 55, ...(type === 'keyDown' ? { text: '7' } : {}) }))); await sleep(110); } await sleep(250);
['mousePressed', 'mouseReleased'].forEach((type) => sent.push(cdp.send('Input.dispatchMouseEvent', { type, x: box.x + box.width / 2, y: box.y + box.height / 2, button: 'left', clickCount: 1 }))); await Promise.all(sent); await sleep(2500);
log('review:', (await text(p)).slice(100, 330)); await p.getByRole('button', { name: 'Submit test' }).click(); await sleep(4000); const s = (await session.get()).data();
log(id, 'typed 77 over 1; status', s.status, '; answers graded:', JSON.stringify(Object.values(s.responses || {}).map((r) => r.responsePayload?.responses?.answer).filter(Boolean))); await browser.close(); process.exit(0);
