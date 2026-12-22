import { collection, doc, getDoc, getDocsFromServer, query, setDoc, where } from 'firebase/firestore';
import { auth, db } from '../../firebase.js';
import { emptyTeacherReviewContext } from './teacherReviewContext.js';

export const ASSIGNMENT_QUESTION_REVIEWS_COLLECTION = 'assignmentQuestionReviews';

const jsonSafe = (value) => JSON.parse(JSON.stringify(value));

const currentTeacherIdentity = () => {
  const user = auth.currentUser;
  if (!user?.uid) throw new Error('Sign in as a teacher before reviewing assignment questions.');
  return { uid: user.uid, email: user.email || null };
};

const requireAssignmentId = (assignmentId) => {
  const value = String(assignmentId || '').trim();
  if (!value) throw new Error('Assignment review requires a saved assignment ID.');
  return value;
};

export const assignmentQuestionReviewDocId = (ownerUid, assignmentId) => (
  `${encodeURIComponent(String(ownerUid || '').trim())}__${encodeURIComponent(requireAssignmentId(assignmentId))}`
);

const reviewRef = (ownerUid, assignmentId) => doc(
  db,
  ASSIGNMENT_QUESTION_REVIEWS_COLLECTION,
  assignmentQuestionReviewDocId(ownerUid, assignmentId),
);

/**
 * One review by its id, or null when there is none yet. The rules refuse a
 * teacher the read of a review that does not exist, exactly as they refuse
 * someone else's, so a refusal alone is not "none yet". A teacher may list
 * their own reviews: the list is asked, of the server, and only an empty one
 * is. Anything else stays the error it was, so notes that are there but could
 * not be read are never shown as none, nor saved over.
 */
export const readReviewOrNone = async ({ readOne, listOwn }) => {
  try {
    const snapshot = await readOne();
    return snapshot.exists() ? snapshot.data() || {} : null;
  } catch (error) {
    if (error?.code !== 'permission-denied') throw error;
    const own = await listOwn();
    if (!own.empty) throw error;
    return null;
  }
};

const readOwnReview = (ref, ownerUid, assignmentId) => readReviewOrNone({
  readOne: () => getDoc(ref),
  listOwn: () => getDocsFromServer(query(
    collection(db, ASSIGNMENT_QUESTION_REVIEWS_COLLECTION),
    where('ownerUid', '==', ownerUid),
    where('assignmentId', '==', assignmentId),
  )),
});

/**
 * Teacher review notes are intentionally stored outside /assignments because
 * assignment documents are student-readable. A missing review document is the
 * normal empty state, not an error.
 */
export const loadAssignmentTeacherReviewContext = async (assignmentId) => {
  const owner = currentTeacherIdentity();
  const safeAssignmentId = requireAssignmentId(assignmentId);
  const record = await readOwnReview(reviewRef(owner.uid, safeAssignmentId), owner.uid, safeAssignmentId);
  if (!record) return emptyTeacherReviewContext();
  if (record.ownerUid !== owner.uid || record.assignmentId !== safeAssignmentId) {
    throw new Error('Assignment review ownership does not match the signed-in teacher.');
  }
  return jsonSafe(record.teacherReviewContext || emptyTeacherReviewContext());
};

export const saveAssignmentTeacherReviewContext = async (assignmentId, teacherReviewContext) => {
  const owner = currentTeacherIdentity();
  const safeAssignmentId = requireAssignmentId(assignmentId);
  const ref = reviewRef(owner.uid, safeAssignmentId);
  const existing = await readOwnReview(ref, owner.uid, safeAssignmentId);
  const nowIso = new Date().toISOString();
  const safeContext = jsonSafe(teacherReviewContext || emptyTeacherReviewContext());
  const record = {
    ownerUid: owner.uid,
    ownerEmail: owner.email,
    assignmentId: safeAssignmentId,
    teacherReviewContext: safeContext,
    createdAt: existing?.createdAt || nowIso,
    updatedAt: nowIso,
  };
  if (globalThis.__BROWSER_CARRIES_DISTRICT__) await db.callerDistrictReady();
  await setDoc(ref, globalThis.__BROWSER_CARRIES_DISTRICT__ ? db.withCallerDistrict(record) : record, { merge: false });
  return safeContext;
};
