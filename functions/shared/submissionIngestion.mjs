/*
 * SERVER INGESTION OF AN ORDINARY STUDENT SUBMISSION.
 *
 * Before PR #226 a Submit wrote canonical grade state straight from the
 * browser. After it, the browser queued the submission locally and a background
 * client Firestore transaction carried it to `grades/{studentId}`. That moved
 * the one write that a teacher's gradebook depends on onto the least reliable
 * component in the system: a Chromebook's network, holding a transaction that
 * does not queue offline the way an ordinary write does.
 *
 * This module is the contract for doing that write on the SERVER instead. The
 * browser still acknowledges locally and instantly; a durable envelope is sent
 * in the background and answered with a receipt.
 *
 * THIS IS THE ONLY WAY STUDENT WORK REACHES THE RECORD.
 *
 * `grades/{studentId}` used to be student-writable apart from a few pinned
 * maps, so this path started out as no more authority than the client already
 * had. It is now the only one: firestore.rules lets a student's client change
 * nothing on its grade document but its engagement time
 * (functions/shared/gradeDocumentAuthority.mjs), so the canonical record this
 * module reads as its baseline — attempts, status, credit, submission
 * identity — is the server's own, and what it writes cannot be rewritten from
 * the student's console afterwards. On the envelope itself:
 *
 *   - for a question the shared grading registry can mark — an ordinary type,
 *     a registry tool mode with a shared grader (serverGrading/), or a
 *     Question Family instance rebuilt from its delivery pin — the student's
 *     RAW RESPONSE is re-graded here and the browser's verdict is discarded.
 *     That is strictly more secure than the path it replaces.
 *   - a Step Algebra step that carries its raw work (`stepWork`) earns the
 *     step credit the server derives from that work, applied to the
 *     server's own record; the browser's step record is not read.
 *   - for everything else the envelope's record is accepted, but sanitized
 *     through the shared attempt policy and bounded by the attempt count the
 *     server itself read. A browser cannot mint attempts, jump attempt counts,
 *     or hand itself a terminal `correct` on a question it has already failed.
 *   - Secure Test Cycle, My Math Path and server-graded tools never enter here
 *     at all; they keep their own server-authoritative state machines.
 */
import {
  normalizeOrdinaryResponse,
  responseIsBlank,
} from './ordinaryResponseGrading.mjs';
import {
  gradeServerResponse,
  serverResponseGradingSupport,
  serverResponseIsBlank,
  questionGraderAccepts,
  sharedGraderDrift,
  usesToolResponse,
} from './serverGrading/serverResponseGrading.mjs';
import { BLANK_RESPONSE_REASON } from './serverGrading/blankWork.mjs';
import { isToolResponse } from './serverGrading/toolResponseContract.mjs';
import { attemptInputsFromGrading } from './serverGrading/gradingResult.mjs';
import { gradeModelingLabEvaluation } from './serverGrading/modelingLabGrading.mjs';
import {
  getAttemptsRemaining,
  beforeLatePoints,
  getQuestionCredit,
  normalizeQuestionRecord,
  recordQuestionAttempt,
  recordQuestionStep,
  resolveQuestionMaximumAttempts,
  resolveTeacherGrantedExtraAttempts,
} from './attemptPolicy.mjs';
import { withLatePoints } from './latePoints.mjs';
import { STEP_CREDIT_SURFACES, stepCreditContext, unverifiedStep, verifyStepAlgebraStep } from './serverGrading/stepAlgebraStepVerification.mjs';
import { GRADING_AUTHORITY } from './serverGrading/gradingAuthority.mjs';
import { getEffectiveActivityPolicy } from './activityPolicies.mjs';
import { buildAttemptEvidenceEvent } from './attemptEvidenceEvent.mjs';
import {
  classworkGradeProjection,
  dolSectionProjection,
  evaluateClassworkCompletionRule,
  mergeSupportUsage,
} from './assignmentProjections.mjs';
import { parseInstant, zonedDateKey } from './instructionalCalendar.mjs';
import { dolTeacherRecoveryActiveAt, SCHOOL_TIME_ZONE } from './sectionDeadline.mjs';
import {
  SUBMISSION_DISPOSITION,
  classifyCapturedSubmission,
  sectionWasOpenAtCapture,
} from './studentSubmissionDisposition.mjs';
import {
  captureAutomaticGradingEvidence,
  responseInspectionEvidenceDocumentId,
} from './responseInspector.mjs';
import { familySupportsGranted, resolveServerGradingQuestion } from './questionFamilyGrading.mjs';
import { deliveredQuestionForGrading } from './serverGrading/deliveredQuestion.mjs';
import { normalizeDeliveryPin } from './questionGenerationIdentity.mjs';
import { classifyMisconceptions } from './misconceptionClassifiers.mjs';

import { PROGRESS_KINDS, boundedQuestionSeconds } from './submissionEnvelope.mjs';
import { calculatorTechniquesOn, isCalculatorTechniqueItem, isPlaneSpaceItem, planeSpaceOn } from './learningDesignSwitches.mjs';

export {
  FORBIDDEN_ENVELOPE_FIELDS,
  INGESTIBLE_KINDS,
  MAX_ENVELOPES_PER_CALL,
  MAX_QUESTION_TIME_SECONDS,
  PROGRESS_KINDS,
  SUBMISSION_ENVELOPE_SCHEMA_VERSION,
  assertEnvelopeCarriesNoSecureData,
  buildProgressEnvelope,
  buildSubmissionEnvelope,
  captureSectionAccessProof,
  normalizeIngestionEnvelope,
  normalizeProgressEnvelope,
  normalizeSubmissionEnvelope,
  resolveLiveSectionAccess,
} from './submissionEnvelope.mjs';

const text = (value) => String(value ?? '');
const trimmed = (value) => text(value).trim();
const list = (value) => (Array.isArray(value) ? value : []);
const finite = (value, fallback = 0) => (Number.isFinite(Number(value)) ? Number(value) : fallback);
// A grader's refusal that means "this surface is graded on the device", not
// "this work could not be graded".
const DEVICE_GRADED_REASON = /^mode-not-server-gradable(?::|$)/;
// A surface that produces no academic result, so none can be claimed for it.
const NEVER_GRADED_REASON = /^non-graded(?::|$)/;

/** The Warm-Up window the browser recorded, judged against the capture time. */
export const warmupWasActiveAtCapture = (timedSectionAccess, capturedAt) => {
  if (timedSectionAccess?.role !== 'warmup') return null;
  if (trimmed(timedSectionAccess.status) !== 'active') return false;
  const endsAt = timedSectionAccess.endsAt ? new Date(timedSectionAccess.endsAt).getTime() : Number.NaN;
  return !Number.isFinite(endsAt) || finite(capturedAt, Date.now()) <= endsAt;
};

/*
 * THE ACTIVITY A SUBMISSION IS JUDGED UNDER IS ITS QUESTION'S.
 *
 * The role decides the attempt limit, the section window, the DOL bucket and
 * the evidence event. The device names it, and can leave it out (a row queued
 * by an older build, or a forged envelope); an envelope with no role used to
 * be judged as Classwork: three attempts at a DOL, quiz or test question, and
 * no section window. The stored question is authoritative wherever it carries
 * a role, so that role fills a missing one. An envelope that names a DIFFERENT
 * role is not corrected here: envelopeMatchesQuestion holds it for a teacher.
 * Only a question with no role, from an assignment that predates roles, is
 * judged by what the device said.
 */
export const withAuthoritativeActivityRole = ({ envelope, question = null } = {}) => {
  const authoritative = trimmed(question?.activityRole).toLowerCase();
  if (!envelope || envelope.activityRole || !authoritative) return envelope;
  return { ...envelope, activityRole: authoritative };
};

/*
 * ON A TEST CYCLE, ONLY THE SECURE STAGES ARE SECURE. REVIEW IS ORDINARY WORK.
 *
 * Ingestion, question progress and checkpoint finalization used to refuse a
 * whole Test Cycle assignment ("secure-assignment-excluded"). But none of a
 * cycle's secure work is in the assignment's runtime questions: the Test and
 * Retest are issued item by item through exam sessions, and preflight refuses
 * a cycle that authors a secure stage as student-visible content. What IS in
 * them is the Review: instructional, hints allowed, and the thing the Test
 * gate reads from `gradesByAssignment`. Refusing it meant a student's Review
 * answers were acknowledged on the device and never reached the server, so
 * the teacher saw 0/12 after every refresh and Review could never unlock the
 * Test. The mastery-gated Review grading below was written for exactly these
 * submissions and could not run.
 *
 * So: an assignment flagged `secure` is refused whole, as before. On a Test
 * Cycle, a question whose role in the SERVER'S copy of the assignment is
 * `review` is ordinary work; any other question stays refused. The role is
 * the stored question's, never the envelope's, so a device cannot claim
 * "review" to have anything else accepted.
 */
export const excludedAsSecureWork = ({ testCycle = false, secure = false, question = null } = {}) => {
  if (secure === true) return true;
  if (testCycle !== true) return false;
  return trimmed(question?.activityRole).toLowerCase() !== 'review';
};

/**
 * Does this envelope describe the question the server is holding?
 *
 * A queued submission that names a different question than the assignment now
 * has at that index cannot be written into it. That is not a retry problem, so
 * it is kept for review rather than graded or destroyed.
 */
export const envelopeMatchesQuestion = ({ envelope, question, canonicalRecord }) => {
  if (!question || typeof question !== 'object') return { ok: false, reason: 'question-index-not-found' };
  const authoritativeId = trimmed(question.questionId || question.id) || null;
  const claimedId = trimmed(envelope.questionId) || null;
  // Older queued rows predate carrying a question id; identity then rests on
  // the index and the variant, exactly as it did when they were written.
  if (claimedId && authoritativeId && claimedId !== authoritativeId) {
    return { ok: false, reason: 'question-identity-mismatch' };
  }
  const canonicalVariant = Math.max(0, finite(canonicalRecord?.variantIndex, 0));
  if (envelope.kind !== 'questionReplacement' && Math.max(0, finite(envelope.variantIndex, 0)) !== canonicalVariant) {
    return { ok: false, reason: 'variant-superseded' };
  }
  const authoritativeRole = trimmed(question.activityRole).toLowerCase();
  if (envelope.activityRole && authoritativeRole && envelope.activityRole !== authoritativeRole) {
    return { ok: false, reason: 'activity-role-mismatch' };
  }
  return { ok: true, reason: null };
};

/*
 * THE ACADEMIC TIME OF A SUBMISSION IS WHEN THE STUDENT PRESSED SUBMIT.
 *
 * Not when the queue drained, and not when this function ran. A response
 * captured on September 14 and ingested on September 15 is September 14 work:
 * it belongs to that instructional day, to that DOL date bucket, and to that
 * position in the student's attempt history. Recording the ingestion time
 * instead silently moves a grade between school days, which is worse than the
 * delay it came from.
 *
 * `capturedAt` is a client clock, so it is BOUNDED by the server's own reading:
 * a device with a wrong clock cannot backdate work before the assignment was
 * released, and cannot postdate it into the future. Eligibility has already
 * been decided by `decideSubmissionIngestion` before this is used — this is
 * only about which moment an ACCEPTED submission is recorded at.
 */
export const resolveAcademicOccurrenceAt = ({ envelope, assignment = null, ingestedAt = Date.now() } = {}) => {
  const captured = finite(envelope?.capturedAt, 0);
  if (!captured) return ingestedAt;
  // Never later than the moment the server is handling it.
  const upperBound = Math.min(captured, finite(ingestedAt, Date.now()));
  const releasedAt = assignment ? parseInstant(assignment.releaseAt || assignment.releaseDate, { endOfDay: false }) : null;
  // Never earlier than the assignment could be worked on.
  return releasedAt !== null && upperBound < releasedAt ? releasedAt : upperBound;
};

/**
 * Decide what to do with one envelope, from authoritative context the caller
 * has already read. Reads nothing, writes nothing, trusts no verdict.
 */
export const decideSubmissionIngestion = ({
  envelope: claimedEnvelope,
  assignmentExists,
  gradeRecordExists,
  authorizedForClass,
  assignmentClosedAtCapture,
  liveSectionAccess = null,
  teacherHadWarmupOpen = false,
  question = null,
  canonicalRecord = null,
  deliveryAttempts = 0,
  now = Date.now(),
} = {}) => {
  const envelope = withAuthoritativeActivityRole({ envelope: claimedEnvelope, question });
  if (!envelope) return { disposition: SUBMISSION_DISPOSITION.PERMANENTLY_INVALID, reason: 'unreadable-envelope' };

  const canonical = normalizeQuestionRecord(canonicalRecord);
  const warmupActive = warmupWasActiveAtCapture(envelope.timedSectionAccess, envelope.capturedAt);
  // The device says a teacher had the Warm-Up open; the stored question says it
  // is a Warm-Up and the assignment says it was open (teacherHadWarmupOpenAt).
  const deviceSawReopen = warmupActive === true && envelope.timedSectionAccess?.teacherTimerScheduled === true;
  const isWarmupQuestion = trimmed(question?.activityRole).toLowerCase() === 'warmup';
  const classification = classifyCapturedSubmission({
    actionId: envelope.actionId,
    kind: envelope.kind,
    activityRole: envelope.activityRole,
    capturedAt: envelope.capturedAt,
    previousTotalAttempts: envelope.previousTotalAttempts,
    canonicalRecord: canonical,
    assignmentExists,
    gradeRecordExists,
    authorizedForClass,
    assignmentClosedAtCapture,
    teacherReopenedWarmupAtCapture: deviceSawReopen && isWarmupQuestion ? teacherHadWarmupOpen : false,
    warmupActiveAtCapture: envelope.activityRole === 'warmup' ? warmupActive : null,
    sectionOpenAtCapture: sectionWasOpenAtCapture({
      capturedSectionAccess: envelope.capturedSectionAccess,
      liveSectionAccess,
      capturedAt: envelope.capturedAt,
    }),
    deliveryAttempts,
    now,
  });
  if (classification.disposition !== SUBMISSION_DISPOSITION.ACCEPTED) return classification;

  const identity = envelopeMatchesQuestion({ envelope, question, canonicalRecord: canonical });
  if (!identity.ok) {
    // The work exists and the student did it; MathMaster just cannot prove which
    // question it belongs to any more. Keep it for a teacher, never guess.
    return { disposition: SUBMISSION_DISPOSITION.NEEDS_REVIEW, reason: identity.reason };
  }
  return { disposition: SUBMISSION_DISPOSITION.ACCEPTED, reason: null };
};

/*
 * ELAPSED TIME ON A QUESTION: THE ONE THING A PROGRESS READING MAY CHANGE.
 *
 * The record to write for a `questionProgress` envelope, or null when it would
 * change nothing. An existing record keeps every field byte-for-byte —
 * status, attempts, credit, parts, `lastSubmissionId`, a family pin — and only
 * its `timeSpent` rises; a smaller or equal reading (an older tab, a replay)
 * writes nothing, so delivery order and duplicates do not matter. A question
 * with no record yet gets the empty record the browser used to write, which
 * is how "viewed but not answered" reads in the teacher's case review.
 */
export const questionProgressRecord = ({ canonicalRecord = null, timeSpentSeconds = 0 } = {}) => {
  const seconds = boundedQuestionSeconds(timeSpentSeconds);
  const existing = canonicalRecord && typeof canonicalRecord === 'object' && !Array.isArray(canonicalRecord)
    ? canonicalRecord
    : null;
  const recorded = Math.max(0, finite(existing?.timeSpent, 0));
  if (seconds <= recorded) return null;
  // A legacy string record ('attempted') becomes the object the browser wrote
  // for it; it never reads as more than it did.
  return existing ? { ...existing, timeSpent: seconds } : { ...normalizeQuestionRecord(canonicalRecord), timeSpent: seconds };
};

/**
 * Decide what one progress envelope does, from authoritative context the
 * caller has already read. Elapsed time is not academic evidence, so anything
 * that proves it can never be recorded retires the queue row rather than
 * keeping a device retrying it; only a roster row that has not been written
 * yet is worth waiting for.
 */
export const decideQuestionProgress = ({
  envelope,
  assignmentExists,
  gradeRecordExists,
  secureAssignment = false,
  authorizedForClass,
  question = null,
  canonicalRecord = null,
} = {}) => {
  const outcome = (disposition, reason, record = null) => ({ disposition, reason, record });
  if (!envelope || !PROGRESS_KINDS.includes(envelope.kind)) {
    return outcome(SUBMISSION_DISPOSITION.PERMANENTLY_INVALID, 'unreadable-envelope');
  }
  if (gradeRecordExists === false) return outcome(SUBMISSION_DISPOSITION.RETRYABLE, 'grade-record-missing');
  if (assignmentExists === false) return outcome(SUBMISSION_DISPOSITION.PERMANENTLY_INVALID, 'assignment-missing');
  if (secureAssignment === true) return outcome(SUBMISSION_DISPOSITION.PERMANENTLY_INVALID, 'secure-assignment-excluded');
  if (authorizedForClass !== true) {
    return outcome(SUBMISSION_DISPOSITION.PERMANENTLY_INVALID, 'assignment-not-assigned-to-class');
  }
  if (!question || typeof question !== 'object') {
    return outcome(SUBMISSION_DISPOSITION.PERMANENTLY_INVALID, 'question-index-not-found');
  }
  const record = questionProgressRecord({ canonicalRecord, timeSpentSeconds: envelope.timeSpentSeconds });
  return outcome(SUBMISSION_DISPOSITION.ACCEPTED, record ? null : 'time-already-recorded', record);
};

/**
 * Is this question finished under the server's own attempt limit? `correct`,
 * or `expired` with no attempt left — the rule recordQuestionAttempt and
 * recordQuestionStep apply. A teacher-granted extra attempt raises the limit,
 * which is how it reopens an expired question.
 */
export const questionIsFinal = (record, maximumAttempts) => {
  const current = normalizeQuestionRecord(record);
  if (current.status === 'correct') return true;
  return current.status === 'expired' && getAttemptsRemaining(current, Math.max(1, finite(maximumAttempts, 3))) <= 0;
};

/*
 * SANITIZING A BROWSER-SUPPLIED ATTEMPT RECORD.
 *
 * Only for question types the server cannot mark. The record is rebuilt from
 * the server's own canonical read so the fields that decide credit are bounded:
 *
 *   - the attempt count is the SERVER's: the count it read plus at most the
 *     one attempt this envelope made — never a claimed value, so it cannot go
 *     backwards (only an authorized replacement resets it) or jump;
 *   - a question already terminal cannot be un-terminalled: `correct`, or
 *     `expired` with no attempt left under the server's own attempt limit
 *     (a teacher-granted extra attempt reopens it, exactly as it does for
 *     recordQuestionAttempt);
 *   - partial credit is clamped to the attempt policy's 90% ceiling unless
 *     the record is `correct`, and may never fall below what is already
 *     recorded, so a retry cannot erase earned credit and a claimed 100%
 *     cannot impersonate a correct answer;
 *   - `lastSubmissionId` is stamped here, never accepted from the envelope.
 *
 *   - a claimed `correct` is refused outright where it cannot be legitimate:
 *     on a step submission, and on a submission that withheld the raw
 *     response for a question the server could have marked.
 *
 * Before this branch the code did not hold the first three lines its own
 * comment promised (docs/architecture/SERVER_GRADING_COVERAGE.md, "Sanitizer
 * gaps"): a claimed `correct` overwrote an exhausted `expired` record, a
 * claimed attemptCount of 0 reset the count, and a claimed 100% partial
 * credit counted as full credit without a correct answer.
 */
const ATTEMPT_STATUSES = new Set(['unattempted', 'attempted', 'correct', 'expired']);

const stripNonCanonicalInspectionFields = (record = {}) => {
  const {
    gradeOverride: _gradeOverride,
    gradeAuditHistory: _gradeAuditHistory,
    teacherGradeOverrideDisplay: _teacherGradeOverrideDisplay,
    gradingEvidence: _gradingEvidence,
    ...clean
  } = record;
  return clean;
};

/*
 * A REPLACEMENT QUESTION IS ALLOWED TO RESET THE ATTEMPT HISTORY.
 *
 * `requestReplacementQuestion` clears `totalAttempts` and `bestPartialCredit`
 * for a DOL replacement, deliberately: the student is answering a NEW question
 * and starts again on it. Clamping those fields up to the canonical values the
 * way every other field is clamped breaks the next submission — it would arrive
 * with `previousTotalAttempts: 0`, be compared against the restored count, be
 * classified `superseded`, and be retired WITHOUT EVER BEING GRADED. That is
 * the exact silent-loss shape this whole change exists to remove.
 *
 * The reset is still not the browser's to assert. It is honoured only when the
 * SERVER's own record agrees a replacement was legitimately issued: the
 * question had to be expired, and the variant has to move forward. A student
 * cannot wipe the attempt count on a question they simply do not like.
 */
const replacementResetIsAuthorized = ({ envelope, canonical, claimed }) => (
  envelope.kind === 'questionReplacement'
  && canonical.status === 'expired'
  && finite(claimed.variantIndex, 0) > finite(canonical.variantIndex, 0)
);

/**
 * Will this envelope reset its question to "unattempted" (an authorized
 * replacement)? Readers that must see the tracker as it will read once the
 * envelope lands — the reduced-item projection — ask this rather than guess.
 */
export const envelopeResetsRecord = ({ envelope, canonicalRecord }) => replacementResetIsAuthorized({
  envelope: envelope || {},
  canonical: stripNonCanonicalInspectionFields(normalizeQuestionRecord(canonicalRecord)),
  claimed: stripNonCanonicalInspectionFields(normalizeQuestionRecord(envelope?.record)),
});

const withoutClaimedMisconceptionCodes = (partGrades) => list(partGrades).map((part) => {
  if (!part || typeof part !== 'object' || !('misconceptionCode' in part)) return part;
  const { misconceptionCode: _dropped, ...kept } = part;
  return kept;
});

export const sanitizeClientAttemptRecord = ({
  envelope,
  canonicalRecord,
  maximumAttempts,
  // False when a claimed `correct` cannot be legitimate: a step submission
  // (recordQuestionStep never completes a question), or a submission that
  // withheld the raw response for a question the server could have marked.
  allowClaimedCorrect = true,
}) => {
  const canonical = stripNonCanonicalInspectionFields(normalizeQuestionRecord(canonicalRecord));
  const { bestRawPartialCredit: _claimedRawCredit, latePoints: _claimedLatePoints, ...claimed } = stripNonCanonicalInspectionFields(normalizeQuestionRecord(envelope.record));
  const resetting = replacementResetIsAuthorized({ envelope, canonical, claimed });

  if (resetting) {
    // The record the replacement policy itself produces, rebuilt on the server
    // from the server's own canonical row rather than trusted from the wire.
    return normalizeQuestionRecord({
      ...canonical,
      status: 'unattempted',
      attemptCount: 0,
      questionDetails: '',
      lastResponseKey: '',
      partialCredit: 0,
      // `clearHistory`/`clearBest` ride together on a DOL replacement; anything
      // the client did not clear stays at the canonical value.
      totalAttempts: Math.min(finite(claimed.totalAttempts, 0), finite(canonical.totalAttempts, 0)),
      bestPartialCredit: Math.min(finite(claimed.bestPartialCredit, 0), finite(canonical.bestPartialCredit, 0)),
      stepGrades: Array.isArray(claimed.stepGrades) && claimed.stepGrades.length === 0 ? [] : canonical.stepGrades,
      variantIndex: finite(claimed.variantIndex, 0),
      algebraState: null,
      partGrades: [],
    });
  }

  const attemptLimit = Math.max(1, finite(maximumAttempts, 3));
  // TERMINAL STAYS TERMINAL — the same rule recordQuestionAttempt and
  // recordQuestionStep apply to a server-graded attempt. Nothing the browser
  // claims about a finished question is recorded.
  if (questionIsFinal(canonical, attemptLimit)) {
    return canonical;
  }

  const advanced = finite(claimed.totalAttempts, 0) > finite(canonical.totalAttempts, 0);
  const totalAttempts = Math.min(finite(canonical.totalAttempts, 0) + (advanced ? 1 : 0), finite(claimed.totalAttempts, 0) || finite(canonical.totalAttempts, 0));
  // The attempt count is the server's own: what it read, plus the one attempt
  // this envelope made. A claimed count is never consulted — a client that
  // could hold it down would have unlimited attempts on a one-try question.
  const attemptCount = Math.min(attemptLimit, Math.max(finite(canonical.attemptCount, 0), 0) + (advanced ? 1 : 0));
  const claimedStatus = ATTEMPT_STATUSES.has(claimed.status) && (allowClaimedCorrect || claimed.status !== 'correct')
    ? claimed.status
    : 'attempted';
  // Out of attempts and not correct is expired, whatever the claim says — the
  // state recordQuestionAttempt would have written.
  const status = claimedStatus !== 'correct' && attemptCount >= attemptLimit && advanced ? 'expired' : claimedStatus;
  // The attempt policy's ceiling: partial work never impersonates a correct
  // answer (attemptPolicy.mjs recordQuestionAttempt, calculateStepPartialCredit).
  const creditCeiling = status === 'correct' ? 100 : 90;
  const boundedCredit = (value) => Math.max(0, Math.min(creditCeiling, finite(value, 0)));
  return normalizeQuestionRecord({
    ...canonical,
    ...claimed,
    // A browser's record is never misconception evidence: any code it put on
    // a part is dropped here (misconceptionCodes.mjs — only the server's own
    // classification of work it graded is stored, on the evidence event).
    partGrades: withoutClaimedMisconceptionCodes(claimed.partGrades),
    status,
    attemptCount,
    totalAttempts: Math.max(totalAttempts, finite(canonical.totalAttempts, 0)),
    variantIndex: envelope.kind === 'questionReplacement'
      ? Math.max(finite(canonical.variantIndex, 0), finite(claimed.variantIndex, 0))
      : finite(canonical.variantIndex, 0),
    partialCredit: Math.max(finite(canonical.partialCredit, 0), boundedCredit(claimed.partialCredit)),
    bestPartialCredit: Math.max(
      finite(canonical.bestPartialCredit, 0),
      boundedCredit(claimed.bestPartialCredit ?? claimed.partialCredit),
    ),
    timeSpent: Math.max(finite(canonical.timeSpent, 0), Math.max(0, Math.min(86_400, finite(claimed.timeSpent, 0)))),
  });
};

/**
 * MAY THE DEVICE'S OWN VERDICT BE RECORDED FOR THIS SUBMISSION?
 *
 * Only for a question the server holds and has no grader or key for
 * (serverResponseGradingSupport: generated per student, a variant pool, a
 * type no shared grader covers). For every other question the server decides,
 * so work it cannot read is held for a teacher: nothing is written, no try is
 * spent and the device keeps the work. Returns why it is held, or null.
 *
 * A step is no answer: it is judged by the server or earns nothing
 * (buildIngestedAttempt), and only a question that opens the Step Algebra
 * workspace has any.
 */
export const deviceVerdictRefusal = ({ kind, question, family = null, regradeReason = null }) => {
  if (kind === 'questionReplacement') return null;
  if (family?.familyBacked && !family.question) return family.reason || 'family-delivery-missing';
  const support = serverResponseGradingSupport(question);
  if (support.authority === GRADING_AUTHORITY.NON_GRADED || NEVER_GRADED_REASON.test(text(support.reason))) return support.reason;
  if (kind === 'stepSubmission') {
    if (!STEP_CREDIT_SURFACES.includes(support.surfaceId)) return 'step-not-offered';
    return support.supported ? 'step-not-checked' : null;
  }
  if (!support.supported || DEVICE_GRADED_REASON.test(text(regradeReason))) return null;
  return regradeReason || 'response-not-graded';
};

/**
 * Can the server mark this submission itself?
 *
 * When it can, the browser's verdict is not consulted at all. A step submission
 * is not a final answer and is never re-graded here: a Step Algebra step that
 * carries its raw work is credited by verifyStepAlgebraStep in
 * buildIngestedAttempt, and one that does not earns nothing.
 */
export const serverCanRegradeEnvelope = ({ envelope, question }) => {
  if (envelope?.kind !== 'ordinarySubmission') return { regrade: false, reason: `kind:${envelope?.kind || 'unknown'}` };
  const support = serverResponseGradingSupport(question);
  if (!support.supported) return { regrade: false, reason: support.reason };
  if (!envelope.response || responseIsBlank(envelope.response)) return { regrade: false, reason: 'no-raw-response' };
  // A structured-response surface (a registry tool, or a question type graded
  // by a shared structured grader) can only be marked from its structured
  // work. A response captured by a client built BEFORE that contract existed
  // — still sitting in a Chromebook's offline queue — carries only an opaque
  // string. It is not lost: it is held for a teacher, unmarked, and the device
  // keeps it (deviceVerdictRefusal). See docs/architecture/
  // SERVER_GRADING_COVERAGE.md "Legacy-shaped responses".
  if (usesToolResponse(question) && !isToolResponse(envelope.response)) {
    return { regrade: false, reason: 'legacy-unstructured-response' };
  }
  if (!questionGraderAccepts(question, envelope.response)) {
    return { regrade: false, reason: 'legacy-unstructured-response' };
  }
  // Never reachable once the coverage gate passes; fail-closed if it were.
  if (sharedGraderDrift(question).length) return { regrade: false, reason: 'grader-declaration-drift' };
  return { regrade: true, reason: null };
};

/**
 * Turn an accepted envelope into the canonical attempt and every projection it
 * owns — through the same attempt policy, evidence builder and completion rule
 * a manual Submit and the deadline finalizer already use.
 */
export const buildIngestedAttempt = ({
  envelope: claimedEnvelope,
  assignment,
  question,
  canonicalRecord,
  gradeDocument = {},
  classworkIndices = [],
  dolIndices = [],
  dolSectionScore = null,
  // WHEN THE STUDENT DID IT, and separately WHEN THE SERVER HEARD ABOUT IT.
  // Everything academic below is stamped with the first. The second reaches
  // only the receipt, which is a delivery fact rather than an academic one.
  occurredAt = null,
  ingestedAt = Date.now(),
  timeZone = SCHOOL_TIME_ZONE,
  // For a Modeling Lab question: the server-written evaluation this attempt
  // names (modelingLabGrading.mjs selectModelingLabMarker), read by the
  // caller inside the same transaction. Never anything the browser sent.
  modelingLabMarker = null,
  // The student's private override record (studentAssignmentOverrides.mjs),
  // read by the caller inside the same transaction: their own DOL attempt
  // grant. The envelope is never consulted for it.
  privateOverride = undefined,
  // When it counts as given, for late points alone (lateArrivals.mjs answerCountsFrom).
  countsFrom = null,
} = {}) => {
  const envelope = withAuthoritativeActivityRole({ envelope: claimedEnvelope, question });
  const canonical = stripNonCanonicalInspectionFields(normalizeQuestionRecord(canonicalRecord));
  const academicAt = occurredAt === null || occurredAt === undefined
    ? resolveAcademicOccurrenceAt({ envelope, assignment, ingestedAt })
    : finite(occurredAt, ingestedAt);
  // The role is the question's own (withAuthoritativeActivityRole above) and
  // the assignment is the server's copy: an assignment that declares unlimited
  // attempts has them on its Warm-Up, Classwork and Practice, and a DOL, quiz
  // or test in the same assignment keeps its one.
  const activityPolicy = getEffectiveActivityPolicy(envelope.activityRole, assignment);
  const teacherGrantedExtraAttempts = resolveTeacherGrantedExtraAttempts({
    assignment,
    activityRole: envelope.activityRole,
    classId: gradeDocument?.classId || null,
    studentId: envelope?.studentId || null,
    privateOverride,
  });
  // The question the student was shown: the stored question with the same
  // runtime repair QuestionEngine applies, and — for a question-family slot —
  // the instance rebuilt from its delivery pin.
  const family = envelope.kind === 'questionReplacement'
    ? { familyBacked: false, question: deliveredQuestionForGrading(question), pin: null, reason: null }
    : resolveServerGradingQuestion({
      assignment,
      question,
      questionIndex: envelope.questionIndex,
      variantIndex: canonical.variantIndex,
      canonicalRecord: canonical,
      claimedDelivery: envelope.familyDelivery,
      studentId: envelope?.studentId || null,
      classId: gradeDocument?.classId || null,
      // A pin's support must be one this student's profile grants (SI03):
      // when they did the work, or when it reached the server.
      grantedSupports: familySupportsGranted(gradeDocument, { at: [academicAt, ingestedAt] }),
    });
  // A delivery pin was offered but cannot be trusted — it does not reproduce,
  // or it names an instance this student was never allocated (a classmate's
  // pin, or a support their profile does not grant). The server cannot
  // verify what was shown, so the work is held for a
  // teacher (needs-review: kept, never retired) rather than credited on the
  // browser's word or graded against someone else's question.
  if (family.refused) return { blocked: true, reason: family.reason };
  const gradingQuestion = family.question || question;
  const maximumAttempts = resolveQuestionMaximumAttempts({
    question: gradingQuestion,
    maximumAttempts: activityPolicy.attempts,
    activityPolicy,
    teacherGrantedExtraAttempts,
  });
  /*
   * A FINISHED QUESTION RECORDS NOTHING MORE.
   *
   * Correct, or expired with no attempt left under this limit: no attempt can
   * count, so nothing is built to be written — not the record, not the
   * teacher's response evidence, not an attempt's evidence event, not the
   * question's checkpoint. Such a delivery used to come back ACCEPTED with no
   * attempt counted, yet restamp the record as its own (`lastSubmissionId`,
   * `submissionOrigin`), replace the evidence of the response that DID count
   * with the one that did not, overwrite the final attempt's evidence event
   * (keyed by attempt number) and mark a deadline's auto-submitted checkpoint
   * "explicitly submitted". A Warm-Up the deadline closed and a teacher then
   * reopened is where one can arrive. `final` tells the caller to retire it
   * (SUPERSEDED: a newer — the final — attempt already counts); `record` is
   * the canonical record as it stands. A replacement is the one submission a
   * finished question still takes: it starts a new version.
   */
  if (envelope.kind !== 'questionReplacement' && questionIsFinal(canonical, maximumAttempts)) {
    return { blocked: false, final: true, reason: 'question-already-final', record: canonical, gradedBy: null };
  }
  /*
   * A REPLACEMENT EITHER STARTS A NEW VERSION OR RECORDS NOTHING.
   *
   * It carries no answer, so there is nothing in it to grade. When the
   * server's own record does not authorize the reset, the server's record
   * stands exactly as it is and the delivery is retired like one for a
   * finished question. An honest device loses nothing: the record it sends
   * then is a copy of what its earlier submissions already delivered.
   */
  if (envelope.kind === 'questionReplacement' && !envelopeResetsRecord({ envelope, canonicalRecord })) {
    return { blocked: false, final: true, reason: 'replacement-not-authorized', record: canonical, gradedBy: null };
  }
  let regrade = family.familyBacked && !family.question
    ? { regrade: false, reason: family.reason }
    : serverCanRegradeEnvelope({ envelope, question: gradingQuestion });

  let record;
  let result;
  let gradedBy;
  let serverGrading = null;
  let misconception = null;
  /*
   * A MODELING LAB IS GRADED BY ITS OWN SERVER SUBSYSTEM.
   *
   * The attempt is recorded from the evaluation the `submitModelingLab`
   * callable wrote, never from the record or verdict the browser relayed. No
   * evaluation means no verified result to record, so the work is kept for a
   * teacher rather than credited on the browser's word.
   */
  const modelingLab = text(gradingQuestion?.type) === 'modelingLab' && envelope.kind === 'ordinarySubmission';
  if (modelingLab && !modelingLabMarker?.result?.evaluation) {
    return { blocked: true, reason: 'modeling-lab-evaluation-missing' };
  }
  /*
   * A CALCULATOR TECHNIQUE ITEM WHILE ITS SWITCH IS OFF IS NOT GRADED AT ALL
   * (functions/shared/learningDesignSwitches.mjs). With the switch off the
   * tool has no grading declaration, so without this the submission would take
   * the sanitized client path below and could be credited on the browser's
   * word. It is held for the teacher instead. Asked only on the server: a
   * build (which defines the constant) folds this line away.
   */
  if (globalThis.__CALCULATOR_TECHNIQUES__ !== false && !calculatorTechniquesOn() && isCalculatorTechniqueItem(gradingQuestion)) {
    return { blocked: true, reason: 'calculator-techniques-off' };
  }
  // A Plane Space item while its switch is off: held for the teacher the same way, for the same reason.
  if (globalThis.__PLANE_SPACE__ !== false && !planeSpaceOn() && isPlaneSpaceItem(gradingQuestion)) {
    return { blocked: true, reason: 'plane-space-off' };
  }
  /*
   * A grader can learn only while grading that the student was shown a
   * surface the server does not mark — a balance literal whose workspace
   * could not be built falls back to a typed answer box, and that box has no
   * key. That is a device-graded question, not ungradable work: it takes the
   * sanitized path, exactly as if support had said so up front. Any other
   * refusal still holds the work for review.
   */
  let regradeGrading = null;
  if (!modelingLab && regrade.regrade) {
    regradeGrading = gradeServerResponse({ question: gradingQuestion, response: envelope.response });
    if (!regradeGrading.graded && DEVICE_GRADED_REASON.test(text(regradeGrading.reason))) {
      regrade = { regrade: false, reason: regradeGrading.reason };
    }
  }
  /*
   * NOTHING WAS ENTERED, SO NOTHING IS RECORDED (blankWork.mjs).
   *
   * The screen closes Submit until a tool holds an answer. A device still
   * running an older build does not, and its empty response was marked wrong
   * and spent a try (an untouched rewrite earned 75%). No attempt, no grade,
   * no evidence: `blank` tells the caller to retire the delivery with a
   * receipt, and `record` is the canonical record as it stands.
   */
  if (envelope.kind === 'ordinarySubmission' && !modelingLab
    && serverResponseIsBlank({ question: gradingQuestion, response: envelope.response, grading: regradeGrading })) {
    return { blocked: false, blank: true, reason: BLANK_RESPONSE_REASON, record: canonical, gradedBy: null };
  }
  /*
   * A STEP ALGEBRA STEP THAT CARRIES ITS RAW WORK IS CREDITED BY THE SERVER.
   *
   * The step's credit is derived here from `stepWork`, against the question
   * the student was shown (a family instance rebuilt from its pin), by the
   * same functions the workspace used (serverGrading/
   * stepAlgebraStepVerification.mjs), and applied to the CANONICAL record
   * through the same recordQuestionStep the browser applied — the client's
   * record, its stepGrades and its partial credit are not read at all. A
   * step that does not follow from a state this variant has been in, or is
   * not what its operation produces, is recorded as an `unverified-step`
   * that earns nothing. No step spends an attempt (decision D1:
   * stepActionCountsAttempt), so a step an older workspace charged for is
   * not charged here. recordQuestionStep never completes a question.
   *
   * A step without stepWork — queued by a client built before step work
   * existed — is recorded as an unverified step that earns nothing and spends
   * no attempt; the final answer is marked as always. A step whose states are
   * plain algebra but beyond the server's complexity budget
   * (STEP_BEYOND_SERVER_BUDGET) earns nothing either, but the state it reached
   * is recorded: an honest student can outgrow the budget. The steps after it
   * earn nothing either until the work is back on a state the server checked.
   */
  const stepQuestionVerifiable = envelope.kind === 'stepSubmission' && !(family.familyBacked && !family.question);
  const stepContext = stepQuestionVerifiable ? stepCreditContext(gradingQuestion) : null;
  let stepVerification = null;
  if (stepContext?.supported) {
    stepVerification = envelope.stepWork
      ? verifyStepAlgebraStep({ question: gradingQuestion, record: canonical, stepWork: envelope.stepWork })
      : unverifiedStep(null, 'step-work-required');
    if (stepVerification.eligible !== true) {
      stepVerification = {
        ...unverifiedStep(stepVerification.action || null, stepVerification.reason),
        ...(stepVerification.unchecked || {}),
      };
    }
  }
  const serverStep = stepVerification;
  if (serverStep) {
    const outcome = recordQuestionStep({
      record: canonical,
      stepGrade: serverStep.stepGrade,
      countsAttempt: serverStep.countsAttempt,
      statePatch: serverStep.statePatch,
      supportUsage: envelope.supportUsage,
      maximumAttempts,
      occurredAt: academicAt,
    });
    record = outcome.record;
    result = {
      isCorrect: record.status === 'correct',
      status: record.status,
      attemptCount: record.attemptCount,
      remainingAttempts: outcome.result.remainingAttempts,
      expired: outcome.result.expired === true,
      partialCredit: record.partialCredit,
    };
    gradedBy = 'server';
  } else if (modelingLab) {
    const grading = gradeModelingLabEvaluation(modelingLabMarker.result.evaluation);
    serverGrading = { ...grading, graderVersion: 'modeling-lab-server-evaluation-v1' };
    const attemptInputs = attemptInputsFromGrading(grading);
    const outcome = recordQuestionAttempt({
      record: canonical,
      isCorrect: attemptInputs.isCorrect,
      questionDetails: `Server-graded modeling lab · ${Math.round(grading.score * 100)}% composite.`,
      timeSpent: envelope.timeSpentSeconds,
      parts: attemptInputs.parts,
      supportUsage: envelope.supportUsage,
      responseKey: text(envelope.response?.value),
      partialCreditPercent: attemptInputs.partialCreditPercent,
      rawPartialCreditPercent: assignment?.assessmentPolicy?.review?.minimumMastery !== undefined && gradingQuestion?.activityRole === 'review' ? grading.score * 100 : null,
      maximumAttempts,
      occurredAt: academicAt,
    });
    record = outcome.record;
    result = outcome.result;
    gradedBy = 'server';
  } else if (regrade.regrade) {
    const grading = regradeGrading;
    if (!grading.graded) {
      return { blocked: true, reason: grading.reason || 'server-grading-failed' };
    }
    serverGrading = grading;
    // MISCONCEPTION EVIDENCE, FROM THE SAME AUTHORITATIVE WORK — NEVER A GRADE.
    // Classified from the question the server graded, the raw response and the
    // server's own result (and a family instance's server-reproduced
    // parameters). It is computed on the side: nothing below hands it to the
    // attempt policy, so the record, score and attempts are identical with or
    // without it. It reaches only the evidence event.
    misconception = classifyMisconceptions({
      question: gradingQuestion,
      response: envelope.response,
      grading,
      familyValues: family.instanceValues || null,
    });
    // The same mapping the browser used when the student pressed Check, so
    // one raw response produces one record whichever path delivered it.
    const attemptInputs = attemptInputsFromGrading(grading);
    const outcome = recordQuestionAttempt({
      record: canonical,
      isCorrect: attemptInputs.isCorrect,
      questionDetails: text(gradingQuestion?.prompt).slice(0, 400),
      timeSpent: envelope.timeSpentSeconds,
      parts: attemptInputs.parts,
      supportUsage: envelope.supportUsage,
      responseKey: text(envelope.response?.value) || JSON.stringify(list(envelope.response?.fields)),
      // Derived from the server's own grading result, never from a number a
      // browser sent.
      partialCreditPercent: attemptInputs.partialCreditPercent,
      rawPartialCreditPercent: assignment?.assessmentPolicy?.review?.minimumMastery !== undefined && gradingQuestion?.activityRole === 'review' ? grading.score * 100 : null,
      maximumAttempts,
      // `lastAttemptAt` is academic history, not a delivery timestamp.
      occurredAt: academicAt,
    });
    record = outcome.record;
    result = outcome.result;
    gradedBy = 'server';
  } else {
    if (assignment?.assessmentPolicy?.review?.minimumMastery !== undefined
      && gradingQuestion?.activityRole === 'review' && envelope.kind !== 'questionReplacement') {
      return { blocked: true, reason: 'mastery-review-requires-server-grading' };
    }
    // The server decides every mark it can (deviceVerdictRefusal above).
    const refusal = deviceVerdictRefusal({
      kind: envelope.kind, question: gradingQuestion, family, regradeReason: regrade.reason,
    });
    if (refusal) return { blocked: true, reason: refusal };
    record = sanitizeClientAttemptRecord({
      envelope,
      canonicalRecord: canonical,
      maximumAttempts,
      // The browser always sends the raw response with an ordinary submission
      // (App.jsx), and a step never completes a question. Either way round, a
      // claimed `correct` here would be a verdict the server was denied the
      // chance to check.
      allowClaimedCorrect: envelope.kind !== 'stepSubmission' && regrade.reason !== 'no-raw-response',
    });
    result = {
      isCorrect: record.status === 'correct',
      status: record.status,
      attemptCount: record.attemptCount,
      remainingAttempts: Math.max(0, maximumAttempts - record.attemptCount),
      expired: record.status === 'expired',
      partialCredit: record.partialCredit,
    };
    gradedBy = 'client';
  }

  // Late points (latePoints.mjs), decided here once. A replacement holds no answer.
  const cleanRecord = envelope.kind === 'questionReplacement'
    ? stripNonCanonicalInspectionFields(record)
    : withLatePoints(stripNonCanonicalInspectionFields(record), {
      assignment,
      role: envelope.activityRole,
      classId: gradeDocument?.classId || null,
      studentId: envelope?.studentId || null,
      profile: gradeDocument?.profile || null,
      privateOverride,
      previous: canonical,
      answeredAtMs: countsFrom ?? academicAt,
    });
  const gradingEvidence = envelope.response
    ? captureAutomaticGradingEvidence({
      response: envelope.response,
      grading: { ...result, isCorrect: cleanRecord.status === 'correct', parts: cleanRecord.partGrades },
      question: gradingQuestion,
      submittedAt: new Date(academicAt).toISOString(),
      source: envelope.kind,
      gradingAuthority: gradedBy === 'server' ? 'server' : 'client-record-sanitized',
      graderVersion: gradedBy === 'server' ? (serverGrading?.graderVersion || 'ordinary-response-v3') : 'client-attempt-record-v1',
      // What the answer is worth, before late points: what a replay of it is compared with.
      automaticScore: Math.round(getQuestionCredit(beforeLatePoints(cleanRecord)) * 100),
    })
    : null;

  const stamped = {
    ...cleanRecord,
    lastSubmissionId: envelope.actionId,
    submissionOrigin: 'server-ingestion',
    gradedBy,
    // A server-credited step names why it earned nothing, when it did not; a
    // step with work on a question the server does not hold as delivered names
    // why the server could not check it.
    serverGradingReason: serverStep
      ? (serverStep.verified ? null : serverStep.reason)
      : stepContext && envelope.stepWork
        ? stepContext.reason
      : regrade.regrade || modelingLab ? null : regrade.reason,
    ...(modelingLab ? { modelingLabSubmissionId: text(modelingLabMarker.submissionId) || null } : {}),
    // The audit trail for a delayed recovery: the record reads as the day the
    // student worked, and says separately when it actually arrived.
    academicOccurredAt: new Date(academicAt).toISOString(),
    ingestedAt: new Date(finite(ingestedAt, Date.now())).toISOString(),
    recoveredLate: finite(ingestedAt, Date.now()) - academicAt > 60_000 ? true : null,
    // THE CANONICAL DELIVERY PIN. Once written, every device renders this
    // instance for this variant and the server re-grades against it. A
    // replacement starts a new variant, so it clears the old pin. Records of
    // questions that are not family-backed keep their exact shape.
    ...(family.familyBacked || canonical.familyDelivery ? {
      familyDelivery: envelope.kind === 'questionReplacement'
        ? null
        : family.pin || normalizeDeliveryPin(canonical.familyDelivery),
      familyDeliveryVerification: family.familyBacked && family.pin ? (family.verification || null) : null,
    } : {}),
  };

  const assignmentId = trimmed(envelope.assignmentId);
  const recordedAt = new Date(academicAt).toISOString();
  const assignmentTracker = {
    ...(gradeDocument?.gradesByAssignment?.[assignmentId] || {}),
    [String(envelope.questionIndex)]: stamped,
    [Number(envelope.questionIndex)]: stamped,
  };

  const completion = evaluateClassworkCompletionRule({
    classworkIndices,
    assignmentTracker,
    totalTimeSeconds: finite(gradeDocument?.assignmentActivity?.[assignmentId]?.totalTimeSeconds, 0),
    completionRule: assignment?.completionRule || {},
  });
  const classworkGrade = classworkGradeProjection({
    completion,
    existingGrade: gradeDocument?.classworkGradesByAssignment?.[assignmentId] || null,
    recordedAt,
  });

  const supportUsage = mergeSupportUsage(
    gradeDocument?.supportUsageByAssignment?.[assignmentId] || {},
    envelope.assignmentSupportUsage || envelope.supportUsage || {},
  );

  // THE DOL BUCKET IS THE DAY THE STUDENT ANSWERED.
  // Deriving it from the ingestion time files a September 14 DOL under
  // September 15, where the class it belongs to cannot see it.
  const dolDateKey = zonedDateKey(academicAt, timeZone);
  const dolGrade = envelope.activityRole === 'dol' && dolSectionScore !== null
    ? dolSectionProjection({
      existing: gradeDocument?.dolGradesByAssignment?.[assignmentId] || null,
      dateKey: dolDateKey,
      score: dolSectionScore,
      questionIndices: dolIndices,
      recordedAt,
      finalize: false,
      correctionReason: 'teacher-dol-recovery',
      allowReopen: dolTeacherRecoveryActiveAt({
        assignment,
        classId: gradeDocument?.classId || null,
        at: academicAt,
        timeZone,
        // Their extra time stretches a teacher's reopen too (decision D7).
        studentProfile: gradeDocument?.profile || null,
      }),
    })
    : null;

  // AN EVIDENCE EVENT IS ONE ATTEMPT, SO ONLY AN ANSWER BUILDS ONE.
  // Its key is the question instance and the record's attempt number. A step
  // never adds an attempt (stepActionCountsAttempt) and an authorized
  // replacement resets the count on a new variant, so an event built for
  // either took the key of an attempt: the mastery trigger (create only, each
  // key applied once) then applied the step's or the replacement's snapshot
  // as that attempt, and the real answer, written over it, never counted. A
  // step after an answer overwrote the answer's event. Neither is an answer:
  // they build none (third audit, C13; tests/integration/
  // stepEvidenceMastery.test.mjs). A Modeling Lab writes its own event.
  const evidenceEvent = envelope.kind !== 'ordinarySubmission' || question?.type === 'modelingLab' ? null : buildAttemptEvidenceEvent({
    studentId: trimmed(envelope.studentId),
    assignment,
    // The delivered instance, so the event names the family and the exact
    // question (its fingerprint) the student answered.
    question: gradingQuestion,
    questionIndex: Number(envelope.questionIndex),
    activityRole: envelope.activityRole,
    attemptRecord: stamped,
    attemptResult: result,
    supportUsage: stamped.supportUsage || {},
    occurredAt: academicAt,
    misconceptionEvidence: misconception?.evidence || null,
  });

  return {
    blocked: false,
    reason: null,
    record: stamped,
    result,
    gradedBy,
    gradingEvidence,
    gradingEvidenceDocumentId: responseInspectionEvidenceDocumentId({
      assignmentId,
      questionIndex: envelope.questionIndex,
    }),
    evidenceEvent,
    assignmentTracker,
    classworkGrade,
    supportUsage,
    dolGrade,
    dolDateKey,
    academicAt,
  };
};

export { SUBMISSION_DISPOSITION, dolSectionProjection, getQuestionCredit, normalizeOrdinaryResponse };
