// Finding 19: a timed Test whose time runs out. What was typed, when, on what connection, and what the server graded.
//   node timeUpLoss.mjs seed            its own school: a 60-second Test, 3 questions, every student of the class
//   node timeUpLoss.mjs a|b|c|d         one round of six students at once, two to three minutes (seed again before each round)
// A case is [name, seconds before the end it is typed, connection when typed, seconds after the end the connection returns (minus = before)].
import { device, tab, signIn, home, log, browser, text, db } from './work.mjs';
import { ORIGIN } from './lib.mjs';
import { createRequire } from 'node:module';
const secureExam = createRequire(new URL('../../../../../functions/package.json', import.meta.url))('./lib/secureExam.js');
const ROUNDS = {
  a: [['online', 10, 'on'], ['online', 4, 'on'], ['online', 2, 'on'], ['online', 1, 'on'], ['offline, back before the end', 25, 'off', -10], ['offline, back 5 s after', 25, 'off', 5]],
  b: [['offline, back 5 s after', 25, 'off', 5], ['offline, back 30 s after', 25, 'off', 30], ['offline, tab closed, opened again', 25, 'closed', 5], ['slow line, the save takes 4 s to leave', 6, 'slow'], ['slow line, the save takes 4 s to leave', 3, 'slow'], ['online', 1, 'on']],
};
// The same case three times: offline while typing, back online 10 seconds before the end.
ROUNDS.f = [1, 2, 3].map((n) => [`offline, back 10 s before the end (${n})`, 25, 'off', -10]);
// The Wi-Fi stays connected and the internet behind it drops: requests fail, and the browser says nothing about it.
ROUNDS.g = [1, 2, 3].map((n) => [`internet gone, Wi-Fi still on, back 10 s before the end (${n})`, 25, 'dead', -10]);
// The same, but a request gets no answer at all: it hangs, and stays hanging when the line is back.
ROUNDS.h = [1, 2, 3].map((n) => [`requests hang, back 10 s before the end (${n})`, 25, 'hang', -10]);
// The line is back only 6 seconds before the end: just one more try fits.
ROUNDS.i = [1, 2, 3].map((n) => [`internet gone, Wi-Fi still on, back 6 s before the end (${n})`, 25, 'dead', -6]);
ROUNDS.e1 = [['offline, tab closed, the server finished the Test first', 25, 'gone'], ['Next pressed as time ends', 0.3, 'next']];
ROUNDS.a1 = ROUNDS.a.slice(0, 3); ROUNDS.a2 = ROUNDS.a.slice(3); ROUNDS.b1 = ROUNDS.b.slice(0, 3); ROUNDS.b2 = ROUNDS.b.slice(3);
ROUNDS.e = [['offline, tab closed, the server finished the Test first', 25, 'gone'], ['Next pressed as time ends', 0.3, 'next'], ['offline, back 30 s after', 25, 'off', 30]];
ROUNDS.c = ROUNDS.a; ROUNDS.d = ROUNDS.b;
if (process.argv[2] === 'seed') {
  const { seed } = await import('./seed.mjs'); const { seedTest } = await import('./extras.mjs'); const { teacherToken, callAs } = await import('./teacher.mjs');
  await seed('questions=real'); const students = (await db.collection('grades').get()).docs.map((d) => d.id).filter((id) => /^\d{6}$/.test(id) && id !== '910008');
  await seedTest({ students, timeLimitSeconds: 60 });
  const ref = db.doc('assignments/lane-test'); const a = (await ref.get()).data(); await ref.update({ testBlueprint: { ...a.testBlueprint, targets: a.testBlueprint.targets.slice(0, 1).map((x) => ({ ...x, questionCount: 3 })) } });
  const call = callAs(await teacherToken()); log(JSON.stringify(await call('assignTestCycleSessions', { assignmentId: 'lane-test', classId: 'c-alg2-p3' })).slice(0, 200)); log((await db.collection('examSessions').get()).docs.map((d) => `${d.data().studentId}:${d.data().timeLimitSeconds ?? ''}`).join(' ')); process.exit(0);
}
const pause = (ms) => new Promise((r) => { setTimeout(r, Math.max(0, ms)); });
const sessionOf = async (id) => (await db.collection('examSessions').where('studentId', '==', id).get()).docs[0];
const free = (await db.collection('examSessions').get()).docs.filter((d) => d.data().status === 'not_started' && d.data().studentId !== '910008').map((d) => d.data().studentId).sort();
const run = async ([name, before, how, back], id) => {
  const c = await device(); let p = await tab(c); await signIn(p, { id, first: false }); await home(p);
  const open = async () => { await p.goto(`${ORIGIN}/test-cycle/lane-test`); for (let i = 0; i < 40 && !await p.locator('main math-field, [data-secure-finished]').count(); i += 1) { const b = p.getByRole('button', { name: /^(Start Test|Continue|Resume)/ }).first(); if (await b.count()) await b.click({ timeout: 2000 }).catch(() => {}); await p.waitForTimeout(700); } };
  await open(); const doc = await sessionOf(id); const end = Number(secureExam.publicSession((await doc.ref.get()).data()).expiresAt); if (!Number.isFinite(end)) throw new Error('not started'); const left = () => (end - Date.now()) / 1000;
  await p.locator('math-field').first().click({ timeout: 20000 });
  // When each save left, when its reply came, and what it was, in seconds before (+) or after (-) the end.
  const saves = []; p.on('request', (q) => { if (/saveSecureExamDraft/.test(q.url()) && q.method() === 'POST') { const row = [`sent ${left().toFixed(1)}`]; saves.push(row); q.response().then((r) => row.push(r ? `${r.status()} at ${left().toFixed(1)}` : `failed at ${left().toFixed(1)}`)).catch(() => row.push('failed')); } });
  // The save itself is held for 4 s on its way out; a slow reply alone would not make it late.
  if (how === 'slow') await p.route(/saveSecureExamDraft/, async (route) => { await pause(4000); await route.continue(); });
  let dead = how === 'dead' || how === 'hang'; if (dead) await p.route(/127\.0\.0\.1:(5001|8080|9099)/, (route) => (!dead ? route.fallback() : how === 'hang' ? undefined : route.abort('internetdisconnected')));
  if (how === 'off' || how === 'closed' || how === 'gone') await c.setOffline(true);
  await pause((left() - before) * 1000); await p.keyboard.type('77'); const typed = left(); if (how === 'next') await p.locator('[data-secure-nav="next"]').click({ timeout: 3000 }).catch(() => {});
  if (how === 'closed' || how === 'gone') { await pause(2000); await p.close(); }
  if (Number.isFinite(back)) { await pause((left() + back) * 1000); dead = false; await c.setOffline(false); saves.push([`online again ${left().toFixed(1)}`]); }
  if (how === 'closed') { p = await tab(c); await signIn(p, { id, first: false }); await home(p); await open(); }
  // The student is gone when the server finishes the Test itself, and comes back to the Test's card after.
  if (how === 'gone') { await pause((left() + 3) * 1000); { const c2 = await device(); const p2 = await tab(c2); await signIn(p2, { id, first: false }); await home(p2); await p2.goto(`${ORIGIN}/test-cycle/lane-test`);  for (let i = 0; i < 40 && (await doc.ref.get()).data().status === 'in_progress'; i += 1) { const b = p2.getByRole('button', { name: /^(Start Test|Continue|Resume)/ }).first(); if (await b.count()) await b.click({ timeout: 2000 }).catch(() => {}); await p2.waitForTimeout(1000); } log('second device:', (await doc.ref.get()).data().status); await c2.close(); } await c.setOffline(false); p = await tab(c); await signIn(p, { id, first: false }); await home(p); await p.goto(`${ORIGIN}/test-cycle/lane-test`); }
  await pause((left() + Math.max(back || 0, 0) + 14) * 1000); if (how === 'gone' || how === 'closed') await pause(20000);
  const now = (await doc.ref.get()).data(); const subs = await doc.ref.listCollections(); const items = (await Promise.all(subs.map((s) => s.get()))).flatMap((q) => q.docs.map((d) => d.data()));
  const said = (payload) => Object.values(payload?.responses || {}).some((v) => String(v) === '77');
  const kept = Object.values(now.responses || {}).some((r) => r.unanswered !== true && said(r.responsePayload)); const held = items.some((i) => said(i.draftResponse?.responsePayload));
  const says = (await text(p)).split(' | ').filter((l) => /turned in|answered|time is up|kept|reconnect|saved/i.test(l) && l.length < 260).join(' || ');
  const late = items.map((i) => i.lateAnswer).filter(Boolean); const left2 = await p.evaluate(() => Object.keys(localStorage).filter((k) => /^mm-secure-(draft|late):/.test(k)).length).catch(() => '?');
  log(kept ? 'GRADED' : held && now.status === 'in_progress' ? 'SAVED, TEST STILL OPEN' : late.some((l) => said(l.responsePayload)) ? `LATE (arrived ${((late[0].arrivedAt - end) / 1000).toFixed(1)} s after)` : 'LOST', `| copies left on the device ${left2}`, `| ${name} | typed ${typed.toFixed(1)} s before the end | saves: ${saves.map((s) => s.join(' ')).join('; ')} | back ${back ?? '-'} | ${now.status} | ${says || (await text(p)).slice(0, 700)}`); await c.close();
};
await Promise.all(ROUNDS[process.argv[2]].map((k, i) => run(k, free[i]).catch((e) => log('driver error', k[0], String(e).slice(0, 200)))));
await browser.close(); process.exit(0);
