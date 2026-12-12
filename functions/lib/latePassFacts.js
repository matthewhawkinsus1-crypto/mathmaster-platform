"use strict";

/**
 * THE FACTS A LATE PASS DECISION NEEDS FROM THE FUNCTIONS RUNTIME.
 *
 * Shared by the Late Pass callables (rewardsFunctions.js: checkLatePassUse,
 * useLatePass) and the TEAMS card's "Use a Late Pass" step
 * (gradingFunctions.js getMyTeamsGrades, functions/lib/latePassSteps.js), so
 * the step is offered exactly where the confirm step would say yes: both read
 * the assignment the same way and decide through
 * functions/shared/latePassStore.mjs decideLatePassUse.
 *
 * The helpers come in as arguments (they live in functionsCommon.js and
 * lib/assignmentRuntime.js): this file loads no domain module.
 */

const { sharedSettingsBound } = require("./sharedSettings");

let modulesPromise = null;
function latePassModules() {
  if (!modulesPromise) {
    // The store reads the shared settings through the shared module directly: bound to the server first (settings move, step 3).
    modulesPromise = sharedSettingsBound().then(() => Promise.all([
      import("../shared/latePassStore.mjs"),
      import("../shared/sectionDeadline.mjs"),
      import("../shared/integrityReviewHolds.mjs"),
    ])).then(([store, deadlines, holds]) => ({ store, deadlines, holds }));
  }
  return modulesPromise;
}

/**
 * `assess({ assignment, classId })`: what the assignment itself says.
 *   helpers: { studentMatchesAssignmentAudience, secureAssignmentMode,
 *              runtimeIncludedQuestionIndicesForSection, runtimeQuestionsFromAssignment }
 */
async function createLatePassAssessor(helpers) {
  const { store, deadlines } = await latePassModules();
  return ({ assignment, classId }) => ({
    assignedToClass: helpers.studentMatchesAssignmentAudience({ assignment, classId }),
    // A test of any kind is never reopened (review finding N1): a secure exam,
    // a Test Cycle in either shape (declaresTestCycle), or a quiz, test,
    // retest or corrections section or question.
    isAssessment: store.latePassIsAssessment(assignment, { secureMode: Boolean(helpers.secureAssignmentMode(assignment)) }),
    // The Practice Pass's own reading (rewardsFunctions.js practicePassStoreInput),
    // for "With your passes" (functions/shared/myTeamsPassFacts.mjs).
    isTestCycleAssignment: Boolean(helpers.secureAssignmentMode(assignment) || assignment.secure === true),
    indicesByRole: Object.fromEntries(["warmup", "classwork", "practice", "dol"]
      .map((role) => [role, helpers.runtimeIncludedQuestionIndicesForSection(assignment, role)])),
    // The questions the indices point into: what finishes each one (attempt
    // limit, a new variant) is read from them (review finding S5).
    questions: helpers.runtimeQuestionsFromAssignment(assignment),
    manuallyClosedRoles: ["classwork", "practice"]
      .filter((role) => deadlines.manualSectionCloseAt({ assignment, activityRole: role, classId }) !== null),
  });
}

/** The class's open integrity reviews, as `[{ studentId, assignmentId }]`. One read of the class's review events. */
async function readOpenIntegrityReviews(db, classId) {
  const { holds } = await latePassModules();
  const { readClassIntegrityReviewEvents } = require("./teamsSyncReviewHolds");
  return holds.openIntegrityReviews(await readClassIntegrityReviewEvents(db, classId, holds.INTEGRITY_REVIEW_EVENT_KINDS))
    .map((review) => ({ studentId: review.studentId, assignmentId: review.assignmentId }));
}

/** `readOpenReview({ classId, studentId, assignmentId })` for spendLatePass. */
function createOpenReviewReader(db) {
  return async ({ classId, studentId, assignmentId }) => (await readOpenIntegrityReviews(db, classId))
    .some((review) => review.studentId === studentId && review.assignmentId === assignmentId);
}

module.exports = { createLatePassAssessor, createOpenReviewReader, latePassModules, readOpenIntegrityReviews };
