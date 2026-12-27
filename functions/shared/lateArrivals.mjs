/*
 * AN ANSWER THAT REACHES THE SERVER AFTER THE ASSIGNMENT CLOSED.
 *
 * The device says when an answer was finished; the server knows only when it
 * arrived. An answer that arrives by the close, or within a short allowance
 * for a slow connection, counts as it always has. A later one counts by itself
 * when the server already held the same answer, saved with the server's own
 * clock before the close. Any other waits for the teacher: it is kept whole in
 * its receipt, ungraded, until they count it or do not.
 *
 * The close is this student's final close as it stands now (extensions, extra
 * time and Late Passes included). Nothing already recorded is marked again.
 */
import { SUBMISSION_DISPOSITION } from './studentSubmissionDisposition.mjs';
import { normalizeStoredResponse } from './responseCheckpointSchema.mjs';
import { normalizeQuestionRecord } from './attemptPolicy.mjs';
import { parseInstant, zonedDateKey } from './instructionalCalendar.mjs';
import { SUPPORT_DEADLINE_TIME_ZONE } from './supportDeadline.mjs';

export const LATE_ARRIVAL_ALLOWANCE_MS = 10 * 60_000;
/** No answer waits longer on a device than a school year; it only bounds the days asked about. */
const LONGEST_WAIT_MS = 400 * 86_400_000;
export const LATE_ARRIVAL_REASON = 'arrived-after-close';
export const LATE_ARRIVAL_DECLINED_REASON = 'teacher-did-not-count';
/** The student moved between the teacher's press and the write: nothing was decided. */
export const STUDENT_CHANGED_CLASS_REASON = 'student-changed-class';
/** Firestore's limit is 1 MiB a document; past this the device keeps the answer. */
export const MAX_HELD_ENVELOPE_LENGTH = 700_000;

const present = (value) => value !== null && value !== undefined;

/**
 * Did this answer arrive after the close, past the allowance? An answer the
 * device itself stamps after the close is not judged here: only a section the
 * teacher reopened accepts one.
 */
export const arrivedAfterClose = ({ capturedAt = null, finalCloseAtMs = null, now = Date.now() } = {}) => {
  if (!present(finalCloseAtMs)) return false;
  const close = Number(finalCloseAtMs);
  return Number(now) > close + LATE_ARRIVAL_ALLOWANCE_MS && Number(capturedAt || now) <= close;
};

const stable = (value) => {
  if (Array.isArray(value)) return value.map(stable);
  if (!value || typeof value !== 'object') return value;
  return Object.fromEntries(Object.keys(value).sort().map((key) => [key, stable(value[key])]));
};
// A field's `isComplete` is the page's note about itself, not the answer.
const answerOf = (response) => {
  const stored = normalizeStoredResponse(response);
  return JSON.stringify(stable(Array.isArray(stored.fields)
    ? { ...stored, fields: stored.fields.map(({ isComplete: _isComplete, ...field }) => field) }
    : stored));
};
/** The same answer, whichever of the two forms it was stored in. */
export const sameAnswer = (left, right) => Boolean(left && right) && answerOf(left) === answerOf(right);

/**
 * Did the server hold this same answer by the close?
 *
 * `checkpoint` is `{ data, savedAtMs }`; `drafts` is `{ entries, savedAtMs }`
 * with each entry's response already read (workspaceDraftRecovery.mjs). Both
 * times are the server's.
 */
export const savedBeforeClose = ({ envelope, finalCloseAtMs = null, checkpoint = null, drafts = null } = {}) => {
  // One step of a question is marked from the step, which nothing saved holds.
  if (envelope?.kind !== 'ordinarySubmission' || !envelope.response || !present(finalCloseAtMs)) return false;
  const inTime = (savedAtMs) => present(savedAtMs) && Number(savedAtMs) > 0 && Number(savedAtMs) <= Number(finalCloseAtMs);
  const variant = Number(envelope.variantIndex) || 0;
  const saved = checkpoint?.data;
  if (saved && inTime(checkpoint.savedAtMs)
    && saved.isComplete === true
    && saved.studentId === envelope.studentId
    && saved.assignmentId === envelope.assignmentId
    && Number(saved.questionIndex) === Number(envelope.questionIndex)
    && (Number(saved.variantIndex) || 0) === variant
    && sameAnswer(saved.response, envelope.response)) return true;
  if (!drafts || !inTime(drafts.savedAtMs)) return false;
  return (drafts.entries || []).some((entry) => Number.isInteger(entry.questionIndex) && entry.questionIndex === Number(envelope.questionIndex)
    && (Number(entry.variantIndex) || 0) === variant
    && sameAnswer(entry.response, envelope.response));
};

const millis = (value) => (typeof value?.toMillis === 'function' ? value.toMillis() : null);

/**
 * `savedBeforeClose`, from what is stored. The checkpoint first; the student's
 * saved work on the assignment is read only when that says no. A checkpoint
 * was saved when the database last wrote it.
 */
export const answerSavedBeforeClose = async ({ envelope, finalCloseAtMs = null, checkpointSnapshot = null, readDraft }) => {
  const checkpoint = checkpointSnapshot?.exists ? { data: checkpointSnapshot.data() || {}, savedAtMs: millis(checkpointSnapshot.updateTime) } : null;
  if (savedBeforeClose({ envelope, finalCloseAtMs, checkpoint })) return true;
  if (envelope?.kind !== 'ordinarySubmission' || !envelope.response) return false;
  const snapshot = await readDraft();
  const draft = snapshot?.exists ? snapshot.data() || {} : null;
  if (!draft || draft.studentId !== envelope.studentId) return false;
  const recovery = await import('./workspaceDraftRecovery.mjs');
  const { readWorkspaceDraftEntries } = await import('./workspaceDraftSchema.mjs');
  const entries = readWorkspaceDraftEntries(draft)
    // The key and the entry each name the question; both must agree, as in draft recovery.
    .filter((entry) => !recovery.draftKeyIsPracticeBucket(entry.key) && [null, entry.questionIndex].includes(recovery.questionIndexFromDraftKey(entry.key)))
    .map((entry) => ({ questionIndex: entry.questionIndex, variantIndex: entry.variantIndex, response: recovery.responseFromDraftEntry(entry) }));
  return savedBeforeClose({ envelope, finalCloseAtMs, drafts: { entries, savedAtMs: millis(draft.updatedAt) } });
};

/**
 * THE DAY AN ANSWER COUNTS AS GIVEN ON (latePoints.mjs counts late days from
 * it). The rule above, with the end of each day as the close: the first day,
 * from the one the device says, that the answer had reached the server by.
 * With no such day, the moment it arrived. An answer taken for the student's
 * final close is never counted after it. `savedBy(closeMs)` is
 * answerSavedBeforeClose for that close, asked only when it can matter.
 */
export const answerCountsFrom = async ({ capturedAt = null, now = Date.now(), finalCloseAtMs = null, savedBy, timeZone = SUPPORT_DEADLINE_TIME_ZONE }) => {
  const captured = Math.max(Math.min(Number(capturedAt || now), Number(now)), Number(now) - LONGEST_WAIT_MS);
  const endOfDay = (atMs) => parseInstant(zonedDateKey(atMs, timeZone), { endOfDay: true, timeZone });
  const late = (close) => arrivedAfterClose({ capturedAt: captured, finalCloseAtMs: close, now });
  const first = endOfDay(captured);
  if (!late(first)) return captured;
  let close = first;
  if (await savedBy(Number(now))) {
    // eslint-disable-next-line no-await-in-loop
    while (late(close) && !await savedBy(close)) close = endOfDay(close + 1);
  } else close = endOfDay(Number(now) - LATE_ARRIVAL_ALLOWANCE_MS);
  if (close === first) return captured;
  const latest = present(finalCloseAtMs) && captured <= Number(finalCloseAtMs) ? Math.min(Number(now), Number(finalCloseAtMs)) : Number(now);
  return Math.min(close, latest);
};

/**
 * The decision for one answer that arrived after the close.
 *
 * Held: an answer that would be recorded, and one that only waits for an
 * earlier answer, or an earlier new question, that is itself held. Everything
 * else keeps its decision.
 */
export const decideLateArrival = ({ decision, late = false, saved = false } = {}) => {
  if (!late || saved) return decision;
  const waits = decision?.disposition === SUBMISSION_DISPOSITION.ACCEPTED
    || decision?.reason === 'awaiting-earlier-attempt' || decision?.reason === 'variant-superseded';
  return waits ? { disposition: SUBMISSION_DISPOSITION.HELD_FOR_TEACHER, reason: LATE_ARRIVAL_REASON } : decision;
};

/** What a held receipt keeps beside its ordinary fields, or null when the answer is too large to keep. */
export const heldReceiptFields = ({ envelope, classId, finalCloseAtMs }) => {
  const heldEnvelope = JSON.stringify(envelope);
  if (heldEnvelope.length > MAX_HELD_ENVELOPE_LENGTH) return null;
  // Text, because an answer may hold lists inside lists, which Firestore does not store.
  return { classId, heldEnvelope, closedAt: new Date(Number(finalCloseAtMs)) };
};

export const receiptIsHeld = (receipt) => receipt?.disposition === SUBMISSION_DISPOSITION.HELD_FOR_TEACHER;

const keptEnvelope = (receipt) => {
  if (typeof receipt?.heldEnvelope !== 'string') return null;
  try { return JSON.parse(receipt.heldEnvelope); } catch { return null; }
};
/** The answer a held receipt keeps, or null. */
export const heldEnvelopeOf = (receipt) => (receiptIsHeld(receipt) ? keptEnvelope(receipt) : null);

/**
 * A try the teacher did not count uses up none of the student's tries, but the
 * device numbered the later ones after it. The same answer, numbered as the
 * record stands, when every earlier try at the question is recorded or was not
 * counted. Null when one still waits for the teacher or has not arrived.
 *
 * `receipts` are this student's receipts for the question.
 */
export const numberedWithoutDeclined = ({ envelope, canonicalRecord = null, receipts = [] } = {}) => {
  const recorded = normalizeQuestionRecord(canonicalRecord).totalAttempts;
  const before = Number(envelope?.previousTotalAttempts) || 0;
  const earlier = receipts.filter((receipt) => {
    const kept = keptEnvelope(receipt);
    return kept && (Number(kept.variantIndex) || 0) === (Number(envelope.variantIndex) || 0) && (Number(kept.previousTotalAttempts) || 0) < before;
  });
  if (earlier.some(receiptIsHeld)) return null;
  // Two pages open at once can number two tries the same: that is one number accounted for.
  const declined = new Set(earlier.filter((receipt) => receipt.reason === LATE_ARRIVAL_DECLINED_REASON)
    .map((receipt) => Number(keptEnvelope(receipt).previousTotalAttempts) || 0)).size;
  return declined > 0 && recorded < before && recorded + declined >= before ? { ...envelope, previousTotalAttempts: recorded } : null;
};
