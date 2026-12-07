import { buildTestCycleGradeState, isTestCycleAssignment, normalizeTestCyclePolicy } from '../assessment/testCycle.js';
import { requiredQuestionIndices, splitGrade, splitGradesBySection } from '../teacher/gradeEvidence.js';
import { getStoredAssignmentQuestions } from '../contract/storedAssignmentV5.js';
import { hasConfirmedIntegrityVerdict } from '../../../functions/shared/integrityOverridePrivacy.mjs';
import { testCycleReviewIndices, testCycleReviewPercent } from '../../../functions/shared/testCycleReviewScore.mjs';
import { projectSectionRecoveryForAssignment } from './sectionRecoveryGrades.js';
import { heldSectionRecoveries } from '../../../functions/shared/sectionRecoveryProjection.mjs';

export const ASSIGNMENT_GRADE_OVERRIDE_KEY = '__assignment';

export const assignmentGradeOverrideFor = (student, assignmentId) => {
  const override = student?.teacherGradeOverridesByAssignment?.[assignmentId]?.[ASSIGNMENT_GRADE_OVERRIDE_KEY] || null;
  if (override?.active !== true || !Number.isFinite(Number(override.score))) return null;
  return {
    ...override,
    score: Math.max(0, Math.min(100, Number(override.score))),
  };
};

const overrideApplies = (record, override) => {
  if (!record || override?.active !== true || !Number.isFinite(Number(override.score))) return false;
  // A confirmed section consequence is a server authority, not an attempt-bound
  // correction. Later student attempts must not silently erase it.
  if (override.persistent === true && override.source === 'teacher-section-zero') return true;
  if (Number(override.totalAttempts) !== Number(record.totalAttempts ?? record.attemptCount ?? 0)) return false;
  if (Number(override.variantIndex) !== Number(record.variantIndex ?? 0)) return false;
  if (String(override.submissionId || '')) return String(override.submissionId) === String(record.lastSubmissionId || '');
  return Boolean(String(override.lastAttemptAt || ''))
    && String(override.lastAttemptAt) === String(record.lastAttemptAt || record.academicOccurredAt || '');
};

/** The one browser projection used before any canonical tracker is displayed or exported. */
export const projectTeacherOverridesForDisplay = (gradesByAssignment = {}, overridesByAssignment = {}) => (
  Object.fromEntries(Object.entries(gradesByAssignment || {}).map(([assignmentId, assignmentTracker]) => {
    const overrides = overridesByAssignment?.[assignmentId] || {};
    const nextTracker = { ...(assignmentTracker || {}) };
    Object.entries(nextTracker).forEach(([questionIndex, record]) => {
      const override = overrides?.[questionIndex];
      if (!overrideApplies(record, override)) return;
      const score = Math.max(0, Math.min(100, Number(override.score)));
      nextTracker[questionIndex] = {
        ...record,
        // What the student's own record said. A reduced-item projection pins
        // only work the student actually answered (functions/shared/
        // reducedWorkload.mjs answeredOf), never a display-only status.
        trackerStatusBeforeOverride: record.status ?? null,
        status: score >= 100 ? 'correct' : (record.status === 'correct' || record.status === 'expired' ? 'expired' : 'attempted'),
        partialCredit: score,
        bestPartialCredit: score,
        teacherGradeOverrideDisplay: override,
      };
    });
    return [assignmentId, nextTracker];
  }))
);

/*
 * THE STUDENT'S OWN REQUIRED ITEMS.
 *
 * Every grade below is over the questions this student is responsible for:
 * current content, minus a Practice Pass waiver, minus what their
 * reduced-item-count accommodation omits (functions/shared/reducedWorkload.mjs,
 * through gradeEvidence.js `supportProfile`). The profile is the student's own
 * `profile` — teacher roster records carry it normalized
 * (normalizeStudentProfile passes `supportPlan` through). A student without
 * that support resolves to "nothing omitted", so their grade is unchanged.
 */
export const supportProfileOf = (student) => student?.profile || null;

/**
 * ONE STUDENT, ONE ASSIGNMENT: THE TRACKER EVERY GRADE IS COMPUTED FROM.
 *
 * Teacher per-question overrides first (they correct the original evidence),
 * then a Live Challenge Warm-Up result (it is the Warm-Up grade), then any
 * completed Practice-based Recovery (it rescores its Warm-Up/DOL section from
 * that corrected original). The assignment-level override is
 * applied by the caller, after, because it replaces the whole grade. Every
 * surface that shows a student's assignment grade reads through this, so none
 * of them can show a Recovery that another surface ignores.
 */
export const projectedAssignmentTrackerFor = ({ student = null, assignment = null } = {}) => {
  // Only this assignment's tracker is projected: each assignment's overrides
  // apply to its own tracker alone, so the result is the same as projecting
  // every assignment and keeping this one, without the cost of the others
  // (Grade Transfer and the Action Center ask once per student, assignment
  // and section).
  const id = assignment?.id;
  const trackers = student?.gradesByAssignment || {};
  const projected = projectTeacherOverridesForDisplay(
    Object.hasOwn(trackers, String(id)) ? { [id]: trackers[id] } : {},
    student?.teacherGradeOverridesByAssignment || {},
  );
  return projectSectionRecoveryForAssignment({
    tracker: projected?.[assignment?.id] || null,
    assignment,
    recoveryByAssignment: student?.sectionRecoveryByAssignment || null,
    challengeByAssignment: student?.warmupChallengeByAssignment || null,
    supportProfile: supportProfileOf(student),
  }).tracker;
};

/*
 * IS THIS GRADE WAITING ON A HELD RECOVERY?
 *
 * A held Recovery (functions/shared/sectionRecoveryEvidence.mjs) is a
 * submitted Recovery MathMaster could not grade well enough to score. The
 * grade every surface shows meanwhile is the ORIGINAL — the Recovery replaced
 * nothing — but it is not settled: the teacher may finalize the Recovery,
 * replace a question, or keep the original. So nothing that exports or
 * finalizes a grade (Grade Transfer, the Grade Center's period average) may
 * treat it as final. Null when nothing is held, when the section is one a
 * Recovery never touches, or when an assignment-level teacher override has
 * already decided the whole grade; otherwise { sections }.
 *
 *   sectionKey ''               the whole assignment: any held section
 *   sectionKey 'warmup' | 'dol' that section
 */
export const recoveryHoldFor = ({ student = null, assignment = null, sectionKey = '' } = {}) => {
  if (!assignment?.id || isTestCycleAssignment(assignment)) return null;
  const held = Object.keys(heldSectionRecoveries(student?.sectionRecoveryByAssignment?.[assignment.id]));
  if (!held.length) return null;
  if (assignmentGradeOverrideFor(student, assignment.id)) return null;
  const key = String(sectionKey || '').trim().toLowerCase();
  if (!key || key === 'whole') return { sections: held };
  return held.includes(key) ? { sections: [key] } : null;
};

/**
 * Canonical grade presentation shared by the teacher gradebook and TEAMS.
 * Test Cycles read their released secure scores from testCycleGrades; ordinary
 * assignments use the same teacher-override and Practice Pass projection as
 * the Grade Center. Missing evidence stays null unless a server-authoritative
 * assignment-level teacher override explicitly supplies the canonical grade.
 */
export const canonicalPresentedAssignmentGrade = ({ student, assignment, practicePassRedeemed = false }) => {
  const assignmentOverride = assignmentGradeOverrideFor(student, assignment?.id);
  if (assignmentOverride) return assignmentOverride.score;

  if (isTestCycleAssignment(assignment)) {
    const cycle = student?.testCycleGrades?.[assignment?.id] || {};
    return buildTestCycleGradeState({
      originalTestGrade: cycle.originalTestGrade ?? null,
      rawRetestGrade: cycle.rawRetestGrade ?? null,
      policy: assignment?.assessmentPolicy || null,
    }).recordedGrade;
  }

  // Overrides, then any completed Practice-based Recovery.
  const tracker = projectedAssignmentTrackerFor({ student, assignment });
  if (!tracker) return null;
  return splitGrade({ tracker, assignment, practicePassRedeemed, supportProfile: supportProfileOf(student) }).score ?? null;
};

/**
 * One student's projected tracker and its split into lesson sections. With a
 * `memo` (a Map one caller owns for one pass over fixed records, e.g.
 * gradeTransferProjection.js projectGradeTransferUnits), each student and
 * assignment is split once, not once per section: keyed by the exact record
 * objects, so a different or changed record is never served a stale split.
 */
const sectionSplitFor = ({ student, assignment, practicePassRedeemed = false, memo = null }) => {
  const compute = () => {
    const tracker = projectedAssignmentTrackerFor({ student, assignment });
    return {
      tracker,
      sections: splitGradesBySection({ tracker, assignment, practicePassRedeemed, supportProfile: supportProfileOf(student) }),
    };
  };
  if (!(memo instanceof Map) || !student || typeof student !== 'object' || !assignment || typeof assignment !== 'object') return compute();
  if (!memo.has(student)) memo.set(student, new Map());
  const byAssignment = memo.get(student);
  if (!byAssignment.has(assignment)) byAssignment.set(assignment, new Map());
  const byPass = byAssignment.get(assignment);
  const passKey = practicePassRedeemed === true;
  if (!byPass.has(passKey)) byPass.set(passKey, compute());
  return byPass.get(passKey);
};

/**
 * Canonical lesson-section grade used by Grade Transfer.
 *
 * The section calculation is the exact same split used by the Grade Center.
 * Assignment-wide teacher consequences still remain authoritative across every
 * real section. A Practice Pass remains an excusal, not invented evidence, so
 * its Practice row is omitted from TEAMS rather than converted into a score.
 */
export const canonicalPresentedSectionGrade = ({
  student,
  assignment,
  sectionKey,
  practicePassRedeemed = false,
  memo = null,
}) => {
  if (isTestCycleAssignment(assignment)) return null;

  const { tracker, sections } = sectionSplitFor({ student, assignment, practicePassRedeemed, memo });
  const section = sections?.[sectionKey];

  if (!section || section.total <= 0) return null;

  const assignmentOverride = assignmentGradeOverrideFor(student, assignment?.id);
  if (assignmentOverride) return assignmentOverride.score;
  // An authored section with no tracker is missing evidence, not a numeric zero.
  // Preserve the assignment-level export contract: only an explicit teacher
  // assignment override may create a canonical score without student evidence.
  if (!tracker) return null;
  if (section.excused === true) return null;
  return section.score ?? null;
};

/**
 * True when this lesson section has content but NONE of it is this student's
 * required work because of their reduced-item-count accommodation. The plan
 * keeps at least one item in every coverage cell, so a section the class was
 * given cannot normally become empty for a student; should it ever, Grade
 * Transfer treats the student as excused for that section (no numeric row),
 * like a Practice Pass — never as a grade problem to fix.
 */
export const sectionNotRequiredForStudent = ({ student, assignment, sectionKey, practicePassRedeemed = false, memo = null }) => {
  if (!supportProfileOf(student) || !sectionKey || isTestCycleAssignment(assignment)) return false;
  const section = sectionSplitFor({ student, assignment, practicePassRedeemed, memo }).sections?.[sectionKey];
  return Boolean(section && section.excused !== true && section.total === 0 && Number(section.reducedFrom) > 0);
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
  const { omitted, reviewNeeded } = requiredQuestionIndices({ tracker, assignment, supportProfile: supportProfileOf(student) });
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
  const { omitted } = requiredQuestionIndices({ tracker, assignment, supportProfile: supportProfileOf(student) });
  return omitted && all.every((index) => omitted.has(index)) ? 'Not required (fewer items, same rigor)' : '';
};
