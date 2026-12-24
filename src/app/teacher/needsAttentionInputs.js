/*
 * WHAT THE NEEDS-ATTENTION QUEUE IS BUILT FROM (teacher kit).
 *
 * The shared teacher data hook worked these out itself, in every student's
 * first load. Only a teacher's Home uses them, so they load with the teacher
 * kit (./teacherKit.js).
 *
 * The week's Path rows are the class's SAVED goals, which come back with the
 * completions Home already asks for (getTeacherWeeklyPathCompletions). Home
 * plans nobody's week itself: a plan for each of 26 students took about 50 ms,
 * again on every tick. A student who has not opened this week has no saved
 * goal yet, so the number of sessions their class asks for stands in for it.
 */
import { formatStudentName } from '../../platform/studentName.js';
import { weekFractionAt } from '../../platform/teacher/needsAttention.js';
import { studentsInClass, unplaceableStudents } from '../../../functions/shared/classModel.mjs';

const named = (student) => ({ ...student, displayName: formatStudentName(student) });

/** The sessions a class asks of a student whose week is not saved yet: no more than the skills its teacher chose. */
const sessionsAsked = ({ sessions, selectionMode, pinnedSkills }) => (
  selectionMode === 'teacherSelected' ? Math.min(sessions, pinnedSkills.length) : sessions
);

/**
 * `students`: the roster in view (the chosen class's, or everyone's).
 * `weeklyLoaded`: this week's completions were read for the chosen class.
 * `today`: when today began. `now`: this moment, which is what work finished
 * today is counted against. `weekKey`: the class's week. `settings`: what the
 * class asks for each week. `weekRows`: weeklyPathGoal.js buildTeacherWeeklyView. App
 * hands both over rather than this module importing them: shared with the kit,
 * those modules split into more files of the student's first load.
 */
export const needsAttentionInputs = ({
  students = [], allStudents = [], classes = [], classesById = {}, weeklyLoaded = false,
  weekKey, settings, weekRows, goals = {}, completions = {}, truncated = false, today, now = Date.now(),
}) => {
  const goalSessions = sessionsAsked(settings);
  return {
    students: students.map(named),
    weeklyByStudentId: weeklyLoaded ? Object.fromEntries(weekRows(
      students.map((student) => ({
        studentId: student.id,
        studentName: formatStudentName(student, { lastFirst: false }),
        goal: goals[student.id] || { goalSessions },
        completions: completions[student.id] || [],
      })),
      { now },
    ).map((row) => [row.studentId, row])) : {},
    classSizes: Object.fromEntries(classes.map((entry) => [
      entry.classId,
      studentsInClass({ students: allStudents, classes, classId: entry.classId }).length,
    ])),
    unplaceable: unplaceableStudents({ students: allStudents, classes: Object.values(classesById) }).map(named),
    weeklyProgressTruncated: truncated,
    // The school's: "no classes have been created" is not "you teach none".
    classCount: Object.values(classesById).filter((entry) => entry?.status !== 'archived').length,
    // How far through the week we are, so nobody is told on Monday morning that
    // a student has not finished the week's work.
    weekFraction: weekFractionAt(today, weekKey),
  };
};
