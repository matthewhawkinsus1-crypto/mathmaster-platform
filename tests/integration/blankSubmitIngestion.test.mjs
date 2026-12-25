/*
 * A STALE DEVICE'S EMPTY SUBMISSION, THROUGH THE REAL INGESTION CALLABLE.
 *
 * HOW TO RUN:
 *   firebase emulators:exec --only firestore --project mathmaster-blank-submit \
 *     --config tests/browser/emulator/firebase.json \
 *     "node --import ./tests/integration/support/emulatorTransactions.mjs --test tests/integration/blankSubmitIngestion.test.mjs"
 * (`npm run test:challenge-finish` globs this file up, as full-platform-suite.yml does.)
 *
 * The screen closes Submit until a tool holds an answer; a device still on an
 * older build does not. Its empty response was marked wrong and spent a try,
 * the only one on an exit ticket, and an untouched rewrite earned 75%. The
 * server now writes nothing for one but the receipt that lets the device drop
 * it. The Path, Live Challenge and Corrections refusals are asserted in their
 * own suites (pathIndependentFirstTry, liveChallengeSecondChance,
 * testCycleRichToolCertification).
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';

const PROJECT = 'mathmaster-blank-submit';
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'FIRESTORE_EMULATOR_HOST must be set — this suite must never reach a real project.');
process.env.GCLOUD_PROJECT = PROJECT;
process.env.GOOGLE_CLOUD_PROJECT = PROJECT;
process.env.FIREBASE_CONFIG = JSON.stringify({ projectId: PROJECT });

const {
  ASSIGNMENT_ID, PREFIX, certAssignment, db, ingest, readGradeDoc, readRecord, seedFixture, seedRosteredStudent, submissionEnvelope, teardownFixture,
} = await import('./canonicalPersistenceHarness.mjs');
const { buildToolResponse } = await import('../../functions/shared/serverGrading/toolResponseContract.mjs');

const base = (index, extra) => ({ id: `${PREFIX}-q${index}`, questionId: `${PREFIX}-q${index}`, activityRole: 'classwork', prompt: `Blank question ${index}`, ...extra });
const REWRITE = 0;
const INVERSE = 1;
const TYPED = 2;
const DOL = 3;
const questions = [
  base(REWRITE, { type: 'stepAlgebra2', mode: 'rewriteLinearForm', targetForm: 'factoredLinear', equation: 'y = 15x - 45' }),
  base(INVERSE, { type: 'inverseCompositionLab', mode: 'inverse', f: { type: 'linear', a: 2, h: 0, k: 3 } }),
  base(TYPED, { type: 'literal', solveFor: 'y', acceptedAnswers: ['4'] }),
  base(DOL, { type: 'inverseCompositionLab', mode: 'inverse', f: { type: 'linear', a: 2, h: 0, k: 3 }, activityRole: 'dol' }),
];

before(async () => {
  await seedFixture();
  const assignment = certAssignment();
  const [section] = assignment.sections;
  await db.collection('assignments').doc(ASSIGNMENT_ID).set({
    ...assignment,
    sections: [
      { ...section, questions: questions.filter((question) => question.activityRole === 'classwork') },
      { ...section, id: `${PREFIX}-section-dol`, role: 'dol', title: 'DOL', questions: [questions[DOL]] },
    ],
  });
});
after(teardownFixture);

let serial = 0;
const send = async (studentId, questionIndex, response, extra = {}) => {
  serial += 1;
  const [receipt] = await ingest(studentId, [submissionEnvelope({
    actionId: `${studentId}-blank-${serial}`, questionIndex, activityRole: questions[questionIndex].activityRole, response, ...extra,
  })]);
  return receipt;
};
const tool = (index, work) => buildToolResponse({ toolId: questions[index].type, mode: questions[index].mode, work });
const literal = (value) => ({ kind: 'scalar', type: 'literal', value, fields: [] });
const student = async (suffix) => {
  const studentId = `${PREFIX}-blank-${suffix}`;
  await seedRosteredStudent(studentId);
  return studentId;
};

test('every empty response is retired with a reason, and the grade document is byte for byte what it was', async () => {
  const studentId = await student('stale');
  const untouched = await readGradeDoc(studentId);
  const claimed = { totalAttempts: 1, attemptCount: 1, status: 'correct', partialCredit: 100 };
  const empties = [
    [REWRITE, tool(REWRITE, { equation: { left: 'y', right: '15x - 45' }, steps: [] })],
    [INVERSE, tool(INVERSE, { slope: '', intercept: '' })],
    [DOL, tool(DOL, { slope: '', intercept: '' })],
    [TYPED, literal('')],
    [TYPED, literal('   ')],
  ];
  for (const [index, response] of empties) {
    const receipt = await send(studentId, index, response, { record: claimed });
    assert.deepEqual([receipt.disposition, receipt.reason], ['permanently-invalid', 'blank-response'], `question ${index}`);
    assert.deepEqual(await readGradeDoc(studentId), untouched, `question ${index} changed nothing`);
  }
  const events = await db.collection('grades').doc(studentId).collection('evidenceEvents').get();
  assert.equal(events.size, 0, 'no evidence of a miss');
});

test('the same press sent twice is answered the same way and still writes nothing', async () => {
  const studentId = await student('replay');
  const envelope = submissionEnvelope({ actionId: `${studentId}-same`, questionIndex: TYPED, response: literal('') });
  const [first] = await ingest(studentId, [envelope]);
  const [second] = await ingest(studentId, [envelope]);
  assert.notEqual(second.disposition, 'accepted');
  assert.equal(first.reason, 'blank-response');
  assert.equal(second.reason, 'receipt-already-issued');
  assert.deepEqual((await readGradeDoc(studentId)).gradesByAssignment, {});
});

test('after a blank, a real answer is the FIRST try — and a blank after it spends none', async () => {
  const studentId = await student('then-answers');
  await send(studentId, TYPED, literal(''));
  const wrong = await send(studentId, TYPED, literal('5'));
  assert.equal(wrong.disposition, 'accepted');
  assert.equal((await readRecord(studentId, TYPED)).totalAttempts, 1);
  const before = await readGradeDoc(studentId);
  assert.equal((await send(studentId, TYPED, literal(''), { previousTotalAttempts: 1 })).reason, 'blank-response');
  assert.deepEqual(await readGradeDoc(studentId), before);
  assert.equal((await send(studentId, TYPED, literal('4'), { previousTotalAttempts: 1 })).disposition, 'accepted');
  const record = await readRecord(studentId, TYPED);
  assert.deepEqual([record.status, record.totalAttempts], ['correct', 2]);
});
