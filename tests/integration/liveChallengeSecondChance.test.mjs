// Schedule and play a second-chance round against a real Firestore.
//
// HOW TO RUN:  npm run test:challenge-finish
//
// WHY. planSecondChanceRounds is pure and unit-tested: given a miss tally it
// returns which rounds should come back. What had never run is the path that
// acts on that — appending the replays to questionIds, recording which original
// round each one replays, setting the guard that stops a replay of a replay,
// and paying recovery rather than full points when the replay is answered.
//
// The guard is the part worth testing against a database rather than in
// principle. Without it a class that keeps missing questions keeps generating
// replays, and the game never ends — in front of a room of students, during a
// lesson that had ten minutes for it.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { standInClaimNotRequired } from '../platform/helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
// Not undone: this file runs as its own process, and a hook that undoes it can run before tests registered
// after a top-level await.
standInClaimNotRequired();

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../..');
const require = createRequire(import.meta.url);

assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'FIRESTORE_EMULATOR_HOST must be set.');


const requireFunctionsModule = (specifier) => {
  try {
    return require(path.join(repo, 'functions/node_modules', specifier));
  } catch (error) {
    if (error?.code === 'MODULE_NOT_FOUND') {
      throw new Error(
        `${specifier} is not installed. Run \`npm --prefix functions ci\` before this suite — `
        + 'it loads the real Cloud Functions, whose dependencies live in functions/.',
      );
    }
    throw error;
  }
};

const functionsIndex = require(path.join(repo, 'functions/index.js'));
const admin = requireFunctionsModule('firebase-admin');
const mathPath = require(path.join(repo, 'functions/lib/mathPath.js'));
const challenge = await import(path.join(repo, 'functions/shared/liveChallenge.mjs'));
const { classifyAnswerRefusal } = await import(path.join(repo, 'src/platform/liveChallenge/challengeAnswerRefusal.js'));
const db = admin.firestore();

const TEACHER = 'teacher@example.com';
const ROOM = 'second-chance-room';
const MISSER = 'student-missed-it';
const ACER = 'student-got-it';

const teacherRequest = (data) => ({
  auth: { uid: 'teacher-uid', token: { role: 'teacher', email: TEACHER, email_verified: true } },
  data,
  rawRequest: { headers: {} },
});
const studentRequest = (data, studentId) => ({
  auth: { uid: `${studentId}-uid`, token: { role: 'student', studentId, email: `${studentId}@example.com`, email_verified: true } },
  data,
  rawRequest: { headers: {} },
});

const findQuestion = async () => {
  const dir = path.join(repo, 'functions/seeds/pathQuestionBank');
  for (const file of readdirSync(dir).filter((n) => n.endsWith('.json'))) {
    const parsed = JSON.parse(readFileSync(path.join(dir, file), 'utf8'));
    for (const item of (Array.isArray(parsed) ? parsed : (parsed.documents || []))) {
      const instantiated = await mathPath.instantiateQuestion(item, `probe|${item.id}`);
      if (!instantiated?.question) continue;
      if (!mathPath.isChoiceOnlyPathQuestion(instantiated.question)) continue;
      const plan = await mathPath.buildIssuePlan(instantiated.question);
      if (plan?.issuable) return item;
    }
  }
  return null;
};

const authored = await findQuestion();
assert.ok(authored, 'the seed bank must contain an issuable choice question');

const correctAnswerFor = async (roundIndex) => {
  const instantiated = await mathPath.instantiateQuestion(authored, `challenge|${ROOM}|${roundIndex}|${authored.id}`);
  const plan = await mathPath.buildIssuePlan(instantiated.question);
  return plan.privateGrading.fields[0].expected;
};

const SCHEDULED = 2;
const privateRef = db.collection('liveChallengePrivate').doc(ROOM);
const roomRef = db.collection('liveChallengeRooms').doc(ROOM);

const waitForAuthoritativeRoundStart = async () => {
  const room = (await roomRef.get()).data() || {};
  const startsAtMs = room.startsAt?.toMillis?.() || room.roundStartedAt?.toMillis?.() || 0;
  const delayMs = Math.max(0, startsAtMs - Date.now() + 25);
  if (delayMs > 0) await new Promise((resolve) => setTimeout(resolve, delayMs));
};

const addPlayer = async (studentId, playerKey, alias) => {
  await privateRef.collection('players').doc(studentId).set({
    studentId, playerKey, alias, joined: true, joinedAtRound: 0,
    score: 0, correctCount: 0, roundsAnswered: 0, streak: 0, answeredRound: -1,
  });
  await db.collection('liveChallengeInvites').doc(studentId).set({
    roomId: ROOM, playerKey, alias, status: 'running', teacherEmail: TEACHER,
  });
};

await db.recursiveDelete(privateRef).catch(() => {});
await roomRef.delete().catch(() => {});
await db.collection('pathQuestionBank').doc(authored.id).set(authored);
await roomRef.set({
  schemaVersion: 2,
  title: 'Second chance harness',
  teacherEmail: TEACHER,
  status: 'running',
  roundCount: SCHEDULED,
  roundSeconds: 60,
  currentRound: 0,
  roundStartedAt: admin.firestore.Timestamp.fromMillis(Date.now()),
  roundEndsAt: admin.firestore.Timestamp.fromMillis(Date.now() + 600000),
  currentQuestion: { questionInstanceId: `challenge_${ROOM}_r1` },
});
await privateRef.set({
  schemaVersion: 2,
  roomId: ROOM,
  teacherEmail: TEACHER,
  scheduledRoundCount: SCHEDULED,
  questionIds: [authored.id, authored.id],
  roundStandards: { 0: 'texas:A.3(C)', 1: 'texas:A.3(C)' },
  secondChanceOf: {},
});
await addPlayer(MISSER, 'pk-missed', 'Swift Otter');
await addPlayer(ACER, 'pk-aced', 'Bright Heron');

// Nothing entered is not a miss: refused, and the student may still answer.
const blankRefusals = [];
for (const responsePayload of [{}, { responses: { answer: '' } }]) {
  await functionsIndex.submitLiveChallengeResponse.run(studentRequest({ roomId: ROOM, roundIndex: 0, responsePayload }, MISSER))
    .then(() => blankRefusals.push(null), (error) => blankRefusals.push({ code: error.code, message: error.message, outcome: classifyAnswerRefusal(error) }));
}
const misserAfterBlank = (await privateRef.collection('players').doc(MISSER).get()).data();

// Round 0: one student misses it, the other gets it.
await functionsIndex.submitLiveChallengeResponse.run(studentRequest({
  roomId: ROOM, roundIndex: 0, responsePayload: { responses: { answer: 'not-the-answer' } },
}, MISSER));
const acedOriginal = await functionsIndex.submitLiveChallengeResponse.run(studentRequest({
  roomId: ROOM, roundIndex: 0, responsePayload: { responses: { answer: await correctAnswerFor(0) } },
}, ACER));

// Round 1: both correct, so only round 0 is a replay candidate.
// Advance publishes the question before its authoritative start so all devices
// can synchronize. The integration client must honor that same countdown.
await functionsIndex.advanceLiveChallenge.run(teacherRequest({ roomId: ROOM }));
await waitForAuthoritativeRoundStart();
for (const studentId of [MISSER, ACER]) {
  await functionsIndex.submitLiveChallengeResponse.run(studentRequest({
    roomId: ROOM, roundIndex: 1, responsePayload: { responses: { answer: await correctAnswerFor(1) } },
  }, studentId));
}

// Past the end of the scheduled rounds: this is where a replay is scheduled.
const afterScheduled = await functionsIndex.advanceLiveChallenge.run(teacherRequest({ roomId: ROOM }));
await waitForAuthoritativeRoundStart();
const stateAfterPlan = (await privateRef.get()).data();
const roomAfterPlan = (await roomRef.get()).data();

test('an empty answer is refused and the round is still open to that student', () => {
  assert.deepEqual(blankRefusals, [1, 2].map(() => ({ code: 'failed-precondition', message: 'Nothing was entered, so no try was used. Enter an answer first.', outcome: 'nothing-entered' })));
  assert.equal(misserAfterBlank.answeredRound, -1);
  assert.equal(misserAfterBlank.roundsAnswered, 0);
});

test('running past the last scheduled round does not end the game when something was missed', () => {
  assert.notEqual(roomAfterPlan.status, 'finished');
  assert.equal(Number(roomAfterPlan.currentRound), SCHEDULED, 'the replay opens as the next round');
  assert.ok(afterScheduled, 'advance must return the opened round');
});

test('the replay is appended and mapped back to the round it replays', () => {
  assert.equal(stateAfterPlan.questionIds.length, SCHEDULED + 1);
  assert.equal(stateAfterPlan.secondChanceOf[String(SCHEDULED)], 0, 'round 2 replays round 0');
  assert.equal(
    stateAfterPlan.questionIds[SCHEDULED],
    stateAfterPlan.questionIds[0],
    'a replay must be the same question, not a new one',
  );
});

test('only the missed round comes back', () => {
  const replayed = Object.values(stateAfterPlan.secondChanceOf).map(Number);
  assert.deepEqual(replayed, [0], 'round 1 was answered correctly and must not return');
});

test('the original round count is preserved so the report can tell them apart', () => {
  assert.equal(Number(stateAfterPlan.scheduledRoundCount), SCHEDULED);
});

test('the plan is marked done, which is what stops a replay of a replay', () => {
  // Without this a class that keeps missing keeps generating replays and the
  // game never ends, in front of a room, during a lesson with ten minutes for it.
  assert.equal(stateAfterPlan.secondChancePlanned, true);
});

// LC01. A student working on the replay reports how far they have got. A
// replay pays only a FULLY correct answer, so unfinished work is worth nothing
// on the board yet (it used to show up to 1000 and fall to 0 when the answer
// was graded). Asked before either student answers it.
const workingOnReplay = await functionsIndex.reportLiveChallengeProgress.run(studentRequest({
  roomId: ROOM, roundIndex: SCHEDULED, roundVersion: roomAfterPlan.roundVersion, roundToken: roomAfterPlan.roundToken, provisionalPoints: 900,
}, MISSER));
const replayRow = (await roomRef.collection('players').doc('pk-missed').get()).data();

test('work in progress on a replay is worth nothing on the board until the answer is graded', () => {
  assert.equal(workingOnReplay.recorded, true, 'the report is taken');
  assert.equal(workingOnReplay.provisionalPoints, 0, 'and answered with what the work is worth: nothing yet');
  assert.equal(replayRow.provisionalRound, SCHEDULED);
  assert.equal(replayRow.provisionalPoints, 0, 'the public row never carries the 900 the device claimed');
});

// The replay itself, answered correctly by the student who missed it.
const recovered = await functionsIndex.submitLiveChallengeResponse.run(studentRequest({
  roomId: ROOM, roundIndex: SCHEDULED, responsePayload: { responses: { answer: await correctAnswerFor(SCHEDULED) } },
}, MISSER));

test('recovering on a replay pays recovery points, not a fresh full score', () => {
  assert.equal(recovered.isCorrect, true);
  assert.equal(recovered.secondChance, true, 'the round must be recognised as a replay');
  assert.ok(recovered.recoveryPoints > 0, 'the student who came back must be paid something');
  assert.equal(recovered.speedBonus, 0, 'a replay pays no speed bonus');
});

test('a student who was right the first time still outranks one who recovered', async () => {
  // The whole design rests on this. If recovering paid more than being right,
  // missing on purpose would be the winning strategy.
  const confirmed = await functionsIndex.submitLiveChallengeResponse.run(studentRequest({
    roomId: ROOM, roundIndex: SCHEDULED, responsePayload: { responses: { answer: await correctAnswerFor(SCHEDULED) } },
  }, ACER));
  const originalPlusConfirm = acedOriginal.pointsAwarded + confirmed.pointsAwarded;
  assert.ok(
    originalPlusConfirm > recovered.pointsAwarded,
    `being right first (${originalPlusConfirm}) must beat recovering (${recovered.pointsAwarded})`,
  );
});

test('advancing past the replays finishes the game rather than scheduling more', async () => {
  const finished = await functionsIndex.advanceLiveChallenge.run(teacherRequest({ roomId: ROOM }));
  assert.equal(finished.status, 'finished');
  const room = (await roomRef.get()).data();
  assert.equal(room.status, 'finished');
});

test('a game nobody missed ends instead of replaying', async () => {
  const cleanRoom = `${ROOM}-clean`;
  const cleanRef = db.collection('liveChallengeRooms').doc(cleanRoom);
  const cleanPrivate = db.collection('liveChallengePrivate').doc(cleanRoom);
  await db.recursiveDelete(cleanPrivate).catch(() => {});
  await cleanRef.set({
    schemaVersion: 2, title: 'Clean run', teacherEmail: TEACHER, status: 'running',
    roundCount: 1, roundSeconds: 60, currentRound: 0,
  });
  await cleanPrivate.set({
    schemaVersion: 2, roomId: cleanRoom, teacherEmail: TEACHER,
    scheduledRoundCount: 1, questionIds: [authored.id],
    roundStandards: { 0: 'texas:A.3(C)' }, secondChanceOf: {},
  });
  await cleanRef.collection('players').doc('clean-player').set({
    joined: true,
    answeredRound: 0,
    playerKey: 'clean-player',
    score: 1000,
  });
  // The authoritative record every joined player has. Advancing reads round
  // completion from these (inside its transaction), not from the public board.
  await cleanPrivate.collection('players').doc('clean-student').set({
    studentId: 'clean-student', playerKey: 'clean-player', alias: 'Clean Player', joined: true,
    score: 1000, correctCount: 1, roundsAnswered: 1, answeredRound: 0,
    answeredRounds: [0], missedRounds: [],
  });
  const result = await functionsIndex.advanceLiveChallenge.run(teacherRequest({ roomId: cleanRoom }));
  assert.equal(result.status, 'finished', 'a question nobody missed never comes back');
});

test('the replay cap is a real bound, not an aspiration', () => {
  // Pure, but asserted here beside the wiring it protects: the scheduler can
  // never return more replays than the cap however many rounds were missed.
  const roundMisses = Object.fromEntries(Array.from({ length: 20 }, (unused, i) => [String(i), 5]));
  const replays = challenge.planSecondChanceRounds({ roundMisses, scheduledRoundCount: 20 });
  assert.ok(replays.length <= challenge.MAX_SECOND_CHANCE_ROUNDS);
  assert.ok(replays.length > 0);
});
