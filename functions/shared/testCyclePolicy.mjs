/*
 * THE TEST CYCLE POLICY, IN ONE PLACE BOTH SIDES CAN READ.
 *
 * A Test Cycle is ONE teacher-authored assessment package that a student meets
 * as ONE card:
 *
 *   Review -> Secure Test -> Corrections (if needed) -> Secure Retest
 *
 * Every rule that decides what a student may enter, and what a retest is
 * allowed to do to a recorded grade, is read from the normalized policy this
 * module produces. Cloud Functions deploy only functions/, so this lives here
 * and src/platform/assessment/testCycle.js re-exports it — one definition, no
 * second copy of a grading rule for a screen to disagree with.
 *
 * Pure by construction: no Firestore, no network, no clock of its own.
 */

export const TEST_CYCLE_MODE = 'testCycle';

/** District policy. A test is passed at 70. */
export const DEFAULT_PASSING_SCORE = 70;

/*
 * THE CAP, AND WHY IT IS THE POLICY AUTHORITY.
 *
 * The district rule is "the maximum recorded grade obtainable through
 * retesting is 70". A plain replace-if-higher retest would hand a student who
 * scored 52 and then 84 a recorded 84, which is not the policy the campus
 * operates. So the cap is a first-class field with a default, not an optional
 * decoration on top of a replace rule, and `recordedTestCycleGrade` applies it
 * before the comparison rather than after.
 */
export const DEFAULT_MAX_RECORDED_RETEST_GRADE = 70;

/** Roughly 70% weak-skill targeting, 30% anchor coverage. See testCycleRetest. */
export const DEFAULT_TARGETED_WEAK_SHARE = 0.7;
export const DEFAULT_ANCHOR_SHARE = 0.3;

export const CORRECTION_STRATEGIES = Object.freeze(['performanceTargeted', 'standardTargeted']);

/*
 * HOW A RETEST REPLACES THE ORIGINAL TEST GRADE. CONFIGURABLE, NEVER LOWERING.
 *
 *   replaceIfHigherCapped   (district default) the retest counts, up to the
 *                           cap, only when it beats the original Test.
 *                             recorded = max(test, min(retest, cap))
 *   averageIfHigherCapped   the original and the retest are averaged; the
 *                           average counts, up to the cap, only when it beats
 *                           the original Test.
 *                             recorded = max(test, min(round((test+retest)/2), cap))
 *
 * Both keep the guarantee every other part of the platform is built on — a
 * retest can raise a recorded grade and can never lower it — so Google
 * Classroom's single grade item, which refuses to be lowered, never has to
 * disagree with MathMaster. A "retest always replaces, even downward" rule is
 * deliberately not offered: it would contradict that guarantee, and a teacher
 * choosing it from a dropdown is not the place to find that out.
 */
export const GRADE_REPLACEMENT = Object.freeze({
  REPLACE_IF_HIGHER_CAPPED: 'replaceIfHigherCapped',
  AVERAGE_IF_HIGHER_CAPPED: 'averageIfHigherCapped',
});
export const GRADE_REPLACEMENT_RULES = Object.freeze(Object.values(GRADE_REPLACEMENT));

/*
 * WHERE A TEST CYCLE'S GRADE GOES (the pilot results report's start and end
 * checks: docs/plans/2026-12-11-pilot-results-report-design.md, decided by the
 * owner 2026-12-11). Absent, the grade goes where every test cycle's goes: the
 * gradebook, Google Classroom, the district gradebook, Grade Transfer. "none":
 * the result is still recorded (testCycleRecords, the student's own test card)
 * but reaches none of those. Set only through updateTestCyclePolicy, and only
 * while the district's `pilotReport` switch is on. The normalized policy
 * carries `gradebook` only when it is "none", so every other policy keeps the
 * shape it has always had.
 */
export const TEST_CYCLE_GRADEBOOK_NONE = 'none';
export const testCycleKeepsOutOfGradebook = (policy) => clean(policy?.gradebook) === TEST_CYCLE_GRADEBOOK_NONE;

/*
 * A CHECK, NOT A TEST (the same pilot checks, slice 4b). Two more options,
 * each carried by the normalized policy only when set, each set only through
 * updateTestCyclePolicy with the district's pilotReport switch on:
 *
 *   answersHold: "teacher"  the correct answers and worked solutions open only
 *                           when the teacher releases them, never by themselves
 *                           when the last student has sat the Test (the start
 *                           check's solutions would give away the end check's
 *                           question families).
 *   followUp: "none"        no Corrections and no Retest, for every student, as
 *                           if the teacher had waived Corrections and disabled
 *                           the Retest for each (effectiveTeacherControls).
 */
export const TEST_CYCLE_ANSWERS_HOLD_TEACHER = 'teacher';
export const TEST_CYCLE_FOLLOW_UP_NONE = 'none';
export const testCycleAnswersWaitForTeacher = (policy) => clean(policy?.answersHold) === TEST_CYCLE_ANSWERS_HOLD_TEACHER;
export const testCycleHasNoFollowUp = (policy) => clean(policy?.followUp) === TEST_CYCLE_FOLLOW_UP_NONE;

/*
 * THE SERVER'S, NOT THE BROWSER'S. Each of the three options is set, read and
 * acted on by the server alone: the browser never runs the stage machine on a
 * real student's record (testCycleRecords is server-only) and has no screen
 * that sets them. So the browser's build defines
 * globalThis.__BROWSER_LEAVES_OUT_PILOT_CHECK_OPTIONS__ as true (vite.config.js)
 * and folds every use of them away: its first load is byte for byte what it
 * was without them. In node nothing defines it, so the server and the tests
 * carry the options. One gap, for the day a screen sets them: the teacher's
 * preview (testCyclePreviewModel.js) shows Corrections and a Retest for a
 * check with followUp "none".
 */
const pilotCheckOptionsOf = (policy) => ({
  ...(testCycleKeepsOutOfGradebook(policy) ? { gradebook: TEST_CYCLE_GRADEBOOK_NONE } : {}),
  ...(testCycleAnswersWaitForTeacher(policy) ? { answersHold: TEST_CYCLE_ANSWERS_HOLD_TEACHER } : {}),
  ...(testCycleHasNoFollowUp(policy) ? { followUp: TEST_CYCLE_FOLLOW_UP_NONE } : {}),
});
export const DEFAULT_GRADE_REPLACEMENT = GRADE_REPLACEMENT.REPLACE_IF_HIGHER_CAPPED;
export const RETEST_STRATEGIES = Object.freeze(['performanceTargetedParallel', 'anchorOnly']);

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const clean = (value) => String(value ?? '').trim();

export const clampPercent = (value, fallback = 0) => {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return fallback;
  return Math.max(0, Math.min(100, numeric));
};

const clampShare = (value, fallback) => {
  const numeric = Number(value);
  if (!Number.isFinite(numeric)) return fallback;
  return Math.max(0, Math.min(1, numeric));
};

export const isTestCyclePolicy = (policy) => (
  isObject(policy) && clean(policy.mode) === TEST_CYCLE_MODE
);

/**
 * Explicit Test Cycle declarations understood by every platform surface.
 *
 * The assessment policy is the current contract.  The second form recognizes
 * V5 packages produced by the Test Cycle template before that policy was
 * added: gradingPurpose=test + rolePolicy + a Review role.  Deliberately do
 * not inspect titles or instructions; prose can describe a test but cannot
 * provision one.  This compatibility recognition is fail-closed: it routes
 * the package to Test Cycle validation/runtime, where a missing secure
 * manifest is rejected instead of quietly running Review as a lesson.
 */
export const declaresTestCycle = (assignment) => {
  if (!isObject(assignment)) return false;
  if (isTestCyclePolicy(assignment.assessmentPolicy)) return true;
  const v5 = isObject(assignment.assignment) ? assignment.assignment : assignment;
  const roles = Array.isArray(assignment.sections)
    ? assignment.sections.map((section) => clean(section?.role).toLowerCase())
    : [];
  return clean(v5.gradingPurpose).toLowerCase() === 'test'
    && clean(assignment.deliveryPolicy?.sectionGating) === 'rolePolicy'
    && roles.includes('review');
};

export const isTestCycleAssignment = (assignment) => (
  declaresTestCycle(assignment)
);

/**
 * The policy a teacher authored, with every gap filled by district default.
 *
 * Returns null for anything that is not a Test Cycle, so a caller can use the
 * return value itself as the "is this a Test Cycle?" answer and cannot
 * accidentally apply cycle rules to an ordinary assignment.
 *
 * The two shares are normalized so they sum to 1. A teacher who writes 0.8/0.3
 * means "mostly weak skills, some anchors", not "110% of a test", and the
 * retest planner needs a proportion it can divide a question count by.
 */
export const normalizeTestCyclePolicy = (policy) => {
  if (!isTestCyclePolicy(policy)) return null;
  const review = isObject(policy.review) ? policy.review : {};
  // `policy.test` is deliberately not read: nothing about the secure Test is
  // configurable. See the `test` block below.
  const corrections = isObject(policy.corrections) ? policy.corrections : {};
  const retest = isObject(policy.retest) ? policy.retest : {};

  const requestedWeak = clampShare(retest.targetedWeakShare, DEFAULT_TARGETED_WEAK_SHARE);
  const requestedAnchor = clampShare(retest.anchorShare, DEFAULT_ANCHOR_SHARE);
  const shareTotal = requestedWeak + requestedAnchor;
  const targetedWeakShare = shareTotal > 0 ? requestedWeak / shareTotal : DEFAULT_TARGETED_WEAK_SHARE;

  return Object.freeze({
    mode: TEST_CYCLE_MODE,
    passingScore: clampPercent(policy.passingScore, DEFAULT_PASSING_SCORE),
    // The browser's build leaves the check's options out (vite.config.js): see pilotCheckOptionsOf.
    ...(globalThis.__BROWSER_LEAVES_OUT_PILOT_CHECK_OPTIONS__ ? null : pilotCheckOptionsOf(policy)),
    ...(isObject(policy.externalAssessment) ? {
      externalAssessment: Object.freeze({ source: clean(policy.externalAssessment.source).slice(0, 80) || 'External assessment' }),
    } : {}),
    review: Object.freeze({
      // Review is instructional. Hints and rich tools are the point of it.
      required: review.required !== false,
      ...(review.minimumMastery !== undefined && review.minimumMastery !== null
        ? { minimumMastery: clampPercent(review.minimumMastery, 80) } : {}),
      hintsAllowed: true,
      secure: false,
    }),
    test: Object.freeze({
      // Not configurable. A Test Cycle test IS the secure runtime; a policy
      // that could turn this off would be a second, unmonitored testing path.
      secure: true,
      feedback: 'teacherRelease',
      attemptsPerItem: 1,
    }),
    corrections: Object.freeze({
      requiredForRetest: corrections.requiredForRetest !== false,
      strategy: CORRECTION_STRATEGIES.includes(clean(corrections.strategy))
        ? clean(corrections.strategy)
        : 'performanceTargeted',
      // Corrections teach. They are deliberately NOT secure, and they never
      // touch the recorded grade — see testCycleGrade.
      secure: false,
      hintsAllowed: true,
      gradeImpact: 'none',
    }),
    retest: Object.freeze({
      secure: true,
      feedback: 'teacherRelease',
      attemptsPerItem: 1,
      strategy: RETEST_STRATEGIES.includes(clean(retest.strategy))
        ? clean(retest.strategy)
        : 'performanceTargetedParallel',
      maxRecordedGrade: clampPercent(retest.maxRecordedGrade, DEFAULT_MAX_RECORDED_RETEST_GRADE),
      gradeReplacement: GRADE_REPLACEMENT_RULES.includes(clean(retest.gradeReplacement))
        ? clean(retest.gradeReplacement)
        : DEFAULT_GRADE_REPLACEMENT,
      targetedWeakShare,
      anchorShare: 1 - targetedWeakShare,
      // A retest is shorter than or equal to the Test unless the teacher says
      // otherwise in as many words. Both fields are explicit so "the retest is
      // longer than the test" can never be something the planner decided.
      questionCount: Number.isFinite(Number(retest.questionCount)) && Number(retest.questionCount) > 0
        ? Math.max(1, Math.min(60, Math.round(Number(retest.questionCount))))
        : null,
      allowLongerThanTest: retest.allowLongerThanTest === true,
    }),
  });
};

/** The default policy, used when a Test Cycle names a mode and nothing else. */
export const defaultTestCyclePolicy = () => normalizeTestCyclePolicy({ mode: TEST_CYCLE_MODE });

/*
 * TEACHER OVERRIDES ARE PER STUDENT, AND ARE READ, NEVER INFERRED.
 *
 * "Corrections waived" and "retest disabled" change what a student is allowed
 * to do. Guessing either from a date or an empty plan would put a decision in
 * a teacher's mouth, so each is an explicit stored flag whose absence means
 * "the teacher has not said that".
 */
export const normalizeTeacherControls = (controls) => {
  const source = isObject(controls) ? controls : {};
  return Object.freeze({
    reviewWaived: source.reviewWaived === true,
    requireCorrections: source.requireCorrections !== false,
    correctionsWaived: source.correctionsWaived === true,
    retestUnlocked: source.retestUnlocked === true,
    retestDisabled: source.retestDisabled === true,
    // A passing student never sees a retest unless a teacher says so out loud.
    retestAllowedAfterPass: source.retestAllowedAfterPass === true,
  });
};

/** A student's controls as the stage machine reads them: with followUp "none", Corrections waived and the Retest closed for everyone. */
export const effectiveTeacherControls = (controls, policy) => {
  const normalized = normalizeTeacherControls(controls);
  if (!testCycleHasNoFollowUp(policy)) return normalized;
  return Object.freeze({ ...normalized, correctionsWaived: true, retestDisabled: true, retestUnlocked: false, retestAllowedAfterPass: false });
};

export const TEACHER_CONTROL_ACTIONS = Object.freeze([
  'waiveReview',
  'requireReview',
  'requireCorrections',
  'waiveCorrections',
  'unlockRetest',
  'disableRetest',
  'resetSecureSession',
]);

/** Apply one named teacher action to stored controls. Unknown actions throw. */
export const applyTeacherControlAction = (controls, action) => {
  const current = normalizeTeacherControls(controls);
  const name = clean(action);
  if (!TEACHER_CONTROL_ACTIONS.includes(name)) {
    throw new Error(`Unsupported Test Cycle teacher action: ${action}`);
  }
  if (name === 'waiveReview') {
    return normalizeTeacherControls({ ...current, reviewWaived: true });
  }
  if (name === 'requireReview') {
    return normalizeTeacherControls({ ...current, reviewWaived: false });
  }
  if (name === 'requireCorrections') {
    return normalizeTeacherControls({ ...current, requireCorrections: true, correctionsWaived: false });
  }
  if (name === 'waiveCorrections') {
    return normalizeTeacherControls({ ...current, correctionsWaived: true });
  }
  if (name === 'unlockRetest') {
    // Unlocking is an override of the corrections gate AND of a prior disable.
    return normalizeTeacherControls({ ...current, retestUnlocked: true, retestDisabled: false });
  }
  if (name === 'disableRetest') {
    return normalizeTeacherControls({ ...current, retestDisabled: true, retestUnlocked: false });
  }
  // resetSecureSession clears no control: it re-issues a session, and the
  // stage machine decides what the student may enter afterwards.
  return current;
};
