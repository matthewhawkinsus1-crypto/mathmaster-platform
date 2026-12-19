import { httpsCallable } from 'firebase/functions';
import {
  collection, doc, getDoc, getDocs, onSnapshot, query, where,
} from 'firebase/firestore';
import { functions } from '../../firebase.js';
import { loadTeacherGradeTransferState } from '../gradeTransfer/gradeTransferStore.js';

/*
 * REWARDS: THE FIRESTORE AND CALLABLE SEAM.
 *
 * Reads are scoped to one student in one class, exactly like the Class Points
 * wallet (classPointsClient.js): a missing identity is a no-op, never a broad
 * query. Every write is a callable — firestore.rules forbid any client write
 * to rewardGrants or classPointRewardRedemptions, so hiding a button is never
 * the only thing stopping a student.
 *
 *   inventory   a live listener on the student's AVAILABLE rewards only
 *               (small, and it is what makes a new reward appear at once)
 *   history     a one-time read when the student opens History
 *   teacher     one authorized callable read per student (getStudentRewards)
 */

const GRANTS = 'rewardGrants';
const clean = (value, max = 200) => String(value ?? '').trim().slice(0, max);
const withId = (entry) => ({ grantId: entry.id, ...entry.data() });

export const subscribeToStudentRewardInventory = ({ db, studentId, classId, onGrants, onError = () => {} }) => {
  const student = clean(studentId, 64);
  const cls = clean(classId, 120);
  if (!db || !student || !cls) {
    onGrants?.([]);
    return () => {};
  }
  return onSnapshot(
    query(
      collection(db, GRANTS),
      where('studentId', '==', student),
      where('classId', '==', cls),
      where('status', '==', 'available'),
    ),
    (snapshot) => onGrants(snapshot.docs.map(withId)),
    onError,
  );
};

/** Every reward this student has had in this class — used, taken back and expired included. */
export const loadStudentRewardHistory = async ({ db, studentId, classId }) => {
  const student = clean(studentId, 64);
  const cls = clean(classId, 120);
  if (!db || !student || !cls) return [];
  const snapshot = await getDocs(query(collection(db, GRANTS), where('studentId', '==', student), where('classId', '==', cls)));
  return snapshot.docs.map(withId);
};

const call = (name) => {
  const callable = httpsCallable(functions, name);
  return async (payload) => (await callable(payload)).data || {};
};

const redeemCallable = call('redeemPracticePass');

/** Use a Practice Pass. `payWith`: 'pass' (one the student holds) or 'classPoints'. */
export const usePracticePass = ({ assignmentId, payWith = 'pass', grantId = null }) => redeemCallable({
  assignmentId: clean(assignmentId),
  payWith: payWith === 'classPoints' ? 'classPoints' : 'pass',
  ...(grantId ? { grantId: clean(grantId) } : {}),
});

const checkCallable = call('checkPracticePassUse');

/**
 * Ask the server, before the student confirms, whether a pass can be used on
 * this assignment and what it will do in TEAMS. Writes nothing. Answers
 * `{ eligible, message, teams: { counts, sentence } }`, or null when the
 * server cannot be asked (offline, or a server from before this call): the
 * dialog then shows what it always showed and the use itself decides.
 */
export const checkPracticePassUse = async ({ assignmentId, payWith = 'pass' }) => {
  try {
    const answer = await checkCallable({ assignmentId: clean(assignmentId), payWith: payWith === 'classPoints' ? 'classPoints' : 'pass' });
    return answer?.outcome === 'check' ? answer : null;
  } catch {
    return null;
  }
};

// The Late Pass (docs/plans/2026-12-04-late-pass.md). The check writes
// nothing; the use spends one pass and opens the 24 hours, and a retry of the
// same assignment spends nothing more.
export const checkLatePassUse = call('checkLatePassUse');
const spendLatePassCallable = call('useLatePass');
export const spendLatePass = ({ assignmentId }) => spendLatePassCallable({ assignmentId: clean(assignmentId) });
// "I'm done" (LP2): the student ends their own open window early. Behind LATE_PASS_FINISH (latePass.mjs).
const finishLatePassCallable = call('finishLatePass');
export const finishLatePass = ({ assignmentId }) => finishLatePassCallable({ assignmentId: clean(assignmentId) });
/** The student's own Late Pass uses in their class: one read, when My Rewards opens. */
export const loadMyLatePassUses = async ({ db, studentId, classId }) => {
  if (!clean(studentId) || !clean(classId)) return [];
  const snapshot = await getDocs(query(collection(db, 'latePassUses'), where('studentId', '==', clean(studentId)), where('classId', '==', clean(classId))));
  return snapshot.docs.map((entry) => ({ useId: entry.id, ...entry.data() }));
};
export const awardRewardGrant = call('awardRewardGrant');
export const revokeRewardGrant = call('revokeRewardGrant');
export const undoPracticePassRedemption = call('undoPracticePassRedemption');
export const getStudentRewards = call('getStudentRewards');

// The Late Pass, the teacher's side (docs/plans/2026-12-04-late-pass.md,
// phase 4). Each is checked on the server: the class's teacher of record.
export const undoLatePassUse = call('undoLatePassUse');
export const setLatePassClassPolicy = call('setLatePassClassPolicy');
export const getLatePassClassSummary = call('getLatePassClassSummary');
/** The class's saved Late Pass settings, or null when none were saved (the defaults apply). One read. */
export const loadLatePassClassPolicy = async ({ db, classId }) => {
  const cls = clean(classId, 120);
  if (!db || !cls) return null;
  const snapshot = await getDoc(doc(db, 'latePassClassPolicies', cls));
  return snapshot.exists() ? snapshot.data() : null;
};

/**
 * "student__class__assignment" keys of the class's live Practice Pass waivers,
 * for the teacher gradebook. The same authorized callable Grade Transfer uses,
 * asked for waivers only.
 */
export const loadClassPracticePassKeys = async (classId) => {
  const cls = clean(classId, 120);
  if (!cls) return new Set();
  const { practicePasses } = await loadTeacherGradeTransferState({ classIds: [cls], practicePassesOnly: true });
  return practicePasses;
};

export const practicePassKey = (studentId, classId, assignmentId) => `${studentId}__${classId}__${assignmentId}`;
