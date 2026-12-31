/*
 * PLANE SPACE THROUGH THE REAL GRADING FUNCTION, ON THE FIRESTORE EMULATOR.
 *
 * HOW TO RUN (also runs with the other tests/integration suites):
 *
 *   npx firebase emulators:exec --only firestore --project mathmaster-plane-space \
 *     --config tests/browser/emulator/firebase.json \
 *     "node --import ./tests/integration/support/emulatorTransactions.mjs --test tests/integration/planeSpaceServerGrading.test.mjs tests/integration/planeSpaceServerHeldWhileOff.test.mjs"
 *
 * tests/tools/planeSpace*Grading.test.mjs hold the grader as a function. This
 * drives the REAL `ingestStudentSubmissions` callable, with the Plane Space
 * switch on, against an assignment stored in the emulator the way a teacher's
 * lesson is stored. So it proves, end to end:
 *
 *   - Firestore accepts the stored question (its planes are named A, B, C;
 *     the database holds no list inside a list);
 *   - the server marks a build from the twelve whole numbers, and a turn by
 *     replaying the moves on ITS copy of the system, read from the stored
 *     assignment and not from the request;
 *   - a verdict or a system the browser sends is ignored;
 *   - a move that is not legal is refused and the answer is not right;
 *   - untouched planes and an empty list of moves are not an answer.
 *
 * The switch is turned on for this process only, before the functions load.
 * What the server does with the switch off is planeSpaceServerHeldWhileOff.test.mjs.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';

const PROJECT = 'mathmaster-plane-space-e2e';
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'FIRESTORE_EMULATOR_HOST must be set — this suite must never reach a real project.');
process.env.GCLOUD_PROJECT = PROJECT;
process.env.GOOGLE_CLOUD_PROJECT = PROJECT;
process.env.FIREBASE_CONFIG = JSON.stringify({ projectId: PROJECT });
globalThis.__PLANE_SPACE__ = true;

const { CLASS_ID, db, ingest, readGradeDoc, seedFixture, seedRosteredStudent, submissionEnvelope, teardownFixture } = await import('./canonicalPersistenceHarness.mjs');
const { buildToolResponse } = await import('../../functions/shared/serverGrading/toolResponseContract.mjs');
const { PLANE_SPACE_ASSIGNMENT_ID: ASSIGNMENT_ID, planeSpaceAssignment, BUILD_START, TURN_SYSTEM } = await import('./support/planeSpaceFixture.mjs');

const QUESTIONS = planeSpaceAssignment(CLASS_ID).sections[0].questions;
const responseFor = (questionIndex, work) => buildToolResponse({ question: QUESTIONS[questionIndex], toolId: 'planeSpace', mode: QUESTIONS[questionIndex].mode, contractVersion: 1, work });
const submit = async (studentId, questionIndex, work, { attempts = 0, tamper = (response) => response } = {}) => {
  const envelope = {
    ...submissionEnvelope({ actionId: `${studentId}-ps${questionIndex}-${attempts}-${Math.random().toString(36).slice(2, 8)}`, questionIndex, assignmentId: ASSIGNMENT_ID, previousTotalAttempts: attempts, response: tamper(responseFor(questionIndex, work)) }),
    questionId: QUESTIONS[questionIndex].questionId,
  };
  const [receipt] = await ingest(studentId, [envelope]);
  const grade = await readGradeDoc(studentId);
  return { receipt, record: grade?.gradesByAssignment?.[ASSIGNMENT_ID]?.[String(questionIndex)] || {} };
};
let counter = 0;
/** Marked by the server, and marked not right: the try was taken and recorded as an attempt. */
const assertMarkedWrong = ({ receipt, record }, label = '') => {
  assert.equal(receipt.disposition, 'accepted', `${label} ${JSON.stringify(receipt)}`);
  assert.equal(record.status, 'attempted', `${label} ${JSON.stringify(record)}`);
  assert.ok(Number(record.totalAttempts) >= 1, `${label} a try was used`);
};
const student = async () => {
  counter += 1;
  const studentId = `canonpersist-planes-${counter}`;
  await seedRosteredStudent(studentId);
  return studentId;
};

before(async () => {
  await seedFixture();
  // Stored exactly as it is authored: if Firestore refused the shape, this write would throw.
  await db.collection('assignments').doc(ASSIGNMENT_ID).set(planeSpaceAssignment(CLASS_ID));
});
after(async () => {
  await db.collection('assignments').doc(ASSIGNMENT_ID).delete();
  await teardownFixture();
});

const add = (target, source, k) => ({ type: 'add', target, source, k });
const divide = (target, k) => ({ type: 'divide', target, k });
const scale = (target, k) => ({ type: 'scale', target, k });
// 2x+3y−z=9, 3x−2y+2z=−3, x+4y+3z=6: eight moves to x = 1, y = 2, z = −1.
const EIGHT = [add(0, 2, -2), add(1, 2, -3), divide(1, -7), add(0, 1, 7), divide(0, 9), add(1, 0, -2), add(2, 0, -4), add(2, 1, -3)];

test('the stored assignment reads back with its planes named, and holds no answer', async () => {
  const stored = (await db.collection('assignments').doc(ASSIGNMENT_ID).get()).data();
  const [build, turn] = stored.sections[0].questions;
  assert.deepEqual(build.startPlanes, BUILD_START);
  assert.deepEqual(turn.system, TURN_SYSTEM);
  assert.doesNotMatch(JSON.stringify(stored), /"(answer|answers|acceptedAnswers|expected|solution|key)"/);
});

test('Build it: three planes that meet in one point are marked right by the server', async () => {
  const studentId = await student();
  const { receipt, record } = await submit(studentId, 0, { planes: [[1, 0, 0, 1], [0, 1, 0, 2], [0, 0, 1, 3]] });
  assert.equal(receipt.disposition, 'accepted', JSON.stringify(receipt));
  assert.equal(record.status, 'correct', JSON.stringify(record));
});

test('Build it: a quite different build is right too, and one that shares a line is not', async () => {
  const other = await submit(await student(), 0, { planes: [[1, 1, 1, 6], [1, -1, 0, 0], [0, 1, -1, 2]] });
  assert.equal(other.record.status, 'correct');
  const line = await submit(await student(), 0, { planes: [[1, 0, 0, 1], [0, 1, 0, 2], [1, 1, 0, 3]] });
  assertMarkedWrong(line, 'shared line');
  assert.equal(line.record.totalAttempts, 1, 'the wrong build used a try');
});

test('Build it: a verdict sent by the browser is ignored', async () => {
  const forged = await submit(await student(), 0, { planes: [[1, 0, 0, 1], [0, 1, 0, 2], [1, 1, 0, 3]], isCorrect: true, score: 1 }, {
    tamper: (response) => ({ ...response, isCorrect: true, score: 1, parts: [{ id: 'one-point', isCorrect: true, credit: 1 }] }),
  });
  assertMarkedWrong(forged, 'forged verdict');
});

test('Turn the planes: eight legal moves that leave x, y and z alone are marked right', async () => {
  const { receipt, record } = await submit(await student(), 1, { moves: EIGHT });
  assert.equal(receipt.disposition, 'accepted', JSON.stringify(receipt));
  assert.equal(record.status, 'correct', JSON.stringify(record));
});

test('Turn the planes: the server replays on its own system, whatever the browser says the system is', async () => {
  // One move that would "solve" a made-up, already nearly solved system, sent with that system attached.
  const made = { A: [1, 0, 0, 1], B: [0, 1, 0, 2], C: [0, 0, 2, 6] };
  const cheat = await submit(await student(), 1, { moves: [divide(2, 2)], system: made, question: { system: made } }, {
    tamper: (response) => ({ ...response, question: { mode: 'turn', system: made }, system: made }),
  });
  assertMarkedWrong(cheat, 'made-up system');
});

test('Turn the planes: a move that is not legal is refused, and the answer is not right even if the rest would finish', async () => {
  const withZero = await submit(await student(), 1, { moves: [...EIGHT.slice(0, 2), scale(0, 0), ...EIGHT.slice(2)] });
  assertMarkedWrong(withZero, 'times zero');
  const early = await submit(await student(), 1, { moves: EIGHT.slice(0, 5) });
  assertMarkedWrong(early, 'stopped early');
});

test('untouched planes and an empty list of moves are not right', async () => {
  const untouched = await submit(await student(), 0, { planes: [BUILD_START.A, BUILD_START.B, BUILD_START.C] });
  assert.notEqual(untouched.record.status, 'correct', JSON.stringify(untouched));
  console.log('untouched planes:', JSON.stringify({ receipt: untouched.receipt, status: untouched.record.status ?? null }));
  const noMoves = await submit(await student(), 1, { moves: [] });
  assert.notEqual(noMoves.record.status, 'correct', JSON.stringify(noMoves));
  console.log('no moves:', JSON.stringify({ receipt: noMoves.receipt, status: noMoves.record.status ?? null }));
});

test('a wrong try can be followed by a right one, and the right one stands', async () => {
  const studentId = await student();
  const first = await submit(studentId, 1, { moves: EIGHT.slice(0, 3) });
  assertMarkedWrong(first, 'first try');
  const second = await submit(studentId, 1, { moves: EIGHT }, { attempts: Number(first.record.totalAttempts) || 1 });
  assert.equal(second.record.status, 'correct', JSON.stringify(second.record));
});
