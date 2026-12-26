/*
 * WHICH ANSWER KEYS ARE NOT WRITTEN IN THEIR BOX'S FORM (answerForm
 * 'complexStandardForm' or 'fraction'; the owner's Q51 and Q52).
 *
 * The one check the screens and the server share. A box that asks for a form
 * must have every key written in it, or no student could match the key
 * (answerFormRules.mjs answerFormProblem decides what "in the form" means).
 *
 * - The screens: Pre-Flight (src/platform/grading/gradingContract.js) calls
 *   answerFormKeysNotInForm on every key of a box, once the rule is loaded;
 *   it arrives with the rule, re-exported by answerFormGrading.mjs, so it is
 *   on no first-load path.
 * - The server: the four callables that take teacher keys
 *   (commitTeacherQuestionRepair, commitFullAssignmentRepair,
 *   createAssignmentContentVersion, seedPathQuestionBank) call
 *   answerFormKeyProblems with the stored question, so a key that is resent
 *   unchanged is never refused (an assignment whose key predates the rule can
 *   still be saved), unless the box's setting itself is new or changed
 *   (answerFormSettingIsNew), when every key of the box is read.
 *
 * It imports nothing but the rule, and no screen code.
 */
import { answerFormProblem, answerFormRuleOf } from './answerFormRules.mjs';

const clean = (value) => String(value ?? '').trim();
const isPresent = (value) => value !== undefined && value !== null && clean(value) !== '';
const asArray = (value) => (Array.isArray(value) ? value : []);

/** The collections a box can sit in, with the names of its key and its accepted keys. */
export const ANSWER_FORM_KEY_COLLECTIONS = Object.freeze([
  Object.freeze(['answerFields', 'answer', 'acceptedAnswers']),
  Object.freeze(['responseFields', 'expected', 'accepted']),
  Object.freeze(['responses', 'expected', 'accepted']),
]);

/** What a teacher reads for each form. */
export const ANSWER_FORM_DESCRIPTIONS = Object.freeze({
  complexStandardForm: 'a complex number in standard form, a + bi',
  fraction: 'a fraction',
});

/**
 * A box's keys, each with its slot ('primary', or the accepted key's place),
 * chosen as Pre-Flight always has: the first of the preferred key, `answer`,
 * `expected`, `expectedAnswer`, `correctAnswer` that is present, then the
 * preferred accepted list, or the other accepted list when that one is empty.
 */
export const answerFormKeySlotsOf = (field = {}, preferredPrimary = 'answer', preferredAccepted = 'acceptedAnswers') => {
  if (!field || typeof field !== 'object') return [];
  const primary = [field[preferredPrimary], field.answer, field.expected, field.expectedAnswer, field.correctAnswer].find(isPresent);
  const preferred = field[preferredAccepted];
  const alternate = field[preferredAccepted === 'acceptedAnswers' ? 'accepted' : 'acceptedAnswers'];
  const accepted = asArray(preferred).length ? asArray(preferred) : asArray(alternate);
  return [
    ...(isPresent(primary) ? [{ slot: 'primary', key: primary }] : []),
    ...accepted.map((key, index) => ({ slot: index, key })).filter((entry) => isPresent(entry.key)),
  ];
};

/** A box's keys, in Pre-Flight's order. */
export const answerFormKeysOf = (field = {}, preferredPrimary, preferredAccepted) => (
  answerFormKeySlotsOf(field, preferredPrimary, preferredAccepted).map((entry) => entry.key)
);

/** Of these keys, the ones not written in the box's form (none for a box that asks for no form). */
export const answerFormKeysNotInForm = (field = {}, keys = []) => (
  answerFormRuleOf(field)
    ? asArray(keys).filter(isPresent).filter((key) => answerFormProblem(field, String(key), []) !== null)
    : []
);

/**
 * The stored box a sent box is compared with: the one with the same id in the
 * same collection; by position only when the sent box has no id (and the
 * stored box at that place has none either). A box whose id is new, or
 * changed, has no stored box: every key of it is new.
 */
export const storedBoxFor = (previousQuestion, collection, field, index) => {
  const stored = asArray(previousQuestion?.[collection]);
  const id = clean(field?.id);
  if (id) return stored.find((candidate) => clean(candidate?.id) === id) || null;
  const atPlace = stored[index];
  return atPlace && typeof atPlace === 'object' && !clean(atPlace.id) ? atPlace : null;
};

/**
 * Is the box's form setting new or changed against its stored box? Then every
 * key of the box is read, stored ones included (the lanes lead's ruling on
 * the integrator's condition (b)); kept apart so that reading can change alone.
 */
export const answerFormSettingIsNew = (field = {}, storedField = null) => (
  Boolean(answerFormRuleOf(field)) && Boolean(storedField) && clean(storedField.answerForm) !== clean(field.answerForm)
);

/**
 * The keys of a box to read: all of them for a new box or a box whose setting
 * is new; otherwise only the keys not among its stored box's keys. Keys are
 * compared as written, trimmed, and nothing else: "1/2" against a stored
 * "0.5" is a changed key.
 */
export const answerFormKeysToRead = (field = {}, storedField = null, preferredPrimary, preferredAccepted) => {
  const slots = answerFormKeySlotsOf(field, preferredPrimary, preferredAccepted);
  if (!storedField) return slots.map((entry) => ({ ...entry, settingIsNew: false }));
  if (answerFormSettingIsNew(field, storedField)) return slots.map((entry) => ({ ...entry, settingIsNew: true }));
  const stored = new Set(answerFormKeysOf(storedField, preferredPrimary, preferredAccepted).map(clean));
  return slots.filter((entry) => !stored.has(clean(entry.key))).map((entry) => ({ ...entry, settingIsNew: false }));
};

/**
 * Every key of `question` to read that is not written in its box's form, as
 * { collection, index, fieldId, fieldLabel, slot, key, answerForm, settingIsNew }.
 * `previous` is the stored question (null for a new question: every key is
 * read). `valuesOf({ collection, field, index, slot, key })` may give the
 * values to judge in the key's place (the Path's drawn seats); the first that
 * fails is returned as `drawn`.
 */
export const answerFormKeyProblems = (question = {}, { previous = null, valuesOf = null } = {}) => {
  if (!question || typeof question !== 'object') return [];
  const problems = [];
  ANSWER_FORM_KEY_COLLECTIONS.forEach(([collection, preferredPrimary, preferredAccepted]) => {
    asArray(question[collection]).forEach((field, index) => {
      if (!field || typeof field !== 'object' || !answerFormRuleOf(field)) return;
      const storedField = storedBoxFor(previous, collection, field, index);
      answerFormKeysToRead(field, storedField, preferredPrimary, preferredAccepted).forEach((entry) => {
        const values = valuesOf ? valuesOf({ collection, field, index, slot: entry.slot, key: entry.key }) : [entry.key];
        const failing = values.find((value) => answerFormKeysNotInForm(field, [value]).length > 0);
        if (failing === undefined) return;
        problems.push({
          collection,
          index,
          fieldId: clean(field.id) || null,
          fieldLabel: clean(field.label || field.id) || `response ${index + 1}`,
          slot: entry.slot,
          key: String(entry.key),
          ...(valuesOf ? { drawn: String(failing) } : {}),
          answerForm: field.answerForm,
          settingIsNew: entry.settingIsNew,
        });
      });
    });
  });
  return problems;
};

const formOf = (problem) => ANSWER_FORM_DESCRIPTIONS[problem.answerForm] || 'the form this box asks for';

/** The sentence a teacher reads for one key (the repairs and the corrected release). */
export const answerFormKeyRefusal = (problem, questionId) => {
  // A Question Family's key is a template: say what it gives on the question Pre-Flight judges.
  const key = problem.drawn !== undefined && clean(problem.drawn) !== clean(problem.key)
    ? `"${clean(problem.key)}" (which gives "${clean(problem.drawn)}")`
    : `"${clean(problem.key)}"`;
  return problem.settingIsNew
    ? `Question ${clean(questionId)} · ${problem.fieldLabel}: this box now asks for ${formOf(problem)}, and its answer key ${key} is not written that way. Write the key that way, or take the setting off this box, then send it again.`
    : `Question ${clean(questionId)} · ${problem.fieldLabel}: the answer key ${key} is not written as ${formOf(problem)}, which this box asks for. Write the key that way, or take the setting off this box, then send it again.`;
};

/** The sentence for a Path bank question, whose key is a template drawn on the issue plan's seats. */
export const answerFormSeedRefusal = (problem, questionId) => (problem.settingIsNew
  ? `Question ${clean(questionId)} · ${problem.fieldLabel}: this box now asks for ${formOf(problem)}, and its answer key "${clean(problem.key)}" gives "${clean(problem.drawn)}", which is not written that way. Write the key so every version comes out in that form, or take the setting off this box.`
  : `Question ${clean(questionId)} · ${problem.fieldLabel}: the answer key "${clean(problem.key)}" gives "${clean(problem.drawn)}", which is not written as ${formOf(problem)}, as this box asks. Write the key so every version comes out in that form, or take the setting off this box.`);

/** The refusal of a whole call: what the teacher reads, and the details a client can use. */
export const answerFormRefusal = (entries = []) => ({
  message: ['Nothing was changed.', ...entries.map(({ problem, questionId }) => answerFormKeyRefusal(problem, questionId))].join('\n'),
  details: {
    reason: 'answer-form-key',
    problems: entries.map(({ problem, questionId }) => ({
      questionId: clean(questionId),
      collection: problem.collection,
      fieldId: problem.fieldId,
      key: problem.key,
      answerForm: problem.answerForm,
      settingIsNew: problem.settingIsNew,
    })),
  },
});
