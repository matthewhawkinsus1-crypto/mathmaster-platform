/*
 * EXTRA TIME A TEACHER GIVES ONE STUDENT: WHICH DATES MAY BE SAVED.
 *
 * One rule for both sides: the server (studentAssignmentOverrideStore.mjs,
 * `{ kind: 'teacherExtension', lateDueAtMs }`) refuses with it, and the
 * gradebook's "Give extra time" (src/platform/teacher/teacherExtraTimeModel.js)
 * says the same sentence before the teacher saves. The new deadline must be
 * in the future (extra time that has already ended opens nothing), within
 * MAX_TEACHER_EXTENSION_DAYS (a mistyped year is refused, not stored), and
 * later than the student's current final cutoff — the class's own, an
 * attendance extension, a Late Pass or earlier extra time, whichever is
 * latest — so it never takes time away.
 *
 * Its own small module, so the teacher's first load (which reads
 * studentAssignmentOverrides.mjs) never carries it. Pure: no clock.
 */
export const MAX_TEACHER_EXTENSION_DAYS = 60;

const DAY_MS = 24 * 60 * 60 * 1000;

export const TEACHER_EXTENSION_PROBLEM = Object.freeze({
  MISSING: 'missing',
  PASSED: 'passed',
  TOO_FAR: 'too-far',
  NOT_LATER: 'not-later',
});

const WORDS = Object.freeze({
  [TEACHER_EXTENSION_PROBLEM.MISSING]: 'Choose the new deadline.',
  [TEACHER_EXTENSION_PROBLEM.PASSED]: 'That time has already passed. Choose a later date.',
  [TEACHER_EXTENSION_PROBLEM.TOO_FAR]: `Extra time can run at most ${MAX_TEACHER_EXTENSION_DAYS} days from today.`,
  [TEACHER_EXTENSION_PROBLEM.NOT_LATER]: 'Choose a date later than the current deadline. Extra time never takes time away.',
});

/**
 * `{ code, message }` when this date cannot be saved, or null when it can.
 * `currentCutoffMs` is the student's final cutoff now (null: no date at all);
 * leave it out to check only the date itself.
 */
export const teacherExtensionProblem = ({ proposedMs, currentCutoffMs = null, nowMs }) => {
  const code = !Number.isFinite(proposedMs) ? TEACHER_EXTENSION_PROBLEM.MISSING
    : proposedMs <= nowMs ? TEACHER_EXTENSION_PROBLEM.PASSED
      : proposedMs > nowMs + MAX_TEACHER_EXTENSION_DAYS * DAY_MS ? TEACHER_EXTENSION_PROBLEM.TOO_FAR
        : Number.isFinite(currentCutoffMs) && proposedMs <= currentCutoffMs ? TEACHER_EXTENSION_PROBLEM.NOT_LATER
          : null;
  return code ? { code, message: WORDS[code] } : null;
};
