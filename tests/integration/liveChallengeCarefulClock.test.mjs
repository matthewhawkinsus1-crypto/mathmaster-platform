// A ROUND'S CLOCK FROM ITS QUESTION (LIVE_CHALLENGE_CAREFUL_CLOCK), through the
// callables a teacher and a student use, against a real Firestore. Run through
// `npm run test:challenge-finish`.
//
// A standard whose only questions are multi-step Algebra II ones: off, a timed
// game of them is refused, as on main; on, it is played, each round runs its own
// question's time, and an answer in a round longer than two minutes is paid for
// speed over that whole round.

import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(import.meta.url);
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'Run through npm run test:challenge-finish.');

const functionsIndex = require(path.join(repo, 'functions/index.js'));
const admin = require(path.join(repo, 'functions/node_modules/firebase-admin'));
const mathPath = require(path.join(repo, 'functions/lib/mathPath.js'));
const { carefulClockSecondsFor } = await import(path.join(repo, 'functions/shared/liveChallengeRoundTiming.mjs'));
const db = admin.firestore();

const TEACHER = 'careful-clock-teacher@example.com';
const STUDENT = 'careful-clock-student';
const CLASS_ID = 'careful-clock-class';
const STANDARD = 'CAREFULCLOCK1';
const teacher = (data) => ({ auth: { uid: `${TEACHER}-uid`, token: { role: 'teacher', email: TEACHER, email_verified: true } }, data, rawRequest: { headers: {} } });
const student = (data) => ({ auth: { uid: `${STUDENT}-uid`, token: { role: 'student', studentId: STUDENT, email: `${STUDENT}@example.com`, email_verified: true } }, data, rawRequest: { headers: {} } });
const call = (name, request) => functionsIndex[name].run(request);
const turn = (on) => { if (on) globalThis.__LIVE_CHALLENGE_CAREFUL_CLOCK__ = true; else delete globalThis.__LIVE_CHALLENGE_CAREFUL_CLOCK__; };
after(() => turn(false));

const bank = JSON.parse(readFileSync(path.join(repo, 'functions/seeds/pathQuestionBank/algebra2_pathQuestionBank_seed.json'), 'utf8')).documents;
// A table's rows as the bank's release stores them: Firestore takes no array in an array.
const stored = (value) => JSON.parse(JSON.stringify(value), (key, entry) => (key === 'rows' && Array.isArray(entry) ? entry.map((row) => (Array.isArray(row) ? { cells: row } : row)) : entry));
// Four with one version each, the longest first (200 seconds).
const questions = bank.filter((entry) => entry.dok === 3 && !entry.variants?.length)
  .sort((a, b) => carefulClockSecondsFor({ question: b }) - carefulClockSecondsFor({ question: a })).slice(0, 4)
  .map((entry) => ({ ...stored(entry), id: `careful-${entry.id}`, active: true, courseId: 'algebra2', alignmentKeys: [`texas:${STANDARD}`] }));
await Promise.all(questions.map((question) => db.collection('pathQuestionBank').doc(question.id).set(question)));
// Stamped with the district as the backfill stamps every class; the roster rows name its teacher, as the server writes them.
await db.collection('classes').doc(CLASS_ID).set({ [DISTRICT_FIELD]: resolveDistrictProfile().id, teacherOfRecord: TEACHER, status: 'active', course: 'algebra2', period: CLASS_ID, name: 'Careful clock' });
await db.collection('grades').doc(STUDENT).set({ assignedTeacherEmail: TEACHER, classId: CLASS_ID, classPeriod: CLASS_ID, firstName: 'Clock', lastName: 'Student' });

const setup = { classId: CLASS_ID, courseId: 'algebra2', standardCode: STANDARD, roundCount: 3, roundSeconds: 45, timingMode: 'timed' };
const refusalOf = (promise) => promise.then(() => null, (error) => error);
const issuedBy = async (id, roundIndex, questionId) => (await mathPath.instantiateQuestion(stored(questions.find((entry) => entry.id === questionId)), `challenge|${id}|${roundIndex}|${questionId}`)).question;

test('off: a timed game of multi-step questions is refused, as on main', async () => {
  turn(false);
  for (const name of ['createLiveChallenge', 'createChallengeDryRun']) {
    const error = await refusalOf(call(name, teacher(setup)));
    assert.match(String(error?.message), /Only 0 of these questions fit 45-second rounds/, name);
  }
});

test('on: the dry run is offered, and each round names its own seconds, a swapped one too', async () => {
  turn(true);
  const dryRun = await call('createChallengeDryRun', teacher(setup));
  assert.equal(dryRun.rounds.length, 3);
  const idsOf = async () => (await db.collection('liveChallengeDryRuns').doc(dryRun.dryRunId).get()).data().questionIds;
  for (const round of dryRun.rounds) {
    const issued = await issuedBy(dryRun.dryRunId, round.roundIndex, (await idsOf())[round.roundIndex]);
    assert.equal(round.roundSeconds, carefulClockSecondsFor({ question: issued }));
    assert.ok(round.roundSeconds >= 90);
  }
  const swapped = await call('swapChallengeDryRunRound', teacher({ dryRunId: dryRun.dryRunId, roundIndex: 1 }));
  assert.equal(swapped.roundSeconds, carefulClockSecondsFor({ question: await issuedBy(dryRun.dryRunId, 1, (await idsOf())[1]) }));
});

test('on: the game is played, on the question\'s clock, and speed is paid over the whole round', async () => {
  turn(true);
  const { roomId } = await call('createLiveChallenge', teacher(setup));
  const roomRef = db.collection('liveChallengeRooms').doc(roomId);
  const privateRef = db.collection('liveChallengePrivate').doc(roomId);
  // The longest question first, so the first round is over two minutes.
  const { questionIds } = (await privateRef.get()).data();
  await privateRef.update({ questionIds: [questions[0].id, ...questionIds.filter((id) => id !== questions[0].id)].slice(0, 3) });
  await call('joinLiveChallenge', student({ roomId }));
  await call('startLiveChallenge', teacher({ roomId }));

  const room = (await roomRef.get()).data();
  const issued = await issuedBy(roomId, 0, questions[0].id);
  const seconds = carefulClockSecondsFor({ question: issued });
  assert.ok(seconds > 120, `${seconds} seconds`);
  assert.equal(room.activeRoundSeconds, seconds);
  assert.equal(room.roundSeconds, 45, 'the teacher\'s own setting is kept');
  assert.equal(room.endsAt.toMillis() - room.startsAt.toMillis(), seconds * 1000);

  // Move the round's start back 130 seconds: past the setting's old limit of 120.
  const startsAt = admin.firestore.Timestamp.fromMillis(Date.now() - 130_000);
  const endsAt = admin.firestore.Timestamp.fromMillis(startsAt.toMillis() + seconds * 1000);
  await roomRef.update({ startsAt, roundStartedAt: startsAt, endsAt, roundEndsAt: endsAt });
  // The switch going off mid-round does not change the round that is open.
  turn(false);
  const { privateGrading } = await mathPath.buildIssuePlan(issued);
  const answered = await call('submitLiveChallengeResponse', student({
    roomId, roundIndex: 0, roundVersion: room.roundVersion, roundToken: room.roundToken, submissionId: randomUUID(),
    responsePayload: { responses: Object.fromEntries(privateGrading.fields.map((field) => [field.id, field.expected])) },
    humanElapsedMs: 130_000, connectionQuality: 'synchronized',
  }));
  assert.equal(answered.isCorrect, true);
  // Accuracy First pays up to 200 for speed (20%), falling evenly to the bell.
  const expected = 200 * (seconds - 130) / seconds;
  assert.ok(Math.abs(answered.speedBonus - expected) <= 3, `speed bonus ${answered.speedBonus}, about ${Math.round(expected)} expected (0 if the round were cut to 120)`);
});
