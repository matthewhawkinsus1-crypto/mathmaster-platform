/*
 * TIME GIVEN TO A LATE ANSWER BY A SAVE THE SERVER DID NOT MAKE (latePoints.mjs
 * latePointsAfterTime). An extension, an absence and a Late Pass are given by the
 * server, which gives the points back in the same write. A due date moved later
 * and more time in a student's plan are saved by the teacher's page, so this runs
 * just after them (functions/teachingSettingsFunctions.js).
 *
 * Every day is counted from what is stored now, never from the event, so an
 * event that comes late, twice or out of order ends the same way.
 */
import { FieldPath } from 'firebase-admin/firestore';
import { parseInstant } from './instructionalCalendar.mjs';
import { onTimeUntil } from './latePoints.mjs';
import { storedLessonRules } from './lessonRules.mjs';
import { studentsOfClassFilter } from './rosterMembership.mjs';
import { STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION, studentAssignmentOverrideId } from './studentAssignmentOverrides.mjs';
import { returnLatePoints } from './studentAssignmentOverrideStore.mjs';
import { SUPPORT_DEADLINE_TIME_ZONE } from './supportDeadline.mjs';

const hasLatePoints = (tracker) => Object.values(tracker || {}).some((record) => record?.latePoints);
const dueMs = (lesson) => parseInstant(lesson?.dueAt || lesson?.dueDate, { endOfDay: true, timeZone: SUPPORT_DEADLINE_TIME_ZONE });

/** One student's late answers on one lesson, counted again. How many gave points back. */
const returnFor = (db, { studentId, assignmentId }) => db.runTransaction(async (transaction) => {
  const gradeRef = db.collection('grades').doc(studentId);
  const [grade, lesson, controls] = await Promise.all([
    transaction.get(gradeRef),
    transaction.get(db.collection('assignments').doc(assignmentId)),
    transaction.get(db.collection(STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION).doc(studentAssignmentOverrideId(studentId, assignmentId))),
  ]);
  if (!grade.exists || !lesson.exists) return 0;
  const gradeData = grade.data() || {};
  const assignment = { id: assignmentId, ...lesson.data() };
  const privateOverride = controls.exists ? controls.data() : null;
  const untilMsOf = (role) => onTimeUntil({ assignment, studentId, profile: gradeData.profile || null, privateOverride, role }).untilMs;
  return returnLatePoints({ transaction, gradeRef, gradeData, assignment, untilMsOf });
});

const inTurn = async (items, run) => {
  let returned = 0;
  // eslint-disable-next-line no-await-in-loop
  for (const item of items) returned += await run(item);
  return returned;
};

/** After a write of a lesson: only one with a late rule whose due date moved later, or was taken off, asks who is in its classes. */
export async function returnLatePointsForLesson(db, { assignmentId, before = null, after = null }) {
  const was = dueMs(before);
  const is = dueMs(after);
  if (!after || was === null || (is !== null && is <= was)) return 0;
  const classIds = (after.assignedClassIds || []).filter((classId) => storedLessonRules(after, classId)?.rules?.latePointsEachDay > 0);
  return inTurn(classIds, async (classId) => {
    const students = await db.collection('grades').where(...studentsOfClassFilter(classId)).select(new FieldPath('gradesByAssignment', assignmentId)).get();
    return inTurn(students.docs.filter((student) => hasLatePoints(student.data().gradesByAssignment?.[assignmentId])), (student) => returnFor(db, { studentId: student.id, assignmentId }));
  });
}

/** After a change to a student's plan: their lessons with late answers. */
export async function returnLatePointsForStudent(db, { studentId }) {
  const grade = await db.collection('grades').doc(studentId).get();
  const lessons = Object.entries(grade.data()?.gradesByAssignment || {}).filter(([, tracker]) => hasLatePoints(tracker));
  return inTurn(lessons, ([assignmentId]) => returnFor(db, { studentId, assignmentId }));
}
