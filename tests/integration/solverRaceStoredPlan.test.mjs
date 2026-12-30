// A SOLVER RACE ROOM PLAYS THE ROUNDS IT STORED, WHATEVER THE GENERATOR DEALS NOW.
// Run through `npm run test:challenge-finish`.
//
// SOLVER-RACE-VARIETY changes what any seed deals (the order of the
// structures, the right sides of three structures, no `1*`). A room is
// planned once, at creation, and its rounds are stored in its private state
// (`roundQuestions`); every round is opened from that stored question
// (prepareLiveChallengeRoundOpening). So a room created before a release plays
// out exactly as planned. This test stores rounds as the generator of main
// 0d9823305 dealt them (`x/6 = 9/6`, `5*x-7 = 1*x-31`, without the slice
// SOLVER-RACE-DONE-AT-ISOLATION flags), starts the room through the real
// callables, and checks that the stored equation is the one on screen and that
// its answer is credited.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { standInClaimNotRequired } from '../platform/helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
// Not undone: this file runs as its own process, and a hook that undoes it can run before tests registered
// after a top-level await.
standInClaimNotRequired();

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(import.meta.url);
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'Run through npm run test:challenge-finish.');

const functionsIndex = require(path.join(repo, 'functions/index.js'));
const admin = require(path.join(repo, 'functions/node_modules/firebase-admin'));
const { SOLVER_RACE_CATALOG } = await import('../../functions/shared/solverRace.mjs');
const db = admin.firestore();

// Unique to this file: the integration files share one emulator in parallel.
const TEACHER = 'stored-plan-teacher@example.com';
const CLASS_ID = 'stored-plan-class';
const STUDENT = 'stored-plan-s01';

const teacher = (data) => ({
  auth: { uid: `${TEACHER}-uid`, token: { role: 'teacher', email: TEACHER, email_verified: true } },
  data,
  rawRequest: { headers: {} },
});
const student = (studentId, data) => ({
  auth: { uid: `${studentId}-uid`, token: { role: 'student', studentId, email: `${studentId}@example.com`, email_verified: true } },
  data,
  rawRequest: { headers: {} },
});
const call = (name, request) => functionsIndex[name].run(request);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const roomRef = (roomId) => db.collection('liveChallengeRooms').doc(roomId);
const privateRef = (roomId) => db.collection('liveChallengePrivate').doc(roomId);
const roomOf = async (roomId) => (await roomRef(roomId).get()).data() || {};

// Stamped with the district as the backfill stamps every class; the roster rows name its teacher, as the server writes them.
await db.collection('classes').doc(CLASS_ID).set({ [DISTRICT_FIELD]: resolveDistrictProfile().id, teacherOfRecord: TEACHER, status: 'active', course: 'algebra1', period: '3', name: 'Period 3' });
await db.collection('grades').doc(STUDENT).set({
  assignedTeacherEmail: TEACHER, classId: CLASS_ID, classPeriod: '3', firstName: 'Stored', lastName: 'Plan',
});

// A round exactly as main 0d9823305 dealt it: the catalogue entry of its day
// (no representSolution or verifyCandidates), the answer-revealing right side.
const storedOnMain = (suffix, equation, expectedFinalRelation, roundIndex) => {
  const entry = { ...SOLVER_RACE_CATALOG.find((candidate) => candidate.id === `solverRace_${suffix}`) };
  delete entry.representSolution;
  delete entry.verifyCandidates;
  return {
    ...entry, equation, equationLatex: equation, expectedFinalRelation,
    id: `${entry.familyId}_r${roundIndex + 1}`, solverRaceRound: roundIndex, solverRaceStage: entry.difficultyBand,
  };
};

test('a room created before SOLVER-RACE-VARIETY opens its stored round, not a new draw, and credits its answer', async () => {
  const created = await call('createLiveChallenge', teacher({
    classId: CLASS_ID, courseId: 'algebra1', challengeMode: 'solverRace', solverRaceFocus: 'linearEquation', solverRaceDifficulty: 'foundation', roundCount: 3, roundSeconds: 60,
  }));
  const roomId = created.roomId;
  const planned = (await privateRef(roomId).get()).data();
  const stored = [
    storedOnMain('linearEquation_divide', 'x/6 = 9/6', 'x = 9', 0),
    storedOnMain('linearEquation_both_sides', '5*x-7 = 1*x-31', 'x = -6', 1),
    storedOnMain('linearEquation_divide', 'x/4 = 8/4', 'x = 8', 2),
  ];
  // The room's stored plan, as a room live at the release holds it.
  await privateRef(roomId).update({ roundQuestions: stored, questionIds: planned.questionIds.map((_, index) => stored[index].id) });

  await call('joinLiveChallenge', student(STUDENT, { roomId }));
  await call('startLiveChallenge', teacher({ roomId }));
  const room = await roomOf(roomId);
  await sleep(Math.max(0, (room.startsAt?.toMillis?.() || 0) - Date.now() + 30));

  const shown = room.currentQuestion || {};
  const tool = shown.tool || shown.toolPayload?.tool || {};
  assert.equal(tool.equation, 'x/6 = 9/6', 'the stored equation is the one dealt, not a new draw');
  assert.ok(!('representSolution' in tool) && !('verifyCandidates' in tool), 'the stored question as it was: no flag added on the way');

  const identity = { roomId, roundIndex: room.currentRound, roundVersion: room.roundVersion, roundToken: room.roundToken };
  const result = await call('submitLiveChallengeResponse', student(STUDENT, {
    ...identity, submissionId: randomUUID(), responsePayload: { raw: { finalEquation: ' x = 9' } }, humanElapsedMs: 6_000, connectionQuality: 'synchronized',
  }));
  assert.equal(result.isCorrect, true, `the stored answer is credited: ${JSON.stringify(result).slice(0, 300)}`);
});
