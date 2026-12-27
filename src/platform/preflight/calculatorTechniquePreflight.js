/*
 * CALCULATOR TECHNIQUE ITEMS IN PRE-FLIGHT — BLOCKING
 * (docs/plans/2026-12-17-staar-calculator-technique-trainings.md, sections 5
 * and 10; the owner's decisions of 2026-12-19).
 *
 * Wired into assignmentV5PreflightModel.js only when the calculator technique
 * switch is on (functions/shared/learningDesignSwitches.mjs). While it is off
 * a technique item never gets this far: the tool schema refuses it as an
 * unknown tool.
 *
 * A technique item is ready to give only when ALL of these hold:
 *   - the item reads (calculatorTechniqueItemProblems: a known technique, a
 *     known mode, weights that name real stages, an equation the technique can
 *     use, its own graphing calculator setting);
 *   - the assignment's course is one the technique is for (G1: Algebra I);
 *   - its section's role allows its mode: Learn on Warm-Up, Classwork and
 *     Practice; Show on Practice only (D7). Never a DOL, a quiz or a test;
 *   - it is not on a Test Cycle (a secure test brings its own tools) and
 *     carries no assessment context;
 *   - the calculator a student is actually given there is the graphing one,
 *     resolved exactly as the student's screen resolves it
 *     (graphingCalculatorPromptPreflight.js assignmentStudentCalculator over
 *     calculatorPolicy.js). The technique never changes that answer: a lesson
 *     set to no calculator, or (on the student's own screen) the grade 6 and 7
 *     rule, still takes the calculator away;
 *   - the reference routine passes every stage of the technique's rules, and
 *     the right number alone does not.
 *
 * Pure: no React, no Firestore.
 */
import { CALCULATOR_TECHNIQUE_TOOL_ID, TECHNIQUE_MODE_ROLES, calculatorTechniqueItemProblems, techniqueOf } from '../../../functions/shared/calculatorTechniques/catalog.mjs';
import { isCalculatorTechniqueItem } from '../../../functions/shared/learningDesignSwitches.mjs';
import { isTestCycleAssignment } from '../../../functions/shared/testCyclePolicy.mjs';
import { normalizeActivityRole } from '../../../functions/shared/activityPolicies.mjs';
import { assignmentStudentCalculator } from './graphingCalculatorPromptPreflight.js';

const asArray = (value) => (Array.isArray(value) ? value : []);
const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const courseToken = (value) => String(value ?? '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');

const ROLE_WORDS = /* @__PURE__ */ Object.freeze({ warmup: 'Warm-Up', classwork: 'Classwork', practice: 'Practice', dol: 'DOL', quiz: 'Quiz', test: 'Test', review: 'Review', corrections: 'Corrections' });
const roleWords = (role) => ROLE_WORDS[role] || role;

/** What stops one technique item from being given, in words a teacher can act on. */
export const calculatorTechniqueQuestionErrors = (question = {}, { assignment = {}, questionNumber = 1 } = {}) => {
  const label = `Question ${questionNumber}`;
  const errors = [];
  const toolId = question.toolId || question.type;
  if (toolId !== CALCULATOR_TECHNIQUE_TOOL_ID) {
    errors.push(`${label} carries a calculator technique but is not a calculator technique item: set "toolId" and "type" to "${CALCULATOR_TECHNIQUE_TOOL_ID}".`);
    return errors;
  }
  const problems = calculatorTechniqueItemProblems(question);
  if (problems.length) return problems.map((problem) => `${label}: ${problem}`);
  const { entry, mode } = techniqueOf(question);
  const role = normalizeActivityRole(question.activityRole ?? question.role);

  // A V5 assignment keeps its course under `assignment`; a stored one may carry it at the top.
  const courseId = assignment?.assignment?.courseId ?? assignment?.courseId;
  const course = courseToken(courseId);
  if (!entry.courseIds.includes(course)) {
    errors.push(`${label} is a "${entry.label}" item, which is for ${entry.courses.join(', ')} only; this assignment's course is ${courseId || '(none)'}.`);
  }
  if (isTestCycleAssignment(assignment)) {
    errors.push(`${label} is a calculator technique item on a Test Cycle. Technique items are never on a secure test.`);
  } else if (!TECHNIQUE_MODE_ROLES[mode].includes(role)) {
    const allowed = TECHNIQUE_MODE_ROLES[mode].map(roleWords).join(', ');
    errors.push(`${label} is a ${mode === 'show' ? 'Show' : 'Learn'}-mode technique item in a ${roleWords(role)} section. ${mode === 'show' ? 'Show' : 'Learn'} mode is given on ${allowed} only.`);
  }
  if (isObject(question.assessmentContext)) {
    errors.push(`${label} is a calculator technique item with an assessment context. Technique items are never on a secure test.`);
  }
  const lessonCalculator = isObject(assignment?.toolPolicy) ? assignment.toolPolicy.calculator ?? null : null;
  const calculator = assignmentStudentCalculator(question, { lessonCalculator, role });
  if (!calculator.graphing) {
    errors.push(`${label}: students would not get the graphing calculator here (the lesson's or the section's calculator setting decides), so the technique cannot be done. Give the lesson a graphing calculator, or remove the item.`);
  }

  // The routine itself, by the technique's own stage rules: the function the shared grader is built on
  // (serverGrading/tools/calculatorTechnique.mjs scores exactly these verdicts; the grader's tests hold the
  // two equal). Kept off the grading modules so this audit adds nothing to any other chunk.
  const allPass = (work) => entry.stagesFor(item, work).every((verdict) => verdict.passed === true);
  const item = entry.readItem(question);
  const reference = entry.referenceWork(item);
  if (!allPass(reference)) {
    errors.push(`${label}: the model routine does not pass every stage, so no student could earn full credit.`);
  }
  if (allPass({ answer: reference.answer, techniqueRecord: null })) {
    errors.push(`${label}: the right number alone earns full credit, so the item does not check the technique.`);
  }
  return errors;
};

/**
 * { errors, findings: [{ questionNumber, questionId, errors }] } for the
 * delivered technique items of an assignment.
 */
export const auditAssignmentCalculatorTechniques = (assignment = {}, questions = [], { deliveredOnly = true } = {}) => {
  const errors = [];
  const findings = [];
  asArray(questions).forEach((question, index) => {
    if (!isObject(question) || !isCalculatorTechniqueItem(question)) return;
    if (deliveredOnly && question.teacherExcluded === true) return;
    const found = calculatorTechniqueQuestionErrors(question, { assignment, questionNumber: index + 1 });
    if (!found.length) return;
    findings.push({ questionNumber: index + 1, questionId: question.questionId ?? null, errors: found });
    errors.push(...found);
  });
  return { errors, findings };
};
