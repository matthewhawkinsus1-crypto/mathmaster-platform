// The box a lesson question draws for one field, chosen as src/MultiAnswerGrader.jsx
// chooses it (its helpers are not exported, so they are written out here):
// { plain: true } for a plain text box, else { toolProfile, answerFormat } for the
// math editor.
import { answerCandidatesForField, looksLikeFiniteSetNotation } from '../../../src/answerUtils.js';
import { keypadProfileForResponseField } from '../../../src/platform/interaction/interactionContract.js';

const TEXTUAL_MATH_SIGNAL = /[=<>≤≥≠+*/^()[\]{}\\∞π√∪∩]/;
const looksLikePlainLanguageAnswer = (value) => {
  const text = String(value ?? '').trim();
  return Boolean(text) && !TEXTUAL_MATH_SIGNAL.test(text) && /[A-Za-z]/.test(text);
};
const usesSet = (field) => ['type', 'notation', 'inputMode'].some((name) => field?.[name] === 'set')
  || answerCandidatesForField(field).some((value) => looksLikeFiniteSetNotation(value));
const usesInequality = (field) => ['type', 'notation', 'inputMode'].some((name) => field?.[name] === 'inequality')
  || /inequalit/i.test(String(field?.label || field?.prompt || ''))
  || answerCandidatesForField(field).some((value) => /[<>≤≥]/.test(String(value)));
const usesPlainText = (field) => {
  if (field?.type === 'text' || field?.inputMode === 'text') return true;
  if (field?.type === 'math' || field?.inputMode === 'math') return false;
  const accepted = answerCandidatesForField(field);
  return accepted.length > 0 && accepted.every(looksLikePlainLanguageAnswer);
};

export const lessonBoxOf = (field) => {
  if (usesPlainText(field)) return { plain: true };
  return {
    toolProfile: field.toolProfile || (usesSet(field) ? 'set' : usesInequality(field) ? 'inequality' : keypadProfileForResponseField(field) || 'basic'),
    answerFormat: field.answerFormat || field.inputContract?.format || field.notation || field.inputMode || (usesInequality(field) ? 'inequality' : ''),
  };
};
