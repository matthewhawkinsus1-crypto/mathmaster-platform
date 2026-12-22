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
 * Nothing here needs an answer key, because the item has none: the server
 * works the verdict out from what the student builds or the moves they make.
 *
 * Pure: no React, no Firestore.
 */
import { PLANE_SPACE_TOOL, isPlaneSpaceItem } from '../../../functions/shared/learningDesignSwitches.mjs';
import { planeSpaceQuestionProblems } from '../../../functions/shared/toolMath/planeSpace/planeSpaceMath.mjs';
import { isTestCycleAssignment } from '../../../functions/shared/testCyclePolicy.mjs';
import { ACTIVITY_POLICIES, normalizeActivityRole } from '../../../functions/shared/activityPolicies.mjs';

const asArray = (value) => (Array.isArray(value) ? value : []);
const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

/** A section role that gives a student one try: a graded check, where Plane Space is not offered. */
export const isOneTryRole = (role) => ACTIVITY_POLICIES[role]?.attempts === 1;
const GIVEN_ON = /* @__PURE__ */ Object.freeze(['Warm-Up', 'Classwork', 'Practice']);
const SECTION_WORDS = /* @__PURE__ */ Object.freeze({ dol: 'an Exit Ticket', quiz: 'a Quiz', test: 'a Test' });
const sectionWords = (role) => SECTION_WORDS[role] || `a ${ACTIVITY_POLICIES[role]?.name || role}`;

/** What stops one Plane Space item from being given, in words a teacher can act on. */
export const planeSpaceQuestionErrors = (question = {}, { assignment = {}, questionNumber = 1 } = {}) => {
  const label = `Question ${questionNumber}`;
  const problems = planeSpaceQuestionProblems(question);
  if (problems.length) return problems.map((problem) => `${label}: ${problem}`);
  const errors = [];
  const role = normalizeActivityRole(question.activityRole ?? question.role);
  if (isTestCycleAssignment(assignment)) {
    errors.push(`${label} is a Plane Space item on a Test Cycle. Plane Space is never on a secure test.`);
  } else if (isOneTryRole(role)) {
    errors.push(`${label} is a Plane Space item in ${sectionWords(role)} section, where a student has one try. Plane Space says how the planes meet as the student works, so it is given on ${GIVEN_ON.join(', ').replace(/, ([^,]+)$/, ' and $1')} sections only. Move the question, or use the written question in its place.`);
  }
  if (isObject(question.assessmentContext)) {
    errors.push(`${label} is a Plane Space item with an assessment context. Plane Space is never on a secure test.`);
  }
  return errors;
};

/** { errors, findings: [{ questionNumber, questionId, errors }] } for the delivered Plane Space items of an assignment. */
export const auditAssignmentPlaneSpace = (assignment = {}, questions = [], { deliveredOnly = true } = {}) => {
  const errors = [];
  const findings = [];
  asArray(questions).forEach((question, index) => {
    if (!isObject(question) || !isPlaneSpaceItem(question)) return;
    if (deliveredOnly && question.teacherExcluded === true) return;
    const found = planeSpaceQuestionErrors(question, { assignment, questionNumber: index + 1 });
    if (!found.length) return;
    findings.push({ questionNumber: index + 1, questionId: question.questionId ?? null, errors: found });
    errors.push(...found);
  });
  return { errors, findings };
};

export { PLANE_SPACE_TOOL };
