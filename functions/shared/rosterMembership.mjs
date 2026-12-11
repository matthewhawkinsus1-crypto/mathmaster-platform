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

/**
 * How to ask the database for the students of some classes: a list of
 * filters on the student records (`grades`), each `{ field, op, values }`,
 * to run one query per filter and join the answers (a student may come back
 * from more than one; dedupe by id). Today: the one class on the record,
 * `classId` with `in`, in chunks of 30 (the database's limit for `in`). The
 * day a student can be in two classes this changes to the list beside it
 * (`array-contains-any`) and the callers do not. An empty or blank list asks
 * for nothing.
 */
export const ROSTER_QUERY_CHUNK = 30;
export const rosterFiltersForClasses = (classIds = []) => {
  const ids = [...new Set((Array.isArray(classIds) ? classIds : []).map(text).filter(Boolean))].sort();
  const filters = [];
  for (let start = 0; start < ids.length; start += ROSTER_QUERY_CHUNK) {
    filters.push(Object.freeze({ field: 'classId', op: 'in', values: Object.freeze(ids.slice(start, start + ROSTER_QUERY_CHUNK)) }));
  }
  return filters;
};
