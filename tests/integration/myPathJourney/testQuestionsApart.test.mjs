// Secure Test questions stay out of practice and live games, through the real
// callables against a real Firestore (lib/testOnlyQuestions.js).
//
// HOW TO RUN:  npm run test:my-path-journey:emulator
//
// The made-up questions here belong to no Test. The bundled secure families are
// loaded by file and only their ids are ever printed.

import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { db, emptyProject, fns } from './journeyHarness.mjs';
import { ROOT_ADMIN_EMAIL } from '../../support/standInAdministrator.mjs';
import { DISTRICT_FIELD } from '../../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../../functions/shared/districtProfile.mjs';

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const require = createRequire(import.meta.url);

assert.ok(
  process.env.FIRESTORE_EMULATOR_HOST,
  'FIRESTORE_EMULATOR_HOST must be set — run this through firebase emulators:exec, never against a real project.',
);

const { compilePathRecordForStorage } = require(path.join(repo, 'functions/lib/pathFirestoreShape.js'));
const bank = db.collection('pathQuestionBank');

const signedIn = (uid, token, data) => ({ auth: { uid, token: { email_verified: true, ...token } }, data, rawRequest: { headers: {} } });
const asStudent = (studentId, data) => signedIn(`${studentId}-uid`, { role: 'student', studentId, email: `${studentId}@example.com` }, data);
const asTeacher = (email, data) => signedIn(`${email}-uid`, { role: 'teacher', email }, data);
const asRoot = (data) => signedIn('stay-out-root', { role: 'teacher', admin: true, rootAdmin: true, email: ROOT_ADMIN_EMAIL }, data);
const call = (name, request) => fns[name].run(request);
const refusal = (promise) => promise.then(() => null, (error) => ({ code: error?.code, message: error?.message }));

/* --- the bank ------------------------------------------------------------- */

// The files of this folder run one at a time on one emulator; each starts from an empty project.
await emptyProject();

const stored = (item) => {
  const { ok, document, errors } = compilePathRecordForStorage(item);
  assert.ok(ok, `${item.id}: ${JSON.stringify(errors)}`);
  return document;
};
// Twenty at a time: some families are large, and the emulator never answers a write over 4 MB.
const put = async (items) => {
  for (let start = 0; start < items.length; start += 20) {
    const batch = db.batch();
    items.slice(start, start + 20).forEach((item) => batch.set(bank.doc(item.id), stored(item)));
    await batch.commit(); // eslint-disable-line no-await-in-loop
  }
};
const emptyBank = async () => {
  const { docs } = await bank.get();
  for (let start = 0; start < docs.length; start += 400) {
    const batch = db.batch();
    docs.slice(start, start + 400).forEach((entry) => batch.delete(entry.ref));
    await batch.commit(); // eslint-disable-line no-await-in-loop
  }
};
const madeUp = (id, { role = 'practice', skill = 'A.5A', courseId = 'algebra1', index = 1 } = {}) => ({
  id, active: true, courseId, alignmentKeys: [`texas:${skill}`], familyId: `mathmaster:${skill}:stay-out:${id}`, familyVersion: 1,
  questionType: 'response', ...(role === null ? {} : { activityRole: role }), difficultyBand: 3, dok: 2, calculatorPolicy: 'inherit',
  prompt: `Pick the number that is ${index} more than 40.`,
  responseFields: [{
    id: 'answer', label: 'Answer', inputProfile: 'choice', expected: 'right',
    choices: [{ id: 'right', label: String(40 + index) }, { id: 'low', label: String(40 - index) }, { id: 'far', label: String(90 + index) }],
  }],
});
const many = (count, prefix, options) => Array.from({ length: count }, (_, index) => madeUp(`${prefix}-${String(index).padStart(3, '0')}`, { ...options, index: index + 1 }));

const documentsIn = (directory, keep = () => true) => readdirSync(path.join(repo, directory)).filter((name) => name.endsWith('.json') && keep(name))
  .flatMap((name) => { const parsed = JSON.parse(readFileSync(path.join(repo, directory, name), 'utf8')); return Array.isArray(parsed) ? parsed : (parsed.documents || []); });
const SECURE = documentsIn('functions/seeds/secureAssessments');
const SECURE_IDS = new Set(SECURE.map((item) => item.id));
const SECURE_SKILLS = [...new Set(SECURE.flatMap((item) => item.alignmentKeys))];
const PRACTICE = documentsIn('functions/seeds/pathQuestionBank', (name) => /^algebra[12]_/.test(name))
  .filter((item) => item.alignmentKeys.some((key) => SECURE_SKILLS.includes(key)));

/* --- people --------------------------------------------------------------- */

const teacherWithClass = async (tag) => {
  const email = `stay-out-${tag}@example.com`;
  const classId = `stay-out-class-${tag}`;
  const studentId = `stay-out-student-${tag}`;
  // Stamped with the district as the backfill stamps every class; the roster rows name its teacher, as the server writes them.
  await db.collection('classes').doc(classId).set({ [DISTRICT_FIELD]: resolveDistrictProfile().id, teacherOfRecord: email, status: 'active', course: 'algebra2', period: '2', name: `Class ${tag}` });
  await db.collection('grades').doc(studentId).set({ studentId, assignedTeacherEmail: email, classId, classPeriod: '2', firstName: 'Stay', lastName: 'Out' });
  return { email, classId, studentId };
};
const createGame = ({ email, classId }, fields) => call('createLiveChallenge', asTeacher(email, { classId, roundCount: 3, roundSeconds: 60, ...fields }));
const questionIdsOf = async (roomId) => (await db.collection('liveChallengePrivate').doc(roomId).get()).data().questionIds;

/** Start a practice session on a skill and take its first question; the bank id it came from, or the refusal. */
let practised = 0;
const practise = async (alignmentKey) => {
  practised += 1;
  const { studentId } = await teacherWithClass(`path-${practised}`);
  const started = await call('startMyMathPathSession', asStudent(studentId, { targetAlignmentKey: alignmentKey })).then((value) => value, (error) => ({ refused: error.code }));
  if (started.refused) return started;
  const sessionId = started.sessionId || started.session.sessionId;
  const issued = await call('issueNextQuestion', asStudent(studentId, { sessionId })).then((value) => value, (error) => ({ refused: error.code }));
  if (issued.refused) return { ...issued, sessionId };
  assert.ok(issued.questionInstance, 'a question was issued');
  return { bankId: (await db.collection('pathSessions').doc(sessionId).get()).data().currentQuestion.bankQuestionId };
};

/* --- My Math Path --------------------------------------------------------- */

test('My Math Path: beside every secure family, each of its skills still issues practice and never the secure one', async () => {
  assert.equal(SECURE.length, 45);
  assert.ok(SECURE.every((item) => item.activityRole === 'test'));
  await emptyBank();
  await put([...PRACTICE, ...SECURE]);
  for (const skill of SECURE_SKILLS) {
    const { bankId, refused } = await practise(skill); // eslint-disable-line no-await-in-loop
    assert.equal(refused, undefined, `${skill} still gives practice`);
    assert.equal(SECURE_IDS.has(bankId), false, `${skill} issued ${bankId}`);
  }
});

test('My Math Path: a skill with only Test questions issues nothing', async () => {
  await emptyBank();
  await put(many(6, 'only-test', { role: 'test' }));
  await db.collection('pathCoverage').doc('algebra1').delete();
  assert.equal((await practise('texas:A.5A')).refused, 'failed-precondition');
});

test('My Math Path: fifty Test questions ahead of one practice question do not crowd it out', async () => {
  await emptyBank();
  await db.collection('pathCoverage').doc('algebra1').delete();
  await put([...many(50, 'a-test', { role: ' Test ' }), madeUp('z-practice')]);
  assert.deepEqual(await practise('texas:A.5A'), { bankId: 'z-practice' });
});

test('My Math Path: a question that says no role is still practice', async () => {
  await emptyBank();
  await db.collection('pathCoverage').doc('algebra1').delete();
  await put([madeUp('no-role', { role: null })]);
  assert.deepEqual(await practise('texas:A.5A'), { bankId: 'no-role' });
});

test('coverage does not count Test questions, so the skill is not offered', async () => {
  await emptyBank();
  await put(many(8, 'only-test', { role: 'test' }));
  await call('rebuildPathCoverage', asRoot({ courses: ['algebra1'] }));
  const covered = async () => (await db.collection('pathCoverage').doc('algebra1').get()).data().skills['A.5A'];
  assert.equal((await covered()).studentReady, false);
  assert.equal((await practise('texas:A.5A')).refused, 'failed-precondition');
  await put(many(8, 'practice'));
  await call('rebuildPathCoverage', asRoot({ courses: ['algebra1'] }));
  assert.equal((await covered()).studentReady, true);
});

test('withdrawing practice questions: Test questions do not stand in for the ones a skill needs', async () => {
  await emptyBank();
  await put([...many(5, 'practice'), ...many(8, 'only-test', { role: 'test' })]);
  const answer = await refusal(call('withdrawQuestionFromPathBank', asRoot({ bankId: 'practice-000' })));
  assert.equal(answer?.code, 'failed-precondition');
  assert.match(answer.message, /would close a skill/);
});

/* --- Live Challenge ------------------------------------------------------- */

for (const [name, standardCode] of [['mixed', 'mixed'], ['one standard', 'A2.7E']]) {
  test(`Live Challenge, ${name}: a bank of only Test questions is refused, and no game is made`, async () => {
    await emptyBank();
    await put(SECURE.filter((item) => item.courseId === 'algebra2'));
    const host = await teacherWithClass(`only-${standardCode.toLowerCase().replace('.', '')}`);
    const answer = await refusal(createGame(host, { courseId: 'algebra2', standardCode }));
    assert.equal(answer?.code, 'failed-precondition');
    assert.match(answer.message, /needs at least 3 usable questions|has only 0 securely gradeable/);
    assert.equal((await db.collection('liveChallengeRooms').where('teacherEmail', '==', host.email).get()).size, 0);
    const dryRun = await refusal(call('createChallengeDryRun', asTeacher(host.email, { courseId: 'algebra2', standardCode, roundCount: 3, roundSeconds: 60 })));
    assert.equal(dryRun?.code, 'failed-precondition');
  });

  test(`Live Challenge, ${name}: three practice questions among many Test ones make a game of those three`, async () => {
    await emptyBank();
    const practice = many(3, 'practice', { courseId: 'algebra2', skill: 'A2.7E' });
    await put([...practice, ...many(40, 'only-test', { role: 'test', courseId: 'algebra2', skill: 'A2.7E' })]);
    const host = await teacherWithClass(`among-${standardCode.toLowerCase().replace('.', '')}`);
    const { roomId } = await createGame(host, { courseId: 'algebra2', standardCode });
    assert.deepEqual([...await questionIdsOf(roomId)].sort(), practice.map((item) => item.id));
  });
}

/** Every practice question of the bank becomes a Test question, as a game made earlier would meet it. */
const markAllAsTest = async () => {
  const { docs } = await bank.get();
  await Promise.all(docs.map((entry) => entry.ref.update({ activityRole: 'test' })));
};

test('Live Challenge: a game that already names a Test question opens no round', async () => {
  await emptyBank();
  await put(many(3, 'practice', { courseId: 'algebra2' }));
  const host = await teacherWithClass('named-before');
  const { roomId } = await createGame(host, { courseId: 'algebra2', standardCode: 'mixed' });
  await call('joinLiveChallenge', asStudent(host.studentId, { roomId }));
  await markAllAsTest();
  assert.equal((await refusal(call('startLiveChallenge', asTeacher(host.email, { roomId }))))?.code, 'failed-precondition');
  assert.equal((await db.collection('liveChallengeRooms').doc(roomId).get()).data().currentQuestion ?? null, null);
});

test('Live Challenge: an answer is graded before, and refused once its question is a Test question', async () => {
  await emptyBank();
  await put(many(3, 'practice', { courseId: 'algebra2' }));
  const host = await teacherWithClass('mid-round');
  const second = 'stay-out-student-mid-round-2';
  await db.collection('grades').doc(second).set({ studentId: second, assignedTeacherEmail: host.email, classId: host.classId, classPeriod: '2', firstName: 'Second', lastName: 'Out' });
  const { roomId } = await createGame(host, { courseId: 'algebra2', standardCode: 'mixed' });
  await call('joinLiveChallenge', asStudent(host.studentId, { roomId }));
  await call('joinLiveChallenge', asStudent(second, { roomId }));
  await call('startLiveChallenge', asTeacher(host.email, { roomId }));
  const room = (await db.collection('liveChallengeRooms').doc(roomId).get()).data();
  await new Promise((resolve) => { setTimeout(resolve, Math.max(0, room.startsAt.toMillis() - Date.now() + 25)); });
  const answer = (studentId) => call('submitLiveChallengeResponse', asStudent(studentId, {
    roomId, roundIndex: 0, roundVersion: room.roundVersion, roundToken: room.roundToken, submissionId: randomUUID(), humanElapsedMs: 2000,
    responsePayload: { responses: { answer: room.currentQuestion.responseFields[0].choices[0].id } },
  }));
  assert.equal(typeof (await answer(host.studentId)).isCorrect, 'boolean');
  await markAllAsTest();
  assert.match((await refusal(answer(second)))?.message || '', /could not be checked/);
});

test('Live Challenge dry run: neither a swap nor a graded answer reaches a Test question', async () => {
  await emptyBank();
  await put([...many(3, 'practice', { courseId: 'algebra2' }), ...many(6, 'only-test', { role: 'test', courseId: 'algebra2' })]);
  const { email } = await teacherWithClass('dry-run');
  const { dryRunId, rounds } = await call('createChallengeDryRun', asTeacher(email, { courseId: 'algebra2', standardCode: 'mixed', roundCount: 3, roundSeconds: 60 }));
  assert.match((await refusal(call('swapChallengeDryRunRound', asTeacher(email, { dryRunId, roundIndex: 0 }))))?.message || '', /no other questions/);
  const answer = () => call('gradeChallengeDryRunResponse', asTeacher(email, {
    dryRunId, roundIndex: 0, responsePayload: { responses: { answer: rounds[0].question.responseFields[0].choices[0].id } },
  }));
  assert.equal(await refusal(answer()), null);
  await markAllAsTest();
  assert.equal((await refusal(answer()))?.code, 'failed-precondition');
});
