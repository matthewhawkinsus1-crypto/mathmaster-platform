/*
 * WORKED EXAMPLES STUDENTS WILL NOT SEE — a Pre-Flight WARNING, never a block
 * (the Thanksgiving packets, "A hidden example is silent").
 *
 * The example player refuses a lesson's own example on a question where it
 * would give that question away (authoredExampleGuard.js), and the question
 * quietly gets the platform's own example, or none. Only a test that asked
 * the player found it. This asks the player the same question, with the same
 * decision function (examplePlayer.js authoredExampleVerdict, which
 * workedExampleFor plays by), on every question of a section that shows
 * examples, as a student meets them: the example it names, or for a later
 * Classwork question that names none, the one it takes from the first
 * question on its skill. Each line names the question (its number and id),
 * the example, and the step or text that made the player refuse it.
 *
 * ADVISORY, like hintAnswerPreflight.js: any warning in the readiness
 * diagnostics turns an assignment "Needs Review" and hides it from students,
 * and an example the student does not get is the author's to reword, not a
 * broken item. So it is shown in its own Pre-Flight panel, and
 * validate:authoring-v5 prints it beside its PASS.
 */
import { getEffectiveActivityPolicy } from '../../../functions/shared/activityPolicies.mjs';
import { authoredExampleVerdict, exampleSectionRule, lessonExampleContext, workedExampleFor } from '../supports/workedExample/examplePlayer.js';

const clean = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();
const asArray = (value) => (Array.isArray(value) ? value : []);
const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const excerpt = (value) => (value.length > 90 ? `${value.slice(0, 87).trimEnd()}…` : value);
const roleOf = (question) => clean(question?.activityRole).toLowerCase();

const questionLabel = (question, index) => `Question ${index + 1}${clean(question?.questionId) ? ` (${clean(question.questionId)})` : ''}`;

// Where in the example the player found the give-away, as the author finds it.
const placeOf = ({ where, step, text }) => {
  const quoted = clean(text) ? ` (“${excerpt(clean(text))}”)` : '';
  if (where === 'step') return `step ${step}${quoted}`;
  if (where === 'why') return `the why of step ${step}${quoted}`;
  if (where === 'answer') return `its answer${quoted}`;
  if (where === 'prompt' || where === 'assignment') return `its problem${quoted}`;
  return 'the example';
};

/**
 * Every question whose lesson-written example the player will not show:
 *   { warnings: [text], findings: [{ questionNumber, questionId, exampleId, borrowed, refusal, fallback }] }
 * `fallback` is what the student gets instead: 'family' (the platform's own
 * example) or null (none). `lessonSupports` is the assignment's.
 */
export const auditAssignmentHiddenExamples = (questions = [], { lessonSupports = null, deliveredOnly = true } = {}) => {
  const warnings = [];
  const findings = [];
  if (!isObject(lessonSupports) || !asArray(lessonSupports.examples).length) return { warnings, findings };
  const all = asArray(questions);
  // What a student is given, in order; a retired question is not, and taught nothing.
  const given = all.filter((question) => isObject(question) && !(deliveredOnly && question.teacherExcluded === true));
  all.forEach((question, index) => {
    if (!isObject(question) || (deliveredOnly && question.teacherExcluded === true)) return;
    const role = roleOf(question);
    const rule = exampleSectionRule({ sectionRole: role, activityRole: role, hintsAllowed: getEffectiveActivityPolicy(role)?.hintsAllowed === true });
    if (!rule.offered) return;
    // Only a question that names an example, or a later Classwork one that may borrow its skill's, can have one.
    if (typeof question.example !== 'string' && !(role === 'classwork' && question.example === undefined)) return;
    const context = lessonExampleContext({ questions: given, index: given.indexOf(question), sectionRole: role, lessonSupports, roleOf: roleOf, assignmentQuestions: all });
    const options = { lessonSupports, sectionRole: role, assignmentProblems: context.assignmentProblems, coveringExample: context.coveringExample };
    const verdict = authoredExampleVerdict(question, options);
    if (!verdict || verdict.shown) return;
    const fallback = workedExampleFor(question, options);
    const instead = fallback ? 'Students get the platform\'s own example on it instead.' : 'Students get no example on it.';
    const whose = verdict.borrowed ? ` (taken from the first question on its skill)` : '';
    warnings.push(`${questionLabel(question, index)}: its worked example “${verdict.id}”${whose} is not shown to students: ${placeOf(verdict.refusal)}, ${verdict.refusal.reason}. ${instead} Change that step so it does not state this question's answer, or name another example for the question.`);
    findings.push({
      questionNumber: index + 1,
      questionId: clean(question.questionId) || null,
      exampleId: verdict.id,
      borrowed: verdict.borrowed,
      refusal: verdict.refusal,
      fallback: fallback ? fallback.source : null,
    });
  });
  return { warnings, findings };
};

export default auditAssignmentHiddenExamples;
