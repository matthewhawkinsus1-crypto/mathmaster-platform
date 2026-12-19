"use strict";

/*
 * THE GOOGLE CLASSROOM RETURN WHEN A STUDENT ENDS THEIR LATE PASS EARLY (LP2,
 * owner 2026-12-18: "return the grade at once").
 *
 * When a Late Pass moved a student's own final cutoff later, the grade
 * triggers set the class's "final-deadline" wake-up aside for that student and
 * recorded their own time on the scheduler's state document
 * (classroomStudentCheckpoints.js, `pendingStudentFinalAt.{studentId}`). That
 * time is the old window's end. Ending the window early moves the cutoff to
 * now, so:
 *
 *   1. one push for this student and assignment is queued with the reason the
 *      schedulers use for a final cutoff, "final-deadline"
 *      (classroomPushQueue.enqueueClassroomPushes); the queue is drained every
 *      minute through the same release signals the grade triggers already
 *      answer, so it passes every gate a Classroom push passes;
 *   2. this student's pending entry is removed from both schedulers' state
 *      documents (whole assignment and split sections), so the old window's
 *      end does not return the grade a second time.
 *
 * Called by the callable after the finish has committed. A failure here never
 * undoes the finish: the answer says the return was not queued, and the
 * scheduler's pending entry, if it is still there, returns the grade at the
 * old time, as before this feature.
 */

const { FieldPath, FieldValue } = require("firebase-admin/firestore");
const classroomPushQueue = require("./classroomPushQueue");
const { PENDING_FIELD } = require("./classroomStudentCheckpoints");

// The schedulers' state documents, one per assignment
// (classroomFunctions.js CLASSROOM_GRADE_CHECKPOINT_COLLECTION,
// classroomSectionEntry.js SECTION_CHECKPOINT_COLLECTION).
const CHECKPOINT_STATE_COLLECTIONS = Object.freeze([
  "classroomGradeCheckpointState",
  "classroomSectionGradeCheckpointState",
]);
const LATE_PASS_FINISHED_SOURCE = "latePassFinished";
const clean = (value) => String(value ?? "").trim();

async function removePendingFinal(db, { assignmentId, studentId }) {
  let removed = 0;
  for (const collection of CHECKPOINT_STATE_COLLECTIONS) {
    const ref = db.collection(collection).doc(assignmentId);
    // eslint-disable-next-line no-await-in-loop
    const snap = await ref.get();
    const pending = snap.exists ? snap.data()?.[PENDING_FIELD.final] : null;
    if (!pending || typeof pending !== "object" || !(studentId in pending)) continue;
    // eslint-disable-next-line no-await-in-loop
    await ref.update(new FieldPath(PENDING_FIELD.final, studentId), FieldValue.delete());
    removed += 1;
  }
  return removed;
}

/** Queue the student's final return now and retire the old pending one. Answers { queued, pendingRemoved }. */
async function returnFinishedLatePass(db, { assignmentId, studentId, nowMs = Date.now(), logger = console } = {}) {
  const assignment = clean(assignmentId);
  const student = clean(studentId);
  if (!assignment || !student) return { queued: false, pendingRemoved: 0 };
  try {
    const count = await classroomPushQueue.enqueueClassroomPushes(db, {
      assignmentId: assignment,
      studentIds: [student],
      reason: "final-deadline",
      source: LATE_PASS_FINISHED_SOURCE,
      requestedAt: new Date(nowMs).toISOString(),
      nowMs,
    });
    const pendingRemoved = await removePendingFinal(db, { assignmentId: assignment, studentId: student });
    return { queued: Number(count) > 0, pendingRemoved };
  } catch (error) {
    logger?.warn?.("latePassFinishReturn: the Classroom return was not queued", { assignmentId: assignment, message: error?.message });
    return { queued: false, pendingRemoved: 0 };
  }
}

/**
 * The callable's body (functions/rewardsFunctions.js exports.finishLatePass),
 * here so a test can drive it with the switch on. In this order: the switch,
 * before anything is read; the student, ONLY from the verified token
 * (`requireStudent`: a teacher, an administrator, a student claim with no id
 * and a caller who is not signed in are refused), never a studentId the
 * request names; the store; then, after a real finish, the Classroom return.
 * `db` is a function, so nothing touches Firestore before the switch.
 */
async function runFinishLatePass(request, { store, db, requireStudent, HttpsError, translateError, returnFinished = returnFinishedLatePass } = {}) {
  if (store.LATE_PASS_FINISH !== true) {
    throw new HttpsError("failed-precondition", "Ending a Late Pass early is not turned on.", { reason: "switched-off" });
  }
  const { studentId } = requireStudent(request);
  const assignmentId = String(request.data?.assignmentId || "").trim().slice(0, 200);
  if (!assignmentId) throw new HttpsError("invalid-argument", "Choose an assignment.");
  const firestore = db();
  let finished;
  try {
    finished = await store.finishLatePass(firestore, { studentId, assignmentId });
  } catch (error) {
    throw translateError(error);
  }
  if (finished.outcome !== "finished") return finished;
  const { queued } = await returnFinished(firestore, { assignmentId, studentId });
  return { ...finished, classroomReturnQueued: queued };
}

module.exports = {
  CHECKPOINT_STATE_COLLECTIONS,
  LATE_PASS_FINISHED_SOURCE,
  returnFinishedLatePass,
  runFinishLatePass,
};
