/*
 * WHAT WAITS FOR A TEACHER'S RELEASE (HELD_RESULTS_WAIT; the owner's Q482).
 *
 * One rule for the server, the student's page and the weekly plan. A question
 * is held while its own section keeps results until the teacher releases them
 * and its lesson is not released (functions/lib/heldResults.js says it whole).
 *
 * A student's skills are built from two things: their evidence records, which
 * lib/heldResults.js keeps apart while they wait, and their grade record. An
 * entry of the grade record written while its question is held says so itself:
 *
 *   waitsForRelease: { questionId, questionIndex, before }
 *
 * `before` is what the skills read of the entry before the first answer that
 * waits, or null when there was none. An entry without the mark, which every
 * entry from before the switch is, is read as it always was. Grades, and the
 * teacher's own pages, read the entry itself and never the mark.
 *
 * Nothing takes the mark away at the release: it says nothing once the
 * question is no longer held, which the lesson decides, here.
 */
import { getEffectiveActivityPolicy } from './activityPolicies.mjs';
import { normalizeQuestionRecord } from './attemptPolicy.mjs';

export const resultsWereReleased = (assignment) => assignment?.feedbackReleased === true || Boolean(assignment?.feedbackReleasedAt);

export const waitsForRelease = (question) => getEffectiveActivityPolicy(question?.activityRole).feedback === 'teacherRelease';

/** As attemptEvidenceEvent.mjs names a question. */
export const questionIdAt = (question, index) => String(question?.questionId || question?.id || `question-${index + 1}`);

const questionsOf = (assignment) => (assignment?.sections || []).flatMap((section) => (section?.questions || [])
  .map((question) => ({ ...question, activityRole: question?.activityRole || section?.role || 'classwork' })));

/**
 * Does an answer to this question still wait? The question is looked for where
 * it was answered, then by its id. One that is no longer in the lesson waits
 * for the lesson's release, whatever stands in its place now.
 */
export const answerStillWaits = (assignment, { questionId, questionIndex }) => {
  if (resultsWereReleased(assignment)) return false;
  const questions = questionsOf(assignment);
  const index = Number(questionIndex);
  const question = questions[index] && questionIdAt(questions[index], index) === questionId
    ? questions[index]
    : questions.find((entry, at) => questionIdAt(entry, at) === questionId);
  return !question || waitsForRelease(question);
};

/** The entry to store for an answer: marked when its question is held, without a mark when it is not. */
export const entryForSkills = ({ held, question, questionIndex, record, previous }) => {
  const { waitsForRelease: _mark, ...entry } = record;
  if (!held) return entry;
  if (previous?.waitsForRelease) return { ...entry, waitsForRelease: previous.waitsForRelease };
  const was = normalizeQuestionRecord(previous);
  const answered = was.status !== 'unattempted' || was.totalAttempts > 0;
  return {
    ...entry,
    waitsForRelease: {
      questionId: questionIdAt(question, Number(questionIndex)),
      questionIndex: Number(questionIndex),
      before: answered ? {
        status: was.status,
        attemptCount: was.attemptCount,
        totalAttempts: was.totalAttempts,
        variantIndex: was.variantIndex,
        partialCredit: was.partialCredit,
        bestPartialCredit: was.bestPartialCredit,
        lastAttemptAt: was.lastAttemptAt,
        supportUsage: was.supportUsage,
      } : null,
    },
  };
};

/** The same, on the student's own device, which has the answer before the server does. */
export const deviceEntryForSkills = ({ assignment, questionIndex, record, previous }) => {
  const question = questionsOf(assignment)[questionIndex];
  return entryForSkills({ held: Boolean(question) && !resultsWereReleased(assignment) && waitsForRelease(question), question, questionIndex, record, previous });
};

/**
 * A student's grade record as their skills read it: an entry that still waits
 * is read as it was before the answers that wait. The same object when none does.
 */
export const gradesForSkills = (gradesByAssignment, assignments) => {
  let read = gradesByAssignment;
  (Array.isArray(assignments) ? assignments : []).forEach((assignment) => {
    const entries = gradesByAssignment?.[assignment?.id];
    if (!entries || typeof entries !== 'object') return;
    const waiting = Object.keys(entries).filter((key) => entries[key]?.waitsForRelease && answerStillWaits(assignment, entries[key].waitsForRelease));
    if (!waiting.length) return;
    const was = { ...entries };
    waiting.forEach((key) => { was[key] = entries[key].waitsForRelease.before; });
    read = { ...read, [assignment.id]: was };
  });
  return read;
};

let last = null;
/** The same for a page that asks on every render: one answer for one grade record and one list of lessons. */
export const pageGradesForSkills = (gradesByAssignment, assignments) => {
  if (last?.gradesByAssignment !== gradesByAssignment || last?.assignments !== assignments) {
    last = { gradesByAssignment, assignments, read: gradesForSkills(gradesByAssignment, assignments) };
  }
  return last.read;
};
