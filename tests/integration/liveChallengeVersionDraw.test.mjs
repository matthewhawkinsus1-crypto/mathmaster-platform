// WHICH VERSION OF A QUESTION A LIVE ROUND ISSUES, through the four callables
// that draw it, against a real Firestore. Run through `npm run test:challenge-finish`.
//
// A question family holds several versions. Live Challenge asks for no level, and
// the generator read "no level" as level 0, so every round issued the easiest
// version. Now the round's seed chooses. The draw is made four times: when a
// round opens, when a teacher answers a dry run, when a student's work in
// progress is read, and when their answer is graded. All four must land on the
// version that was shown, and never on one a round cannot present.
//
// A second-chance round is the same question at a new round number, so with a
// seed of its own. It must come back as the version its original round showed,
// with new numbers, when it opens and when it is graded.
//
// The shown version is found here without the server's rule: the family is
// issued once for each of its versions with the round's own seed, and the prompt
// the callable returned says which one it was.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(import.meta.url);
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'Run through npm run test:challenge-finish.');

const functionsIndex = require(path.join(repo, 'functions/index.js'));
const admin = require(path.join(repo, 'functions/node_modules/firebase-admin'));
const mathPath = require(path.join(repo, 'functions/lib/mathPath.js'));
const { SOLVER_RACE_CATALOG } = await import(path.join(repo, 'functions/shared/solverRace.mjs'));
const db = admin.firestore();

const TEACHER = 'version-draw-teacher@example.com';
const STUDENT = 'version-draw-student';
const STANDARD = 'VERSIONDRAW1';
const GAMES = 14;
const teacher = (data) => ({ auth: { uid: `${TEACHER}-uid`, token: { role: 'teacher', email: TEACHER, email_verified: true } }, data, rawRequest: { headers: {} } });
const student = (data) => ({ auth: { uid: `${STUDENT}-uid`, token: { role: 'student', studentId: STUDENT, email: `${STUDENT}@example.com`, email_verified: true } }, data, rawRequest: { headers: {} } });

const bank = (course) => JSON.parse(readFileSync(path.join(repo, `functions/seeds/pathQuestionBank/${course}_pathQuestionBank_seed.json`), 'utf8')).documents;
// A table's rows as the bank's release stores them (lib/pathContentCompiler.js): Firestore takes no array in an array.
const stored = (value) => JSON.parse(JSON.stringify(value), (key, entry) => (key === 'rows' && Array.isArray(entry) ? entry.map((row) => (Array.isArray(row) ? { cells: row } : row)) : entry));
const own = (question) => ({ ...stored(question), id: `version-draw-${question.id}`, courseId: 'algebra1', alignmentKeys: [`texas:${STANDARD}`] });
const race = (id) => SOLVER_RACE_CATALOG.find((entry) => entry.id === `solverRace_linearEquation_${id}`);
const { prompt, ...solver } = race('two_step');
// No bank family has versions on the algebra workspace, the one tool whose work
// in progress is graded, so the progress call gets a family made for this file.
const SOLVER = own({
  ...solver, prompt, id: 'solver', familyId: 'solver', dok: 1, difficultyBand: 1,
  variants: ['two_step', 'negative_coefficient', 'both_sides', 'signed_both_sides'].map((id, index) => {
    const { equation, equationLatex, expectedFinalRelation, operationTags, complexityTags } = race(id);
    return { equation, equationLatex, expectedFinalRelation, operationTags, complexityTags, prompt: `${prompt} (${id})`, dok: 1 + (index > 1 ? 1 : 0), difficultyBand: 1 + index };
  }),
});
const FAMILIES = [
  own(bank('algebra1').find((entry) => entry.id === 'mm_A_9B_v2_recover-start')),
  own(bank('algebra2').find((entry) => entry.id === 'mm_A2_4H_v2_downward-opening-strict-between')),
  own(bank('algebra1').find((entry) => entry.id === 'mm_A_10E_v2_reverse-factor-from-root-structure')),
  SOLVER,
];
/** The versions a round cannot present, by their place in the family. */
const UNANSWERABLE = { [FAMILIES[0].id]: 2, [FAMILIES[1].id]: 1 };
const lowestOf = (family) => family.variants.map((variant, index) => [variant.difficultyBand ?? family.difficultyBand, variant.dok ?? family.dok, index]).sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2])[0][2];

const writes = db.batch();
FAMILIES.forEach((family) => writes.set(db.collection('pathQuestionBank').doc(family.id), family));
await writes.commit();

/** Every version of the family as this round's seed would fill it. */
const versionsFor = async (family, seedKey) => Promise.all(family.variants.map(async (variant) => (await mathPath.instantiateQuestion({ ...family, variants: [variant] }, seedKey)).question));
const answerTo = async (question) => {
  const { privateGrading } = await mathPath.buildIssuePlan(question);
  return question.expectedFinalRelation
    ? { raw: { finalRelation: question.expectedFinalRelation } }
    : { responses: Object.fromEntries(privateGrading.fields.map((field) => [field.id, field.expected])) };
};

const rounds = [];
for (let game = 0; game < GAMES; game += 1) {
  const created = await functionsIndex.createChallengeDryRun.run(teacher({ courseId: 'algebra1', standardCode: STANDARD, roundCount: FAMILIES.length, timingMode: 'pace' }));
  const { questionIds } = (await db.collection('liveChallengeDryRuns').doc(created.dryRunId).get()).data();
  for (const [roundIndex, questionId] of questionIds.entries()) {
    const family = FAMILIES.find((entry) => entry.id === questionId);
    const versions = await versionsFor(family, `challenge|${created.dryRunId}|${roundIndex}|${questionId}`);
    const shown = created.rounds[roundIndex].question.prompt;
    rounds.push({ dryRunId: created.dryRunId, questionIds, roundIndex, family, shown, version: versions.findIndex((entry) => entry.prompt === shown), versions });
  }
}

/** The same rounds as a real game: a room with the dry run's id has the same seeds. */
const openRoom = async ({ dryRunId, questionIds, roundIndex, family }) => {
  await db.collection('liveChallengeRooms').doc(dryRunId).set({
    schemaVersion: 2, teacherEmail: TEACHER, status: 'running', currentRound: roundIndex, roundCount: questionIds.length, roundSeconds: 60,
    ...(family === SOLVER ? { challengeMode: 'solverRace' } : {}),
    roundVersion: 1, roundToken: 'token',
    roundStartedAt: admin.firestore.Timestamp.fromMillis(Date.now() - 1000), roundEndsAt: admin.firestore.Timestamp.fromMillis(Date.now() + 600_000),
  });
  await db.collection('liveChallengePrivate').doc(dryRunId).set({ schemaVersion: 2, roomId: dryRunId, teacherEmail: TEACHER, scheduledRoundCount: questionIds.length, questionIds, secondChanceOf: {} });
  await db.collection('liveChallengePrivate').doc(dryRunId).collection('players').doc(STUDENT).set({ studentId: STUDENT, playerKey: 'pk', alias: 'Otter', joined: true, score: 0, correctCount: 0, roundsAnswered: 0, streak: 0, answeredRound: -1 });
  await db.collection('liveChallengeInvites').doc(STUDENT).set({ roomId: dryRunId, playerKey: 'pk', alias: 'Otter', status: 'running', teacherEmail: TEACHER });
  return { roomId: dryRunId, roundIndex, roundVersion: 1, roundToken: 'token' };
};

test('opening a round: the seed chooses the version, not always the easiest, and never one a round cannot present', () => {
  assert.equal(rounds.length, GAMES * FAMILIES.length);
  for (const family of FAMILIES) {
    const drawn = rounds.filter((round) => round.family === family).map((round) => round.version);
    assert.ok(drawn.every((version) => version >= 0), `${family.id}: every round shows one of the family's versions`);
    assert.ok(!drawn.includes(UNANSWERABLE[family.id]), `${family.id}: ${drawn} includes the version no round can present`);
    const answerable = family.variants.length - (family.id in UNANSWERABLE ? 1 : 0);
    if (answerable > 1) assert.ok(drawn.some((version) => version !== lowestOf(family)), `${family.id}: ${GAMES} rounds, always the easiest version`);
  }
});

test('a teacher\'s dry run is graded against the version it showed', async () => {
  for (const round of rounds) {
    const graded = await functionsIndex.gradeChallengeDryRunResponse.run(teacher({ dryRunId: round.dryRunId, roundIndex: round.roundIndex, responsePayload: await answerTo(round.versions[round.version]) }));
    assert.equal(graded.isCorrect, true, `${round.family.id} version ${round.version}: ${round.shown}`);
  }
});

test('a student\'s work in progress is read against the version the round showed', async () => {
  for (const round of rounds.filter((entry) => entry.family === SOLVER)) {
    const identity = await openRoom(round);
    const wrong = round.versions[(round.version + 1) % round.versions.length];
    const other = await functionsIndex.reportLiveChallengeProgress.run(student({ ...identity, responsePayload: await answerTo(wrong) }));
    assert.equal(other.recorded, true);
    assert.notEqual(other.milestoneAccepted, true, 'another version\'s answer earns nothing');
    const report = await functionsIndex.reportLiveChallengeProgress.run(student({ ...identity, responsePayload: await answerTo(round.versions[round.version]) }));
    assert.equal(report.milestoneAccepted, true, `version ${round.version}: ${round.shown}`);
  }
});

test('a student\'s answer is graded against the version the round showed', async () => {
  for (const round of rounds) {
    const identity = await openRoom(round);
    const graded = await functionsIndex.submitLiveChallengeResponse.run(student({ ...identity, submissionId: randomUUID(), responsePayload: await answerTo(round.versions[round.version]), humanElapsedMs: 5_000, connectionQuality: 'synchronized' }));
    assert.equal(graded.isCorrect, true, `${round.family.id} version ${round.version}: ${round.shown}`);
  }
});

test('a second-chance round has the version of the round it replays, with numbers of its own, opened and graded', async () => {
  const scheduled = FAMILIES.length;
  let elsewhere = 0;
  let renumbered = 0;
  for (const round of rounds.filter((entry) => entry.family !== SOLVER)) {
    const { dryRunId: roomId, questionIds, roundIndex, family } = round;
    // The last scheduled round is over, and the student missed only this one.
    await openRoom({ ...round, roundIndex: scheduled - 1 });
    const privateRef = db.collection('liveChallengePrivate').doc(roomId);
    await privateRef.collection('players').doc(STUDENT).set({ answeredRound: scheduled - 1, roundsAnswered: scheduled, answeredRounds: questionIds.map((id, index) => index), missedRounds: [roundIndex] }, { merge: true });
    await functionsIndex.advanceLiveChallenge.run(teacher({ roomId }));
    assert.deepEqual((await privateRef.get()).data().secondChanceOf, { [scheduled]: roundIndex });

    const roomRef = db.collection('liveChallengeRooms').doc(roomId);
    const room = (await roomRef.get()).data();
    assert.equal(room.currentRound, scheduled);
    const replaySeed = `challenge|${roomId}|${scheduled}|${family.id}`;
    const versions = await versionsFor(family, replaySeed);
    const expected = versions[round.version];
    assert.equal(room.currentQuestion.prompt, expected.prompt, `${family.id}: round ${roundIndex + 1} showed version ${round.version}`);
    if (expected.prompt !== round.shown) renumbered += 1;
    if ((await mathPath.instantiateQuestion(family, replaySeed)).question.prompt !== expected.prompt) elsewhere += 1;

    await roomRef.set({ startsAt: admin.firestore.Timestamp.fromMillis(Date.now() - 1000), roundStartedAt: admin.firestore.Timestamp.fromMillis(Date.now() - 1000) }, { merge: true });
    const graded = await functionsIndex.submitLiveChallengeResponse.run(student({ roomId, roundIndex: scheduled, roundVersion: room.roundVersion, roundToken: room.roundToken, submissionId: randomUUID(), responsePayload: await answerTo(expected), humanElapsedMs: 5_000, connectionQuality: 'synchronized' }));
    assert.equal(graded.secondChance, true);
    assert.equal(graded.isCorrect, true, `${family.id} version ${round.version}, replayed: ${expected.prompt}`);
  }
  assert.ok(renumbered > 0, 'a replay has numbers of its own');
  assert.ok(elsewhere > 5, `only ${elsewhere} replays would have changed version by their own seed: this test proves nothing`);
});
