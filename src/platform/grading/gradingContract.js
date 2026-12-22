import { fieldAllowsArithmetic, looksLikeArithmetic, sameValue } from '../../../functions/shared/answerEquivalence.mjs';
import { parseFactoredProduct, sameFactoredPolynomialExpression } from '../../../functions/shared/factoredPolynomialExpressionEquivalence.mjs';
import { isSimplestRadicalForm, sameSimplestRadicalForm } from '../../../functions/shared/simplestRadicalFormEquivalence.mjs';
// Pre-Flight's self-grade check runs the shared field grader, which reads the
// form-specific comparators from this registration (answerUtils.mjs).
import '../../../functions/shared/formSpecificFieldGrading.mjs';
import { sameEquivalentExpression } from '../../equivalentExpression.js';
import { matchesFieldAnswer } from '../../answerUtils.js';
import { gradeResponseField } from '../../grading/fieldGrader.js';
import { SIMPLIFIED_POLYNOMIAL_FORM, simplifiedPolynomialProblem } from '../../../functions/shared/simplifiedPolynomialForm.mjs';

const clean = (value) => String(value ?? '').trim();
// The forms a box may ask for on top of its value besides a simplified
// polynomial: the same list as functions/shared/answerFormRules.mjs
// ANSWER_FORM_RULES (tests/platform/answerFormRules.test.mjs keeps the two the
// same). Pre-Flight does not load the rule itself (it is on no first-load
// path; src/platform/interaction/useAnswerFormRules.js).
const ANSWER_FORM_SETTINGS = Object.freeze(['complexStandardForm', 'fraction']);
// The form rule itself, loaded teacher-side by the same dynamic import as the
// screens (src/platform/interaction/useAnswerFormRules.js), so it is on no
// first-load path. Once it is in, a key not written in its box's form is an
// error. The Pre-Flight screen has it in before it draws
// (LessonPreflightModal.jsx); a run before it is in reads the setting only.
let answerFormRules = null;
export const preflightAnswerFormsLoaded = () => answerFormRules !== null;

/** Does anything in this value (an assignment, a question, a box) ask for a form? */
export const asksForAnswerForms = (value) => {
  if (!value || typeof value !== 'object') return false;
  if (ANSWER_FORM_SETTINGS.includes(value.answerForm)) return true;
  return Object.values(value).some(asksForAnswerForms);
};

export const PREFLIGHT_ANSWER_FORMS_CHECKING = 'Still checking the answer keys…';
export const PREFLIGHT_ANSWER_FORMS_FAILED = 'The answer keys could not be checked: the check did not load. Try again.';
/**
 * Whether Create waits for the form rule (the audit of the combined cut): an
 * assignment with a box that asks for a form is created only once the rule is
 * in and has read every key. `status` is 'ready', 'loading' or 'failed'. An
 * assignment with no such box never waits and says nothing.
 */
export const PREFLIGHT_READY_TO_CREATE = 'Ready to create. These reviewed choices are what MathMaster will publish.';
export const PREFLIGHT_READY_TO_SAVE = 'Ready to save. These reviewed choices will update this assignment.';
/**
 * The footer's line when nothing is left to fix (the lanes lead's ruling): it
 * never says "Ready to create" while the form gate holds Create back; it says
 * what the gate says instead. With the gate not in play, the line is as before.
 */
export const preflightReadyLine = ({ isUpdateMode = false, gate = {} } = {}) => {
  if (gate.blocked) return gate.message;
  return isUpdateMode ? PREFLIGHT_READY_TO_SAVE : PREFLIGHT_READY_TO_CREATE;
};

export const preflightAnswerFormGate = ({ asks = false, status = 'loading' } = {}) => {
  if (!asks || status === 'ready') return { blocked: false, message: '', retry: false };
  if (status === 'failed') return { blocked: true, message: PREFLIGHT_ANSWER_FORMS_FAILED, retry: true };
  return { blocked: true, message: PREFLIGHT_ANSWER_FORMS_CHECKING, retry: false };
};
export const loadPreflightAnswerForms = () => (answerFormRules
  ? Promise.resolve(answerFormRules)
  : import('../../../functions/shared/answerFormGrading.mjs').then((module) => { answerFormRules = module; return module; }));
export const PREFLIGHT_ANSWER_FORMS_SAVE_FAILED = 'Nothing was saved: MathMaster could not load the check for answer keys written in a set form. Try saving again.';
/**
 * Every write of answer keys that runs Pre-Flight outside its screen (the
 * Question Editor's Save, Create, the setup update) calls this first: an
 * assignment with a box that asks for a form has the rule in before its keys
 * are judged, and a rule that will not load refuses the write with a plain
 * message. An assignment with no such box loads nothing.
 */
export const ensurePreflightAnswerForms = async (value) => {
  if (!asksForAnswerForms(value)) return false;
  try {
    await loadPreflightAnswerForms();
  } catch {
    throw new Error(PREFLIGHT_ANSWER_FORMS_SAVE_FAILED);
  }
  if (!preflightAnswerFormsLoaded()) throw new Error(PREFLIGHT_ANSWER_FORMS_SAVE_FAILED);
  return true;
};
/**
 * The key-in-form errors alone, for a path that sends teacher keys to be saved
 * without running the whole Pre-Flight model (the Full Assignment Audit's
 * reviewed repairs). Call ensurePreflightAnswerForms first: before the rule is
 * in there is nothing to read, and this returns no errors.
 */
const KEY_NOT_IN_FORM = /\(answerForm "[A-Za-z]+"\), but its key .* is not written that way\.$/;
export const answerFormKeyErrors = (questions = []) => (answerFormRules
  ? asArray(questions).flatMap((question, index) => validateQuestionGradingContracts(question, {
    label: question?.questionId ? `Question ${clean(question.questionId)}` : `Question ${index + 1}`,
  }).errors.filter((error) => KEY_NOT_IN_FORM.test(error)))
  : []);
/**
 * What the Pre-Flight screen's gate becomes after a load: 'ready' only when the
 * rule is really in (preflightAnswerFormsLoaded), never because a load merely
 * settled; 'failed' otherwise, which shows the Retry.
 */
export const settlePreflightAnswerForms = (load = loadPreflightAnswerForms) => Promise.resolve()
  .then(() => load())
  .then(() => (preflightAnswerFormsLoaded() ? 'ready' : 'failed'), () => 'failed');
const isObject = (value) => Boolean(value && typeof value === 'object' && !Array.isArray(value));
const asArray = (value) => Array.isArray(value) ? value : value == null ? [] : [value];

const FIELD_COLLECTIONS = Object.freeze([
  ['answerFields', 'answer', 'acceptedAnswers'],
  ['responseFields', 'expected', 'accepted'],
  ['responses', 'expected', 'accepted'],
]);

const FORM_SPECIFIC = /\b(factored\s+form|factor\s+completely|vertex\s+form|standard\s+form|slope[- ]intercept\s+form|point[- ]slope\s+form|simplest\s+radical\s+form|fully\s+factored)\b/i;

const isPresent = (value) => value !== undefined && value !== null && clean(value) !== '';

// The opt-in field grading modes (functions/shared/answerUtils.mjs
// matchesFieldAnswer), as lower-case tokens.
const SUPPORTED_GRADING_MODES = Object.freeze(['equivalentexpression', 'factoredform', 'simplestradicalform', 'sidesaskeyed']);

const gradingMode = (field = {}) => clean(field.gradingMode || field.grading?.mode);

const primaryValue = (field = {}, preferredKey) => {
  const candidates = [
    field[preferredKey],
    field.answer,
    field.expected,
    field.expectedAnswer,
    field.correctAnswer,
  ];
  return candidates.find(isPresent);
};

const acceptedValues = (field = {}, preferredKey) => {
  const preferred = field[preferredKey];
  if (Array.isArray(preferred) && preferred.length) return preferred.filter(isPresent);

  const alternateKey = preferredKey === 'acceptedAnswers' ? 'accepted' : 'acceptedAnswers';
  const alternate = field[alternateKey];
  if (Array.isArray(alternate) && alternate.length) return alternate.filter(isPresent);
  return [];
};

const comparableScalar = (value) => ['string', 'number', 'boolean'].includes(typeof value);

const comparatorForField = (field = {}) => {
  const modeToken = gradingMode(field).toLowerCase();
  if (modeToken === 'equivalentexpression') {
    return (left, right) => sameEquivalentExpression(left, right);
  }
  if (modeToken === 'factoredform') {
    return (left, right) => sameFactoredPolynomialExpression(left, right) || sameValue(left, right);
  }
  if (modeToken === 'simplestradicalform') {
    return (left, right) => sameSimplestRadicalForm(left, right) || sameValue(left, right);
  }
  if (modeToken === 'sidesaskeyed') {
    return (left, right) => sameValue(left, right, 1e-6, { sidesAsKeyed: true });
  }
  return (left, right) => sameValue(left, right);
};

const equivalent = (field, left, right) => {
  if (!comparableScalar(left) || !comparableScalar(right)) {
    try {
      return JSON.stringify(left) === JSON.stringify(right);
    } catch {
      return false;
    }
  }
  return comparatorForField(field)(left, right);
};

const dedupeByEquivalence = (field, values = []) => {
  const unique = [];
  values.forEach((value) => {
    if (!unique.some((candidate) => equivalent(field, value, candidate))) unique.push(value);
  });
  return unique;
};

const fieldName = (field = {}, index = 0) => clean(field.label || field.id) || `response ${index + 1}`;

const optionsForField = (field = {}) => {
  const source = Array.isArray(field.options) && field.options.length
    ? field.options
    : Array.isArray(field.choices) ? field.choices : [];
  return source.map((option) => {
    if (isObject(option)) return option.id ?? option.value ?? option.label ?? option.text;
    return option;
  }).filter(isPresent);
};

const validateTolerance = (field, key, label, errors) => {
  if (field[key] == null || field[key] === '') return;
  const value = Number(field[key]);
  if (!Number.isFinite(value) || value < 0) {
    errors.push(`${label} has invalid ${key} "${field[key]}". Tolerances must be finite numbers greater than or equal to 0.`);
  }
};


const responseFieldUsesUnitGrader = (field = {}) => Boolean(
  field.expectedUnit || field.unit || clean(field.inputProfile).toLowerCase() === 'unit'
);

const acceptedListHasRuntimePrecedence = (collection, field = {}) => {
  // MultiAnswerGrader uses answerCandidatesForField(), which UNIONs the
  // canonical answer with acceptedAnswers. Secure response fields are
  // different: gradeResponseField() reads accepted first and only falls back
  // to expected when no accepted list exists.
  if (collection === 'answerFields') return false;
  if (collection === 'responseFields' || collection === 'responses') {
    return !responseFieldUsesUnitGrader(field);
  }
  return false;
};

const runtimeHasGradingKey = ({ collection, field, primary, accepted }) => {
  if (collection === 'answerFields') return isPresent(primary) || accepted.length > 0;
  if (collection === 'responseFields' || collection === 'responses') {
    if (responseFieldUsesUnitGrader(field)) return isPresent(field.expected);
    return isPresent(primary) || accepted.length > 0;
  }
  return isPresent(primary) || accepted.length > 0;
};

const runtimeSelfGradesCanonicalKey = ({ collection, field, primary, accepted }) => {
  const probe = isPresent(primary) ? primary : accepted[0];
  if (!isPresent(probe)) return null;

  try {
    if (collection === 'answerFields') {
      if (!comparableScalar(probe)) return null;
      return matchesFieldAnswer(probe, field);
    }

    if (collection === 'responseFields' || collection === 'responses') {
      if (responseFieldUsesUnitGrader(field)) {
        if (!isPresent(field.expected)) return false;
        const expectedUnit = field.expectedUnit ?? field.unit ?? '';
        const result = gradeResponseField(field, {
          value: field.expected,
          unit: expectedUnit,
        });
        return result?.isCorrect === true;
      }

      if (!comparableScalar(probe)) return null;
      return gradeResponseField(field, probe)?.isCorrect === true;
    }
  } catch {
    return false;
  }
  return null;
};

const validateField = (field, {
  collection,
  index,
  preferredPrimary,
  preferredAccepted,
  questionPrompt,
  label,
}) => {
  const errors = [];
  const warnings = [];
  if (!isObject(field)) return { errors, warnings };

  const display = `${label} · ${collection}[${index}] · ${fieldName(field, index)}`;
  const mode = gradingMode(field);
  const modeToken = mode.toLowerCase();
  const primary = primaryValue(field, preferredPrimary);
  const accepted = acceptedValues(field, preferredAccepted);
  // Generic answer/response fields are runtime auto-graded. Teacher-reviewed
  // writing belongs in a composed workflow/teacher-review stage, not in a
  // field that the runtime will inevitably compare to a key.
  const autoGraded = true;

  validateTolerance(field, 'numericTolerance', display, errors);
  validateTolerance(field, 'relativeTolerance', display, errors);

  if (mode && !SUPPORTED_GRADING_MODES.includes(modeToken)) {
    errors.push(
      `${display} uses unsupported gradingMode "${mode}". Generic answer fields support the default mathematical grader, "equivalentExpression" for expression fields, "factoredForm" for factoring answers, "simplestRadicalForm" for simplified radical or rational-exponent answers and "sidesAsKeyed" for an equation that must be written with its sides as the key has them (y = …). Teacher-reviewed writing must use a teacher-review/composed interaction instead of an auto-graded field.`,
    );
  }

  // `answerForm` names a form the answer must be written in, on top of its
  // value. The one form the grader knows is a simplified polynomial
  // (functions/shared/simplifiedPolynomialForm.mjs); its keys must be written
  // that way themselves, or no student could match them.
  if (isPresent(field.answerForm)) {
    if (ANSWER_FORM_SETTINGS.includes(field.answerForm)) {
      // A complex number in standard form or a fraction (the owner's Q51 and
      // Q52): the screen holds back, with no key to read on the Path, an entry
      // not in the form, so every key must be in it.
      const form = field.answerForm === 'complexStandardForm' ? 'a complex number in standard form, a + bi' : 'a fraction';
      if (answerFormRules) {
        // The check the server shares (functions/shared/answerFormKeyCheck.mjs): the box's keys, and which are not in its form.
        const notInForm = answerFormRules.answerFormKeysNotInForm(field, answerFormRules.answerFormKeysOf(field, preferredPrimary, preferredAccepted));
        if (notInForm.length) {
          errors.push(
            `${display} asks for ${form} (answerForm "${field.answerForm}"), but its key ${notInForm.map((value) => `"${clean(value)}"`).join(', ')} is not written that way.`,
          );
        }
      }
    } else if (field.answerForm !== SIMPLIFIED_POLYNOMIAL_FORM) {
      errors.push(
        `${display} uses unsupported answerForm "${clean(field.answerForm)}". The supported answerForm values are "${SIMPLIFIED_POLYNOMIAL_FORM}", ${ANSWER_FORM_SETTINGS.map((rule) => `"${rule}"`).join(' and ')}.`,
      );
    } else {
      const unsimplified = [primary, ...accepted].filter(isPresent).filter((value) => simplifiedPolynomialProblem(value) !== null);
      if (unsimplified.length) {
        errors.push(
          `${display} asks for a simplified polynomial (answerForm "${SIMPLIFIED_POLYNOMIAL_FORM}"), but its key ${unsimplified.map((value) => `"${clean(value)}"`).join(', ')} is not one: combine like terms, multiply out each product and remove brackets.`,
        );
      }
    }
  }

  // A form-specific mode grades against its key's form, so the key must be in
  // that form: a factoredForm key written expanded, or a simplestRadicalForm
  // key that still needs simplifying, would make the mode accept or refuse
  // the wrong answers.
  if (modeToken === 'factoredform') {
    const unfactored = [primary, ...accepted].filter(isPresent).filter((value) => !parseFactoredProduct(value));
    if (unfactored.length) {
      errors.push(
        `${display} uses gradingMode "factoredForm" but its key "${clean(unfactored[0])}" is not written as a product of factors. Write the key in completely factored form, or remove the grading mode.`,
      );
    }
  }
  if (modeToken === 'simplestradicalform') {
    const unsimplified = [primary, ...accepted].filter(isPresent).filter((value) => !isSimplestRadicalForm(String(value)));
    if (unsimplified.length) {
      errors.push(
        `${display} uses gradingMode "simplestRadicalForm" but its key "${clean(unsimplified[0])}" is not in simplest form (a perfect-power factor under a root, two roots in one term, a root in a denominator, a negative exponent, like terms not combined, or an expression MathMaster cannot read). Simplify the key, or remove the grading mode.`,
      );
    }
  }

  // sidesAsKeyed keeps an equation's sides as keyed (GR17): a key that is not
  // one equation has no sides to keep, and the mode would only refuse more.
  if (modeToken === 'sidesaskeyed') {
    const notEquations = [primary, ...accepted].filter(isPresent).filter((value) => clean(value).split('=').length !== 2);
    if (notEquations.length) {
      errors.push(
        `${display} uses gradingMode "sidesAsKeyed" but its key "${clean(notEquations[0])}" is not one equation. The mode keeps an equation's sides as keyed (y = …); remove it, or key the equation.`,
      );
    }
  }

  if (autoGraded && !runtimeHasGradingKey({ collection, field, primary, accepted })) {
    errors.push(
      `${display} has no runtime-usable grading key. Add the mathematically intended answer/expected value. Unit responses specifically require expected + expectedUnit/unit; accepted lists are not used by that grader.`,
    );
  }

  if (modeToken === 'equivalentexpression') {
    const allKeys = [primary, ...accepted].filter(isPresent).map((value) => clean(value));
    if (allKeys.some((value) => value.includes('='))) {
      errors.push(
        `${display} uses gradingMode "equivalentExpression" for an equation. That grader intentionally refuses equations; use the default equation grader instead.`,
      );
    }
    const formText = [questionPrompt, field.label, field.prompt].map(clean).filter(Boolean).join(' ');
    if (FORM_SPECIFIC.test(formText)) {
      errors.push(
        `${display} asks for a specific algebraic form but uses gradingMode "equivalentExpression", which can accept a different equivalent form. Remove that grading mode so MathMaster preserves the requested form.`,
      );
    }
  }

  // The runtime gives the accepted list precedence over the single key. If they
  // disagree, the visible/intended key can never earn credit.
  if (
    acceptedListHasRuntimePrecedence(collection, field)
    && isPresent(primary)
    && accepted.length
    && !accepted.some((value) => equivalent(field, primary, value))
  ) {
    errors.push(
      `${display} has a primary grading key that is not represented by its ${preferredAccepted} list. The runtime reads the list first, so the declared correct answer could be marked wrong. Remove the stale list or include a mathematically equivalent key.`,
    );
  }

  // GR01: a number field takes one value and refuses a calculation, so a key
  // written as one ("64-6") could never be typed and marked right. Name the
  // two fixes rather than only that the key does not grade itself.
  const calculationKey = fieldAllowsArithmetic(field)
    ? null
    : [primary, ...accepted].find((value) => comparableScalar(value) && isPresent(value) && looksLikeArithmetic(value));
  if (calculationKey) {
    errors.push(
      `${display} is a number field, but its key "${clean(calculationKey)}" is a calculation. A number field takes one value: write the key as that value, or set "allowArithmetic": true when the calculation itself is the answer.`,
    );
  }

  const runtimeSelfGrade = runtimeSelfGradesCanonicalKey({ collection, field, primary, accepted });
  if (runtimeSelfGrade === false && !calculationKey) {
    errors.push(
      `${display} fails MathMaster's runtime self-grade check: the canonical grading key is not accepted by the same grader the student will use. Fix the key/grading metadata before publishing.`,
    );
  }

  if (accepted.length > 1) {
    const unique = dedupeByEquivalence(field, accepted);
    if (unique.length < accepted.length) {
      warnings.push(
        `${display} contains redundant accepted-answer variants that MathMaster already treats as equivalent. Keep only genuinely different correct answers.`,
      );
    }
  }

  const options = optionsForField(field);
  const looksChoice = clean(field.type || field.inputProfile).toLowerCase() === 'choice' || options.length > 0;
  if (looksChoice && autoGraded && (isPresent(primary) || accepted.length)) {
    const keys = collection === 'answerFields'
      ? [primary, ...accepted].filter(isPresent)
      : (accepted.length ? accepted : [primary]);
    const missing = keys.filter((key) => !options.some((option) => equivalent(field, key, option)));
    if (options.length && missing.length === keys.length) {
      errors.push(
        `${display} has no correct key that matches a displayed choice. Students could select every visible option and still be marked wrong.`,
      );
    }
  }

  return { errors, warnings };
};

export const validateQuestionGradingContracts = (question = {}, { label = 'Question' } = {}) => {
  const errors = [];
  const warnings = [];
  if (!isObject(question)) return { errors, warnings };

  FIELD_COLLECTIONS.forEach(([collection, preferredPrimary, preferredAccepted]) => {
    const fields = Array.isArray(question[collection]) ? question[collection] : [];
    fields.forEach((field, index) => {
      const result = validateField(field, {
        collection,
        index,
        preferredPrimary,
        preferredAccepted,
        questionPrompt: question.prompt,
        label,
      });
      errors.push(...result.errors);
      warnings.push(...result.warnings);
    });
  });

  return {
    errors: [...new Set(errors)],
    warnings: [...new Set(warnings)],
  };
};

export const validateAssignmentGradingContracts = (questions = []) => {
  const errors = [];
  const warnings = [];
  asArray(questions).forEach((question, index) => {
    const result = validateQuestionGradingContracts(question, { label: `Question ${index + 1}` });
    errors.push(...result.errors);
    warnings.push(...result.warnings);
  });
  return {
    errors: [...new Set(errors)],
    warnings: [...new Set(warnings)],
  };
};

export default validateQuestionGradingContracts;
