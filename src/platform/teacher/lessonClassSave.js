/*
 * SAVING WHICH CLASSES A LESSON HAS.
 *
 * Whose lesson it is goes by its first class (firestore.rules, once an
 * assignment's update asks for it). Unticking a class and ticking it again put
 * it last, and so handed a shared lesson to the other teacher unseen: a class
 * that stays keeps its place, and an added one goes after.
 */
import { classesOnTeacherScreens, otherTeachersClasses } from './teacherScreenClasses.js';

const list = (value) => (Array.isArray(value) ? value : []);

export const inLessonClassOrder = (stored, edited) => {
  const wanted = list(edited);
  const kept = list(stored).filter((classId) => wanted.includes(classId));
  return [...new Set([...kept, ...wanted])];
};

/** A pick in the review, "Select all" and "Clear" included: the classes other teachers teach stay on the lesson. */
export const lessonClassesAfterPick = ({ lessonClassIds, assignedClassIds, chosen, classes, allClasses }) => inLessonClassOrder(
  lessonClassIds,
  [...otherTeachersClasses({ assignedClassIds, classes, allClasses }).map((entry) => entry.classId), ...list(chosen)],
);

/** Why a lesson was not saved, for a teacher to read. */
export const lessonSaveRefusal = (error, { storedClassIds, savedClassIds } = {}) => {
  if (!/permission-denied/.test(String(error?.code || ''))) return error?.message || 'Check your connection and try again.';
  return JSON.stringify(list(storedClassIds)) === JSON.stringify(list(savedClassIds))
    ? 'Only a teacher of one of this lesson’s classes can change it. Nothing was saved.'
    // True of both refusals of a changed class list: not the first class's teacher, or a class added that is not theirs.
    : 'Only the teacher of this lesson’s first class can change which classes have it, and only by adding classes they teach. Nothing was saved. To change only the dates, put the classes back as they were.';
};

/**
 * The question editor's refused save, thrown again in words. Only to somebody the rules refuse for being who they
 * are: the lesson has classes, they teach none of them, and they are no administrator. Anybody else may change it
 * (a lesson with no class is any teacher's), so their refusal has another cause, such as a live repair's student
 * records, and keeps its own words.
 */
export const questionSaveRefusal = (error, { assignedClassIds, classes, teacherEmail, administrator = false } = {}) => {
  const lessonClassIds = list(assignedClassIds);
  const theirs = administrator || !lessonClassIds.length
    || classesOnTeacherScreens({ classes, teacherEmail }).some((entry) => lessonClassIds.includes(entry.classId));
  return theirs || !/permission-denied/.test(String(error?.code || '')) ? error : new Error(lessonSaveRefusal(error));
};
