/**
 * THE SERVER'S ANSWER-FORM KEY CHECK, FOR THE CALLABLES THAT TAKE TEACHER KEYS
 * (SERVER-KEY-FORM-CHECK; the owner's Q51 and Q52).
 *
 * commitTeacherQuestionRepair, commitFullAssignmentRepair,
 * createAssignmentContentVersion and seedPathQuestionBank refuse a NEW or
 * CHANGED key written outside the form its box asks for, by the same shared
 * check Pre-Flight's screens run (functions/shared/answerFormKeyCheck.mjs). A
 * stored key resent unchanged is never refused, unless the box's setting
 * itself is new or changed.
 *
 * The check is loaded only when the call carries an answerForm setting
 * somewhere (carriesAnswerFormSetting): a call with none loads nothing, reads
 * nothing more and answers exactly as before. A check that will not load
 * refuses the call with ANSWER_FORM_CHECK_UNAVAILABLE: it never goes on
 * unchecked. Each callable runs the check before its first write, so a
 * refused call writes nothing.
 */

const ANSWER_FORM_CHECK_UNAVAILABLE = "Nothing was changed: MathMaster could not load the check for answer keys written in a set form. Try again.";

const defaultImporter = () => import("../shared/answerFormKeyCheck.mjs");
// A Question Family question is judged as Pre-Flight judges it: on its preview
// (functions/shared/questionFamilyInstance.mjs resolveFamilyPreviewInstance).
const importFamilies = () => import("../shared/questionFamilyInstance.mjs");
let importer = defaultImporter;
let loaded = null;

/** Does anything in this value carry an answerForm setting (so the check has to be loaded)? */
function carriesAnswerFormSetting(value) {
  if (!value || typeof value !== "object") return false;
  if (Array.isArray(value)) return value.some(carriesAnswerFormSetting);
  if (value.answerForm !== undefined && value.answerForm !== null && String(value.answerForm).trim() !== "") return true;
  return Object.values(value).some(carriesAnswerFormSetting);
}

class AnswerFormCheckUnavailable extends Error {
  constructor(cause) {
    super(ANSWER_FORM_CHECK_UNAVAILABLE);
    this.name = "AnswerFormCheckUnavailable";
    this.code = "unavailable";
    this.cause = cause;
  }
}

/** The shared check, loaded once; a load that fails is tried again next call and refuses this one. */
async function loadAnswerFormKeyCheck() {
  if (loaded) return loaded;
  let module;
  let families;
  try {
    [module, families] = await Promise.all([importer(), importFamilies()]);
  } catch (error) {
    throw new AnswerFormCheckUnavailable(error);
  }
  if (!module || typeof module.answerFormKeyProblems !== "function" || typeof families?.resolveFamilyPreviewInstance !== "function") {
    throw new AnswerFormCheckUnavailable(new Error("The answer-form key check loaded without its function."));
  }
  loaded = Object.freeze({ ...module, families });
  return loaded;
}

/**
 * For a call that sends questions to replace stored ones: the check when the
 * call carries an answerForm setting (loaded now, so a failed load refuses
 * before anything is read), else null.
 */
async function answerFormCheckFor(payload) {
  return carriesAnswerFormSetting(payload) ? loadAnswerFormKeyCheck() : null;
}

/**
 * The refusal for these replacements, or null when every key to read is in
 * its form. `pairs` is [{ questionId, question, previous }], `previous` the
 * stored question the replacement is compared with (null for a new one).
 */
function answerFormRefusalFor(check, pairs) {
  if (!check) return null;
  const entries = pairs.flatMap(({ questionId, question, previous }) => (
    questionAnswerFormProblems(check, question, previous || null).map((problem) => ({ problem, questionId }))
  ));
  return entries.length ? check.answerFormRefusal(entries) : null;
}

/** The key of `slot` in the box matching `field` (by id, else by place) among `fields`. */
function slotValue(check, fields, collection, field, index, slot) {
  const list = Array.isArray(fields) ? fields : [];
  const id = String(field?.id || "").trim();
  const seatField = id ? list.find((candidate) => String(candidate?.id || "").trim() === id) : list[index];
  const entry = check.answerFormKeySlotsOf(seatField || {}, ...preferredNames(check, collection)).find((candidate) => candidate.slot === slot);
  return entry ? entry.key : undefined;
}

/**
 * One question's keys to refuse. A Question Family question is a template:
 * which keys are new is decided on the template (against the stored
 * template), and each such key is judged in its place on the question's
 * preview, the question Pre-Flight judges (semanticValidation.js
 * validateQuestionSemantics). A preview that cannot be made leaves the key
 * judged as written.
 */
function questionAnswerFormProblems(check, question, previous) {
  const families = check.families;
  if (!families || !families.isFamilyBackedQuestion(question)) {
    return check.answerFormKeyProblems(question, { previous });
  }
  const preview = families.resolveFamilyPreviewInstance(question);
  const built = preview && !preview.error ? preview.question : null;
  if (!built) return check.answerFormKeyProblems(question, { previous });
  return check.answerFormKeyProblems(question, {
    previous,
    valuesOf: ({ collection, field, index, slot, key }) => {
      const value = slotValue(check, built[collection], collection, field, index, slot);
      return [value === undefined ? key : value];
    },
  });
}

/**
 * The first key of a Path bank question to refuse, or null. A question with a
 * generator or variants is read on the same 8 seats the issue plan draws
 * (samplePathInstances: seeds sample-0 to sample-7), each key in its drawn
 * value; any other question is read as written. `stored` is the bank's
 * document with this id (null for a new one).
 */
function seedAnswerFormProblem(check, generation, document, stored) {
  const drawn = generation.hasPathGenerator(document) || generation.hasPathVariants(document)
    ? generation.samplePathInstances(document, 8).map((entry) => entry.question).filter(Boolean)
    : null;
  const valuesOf = drawn
    ? ({ collection, field, index, slot }) => drawn
      .map((question) => slotValue(check, question?.[collection], collection, field, index, slot))
      .filter((value) => value !== undefined)
    : null;
  const problems = check.answerFormKeyProblems(document, { previous: stored || null, ...(valuesOf ? { valuesOf } : {}) });
  if (!problems.length) return null;
  const problem = problems[0];
  return { ...problem, drawn: problem.drawn ?? problem.key };
}

function preferredNames(check, collection) {
  const entry = check.ANSWER_FORM_KEY_COLLECTIONS.find(([name]) => name === collection);
  return entry ? entry.slice(1) : [];
}

/** Tests only: load the check from somewhere else (a failing import), or back from its own file. */
function setAnswerFormKeyCheckImporterForTests(next) {
  importer = typeof next === "function" ? next : defaultImporter;
  loaded = null;
}

module.exports = {
  ANSWER_FORM_CHECK_UNAVAILABLE,
  AnswerFormCheckUnavailable,
  carriesAnswerFormSetting,
  loadAnswerFormKeyCheck,
  answerFormCheckFor,
  answerFormRefusalFor,
  questionAnswerFormProblems,
  seedAnswerFormProblem,
  setAnswerFormKeyCheckImporterForTests,
};
