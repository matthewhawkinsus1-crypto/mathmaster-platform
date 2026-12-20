import { answerFormatOf } from './answerFormatHints.js';
import { fieldAllowsArithmetic, looksLikeArithmetic, looksLikeMixedNumber, normalizeAnswer, withoutTrailingFullStop } from '../../../functions/shared/answerEquivalence.mjs';
import { fractionAnswerCandidates, fractionAnswerRequiresLowestTerms, isWrittenInLowestTerms } from '../../../functions/shared/fractionAnswer.mjs';

/*
 * CATCH A SHAPE MISTAKE BEFORE IT COSTS A TRY.
 *
 * The field's format hint already says "No equals sign", yet "aₙ = 3 · 2^(n−1)" — the
 * correct formula, written the way the lesson writes it — was graded wrong and
 * cost one of three tries, with nothing but a red border to explain why (live
 * QA, Algebra I DOL #2). The shape is a rule the platform states; it should be
 * checked as one, not scored as a mathematics error.
 *
 * Returns the message to show while the typed response breaks its field's
 * stated shape, or '' when it does not. It never judges the mathematics, and it
 * steps aside for a field whose own answer breaks the stated shape, so it can
 * never hold back an answer the key would accept.
 *
 * It lives apart from answerFormatHints.js on purpose: that module builds the
 * help students read and must never touch the expected answer. This one reads
 * the key only to decide whether to step aside, and its messages are fixed
 * sentences — nothing from the key is ever shown.
 */
const hasEqualsSign = (value) => /=/.test(String(value ?? ''));
const authoredAnswers = (field = {}) => [
  field?.answer,
  ...(Array.isArray(field?.acceptedAnswers) ? field.acceptedAnswers : []),
].filter((entry) => entry !== undefined && entry !== null).map(String);

export const formatProblemForResponse = (field = {}, typed = '') => {
  if (!String(typed ?? '').trim()) return '';
  const format = answerFormatOf(field);
  const keys = authoredAnswers(field);
  // Read as the grader reads it: one trailing full stop is not part of the
  // answer (Q30a, typedEntryGuard.mjs). Read raw, `2 1/2.` was held back as a
  // calculation the grader would have taken, and `3 1/2.` got round the SAT
  // mixed-number rule.
  const value = withoutTrailingFullStop(typed, keys);
  if (format === 'expression' && hasEqualsSign(value) && !keys.some(hasEqualsSign)) {
    return 'Write only the expression, without an equals sign. Leave out the part before "=".';
  }
  // A number box gets the same protection. "b = 4" in the y-intercept box was
  // graded wrong and spent a try, and once a slope of -2/3 became a number
  // (platform quirks audit) "m = -2/3" would have too.
  if (format === 'number' && hasEqualsSign(value) && !keys.some(hasEqualsSign)) {
    return 'Write only the number, without an equals sign. Leave out the part before "=".';
  }
  if (format === 'equation' && !hasEqualsSign(value) && keys.length && keys.every(hasEqualsSign)) {
    return 'Write the full equation, including the equals sign.';
  }
  // A number box takes the value, never the calculation (GR01). The grader
  // refuses `64 − 6` for every key unless the field allows a calculation, so
  // this asks the grader's own question (fieldAllowsArithmetic) and holds back
  // nothing it would accept.
  if (!fieldAllowsArithmetic(field) && looksLikeArithmetic(value)) {
    return 'Write the value, not the calculation. Work it out, then enter the number.';
  }
  // A Digital SAT number box (numberRules, set by the CCMR hydration): the
  // grader reads 3½ as 7/2, but the SAT itself does not take a mixed number,
  // so the box says so at entry, for any mixed number (wave 7 review, S7).
  if (field?.numberRules === 'digitalSAT' && looksLikeMixedNumber(value) && !keys.some(looksLikeMixedNumber)) {
    return 'The SAT doesn\'t take mixed numbers. Enter it as an improper fraction or a decimal.';
  }
  return '';
};

/*
 * A MIXED NUMBER NOT IN LOWEST TERMS WHERE THE QUESTION ASKS FOR LOWEST TERMS
 * (student pass 3, wave 7; the owner, 2026-10-23, GR13). A mixed number whose
 * fraction part is reduced and less than one is in lowest terms
 * (fractionAnswer isWrittenInLowestTerms), so 3½ is graded like 7/2. One that
 * is not (3 2/4, 3 5/2) is refused there (ordinaryResponseGrading
 * matchesAuthoredFractionAnswer), and this says why before a try is spent. It
 * fires for any such mixed number, right or wrong, so it says nothing about
 * the key, and it steps aside when the author listed that very form.
 */
export const fractionFormProblemForResponse = (question = {}, typed = '') => {
  // Read as the grader reads it (Q30a): one trailing full stop is not part of it.
  const value = withoutTrailingFullStop(typed, fractionAnswerCandidates(question).map(String));
  if (!String(value ?? '').trim() || !looksLikeMixedNumber(value)) return '';
  if (!fractionAnswerRequiresLowestTerms(question) || isWrittenInLowestTerms(value)) return '';
  if (fractionAnswerCandidates(question).some((candidate) => normalizeAnswer(candidate) === normalizeAnswer(value))) return '';
  return 'In a mixed number, the fraction part must be in lowest terms and less than one.';
};
