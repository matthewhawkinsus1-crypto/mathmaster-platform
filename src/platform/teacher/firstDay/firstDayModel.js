/*
 * WHAT A NEW TEACHER DOES NEXT, until their classes have had a first lesson
 * (docs/plans/2026-12-29-new-teacher-first-day.md, part B).
 *
 * One step at a time, the first that is missing. Null as soon as any lesson,
 * archived ones included, belongs to one of their classes, last year's archived
 * classes included: a teacher who has taught here is not new each August. From
 * then on every screen is as it always was. Read only inside the switch (firstDaySwitch.js).
 */
import { assignmentIsForStudent } from '../../../assignmentLifecycle.js';

export const FIRST_DAY_STEP = /* @__PURE__ */ Object.freeze({ CLASS: 'class', LESSON: 'lesson' });

const list = (value) => (Array.isArray(value) ? value : []);

export const firstDayStep = ({ classes = [], assignments = [] } = {}) => {
  const theirs = list(classes).filter((entry) => entry?.classId);
  const given = list(assignments).some((assignment) => theirs.some(({ classId }) => assignmentIsForStudent(assignment, { classId })));
  if (given) return null;
  return theirs.some((entry) => entry.status !== 'archived') ? FIRST_DAY_STEP.LESSON : FIRST_DAY_STEP.CLASS;
};

/** Home's alerts without "No classes have been created yet": the step says it, with whom to ask. */
export const withoutNoClassAlert = (queue) => list(queue).filter((alert) => alert?.rule !== 'noClasses');
