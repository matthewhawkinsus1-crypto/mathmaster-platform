// Finding 22's fix at the edges: 77 typed over 1 in an 800 ms stall, not yet reported, while something else ends or stops the Test.
//   node testLeaveStates.mjs            seeds its own school with a 90-second Test; five students at once, about 2 minutes. RIG_ORIGIN picks the build.
import { device, tab, signIn, home, log, browser, text, db } from './work.mjs'; import { ORIGIN } from './lib.mjs'; import { seed } from './seed.mjs'; import { seedTest } from './extras.mjs'; import { teacherToken, callAs } from './teacher.mjs';
import { createRequire } from 'node:module';
const secureExam = createRequire(new URL('../../../../../functions/package.json', import.meta.url))('./lib/secureExam.js');
const pause = (ms) => new Promise((r) => { setTimeout(r, Math.max(0, ms)); });
await seed('questions=real'); await seedTest({ students: ['910001', '910003', '910004', '910006', '910007'], timeLimitSeconds: 90 });
const teacher = callAs(await teacherToken()); await teacher('assignTestCycleSessions', { assignmentId: 'lane-test', classId: 'c-alg2-p3' });
const run = async (name, id) => {
  const c = await device(); const p = await tab(c); await signIn(p, { id, first: false }); await home(p); await p.goto(`${ORIGIN}/test-cycle/lane-test`);
  for (let i = 0; i < 2; i += 1) { await p.getByRole('button', { name: /^(Start Test|Resume)/ }).first().click(); await p.waitForTimeout(3000); }
  const ref = (await db.collection('examSessions').where('studentId', '==', id).get()).docs[0].ref; const end = Number(secureExam.publicSession((await ref.get()).data()).expiresAt);
  const held = async () => (await ref.collection('items').get()).docs.map((d) => d.data().draftResponse?.responsePayload?.responses?.answer).filter(Boolean).join(',') || 'nothing';
  const f = p.locator('math-field').first(); await f.click(); await p.keyboard.type('1'); await p.waitForTimeout(2500); await f.click(); await p.keyboard.press('Control+a');
  const next = p.getByRole('button', { name: /^Next/ }).first(); await next.scrollIntoViewIfNeeded(); await p.waitForTimeout(500); const b = await next.boundingBox(); const cdp = await c.newCDPSession(p); const sent = [];
  const proctor = (action) => teacher('proctorExamAction', { examSessionId: ref.id, action });
  if (name === 'paused by the teacher') await proctor('lock'); if (name === 'submitted by the teacher') await proctor('forceSubmit'); if (name === 'offline') await c.setOffline(true);
  if (name.startsWith('time runs out')) await pause(end - Date.now() - 500);
  const t0 = Date.now(); sent.push(p.evaluate(() => { setTimeout(() => { const e = performance.now() + 800; while (performance.now() < e); }, 0); })); await pause(15);
  for (let i = 0; i < 2; i += 1) { ['keyDown', 'keyUp'].forEach((type) => sent.push(cdp.send('Input.dispatchKeyEvent', { type, key: '7', code: 'Digit7', windowsVirtualKeyCode: 55, ...(type === 'keyDown' ? { text: '7' } : {}) }))); await pause(90); }
  if (!name.endsWith('no Next')) ['mousePressed', 'mouseReleased'].forEach((type) => sent.push(cdp.send('Input.dispatchMouseEvent', { type, x: b.x + b.width / 2, y: b.y + b.height / 2, button: 'left', clickCount: 1 })));
  await Promise.all(sent);
  const said = { 'paused by the teacher': /paused|locked/i, 'submitted by the teacher': /turned in your test/i, offline: /You're offline/, }[name] || /Time is up/; let shown = null;
  for (let i = 0; i < 300 && shown === null; i += 1) { if (said.test(await text(p))) shown = Date.now() - t0; else await p.waitForTimeout(50); }
  await p.waitForTimeout(3000); const first = await held(); let after = '';
  if (name === 'offline') { await c.setOffline(false); await p.waitForTimeout(3500); after = `| back online: holds ${await held()}`; }
  if (name === 'paused by the teacher') { await proctor('unlock'); await p.waitForTimeout(9000); after = `| resumed: holds ${await held()}, box ${await p.evaluate(() => document.querySelector('math-field')?.value ?? null)}`; }
  if (shown === null) log(name, 'reads', (await text(p)).slice(0, 260)); log(name, `| said so after ${shown} ms | the server holds ${first} ${after} | ${(await ref.get()).data().status}`); await c.close();
};
const CASES = ['paused by the teacher', 'submitted by the teacher', 'offline', 'time runs out, Next', 'time runs out, no Next'];
await Promise.all(CASES.map((k, i) => run(k, ['910001', '910003', '910004', '910006', '910007'][i]).catch((e) => log('driver error', k, String(e).slice(0, 200)))));
await browser.close(); process.exit(0);
