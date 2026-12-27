// WHICH CLASSES A STUDENT IS IN, AND WHO TEACHES A CLASS: asked here, and
// answered with a LIST.
//
// Today a student's record holds exactly one class (`classId`) and a class's
// record exactly one teacher (`teacherOfRecord`). Every roster feed sends
// enrollments instead: a student in several sections, a section with
// co-teachers. That is the largest gap between MathMaster's records and what
// a feed delivers (docs/plans/2026-12-09-district-platform-strategy.md, area
// 2; docs/plans/2026-12-10-rostering-and-gradebook-connectors.md, section
// 3.4).
//
// New code that needs either answer asks these two functions, and is written
// for a list of any length. Today the first answers with at most one class
// and the second with at most one teacher. The day memberships are records of
// their own, these two change and their callers do not.
//
// Pure and shared. No Firestore, no React, no Node built-ins.

import { rosterTeacherEmailOf } from './classModel.mjs';

const text = (value) => (typeof value === 'string' || typeof value === 'number' ? String(value).trim() : '');

/** The ids of the classes a student is in. Today: the one on the student's record, or none. */
export const classIdsOfStudent = (student) => {
  const classId = text(student?.classId);
  return classId ? [classId] : [];
};

/** The teachers of a class, as [{ email, primary }]. Today: its teacher of record, marked primary, or none. */
export const teachersOfClass = (classRecord) => {
  const email = text(classRecord?.teacherOfRecord).toLowerCase();
  return email ? [{ email, primary: true }] : [];
};

/** The teachers a student's record names, as [{ email, primary }]. Today: the one teacher on the record, marked primary, or none. */
export const teachersOfStudent = (student) => {
  const email = rosterTeacherEmailOf(student);
  return email ? [{ email, primary: true }] : [];
};

/**
 * How a query of the student records asks for the students of a class, as
 * [field, operator, value] for `where(...)`. Today: the one class on the
 * student's record. The day a student's classes are a list (the design's
 * shape B, docs/plans/2026-12-10-memberships-as-records-design.md), this
 * becomes ['classIds', 'array-contains', classId] and its callers do not
 * change. Asked by listClassTechniqueStages (functions/gradingFunctions.js).
 */
export const studentsOfClassFilter = (classId) => ['classId', '==', text(classId)];
