/*
 * WHAT A TEACHER IS TOLD AFTER "REPAIR CORRUPTED QUESTION FROM ORIGINAL".
 *
 * The repair is the server's (repairCollapsedQuestions): it restores the
 * question and empties every student's record on it in one step, for the
 * students of the lesson's classes, and answers with how many had work on the
 * lesson. The sentence below says that count, in the owner's words (Q387).
 */

/** What the teacher is told was done for students: the server's count, never a promise. */
export const freshAttemptsSentence = (students, questions = 1) => (
  students === 0
    ? 'No student in this lesson’s classes had work on this assignment, so no student record was changed.'
    : `${students} student${students === 1 ? '' : 's'} in this lesson’s classes had work on this assignment and ${students === 1 ? 'has' : 'have'} fresh attempts on the repaired question${questions === 1 ? '' : 's'}. Their other work is kept.`
);

const whenOf = (at, locale) => {
  const time = Date.parse(at);
  if (!Number.isFinite(time)) return '';
  return new Date(time).toLocaleString(locale, { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
};

/**
 * What any teacher of a lesson reads about the question repairs made on it (the owner's Q415: who ran it, when and
 * for how many students). One line for each run the lesson records (`questionRepairs`, written by the server only),
 * the newest first. A record with no name on it says "a teacher of this lesson"; one with no readable time says no
 * time. Nothing here names a student.
 */
export const questionRepairLines = (assignment, { locale } = {}) => {
  const records = Array.isArray(assignment?.questionRepairs) ? assignment.questionRepairs : [];
  return records
    .filter((record) => record && typeof record === 'object' && typeof record.eventId === 'string' && record.eventId)
    .map((record) => ({ record, time: Date.parse(record.at) }))
    .sort((a, b) => (Number.isFinite(b.time) ? b.time : 0) - (Number.isFinite(a.time) ? a.time : 0))
    .map(({ record }) => {
      const questions = Array.isArray(record.questionIds) ? record.questionIds.length : 0;
      const students = Number.isInteger(record.students) && record.students >= 0 ? record.students : null;
      const name = typeof record.byName === 'string' && record.byName.trim() && !record.byName.includes('@') ? record.byName.trim() : 'a teacher of this lesson';
      const when = whenOf(record.at, locale);
      const what = `${questions > 1 ? `${questions} questions were` : 'A question was'} repaired from the original${when ? ` on ${when}` : ''} by ${name}.`;
      const whom = students === null ? '' : students === 0
        ? ' No student had work on this assignment.'
        : ` ${students} student${students === 1 ? '' : 's'} had work on this assignment and got fresh attempts on ${questions > 1 ? 'those questions' : 'that question'}.`;
      return { key: record.eventId, text: `${what}${whom}` };
    });
};
