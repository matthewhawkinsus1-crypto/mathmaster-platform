import { createHash } from 'node:crypto';
import { SOURCE_TYPES } from './classPoints.mjs';
import { resolveStudentOverride } from './studentAssignmentOverrides.mjs';

// Class Points Phase 5A: the first spendable reward. A Practice Pass lets a
// student EXCUSE the Practice section of one eligible assignment — it is a
// waiver, never academic credit. This file is the ONE authoritative place
// that decides:
//
//   is this student/assignment/moment eligible to redeem a Practice Pass?
//   what does the redemption record and its ledger spend look like?
//   which question indices does a granted waiver remove from the count?
//
// It deliberately does NOT decide what a student's grade or completion IS —
// that stays exactly where it already lived (calculateAssignmentGrade,
// assignmentGradeProgress here; splitGrade/gradeWeightTotals/
// splitGradesBySection in src/platform/teacher/gradeEvidence.js). A caller on
// either side computes its OWN current-content practice indices (server via
// functions/lib/assignmentRuntime.js, browser via
// src/platform/assignments/currentContentProjection.js — the same
// each-side-has-its-own-projection split functions/shared/
// assignmentProjections.mjs already uses for classwork) and asks this module
// either "are these eligible?" or "remove the waived ones from this set" —
// the RULE of what counts as waived is what must not differ, not the
// projection that feeds it.
//
// This module pulls in node:crypto for the deterministic redemption id, so —
// exactly like functions/shared/classPoints.mjs — it is server-only and is
// never bundled for the browser. Browser surfaces that need to *display*
// reward state (the wallet, the assignment result) read the redemption
// document a server callable already wrote, or receive a precomputed
// eligibility list from that same server data; they do not recompute this
// module's verdict from scratch.

export const PRACTICE_PASS_REWARD_CODE = 'practicePass';
export const PRACTICE_PASS_COST = 100;
export const PRACTICE_SECTION_ROLE = 'practice';
export const REWARD_REDEMPTION_SCHEMA_VERSION = 1;
export const REDEMPTION_STATUS = Object.freeze({ REDEEMED: 'redeemed', REVERSED: 'reversed' });

/*
 * HOW A PRACTICE PASS WAS PAID FOR.
 *
 *   classPoints  100 Class Points, spent through the ledger (the original
 *                Phase 5A reward)
 *   pass         a Practice Pass the student already held — a rewardGrants
 *                document earned in a Live Challenge or given by a teacher
 *
 * Either way the EFFECT is the same document: one
 * classPointRewardRedemptions/{practicePassRedemptionId(...)} record, which
 * every grading, completion, Classroom and Grade Transfer consumer already
 * reads as "Practice is excused here". Payment and effect are written in the
 * same transaction, so a pass is never spent without the waiver and a waiver
 * never exists without its payment.
 */
export const PRACTICE_PASS_PAYMENT = Object.freeze({ CLASS_POINTS: 'classPoints', PASS: 'pass' });

/**
 * Whether a redemption document is a live waiver. A redemption a teacher
 * undid stays as history with status `reversed` and no longer excuses
 * anything. Documents written before the status could change carry
 * `redeemed`; a document with no status at all is treated the same way, since
 * every writer before this one only ever wrote live redemptions.
 */
export const isActivePracticePassRedemption = (redemption) => Boolean(redemption)
  && String(redemption.status || REDEMPTION_STATUS.REDEEMED) === REDEMPTION_STATUS.REDEEMED;

/** Ordinary, expected redemption refusals — never a bug, always a business rule. */
export const PRACTICE_PASS_INELIGIBLE_CODES = Object.freeze({
  NOT_ASSIGNED_TO_CLASS: 'not-assigned-to-class',
  REWARD_POLICY_DISABLED: 'reward-policy-disabled',
  NO_PRACTICE_SECTION: 'no-practice-section',
  QUIZ_ASSIGNMENT: 'quiz-assignment',
  TEST_ASSIGNMENT: 'test-assignment',
  TEST_CYCLE_ASSIGNMENT: 'test-cycle-assignment',
  ASSIGNMENT_SCHEDULED: 'assignment-scheduled',
  // Practice already started on an assignment that is still open.
  ALREADY_ATTEMPTED: 'practice-already-attempted',
  // Since 2026-12-04 (a pass may be used on closed work):
  OTHER_MARKING_PERIOD: 'assignment-other-marking-period',
  PERIOD_LIMIT_REACHED: 'practice-pass-limit-reached',
  TEACHER_DECIDED_GRADE: 'practice-grade-decided-by-teacher',
  WOULD_LOWER_GRADE: 'practice-pass-would-lower-grade',
  ALREADY_REDEEMED: 'already-redeemed',
  INSUFFICIENT_BALANCE: 'insufficient-balance',
});

/*
 * HOW MANY PASSES A STUDENT HAS USED "THIS MARKING PERIOD".
 *
 * Counted from the student's own redemption records in the class (one query,
 * no read per assignment). A use made since 2026-12-04 is stamped with the
 * marking period it was made in (`markingPeriodId`), and counts while that
 * period is the current one. Where that cannot be said (a use made before
 * the stamp existed, or a school with no marking periods set up in MathMaster)
 * a use counts for nine weeks from the day it was made
 * (PRACTICE_PASS_LIMIT_WINDOW_DAYS): about the length of one marking period.
 * A use a teacher undid never counts.
 */
export const PRACTICE_PASS_LIMIT_WINDOW_DAYS = 63;
export const practicePassesUsedThisPeriod = ({ redemptions = [], currentPeriodId = null, nowMs = Date.now() } = {}) => {
  const period = cleanText(currentPeriodId, 120);
  const windowMs = PRACTICE_PASS_LIMIT_WINDOW_DAYS * 86_400_000;
  return (Array.isArray(redemptions) ? redemptions : []).filter((redemption) => {
    if (!isActivePracticePassRedemption(redemption) || redemption.rewardCode !== PRACTICE_PASS_REWARD_CODE) return false;
    const stamp = cleanText(redemption.markingPeriodId, 120);
    if (period && stamp) return stamp === period;
    const usedAt = Date.parse(String(redemption.redeemedAt || ''));
    // A use with no readable date is counted: the limit is never passed by a damaged record.
    return !Number.isFinite(usedAt) || nowMs - usedAt < windowMs;
  }).length;
};

export class PracticePassInputError extends Error {
  constructor(message) {
    super(message);
    this.name = 'PracticePassInputError';
  }
}

const reject = (message) => { throw new PracticePassInputError(message); };
const cleanText = (value, max) => String(value ?? '').trim().slice(0, max);

/**
 * The `classPointRewardRedemptions` document id for one (student, class,
 * assignment, reward). Deterministic, exactly like
 * `classPoints.classPointIdempotencyKey` — a network retry, a double click, or
 * a browser retry after an uncertain response all resolve to this SAME
 * document, so the redemption callable can check existence instead of a
 * caller-supplied requestId. This is also the whole "one Practice Pass per
 * assignment" guarantee: a second attempt is not a new document, it is a
 * write to a document that already exists.
 */
export const practicePassRedemptionId = ({
  studentId, classId, assignmentId, rewardCode = PRACTICE_PASS_REWARD_CODE,
}) => createHash('sha256')
  .update(`${cleanText(studentId, 64)}\u0000${cleanText(classId, 120)}\u0000${cleanText(assignmentId, 200)}\u0000${cleanText(rewardCode, 40)}`)
  .digest('hex');

export const validateRedeemPracticePassInput = (input = {}) => {
  const assignmentId = cleanText(input.assignmentId, 200);
  if (!assignmentId) reject('An assignment is required.');
  return { assignmentId };
};

/*
 * ASSIGNMENT CREDIT LIFECYCLE, MIRRORED FROM src/assignmentLifecycle.js.
 *
 * getAssignmentLifecycle() cannot be imported here: Cloud Functions deploy
 * only functions/ (see AGENTS.md), so a server module can never depend on
 * src/. The status ladder itself is intentionally small and is restated here
 * rather than guessed at — same field names (dueAt/lateDueAt/releaseAt), same
 * three-way status, same isPracticeOnly/creditEligible/isScheduled meanings.
 * tests/platform/classPointRewards.test.mjs cross-checks this against the
 * browser implementation on a shared fixture matrix so the two cannot drift
 * silently.
 */
const toInstant = (value) => {
  if (value === null || value === undefined || value === '') return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value.getTime();
  if (typeof value?.toDate === 'function') return value.toDate().getTime();
  if (typeof value?.toMillis === 'function') return value.toMillis();
  const parsed = new Date(value).getTime();
  return Number.isFinite(parsed) ? parsed : null;
};

export const assignmentCreditLifecycle = (assignment = {}, nowValue = Date.now(), studentId = null, { privateOverride = undefined } = {}) => {
  const now = Number(nowValue instanceof Date ? nowValue.getTime() : nowValue) || Date.now();
  const releaseAt = toInstant(assignment?.releaseAt || assignment?.releaseDate);
  const dueAt = toInstant(assignment?.dueAt || assignment?.dueDate);
  // Which per-student cutoff applies is decided by the one override resolver
  // (studentAssignmentOverrides.mjs) that src/assignmentLifecycle.js and
  // functions/shared/sectionDeadline.mjs read — an attendance extension must
  // not be invisible to Practice Pass eligibility either, wherever it is stored.
  const override = studentId ? resolveStudentOverride({ assignment, studentId, privateOverride }) : null;
  const classLateDueAt = toInstant(
    assignment?.lateDueAt || assignment?.lateDueDate || assignment?.dueAt || assignment?.dueDate,
  );
  const studentLateDueAt = toInstant(override?.lateDueAt);
  const lateDueAt = classLateDueAt === null
    ? studentLateDueAt
    : studentLateDueAt === null
      ? classLateDueAt
      : Math.max(classLateDueAt, studentLateDueAt);

  let status = 'onTime';
  if (releaseAt && now < releaseAt) status = 'scheduled';
  else if (lateDueAt && now > lateDueAt) status = 'closed';
  else if (dueAt && now > dueAt) status = 'late';

  return {
    status,
    isScheduled: status === 'scheduled',
    isPracticeOnly: status === 'closed',
    creditEligible: status === 'onTime' || status === 'late',
  };
};

/** True when any authored section on this assignment is a Quiz or Test section role. */
export const assignmentHasAssessmentSection = (assignment = {}) => {
  const sections = Array.isArray(assignment?.sections) ? assignment.sections : [];
  return {
    hasQuiz: sections.some((section) => cleanText(section?.role, 40).toLowerCase() === 'quiz'),
    hasTest: sections.some((section) => cleanText(section?.role, 40).toLowerCase() === 'test'),
  };
};

/**
 * The teacher-authored override at `assignment.rewardPolicy.practicePassEligible`.
 * Returns `true`/`false` only for an explicit boolean; `null` means the
 * teacher said nothing and the default policy applies.
 */
export const practicePassPolicyOverride = (assignment = {}) => {
  const value = assignment?.rewardPolicy?.practicePassEligible;
  return typeof value === 'boolean' ? value : null;
};

/**
 * Remove waived indices from an included-question index set. One line, but
 * every consumer (server Classroom passback, browser grade split, browser
 * section-progress/completion) calls this SAME function rather than writing
 * its own `.filter(...)`, so "what counts as waived" cannot drift between
 * them even though each side still supplies its own index arrays.
 */
export const excludeWaivedIndices = (indices = [], waivedIndices = []) => {
  if (!Array.isArray(waivedIndices) || !waivedIndices.length) return Array.isArray(indices) ? indices : [];
  const waived = new Set(waivedIndices.map(Number));
  return (Array.isArray(indices) ? indices : []).filter((index) => !waived.has(Number(index)));
};

/**
 * All Practice indices a granted Practice Pass waives. Empty when there is no
 * redemption — the caller decides that from its own authoritative read of
 * `classPointRewardRedemptions`, this function only decides WHICH indices a
 * granted waiver covers once one exists.
 */
export const waivedPracticeIndices = ({ hasRedemption = false, practiceIndices = [] } = {}) => (
  hasRedemption ? (Array.isArray(practiceIndices) ? practiceIndices : []) : []
);

/**
 * The full server-side eligibility decision (Practice Pass rules 4-13, 15,
 * 16). Rules 1-3 (real authenticated student, canonical studentId, canonical
 * classId) and rule 14 (not already redeemed) are checked by the caller
 * BEFORE this runs — see functions/index.js `redeemPracticePass`, which
 * resolves identity from the verified token/grade record and treats an
 * existing redemption document as an idempotent replay rather than reaching
 * this function at all.
 *
 * `hasCreditBearingAttempt` must come from the AUTHORITATIVE canonical
 * tracker (grades/{studentId}.gradesByAssignment), never from the existence
 * of a local/in-progress draft — see functions/shared/attemptPolicy.mjs
 * `normalizeQuestionRecord(...).totalAttempts`.
 */
export const evaluatePracticePassEligibility = ({
  assignment = {},
  assignedToClass = false,
  isTestCycleAssignment = false,
  practiceIndices = [],
  hasCreditBearingAttempt = false,
  alreadyRedeemed = false,
  balance = 0,
  nowValue = Date.now(),
  studentId = null,
  // The student's private override record (studentAssignmentOverrides),
  // read by the server in the same transaction — an extension stored there
  // keeps the assignment credit-eligible for them exactly as before.
  privateOverride = undefined,
  // A pass the student already holds is paid for; only a Class Points
  // purchase needs the balance.
  paymentMethod = PRACTICE_PASS_PAYMENT.CLASS_POINTS,
  // SINCE 2026-12-04 (a pass may be used on closed work). Each defaults to
  // "does not refuse", so a caller that does not know it changes nothing.
  // The assignment's grade belongs to the current marking period
  // (currentMarkingPeriod.mjs): older work is not sent to TEAMS any more.
  inCurrentMarkingPeriod = true,
  // Passes the student has already used this marking period, and the
  // class's limit (0: no limit). See practicePassesUsedThisPeriod.
  usedThisPeriod = 0,
  periodLimit = 0,
  // The teacher confirmed an integrity zero on this Practice or on the whole
  // assignment (integrityOverridePrivacy.mjs hasConfirmedIntegrityVerdict).
  teacherDecidedGrade = false,
  // Excusing a Practice the student already scored on would lower their
  // MathMaster grade on the assignment (only possible on closed work).
  wouldLowerGrade = false,
} = {}) => {
  const fail = (code, message) => ({ eligible: false, code, message });

  if (alreadyRedeemed) {
    return fail(
      PRACTICE_PASS_INELIGIBLE_CODES.ALREADY_REDEEMED,
      'You already used a Practice Pass on this assignment.',
    );
  }
  if (!assignedToClass) {
    return fail(
      PRACTICE_PASS_INELIGIBLE_CODES.NOT_ASSIGNED_TO_CLASS,
      'This assignment is not assigned to your class.',
    );
  }

  const override = practicePassPolicyOverride(assignment);
  if (override === false) {
    return fail(
      PRACTICE_PASS_INELIGIBLE_CODES.REWARD_POLICY_DISABLED,
      'A Practice Pass cannot be used on this assignment.',
    );
  }

  const indices = Array.isArray(practiceIndices) ? practiceIndices : [];
  if (!indices.length) {
    return fail(
      PRACTICE_PASS_INELIGIBLE_CODES.NO_PRACTICE_SECTION,
      'This assignment has no Practice section.',
    );
  }

  // Test Cycle is an absolute boundary: its secure runtime and grading are a
  // completely separate system, and no authoring override may reach past it.
  if (isTestCycleAssignment) {
    return fail(
      PRACTICE_PASS_INELIGIBLE_CODES.TEST_CYCLE_ASSIGNMENT,
      'A Practice Pass cannot be used on a Test Cycle assessment.',
    );
  }

  // Assessment boundaries are ABSOLUTE. An explicit `true` override only ever
  // opts an ordinary Practice section IN when nothing else here would have
  // blocked it (e.g. a lesson whose classification is otherwise ambiguous) --
  // it can never reach past a quiz, a test, a secure assessment, or a Test
  // Cycle (checked above). There is no override for these, ever.
  const { hasQuiz, hasTest } = assignmentHasAssessmentSection(assignment);
  if (hasQuiz) {
    return fail(PRACTICE_PASS_INELIGIBLE_CODES.QUIZ_ASSIGNMENT, 'A Practice Pass cannot be used on a quiz.');
  }
  if (hasTest) {
    return fail(PRACTICE_PASS_INELIGIBLE_CODES.TEST_ASSIGNMENT, 'A Practice Pass cannot be used on a test.');
  }

  const lifecycle = assignmentCreditLifecycle(assignment, nowValue, studentId, { privateOverride });
  if (lifecycle.isScheduled) {
    return fail(
      PRACTICE_PASS_INELIGIBLE_CODES.ASSIGNMENT_SCHEDULED,
      'This assignment has not opened yet.',
    );
  }
  // THE DEADLINE NO LONGER REFUSES A PASS (owner 2026-12-04): closed work is
  // where a pass helps most. What still refuses is below.

  // A grade the teacher decided is the teacher's: no pass changes it.
  if (teacherDecidedGrade) {
    return fail(
      PRACTICE_PASS_INELIGIBLE_CODES.TEACHER_DECIDED_GRADE,
      'Your teacher set the grade for this work. A Practice Pass cannot change it.',
    );
  }

  // Work from an earlier marking period is no longer sent to TEAMS, so a
  // pass there would be spent for nothing.
  if (!inCurrentMarkingPeriod) {
    return fail(
      PRACTICE_PASS_INELIGIBLE_CODES.OTHER_MARKING_PERIOD,
      'This assignment is from an earlier marking period. A Practice Pass only works on this marking period.',
    );
  }

  // Practice the student already started: while the assignment is open they
  // can simply finish it. Once it has closed, a pass may replace that score.
  if (hasCreditBearingAttempt && !lifecycle.isPracticeOnly) {
    return fail(
      PRACTICE_PASS_INELIGIBLE_CODES.ALREADY_ATTEMPTED,
      'You already started this Practice, and it is still open. Finish it now. You can use a Practice Pass on it after it closes.',
    );
  }
  if (wouldLowerGrade) {
    return fail(
      PRACTICE_PASS_INELIGIBLE_CODES.WOULD_LOWER_GRADE,
      'Your Practice score is helping your grade on this assignment. A Practice Pass would lower it, so it cannot be used here.',
    );
  }

  const limit = Number(periodLimit);
  if (Number.isInteger(limit) && limit > 0 && Number(usedThisPeriod) >= limit) {
    return fail(
      PRACTICE_PASS_INELIGIBLE_CODES.PERIOD_LIMIT_REACHED,
      `You have used all ${limit} of your Practice Passes for this marking period.`,
    );
  }

  if (paymentMethod === PRACTICE_PASS_PAYMENT.CLASS_POINTS
    && !(Number.isInteger(Number(balance)) && Number(balance) >= PRACTICE_PASS_COST)) {
    return fail(
      PRACTICE_PASS_INELIGIBLE_CODES.INSUFFICIENT_BALANCE,
      `You need ${Math.max(0, PRACTICE_PASS_COST - (Number(balance) || 0))} more Class Points.`,
    );
  }

  return { eligible: true, code: null, message: null };
};

/** A safe, short label for the redemption record and ledger entry — never the full authored content. */
export const safeAssignmentTitle = (assignment = {}) => cleanText(assignment?.title, 140) || 'this assignment';

/** The Practice Pass spend, as a Class Points ledger transaction. Built the same shape buildAwardTransaction produces, but a real spend. */
export const buildPracticePassLedgerTransaction = ({
  studentId,
  classId,
  assignmentId,
  assignmentTitle,
  redemptionId,
  requestId,
  issuedByUid,
  issuedByEmail,
  originTeacherEmail,
  authorizedTeacherEmails,
  at,
}) => ({
  schemaVersion: REWARD_REDEMPTION_SCHEMA_VERSION,
  studentId,
  classId,
  amount: -PRACTICE_PASS_COST,
  reasonCode: PRACTICE_PASS_REWARD_CODE,
  reasonLabel: `Practice Pass — ${assignmentTitle}`,
  sourceType: SOURCE_TYPES.REWARD_REDEMPTION,
  isReversal: false,
  reversalOf: null,
  issuedByUid: issuedByUid || null,
  issuedByEmail: issuedByEmail || null,
  requestId: requestId || redemptionId,
  originTeacherEmail,
  authorizedTeacherEmails,
  rewardCode: PRACTICE_PASS_REWARD_CODE,
  assignmentId,
  assignmentTitle,
  redemptionId,
  createdAt: at,
});

/**
 * The `classPointRewardRedemptions` document a granted Practice Pass writes. It doubles as the authoritative Practice waiver projection every grading/completion consumer reads.
 *
 * `previousRedemptions` keeps every earlier use of this same document id that
 * a teacher undid, so redeeming the same assignment again after an undo never
 * erases what happened before.
 */
export const buildPracticePassRedemption = ({
  redemptionId,
  studentId,
  classId,
  assignmentId,
  assignmentTitle,
  transactionId = null,
  at,
  paidWith = PRACTICE_PASS_PAYMENT.CLASS_POINTS,
  grantId = null,
  previousRedemptions = [],
  // The marking period the pass was used in (currentMarkingPeriod.mjs), for
  // the per-period limit. '' when the school has none set up.
  markingPeriodId = '',
}) => ({
  schemaVersion: REWARD_REDEMPTION_SCHEMA_VERSION,
  redemptionId,
  markingPeriodId: cleanText(markingPeriodId, 120),
  rewardCode: PRACTICE_PASS_REWARD_CODE,
  studentId,
  classId,
  assignmentId,
  assignmentTitle,
  paidWith,
  cost: paidWith === PRACTICE_PASS_PAYMENT.CLASS_POINTS ? PRACTICE_PASS_COST : 0,
  transactionId: transactionId || null,
  grantId: grantId || null,
  redeemedAt: at,
  status: REDEMPTION_STATUS.REDEEMED,
  reversedAt: null,
  reversal: null,
  previousRedemptions: Array.isArray(previousRedemptions) ? previousRedemptions : [],
});

/** The short summary of an undone redemption kept on the document's `previousRedemptions`. */
export const summarizeReversedRedemption = (redemption = {}) => ({
  paidWith: redemption.paidWith || PRACTICE_PASS_PAYMENT.CLASS_POINTS,
  grantId: redemption.grantId || null,
  transactionId: redemption.transactionId || null,
  redeemedAt: redemption.redeemedAt || null,
  reversedAt: redemption.reversedAt || null,
  reversal: redemption.reversal || null,
  refund: redemption.refund || null,
});

/**
 * Which use of this redemption document an undo is about: 0 for the first,
 * 1 after one earlier undo, and so on. Refund ids are derived from it, so a
 * retried undo of the same use collides with itself, and a later use gets its
 * own refund.
 */
export const redemptionCycle = (redemption = {}) => (
  Array.isArray(redemption?.previousRedemptions) ? redemption.previousRedemptions.length : 0
);

/** The ledger id of the Class Points refund for one undone use. Deterministic: one undo, one refund. */
export const practicePassRefundTransactionId = (redemptionId, cycle = 0) => `rfd_${cleanText(redemptionId, 120)}_${Number(cycle) || 0}`;

/** The Class Points refund for an undone Practice Pass that was bought with points. */
export const buildPracticePassRefundTransaction = ({
  redemption,
  reason,
  issuedByUid,
  issuedByEmail,
  originTeacherEmail,
  authorizedTeacherEmails,
  at,
}) => ({
  schemaVersion: REWARD_REDEMPTION_SCHEMA_VERSION,
  studentId: redemption.studentId,
  classId: redemption.classId,
  amount: Math.abs(Number(redemption.cost) || PRACTICE_PASS_COST),
  reasonCode: PRACTICE_PASS_REWARD_CODE,
  reasonLabel: cleanText(reason, 140) ? `Practice Pass returned — ${cleanText(reason, 100)}` : `Practice Pass returned — ${redemption.assignmentTitle || 'assignment'}`,
  sourceType: SOURCE_TYPES.REWARD_REFUND,
  isReversal: false,
  reversalOf: redemption.transactionId || null,
  issuedByUid: issuedByUid || null,
  issuedByEmail: issuedByEmail || null,
  requestId: null,
  originTeacherEmail,
  authorizedTeacherEmails,
  rewardCode: PRACTICE_PASS_REWARD_CODE,
  assignmentId: redemption.assignmentId,
  assignmentTitle: redemption.assignmentTitle || null,
  redemptionId: redemption.redemptionId,
  createdAt: at,
});
