// Option B against a real Firestore emulator.
//
// The unit tests prove the arithmetic. This file proves the room configuration,
// the scoring strategy's native speed setting and the legacy trigger's
// idempotency marker actually cooperate with the real submit callable and the
// stored leaderboard state.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readdirSync, readFileSync } from 'node:fs';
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

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, '../..');
const require = createRequire(import.meta.url);

assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'FIRESTORE_EMULATOR_HOST must be set.');

const requireFunctionsModule = (specifier) => {
  try {
    return require(path.join(repo, 'functions/node_modules', specifier));
  } catch (error) {
    if (error?.code === 'MODULE_NOT_FOUND') {
      throw new Error(`${specifier} is not installed. Run \`npm --prefix functions ci\` before this suite.`);
    }
    throw error;
  }
};

const functionsEntry = require(path.join(repo, 'functions/entry.js'));
const admin = requireFunctionsModule('firebase-admin');
const mathPath = require(path.join(repo, 'functions/lib/mathPath.js'));
const db = admin.firestore();

const TEACHER = 'option-b-teacher@example.com';
const ROOM = 'option-b-experience-room';
const STUDENT = 'option-b-student';
const PLAYER_KEY = 'option-b-public-player';
const CLASS_ID = 'option-b-class';

const teacherRequest = (data) => ({
  auth: { uid: 'option-b-teacher-uid', token: { role: 'teacher', email: TEACHER, email_verified: true } },
  data,
  rawRequest: { headers: {} },
});

const studentRequest = (data) => ({
  auth: { uid: 'option-b-student-uid', token: { role: 'student', studentId: STUDENT, email: `${STUDENT}@example.com`, email_verified: true } },
  data,
  rawRequest: { headers: {} },
});

const findQuestion = async () => {
  const dir = path.join(repo, 'functions/seeds/pathQuestionBank');
  for (const file of readdirSync(dir).filter((name) => name.endsWith('.json'))) {
    const parsed = JSON.parse(readFileSync(path.join(dir, file), 'utf8'));
    const items = Array.isArray(parsed) ? parsed : (parsed.documents || []);
    for (const item of items) {
      const instantiated = await mathPath.instantiateQuestion(item, `option-b-probe|${item.id}`);
      if (!instantiated?.question || !mathPath.isChoiceOnlyPathQuestion(instantiated.question)) continue;
      const plan = await mathPath.buildIssuePlan(instantiated.question);
      if (plan?.issuable) return item;
    }
  }
  return null;
};

const authored = await findQuestion();
assert.ok(authored, 'the seed bank must contain an issuable choice question');

const correctAnswer = async () => {
  const instantiated = await mathPath.instantiateQuestion(authored, `challenge|${ROOM}|0|${authored.id}`);
  const plan = await mathPath.buildIssuePlan(instantiated.question);
  return plan.privateGrading.fields[0].expected;
};

const seed = async () => {
  await db.recursiveDelete(db.collection('liveChallengeRooms').doc(ROOM)).catch(() => {});
  await db.recursiveDelete(db.collection('liveChallengePrivate').doc(ROOM)).catch(() => {});
  await db.collection('liveChallengeExperience').doc(ROOM).delete().catch(() => {});
  await db.collection('liveChallengeInvites').doc(STUDENT).delete().catch(() => {});
  await db.collection('grades').doc(STUDENT).delete().catch(() => {});
  await db.collection('pathQuestionBank').doc(authored.id).set(authored);

  const now = Date.now();
  await db.collection('liveChallengeRooms').doc(ROOM).set({
    schemaVersion: 2,
    title: 'Option B experience harness',
    teacherEmail: TEACHER,
    status: 'running',
    roundCount: 1,
    scheduledRoundCount: 1,
    roundSeconds: 60,
    currentRound: 0,
    roundStartedAt: admin.firestore.Timestamp.fromMillis(now),
    // Re-anchored to the moment of the answer below; see there.
    roundEndsAt: admin.firestore.Timestamp.fromMillis(now + 600000),
    currentQuestion: { questionInstanceId: `challenge_${ROOM}_r1` },
  });
  await db.collection('liveChallengePrivate').doc(ROOM).set({
    schemaVersion: 2,
    roomId: ROOM,
    teacherEmail: TEACHER,
    scheduledRoundCount: 1,
    questionIds: [authored.id],
    roundStandards: { 0: 'texas:A.3(C)' },
    secondChanceOf: {},
  });
  await db.collection('liveChallengePrivate').doc(ROOM).collection('players').doc(STUDENT).set({
    studentId: STUDENT,
    playerKey: PLAYER_KEY,
    alias: 'Prime Falcon 17',
    joined: true,
    score: 0,
    correctCount: 0,
    roundsAnswered: 0,
    streak: 0,
    answeredRound: -1,
  });
  await db.collection('liveChallengeRooms').doc(ROOM).collection('players').doc(PLAYER_KEY).set({
    playerKey: PLAYER_KEY,
    alias: 'Prime Falcon 17',
    score: 0,
    correctCount: 0,
    streak: 0,
    answeredRound: -1,
  });
  await db.collection('liveChallengeInvites').doc(STUDENT).set({
    roomId: ROOM,
    playerKey: PLAYER_KEY,
    alias: 'Prime Falcon 17',
    status: 'running',
    teacherEmail: TEACHER,
  });
  // The student's class, stamped with the district as the backfill stamps every class, and the row naming its teacher,
  // as the server writes it: with R2 on, a student's district is their class's (districtRequest.js studentRecordFromClass).
  await db.collection('classes').doc(CLASS_ID).set({ [DISTRICT_FIELD]: resolveDistrictProfile().id, teacherOfRecord: TEACHER, status: 'active', name: 'Option B class' });
  await db.collection('grades').doc(STUDENT).set({
    studentId: STUDENT,
    firstName: 'Ada',
    lastName: 'Lovelace',
    classId: CLASS_ID,
    assignedTeacherEmail: TEACHER,
  });
};

await seed();

const configured = await functionsEntry.configureLiveChallengeExperience.run(teacherRequest({
  roomId: ROOM,
  speedInfluencePercent: 20,
  playerDisplayMode: 'firstLastInitial',
}));

const privateAfterConfig = (await db.collection('liveChallengePrivate').doc(ROOM).collection('players').doc(STUDENT).get()).data();
const publicAfterConfig = (await db.collection('liveChallengeRooms').doc(ROOM).collection('players').doc(PLAYER_KEY).get()).data();
const inviteAfterConfig = (await db.collection('liveChallengeInvites').doc(STUDENT).get()).data();

test('teacher room configuration persists the 20% speed policy', () => {
  assert.equal(configured.speedInfluencePercent, 20);
  assert.equal(configured.playerDisplayMode, 'firstLastInitial');
});

test('selected public identity is applied without losing the generated code name', () => {
  assert.equal(privateAfterConfig.alias, 'Ada L.');
  assert.equal(privateAfterConfig.codeAlias, 'Prime Falcon 17');
  assert.equal(publicAfterConfig.alias, 'Ada L.');
  assert.equal(inviteAfterConfig.alias, 'Ada L.');
  assert.equal(publicAfterConfig.studentId, undefined, 'public leaderboard must not receive the roster id');
});

// Speed is scored from the round's start in one-second buckets, so the full
// speed component needs the answer to arrive within a second of the start.
// Measured from seeding, that included configuration and answer-key work —
// and, with the other integration suites sharing the emulator in parallel, it
// sometimes took longer, paying 196 instead of 200. Start the round at the
// moment of answering, so the elapsed time is the submit's own latency.
const answer = await correctAnswer();
await db.collection('liveChallengeRooms').doc(ROOM).set({
  roundStartedAt: admin.firestore.Timestamp.fromMillis(Date.now()),
}, { merge: true });
const correct = await functionsEntry.submitLiveChallengeResponse.run(studentRequest({
  roomId: ROOM,
  roundIndex: 0,
  responsePayload: { responses: { answer } },
}));
const privateAfterSubmit = (await db.collection('liveChallengePrivate').doc(ROOM).collection('players').doc(STUDENT).get()).data();
const publicAfterSubmit = (await db.collection('liveChallengeRooms').doc(ROOM).collection('players').doc(PLAYER_KEY).get()).data();

test('Standard 20% speed is returned synchronously and stored on both leaderboards', () => {
  assert.equal(correct.isCorrect, true);
  assert.equal(correct.speedBonus, 200);
  assert.equal(correct.pointsAwarded, 1200);
  assert.equal(correct.totalScore, 1200);
  assert.equal(privateAfterSubmit.score, 1200);
  assert.equal(publicAfterSubmit.score, 1200);
});

test('the scoring strategy applies the 20% setting where the points are computed', () => {
  // Speed used to be rescaled AFTER the scorer returned, with a +100 delta
  // recorded as experienceSpeedAdjustment. The strategy now scales it
  // natively, and the receipt records both scales so an audit can see it.
  const receipt = privateAfterSubmit.submissionReceipts?.[correct.submissionId];
  assert.ok(receipt, 'the response receipt exists under its submission id');
  assert.equal(receipt.speedInfluencePercent, 20);
  assert.equal(receipt.legacySpeedBonus, 100, 'the mature 100-point scale');
  assert.equal(receipt.speedBonus, 200, 'rescaled to the room setting');
  assert.equal(receipt.pointsAwarded, 1200);
  // Nothing is left for the post-hoc path to add, and the round says so.
  assert.equal(privateAfterSubmit.experienceSpeedAdjustedRound, 0);
  assert.equal(privateAfterSubmit.experienceSpeedAdjustment, 0);
});

// The post-hoc speed trigger that used to be fired here with a base-shaped write
// is retired (LC23): the strategy paid the speed at submit, every submission
// marked its round, and the trigger returned before touching it on every write.
// Nothing is left to re-fire. (The marker is still written, above, for as long
// as the deployed copy of the trigger exists in production.)
test('nothing exported by the entry point can pay the configured speed bonus a second time', async () => {
  assert.equal(functionsEntry.adjustLiveChallengeExperienceScore, undefined, 'the retired trigger is not exported');
  const afterwards = (await db.collection('liveChallengePrivate').doc(ROOM).collection('players').doc(STUDENT).get()).data();
  assert.equal(afterwards.score, 1200);
  assert.equal(afterwards.experienceSpeedAdjustedRound, 0);
  assert.equal(afterwards.experienceSpeedAdjustment, 0);
});

test('another teacher cannot change this room experience', async () => {
  const error = await functionsEntry.configureLiveChallengeExperience.run({
    ...teacherRequest({ roomId: ROOM, speedInfluencePercent: 35, playerDisplayMode: 'fullName' }),
    auth: { uid: 'other-teacher', token: { role: 'teacher', email: 'other@example.com', email_verified: true } },
  }).then(() => null, (caught) => caught);
  assert.ok(error);
  assert.equal(error.code, 'permission-denied');
});
