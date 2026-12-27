// GUESSING DOES NOT PAY (LIVE_CHALLENGE_FAIR_GUESSING), through the callables a
// teacher and a student use, against a real Firestore. Run through
// `npm run test:challenge-finish`.
//
// What only a database shows: a room keeps the rule it was made with in its own
// settings, public and private, so its items, its marks and its result follow
// it, also after the switch is turned off in the middle of the game; a room made
// while it is off carries nothing of it.

import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(import.meta.url);
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'Run through npm run test:challenge-finish.');

const functionsIndex = require(path.join(repo, 'functions/index.js'));
const rush = await import('../../functions/shared/graphFeatureRush.mjs');
const admin = require(path.join(repo, 'functions/node_modules/firebase-admin'));
const db = admin.firestore();

const TEACHER = 'fair-guessing-teacher@example.com';
const STUDENT = 'fair-guessing-student';
const CLASS_ID = 'fair-guessing-class';
const teacher = (data) => ({ auth: { uid: `${TEACHER}-uid`, token: { role: 'teacher', email: TEACHER, email_verified: true } }, data, rawRequest: { headers: {} } });
const student = (data) => ({ auth: { uid: `${STUDENT}-uid`, token: { role: 'student', studentId: STUDENT, email: `${STUDENT}@example.com`, email_verified: true } }, data, rawRequest: { headers: {} } });
const call = (name, request) => functionsIndex[name].run(request);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const turn = (on) => { if (on) globalThis.__LIVE_CHALLENGE_FAIR_GUESSING__ = true; else delete globalThis.__LIVE_CHALLENGE_FAIR_GUESSING__; };
after(() => turn(false));

// Stamped with the district as the backfill stamps every class; the roster rows name its teacher, as the server writes them.
await db.collection('classes').doc(CLASS_ID).set({ [DISTRICT_FIELD]: resolveDistrictProfile().id, teacherOfRecord: TEACHER, status: 'active', course: 'algebra1', period: '2', name: 'Fair guessing' });
await db.collection('grades').doc(STUDENT).set({ assignedTeacherEmail: TEACHER, classId: CLASS_ID, classPeriod: '2', firstName: 'Fair', lastName: 'Student' });

const roomRef = (roomId) => db.collection('liveChallengeRooms').doc(roomId);
const roomOf = async (roomId) => (await roomRef(roomId).get()).data();
const receiptsOf = async (roomId) => Object.values((await db.collection('liveChallengePrivate').doc(roomId).collection('players').doc(STUDENT).get()).data()?.submissionReceipts || {})
  .sort((left, right) => left.sequence - right.sequence);
const identityOf = async (roomId) => {
  const room = await roomOf(roomId);
  return { roomId, roundIndex: room.currentRound, roundVersion: room.roundVersion, roundToken: room.roundToken };
};
const begin = async (settings) => {
  const { roomId } = await call('createLiveChallenge', teacher({ classId: CLASS_ID, courseId: 'algebra1', roundCount: 1, roundSeconds: 90, ...settings }));
  await call('joinLiveChallenge', student({ roomId }));
  await call('startLiveChallenge', teacher({ roomId }));
  const room = await roomOf(roomId);
  await sleep(Math.max(0, room.startsAt.toMillis() - Date.now() + 30));
  return roomId;
};
const finish = async (roomId) => {
  const { roundIndex, roundVersion } = await identityOf(roomId);
  await call('closeLiveChallengeRound', teacher({ roomId, expectedRoundIndex: roundIndex, expectedRoundVersion: roundVersion, force: true }));
  const played = (await db.collection('liveChallengePrivate').doc(roomId).collection('players').doc(STUDENT).get()).data();
  const closed = await identityOf(roomId);
  await call('advanceLiveChallenge', teacher({ roomId, expectedRoundIndex: closed.roundIndex, expectedRoundVersion: closed.roundVersion }));
  return played;
};

const SYSTEMS = { challengeMode: 'systemsRush', systemsRush: { questions: ['solution'], kinds: ['slanted', 'cannotDetermine'], difficulty: 'standard' }, scoringStrategyId: 'correctCount' };
const itemsOf = async (roomId) => (await call('getGraphFeatureRushRound', student({ ...(await identityOf(roomId)), count: 8 }))).questions;
const answer = async (roomId, attempts) => call('submitGraphFeatureRushAttempts', student({ ...(await identityOf(roomId)), attempts }));
const pace = async (roomId, questionIndex) => {
  const [room, private_] = await Promise.all([roomOf(roomId), db.collection('liveChallengePrivate').doc(roomId).collection('players').doc(STUDENT).get()]);
  const due = room.startsAt.toMillis() + rush.rushNextAttemptRequiredMs({ receipts: private_.data()?.submissionReceipts || {}, roundIndex: 0, questionIndex }) + 50;
  await sleep(Math.max(0, due - Date.now()));
};
const press = (question, kind) => ({ attemptId: randomUUID(), questionIndex: question.questionIndex, kind, clientElapsedMs: 4_000 });
const tap = (question, point) => ({ ...press(question, 'tap'), x: point.x, y: point.y, tolerance: { x: 0.4, y: 0.4 }, pointer: 'touch' });
const corner = (question) => tap(question, { x: question.view.xMin + 0.1, y: question.view.yMax - 0.1 });
const rightOf = (question) => (question.targets.length ? tap(question, question.targets[0]) : press(question, question.answerPress || 'dne'));

test('off, as shipped: a systems room is made as on main, with nothing of the rule in it', async () => {
  turn(false);
  const roomId = await begin(SYSTEMS);
  assert.equal((await roomOf(roomId)).systemsRush.config.guessRule, undefined);
  const [first] = await itemsOf(roomId);
  assert.ok(!('tries' in first) && !('waitMs' in first) && !('guessRule' in first));
  await answer(roomId, [corner(first)]);
  await pace(roomId, 0);
  const { verdicts } = await answer(roomId, [rightOf(first)]);
  assert.equal(verdicts[0].verdict, 'hit');
  assert.deepEqual((await receiptsOf(roomId)).map((receipt) => [receipt.pointsAwarded, receipt.guessRule]), [[0, undefined], [1, undefined]]);
  await finish(roomId);
});

test('on: two tries, half on the second, a wrong press ends the item with a wait, and the room keeps the rule when the switch goes off', async () => {
  turn(true);
  const roomId = await begin(SYSTEMS);
  const room = await roomOf(roomId);
  assert.equal(room.systemsRush.config.guessRule, 'twoTries');
  const items = await itemsOf(roomId);
  assert.ok(items.every((item) => item.tries === 2 && item.waitMs >= 3_000 && item.waitMs <= 10_000));

  // The switch goes off now. The game in progress does not change under the class.
  turn(false);
  const plan = [
    (item) => [corner(item), rightOf(item)],
    (item) => [press(item, item.targets.length || item.answerPress !== 'undetermined' ? 'undetermined' : 'dne')],
    (item) => [rightOf(item)],
  ];
  const seen = [];
  for (const [index, steps] of plan.entries()) {
    const item = items.find((entry) => entry.questionIndex === index);
    assert.ok(item, `item ${index}`);
    for (const attempt of steps(item)) {
      await pace(roomId, index);
      seen.push((await answer(roomId, [attempt])).verdicts[0]);
    }
  }
  assert.deepEqual(seen.map((entry) => entry.verdict), ['miss', 'hit', 'miss', 'hit']);
  assert.equal(seen[2].autoSkipped, true, 'one press, one try');
  const receipts = await receiptsOf(roomId);
  assert.deepEqual(receipts.map((receipt) => receipt.pointsAwarded), [0, 1, 0, 2]);
  assert.equal(receipts[2].waitMs, items.find((item) => item.questionIndex === 1).waitMs);
  assert.equal((await finish(roomId)).score, 3, 'nothing was taken off for two misses');
  let report = null;
  for (let wait = 0; wait < 50 && !report; wait += 1) {
    report = (await db.collection('liveChallengeReports').doc(roomId).get()).data() || null;
    if (!report) await sleep(100);
  }
  const { systemsRush } = report;
  assert.deepEqual([systemsRush.graphsCompleted, systemsRush.skipped, systemsRush.attempts, systemsRush.accuracyPercent], [2, 1, 4, 50], JSON.stringify(systemsRush));
});

test('on: Graph the Line in a rush never deals a choice, whatever was asked for, and says two tries', async () => {
  turn(true);
  const roomId = await begin({ challengeMode: 'lineGraphRush', lineGraph: { itemTypes: ['graph', 'name'], forms: ['slopeIntercept'], specialLines: true, nameStyle: 'choice', triesPerItem: 0, difficulty: 'easy' } });
  const { config } = (await roomOf(roomId)).lineGraph;
  assert.deepEqual([config.guessRule, config.nameStyle, config.triesPerItem], ['twoTries', 'build', 2]);
  const { questions } = await call('getLineGraphRound', student({ ...(await identityOf(roomId)), count: 8 }));
  assert.ok(questions.length >= 6 && questions.every((item) => item.answerStyle !== 'choice'));
  await finish(roomId);
});

test('Graph the Line: while the class plays, the race is ranked by the points its result pays', async () => {
  const { latticePointsInView } = await import('../../functions/shared/lineGraphMath.mjs');
  const { rushRaceRows } = await import('../../src/platform/liveChallenge/rushStandingsModel.js');
  const { FAIR_LINE_WEIGHT } = await import('../../functions/shared/lineGraphAttempts.mjs');
  for (const on of [true, false]) {
    turn(on);
    const roomId = await begin({ challengeMode: 'lineGraphSprint', scoringStrategyId: 'correctCount', lineGraph: { itemTypes: ['graph'], forms: ['slopeIntercept'], specialLines: false, triesPerItem: 2, difficulty: 'easy' } });
    const { questions } = await call('getLineGraphRound', student({ ...(await identityOf(roomId)), count: 2 }));
    const draw = (item, off = 0) => {
      const [p, q] = latticePointsInView(item.line, item.view, { inset: 2 });
      return { attemptId: randomUUID(), questionIndex: item.questionIndex, kind: 'line', points: [p, { x: q.x, y: q.y + off }], clientElapsedMs: 4_000 };
    };
    const send = async (attempt) => (await call('submitLineGraphAttempts', student({ ...(await identityOf(roomId)), attempts: [attempt] }))).verdicts[0].verdict;
    assert.deepEqual([await send(draw(questions[0], 1)), await send(draw(questions[0])), await send(draw(questions[1]))], ['incorrect', 'correct', 'correct']);
    const row = (await roomRef(roomId).collection('players').get()).docs[0].data();
    assert.equal(row.rushRoundCompleted, 2);
    assert.equal('rushRoundPoints' in row, on, 'a room without the rule is written as on main');
    assert.equal(rushRaceRows([row], 0)[0].points, on ? FAIR_LINE_WEIGHT / 2 + FAIR_LINE_WEIGHT : 2);
    const { score } = await finish(roomId);
    if (on) assert.equal(rushRaceRows([row], 0)[0].points, score, 'the race and the result agree');
  }
});

test('"Try it yourself first" plays by the same rule', async () => {
  for (const on of [true, false]) {
    turn(on);
    const systems = await call('previewSystemsRush', teacher({ systemsRush: SYSTEMS.systemsRush, count: 6 }));
    assert.ok(systems.questions.every((item) => (item.tries === 2) === on), `systems, ${on}`);
    const graphs = await call('previewGraphFeatureRush', teacher({ graphFeatureRush: { families: ['quadratic'], features: ['vertex'], difficulty: 'easy' }, count: 6 }));
    assert.ok(graphs.questions.every((item) => (item.tries === 2) === on), `graphs, ${on}`);
    const inequalities = await call('previewInequalityRush', teacher({ inequalityRush: { itemTypes: ['simple'], difficulty: 'easy' }, count: 6 }));
    assert.ok(inequalities.questions.every((item) => (item.tries === 2) === on), `inequalities, ${on}`);
  }
});
