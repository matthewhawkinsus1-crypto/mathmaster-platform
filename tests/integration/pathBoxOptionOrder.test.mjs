// A box's own options, shown in a drawn order, through the real Cloud Functions
// against a real Firestore (functions/shared/boxOptionOrder.mjs).
//
// HOW TO RUN:
//   firebase emulators:exec --only firestore --project mathmaster-box-options \
//     --config tests/browser/emulator/firebase.json \
//     "node --import ./tests/integration/support/emulatorTransactions.mjs --test tests/integration/pathBoxOptionOrder.test.mjs"
// (`npm run test:challenge-finish` globs tests/integration/*.test.mjs and picks this file up too.)
//
// WHY. My Math Path stores the item it issued; Live Challenge draws it again to
// grade. So both an item stored, and a round opened, BEFORE the change have to
// be shown in their old order and graded right after it. Only the callables,
// with a database between them, can show that.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(import.meta.url);
assert.ok(
  process.env.FIRESTORE_EMULATOR_HOST,
  'FIRESTORE_EMULATOR_HOST must be set — run this through firebase emulators:exec, never against a real project.',
);

const functionsIndex = require(path.join(repo, 'functions/index.js'));
const admin = require(path.join(repo, 'functions/node_modules/firebase-admin'));
const mathPath = require(path.join(repo, 'functions/lib/mathPath.js'));
const secureItems = require(path.join(repo, 'functions/lib/secureItems.js'));
const db = admin.firestore();

const TEACHER = 'box-options-teacher@example.com';
const CLASS_ID = 'box-options-class';
const STANDARD = 'BOXOPTIONSSUITE1';
const [S1, S2] = ['box-options-s1', 'box-options-s2'];
const AUTHORED = ['The student reversed the sign.', 'The student is right.', 'The student added first.'];

const student = (studentId, data) => ({
  auth: { uid: `${studentId}-uid`, token: { role: 'student', studentId, email: `${studentId}@example.com`, email_verified: true } },
  data, rawRequest: { headers: {} },
});
const teacher = (data) => ({
  auth: { uid: 'box-options-teacher-uid', token: { role: 'teacher', email: TEACHER, email_verified: true } },
  data, rawRequest: { headers: {} },
});
const call = (name, request) => functionsIndex[name].run(request);

const family = (index) => ({
  id: `box-options-${index}--suite`, active: true, courseId: 'algebra1',
  alignmentKeys: ['texas:A.5A', `texas:${STANDARD}`], familyId: `mathmaster:A.5A:box-options:${index}`, familyVersion: 1,
  questionType: 'response', activityRole: 'practice', difficultyBand: 3, dok: 2, calculatorPolicy: 'inherit',
  prompt: `A student solves $x + {{a}} = ${index}$. What happened?`,
  generator: { parameters: { a: { min: 2, max: 90 } } },
  responseFields: [{
    id: 'reason', label: 'What happened?', inputProfile: 'choice', expected: 'sign',
    choices: [{ id: 'sign', label: AUTHORED[0] }, { id: 'right', label: AUTHORED[1] }, { id: 'added', label: AUTHORED[2] }],
  }],
});
const FAMILIES = [1, 2, 3].map(family);
await Promise.all(FAMILIES.map((entry) => db.collection('pathQuestionBank').doc(entry.id).set(entry)));
// Stamped with the district as the backfill stamps every class; the roster rows name its teacher, as the server writes them.
await db.collection('classes').doc(CLASS_ID).set({ [DISTRICT_FIELD]: resolveDistrictProfile().id, teacherOfRecord: TEACHER, status: 'active', course: 'algebra1', period: '5', name: 'Box options' });
await Promise.all([S1, S2].map((studentId) => db.collection('grades').doc(studentId).set({
  studentId, assignedTeacherEmail: TEACHER, classId: CLASS_ID, classPeriod: '5', firstName: 'Box', lastName: 'Student',
})));

const optionsOf = (question) => question.responseFields[0].choices;
const labelsOf = (question) => optionsOf(question).map((choice) => choice.label);
const withoutOrder = (question) => ({ ...question, responseFields: question.responseFields.map(({ choiceOrder, ...field }) => field) });

/** A seed whose item is not shown in the author's order, so the two cannot be confused. */
const movedDraw = async (seedOf) => {
  for (let index = 0; index < 50; index += 1) {
    // eslint-disable-next-line no-await-in-loop
    const { question } = await mathPath.instantiateQuestion(FAMILIES[0], seedOf(index));
    if (labelsOf(mathPath.buildSanitizedQuestion(question, {})).join() !== AUTHORED.join()) return question;
  }
  throw new Error('no draw moved the options');
};

/** The session issueNextQuestion leaves open for this item. */
const openSession = async (tag, question) => {
  const plan = await mathPath.buildIssuePlan(question);
  const sessionId = `box-options-${tag}`;
  const now = Date.now();
  await db.collection('pathSessions').doc(sessionId).set({
    sessionId, studentId: S1, status: 'active', sessionKind: 'practice', assessmentFramework: null, coursePracticeIntent: null,
    courseId: 'algebra1', classId: CLASS_ID, weekKey: null, weeklySlotKey: null, weeklySlot: null, requiredQuestions: 5, coursePassLevel: 1,
    target: { alignmentKey: 'texas:A.5A' }, summary: { completedQuestions: 0, correctQuestions: 0, independentSuccesses: 0 },
    pathState: { counters: { questionsThisSession: 0 } }, currentSkillCode: 'A.5A', excursion: null, diagnosing: null, lastDecision: null,
    evidenceBySkill: {}, route: [], createdAt: now, updatedAt: now,
    currentQuestion: secureItems.storableItem({
      ...mathPath.buildSanitizedQuestion(question, { questionInstanceId: `qi-${tag}`, attemptsAllowed: 3, attemptsUsed: 0 }),
      bankQuestionId: question.id, sourceBankQuestionId: question.id, generatorParameters: null, skillCode: 'A.5A', pathRole: 'continue',
      coursePassLevel: 1, alignmentKeys: ['texas:A.5A'], attemptsAllowed: 3, attemptsUsed: 0, applicableSupports: [], authorizedSupports: [],
      privateGrading: plan.privateGrading,
    }),
  });
  return sessionId;
};

const answerPath = async (sessionId, questionInstance, label) => (await call('submitPathResponse', student(S1, {
  sessionId, questionInstanceId: questionInstance.questionInstanceId, submissionId: randomUUID(),
  responsePayload: { responses: { reason: optionsOf(questionInstance).find((choice) => choice.label === label).id } },
}))).grading;

for (const [tag, when] of [['before', 'stored before the change'], ['after', 'issued now']]) {
  test(`My Math Path, an item ${when}: one order on every resume, a wrong option refused, the right one accepted`, async () => {
    const drawn = await movedDraw((index) => `path|${index}`);
    const sessionId = await openSession(tag, tag === 'before' ? withoutOrder(drawn) : drawn);
    const resume = async () => (await call('issueNextQuestion', student(S1, { sessionId }))).questionInstance;
    const shown = await resume();
    if (tag === 'before') assert.deepEqual(labelsOf(shown), AUTHORED);
    else assert.notDeepEqual(labelsOf(shown), AUTHORED);
    assert.equal((await answerPath(sessionId, shown, AUTHORED[2])).isCorrect, false);
    const again = await resume();
    assert.deepEqual(optionsOf(again), optionsOf(shown), 'the options did not move after a miss');
    assert.equal((await answerPath(sessionId, again, AUTHORED[0])).isCorrect, true);
  });
}

test('Live Challenge: a round opened before the change is graded right after it, and so is one opened now', async () => {
  const { roomId } = await call('createLiveChallenge', teacher({
    classId: CLASS_ID, courseId: 'algebra1', standardCode: STANDARD, questionStyle: 'noTools', roundCount: 3, roundSeconds: 30,
  }));
  const roomRef = db.collection('liveChallengeRooms').doc(roomId);
  const roomNow = async () => (await roomRef.get()).data();
  for (const studentId of [S1, S2]) await call('joinLiveChallenge', student(studentId, { roomId })); // eslint-disable-line no-await-in-loop
  await call('startLiveChallenge', teacher({ roomId }));

  const orders = [];
  for (let round = 0; round < 2; round += 1) {
    /* eslint-disable no-await-in-loop */
    let room = await roomNow();
    assert.equal(room.currentRound, round);
    const opened = room.currentQuestion;
    assert.doesNotMatch(JSON.stringify(room), /choiceOrder/, 'the class is not sent the order');
    if (round === 0) {
      // What the code before the change stored for this very round: the same draw, in the author's order.
      const questionId = (await db.collection('liveChallengePrivate').doc(roomId).get()).data().questionIds[round];
      const authored = (await db.collection('pathQuestionBank').doc(questionId).get()).data();
      const { question } = await mathPath.instantiateQuestion(authored, `challenge|${roomId}|${round}|${questionId}`);
      const old = mathPath.buildSanitizedQuestion(withoutOrder(question), {}).responseFields;
      assert.deepEqual(old[0].choices.map((choice) => choice.label), AUTHORED);
      await roomRef.update({ currentQuestion: { ...opened, responseFields: old } });
      room = await roomNow();
    }
    orders.push(labelsOf(room.currentQuestion));
    await new Promise((resolve) => { setTimeout(resolve, Math.max(0, room.startsAt.toMillis() - Date.now() + 25)); });
    const answer = async (studentId, label) => call('submitLiveChallengeResponse', student(studentId, {
      roomId, roundIndex: round, roundVersion: room.roundVersion, roundToken: room.roundToken, submissionId: randomUUID(), humanElapsedMs: 2000,
      responsePayload: { responses: { reason: optionsOf(room.currentQuestion).find((choice) => choice.label === label).id } },
    }));
    assert.equal((await answer(S1, AUTHORED[0])).isCorrect, true, `round ${round + 1}: the right option`);
    assert.equal((await answer(S2, AUTHORED[1])).isCorrect, false, `round ${round + 1}: a wrong option`);
    if (round === 0) await call('advanceLiveChallenge', teacher({ roomId, expectedRoundIndex: 0, expectedRoundVersion: room.roundVersion }));
    /* eslint-enable no-await-in-loop */
  }
  assert.deepEqual(orders[0], AUTHORED);
  assert.deepEqual([...orders[1]].sort(), [...AUTHORED].sort());
});
