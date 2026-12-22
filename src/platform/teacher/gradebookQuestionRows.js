/*
 * WHAT THE GRADEBOOK'S QUESTION ROWS SHOW (Grades, Details on one student).
 *
 * A completed Recovery rescores its Warm-Up or exit ticket as a whole: the
 * grade projection writes the section's score on every question in it
 * (functions/shared/sectionRecoveryProjection.mjs), so that section, lesson
 * and Classroom grades all come out right. Read as question rows, that same
 * record said "67% credit" about a wrong answer, and "Teacher assigned · 67%"
 * about one the teacher had just given full credit.
 *
 * So the rows read the student's own answers, with the teacher's per-question
 * corrections, and one sentence above them says what the Recovery did. This
 * is only what a row says: every grade still comes from the projection.
 *
 * A Live Challenge Warm-Up result stays on its rows, as before: that student
 * may have no answers of their own to show there.
 */
import { projectTeacherOverridesForDisplay, supportProfileOf } from '../grading/canonicalGradeProjection.js';
import { projectSectionRecoveryForAssignment } from '../grading/sectionRecoveryGrades.js';

const SECTION_NAME = Object.freeze({ warmup: 'Warm-Up', dol: 'Exit ticket' });

/** `{ tracker, notes }`: each question's own record, and a sentence per section a Recovery rescored. */
export const gradebookQuestionRows = ({ student = null, assignment = null } = {}) => {
  const id = assignment?.id;
  const stored = student?.gradesByAssignment?.[id];
  const own = {
    tracker: stored
      ? projectTeacherOverridesForDisplay({ [id]: stored }, student?.teacherGradeOverridesByAssignment || {})[id]
      : null,
    assignment,
    challengeByAssignment: student?.warmupChallengeByAssignment || null,
    supportProfile: supportProfileOf(student),
  };
  const { states } = projectSectionRecoveryForAssignment({ ...own, recoveryByAssignment: student?.sectionRecoveryByAssignment || null });
  return {
    tracker: projectSectionRecoveryForAssignment(own).tracker || {},
    // Only a Recovery with a score is in `states`: not one started, held, or
    // closed by the teacher keeping the original.
    notes: Object.values(states).map((state) => ({
      section: state.section,
      text: `${SECTION_NAME[state.section]}: ${state.reason} The questions below show the original answers.`,
    })),
  };
};
