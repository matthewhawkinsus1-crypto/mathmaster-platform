/*
 * WHAT A STUDENT'S RESPONSE IS, AND WHETHER THE SERVER CAN MARK IT.
 *
 * No grader is imported here, nor by anything this imports. The code that saves
 * a student's answer (responseCheckpoint.js) is in the first load, before Home,
 * and needs these; the graders (ordinaryResponseGrading.mjs, which gives out the
 * same names) come with the question.
 */
import { pairKeyReader } from './pairKeyReader.mjs';
import { stepFieldsFromAnswers } from './showTheStepFields.mjs';
import { TYPED_ANSWER_WIRE_LENGTH } from './typedEntryGuard.mjs';

const text = (value) => String(value ?? '');
const filled = (value) => text(value).trim() !== '';
const list = (value) => (Array.isArray(value) ? value : []);

/** Does the reader of pair keys (answerUtils.orderedPairKey) read this one? */
const PLAIN_NUMBER = /^-?(?:\d+(?:\.\d+)?|\.\d+)$/;
const isPairKey = (key) => {
  if (Array.isArray(key)) {
    if (key.length !== 2 || !key.every((entry) => (typeof entry === 'number' ? Number.isFinite(entry) : typeof entry === 'string'))) return false;
    if (key.every((entry) => typeof entry === 'number' || PLAIN_NUMBER.test(entry.trim()))) return true;
  } else if (typeof key !== 'string') return false;
  // Text, or a coordinate such as `1/2`: the graders' own reader decides. Every
  // question on a screen, and every grader, has loaded it. Before it has, the
  // work is saved: the server asks again before it marks anything.
  return pairKeyReader.read ? Boolean(pairKeyReader.read(key)) : true;
};

/** A system's key as authored, `solution` before `answer`; an { x, y } record as a pair. */
export const systemKeyCandidates = (question = {}) => [question.solution, question.answer].map((key) => (
  key && typeof key === 'object' && !Array.isArray(key) && key.x !== undefined && key.y !== undefined
    ? [key.x, key.y]
    : key
));

/** Is every one of a table's boxes filled? (gradeTableResponse's `isComplete`.) */
export const tableIsFilled = (keys, responsesByKey = {}) => keys.length > 0 && keys.every((key) => filled(responsesByKey?.[key]));

/*
 * WHICH QUESTIONS THE SERVER CAN MARK WITHOUT THE BROWSER.
 *
 * A deadline finalizer has the STORED question, not the question the student
 * actually saw. Those are the same document only while delivery is an identity
 * transform. They stop being the same as soon as the question is generated,
 * has variants to choose between, or carries auto-differentiation band
 * profiles that can replace the answer key — so those are excluded rather than
 * guessed at. See docs/handoffs/RESPONSE_CHECKPOINT_COMPATIBILITY.md.
 */
export const SERVER_GRADEABLE_QUESTION_TYPES = Object.freeze([
  'literal',
  'multiAnswer',
  'orderedPair',
  'system',
  'table',
]);

/** Types this module can mark at all, including ones only the browser uses. */
export const ORDINARY_GRADEABLE_QUESTION_TYPES = Object.freeze([
  ...SERVER_GRADEABLE_QUESTION_TYPES,
  'fraction',
  'numberLine',
]);

const hasAnswerKey = (question = {}) => {
  switch (question?.type) {
    case 'literal':
      return list(question.acceptedAnswers).length > 0;
    case 'multiAnswer':
      return list(question.answerFields).some((field) => field?.id);
    case 'orderedPair': {
      // A key stored as pair text, '(2,3)', is a key too (orderedPairKey,
      // student pass 3 wave 7): without this the server never marked it.
      const pair = question.answer || question.solution;
      return Array.isArray(pair) || isPairKey(pair);
    }
    case 'system':
      return systemKeyCandidates(question).some(isPairKey);
    case 'table':
      return Object.keys(question?.table?.answers || {}).length > 0;
    default:
      return false;
  }
};

/**
 * Can the deadline finalizer mark this authored question on the server?
 *
 * Fails closed with a machine-readable reason, which the checkpoint writer
 * records and the compatibility matrix documents.
 */
export const serverGradingSupport = (question) => {
  if (!question || typeof question !== 'object') return { supported: false, reason: 'missing-question' };
  if (question.secure === true) return { supported: false, reason: 'secure-question' };
  if (question.teacherExcluded === true) return { supported: false, reason: 'teacher-excluded' };
  const type = text(question.type);
  if (!SERVER_GRADEABLE_QUESTION_TYPES.includes(type)) return { supported: false, reason: `unsupported-type:${type || 'unknown'}` };
  // A generated question is instantiated per student from a seed the server
  // does not re-run. Marking the template against an instance answer is worse
  // than not marking it at all.
  if (question.generator && typeof question.generator === 'object') return { supported: false, reason: 'generated-question' };
  // A Question Family slot is a template too: what the student answered is
  // the instance rebuilt from their delivery pin (questionFamilyGrading.mjs),
  // never whatever key the template itself may carry.
  if (question.questionFamily && typeof question.questionFamily === 'object') return { supported: false, reason: 'family-template' };
  if (list(question.variants).length > 0) return { supported: false, reason: 'variant-selection' };
  // `auto` differentiation swaps in a band profile that may carry its own
  // answer key, so the stored question is not the delivered question.
  if (text(question?.differentiation?.mode) === 'auto') return { supported: false, reason: 'adaptive-band-profile' };
  if (!hasAnswerKey(question)) return { supported: false, reason: 'no-answer-key' };
  return { supported: true, reason: null };
};

/* ---------------------------------------------------------------------------
 * The normalized checkpoint response.
 *
 * This is what crosses the durable boundary. It is the student's raw work and
 * the structure needed to reproduce marking — never an answer key, never a
 * verdict. `fields` keeps the part identity multipart questions need; it holds
 * the response only.
 * ------------------------------------------------------------------------- */

const SCALAR_TYPES = new Set(['literal', 'fraction', 'orderedPair', 'system', 'numberLine']);
const FIELD_TYPES = new Set(['multiAnswer', 'table']);

export const normalizeOrdinaryResponse = ({ question, answerState } = {}) => {
  const type = text(question?.type);
  const parts = list(answerState?.parts);
  if (FIELD_TYPES.has(type)) {
    return {
      kind: 'fields',
      type,
      value: '',
      fields: [
        ...parts.map((part, index) => ({
          id: text(part?.id ?? `part-${index + 1}`),
          // One past the limit, so that the server can refuse an over-long box
          // (typedEntryGuard.mjs TYPED_ANSWER_WIRE_LENGTH).
          value: text(part?.response).slice(0, TYPED_ANSWER_WIRE_LENGTH),
          isComplete: part?.isComplete === true,
        })),
        // SP-4: the step a part's checkpoint asked for, as the student left
        // it. Work for a teacher to see; no grader reads it
        // (showTheStepFields.mjs).
        ...(type === 'multiAnswer' ? stepFieldsFromAnswers(question, answerState?.responseKey) : []),
      ],
    };
  }
  return {
    kind: SCALAR_TYPES.has(type) ? 'scalar' : 'opaque',
    type,
    value: text(answerState?.responseKey).slice(0, 2000),
    fields: [],
  };
};

/** True when a normalized response carries no student work at all. */
export const responseIsBlank = (response) => {
  if (!response || typeof response !== 'object') return true;
  if (response.kind === 'fields') return !list(response.fields).some((field) => filled(field?.value));
  return !filled(response.value);
};
