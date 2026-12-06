/*
 * A MIXED NUMBER WHERE THE QUESTION ASKS FOR AN IMPROPER FRACTION.
 *
 * Every field grader reads a mixed number as its value: `1 1/4` (or the
 * editor's `1\frac{1}{4}`) is 5/4, never 1·(1/4) and never 11/4 (GR13, the
 * owner's decisions of 2026-10-23; answerEquivalence mixedNumberShape). That
 * is right wherever a number is asked for. It is not where the question asks
 * for an IMPROPER FRACTION: "Write 1 1/4 as an improper fraction" would take
 * the prompt's own number back as the answer (audit follow-up, 2026-12-05).
 *
 * So a field refuses a mixed number (`mixedNumbers: false`) when the words a
 * student reads for it say "improper fraction": the field's label,
 * placeholder or hint, or the question's prompt, heading, context or
 * displayed math (lineFormPolicy's questionTexts and fieldTexts). A key the
 * author wrote as a mixed number is never refused this way.
 *
 * Applied per field by the assignment grader (ordinaryResponseGrading, on the
 * device and the server alike), and stored at issue in a Path, test or Live
 * Challenge private grading (withImproperFractionGrading), which keeps no
 * prompt, as lineFormPolicy stores its decision.
 */
import { fieldTexts, questionTexts } from './lineFormPolicy.mjs';
import { looksLikeMixedNumber } from './answerEquivalence.mjs';

const ASKS_FOR_IMPROPER = /\bimproper\s+fractions?\b/i;

const keysOf = (field = {}) => [field?.answer, field?.expected, ...(Array.isArray(field?.acceptedAnswers) ? field.acceptedAnswers : []), ...(Array.isArray(field?.accepted) ? field.accepted : [])]
  .filter((key) => key !== undefined && key !== null);

/** Does what the student reads for this field ask for an improper fraction? */
export const asksForImproperFraction = (question = {}, field = {}) => (
  [...fieldTexts(field), ...questionTexts(question)].some((text) => ASKS_FOR_IMPROPER.test(text))
  && !keysOf(field).some((key) => looksLikeMixedNumber(String(key)))
);

/** The field, marked to refuse a mixed number when its question asks for an improper fraction. */
export const withImproperFractionPolicy = (question = {}, field = {}) => (
  field?.mixedNumbers !== false && asksForImproperFraction(question, field) ? { ...field, mixedNumbers: false } : field
);

/** Does this field refuse this answer as a mixed number? */
export const refusesMixedNumber = (answer, field = {}) => field?.mixedNumbers === false && looksLikeMixedNumber(String(answer ?? ''));

/** A Path private grading with the decision stored on each field (its responseFields, in order). */
export const withImproperFractionGrading = (question = {}, grading = {}) => {
  const authored = Array.isArray(question?.responseFields) ? question.responseFields : [];
  if (!Array.isArray(grading?.fields)) return grading;
  return {
    ...grading,
    fields: grading.fields.map((field, index) => (
      field?.mixedNumbers === undefined && asksForImproperFraction(question, authored[index] || {})
        ? { ...field, mixedNumbers: false }
        : field
    )),
  };
};
