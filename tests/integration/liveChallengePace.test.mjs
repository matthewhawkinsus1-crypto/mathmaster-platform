// A PACE IN PLACE OF SECONDS (LIVE_CHALLENGE_PACE), through the callables a
// teacher and a student use, against a real Firestore. Run through
// `npm run test:challenge-finish`.
//
// What only a database shows: a room keeps the pace it was made with, also
// after the switch is turned off in the middle of the game; its rounds run and
// are closed by it; a room made while it is off carries nothing of it.

import test, { after, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(import.meta.url);
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'Run through npm run test:challenge-finish.');

const functionsIndex = require(path.join(repo, 'functions/index.js'));
const { carefulClockSecondsFor } = await import('../../functions/shared/liveChallengeRoundTiming.mjs');
const { complexityAdjustedRoundSeconds } = await import('../../functions/shared/liveChallenge.mjs');
const admin = require(path.join(repo, 'functions/node_modules/firebase-admin'));
const db = admin.firestore();

const TEACHER = 'pace-teacher@example.com';
const CLASS_ID = 'pace-class';
const STUDENTS = ['pace-a', 'pace-b', 'pace-c'];
const teacher = (data) => ({ auth: { uid: `${TEACHER}-uid`, token: { role: 'teacher', email: TEACHER, email_verified: true } }, data, rawRequest: { headers: {} } });
const student = (id, data) => ({ auth: { uid: `${id}-uid`, token: { role: 'student', studentId: id, email: `${id}@example.com`, email_verified: true } }, data, rawRequest: { headers: {} } });
const call = (name, request) => functionsIndex[name].run(request);
const turn = (clock, pace = clock) => {
  if (clock) globalThis.__LIVE_CHALLENGE_CAREFUL_CLOCK__ = true; else delete globalThis.__LIVE_CHALLENGE_CAREFUL_CLOCK__;
  if (pace) globalThis.__LIVE_CHALLENGE_PACE__ = true; else delete globalThis.__LIVE_CHALLENGE_PACE__;
};
after(() => turn(false));

// Stamped with the district as the backfill stamps every class; the roster rows name its teacher, as the server writes them.
await db.collection('classes').doc(CLASS_ID).set({ [DISTRICT_FIELD]: resolveDistrictProfile().id, teacherOfRecord: TEACHER, status: 'active', course: 'algebra1', period: '2', name: 'Pace' });
for (const id of STUDENTS) await db.collection('grades').doc(id).set({ assignedTeacherEmail: TEACHER, classId: CLASS_ID, classPeriod: '2', firstName: id, lastName: 'Student' });

const RACE = { classId: CLASS_ID, courseId: 'algebra1', challengeMode: 'solverRace', solverRaceFocus: 'linearEquation', solverRaceDifficulty: 'advanced', roundCount: 3 };
const roomOf = async (roomId) => ({ id: roomId, ...(await db.collection('liveChallengeRooms').doc(roomId).get()).data() });
const create = async (settings) => (await call('createLiveChallenge', teacher({ ...RACE, ...settings }))).roomId;
const start = async (roomId, joiners = STUDENTS) => {
  for (const id of joiners) await call('joinLiveChallenge', student(id, { roomId }));
  await call('startLiveChallenge', teacher({ roomId }));
  return roomOf(roomId);
};
const seconds = (room) => Math.round((room.endsAt.toMillis() - room.startsAt.toMillis()) / 1000);
// The round's question as the server holds it: its step count is never public.
const heldQuestion = async (room) => {
  const held = (await db.collection('liveChallengePrivate').doc(room.id).get()).data().roundQuestions[room.currentRound];
  assert.ok(held.solutionDepth > 0);
  return held;
};
const clockOf = async (room, extra) => carefulClockSecondsFor({ question: await heldQuestion(room), ...extra });
const cancel = (roomId) => call('cancelLiveChallenge', teacher({ roomId }));
// One game at a time for each teacher, also after a failed test.
afterEach(async () => {
  const open = await db.collection('liveChallengeRooms').where('teacherEmail', '==', TEACHER).get();
  for (const doc of open.docs) if (['lobby', 'running'].includes(doc.data().status)) await cancel(doc.id);
});

test('off: a room carries no pace, whatever a request says, and keeps main\'s clock and its 70% cut', async () => {
  turn(false);
  const roomId = await create({ roundSeconds: 45, clockPace: 'quick' });
  const room = await start(roomId);
  assert.equal(Object.hasOwn(room, 'clockPace'), false);
  assert.equal(room.roundSeconds, 45);
  assert.equal(room.roundClosingThreshold, 70);
  assert.equal(seconds(room), complexityAdjustedRoundSeconds({ baselineSeconds: 45, question: await heldQuestion(room) }));
  await cancel(roomId);
  // The pace alone, without the careful clock, is still off.
  turn(false, true);
  const alone = await create({ roundSeconds: 45, clockPace: 'quick' });
  assert.equal(Object.hasOwn(await roomOf(alone), 'clockPace'), false);
  await cancel(alone);
});

test('on: Quick, Regular and More time each run their own clock, and the cut starts off', async () => {
  turn(true);
  const ran = {};
  for (const [clockPace, stored] of [['quick', 30], ['regular', 45], ['more', 90]]) {
    const roomId = await create({ clockPace, roundSeconds: 45 });
    const room = await start(roomId);
    assert.equal(room.clockPace, clockPace);
    assert.equal(room.roundSeconds, stored);
    assert.equal(room.roundClosingThreshold, null);
    assert.equal(room.activeRoundSeconds, seconds(room));
    assert.equal(seconds(room), await clockOf(room, { clockPace, settingSeconds: stored }));
    ran[clockPace] = seconds(room) / await clockOf(room, { clockPace: 'regular' });
    await cancel(roomId);
  }
  assert.ok(ran.quick < 1 && ran.regular === 1 && ran.more > 1, JSON.stringify(ran));
});

test('on: seconds alone (an older page, a Warm-Up saved before) become a pace; a teacher who asks for the cut has it', async () => {
  turn(true);
  for (const [roundSeconds, clockPace] of [[30, 'regular'], [45, 'regular'], [60, 'more'], [90, 'more']]) {
    const roomId = await create({ roundSeconds, roundClosingThreshold: 70 });
    const room = await roomOf(roomId);
    assert.equal(room.clockPace, clockPace, `${roundSeconds}`);
    assert.equal(room.roundClosingThreshold, 70);
    await cancel(roomId);
  }
  const noClock = await create({ timingMode: 'pace', clockPace: 'quick' });
  const room = await start(noClock);
  assert.equal(Object.hasOwn(room, 'clockPace'), false);
  assert.equal(room.timingMode, 'pace');
  assert.equal(room.endsAt ?? null, null, 'no deadline');
  await cancel(noClock);
  // A rush has a fixed round: no pace.
  const rush = await create({ challengeMode: 'graphFeatureRush', graphFeatureRush: { presetId: 'algebra1Quick' }, roundCount: 1, roundSeconds: 60, clockPace: 'quick' }).catch((error) => error);
  if (typeof rush === 'string') { assert.equal(Object.hasOwn(await roomOf(rush), 'clockPace'), false); assert.equal((await roomOf(rush)).roundSeconds, 60); await cancel(rush); }
  else assert.fail(rush.message);
});

test('two of three answers no longer cut the third student off; with the cut asked for, they do', async () => {
  turn(true);
  const { randomUUID } = await import('node:crypto');
  for (const [roundClosingThreshold, cut] of [[undefined, false], [60, true]]) {
    const roomId = await create({ clockPace: 'more', ...(roundClosingThreshold ? { roundClosingThreshold } : {}) });
    const room = await start(roomId);
    const held = await heldQuestion(room);
    await new Promise((resolve) => setTimeout(resolve, Math.max(0, room.startsAt.toMillis() - Date.now() + 100)));
    for (const id of STUDENTS.slice(0, 2)) {
      await call('submitLiveChallengeResponse', student(id, {
        roomId, roundIndex: 0, roundVersion: room.roundVersion, roundToken: room.roundToken, submissionId: randomUUID(), responsePayload: { raw: { finalRelation: `${held.variable || 'x'} = 987654` } }, humanElapsedMs: 100, connectionQuality: 'synchronized',
      }));
    }
    const now = await roomOf(roomId);
    assert.equal(now.endsAt.toMillis() < room.endsAt.toMillis(), cut, `threshold ${roundClosingThreshold}`);
    await cancel(roomId);
  }
});

test('a room keeps its pace when the setting is turned off in the middle of the game', async () => {
  turn(true);
  const roomId = await create({ clockPace: 'more' });
  const first = await start(roomId, [STUDENTS[0]]);
  turn(true, false);
  await call('closeLiveChallengeRound', teacher({ roomId, expectedRoundIndex: 0, expectedRoundVersion: first.roundVersion, force: true }));
  const closed = await roomOf(roomId);
  await call('advanceLiveChallenge', teacher({ roomId, expectedRoundIndex: 0, expectedRoundVersion: closed.roundVersion }));
  const second = await roomOf(roomId);
  assert.equal(second.currentRound, 1);
  assert.equal(seconds(second), await clockOf(second, { clockPace: 'more', settingSeconds: 90 }));
  await cancel(roomId);
});

test('a dry run rehearses the pace, also in a round swapped for another', async () => {
  const dry = (data) => call('createChallengeDryRun', teacher({ ...RACE, ...data }));
  const stored = async (dryRunId) => (await db.collection('liveChallengeDryRuns').doc(dryRunId).get()).data();
  turn(false);
  assert.equal((await dry({ roundSeconds: 45, clockPace: 'quick' })).rounds.some((round) => 'roundSeconds' in round), false);
  turn(true);
  const { dryRunId, rounds } = await dry({ roundSeconds: 45, clockPace: 'quick' });
  const first = await stored(dryRunId);
  assert.equal(first.clockPace, 'quick');
  const quick = (question) => carefulClockSecondsFor({ question, clockPace: 'quick', settingSeconds: 30 });
  for (const { roundIndex, roundSeconds } of rounds) {
    assert.equal(roundSeconds, quick(first.roundQuestions[roundIndex]));
    assert.ok(roundSeconds < carefulClockSecondsFor({ question: first.roundQuestions[roundIndex] }), 'less than the usual clock');
  }
  const swapped = await call('swapChallengeDryRunRound', teacher({ dryRunId, roundIndex: 1 }));
  assert.equal(swapped.roundSeconds, quick((await stored(dryRunId)).roundQuestions[1]));
});
