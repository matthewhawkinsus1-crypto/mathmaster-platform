/*
 * THE CLASSES A TEACHER'S SCREENS OFFER: THE ONES THEY TEACH.
 *
 * App reads every class of the school. Handed whole to the teacher's screens,
 * it put a colleague's class on a teacher's Home as if it were theirs, with
 * working controls: a class closed, reopened or re-dated by someone who does
 * not teach it. The screens now get the classes whose teacher of record is the
 * signed-in teacher; a root administrator still gets them all.
 *
 * This hides, it does not forbid: what a teacher may write is the rules' and
 * the server's to decide. What SAVES an assignment still reads every class
 * (`allClasses`), so saving a lesson two teachers share never drops the other
 * teacher's class.
 */
import { classIdsForTeacher } from '../../../functions/shared/classModel.mjs';

const list = (value) => (Array.isArray(value) ? value : []);
const active = (classes) => list(classes).filter((entry) => entry?.classId && entry.status !== 'archived');

export const classesOnTeacherScreens = ({ classes = [], teacherEmail = '', isRootAdmin = false } = {}) => {
  if (isRootAdmin) return classes;
  const own = new Set(classIdsForTeacher(list(classes).filter(Boolean), teacherEmail));
  // A class of theirs whose period another teacher's class has too says so (`sharesPeriod`): from the
  // short list alone the period looks like one class's, and a student with no class record would be
  // put on this teacher's roster by it (classModel.mjs studentsInClass).
  const shared = (entry) => Boolean(entry.period) && active(classes).some((other) => other.period === entry.period && !own.has(other.classId));
  return list(classes).filter((entry) => own.has(entry?.classId)).map((entry) => (shared(entry) ? { ...entry, sharesPeriod: true } : entry));
};

/** The school has classes and this teacher teaches none: not the same as a school with no class records. */
export const teachesNoClass = ({ classes = [], allClasses = [] } = {}) => active(allClasses).length > 0 && active(classes).length === 0;

/** The active classes a lesson is assigned to that this teacher's screens do not offer. */
export const otherTeachersClasses = ({ assignedClassIds = [], classes = [], allClasses = [] } = {}) => {
  const offered = new Set(list(classes).map((entry) => entry?.classId));
  return active(allClasses).filter((entry) => list(assignedClassIds).includes(entry.classId) && !offered.has(entry.classId));
};

/** What a class picker says about them; empty when there are none. */
export const otherTeachersClassesSentence = (records) => (list(records).length
  ? `Also assigned to ${list(records).map((entry) => entry.name || entry.period || 'a class').join(', ')}, taught by another teacher. Saving here keeps ${list(records).length === 1 ? 'that class' : 'those classes'} on this assignment.`
  : '');

export const NO_CLASS_OF_YOUR_OWN = 'You are not the teacher of any class yet. Ask your administrator to give you your class.';
