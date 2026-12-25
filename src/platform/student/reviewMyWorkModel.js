import { EXIT_TICKET } from './studentWords.js';
import { LATE_ANSWER_TEXT } from './lateAnswerReviewWords.js';
import { WAITING_FOR_TEACHER } from './lateAnswerWords.js';
import { getStoredAssignmentQuestions } from '../contract/storedAssignmentV5.js';
import { getIncludedQuestionIndices } from '../../assignmentLifecycle.js';

/*
 * REVIEW MY WORK — what the student sees for each question of a closed
 * assignment: their own answer, how it went, the teacher's reason when a grade
 * was changed, and the question whose worked solution to show.
 *
 * Every row comes from the server (functions/lib/reviewMyWork.js, callable
 * loadMyReviewWork), which alone decides whether this assignment is closed for
 * this student and its feedback released. The browser never builds a row from
 * its own copy of the assignment: with no server rows there is nothing to show,
 * so no solution can appear while the work can still be answered. The stored
 * question is used only to fill in a solution the server vouched for
 * (`solutionSource` 'delivered', 'family' or 'assignment').
 */

export const REVIEW_OUTCOME = Object.freeze({
  CORRECT: 'correct',
  PARTIAL: 'partial',
  INCORRECT: 'incorrect',
  NOT_ANSWERED: 'notAnswered',
  EXCUSED: 'excused',
});

// Plain, short, never alarming.
export const OUTCOME_LABEL = Object.freeze({
  [REVIEW_OUTCOME.CORRECT]: 'Correct',
  [REVIEW_OUTCOME.PARTIAL]: 'Partly correct',
  // The assignment is closed: there is no "yet" (release-candidate QA m9).
  [REVIEW_OUTCOME.INCORRECT]: 'Not correct',
  [REVIEW_OUTCOME.NOT_ANSWERED]: 'Not answered',
  [REVIEW_OUTCOME.EXCUSED]: 'Excused',
});

// The grader's mark on one part of a multi-part answer (functions/lib/reviewMyWork.js PART_VERDICT).
export const PART_VERDICT = Object.freeze({
  CORRECT: 'correct',
  PARTIAL: 'partial',
  INCORRECT: 'incorrect',
  NOT_ANSWERED: 'notAnswered',
});

export const PART_VERDICT_LABEL = Object.freeze({
  [PART_VERDICT.CORRECT]: 'Correct',
  [PART_VERDICT.PARTIAL]: 'Partly correct',
  [PART_VERDICT.INCORRECT]: 'Not correct',
  [PART_VERDICT.NOT_ANSWERED]: 'Not answered',
});

export const NO_ANSWER_TEXT = 'No answer recorded';
export const RECORDED_WORK_TEXT = 'Your work on this question was a graph or a diagram, so it is not repeated here. It was saved with your answer.';
export const SOLUTION_UNAVAILABLE_TEXT = 'The worked solution for your version of this question is not available.';
export const LOAD_ERROR_TEXT = 'Your answers could not be loaded right now. Try again.';

/*
 * WHY THE PANEL IS EMPTY (student pass 3, NAV-1).
 *
 * The server refuses on purpose — not closed for the whole class yet (a
 * classmate's extra time), feedback held, put away — and says so in words
 * written for the student (functions/lib/reviewMyWork.js). Those refusals are
 * shown as they are, with no "Try again": pressing it for days changes
 * nothing. Only a failure to reach the server keeps the retry line. A refusal
 * the server marks `details.retry` (it could not check the class right now)
 * keeps its own words and the retry button.
 */
const REFUSAL_CODES = new Set(['failed-precondition', 'permission-denied', 'not-found', 'invalid-argument']);
export const SIGN_IN_AGAIN_TEXT = 'Sign in again to see your answers and solutions.';

export const describeReviewLoadError = (error) => {
  const code = String(error?.code || '').replace(/^functions\//, '');
  const message = typeof error?.message === 'string' ? error.message.trim() : '';
  const details = isObject(error?.details) ? error.details : {};
  // A bare code ("internal", "failed-precondition") is not a sentence.
  const sentence = message && /\s/.test(message) && message.length <= 300 ? message : '';
  // Signed out underneath the page: the server's sentence names another screen.
  if (code === 'unauthenticated') return { kind: 'refused', text: SIGN_IN_AGAIN_TEXT, retry: false };
  if (REFUSAL_CODES.has(code) && sentence) {
    return { kind: 'refused', text: sentence, retry: details.retry === true };
  }
  return { kind: 'network', text: LOAD_ERROR_TEXT, retry: true };
};

// functions/lib/reviewMyWork.js SOLUTION_SOURCE, minus 'unavailable'.
const SOLUTION_SOURCES_SHOWN = new Set(['delivered', 'family', 'assignment']);

const SECTION_ROLE_LABEL = Object.freeze({
  warmup: 'Warm-Up',
  classwork: 'Classwork',
  practice: 'Practice',
  dol: EXIT_TICKET,
  quiz: 'Quiz',
  review: 'Review',
  test: 'Test',
});

const list = (value) => (Array.isArray(value) ? value : []);
const isObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

/** True when a typed answer should be drawn as mathematics rather than plain text. */
export const looksLikeMath = (text) => {
  const value = String(text ?? '').trim();
  if (!value) return false;
  if (value.includes('$')) return false; // already delimited prose: MathText splits it itself
  return /\\[A-Za-z]+|[\^_{}]|\d\s*\/\s*\d|[≤≥≠√π]/.test(value);
};

const primitiveText = (value) => (typeof value === 'string' ? value.trim()
  : typeof value === 'number' || typeof value === 'boolean' ? String(value) : null);

const textOf = (value) => {
  if (value === null || value === undefined) return '';
  const plain = primitiveText(value);
  if (plain !== null) return plain;
  // A list of plain values (a sequence's terms, a set): written as a list.
  if (Array.isArray(value) && value.length && value.every((entry) => primitiveText(entry) !== null)) {
    return value.map(primitiveText).filter(Boolean).join(', ');
  }
  // A wrapped plain value ({ value }, { text }, { latex }, { answer }).
  if (isObject(value)) {
    for (const key of ['text', 'value', 'latex', 'answer']) {
      const inner = primitiveText(value[key]);
      if (inner) return inner;
    }
  }
  return null; // structured (a graph, a sort): not text
};

const answerLine = (value) => {
  const text = textOf(value);
  if (text === null) return { text: RECORDED_WORK_TEXT, math: false, structured: true };
  if (!text) return { text: NO_ANSWER_TEXT, math: false, empty: true };
  return { text, math: looksLikeMath(text) };
};

const fieldLabel = (question, id, position) => {
  const field = list(question?.answerFields).find((entry) => String(entry?.id) === String(id));
  const label = String(field?.label || field?.prompt || '').trim();
  return label || `Part ${position + 1}`;
};

/**
 * The student's answer for display:
 *   { kind: 'none', text }                       nothing recorded
 *   { kind: 'value', text, math, structured? }   one answer
 *   { kind: 'fields', items: [{ id, label, text, math }] }
 */
export const formatSubmittedAnswer = (response, question = null) => {
  if (!isObject(response)) return { kind: 'none', text: NO_ANSWER_TEXT };
  const fields = list(response.fields).filter((field) => isObject(field) && String(field.id ?? '').trim());
  if (fields.length) {
    const items = fields.map((field, position) => ({
      id: String(field.id),
      label: fieldLabel(question, field.id, position),
      ...answerLine(field.value),
    }));
    if (items.every((item) => item.empty)) return { kind: 'none', text: NO_ANSWER_TEXT };
    return { kind: 'fields', items };
  }
  const line = answerLine(response.value);
  if (line.empty) return { kind: 'none', text: NO_ANSWER_TEXT };
  return { kind: 'value', ...line };
};

/**
 * The grader's mark beside each part the student answered ("You wrote ... /
 * Correct"): the row's `parts` ({ id, verdict }) matched to the answer's fields
 * by id. Only a list of fields takes them, and only a verdict this browser
 * knows; a part with no field to sit beside is left out, and so is a field the
 * server named no part for.
 */
export const withPartVerdicts = (answer, parts = []) => {
  if (!isObject(answer) || answer.kind !== 'fields') return answer;
  const byId = new Map(list(parts)
    .filter((part) => isObject(part) && Object.values(PART_VERDICT).includes(part.verdict))
    .map((part) => [String(part.id), part.verdict]));
  if (!byId.size) return answer;
  return {
    ...answer,
    items: answer.items.map((item) => (byId.has(item.id)
      ? { ...item, verdict: byId.get(item.id), verdictLabel: PART_VERDICT_LABEL[byId.get(item.id)] }
      : item)),
  };
};

export const teacherReasonLine = (row = {}) => {
  if (row?.teacherChanged !== true) return null;
  const reason = String(row.teacherReason || '').trim();
  return reason ? `Your teacher changed this grade: ${reason}` : 'Your teacher changed this grade.';
};

const sectionLabel = (row, stored) => {
  const title = String(row?.sectionTitle || stored?.sectionTitle || '').trim();
  if (title) return title;
  const role = String(row?.sectionRole || stored?.activityRole || '').trim().toLowerCase();
  return SECTION_ROLE_LABEL[role] || '';
};

const promptText = (question) => {
  const text = typeof question?.prompt === 'string' ? question.prompt
    : typeof question?.question === 'string' ? question.question
      : typeof question?.title === 'string' ? question.title : '';
  return text.trim();
};

/*
 * The wording the student was shown. A delivered instance (generated, adaptive
 * or Question Family) is the only source of it when the server sent one: the
 * stored question is the TEMPLATE, with different values or placeholders, so
 * it is never used in that case. Without a delivered instance the server's
 * prompt comes first, then the stored question's.
 */
const rowPrompt = (row, storedQuestion) => {
  if (isObject(row?.deliveredQuestion)) return promptText(row.deliveredQuestion) || String(row.prompt || '').trim();
  return String(row?.prompt || '').trim() || promptText(storedQuestion);
};

/**
 * Merge the server's rows with the assignment's stored questions.
 * `result` is what loadMyReviewWork returned; anything else yields no rows.
 */
export const buildReviewMyWorkModel = ({ result = null, assignment = null } = {}) => {
  const rows = isObject(result) ? list(result.questions) : [];
  const stored = getStoredAssignmentQuestions(assignment || {});
  const included = getIncludedQuestionIndices(stored);
  /*
   * The number the student knows this question by: the server's stable
   * `number` (position among non-excluded questions), else the same position
   * computed from the stored questions — never the row's position in this
   * list, which shifts when rows (a withheld Warm-Up) are left out.
   */
  const questionNumber = (row, position) => {
    const fromServer = Number(row.number);
    if (Number.isInteger(fromServer) && fromServer > 0) return fromServer;
    const includedPosition = included.indexOf(Number(row.index));
    return includedPosition >= 0 ? includedPosition + 1 : position + 1;
  };
  const items = rows
    .filter((row) => isObject(row) && Number.isInteger(Number(row.index)))
    .map((row, position) => {
      const storedQuestion = stored[Number(row.index)] || null;
      // Fail closed: only a source the server named vouches for a solution.
      // A row with no source (or one this browser does not know) shows none,
      // rather than falling back to the stored template.
      const solutionAllowed = SOLUTION_SOURCES_SHOWN.has(row.solutionSource);
      const solutionQuestion = solutionAllowed
        ? (isObject(row.deliveredQuestion) ? row.deliveredQuestion : storedQuestion)
        : null;
      const outcome = Object.values(REVIEW_OUTCOME).includes(row.outcome) ? row.outcome : REVIEW_OUTCOME.NOT_ANSWERED;
      // Nothing recorded, but an answer arrived late: what became of it.
      const lateText = Object.hasOwn(LATE_ANSWER_TEXT, row.lateAnswer ?? '') ? LATE_ANSWER_TEXT[row.lateAnswer] : null;
      return {
        key: `${row.index}-${row.questionId || position}`,
        index: Number(row.index),
        number: questionNumber(row, position),
        section: sectionLabel(row, storedQuestion),
        // The section's role, for what a row may offer beside its solution
        // ("Try one like this" only on Classwork and Practice).
        role: String(row?.sectionRole || storedQuestion?.activityRole || '').trim().toLowerCase() || null,
        prompt: rowPrompt(row, storedQuestion),
        outcome,
        outcomeLabel: lateText && row.lateAnswer === 'waiting' ? WAITING_FOR_TEACHER : OUTCOME_LABEL[outcome],
        credit: Number.isFinite(Number(row.credit)) && row.credit !== null ? Number(row.credit) : null,
        answer: lateText ? { kind: 'none', text: lateText } : withPartVerdicts(formatSubmittedAnswer(row.submittedResponse, solutionQuestion || storedQuestion), row.parts),
        solutionQuestion,
        solutionUnavailable: !solutionQuestion,
        teacherLine: teacherReasonLine(row),
      };
    });
  const assignmentReason = String(result?.assignmentChange?.reason || '').trim();
  return {
    title: String(result?.title || assignment?.title || '').trim(),
    excused: result?.excused === true,
    // The server left the Warm-Up out because a teacher has reopened it.
    warmupWithheld: result?.warmupWithheld === true,
    assignmentLine: isObject(result?.assignmentChange)
      ? (assignmentReason ? `Your teacher changed this grade: ${assignmentReason}` : 'Your teacher changed this grade.')
      : null,
    items,
  };
};
