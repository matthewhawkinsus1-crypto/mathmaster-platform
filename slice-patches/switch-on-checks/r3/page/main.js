// R3 check entry: the REAL src/firebase.js (and so the real carryCallerDistrict wiring when the
// build defines the switch), connected to the emulators, then the REAL write functions.
import { connectFirestoreEmulator, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { db, auth } from '../../wt-r3/src/firebase.js';
import { saveTeacherTopicStyle } from '../../wt-r3/src/platform/classroom/teacherTopicStyle.js';
import { createAssignmentActions } from '../../wt-r3/src/app/teacher/workspaceAssignmentActions.js';

connectFirestoreEmulator(db, '127.0.0.1', 18080);

const SWITCH = globalThis.__BROWSER_CARRIES_DISTRICT__;

window.r3 = {
  switchOn: SWITCH === true,
  helpersWired: typeof db.callerDistrictReady === 'function',
  async signIn(email, password) {
    const cred = await signInWithEmailAndPassword(auth, email, password);
    return cred.user.uid;
  },
  async waitToken() {
    // What an async write does itself (`if (ON) await db.callerDistrictReady()`); the
    // synchronous topic-style write does not, so the check waits here the way a signed-in
    // page has long since read its token before a teacher clicks.
    if (SWITCH) await db.callerDistrictReady();
    return SWITCH ? db.callerDistrictField() : 'switch-off';
  },
  async saveTopicStyle(uid, style) {
    try { await saveTeacherTopicStyle(db, uid, style); return { ok: true }; } catch (e) { return { ok: false, error: String(e?.code || e?.message || e) }; }
  },
  async createAssignment(v5) {
    const toasts = [];
    const user = auth.currentUser;
    const actions = createAssignmentActions({
      allStudents: [], assignmentFolderPaths: [], assignmentPreflight: null, assignments: [], classes: [],
      authoringKit: () => import('../../wt-r3/src/app/teacher/teacherAuthoringKit.js'),
      requireAuthoringKit: () => { throw new Error('not used'); },
      autoPublishAssignmentPackageToClassroom: async () => ({ status: 'skipped' }),
      confirmAction: async () => true, editingAssignmentDates: null,
      fetchAssignments: async () => [], gradingPeriodSettings: null, openAssignmentPreflight: () => {},
      questionEditorAssignment: null, saveAssignmentFolderPaths: async () => {},
      setAssignmentPreflight: () => {}, setAssignmentPreflightBusy: () => {}, setEditingAssignmentId: () => {},
      setQuestionEditorAssignment: () => {},
      toastError: (t, m) => toasts.push({ kind: 'error', t, m }),
      toastInfo: (t, m) => toasts.push({ kind: 'info', t, m }),
      toastSuccess: (t, m) => toasts.push({ kind: 'success', t, m }),
      toastWarning: (t, m) => toasts.push({ kind: 'warning', t, m }),
      user: { uid: user.uid, email: user.email }, V5_COMPILER_PLUMBING_ERROR: 'plumbing',
    });
    // The Pre-Flight Create button: confirmAssignmentPreflight -> handleCreateAssignment (library save, no classes).
    await actions.confirmAssignmentPreflight({ draft: { assignedClassIds: [] }, assignmentV5: v5 });
    return toasts;
  },
  // Control only (not a real write site): a district that is NOT the caller's, to show the
  // emulator is enforcing firestore.rules (districtKeyIsCallers) rather than allowing everything.
  async foreignDistrictControl(uid) {
    try { await setDoc(doc(db, 'teacherPreferences', uid), { classroomTopicStyle: 'week', updatedAt: serverTimestamp(), district: 'tx-not-mine' }); return { ok: true }; } catch (e) { return { ok: false, error: String(e?.code || e?.message || e) }; }
  },
  async out() { await signOut(auth); },
};
window.r3Ready = true;
