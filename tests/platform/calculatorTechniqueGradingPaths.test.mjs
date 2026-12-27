/*
 * A CALCULATOR TECHNIQUE ITEM ON EVERY EXISTING GRADING PATH — WITH THE SWITCH ON
 * (docs/plans/2026-12-17-staar-calculator-technique-trainings.md, section 7).
 *
 * No grading path was changed for technique items. Each is driven here through
 * the pure function functions/gradingFunctions.js hands its grading to (the
 * callables themselves need Firestore), and each reaches the shared grader the
 * browser runs, so the server recomputes every stage from the record:
 *
 *   ingestStudentSubmissions (gradingFunctions.js 1054)   submissionIngestion.mjs buildIngestedAttempt
 *   the bell path: finalize (411, finalizeOneResponseCheckpoint),
 *     sweep (3023) and expedite (508) all decide through
 *                                                         responseCheckpointFinalizer.mjs decideCheckpointFinalization
 *                                                         and write through buildCheckpointFinalization
 *   advanceSectionRecovery (1213) / resolveHeldSectionRecovery (1391)
 *                                                         sectionRecoveryReadiness.mjs assessRecoverySlot (which
 *                                                         questions Recovery may deal), sectionRecoveryActions.mjs
 *   inspectStudentResponse (1595)                          responseInspector.mjs buildInspectorModel
 *   overrideStudentResponseGrade (1870)                    responseInspector.mjs replayStoredResponse ("Apply
 *                                                         corrected grade") and buildGradeOverride
 *   loadMyReviewWork (1727)                                functions/lib/reviewMyWork.js projectReviewMyWork
 *
 * The build constant is set before anything is imported, as a build with the
 * switch on defines it; this file is its own process (node --test).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

globalThis.__CALCULATOR_TECHNIQUES__ = true;

const { buildResponseCheckpointAction } = await import('../../src/platform/performance/responseCheckpoint.js');
const { buildCheckpointFinalization, decideCheckpointFinalization } = await import('../../functions/shared/responseCheckpointFinalizer.mjs');
const { CHECKPOINT_STATUS } = await import('../../functions/shared/responseCheckpointSchema.mjs');
const { buildIngestedAttempt, normalizeSubmissionEnvelope } = await import('../../functions/shared/submissionIngestion.mjs');
const { buildSubmissionEnvelope } = await import('../../functions/shared/submissionEnvelope.mjs');
const { gradeToolWork, serverResponseGradingSupport } = await import('../../functions/shared/serverGrading/serverResponseGrading.mjs');
const { assessRecoverySlot, RECOVERY_READINESS_ISSUE } = await import('../../functions/shared/sectionRecoveryReadiness.mjs');
const inspector = await import('../../functions/shared/responseInspector.mjs');
const { readSolveByGraphingItem, solveByGraphingReferenceWork } = await import('../../functions/shared/calculatorTechniques/solveByGraphingEachSide.mjs');

const require = createRequire(import.meta.url);
const reviewMyWork = require('../../functions/lib/reviewMyWork.js');

const DAY = '2026-09-14';
const CLASS_ID = 'class-a';
const CLASS_PERIOD = 'Period 3';
const DURING_CLASS = Date.parse('2026-09-14T15:20:00Z');
const AFTER_DUE = Date.parse('2026-09-22T12:00:00Z');
const SCHEDULE = {
  version: 2,
  daySchedules: { A: { periods: { [CLASS_PERIOD]: { enabled: true, start: '10:00', end: '10:50' } } } },
  weeklyDayTypes: { 1: 'A' },
  dayTypeOverrides: { [DAY]: 'A' },
  modifiedSchedules: {},
};

const ITEM = Object.freeze({
  questionId: 'q-tech',
  type: 'calculatorTechnique',
  toolId: 'calculatorTechnique',
  calculatorPolicy: 'graphing',
  prompt: 'A phone plan charges $15 plus $0.40 per GB. The bill was $55. How many GB?',
  calculatorTechnique: { id: 'solveByGraphingEachSide', mode: 'learn', equation: '0.4x + 15 = 55', units: 'GB' },
});
const item = readSolveByGraphingItem(ITEM);
const reference = () => structuredClone(solveByGraphingReferenceWork(item));
const answerOnly = () => ({ answer: '100', techniqueRecord: null });
/** The crossing "tapped" on lines that are not the two sides (y=2x does not pass through (100, 55)). */
const forged = () => {
  const work = reference();
  work.techniqueRecord.state.lines.push({ id: 3, text: 'y=2x', hidden: false });
  work.techniqueRecord.actions.find((action) => action.type === 'point-tapped').lineIds = [1, 3];
  return work;
};
const toolResponse = (work) => gradeToolWork({ toolId: 'calculatorTechnique', question: ITEM, work }).toolResponse;

const buildAssignment = () => ({
  id: 'A1',
  schemaVersion: 5,
  title: 'Solve by graphing',
  assignedClassIds: [CLASS_ID],
  releaseAt: '2026-09-01T00:00:00Z',
  dueAt: '2026-09-20',
  lateDueAt: '2026-09-21',
  sections: [{ id: 's-practice', role: 'classwork', questions: [ITEM] }],
});
const runtimeQuestions = (assignment) => assignment.sections.flatMap((section) => section.questions.map((question) => ({ ...question, activityRole: question.activityRole || section.role })));
const gradeDocument = () => ({ studentId: 'S1', classId: CLASS_ID, classPeriod: CLASS_PERIOD, gradesByAssignment: {} });

const ingest = (response, record = { status: 'correct', attemptCount: 1, totalAttempts: 1, partialCredit: 100, bestPartialCredit: 100 }) => buildIngestedAttempt({
  envelope: normalizeSubmissionEnvelope(buildSubmissionEnvelope({
    actionId: 'act-tech',
    kind: 'ordinarySubmission',
    studentId: 'S1',
    assignmentId: 'A1',
    questionIndex: 0,
    questionId: ITEM.questionId,
    activityRole: 'classwork',
    capturedAt: DURING_CLASS,
    previousTotalAttempts: 0,
    record,
    response,
  })),
  assignment: buildAssignment(),
  question: runtimeQuestions(buildAssignment())[0],
  canonicalRecord: null,
  gradeDocument: gradeDocument(),
  ingestedAt: DURING_CLASS + 5_000,
});

/* -------------------------------------------------------------- ingestion */

test('ingestion: the whole routine is graded by the server, correct, full credit', () => {
  const ingested = ingest(toolResponse(reference()));
  assert.equal(ingested.blocked, false, ingested.reason);
  assert.equal(ingested.gradedBy, 'server');
  assert.equal(ingested.record.status, 'correct');
  assert.equal(ingested.record.partialCredit, 100);
  assert.deepEqual(ingested.record.partGrades.map((part) => [part.id, part.isCorrect]), [
    ['left-graphed', true], ['right-graphed', true], ['window-shows-crossing', true], ['crossing-read', true], ['answer-from-point', true],
  ]);
});

test('ingestion: the right number with no routine earns only the answer stage, whatever the browser claims', () => {
  const ingested = ingest(toolResponse(answerOnly()));
  assert.equal(ingested.gradedBy, 'server');
  assert.equal(ingested.record.status, 'attempted', 'the claimed "correct" is not taken');
  assert.equal(ingested.record.partialCredit, 20);
});

test('ingestion: a forged tapped point (on lines that do not meet there) is not credited', () => {
  const ingested = ingest(toolResponse(forged()));
  assert.equal(ingested.gradedBy, 'server');
  assert.notEqual(ingested.record.status, 'correct');
  assert.equal(ingested.record.partGrades.find((part) => part.id === 'crossing-read').isCorrect, false);
  assert.equal(ingested.record.partialCredit, 80);
});

/* ------------------------------------------------------------- the bell path */

const checkpointFor = (work) => {
  const result = gradeToolWork({ toolId: 'calculatorTechnique', question: ITEM, work });
  const action = buildResponseCheckpointAction({
    identity: { studentId: 'S1', assignmentId: 'A1', questionIndex: 0, questionId: ITEM.questionId, variantIndex: 0, generationKey: 'A1|S1|0|variant:0' },
    question: ITEM,
    activityRole: 'classwork',
    answerState: { isComplete: result.isComplete === true, isCorrect: false, responseKey: result.toolResponse.value, questionDetails: '', parts: [], toolResponse: result.toolResponse },
    revision: 1,
    finalizeAt: new Date(AFTER_DUE).toISOString(),
    finalizationReason: 'final-due',
    finalizationContext: { classId: CLASS_ID, classPeriod: CLASS_PERIOD },
    previousTotalAttempts: 0,
    capturedAt: DURING_CLASS,
  });
  assert.ok(action, 'the client builder refused this checkpoint');
  return { ...action.payload, classId: CLASS_ID, serverAcknowledgedAt: new Date(DURING_CLASS), status: CHECKPOINT_STATUS.ACTIVE };
};
const decide = (checkpoint) => {
  const assignment = buildAssignment();
  return decideCheckpointFinalization({
    checkpoint,
    assignment,
    gradeDocument: gradeDocument(),
    gradeDocumentId: 'S1',
    question: runtimeQuestions(assignment)[0],
    schedule: SCHEDULE,
    classPeriod: CLASS_PERIOD,
    now: AFTER_DUE,
  });
};

test('the bell path (finalize, sweep, expedite): live work is finalized with the server\'s verdict, the same attempt ingestion records', () => {
  const checkpoint = checkpointFor(reference());
  assert.equal(checkpoint.response.kind, 'tool');
  const decision = decide(checkpoint);
  assert.equal(decision.action, 'finalize', decision.reason);
  assert.equal(decision.grading.isCorrect, true);
  const finalized = buildCheckpointFinalization({ checkpoint, assignment: buildAssignment(), question: runtimeQuestions(buildAssignment())[0], decision, gradeDocument: gradeDocument(), occurredAt: DURING_CLASS });
  assert.equal(finalized.record.gradedBy, 'server');
  assert.equal(finalized.record.status, 'correct');
  const ingested = ingest(checkpoint.response);
  assert.equal(finalized.record.partialCredit, ingested.record.partialCredit);
  assert.deepEqual(finalized.record.partGrades.map((part) => part.isCorrect), ingested.record.partGrades.map((part) => part.isCorrect));

  const partial = decide(checkpointFor(forged()));
  assert.equal(partial.action, 'finalize');
  assert.equal(partial.grading.isCorrect, false, 'a forged point is not credited at the bell either');
});

test('the bell path: a routine with no answer typed is not auto-submitted, as for every tool', () => {
  const checkpoint = checkpointFor({ ...reference(), answer: '' });
  assert.equal(checkpoint.isComplete, false);
  assert.equal(decide(checkpoint).status, CHECKPOINT_STATUS.INCOMPLETE_AT_CLOSE);
  // A forged "complete" flag does not change that: the server re-derives completeness.
  const claimed = decide({ ...checkpoint, isComplete: true });
  assert.equal(claimed.action, 'close');
  assert.equal(claimed.status, CHECKPOINT_STATUS.INCOMPLETE_AT_CLOSE);
  assert.equal(claimed.reason, 'incomplete-response');
});

/* ---------------------------------------------------------------- Recovery */

test('Recovery: a technique item is server-gradable, but as a single (static) item Recovery never deals it', () => {
  // The grader is available to Recovery's grading step (sectionRecoveryActions.mjs gradeRecoveryItem)…
  assert.equal(serverResponseGradingSupport(ITEM).supported, true);
  // …but Recovery only deals fresh Question Family instances (or a static item
  // a teacher bound to recovery content). A single technique item is neither,
  // so advanceSectionRecovery / resolveHeldSectionRecovery never reach it: the
  // slot is not ready, with the reason a teacher reads.
  const slot = assessRecoverySlot({ assignmentId: 'A1', question: { ...ITEM, activityRole: 'warmup' }, storageIndex: 0, label: 'Warm-Up Q1' });
  assert.equal(slot.ready, false);
  assert.deepEqual(slot.issues.map((issue) => issue.code), [RECOVERY_READINESS_ISSUE.STATIC_QUESTION]);
});

/* ------------------------------------------- the inspector and the override */

const storedEvidence = (response, ingested) => ({
  submittedResponse: response,
  automaticResult: { isCorrect: ingested.record.status === 'correct', parts: ingested.record.partGrades },
  automaticScore: ingested.record.partialCredit,
  submissionProvenance: 'exact-server-ingested-snapshot',
});

test('inspectStudentResponse: the inspector replays the stored work through the shared grader and shows each stage', () => {
  const response = toolResponse(forged());
  const ingested = ingest(response);
  const model = inspector.buildInspectorModel({
    assignment: buildAssignment(),
    question: runtimeQuestions(buildAssignment())[0],
    questionIndex: 0,
    section: 'classwork',
    student: { id: 'S1', classId: CLASS_ID },
    record: ingested.record,
    gradingEvidence: storedEvidence(response, ingested),
  });
  assert.equal(model.replay.available, true, model.replay.reason);
  assert.equal(model.replay.adapter, 'shared-grading-registry');
  assert.equal(model.replay.currentScore, 80);
  assert.equal(model.replay.discrepancy, false, 'today\'s verdict is the one recorded');
});

test('overrideStudentResponseGrade: "apply corrected grade" replays like any registry tool; a teacher may override a stage', () => {
  const response = toolResponse(reference());
  const ingested = ingest(response);
  const replay = inspector.replayStoredResponse({ question: runtimeQuestions(buildAssignment())[0], record: ingested.record, gradingEvidence: storedEvidence(response, ingested) });
  assert.equal(replay.available, true, replay.reason);
  assert.equal(replay.currentScore, 100);
  // A part-level override names one of the five stages, as for any tool's parts.
  const answerOnlyRecord = ingest(toolResponse(answerOnly())).record;
  const { override } = inspector.buildGradeOverride({
    record: answerOnlyRecord,
    score: 100,
    fieldId: 'crossing-read',
    reason: inspector.OVERRIDE_REASONS[0],
    actor: { uid: 'teacher-1' },
    at: '2026-09-23T12:00:00.000Z',
  });
  assert.equal(override.active, true);
  assert.deepEqual(override.fieldOverrides, { 'crossing-read': 100 });
  assert.ok(override.score > answerOnlyRecord.partialCredit);
  assert.throws(() => inspector.buildGradeOverride({ record: answerOnlyRecord, score: 100, fieldId: 'guessed', reason: inspector.OVERRIDE_REASONS[0], actor: { uid: 'teacher-1' } }), /not available for a part-level override/);
});

/* ------------------------------------------------------------ Review My Work */

const reviewDeps = async () => {
  const [deadlines, overrides, policies, rewards, familyGrading, familyInstance, delivered, availability, testCyclePolicy, calendar] = await Promise.all([
    import('../../functions/shared/sectionDeadline.mjs'),
    import('../../functions/shared/studentAssignmentOverrides.mjs'),
    import('../../functions/shared/activityPolicies.mjs'),
    import('../../functions/shared/classPointRewards.mjs'),
    import('../../functions/shared/questionFamilyGrading.mjs'),
    import('../../functions/shared/questionFamilyInstance.mjs'),
    import('../../functions/shared/serverGrading/deliveredQuestion.mjs'),
    import('../../functions/shared/assessmentAvailability.mjs'),
    import('../../functions/shared/testCyclePolicy.mjs'),
    import('../../functions/shared/instructionalCalendar.mjs'),
  ]);
  return { inspector, deadlines, overrides, policies, rewards, familyGrading, familyInstance, delivered, availability, testCyclePolicy, calendar };
};

test('loadMyReviewWork: the student sees their stored work and which stages were right, as for any registry tool', async () => {
  const response = toolResponse(forged());
  const ingested = ingest(response);
  const record = ingested.record;
  const projected = reviewMyWork.projectReviewMyWork({
    assignment: buildAssignment(),
    assignmentId: 'A1',
    studentId: 'S1',
    classId: CLASS_ID,
    gradeData: { gradesByAssignment: { A1: { 0: record } } },
    evidenceByIndex: {
      0: {
        assignmentId: 'A1',
        questionIndex: 0,
        submissionId: record.lastSubmissionId,
        variantIndex: record.variantIndex ?? 0,
        totalAttempts: record.totalAttempts,
        evidence: storedEvidence(response, ingested),
      },
    },
    deps: await reviewDeps(),
  });
  const [row] = projected.questions;
  assert.equal(row.responseSource, 'submitted');
  assert.equal(row.submittedResponse.kind, 'tool');
  assert.equal(row.submittedResponse.type, 'calculatorTechnique');
  // A tool's work travels as its canonical JSON text, cut at the review's 2,000-character text limit like every tool's.
  assert.equal(row.submittedResponse.value, response.value.slice(0, 2000));
  assert.equal(row.credit, 80);
  assert.deepEqual(row.parts.map((part) => [part.id, part.verdict]), [
    ['left-graphed', 'correct'], ['right-graphed', 'correct'], ['window-shows-crossing', 'correct'], ['crossing-read', 'incorrect'], ['answer-from-point', 'correct'],
  ]);
});
