/*
 * A FINISHED ROOM WHOSE SCREEN MISSED THE FINAL STANDINGS IS NOT LEFT LOADING.
 *
 * The commit that finishes a match writes the room's `finished` and the final
 * standings snapshot together. A student's screen pauses its standings
 * listener while a question-set round is open and opens it again when the
 * round closes. In the Graph the Line launch certification one screen opened
 * it at the last round's close, about 150 ms before the finish; its first
 * snapshot was the round's close, and the finish's update never reached it,
 * while the server held the final (docs/handoffs/lanes/line-graph-launch-timeout.md).
 * The screen then said "Loading your final place…" over an empty board until a
 * reload: its one repair, ensureLiveChallengeFinalStandings after 2.5 s, finds
 * the server's final current and writes nothing, so nothing new arrives.
 *
 * The repair is now two steps (challengeFinalRepair.js): the same call, then,
 * if the screen still waits 5 s after it answered, one read of the final
 * snapshot from the server. A normal finish does neither. The steps are plain
 * code and run here with the clock held; node cannot render the .jsx, so the
 * screen's wiring is read, each assertion anchored to the line that does the
 * work. tests/rules/liveChallengeFinalStandingsReadRules.test.mjs runs the
 * read against the real rules.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { deleteApp, initializeApp } from 'firebase/app';
import { collection, getFirestore, query, queryEqual, where } from 'firebase/firestore';
import { executableSource, region } from './helpers/sourceContract.mjs';
import {
  FINAL_READ_AFTER_MS, FINAL_REPAIR_ASK_MS, createFinalStandingsRepair,
} from '../../src/platform/liveChallenge/challengeFinalRepair.js';
import { finalStandingsQuery } from '../../src/platform/liveChallenge/challengeFinalStandingsRead.js';
import { PROJECTION_KIND, STANDINGS_PROJECTION_SCHEMA_VERSION, standingsFromProjection } from '../../functions/shared/liveChallengeStandingsProjection.mjs';

const read = (file) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8');
const student = read('src/components/liveChallenge/LiveChallengeStudent.jsx');
const repairEffects = executableSource(region(student, 'const finalRepairRef = useRef(null);', '\n\n', 'the final standings repair'));

/* ------------------------------- a held clock ------------------------------ */

const heldClock = () => {
  let now = 0;
  let nextId = 0;
  const timers = new Map();
  const settle = () => new Promise((resolve) => setImmediate(resolve));
  return {
    setTimer: (callback, milliseconds) => {
      nextId += 1;
      timers.set(nextId, { at: now + milliseconds, callback });
      return nextId;
    },
    clearTimer: (id) => { timers.delete(id); },
    pending: () => timers.size,
    /** Move the clock on, running each timer that comes due and letting the promises it starts answer. */
    async advance(milliseconds) {
      const until = now + milliseconds;
      for (;;) {
        await settle();
        const due = [...timers].filter(([, timer]) => timer.at <= until).sort((a, b) => a[1].at - b[1].at)[0];
        if (!due) break;
        timers.delete(due[0]);
        now = due[1].at;
        due[1].callback();
      }
      now = until;
      await settle();
    },
  };
};

const ROOM = 'room-a';
const FINAL = Object.freeze({ roomId: ROOM, kind: PROJECTION_KIND.FINAL, phase: 'final', roundVersion: 3, schemaVersion: STANDINGS_PROJECTION_SCHEMA_VERSION, count: 2, top: [] });

/** The repair with recording collaborators: `ensure` answers as the server does when its final is current. */
const recordedRepair = ({ ensureAnswer = () => Promise.resolve({ ensured: true, existing: true }), finalOnServer = FINAL } = {}) => {
  const clock = heldClock();
  const calls = { ensure: [], read: [], onFinal: [] };
  const repair = createFinalStandingsRepair({
    ensure: (payload) => { calls.ensure.push(payload); return ensureAnswer(payload); },
    readFinal: (room) => { calls.read.push(room); return Promise.resolve(finalOnServer); },
    onFinal: (room, snapshot) => { calls.onFinal.push([room, snapshot]); },
    setTimer: clock.setTimer,
    clearTimer: clock.clearTimer,
  });
  return { clock, calls, repair };
};

/* ------------------------------ the steps, run ------------------------------ */

test('the waits are 2.5 s before asking the server and 5 s after it answers (literals)', () => {
  assert.equal(FINAL_REPAIR_ASK_MS, 2_500);
  assert.equal(FINAL_READ_AFTER_MS, 5_000);
});

test('a normal finish asks nothing and reads nothing: no timer is even started', async () => {
  const { clock, calls, repair } = recordedRepair();
  // The room's finished and its final snapshot from the same commit: never missing.
  repair.update({ roomId: ROOM, missing: false });
  assert.equal(clock.pending(), 0);
  await clock.advance(60_000);
  assert.deepEqual(calls, { ensure: [], read: [], onFinal: [] });
});

test('a finish heard a moment before its final snapshot (missing, then not, within 2.5 s) asks nothing and reads nothing', async () => {
  const { clock, calls, repair } = recordedRepair();
  repair.update({ roomId: ROOM, missing: true });
  await clock.advance(300);
  repair.update({ roomId: ROOM, missing: false });
  assert.equal(clock.pending(), 0, 'the wait is stopped');
  await clock.advance(60_000);
  assert.deepEqual(calls, { ensure: [], read: [], onFinal: [] });
});

test('the stale-then-silent screen: the call answers "already final", and 5 s later one read hands the screen its final', async () => {
  const { clock, calls, repair } = recordedRepair();
  repair.update({ roomId: ROOM, missing: true });
  await clock.advance(FINAL_REPAIR_ASK_MS - 1);
  assert.deepEqual(calls.ensure, [], 'not before 2.5 s');
  await clock.advance(1);
  assert.deepEqual(calls.ensure, [{ roomId: ROOM }], 'the same call as before, once');
  await clock.advance(FINAL_READ_AFTER_MS - 1);
  assert.deepEqual(calls.read, [], 'not before 5 s after the answer');
  await clock.advance(1);
  assert.deepEqual(calls.read, [ROOM], 'one read');
  assert.deepEqual(calls.onFinal, [[ROOM, FINAL]], 'handed to the screen');
  assert.deepEqual(repair.stepsFor(ROOM), { asked: true, answered: true, read: true });
});

test('the read happens at most once per room, whatever the screen does after it', async () => {
  // The server has no final to give (null): the screen keeps waiting, and the read is not repeated.
  const { clock, calls, repair } = recordedRepair({ finalOnServer: null });
  repair.update({ roomId: ROOM, missing: true });
  await clock.advance(FINAL_REPAIR_ASK_MS + FINAL_READ_AFTER_MS);
  assert.equal(calls.read.length, 1);
  assert.deepEqual(calls.onFinal, [], 'nothing to hand over');
  for (let flip = 0; flip < 5; flip += 1) {
    repair.update({ roomId: ROOM, missing: false });
    repair.update({ roomId: ROOM, missing: true });
    await clock.advance(60_000);
  }
  assert.equal(calls.ensure.length, 1, 'the server is asked once');
  assert.equal(calls.read.length, 1, 'and read once');
  assert.equal(clock.pending(), 0);
});

test('a final that arrives while the read waits stops it: no read', async () => {
  const { clock, calls, repair } = recordedRepair();
  repair.update({ roomId: ROOM, missing: true });
  await clock.advance(FINAL_REPAIR_ASK_MS + 1_000);
  repair.update({ roomId: ROOM, missing: false });
  await clock.advance(60_000);
  assert.equal(calls.ensure.length, 1);
  assert.deepEqual(calls.read, []);
});

test('a call that fails still leads to the one read (the screen must not wait on it for ever)', async () => {
  const { clock, calls, repair } = recordedRepair({ ensureAnswer: () => Promise.reject(Object.assign(new Error('internal'), { code: 'internal' })) });
  repair.update({ roomId: ROOM, missing: true });
  await clock.advance(FINAL_REPAIR_ASK_MS + FINAL_READ_AFTER_MS);
  assert.equal(calls.ensure.length, 1);
  assert.deepEqual(calls.read, [ROOM]);
  assert.deepEqual(calls.onFinal, [[ROOM, FINAL]]);
});

test('a screen that moves to another room drops the first room\'s answer and starts over for the new one', async () => {
  let answer;
  const { clock, calls, repair } = recordedRepair();
  const slowRead = createFinalStandingsRepair({
    ensure: () => Promise.resolve({ ensured: true, existing: true }),
    readFinal: (room) => { calls.read.push(room); return new Promise((resolve) => { answer = resolve; }); },
    onFinal: (room, snapshot) => { calls.onFinal.push([room, snapshot]); },
    setTimer: clock.setTimer,
    clearTimer: clock.clearTimer,
  });
  repair.dispose();
  slowRead.update({ roomId: ROOM, missing: true });
  await clock.advance(FINAL_REPAIR_ASK_MS + FINAL_READ_AFTER_MS);
  assert.deepEqual(calls.read, [ROOM]);
  slowRead.update({ roomId: 'room-b', missing: true });
  answer(FINAL);
  await clock.advance(0);
  assert.deepEqual(calls.onFinal, [], 'room-a\'s final is not shown in room-b');
  assert.equal(slowRead.stepsFor('room-b').asked, false, 'room-b waits its own 2.5 s');
});

test('leaving the screen ends every wait, and an answer after it is dropped', async () => {
  const { clock, calls, repair } = recordedRepair();
  repair.update({ roomId: ROOM, missing: true });
  await clock.advance(1_000);
  repair.dispose();
  assert.equal(clock.pending(), 0);
  await clock.advance(60_000);
  assert.deepEqual(calls, { ensure: [], read: [], onFinal: [] });
});

/** An answer the test holds back, to settle when it chooses. */
const heldAnswer = () => {
  let settle;
  const promise = new Promise((resolve) => { settle = resolve; });
  return { promise, settle };
};

test('leaving the screen while the read is on its way: the final it then answers is dropped, never handed over', async () => {
  const clock = heldClock();
  const answer = heldAnswer();
  const calls = { ensure: [], read: [], onFinal: [] };
  const repair = createFinalStandingsRepair({
    ensure: (payload) => { calls.ensure.push(payload); return Promise.resolve({ ensured: true, existing: true }); },
    readFinal: (room) => { calls.read.push(room); return answer.promise; },
    onFinal: (room, snapshot) => { calls.onFinal.push([room, snapshot]); },
    setTimer: clock.setTimer,
    clearTimer: clock.clearTimer,
  });
  repair.update({ roomId: ROOM, missing: true });
  await clock.advance(FINAL_REPAIR_ASK_MS + FINAL_READ_AFTER_MS);
  assert.deepEqual(calls.read, [ROOM], 'the read was asked and has not answered');
  assert.deepEqual(calls.onFinal, []);
  repair.dispose();
  answer.settle(FINAL);
  await clock.advance(60_000);
  assert.deepEqual(calls.onFinal, [], 'a final that answers after the screen has gone is not applied');
  assert.deepEqual(calls.read, [ROOM], 'and nothing is read again');
  assert.equal(clock.pending(), 0);
});

test('leaving the screen while the call is on its way: its answer starts no read', async () => {
  const clock = heldClock();
  const answer = heldAnswer();
  const calls = { ensure: [], read: [], onFinal: [] };
  const repair = createFinalStandingsRepair({
    ensure: (payload) => { calls.ensure.push(payload); return answer.promise; },
    readFinal: (room) => { calls.read.push(room); return Promise.resolve(FINAL); },
    onFinal: (room, snapshot) => { calls.onFinal.push([room, snapshot]); },
    setTimer: clock.setTimer,
    clearTimer: clock.clearTimer,
  });
  repair.update({ roomId: ROOM, missing: true });
  await clock.advance(FINAL_REPAIR_ASK_MS);
  assert.deepEqual(calls.ensure, [{ roomId: ROOM }], 'the call was made and has not answered');
  repair.dispose();
  answer.settle({ ensured: true, existing: true });
  await clock.advance(0);
  assert.equal(clock.pending(), 0, 'its answer started no wait for a read');
  await clock.advance(60_000);
  assert.deepEqual(calls.read, []);
  assert.deepEqual(calls.onFinal, []);
});

/* ---------------------- the shape, as the screen sees it ---------------------- */

// The finished view (LiveChallengeStudent.jsx) shows final standings only
// from a final snapshot; until then its card says "Loading your final place…".
const finalShown = (screen) => screen.room.status === 'finished'
  && standingsFromProjection(screen.projection, { roomId: ROOM })?.kind === PROJECTION_KIND.FINAL;

test('the #867 shape: without the second step the screen loads for ever; with it, it shows the final 7.5 s after the finish', async () => {
  const run = async ({ secondStep }) => {
    const clock = heldClock();
    const roundClosed = { ...FINAL, kind: PROJECTION_KIND.ROUND_CLOSED, phase: 'closed' };
    // The listener's one delivery: the round's close, from just before the finish. Then silence.
    const screen = { room: { status: 'finished' }, projection: roundClosed };
    const missing = () => !finalShown(screen);
    const repair = createFinalStandingsRepair({
      ensure: () => Promise.resolve({ ensured: true, existing: true }),
      readFinal: secondStep ? () => Promise.resolve(FINAL) : undefined,
      onFinal: (_room, snapshot) => { screen.projection = snapshot; repair.update({ roomId: ROOM, missing: missing() }); },
      setTimer: clock.setTimer,
      clearTimer: clock.clearTimer,
    });
    repair.update({ roomId: ROOM, missing: missing() });
    await clock.advance(FINAL_REPAIR_ASK_MS + FINAL_READ_AFTER_MS);
    const at7500 = finalShown(screen);
    await clock.advance(10 * 60_000);
    return { at7500, after10Minutes: finalShown(screen) };
  };
  assert.deepEqual(await run({ secondStep: false }), { at7500: false, after10Minutes: false }, 'the shape itself: still loading');
  assert.deepEqual(await run({ secondStep: true }), { at7500: true, after10Minutes: true });
});

/* ------------------------------- the read ------------------------------- */

test('the read is a query on the room\'s standings for a final snapshot, not a read of the document the listener holds', async () => {
  const app = initializeApp({ projectId: 'final-standings-repair-test' }, 'final-standings-repair-test');
  try {
    const db = getFirestore(app);
    assert.ok(queryEqual(
      finalStandingsQuery(db, ROOM),
      query(collection(db, 'liveChallengeRooms', ROOM, 'standings'), where('kind', '==', 'final')),
    ));
  } finally {
    await deleteApp(app);
  }
  // getDocFromServer(standings/current) would be answered from the open
  // listener's own view (the SDK shares a query between its listeners), so it
  // would hand back the same stale snapshot.
  const readModule = executableSource(read('src/platform/liveChallenge/challengeFinalStandingsRead.js'));
  assert.match(readModule, /await getDocsFromServer\(finalStandingsQuery\(firestore, roomId\)\)/);
  assert.doesNotMatch(readModule, /getDocFromServer|getDoc\(/);
  assert.match(readModule, /return data\?\.kind === PROJECTION_KIND\.FINAL \? data : null;/, 'only a final is handed over');
});

/* ------------------------------ the wiring ------------------------------ */

test('the screen hands the repair its state on every change, and its answer becomes the standings', () => {
  assert.match(repairEffects, /finalRepairRef\.current\?\.update\(\{ roomId, missing: finalMissing \}\);\n {2}\}, \[finalMissing, roomId\]\);/,
    'every change of the room or of finalMissing reaches the repair');
  assert.match(repairEffects, /ensure: \(payload\) => ensureLiveChallengeFinalStandings\(payload\),/);
  assert.match(repairEffects, /readFinal: \(forRoom\) => readFinalStandingsFromServer\(db, forRoom\),/);
  assert.match(repairEffects, /onFinal: \(_forRoom, snapshot\) => setProjection\(snapshot\),/);
  assert.match(repairEffects, /return \(\) => \{\n {6}repair\.dispose\(\);/, 'leaving the screen ends the repair');
  // finalMissing is the condition it always was: finished, both listeners heard, and no final.
  assert.match(executableSource(student), /const finalMissing = room\?\.status === 'finished' && projectionFresh && summaryFresh\n {4}&& \(standings\?\.kind !== PROJECTION_KIND\.FINAL \|\| \(selfRow\?\.joined === true && !ownFinal\)\);/);
  // The old one-step timer is gone, not running beside the repair.
  assert.doesNotMatch(executableSource(student), /finalRepairAskedRef|ensureLiveChallengeFinalStandings\(\{ roomId \}\)/);
});
