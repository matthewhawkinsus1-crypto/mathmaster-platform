/*
 * THE DEADLINE FINALIZER'S DECISIONS.
 *
 * A checkpoint is written by a student's browser into a student-writable
 * document, and read here by code holding Admin SDK credentials. So this file
 * assumes the checkpoint is hostile and re-derives everything that matters:
 *
 *   - WHO: the student, their class, and whether the assignment was ever
 *     assigned to that class, from the authoritative grade row and assignment.
 *   - WHAT: the authoritative question at that index, its identity and its
 *     activity role, from the assignment.
 *   - WHEN: the real close, from the assignment, the class schedule and the
 *     teacher's current overrides. The checkpoint's `candidateFinalizeAt` is a
 *     query hint and is never read here, so writing a later one buys a student
 *     nothing but a later look.
 *   - WHETHER: correctness, from the shared grading registry
 *     (serverGrading/) run against the student's raw response — an ordinary
 *     type, a registry tool mode with a shared grader, or a Question Family
 *     instance rebuilt from the checkpoint's delivery pin. A deadline only
 *     auto-submits work the shared grader calls complete.
 *
 * Every check fails CLOSED. A missing class, a missing question, a role that
 * does not match, a type the server cannot mark — all of them stop the
 * checkpoint rather than letting it through on a default.
 */
import { resolveAuthoritativeClose, SCHOOL_TIME_ZONE } from './sectionDeadline.mjs';
import {
  gradeServerResponse,
  serverResponseGradingSupport,
} from './serverGrading/serverResponseGrading.mjs';
import { attemptInputsFromGrading } from './serverGrading/gradingResult.mjs';
import { familySupportsGranted, resolveServerGradingQuestion } from './questionFamilyGrading.mjs';
import { normalizeDeliveryPin } from './questionGenerationIdentity.mjs';
import { getEffectiveActivityPolicy } from './activityPolicies.mjs';
import { normalizeQuestionRecord, recordQuestionAttempt, resolveQuestionMaximumAttempts, resolveTeacherGrantedExtraAttempts } from './attemptPolicy.mjs';
import { withLatePoints } from './latePoints.mjs';
import { buildAttemptEvidenceEvent } from './attemptEvidenceEvent.mjs';
import { gradedResponseMisconceptionEvidence } from './misconceptionEvidenceSites.mjs';
import {
  classworkGradeProjection,
  dolSectionProjection,
  evaluateClassworkCompletionRule,
  mergeSupportUsage,
} from './assignmentProjections.mjs';
import { zonedDateKey } from './instructionalCalendar.mjs';
import {
  CHECKPOINT_STATUS,
  FORBIDDEN_CHECKPOINT_FIELDS,
  RESPONSE_CHECKPOINT_SCHEMA_VERSION,
} from './responseCheckpointSchema.mjs';
import {
  captureAutomaticGradingEvidence,
  responseInspectionEvidenceDocumentId,
} from './responseInspector.mjs';

const text = (value) => String(value ?? '').trim();
const list = (value) => (Array.isArray(value) ? value : []);

/** Milliseconds for anything Firestore or a browser might have written. */
export const asMillis = (value) => {
  if (value === null || value === undefined || value === '') return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value.getTime();
  if (typeof value?.toMillis === 'function') return value.toMillis();
  if (typeof value?.toDate === 'function') {
    const date = value.toDate();
    return Number.isNaN(date.getTime()) ? null : date.getTime();
  }
  if (typeof value === 'number') return Number.isFinite(value) ? value : null;
  const parsed = new Date(String(value)).getTime();
  return Number.isFinite(parsed) ? parsed : null;
};

/** The id every run of this checkpoint's finalization writes. Deterministic. */
export const checkpointSubmissionId = (checkpoint = {}) => (
  `deadline:${text(checkpoint.documentId)}:${Number(checkpoint.revision) || 0}`
);

const questionIdentity = (question = {}) => text(question.questionId || question.id) || null;

/**
 * Is this checkpoint about work this student was actually authorized to do?
 *
 * Returns `{ ok: false, reason }` for anything it cannot prove. The reason is
 * recorded on the checkpoint so a forged write is visible rather than silent.
 */
export const verifyCheckpointAuthorization = ({
  checkpoint,
  assignment,
  gradeDocument,
  gradeDocumentId,
  question,
  isSecureAssignment = false,
  now = Date.now(),
} = {}) => {
  if (!checkpoint || typeof checkpoint !== 'object') return { ok: false, reason: 'missing-checkpoint' };
  if (Number(checkpoint.schemaVersion) !== RESPONSE_CHECKPOINT_SCHEMA_VERSION) {
    return { ok: false, reason: 'unknown-schema-version' };
  }
  if (checkpoint.secure === true) return { ok: false, reason: 'secure-flagged-checkpoint' };

  // A checkpoint that carries anything a grade is made of is a forgery
  // attempt, not a draft, no matter what the rest of it says.
  const smuggled = FORBIDDEN_CHECKPOINT_FIELDS.filter((field) => (
    Object.prototype.hasOwnProperty.call(checkpoint, field) && field !== 'status'
  ));
  if (smuggled.length) return { ok: false, reason: `client-supplied-grading-data:${smuggled.join('|')}` };

  const studentId = text(checkpoint.studentId);
  if (!studentId) return { ok: false, reason: 'missing-student' };
  if (!gradeDocument || typeof gradeDocument !== 'object') return { ok: false, reason: 'missing-grade-record' };
  // The grade row this will be written into must BE this student's row.
  if (text(gradeDocumentId) !== studentId) return { ok: false, reason: 'grade-record-student-mismatch' };
  const recordStudentId = text(gradeDocument.studentId || gradeDocument.id);
  if (recordStudentId && recordStudentId !== studentId) return { ok: false, reason: 'grade-record-student-mismatch' };

  if (!assignment || typeof assignment !== 'object') return { ok: false, reason: 'missing-assignment' };
  if (text(assignment.id) && text(checkpoint.assignmentId) && text(assignment.id) !== text(checkpoint.assignmentId)) {
    return { ok: false, reason: 'assignment-identity-mismatch' };
  }
  if (isSecureAssignment) return { ok: false, reason: 'secure-assignment-excluded' };
  if (assignment.secure === true) return { ok: false, reason: 'secure-assignment-excluded' };
  if (assignment.isPathSession === true || text(assignment.surface) === 'path') {
    return { ok: false, reason: 'path-session-excluded' };
  }

  // The student's class is whatever the roster says it is. A checkpoint with
  // no class, or a different class, is not authorization — it is a missing
  // proof, and a missing proof fails closed.
  const authoritativeClassId = text(gradeDocument.classId);
  if (!authoritativeClassId) return { ok: false, reason: 'student-has-no-class' };
  const claimedClassId = text(checkpoint.classId || checkpoint.finalizationContext?.classId);
  if (!claimedClassId) return { ok: false, reason: 'checkpoint-has-no-class' };
  if (claimedClassId !== authoritativeClassId) return { ok: false, reason: 'class-mismatch' };

  const assignedClassIds = list(assignment.assignedClassIds).map(text).filter(Boolean);
  // A student added to a Test Cycle individually is assigned it without their
  // class being: the server-written proof is on their own grade document
  // (index.js `studentIndividuallyAssigned`), so their Review answers are
  // finalized like anyone else's.
  const individuallyAssigned = gradeDocument.testCycleGrades?.[text(checkpoint.assignmentId)]?.individuallyAssigned === true;
  if (!assignedClassIds.includes(authoritativeClassId) && !individuallyAssigned) {
    return { ok: false, reason: 'assignment-not-assigned-to-class' };
  }

  const questionIndex = Number(checkpoint.questionIndex);
  if (!Number.isInteger(questionIndex) || questionIndex < 0) return { ok: false, reason: 'invalid-question-index' };
  if (!question || typeof question !== 'object') return { ok: false, reason: 'question-index-not-found' };
  if (question.teacherExcluded === true) return { ok: false, reason: 'question-excluded-by-teacher' };

  const authoritativeQuestionId = questionIdentity(question);
  const claimedQuestionId = text(checkpoint.questionId) || null;
  if (claimedQuestionId !== authoritativeQuestionId) return { ok: false, reason: 'question-identity-mismatch' };

  const authoritativeRole = text(question.activityRole).toLowerCase();
  const claimedRole = text(checkpoint.activityRole).toLowerCase();
  if (!authoritativeRole || claimedRole !== authoritativeRole) return { ok: false, reason: 'activity-role-mismatch' };

  const canonical = normalizeQuestionRecord(
    gradeDocument?.gradesByAssignment?.[text(checkpoint.assignmentId)]?.[String(questionIndex)]
    ?? gradeDocument?.gradesByAssignment?.[text(checkpoint.assignmentId)]?.[questionIndex],
  );

  // The question to grade: the stored question as QuestionEngine renders it,
  // or a Question Family slot's instance rebuilt from the pin this checkpoint
  // (or an earlier attempt) recorded. The pin must be for the variant the
  // server holds; a pin for any other instance is never used.
  const resolved = resolveServerGradingQuestion({
    assignment,
    question,
    questionIndex,
    variantIndex: canonical.variantIndex,
    canonicalRecord: canonical,
    claimedDelivery: checkpoint.familyDelivery || null,
    studentId,
    classId: authoritativeClassId,
    // A pin's support must be one this student's profile grants (SI03): when
    // the server last heard of this draft, or now.
    grantedSupports: familySupportsGranted(gradeDocument, { at: [asMillis(checkpoint.serverAcknowledgedAt), now] }),
  });
  if (!resolved.question) {
    return { ok: false, reason: `unsupported-question:${resolved.reason || 'family-delivery-missing'}`, unsupported: true };
  }
  const support = serverResponseGradingSupport(resolved.question);
  if (!support.supported) return { ok: false, reason: `unsupported-question:${support.reason}`, unsupported: true };

  // A checkpoint written against variant 0 cannot finalize after the student
  // took a replacement question: the answer key moved.
  if (Number(checkpoint.variantIndex || 0) !== Number(canonical.variantIndex || 0)) {
    return { ok: false, reason: 'variant-superseded' };
  }

  return {
    ok: true,
    reason: null,
    classId: authoritativeClassId,
    activityRole: authoritativeRole,
    canonicalRecord: canonical,
    gradingQuestion: resolved.question,
    family: resolved.familyBacked
      // The instance's server-reproduced parameters ride along for the
      // misconception classifiers only (never read by grading).
      ? { pin: resolved.pin, verification: resolved.verification || null, instanceValues: resolved.instanceValues || null }
      : null,
  };
};

/**
 * What should happen to this checkpoint right now?
 *
 * `reschedule` — the real close is still ahead (a teacher extended, or the
 *   client's hint was early). Look again then.
 * `hold` — no close can be proven yet. Never treated as closed.
 * `close` — retire the checkpoint with a status, writing no grade.
 * `finalize` — grade the response and write one canonical attempt.
 */
export const decideCheckpointFinalization = ({
  checkpoint,
  assignment,
  gradeDocument,
  gradeDocumentId,
  question,
  schedule = null,
  classPeriod = null,
  isSecureAssignment = false,
  // The student's private override record (studentAssignmentOverrides),
  // read by the scheduler in the same transaction as the assignment. Never a
  // checkpoint field: a checkpoint is written by the student's browser.
  privateOverride = undefined,
  now = Date.now(),
  timeZone = SCHOOL_TIME_ZONE,
} = {}) => {
  if (!checkpoint || text(checkpoint.status) !== CHECKPOINT_STATUS.ACTIVE) {
    return { action: 'skip', status: text(checkpoint?.status) || 'not-active', reason: 'not-active' };
  }

  const authorization = verifyCheckpointAuthorization({
    checkpoint, assignment, gradeDocument, gradeDocumentId, question, isSecureAssignment, now,
  });
  if (!authorization.ok) {
    return {
      action: 'close',
      status: authorization.unsupported ? CHECKPOINT_STATUS.UNSUPPORTED_QUESTION : CHECKPOINT_STATUS.INVALID_CONTEXT,
      reason: authorization.reason,
    };
  }

  const close = resolveAuthoritativeClose({
    assignment,
    activityRole: authorization.activityRole,
    schedule,
    classId: authorization.classId,
    classPeriod: classPeriod ?? checkpoint.finalizationContext?.classPeriod ?? null,
    nowValue: now,
    timeZone,
    // Same authoritative student-specific final cutoff the client reads
    // (assignmentLifecycle.js) and the extension callable writes (the
    // student's private override, merged with any copy still on the shared
    // document) — a checkpoint captured within an authorized extension
    // finalizes for credit here too.
    studentId: text(checkpoint.studentId),
    privateOverride,
    // …and the individualized extra-time deadline, derived from the student's
    // pinned profile on the grade document already in hand.
    studentProfile: gradeDocument?.profile || null,
  });
  if (!close.closesAtMs) return { action: 'hold', status: 'no-authoritative-close', reason: 'no-authoritative-close' };
  // The close moved later — a teacher extension or reopen. Come back then.
  if (close.closesAtMs > now) {
    return { action: 'reschedule', finalizeAt: close.closesAtMs, reason: close.reason };
  }

  const submissionId = checkpointSubmissionId(checkpoint);
  const canonical = authorization.canonicalRecord;
  // A scheduler retry after a successful write must not append a second
  // attempt. The canonical record already names this exact finalization.
  if (text(canonical.lastSubmissionId) === submissionId) {
    return { action: 'close', status: CHECKPOINT_STATUS.AUTO_SUBMITTED, reason: 'already-finalized', submissionId, cutoff: close.closesAtMs };
  }

  const response = checkpoint.response || {};
  if (checkpoint.isComplete !== true) {
    return { action: 'close', status: CHECKPOINT_STATUS.INCOMPLETE_AT_CLOSE, reason: 'incomplete-at-close', cutoff: close.closesAtMs };
  }

  // Work MathMaster only heard about after the close cannot change a grade. It
  // stays recoverable history instead.
  const acknowledgedAt = asMillis(checkpoint.serverAcknowledgedAt);
  if (!acknowledgedAt || acknowledgedAt > close.closesAtMs) {
    return { action: 'close', status: CHECKPOINT_STATUS.RECOVERED_AFTER_CLOSE, reason: 'acknowledged-after-close', cutoff: close.closesAtMs };
  }

  // Newer authority wins: an explicit Submit, a step submission, or any other
  // attempt recorded since this checkpoint was captured.
  if (Number(canonical.totalAttempts || 0) !== Number(checkpoint.previousTotalAttempts || 0)) {
    return { action: 'close', status: CHECKPOINT_STATUS.SKIPPED_NEWER_SUBMISSION, reason: 'canonical-attempts-moved', cutoff: close.closesAtMs };
  }
  if (['correct', 'expired'].includes(text(canonical.status))) {
    return { action: 'close', status: CHECKPOINT_STATUS.SKIPPED_NEWER_SUBMISSION, reason: 'question-already-terminal', cutoff: close.closesAtMs };
  }

  const grading = gradeServerResponse({ question: authorization.gradingQuestion, response });
  if (!grading.graded) {
    return {
      action: 'close',
      status: ['incomplete-response', 'blank-response', 'empty-response'].includes(grading.reason)
        ? CHECKPOINT_STATUS.INCOMPLETE_AT_CLOSE
        : CHECKPOINT_STATUS.UNSUPPORTED_QUESTION,
      reason: grading.reason,
      cutoff: close.closesAtMs,
    };
  }
  // A tool's grader marks unfinished work (an explicit Check with an empty
  // box is a real attempt), but a deadline never invents an attempt from
  // work the student had not finished.
  if (grading.isComplete !== true) {
    return { action: 'close', status: CHECKPOINT_STATUS.INCOMPLETE_AT_CLOSE, reason: 'incomplete-response', cutoff: close.closesAtMs };
  }

  return {
    action: 'finalize',
    status: CHECKPOINT_STATUS.AUTO_SUBMITTED,
    reason: close.reason,
    cutoff: close.closesAtMs,
    submissionId,
    grading,
    activityRole: authorization.activityRole,
    canonicalRecord: canonical,
    gradingQuestion: authorization.gradingQuestion,
    family: authorization.family,
  };
};

/*
 * WHEN A DEADLINE AUTO-SUBMIT ACTUALLY HAPPENED, ACADEMICALLY.
 *
 * Never the minute the scheduler ran. A checkpoint due at Friday's bell that
 * the scheduler reaches on Monday is Friday's work, and recording it as Monday
 * moves a grade — and a DOL — into a day the class it belongs to cannot see.
 *
 * Two server-held times can prove when the work existed, and both are trusted
 * because a browser cannot move either:
 *
 *   `serverAcknowledgedAt`  when MathMaster received the response, stamped by
 *                           Firestore's own `request.time` under the rules.
 *   the authoritative CLOSE the deadline this finalization is acting on.
 *
 * The response was in hand at acknowledgement and was submitted by the close,
 * so the close is the moment the submission is treated as made — bounded below
 * by the acknowledgement, because work cannot be recorded before MathMaster
 * held it. `runAt` is the fallback only when neither is available.
 */
export const resolveCheckpointOccurrenceAt = ({ checkpoint, decision, runAt = Date.now() } = {}) => {
  const acknowledgedAt = asMillis(checkpoint?.serverAcknowledgedAt);
  const cutoff = Number(decision?.cutoff);
  if (Number.isFinite(cutoff) && cutoff > 0) {
    return acknowledgedAt === null ? cutoff : Math.max(acknowledgedAt, Math.min(cutoff, runAt));
  }
  return acknowledgedAt === null ? runAt : acknowledgedAt;
};

/**
 * Turn a server-derived grading result into the canonical attempt and its
 * evidence — through the same attempt policy and the same evidence builder a
 * manual Submit uses.
 */
export const buildCheckpointFinalization = ({
  checkpoint,
  assignment,
  question,
  decision,
  gradeDocument = {},
  // Supplied by the caller from its own runtime projection of the assignment.
  classworkIndices = [],
  dolIndices = [],
  dolSectionScore = null,
  // The ACADEMIC occurrence time. Omit it and it is derived from the
  // server-trusted acknowledgement and the authoritative close; `runAt` is the
  // scheduler's own clock and is only a last-resort fallback.
  occurredAt = null,
  runAt = Date.now(),
  timeZone = SCHOOL_TIME_ZONE,
  // The student's private override record, from the same transaction (see
  // decideCheckpointFinalization): their own DOL attempt grant.
  privateOverride = undefined,
  // Injectable for the grade-independence tests only; production never sets it.
  classify = undefined,
} = {}) => {
  // The same resolver, with the same assignment, as a manual Submit.
  const activityPolicy = getEffectiveActivityPolicy(decision.activityRole, assignment);
  const academicAt = occurredAt === null || occurredAt === undefined
    ? resolveCheckpointOccurrenceAt({ checkpoint, decision, runAt })
    : Number(occurredAt);
  // The delivered question the decision graded (a family instance, or the
  // runtime-repaired stored question), so evidence names what was answered.
  const gradedQuestion = decision.gradingQuestion || question;
  // The same mapping a manual Submit and server ingestion use.
  const attemptInputs = attemptInputsFromGrading(decision.grading);
  const outcome = recordQuestionAttempt({
    record: decision.canonicalRecord,
    isCorrect: attemptInputs.isCorrect,
    questionDetails: `${text(gradedQuestion?.prompt) || 'Response submitted automatically when time ended.'}`,
    timeSpent: Number(checkpoint?.clientMetadata?.timeSpentSeconds) || 0,
    parts: attemptInputs.parts,
    supportUsage: checkpoint?.supportUsage || null,
    responseKey: text(checkpoint?.response?.value) || JSON.stringify(checkpoint?.response?.fields || []),
    // Partial credit is derived from the server's own grading result, never
    // from a number the browser sent.
    partialCreditPercent: attemptInputs.partialCreditPercent,
    rawPartialCreditPercent: assignment?.assessmentPolicy?.review?.minimumMastery !== undefined && decision.activityRole === 'review' ? decision.grading.score * 100 : null,
    maximumAttempts: resolveQuestionMaximumAttempts({
      question: gradedQuestion,
      maximumAttempts: activityPolicy.attempts,
      activityPolicy,
      teacherGrantedExtraAttempts: resolveTeacherGrantedExtraAttempts({
        assignment,
        activityRole: decision.activityRole,
        classId: gradeDocument?.classId || null,
        studentId: text(checkpoint.studentId) || null,
        privateOverride,
      }),
    }),
    // `lastAttemptAt` is the deadline this response was submitted at, not the
    // minute a background function happened to process it.
    occurredAt: academicAt,
  });

  const record = {
    // Late points (latePoints.mjs), by when the student last worked on it: the close it is submitted at is later.
    ...withLatePoints(outcome.record, {
      assignment,
      role: decision.activityRole,
      classId: gradeDocument?.classId || null,
      studentId: text(checkpoint.studentId) || null,
      profile: gradeDocument?.profile || null,
      privateOverride,
      previous: decision.canonicalRecord,
      answeredAtMs: asMillis(checkpoint?.serverAcknowledgedAt) ?? academicAt,
    }),
    lastSubmissionId: decision.submissionId,
    submissionOrigin: 'deadline-auto-submit',
    finalizationReason: decision.reason || null,
    gradedBy: 'server',
    // The audit trail for a late finalization: academic day on the record,
    // real processing time recorded beside it.
    academicOccurredAt: new Date(academicAt).toISOString(),
    finalizedAtRunTime: new Date(runAt).toISOString(),
    recoveredLate: runAt - academicAt > 60_000 ? true : null,
    // The canonical delivery pin, exactly as ingestion stamps it, so every
    // device then renders — and the server re-grades — this instance.
    ...(decision.family?.pin ? {
      familyDelivery: normalizeDeliveryPin(decision.family.pin),
      familyDeliveryVerification: decision.family.verification || null,
    } : {}),
  };

  const gradingEvidence = captureAutomaticGradingEvidence({
    response: checkpoint?.response || null,
    grading: {
      ...decision.grading,
      isCorrect: record.status === 'correct',
      parts: record.partGrades,
    },
    question: gradedQuestion,
    submittedAt: new Date(academicAt).toISOString(),
    source: 'deadline-auto-submit',
    gradingAuthority: 'server',
    ...(decision.grading?.graderVersion ? { graderVersion: decision.grading.graderVersion } : {}),
  });

  // MISCONCEPTION EVIDENCE, exactly as a manual Submit records it: the
  // response here IS the student's graded answer (decideCheckpointFinalization
  // only finalizes complete, server-graded work — an incomplete, unsupported
  // or unprovable close writes no attempt and reaches no classifier). Beside
  // the grade, never in it: nothing above reads it. One attempt, one event —
  // the key is the attempt's, and a submitted attempt retires its checkpoint.
  const misconceptionEvidence = gradedResponseMisconceptionEvidence({
    question: gradedQuestion,
    response: checkpoint?.response || null,
    grading: decision.grading,
    familyValues: decision.family?.instanceValues || null,
    classify,
  });

  const evidenceEvent = gradedQuestion?.type === 'modelingLab' ? null : buildAttemptEvidenceEvent({
    studentId: text(checkpoint.studentId),
    assignment,
    question: gradedQuestion,
    questionIndex: Number(checkpoint.questionIndex),
    activityRole: decision.activityRole,
    attemptRecord: record,
    attemptResult: outcome.result,
    supportUsage: record.supportUsage || {},
    occurredAt: academicAt,
    misconceptionEvidence,
  });

  /*
   * THE PROJECTIONS AN ATTEMPT UPDATES BESIDES ITS OWN RECORD.
   *
   * Writing only `gradesByAssignment` would record a student's final classwork
   * response and still leave them locked out of the dependent assignment,
   * because `prerequisiteAccess` reads the classwork completion score. The
   * ordinary Submit path writes all of these; so does this.
   */
  const assignmentId = text(checkpoint.assignmentId);
  const recordedAt = new Date(academicAt).toISOString();
  const assignmentTracker = {
    ...(gradeDocument?.gradesByAssignment?.[assignmentId] || {}),
    [String(checkpoint.questionIndex)]: record,
    [Number(checkpoint.questionIndex)]: record,
  };

  const completion = evaluateClassworkCompletionRule({
    classworkIndices,
    assignmentTracker,
    totalTimeSeconds: Number(gradeDocument?.assignmentActivity?.[assignmentId]?.totalTimeSeconds) || 0,
    completionRule: assignment?.completionRule || {},
  });
  const classworkGrade = classworkGradeProjection({
    completion,
    existingGrade: gradeDocument?.classworkGradesByAssignment?.[assignmentId] || null,
    recordedAt,
  });

  const supportUsage = mergeSupportUsage(
    gradeDocument?.supportUsageByAssignment?.[assignmentId] || {},
    checkpoint?.supportUsage || {},
  );

  // A scheduler can run after the wall-clock day changes. DOL ownership belongs
  // to the instructional cutoff that accepted the response, not to the minute
  // the background function happened to process it.
  const dolReferenceAt = Number(decision?.cutoff) || academicAt;
  const dolDateKey = zonedDateKey(dolReferenceAt, timeZone);
  const dolGrade = decision.activityRole === 'dol' && dolSectionScore !== null
    ? dolSectionProjection({
      existing: gradeDocument?.dolGradesByAssignment?.[assignmentId] || null,
      dateKey: dolDateKey,
      score: dolSectionScore,
      questionIndices: dolIndices,
      recordedAt,
      finalize: true,
      correctionReason: 'deadline-auto-submit',
    })
    : null;

  return {
    record,
    result: outcome.result,
    gradingEvidence,
    gradingEvidenceDocumentId: responseInspectionEvidenceDocumentId({
      assignmentId,
      questionIndex: checkpoint.questionIndex,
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

export { CHECKPOINT_STATUS };
export { getQuestionCredit } from './attemptPolicy.mjs';
export { dolSectionProjection } from './assignmentProjections.mjs';
