import { assignmentIsForStudent } from '../../assignmentLifecycle.js';

/*
 * ONE CLASS'S LINES IN ITEM ANALYSIS. With a class chosen the students were that class's, but every lesson was listed
 * under them, whoever it was given to. A lesson stays when it is given to the class, or when one of its students has
 * answered it (one who moved in, a lesson since taken back). `rows` count the answers of the students shown. With no
 * class chosen, every lesson stays.
 */
export const itemsForClass = (rows, assignments, classId) => {
  if (!classId) return rows;
  const theirs = new Set(rows.filter((row) => row.responseCount > 0).map((row) => row.assignmentId));
  assignments.forEach((assignment) => { if (assignmentIsForStudent(assignment, { classId })) theirs.add(assignment.id); });
  return rows.filter((row) => theirs.has(row.assignmentId));
};
