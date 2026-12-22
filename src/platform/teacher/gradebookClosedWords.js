/*
 * WHAT THE GRADEBOOK SAYS ONCE THE FINAL DEADLINE HAS PASSED.
 *
 * While a lesson is open, an unanswered question is "missing evidence, not
 * wrong evidence" (gradeEvidence.js explainGrade) and a student part way
 * through is "in progress". After the final deadline neither is true: nothing
 * more can be answered, and the grade beside those words counts every blank
 * as zero. These are the words for that moment; no grade is computed here.
 *
 * Each student by their OWN final deadline (sectionDeadline.mjs
 * assignmentFinalCloseAt): an attendance extension or extra time keeps them
 * in progress after the class's date. Never a Test Cycle, whose grade is its
 * released Test, not the questions counted here.
 */
import { SCHOOL_TIME_ZONE, assignmentFinalCloseAt } from '../../../functions/shared/sectionDeadline.mjs';
import { isTestCycleAssignment } from '../assessment/testCycle.js';
import { explainGrade } from './gradeEvidence.js';

export const closedForStudent = ({ assignment = null, student = null, nowValue = Date.now() } = {}) => {
  const closesAtMs = assignmentFinalCloseAt(assignment, SCHOOL_TIME_ZONE, student?.id || null, student?.profile || null);
  return closesAtMs !== null && Number(nowValue) > closesAtMs;
};

/** The sentence under a student's grade: explainGrade's, except once closed. */
export const gradeSentence = (split, closed = false) => {
  if (!closed || !split || split.shape !== 'incomplete' || split.score === null) return explainGrade(split);
  const one = split.unanswered === 1;
  return `Closed. ${split.attempted} of ${split.total} answered, ${split.creditOnAttempted}% correct on those. The ${split.unanswered} unanswered question${one ? '' : 's'} ${one ? 'counts' : 'count'} as 0.`;
};

/**
 * True when no student's work on this lesson is still open: the class summary
 * may then say "Not finished" for "In progress".
 */
export const closedForEveryone = ({ assignment = null, progress = null, nowValue = Date.now() } = {}) => {
  if (isTestCycleAssignment(assignment)) return false;
  const unfinished = [...(progress?.inProgress || []), ...(progress?.notStarted || [])];
  return unfinished.length > 0 && unfinished.every(({ student }) => closedForStudent({ assignment, student, nowValue }));
};
