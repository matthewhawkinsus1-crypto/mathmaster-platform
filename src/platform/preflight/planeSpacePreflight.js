/*
 * PLANE SPACE ITEMS IN PRE-FLIGHT — BLOCKING
 * (docs/plans/2026-12-22-tools-reimagined.md, concept 1).
 *
 * Wired into assignmentV5PreflightModel.js only when the Plane Space switch is
 * on (functions/shared/learningDesignSwitches.mjs). While it is off a Plane
 * Space item never gets this far: the tool schema refuses it as an unknown
 * tool.
 *
 * A Plane Space item is ready to give only when ALL of these hold:
 *   - the item reads (planeSpaceQuestionProblems: a known activity; for Build
 *     it a known goal, planes the controls can reach, and a start that does
 *     not already meet the goal; for Turn the planes a system with exactly one
 *     solution, in whole numbers, inside the picture, and not already solved);
 *   - it is not in a section whose role gives one try: an Exit Ticket, a
 *     Quiz or a Test (the owner's decision of 22 Dec, Q226). The tool says how
 *     the planes meet as the student works, in the picture and in the words a
 *     screen reader is given, and a graded check with one try must not. It
 *     stays out of them until those words describe the picture without saying
 *     how the planes meet. Warm-Up, Classwork and Practice are where it is
 *     given. The rule reads the number of tries from the role's own policy
 *     (activityPolicies.mjs), so a role that later becomes one-try is covered;
 *   - it is not on a Test Cycle and carries no assessment context.
 *
 * Three things keep that rule from being passed round:
 *   - THE ROLE IS READ AS THE STUDENT'S APP READS IT
 *     (resolveQuestionActivityRole): a question with no role of its own takes
 *     the assignment's, so a Plane Space item in a Quiz assignment is refused
 *     though it names no role. A role word the app does not know is refused
 *     outright, because the app would read it as something else;
 *   - EVERY VARIANT IS READ. The app lays one of a question's `variants` over
 *     it when the student opens it (selectVariant, problemGenerator.js), so a
 *     question of another type whose variant is a Plane Space item is a Plane
 *     Space item for some students. Each variant is checked as the question
 *     it becomes;
 *   - SECTION RECOVERY IS A ONE-TRY SECTION (the owner, Q237). A Warm-Up or
 *     Exit Ticket a student missed can come back as a Recovery, dealt again
 *     from a question family, and a Recovery is answered once. An Exit Ticket
 *     is refused already. A Warm-Up Plane Space item is refused when a
 *     Recovery could deal it again: when it is built from a question family
 *     (`questionFamily`), or when the slot Recovery generates from
 *     (assessRecoverySlot, the same reading Recovery itself uses) is a Plane
 *     Space item. A Warm-Up Plane Space question with fixed numbers is not
 *     dealt again: a Recovery of that Warm-Up either leaves it out or deals
 *     the bound family's question, which is not Plane Space;
 *   - the refusal is one constant, PLANE_SPACE_FIT_FOR_GRADED_CHECKS
 *     (planeSpaceMath.mjs), which a test holds equal to the tool's declared
 *     capability (toolCapabilities.js, supportsAssessmentMode: false). When
 *     the words are reworked for graded use, those two change together.
 */
import { PLANE_SPACE_TOOL, isPlaneSpaceItem } from '../../../functions/shared/learningDesignSwitches.mjs';
import { PLANE_SPACE_FIT_FOR_GRADED_CHECKS, planeSpaceQuestionProblems } from '../../../functions/shared/toolMath/planeSpace/planeSpaceMath.mjs';
import { isTestCycleAssignment } from '../../../functions/shared/testCyclePolicy.mjs';
import { ACTIVITY_POLICIES, getEffectiveActivityPolicy, isActivityRole } from '../../../functions/shared/activityPolicies.mjs';
import { resolveQuestionActivityRole } from '../policies/activityPolicies.js';
import { RECOVERY_SECTIONS } from '../../../functions/shared/recoveryPolicy.mjs';
import { isFamilyBackedQuestion } from '../../../functions/shared/questionFamilySlot.mjs';
import { assessRecoverySlot } from '../../../functions/shared/sectionRecoveryReadiness.mjs';

const asArray = (value) => (Array.isArray(value) ? value : []);
const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

/** A section role that gives a student one try: a graded check, where Plane Space is not offered. */
export const isOneTryRole = (role) => ACTIVITY_POLICIES[role]?.attempts === 1;
const GIVEN_WORDS = 'Warm-Up, Classwork and Practice';
const SECTION_WORDS = /* @__PURE__ */ Object.freeze({ dol: 'an Exit Ticket', quiz: 'a Quiz', test: 'a Test' });
const sectionWords = (role) => SECTION_WORDS[role] || `a ${ACTIVITY_POLICIES[role]?.name || role}`;

/**
 * Is the tool fit for a graded check with one try? One constant says so
 * (planeSpaceMath.mjs), and a test holds the tool's declared capability
 * (toolCapabilities.js, supportsAssessmentMode) equal to it. That file is not
 * imported here: it registers tools as it loads, so importing it would put it
 * in the built app of a switch-off build.
 */
export const planeSpaceFitForGradedChecks = () => PLANE_SPACE_FIT_FOR_GRADED_CHECKS === true;

/** Could a Section Recovery deal this Plane Space item again? Read as Recovery reads it (sectionRecoveryReadiness.mjs). */
export const planeSpaceComesBackInRecovery = (question = {}, { assignment = {}, role = '' } = {}) => {
  if (!RECOVERY_SECTIONS.includes(role)) return false;
  if (isFamilyBackedQuestion(question)) return true;
  const slot = assessRecoverySlot({ assignmentId: String(assignment?.id || ''), question, assignment: isObject(assignment?.recoveryContent) ? assignment : null });
  return isObject(slot.recoveryQuestion) && isPlaneSpaceItem(slot.recoveryQuestion);
};

/** What stops one Plane Space item from being given, in words a teacher can act on. */
export const planeSpaceQuestionErrors = (question = {}, { assignment = {}, questionNumber = 1, label = `Question ${questionNumber}` } = {}) => {
  const problems = planeSpaceQuestionProblems(question);
  if (problems.length) return problems.map((problem) => `${label}: ${problem}`);
  const errors = [];
  const named = question.activityRole ?? question.role;
  // The role the student's app will give this question, by the app's own resolver.
  const role = resolveQuestionActivityRole({ question, assignment });
  const oneTry = getEffectiveActivityPolicy(role, assignment).attempts === 1;
  if (isTestCycleAssignment(assignment)) {
    errors.push(`${label} is a Plane Space item on a Test Cycle. Plane Space is never on a secure test.`);
  } else if (named != null && named !== '' && !isActivityRole(named)) {
    errors.push(`${label} is a Plane Space item whose section role, "${String(named)}", is not one the app knows. Plane Space is given on ${GIVEN_WORDS} sections only. Give the question one of those roles.`);
  } else if (oneTry && !planeSpaceFitForGradedChecks()) {
    errors.push(`${label} is a Plane Space item in ${sectionWords(role)} section, where a student has one try. Plane Space says how the planes meet as the student works, so it is given on ${GIVEN_WORDS} sections only. Move the question, or use the written question in its place.`);
  } else if (!planeSpaceFitForGradedChecks() && planeSpaceComesBackInRecovery(question, { assignment, role })) {
    errors.push(`${label} is a Plane Space item that can come back in Section Recovery, where a student has one try. A ${ACTIVITY_POLICIES[role]?.name || role} question built from a question family is dealt again in a Recovery. Give the question fixed numbers (no questionFamily), or move it to Classwork or Practice.`);
  }
  if (isObject(question.assessmentContext)) {
    errors.push(`${label} is a Plane Space item with an assessment context. Plane Space is never on a secure test.`);
  }
  return errors;
};

/** A question as each student may be given it: itself, and itself with each of its variants laid over it. */
const asGiven = (question) => {
  const { variants, ...base } = question;
  return [{ item: question, variant: 0 }, ...asArray(variants).filter(isObject).map((variant, index) => ({ item: { ...base, ...variant }, variant: index + 1 }))];
};

/** { errors, findings: [{ questionNumber, questionId, errors }] } for the delivered Plane Space items of an assignment. */
export const auditAssignmentPlaneSpace = (assignment = {}, questions = [], { deliveredOnly = true } = {}) => {
  const errors = [];
  const findings = [];
  asArray(questions).forEach((question, index) => {
    if (!isObject(question)) return;
    if (deliveredOnly && question.teacherExcluded === true) return;
    const found = asGiven(question).filter(({ item }) => isPlaneSpaceItem(item)).flatMap(({ item, variant }) => (
      planeSpaceQuestionErrors(item, { assignment, questionNumber: index + 1, label: variant ? `Question ${index + 1}, variant ${variant}` : `Question ${index + 1}` })
    ));
    if (!found.length) return;
    findings.push({ questionNumber: index + 1, questionId: question.questionId ?? null, errors: found });
    errors.push(...found);
  });
  return { errors, findings };
};

export { PLANE_SPACE_TOOL };
