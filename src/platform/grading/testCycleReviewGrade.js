import { isTestCycleAssignment, normalizeTestCyclePolicy } from '../assessment/testCycle.js';
import { getStoredAssignmentQuestions } from '../contract/storedAssignmentV5.js';
import { projectCurrentAssignmentContent } from '../assignments/currentContentProjection.js';
import { supportProfileOf } from './canonicalGradeProjection.js';
import { hasConfirmedIntegrityVerdict } from '../../../functions/shared/integrityOverridePrivacy.mjs';
import { resolveStudentWorkload } from '../../../functions/shared/reducedWorkload.mjs';
import { testCycleReviewIndices, testCycleReviewPercent } from '../../../functions/shared/testCycleReviewScore.mjs';

// Its own module, read only by the TEAMS sync's builder (gradeTransferProjection.js
// projectReview): canonicalGradeProjection.js is on the student's first load.

/*
 * THE STUDENT'S OWN REQUIRED ITEMS, by the rule every grade uses
 * (gradeEvidence.js requiredIndicesFor, with no Practice Pass): what a
 * reduced-item accommodation omits leaves the denominator, nothing is added
 * as a zero. That rule never reshapes a Test Cycle today
 * (reducedWorkload.mjs), so every Review question counts; should it ever,
 * the Review follows it here.
 */
const requiredOmissions = ({ assignment, tracker, supportProfile }) => {
  if (!supportProfile) return { omitted: null, reviewNeeded: false };
  const base = projectCurrentAssignmentContent(assignment).entries.map((entry) => entry.storageIndex);
  const workload = resolveStudentWorkload({ assignment, profile: supportProfile, baseIndices: base, tracker, practiceWaived: [] });
  return { omitted: workload.omitted.length ? new Set(workload.omitted) : null, reviewNeeded: workload.reviewNeeded === true };
};

/*
 * A UNIT TEST'S REVIEW AS ITS OWN TEAMS ASSIGNMENT (owner 2026-12-07).
 *
 * Its own Daily assignment beside the Test, which stays exactly as it was
 * (gradeTransferProjection.js projectReview). Only a Review the student must
 * do to unlock the Test gets one: a Test Cycle whose policy does not make the
 * Review required has nothing anybody is expected to finish.
 */
export const TEST_CYCLE_REVIEW_SECTION = 'review';

/** The Review question indices of a Test Cycle that has a required Review, or []. */
export const testCycleReviewTargetIndices = (assignment) => {
  if (!isTestCycleAssignment(assignment)) return [];
  const policy = normalizeTestCyclePolicy(assignment?.assessmentPolicy);
  if (policy && policy.review.required === false) return [];
  return testCycleReviewIndices(getStoredAssignmentQuestions(assignment));
};

/*
 * IS THIS STUDENT'S REVIEW WAIVED? The teacher's "Waive review" is stored on
 * the student's server-only Test Cycle record; the grade projection the
 * teacher's screens and the scheduled publish read carries it as
 * `reviewWaived` (testCycleFunctions.js testCycleGradeProjection). A waiver
 * given before that field existed shows in the record only, so one more
 * sign is read: the student is past the Review gate (their Test has started,
 * been submitted or released) while the server never marked their Review
 * complete. The server lets nobody past the gate any other way.
 */
export const testCycleReviewWaivedFor = ({ student = null, assignment = null } = {}) => {
  const view = student?.testCycleGrades?.[assignment?.id];
  if (!view || typeof view !== 'object') return false;
  if (view.reviewWaived === true) return true;
  const past = ['inProgress', 'submitted', 'released'].includes(String(view.testState || ''))
    || ['inProgress', 'submitted', 'released'].includes(String(view.retestState || ''));
  return past && view.reviewComplete !== true;
};

/**
 * One student's Review grade for TEAMS: the review-gate percent
 * (functions/shared/testCycleReviewScore.mjs) of their own required Review
 * questions, unrounded, or null.
 *
 *   waived                     null (Grade Transfer excuses them)
 *   integrity zero confirmed   0 (on the Review, or on the whole assignment)
 *   no work at all saved       null, exactly as a lesson section with none
 *   reduced items              the omitted questions leave the denominator
 *   none required (reduced)    null (excused, like a lesson section)
 *
 * Read from the student's own saved answers, as the gate reads them; a
 * teacher's grade typed on the Test (the assignment-level override) is the
 * Test's grade and never this one.
 */
export const canonicalTestCycleReviewGrade = ({ student = null, assignment = null } = {}) => {
  const all = testCycleReviewTargetIndices(assignment);
  if (!all.length) return null;
  if (testCycleReviewWaivedFor({ student, assignment })) return null;
  if (hasConfirmedIntegrityVerdict(student, assignment.id, TEST_CYCLE_REVIEW_SECTION)) return 0;
  const tracker = student?.gradesByAssignment?.[assignment.id] || null;
  if (!tracker) return null;
  const { omitted, reviewNeeded } = requiredOmissions({ tracker, assignment, supportProfile: supportProfileOf(student) });
  if (reviewNeeded) return null;
  const indices = omitted ? all.filter((index) => !omitted.has(index)) : all;
  if (!indices.length) return null;
  const policy = normalizeTestCyclePolicy(assignment.assessmentPolicy);
  return testCycleReviewPercent({
    questions: getStoredAssignmentQuestions(assignment), tracker, indices,
    masteryGated: policy?.review?.minimumMastery !== undefined && policy?.review?.minimumMastery !== null,
  });
};

/** Why this student has no Review grade by design: 'Review waived', the reduced-item reason, or ''. */
export const testCycleReviewExcusal = ({ student = null, assignment = null } = {}) => {
  const all = testCycleReviewTargetIndices(assignment);
  if (!all.length) return '';
  if (testCycleReviewWaivedFor({ student, assignment })) return 'Review waived';
  if (hasConfirmedIntegrityVerdict(student, assignment.id, TEST_CYCLE_REVIEW_SECTION)) return '';
  if (!supportProfileOf(student)) return '';
  const tracker = student?.gradesByAssignment?.[assignment.id] || null;
  const { omitted } = requiredOmissions({ tracker, assignment, supportProfile: supportProfileOf(student) });
  return omitted && all.every((index) => omitted.has(index)) ? 'Not required (fewer items, same rigor)' : '';
};
