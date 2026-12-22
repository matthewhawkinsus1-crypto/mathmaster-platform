// Calls each save function the app itself calls, on the real src/firebase.js.
import { connectFirestoreEmulator, doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth, db } from '@wt/src/firebase.js';
import { createAssignmentActions } from '@wt/src/app/teacher/workspaceAssignmentActions.js';
import { createTeacherPreviewNavigation } from '@wt/src/app/teacher/teacherPreviewNavigation.js';
import { createStudentOutbox } from '@wt/src/app/student/studentOutbox.js';
import { enqueueResponseCheckpoint } from '@wt/src/platform/performance/responseCheckpoint.js';
import { openWorkspaceDraft, writeWorkspaceDraft } from '@wt/src/platform/persistence/workspaceDraftStore.js';
import { buildWorkspaceDraftPatch } from '@wt/functions/shared/workspaceDraftSchema.mjs';
import { openRecoveryAnswerDraft, writeRecoveryAnswerDraft } from '@wt/src/platform/recovery/recoveryAnswerDraftStore.js';
import { buildRecoveryAnswerValue, buildRecoveryDraftPatch, recoveryAnswerKey } from '@wt/src/platform/recovery/recoveryAnswerDrafts.js';
import { acknowledgeHelpRequest, sendTeacherQuestion } from '@wt/src/platform/supports/askTeacherStore.js';
import { saveTeacherTopicStyle } from '@wt/src/platform/classroom/teacherTopicStyle.js';
import { recordParentContact, recordParentContactResolution } from '@wt/src/platform/teacher/parentContactStore.js';
import { recordStudentSupportEvent } from '@wt/src/platform/teacher/studentSupportStore.js';
import { saveIncompleteAssignmentDraft } from '@wt/src/platform/preflight/incompleteAssignmentDraftStore.js';
import { saveTeacherReviewScreenshot } from '@wt/src/platform/preflight/teacherReviewScreenshotStore.js';
import { saveAssignmentTeacherReviewContext } from '@wt/src/platform/preflight/assignmentQuestionReviewStore.js';
import { logRouteEvent } from '@wt/src/platform/path/pathStore.js';

connectFirestoreEmulator(db, '127.0.0.1', 18080);

const none = () => {};
const TEACHER = 'teacher@harness.example';
const actionsWith = (toasts, assignments = []) => createAssignmentActions({
  allStudents: [], assignmentFolderPaths: [], assignmentPreflight: null, assignments, classes: [],
  authoringKit: () => import('@wt/src/app/teacher/teacherAuthoringKit.js'),
  requireAuthoringKit: () => { throw new Error('not used'); },
  autoPublishAssignmentPackageToClassroom: async () => ({ status: 'skipped' }),
  confirmAction: async () => true, editingAssignmentDates: null, fetchAssignments: async () => [], gradingPeriodSettings: null,
  openAssignmentPreflight: none, questionEditorAssignment: null, saveAssignmentFolderPaths: async () => {},
  setAssignmentPreflight: none, setAssignmentPreflightBusy: none, setEditingAssignmentId: none, setQuestionEditorAssignment: none,
  toastError: (t, m) => toasts.push(`error: ${t}: ${m}`), toastInfo: none, toastSuccess: none, toastWarning: none,
  user: { uid: auth.currentUser.uid, email: auth.currentUser.email }, V5_COMPILER_PLUMBING_ERROR: 'plumbing',
});
const refuseToasts = (toasts) => { if (toasts.length) throw new Error(toasts.join(' | ')); };
const contact = (extra = {}) => ({
  studentId: '910001', studentName: 'Harper Dunn', classId: 'c-alg2-p3', classPeriod: 'Period 3', occurredAt: new Date().toISOString(),
  method: 'phone', category: 'positiveContact', notes: 'Good week.', outcome: 'Spoke with a parent.', ...extra,
});
const draftEntry = (question, value) => ({ key: `question:910001:a-today:${question}:0`, value, savedAt: Date.now(), questionIndex: question, variantIndex: 0 });

const SITES = {
  publish: async ({ v5 }) => { const t = []; await actionsWith(t).confirmAssignmentPreflight({ draft: { assignedClassIds: [] }, assignmentV5: v5 }); refuseToasts(t); },
  duplicate: async ({ id }) => {
    const t = []; const snapshot = await getDoc(doc(db, 'assignments', id));
    await actionsWith(t).handleDuplicateAssignment({ id, ...snapshot.data() }); refuseToasts(t);
  },
  // "Teach This Lesson" with a saved session this class can no longer use (drive.cjs seeds one): it is retired.
  retireStale: async () => {
    const assignment = { id: 'a-today', ...(await getDoc(doc(db, 'assignments', 'a-today'))).data() };
    const [, teachAssignmentLive] = createTeacherPreviewNavigation(
      { id: auth.currentUser.uid, email: TEACHER }, none, { classId: 'c-alg2-p3' }, null, none, { current: 0 }, [assignment],
      none, none, none, none, none, none, none, null, { current: null }, none,
    );
    await teachAssignmentLive('a-today', { classId: 'c-alg2-p3' });
  },
  checkpoint: async () => {
    const user = { id: '910001', role: 'student', classId: 'c-alg2-p3', classPeriod: 'Period 3' };
    const queued = await enqueueResponseCheckpoint({
      identity: { studentId: '910001', assignmentId: 'a-today', questionIndex: 1, questionId: 'a-today-c1', variantIndex: 0 },
      question: { questionId: 'a-today-c1', activityRole: 'classwork', type: 'literal', prompt: 'Solve 2y = 6 for y.', solveFor: 'y', acceptedAnswers: ['3'] },
      activityRole: 'classwork', answerState: { response: '3', value: '3', isComplete: true }, revision: Date.now(), finalizeAt: Date.now() + 3600_000,
    });
    if (!queued) throw new Error('the checkpoint was not queued');
    const [drain] = createStudentOutbox(user, none, none, none, none, none, none, none, none, none, none, none, none, none, { current: null });
    const result = await drain();
    if (result.remaining) throw new Error(`still queued: ${JSON.stringify(result)}`);
  },
  draftOpen: () => openWorkspaceDraft({ studentId: '910001', assignmentId: 'a-today' }).save(buildWorkspaceDraftPatch({ studentId: '910001', assignmentId: 'a-today', classId: 'c-alg2-p3', entries: [draftEntry(1, { response: '3' })] })),
  draftLater: () => writeWorkspaceDraft(buildWorkspaceDraftPatch({ studentId: '910001', assignmentId: 'a-today', classId: 'c-alg2-p3', entries: [draftEntry(2, { response: '2' })] })),
  recoveryOpen: () => openRecoveryAnswerDraft({ studentId: '910001', assignmentId: 'a-today' }).save(recoveryPatch('i1')),
  recoveryLater: () => writeRecoveryAnswerDraft(recoveryPatch('i2')),
  ask: () => sendTeacherQuestion(db, { studentId: '910001', classId: 'c-alg2-p3', teacherEmail: TEACHER, assignmentId: 'a-today', assignmentTitle: 'Elimination', questionIndex: 1, questionLabel: 'Question 2', text: 'Which one do I add first?' }),
  acknowledge: async () => {
    const at = (await getDoc(doc(db, 'presence', '910003'))).data().helpRequestedAt;
    return acknowledgeHelpRequest(db, { studentId: '910003', assignmentId: 'a-today', helpRequestedAt: at, status: 'onMyWay', teacherEmail: TEACHER });
  },
  // Not async in the app: it writes with whatever the page has read, so it waits here as a page open long since has.
  topicStyle: async () => { if (db.callerDistrictReady) await db.callerDistrictReady(); await saveTeacherTopicStyle(db, auth.currentUser.uid, 'week'); },
  contact: () => recordParentContact({ db, teacherEmail: TEACHER, contact: contact() }),
  contactResolved: ({ id }) => recordParentContactResolution({ db, teacherEmail: TEACHER, contact: { id, ...contact() } }),
  support: () => recordStudentSupportEvent({ db, teacherEmail: TEACHER, event: { kind: 'smallGroup', studentId: '910001', studentName: 'Harper Dunn', classId: 'c-alg2-p3', classPeriod: 'Period 3', summary: 'Small group.' } }),
  incomplete: ({ v5 }) => {
    const broken = structuredClone(v5); broken.sections[0].questions[0].prompt = '';
    return saveIncompleteAssignmentDraft({ intakeResult: { ok: false, sourceSchemaVersion: 5, parsed: { assignmentV5: broken }, errors: ['A question has no prompt.'], warnings: [] }, rawText: JSON.stringify(broken), sourceName: 'Check' });
  },
  screenshot: () => saveTeacherReviewScreenshot({ dataUrl: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', assignmentId: 'a-today', questionId: 'a-today-c1' }),
  review: () => saveAssignmentTeacherReviewContext('a-today', null),
  history: async () => { const r = await logRouteEvent({ studentId: '910001', event: { type: 'recommended', at: Date.now(), skillId: 'A.5A' } }); if (!r.logged) throw new Error(r.reason); },
  // Not one of the 22: a district that is not the caller's must be refused, or the rules are not in force here.
  foreign: () => setDoc(doc(db, 'teacherPreferences', auth.currentUser.uid), { classroomTopicStyle: 'week', updatedAt: serverTimestamp(), district: 'tx-not-mine' }),
};
function recoveryPatch(itemId) {
  return buildRecoveryDraftPatch({ studentId: '910001', assignmentId: 'a-today', entries: [{ key: recoveryAnswerKey({ section: 'dol', itemId }), value: buildRecoveryAnswerValue({ itemId, fingerprint: 'f1', response: null }), savedAt: Date.now() }] });
}

window.check = {
  switchOn: globalThis.__BROWSER_CARRIES_DISTRICT__ === true,
  signIn: async (email) => (await signInWithEmailAndPassword(auth, email, 'pw-123456')).user.uid,
  run: async (site, input = {}) => {
    try { await SITES[site](input); return { ok: true }; } catch (error) { return { ok: false, error: String(error?.code || error?.message || error).slice(0, 400) }; }
  },
};
window.checkReady = true;
