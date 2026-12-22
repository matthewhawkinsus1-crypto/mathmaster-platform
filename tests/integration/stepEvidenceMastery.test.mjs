/*
 * A STEP IS NOT AN ATTEMPT: IT MUST NOT TAKE AN ATTEMPT'S PLACE IN MASTERY.
 *
 *   firebase emulators:exec --only firestore --project mathmaster-step-evidence \
 *     --config tests/browser/emulator/firebase.json \
 *     "node --import ./tests/integration/support/emulatorTransactions.mjs --test tests/integration/stepEvidenceMastery.test.mjs"
 * (`npm run test:challenge-finish` globs tests/integration/*.test.mjs and runs
 * this file too, which is how full-platform-suite.yml runs it.)
 *
 * THE FAULT (third audit, C13). Every ingested envelope built an evidence
 * event keyed by the question instance and the record's `totalAttempts`. A
 * Step Algebra step never adds an attempt, so a step taken before the first
 * Check was keyed as attempt 1, with the step's partial credit and no verdict.
 * The mastery trigger runs on CREATE only and applies each key once, so the
 * step's snapshot was applied as attempt 1 and the real attempt 1 (the same
 * key, a full overwrite) never reached studentMasteryProfiles: a first-try
 * correct solve was counted as a miss. A step after an attempt overwrote that
 * attempt's event. An authorized question replacement (attempts reset to 0 on
 * a new variant) was keyed as the new variant's attempt 1 the same way.
 *
 * This drives the REAL ingestStudentSubmissions callable and delivers each
 * evidence event to the REAL mastery trigger exactly once, when it is first
 * created, as Firestore does.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';

const { db, fns, studentRequest } = await import('./canonicalPersistenceHarness.mjs');
const { buildSubmissionEnvelope, normalizeStepWork } = await import('../../functions/shared/submissionEnvelope.mjs');
const { emptyQuestionRecord, recordQuestionStep } = await import('../../functions/shared/attemptPolicy.mjs');
const { applyBalancedOperation, parseEquationInput } = await import('../../functions/shared/algebra/algebraAstEngine.mjs');
const { resolveEquationAfterMove } = await import('../../functions/shared/algebra/algebraSupportLevels.mjs');
const {
  STEP_ACTIONS, equationMoveStepGrade, equationStatePatch, equationStepWork, stepActionCountsAttempt,
} = await import('../../functions/shared/serverGrading/stepAlgebraStepVerification.mjs');

const PREFIX = 'stepevidence';
const CLASS_ID = `${PREFIX}-class`;
const ASSIGNMENT_ID = `${PREFIX}-assignment`;
const TEACHER_EMAIL = 'step.evidence.teacher@desotoisd.org';
const SKILL = 'A.5A';
const STEP_QUESTION = {
  questionId: `${PREFIX}-q0`, id: `${PREFIX}-q0`, type: 'stepAlgebra', activityRole: 'classwork',
  prompt: 'Solve.', equation: '3x + 6 = 21', workspaceDifficulty: 3, teks: [SKILL],
};
const LITERAL_QUESTION = {
  questionId: `${PREFIX}-q1`, id: `${PREFIX}-q1`, type: 'literal', activityRole: 'classwork',
  prompt: 'Find y.', solveFor: 'y', acceptedAnswers: ['9'], teks: [SKILL],
};
const assignment = () => ({
  title: 'Step evidence (synthetic)',
  assignedClassIds: [CLASS_ID],
  releaseAt: new Date(Date.now() - 86_400_000).toISOString(),
  dueAt: new Date(Date.now() + 86_400_000).toISOString(),
  schemaVersion: 5,
  sections: [{ id: `${PREFIX}-classwork`, role: 'classwork', title: 'Classwork', questions: [STEP_QUESTION, LITERAL_QUESTION] }],
  sectionAccess: { classwork: { defaultState: 'open', overridesByClassId: {} } },
});

const STUDENTS = ['first-try', 'after-attempt', 'literal', 'replacement'].map((name) => `${PREFIX}-${name}`);

before(async () => {
  await db.collection('classes').doc(CLASS_ID).set({
    // Stamped with the district as the backfill stamps every class; the roster rows name its teacher, as the server writes them.
    [DISTRICT_FIELD]: resolveDistrictProfile().id,
    name: 'Step evidence — Period 1', course: 'algebra1', courseLevel: 'standard',
    period: 'Period 1', teacherOfRecord: TEACHER_EMAIL, status: 'active',
  });
  await db.collection('assignments').doc(ASSIGNMENT_ID).set(assignment());
  for (const studentId of STUDENTS) {
    // eslint-disable-next-line no-await-in-loop
    await db.collection('grades').doc(studentId).set({
      displayName: studentId, classId: CLASS_ID, classPeriod: 'Period 1',
      assignedTeacherEmail: TEACHER_EMAIL, status: 'active', gradesByAssignment: {},
      assignmentActivity: { [ASSIGNMENT_ID]: { totalTimeSeconds: 1800 } },
    });
  }
});

after(async () => {
  for (const studentId of STUDENTS) {
    // eslint-disable-next-line no-await-in-loop
    await db.recursiveDelete(db.collection('grades').doc(studentId));
    // eslint-disable-next-line no-await-in-loop
    await Promise.all(['studentMasteryProfiles', 'studentMasteryHistory'].map((name) => db.collection(name).doc(studentId).delete()));
  }
  const applications = await db.collection('masteryEvidenceApplications').where('studentId', 'in', STUDENTS).get();
  await Promise.all(applications.docs.map((entry) => entry.ref.delete()));
  const receipts = await db.collection('studentSubmissionReceipts').where('studentId', 'in', STUDENTS).get();
  await Promise.all(receipts.docs.map((entry) => entry.ref.delete()));
  await db.collection('assignments').doc(ASSIGNMENT_ID).delete();
  await db.collection('classes').doc(CLASS_ID).delete();
});

/* --- the student's device ------------------------------------------------- */

let actionCounter = 0;
const ingest = async (studentId, envelope) => {
  const { receipts } = await fns.ingestStudentSubmissions.run(studentRequest(studentId, { submissions: [envelope] }));
  assert.equal(receipts.length, 1);
  assert.equal(receipts[0].disposition, 'accepted', `ingestion accepted ${envelope.kind}: ${receipts[0].reason}`);
  return receipts[0];
};

const envelopeFor = (studentId, question, fields) => buildSubmissionEnvelope({
  actionId: `${PREFIX}-action-${(actionCounter += 1)}`,
  studentId,
  assignmentId: ASSIGNMENT_ID,
  questionIndex: question === STEP_QUESTION ? 0 : 1,
  questionId: question.questionId,
  variantIndex: 0,
  activityRole: 'classwork',
  capturedAt: Date.now(),
  hasClassworkGrade: true,
  ...fields,
});

/** One Step Algebra session, as StepByStepAlgebraCore and App.handleStepGrade report it. */
const stepSession = (studentId) => {
  const s = { studentId, browser: emptyQuestionRecord(), equation: parseEquationInput(STEP_QUESTION) };
  s.step = async (operation, operand) => {
    const before = s.equation;
    const move = { ...applyBalancedOperation({ equationState: s.equation, operation, operand, placementBySide: {} }), placementBySide: {} };
    const afterMove = resolveEquationAfterMove(move, 3, move.requiredCancellationSides);
    const action = STEP_ACTIONS.BALANCED_MOVE;
    const stepGrade = equationMoveStepGrade({ action, move, supportLevel: 3, before, after: afterMove, question: STEP_QUESTION });
    const previousTotalAttempts = Number(s.browser.totalAttempts) || 0;
    s.browser = recordQuestionStep({
      record: s.browser, stepGrade, countsAttempt: stepActionCountsAttempt(action),
      statePatch: equationStatePatch({ equation: afterMove, supportLevel: 3, stepNumber: Number(s.browser.algebraState?.stepNumber || 0) + 1 }),
      supportUsage: null, maximumAttempts: 3, occurredAt: Date.now(),
    }).record;
    s.equation = afterMove;
    return ingest(studentId, envelopeFor(studentId, STEP_QUESTION, {
      kind: 'stepSubmission', previousTotalAttempts, record: s.browser,
      stepWork: normalizeStepWork(equationStepWork({ action, before, after: afterMove, move, supportLevel: 3 })),
    }));
  };
  s.check = async (answer) => {
    const previousTotalAttempts = Number(s.browser.totalAttempts) || 0;
    const receipt = await ingest(studentId, envelopeFor(studentId, STEP_QUESTION, {
      kind: 'ordinarySubmission', previousTotalAttempts,
      record: { ...s.browser, totalAttempts: previousTotalAttempts + 1, attemptCount: previousTotalAttempts + 1 },
      response: { kind: 'opaque', type: 'stepAlgebra', value: answer, fields: [] },
    }));
    const grade = (await db.collection('grades').doc(studentId).get()).data();
    s.browser = grade.gradesByAssignment[ASSIGNMENT_ID]['0'];
    return receipt;
  };
  return s;
};

/* --- Firestore's side: each evidence document delivered once, on create --- */

const delivered = new Map();
const deliverCreatedEvidence = async (studentId) => {
  const seen = delivered.get(studentId) || new Set();
  const snapshot = await db.collection('grades').doc(studentId).collection('evidenceEvents').get();
  for (const evidence of snapshot.docs) {
    if (seen.has(evidence.id)) continue;
    seen.add(evidence.id);
    // eslint-disable-next-line no-await-in-loop
    await fns.updateMyMathPathMasteryFromEvidence.run({ params: { studentId, eventId: evidence.id }, data: evidence });
  }
  delivered.set(studentId, seen);
};

const evidenceDocuments = async (studentId) => (
  await db.collection('grades').doc(studentId).collection('evidenceEvents').get()
).docs.map((entry) => ({ id: entry.id, ...entry.data() }));

/** The one question row the server's mastery holds for this skill. */
const masteryRow = async (studentId) => {
  const profile = (await db.collection('studentMasteryProfiles').doc(studentId).get()).data();
  const entry = profile?.profiles?.[SKILL];
  assert.ok(entry, `the server holds mastery of ${SKILL}`);
  const rows = Object.values(entry.questions || {});
  assert.equal(rows.length, 1, 'one question answered, one row');
  return { entry, row: rows[0] };
};

/* --- the cases ------------------------------------------------------------ */

test('a step before the first Check, then a correct first Check: the server\'s mastery counts a correct first try', async () => {
  const studentId = STUDENTS[0];
  const s = stepSession(studentId);
  await s.step('subtract', '6');
  await deliverCreatedEvidence(studentId);
  const receipt = await s.check('x=5');
  assert.equal(receipt.totalAttempts, 1);
  assert.equal(s.browser.status, 'correct', 'the server graded the answer right');
  await deliverCreatedEvidence(studentId);

  const events = await evidenceDocuments(studentId);
  assert.equal(events.length, 1, 'one attempt, one evidence event: a step writes none');
  assert.equal(events[0].performance.isCorrect, true);
  assert.equal(events[0].performance.attemptNumber, 1);

  const { entry, row } = await masteryRow(studentId);
  assert.equal(row.s, 1, 'an independent success on the first try');
  assert.equal(row.n, 1);
  assert.equal(entry.accumulator.independentSuccesses, 1);
  assert.equal(entry.mastery.estimate, 100, 'scored by its only attempt, which was right');
});

test('steps after an attempt leave that attempt\'s evidence event exactly as the attempt wrote it', async () => {
  const studentId = STUDENTS[1];
  const s = stepSession(studentId);
  await s.check('x=4');
  assert.equal(s.browser.status === 'correct', false, 'a wrong first Check');
  await deliverCreatedEvidence(studentId);
  const [attempt] = await evidenceDocuments(studentId);
  assert.equal(attempt.performance.isCorrect, false);
  assert.equal(attempt.performance.status, s.browser.status);

  await s.step('subtract', '6');
  await s.step('divide', '3');
  await deliverCreatedEvidence(studentId);

  const events = await evidenceDocuments(studentId);
  assert.equal(events.length, 1, 'no new event for a step');
  assert.deepEqual(events[0], attempt, 'the attempt\'s event, with every field it had (its misconception fields included), is untouched');

  // The next real attempt is attempt 2, and is the one mastery scores.
  await s.check('x=5');
  await deliverCreatedEvidence(studentId);
  const { row } = await masteryRow(studentId);
  assert.equal(row.n, 2);
  assert.equal(row.s, 1);
});

test('a question with no steps is unchanged: each Check is one event, applied once', async () => {
  const studentId = STUDENTS[2];
  for (const [index, value] of ['8', '9'].entries()) {
    // eslint-disable-next-line no-await-in-loop
    await ingest(studentId, envelopeFor(studentId, LITERAL_QUESTION, {
      kind: 'ordinarySubmission', previousTotalAttempts: index,
      record: { status: 'attempted', totalAttempts: index + 1, attemptCount: index + 1 },
      response: { kind: 'literal', value },
    }));
    // eslint-disable-next-line no-await-in-loop
    await deliverCreatedEvidence(studentId);
  }
  const events = await evidenceDocuments(studentId);
  assert.deepEqual(events.map((event) => [event.performance.attemptNumber, event.performance.isCorrect]).sort(), [[1, false], [2, true]]);
  const { row } = await masteryRow(studentId);
  assert.equal(row.n, 2);
  assert.equal(row.s, 1);
});

test('an authorized replacement (attempts reset on a new variant), then a correct Check: mastery counts it', async () => {
  const studentId = STUDENTS[3];
  // Three wrong tries, as the server recorded them: the question is expired.
  for (let index = 0; index < 3; index += 1) {
    // eslint-disable-next-line no-await-in-loop
    await ingest(studentId, envelopeFor(studentId, LITERAL_QUESTION, {
      kind: 'ordinarySubmission', previousTotalAttempts: index,
      record: { status: 'attempted', totalAttempts: index + 1, attemptCount: index + 1 },
      response: { kind: 'literal', value: '8' },
    }));
  }
  await deliverCreatedEvidence(studentId);
  const expired = (await db.collection('grades').doc(studentId).get()).data().gradesByAssignment[ASSIGNMENT_ID]['1'];
  assert.equal(expired.status, 'expired');

  await ingest(studentId, envelopeFor(studentId, LITERAL_QUESTION, {
    kind: 'questionReplacement', previousTotalAttempts: 3, variantIndex: 1,
    record: { status: 'unattempted', totalAttempts: 0, attemptCount: 0, variantIndex: 1 },
  }));
  await deliverCreatedEvidence(studentId);
  assert.equal((await evidenceDocuments(studentId)).length, 3, 'a replacement is not an attempt and writes no event');

  await ingest(studentId, envelopeFor(studentId, LITERAL_QUESTION, {
    kind: 'ordinarySubmission', previousTotalAttempts: 0, variantIndex: 1,
    record: { status: 'attempted', totalAttempts: 1, attemptCount: 1, variantIndex: 1 },
    response: { kind: 'literal', value: '9' },
  }));
  await deliverCreatedEvidence(studentId);
  const { row } = await masteryRow(studentId);
  assert.equal(row.s, 1, 'the new version answered right is the question\'s final attempt');
});
