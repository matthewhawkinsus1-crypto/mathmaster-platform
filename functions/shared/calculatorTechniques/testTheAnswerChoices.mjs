/*
 * G9. TEST THE ANSWER CHOICES, AS EVIDENCE ONLY
 * (docs/plans/2026-12-17-staar-calculator-technique-trainings.md, sections 3
 * and 10 item 1; decision D1).
 *
 * On an ordinary multiple-choice item the student may use the question's
 * graphing calculator to try each choice. When they submit, the browser reads
 * the calculator's state (techniqueObserverBus.js readTechniqueSnapshot; never
 * a key press) and counts how many of the item's numeric choices it shows
 * tried. The attempt keeps one small fact beside calculatorUsed:
 *
 *   supportUsage.calculatorTechniqueEvidence = { techniqueId: 'testTheAnswerChoices', choicesChecked: 1..6 }
 *
 * It is NEVER graded: no grader reads it, and the answer is graded exactly as
 * before. It is kept only while CALCULATOR_TECHNIQUES is on (attemptPolicy.mjs
 * drops it otherwise, as it drops every field it does not name). It is never
 * kept on a secure test: secure work is graded by its own functions, whose
 * support fields are named one by one and do not include it
 * (functions/lib/secureExamItems.js), and the browser never offers the
 * question's graphing calculator under an assessment context
 * (QuestionEngine.jsx graphingCalculatorOffered), so there is nothing to read.
 *
 * A choice counts as tried when the calculator shows it substituted:
 *   - a table whose x values include the choice, or
 *   - a line that is the choice itself as x (x = 4), or
 *   - a line with no x in it that holds the choice in brackets, as a
 *     substitution is written: 3(4) + 2.
 * A bare number in a line tries nothing: in 3(4) + 2 the 2 and the 3 are the
 * equation's own. Nor does a line in x (y = 2x + 4).
 *
 * Pure.
 */
export const TEST_THE_ANSWER_CHOICES = 'testTheAnswerChoices';
export const MAX_CHOICES_CHECKED = 6;

const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);
const list = (value) => (Array.isArray(value) ? value : []);
const CHOICE_PROFILES = /* @__PURE__ */ new Set(['choice', 'multiplechoice', 'multiple-choice', 'select']);
const profileOf = (field = {}) => String(field?.inputProfile ?? field?.inputMode ?? field?.type ?? '').trim().toLowerCase();

/** A plain number as an option shows it ("4", "-2.5", "1/2", "$12"), or null. */
export const choiceNumber = (option) => {
  const raw = isObject(option) ? (option.value ?? option.text ?? option.label ?? option.display) : option;
  const text = String(raw ?? '').replace(/[\s$,]/g, '').replace(/^\\?\(|\\?\)$/g, '');
  if (/^-?\d+(\.\d+)?$/.test(text)) return Number(text);
  const fraction = text.match(/^(-?\d+)\/(\d+)$/);
  if (fraction && Number(fraction[2]) !== 0) return Number(fraction[1]) / Number(fraction[2]);
  return null;
};

/**
 * The item's numeric choices (at most six): a one-field choice item's options,
 * or a multiple-choice item's own `options` (or `choices`); else [].
 */
export const numericChoices = (question = {}) => {
  const fields = list(question?.answerFields);
  const field = fields.length === 1 ? fields[0] : null;
  const options = field && (CHOICE_PROFILES.has(profileOf(field)) || list(field.options).length > 1)
    ? (list(field.options).length ? field.options : list(field.choices))
    : (list(question?.options).length ? question.options : list(question?.choices));
  if (options.length < 2) return [];
  const numbers = options.map(choiceNumber);
  if (numbers.some((value) => value === null || !Number.isFinite(value))) return [];
  return [...new Set(numbers)].slice(0, MAX_CHOICES_CHECKED);
};

const same = (left, right) => Math.abs(left - right) <= 1e-9 * Math.max(1, Math.abs(left), Math.abs(right));
const BRACKETED = /\((-?\d+(?:\.\d+)?(?:\/\d+)?)\)/g;
const lineTries = (text, value) => {
  const line = String(text ?? '').replace(/\s+/g, '');
  if (!line) return false;
  const asX = line.match(/^x=(.+)$/i);
  if (asX) return choiceNumber(asX[1]) !== null && same(choiceNumber(asX[1]), value);
  if (/x/i.test(line)) return false;
  return [...line.matchAll(BRACKETED)].some((match) => {
    const number = choiceNumber(match[1]);
    return number !== null && same(number, value);
  });
};

/** How many of the item's numeric choices the calculator's state shows tried (0..6). */
export const choicesCheckedIn = (question, state) => {
  const choices = numericChoices(question);
  if (!choices.length || !isObject(state)) return 0;
  const lines = list(state.lines).filter((line) => line && line.hidden !== true).slice(0, 40);
  const tableXs = list(state.tables).flatMap((table) => list(table?.x)).slice(0, 400).map(Number).filter(Number.isFinite);
  return choices.filter((value) => tableXs.some((x) => same(x, value)) || lines.some((line) => lineTries(line.text, value))).length;
};

/**
 * The evidence for an attempt, or null when the calculator shows no choice
 * tried. Browser side; the attempt policy re-reads it (techniqueEvidenceOf).
 */
export const testTheAnswerChoicesEvidence = (question, state) => {
  const choicesChecked = choicesCheckedIn(question, state);
  return choicesChecked > 0 ? { techniqueId: TEST_THE_ANSWER_CHOICES, choicesChecked } : null;
};

/** The evidence as the attempt keeps it, bounded, or null: never more than this. */
export const techniqueEvidenceOf = (supportUsage) => {
  const evidence = supportUsage?.calculatorTechniqueEvidence;
  if (!isObject(evidence) || evidence.techniqueId !== TEST_THE_ANSWER_CHOICES) return null;
  const choicesChecked = Math.trunc(Number(evidence.choicesChecked));
  if (!Number.isFinite(choicesChecked) || choicesChecked < 1) return null;
  return { techniqueId: TEST_THE_ANSWER_CHOICES, choicesChecked: Math.min(MAX_CHOICES_CHECKED, choicesChecked) };
};

/** Puts the bounded evidence on a support-usage object the attempt policy built, when there is any. */
export const keepTechniqueEvidence = (target, source) => {
  const evidence = techniqueEvidenceOf(source);
  if (evidence && isObject(target)) target.calculatorTechniqueEvidence = evidence;
  return target;
};
