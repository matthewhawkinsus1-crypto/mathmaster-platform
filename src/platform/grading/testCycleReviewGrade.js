import { isTestCycleAssignment, normalizeTestCyclePolicy } from '../assessment/testCycle.js';
import { getStoredAssignmentQuestions } from '../contract/storedAssignmentV5.js';
import { projectCurrentAssignmentContent } from '../assignments/currentContentProjection.js';
import { projectedAssignmentTrackerFor, supportProfileOf } from './canonicalGradeProjection.js';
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
 * `reviewWaived` (testCycleFunctions.js testCycleGradeProjection). Only that
 * flag counts: a Test under way with the Review not marked complete is no
 * proof of a waiver (a teacher's force-submit of a never-started session,
 * an older session whose completion was never stored; review of #739).
 *
 * A waiver given before the flag existed is on the record alone. The server
 * reads the record itself wherever TEAMS targets are stored, for Send now
 * and the scheduled publish alike (teamsSyncServer.mjs
 * applyTeamsReviewWaivers, gradingFunctions.js writeTeamsSyncTargets), so a
 * waived student's Review is excused in TEAMS whether or not this flag is
 * there yet. Nothing waits on a teacher pressing anything again.
 */
export const testCycleReviewWaivedFor = ({ student = null, assignment = null } = {}) => (
  student?.testCycleGrades?.[assignment?.id]?.reviewWaived === true
);

/*
 * THE TEACHER'S OWN REGRADES COUNT (review of #739). The Review is read
 * through the tracker every grade reads (canonicalGradeProjection.js
 * projectedAssignmentTrackerFor): a per-question override the teacher typed
 * on a Review question replaces the student's credit there. The override
 * writes the gradebook's credit (`bestPartialCredit`) and never the exact
 * credit a mastery bar reads (`bestRawPartialCredit`), so on a question it
 * applies to, the teacher's score stands in for both. A question with no
 * override reads exactly as before.
 *
 * The Review gate (functions/lib/testCycle.js reviewProgress, the 80% that
 * unlocks the Test) reads the student's raw saved work and no override; it
 * is not changed here.
 */
const reviewTrackerFor = ({ student, assignment }) => {
  if (!student?.gradesByAssignment?.[assignment.id]) return null;
  const projected = projectedAssignmentTrackerFor({ student, assignment }) || {};
  return Object.fromEntries(Object.entries(projected).map(([index, record]) => [
    index,
    record?.teacherGradeOverrideDisplay ? { ...record, bestRawPartialCredit: record.bestPartialCredit } : record,
  ]));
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
 * Read from the student's saved answers with the teacher's per-question
 * regrades applied (reviewTrackerFor); a teacher's grade typed on the Test
 * (the assignment-level override) is the Test's grade and never this one.
 * An integrity verdict on the Test section alone never touches it.
 */
export const canonicalTestCycleReviewGrade = ({ student = null, assignment = null } = {}) => {
  const all = testCycleReviewTargetIndices(assignment);
  if (!all.length) return null;
  if (testCycleReviewWaivedFor({ student, assignment })) return null;
  if (hasConfirmedIntegrityVerdict(student, assignment.id, TEST_CYCLE_REVIEW_SECTION)) return 0;
  const tracker = reviewTrackerFor({ student, assignment });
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
