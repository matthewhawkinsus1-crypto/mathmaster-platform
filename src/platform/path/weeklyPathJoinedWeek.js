/*
 * F2 on the teacher's screens (decision 65): a student who joined the class
 * this week is not graded for it. Their row keeps its progress, shows no
 * grade, and carries the owner's note.
 *
 * Kept out of weeklyPathGoal.js on purpose: that module is in the first load
 * (a student's and a teacher's Home), and nothing is added to the first load.
 * Only the lazily loaded screens that show a joined student import this one:
 * the weekly Path table (WeeklyPathControls) and the gradebook rows
 * (weeklyPathGradebook.js).
 */
import { buildTeacherWeeklyView as buildWeeklyRows } from './weeklyPathGoal.js';

// F2 (decision 65): the owner's sentence, approved 2026-12-12.
export const JOINED_THIS_WEEK_TEACHER_NOTE = 'Joined this class this week: not graded until next week.';

/**
 * weeklyPathGoal.js buildTeacherWeeklyView, with each entry's `joinedThisWeek`
 * honoured: that row's grade and passing are null and joinedThisWeekNote is
 * the owner's note; every other row has joinedThisWeekNote null.
 */
export const buildTeacherWeeklyView = (entries = [], options) => {
  const given = Array.isArray(entries) ? entries : [];
  return buildWeeklyRows(given, options).map((row, index) => (
    given[index]?.joinedThisWeek === true
      ? { ...row, grade: null, passing: null, joinedThisWeekNote: JOINED_THIS_WEEK_TEACHER_NOTE }
      : { ...row, joinedThisWeekNote: null }
  ));
};
