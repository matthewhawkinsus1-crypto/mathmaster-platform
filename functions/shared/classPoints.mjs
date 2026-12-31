import { createHash } from 'node:crypto';

import { currentTeacherList } from './authorizationContext.mjs';
import { acceptStudentNamePart, resolveStudentIdentity, splitStudentDisplayName } from './studentIdentity.mjs';

// Class Points: a classroom participation reward currency, scoped to
// studentId + classId. This is deliberately NOT assignment credit, mastery,
// Live Challenge score, or evidence of mathematical proficiency — it is a
// separate reward ledger a teacher hands out for participation, explanation,
// demonstration, helping the class, and similar classroom behavior.
//
// THE SHAPE. Three kinds of document, all server-written:
//
//   account       one authoritative balance projection per studentId+classId
//   transaction   an immutable, append-only ledger entry that explains it
//   announcement  a temporary, name-safe public event for the student's class
//
// The account is a PROJECTION, never a source of truth: it exists so a screen
// does not have to sum a whole ledger to show a balance, and every field on it
// is derived by replaying transactions through `applyTransaction`. A mistaken
// award is never edited or deleted — it is corrected by a new compensating
// `teacherReversal` transaction that names the transaction it reverses, which
// is what keeps "what happened" honest even after "the balance right now" is
// corrected.
//
// AUTHORIZATION is decided from `classes/{classId}`, never from the
// denormalized `grades.assignedTeacherEmail` alone: functions/shared/
// classModel.mjs is explicit that the class record is authoritative for
// `teacherOfRecord`, and the roster field is a scalability copy of it. A
// caller here is authorized only when BOTH agree with the requested class —
// see `authorizeClassPointsActor`.
//
// This file is pure and shared, the same way functions/shared/classModel.mjs
// and functions/shared/authorizationContext.mjs are: the callable enforces it
// server-side, and it is unit-tested directly without a Functions runtime or
// an emulator.

export const CLASS_POINTS_SCHEMA_VERSION = 1;

/** Reason codes a teacher may cite for an award. */
export const REASON_CODES = Object.freeze([
  'participation',
  'explanation',
  'demonstration',
  'helpedClass',
  'perseverance',
  'teacherBonus',
  'liveChallengeAchievement',
  // Issued only by the server's growth rules (growthRewardRules.mjs) — a
  // retest that went up, corrections finished, a weekly Path goal met, a skill
  // mastered. Never a teacher choice: src/platform/classPointsClient.js keeps
  // its own teacher-choosable subset without it.
  'growthReward',
  'custom',
]);

const REASON_CODE_SET = new Set(REASON_CODES);

/** A sensible teacher-facing label for a reason code when none is supplied. */
export const DEFAULT_REASON_LABELS = Object.freeze({
  participation: 'Participation',
  explanation: 'Great explanation',
  demonstration: 'Demonstrated it for the class',
  helpedClass: 'Helped the class',
  perseverance: 'Kept working through a hard problem',
  teacherBonus: 'Teacher bonus',
  liveChallengeAchievement: 'Live Challenge achievement',
  growthReward: 'Growth reward',
  custom: 'Class Points award',
});

/**
 * Where a transaction came from. `liveChallengeAchievement` and
 * `rewardRedemption` are accepted shapes for future work — this PR does not
 * issue either kind, but the ledger must already be able to hold them so the
 * eventual Live Challenge bonus and reward-shop redemption do not need a
 * schema migration to land. `reverseClassPointAward` only ever operates on a
 * `teacherAward` — see `isReversibleAward`.
 */
export const SOURCE_TYPES = Object.freeze({
  TEACHER_AWARD: 'teacherAward',
  TEACHER_REVERSAL: 'teacherReversal',
  LIVE_CHALLENGE_ACHIEVEMENT: 'liveChallengeAchievement',
  REWARD_REDEMPTION: 'rewardRedemption',
  // Points given back when a teacher undoes a Practice Pass that was bought
  // with points. It cancels a spend, so it lowers lifetimeSpent rather than
  // raising lifetimeEarned — see applyTransaction.
  REWARD_REFUND: 'rewardRefund',
  // Points the server's growth rules issued for effort and improvement
  // (functions/shared/growthRewardRules.mjs). An ordinary earning for
  // applyTransaction. Like a Live Challenge achievement it is awarded by rule
  // from authoritative records, so it is not a teacher award and
  // `isReversibleAward` leaves it alone.
  GROWTH_REWARD: 'growthReward',
});

// Small positive integers only. High enough for a generous single award (a
// whole table helping the class) and low enough that one ordinary award
// action can never accidentally issue thousands of points a future reward
// shop would have to honor. This is a foundation limit, not a priced catalog —
// no reward-shop price is decided here.
export const MAX_AWARD_AMOUNT = 20;

export class ClassPointsInputError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ClassPointsInputError';
  }
}

const reject = (message) => { throw new ClassPointsInputError(message); };

const cleanText = (value, max) => String(value ?? '').trim().slice(0, max);
const cleanEmail = (value) => {
  const text = String(value ?? '').trim().toLowerCase();
  return text || null;
};
const uniqueEmails = (values) => [...new Set((values || []).map(cleanEmail).filter(Boolean))].sort();
/** `stored` is exactly this list: the database rules compare letter for letter, so an address in capitals or named twice is put right. */
const isEmailList = (stored, list) => Array.isArray(stored) && stored.length === list.length && list.every((value) => stored.includes(value));

/**
 * The stable id an account projection lives at.
 *
 * Length-prefixing `studentId` makes the boundary between the two components
 * unambiguous no matter what characters either one contains. A fixed
 * separator alone is not safe here: `studentId` allows underscores (see
 * functions/lib/auth.js's STUDENT_ID_PATTERN), and `classId` can be an
 * admin-typed document id (see `saveClass`) with no character restriction at
 * all, so student "a__b" + class "c" and student "a" + class "b__c" would
 * otherwise collide on the identical id "a__b__c".
 */
export const accountId = (studentId, classId) => {
  const student = cleanText(studentId, 64);
  const cls = cleanText(classId, 120);
  return `${student.length}:${student}:${cls}`;
};

/**
 * The `classPointIdempotencyKeys` document id for one award request.
 *
 * `requestId` is caller-supplied and may contain characters Firestore
 * document ids reject, so the record lives at a hash of it rather than the
 * raw value. Scoping the hash to classId+studentId means a requestId reused
 * by accident across two different students never collides.
 *
 * This is also the whole cleanup mechanism for permanent student deletion:
 * because the key is a pure, deterministic function of fields every award
 * transaction already stores on itself (`classId`, `studentId`, `requestId`),
 * a deleted student's idempotency records can always be recomputed from their
 * surviving transactions rather than requiring the idempotency document to
 * carry its own studentId/classId copy — and this works identically for a
 * transaction written before this comment existed, since nothing about the
 * recompute depends on when the transaction was created.
 */
export const classPointIdempotencyKey = ({ classId, studentId, requestId }) => createHash('sha256')
  .update(`${classId}\u0000${studentId}\u0000${requestId}`)
  .digest('hex');

/**
 * Validate and normalize an `awardClassPoints` call. Throws
 * `ClassPointsInputError` on anything malformed, so the callable can translate
 * it into an `invalid-argument` without duplicating the checks.
 */
export const validateAwardInput = (input = {}) => {
  const studentId = cleanText(input.studentId, 64);
  if (!studentId) reject('A student is required.');

  const classId = cleanText(input.classId, 120);
  if (!classId) reject('A class is required.');

  const amount = Number(input.amount);
  if (!Number.isInteger(amount) || amount <= 0) {
    reject('The award amount must be a positive whole number.');
  }
  if (amount > MAX_AWARD_AMOUNT) {
    reject(`A single award cannot exceed ${MAX_AWARD_AMOUNT} Class Points.`);
  }

  const reasonCode = cleanText(input.reasonCode, 40);
  if (!REASON_CODE_SET.has(reasonCode)) {
    reject(`"${reasonCode}" is not a recognized Class Points reason.`);
  }

  const reasonLabel = cleanText(input.reasonLabel, 140) || DEFAULT_REASON_LABELS[reasonCode];

  const requestId = cleanText(input.requestId, 200);
  if (!requestId) reject('A request identifier is required so a retry cannot double-award.');

  return {
    studentId,
    classId,
    amount,
    reasonCode,
    reasonLabel,
    requestId,
    announce: Boolean(input.announce),
  };
};

/** Validate and normalize a `reverseClassPointAward` call. */
export const validateReversalInput = (input = {}) => {
  const transactionId = cleanText(input.transactionId, 200);
  if (!transactionId) reject('The award to reverse is required.');

  const requestId = cleanText(input.requestId, 200);
  if (!requestId) reject('A request identifier is required so a retry cannot double-reverse.');

  return {
    transactionId,
    reason: cleanText(input.reason, 300),
    requestId,
  };
};

/**
 * A canonical, order-stable fingerprint of what an award *means*, independent
 * of the requestId that carries it. Two calls with the same requestId but a
 * different fingerprint are not "the same request retried" — they are a
 * requestId reused for a different award — and must never be silently
 * satisfied from the first call's cached result. See `awardClassPoints`'s
 * idempotency check.
 */
export const awardPayloadFingerprint = ({
  studentId, classId, amount, reasonCode, reasonLabel, announce,
} = {}) => JSON.stringify({
  studentId: cleanText(studentId, 64),
  classId: cleanText(classId, 120),
  amount: Number(amount),
  reasonCode: cleanText(reasonCode, 40),
  reasonLabel: cleanText(reasonLabel, 140),
  announce: Boolean(announce),
});

/**
 * Whether `teacherEmail` may award or reverse Class Points for `studentId` in
 * `requestedClassId` right now.
 *
 * `classes/{classId}` is authoritative for who teaches a class
 * (functions/shared/classModel.mjs); `grades.assignedTeacherEmail` is a
 * denormalized copy kept only so rules and roster queries can avoid a get()
 * per document. This function trusts the class record for identity and
 * requires the roster copy to agree with it before trusting either — a
 * caller is never authorized from a stale roster field alone, even when that
 * caller happens to be the email the stale field names.
 *
 * Both `awardClassPoints` and `reverseClassPointAward` call this ONE
 * function so the two callables cannot drift on what "authorized" means.
 *
 * `classRecord` and `studentRecord` existing is checked unconditionally,
 * including for the root administrator — there is nothing to authorize
 * against a document that is not there. Everything past that point is a
 * business rule the administrator may bypass, matching the rest of the
 * platform's admin escape hatch (see `overrideStudentResponseGrade`).
 *
 * Order: the class must exist; then the caller must be its teacher of record
 * (one permission-denied for anyone who is not, before the student is looked
 * at); only then the student's existence, an archived class, the student's
 * membership and the roster copy are checked.
 */
export const authorizeClassPointsActor = ({
  isRootAdmin = false,
  teacherEmail,
  classRecord = null,
  studentRecord = null,
  requestedClassId,
} = {}) => {
  if (!classRecord) {
    return { authorized: false, reason: 'not-found', message: 'That class was not found.' };
  }
  const notTeacherOfRecord = {
    authorized: false,
    reason: 'permission-denied',
    message: "Only this class's teacher of record may do that.",
  };
  const teacherOfRecord = cleanEmail(classRecord.teacherOfRecord);

  if (isRootAdmin) {
    if (!studentRecord) return { authorized: false, reason: 'not-found', message: 'That student was not found.' };
    return { authorized: true };
  }

  // The teacher of record first: a caller who is not one is refused the same
  // way whatever the student, the class's state or its roster says.
  if (!teacherOfRecord || cleanEmail(teacherEmail) !== teacherOfRecord) return notTeacherOfRecord;

  if (!studentRecord) {
    return { authorized: false, reason: 'not-found', message: 'That student was not found.' };
  }

  if (classRecord.status === 'archived') {
    return {
      authorized: false,
      reason: 'failed-precondition',
      message: 'That class is archived. Class Points cannot be issued for, or reversed against, an archived class.',
    };
  }

  if (String(studentRecord.classId || '') !== String(requestedClassId || '')) {
    return {
      authorized: false,
      reason: 'failed-precondition',
      message: 'This student does not currently belong to that class.',
    };
  }

  const assignedTeacherEmail = cleanEmail(studentRecord.assignedTeacherEmail);
  if (assignedTeacherEmail !== teacherOfRecord) {
    return {
      authorized: false,
      reason: 'failed-precondition',
      message: "This class's roster authorization is out of sync. An administrator must resave the class before Class Points can be issued or reversed.",
    };
  }

  return { authorized: true };
};

/**
 * Only a live, un-reversed teacher award can be reversed. This is a separate
 * check from `authorizeClassPointsActor` on purpose: a caller can be fully
 * authorized for the class and still be pointed at a transaction that is not
 * a reversible teacher award — a `teacherReversal` (already a correction), a
 * future `rewardRedemption` (a spend, not an earning), or a future
 * `liveChallengeAchievement` bonus, none of which should inherit teacher-award
 * reversal semantics by accident.
 */
export const isReversibleAward = (transaction = {}) => (
  transaction?.sourceType === SOURCE_TYPES.TEACHER_AWARD
  && transaction?.isReversal === false
  && Number.isInteger(Number(transaction?.amount))
  && Number(transaction.amount) > 0
);

/** The zero-balance account a student+class starts at before any transaction. */
export const emptyAccount = ({ studentId, classId }) => ({
  schemaVersion: CLASS_POINTS_SCHEMA_VERSION,
  studentId,
  classId,
  balance: 0,
  lifetimeEarned: 0,
  lifetimeSpent: 0,
  originTeacherEmail: null,
  authorizedTeacherEmails: [],
  updatedAt: null,
});

/**
 * Replay one ledger transaction onto an account projection.
 *
 * A `teacherReversal` undoes an erroneous earning, so it is subtracted from
 * `lifetimeEarned` rather than added to `lifetimeSpent` — it was never a real
 * spend, and treating it as one would make "lifetime earned" overstate what a
 * student actually keeps. Every other negative transaction (the future
 * `rewardRedemption`) is a real spend and counts there instead.
 *
 * Throws rather than ever returning a negative balance — this is the one
 * place that invariant can be violated, so it is the one place it is
 * enforced.
 */
export const applyTransaction = (account, transaction) => {
  const amount = Number(transaction?.amount);
  if (!Number.isInteger(amount) || amount === 0) {
    reject('A ledger transaction must carry a nonzero whole-number amount.');
  }

  const nextBalance = (account?.balance || 0) + amount;
  if (nextBalance < 0) reject('This would take the account balance below zero.');

  const isReversal = transaction.sourceType === SOURCE_TYPES.TEACHER_REVERSAL;
  const isRefund = transaction.sourceType === SOURCE_TYPES.REWARD_REFUND;
  const earnedDelta = isRefund ? 0 : isReversal ? amount : Math.max(amount, 0);
  const spentDelta = isRefund ? -amount : (!isReversal && amount < 0) ? -amount : 0;

  return {
    ...account,
    schemaVersion: CLASS_POINTS_SCHEMA_VERSION,
    studentId: account?.studentId ?? transaction.studentId,
    classId: account?.classId ?? transaction.classId,
    balance: nextBalance,
    lifetimeEarned: (account?.lifetimeEarned || 0) + earnedDelta,
    lifetimeSpent: Math.max(0, (account?.lifetimeSpent || 0) + spentDelta),
    updatedAt: transaction.createdAt || account?.updatedAt || null,
  };
};

/**
 * The authorization fields (`originTeacherEmail`, `authorizedTeacherEmails`)
 * an account or transaction should carry right now, given the class's
 * CURRENT teacher of record and whatever authorization the record already
 * had.
 *
 * `originTeacherEmail` is frozen at whoever taught the class when this
 * studentId+classId wallet was first created. It is history and gives nobody
 * access: the list is the student's current teacher only
 * (functions/shared/authorizationContext.mjs).
 *
 * `studentRecord` is the student's roster row, and it is required: the student
 * may have left `classRecord`'s class, and an administrator may still undo
 * something there.
 */
export const classPointsAuthorizationContext = ({ classRecord = null, existingRecord = null, studentRecord = null } = {}) => {
  if (!studentRecord) throw new TypeError("classPointsAuthorizationContext needs the student's roster row (studentRecord).");
  const currentTeacher = cleanEmail(classRecord?.teacherOfRecord);
  const originTeacherEmail = cleanEmail(existingRecord?.originTeacherEmail) || currentTeacher;
  const authorizedTeacherEmails = currentTeacherList({ student: studentRecord, classRecord });
  return { originTeacherEmail, authorizedTeacherEmails };
};

/**
 * What a Class Points account or transaction should be rewritten to when a
 * class's teacher of record changes, or `null` when nothing should change.
 *
 * Class Points are scoped to studentId + classId and must never migrate
 * between classes: neither classId nor a balance is ever part of the returned
 * change. Who may read the record does follow the student. `classRecord` is
 * the class they are in now (null for none), and its teacher alone is listed,
 * on a wallet from an earlier class too.
 */
export const reauthorizeClassPointsRecord = (record = {}, { classRecord = null } = {}) => {
  if (!classRecord?.classId || String(record?.classId || '') !== String(classRecord.classId)) {
    const authorizedTeacherEmails = currentTeacherList({ classRecord });
    return isEmailList(record?.authorizedTeacherEmails, authorizedTeacherEmails)
      ? null : { authorizedTeacherEmails };
  }

  // The class IS the one they are in now, so that is all of the roster row this needs.
  const context = classPointsAuthorizationContext({ classRecord, existingRecord: record, studentRecord: { classId: classRecord.classId } });
  const unchanged = cleanEmail(record.originTeacherEmail) === context.originTeacherEmail
    && isEmailList(record.authorizedTeacherEmails, context.authorizedTeacherEmails);
  if (unchanged) return null;

  return context;
};

/** The immutable ledger entry a teacher award creates. */
export const buildAwardTransaction = ({
  studentId,
  classId,
  amount,
  reasonCode,
  reasonLabel,
  requestId,
  issuedByUid,
  issuedByEmail,
  originTeacherEmail,
  authorizedTeacherEmails,
  at,
}) => ({
  schemaVersion: CLASS_POINTS_SCHEMA_VERSION,
  studentId,
  classId,
  amount,
  reasonCode,
  reasonLabel,
  sourceType: SOURCE_TYPES.TEACHER_AWARD,
  issuedByUid,
  issuedByEmail,
  requestId,
  isReversal: false,
  reversalOf: null,
  originTeacherEmail,
  authorizedTeacherEmails,
  createdAt: at,
});

/**
 * The compensating ledger entry a reversal creates. `original` is the award
 * transaction being undone, complete with its own document id as `id`.
 * `originTeacherEmail`/`authorizedTeacherEmails` are the CURRENT authorization
 * context (from `classPointsAuthorizationContext`) rather than a copy of the
 * original transaction's — a legitimate teacher-of-record change between the
 * award and its reversal should not leave the reversal itself unreadable by
 * the class's current teacher.
 */
export const buildReversalTransaction = ({
  original,
  reason,
  requestId,
  issuedByUid,
  issuedByEmail,
  originTeacherEmail,
  authorizedTeacherEmails,
  at,
}) => ({
  schemaVersion: CLASS_POINTS_SCHEMA_VERSION,
  studentId: original.studentId,
  classId: original.classId,
  amount: -Math.abs(Number(original.amount) || 0),
  reasonCode: original.reasonCode,
  reasonLabel: reason || `Reversal of "${original.reasonLabel}"`,
  sourceType: SOURCE_TYPES.TEACHER_REVERSAL,
  issuedByUid,
  issuedByEmail,
  requestId,
  isReversal: true,
  reversalOf: original.id,
  originTeacherEmail,
  authorizedTeacherEmails,
  createdAt: at,
});

/**
 * The deterministic id a reversal of `transactionId` lives at. One award has
 * exactly one compensating transaction, so this id IS the "cannot be reversed
 * twice" guarantee: a second reversal attempt collides with the first rather
 * than needing a query to discover it.
 */
export const reversalTransactionId = (transactionId) => `rev_${cleanText(transactionId, 200)}`;

/**
 * "Ann K." — first name plus last initial, never the full legal name. This is
 * the only student-identifying text a public class announcement may carry;
 * the teacher-facing transaction keeps the canonical studentId separately.
 */
export const publicStudentLabel = (student = {}) => {
  const record = student && typeof student === 'object' && !Array.isArray(student) ? student : {};
  // Every candidate must read as a name for THIS student: an id, an email or a
  // placeholder never reaches the class display.
  const first = cleanText(acceptStudentNamePart(record.firstName, record), 60);
  const lastInitial = cleanText(acceptStudentNamePart(record.lastName, record), 60).slice(0, 1);
  if (first && lastInitial) return `${first} ${lastInitial}.`;
  if (first) return first;

  // A full-name field (displayName, then a Google Classroom name, then a
  // legacy copy). A lone stored last name is never shown in full.
  const identity = resolveStudentIdentity(record);
  if (!identity.hasName || identity.nameSource === 'structured') return 'A student';
  const parts = splitStudentDisplayName(identity.displayName);
  const given = cleanText(parts.firstName, 120).split(' ').filter(Boolean)[0] || '';
  const surnameInitial = cleanText(parts.lastName, 60).slice(0, 1);
  if (given && surnameInitial) return `${given} ${surnameInitial}.`;
  return given || 'A student';
};

/** How long a class announcement stays on a future display before it expires. */
export const ANNOUNCEMENT_DISPLAY_WINDOW_MS = 24 * 60 * 60 * 1000;

/**
 * A temporary, name-safe public event suitable for a future class feed. It
 * carries no studentId, no balance, and no way to reconstruct one — only what
 * a classmate is allowed to see: a safe label, the amount, why, and when it
 * stops showing. `awardTransactionId` lets a teacher screen trace it back to
 * the authoritative record without exposing that link to students.
 */
export const buildAnnouncement = ({
  classId,
  publicStudentLabel: label,
  amount,
  reasonLabel,
  awardTransactionId,
  at,
  displayWindowMs = ANNOUNCEMENT_DISPLAY_WINDOW_MS,
}) => ({
  schemaVersion: CLASS_POINTS_SCHEMA_VERSION,
  classId,
  publicStudentLabel: label,
  amount,
  reasonLabel,
  awardTransactionId,
  createdAt: at,
  expiresAt: new Date(new Date(at).getTime() + displayWindowMs).toISOString(),
});

// ---------------------------------------------------------------------------
// PERMANENT DELETION.
//
// A permanent account deletion must erase the complete Class Points
// footprint: the account projection(s), every transaction, every related
// idempotency record, and every public announcement the deleted student's
// awards produced. This is the one lifecycle event Class Points do NOT
// survive — removal from a class, disabling an account, and moving to a
// different class all preserve the wallet/history (see
// `reauthorizeClassPointsRecord` above), because those are roster facts, not
// account erasure.
//
// Announcements deliberately carry no studentId (see `buildAnnouncement`), so
// they cannot be found by querying for the student directly. They CAN be
// found by `awardTransactionId`, which is exactly why the caller must gather
// every relationship — which classes, which transaction ids, which
// idempotency keys — from the student's own account/transaction records
// BEFORE deleting any of those records: deleting a transaction first would
// destroy the only thread back to its announcement.
// ---------------------------------------------------------------------------

/** Split `list` into chunks no larger than `size`, preserving order. */
export const chunkList = (list, size) => {
  const source = Array.isArray(list) ? list : [];
  const chunks = [];
  for (let index = 0; index < source.length; index += size) {
    chunks.push(source.slice(index, index + size));
  }
  return chunks;
};

/** Firestore's current limit on the number of values in an `in` filter. */
export const FIRESTORE_IN_QUERY_LIMIT = 30;

/**
 * Plan the complete Class Points cleanup for a permanently-deleted student,
 * from everything already fetched about them.
 *
 * Pure and deterministic: the plan is entirely a function of the account and
 * transaction records that exist right now, not of when the deletion happens
 * to run. That is what makes a partially-completed deletion safe to retry —
 * as long as the caller deletes transactions and accounts LAST (after using
 * this plan to find and delete their dependent announcements and idempotency
 * records), a retry simply recomputes the same plan from whatever still
 * survives and finishes the remainder. It also means a legacy transaction
 * written before any particular field existed is still cleaned up correctly,
 * since the plan only ever reads fields transactions have always carried.
 *
 * `accounts` and `transactions` are plain objects shaped like a Firestore
 * document snapshot flattened with its id: `{ id, ...data() }`.
 */
export const planStudentClassPointsDeletion = ({ accounts = [], transactions = [] } = {}) => {
  const accountIds = (accounts || []).map((entry) => entry?.id).filter(Boolean);

  const transactionIdsByClass = new Map();
  const idempotencyKeys = new Set();
  const transactionIds = [];

  (transactions || []).forEach((entry) => {
    const transactionId = entry?.id;
    const classId = entry?.classId;
    if (!transactionId || !classId) return;
    transactionIds.push(transactionId);

    if (!transactionIdsByClass.has(classId)) transactionIdsByClass.set(classId, []);
    transactionIdsByClass.get(classId).push(transactionId);

    // Only an original award ever gets an idempotency companion document — a
    // reversal is addressed deterministically by `reversalTransactionId`
    // instead (see `reverseClassPointAward`) and never writes one.
    if (entry.sourceType === SOURCE_TYPES.TEACHER_AWARD && entry.requestId) {
      idempotencyKeys.add(classPointIdempotencyKey({
        classId, studentId: entry.studentId, requestId: entry.requestId,
      }));
    }
  });

  return {
    accountIds,
    transactionIds,
    idempotencyKeys: [...idempotencyKeys],
    transactionIdsByClass: [...transactionIdsByClass.entries()].map(([classId, ids]) => ({
      classId,
      transactionIds: ids,
    })),
  };
};
