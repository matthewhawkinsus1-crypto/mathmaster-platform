/*
 * THE FORM A BOX ASKS FOR, LOADED WHEN SUCH A BOX IS ON A SCREEN (answerForm
 * 'complexStandardForm' or 'fraction'; the owner's Q51 and Q52).
 *
 * The rule (functions/shared/answerFormRules.mjs) and the marking step
 * (answerFormGrading.mjs) are on no first-load path. A screen with a box that
 * asks for a form loads them when it mounts, as a question with a
 * followThrough part loads its rules (useFollowThroughRules.js). Until they
 * are in, an entry in such a box is held back with ANSWER_FORM_LOADING, so it
 * cannot be checked or sent unjudged; if they fail to load, the box stays held
 * and they are tried again. A box without the setting never waits and loads
 * nothing.
 */
import { useEffect, useState } from 'react';

// The same list as answerFormRules.mjs ANSWER_FORM_RULES
// (tests/platform/answerFormRules.test.mjs keeps the two the same).
export const ANSWER_FORM_SETTINGS = Object.freeze(['complexStandardForm', 'fraction']);
export const ANSWER_FORM_LOADING = 'One moment: getting this box ready to check your answer.';
export const asksForAnswerForm = (field) => ANSWER_FORM_SETTINGS.includes(field?.answerForm);

let loaded = null;
let loading = null;
export const loadedAnswerForms = () => loaded;
export const loadAnswerForms = (load = () => import('../../../functions/shared/answerFormGrading.mjs')) => {
  loading ||= load().then((rules) => { loaded = rules; return rules; }, (error) => { loading = null; throw error; });
  return loading;
};

/** The sentence that holds this entry back for its box's form: the rule's, or ANSWER_FORM_LOADING until the rule is in. */
export const answerFormHold = (field, value, keys = []) => {
  if (!asksForAnswerForm(field) || !String(value ?? '').trim()) return '';
  return loaded ? loaded.answerFormMessage(field, value, keys) : ANSWER_FORM_LOADING;
};

/**
 * A marked response with the form applied (answerFormGrading.mjs
 * withAnswerForms). Until the rule is in, a part in a box that asks for a form
 * is not reported right, nor is the question (its entry is held, so nothing
 * is sent); a question with no such box comes back as it came.
 */
export const withAnswerFormsApplied = (question, outcome) => {
  if (loaded) return loaded.withAnswerForms(question, outcome);
  const fields = Array.isArray(question?.answerFields) ? question.answerFields : [];
  const waiting = new Set(fields.filter(asksForAnswerForm).map((field) => field.id));
  if (!waiting.size || !Array.isArray(outcome?.parts)) return outcome;
  return {
    ...outcome,
    isCorrect: false,
    parts: outcome.parts.map((part) => (waiting.has(part?.id) ? { ...part, isCorrect: false, credit: 0 } : part)),
  };
};

/** React: loads the rule when a box that asks for a form is on screen, and renders again when it is in. */
export const useAnswerFormRules = (fields) => {
  const needed = (Array.isArray(fields) ? fields : []).some(asksForAnswerForm);
  const [rules, setRules] = useState(() => (needed ? loaded : null));
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!needed || rules) return undefined;
    let live = true;
    loadAnswerForms().then(
      (module) => { if (live) setRules(module); },
      // Not loaded (a dropped connection): tried again shortly; until then
      // the box stays held, never checked without the rule.
      () => { if (live) setTimeout(() => { if (live) setAttempt((count) => count + 1); }, 3000); },
    );
    return () => { live = false; };
  }, [needed, rules, attempt]);
  return needed ? { rules, pending: !rules } : { rules: null, pending: false };
};
