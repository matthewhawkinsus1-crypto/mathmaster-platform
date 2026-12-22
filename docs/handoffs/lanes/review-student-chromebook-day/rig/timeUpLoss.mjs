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
  const open = async () => { await p.goto(`${ORIGIN}/test-cycle/lane-test`); for (let i = 0; i < 2; i += 1) { const b = p.getByRole('button', { name: /^(Start Test|Continue|Resume)/ }).first(); if (await b.count() || i === 0) { await b.click({ timeout: 20000 }).catch(() => {}); await p.waitForTimeout(3000); } } };
  await open(); const doc = await sessionOf(id); const end = Number(secureExam.publicSession((await doc.ref.get()).data()).expiresAt); if (!Number.isFinite(end)) throw new Error('not started'); const left = () => (end - Date.now()) / 1000;
  await p.locator('math-field').first().click({ timeout: 20000 });
  // The save itself is held for 4 s on its way out; a slow reply alone would not make it late.
  if (how === 'slow') await p.route(/saveSecureExamDraft/, async (route) => { await pause(4000); await route.continue(); });
  if (how === 'off' || how === 'closed') await c.setOffline(true);
  await pause((left() - before) * 1000); await p.keyboard.type('77'); const typed = left();
  if (how === 'closed') { await pause(2000); await p.close(); }
  if (Number.isFinite(back)) { await pause((left() + back) * 1000); await c.setOffline(false); }
  if (how === 'closed') { p = await tab(c); await open(); }
  await pause((left() + Math.max(back || 0, 0) + 14) * 1000);
  const now = (await doc.ref.get()).data(); const subs = await doc.ref.listCollections(); const items = (await Promise.all(subs.map((s) => s.get()))).flatMap((q) => q.docs.map((d) => d.data()));
  const kept = JSON.stringify(items.map((i) => [i.draftResponse, i.response, i.recordedResponse])).includes('77');
  const says = (await text(p)).split(' | ').filter((l) => /turned in|answered|time is up|kept|reconnect|saved/i.test(l) && l.length < 260).join(' || ');
  log(kept ? 'KEPT' : 'LOST', `| ${name} | typed ${typed.toFixed(1)} s before the end | back ${back ?? '-'} | ${now.status} | ${says || (await text(p)).slice(0, 700)}`); await c.close();
};
await Promise.all(ROUNDS[process.argv[2]].map((k, i) => run(k, free[i]).catch((e) => log('driver error', k[0], String(e).slice(0, 200)))));
await browser.close(); process.exit(0);
