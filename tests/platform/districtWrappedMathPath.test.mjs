// functions/mathPathFunctions.js UNDER THE REQUEST WRAPPER behaves exactly as
// before (functions/lib/districtRequest.js; the lead's standard: the module
// run wrapped and as it was, on the same inputs, for nine callers and a
// student of the class, tests/platform/helpers/wrappedFunctionsProof.mjs).
// Twenty-seven callables, two scheduled jobs and the evidence trigger. The
// bank is the real Algebra I seed; a session is started, and a question
// issued, by the platform itself, and the cases that follow start there.

import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { documentDb } from './helpers/wrappedFunctionsHarness.mjs';
import { AS_SHIPPED_DIFFERENCES, asShippedWithClassUnstamped, CALLERS, CURRENT, NOT_IN_A_DISTRICT, RAN, TEACHER, UNKNOWN, WROTE, asShippedSummaryOf, callerRequest, compareCase, isUnknownDistrictCase, proveIdentical, standInR2SwitchesOff, stateAfter, studentAccount, tableOf, uidOf, unknownDistrictCasesAsShipped, unknownDistrictCasesNotRefused, expectFromRecordsFindings, expectClaimRequiredFindings, OWN_SETTINGS_RUNS } from './helpers/wrappedFunctionsProof.mjs';
import { normalizeLabDefinition } from '../../src/platform/labs/labDefinitionSchema.js';
// The words a student whose class names no district is refused with (functions/lib/districtRequest.js studentRecordFromClass).
const { STUDENT_CLASS_HAS_NO_DISTRICT } = createRequire(import.meta.url)('../../functions/lib/districtRequest.js');

// "Exactly as before" is the module before R2: R2's two switches (issueDistrictClaim, requestDistrictFromAccount)
// stood in as off for every test here, whatever ships. Each case is also run once more, wrapped, with them as
// shipped; the last test pins what that changes (wrappedFunctionsProof.mjs AS_SHIPPED_DIFFERENCES).
let restoreR2Switches = () => {};
before(() => { restoreR2Switches = standInR2SwitchesOff(); });
after(() => { restoreR2Switches(); });

const require = createRequire(import.meta.url);
const algebra1 = require('../../functions/seeds/pathQuestionBank/algebra1_pathQuestionBank_seed.json');
const { Timestamp } = require('../../functions/node_modules/firebase-admin/lib/firestore/index.js');

const NOW = Date.parse('2026-12-04T15:00:00.000Z');
const WEEK = '2026-11-30';
// The week before WEEK: at the proof's clock it is the one that has just closed, the only week "sync now" publishes.
const CLOSED_WEEK = '2026-11-23';
const MATH_PATH = { file: 'mathPathFunctions.js', nowMs: NOW, fresh: true };
const STUDENTS = {
  'student of the class': studentAccount('u-ada'),
  'student of the class, unknown district': studentAccount('u-ada', { [DISTRICT_FIELD]: UNKNOWN }),
};
const BASE = Object.freeze({
  // Stamped, as the backfill stamps every class before R2 ships: a student's district is their class's
  // (studentRecordFromClass). The as-shipped test runs a student's case with it unstamped too.
  'classes/c1': { name: 'Period 1', period: '1', teacherOfRecord: TEACHER, course: 'algebra1', [DISTRICT_FIELD]: CURRENT },
  'grades/u-ada': { classId: 'c1', firstName: 'Ada', lastName: 'Lovelace', assignedTeacherEmail: TEACHER, course: 'algebra1' },
  ...Object.fromEntries(algebra1.documents.map((question) => [`pathQuestionBank/${question.id}`, question])),
});

// With the database down the wrapper's read of which districts' records are active (claimRequired on) fails too and
// is logged; the job's own failure is the same.
expectClaimRequiredFindings({
  'expireAskTeacherQuestions, the database down': 'the database is unavailable Wrote nothing. Differs: log, requests.',
  'publishWeeklyPathGrades, the database down': 'the database is unavailable Wrote nothing. Differs: log, requests.',
});

// RELEASE R7 (knownDistrictsFromRecords on): the cases of this file that break the rule in wrappedFunctionsProof.mjs.
// Each is a scheduled job with THE DATABASE DOWN. Since R7 a job told no list reads its districts from the
// district records first: that read fails, so the run fails there ("the list of districts could not be read;
// nothing was done", logged) before any pass. The job fails with the same error as before, and writes nothing,
// as before; what differs is where it stopped, so what it logged and which reads it reached.
expectFromRecordsFindings({
  'expireAskTeacherQuestions, the database down': 'the database is unavailable Wrote nothing. Differs: log, requests.',
  'publishWeeklyPathGrades, the database down': 'the database is unavailable Wrote nothing. Differs: log, requests.',
});

test('mathPathFunctions: the twenty-seven callables, wrapped, behave exactly as before', async () => {
  const started = await stateAfter(MATH_PATH, 'startMyMathPathSession', { data: { sessionKind: 'practice', targetAlignmentKey: 'texas:A.2A', assessmentFramework: 'algebra1' }, auth: STUDENTS['student of the class'] }, BASE);
  const sessionId = started.outcome.answered?.session?.sessionId ?? null;
  const issued = sessionId ? await stateAfter(MATH_PATH, 'issueNextQuestion', { data: { sessionId }, auth: STUDENTS['student of the class'] }, started.seed) : { seed: started.seed, outcome: null };
  // The platform built these states itself: a session started, then a question issued in it.
  assert.equal(typeof sessionId, 'string');
  assert.equal(typeof issued.outcome?.answered?.questionInstance?.questionInstanceId, 'string');
  const at = (seed) => () => documentDb(seed);
  const questionInstanceId = issued.outcome?.answered?.questionInstance?.questionInstanceId ?? null;
  const cases = [
    ['getPathRuntimeStatus', { status: {} }, at(BASE)],
    ['promoteQuestionToPathBank', { 'retired': {} }, at(BASE)],
    ['seedPathQuestionBank', { 'a dry run': { dryRun: true, items: [algebra1.documents[0]] }, 'no items': {} }, at(BASE)],
    ['withdrawQuestionFromPathBank', { 'a bank question': { bankId: algebra1.documents[0].id }, 'none named': {} }, at(BASE)],
    ['removeTestQuestionsFromPathBank', { 'a look': {}, 'a count it did not give': { removeCount: 3 } }, at(BASE)],
    ['diagnosePathSkill', { 'an Algebra I skill': { assessmentFramework: 'algebra1', targetAlignmentKey: 'texas:A.2A' }, 'nothing named': {} }, at(BASE)],
    ['resolveWeeklyPathGoalSnapshot', { 'this week': { weekKey: WEEK, goal: { questions: 10 } }, 'no week': {} }, at(BASE)],
    ['getStudentWeeklyPathGoalSnapshot', { 'this week': { weekKey: WEEK }, 'not a week': { weekKey: '2026-W49' } }, at(BASE)],
    ['getMyMathPathSkillProgress', { progress: {} }, at(BASE)],
    ['getMyWeeklyPathHistory', { history: {} }, at(BASE)],
    ['getMyWeeklyPathCompletions', { 'this week': { weekKey: WEEK }, 'no week': {} }, at(BASE)],
    ['setMyCcmrPlan', { 'a field it does not know': { plan: { tsia2: true } } }, at(BASE)],
    ['getTeacherWeeklyPathCompletions', { 'the class this week': { classId: 'c1', weekKey: WEEK }, 'no week': { classId: 'c1' } }, at(BASE)],
    ['getWeeklyPathClassroomSync', { 'the class': { classId: 'c1' }, 'no class': {} }, at(BASE)],
    ['setWeeklyPathClassroomSync', { 'turn it on': { classId: 'c1', enabled: true, maxPoints: 100 }, 'no class': {} }, at(BASE)],
    ['runWeeklyPathClassroomSyncNow', { 'the class, the week just closed': { classId: 'c1', weekKey: CLOSED_WEEK }, 'the class, the open week': { classId: 'c1', weekKey: WEEK }, 'no class': {} }, at(BASE)],
    ['setStudentPathIntervention', { 'a TEKS for the student': { studentId: 'u-ada', teksCode: 'A.2A' }, 'no student': {} }, at(BASE)],
    ['startMyMathPathSession', { practice: { sessionKind: 'practice', targetAlignmentKey: 'texas:A.2A', assessmentFramework: 'algebra1' }, 'an unknown kind': { sessionKind: 'explode' } }, at(BASE)],
    ['issueNextQuestion', { 'the session': { sessionId }, 'no session': {} }, at(started.seed)],
    ['submitPathResponse', { 'the question': { sessionId, questionInstanceId, submissionId: 'submission-1', responsePayload: { responses: { answer: '1<=y and y<=2' } } }, 'no session': {} }, at(issued.seed)],
    ['getMyPathSessionRecap', { 'the session': { sessionId }, 'no session': {} }, at(issued.seed)],
    ['submitModelingLab', { 'a lab it refuses': { assignmentId: 'a1', labId: 'lab-1', submissionId: 'submission-2', submission: {} }, 'nothing named': {} }, at(BASE)],
    ['hydrateAssignmentCcmr', { 'no assignment object': { assignmentId: 'a1' }, 'nothing named': {} }, at(BASE)],
    ['initializeStarterPathQuestionBank', { starter: {} }, at(BASE)],
    ['refreshBuiltInCoursePathBank', { algebra1: { courseId: 'algebra1' } }, at(BASE)],
    ['refreshReleasedAsvabPathBank', { asvab: {} }, at(BASE)],
    ['refreshReleasedCcmrPathBanks', { ccmr: {} }, at(BASE)],
    ['rebuildPathCoverage', { coverage: {} }, at(BASE)],
  ];
  // Per input, one letter per caller in the order of CALLERS (no sign-in,
  // student, student unknown district, teacher, teacher unknown district,
  // teacher this district, another teacher, root administrator, root unknown
  // district), then a student of the class and that student with an unknown
  // district. A answered; U unauthenticated; P permission-denied; I
  // invalid-argument; F failed-precondition. An unknown district is answered,
  // or refused by the function's own check, exactly as before.
  const expected = {
    getPathRuntimeStatus: { status: 'U P P P P P P A A P P' },
    promoteQuestionToPathBank: { retired: 'U P P F F F F F F P P' },
    seedPathQuestionBank: { 'a dry run': 'U P P P P P P A A P P', 'no items': 'U P P P P P P I I P P' },
    // The administrator's since the owner's approval (2026-12-11): every teacher is refused. The administrator's
    // withdrawal of this bank question is refused too (failed-precondition): it would leave its skill short of the
    // families a session needs, and no confirmation is sent. Both sides of the wrapper agree.
    withdrawQuestionFromPathBank: { 'a bank question': 'U P P P P P P F F P P', 'none named': 'U P P P P P P I I P P' },
    removeTestQuestionsFromPathBank: { 'a look': 'U P P P P P P A A P P', 'a count it did not give': 'U P P P P P P F F P P' },
    diagnosePathSkill: { 'an Algebra I skill': 'U P P P P P P A A P P', 'nothing named': 'U P P P P P P I I P P' },
    resolveWeeklyPathGoalSnapshot: { 'this week': 'U P P P P P P P P I I', 'no week': 'U P P P P P P P P I I' },
    getStudentWeeklyPathGoalSnapshot: { 'this week': 'U P P P P P P P P A A', 'not a week': 'U P P P P P P P P I I' },
    getMyMathPathSkillProgress: { progress: 'U P P P P P P P P A A' },
    getMyWeeklyPathHistory: { history: 'U P P P P P P P P A A' },
    getMyWeeklyPathCompletions: { 'this week': 'U P P P P P P P P A A', 'no week': 'U P P P P P P P P I I' },
    setMyCcmrPlan: { 'a field it does not know': 'U P P P P P P P P I I' },
    getTeacherWeeklyPathCompletions: { 'the class this week': 'U P P A A A P A A P P', 'no week': 'U P P I I I P I I P P' },
    getWeeklyPathClassroomSync: { 'the class': 'U P P A P A P A P P P', 'no class': 'I I I I I I I I I I I' },
    setWeeklyPathClassroomSync: { 'turn it on': 'U P P A P A P A P P P', 'no class': 'I I I I I I I I I I I' },
    // Publishing is for the week just closed; the open week is refused for everyone who gets that far (F), on any day.
    runWeeklyPathClassroomSyncNow: { 'the class, the week just closed': 'U P P A P A P A P P P', 'the class, the open week': 'U P P F P F P F P P P', 'no class': 'I I I I I I I I I I I' },
    setStudentPathIntervention: { 'a TEKS for the student': 'U P P A P A P A P P P', 'no student': 'U P P I I I I I I P P' },
    startMyMathPathSession: { practice: 'U P P P P P P P P A A', 'an unknown kind': 'U P P P P P P P P I I' },
    issueNextQuestion: { 'the session': 'U P P P P P P P P A A', 'no session': 'U P P P P P P P P I I' },
    submitPathResponse: { 'the question': 'U P P P P P P P P A A', 'no session': 'U P P P P P P P P I I' },
    getMyPathSessionRecap: { 'the session': 'U P P P P P P P P F F', 'no session': 'U P P P P P P P P I I' },
    submitModelingLab: { 'a lab it refuses': 'U P P P P P P P P I I', 'nothing named': 'U P P P P P P P P I I' },
    hydrateAssignmentCcmr: { 'no assignment object': 'U P P I I I I I I P P', 'nothing named': 'U P P I I I I I I P P' },
    initializeStarterPathQuestionBank: { starter: 'U P P P P P P F F P P' },
    refreshBuiltInCoursePathBank: { algebra1: 'U P P P P P P A A P P' },
    refreshReleasedAsvabPathBank: { asvab: 'U P P P P P P A P P P' },
    refreshReleasedCcmrPathBanks: { ccmr: 'U P P P P P P A P P P' },
    rebuildPathCoverage: { coverage: 'U P P P P P P A A P P' },
  };
  for (const [name, inputs, setup] of cases) {
    // eslint-disable-next-line no-await-in-loop
    assert.deepEqual(tableOf(inputs, await proveIdentical(MATH_PATH, name, inputs, setup, { extraCallers: STUDENTS }), STUDENTS), expected[name], name);
  }
});

test('mathPathFunctions: the two scheduled jobs and the evidence trigger, wrapped, behave exactly as before', async () => {
  const outcomes = [];
  const asJob = (name) => ({ district: CURRENT, name, unknownDistrict: false });
  const event = { scheduleTime: '2026-12-04T15:00:00.000Z' };
  for (const [name, label, setup] of [
    ['expireAskTeacherQuestions', 'a question asked long ago', () => documentDb({ ...BASE, 'askTeacherQuestions/q1': { studentId: 'u-ada', status: 'open', createdAtMs: NOW - 30 * 86_400_000, expiresAtMs: NOW - 86_400_000 } })],
    ['expireAskTeacherQuestions', 'the database down', () => documentDb({}, { failing: true })],
    ['publishWeeklyPathGrades', 'a class that syncs', () => documentDb({ ...BASE, 'weeklyPathClassroomSync/c1': { classId: 'c1', enabled: true, maxPoints: 100 } })],
    ['publishWeeklyPathGrades', 'the database down', () => documentDb({}, { failing: true })],
  ]) {
    // eslint-disable-next-line no-await-in-loop
    const ran = await compareCase(MATH_PATH, name, event, setup, asJob(name), `${name}, ${label}`);
    outcomes.push([name, label, ran.outcome.failed ? (ran.outcome.failed.theSharedFailure ? 'the database\'s own error' : 'failed') : 'done']);
  }
  // The evidence trigger runs when an evidence event is created: as the district of that event, else the current one.
  const name = 'updateMyMathPathMasteryFromEvidence';
  const created = (data) => ({ params: { studentId: 'u-ada', eventId: 'e1' }, data: { exists: true, id: 'e1', data: () => structuredClone(data) } });
  const evidence = { studentId: 'u-ada', eventKey: 'e1', alignmentKeys: ['texas:A.2A'], source: { activityRole: 'practice', masteryEligible: true }, performance: { score: 1 }, occurredAtMs: NOW - 60_000 };
  for (const [label, data, district] of [
    ['an unstamped event', evidence, CURRENT],
    ['an event of this district', { ...evidence, [DISTRICT_FIELD]: CURRENT }, CURRENT],
    ['an event of another district', { ...evidence, [DISTRICT_FIELD]: 'north-district' }, 'north-district'],
    ['another student\'s event', { ...evidence, studentId: 'u-ben' }, CURRENT],
  ]) {
    // eslint-disable-next-line no-await-in-loop
    const ran = await compareCase(MATH_PATH, name, created(data), () => documentDb(BASE), { district, name, unknownDistrict: false }, `${name}, ${label}`);
    outcomes.push([name, label, ran.outcome.failed ? 'failed' : 'done', ran.requests.length > 0 ? 'ran as its district' : 'touched nothing']);
  }
  // The jobs run as the current district (one district: nothing caught or
  // logged by the wrapper; the database's own error reaches the platform).
  // The trigger records the evidence as the event's own district, and a
  // stray event (another student's) touches nothing, as before.
  assert.deepEqual(outcomes, [
    ['expireAskTeacherQuestions', 'a question asked long ago', 'done'],
    ['expireAskTeacherQuestions', 'the database down', 'the database\'s own error'],
    ['publishWeeklyPathGrades', 'a class that syncs', 'done'],
    ['publishWeeklyPathGrades', 'the database down', 'the database\'s own error'],
    ['updateMyMathPathMasteryFromEvidence', 'an unstamped event', 'done', 'ran as its district'],
    ['updateMyMathPathMasteryFromEvidence', 'an event of this district', 'done', 'ran as its district'],
    ['updateMyMathPathMasteryFromEvidence', 'an event of another district', 'done', 'ran as its district'],
    ['updateMyMathPathMasteryFromEvidence', 'another student\'s event', 'done', 'touched nothing'],
  ]);
});

// EVERY WRITER DRIVEN TO A WRITE (the lead, 2026-12-10): a function that only
// ever refuses in its proof could hide a defect its success path reaches.
// Each writer is proven, wrapped and as it was, from the state it needs; the
// states that are the platform's own are built by its own functions.
const ADA = STUDENTS['student of the class'];
const ROOT = CALLERS['root administrator'];
const LAB = {
  labId: 'lab-1', title: 'Constraint optimizer', labType: 'optimization', teksAlignments: ['A.5A'], dokLevel: 4,
  guidingQuestion: 'Which parameter choice best meets the target?',
  parameters: [{ id: 'x', label: 'x', min: 0, max: 10, step: 1, defaultValue: 2 }],
  constraints: [{ id: 'limit', expression: 'x <= 8', penaltyMessage: 'Stay within the limit.' }],
  rubric: { minimumTrials: 3, minimumHypothesisWords: 2, minimumJustificationWords: 2 },
  evaluation: { objectiveExpression: '2*x+1', targetValue: 9, targetTolerance: 1, targetParameters: { x: 4 } },
};

test('mathPathFunctions: every writer, driven to a write, wrapped, behaves exactly as before', async () => {
  const prove = async (name, auth, data, from) => {
    const ran = await compareCase(MATH_PATH, name, { data, auth, rawRequest: { headers: {} } }, () => documentDb(from), callerRequest(name, auth), `${name}, its success path`);
    assert.ok(ran.outcome.answered, `${name} reaches its success path: ${JSON.stringify(ran.outcome.failed)}`);
    assert.ok(WROTE.has(name), `${name} wrote`);
    return ran;
  };
  // The week's goal frozen from the week's sessions, as the student's browser proposes them.
  const sessions = ['A.2A', 'A.2B', 'A.2C', 'A.3A'].map((teksCode) => ({ teksCode, purpose: 'practice' }));
  await prove('resolveWeeklyPathGoalSnapshot', ADA, { goal: { weekKey: WEEK, dueAt: Date.parse('2026-12-05T05:59:00.000Z'), courseId: 'algebra1', sessions } }, BASE);
  await prove('setMyCcmrPlan', ADA, { goals: ['tsia2'] }, BASE);
  // A modeling lab attached to an open assignment of the class, three distinct trials. The lesson's lab
  // question names the lab, as a publish stores it: the callable grades no lab a lesson does not name.
  const withLab = {
    ...BASE,
    'assignments/a1': { schemaVersion: 5, title: 'Lab', assignedClassIds: ['c1'], revision: 1, dueAt: new Date(NOW + 86_400_000).toISOString(), sections: [{ id: 'classwork', role: 'classwork', questions: [{ questionId: 'lab-q1', type: 'modelingLab', labDefinition: { labId: 'lab-1' } }] }] },
    'modelingLabDefinitions/lab-1': { ...normalizeLabDefinition(LAB, { includeEvaluation: true }), assignmentId: 'a1' },
  };
  await prove('submitModelingLab', ADA, {
    assignmentId: 'a1', labId: 'lab-1', submissionId: 'submission-1',
    submission: { studentHypothesis: 'My hypothesis works', trialHistory: [{ parameters: { x: 1 } }, { parameters: { x: 3 } }, { parameters: { x: 4 } }], finalParameterValues: { x: 4 }, studentJustification: 'The target matches' },
  }, withLab);
  await prove('seedPathQuestionBank', ROOT, { dryRun: false, items: [algebra1.documents[0]] }, {});
  await prove('hydrateAssignmentCcmr', CALLERS.teacher, { assignment: { schemaVersion: 5, title: 'Lines', courseId: 'algebra1', sections: [{ id: 'classwork', role: 'classwork', title: 'Classwork', questions: [{ questionId: 'q1', type: 'numeric', prompt: '2+2', answer: '4' }] }] } }, BASE);
  // The starter bank, into an empty bank.
  await prove('initializeStarterPathQuestionBank', ROOT, {}, { 'classes/c1': BASE['classes/c1'], 'grades/u-ada': BASE['grades/u-ada'] });
  // A question to the teacher left unanswered forty days: the job expires it.
  const expired = await compareCase(MATH_PATH, 'expireAskTeacherQuestions', { scheduleTime: '2026-12-04T15:00:00.000Z' },
    () => documentDb({ ...BASE, 'askTeacherQuestions/q1': { studentId: 'u-ada', status: 'open', updatedAt: Timestamp.fromMillis(NOW - 40 * 86_400_000) } }),
    { district: CURRENT, name: 'expireAskTeacherQuestions', unknownDistrict: false }, 'expireAskTeacherQuestions, a question left forty days');
  assert.equal(expired.outcome.failed, undefined);
  assert.ok(WROTE.has('expireAskTeacherQuestions'));

  // The weekly Classroom sync, turned on by the teacher for a class linked to
  // a Google Classroom course. Here no teacher has connected Google, so pressing
  // "sync now", and the scheduled publish, stop at the Classroom library's own
  // "not connected" before any write, the same on both sides. Their writes,
  // with Google's API recorded by a stand-in, are driven in
  // weeklyPathClassroomSyncRuns.test.mjs.
  const synced = await stateAfter(MATH_PATH, 'setWeeklyPathClassroomSync', { data: { classId: 'c1', enabled: true, maxPoints: 100 }, auth: CALLERS.teacher }, BASE);
  assert.ok(synced.outcome.answered);
  const linked = { ...synced.seed, 'classroomCourseMappings/m1': { classId: 'c1', courseId: 'course-1', teacherUid: uidOf('teacher') } };
  await prove('setWeeklyPathClassroomSync', CALLERS.teacher, { classId: 'c1', enabled: false, maxPoints: 100 }, linked);
  const now = await compareCase(MATH_PATH, 'runWeeklyPathClassroomSyncNow', { data: { classId: 'c1', weekKey: CLOSED_WEEK }, auth: CALLERS.teacher, rawRequest: { headers: {} } }, () => documentDb(linked), callerRequest('runWeeklyPathClassroomSyncNow', CALLERS.teacher), 'runWeeklyPathClassroomSyncNow, a linked class');
  const job = await compareCase(MATH_PATH, 'publishWeeklyPathGrades', { scheduleTime: '2026-12-04T15:00:00.000Z' }, () => documentDb(linked), { district: CURRENT, name: 'publishWeeklyPathGrades', unknownDistrict: false }, 'publishWeeklyPathGrades, a linked class');
  const NOT_CONNECTED = 'Google Classroom is not connected yet. Connect the teacher account first.';
  assert.deepEqual([now, job].map((ran) => JSON.stringify(ran.outcome).includes(NOT_CONNECTED) || JSON.stringify(ran.logged).includes(NOT_CONNECTED)), [true, true]);
});

test('mathPathFunctions: which functions reached a write in this proof, and why the others do not write', () => {
  // Reads by design: their success path is an answer, which their tables show.
  const READS = [
    'diagnosePathSkill', 'getMyMathPathSkillProgress', 'getMyPathSessionRecap', 'getMyWeeklyPathCompletions', 'getMyWeeklyPathHistory',
    'getPathRuntimeStatus', 'getStudentWeeklyPathGoalSnapshot', 'getTeacherWeeklyPathCompletions', 'getWeeklyPathClassroomSync',
  ];
  // Writers that do not write here: promoteQuestionToPathBank is retired (it
  // refuses every caller); the weekly Classroom sync pair needs a teacher who
  // has connected Google, and writes in weeklyPathClassroomSyncRuns.test.mjs;
  // withdrawQuestionFromPathBank's one bank question here would leave its skill
  // short, so even the administrator is refused without a confirmation, and
  // its writes are driven in tests/integration/callableBoundaries/pathBankWithdrawal.test.mjs.
  // removeTestQuestionsFromPathBank has none to remove here; its writes are
  // driven in tests/integration/myPathJourney/secureTestQuestions.test.mjs.
  const CANNOT = ['promoteQuestionToPathBank', 'publishWeeklyPathGrades', 'removeTestQuestionsFromPathBank', 'runWeeklyPathClassroomSyncNow', 'withdrawQuestionFromPathBank'];
  assert.deepEqual([...RAN].filter((name) => !WROTE.has(name)).sort(), [...READS, ...CANNOT].sort());
});

test('mathPathFunctions as shipped (R2 on), one district: every case above answers the same for every caller of the district', async () => {
  // A student is a caller of the district because their class is stamped (as the backfill stamps every class
  // before R2 ships): a student's district is their class's (studentRecordFromClass). With the class unstamped
  // the answer is the same while one district is known (functions/lib/oneKnownDistrict.js); once a second is,
  // the same student is refused, in the class's words, before anything is written.
  assert.deepEqual(await asShippedWithClassUnstamped(MATH_PATH, 'startMyMathPathSession', { sessionKind: 'practice', targetAlignmentKey: 'texas:A.2A', assessmentFramework: 'algebra1' }, STUDENTS['student of the class'], BASE, 'classes/c1'), { oneKnown: { answer: 'answered', wrote: true }, secondKnown: { answer: STUDENT_CLASS_HAS_NO_DISTRICT, wrote: false } });
  // Every case above was also run wrapped with R2's switches as shipped, on the same database, and compared with
  // its wrapped run as before (wrappedFunctionsProof.mjs compareCase). For every caller of the district nothing
  // differs: the same answer, database, log, requests and touches. What differs: a caller whose sign-in names a
  // district the platform does not have is now refused with the district's refusal, writing nothing (the two
  // released-bank refreshes refused them before too, after more reads); and the evidence trigger on a record
  // stamped with a district the platform does not have no longer runs as that district: it is refused and logged.
  assert.deepEqual(Object.fromEntries(AS_SHIPPED_DIFFERENCES), {
    'seedPathQuestionBank a dry run, root administrator, unknown district': ['answer'],
    'startMyMathPathSession practice, student of the class, unknown district': ['answer', 'database', 'touches'],
    'issueNextQuestion the session, student of the class, unknown district': ['answer', 'database', 'touches'],
    'submitPathResponse the question, student of the class, unknown district': ['answer', 'database', 'touches'],
    'refreshBuiltInCoursePathBank algebra1, root administrator, unknown district': ['answer', 'database', 'touches'],
    'refreshReleasedAsvabPathBank asvab, root administrator, unknown district': ['touches'],
    'refreshReleasedCcmrPathBanks ccmr, root administrator, unknown district': ['touches'],
    'rebuildPathCoverage coverage, root administrator, unknown district': ['answer', 'database', 'touches'],
    'updateMyMathPathMasteryFromEvidence, an event of another district': ['database', 'log', 'requests', 'touches'],
  });
  assert.deepEqual(unknownDistrictCasesNotRefused(), {}, `each is refused with "${NOT_IN_A_DISTRICT}" and writes nothing`);
  assert.deepEqual(Object.keys(Object.fromEntries(AS_SHIPPED_DIFFERENCES)).filter((where) => !isUnknownDistrictCase(where)), ['updateMyMathPathMasteryFromEvidence, an event of another district']);
  assert.equal(Object.keys(unknownDistrictCasesAsShipped()).length, AS_SHIPPED_DIFFERENCES.size - 1);
  assert.deepEqual(asShippedSummaryOf('updateMyMathPathMasteryFromEvidence, an event of another district'), {
    answer: 'answered',
    wrote: false,
    logged: [['error', 'updateMyMathPathMasteryFromEvidence: the record names "north-district", which is not a known active district; the trigger did not run.']],
    // The refusal is logged by the wrapper, outside any request: the handler never runs.
    districts: [null],
  });
});

test('the same cases with the district\'s own settings read (the second settings release): each the same, and only a caller whose district is unknown is newly refused', () => {
  // compareCase holds each case to it (wrappedFunctionsProof.mjs sameWithTheDistrictsOwnSettings).
  assert.ok(OWN_SETTINGS_RUNS.same > 0);
  assert.deepEqual([...OWN_SETTINGS_RUNS.refused].sort(), [
    'getMyWeeklyPathHistory history, student of the class, unknown district',
    'getTeacherWeeklyPathCompletions the class this week, root administrator, unknown district',
    'getTeacherWeeklyPathCompletions the class this week, teacher, unknown district',
    'resolveWeeklyPathGoalSnapshot no week, student of the class, unknown district',
    'resolveWeeklyPathGoalSnapshot this week, student of the class, unknown district',
  ]);
});
