import { assignmentGradeOverrideFor } from '../grading/canonicalGradeProjection.js';
import { lateAnswerWords } from './lateAnswerWords.js';

/**
 * What Home's cards say while late answers wait, by assignment id. Home's
 * entries are the dashboard's, so the grade is read as the Grade Center reads
 * it: the one the teacher set for the whole assignment, else the recorded one
 * once something is answered.
 */
export const homeLateAnswerWords = ({ groups, teacherGrades, waiting }) => Object.fromEntries(
  Object.values(groups || {}).flat().flatMap((entry) => {
    const { id } = entry.assignment;
    const words = lateAnswerWords({
      frozen: entry.lifecycle?.isPracticeOnly === true,
      displayGrade: assignmentGradeOverrideFor({ teacherGradeOverridesByAssignment: teacherGrades }, id)?.score ?? (entry.questionsAttempted > 0 ? entry.recordedGrade : null),
      excused: entry.excused,
      isTestCycle: Boolean(entry.testCycle),
    }, waiting[id]);
    return words ? [[id, words]] : [];
  }),
);
