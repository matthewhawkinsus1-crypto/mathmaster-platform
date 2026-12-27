import { answerFormatOf } from './answerFormatHints.js';
import { fieldAllowsArithmetic, looksLikeArithmetic, looksLikeMixedNumber, normalizeAnswer, withoutTrailingFullStop } from '../../../functions/shared/answerEquivalence.mjs';
import { answerFormHold } from './useAnswerFormRules.js';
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

/*
 * THE EQUALS-SIGN PART OF THE GUARD, ALSO FOR A BOX WHOSE KEYS ARE NOT ON THE
 * DEVICE (the owner, Q53, 2026-12-20). On My Math Path `f(x)=…` in an
 * expression box was sent and marked wrong, a try spent, where the lesson box
 * holds it back with the sentence below (pathResponseEntry.js).
 *
 *   keys     the box's own keys, where the screen has them (a lesson box).
 *   noKeys   true where it has none (a Path box): only the expression rule
 *            applies, and only a bare `=` counts, never the `=` of `>=`, `<=`
 *            or `!=` (a Path box keyed `y>=-4x-1` or `{x|x!=1}` is an
 *            expression box). The number rule does not: the Path server
 *            credits `x = 3` in a number box keyed 3, and Q53 asked only for
 *            the expression box (the integrator's audit). The "write the full
 *            equation" rule reads the keys, so with none it never applies.
 */
const hasBareEqualsSign = (value) => /(^|[^<>!])=/.test(String(value ?? ''));
export const equalsSignProblemForResponse = (field = {}, value = '', { keys = [], noKeys = false } = {}) => {
  const format = answerFormatOf(field);
  const equals = noKeys ? hasBareEqualsSign : hasEqualsSign;
  if (format === 'expression' && equals(value) && !keys.some(hasEqualsSign)) {
    return 'Write only the expression, without an equals sign. Leave out the part before "=".';
  }
  // A lesson number box asks for the number alone: `b = 4` in the
  // y-intercept box, or `m = -2/3`, is held back with this sentence, and no
  // try is spent. The lesson grader itself credits such an entry
  // (answerUtils.mjs NAMED_EXPRESSION_PREFIX), so this is a rule of the screen,
  // not a refusal by the grader; whether to keep it is with the owner. A Path
  // box (noKeys) does not apply it.
  if (!noKeys && format === 'number' && equals(value) && !keys.some(hasEqualsSign)) {
    return 'Write only the number, without an equals sign. Leave out the part before "=".';
  }
  if (format === 'equation' && !hasEqualsSign(value) && keys.length && keys.every(hasEqualsSign)) {
    return 'Write the full equation, including the equals sign.';
  }
  return '';
};

export const formatProblemForResponse = (field = {}, typed = '') => {
  if (!String(typed ?? '').trim()) return '';
  const keys = authoredAnswers(field);
  // Read as the grader reads it: one trailing full stop is not part of the
  // answer (Q30a, typedEntryGuard.mjs). Read raw, `2 1/2.` was held back as a
  // calculation the grader would have taken, and `3 1/2.` got round the SAT
  // mixed-number rule.
  const value = withoutTrailingFullStop(typed, keys);
  // The equals sign, read as above (expression, number and equation boxes).
  const equalsSign = equalsSignProblemForResponse(field, value, { keys });
  if (equalsSign) return equalsSign;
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
  // A box that asks for a form on top of the value (answerForm; the owner's
  // Q51 and Q52): a complex number with nothing left to combine, or a
  // fraction. The graders refuse the same entries (answerFormRules.mjs), so
  // this holds back nothing they would accept, and an entry written as a key
  // is never held back.
  return answerFormHold(field, value, keys);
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
