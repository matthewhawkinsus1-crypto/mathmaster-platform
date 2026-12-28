/*
 * A CLASS'S RULES, PUT WHERE THE CODE ALREADY LOOKS FOR THEM
 * (docs/plans/teacher-settings-design.md, step 3; the owner's yes: Q599, Q600).
 *
 * A lesson file could always turn Recovery off, change the most it can earn,
 * and give unlimited tries: every reader takes these from the lesson's own
 * `gradingPolicy`. So a class's rules (lessonRules.mjs, on the lesson since it
 * was given) are laid UNDER that policy on the copy in memory, and the readers
 * stay as they are. Nothing here is stored.
 *
 *   THE LESSON COMES FIRST   what its file says itself is kept
 *   RECOVERY OFF             still leaves the make-up after an excused absence,
 *                            worth up to 100: no choice lowers that
 *   UNLIMITED TRIES          Classwork and Practice only: never a Warm-Up, an
 *                            exit ticket, a quiz or a Test
 *   A LESSON WITH A TEST     has no class's rules
 *
 * The student's screen reads the copy the server wrote (withClassRulesOf); the
 * server asks lessonRulesFor first (withClassRules, classRulesOnLesson.mjs).
 * Pure, small, and with no import, so a build with the switch off has none of it: the student's first load has it when the switch is on.
 */
/** What `gradingPolicy.attemptPolicy` says when the class, not the lesson's file, gives unlimited tries (activityPolicies.mjs). */
export const CLASS_UNLIMITED_TRIES = 'classworkPracticeUnlimited';

/**
 * The lesson with `rules` under its own policy; the same object when there is
 * nothing to change. `excused`: this student may have an excused absence, which
 * only the server can say. Their screen then keeps showing Recovery, and the
 * server decides.
 */
export const withRulesLaidUnder = (assignment, rules, { excused = false } = {}) => {
  if (!rules || assignment.assessmentPolicy) return assignment;
  const { gradingPolicy, recoveryPolicy } = assignment;
  const authored = gradingPolicy?.recovery || recoveryPolicy || {}; // as recoveryPolicy.mjs reads it
  const recovery = {
    ...authored,
    warmup: { maxRecordedScore: rules.recoveryWarmupMost ?? 85, ...authored.warmup },
    dol: { maxRecordedScore: rules.recoveryExitTicketMost ?? 90, ...authored.dol },
    ...(rules.recoveryOffered === false && authored.enabled === undefined && !excused ? { enabled: false, excusedOnly: true } : null),
  };
  return {
    ...assignment,
    gradingPolicy: {
      ...assignment.gradingPolicy,
      recovery,
      // "rolePolicy" is what every lesson file is written with, so it is not a choice of the lesson's own.
      ...(rules.classworkPracticeTries === 'unlimited' && assignment.gradingPolicy?.attemptPolicy !== 'unlimited' ? { attemptPolicy: CLASS_UNLIMITED_TRIES } : null),
    },
  };
};

/** One lesson as `classId` was given it. A lesson with a Test has no class's rules. */
export const lessonWithClassRules = (assignment, classId, options) => withRulesLaidUnder(
  assignment,
  assignment?.sections?.some?.((section) => section?.role === 'test') ? null : assignment?.lessonRules?.byClassId?.[classId]?.rules,
  options,
);

/** A student's own lessons (each holds only their own entry), as their class was given them. */
export const lessonsWithClassRules = (assignments, classId) => assignments.map((assignment) => lessonWithClassRules(
  assignment,
  classId,
  { excused: Object.values(assignment?.studentOverrides || {}).some((entry) => entry?.extension) },
));
