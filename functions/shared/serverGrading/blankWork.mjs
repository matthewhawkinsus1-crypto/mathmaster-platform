/*
 * DOES THIS WORK HOLD ANY ANSWER AT ALL?
 *
 * Seventeen tools let a student press Submit before entering anything. The
 * empty work was marked wrong and the try was gone; on an exit ticket that
 * was the student's only try (blank-submit lane, 2026-12). One rule answers
 * the question for the screen and for the server.
 *
 * IT IS A DENY LIST. Anything a student could have entered counts as an
 * answer, unless the tool's declaration names it as something the SCREEN put
 * there: refusing real work is far worse than letting an odd blank through.
 *
 *   an answer      text that is not only spaces, any number (0 is an answer),
 *                  a ticked box (`true`)
 *   not an answer  '', null, false, an empty list or object
 *
 * A tool declares its rule beside its modes (declareTool `blank`):
 *
 *   ignore    the work keys, at any depth, the screen fills by itself: a
 *             sample x, a count of presses, an item's id
 *   opening   (question, mode, work) => work-shaped values fields open with,
 *             where a field opens holding a value the student may change (a
 *             graph that starts at a = 1, h = 0, k = 0). Still holding it is
 *             no answer. Null when the opening already IS the answer.
 *
 * declareTool refuses a declaration without the rule, so a new tool cannot
 * leave it out (tests/platform/blankSubmitSpendsNoTry.test.mjs).
 *
 * Pure and light: the student app's main bundle reads it.
 */

/** The machine-readable reason a refused empty response carries. */
export const BLANK_RESPONSE_REASON = 'blank-response';

/** What a student is told when the server refuses one. */
export const BLANK_RESPONSE_MESSAGE = 'Nothing was entered, so no try was used. Enter an answer first.';

/** The rule of a tool whose screen puts nothing in the work by itself. */
export const ANY_ENTRY = Object.freeze({ ignore: Object.freeze([]), opening: null });

/** A declaration's rule, checked; null when it is missing or unreadable. */
export const readBlankRule = (rule) => {
  if (!rule || typeof rule !== 'object' || !Array.isArray(rule.ignore)) return null;
  if (rule.ignore.some((key) => typeof key !== 'string' || !key)) return null;
  if (rule.opening !== undefined && rule.opening !== null && typeof rule.opening !== 'function') return null;
  return Object.freeze({ ignore: Object.freeze([...rule.ignore]), opening: rule.opening || null });
};

const holdsAnswer = (value, ignored, opening) => {
  if (Array.isArray(value)) return value.some((entry, index) => holdsAnswer(entry, ignored, opening?.[index]));
  if (value && typeof value === 'object') {
    return Object.entries(value).some(([key, entry]) => !ignored.has(key) && holdsAnswer(entry, ignored, opening?.[key]));
  }
  if (opening !== undefined && opening !== null && String(value ?? '').trim() === String(opening).trim()) return false;
  if (typeof value === 'string') return value.trim() !== '';
  if (typeof value === 'number') return Number.isFinite(value);
  return value === true;
};

const openingValues = (rule, question, mode, work) => {
  try {
    return rule.opening?.(question || {}, mode, work) || {};
  } catch {
    // A question whose opening cannot be read never makes real work blank.
    return {};
  }
};

/**
 * Whether raw tool work holds nothing the student entered. Work that is not an
 * object is malformed, not blank: the grader refuses it in its own words.
 */
export const workIsBlank = ({ rule = ANY_ENTRY, question = {}, mode = null, work } = {}) => {
  if (work === null || work === undefined) return true;
  if (typeof work !== 'object' || Array.isArray(work)) return false;
  return !holdsAnswer(work, new Set(rule.ignore), openingValues(rule, question, mode, work));
};
