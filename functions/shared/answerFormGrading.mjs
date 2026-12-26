/*
 * THE FORM A BOX ASKS FOR, APPLIED TO A MARKED RESPONSE (answerForm
 * 'complexStandardForm' or 'fraction'; answerFormRules.mjs, the owner's Q51
 * and Q52).
 *
 * An entry that is not written in its box's form is not right, whatever its
 * value: this takes a marked multi-answer response and marks such a part
 * wrong (credit 0), and the question with it. An entry written as one of the
 * box's keys never is. A box without the setting, and a question with no such
 * box, come back exactly as they went in (the same object).
 *
 * It is applied where a lesson answer is marked: the server's grading
 * dispatch (serverGrading/questionResponseGrading.mjs, which ingestion, the
 * deadline finalizer, Recovery and the response inspector use) and the
 * multi-answer screen (src/MultiAnswerGrader.jsx), whose shape guard holds
 * the same entries back before they are sent. The screens load this module
 * only when a box that asks for a form is on screen
 * (src/platform/interaction/useAnswerFormRules.js). The Path, the Test Cycle and
 * Live Challenge are marked by mathPath.js, which reads the rule itself.
 *
 * It is not in answerUtils.mjs (matchesFieldAnswer) or
 * ordinaryResponseGrading.mjs: both ride in every student's first load
 * (scripts/check-first-load-budget.mjs), and nothing is added to it. Neither
 * this module nor answerFormRules.mjs is on a first-load path: on a screen
 * both arrive by a dynamic import.
 */
import { answerFormProblem } from './answerFormRules.mjs';

// The screen's sentence, loaded with the rule (src/platform/interaction/useAnswerFormRules.js).
export { ANSWER_FORM_RULES, COMPLEX_STANDARD_FORM, answerFormMessage, answerFormProblem } from './answerFormRules.mjs';
// Which keys of a box are not written in its form: the one check Pre-Flight and the server share.
export { answerFormKeysNotInForm, answerFormKeysOf } from './answerFormKeyCheck.mjs';
import { answerCandidatesForField } from './answerUtils.mjs';
import { withoutTrailingFullStop } from './typedEntryGuard.mjs';

/** Is this entry refused by its box's form (one trailing full stop aside; a key's own spelling never is)? */
export const refusedByAnswerForm = (field = {}, typed = '') => {
  const keys = answerCandidatesForField(field);
  return Boolean(answerFormProblem(field, withoutTrailingFullStop(typed, keys), keys));
};

/** The marked response with each part not written in its box's form marked wrong. */
export const withAnswerForms = (question = {}, outcome = {}) => {
  const fields = Array.isArray(question?.answerFields) ? question.answerFields : [];
  if (!Array.isArray(outcome?.parts)) return outcome;
  let refused = false;
  const parts = outcome.parts.map((part) => {
    // The part's own box; one without the setting has no form to break.
    const field = fields.find((candidate) => candidate?.id === part?.id);
    if (!refusedByAnswerForm(field, part.response)) return part;
    refused = true;
    return { ...part, isCorrect: false, credit: 0 };
  });
  return refused ? { ...outcome, parts, isCorrect: false } : outcome;
};
