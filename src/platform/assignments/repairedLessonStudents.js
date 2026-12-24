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
