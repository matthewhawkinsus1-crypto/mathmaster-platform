import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { initializeTestEnvironment } from '@firebase/rules-unit-testing';
import { readFile } from 'node:fs/promises';
import { deleteApp, initializeApp, onLog } from 'firebase/app';
import {
  connectFirestoreEmulator, doc, getDocFromServer, getFirestore, onSnapshot, setDoc, setLogLevel,
} from 'firebase/firestore';
import { buildStandingsProjection, PROJECTION_KIND } from '../../functions/shared/liveChallengeStandingsProjection.mjs';
import { readFinalStandingsFromServer } from '../../src/platform/liveChallenge/challengeFinalStandingsRead.js';

// LIVE CHALLENGE: THE FINAL STANDINGS READ GOES TO THE SERVER EVEN WHILE THE
// SCREEN'S OWN LISTENER ON standings/current IS OPEN (`npm run test:rules`).
//
// The trap this guards against: the Firestore SDK answers getDocFromServer of a
// document by listening for it, and when a listener on that same document is
// already open it hands back that listener's view without asking the server
// (@firebase/firestore: readDocumentViaSnapshotListener -> eventManagerListen
// reuses the open query's view). A screen whose listener sits on a stale
// snapshot would read the same stale snapshot back. The screen's read
// (challengeFinalStandingsRead.js) is a query on the standings collection, a
// different query from the listener's, so it opens its own watch target and the
// server answers it.
//
// The proof is the request count: every watch target the SDK opens is one
// `addTarget` request on its Listen stream, logged at debug level. With the
// listener open, the screen's read must send exactly one, for the standings
// query (and return the final); getDocFromServer of standings/current, the
// control, sends none, which shows the count sees a read that never reaches the
// server. Real firestore.rules, a student of the room, the app's own read.
//
// Synthetic identities only. Own projectId and its own process (node --test),
// so the debug logging seen here is this file's alone.

const PROJECT = 'mathmaster-live-final-standings-round-trip';
const TEACHER = 'fsr.teacher@example.org';
const ROOM = 'fsr-room';
const STANDINGS = `liveChallengeRooms/${ROOM}/standings/current`;

let env;
// The student's Firestore is opened here, from the same firebase/firestore the
// screen's read imports (a rules-unit-testing context is another copy of the
// SDK, whose log this file cannot see), signed in to the emulator with the same
// claims a rules-unit-testing student context sends.
const openStudent = () => {
  const app = initializeApp({ projectId: PROJECT, apiKey: 'fake-api-key' }, 'fsr-student');
  const db = getFirestore(app);
  connectFirestoreEmulator(db, '127.0.0.1', 8181, { mockUserToken: { sub: 'uid-fsr1', role: 'student', studentId: 'FSR_S1' } });
  return { db, close: () => deleteApp(app) };
};

const finalStandings = () => buildStandingsProjection({
  roomId: ROOM,
  kind: PROJECTION_KIND.FINAL,
  status: 'finished',
  roundIndex: 2,
  roundVersion: 3,
  ranked: [
    { playerKey: 'fsr-pk-1', alias: 'Alias 1', rank: 1, tied: false, score: 900 },
    { playerKey: 'fsr-pk-2', alias: 'Alias 2', rank: 2, tied: false, score: 400 },
  ],
});

before(async () => {
  env = await initializeTestEnvironment({
    projectId: PROJECT,
    firestore: {
      rules: await readFile(new URL('../../firestore.rules', import.meta.url), 'utf8'),
      host: '127.0.0.1',
      port: 8181,
    },
  });
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (context) => {
    const db = context.firestore();
    await setDoc(doc(db, `liveChallengeRooms/${ROOM}`), { teacherEmail: TEACHER, status: 'finished', currentRound: 2 });
    await setDoc(doc(db, STANDINGS), finalStandings());
    await setDoc(doc(db, 'liveChallengeInvites/FSR_S1'), { roomId: ROOM, playerKey: 'fsr-pk-1' });
  });
});

after(async () => { await env?.cleanup(); });

// The Listen (watch) stream's requests, as the SDK logs them at debug level (through
// firebase/app's log handler; the console stays quiet meanwhile).
const watchRequests = () => {
  const sent = [];
  const saved = { debug: console.debug, log: console.log };
  console.debug = () => {};
  console.log = () => {};
  onLog((entry) => {
    const line = String(entry?.message ?? '');
    if (/RPC 'Listen' stream \S+ sending/.test(line)) sent.push(line);
  }, { level: 'debug' });
  setLogLevel('debug');
  return {
    addTargets: () => sent.filter((line) => /addTarget/.test(line)),
    stop: () => { setLogLevel('error'); onLog(null); console.debug = saved.debug; console.log = saved.log; },
  };
};

const settle = () => new Promise((resolve) => { setTimeout(resolve, 300); });

test('with the listener on standings/current open, the screen\'s read makes its own server round trip (getDocFromServer, the control, makes none)', async () => {
  const { db, close } = openStudent();
  const requests = watchRequests();
  let stopListening = () => {};
  try {
    let heard = null;
    const firstSnapshot = new Promise((resolve, reject) => {
      stopListening = onSnapshot(doc(db, STANDINGS), (snapshot) => {
        if (!snapshot.metadata.fromCache && !heard) { heard = snapshot.data(); resolve(); }
      }, reject);
    });
    await firstSnapshot;
    assert.equal(heard?.kind, PROJECTION_KIND.FINAL, 'the listener is open and current');
    await settle();
    const listening = requests.addTargets().length;
    assert.ok(listening >= 1, `the listener's own target was seen (${listening})`);

    // The control: the same document, from the server, while its listener is open.
    const control = await getDocFromServer(doc(db, STANDINGS));
    assert.equal(control.data()?.kind, PROJECTION_KIND.FINAL);
    await settle();
    const afterControl = requests.addTargets().length;
    assert.equal(afterControl - listening, 0, 'getDocFromServer was answered from the open listener: no request reached the server');

    // The screen's read.
    const final = await readFinalStandingsFromServer(db, ROOM);
    await settle();
    const sentForRead = requests.addTargets().slice(afterControl);
    assert.equal(sentForRead.length, 1, `the screen's read sent one watch target of its own: ${sentForRead.map((line) => line.slice(0, 300)).join(' | ')}`);
    assert.match(sentForRead[0], /structuredQuery/, 'a query target, not a document target');
    assert.match(sentForRead[0], /collectionId: 'standings'/);
    assert.match(sentForRead[0], /fieldPath: 'kind'[\s\S]*op: 'EQUAL'[\s\S]*stringValue: 'final'/);
    assert.match(sentForRead[0], new RegExp(`documents/liveChallengeRooms/${ROOM}'`), 'on this room');
    assert.equal(final?.kind, PROJECTION_KIND.FINAL, 'and the server answered it with the final standings');
    assert.equal(final?.roomId, ROOM);
  } finally {
    stopListening();
    requests.stop();
    await close();
  }
});
