/*
 * GRADING → TO REVIEW: "NOT FINISHING ENOUGH WORK" (the owner's Q376 and Q377).
 *
 * A student is named when they have finished under half of the lessons that
 * are ALREADY DUE FOR THEM, and at least three are. So:
 *
 *   a lesson due later, or with no due date, or not yet released, counts for
 *   nobody, finished or not;
 *   a student's own later date (an extension, a Late Pass, extra time) is the
 *   date that counts for them;
 *   a lesson they are excused from is in neither number. So is a lesson whose
 *   only questions a Practice Pass excused;
 *   a Test is not a lesson, and is not counted;
 *   a lesson the teacher archived, paused or still has as a draft counts for
 *   nobody: a student cannot open it. A student whose sign-in is turned off
 *   is not named.
 *
 * "Finished" is the gradebook's own answer (assignmentProgress.js), so work
 * their supports or a Practice Pass removed is not asked of them here either.
 * Pure: the caller hands in full grade records.
 */
import { assignmentIsForStudent } from '../../../assignmentLifecycle.js';
import { studentsInClass } from '../../../../functions/shared/classModel.mjs';
import { resolveStudentDeadlines, resolveStudentOverride } from '../../../../functions/shared/studentAssignmentOverrides.mjs';
import { withStudentSupportDates } from '../../../../functions/shared/supportDeadline.mjs';
import { assignmentIsArchived, assignmentIsUnpublished } from '../../../../functions/shared/assessmentAvailability.mjs';
import { isUnpublishedDraft } from '../../assignments/assignmentAvailability.js';
import { isTestCycleAssignment } from '../../assessment/testCycle.js';
import { compareStudentsByName } from '../../studentName.js';
import { PROGRESS_STATE, studentAssignmentProgress } from '../assignmentProgress.js';

export const FEWEST_LESSONS_DUE = 3;

/** Closed to students by the teacher, or never opened to them. */
const hidden = (assignment) => assignmentIsArchived(assignment) || assignmentIsUnpublished(assignment) || isUnpublishedDraft(assignment);

const list = (value) => (Array.isArray(value) ? value : []);

/** Is this lesson already due for this student, and not excused? `controls`: their private record on it, if read. */
export const lessonIsDueFor = ({ assignment, student, nowMs, controls = undefined }) => {
  const own = withStudentSupportDates(assignment, student.id, student.profile || null);
  const dates = resolveStudentDeadlines({ assignment: own, override: resolveStudentOverride({ assignment: own, studentId: student.id, privateOverride: controls }) });
  if (dates.excused || dates.dueAtMs === null || (dates.releaseAtMs !== null && nowMs < dates.releaseAtMs)) return false;
  return nowMs > Math.max(dates.dueAtMs, dates.extensionFinalAtMs ?? -Infinity);
};

const dueWorkOf = ({ student, classId, lessons }, { nowMs, controls, hasPracticePass }) => {
  const theirs = lessons.filter((assignment) => lessonIsDueFor({ assignment, student, nowMs, controls: controls[assignment.id]?.[student.id] }));
  let due = theirs.length;
  let finished = 0;
  for (const assignment of theirs) {
    // Neither can change back below: `due` only falls from here, and `finished` only rises.
    if (due < FEWEST_LESSONS_DUE || finished * 2 >= due) return null;
    const progress = studentAssignmentProgress({ student, assignment, practicePassRedeemed: hasPracticePass(student.id, classId, assignment.id) === true });
    const nothingAsked = !progress.teacherOverride
      && (progress.total === 0 || (progress.practicePassExcused && progress.state === PROGRESS_STATE.COMPLETE && progress.attempted === 0));
    if (nothingAsked) due -= 1;
    else if (progress.state === PROGRESS_STATE.COMPLETE) finished += 1;
  }
  return due >= FEWEST_LESSONS_DUE && finished * 2 < due ? { studentId: student.id, classId, due, finished } : null;
};

const nextTurn = () => new Promise((resolve) => { setTimeout(resolve, 0); });

/**
 * [{ studentId, classId, due, finished }], by name, for the classes given.
 *
 * `controls`: assignment id -> student id -> their private record.
 * `hasPracticePass(studentId, classId, assignmentId)`: a used Practice Pass.
 * `only`: these student ids, not the whole roster.
 *
 * In turns: a large school's records take a second or more to read through,
 * so the browser gets the page back after every few students.
 */
export const studentsBehindOnDueWork = async ({
  students = [], classes = [], classIds = [], assignments = [], nowMs,
  controls = {}, hasPracticePass = () => false, only = null, turnMs = 8, pause = nextTurn,
}) => {
  const lessons = list(assignments).filter((assignment) => assignment?.id && !hidden(assignment) && !isTestCycleAssignment(assignment));
  const seen = new Set();
  const asked = classIds.flatMap((classId) => {
    const classRecord = list(classes).find((entry) => entry?.classId === classId);
    if (!classRecord) return [];
    const theirs = lessons.filter((assignment) => assignmentIsForStudent(assignment, { classId }));
    return studentsInClass({ students, classes, classId })
      .filter((student) => student?.id && student.status !== 'disabled' && (!only || only.has(student.id)) && !seen.has(student.id) && seen.add(student.id))
      .map((student) => ({ student, classId, lessons: theirs }));
  }).sort((left, right) => compareStudentsByName(left.student, right.student));
  const rows = [];
  let turn = Date.now();
  for (const entry of asked) {
    if (Date.now() - turn >= turnMs) {
      await pause();
      turn = Date.now();
    }
    const row = dueWorkOf(entry, { nowMs, controls, hasPracticePass });
    if (row) rows.push(row);
  }
  return rows;
};

export const dueWorkLine = ({ due, finished }) => (
  `${finished} of ${due} lessons already due ${finished === 1 ? 'is' : 'are'} finished`
);
