// functions/testCycleFunctions.js UNDER THE REQUEST WRAPPER behaves exactly
// as before (functions/lib/districtRequest.js; the lead's standard: run
// wrapped and as it was, on the same inputs, for nine callers and the students
// of the class, tests/platform/helpers/wrappedFunctionsProof.mjs).
// Thirty-two callables and the abandoned-exam job.
//
// Every state is built by the platform's own functions, from the Test Cycle
// certification fixture (tests/fixtures/testCycleCertificationFixture.mjs:
// one Algebra Test Cycle of 25 secure questions over five targets): the
// teacher opens the class's sessions, waives Ada's Review, Ada sits the Test
// (13 of 25 right: 52%) and submits it, the teacher releases it, and her
// Corrections open. Ben's support plan lists fewer items, as the profile
// editor saves one. Ids are drawn from where the database stands, so no step
// of the chain overwrites another's (wrappedFunctionsProof.mjs firstDraw).

import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { buildSupportProjection } from '../../functions/shared/supportProfileModel.mjs';
import { documentDb } from './helpers/wrappedFunctionsHarness.mjs';
import { AS_SHIPPED_DIFFERENCES, asShippedWithClassUnstamped, CALLERS, CURRENT, NOT_IN_A_DISTRICT, RAN, TEACHER, UNKNOWN, WROTE, callerRequest, compareCase, proveIdentical, standInR2SwitchesOff, stateAfter, studentAccount, tableOf, unknownDistrictCasesAsShipped, unknownDistrictCasesNotRefused, expectFromRecordsFindings, expectClaimRequiredFindings, OWN_SETTINGS_RUNS } from './helpers/wrappedFunctionsProof.mjs';
// The words a student whose class names no district is refused with (functions/lib/districtRequest.js studentRecordFromClass).
const { STUDENT_CLASS_HAS_NO_DISTRICT } = createRequire(import.meta.url)('../../functions/lib/districtRequest.js');
import {
  CERT_ASSIGNMENT_ID as A, CERT_CLASS_ID as C, certAnswerFromPrompt, certAssessmentPolicy, certAssignment, certBlueprint, certFamilies,
} from '../fixtures/testCycleCertificationFixture.mjs';

// "Exactly as before" is the module before R2: R2's two switches (issueDistrictClaim, requestDistrictFromAccount)
// stood in as off for every test here, whatever ships. Each case is also run once more, wrapped, with them as
// shipped; the last test pins what that changes (wrappedFunctionsProof.mjs AS_SHIPPED_DIFFERENCES).
let restoreR2Switches = () => {};
before(() => { restoreR2Switches = standInR2SwitchesOff(); });
after(() => { restoreR2Switches(); });

const NOW = Date.parse('2026-12-04T15:00:00.000Z');
const TEST_CYCLE = { file: 'testCycleFunctions.js', nowMs: NOW, fresh: true, firstDraw: (db) => db.dump().length * 1000 };
const ADA = studentAccount('u-ada');
const STUDENTS = {
  'student of the class': ADA,
  'student of the class, unknown district': studentAccount('u-ada', { [DISTRICT_FIELD]: UNKNOWN }),
};
const WRONG = '-999999';

// Ben's plan lists fewer items (25%), as the profile editor saves it.
const fewerItems = () => JSON.parse(JSON.stringify(buildSupportProjection({
  revisions: [{
    id: 'r1', revisionId: 'r1', revision: 1, status: 'active', effectiveStart: '2026-08-17', effectiveEnd: null,
    inclusionStatus: false, accommodations: [{ id: 'reduced-item-count-same-rigor', params: { itemReduction: { mode: 'percent', value: 25 } } }], modifications: [],
  }],
  todayKey: '2026-10-01',
  updatedAt: '2026-10-01T12:00:00.000Z',
})));
const student = (first, classId = C, extra = {}) => ({
  classId, firstName: first, lastName: 'Lovelace', displayName: `${first} Lovelace`, assignedTeacherEmail: TEACHER, status: 'active', gradesByAssignment: {}, ...extra,
});
const BASE = Object.freeze({
  // Stamped, as the backfill stamps every class before R2 ships: a student's district is their class's
  // (studentRecordFromClass). The as-shipped test runs a student's case with it unstamped too.
  [`classes/${C}`]: { name: 'Period 1', period: '1', course: 'algebra1', teacherOfRecord: TEACHER, status: 'active', [DISTRICT_FIELD]: CURRENT },
  'classes/c-other': { name: 'Period 2', period: '2', course: 'algebra1', teacherOfRecord: TEACHER, status: 'active' },
  'grades/u-ada': student('Ada'),
  'grades/u-ben': student('Ben', C, { profile: fewerItems() }),
  'grades/u-cal': student('Cal', 'c-other'),
  [`assignments/${A}`]: certAssignment(),
  // The same unit without its contract yet: the teacher attaches one.
  'assignments/plain': { ...certAssignment({ assignmentId: 'plain' }), assessmentPolicy: null, testBlueprint: null, createdBy: CALLERS.teacher.uid, teacherEmail: TEACHER },
  ...Object.fromEntries(certFamilies().map((family) => [`pathQuestionBank/${family.id}`, family])),
});

const step = async (spec, name, data, auth, from) => {
  const ran = await stateAfter(spec, name, { data, auth }, from);
  assert.ok(ran.outcome.answered, `${name} answered while building the state: ${JSON.stringify(ran.outcome.failed)}`);
  return ran;
};

/**
 * The outcomes, pinned: per input, one letter per caller, in the order of the
 * nine (no sign-in, student, student unknown district, teacher, teacher unknown
 * district, teacher this district, another teacher, root administrator, root
 * administrator unknown district), then Ada (the student of the class) and Ada
 * unknown district. A answered, U unauthenticated, P permission-denied,
 * I invalid-argument, F failed-precondition. The same on both sides in every
 * case; pinned so a change in either is seen.
 */
const TABLES = {
  createSecureExamSession: { 'an ACT practice for Ben': 'U P P A P A P A P P P', 'no student': 'U P P I I I I I I P P' },
  startSecureExamSession: { 'Ada\'s Test': 'U P P P P P P P P A P', 'no session': 'U P P P P P P P P I I' },
  listStudentSecureExamSessions: { 'her sessions': 'U P P P P P P P P A A' },
  getStudentSecureExamReview: { 'her released Test': 'U P P P P P P P P A A', 'no session': 'U P P P P P P P P I I' },
  releaseTestCycleAnswers: { 'the Test\'s answers': 'U P P A P A P A P P P', 'unconfirmed': 'U P P F F F P F F P P' },
  issueSecureExamQuestion: { 'the next question': 'U P P P P P P P P A P', 'no session': 'U P P P P P P P P I I' },
  saveSecureExamDraft: { 'a draft of the last': 'U P P P P P P P P A P', 'no question': 'U P P P P P P P P I I' },
  submitSecureExamResponse: { 'the last answer': 'U P P P P P P P P A P', 'no question': 'U P P P P P P P P I I' },
  recordSecureExamIntegrityEvent: { 'a tab switch': 'U P P P P P P P P A P', 'an unknown event': 'U P P P P P P P P I I' },
  finalizeSecureExam: { 'Ada submits': 'U P P P P P P P P A P', 'no session': 'U P P P P P P P P I I' },
  listProctorExamSessions: { 'course Tests': 'U P P A A A A A A P P' },
  proctorExamAction: { 'five more minutes': 'U P P A P A P A P P P', 'an unknown action': 'U P P I I I I I I P P' },
  assignTestCycleSessions: { 'the class': 'U P P A A A P A A P P', 'no assignment': 'U P P I I I I I I P P' },
  preflightTestCycleAssignment: { 'the unit': 'U P P A A A P A A P P', 'no assignment': 'U P P I I I I I I P P' },
  preflightTestCycleCandidate: { 'a draft': 'U P P A A A A A A P P', 'no draft': 'U P P I I I I I I P P' },
  getStudentTestCycle: { 'her card': 'U P P P P P P P P A A', 'no assignment': 'U P P P P P P P P I I' },
  issueTestCycleCorrectionQuestion: { 'her first correction': 'U P P P P P P P P A P', 'no correction': 'U P P P P P P P P I I' },
  submitTestCycleCorrectionResponse: { 'the correction answered': 'U P P P P P P P P A P', 'no question': 'U P P P P P P P P I I' },
  teacherTestCycleAction: { 'waive Ben\'s Review': 'U P P A A A P A A P P', 'an unknown action': 'U P P I I I P I I P P' },
  listTeacherTestCycleRecords: { 'the unit': 'U P P A A A P A A P P', 'no assignment': 'U P P I I I I I I P P' },
  getTeacherTestCyclePlans: { 'Ada\'s plans': 'U P P A A A P A A P P', 'no student': 'U P P I I I P I I P P' },
  releaseTestCycleResults: { 'Ada\'s Test': 'U P P A P A P A P P P', 'no assignment': 'U P P I I I I I I P P' },
  updateTestCyclePolicy: { 'a 75 cap': 'U P P A A A P A A P P', 'a cap above 100': 'U P P I I I P I I P P' },
  previewTestCycleSecureItems: { 'the Test': 'U P P A A A P A A P P', 'no assignment': 'U P P I I I I I I P P' },
  gradeTestCyclePreviewItem: { 'a previewed item': 'U P P A A A P P P P P', 'no item': 'U P P I I I I I I P P' },
  attachTestCycleContract: { 'the contract': 'U P P A A A P A A P P', 'no blueprint': 'U P P I I I P I I P P' },
  updateTestCycleAudience: { 'another class': 'U P P A A A P A A P P', 'nobody': 'U P P I I I P I I P P' },
  updateTestCycleAvailability: { 'open at any time': 'U P P A A A P A A P P', 'an unknown change': 'U P P I I I P I I P P' },
  adjustTestCycleGrade: { 'set by hand': 'U P P A A A P A A P P', 'above 100': 'U P P I I I P I I P P' },
  setTestCycleReducedItems: { 'Ben, one fewer': 'U P P A A A P A A P P', 'Ada, whose plan lists none': 'U P P F F F P F F P P' },
  runTestCycleBulkAction: { 'waive the class\'s Review': 'U P P A P A P A P P P', 'no operation id': 'U P P I I I P I I P P' },
  getTestCycleOperation: { 'the operation': 'U P P A A A P A A P P', 'no operation id': 'U P P I I I P I I P P' },
};

let built = null;
/** Every state the cases start from, built by the platform's own functions. */
const states = async () => {
  if (built) return built;
  const opened = await step(TEST_CYCLE, 'assignTestCycleSessions', { assignmentId: A, classId: C }, CALLERS.teacher, BASE);
  const examSessionId = opened.outcome.answered.students.find((entry) => entry.studentId === 'u-ada').examSessionId;
  const waived = await step(TEST_CYCLE, 'teacherTestCycleAction', { assignmentId: A, studentId: 'u-ada', action: 'waiveReview' }, CALLERS.teacher, opened.seed);
  const started = await step(TEST_CYCLE, 'startSecureExamSession', { examSessionId }, ADA, waived.seed);
  // Ada answers 13 of the 25 right, as she would: the answer read from the prompt she is shown.
  let seed = started.seed;
  let question = null;
  let lastQuestion = null;
  for (let index = 0; index < 25; index += 1) {
    // eslint-disable-next-line no-await-in-loop
    const issued = await step(TEST_CYCLE, 'issueSecureExamQuestion', { examSessionId }, ADA, seed);
    question = issued.outcome.answered.questionInstance;
    if (index === 24) lastQuestion = issued.seed;
    // eslint-disable-next-line no-await-in-loop
    const answered = await step(TEST_CYCLE, 'submitSecureExamResponse', {
      examSessionId, questionInstanceId: question.questionInstanceId, submissionId: `submission-${index}`,
      responsePayload: { responses: { answer: index < 13 ? certAnswerFromPrompt(question.prompt) : WRONG } },
    }, ADA, issued.seed);
    seed = answered.seed;
  }
  const finalized = await step(TEST_CYCLE, 'finalizeSecureExam', { examSessionId }, ADA, seed);
  const released = await step(TEST_CYCLE, 'releaseTestCycleResults', { assignmentId: A, stage: 'test', studentIds: ['u-ada'] }, CALLERS.teacher, finalized.seed);
  const card = await step(TEST_CYCLE, 'getStudentTestCycle', { assignmentId: A }, ADA, released.seed);
  assert.equal(card.outcome.answered.stage, 'corrections');
  assert.match(card.outcome.answered.detail, /Your test was 52%/);
  const correctionId = released.seed[`testCycleCorrectionPlans/${A}__u-ada`].plan.targets[0].correctionId;
  const correction = await step(TEST_CYCLE, 'issueTestCycleCorrectionQuestion', { assignmentId: A, correctionId }, ADA, released.seed);
  const listing = await step(TEST_CYCLE, 'listTeacherTestCycleRecords', { assignmentId: A }, CALLERS.teacher, released.seed);
  const preview = await step(TEST_CYCLE, 'previewTestCycleSecureItems', { assignmentId: A }, CALLERS.teacher, BASE);
  const operation = await step(TEST_CYCLE, 'runTestCycleBulkAction', { assignmentId: A, action: 'waiveReview', scope: { kind: 'class', classId: C }, operationId: 'operation-1' }, CALLERS.teacher, opened.seed);
  built = {
    opened: opened.seed, waived: waived.seed, started: started.seed, lastQuestion, lastQuestionId: question.questionInstanceId, finalized: finalized.seed, released: released.seed,
    examSessionId, correctionId, correctionIssued: correction.seed, correctionQuestion: correction.outcome.answered.questionInstance,
    confirmKeys: listing.outcome.answered.answersRelease.test.confirmKeys, previewItemId: preview.outcome.answered.items[0].previewItemId,
    operation: operation.seed, operationId: operation.outcome.answered.operationId,
  };
  return built;
};

// RELEASE R5 (claimRequired on): the cases of this file that break the rule in wrappedFunctionsProof.mjs. Two
// are a caller whose label names a district the platform does not have, adding a class to a Test's audience: as
// release R2 shipped the class is added before the district is first asked for; with claimRequired on the call is
// refused first and nothing is written (R5-PRE2, tests/platform/callerWithoutDistrictWritesNothing.test.mjs).
// And the job with the database down: with claimRequired on the wrapper asks which districts' records are active,
// which fails too and is logged (one more line); the job's own failure is the same.
expectClaimRequiredFindings({
  'finalizeAbandonedSecureExams, the database down': 'the database is unavailable Wrote nothing. Differs: log, requests.',
  'updateTestCycleAudience another class, teacher, unknown district': 'This account is not assigned to a district. Wrote nothing. Differs: answer, database, touches.',
  'updateTestCycleAudience another class, root administrator, unknown district': 'This account is not assigned to a district. Wrote nothing. Differs: answer, database, touches.',
});

// RELEASE R7 (knownDistrictsFromRecords on): the cases of this file that break the rule in wrappedFunctionsProof.mjs.
// Each is a scheduled job with THE DATABASE DOWN. Since R7 a job told no list reads its districts from the
// district records first: that read fails, so the run fails there ("the list of districts could not be read;
// nothing was done", logged) before any pass. The job fails with the same error as before, and writes nothing,
// as before; what differs is where it stopped, so what it logged and which reads it reached.
expectFromRecordsFindings({
  'finalizeAbandonedSecureExams, the database down': 'the database is unavailable Wrote nothing. Differs: log, requests.',
});

test('testCycleFunctions: the thirty-two callables, wrapped, behave exactly as before', async () => {
  const s = await states();
  const from = (seed) => () => documentDb(seed);
  const cases = [
    ['createSecureExamSession', { 'an ACT practice for Ben': { studentId: 'u-ben', examType: 'act', questionCount: 5 }, 'no student': { examType: 'act' } }, from(BASE)],
    ['startSecureExamSession', { 'Ada\'s Test': { examSessionId: s.examSessionId }, 'no session': {} }, from(s.waived)],
    ['listStudentSecureExamSessions', { 'her sessions': {} }, from(s.released)],
    ['getStudentSecureExamReview', { 'her released Test': { examSessionId: s.examSessionId }, 'no session': {} }, from(s.released)],
    ['releaseTestCycleAnswers', { 'the Test\'s answers': { assignmentId: A, stage: 'test', confirmed: s.confirmKeys }, 'unconfirmed': { assignmentId: A, stage: 'test', confirmed: [] } }, from(s.released)],
    ['issueSecureExamQuestion', { 'the next question': { examSessionId: s.examSessionId }, 'no session': {} }, from(s.started)],
    ['saveSecureExamDraft', { 'a draft of the last': { examSessionId: s.examSessionId, questionInstanceId: s.lastQuestionId, responsePayload: { responses: { answer: '5' } } }, 'no question': { examSessionId: s.examSessionId } }, from(s.lastQuestion)],
    ['submitSecureExamResponse', { 'the last answer': { examSessionId: s.examSessionId, questionInstanceId: s.lastQuestionId, submissionId: 'submission-x', responsePayload: { responses: { answer: WRONG } } }, 'no question': { examSessionId: s.examSessionId } }, from(s.lastQuestion)],
    ['recordSecureExamIntegrityEvent', { 'a tab switch': { examSessionId: s.examSessionId, eventId: 'event-1', type: 'tab_switch' }, 'an unknown event': { examSessionId: s.examSessionId, eventId: 'event-2', type: 'blur' } }, from(s.started)],
    ['finalizeSecureExam', { 'Ada submits': { examSessionId: s.examSessionId }, 'no session': {} }, from(s.lastQuestion)],
    ['listProctorExamSessions', { 'course Tests': { examType: 'courseTest' } }, from(s.started)],
    ['proctorExamAction', { 'five more minutes': { examSessionId: s.examSessionId, action: 'extendTime', minutes: 5 }, 'an unknown action': { examSessionId: s.examSessionId, action: 'shout' } }, from(s.started)],
    ['assignTestCycleSessions', { 'the class': { assignmentId: A, classId: C }, 'no assignment': { classId: C } }, from(BASE)],
    ['preflightTestCycleAssignment', { 'the unit': { assignmentId: A }, 'no assignment': {} }, from(BASE)],
    ['preflightTestCycleCandidate', { 'a draft': { assignment: certAssignment() }, 'no draft': {} }, from(BASE)],
    ['getStudentTestCycle', { 'her card': { assignmentId: A }, 'no assignment': {} }, from(s.released)],
    ['issueTestCycleCorrectionQuestion', { 'her first correction': { assignmentId: A, correctionId: s.correctionId }, 'no correction': { assignmentId: A } }, from(s.released)],
    ['submitTestCycleCorrectionResponse', {
      'the correction answered': { assignmentId: A, correctionId: s.correctionId, questionInstanceId: s.correctionQuestion.questionInstanceId, responsePayload: { responses: { answer: certAnswerFromPrompt(s.correctionQuestion.prompt) } }, reflection: 'I added the wrong numbers.' },
      'no question': { assignmentId: A, correctionId: s.correctionId },
    }, from(s.correctionIssued)],
    ['teacherTestCycleAction', { 'waive Ben\'s Review': { assignmentId: A, studentId: 'u-ben', action: 'waiveReview' }, 'an unknown action': { assignmentId: A, studentId: 'u-ben', action: 'shout' } }, from(s.opened)],
    ['listTeacherTestCycleRecords', { 'the unit': { assignmentId: A }, 'no assignment': {} }, from(s.released)],
    ['getTeacherTestCyclePlans', { 'Ada\'s plans': { assignmentId: A, studentId: 'u-ada' }, 'no student': { assignmentId: A } }, from(s.released)],
    ['releaseTestCycleResults', { 'Ada\'s Test': { assignmentId: A, stage: 'test', studentIds: ['u-ada'] }, 'no assignment': { stage: 'test', studentIds: ['u-ada'] } }, from(s.finalized)],
    ['updateTestCyclePolicy', { 'a 75 cap': { assignmentId: A, policy: { maxRecordedGrade: 75 } }, 'a cap above 100': { assignmentId: A, policy: { maxRecordedGrade: 140 } } }, from(s.opened)],
    ['previewTestCycleSecureItems', { 'the Test': { assignmentId: A }, 'no assignment': {} }, from(BASE)],
    ['gradeTestCyclePreviewItem', { 'a previewed item': { assignmentId: A, previewItemId: s.previewItemId, responsePayload: { responses: { answer: '5' } } }, 'no item': { assignmentId: A } }, from(BASE)],
    ['attachTestCycleContract', { 'the contract': { assignmentId: 'plain', assessmentPolicy: certAssessmentPolicy(), testBlueprint: certBlueprint() }, 'no blueprint': { assignmentId: 'plain', assessmentPolicy: certAssessmentPolicy() } }, from(BASE)],
    ['updateTestCycleAudience', { 'another class': { assignmentId: A, addClassIds: ['c-other'] }, 'nobody': { assignmentId: A } }, from(s.opened)],
    ['updateTestCycleAvailability', { 'open at any time': { assignmentId: A, action: 'setTestPolicy', policy: 'alwaysOpen' }, 'an unknown change': { assignmentId: A, action: 'shout' } }, from(s.opened)],
    ['adjustTestCycleGrade', { 'set by hand': { assignmentId: A, studentId: 'u-ada', source: 'manual', grade: 88, note: 'regraded by hand' }, 'above 100': { assignmentId: A, studentId: 'u-ada', source: 'manual', grade: 140 } }, from(s.released)],
    ['setTestCycleReducedItems', { 'Ben, one fewer': { assignmentId: A, studentId: 'u-ben', excusedSlotIds: ['tA#2'] }, 'Ada, whose plan lists none': { assignmentId: A, studentId: 'u-ada', excusedSlotIds: ['tA#2'] } }, from(s.opened)],
    ['runTestCycleBulkAction', { 'waive the class\'s Review': { assignmentId: A, action: 'waiveReview', scope: { kind: 'class', classId: C }, operationId: 'operation-2' }, 'no operation id': { assignmentId: A, action: 'waiveReview', scope: { kind: 'all' } } }, from(s.opened)],
    ['getTestCycleOperation', { 'the operation': { assignmentId: A, operationId: s.operationId }, 'no operation id': { assignmentId: A } }, from(s.operation)],
  ];
  const tables = {};
  for (const [name, inputs, setup] of cases) {
    // eslint-disable-next-line no-await-in-loop
    tables[name] = tableOf(inputs, await proveIdentical(TEST_CYCLE, name, inputs, setup, { extraCallers: STUDENTS }), STUDENTS);
  }
  if (process.env.PRINT_TABLES) console.log(JSON.stringify(tables));
  assert.equal(Object.keys(tables).length, 32);
  assert.deepEqual(tables, TABLES);
  // Every callable reached its success for its own caller (the teacher, or Ada).
  cases.forEach(([name]) => assert.ok(Object.values(tables[name]).some((row) => row.includes('A')), `${name} answered some caller`));
});

test('testCycleFunctions: the abandoned-exam job, wrapped, behaves exactly as before', async () => {
  const s = await states();
  const name = 'finalizeAbandonedSecureExams';
  const outcomes = [];
  const job = async (label, nowMs, setup) => {
    const ran = await compareCase({ ...TEST_CYCLE, nowMs }, name, { scheduleTime: new Date(nowMs).toISOString() }, setup, { district: CURRENT, name, unknownDistrict: false }, `${name}, ${label}`);
    outcomes.push([label, ran.outcome.failed ? (ran.outcome.failed.theSharedFailure ? 'the database\'s own error' : `failed: ${ran.outcome.failed.message}`) : 'done', ran.wrote ? 'wrote' : 'wrote nothing']);
    return ran;
  };
  // Ada left her Test open: past the time the server finalizes it for her.
  const finalizesAt = Number(s.started[`examSessions/${s.examSessionId}`].autoFinalizeAt);
  assert.ok(finalizesAt > NOW, 'starting the Test set when it is finalized if abandoned');
  const late = await job('a Test left open past its time', finalizesAt + 60_000, () => documentDb(s.started));
  const session = Object.fromEntries(late.after)[`examSessions/${s.examSessionId}`];
  assert.equal(session.status, 'time_expired', 'the server closed the Test she left open: its time is up');
  await job('nothing due', NOW, () => documentDb(s.started));
  await job('the database down', NOW, () => documentDb({}, { failing: true }));
  // It runs as the current district (one district: the wrapper catches and
  // logs nothing; the database's own error reaches the platform, as before).
  // With nothing due it still records where its sweep of sessions started
  // before the hint existed has reached (platformMigrations).
  assert.deepEqual(outcomes, [
    ['a Test left open past its time', 'done', 'wrote'],
    ['nothing due', 'done', 'wrote'],
    ['the database down', 'the database\'s own error', 'wrote nothing'],
  ]);
});

// EVERY WRITER DRIVEN TO A WRITE (the lead, 2026-12-10). Every writer writes
// in the cases above but one: a student's card opens a Retest session for a
// student who missed the class's Test day, and only then writes.
test('testCycleFunctions: a student who missed the Test day is given a Retest when they open their card, wrapped, exactly as before', async () => {
  const s = await states();
  // The district's bell schedule: Period 1 meets on Saturday 5 December. The
  // teacher sets that day for the class; Ben's Review is waived; he never sits
  // the Test, and opens his card on the Tuesday after.
  const day = '2026-12-05';
  const withBell = { ...s.opened, 'settings/classSchedule': { modifiedSchedules: { [day]: { periods: { 1: { enabled: true, start: '08:00', end: '09:00' } } } } } };
  const testDay = await step(TEST_CYCLE, 'updateTestCycleAvailability', { assignmentId: A, action: 'setClassTestDay', classId: C, dateKey: day }, CALLERS.teacher, withBell);
  const waived = await step(TEST_CYCLE, 'teacherTestCycleAction', { assignmentId: A, studentId: 'u-ben', action: 'waiveReview' }, CALLERS.teacher, testDay.seed);
  const tuesday = { ...TEST_CYCLE, nowMs: Date.parse('2026-12-08T15:00:00.000Z') };
  const ben = studentAccount('u-ben');
  const name = 'getStudentTestCycle';
  const ran = await compareCase(tuesday, name, { data: { assignmentId: A }, auth: ben, rawRequest: { headers: {} } }, () => documentDb(waived.seed), callerRequest(name, ben), `${name}, Ben after the Test day`);
  assert.equal(ran.outcome.answered.stage, 'retest', 'he goes straight to a Retest');
  assert.ok(ran.wrote, 'and the Retest session is written');
  const sessions = (seed) => Object.keys(seed).filter((path) => /^examSessions\/[^/]+$/.test(path)).length;
  assert.equal(sessions(Object.fromEntries(ran.after)), sessions(waived.seed) + 1, 'one new session: his Retest');
});

test('testCycleFunctions: which functions reached a write in this proof, and why the others do not write', () => {
  // Reads by design: their success path is an answer, which their tables show
  // (a student's sessions and released review; the teacher's records, plans,
  // live sessions and a bulk operation's progress; the two preflights; the
  // secure item preview and the grading of a previewed item, which says it
  // writes nothing).
  const READS = [
    'getStudentSecureExamReview', 'getTeacherTestCyclePlans', 'getTestCycleOperation', 'gradeTestCyclePreviewItem', 'listProctorExamSessions',
    'listStudentSecureExamSessions', 'listTeacherTestCycleRecords', 'preflightTestCycleAssignment', 'preflightTestCycleCandidate', 'previewTestCycleSecureItems',
  ];
  assert.deepEqual([...RAN].filter((name) => !WROTE.has(name)).sort(), [...READS].sort());
  assert.equal(RAN.size, 33);
});

test('testCycleFunctions as shipped (R2 on), one district: every case above answers the same for every caller of the district', async () => {
  // A student is a caller of the district because their class is stamped (as the backfill stamps every class
  // before R2 ships): a student's district is their class's (studentRecordFromClass). With the class unstamped
  // the answer is the same while one district is known (functions/lib/oneKnownDistrict.js); once a second is,
  // the same student is refused, in the class's words, before anything is written.
  const s = await states();
  assert.deepEqual(await asShippedWithClassUnstamped(TEST_CYCLE, 'startSecureExamSession', { examSessionId: s.examSessionId }, ADA, s.waived, `classes/${C}`), { oneKnown: { answer: 'answered', wrote: true }, secondKnown: { answer: STUDENT_CLASS_HAS_NO_DISTRICT, wrote: false } });
  // Every case above was also run wrapped with R2's switches as shipped, on the same database, and compared with its
  // wrapped run as before (wrappedFunctionsProof.mjs compareCase). For every caller of the district (signed in or
  // not, teacher, administrator, student) nothing differs: the same answer, database, log, requests and touches. What
  // differs is only a caller whose sign-in names a district the platform does not have: now refused with the
  // district's refusal, writing nothing (before, these four writers answered and wrote).
  assert.deepEqual(Object.fromEntries(AS_SHIPPED_DIFFERENCES), {
    'assignTestCycleSessions the class, teacher, unknown district': ['answer', 'database', 'touches'],
    'assignTestCycleSessions the class, root administrator, unknown district': ['answer', 'database', 'touches'],
    'teacherTestCycleAction waive Ben\'s Review, teacher, unknown district': ['answer', 'database', 'touches'],
    'teacherTestCycleAction waive Ben\'s Review, root administrator, unknown district': ['answer', 'database', 'touches'],
    'adjustTestCycleGrade set by hand, teacher, unknown district': ['answer', 'database', 'touches'],
    'adjustTestCycleGrade set by hand, root administrator, unknown district': ['answer', 'database', 'touches'],
    'setTestCycleReducedItems Ben, one fewer, teacher, unknown district': ['answer', 'database', 'touches'],
    'setTestCycleReducedItems Ben, one fewer, root administrator, unknown district': ['answer', 'database', 'touches'],
  });
  assert.deepEqual(unknownDistrictCasesNotRefused(), {}, `each is refused with "${NOT_IN_A_DISTRICT}" and writes nothing`);
  assert.equal(Object.keys(unknownDistrictCasesAsShipped()).length, AS_SHIPPED_DIFFERENCES.size, 'every difference is such a caller');
});

test('the same cases with the district\'s own settings read (the second settings release): each the same, and only a caller whose district is unknown is newly refused', () => {
  // compareCase holds each case to it (wrappedFunctionsProof.mjs sameWithTheDistrictsOwnSettings).
  assert.ok(OWN_SETTINGS_RUNS.same > 0);
  assert.ok(OWN_SETTINGS_RUNS.withCopies > 0, 'some of them over a database with copies in it');
  assert.deepEqual([...OWN_SETTINGS_RUNS.refused].sort(), [
    'listTeacherTestCycleRecords the unit, root administrator, unknown district',
    'listTeacherTestCycleRecords the unit, teacher, unknown district',
  ]);
});
