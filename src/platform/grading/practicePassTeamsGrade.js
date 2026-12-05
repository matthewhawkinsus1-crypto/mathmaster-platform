import { isTestCycleAssignment } from '../assessment/testCycle.js';
import { gradeWeightTotals } from '../teacher/gradeEvidence.js';
import { projectCurrentAssignmentContent } from '../assignments/currentContentProjection.js';
import { hasConfirmedIntegrityVerdict, hasTeacherQuestionGrade } from '../../../functions/shared/integrityOverridePrivacy.mjs';
import { assignmentGradeOverrideFor, projectedAssignmentTrackerFor, supportProfileOf } from './canonicalGradeProjection.js';

/*
 * The Practice Pass's TEAMS grade, apart from canonicalGradeProjection.js on
 * purpose: that module is on every student's first load (Grades, My Rewards),
 * and only the teacher's TEAMS sync (gradeTransferProjection.js) needs this.
 * Kept here, it and integrityOverridePrivacy.mjs load with the sync, not with
 * a student's Home (scripts/check-first-load-budget.mjs, #690).
 */

/**
 * FOR THE TEAMS SYNC ONLY (owner 2026-12-04): a lesson sent to TEAMS as one
 * grade, with the Practice a Practice Pass excused counted as 100 inside it
 * instead of being left out. The same question weights as the grade itself
 * (gradeWeightTotals): the points earned outside Practice, plus every
 * Practice point, over every point. Adding full marks to a part can only
 * raise a grade, and the sync takes this only when it is higher.
 *
 * Null (nothing changes) for a Test Cycle, a whole-assignment teacher grade
 * (the teacher's number stands), a Practice the teacher zeroed, a student with no record, a lesson with no
 * Practice, and a grade waiting on an accommodation review. MathMaster's own
 * grade and Google Classroom's are not this: there the Practice stays excused
 * (canonicalPresentedAssignmentGrade).
 */
/**
 * The teacher set a grade on one of this assignment's Practice questions
 * (owner 2026-12-04, #690 question A): that Practice is the teacher's, and a
 * Practice Pass puts no 100 on it in TEAMS. The same Practice questions the
 * grade splits by (projectCurrentAssignmentContent).
 */
export const practiceHasTeacherQuestionGrade = ({ student, assignment }) => {
  const indices = projectCurrentAssignmentContent(assignment).entries
    .filter((entry) => entry.logicalRole === 'practice')
    .map((entry) => entry.storageIndex);
  return hasTeacherQuestionGrade(student, assignment?.id, indices);
};

export const practicePassTeamsAssignmentGrade = ({ student, assignment }) => {
  if (isTestCycleAssignment(assignment) || assignmentGradeOverrideFor(student, assignment?.id)) return null;
  if (practiceHasTeacherQuestionGrade({ student, assignment })) return null;
  // A zero the teacher confirmed on the Practice (or on the whole assignment)
  // is the teacher's decision: a pass, used before or after it, never counts
  // that Practice as 100. (New uses are refused too; this covers a pass
  // already in use when the decision is made.)
  if (hasConfirmedIntegrityVerdict(student, assignment?.id, 'practice')) return null;
  const tracker = projectedAssignmentTrackerFor({ student, assignment });
  if (!tracker) return null;
  const supportProfile = supportProfileOf(student);
  const excused = gradeWeightTotals({ tracker, assignment, practicePassRedeemed: true, supportProfile });
  const whole = gradeWeightTotals({ tracker, assignment, practicePassRedeemed: false, supportProfile });
  if (excused.reviewNeeded || whole.reviewNeeded) return null;
  const practiceWeight = Number(whole.possibleWeight) - Number(excused.possibleWeight);
  if (!(practiceWeight > 0) || !(Number(whole.possibleWeight) > 0)) return null;
  return Math.round(((Number(excused.earnedWeight) + practiceWeight) / Number(whole.possibleWeight)) * 100);
};
