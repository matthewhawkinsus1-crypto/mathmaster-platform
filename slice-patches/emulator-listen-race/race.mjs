// Does a listener attached just before a committed change ever miss that change?
// Each trial: C client apps listen to a room; the server closes the round (room + standings in
// one commit); each client, hearing the close, attaches a listener to the standings document;
// DELTA ms after the close commit the server finishes (room + standings in one commit).
// A client that has not heard the final standings WAIT ms after hearing the room finish is a loss.
import { createRequire } from 'node:module';
const require = createRequire(process.argv[2] + '/');
const { initializeApp, deleteApp } = require('firebase/app');
const { getFirestore, connectFirestoreEmulator, doc, onSnapshot, terminate } = require('firebase/firestore');
const admin = require(process.argv[2] + '/functions/node_modules/firebase-admin');
const [host, port] = process.env.FIRESTORE_EMULATOR_HOST.split(':');
const C = Number(process.env.CLIENTS || 30); const TRIALS = Number(process.env.TRIALS || 100); const WAIT = Number(process.env.WAIT || 4000);
const DELTAS = (process.env.DELTAS || '0,5,20,60,150,400').split(',').map(Number);
admin.initializeApp({ projectId: 'demo-race' });
if (process.env.DEBUG_SDK) { const { setLogLevel } = require('firebase/firestore'); setLogLevel('debug'); }
const adb = admin.firestore();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ADMIN = process.env.CLIENT === 'admin';
// CLIENT=admin: the devices are server SDK instances (gRPC), not the web SDK, to tell the SDK from the emulator.
const clients = Array.from({ length: C }, (_, i) => {
  if (ADMIN) { const app = admin.initializeApp({ projectId: 'demo-race' }, `a${i}`); return { app, db: app.firestore(), admin: true }; }
  const app = initializeApp({ projectId: 'demo-race', apiKey: 'x' }, `c${i}`); const db = getFirestore(app); connectFirestoreEmulator(db, host, Number(port)); return { app, db };
});
const watch = (db, path, fn) => (ADMIN ? db.doc(path).onSnapshot((snap) => fn(snap)) : onSnapshot(doc(db, path), fn));
const losses = {}; const late = {};
for (let t = 0; t < TRIALS; t += 1) {
  const delta = DELTAS[t % DELTAS.length];
  const room = adb.doc(`rooms/t${t}`); const standings = adb.doc(`rooms/t${t}/standings/current`);
  await room.set({ status: 'running', roundState: 'open' });
  await standings.set({ kind: 'live', v: 0 });
  const state = clients.map(() => ({ finishedAt: 0, finalAt: 0, attachedAt: 0, kinds: [] }));
  const stops = [];
  clients.forEach(({ db }, i) => {
    stops.push(watch(db, `rooms/t${t}`, (snap) => {
      const data = snap.data(); if (!data) return;
      state[i].room = data;
      if (data.roundState === 'closed' && !state[i].attachedAt) {
        state[i].attachedAt = Date.now();
        stops.push(watch(db, `rooms/t${t}/standings/current`, (s) => { const k = s.data()?.kind; state[i].kinds.push(k); if (k === 'final' && !state[i].finalAt) state[i].finalAt = Date.now(); }));
      }
      if (data.status === 'finished' && !state[i].finishedAt) state[i].finishedAt = Date.now();
    }));
  });
  // Every client has heard the room before it closes, so the room's own listener is not in the race under trial.
  for (const until = Date.now() + 10000; state.some((x) => !x.room) && Date.now() < until;) await sleep(5);
  await sleep(150);
  const close = adb.batch(); close.set(room, { roundState: 'closed' }, { merge: true }); close.set(standings, { kind: 'roundClosed', v: 1 }); await close.commit();
  if (process.env.WAIT_SHIPPED) {
    // The rule the patch ships, imported from the checkout: each client as a screen's view, the server's room read by the server SDK.
    const { waitForStandingsHeard } = await import(process.argv[2] + '/tests/integration/support/screensHeardStandings.mjs');
    const farm = { views: async () => new Map(state.map((x, i) => [i, { studentId: `c${i}`, roomId: 'r', online: true, frozen: false, standingsHeard: x.attachedAt ? x.kinds.length > 0 : null, room: x.room || null }])) };
    await waitForStandingsHeard({ farm, roomId: 'r', label: `trial ${t}`, room: async () => (await room.get()).data(), pollMs: 5 });
  }
  if (process.env.WAIT_CURRENT) {
    // The fix under trial: finish only once every client's standings listener has delivered since it attached.
    const until = Date.now() + 10000;
    while (state.some((x) => !x.kinds.length) && Date.now() < until) await sleep(5);
  }
  await sleep(delta);
  const finish = adb.batch(); finish.set(room, { status: 'finished' }, { merge: true }); finish.set(standings, { kind: 'final', v: 2 }); await finish.commit();
  const committedAt = Date.now();
  await sleep(WAIT);
  state.forEach((s, i) => {
    if (!s.finalAt) { losses[delta] = (losses[delta] || 0) + 1; console.log(`LOSS trial ${t} delta ${delta} client ${i}: attached ${s.attachedAt - committedAt} ms, room finished heard ${s.finishedAt ? s.finishedAt - committedAt : 'never'} ms, standings heard ${JSON.stringify(s.kinds)}`); }
    else if (s.finalAt - committedAt > 1500) late[delta] = (late[delta] || 0) + 1;
  });
  if (state.some((x) => !x.finalAt) && process.env.NUDGE) {
    const before = state.map((x) => x.finalAt);
    await standings.set({ kind: 'final', v: 3 });
    await sleep(2000);
    console.log(`  after one more write to the standings: ${state.filter((x, i) => !before[i] && x.finalAt).length} of ${before.filter((x) => !x).length} lost clients heard it`);
  }
  stops.forEach((stop) => stop());
}
console.log(`trials ${TRIALS} x ${C} clients; losses by delta ${JSON.stringify(losses)}; later than 1.5 s by delta ${JSON.stringify(late)}`);
if (!ADMIN) await Promise.all(clients.map(async ({ app, db }) => { await terminate(db); await deleteApp(app); }));
process.exit(0);
