/*
 * A RECOVERY TURNS ITS SAVED ANSWERS IN WHEN ITS TIME ENDS (the owner, Q196).
 *
 * The exit ticket's rule, for a Recovery: at the student's own final
 * submission date the server submits the answers saved by then, through the
 * same grading as the Submit button (sectionRecoveryActions.mjs
 * submitRecoveryAnswers), so the cap and "keep the higher score" are
 * unchanged and no score can go down. As for the exit ticket:
 *   - a question with no saved answer counts as 0, as it does on Submit;
 *   - with no finished answer saved, nothing is written: the original stands;
 *   - an answer that reached the server after the close does not count.
 *
 * FORWARD ONLY. Only a Recovery started after this shipped is turned in, or a
 * held one whose teacher issued a replacement question after it shipped
 * (Q205). Its record then carries `savedAnswersTurnIn: true`. Every other
 * stored Recovery is left exactly as it is, one open on release day included.
 *
 * HOW THE MINUTE JOB FINDS ONE. A Recovery lives inside its student's grades
 * document, which cannot be searched by date. So a small row is kept in
 * `studentResponseCheckpoints` with a status of its own, never `active`: an
 * active row holds the student's Classroom grade (functionsCommon.js
 * readPersistencePending) and belongs to the exit ticket's finalizer. The row
 * says only WHEN TO LOOK. Everything that decides a grade is read again from
 * the assignment, the grades document and the student's own extension.
 *
 * TIME CAN BE GIVEN AGAIN. A close that found nothing to turn in is not the
 * end: a teacher may extend the date, for the class or for one student, or a
 * student may come back to the class, and the page then promises a turn-in
 * again. So a row is settled for good only when its Recovery no longer waits.
 * Until then it is looked at again (nextUnsettledLook).
 *
 * No Firestore and no clock of its own.
 */
import { recoveryAwaitsReplacementAnswer } from './sectionRecoveryEvidence.mjs';

export const RECOVERY_TURN_IN_KIND = 'sectionRecoveryTurnIn';
/** Waiting for its close. The job never looks at a row with any other status. */
export const RECOVERY_TURN_IN_OPEN = 'recovery-open';
export const RECOVERY_TURN_IN_STATUS = Object.freeze({
  TURNED_IN: 'recovery-turned-in',
  NOTHING_SAVED: 'recovery-nothing-saved',
  NOT_WAITING: 'recovery-not-waiting',
  INVALID: 'recovery-invalid-context',
});
/** Started with no final date to wait for: the first look is this much later. */
export const RECOVERY_TURN_IN_RECHECK_MS = 24 * 60 * 60 * 1000;
/** Firestore answers a read as of a past moment for an hour; this keeps a margin. */
export const RECOVERY_READ_AS_OF_CLOSE_MS = 50 * 60 * 1000;
/** Of the job's 60 seconds a run, what Recoveries may use: the exit tickets run after them. */
export const RECOVERY_TURN_IN_BUDGET_MS = 20 * 1000;

/** `work` on each row in turn, starting none once the time is used. The rest are still due next minute. */
export const eachWithinTime = async (rows, work, { budgetMs, clock }) => {
  const startedAt = clock();
  let done = 0;
  for (const row of rows) {
    if (clock() - startedAt >= budgetMs) break;
    // One at a time, as the exit tickets are: each is its own transactions.
    await work(row);
    done += 1;
  }
  return done;
};

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
/**
 * When to look again at a Recovery that still waits though its time has ended
 * (`since`: the first look that found it so), or null to settle it for good.
 * A teacher's extension for one student changes no document the job could
 * watch. Hourly for two days, when most extra time is given, then daily, for
 * thirty days in all. Each row adds up to half as much again, by its own name,
 * so a class that closed together is not looked at together.
 */
export const nextUnsettledLook = ({ rowId = '', since, now }) => {
  const age = Number(now) - Number(since);
  if (age >= 30 * DAY_MS) return null;
  const every = age < 2 * DAY_MS ? HOUR_MS : DAY_MS;
  let spread = 0;
  for (const character of String(rowId)) spread = (spread * 31 + character.charCodeAt(0)) % 1000;
  return Number(now) + every + Math.floor((every / 2) * (spread / 1000));
};

/** Settled with its Recovery perhaps still unfinished: a date moved on the lesson opens it again. */
export const RECOVERY_TURN_IN_WAKES = Object.freeze([RECOVERY_TURN_IN_OPEN, RECOVERY_TURN_IN_STATUS.NOTHING_SAVED, RECOVERY_TURN_IN_STATUS.INVALID]);

const part = (value) => encodeURIComponent(String(value ?? ''));

export const recoveryTurnInRowId = ({ studentId, assignmentId, section } = {}) => (
  `${part(studentId)}__${part(assignmentId)}__recovery-turn-in-${part(section)}`
);

/** The record of a Recovery that will turn its saved answers in. */
export const enrollRecoveryTurnIn = (record) => ({ ...record, savedAnswersTurnIn: true });

export const buildRecoveryTurnInRow = ({ studentId, assignmentId, section, classId = null, endsAtMs = null, now } = {}) => ({
  documentId: recoveryTurnInRowId({ studentId, assignmentId, section }),
  kind: RECOVERY_TURN_IN_KIND,
  status: RECOVERY_TURN_IN_OPEN,
  studentId: String(studentId),
  assignmentId: String(assignmentId),
  section,
  classId: classId || null,
  secure: false,
  candidateFinalizeAt: new Date(endsAtMs ?? Number(now) + RECOVERY_TURN_IN_RECHECK_MS),
});

/** A Recovery with questions the student can still answer. */
const isWaiting = (record) => record?.status === 'inProgress' || recoveryAwaitsReplacementAnswer(record);

/** The server has promised this Recovery a turn-in, and it is not finished. */
export const awaitsRecoveryTurnIn = (record) => record?.savedAnswersTurnIn === true && isWaiting(record);

/**
 * What to do with one row now. `context` is buildSectionRecoveryContext's.
 *   { action: 'retire', status, reason }
 *   { action: 'look-again', at }
 *   { action: 'look-later', reason }   nothing to wait for yet (nextUnsettledLook)
 *   { action: 'turn-in', closesAtMs }
 */
export const decideRecoveryTurnIn = ({ context } = {}) => {
  const record = context?.record || null;
  const retire = (reason) => ({ action: 'retire', status: RECOVERY_TURN_IN_STATUS.NOT_WAITING, reason });
  if (!record) return retire('no-recovery');
  if (record.savedAnswersTurnIn !== true) return retire('not-enrolled');
  if (!isWaiting(record)) return retire(`already-${record.status}`);
  const endsAtMs = context.opportunity?.recoveryEndsAtMs ?? null;
  if (endsAtMs === null) return { action: 'look-later', reason: 'no-final-date' };
  if (!context.opportunity.recoveryWindowEnded) return { action: 'look-again', at: endsAtMs };
  return { action: 'turn-in', closesAtMs: endsAtMs };
};
