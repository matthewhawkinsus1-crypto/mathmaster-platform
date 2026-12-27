/*
 * A lesson's TEKS, question by question, for the lesson review
 * (components/teacher/LessonPreflightModal.jsx). Only what is stored on the
 * question, through the reader mastery uses (contract/alignments.js): a
 * question with none says so, and none is worked out from its words. A
 * prerequisite is what a student should know already, not what the question
 * is about, so it is not listed.
 *
 * `questions` are the review's flattened ones, so "Question 5" here is
 * "Question 5" everywhere else in it.
 */
import { normalizeQuestionAlignments } from '../../contract/alignments.js';
import { V5_SECTION_TITLES } from '../../contract/assignmentSchemaV5.js';
import { getTexasStandard } from '../../../texasStandards.js';

export const NO_TEKS = 'No TEKS on this question';

/** The TEKS stored on one question (an entry with a code: an exam's names a domain instead), those it is mainly about first: [{ code, words }]. */
export const questionTeks = (question) => {
  const stored = normalizeQuestionAlignments(question, { includeCrosswalks: false })
    .filter((entry) => entry.code && entry.role !== 'prerequisite');
  return [...stored.filter((entry) => entry.role === 'primary'), ...stored.filter((entry) => entry.role !== 'primary')]
    .map(({ code }) => ({ code, words: getTexasStandard(code)?.description || '' }));
};

/** " · TEKS A.5A, A.1B", or that there is none: beside "Question 3 of 14". */
export const questionTeksLine = (question) => ` · ${questionTeks(question).map((entry) => entry.code).join(', ').replace(/^(?=.)/, 'TEKS ') || NO_TEKS}`;

/** Null for a lesson with no questions. */
export const lessonTeks = (questions = []) => {
  if (!questions.length) return null;
  const rows = questions.map((question, index) => ({ number: index + 1, section: V5_SECTION_TITLES[question.activityRole] || '', teks: questionTeks(question) }));
  const tagged = rows.filter((row) => row.teks.length).length;
  return { rows, tagged, line: `${tagged} of ${rows.length} ${rows.length === 1 ? 'question has' : 'questions have'} a TEKS` };
};
