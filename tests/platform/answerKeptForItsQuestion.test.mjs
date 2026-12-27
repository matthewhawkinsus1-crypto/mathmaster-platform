/*
 * AN ANSWER IS KEPT ONLY FOR THE QUESTION IT WAS TYPED ON.
 *
 * Each answer handed over to be kept names its question, and App keeps it for
 * that question. Here App's own handler runs. In the real App:
 * tests/browser/teacherWorkflow/draftSaveNoticeReloadJourneys.mjs, case K.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createStableCallbacks } from '../../src/platform/performance/renderStability.js';
import { questionRecordView } from '../../src/platform/performance/questionRecordView.js';
import { normalizeQuestionRecord } from '../../src/attemptPolicy.js';
import { componentSource, region } from './helpers/sourceContract.mjs';

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');
const app = read('src/App.jsx');
const workspace = read('src/app/student/assignmentWorkspaceView.jsx');
const engine = componentSource('src/QuestionEngine.jsx');

const assignments = [
  { id: 'a1', questions: [{ questionId: 'q0' }, { questionId: 'q1' }, { questionId: 'q2' }] },
  { id: 'a2', questions: [{ questionId: 'other' }] },
];

/** App's handler, as one render of App makes it, with that render's screen. */
const handlerOf = (screen, kept) => {
  const source = region(app, 'const handleResponseCheckpoint = useCallback(', '\n  }, [', 'handleResponseCheckpoint').replace('const handleResponseCheckpoint = useCallback(', 'return (');
  const names = {
    ...screen, assignments, isTeacherPreview: false, classSchedule: {}, user: { id: 's1', role: 'student' }, normalizeQuestionRecord,
    lastAcademicInteractionRef: {}, activeTimeRef: { current: 12 }, checkpointFingerprintRef: { current: new Map() },
    isTestCycleAssignment: () => false, getStoredAssignmentQuestions: (assignment) => assignment.questions,
    isFamilyBackedQuestion: () => false, checkpointEligibility: () => ({ eligible: true }),
    // Which numbers a question of its own was showing is asked for its own place and version.
    familyDeliveryForQuestion: (assignment, index, record) => ({ pin: { of: assignment.id, index, version: record.variantIndex }, renderedQuestion: null }),
    checkpointDocumentId: (identity) => JSON.stringify(identity), responseFingerprint: () => 'f', resolveAuthoritativeClose: () => ({ closesAtMs: 1, reason: 'r' }),
    buildSupportUsage: (_profile, question) => question.questionId, buildResponseCheckpointAction: () => true,
    enqueueResponseCheckpoint: async (checkpoint) => { kept.push(checkpoint); return true; },
    setStudentPersistenceStatus() {}, setStudentOutboxDepth() {}, setStudentSaveSubject() {}, setStudentUnstoredAssignmentIds() {}, drainStudentOutbox() {},
    withUnstoredWork: () => [], withoutUnstoredWork: () => [], renderFold: { from: (_name, current) => current },
  };
  return new Function(...Object.keys(names), `${source}\n  });`)(...Object.values(names));
};

/** What the question on this screen hands over: its own lines, run with the props the workspace gives it. */
const handedOver = (screen, state) => {
  const key = region(workspace, 'generationKey={', '}\n', 'generationKey').replace('generationKey={', '');
  const { variantIndex } = questionRecordView(screen.tracker[screen.activeAssignmentId]?.[screen.currentQuestionIndex]);
  const generationKey = new Function('activeAssignmentId', 'generationStudentKey', 'currentQuestionIndex', 'currentRecord', `return ${key};`)(screen.activeAssignmentId, 'shared-version:a1:classwork', screen.currentQuestionIndex, { variantIndex });
  const lines = region(engine, 'const [, questionIndex, variantIndex] = ', '}, { reason });', 'the hand-over');
  let given = null;
  new Function('generationKey', 'assignmentId', 'sectionRole', 'state', 'reason', 'onResponseCheckpoint', `${lines}}, { reason });`)(generationKey, screen.activeAssignmentId, screen.activeQuestionRole, state, 'test', (value) => { given = value; });
  return given;
};

const answer = { isComplete: true, responseKey: '7' };
const screenOn = (change = {}) => ({ activeAssignmentId: 'a1', currentQuestionIndex: 1, activeQuestionRole: 'classwork', tracker: { a1: { 1: { totalAttempts: 2 }, 2: { totalAttempts: 0 } } }, ...change });

for (const [name, change] of [
  ['the next question, in another section', { currentQuestionIndex: 2, activeQuestionRole: 'practice' }],
  ['the question before', { currentQuestionIndex: 0 }],
  ['another assignment', { activeAssignmentId: 'a2', currentQuestionIndex: 0, activeQuestionRole: 'warmup' }],
  ['a new version of the question', { tracker: { a1: { 1: { variantIndex: 1, totalAttempts: 0 } } } }],
  ['the same question', {}],
]) {
  test(`an answer is kept for the question it was typed on: ${name}`, async () => {
    const kept = [];
    const stableCallbacks = createStableCallbacks();
    const given = handedOver(screenOn(), answer);
    const { onResponseCheckpoint } = stableCallbacks({ onResponseCheckpoint: handlerOf(screenOn(), kept) });
    stableCallbacks({ onResponseCheckpoint: handlerOf(screenOn(change), kept) });
    await onResponseCheckpoint(given, { reason: 'test' });
    assert.equal(kept.length, 1);
    assert.deepEqual(kept[0].identity, { studentId: 's1', assignmentId: 'a1', questionIndex: 1, questionId: 'q1', variantIndex: 0, generationKey: 'a1|s1|1|variant:0' });
    assert.equal(kept[0].activityRole, 'classwork', 'with its own section');
    assert.equal(kept[0].question.questionId, 'q1');
    assert.equal(kept[0].supportUsage, 'q1');
    assert.deepEqual(kept[0].familyDelivery, { of: 'a1', index: 1, version: 0 }, 'with the numbers it was showing');
    if (change.tracker === undefined) assert.equal(kept[0].previousTotalAttempts, 2, 'and its own tries');
  });
}

test('the question hands its own place over with every answer to be kept', () => {
  assert.deepEqual(handedOver(screenOn({ tracker: { a1: { 1: { variantIndex: 3 } } } }), answer), { ...answer, typedOn: ['a1', 1, 3, 'classwork'] });
  assert.deepEqual(engine.match(/onResponseCheckpoint\?\.\([^\n]*/g), ['onResponseCheckpoint?.({ ...state, typedOn: [assignmentId, Number(questionIndex), Number(variantIndex), sectionRole] }, { reason });']);
  assert.match(engine, /\}, \[onResponseCheckpoint, assignmentId, generationKey, sectionRole\]\);/);
  // A string, so a new render of the same question draws nothing again.
  assert.match(workspace, /\n\s*sectionRole=\{activeQuestionRole\}\n/);
});
