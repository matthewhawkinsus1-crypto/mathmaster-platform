/*
 * WHAT THE PATH SIMULATOR'S QUESTION BENCH MAY OPEN.
 *
 * The bench, and the engines behind it, read an assignment's flat `questions`
 * list. A lesson keeps its questions in its sections, so each is handed over with
 * them read into one (getStoredAssignmentQuestions), in the order its grades are
 * stored: a question's place in the list is its place there.
 *
 * A secure Test is never opened here: not a Test Cycle, not an assignment marked
 * secure (as the server's retest rule reads it), not a Test section's question in
 * another assignment, and not a question marked secure itself. "View as
 * Student" is where a teacher sees a Test Cycle.
 */
import { questionIsIncluded } from '../../assignmentLifecycle.js';
import { isTestCycleAssignment } from '../assessment/testCycle.js';
import { getStoredAssignmentQuestions } from '../contract/storedAssignmentV5.js';

const TEST_ROLES = new Set(['test', 'retest', 'corrections']);
const isTestRole = (role) => TEST_ROLES.has(String(role ?? '').trim().toLowerCase());

// The same answer as functions/shared/recoveryContentPlan.mjs assignmentHasOwnRetest, held equal by
// tests/platform/questionBenchAssignments.test.mjs: importing it here adds to every Home's first load.
const isSecureAssignment = (assignment) => assignment.secure === true
  || String(assignment.secureMode || assignment.assessmentMode || '').trim().toLowerCase() === 'secure'
  || isTestCycleAssignment(assignment);

/** The places, in the list, of the questions the bench offers. */
export const benchQuestionIndices = (assignment) => {
  // The section each place in the list came from: a question may name another role for itself.
  const sectionRoles = Number(assignment?.schemaVersion) === 5
    ? (assignment.sections || []).flatMap((section) => (section?.questions || []).map(() => section.role))
    : [];
  return (assignment?.questions || []).flatMap((question, index) => (
    questionIsIncluded(question) && question?.secure !== true && !isTestRole(question?.activityRole) && !isTestRole(sectionRoles[index]) ? [index] : []
  ));
};

/** The assignments the bench lists, each with its questions in one list. */
export const benchAssignments = (assignments) => (Array.isArray(assignments) ? assignments : [])
  .filter((assignment) => assignment && !isSecureAssignment(assignment))
  .map((assignment) => (Number(assignment.schemaVersion) === 5
    ? { ...assignment, questions: getStoredAssignmentQuestions(assignment) }
    : assignment))
  .filter((assignment) => benchQuestionIndices(assignment).length);
