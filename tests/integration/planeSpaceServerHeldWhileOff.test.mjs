/*
 * PLANE SPACE WITH THE SWITCH OFF, THROUGH THE REAL GRADING FUNCTION.
 * (How to run: see planeSpaceServerGrading.test.mjs.)
 *
 * As it ships. If a Plane Space question ever reached a student while the
 * switch is off, the server does not mark it by any other rule and never
 * records it right: the submission is held for the teacher
 * ('plane-space-off', functions/shared/submissionIngestion.mjs). The same
 * stored assignment and the same right answers as the switch-on suite.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';

const PROJECT = 'mathmaster-plane-space-off-e2e';
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'FIRESTORE_EMULATOR_HOST must be set — this suite must never reach a real project.');
process.env.GCLOUD_PROJECT = PROJECT;
process.env.GOOGLE_CLOUD_PROJECT = PROJECT;
process.env.FIREBASE_CONFIG = JSON.stringify({ projectId: PROJECT });

const { PLANE_SPACE } = await import('../../functions/shared/learningDesignSwitches.mjs');
const { CLASS_ID, db, ingest, readGradeDoc, seedFixture, seedRosteredStudent, submissionEnvelope, teardownFixture } = await import('./canonicalPersistenceHarness.mjs');
const { buildToolResponse } = await import('../../functions/shared/serverGrading/toolResponseContract.mjs');
const { PLANE_SPACE_ASSIGNMENT_ID: ASSIGNMENT_ID, planeSpaceAssignment } = await import('./support/planeSpaceFixture.mjs');

const QUESTIONS = planeSpaceAssignment(CLASS_ID).sections[0].questions;
const STUDENT = 'canonpersist-planes-off-1';

before(async () => {
  await seedFixture();
  await db.collection('assignments').doc(ASSIGNMENT_ID).set(planeSpaceAssignment(CLASS_ID));
  await seedRosteredStudent(STUDENT);
});
after(async () => {
  await db.collection('assignments').doc(ASSIGNMENT_ID).delete();
  await teardownFixture();
});

test('the switch ships off', () => {
  assert.equal(PLANE_SPACE, false);
  assert.equal(globalThis.__PLANE_SPACE__, undefined);
});

const RIGHT = [
  { planes: [[1, 0, 0, 1], [0, 1, 0, 2], [0, 0, 1, 3]] },
  { moves: [['add', 0, 2, -2], ['add', 1, 2, -3], ['divide', 1, null, -7], ['add', 0, 1, 7], ['divide', 0, null, 9], ['add', 1, 0, -2], ['add', 2, 0, -4], ['add', 2, 1, -3]].map(([type, target, source, k]) => (source === null ? { type, target, k } : { type, target, source, k })) },
];

for (const questionIndex of [0, 1]) {
  test(`with the switch off, a right answer to the ${QUESTIONS[questionIndex].mode} question is held for the teacher and never recorded right`, async () => {
    const envelope = {
      ...submissionEnvelope({ actionId: `${STUDENT}-off-${questionIndex}`, questionIndex, assignmentId: ASSIGNMENT_ID, response: buildToolResponse({ question: QUESTIONS[questionIndex], toolId: 'planeSpace', mode: QUESTIONS[questionIndex].mode, contractVersion: 1, work: RIGHT[questionIndex] }) }),
      questionId: QUESTIONS[questionIndex].questionId,
      // A browser claiming it was right changes nothing.
      record: { totalAttempts: 1, attemptCount: 1, status: 'correct', isCorrect: true },
    };
    const [receipt] = await ingest(STUDENT, [envelope]);
    const record = (await readGradeDoc(STUDENT))?.gradesByAssignment?.[ASSIGNMENT_ID]?.[String(questionIndex)] || {};
    console.log(`off, ${QUESTIONS[questionIndex].mode}:`, JSON.stringify({ receipt, record }).slice(0, 700));
    assert.notEqual(record.status, 'correct');
    assert.match(JSON.stringify({ receipt, record }), /plane-space-off/);
  });
}
