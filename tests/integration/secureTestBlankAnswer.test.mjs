/*
 * AN UNTOUCHED TOOL ON A TEST, THROUGH THE REAL CALLABLES (Firestore emulator).
 *
 * HOW TO RUN:  npm run test:challenge-finish   (every tests/integration suite)
 *
 * Two students sit the same Test and leave every tool but one as it opened:
 * one with functions/lib/testBlankAnswer.js off, one with it on (as shipped).
 * The recorded score, the review's marks and the Corrections plan are the
 * same. The answered count, the "unanswered" label and the mastery evidence
 * written at release are what differ.
 */
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { BANK_FAMILY_BY_TOOL, RICH_TOOL_ANSWERS, loadBankFamilies } from '../fixtures/secureRichToolAnswers.mjs';
import { openToolDraftRenderer } from '../platform/helpers/toolDraftRender.mjs';
import { db, fns, readRecord, readSession, studentRequest, teacherRequest, TEACHER_EMAIL } from './testCycleCertificationHarness.mjs';
import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';

const { standInTestBlankAnswerSwitchesForTest } = createRequire(import.meta.url)('../../functions/lib/testBlankAnswer.js');
const PREFIX = 'blanktest_';
const CLASS_ID = 'blanktest-class';
const ASSIGNMENT_ID = `${PREFIX}assignment`;
const OFF = 'BLANKTEST_OFF';
const ON = 'BLANKTEST_ON';
const TOOLS = Object.keys(BANK_FAMILY_BY_TOOL);
const ANSWERED = TOOLS[0];
let renderer;
let families = [];

before(async () => {
  const bank = await loadBankFamilies();
  families = TOOLS.map((toolId) => { const { id: _id, ...fields } = bank.find((entry) => entry.id === BANK_FAMILY_BY_TOOL[toolId]); return { id: `${PREFIX}${toolId}`, toolId, fields: { ...fields, active: true } }; });
  renderer = await openToolDraftRenderer({ cacheName: 'secure-test-blank-emulator' });
  await Promise.all([
    ...families.map(({ id, fields }) => db.collection('pathQuestionBank').doc(id).set(fields)),
    // Stamped with the district as the backfill stamps every class; the roster rows name its teacher, as the server writes them.
    db.collection('classes').doc(CLASS_ID).set({ [DISTRICT_FIELD]: resolveDistrictProfile().id, name: 'Blank', course: 'algebra1', courseLevel: 'standard', period: 'Period 1', teacherOfRecord: TEACHER_EMAIL, status: 'active' }),
    ...[OFF, ON].map((id) => db.collection('grades').doc(id).set({ displayName: id, classId: CLASS_ID, classPeriod: 'Period 1', assignedTeacherEmail: TEACHER_EMAIL, status: 'active', gradesByAssignment: {} })),
    db.collection('assignments').doc(ASSIGNMENT_ID).set({
      id: ASSIGNMENT_ID, schemaVersion: 5, title: 'Blank', courseId: 'algebra1', assignedClassIds: [CLASS_ID], dueAt: '2099-01-01T00:00:00.000Z', assignment: { title: 'Blank', courseId: 'algebra1' },
      assessmentPolicy: { mode: 'testCycle', passingScore: 70, review: { required: true }, corrections: { requiredForRetest: true, strategy: 'performanceTargeted' }, retest: { maxRecordedGrade: 70 } },
      testBlueprint: {
        blueprintId: `${PREFIX}blueprint`, version: 1, title: 'Blank', courseId: 'algebra1', calculatorMode: 'questionSpecific',
        targets: families.map(({ id, toolId, fields }) => ({
          targetId: `t-${toolId}`, alignmentKey: (fields.alignmentKeys || [])[0] || fields.alignmentKey, label: toolId, dok: fields.dok, difficultyBand: fields.difficultyBand,
          representation: 'multiple', toolId, weight: 1, questionCount: 1, familyIds: [id],
        })),
      },
      sections: [{ id: 'review', role: 'review', title: 'Review', questions: [{ questionId: `${PREFIX}review`, type: 'response', prompt: 'Review' }] }],
    }),
  ]);
});

after(async () => {
  await renderer?.close();
  const sessions = await db.collection('examSessions').where('courseTest.assignmentId', '==', ASSIGNMENT_ID).get();
  await Promise.allSettled([
    ...families.map(({ id }) => db.collection('pathQuestionBank').doc(id).delete()),
    db.collection('classes').doc(CLASS_ID).delete(), db.collection('assignments').doc(ASSIGNMENT_ID).delete(),
    ...[OFF, ON].flatMap((id) => [db.recursiveDelete(db.collection('grades').doc(id)), ...['testCycleRecords', 'testCycleCorrectionPlans', 'testCycleRetestPlans'].map((name) => db.collection(name).doc(`${ASSIGNMENT_ID}__${id}`).delete())]),
    ...sessions.docs.map((entry) => db.recursiveDelete(entry.ref)),
  ]);
});

const sit = async (studentId) => {
  await db.collection('grades').doc(studentId).set({ gradesByAssignment: { [ASSIGNMENT_ID]: { 0: { status: 'correct' } } } }, { merge: true });
  const { examSessionId } = (await readRecord(ASSIGNMENT_ID, studentId)).test;
  const call = (name, data = {}) => fns[name].run(studentRequest(studentId, { examSessionId, ...data }));
  await call('startSecureExamSession');
  let lastSave = null;
  for (let index = 0; index < TOOLS.length; index += 1) {
    const { questionInstance: instance } = await call('issueSecureExamQuestion', { position: index });
    const scene = { ...instance.tool, id: instance.questionInstanceId, questionId: instance.questionInstanceId, type: instance.pathToolId, toolId: instance.pathToolId, prompt: instance.prompt };
    // The two screens the question engine draws itself save nothing until a
    // student acts on them; a registry tool may save what it opened with.
    if (instance.pathToolId !== ANSWERED && !renderer.toolIds.includes(instance.pathToolId)) continue;
    const raw = instance.pathToolId === ANSWERED ? RICH_TOOL_ANSWERS[ANSWERED].answer({ tool: instance.tool }) : (await renderer.open(scene)).works[0] || {};
    lastSave = await call('saveSecureExamDraft', { questionInstanceId: instance.questionInstanceId, responsePayload: { responses: {}, raw }, supportUsage: {} });
  }
  await call('finalizeSecureExam');
  await fns.proctorExamAction.run(teacherRequest({ examSessionId, action: 'releaseFeedback' }));
  const [record, session, plan, evidence, { review }] = await Promise.all([
    readRecord(ASSIGNMENT_ID, studentId), readSession(examSessionId), fns.getStudentTestCycle.run(studentRequest(studentId, { assignmentId: ASSIGNMENT_ID })),
    db.collection('grades').doc(studentId).collection('evidenceEvents').get(), call('getStudentSecureExamReview'),
  ]);
  const byTool = Object.fromEntries(Object.values(session.responses).map((response) => [response.pathToolId, response]));
  return { record, byTool, plan, review, evidence: evidence.docs.map((entry) => entry.data()), answeredBeforeSubmit: lastSave.answeredQuestions };
};

test('off and on: the same score, marks and Corrections; the label, the count and the evidence differ', async () => {
  await fns.assignTestCycleSessions.run(teacherRequest({ assignmentId: ASSIGNMENT_ID, classId: CLASS_ID }));
  const putBack = standInTestBlankAnswerSwitchesForTest({ useToolRule: false });
  let off;
  try { off = await sit(OFF); } finally { putBack(); }
  const on = await sit(ON);

  assert.equal(off.record.test.rawScore, Math.round(100 / TOOLS.length));
  assert.equal(on.record.test.rawScore, off.record.test.rawScore, 'the recorded score');
  assert.equal(on.record.recordedGrade, off.record.recordedGrade);
  assert.equal(on.record.corrections.required, off.record.corrections.required);
  assert.equal(on.review.correctQuestions, off.review.correctQuestions);
  TOOLS.forEach((toolId) => {
    assert.deepEqual([on.byTool[toolId].grading.score, on.byTool[toolId].grading.isCorrect], [off.byTool[toolId].grading.score, off.byTool[toolId].grading.isCorrect], toolId);
    assert.equal(on.byTool[toolId].unanswered === true, toolId !== ANSWERED, `${toolId}: unanswered unless the student answered it`);
  });
  const targetsOf = (card) => card.corrections.targets.map(({ label, status, required }) => JSON.stringify([label, status, required])).sort();
  assert.equal(targetsOf(off.plan).length, TOOLS.length - 1, 'there are Corrections to compare');
  assert.deepEqual(targetsOf(on.plan), targetsOf(off.plan), 'the same skills to correct');

  const opensWithAValue = TOOLS.filter((toolId) => toolId !== ANSWERED && off.byTool[toolId].unanswered !== true);
  assert.ok(opensWithAValue.includes('dataModelingLab'), 'a tool today\'s reading calls answered');
  assert.equal(on.record.test.answeredQuestions, 1);
  assert.equal(on.answeredBeforeSubmit, 1, 'the student\'s own count, before submitting');
  assert.equal(off.record.test.answeredQuestions, 1 + opensWithAValue.length);
  assert.equal(on.evidence.length, 1, 'an unanswered item writes no mastery evidence');
  assert.equal(off.evidence.length, 1 + opensWithAValue.length);
});
