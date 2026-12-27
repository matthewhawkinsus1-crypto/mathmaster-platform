import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import {
  assertFails, assertSucceeds, initializeTestEnvironment,
} from '@firebase/rules-unit-testing';
import { readFile } from 'node:fs/promises';
import { doc, getDoc, getDocs, setDoc } from 'firebase/firestore';
import { buildStandingsProjection, PROJECTION_KIND } from '../../functions/shared/liveChallengeStandingsProjection.mjs';
import { finalStandingsQuery, readFinalStandingsFromServer } from '../../src/platform/liveChallenge/challengeFinalStandingsRead.js';

// LIVE CHALLENGE: THE FINAL STANDINGS READ A STUDENT'S SCREEN MAKES WHEN ITS
// LISTENER MISSED THE FINAL (src/platform/liveChallenge/challengeFinalRepair.js,
// step 2), through the real Security Rules in the Firestore emulator
// (`npm run test:rules`).
//
// The read is a query on the room's standings collection for a final snapshot
// (challengeFinalStandingsRead.js), not a read of standings/current, so the
// rule it needs is `list`. The standings rule (firestore.rules,
// `match /standings/{snapshotId}`) is `allow read` for exactly the room's
// audience, which covers it; firestore.rules is not changed. Here, with the
// app's own query and read function:
//   1. a student invited to the room may run it, and gets the final snapshot;
//   2. a student invited to another room, and a signed-out caller, may not;
//   3. a student of the room may not run it for another room;
//   4. the room's teacher may; another teacher may not;
//   5. it is no wider than the document read the screen's listener makes
//      (the same people may get standings/current).
//
// Synthetic identities only. Own projectId: node --test runs rules suites in
// parallel against one emulator.

const PROJECT = 'mathmaster-live-final-standings-read-rules';
const TEACHER_A = 'fs.teacher.a@example.org';
const TEACHER_B = 'fs.teacher.b@example.org';
const ROOM = 'fs-room';
const OTHER_ROOM = 'fs-room-other';

let env;
const teacherA = () => env.authenticatedContext('uid-fta', { role: 'teacher', email: TEACHER_A }).firestore();
const teacherB = () => env.authenticatedContext('uid-ftb', { role: 'teacher', email: TEACHER_B }).firestore();
const student = () => env.authenticatedContext('uid-fs1', { role: 'student', studentId: 'FS_S1' }).firestore();
const outsider = () => env.authenticatedContext('uid-fso', { role: 'student', studentId: 'FS_OUTSIDER' }).firestore();
const stranger = () => env.unauthenticatedContext().firestore();

const finalFor = (roomId) => buildStandingsProjection({
  roomId,
  kind: PROJECTION_KIND.FINAL,
  status: 'finished',
  roundIndex: 2,
  roundVersion: 3,
  ranked: [
    { playerKey: 'fs-pk-1', alias: 'Alias 1', rank: 1, tied: false, score: 900 },
    { playerKey: 'fs-pk-2', alias: 'Alias 2', rank: 2, tied: false, score: 400 },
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
    for (const roomId of [ROOM, OTHER_ROOM]) {
      // eslint-disable-next-line no-await-in-loop
      await setDoc(doc(db, `liveChallengeRooms/${roomId}`), { teacherEmail: TEACHER_A, status: 'finished', currentRound: 2 });
      // eslint-disable-next-line no-await-in-loop
      await setDoc(doc(db, `liveChallengeRooms/${roomId}/standings/current`), finalFor(roomId));
    }
    await setDoc(doc(db, 'liveChallengeInvites/FS_S1'), { roomId: ROOM, playerKey: 'fs-pk-1' });
    await setDoc(doc(db, 'liveChallengeInvites/FS_OUTSIDER'), { roomId: 'fs-room-elsewhere', playerKey: 'fs-pk-out' });
  });
});

after(async () => { await env?.cleanup(); });

test('1. a student of the room runs the screen\'s read and gets the final snapshot', async () => {
  const final = await assertSucceeds(readFinalStandingsFromServer(student(), ROOM));
  assert.equal(final?.kind, PROJECTION_KIND.FINAL);
  assert.equal(final?.roomId, ROOM);
  const result = await assertSucceeds(getDocs(finalStandingsQuery(student(), ROOM)));
  assert.deepEqual(result.docs.map((snapshot) => snapshot.id), ['current'], 'one document');
});

test('2. a student of another room, and a signed-out caller, may not run it', async () => {
  await assertFails(readFinalStandingsFromServer(outsider(), ROOM));
  await assertFails(readFinalStandingsFromServer(stranger(), ROOM));
});

test('3. a student of the room may not run it for another room', async () => {
  await assertFails(readFinalStandingsFromServer(student(), OTHER_ROOM));
});

test('4. the room\'s teacher may run it; another teacher may not', async () => {
  assert.equal((await assertSucceeds(readFinalStandingsFromServer(teacherA(), ROOM)))?.kind, PROJECTION_KIND.FINAL);
  await assertFails(readFinalStandingsFromServer(teacherB(), ROOM));
});

test('5. the same people may get standings/current, which the screen\'s listener reads: the read is no wider', async () => {
  await assertSucceeds(getDoc(doc(student(), `liveChallengeRooms/${ROOM}/standings/current`)));
  await assertSucceeds(getDoc(doc(teacherA(), `liveChallengeRooms/${ROOM}/standings/current`)));
  await assertFails(getDoc(doc(outsider(), `liveChallengeRooms/${ROOM}/standings/current`)));
  await assertFails(getDoc(doc(student(), `liveChallengeRooms/${OTHER_ROOM}/standings/current`)));
  await assertFails(getDoc(doc(teacherB(), `liveChallengeRooms/${ROOM}/standings/current`)));
  await assertFails(getDoc(doc(stranger(), `liveChallengeRooms/${ROOM}/standings/current`)));
});
