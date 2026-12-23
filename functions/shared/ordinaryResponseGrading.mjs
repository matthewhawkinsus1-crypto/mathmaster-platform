/*
 * THE ORDINARY MATHMASTER GRADING CONTRACT.
 *
 * One definition of "is this student response correct", used by three callers:
 *
 *   1. the browser grader components, while the student works;
 *   2. the Cloud Functions deadline finalizer, with no browser open;
 *   3. the tests.
 *
 * That shared-ness is the whole point. A response checkpoint carries the
 * student's RAW response and nothing about correctness, so the only thing that
 * can make a deadline auto-submit agree with a manual Submit is both of them
 * running this file against the same authoritative question.
 *
 * NOTHING HERE MAY READ A CLIENT VERDICT. Every function takes the authored
 * question (which holds the answer key) and the student's raw response. If a
 * caller has an `isCorrect` in hand, it is an output of this module or it is
 * not authoritative.
 */
import { sameLiteralFormula } from './literalFormulaEquivalence.mjs';
import {
  compareMathAnswer,
  compareOrderedPair,
  matchesAnyAnswer,
  matchesAnyNumberWithThousandsSeparators,
  matchesFieldAnswer,
  looksLikeOrderedPair,
  normalizeMathAnswer,
  orderedPairKey,
  parseOrderedPair,
  sameOrderedPairCoordinate,
} from './answerUtils.mjs';
import {
  FRACTION_QUESTION_SHAPES,
  fractionAnswerCandidates,
  fractionAnswerRequiresLowestTerms,
  fractionQuestionShape,
  fractionSumAnswerKey,
  isWrittenInLowestTerms,
  sameWrittenNumber,
} from './fractionAnswer.mjs';
import { numericSetCredit } from './numericSetCredit.mjs';
import { withLineFormPolicy } from './lineFormPolicy.mjs';
import { withImproperFractionPolicy } from './improperFractionPolicy.mjs';
import { TYPED_ANSWER_WIRE_LENGTH, refusesTypedEntry, withoutTrailingFullStop } from './typedEntryGuard.mjs';
import { stepFieldsFromAnswers } from './showTheStepFields.mjs';

const text = (value) => String(value ?? '');
const filled = (value) => text(value).trim() !== '';
const list = (value) => (Array.isArray(value) ? value : []);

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
      return Array.isArray(pair) || Boolean(orderedPairKey(pair));
    }
    case 'system':
      return Boolean(systemSolutionKey(question));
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
 * Per-type contracts. Each takes the authored question and the raw response,
 * and returns the same shape the runtime answer state uses.
 * ------------------------------------------------------------------------- */

export const gradeLiteralResponse = (question = {}, rawAnswer) => {
  const answer = text(rawAnswer);
  const accepted = list(question.acceptedAnswers);
  const isComplete = answer.trim() !== '';
  // A literal answer is one value, so `8,050` for a key of 8050 (or the
  // reverse) is the same number. matchesAnyAnswer itself stays comma-literal
  // because multiAnswer list fields reach it too.
  // (An unfinished or over-long entry is never right: typedEntryGuard.mjs.
  // Each grader here asks, because not every reader below goes through
  // matchesFieldAnswer or sameValue: a grouped number and a pair are read
  // by their own parsers.)
  const isCorrect = isComplete && !refusesTypedEntry(answer, accepted) && (matchesAnyAnswer(answer, accepted)
    || matchesAnyNumberWithThousandsSeparators(answer, accepted)
    // The same formula written another way (literalFormulaEquivalence.mjs).
    || accepted.some((key) => sameLiteralFormula(answer, key, question.solveFor)));
  return {
    isComplete,
    isCorrect,
    parts: [{
      id: 'literal',
      // A question compiled from a solveLiteral action without solveFor names
      // no variable: its part is "Your answer", never "Expression for undefined"
      // (a miss reads "Focus on: …" with this label).
      label: text(question.solveFor).trim() ? `Expression for ${text(question.solveFor).trim()}` : 'Your answer',
      isComplete,
      isCorrect,
      response: answer,
    }],
  };
};

/*
 * A fraction question whose author wrote the answer is graded against THAT
 * answer, never against numbers the generator drew (the three shapes are
 * defined in fractionAnswer.mjs).
 *
 * The right value is necessary. When the author's own answer is in lowest
 * terms it is not sufficient: 6/8 and 0.75 are worth 3/4, but they are not
 * what "a fraction in lowest terms" asked for. So the response must also be
 * written in lowest terms — unless the author listed that very form (a
 * teacher may accept 6/8 on purpose). A key drawn from a template (a
 * Question Family version, say) is always held to this, its own key counting
 * as a listed form (`fractionAnswerRequiresLowestTerms`).
 */
const matchesAuthoredFractionAnswer = (question, answer) => {
  const candidates = fractionAnswerCandidates(question);
  if (!candidates.some((candidate) => compareMathAnswer(answer, candidate))) return false;
  if (!fractionAnswerRequiresLowestTerms(question)) return true;
  if (isWrittenInLowestTerms(answer)) return true;
  return candidates.some((candidate) => (
    sameWrittenNumber(answer, candidate)
    || normalizeMathAnswer(answer) === normalizeMathAnswer(candidate)
  ));
};

export const gradeFractionResponse = (question = {}, rawAnswer) => {
  // One trailing full stop is not part of the answer (Q30a, typedEntryGuard.mjs).
  const answer = text(withoutTrailingFullStop(text(rawAnswer), fractionAnswerCandidates(question).map(text)));
  const shape = fractionQuestionShape(question);
  // A drill, and an authored sum, keep the rule drills have always had: any
  // answer worth the sum. An authored sum may arrive before generation has
  // filled in its key, so the key is derived from its operands when missing.
  const key = shape === FRACTION_QUESTION_SHAPES.OPERANDS ? fractionSumAnswerKey(question) : question;
  const isComplete = answer !== '';
  const isCorrect = isComplete && !refusesTypedEntry(answer, fractionAnswerCandidates(question)) && (shape === FRACTION_QUESTION_SHAPES.AUTHORED_ANSWER
    ? matchesAuthoredFractionAnswer(question, answer)
    : compareMathAnswer(answer, `\\frac{${key?.ansNum}}{${key?.ansDen}}`));
  return {
    isComplete,
    isCorrect,
    parts: [{ id: 'fraction', label: 'Fraction answer', isComplete, isCorrect, response: answer }],
  };
};

// The key as [x, y], from an array or from pair text such as '(2,3)'
// (answerUtils.orderedPairKey, student pass 3 wave 7). A key that is not a
// pair stays as it was and can match nothing — Pre-Flight refuses it.
export const gradeOrderedPairResponse = (question = {}, rawAnswer) => {
  const authoredPair = question.answer || question.solution;
  const expectedPair = orderedPairKey(authoredPair) || authoredPair;
  // One trailing full stop is not part of the answer (Q30a, typedEntryGuard.mjs).
  const pair = withoutTrailingFullStop(text(rawAnswer));
  const parsed = parseOrderedPair(pair);
  // A pair with a root in a coordinate is not two plain numbers, but it is a
  // complete answer to a key that has one.
  const exactKey = Array.isArray(expectedPair) && expectedPair.some((coordinate) => typeof coordinate === 'string');
  const isComplete = Boolean(parsed) || (exactKey && looksLikeOrderedPair(pair));
  const refused = refusesTypedEntry(pair);
  const xCorrect = isComplete && !refused && sameOrderedPairCoordinate(pair, expectedPair, 0);
  const yCorrect = isComplete && !refused && sameOrderedPairCoordinate(pair, expectedPair, 1);
  const isCorrect = !refused && compareOrderedPair(pair, expectedPair);
  return {
    isComplete,
    isCorrect,
    parsed,
    expectedPair,
    parts: [
      { id: 'ordered-x', label: 'x-coordinate', isComplete, isCorrect: xCorrect, response: parsed?.[0] ?? text(rawAnswer) },
      { id: 'ordered-y', label: 'y-coordinate', isComplete, isCorrect: yCorrect, response: parsed?.[1] ?? text(rawAnswer) },
    ],
  };
};

/*
 * A system's key as [x, y]. The type catalog's own example keys it as
 * `answer: { x: 2, y: 5 }` and the V5 compiler writes `answer`, but only an
 * array in `solution` was read, so a system keyed { x, y } was wrong for
 * every answer and the server never marked it (GR31). Either field, as an
 * array, an { x, y } record or pair text.
 */
export const systemSolutionKey = (question = {}) => {
  for (const key of [question.solution, question.answer]) {
    const pairOf = key && typeof key === 'object' && !Array.isArray(key) && key.x !== undefined && key.y !== undefined
      ? [key.x, key.y]
      : key;
    const pair = orderedPairKey(pairOf);
    if (pair) return pair;
  }
  return null;
};

export const gradeSystemResponse = (question = {}, rawAnswer) => {
  const solution = systemSolutionKey(question);
  // One trailing full stop is not part of the answer (Q30a, typedEntryGuard.mjs).
  const pair = withoutTrailingFullStop(text(rawAnswer));
  const parsed = parseOrderedPair(pair);
  const isComplete = Boolean(parsed);
  const refused = refusesTypedEntry(pair);
  const xCorrect = Boolean(parsed) && !refused && Math.abs(parsed[0] - Number(solution?.[0])) <= 1e-9;
  const yCorrect = Boolean(parsed) && !refused && Math.abs(parsed[1] - Number(solution?.[1])) <= 1e-9;
  const isCorrect = !refused && compareOrderedPair(pair, solution);
  return {
    isComplete,
    isCorrect,
    parsed,
    parts: [
      { id: 'system-x', label: 'x-coordinate', isComplete, isCorrect: xCorrect, response: parsed?.[0] ?? text(rawAnswer) },
      { id: 'system-y', label: 'y-coordinate', isComplete, isCorrect: yCorrect, response: parsed?.[1] ?? text(rawAnswer) },
    ],
  };
};

export const gradeNumberLineResponse = (question = {}, selectedPoint) => {
  const selected = selectedPoint === null || selectedPoint === undefined || selectedPoint === '' ? null : Number(selectedPoint);
  const isComplete = selected !== null && Number.isFinite(selected);
  const isCorrect = isComplete && selected === Number(question.target);
  return {
    isComplete,
    isCorrect,
    parts: [{ id: 'number-line', label: 'Selected point', isComplete, isCorrect, response: selected ?? '' }],
  };
};

/** The authored fields of a multi-answer question, in authored order. */
export const multiAnswerFields = (question = {}) => list(question.answerFields).filter((field) => field?.id);

/*
 * SP-3: a part that builds on an earlier one (followThrough) also takes the
 * answer keyed to the student's own earlier value. The rules that key it are
 * in followThrough.mjs, which the caller hands in as `followThrough` (the
 * server's graders import them; a screen loads them only for a question that
 * has such a part): they return the fields with that key among each part's
 * accepted answers, and the label the student read. Without them such a part
 * is never marked and the question is not complete, so it cannot be submitted
 * and gradeOrdinaryResponse does not mark it (incomplete-response): the screen
 * and the server cannot disagree. Any other question is marked exactly as
 * before.
 */
export const gradeMultiAnswerResponse = (question = {}, responsesById = {}, { followThrough } = {}) => {
  const authored = multiAnswerFields(question);
  const pending = !followThrough && authored.some((field) => field.followThrough);
  const fields = followThrough ? followThrough.withFollowThroughKeys(authored, responsesById, numericSetCredit) : authored;
  const parts = fields.map((field) => {
    const response = text(responsesById?.[field.id]);
    // GR03: a line field whose question asks for no form takes any equation
    // of its line, read from the question's own words (lineFormPolicy.mjs).
    // The screen hands this the whole question too, so both agree.
    const isCorrect = response.trim() !== '' && !(pending && field.followThrough) && matchesFieldAnswer(response, withImproperFractionPolicy(question, withLineFormPolicy(question, field)));
    return {
      id: field.id,
      label: field.label || field.id,
      isComplete: response.trim() !== '',
      // Expression equivalence is deliberately opt-in at the field level.
      // That fixes MathLive serialization differences without making
      // form-sensitive tasks (factoring, vertex form, etc.) overly permissive.
      isCorrect,
      credit: field.equivalence === 'numericSet' && field.partialCredit === 'matchedElements'
        ? numericSetCredit(response, field.answer, field.numericTolerance) : isCorrect ? 1 : 0,
      weight: Number.isFinite(Number(field.scoreWeight)) && Number(field.scoreWeight) > 0
        ? Math.min(20, Number(field.scoreWeight))
        : 1,
      response,
    };
  });
  const isComplete = !pending && parts.length > 0 && parts.every((part) => part.isComplete);
  return { isComplete, isCorrect: isComplete && parts.every((part) => part.isCorrect), parts };
};

/**
 * Every cell of a table a student may type in.
 *
 * A cell can be editable without being graded HERE: when a student fills a
 * table from the function they themselves wrote, there is no key at this level.
 * `answers` means "editable and graded here", `blanks` means "editable, graded
 * elsewhere".
 */
export const tableEditableKeys = (question = {}) => {
  const table = question?.table && typeof question.table === 'object' && !Array.isArray(question.table) ? question.table : {};
  const answers = table.answers || {};
  const blanks = list(table.blanks).map((key) => String(key));
  const seen = new Set();
  return [...Object.keys(answers), ...blanks].filter((key) => {
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

export const gradeTableResponse = (question = {}, responsesByKey = {}) => {
  const table = question?.table && typeof question.table === 'object' && !Array.isArray(question.table) ? question.table : {};
  const answers = table.answers || {};
  const parts = tableEditableKeys(question).map((key) => {
    const response = text(responsesByKey?.[key]);
    const graded = Object.prototype.hasOwnProperty.call(answers, key);
    return {
      id: key,
      label: `Table blank ${key}`,
      graded,
      isComplete: response.trim() !== '',
      isCorrect: graded && response.trim() !== '' && !refusesTypedEntry(response, answers[key]) && (compareMathAnswer(response, answers[key])
        || matchesAnyNumberWithThousandsSeparators(response, [answers[key]])),
      response,
    };
  });
  const gradedParts = parts.filter((part) => part.graded);
  const isComplete = parts.length > 0 && parts.every((part) => part.isComplete);
  // Correctness is claimed only for the cells this contract holds a key for.
  // A table with no keys reports itself complete and stays silent about
  // correct, rather than reporting a filled-in table as wrong.
  return {
    isComplete,
    isCorrect: isComplete && gradedParts.length > 0 && gradedParts.every((part) => part.isCorrect),
    gradedHere: gradedParts.length > 0,
    parts,
  };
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

const responsesFromFields = (response = {}) => Object.fromEntries(
  list(response.fields).map((field) => [text(field?.id), text(field?.value)]),
);

/** True when a normalized response carries no student work at all. */
export const responseIsBlank = (response) => {
  if (!response || typeof response !== 'object') return true;
  if (response.kind === 'fields') return !list(response.fields).some((field) => filled(field?.value));
  return !filled(response.value);
};

/**
 * Mark a checkpointed response against the AUTHORITATIVE question.
 *
 * The single entry point the deadline finalizer uses. It never consults any
 * field the student could have written other than the response itself.
 */
export const gradeOrdinaryResponse = ({ question, response, followThrough } = {}) => {
  const support = serverGradingSupport(question);
  if (!support.supported) return { graded: false, reason: support.reason, isComplete: false, isCorrect: false, parts: [] };
  if (responseIsBlank(response)) return { graded: false, reason: 'blank-response', isComplete: false, isCorrect: false, parts: [] };

  const type = text(question.type);
  let outcome;
  if (type === 'literal') outcome = gradeLiteralResponse(question, response.value);
  else if (type === 'orderedPair') outcome = gradeOrderedPairResponse(question, response.value);
  else if (type === 'system') outcome = gradeSystemResponse(question, response.value);
  else if (type === 'multiAnswer') outcome = gradeMultiAnswerResponse(question, responsesFromFields(response), { followThrough });
  else if (type === 'table') outcome = gradeTableResponse(question, responsesFromFields(response));
  else return { graded: false, reason: `unsupported-type:${type}`, isComplete: false, isCorrect: false, parts: [] };

  if (!outcome.isComplete) return { graded: false, reason: 'incomplete-response', isComplete: false, isCorrect: false, parts: outcome.parts };
  return { graded: true, reason: null, ...outcome };
};
