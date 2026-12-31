// GRADING AND SUBMISSIONS: answer ingestion, response checkpoints, Recovery, grade overrides, the device queue and persistence holds, grade transfer.
//
// One of the domain modules functions/index.js loads (see its header). The
// code here was moved from index.js as it stood; helpers that another domain
// also uses are in functionsCommon.js.

const { getFirestore, FieldPath, FieldValue, Timestamp } = require("firebase-admin/firestore");
const { getSharedSetting } = require("./lib/sharedSettings");
const { inAnotherDistrictFor } = require("./lib/districtRead");
const { districtStampFor, refuseUnissuedDistrict } = require("./lib/districtStamp");
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { withCallerDistrict, withEachDistrict, withRecordDistrict } = require("./lib/districtRequest");
const { countRun, runIsOff } = require("./lib/scheduledRunRecord");
const { jobWalkDistrict, withDistrictField } = require("./lib/jobWalkScope");
const { onDocumentWritten } = require("firebase-functions/v2/firestore");
const { onSchedule } = require("firebase-functions/v2/scheduler");
const logger = require("firebase-functions/logger");
const { runtimeIncludedQuestionIndices, runtimeIncludedQuestionIndicesForSection, runtimeQuestionsFromAssignment } = require("./lib/assignmentRuntime");
const { weightedQuestionTotals } = require("./lib/questionWeights");
const authLib = require("./lib/auth");
const { studentsTaughtNow } = require("./lib/currentTeacher");
const heldResults = require("./lib/heldResults");
const mathPath = require("./lib/mathPath");
/* =========================================================================
 * SERVER INGESTION OF ORDINARY STUDENT SUBMISSIONS.
 *
 * The September 14 incident: students worked, the browser acknowledged, and
 * `grades/{studentId}.gradesByAssignment` stayed empty. Canonical persistence
 * had become a client Firestore TRANSACTION running in a background drain, and
 * a transaction is the one Firestore write that does not queue offline — it
 * waits for the network. One stalled transaction owned the drain chain, one
 * undifferentiated `rejected` deleted the evidence, and the teacher's gradebook
 * never heard about work the student had plainly done.
 *
 * This callable is the durable path. The browser keeps its instant local
 * acknowledgement and its IndexedDB envelope; delivery happens here, where the
 * authoritative assignment, roster and attempt history are re-read, the
 * response is re-graded wherever the server can mark it, and the answer is a
 * RECEIPT the client can retire its queue row against.
 *
 * Idempotency key: the durable action id, carried into the canonical record as
 * `lastSubmissionId`. A retry of a submission that already landed reports
 * `duplicate` and writes nothing.
 * ========================================================================= */
/*
 * A QUESTION RECORD IS STORED SPLIT (functions/shared/gradeEntryStorage.mjs).
 *
 * Its summary stays in grades/{studentId}.gradesByAssignment[a][q] (enough to
 * grade: credit, status, attempts, `stepCredit`), and its detail (parts,
 * steps, last response, support flags, algebra state) lives in
 * grades/{studentId}/responseDetail/{a}.questions[q], tied by one `detailRef`.
 * Since Nov 16, 2026 the grades document was approaching Firestore's 1 MiB cap.
 *
 * A writer stores both halves in the same transaction or batch
 * (writeQuestionRecord). A reader that needs the whole record (attempt policy,
 * review, recovery, mastery) joins them first (hydrateGradeData); a reader that
 * only grades (the Classroom triggers, class-wide reports) reads the summary.
 */
const {
  gradeEntryStorage,
  splitInlineRecords,
  splitPolicy,
  hydrateGradeData,
  questionRecordUpdates,
} = require("./lib/gradeDetailStore");
const {
  ASSIGNMENT_GRADE_OVERRIDE_KEY,
  CHECKPOINT_COLLECTION,
  CHECKPOINT_STATUS_ACTIVE,
  CLASS_COLLECTION,
  CLASS_POINT_REWARD_REDEMPTIONS_COLLECTION,
  DEVICE_QUEUE_REPORT_COLLECTION,
  PERSISTENCE_RESOLUTION_COLLECTION,
  STUDENT_SESSION_SUMMARY_COLLECTION,
  WORKSPACE_DRAFT_COLLECTION,
  activeAssignmentGradeOverride,
  assignmentGradeProgress,
  authoritativeStudentClassId,
  callerEmail,
  classPointRewards,
  getQuestionCredit,
  millisOf,
  persistencePendingLib,
  persistenceResolutionDocumentId,
  privateOverrideFrom,
  questionWasAttempted,
  readAllDeviceReportsForStudent,
  deviceReportReportedAtMs,
  MAX_DEVICE_REPORTS_PER_STUDENT,
  DEVICE_REPORT_STALE_MS,
  readPersistencePending,
  requireClassTeacher,
  requireStudent,
  requireTeacher,
  requireDistrictFeature,
  districtFeatureEnabled,
  resolveCheckpointClassPeriod,
  secureAssignmentMode,
  serverAssignmentTrackerGrade,
  studentIdentity,
  studentIdentityRecord,
  studentMatchesAssignmentAudience,
  studentOmittedFor,
  studentOverrideRef,
  studentOverrides,
  studentRequiredIndices,
  workspaceDraftRecovery,
  writeAdminAudit,
  validDocumentId,
} = require("./functionsCommon");

// Explicit, audited correction workflow. Ordinary support-profile saves never call it.
exports.reviewRetroactiveAccommodation = onCall(withCallerDistrict("reviewRetroactiveAccommodation", async (request) => {
  const { createRetroactiveAccommodationService } = require("./lib/retroactiveAccommodation");
  return createRetroactiveAccommodationService({
    db: getFirestore(), FieldPath, FieldValue, HttpsError,
    // The server's grade over the student's required items (functionsCommon.js),
    // the same one combineStudentAccounts compares two accounts with.
    gradeFor: serverAssignmentTrackerGrade,
  })(request);
}));

/*
 * DEADLINE AUTO-SUBMIT.
 *
 * A response the student finished before the deadline is submitted when that
 * deadline closes, whether or not the assignment page is still open. The
 * checkpoint the browser wrote is a DRAFT: it carries the student's raw work
 * and nothing that decides a grade. Everything authoritative is re-derived
 * here from the assignment, the roster and the class schedule, and the
 * response is GRADED ON THE SERVER through the same contract a manual Submit
 * uses.
 *
 * Checkpoints leave the active query the moment they are decided, so retries
 * stay bounded and history is never re-scanned. Nothing here writes to a
 * Classroom API: only the canonical grades document changes, and the existing
 * grades trigger remains the single Classroom passback wake-up path.
 */
let responseCheckpointFinalizerModule = null;
async function responseCheckpointFinalizer() {
  if (!responseCheckpointFinalizerModule) {
    responseCheckpointFinalizerModule = await import("./shared/responseCheckpointFinalizer.mjs");
  }
  return responseCheckpointFinalizerModule;
}
const RESPONSE_INSPECTION_EVIDENCE_COLLECTION = "responseInspectionEvidence";
const CHECKPOINT_BATCH_LIMIT = 200;
// How long a checkpoint with no provable close waits before being re-examined.
const CHECKPOINT_HOLD_BACKOFF_MS = 60 * 60 * 1000;

/** The storage switch (platformFlags/assignmentOverrideStorage), read fresh each time. */
async function overrideStorageMode(db, transaction = null) {
  const overrides = await studentOverrides();
  const ref = db.collection("platformFlags").doc(overrides.OVERRIDE_STORAGE_FLAG);
  const snapshot = transaction ? await transaction.get(ref) : await ref.get();
  return overrides.resolveOverrideStorageMode(snapshot.exists ? snapshot.data() : null);
}

/**
 * Apply the shared-copy writes a planner returned ({op, path, value}) as ONE
 * dotted-path update on the assignment — never a whole-document rewrite, so a
 * concurrent teacher edit to anything else on it is untouched.
 */
function applySharedCopyWrites(transaction, assignmentRef, writes = []) {
  if (!writes.length) return 0;
  const fieldsAndValues = [];
  writes.forEach(({ op, path, value }) => {
    const fieldPath = new FieldPath(...path);
    if (op === "delete") fieldsAndValues.push(fieldPath, FieldValue.delete());
    else if (op === "arrayRemove") fieldsAndValues.push(fieldPath, FieldValue.arrayRemove(value));
    else fieldsAndValues.push(fieldPath, value);
  });
  transaction.update(assignmentRef, ...fieldsAndValues);
  return writes.length;
}

/** Where a student's override history lives: grades/{sid}/assignmentOverrideEvents/{eventId}. */
async function studentOverrideEventRef(db, studentId, eventId) {
  const overrides = await studentOverrides();
  return db.collection("grades").doc(String(studentId)).collection(overrides.ASSIGNMENT_OVERRIDE_EVENTS_COLLECTION).doc(String(eventId));
}

async function finalizeOneResponseCheckpoint({ db, ref, schedule, classPeriodCache, now, serverGradingSettings = null }) {
  const {
    decideCheckpointFinalization,
    buildCheckpointFinalization,
  } = await responseCheckpointFinalizer();
  const { excludedAsSecureWork } = await submissionIngestion();

  // The student's class is needed to resolve the class period the Warm-Up/DOL
  // window is defined against. Read it before the transaction so the
  // transaction body performs only transactional reads.
  const preread = await ref.get();
  if (!preread.exists) return "missing";
  const studentId = String(preread.data()?.studentId || "");
  if (!studentId) return "invalid";
  const gradePreread = await db.collection("grades").doc(studentId).get();
  const classPeriod = await resolveCheckpointClassPeriod(
    db,
    gradePreread.exists ? gradePreread.data()?.classId : null,
    gradePreread.exists ? gradePreread.data() : null,
    classPeriodCache,
  );
  const stamp = await districtStampFor();

  let answerHistoryInput = null;
  const outcome = await db.runTransaction(async (transaction) => {
    answerHistoryInput = null;
    const checkpointSnapshot = await transaction.get(ref);
    if (!checkpointSnapshot.exists) return "missing";
    const checkpoint = { ...checkpointSnapshot.data(), documentId: checkpointSnapshot.id };
    const gradeRef = db.collection("grades").doc(String(checkpoint.studentId || studentId));
    const assignmentRef = db.collection("assignments").doc(String(checkpoint.assignmentId || "missing"));
    // The student's own deadline and DOL attempt grant: read with the
    // server's authority, keyed by the checkpoint's (rules-pinned) owner.
    const overrideRef = await studentOverrideRef(db, String(checkpoint.studentId || studentId), checkpoint.assignmentId);
    const [assignmentSnapshot, gradeSnapshot, overrideSnapshot] = await Promise.all([
      transaction.get(assignmentRef),
      transaction.get(gradeRef),
      overrideRef ? transaction.get(overrideRef) : Promise.resolve(null),
    ]);
    const privateOverride = privateOverrideFrom(overrideSnapshot);

    const retire = (status, reason, extra = {}) => {
      transaction.update(ref, {
        status,
        candidateFinalizeAt: null,
        finalizationReceipt: {
          checkpointRevision: Number(checkpoint.revision) || 0,
          finalizedAt: FieldValue.serverTimestamp(),
          origin: "deadline-auto-submit",
          reason: reason || null,
          status,
          ...extra,
        },
      });
      return status;
    };

    if (!assignmentSnapshot.exists || !gradeSnapshot.exists) {
      return retire("invalid-context", assignmentSnapshot.exists ? "missing-grade-record" : "missing-assignment");
    }

    const assignment = { id: assignmentSnapshot.id, ...assignmentSnapshot.data() };
    (await classRulesOnLesson()).layClassRules(assignment, authoritativeStudentClassId(gradeSnapshot.data() || {}));
    // Whether this record is written split (settings/serverGrading.splitGradeRecords,
    // or a grades document near the cap), measured on the document as stored.
    const storedGradeData = gradeSnapshot.data() || {};
    const recordPolicy = await splitPolicy({ settings: serverGradingSettings, gradeRef, storedGradeData });
    // The whole record (summary joined to its stored detail), read in this transaction.
    const gradeData = await hydrateGradeData({
      transaction, gradeRef, gradeData: storedGradeData, assignmentIds: [String(checkpoint.assignmentId)],
    });
    const question = runtimeQuestionsFromAssignment(assignment)?.[Number(checkpoint.questionIndex)] || null;

    const decision = decideCheckpointFinalization({
      checkpoint,
      assignment,
      gradeDocument: gradeData,
      gradeDocumentId: gradeSnapshot.id,
      question,
      schedule,
      classPeriod,
      // A Test Cycle's Review is ordinary work (excludedAsSecureWork); the
      // finalizer still refuses an assignment flagged `secure` on its own.
      isSecureAssignment: excludedAsSecureWork({ testCycle: secureAssignmentMode(assignment), question }),
      privateOverride,
      now,
    });

    if (decision.action === "skip") return "skipped";
    if (decision.action === "hold") {
      // MathMaster cannot currently prove a close — a teacher cleared the due
      // date, say. Holding is right, but a held checkpoint whose query time is
      // already past would be re-examined every minute forever, so it is
      // pushed out of the due window and looked at again later.
      transaction.update(ref, {
        candidateFinalizeAt: new Date(now + CHECKPOINT_HOLD_BACKOFF_MS),
        heldReason: decision.reason || null,
        heldAt: FieldValue.serverTimestamp(),
      });
      return "held";
    }
    if (decision.action === "reschedule") {
      // A teacher extension or reopen moved the real close later. The client's
      // hint is replaced by the server-derived time; it never shortens it.
      transaction.update(ref, {
        candidateFinalizeAt: new Date(decision.finalizeAt),
        rescheduledAt: FieldValue.serverTimestamp(),
        rescheduleReason: decision.reason || null,
      });
      return "rescheduled";
    }
    if (decision.action === "close") {
      return retire(decision.status, decision.reason, {
        cutoff: decision.cutoff ? new Date(decision.cutoff) : null,
        resultingSubmissionId: decision.submissionId || null,
      });
    }

    // The projections an attempt updates besides its own record. The runtime
    // question list is this side's projection of which questions are classwork
    // and which are DOL; the RULE that turns them into a completion score is
    // shared with the browser.
    const { dolSectionProjection } = await responseCheckpointFinalizer();
    const assignmentId = String(checkpoint.assignmentId);
    // Classwork completion and the DOL score count the student's own required
    // items (a reduced-item-count accommodation omits some; see studentOmittedFor).
    const studentOmitted = await studentOmittedFor({
      assignment, gradeData, assignmentId, answeredIndex: checkpoint.questionIndex, nowValue: now,
    });
    const classworkIndices = studentRequiredIndices(runtimeIncludedQuestionIndicesForSection(assignment, "classwork"), studentOmitted);
    const dolIndices = studentRequiredIndices(runtimeIncludedQuestionIndicesForSection(assignment, "dol"), studentOmitted);
    const authoritativeOverrides =
      gradeData?.teacherGradeOverridesByAssignment?.[assignmentId] || {};
    const finalization = buildCheckpointFinalization({
      checkpoint, assignment, question, decision,
      gradeDocument: gradeData, classworkIndices, dolIndices,
      privateOverride,
      // `now` is the scheduler's clock, not the academic time. The academic
      // time is derived from the server-trusted acknowledgement and the
      // authoritative close, so a Friday deadline finalized on Monday is still
      // recorded as Friday's work.
      runAt: now,
    });
    if (decision.activityRole === "dol" && dolIndices.length) {
      // Scored from the tracker that already carries this attempt, through the
      // same weighting the rest of the platform uses.
      const totals = weightedQuestionTotals({
        tracker: finalization.assignmentTracker,
        questions: runtimeQuestionsFromAssignment(assignment),
        indices: dolIndices,
        creditForRecord: (candidate, index) => getQuestionCredit(
          candidate,
          authoritativeOverrides?.[String(index)] ?? authoritativeOverrides?.[index] ?? null,
        ),
      });
      finalization.dolGrade = dolSectionProjection({
        existing: gradeData?.dolGradesByAssignment?.[assignmentId] || null,
        dateKey: finalization.dolDateKey,
        score: totals.score ?? 0,
        questionIndices: dolIndices,
        recordedAt: new Date(finalization.academicAt).toISOString(),
        // The authoritative DOL window is already over. This transaction owns
        // the final projection even when no browser is mounted, and it may
        // correct a browser-finalized score that omitted this valid pre-cutoff
        // checkpoint without reopening the DOL.
        finalize: true,
        correctionReason: "deadline-auto-submit",
      });
    }

    // A held Quiz or Test answer says in its entry that it waits (lib/heldResults.js).
    const entries = gradeData?.gradesByAssignment?.[assignmentId];
    const storedRecord = await heldResults.gradeEntryFor({
      assignment, question, questionIndex: checkpoint.questionIndex, record: finalization.record, previous: entries?.[String(checkpoint.questionIndex)],
    });
    const gradeUpdates = [
      // The record here, whole or (by the policy above) as its summary with
      // the detail beside it (responseDetail), one detailRef.
      ...await questionRecordUpdates({
        writer: transaction, gradeRef, studentId: gradeRef.id, assignmentId,
        questionKey: String(checkpoint.questionIndex), record: storedRecord, policy: recordPolicy,
      }),
      new FieldPath("supportUsageByAssignment", assignmentId),
      finalization.supportUsage,
    ];
    if (finalization.classworkGrade) {
      // Without this a student's final classwork response could be recorded and
      // still leave them locked out of the dependent assignment.
      gradeUpdates.push(new FieldPath("classworkGradesByAssignment", assignmentId), finalization.classworkGrade);
    }
    if (finalization.dolGrade) {
      gradeUpdates.push(
        new FieldPath("dolGradesByAssignment", assignmentId, finalization.dolDateKey),
        finalization.dolGrade,
      );
    }
    transaction.update(gradeRef, ...gradeUpdates);
    if (finalization.gradingEvidence && finalization.gradingEvidenceDocumentId) {
      transaction.set(
        gradeRef.collection(RESPONSE_INSPECTION_EVIDENCE_COLLECTION)
          .doc(String(finalization.gradingEvidenceDocumentId)),
        stamp(gradeRef.collection(RESPONSE_INSPECTION_EVIDENCE_COLLECTION)
          .doc(String(finalization.gradingEvidenceDocumentId)), {
          schemaVersion: Number(finalization.gradingEvidence.schemaVersion) || 1,
          assignmentId,
          questionIndex: Number(checkpoint.questionIndex),
          questionId: question?.questionId || question?.id || null,
          submissionId: String(finalization.record.lastSubmissionId || ""),
          variantIndex: Number(finalization.record.variantIndex ?? 0),
          totalAttempts: Number(
            finalization.record.totalAttempts ?? finalization.record.attemptCount ?? 0
          ),
          evidence: finalization.gradingEvidence,
          academicOccurredAt: new Date(finalization.academicAt),
          writtenAt: FieldValue.serverTimestamp(),
          source: "deadline-auto-submit",
        }),
      );
    }
    if (finalization.evidenceEvent?.eventKey) {
      // The event key is deterministic for this exact attempt, so a retry after
      // a partial failure repeats the same write rather than appending a second
      // evidence record.
      // Held Quiz and Test results wait (lib/heldResults.js).
      const evidenceRef = gradeRef.collection(await heldResults.evidenceCollectionFor({ assignment, question })).doc(String(finalization.evidenceEvent.eventKey));
      transaction.set(evidenceRef, stamp(evidenceRef, finalization.evidenceEvent));
    }
    retire(decision.status, decision.reason, {
      cutoff: decision.cutoff ? new Date(decision.cutoff) : null,
      resultingSubmissionId: decision.submissionId,
      isCorrect: Boolean(finalization.result.isCorrect),
      gradedBy: "server",
      // `finalizedAt` in the receipt is the server's own time; this is the
      // academic moment the attempt was recorded at.
      academicOccurredAt: new Date(finalization.academicAt),
    });
    answerHistoryInput = {
      studentId, assignmentId, questionIndex: Number(checkpoint.questionIndex), question: decision.gradingQuestion || question,
      built: finalization, response: checkpoint.response ?? null, supportUsage: checkpoint.supportUsage || null,
      source: "deadline-auto-submit",
    };
    return "finalized";
  });
  if (answerHistoryInput && outcome === "finalized") {
    await answerHistory().recordAssignmentAttempt(db, answerHistoryInput);
  }
  return outcome;
}

/*
 * A RECOVERY'S SAVED ANSWERS, TURNED IN WHEN ITS TIME ENDS.
 *
 * The rule, who it applies to and what it leaves alone:
 * functions/shared/sectionRecoveryTurnIn.mjs. This reads the authoritative
 * documents, asks it, and writes the result where advanceSectionRecovery's
 * Submit writes it. Run each minute by finalizeStudentResponseCheckpoints.
 */

/**
 * The saved answers as they stood at the close. The document is one the
 * student's browser writes, and each answer's own time is that device's clock,
 * so neither can say an answer was saved in time: Firestore can, for an hour.
 * Later than that, the document counts only if the server last wrote it by the
 * close. Throws when the read should simply be tried again next minute.
 */
async function readSavedRecoveryAnswersAtClose({ db, turnIn, drafts, studentId, assignmentId, closesAtMs, now }) {
  const ref = db.collection(WORKSPACE_DRAFT_COLLECTION).doc(drafts.recoveryDraftDocumentId({ studentId, assignmentId }));
  if (now - closesAtMs <= turnIn.RECOVERY_READ_AS_OF_CLOSE_MS) {
    const asOfClose = await db.runTransaction((transaction) => transaction.get(ref), {
      readOnly: true, readTime: Timestamp.fromMillis(closesAtMs),
    });
    return asOfClose.exists ? asOfClose.data() : null;
  }
  const latest = await ref.get();
  if (!latest.exists) return null;
  const savedAtMs = millisOf(latest.data()?.updatedAt);
  if (savedAtMs && savedAtMs <= closesAtMs) return latest.data();
  logger.warn("A Recovery's saved answers could not be shown to be in time, so none were turned in", { studentId, assignmentId, closesAtMs, savedAtMs });
  return null;
}

async function turnInOneSectionRecovery({ db, ref, schedule, classPeriodCache, now }) {
  const [turnIn, drafts, service] = await Promise.all([
    import("./shared/sectionRecoveryTurnIn.mjs"),
    import("./shared/recoveryAnswerDraft.mjs"),
    sectionRecoveryService(),
  ]);
  const preread = await ref.get();
  if (!preread.exists) return "missing";
  const studentId = String(preread.data()?.studentId || "");
  const assignmentId = String(preread.data()?.assignmentId || "");
  const section = String(preread.data()?.section || "");
  const invalid = (reason) => ref.update({
    status: turnIn.RECOVERY_TURN_IN_STATUS.INVALID, reason, candidateFinalizeAt: null, decidedAt: FieldValue.serverTimestamp(),
  }).then(() => turnIn.RECOVERY_TURN_IN_STATUS.INVALID);
  if (!studentId || !assignmentId || !RECOVERY_SECTION_KEYS.has(section)) return invalid("incomplete-row");
  const gradeRef = db.collection("grades").doc(studentId);
  const assignmentRef = db.collection("assignments").doc(assignmentId);
  const overrideRef = await studentOverrideRef(db, studentId, assignmentId);
  const gradePreread = await gradeRef.get();
  const gradePrereadData = gradePreread.exists ? gradePreread.data() || {} : {};
  const classPeriod = await resolveCheckpointClassPeriod(db, authoritativeStudentClassId(gradePrereadData), gradePrereadData, classPeriodCache);
  const stamp = await districtStampFor();

  let answerHistoryInput = null;
  // First without the saved answers, to learn whether this Recovery is due and
  // when it closed; then with them, deciding everything again.
  const attempt = (saved) => db.runTransaction(async (transaction) => {
    answerHistoryInput = null;
    const [rowSnapshot, assignmentSnapshot, gradeSnapshot, overrideSnapshot] = await Promise.all([
      transaction.get(ref),
      transaction.get(assignmentRef),
      transaction.get(gradeRef),
      overrideRef ? transaction.get(overrideRef) : Promise.resolve(null),
    ]);
    if (rowSnapshot.data()?.status !== turnIn.RECOVERY_TURN_IN_OPEN) return { outcome: "skipped" };
    const retire = (status, reason, extra = {}) => {
      transaction.update(ref, { status, reason, candidateFinalizeAt: null, decidedAt: FieldValue.serverTimestamp(), ...extra });
      return { outcome: status };
    };
    const row = rowSnapshot.data();
    // Still promised a turn-in, with nothing to turn in now: time may be given again.
    const lookAgainLater = (status, reason, extra = {}) => {
      const since = millisOf(row.unsettledSince) || now;
      const at = turnIn.nextUnsettledLook({ rowId: ref.id, since, now });
      if (at === null) return retire(status, reason, extra);
      transaction.update(ref, { reason, candidateFinalizeAt: new Date(at), unsettledSince: new Date(since), ...extra });
      return { outcome: "unsettled" };
    };
    const { INVALID, NOTHING_SAVED, TURNED_IN } = turnIn.RECOVERY_TURN_IN_STATUS;
    if (!assignmentSnapshot.exists || !gradeSnapshot.exists) return retire(INVALID, assignmentSnapshot.exists ? "missing-grade-record" : "missing-assignment");
    const assignment = { id: assignmentSnapshot.id, ...assignmentSnapshot.data() };
    (await classRulesOnLesson()).layClassRules(assignment, authoritativeStudentClassId(gradeSnapshot.data() || {}));
    const gradeData = await hydrateGradeData({ transaction, gradeRef, gradeData: gradeSnapshot.data() || {}, assignmentIds: [assignmentId] });
    const classId = authoritativeStudentClassId(gradeData);
    // What advanceSectionRecovery refuses, this never turns in. Either can be undone.
    const record = gradeData.sectionRecoveryByAssignment?.[assignmentId]?.[section] || null;
    const refuse = turnIn.awaitsRecoveryTurnIn(record) ? lookAgainLater : retire;
    if (secureAssignmentMode(assignment) || assignment.secure === true) return refuse(INVALID, "secure-assignment");
    if (!studentMatchesAssignmentAudience({ assignment, classId })) return refuse(INVALID, "not-assigned-to-class");

    const questions = runtimeQuestionsFromAssignment(assignment);
    const studentOmitted = await studentOmittedFor({ assignment, gradeData, assignmentId });
    const sectionIndices = studentRequiredIndices(runtimeIncludedQuestionIndicesForSection(assignment, section), studentOmitted);
    const tracker = gradeData.gradesByAssignment?.[assignmentId] || {};
    const overrides = gradeData.teacherGradeOverridesByAssignment?.[assignmentId] || {};
    const original = assignmentGradeProgress(tracker, sectionIndices, questions, overrides);
    const context = service.buildSectionRecoveryContext({
      assignment,
      section,
      sectionEntries: sectionIndices.map((storageIndex) => ({ storageIndex, question: questions[storageIndex] })),
      questions,
      tracker,
      sectionOriginal: { score: original.total ? original.grade : null, attempted: original.attempted, total: original.total },
      record: gradeData.sectionRecoveryByAssignment?.[assignmentId]?.[section] || null,
      studentId,
      classId,
      classPeriod,
      schedule,
      supportEvents: null,
      challengeCredit: gradeData.warmupChallengeByAssignment?.[assignmentId] || null,
      studentProfile: gradeData.profile || null,
      privateOverride: privateOverrideFrom(overrideSnapshot),
      overrides,
      sectionModeFor: (role) => serverSectionVariantMode(assignment, role),
      nowValue: now,
    });
    const decision = turnIn.decideRecoveryTurnIn({ context });
    if (decision.action === "retire") return retire(decision.status, decision.reason);
    if (decision.action === "look-later") return lookAgainLater(NOTHING_SAVED, decision.reason);
    if (decision.action === "look-again") {
      transaction.update(ref, { candidateFinalizeAt: new Date(decision.at), unsettledSince: null });
      return { outcome: "look-again" };
    }
    const { closesAtMs } = decision;
    // Already read for this very close, which cannot change: only a new one can.
    if (millisOf(row.emptyAtClose) === closesAtMs) return lookAgainLater(NOTHING_SAVED, row.reason || "no-finished-answer-saved");
    // The date moved since the answers were read: read them again for the new one.
    if (!saved || saved.closesAtMs !== closesAtMs) return { outcome: "due", closesAtMs };

    const { responses, closed: usedUpItemIds } = drafts.savedRecoveryResponses({
      document: saved.document, section, opportunity: context.record.plan?.opportunity || 1, items: context.record.plan?.items || [],
    });
    const outcome = service.submitRecoveryAnswers({ context, responses, usedUpItemIds, turnedIn: { closedAt: closesAtMs }, at: closesAtMs });
    if (!outcome) return lookAgainLater(NOTHING_SAVED, "no-finished-answer-saved", { emptyAtClose: new Date(closesAtMs) });
    // Beside the grade and never part of it: the misconception records Submit
    // writes, under the same keys. Read first, as every read of a transaction is.
    const evidence = outcome.misconceptionEvidence?.length
      ? service.recoveryMisconceptionEvidenceRecords({ entries: outcome.misconceptionEvidence, studentId, assignmentId, section, occurredAt: closesAtMs })
      : [];
    const evidenceRefs = evidence.map((record) => gradeRef.collection(service.MISCONCEPTION_EVIDENCE_COLLECTION).doc(record.eventKey));
    const storedEvidence = evidenceRefs.length ? await transaction.getAll(...evidenceRefs) : [];
    transaction.update(gradeRef, new FieldPath("sectionRecoveryByAssignment", assignmentId, section), outcome.record);
    evidence.forEach((record, index) => transaction.set(evidenceRefs[index], stamp(evidenceRefs[index], record, { stored: storedEvidence[index] })));
    answerHistoryInput = { studentId, assignmentId, section, action: service.RECOVERY_ACTION.SUBMIT, payload: { responses }, outcome, at: closesAtMs };
    return retire(TURNED_IN, outcome.record.status, { closedAt: new Date(closesAtMs) });
  });

  let result = await attempt(null);
  if (result.outcome === "due") {
    const { closesAtMs } = result;
    const document = await readSavedRecoveryAnswersAtClose({ db, turnIn, drafts, studentId, assignmentId, closesAtMs, now });
    result = await attempt({ closesAtMs, document });
  }
  if (answerHistoryInput) await answerHistory().recordRecoveryAttempts(db, answerHistoryInput);
  return result.outcome;
}

/** Every Recovery whose time has ended (or that is due another look). One that fails is tried again next minute. */
async function turnInDueSectionRecoveries({ db, now, walkDistrict, readSchedule }) {
  const { RECOVERY_TURN_IN_OPEN, RECOVERY_TURN_IN_BUDGET_MS, eachWithinTime } = await import("./shared/sectionRecoveryTurnIn.mjs");
  const rows = walkDistrict ? db.collection(CHECKPOINT_COLLECTION).where("district", "==", walkDistrict) : db.collection(CHECKPOINT_COLLECTION);
  const due = await rows
    .where("status", "==", RECOVERY_TURN_IN_OPEN)
    .where("candidateFinalizeAt", "<=", new Date(now))
    .orderBy("candidateFinalizeAt")
    .limit(CHECKPOINT_BATCH_LIMIT)
    .get();
  if (due.empty) return;
  const schedule = await readSchedule();
  const classPeriodCache = new Map();
  const outcomes = {};
  const done = await eachWithinTime(due.docs, async (snapshot) => {
    try {
      const outcome = await turnInOneSectionRecovery({ db, ref: snapshot.ref, schedule, classPeriodCache, now });
      outcomes[outcome] = (outcomes[outcome] || 0) + 1;
    } catch (error) {
      outcomes.failed = (outcomes.failed || 0) + 1;
      logger.error("Could not turn in a Recovery's saved answers", { rowId: snapshot.id, message: error?.message });
    }
  }, { budgetMs: RECOVERY_TURN_IN_BUDGET_MS, clock: Date.now });
  logger.info("Recovery turn-in batch complete", { due: due.size, examined: done, ...outcomes });
  countRun(() => ({ failed: outcomes.failed ?? 0 }));
}

exports.finalizeStudentResponseCheckpoints = onSchedule(
  {
    schedule: "every 1 minutes",
    timeZone: "America/Chicago",
    // This scheduler is internal infrastructure. setGlobalOptions() makes
    // client-callable HTTPS functions public at the transport layer, so
    // explicitly keep scheduled work private just like the other schedulers.
    invoker: "private",
  },
  withEachDistrict("finalizeStudentResponseCheckpoints", undefined, async () => {
    const db = getFirestore();
    const now = Date.now();
    // With scopeJobWalks on, this district's checkpoints only (the jobs design, decision 1).
    const walkDistrict = await jobWalkDistrict();
    // The class schedule, read at most once a run and only when something is due.
    let schedule;
    const readSchedule = async () => {
      if (schedule === undefined) {
        const scheduleSnapshot = await getSharedSetting(db, "classSchedule");
        schedule = scheduleSnapshot.exists ? scheduleSnapshot.data() : null;
      }
      return schedule;
    };
    // Recoveries first, and apart: neither can stop the other's run.
    await turnInDueSectionRecoveries({ db, now, walkDistrict, readSchedule })
      .catch((error) => {
        logger.error("Could not look for Recoveries whose time has ended", { message: error?.message });
        countRun(() => ({ failed: 1 }));
      });
    const checkpoints = walkDistrict ? db.collection(CHECKPOINT_COLLECTION).where("district", "==", walkDistrict) : db.collection(CHECKPOINT_COLLECTION);
    const due = await checkpoints
      .where("status", "==", CHECKPOINT_STATUS_ACTIVE)
      .where("candidateFinalizeAt", "<=", new Date(now))
      .orderBy("candidateFinalizeAt")
      .limit(CHECKPOINT_BATCH_LIMIT)
      .get();

    /*
     * A NULL QUERY HINT IS NOT A CHECKPOINT THAT NEVER MATTERS.
     *
     * The rules deliberately allow `candidateFinalizeAt: null` so a deadline a
     * teacher has not set yet keeps the student's work instead of failing their
     * write. But a null never satisfies `<= now`, so those checkpoints left the
     * scheduler's sight entirely: a complete, gradeable, pre-cutoff response
     * that should have produced a canonical attempt silently never did. They
     * are examined here under exactly the same decision — if no close can be
     * proven the finalizer holds them, which also stamps a real hint and moves
     * them into the query above.
     */
    const unhinted = await checkpoints
      .where("status", "==", CHECKPOINT_STATUS_ACTIVE)
      .where("candidateFinalizeAt", "==", null)
      .limit(CHECKPOINT_BATCH_LIMIT)
      .get();
    if (due.empty && unhinted.empty) return;

    await readSchedule();
    // Whether records are written split (splitGradeRecords), read once per run.
    const serverGradingSettings = (await getSharedSetting(db, "serverGrading")).data() || {};
    const classPeriodCache = new Map();
    const outcomes = {};

    for (const snapshot of [...due.docs, ...unhinted.docs]) {
      try {
        const outcome = await finalizeOneResponseCheckpoint({
          db, ref: snapshot.ref, schedule, classPeriodCache, now, serverGradingSettings,
        });
        outcomes[outcome] = (outcomes[outcome] || 0) + 1;
      } catch (error) {
        // One unfinalizable checkpoint must not stop the batch. It stays active
        // and is retried on the next run.
        outcomes.failed = (outcomes.failed || 0) + 1;
        logger.error("Could not finalize a response checkpoint", { checkpointId: snapshot.id, message: error.message });
      }
    }
    logger.info("Deadline response checkpoint batch complete", { examined: due.size + unhinted.size, unhinted: unhinted.size, ...outcomes });
    countRun(() => ({ examined: due.size + unhinted.size, ...outcomes }));
  }),
);

/*
 * MANUAL SECTION CLOSE MAKES OUTSTANDING WORK DUE NOW.
 *
 * A Classwork checkpoint ordinarily carries the assignment's final deadline as
 * its query hint, which can be tomorrow. When a teacher closes the section at
 * 10:15 the outstanding responses for THAT assignment, class and section are
 * due immediately — so this trigger pulls their query time forward instead of
 * waiting for a hint that has nothing to do with the close.
 *
 * Bounded by construction: the query names the assignment, the class and the
 * role, so a close touches only the students it closed for. Nothing scans the
 * collection.
 */
const closedSectionKeys = (assignment = {}) => {
  const keys = new Map();
  const warmupClosed = assignment?.warmup?.closedByClassId;
  if (warmupClosed && typeof warmupClosed === "object") {
    Object.entries(warmupClosed).forEach(([classId, entry]) => {
      keys.set(`warmup:${classId}`, { activityRole: "warmup", classId, closedAt: entry?.closedAt || entry || null });
    });
  }
  ["classwork", "practice"].forEach((role) => {
    const overrides = assignment?.sectionAccess?.[role]?.overridesByClassId;
    if (!overrides || typeof overrides !== "object") return;
    Object.entries(overrides).forEach(([classId, entry]) => {
      if (String(entry?.state || "").toLowerCase() !== "closed") return;
      keys.set(`${role}:${classId}`, { activityRole: role, classId, closedAt: entry?.changedAt || null });
    });
  });
  return keys;
};

/*
 * The final date moved, or one student's dates on the assignment changed: look
 * at those Recoveries now, not when their rows say. Only when to look moves.
 * The turn-in works out each student's own close, and puts a row that is not
 * due back to it. A row already given up on is opened again. Extra time kept
 * in a student's own document does not come through here
 * (sectionRecoveryTurnIn.mjs nextUnsettledLook finds it).
 */
async function expediteRecoveryTurnIns({ assignmentId, before, after }) {
  if (!before) return;
  const { SCHOOL_TIME_ZONE, assignmentFinalCloseAt } = await import("./shared/sectionDeadline.mjs");
  const closeMoved = assignmentFinalCloseAt(after, SCHOOL_TIME_ZONE) !== assignmentFinalCloseAt(before, SCHOOL_TIME_ZONE);
  const [was, is] = [before.studentOverrides || {}, after.studentOverrides || {}];
  const studentIds = new Set([...Object.keys(was), ...Object.keys(is)].filter((id) => JSON.stringify(was[id]) !== JSON.stringify(is[id])));
  if (!closeMoved && !studentIds.size) return;
  const { RECOVERY_TURN_IN_OPEN, RECOVERY_TURN_IN_WAKES } = await import("./shared/sectionRecoveryTurnIn.mjs");
  const db = getFirestore();
  const rows = await db.collection(CHECKPOINT_COLLECTION)
    .where("assignmentId", "==", assignmentId)
    .where("status", "in", RECOVERY_TURN_IN_WAKES)
    .get();
  const now = Date.now();
  const writer = db.bulkWriter();
  rows.docs.filter((row) => closeMoved || studentIds.has(row.data()?.studentId)).forEach((row) => {
    const settled = row.data()?.status !== RECOVERY_TURN_IN_OPEN;
    if (!settled && !(millisOf(row.data()?.candidateFinalizeAt) > now)) return;
    writer.update(row.ref, { candidateFinalizeAt: new Date(now), ...(settled ? { status: RECOVERY_TURN_IN_OPEN, unsettledSince: null } : {}) });
  });
  await writer.close();
}

exports.expediteCheckpointsOnSectionClose = onDocumentWritten(
  "assignments/{assignmentId}",
  withRecordDistrict("expediteCheckpointsOnSectionClose", async (event) => {
    const before = event.data?.before?.exists ? event.data.before.data() : null;
    const after = event.data?.after?.exists ? event.data.after.data() : null;
    if (!after) return;
    await expediteRecoveryTurnIns({ assignmentId: event.params.assignmentId, before, after })
      .catch((error) => logger.error("Could not bring Recovery turn-ins forward", { assignmentId: event.params.assignmentId, message: error?.message }));
    const previous = closedSectionKeys(before || {});
    const current = closedSectionKeys(after);
    // Only sections that became closed, or were closed again at a new time.
    const newlyClosed = [...current.entries()].filter(([key, entry]) => (
      !previous.has(key) || String(previous.get(key)?.closedAt || "") !== String(entry.closedAt || "")
    )).map(([, entry]) => entry);
    if (!newlyClosed.length) return;

    const db = getFirestore();
    const assignmentId = event.params.assignmentId;
    const dueAt = new Date();
    for (const entry of newlyClosed) {
      const outstanding = await db.collection(CHECKPOINT_COLLECTION)
        .where("status", "==", CHECKPOINT_STATUS_ACTIVE)
        .where("assignmentId", "==", assignmentId)
        .where("classId", "==", entry.classId)
        .where("activityRole", "==", entry.activityRole)
        .limit(CHECKPOINT_BATCH_LIMIT)
        .get();
      if (outstanding.empty) continue;
      // Only the query time moves. Whether the work counts is still decided by
      // the finalizer re-reading this same assignment.
      const writer = db.batch();
      outstanding.docs.forEach((snapshot) => writer.update(snapshot.ref, {
        candidateFinalizeAt: dueAt,
        expeditedBy: "manual-section-close",
        expeditedAt: FieldValue.serverTimestamp(),
      }));
      await writer.commit();
      logger.info("Manual section close expedited outstanding checkpoints", {
        assignmentId, classId: entry.classId, activityRole: entry.activityRole, count: outstanding.size,
      });
    }
  }),
);

/**
 * Quiz and Test answers that waited for the teacher's release count from it
 * (lib/heldResults.js): their evidence records move to evidenceEvents when the
 * lesson is released, or when their question stops being held for any other
 * reason. It asks nothing on any other change to a lesson, and it runs
 * whatever HELD_RESULTS_WAIT says, so turning that off strands no answer.
 * Retried until it finishes; each run goes on with what still waits.
 */
exports.countReleasedResults = onDocumentWritten(
  { document: "assignments/{assignmentId}", timeoutSeconds: 540, retry: true },
  withRecordDistrict("countReleasedResults", async (event) => {
    const after = event.data?.after?.exists ? event.data.after.data() || {} : null;
    if (!after) return;
    const before = event.data?.before?.exists ? event.data.before.data() || {} : {};
    if (!await heldResults.resultsMayHaveBeenReleased(before, after)) return;
    const { assignmentId } = event.params;
    const stamp = await districtStampFor();
    let result;
    try {
      result = await heldResults.countWaitingResults(getFirestore(), assignmentId, { stamp });
    } catch (error) {
      // Its index is not there yet (code 9): until the switch is on, nothing can be waiting, so there is nothing to retry for.
      const { heldResultsWaitOn } = await import("./shared/learningDesignSwitches.mjs");
      if (Number(error?.code) !== 9 || heldResultsWaitOn()) throw error;
      logger.warn("Waiting Quiz and Test results were not looked for: the index is missing", { assignmentId });
      return;
    }
    if (result.found) logger.info("Quiz and Test results counted at release", { assignmentId, ...result });
  }),
);

// Every attempt's answer (capture C1, functions/lib/studentAnswerHistoryStore.js):
// written after the answer's own transaction commits, never inside it, and
// nothing at all while district stamping or the capture's switch is off.
const answerHistory = () => require("./lib/studentAnswerHistoryStore");

let submissionIngestionModule = null;
// A lesson as its class was given it: Recovery and tries (classRules.mjs). The same object with CLASS_RULES off.
const classRulesOnLesson = () => import("./shared/classRulesOnLesson.mjs");

async function submissionIngestion() {
  if (!submissionIngestionModule) {
    submissionIngestionModule = await import("./shared/submissionIngestion.mjs");
  }
  return submissionIngestionModule;
}

let submissionDispositionModule = null;
async function submissionDisposition() {
  if (!submissionDispositionModule) {
    submissionDispositionModule = await import("./shared/studentSubmissionDisposition.mjs");
  }
  return submissionDispositionModule;
}

const SUBMISSION_RECEIPT_COLLECTION = "studentSubmissionReceipts";

/** The student's saved work on one assignment, read only to date an answer that arrived late (lateArrivals.mjs). */
const savedWorkOnAssignment = ({ db, transaction, studentId, assignmentId }) => (
  transaction.get(db.collection("studentWorkspaceDrafts").doc(`${studentId}__${assignmentId}`))
);

/** This student's receipts for one question, read only when a try waits for an earlier one (lateArrivals.mjs). */
const receiptsForQuestion = async ({ db, transaction, studentId, envelope }) => (
  await transaction.get(db.collection(SUBMISSION_RECEIPT_COLLECTION)
    .where("studentId", "==", studentId).where("assignmentId", "==", envelope.assignmentId)
    .where("questionIndex", "==", envelope.questionIndex))
).docs.map((entry) => entry.data() || {});

/** An empty answer never waits for the teacher: there is nothing to decide, so it is refused as empty. */
const refuseEmptyLate = ({ decision, dispositions, ingestion, ...answer }) => {
  if (decision.disposition !== dispositions.SUBMISSION_DISPOSITION.HELD_FOR_TEACHER) return decision;
  const built = ingestion.buildIngestedAttempt(answer);
  return built.blank === true ? { disposition: dispositions.SUBMISSION_DISPOSITION.PERMANENTLY_INVALID, reason: built.reason } : decision;
};

/**
 * Ingest ONE envelope inside a transaction and return its receipt.
 *
 * Every read happens before every write, and the canonical attempt, its
 * projections, the evidence event and the checkpoint retirement all commit
 * together — so a teacher never sees a grade without its evidence, and a
 * deadline can never turn one response into two attempts.
 */
// `teacherReview` is set only by reviewLateAnswers: the teacher counted an answer held in its receipt. `reviewedOnRow`
// is then the class the student's roster row named when that teacher's right to decide was checked.
async function ingestOneSubmission({ db, studentId, envelope, now, serverGradingSettings = {}, hints = null, historySource = "submission", teacherReview = null, reviewedOnRow = null }) {
  const ingestion = await submissionIngestion();
  const dispositions = await submissionDisposition();
  const { assignmentFinalCloseAt, cutoffForSection, teacherHadWarmupOpenAt } = await import("./shared/sectionDeadline.mjs");
  const solutions = await import("./shared/solutionsOpened.mjs");
  const lateArrivals = await import("./shared/lateArrivals.mjs");
  const reviewMyWork = require("./lib/reviewMyWork");
  const reviewDeps = await reviewMyWork.reviewMyWorkDeps();

  const gradeRef = db.collection("grades").doc(studentId);
  const assignmentRef = db.collection("assignments").doc(envelope.assignmentId);
  const openRef = gradeRef.collection(reviewMyWork.REVIEW_MY_WORK_OPENS_COLLECTION).doc(envelope.assignmentId);
  const unlockRef = gradeRef.collection(solutions.LATE_PASS_SOLUTION_UNLOCKS_COLLECTION).doc(envelope.assignmentId);
  const receiptRef = db.collection(SUBMISSION_RECEIPT_COLLECTION).doc(
    `${encodeURIComponent(studentId)}__${encodeURIComponent(envelope.actionId)}`.slice(0, 1400),
  );
  const checkpointRef = envelope.checkpointDocumentId
    ? db.collection(CHECKPOINT_COLLECTION).doc(envelope.checkpointDocumentId)
    : null;
  // The AUTHENTICATED student's own controls on this assignment — the id comes
  // from the caller's token (`studentId`), never from the envelope.
  const overrideRef = await studentOverrideRef(db, studentId, envelope.assignmentId);
  const stamp = await districtStampFor();

  let answerHistoryInput = null;
  const receipt = await db.runTransaction(async (transaction) => {
    answerHistoryInput = null;
    let lateDraft = null;
    const [assignmentSnapshot, gradeSnapshot, receiptSnapshot, checkpointSnapshot, overrideSnapshot, openSnapshot, unlockSnapshot] = await Promise.all([
      transaction.get(assignmentRef),
      transaction.get(gradeRef),
      transaction.get(receiptRef),
      checkpointRef ? transaction.get(checkpointRef) : Promise.resolve(null),
      overrideRef ? transaction.get(overrideRef) : Promise.resolve(null),
      transaction.get(openRef),
      transaction.get(unlockRef),
    ]);
    const privateOverride = privateOverrideFrom(overrideSnapshot);

    /*
     * A receipt already written for this action id is the whole idempotency
     * story for a retry that arrives after the grade write committed.
     *
     * The answer is DUPLICATE, not the original disposition. A device asking
     * again needs one thing: may this queue row be retired? Echoing back
     * `accepted` would say "this was just accepted", which is how a replay
     * gets counted as a second attempt by anything downstream. The original
     * outcome is carried alongside, for the recovery report rather than for
     * the queue.
     */
    const previous = receiptSnapshot.exists ? receiptSnapshot.data() || {} : null;
    const held = lateArrivals.receiptIsHeld(previous);
    if (held && !teacherReview) {
      return { actionId: envelope.actionId, disposition: previous.disposition, reason: previous.reason || null, receiptId: receiptSnapshot.id };
    }
    if (previous && !held) {
      return {
        actionId: envelope.actionId,
        disposition: dispositions.SUBMISSION_DISPOSITION.DUPLICATE,
        reason: "receipt-already-issued",
        originalDisposition: previous.disposition || null,
        receiptId: receiptSnapshot.id,
      };
    }

    const assignment = assignmentSnapshot.exists
      ? (await classRulesOnLesson()).withClassRules({ id: assignmentSnapshot.id, ...assignmentSnapshot.data() }, held ? previous.classId : authoritativeStudentClassId(gradeSnapshot.exists ? gradeSnapshot.data() || {} : {}))
      : null;
    // The whole record of this assignment's questions: the summary joined to
    // its stored detail, read in this transaction (attempt policy compares the
    // last response and replays the steps).
    const storedGradeData = gradeSnapshot.exists ? gradeSnapshot.data() || {} : null;
    // Whether this record is written split (settings/serverGrading.splitGradeRecords,
    // or a grades document near the cap), measured on the document as stored.
    const recordPolicy = await splitPolicy({ settings: serverGradingSettings, gradeRef, storedGradeData });
    // Records stored whole are moved after this call (splitInlineRecords), when
    // the switch is on or this document is near the cap.
    if (hints && storedGradeData && (recordPolicy.splitAll || recordPolicy.nearCap)
      && (await gradeEntryStorage()).anyInlineRecords(storedGradeData)) hints.inlineRecords = true;
    const gradeData = await hydrateGradeData({
      transaction,
      gradeRef,
      gradeData: storedGradeData,
      assignmentIds: [envelope.assignmentId],
    });
    const classNow = authoritativeStudentClassId(gradeData);
    if (teacherReview && classNow !== reviewedOnRow) {
      return { actionId: envelope.actionId, disposition: dispositions.SUBMISSION_DISPOSITION.RETRYABLE, reason: lateArrivals.STUDENT_CHANGED_CLASS_REASON };
    }
    // An answer the teacher counts is judged by the class it was held in: the student may have changed class since.
    const classId = held ? previous.classId || null : classNow;
    const reviewedBy = teacherReview ? { classId, teacherReview: { ...teacherReview, reviewedAt: FieldValue.serverTimestamp() } } : {};

    const question = assignment ? runtimeQuestionsFromAssignment(assignment)?.[envelope.questionIndex] || null : null;

    // Secure Test Cycle work keeps its own server-authoritative state machine
    // and never becomes an ordinary attempt, whatever an envelope claims. A
    // cycle's Review is not secure work: it is ingested like any other
    // question, and it is what the Test gate reads (excludedAsSecureWork).
    if (assignment && ingestion.excludedAsSecureWork({
      testCycle: secureAssignmentMode(assignment),
      secure: assignment.secure === true,
      question,
    })) {
      return {
        actionId: envelope.actionId,
        disposition: dispositions.SUBMISSION_DISPOSITION.PERMANENTLY_INVALID,
        reason: "secure-assignment-excluded",
      };
    }
    // The activity this work is judged under: the question's own wherever it
    // carries one, never Classwork by omission (withAuthoritativeActivityRole).
    const activityRole = ingestion.withAuthoritativeActivityRole({ envelope, question })?.activityRole || null;
    const canonicalRecord = gradeData?.gradesByAssignment?.[envelope.assignmentId]?.[String(envelope.questionIndex)]
      ?? gradeData?.gradesByAssignment?.[envelope.assignmentId]?.[envelope.questionIndex]
      ?? null;

    // A per-student extension (the student's private override, read above
    // with the server's authority and merged with any copy still on the
    // shared document) is the same authoritative final cutoff the client and
    // the checkpoint finalizer both read — ingestion must not be the one path
    // that ignores it. Nothing in the envelope can name a later one.
    // The individualized extra-time deadline is derived from the student's
    // pinned profile (functions/shared/supportDeadline.mjs) — same answer the
    // student's dashboard and the checkpoint finalizer give.
    const finalCloseAtMs = assignment ? assignmentFinalCloseAt(assignment, null, studentId, gradeData?.profile || null, { privateOverride }) : null;
    // This section's own: a Late Pass may have opened only the other one.
    const sectionCloseAtMs = cutoffForSection({ finalCloseAtMs, privateOverride, role: activityRole });
    // Whether this student had the solutions before this answer arrived
    // (solutionsOpened.mjs), from the server's own records. A teacher's draft
    // recovery is not a delivery: its time is the server's own save time. An
    // answer the teacher counts passed this check when it arrived.
    const solutionsOpenedAtMs = historySource === "draft-recovery" || teacherReview ? null : solutions.solutionsOpenedAt({
      open: openSnapshot.exists ? openSnapshot.data() || {} : null,
      unlock: unlockSnapshot.exists ? unlockSnapshot.data() || {} : null,
      now,
    });
    const decide = (numbered) => ingestion.decideSubmissionIngestion({
      envelope: numbered,
      assignmentExists: assignmentSnapshot.exists,
      gradeRecordExists: gradeSnapshot.exists,
      authorizedForClass: assignment
        ? studentMatchesAssignmentAudience({ assignment, classId, gradeData, assignmentId: envelope.assignmentId })
        : null,
      // Judged at the moment the student pressed Submit, not at the moment the
      // background queue happened to reach this function.
      assignmentClosedAtCapture: sectionCloseAtMs === null
        ? null
        : Number(envelope.capturedAt || now) > Number(sectionCloseAtMs),
      liveSectionAccess: assignment
        ? ingestion.resolveLiveSectionAccess({ assignment, activityRole, classId })
        : null,
      teacherHadWarmupOpen: teacherHadWarmupOpenAt({ assignment, classId, atMs: envelope.capturedAt || now }),
      question,
      canonicalRecord,
      deliveryAttempts: envelope.deliveryAttempts || 0,
      now,
    });
    let ordinaryDecision = decide(envelope);
    if (ordinaryDecision.reason === "awaiting-earlier-attempt") {
      const receipts = await receiptsForQuestion({ db, transaction, studentId, envelope });
      const numbered = lateArrivals.numberedWithoutDeclined({ envelope, canonicalRecord, receipts });
      if (numbered) ordinaryDecision = decide(numbered);
    }
    const openedDecision = solutions.decideAfterSolutionsOpened({
      decision: ordinaryDecision, openedAtMs: solutionsOpenedAtMs, finalCloseAtMs: sectionCloseAtMs, activityRole,
      warmupsWithheld: solutionsOpenedAtMs !== null && reviewMyWork.warmupReopenPending({ assignment, now: solutionsOpenedAtMs, deps: reviewDeps }),
    });
    // An answer that arrives after the close waits for the teacher, unless the
    // server held the same answer before it (lateArrivals.mjs).
    const late = historySource === "submission" && !teacherReview
      && lateArrivals.arrivedAfterClose({ capturedAt: envelope.capturedAt, finalCloseAtMs: sectionCloseAtMs, now });
    const lateDecision = lateArrivals.decideLateArrival({
      decision: openedDecision,
      late,
      saved: late && await lateArrivals.answerSavedBeforeClose({
        envelope, finalCloseAtMs: sectionCloseAtMs, checkpointSnapshot,
        readDraft: () => savedWorkOnAssignment({ db, transaction, studentId, assignmentId: envelope.assignmentId }),
      }),
    });
    const decision = refuseEmptyLate({
      decision: lateDecision, dispositions, ingestion, envelope, assignment, question, canonicalRecord, gradeDocument: gradeData, privateOverride, ingestedAt: now,
    });

    if (decision.disposition !== dispositions.SUBMISSION_DISPOSITION.ACCEPTED) {
      // Nothing is written for a non-acceptance except, for a PROVEN one, the
      // receipt that lets the device stop retrying. An unprovable outcome
      // writes nothing at all, so the device keeps the work and tries again.
      if (!dispositions.RETIRING_DISPOSITIONS.includes(decision.disposition)) {
        return { actionId: envelope.actionId, disposition: decision.disposition, reason: decision.reason };
      }
      const heldFields = decision.disposition === dispositions.SUBMISSION_DISPOSITION.HELD_FOR_TEACHER
        ? lateArrivals.heldReceiptFields({ envelope, classId, finalCloseAtMs: sectionCloseAtMs })
        : {};
      if (!heldFields) {
        return { actionId: envelope.actionId, disposition: dispositions.SUBMISSION_DISPOSITION.NEEDS_REVIEW, reason: "late-answer-too-large" };
      }
      transaction.set(receiptRef, stamp(receiptRef, {
        ...heldFields,
        studentId,
        actionId: envelope.actionId,
        assignmentId: envelope.assignmentId,
        questionIndex: envelope.questionIndex,
        disposition: decision.disposition,
        reason: decision.reason || null,
        capturedAt: envelope.capturedAt ? new Date(envelope.capturedAt) : null,
        issuedAt: FieldValue.serverTimestamp(),
        ...reviewedBy,
      }, { stored: receiptSnapshot }));
      return {
        actionId: envelope.actionId,
        disposition: decision.disposition,
        reason: decision.reason,
        receiptId: receiptRef.id,
      };
    }

    const assignmentId = envelope.assignmentId;

    /*
     * A REDEEMED PRACTICE PASS RETIRES A CREDIT-BEARING PRACTICE RESPONSE.
     *
     * The stale-tab/offline race: a student has a Practice response open or
     * queued locally, redeems a Practice Pass before that response becomes a
     * canonical attempt, and the queued response arrives after the waiver
     * already exists. `decideSubmissionIngestion` above has no way to know
     * about a reward redemption -- it is a Class Points concern, not a
     * submission-lifecycle one -- so this checks it directly, AFTER the
     * ordinary decision already says ACCEPTED and BEFORE any canonical write.
     * Only Practice is affected: Warm-Up/Classwork/DOL responses are never
     * touched by a Practice Pass and never reach this branch.
     */
    // For an answer that waited while its student changed class, a pass used in either class.
    const classIdsForPass = [...new Set([classId, classNow])].filter(Boolean);
    if (question?.activityRole === "practice" && classIdsForPass.length) {
      const rewards = await classPointRewards();
      const redemptionSnaps = await Promise.all(classIdsForPass.map((passClassId) => transaction.get(
        db.collection(CLASS_POINT_REWARD_REDEMPTIONS_COLLECTION).doc(rewards.practicePassRedemptionId({
          studentId, classId: passClassId, assignmentId, rewardCode: rewards.PRACTICE_PASS_REWARD_CODE,
        })),
      )));
      const isLive = (snapshot) => rewards.isActivePracticePassRedemption(snapshot.exists ? snapshot.data() : null);
      const redemptionSnap = redemptionSnaps.find(isLive) || redemptionSnaps[0];
      // A use a teacher undid is history, not a waiver: Practice is required
      // again and its responses are accepted normally.
      if (rewards.isActivePracticePassRedemption(redemptionSnap.exists ? redemptionSnap.data() : null)) {
        // A proven fact -- Practice is excused for this assignment -- so the
        // outbox may retire this action instead of retrying it forever. (A
        // teacher who later undoes the pass makes Practice required again;
        // the student answers it afresh.) No grade, no evidence, no attempt is ever written for it.
        transaction.set(receiptRef, stamp(receiptRef, {
          studentId,
          actionId: envelope.actionId,
          assignmentId,
          questionIndex: envelope.questionIndex,
          disposition: dispositions.SUBMISSION_DISPOSITION.PERMANENTLY_INVALID,
          reason: "practice-pass-redeemed",
          capturedAt: envelope.capturedAt ? new Date(envelope.capturedAt) : null,
          issuedAt: FieldValue.serverTimestamp(),
          ...reviewedBy,
        }, { stored: receiptSnapshot }));
        return {
          actionId: envelope.actionId,
          disposition: dispositions.SUBMISSION_DISPOSITION.PERMANENTLY_INVALID,
          reason: "practice-pass-redeemed",
          receiptId: receiptRef.id,
        };
      }
    }

    /*
     * A MODELING LAB ATTEMPT IS RECORDED FROM THE SERVER'S OWN EVALUATION.
     *
     * Read here, inside the transaction and before any write, from the marker
     * `submitModelingLab` wrote — by the exact submission the attempt names,
     * or (for an attempt queued by an older client that named none) the
     * newest evaluation of this lab for this student. Identities are checked
     * against the authoritative question, never the envelope.
     */
    let modelingLabMarker = null;
    if (question?.type === "modelingLab") {
      const labGrading = await import("./shared/serverGrading/modelingLabGrading.mjs");
      const labId = labGrading.modelingLabIdFor(question);
      const reference = labGrading.modelingLabSubmissionReference(envelope.response);
      let markers = [];
      if (labId && reference?.submissionId) {
        const markerSnapshot = await transaction.get(db.collection("modelingLabSubmissions").doc(
          mathPath.opaqueId("labsub", studentId, envelope.assignmentId, labId, reference.submissionId),
        ));
        markers = markerSnapshot.exists ? [markerSnapshot.data()] : [];
      } else if (labId) {
        const markerQuery = await transaction.get(db.collection("modelingLabSubmissions")
          .where("studentId", "==", studentId)
          .where("assignmentId", "==", envelope.assignmentId)
          .where("labId", "==", labId)
          .limit(50));
        markers = markerQuery.docs.map((doc) => doc.data());
      }
      modelingLabMarker = labGrading.selectModelingLabMarker({
        markers,
        studentId,
        assignmentId: envelope.assignmentId,
        question,
        reference,
      });
    }

    // Classwork completion and the DOL score count the student's own required
    // items (a reduced-item-count accommodation omits some; see
    // studentOmittedFor). A response to an omitted item is NOT refused: it is
    // accepted like any other, and as answered work it becomes required. An
    // authorized replacement resets its question instead, and is read that way.
    const resetsRecord = ingestion.envelopeResetsRecord({ envelope, canonicalRecord });
    const studentOmitted = await studentOmittedFor({
      assignment,
      gradeData,
      assignmentId,
      answeredIndex: resetsRecord ? null : envelope.questionIndex,
      resetIndex: resetsRecord ? envelope.questionIndex : null,
      nowValue: now,
    });
    const classworkIndices = studentRequiredIndices(runtimeIncludedQuestionIndicesForSection(assignment, "classwork"), studentOmitted);
    const dolIndices = studentRequiredIndices(runtimeIncludedQuestionIndicesForSection(assignment, "dol"), studentOmitted);
    // Late points: the day this answer counts as given on, by the rule for late arrivals. A teacher who
    // counts a held answer has decided its time, and a recovered draft's is the server's own.
    const lateRule = await import("./shared/latePoints.mjs");
    const countsFrom = historySource === "submission" && !teacherReview && lateRule.canLoseLatePoints({ assignment, role: activityRole, classId })
      ? await lateArrivals.answerCountsFrom({
        capturedAt: envelope.capturedAt, now, finalCloseAtMs: sectionCloseAtMs,
        savedBy: (close) => lateArrivals.answerSavedBeforeClose({
          envelope, finalCloseAtMs: close, checkpointSnapshot,
          readDraft: () => (lateDraft ??= savedWorkOnAssignment({ db, transaction, studentId, assignmentId: envelope.assignmentId })),
        }),
      })
      : null;
    const built = ingestion.buildIngestedAttempt({
      envelope,
      assignment,
      question,
      canonicalRecord,
      // Its class decides the question's version, a granted extra try and a reopened DOL.
      gradeDocument: held ? { ...gradeData, classId } : gradeData,
      classworkIndices,
      dolIndices,
      modelingLabMarker,
      privateOverride,
      countsFrom,
      // `now` is when the SERVER heard about this, which is the receipt's
      // business. The academic time is resolved from the capture, bounded by
      // the assignment's release and by this moment.
      ingestedAt: now,
    });
    if (built.blocked) {
      // The server could not mark a response it was supposed to be able to
      // mark. Keeping the work beats guessing at it.
      return {
        actionId: envelope.actionId,
        disposition: dispositions.SUBMISSION_DISPOSITION.NEEDS_REVIEW,
        reason: built.reason,
      };
    }
    if (built.final) {
      // The question is finished (buildIngestedAttempt): no attempt can count,
      // so its record, response evidence, evidence events and checkpoint stay
      // exactly as they are. Only the receipt is written, so the device can
      // retire the delivery.
      transaction.set(receiptRef, stamp(receiptRef, {
        studentId,
        actionId: envelope.actionId,
        assignmentId,
        questionIndex: envelope.questionIndex,
        disposition: dispositions.SUBMISSION_DISPOSITION.SUPERSEDED,
        reason: built.reason,
        capturedAt: envelope.capturedAt ? new Date(envelope.capturedAt) : null,
        issuedAt: FieldValue.serverTimestamp(),
        ...reviewedBy,
      }, { stored: receiptSnapshot }));
      return {
        actionId: envelope.actionId,
        disposition: dispositions.SUBMISSION_DISPOSITION.SUPERSEDED,
        reason: built.reason,
        receiptId: receiptRef.id,
      };
    }

    if (built.blank) {
      // Nothing was entered (buildIngestedAttempt): the record, the grade and
      // the tries stay exactly as they are. The receipt lets the device drop
      // the delivery, so the question opens again.
      transaction.set(receiptRef, stamp(receiptRef, {
        studentId,
        actionId: envelope.actionId,
        assignmentId,
        questionIndex: envelope.questionIndex,
        disposition: dispositions.SUBMISSION_DISPOSITION.PERMANENTLY_INVALID,
        reason: built.reason,
        capturedAt: envelope.capturedAt ? new Date(envelope.capturedAt) : null,
        issuedAt: FieldValue.serverTimestamp(),
      }, { stored: receiptSnapshot }));
      return {
        actionId: envelope.actionId,
        disposition: dispositions.SUBMISSION_DISPOSITION.PERMANENTLY_INVALID,
        reason: built.reason,
        receiptId: receiptRef.id,
      };
    }

    if (activityRole === "dol" && dolIndices.length) {
      const { dolSectionProjection } = ingestion;
      const authoritativeOverrides =
        gradeData?.teacherGradeOverridesByAssignment?.[assignmentId] || {};
      const totals = weightedQuestionTotals({
        tracker: built.assignmentTracker,
        questions: runtimeQuestionsFromAssignment(assignment),
        indices: dolIndices,
        creditForRecord: (candidate, index) => getQuestionCredit(
          candidate,
          authoritativeOverrides?.[String(index)] ?? authoritativeOverrides?.[index] ?? null,
        ),
      });
      built.dolGrade = dolSectionProjection({
        existing: gradeData?.dolGradesByAssignment?.[assignmentId] || null,
        // The day the student answered, not the day the queue drained.
        dateKey: built.dolDateKey,
        score: totals.score ?? 0,
        questionIndices: dolIndices,
        recordedAt: new Date(built.academicAt).toISOString(),
        finalize: false,
        correctionReason: "server-ingestion",
      });
    }

    // A held Quiz or Test answer says in its entry that it waits (lib/heldResults.js).
    const storedRecord = await heldResults.gradeEntryFor({
      assignment, question, questionIndex: envelope.questionIndex, record: built.record, previous: canonicalRecord,
    });
    const updates = [
      // The record here, whole or (by the policy above) as its summary with
      // the detail beside it (responseDetail), one detailRef.
      ...await questionRecordUpdates({
        writer: transaction, gradeRef, studentId, assignmentId,
        questionKey: String(envelope.questionIndex), record: storedRecord, policy: recordPolicy,
      }),
      new FieldPath("supportUsageByAssignment", assignmentId),
      built.supportUsage,
    ];
    if (built.classworkGrade) {
      // Without this a student's final classwork response could be recorded and
      // still leave them locked out of the dependent assignment.
      updates.push(new FieldPath("classworkGradesByAssignment", assignmentId), built.classworkGrade);
    }
    if (built.dolGrade) {
      updates.push(new FieldPath("dolGradesByAssignment", assignmentId, built.dolDateKey), built.dolGrade);
    }
    transaction.update(gradeRef, ...updates);

    if (built.gradingEvidence && built.gradingEvidenceDocumentId) {
      transaction.set(
        gradeRef.collection(RESPONSE_INSPECTION_EVIDENCE_COLLECTION)
          .doc(String(built.gradingEvidenceDocumentId)),
        stamp(gradeRef.collection(RESPONSE_INSPECTION_EVIDENCE_COLLECTION)
          .doc(String(built.gradingEvidenceDocumentId)), {
          schemaVersion: Number(built.gradingEvidence.schemaVersion) || 1,
          assignmentId,
          questionIndex: Number(envelope.questionIndex),
          questionId: question?.questionId || question?.id || null,
          submissionId: String(built.record.lastSubmissionId || ""),
          variantIndex: Number(built.record.variantIndex ?? 0),
          totalAttempts: Number(built.record.totalAttempts ?? built.record.attemptCount ?? 0),
          evidence: built.gradingEvidence,
          academicOccurredAt: new Date(built.academicAt),
          writtenAt: FieldValue.serverTimestamp(),
          source: "server-ingestion",
        }),
      );
    }

    if (built.evidenceEvent?.eventKey) {
      // Deterministic for this exact attempt, so a retry after a partial
      // failure repeats the same write rather than appending a second record.
      // Held Quiz and Test results wait (lib/heldResults.js).
      const evidenceRef = gradeRef.collection(await heldResults.evidenceCollectionFor({ assignment, question })).doc(String(built.evidenceEvent.eventKey));
      transaction.set(evidenceRef, stamp(evidenceRef, built.evidenceEvent));
    }

    // THE EXPLICIT SUBMISSION IS NEWER AUTHORITY THAN ITS OWN CHECKPOINT.
    // Retiring it in the same transaction makes "Submit, close the tab, the
    // deadline arrives" produce exactly one attempt.
    if (checkpointRef && checkpointSnapshot?.exists && checkpointSnapshot.data()?.studentId === studentId) {
      transaction.update(checkpointRef, {
        status: "explicitly-submitted",
        candidateFinalizeAt: null,
        supersededAt: FieldValue.serverTimestamp(),
        supersededBySubmissionId: envelope.actionId,
      });
    }

    transaction.set(receiptRef, stamp(receiptRef, {
      studentId,
      actionId: envelope.actionId,
      assignmentId,
      questionIndex: envelope.questionIndex,
      disposition: dispositions.SUBMISSION_DISPOSITION.ACCEPTED,
      reason: null,
      gradedBy: built.gradedBy,
      totalAttempts: Number(built.record.totalAttempts) || 0,
      capturedAt: envelope.capturedAt ? new Date(envelope.capturedAt) : null,
      // The academic time the attempt was recorded at, and separately the real
      // server time this receipt was issued. A delayed recovery is visible as
      // the gap between them rather than by moving the grade.
      academicOccurredAt: new Date(built.academicAt),
      issuedAt: FieldValue.serverTimestamp(),
      ...reviewedBy,
    }, { stored: receiptSnapshot }));

    answerHistoryInput = {
      studentId, assignmentId, questionIndex: envelope.questionIndex, question, built,
      response: envelope.response ?? null, supportUsage: envelope.supportUsage || null,
      kind: envelope.kind, source: historySource,
    };
    return {
      actionId: envelope.actionId,
      disposition: dispositions.SUBMISSION_DISPOSITION.ACCEPTED,
      reason: null,
      gradedBy: built.gradedBy,
      receiptId: receiptRef.id,
      totalAttempts: Number(built.record.totalAttempts) || 0,
      academicOccurredAt: built.academicAt,
      ingestedAt: now,
    };
  });
  if (answerHistoryInput && receipt?.disposition === dispositions.SUBMISSION_DISPOSITION.ACCEPTED) {
    await answerHistory().recordAssignmentAttempt(db, answerHistoryInput);
  }
  return receipt;
}

/*
 * ELAPSED TIME ON A QUESTION, RECORDED BY THE SERVER.
 *
 * The student's Next button used to write the whole canonical record back
 * from the browser with a new `timeSpent`. Those records are server-owned now
 * (firestore.rules lets a student's client change only its engagement time),
 * so the reading arrives here as a `questionProgress` envelope and this is
 * its only writer. Identity is the caller's, the class is the roster's, the
 * question must exist on the authoritative assignment, and the write is
 * `questionProgressRecord`: raise `timeSpent`, leave every other field of the
 * record exactly as the server last wrote it. No attempt, no grade, no
 * receipt, no evidence — and so nothing here can be used to move one.
 */
async function recordOneQuestionProgress({ db, studentId, envelope }) {
  const ingestion = await submissionIngestion();
  const gradeRef = db.collection("grades").doc(studentId);
  const assignmentRef = db.collection("assignments").doc(envelope.assignmentId);
  const questionKey = String(envelope.questionIndex);

  return db.runTransaction(async (transaction) => {
    const [assignmentSnapshot, gradeSnapshot] = await Promise.all([
      transaction.get(assignmentRef),
      transaction.get(gradeRef),
    ]);
    const assignment = assignmentSnapshot.exists
      ? { id: assignmentSnapshot.id, ...assignmentSnapshot.data() }
      : null;
    const gradeData = gradeSnapshot.exists ? gradeSnapshot.data() || {} : null;
    const question = assignment ? runtimeQuestionsFromAssignment(assignment)?.[envelope.questionIndex] || null : null;
    const decision = ingestion.decideQuestionProgress({
      envelope,
      assignmentExists: assignmentSnapshot.exists,
      gradeRecordExists: gradeSnapshot.exists,
      // A Test Cycle's Review is ordinary work (excludedAsSecureWork).
      secureAssignment: Boolean(assignment && ingestion.excludedAsSecureWork({
        testCycle: secureAssignmentMode(assignment),
        secure: assignment.secure === true,
        question,
      })),
      authorizedForClass: assignment
        ? studentMatchesAssignmentAudience({ assignment, classId: authoritativeStudentClassId(gradeData), gradeData, assignmentId: assignment.id })
        : null,
      question,
      canonicalRecord: gradeData?.gradesByAssignment?.[envelope.assignmentId]?.[questionKey] ?? null,
    });
    if (decision.record) {
      transaction.update(
        gradeRef,
        new FieldPath("gradesByAssignment", envelope.assignmentId, questionKey),
        decision.record,
      );
    }
    return { actionId: envelope.actionId, disposition: decision.disposition, reason: decision.reason };
  });
}

// Ingestion stops starting new envelopes after this long, well inside the
// callable's 60-second limit (the slowest single step verification measured
// about 3 seconds).
const INGESTION_CALL_BUDGET_MS = 40_000;

exports.ingestStudentSubmissions = onCall(withCallerDistrict("ingestStudentSubmissions", async (request) => {
  const { studentId } = requireStudent(request);
  const ingestion = await submissionIngestion();
  const dispositions = await submissionDisposition();

  const incoming = Array.isArray(request.data?.submissions) ? request.data.submissions : [];
  if (!incoming.length) throw new HttpsError("invalid-argument", "No submissions were supplied.");
  if (incoming.length > ingestion.MAX_ENVELOPES_PER_CALL) {
    throw new HttpsError("invalid-argument", `At most ${ingestion.MAX_ENVELOPES_PER_CALL} submissions may be ingested per call.`);
  }
  // Before the first write: with claimRequired on, a caller with no district is refused here, not part-way.
  await refuseUnissuedDistrict(request.auth, { onlyWhenClaimRequired: true });

  const db = getFirestore();
  const now = Date.now();
  // Platform switches for server grading (settings/serverGrading), read once
  // per call.
  const serverGradingSettings = (await getSharedSetting(db, "serverGrading")).data() || {};
  const receipts = [];
  const hints = {};
  for (const raw of incoming) {
    // A wall-clock budget for the whole call: verifying a crafted step can
    // cost seconds, and a batch of them must not time out the honest work
    // queued beside it. Whatever is not reached is retried on the next call.
    if (Date.now() - now > INGESTION_CALL_BUDGET_MS) {
      receipts.push({
        actionId: String(raw?.actionId || "").slice(0, 200) || null,
        disposition: dispositions.SUBMISSION_DISPOSITION.RETRYABLE,
        reason: "ingestion-call-time-budget",
      });
      continue;
    }
    // Elapsed time is not graded work: it takes its own, narrower path.
    const progress = ingestion.normalizeProgressEnvelope(raw);
    if (progress) {
      progress.studentId = studentId;
      try {
        receipts.push(await recordOneQuestionProgress({ db, studentId, envelope: progress }));
      } catch (error) {
        // `errorMessage`, not `message`: the logger's own message overwrites a
        // `message` field, and the cause (Nov 16, 2026: "too many index entries
        // for entity /grades/…") reached only the device, never the log.
        logger.error("Could not record question progress", {
          studentId, actionId: progress.actionId, errorMessage: error?.message, errorCode: error?.code ?? null,
        });
        receipts.push({
          actionId: progress.actionId,
          disposition: dispositions.SUBMISSION_DISPOSITION.RETRYABLE,
          reason: `ingestion-error:${String(error.message || "unknown").slice(0, 120)}`,
        });
      }
      continue;
    }
    const envelope = ingestion.normalizeSubmissionEnvelope(raw);
    if (!envelope) {
      // Unreadable is not "discard": the device keeps its copy and the teacher
      // recovery report can see that something arrived that could not be read.
      receipts.push({
        actionId: String(raw?.actionId || "").slice(0, 200) || null,
        disposition: dispositions.SUBMISSION_DISPOSITION.NEEDS_REVIEW,
        reason: "unreadable-envelope",
      });
      continue;
    }
    // The envelope never gets to say whose work it is.
    envelope.studentId = studentId;
    try {
      receipts.push(await ingestOneSubmission({ db, studentId, envelope, now, serverGradingSettings, hints }));
    } catch (error) {
      logger.error("Could not ingest a student submission", {
        studentId, actionId: envelope.actionId, errorMessage: error?.message, errorCode: error?.code ?? null,
      });
      // A failed write is a retry, never a retirement.
      receipts.push({
        actionId: envelope.actionId,
        disposition: dispositions.SUBMISSION_DISPOSITION.RETRYABLE,
        reason: `ingestion-error:${String(error.message || "unknown").slice(0, 120)}`,
      });
    }
  }
  /*
   * THIS STUDENT'S RECORDS STILL STORED WHOLE MOVE INTO THE SPLIT NOW
   * (functions/lib/gradeDetailStore.js splitInlineRecords): after every receipt
   * above is decided, in its own transaction, best effort. Nothing here can
   * change a receipt or a grade; a failure is logged and retried on the next call.
   */
  if (hints.inlineRecords) {
    try {
      const moved = await splitInlineRecords({ db, studentId, settings: serverGradingSettings });
      if (moved.split || moved.kept) logger.info("Moved a student's records into the split", { studentId, ...moved });
    } catch (error) {
      logger.warn("Could not move a student's records into the split", { studentId, errorMessage: error?.message, errorCode: error?.code ?? null });
    }
  }
  return { receipts, ingestedAt: now };
}));

/*
 * PRACTICE-BASED RECOVERY — THE ONLY WRITER OF A STUDENT'S RECOVERY RECORD.
 *
 * Students reach their own Warm-Up/DOL Recovery through this callable:
 * `status` (read), `practice` (one server-graded Practice item for the
 * mastery gate), `unlock`, `start` (freeze a fresh plan) and `submit` (server-
 * graded Recovery). Every rule — who may recover, when, what they are asked,
 * how it is graded and recorded — is the shared, pure service in
 * functions/shared/sectionRecoveryService.mjs; this function only reads the
 * authoritative documents, runs it inside a transaction and writes the result
 * to `grades/{studentId}.sectionRecoveryByAssignment`, a map the Firestore
 * rules pin to the server. A completed Recovery changes the recorded score
 * through the Classroom triggers' existing grade calculation; nothing here
 * writes a grade directly.
 */
let sectionRecoveryServiceModule = null;
async function sectionRecoveryService() {
  if (!sectionRecoveryServiceModule) {
    // The context builder (shared with the student app) and the grading
    // actions (server-only: they load every shared tool grader) are two
    // modules so the browser never downloads the graders it does not run.
    const [service, actions, misconceptionSites] = await Promise.all([
      import("./shared/sectionRecoveryService.mjs"),
      import("./shared/sectionRecoveryActions.mjs"),
      import("./shared/misconceptionEvidenceSites.mjs"),
    ]);
    sectionRecoveryServiceModule = {
      ...service,
      ...actions,
      recoveryMisconceptionEvidenceRecords: misconceptionSites.recoveryMisconceptionEvidenceRecords,
      MISCONCEPTION_EVIDENCE_COLLECTION: misconceptionSites.MISCONCEPTION_EVIDENCE_COLLECTION,
    };
  }
  return sectionRecoveryServiceModule;
}

const RECOVERY_SECTION_KEYS = new Set(["warmup", "dol"]);
const RECOVERY_ACTIONS_WITH_ATTENDANCE = new Set(["status", "unlock", "start"]);
// The actions that deal a Practice item, and so read the student's evidence.
const RECOVERY_ACTIONS_WITH_TARGETING = new Set(["status", "practice"]);
async function readRecoveryMisconceptionRecords(gradeRef, assignmentId, recoveryEvidenceCollection) {
  try {
    const [attemptEvents, recoveryEvidence] = await Promise.all([
      gradeRef.collection("evidenceEvents").where("source.assignmentId", "==", assignmentId)
        .select("source", "performance", "occurredAt").get(),
      gradeRef.collection(recoveryEvidenceCollection).where("source.assignmentId", "==", assignmentId)
        .select("source", "performance", "occurredAt").get(),
    ]);
    return [...attemptEvents.docs, ...recoveryEvidence.docs].map((doc) => doc.data() || {});
  } catch (error) {
    logger.warn("Recovery misconception evidence unavailable; Practice is untargeted", { assignmentId, message: error?.message });
    return null;
  }
}

function serverSectionVariantMode(assignment = {}, role = "") {
  const policy = assignment?.variantPolicy && typeof assignment.variantPolicy === "object" ? assignment.variantPolicy : {};
  const sectionMode = String(policy.sectionModes?.[role] || "").trim().toLowerCase();
  if (["shared", "personalized", "variant", "adaptive"].includes(sectionMode)) return sectionMode;
  const mode = String(policy.mode || "").trim().toLowerCase();
  return ["shared", "personalized", "variant", "adaptive"].includes(mode) ? mode : "personalized";
}

/**
 * The row the minute job finds this Recovery by when its time ends
 * (sectionRecoveryTurnIn.mjs). `storedRow`: that row as this transaction read it,
 * so the stamp refuses one stored under another district.
 */
function enrollRecoveryTurnInRow({ transaction, rowRef, storedRow, turnIn, stamp, studentId, assignmentId, section, classId, endsAtMs, now }) {
  const row = turnIn.buildRecoveryTurnInRow({ studentId, assignmentId, section, classId, endsAtMs, now });
  transaction.set(rowRef, stamp(rowRef, { ...row, enrolledAt: FieldValue.serverTimestamp() }, { stored: storedRow }));
}

exports.advanceSectionRecovery = onCall(withCallerDistrict("advanceSectionRecovery", async (request) => {
  const { studentId } = requireStudent(request);
  const assignmentId = String(request.data?.assignmentId || "").trim();
  const section = String(request.data?.section || "").trim().toLowerCase();
  const action = String(request.data?.action || "status").trim();
  if (!assignmentId || !RECOVERY_SECTION_KEYS.has(section)) {
    throw new HttpsError("invalid-argument", "A Recovery request needs an assignment and a Warm-Up or DOL section.");
  }
  const [service, turnIn] = await Promise.all([sectionRecoveryService(), import("./shared/sectionRecoveryTurnIn.mjs")]);
  if (!Object.values(service.RECOVERY_ACTION).includes(action)) {
    throw new HttpsError("invalid-argument", "Unknown Recovery action.");
  }

  const db = getFirestore();
  const gradeRef = db.collection("grades").doc(studentId);
  const assignmentRef = db.collection("assignments").doc(assignmentId);
  const overrideRef = await studentOverrideRef(db, studentId, assignmentId);

  // Reads that do not need to be transactional: the schedule, the class
  // period and, when the decision needs it, that day's attendance.
  const [scheduleSnapshot, preGrade, preAssignment] = await Promise.all([
    getSharedSetting(db, "classSchedule"),
    gradeRef.get(),
    assignmentRef.get(),
  ]);
  if (!preAssignment.exists) throw new HttpsError("not-found", "That assignment is no longer available.");
  const schedule = scheduleSnapshot.exists ? scheduleSnapshot.data() : null;
  const preGradeData = preGrade.exists ? preGrade.data() || {} : {};
  const classId = authoritativeStudentClassId(preGradeData);
  const classPeriod = await resolveCheckpointClassPeriod(db, classId, preGradeData, new Map());
  let supportEvents = null;
  // Where the class has Recovery only after an excused absence, practice needs to know of one too.
  const excusedOnly = (await classRulesOnLesson()).withClassRules(preAssignment.data() || {}, classId).gradingPolicy?.recovery?.excusedOnly === true;
  if (RECOVERY_ACTIONS_WITH_ATTENDANCE.has(action) || excusedOnly) {
    const deadlines = await import("./shared/sectionDeadline.mjs");
    const preAssignmentData = { id: preAssignment.id, ...preAssignment.data() };
    const dateKey = section === "warmup"
      ? deadlines.resolveWarmupInstructionDateKey({ assignment: preAssignmentData, classId, classPeriod })
      : deadlines.resolveDolInstructionDateKey({ assignment: preAssignmentData, classId, classPeriod });
    if (dateKey) {
      const eventsSnapshot = await db.collection("studentSupportEvents")
        .where("studentId", "==", studentId)
        .where("dateKey", "==", dateKey)
        .get();
      supportEvents = eventsSnapshot.docs.map((doc) => doc.data() || {});
    } else {
      supportEvents = [];
    }
  }

  // Targeted Recovery Practice: the student's own trusted misconception
  // evidence on this assignment (job J). Read outside the transaction; a
  // failed read deals untargeted Practice and never blocks Recovery.
  const misconceptionRecords = RECOVERY_ACTIONS_WITH_TARGETING.has(action)
    ? await readRecoveryMisconceptionRecords(gradeRef, assignmentId, service.MISCONCEPTION_EVIDENCE_COLLECTION)
    : null;
  const stamp = await districtStampFor(request.auth);

  const turnInRowRef = db.collection(CHECKPOINT_COLLECTION).doc(turnIn.recoveryTurnInRowId({ studentId, assignmentId, section }));

  // Every attempt's answer (capture C1): what this action graded, written
  // after its transaction commits (functions/lib/studentAnswerHistoryStore.js).
  let answerHistoryInput = null;
  try {
    const answered = await db.runTransaction(async (transaction) => {
      answerHistoryInput = null;
      const [assignmentSnapshot, gradeSnapshot, overrideSnapshot, turnInRow] = await Promise.all([
        transaction.get(assignmentRef),
        transaction.get(gradeRef),
        overrideRef ? transaction.get(overrideRef) : Promise.resolve(null),
        action === service.RECOVERY_ACTION.START ? transaction.get(turnInRowRef) : Promise.resolve(null),
      ]);
      if (!assignmentSnapshot.exists) throw new HttpsError("not-found", "That assignment is no longer available.");
      if (!gradeSnapshot.exists) throw new HttpsError("failed-precondition", "Your class record is not ready yet.");
      const assignment = { id: assignmentSnapshot.id, ...assignmentSnapshot.data() };
      (await classRulesOnLesson()).layClassRules(assignment, authoritativeStudentClassId(gradeSnapshot.data() || {}));
      // The records whole: recovery reads their family pins and practice evidence,
      // stored beside the grades document (gradeEntryStorage.mjs).
      const gradeData = await hydrateGradeData({ transaction, gradeRef, gradeData: gradeSnapshot.data() || {}, assignmentIds: [assignmentId] });
      if (secureAssignmentMode(assignment) || assignment.secure === true) {
        throw new HttpsError("failed-precondition", "Secure assessments use their own retest process.");
      }
      if (!studentMatchesAssignmentAudience({ assignment, classId: authoritativeStudentClassId(gradeData) })) {
        throw new HttpsError("permission-denied", "This assignment is not assigned to your class.");
      }

      const questions = runtimeQuestionsFromAssignment(assignment);
      // The section original is the student's own required items — the same
      // denominator the Classroom passback recovers (see studentOmittedFor).
      const studentOmitted = await studentOmittedFor({ assignment, gradeData, assignmentId });
      const sectionIndices = studentRequiredIndices(runtimeIncludedQuestionIndicesForSection(assignment, section), studentOmitted);
      const tracker = gradeData.gradesByAssignment?.[assignmentId] || {};
      const overrides = gradeData.teacherGradeOverridesByAssignment?.[assignmentId] || {};
      const original = assignmentGradeProgress(tracker, sectionIndices, questions, overrides);
      const context = service.buildSectionRecoveryContext({
        assignment,
        section,
        sectionEntries: sectionIndices.map((storageIndex) => ({ storageIndex, question: questions[storageIndex] })),
        questions,
        tracker,
        sectionOriginal: { score: original.total ? original.grade : null, attempted: original.attempted, total: original.total },
        record: gradeData.sectionRecoveryByAssignment?.[assignmentId]?.[section] || null,
        studentId,
        classId: authoritativeStudentClassId(gradeData),
        classPeriod,
        schedule,
        supportEvents,
        challengeCredit: gradeData.warmupChallengeByAssignment?.[assignmentId] || null,
        studentProfile: gradeData.profile || null,
        // The Recovery end date is the student's own final cutoff, their
        // private extension included — read above, never from the request.
        privateOverride: privateOverrideFrom(overrideSnapshot),
        misconceptionRecords,
        // A teacher-graded Practice question is not the student's own evidence.
        overrides,
        sectionModeFor: (role) => serverSectionVariantMode(assignment, role),
        nowValue: Date.now(),
      });
      const actedAt = Date.now();
      const outcome = service.runSectionRecoveryAction({
        context,
        action,
        payload: request.data?.payload && typeof request.data.payload === "object" ? request.data.payload : {},
        at: actedAt,
      });
      if (outcome.changed) {
        transaction.update(
          gradeRef,
          new FieldPath("sectionRecoveryByAssignment", assignmentId, section),
          outcome.record,
        );
      }
      // Started: from now on, look at this Recovery when its time ends.
      if (outcome.changed && action === service.RECOVERY_ACTION.START) {
        enrollRecoveryTurnInRow({ transaction, rowRef: turnInRowRef, storedRow: turnInRow, turnIn, stamp, studentId, assignmentId, section, classId: authoritativeStudentClassId(gradeData), endsAtMs: context.opportunity.recoveryEndsAtMs, now: actedAt });
      }
      // Misconception evidence from items the server legitimately graded —
      // a side effect, written apart from attempt events (so it never moves
      // mastery, Path or a Recovery score) under a key fixed by the item, so
      // a retried transaction writes the same document.
      if (outcome.changed && Array.isArray(outcome.misconceptionEvidence) && outcome.misconceptionEvidence.length) {
        service.recoveryMisconceptionEvidenceRecords({
          entries: outcome.misconceptionEvidence,
          studentId,
          assignmentId,
          section,
          occurredAt: actedAt,
        }).forEach((evidenceRecord) => transaction.set(
          gradeRef.collection(service.MISCONCEPTION_EVIDENCE_COLLECTION).doc(evidenceRecord.eventKey),
          stamp(gradeRef.collection(service.MISCONCEPTION_EVIDENCE_COLLECTION).doc(evidenceRecord.eventKey), evidenceRecord),
        ));
      }
      if (outcome.changed && (action === service.RECOVERY_ACTION.PRACTICE || action === service.RECOVERY_ACTION.SUBMIT)) {
        answerHistoryInput = {
          studentId, assignmentId, section, action,
          payload: request.data?.payload && typeof request.data.payload === "object" ? request.data.payload : {},
          outcome, at: actedAt,
        };
      }
      return {
        action,
        section,
        state: context.eligibility.state,
        reason: context.eligibility.reason,
        record: outcome.record,
        ...outcome.response,
      };
    });
    if (answerHistoryInput) await answerHistory().recordRecoveryAttempts(db, answerHistoryInput);
    return answered;
  } catch (error) {
    if (error instanceof HttpsError) throw error;
    if (error?.name === "RecoveryTransitionError") {
      throw new HttpsError("failed-precondition", error.message || error.code, { code: error.code });
    }
    logger.error("Section recovery action failed", { studentId, assignmentId, section, action, message: error?.message });
    throw new HttpsError("internal", "Recovery could not be updated. Your work is still saved; try again.");
  }
}));

/*
 * A TEACHER RESOLVES A HELD PRACTICE-BASED RECOVERY.
 *
 * A Recovery is HELD when MathMaster could not grade enough of it to score it
 * (functions/shared/sectionRecoveryEvidence.mjs): no Recovery score exists,
 * the original stands, and neither Classroom passback nor Grade Transfer
 * treats the grade as settled. Only this student's teacher of record (or a
 * root admin) may release it, in one of three ways
 * (functions/shared/sectionRecoveryResolution.mjs):
 *
 *   finalizeGraded     score it over the questions MathMaster could grade
 *   keepOriginal       record no Recovery score; the original stands
 *   issueReplacement   a NEW question for each one MathMaster could not
 *                      grade, built HERE from the student's own seat — never
 *                      one a browser chose (PR #430) — the old pin and result
 *                      kept exactly as they were
 *
 * None of them counts a question MathMaster could not grade against the
 * student. Each is appended to the record's history and written to
 * gradeOverrideAudits, and signals the Classroom triggers to re-run.
 */
exports.resolveHeldSectionRecovery = onCall(withCallerDistrict("resolveHeldSectionRecovery", async (request) => {
  const teacherUid = await requireTeacher(request);
  const teacherEmail = callerEmail(request);
  const studentId = String(request.data?.studentId || "").trim();
  const assignmentId = String(request.data?.assignmentId || "").trim();
  const section = String(request.data?.section || "").trim().toLowerCase();
  const action = String(request.data?.action || "").trim();
  const note = String(request.data?.note || "").trim().slice(0, 500);
  if (!studentId || !assignmentId || !RECOVERY_SECTION_KEYS.has(section)) {
    throw new HttpsError("invalid-argument", "A student, an assignment and a Warm-Up or DOL section are required.");
  }
  if (!teacherEmail) throw new HttpsError("permission-denied", "A verified teacher email is required.");
  const [service, resolution, recoveryPlan, turnIn] = await Promise.all([
    sectionRecoveryService(),
    import("./shared/sectionRecoveryResolution.mjs"),
    import("./shared/sectionRecoveryPlan.mjs"),
    import("./shared/sectionRecoveryTurnIn.mjs"),
  ]);
  if (!resolution.isHeldRecoveryAction(action)) {
    throw new HttpsError("invalid-argument", "Choose how to resolve this Recovery.");
  }

  const db = getFirestore();
  const gradeRef = db.collection("grades").doc(studentId);
  const assignmentRef = db.collection("assignments").doc(assignmentId);
  const overrideRef = await studentOverrideRef(db, studentId, assignmentId);
  const [scheduleSnapshot, preGrade] = await Promise.all([
    getSharedSetting(db, "classSchedule"),
    gradeRef.get(),
  ]);
  const schedule = scheduleSnapshot.exists ? scheduleSnapshot.data() : null;
  const preGradeData = preGrade.exists ? preGrade.data() || {} : {};
  const classPeriod = await resolveCheckpointClassPeriod(db, authoritativeStudentClassId(preGradeData), preGradeData, new Map());
  const nowIso = new Date().toISOString();
  const stamp = await districtStampFor(request.auth);

  const turnInRowRef = db.collection(CHECKPOINT_COLLECTION).doc(turnIn.recoveryTurnInRowId({ studentId, assignmentId, section }));

  let answerHistoryOverride = null;
  try {
    const resolved = await db.runTransaction(async (transaction) => {
      answerHistoryOverride = null;
      const [gradeSnap, assignmentSnap, overrideSnapshot, turnInRow] = await Promise.all([
        transaction.get(gradeRef),
        transaction.get(assignmentRef),
        overrideRef ? transaction.get(overrideRef) : Promise.resolve(null),
        action === resolution.HELD_RECOVERY_ACTION.ISSUE_REPLACEMENT ? transaction.get(turnInRowRef) : Promise.resolve(null),
      ]);
      if (!gradeSnap.exists || !assignmentSnap.exists) throw new HttpsError("not-found", "The student or assignment was not found.");
      // The records whole (stored beside the grades document; gradeEntryStorage.mjs).
      const gradeData = await hydrateGradeData({ transaction, gradeRef, gradeData: gradeSnap.data() || {}, assignmentIds: [assignmentId] });
      const classId = authoritativeStudentClassId(gradeData);
      const classSnap = classId ? await transaction.get(db.collection("classes").doc(String(classId))) : null;
      const ownsClass = classSnap?.exists
        && String(classSnap.data()?.teacherOfRecord || "").trim().toLowerCase() === teacherEmail;
      if (!authLib.isRootAdminEmail(teacherEmail) && !ownsClass) {
        throw new HttpsError("permission-denied", "Only this student's teacher of record may resolve this Recovery.");
      }
      const assignment = (await classRulesOnLesson()).withClassRules({ id: assignmentSnap.id, ...assignmentSnap.data() }, classId);
      if (!authLib.isRootAdminEmail(teacherEmail) && !studentMatchesAssignmentAudience({ assignment, classId })) {
        throw new HttpsError("permission-denied", "This assignment is not assigned to the student's current class.");
      }
      const stored = gradeData.sectionRecoveryByAssignment?.[assignmentId]?.[section] || null;
      // The one gate (sectionRecoveryResolution.mjs heldRecoveryActionsFor): a
      // held Recovery, or one completed under the old rule with a platform
      // failure scored as 0; and only the resolutions that record allows.
      const allowed = resolution.heldRecoveryActionsFor(stored, section);
      if (!allowed.length) {
        throw new HttpsError("failed-precondition", "This Recovery is not waiting for a teacher.");
      }
      if (!allowed.includes(action)) {
        throw new HttpsError(
          "failed-precondition",
          action === resolution.HELD_RECOVERY_ACTION.ISSUE_REPLACEMENT
            ? "A replacement question is already waiting for this student, or there is nothing left to replace."
            : "That is not available for this Recovery.",
          { code: "recovery-resolution-unavailable" },
        );
      }

      // The same inputs advanceSectionRecovery decides with: the student's own
      // required items (reduced-item-count accommodation), the original after
      // teacher corrections, their seat, their final cutoff.
      const questions = runtimeQuestionsFromAssignment(assignment);
      const studentOmitted = await studentOmittedFor({ assignment, gradeData, assignmentId });
      const sectionIndices = studentRequiredIndices(runtimeIncludedQuestionIndicesForSection(assignment, section), studentOmitted);
      const tracker = gradeData.gradesByAssignment?.[assignmentId] || {};
      const overrides = gradeData.teacherGradeOverridesByAssignment?.[assignmentId] || {};
      const original = assignmentGradeProgress(tracker, sectionIndices, questions, overrides);
      const context = service.buildSectionRecoveryContext({
        assignment,
        section,
        sectionEntries: sectionIndices.map((storageIndex) => ({ storageIndex, question: questions[storageIndex] })),
        questions,
        tracker,
        sectionOriginal: { score: original.total ? original.grade : null, attempted: original.attempted, total: original.total },
        record: stored,
        studentId,
        classId,
        classPeriod,
        schedule,
        supportEvents: null,
        challengeCredit: gradeData.warmupChallengeByAssignment?.[assignmentId] || null,
        studentProfile: gradeData.profile || null,
        privateOverride: privateOverrideFrom(overrideSnapshot),
        overrides,
        sectionModeFor: (role) => serverSectionVariantMode(assignment, role),
        nowValue: Date.now(),
      });
      const actor = { uid: teacherUid, email: teacherEmail, name: request.auth?.token?.name || null };

      let replacements = null;
      if (action === resolution.HELD_RECOVERY_ACTION.ISSUE_REPLACEMENT) {
        if (context.opportunity?.recoveryWindowEnded) {
          throw new HttpsError(
            "failed-precondition",
            "This student's final submission date has passed, so they could not answer a replacement question. Extend their date first, finalize from the graded questions, or keep the original score.",
            { code: "recovery-window-ended" },
          );
        }
        const built = recoveryPlan.buildRecoveryReplacementItems({
          assignmentId,
          section,
          record: context.record,
          itemIds: resolution.heldRecoveryItemIds(context.record),
          questionsByIndex: context.questionsByIndex,
          seatInfo: context.seatInfo,
          seenFingerprints: context.seenFingerprints,
          issuedAt: nowIso,
          issueReasonFor: (itemId) => context.record.results?.[itemId]?.classification || null,
        });
        if (built.error) {
          throw new HttpsError(
            "failed-precondition",
            "MathMaster cannot make a replacement for this question until the question itself is fixed. Fix it in the assignment, finalize from the graded questions, or keep the original score.",
            { code: built.error, itemId: built.itemId || null, classification: built.classification || null },
          );
        }
        replacements = built.items;
      }

      const applied = resolution.applyHeldRecoveryResolution({
        record: context.record,
        section,
        action,
        actor,
        note,
        replacements,
        policy: context.policy,
        originalScore: context.sectionOriginal?.score ?? null,
        originalAttempted: Number(context.sectionOriginal?.attempted) > 0,
        at: Date.now(),
      });
      transaction.update(
        gradeRef,
        new FieldPath("sectionRecoveryByAssignment", assignmentId, section),
        // The student has a question to answer again: what they save is turned in
        // if time ends first (the owner, Q205).
        replacements ? turnIn.enrollRecoveryTurnIn(applied.record) : applied.record,
        new FieldPath("classroomReleaseSignals", assignmentId),
        { requestedAt: nowIso, reason: "manual-retry", source: "teacher-recovery-resolution" },
      );
      if (replacements) {
        enrollRecoveryTurnInRow({ transaction, rowRef: turnInRowRef, storedRow: turnInRow, turnIn, stamp, studentId, assignmentId, section, classId, endsAtMs: context.opportunity.recoveryEndsAtMs, now: Date.now() });
      }
      const auditRef = gradeRef.collection("gradeOverrideAudits").doc();
      transaction.set(auditRef, stamp(auditRef, {
        scope: "sectionRecovery",
        sectionRole: section,
        assignmentId,
        questionIndex: null,
        action,
        note: note || null,
        actor,
        at: nowIso,
        // A correction of a Recovery completed under the old rule, or the
        // resolution of a hold.
        kind: resolution.recoveryNeedsLegacyCorrection(stored, section) ? "legacyCorrection" : "heldResolution",
        holdReason: stored.hold?.reason || null,
        heldItemIds: Array.isArray(stored.hold?.itemIds) ? stored.hold.itemIds.slice(0, 20) : [],
        statusAfter: applied.record.status,
        rawScoreAfter: applied.record.rawScore ?? null,
        recordedScoreAfter: applied.gradeState?.recordedScore ?? null,
        replacements: (replacements || []).map((item) => ({ from: item.replaces, to: item.itemId })),
      }));
      answerHistoryOverride = {
        studentId, assignmentId, recoverySection: section,
        override: { kind: `recovery-resolution:${action}`, credit: applied.gradeState?.recordedScore ?? null, byUid: teacherUid },
      };
      return {
        status: applied.record.status,
        rawScore: applied.record.rawScore ?? null,
        recordedScore: applied.gradeState?.recordedScore ?? null,
        replacements: (replacements || []).map((item) => ({ from: item.replaces, to: item.itemId })),
      };
    });
    // Beside this Recovery's answer history (capture C1), after the commit; it never changes an answer.
    if (answerHistoryOverride) await answerHistory().recordAssignmentOverride(db, answerHistoryOverride);
    return resolved;
  } catch (error) {
    if (error instanceof HttpsError) throw error;
    if (error?.name === "RecoveryTransitionError") {
      throw new HttpsError("failed-precondition", error.message || error.code, { code: error.code });
    }
    logger.error("Held Recovery resolution failed", { studentId, assignmentId, section, action, message: error?.message });
    throw new HttpsError("internal", "The Recovery could not be updated. Nothing was changed; try again.");
  }
}));
const ASSIGNMENT_ZERO_REASONS = Object.freeze({
  cellPhoneUse: "Prohibited cellphone use",
  academicDishonesty: "Unauthorized assistance / cheating",
  accountSwitching: "Account or laptop switching",
});
const INTEGRITY_PARTICIPANT_ROLES = new Set(["individual", "received", "supplied"]);
const SECTION_INTEGRITY_KEY_PREFIX = "__sectionIntegrity_";

/**
 * Teacher-only response inspection. This reads the canonical attempt, the
 * server-backed graded workspace from Universal Persistence, and the
 * rule-protected teacher override projection. Expected answers are returned
 * only when the exact delivered question is authoritative.
 */
exports.inspectStudentResponse = onCall(withCallerDistrict("inspectStudentResponse", async (request) => {
  await requireTeacher(request);
  const teacherEmail = callerEmail(request);
  const studentId = String(request.data?.studentId || "").trim();
  const assignmentId = String(request.data?.assignmentId || "").trim();
  const questionIndex = Number(request.data?.questionIndex);
  if (!studentId || !assignmentId || !Number.isInteger(questionIndex) || questionIndex < 0) {
    throw new HttpsError("invalid-argument", "Student, assignment, and question are required.");
  }

  const db = getFirestore();
  const gradeRef = db.collection("grades").doc(studentId);
  const assignmentRef = db.collection("assignments").doc(assignmentId);
  const [studentSnap, assignmentSnap] = await Promise.all([
    gradeRef.get(),
    assignmentRef.get(),
  ]);
  if (!studentSnap.exists || !assignmentSnap.exists) {
    throw new HttpsError("not-found", "The student or assignment was not found.");
  }

  // The inspected record whole: its parts and pin are stored beside the grades document.
  const student = await hydrateGradeData({ db, gradeRef, gradeData: studentSnap.data() || {}, assignmentIds: [assignmentId] });
  const classSnap = student.classId
    ? await db.collection("classes").doc(String(student.classId)).get()
    : null;
  const ownsClass = classSnap?.exists
    && String(classSnap.data()?.teacherOfRecord || "").trim().toLowerCase() === teacherEmail;
  if (!authLib.isRootAdminEmail(teacherEmail) && !ownsClass) {
    throw new HttpsError(
      "permission-denied",
      "Only this student's teacher of record may inspect responses.",
    );
  }

  const assignment = { id: assignmentSnap.id, ...assignmentSnap.data() };
  if (String(assignment?.assessmentPolicy?.mode || "") === "testCycle") {
    throw new HttpsError(
      "failed-precondition",
      "Secure Test Cycle results use the dedicated assessment correction workflow.",
    );
  }
  if (
    !authLib.isRootAdminEmail(teacherEmail)
    && !studentMatchesAssignmentAudience({ assignment, classId: student.classId || null })
  ) {
    throw new HttpsError(
      "permission-denied",
      "This assignment is not assigned to the student's current class.",
    );
  }

  const questions = runtimeQuestionsFromAssignment(assignment);
  const question = questions[questionIndex];
  if (!question) throw new HttpsError("not-found", "The question was not found.");

  const tracker = student.gradesByAssignment?.[assignmentId] || {};
  const record = tracker[String(questionIndex)] || tracker[questionIndex] || null;
  if (!record || !questionWasAttempted(record)) {
    throw new HttpsError(
      "failed-precondition",
      "There is no submitted attempt to inspect.",
    );
  }
  const override = student.teacherGradeOverridesByAssignment?.[assignmentId]?.[String(questionIndex)]
    ?? student.teacherGradeOverridesByAssignment?.[assignmentId]?.[questionIndex]
    ?? null;
  const section = (Array.isArray(assignment.sections) ? assignment.sections : []).find((candidate) => (
    Array.isArray(candidate?.questions)
    && candidate.questions.some((entry) => entry?.questionId === question.questionId)
  )) || null;

  const inspector = await import("./shared/responseInspector.mjs");
  const { workspaceDraftDocumentId } = await import("./shared/workspaceDraftSchema.mjs");
  const identity = await studentIdentity();
  const inspectionEvidenceRef = gradeRef
    .collection(RESPONSE_INSPECTION_EVIDENCE_COLLECTION)
    .doc(inspector.responseInspectionEvidenceDocumentId({ assignmentId, questionIndex }));
  const [workspaceSnapshot, auditSnapshot, inspectionEvidenceSnapshot] = await Promise.all([
    db.collection(WORKSPACE_DRAFT_COLLECTION)
      .doc(workspaceDraftDocumentId({ studentId, assignmentId }))
      .get(),
    gradeRef.collection("gradeOverrideAudits")
      .where("assignmentId", "==", assignmentId)
      .limit(100)
      .get(),
    inspectionEvidenceRef.get(),
  ]);
  const gradingEvidence = trustedResponseInspectionEvidence(
    inspectionEvidenceSnapshot,
    { assignmentId, questionIndex, record },
  );
  const workspace = inspector.resolveGradedWorkspace({
    document: workspaceSnapshot.exists ? workspaceSnapshot.data() : null,
    questionIndex,
    variantIndex: record?.variantIndex || 0,
    submittedAt: gradingEvidence?.submittedAt || record?.lastAttemptAt || null,
  });
  const auditHistory = auditSnapshot.docs
    .map((snapshot) => snapshot.data() || {})
    .filter((entry) => Number(entry.questionIndex) === questionIndex)
    .sort((left, right) => String(left.at || "").localeCompare(String(right.at || "")))
    .slice(-50);

  return inspector.buildInspectorModel({
    assignment,
    question,
    questionIndex,
    section,
    // The real name or null — never the id. The inspector labels a missing
    // name explicitly and shows the id separately.
    student: {
      id: studentId,
      classId: student.classId || null,
      displayName: identity.studentNameForStorage(studentIdentityRecord(identity, studentId, student)),
    },
    record,
    workspace,
    override,
    gradingEvidence,
    auditHistory,
  });
}));

// Review My Work (student, read-only): the caller's OWN answers beside the
// worked solutions once the assignment is closed for them and feedback is
// released. Every gate and projection is in functions/lib/reviewMyWork.js.
//
// Before the solutions cost the student a Late Pass on this work, they choose
// (reviewMyWork.js latePassChoiceBeforeSolutions): `latePassCheck` is the
// confirm step's own decision (latePassStore.mjs spendLatePass, check: true),
// read the way checkLatePassUse reads it. It writes nothing.
exports.loadMyReviewWork = onCall(withCallerDistrict("loadMyReviewWork", (request) => require("./lib/reviewMyWork").loadMyReviewWorkHandler({
  db: getFirestore(), auth: requireStudent(request), data: request.data, now: Date.now(),
  latePassCheck: reviewMyWorkLatePassCheck,
})));
// "Practice anyway" on closed work a Late Pass could still reopen: the same
// record, written before the no-credit copy shows answers (reviewMyWork.js).
exports.recordClosedPractice = onCall(withCallerDistrict("recordClosedPractice", (request) => require("./lib/reviewMyWork").recordClosedPracticeHandler({
  db: getFirestore(), auth: requireStudent(request), data: request.data, now: Date.now(),
})));
async function reviewMyWorkLatePassCheck({ db, studentId, assignmentId }) {
  const facts = require("./lib/latePassFacts");
  const { store } = await facts.latePassModules();
  return store.spendLatePass(db, {
    studentId,
    assignmentId,
    check: true,
    assess: await facts.createLatePassAssessor({
      studentMatchesAssignmentAudience, secureAssignmentMode, runtimeIncludedQuestionIndicesForSection, runtimeQuestionsFromAssignment,
    }),
    readOpenReview: facts.createOpenReviewReader(db),
  });
}

/*
 * Why a student's deadlines moved (student, read-only): the caller's OWN
 * attendance extensions, for their screens. The grants name the teacher who
 * gave them and stay staff-only under firestore.rules; the student gets only
 * what extensionReasons.mjs keeps (days marked absent, class meetings added,
 * the dates). The id is the token's, never the request's.
 */
exports.loadMyExtensionReasons = onCall(withCallerDistrict("loadMyExtensionReasons", async (request) => {
  const { studentId } = requireStudent(request);
  const privacy = await import("./shared/assignmentPrivacy.mjs");
  const { extensionReasonsByAssignment } = await import("./shared/extensionReasons.mjs");
  const snapshot = await getFirestore().collection("grades").doc(studentId)
    .collection(privacy.ATTENDANCE_EXTENSION_GRANTS_COLLECTION)
    .orderBy("grantedAtMs", "desc").limit(300).get();
  return { reasons: extensionReasonsByAssignment(snapshot.docs.map((entry) => entry.data() || {})) };
}));

/**
 * Student Case Review (teacher, read-only): the records a case review needs
 * that no teacher browser may read under firestore.rules — one event per
 * graded attempt, submission receipts (including answers refused after the
 * assignment closed), Practice Mode question records and teacher grade-change
 * audits — for ONE student and the assignments the teacher selected.
 *
 * Authorization and every projection live in
 * functions/shared/caseReviewEvidence.mjs (tested in
 * tests/platform/caseReviewEvidenceProjection.test.mjs): the root
 * administrator, the student's class teacher of record, or their roster
 * teacher. Nothing is written, and nothing leaves that the case review does not
 * show: no response text, no answer key, no draft contents, no other student.
 * See docs/STUDENT_CASE_REVIEW_DESIGN.md §5.2.
 */
exports.loadStudentCaseEvidence = onCall(withCallerDistrict("loadStudentCaseEvidence", async (request) => {
  await requireTeacher(request);
  const caseEvidence = await import("./shared/caseReviewEvidence.mjs");
  const validation = caseEvidence.validateCaseEvidenceRequest(request.data || {});
  if (!validation.ok) throw new HttpsError("invalid-argument", validation.errors.join(" "));
  const { studentId, assignmentIds } = validation.request;
  const teacherEmail = callerEmail(request);

  const db = getFirestore();
  const gradeRef = db.collection("grades").doc(studentId);
  const studentSnap = await gradeRef.get();
  const student = studentSnap.exists ? studentSnap.data() || {} : null;
  const classSnap = student?.classId
    ? await db.collection(CLASS_COLLECTION).doc(String(student.classId)).get()
    : null;
  const decision = caseEvidence.authorizeCaseEvidenceCaller({
    callerEmail: teacherEmail,
    callerRole: request.auth?.token?.role,
    isRootAdmin: authLib.isRootAdminEmail(teacherEmail),
    student,
    classRecord: classSnap?.exists ? classSnap.data() || {} : null,
  });
  if (!decision.allowed) {
    throw new HttpsError(
      decision.reason === "student-not-found" ? "not-found" : "permission-denied",
      "Only this student's teacher may load case review evidence.",
    );
  }

  const { workspaceDraftDocumentId } = await import("./shared/workspaceDraftSchema.mjs");
  const limits = caseEvidence.CASE_EVIDENCE_LIMITS;
  const chunks = caseEvidence.chunk(assignmentIds);
  const draftRefs = assignmentIds.map((assignmentId) => db
    .collection(WORKSPACE_DRAFT_COLLECTION)
    .doc(workspaceDraftDocumentId({ studentId, assignmentId })));
  // By assignment (single-field indexes only), so My Math Path and Live
  // Challenge events never crowd out the assignments asked about.
  const eventsIn = (name) => Promise.all(chunks.map((ids) => gradeRef.collection(name)
    .where("source.assignmentId", "in", ids)
    .limit(Math.ceil(limits.maxEvents / chunks.length))
    .get()));
  // Quiz and Test answers still waiting for the release (lib/heldResults.js) are the teacher's to see. Read first:
  // one that is released meanwhile is then found in both places, never in neither.
  const { heldResultsWaitOn } = await import("./shared/learningDesignSwitches.mjs");
  const waitingSnapshots = heldResultsWaitOn() ? await eventsIn(heldResults.HELD_EVIDENCE_EVENTS) : [];
  const [countedSnapshots, receiptSnapshots, draftSnapshots, auditSnapshot, misconceptionSnapshots] = await Promise.all([
    eventsIn(heldResults.EVIDENCE_EVENTS),
    Promise.all(chunks.map((ids) => db.collection(SUBMISSION_RECEIPT_COLLECTION)
      .where("studentId", "==", studentId)
      .where("assignmentId", "in", ids)
      .limit(limits.maxReceiptsPerChunk)
      .get())),
    // Only the Practice Mode fields: a draft's saved work is never read here.
    db.getAll(...draftRefs, { fieldMask: ["practice", "practiceUpdatedAt", "updatedAt"] }),
    gradeRef.collection("gradeOverrideAudits").limit(limits.maxAudits).get(),
    // Recovery and Recovery Practice misconception evidence (server-only).
    Promise.all(chunks.map((ids) => gradeRef.collection("misconceptionEvidence")
      .where("source.assignmentId", "in", ids)
      .limit(Math.ceil(limits.maxMisconceptionRecords / chunks.length))
      .get())),
  ]);

  const eventSnapshots = [...waitingSnapshots, ...countedSnapshots];
  const drafts = {};
  draftSnapshots.forEach((snapshot, index) => {
    if (snapshot.exists) drafts[assignmentIds[index]] = snapshot.data() || {};
  });
  const response = caseEvidence.buildCaseEvidenceResponse({
    request: validation.request,
    events: [...new Map(eventSnapshots.flatMap((snapshot) => snapshot.docs.map((entry) => [entry.id, { id: entry.id, data: entry.data() || {} }]))).values()],
    receipts: receiptSnapshots.flatMap((snapshot) => snapshot.docs.map((entry) => entry.data() || {})),
    drafts,
    audits: auditSnapshot.docs.map((entry) => entry.data() || {}),
    misconceptionRecords: misconceptionSnapshots.flatMap((snapshot) => snapshot.docs.map((entry) => ({ id: entry.id, data: entry.data() || {} }))),
    nowMs: Date.now(),
  });
  response.truncated.events = eventSnapshots.some((snapshot) => snapshot.size >= Math.ceil(limits.maxEvents / chunks.length));
  response.truncated.receipts = receiptSnapshots.some((snapshot) => snapshot.size >= limits.maxReceiptsPerChunk);
  // Per chunk, like the two above: each chunk is read with its share of the cap,
  // so a busy chunk can be cut off while the total is under it (TT05).
  response.truncated.misconceptionEvidence = response.truncated.misconceptionEvidence
    || caseEvidence.anyChunkAtItsShare({
      sizes: misconceptionSnapshots.map((snapshot) => snapshot.size),
      cap: limits.maxMisconceptionRecords,
      chunks: chunks.length,
    });
  return response;
}));

/**
 * Teacher grade correction. The active override lives in the rule-protected
 * top-level teacherGradeOverridesByAssignment map, never in the client-writable
 * question record. The original automatic attempt stays untouched.
 */
exports.overrideStudentResponseGrade = onCall(withCallerDistrict("overrideStudentResponseGrade", async (request) => {
  const teacherUid = await requireTeacher(request);
  const teacherEmail = callerEmail(request);
  const studentId = String(request.data?.studentId || "").trim();
  const assignmentId = String(request.data?.assignmentId || "").trim();
  const questionIndex = Number(request.data?.questionIndex);
  const action = String(request.data?.action || "");
  const reason = String(request.data?.reason || "");

  if (!studentId || !assignmentId || !Number.isInteger(questionIndex) || questionIndex < 0) {
    throw new HttpsError("invalid-argument", "Student, assignment, and question are required.");
  }

  const db = getFirestore();
  const gradeRef = db.collection("grades").doc(studentId);
  const assignmentRef = db.collection("assignments").doc(assignmentId);
  const inspector = await import("./shared/responseInspector.mjs");
  const projections = await import("./shared/assignmentProjections.mjs");
  const calendar = await import("./shared/instructionalCalendar.mjs");
  const deadline = await import("./shared/sectionDeadline.mjs");
  const nowIso = new Date().toISOString();

  const inspectionEvidenceRef = gradeRef
    .collection(RESPONSE_INSPECTION_EVIDENCE_COLLECTION)
    .doc(inspector.responseInspectionEvidenceDocumentId({ assignmentId, questionIndex }));
  const stamp = await districtStampFor(request.auth);

  let answerHistoryOverride = null;
  const result = await db.runTransaction(async (transaction) => {
    answerHistoryOverride = null;
    const [gradeSnap, assignmentSnap, inspectionEvidenceSnapshot] = await Promise.all([
      transaction.get(gradeRef),
      transaction.get(assignmentRef),
      transaction.get(inspectionEvidenceRef),
    ]);
    if (!gradeSnap.exists || !assignmentSnap.exists) {
      throw new HttpsError("not-found", "The student or assignment was not found.");
    }

    // The record whole (its parts and pin are stored beside the grades document).
    const gradeData = await hydrateGradeData({ transaction, gradeRef, gradeData: gradeSnap.data() || {}, assignmentIds: [assignmentId] });
    const classSnap = gradeData.classId
      ? await transaction.get(db.collection("classes").doc(String(gradeData.classId)))
      : null;
    const ownsClass = classSnap?.exists
      && String(classSnap.data()?.teacherOfRecord || "").trim().toLowerCase() === teacherEmail;
    if (!authLib.isRootAdminEmail(teacherEmail) && !ownsClass) {
      throw new HttpsError(
        "permission-denied",
        "Only this student's teacher of record may change this grade.",
      );
    }

    const assignment = { id: assignmentSnap.id, ...assignmentSnap.data() };
    if (String(assignment?.assessmentPolicy?.mode || "") === "testCycle") {
      throw new HttpsError(
        "failed-precondition",
        "Secure Test Cycle results use the dedicated assessment correction workflow.",
      );
    }
    if (
      !authLib.isRootAdminEmail(teacherEmail)
      && !studentMatchesAssignmentAudience({ assignment, classId: gradeData.classId || null })
    ) {
      throw new HttpsError(
        "permission-denied",
        "This assignment is not assigned to the student's current class.",
      );
    }

    const questions = runtimeQuestionsFromAssignment(assignment);
    const question = questions[questionIndex];
    if (!question) throw new HttpsError("not-found", "The question was not found.");

    const tracker = { ...(gradeData.gradesByAssignment?.[assignmentId] || {}) };
    const record = tracker[String(questionIndex)] || tracker[questionIndex];
    if (!record || !questionWasAttempted(record)) {
      throw new HttpsError(
        "failed-precondition",
        "There is no submitted attempt to correct.",
      );
    }
    const gradingEvidence = trustedResponseInspectionEvidence(
      inspectionEvidenceSnapshot,
      { assignmentId, questionIndex, record },
    );

    const assignmentOverrides = {
      ...(gradeData.teacherGradeOverridesByAssignment?.[assignmentId] || {}),
    };
    const previousOverride = assignmentOverrides[String(questionIndex)]
      ?? assignmentOverrides[questionIndex]
      ?? null;
    const actor = {
      uid: teacherUid,
      email: teacherEmail,
      name: request.auth?.token?.name || null,
    };

    let correction;
    try {
      if (action === "restoreAutomatic") {
        correction = inspector.restoreAutomaticScore({
          record,
          previousOverride,
          actor,
          reason,
          note: request.data?.note,
          at: nowIso,
        });
      } else {
        let score = request.data?.score;
        if (action === "grantFullCredit") score = 100;
        if (action === "applyReplay") {
          const replay = inspector.replayStoredResponse({
            question,
            record,
            gradingEvidence,
            // A Question Family attempt is replayed against the instance its
            // validated delivery pin rebuilds, never the template.
            assignment,
            questionIndex,
            studentId,
            classId: gradeData.classId || null,
          });
          if (!replay.available) throw new Error(replay.reason);
          // It raises the score the student stands on, or changes nothing
          // (the owner, 2026-11-19; responseInspector.mjs correctedGradeFromReplay).
          const corrected = inspector.correctedGradeFromReplay({
            replayScore: replay.currentScore,
            standingScore: inspector.effectiveQuestionScore(record, previousOverride),
            // A section's academic-integrity zero is never lifted by a replay.
            sectionZero: inspector.sectionZeroHolds(previousOverride),
          });
          if (!corrected.apply) throw new Error(corrected.reason);
          score = corrected.score;
        }
        correction = inspector.buildGradeOverride({
          record,
          previousOverride,
          score,
          fieldId: action === "grantPartCredit"
            ? String(request.data?.fieldId || "")
            : null,
          reason,
          note: request.data?.note,
          actor,
          at: nowIso,
          source: action || "teacher-override",
        });
      }
    } catch (error) {
      throw new HttpsError("invalid-argument", error.message);
    }

    if (correction.override) {
      assignmentOverrides[String(questionIndex)] = correction.override;
    } else {
      delete assignmentOverrides[String(questionIndex)];
      delete assignmentOverrides[questionIndex];
    }

    const updates = [
      new FieldPath(
        "teacherGradeOverridesByAssignment",
        assignmentId,
        String(questionIndex),
      ),
      correction.override || FieldValue.delete(),
      new FieldPath("classroomReleaseSignals", assignmentId),
      {
        requestedAt: nowIso,
        reason: "manual-retry",
        source: "teacher-grade-override",
      },
    ];

    // The corrected classwork rule and DOL score count the student's own
    // required items (see studentOmittedFor). The corrected question was
    // answered, and answered work is always required.
    const studentOmitted = await studentOmittedFor({ assignment, gradeData, assignmentId });
    const classworkIndices = studentRequiredIndices(runtimeIncludedQuestionIndicesForSection(assignment, "classwork"), studentOmitted);
    if (classworkIndices.includes(questionIndex)) {
      const completion = projections.evaluateClassworkCompletionRule({
        classworkIndices,
        assignmentTracker: tracker,
        totalTimeSeconds: Number(
          gradeData.assignmentActivity?.[assignmentId]?.totalTimeSeconds,
        ) || 0,
        completionRule: assignment.completionRule || {},
      });
      const classworkGrade = projections.classworkGradeProjection({
        completion,
        existingGrade: gradeData.classworkGradesByAssignment?.[assignmentId] || null,
        recordedAt: nowIso,
      });
      if (classworkGrade) {
        updates.push(
          new FieldPath("classworkGradesByAssignment", assignmentId),
          classworkGrade,
        );
      }
    }

    const dolIndices = studentRequiredIndices(runtimeIncludedQuestionIndicesForSection(assignment, "dol"), studentOmitted);
    if (dolIndices.includes(questionIndex)) {
      const totals = weightedQuestionTotals({
        tracker,
        questions,
        indices: dolIndices,
        creditForRecord: (candidate, index) => getQuestionCredit(
          candidate,
          assignmentOverrides?.[String(index)] ?? assignmentOverrides?.[index] ?? null,
        ),
      });
      const existingDol = gradeData.dolGradesByAssignment?.[assignmentId] || {};
      const occurrence = Date.parse(String(
        record.academicOccurredAt || record.lastAttemptAt || "",
      ));
      const occurrenceDateKey = Number.isFinite(occurrence)
        ? calendar.zonedDateKey(occurrence, deadline.SCHOOL_TIME_ZONE)
        : null;
      const dateKey = (
        occurrenceDateKey && existingDol[occurrenceDateKey]
          ? occurrenceDateKey
          : null
      ) || Object.keys(existingDol).sort().at(-1)
        || calendar.zonedDateKey(Date.now(), deadline.SCHOOL_TIME_ZONE);
      const corrected = inspector.correctedDolProjection({
        existingByDate: existingDol,
        dateKey,
        score: totals.score ?? 0,
        questionIndices: dolIndices,
        correctedAt: nowIso,
      });
      updates.push(
        new FieldPath("dolGradesByAssignment", assignmentId, dateKey),
        corrected,
      );
    }

    transaction.update(gradeRef, ...updates);

    const auditRef = gradeRef.collection("gradeOverrideAudits").doc();
    transaction.set(auditRef, stamp(auditRef, {
      ...correction.audit,
      assignmentId,
      questionIndex,
      questionId: question.questionId || question.id || null,
      automaticStatus: record.status || null,
      automaticScore: inspector.automaticQuestionScore(record),
      overrideActiveAfter: Boolean(correction.override),
    }));

    answerHistoryOverride = {
      studentId, assignmentId, questionIndex, variantIndex: Number(record.variantIndex ?? 0),
      override: { kind: `response-grade:${action}`, credit: inspector.effectiveQuestionScore(record, correction.override), byUid: teacherUid },
    };
    return {
      authoritativeScore: inspector.effectiveQuestionScore(record, correction.override),
      automaticScore: inspector.automaticQuestionScore(record),
      override: correction.override,
    };
  });

  // Beside the question's answer history (capture C1), after the commit; an override never changes an answer.
  if (answerHistoryOverride) await answerHistory().recordAssignmentOverride(db, answerHistoryOverride);
  return result;
}));

/**
 * Teacher assignment-level grade action. This deliberately reuses the same
 * rule-protected teacherGradeOverridesByAssignment map as question corrections.
 * Browsers cannot forge this value; only this Admin SDK callable writes it.
 */
exports.overrideStudentAssignmentGrade = onCall(withCallerDistrict("overrideStudentAssignmentGrade", async (request) => {
  const teacherUid = await requireTeacher(request);
  const teacherEmail = callerEmail(request);
  const studentId = String(request.data?.studentId || "").trim();
  const assignmentId = String(request.data?.assignmentId || "").trim();
  const action = String(request.data?.action || "").trim();
  const reasonCode = String(request.data?.reasonCode || "").trim();
  const note = String(request.data?.note || "").trim().slice(0, 500);
  const consequence = request.data?.academicIntegrityConsequence || null;
  const scope = String(consequence?.scope || "assignment").trim();
  const sectionRole = String(consequence?.sectionRole || "").trim().toLowerCase();
  const participantRole = String(consequence?.participantRole || "").trim();
  const teacherConfirmed = consequence?.teacherConfirmed === true;
  const supportedActions = ["issueZero", "restoreAutomatic", "restoreSectionZero"];

  if (!studentId || !assignmentId || !supportedActions.includes(action)) {
    throw new HttpsError("invalid-argument", "Student, assignment, and a supported grade action are required.");
  }
  // Automated INTEGRITY_REVIEW/SYSTEM_SIGNAL evidence may prompt review, but
  // can never become a grade consequence without a deliberate teacher action.
  if (consequence?.isSystemSignal === true || consequence?.triggerType === "SYSTEM_SIGNAL") {
    throw new HttpsError("failed-precondition", "System signals cannot issue academic-integrity consequences.");
  }
  if (!consequence || !teacherConfirmed) {
    throw new HttpsError("failed-precondition", "The teacher must explicitly confirm the incident.");
  }
  if (!["assignment", "section"].includes(scope) || !ASSIGNMENT_ZERO_REASONS[reasonCode]
      || consequence.incidentReason !== reasonCode || !INTEGRITY_PARTICIPANT_ROLES.has(participantRole)) {
    throw new HttpsError("invalid-argument", "Choose a supported scope, reason, and participant role.");
  }
  const actionMatchesScope = scope === "section"
    ? ["issueZero", "restoreSectionZero"].includes(action)
    : ["issueZero", "restoreAutomatic"].includes(action);
  if (!actionMatchesScope) {
    throw new HttpsError("invalid-argument", "The action does not match the integrity consequence scope.");
  }

  const db = getFirestore();
  const gradeRef = db.collection("grades").doc(studentId);
  const assignmentRef = db.collection("assignments").doc(assignmentId);
  const nowIso = new Date().toISOString();
  const identity = await studentIdentity();
  const integrityPrivacy = await import("./shared/integrityOverridePrivacy.mjs");
  const { currentTeacherList } = await import("./shared/authorizationContext.mjs");
  const stamp = await districtStampFor(request.auth);

  let answerHistoryOverride = null;
  const result = await db.runTransaction(async (transaction) => {
    answerHistoryOverride = null;
    const [gradeSnap, assignmentSnap] = await Promise.all([transaction.get(gradeRef), transaction.get(assignmentRef)]);
    if (!gradeSnap.exists || !assignmentSnap.exists) throw new HttpsError("not-found", "The student or assignment was not found.");
    const gradeData = gradeSnap.data() || {};
    const classSnap = gradeData.classId ? await transaction.get(db.collection("classes").doc(String(gradeData.classId))) : null;
    const ownsClass = classSnap?.exists && String(classSnap.data()?.teacherOfRecord || "").trim().toLowerCase() === teacherEmail;
    if (!authLib.isRootAdminEmail(teacherEmail) && !ownsClass) {
      throw new HttpsError("permission-denied", "Only this student's teacher of record may change this assignment grade.");
    }
    const currentTeachers = currentTeacherList({ student: gradeData, classRecord: classSnap?.exists ? { ...classSnap.data(), classId: classSnap.id } : null });
    const assignment = { id: assignmentSnap.id, ...assignmentSnap.data() };
    if (!authLib.isRootAdminEmail(teacherEmail) && !studentMatchesAssignmentAudience({ assignment, classId: gradeData.classId || null })) {
      throw new HttpsError("permission-denied", "This assignment is not assigned to the student's current class.");
    }

    const assignmentOverrides = { ...(gradeData.teacherGradeOverridesByAssignment?.[assignmentId] || {}) };
    const previousOverride = activeAssignmentGradeOverride(assignmentOverrides);
    const actor = { uid: teacherUid, email: teacherEmail, name: request.auth?.token?.name || null };
    const incidentRef = db.collection("studentSupportEvents").doc();
    const parentFollowUpRef = db.collection("studentSupportEvents").doc();
    let nextOverride = null;
    // The grade doc is the student's own to read, so it gets the consequence
    // and its fixed reason only. The teacher's note, who acted and the
    // participant role go on the incident (teacher-only) and the audit —
    // functions/shared/integrityOverridePrivacy.mjs.
    const { studentOverride, incidentDetails } = integrityPrivacy.splitIntegrityConsequence({
      scope, reasonCode, reasonLabel: ASSIGNMENT_ZERO_REASONS[reasonCode], sectionRole: scope === "section" ? sectionRole : null,
      participantRole, note, actor, incidentId: incidentRef.id, at: nowIso,
    });

    if (scope === "section") {
      const included = runtimeIncludedQuestionIndicesForSection(assignment, sectionRole);
      if (!included.length) throw new HttpsError("invalid-argument", "Choose a section that contains graded questions.");
      const stateKey = `${SECTION_INTEGRITY_KEY_PREFIX}${sectionRole}`;
      if (action === "issueZero") {
        if (assignmentOverrides[stateKey]?.active === true) throw new HttpsError("already-exists", "This section already has an integrity consequence.");
        const previousOverridesByQuestion = Object.fromEntries(included.map((index) => [String(index), assignmentOverrides[String(index)] || null]));
        assignmentOverrides[stateKey] = { active: true, incidentId: incidentRef.id, sectionRole, previousOverridesByQuestion };
        included.forEach((index) => { assignmentOverrides[String(index)] = { ...studentOverride }; });
      } else {
        const saved = assignmentOverrides[stateKey];
        if (saved?.active !== true) throw new HttpsError("failed-precondition", "No section integrity consequence is active.");
        Object.entries(saved.previousOverridesByQuestion || {}).forEach(([index, prior]) => {
          if (prior) assignmentOverrides[index] = prior;
          else delete assignmentOverrides[index];
        });
        delete assignmentOverrides[stateKey];
      }
    } else {
      nextOverride = action === "issueZero" ? studentOverride : null;
      if (nextOverride) assignmentOverrides[ASSIGNMENT_GRADE_OVERRIDE_KEY] = nextOverride;
      else delete assignmentOverrides[ASSIGNMENT_GRADE_OVERRIDE_KEY];
    }

    transaction.update(gradeRef,
      new FieldPath("teacherGradeOverridesByAssignment", assignmentId), assignmentOverrides,
      new FieldPath("classroomReleaseSignals", assignmentId), { requestedAt: nowIso, reason: "manual-retry", source: "teacher-assignment-grade-override" });
    const auditRef = gradeRef.collection("gradeOverrideAudits").doc();
    transaction.set(auditRef, stamp(auditRef, { scope, sectionRole: scope === "section" ? sectionRole : null, assignmentId, questionIndex: null,
      action, reasonCode, reason: action === "issueZero" ? ASSIGNMENT_ZERO_REASONS[reasonCode] : "Restore integrity consequence",
      participantRole, teacherConfirmed: true, note: note || null, actor, at: nowIso, previousOverride: previousOverride || null,
      newOverride: nextOverride, overrideActiveAfter: action === "issueZero" }));

    if (action === "issueZero") {
      // studentName is the real name or null — never the id. Teacher screens
      // resolve a null name by studentId against the roster at display time.
      const commonEvent = { schemaVersion: 1, studentId,
        studentName: identity.studentNameForStorage(studentIdentityRecord(identity, studentId, gradeData)),
        classId: gradeData.classId || null, assignmentId, assignmentTitle: assignment.title || null,
        originClassId: gradeData.classId || null, originTeacherEmail: teacherEmail,
        // An administrator may give the zero: who reads it is the student's teacher.
        createdByEmail: teacherEmail, authorizedTeacherEmails: currentTeachers, createdAt: nowIso, createdAtServer: FieldValue.serverTimestamp(),
        source: "teacher", confidence: "confirmed", relatedEventId: incidentRef.id };
      transaction.set(incidentRef, stamp(incidentRef, { ...commonEvent, kind: "academicIntegrityIncident", stage: "teacherConfirmed",
        signalKey: `academicIntegrityIncident:${incidentRef.id}`, summary: ASSIGNMENT_ZERO_REASONS[reasonCode], note: incidentDetails.note,
        actor: incidentDetails.actor,
        evidence: { scope, sectionRole: scope === "section" ? sectionRole : null, incidentReason: reasonCode, participantRole: incidentDetails.participantRole } }));
      transaction.set(parentFollowUpRef, stamp(parentFollowUpRef, { ...commonEvent, kind: "parentFollowUp", stage: "teacherConfirmed",
        signalKey: `parentFollowUp:${parentFollowUpRef.id}`, summary: "Parent follow-up for confirmed academic-integrity incident", note: "",
        evidence: { incidentId: incidentRef.id, scope, sectionRole: scope === "section" ? sectionRole : null } }));
    }
    answerHistoryOverride = {
      studentId, assignmentId,
      override: { kind: `assignment-grade:${action}`, credit: nextOverride && Number.isFinite(Number(nextOverride.score)) ? Number(nextOverride.score) : null, byUid: teacherUid },
    };
    return { override: nextOverride, incidentId: action === "issueZero" ? incidentRef.id : null };
  });
  // Beside this assignment's answer history (capture C1), after the commit; it never changes an answer.
  if (answerHistoryOverride) await answerHistory().recordAssignmentOverride(db, answerHistoryOverride);
  return result;
}));

/*
 * THE ONLY WAY A PER-STUDENT ATTENDANCE EXTENSION IS WRITTEN.
 *
 * `firestore.rules` blocks any client write that touches
 * `assignments/{id}.studentOverrides` (see that rule's own comment) exactly
 * so this callable — running with Admin SDK credentials, not the caller's —
 * is the one path that can grant one. The teacher's browser still computes
 * WHICH extension is earned (src/platform/attendance/
 * extensionReconciliation.js already re-derives that from attendance history
 * every time, so nothing here needs to trust a client-supplied "how many
 * meetings" number) and sends the resulting proposed cutoff and its display
 * metadata; this callable independently re-verifies, inside one transaction:
 *
 *   WHO   — the caller is this class's teacher of record (or root admin),
 *           this student currently belongs to that class, and this
 *           assignment is actually assigned to it
 *           (attendanceExtensionAuthorization.mjs, mirroring
 *           classPoints.mjs's authorizeClassPointsActor).
 *   WHAT  — the proposed final cutoff is never earlier than whatever is
 *           already authoritative for this student
 *           (validateProposedFinalCutoff, independent of whatever the
 *           client believes it already checked).
 *
 * The write itself is a narrow, dotted-path `transaction.update`, never a
 * whole-document read-modify-write of `studentOverrides` — see
 * `storeLessonNotesPdf` above for the same pattern against a different
 * nested assignment field.
 */
exports.applyStudentAttendanceExtension = onCall(withCallerDistrict("applyStudentAttendanceExtension", async (request) => {
  await requireTeacher(request);
  const teacherEmail = callerEmail(request);
  if (!teacherEmail) throw new HttpsError("permission-denied", "A verified teacher email is required.");
  const isRootAdmin = authLib.isRootAdminEmail(teacherEmail);

  const data = request.data || {};
  const classId = String(data.classId || "").trim();
  const studentId = String(data.studentId || "").trim();
  const assignmentId = String(data.assignmentId || "").trim();
  const proposedLateDueAtMs = Number(data.proposedLateDueAtMs);
  const extension = data.extension && typeof data.extension === "object" && !Array.isArray(data.extension)
    ? data.extension
    : {};
  // ONLY set by the Attendance History "Apply Shorter Extension" review
  // action — see the never-shorten re-check below, which independently
  // verifies a matching teacher-authored review resolution actually exists
  // rather than trusting this flag on its own.
  const allowShorten = data.allowShorten === true;
  const existingDateKey = String(data.existingDateKey || "").trim();
  const proposedDateKey = String(data.proposedDateKey || "").trim();
  if (!classId || !studentId || !assignmentId) {
    throw new HttpsError("invalid-argument", "classId, studentId and assignmentId are required.");
  }

  const db = getFirestore();
  const gradeRef = db.collection("grades").doc(studentId);
  const classRef = db.collection(CLASS_COLLECTION).doc(classId);
  const assignmentRef = db.collection("assignments").doc(assignmentId);

  /*
   * THE ONE ESCAPE HATCH FROM "NEVER SHORTEN", AND WHY IT IS STILL SAFE.
   *
   * A correction can genuinely mean a student is no longer owed as much
   * relief as they were first granted. `extensionReconciliation.js` refuses
   * to write that automatically — it surfaces an open
   * `attendanceCorrectionReview` instead (see
   * `openAttendanceCorrectionReviewsForStudent`) — so the ONLY way a
   * shortened cutoff reaches this callable is a teacher explicitly choosing
   * "Apply Shorter Extension" in Attendance History, which records a
   * `studentSupportEvents` doc (`kind: attendanceCorrectionReview, evidence.
   * resolution: 'shortened'`) BEFORE calling here. That doc's own create
   * rule already requires the writer to be this student's authorized
   * teacher — so finding one with the exact existing/proposed cutoff pair
   * is proof a real teacher action already happened, independent of
   * whatever this request claims about itself.
   */
  if (allowShorten) {
    if (!existingDateKey || !proposedDateKey) {
      throw new HttpsError("invalid-argument", "A shortened extension requires the existing and proposed cutoff dates.");
    }
    const reviewKey = `${studentId}|${assignmentId}|${existingDateKey}`;
    const reviewSnap = await db.collection("studentSupportEvents")
      .where("kind", "==", "attendanceCorrectionReview")
      .where("evidence.reviewKey", "==", reviewKey)
      .where("evidence.resolution", "==", "shortened")
      .where("evidence.proposedDateKey", "==", proposedDateKey)
      .limit(20)
      .get();
    const matchingReview = reviewSnap.docs.find((entry) => {
      const review = entry.data() || {};
      return String(review.studentId || "") === studentId
        && String(review.classId || "") === classId
        && String(review.createdByEmail || "").trim().toLowerCase() === teacherEmail;
    });
    if (!matchingReview) {
      throw new HttpsError(
        "failed-precondition",
        "A recorded teacher review choosing to shorten this exact extension is required first.",
      );
    }
  }

  const privacy = await import("./shared/assignmentPrivacy.mjs");
  const { repeatsExtensionGrant } = await import("./shared/extensionReasons.mjs");
  const overrides = await studentOverrides();
  const { zonedDateKey } = await import("./shared/instructionalCalendar.mjs");
  const { SCHOOL_TIME_ZONE } = await import("./shared/sectionDeadline.mjs");
  const overrideRef = await studentOverrideRef(db, studentId, assignmentId);
  const stamp = await districtStampFor(request.auth);

  return db.runTransaction(async (transaction) => {
    const [gradeSnap, classSnap, assignmentSnap, overrideSnap, storageMode] = await Promise.all([
      transaction.get(gradeRef),
      transaction.get(classRef),
      transaction.get(assignmentRef),
      transaction.get(overrideRef),
      overrideStorageMode(db, transaction),
    ]);
    const studentRecord = gradeSnap.exists ? gradeSnap.data() : null;
    const classRecord = classSnap.exists ? { classId: classSnap.id, ...classSnap.data() } : null;
    const assignment = assignmentSnap.exists ? { id: assignmentSnap.id, ...assignmentSnap.data() } : null;
    const existingPrivate = privateOverrideFrom(overrideSnap);

    const { authorizeAttendanceExtensionActor, validateProposedFinalCutoff } =
      await import("./shared/attendanceExtensionAuthorization.mjs");
    const authorization = authorizeAttendanceExtensionActor({
      isRootAdmin, teacherEmail, classRecord, studentRecord, assignment, requestedClassId: classId,
    });
    if (!authorization.authorized) throw new HttpsError(authorization.reason, authorization.message);

    // Read fresh, inside this transaction — never trust a snapshot the
    // caller's browser might have held onto while another change landed.
    const { assignmentFinalCloseAt } = await import("./shared/sectionDeadline.mjs");
    // What is on file for this student is their private record merged with any
    // copy still on the shared document — the same answer every deadline
    // reader gives — so "never shorten" compares against the real cutoff.
    const currentEffectiveCutoffMs = assignmentFinalCloseAt(assignment, null, studentId, null, { privateOverride: existingPrivate });
    const validity = validateProposedFinalCutoff({ proposedLateDueAtMs, currentEffectiveCutoffMs });
    // `allowShorten` bypasses only the expected monotonicity precondition.
    // It can never turn NaN, infinity, or another malformed cutoff into a
    // valid Date (which would otherwise throw after authorization).
    const reviewedShortening = allowShorten && validity.reason === "failed-precondition";
    if (!validity.valid && !reviewedShortening) throw new HttpsError(validity.reason, validity.message);

    const lateDueAtIso = new Date(proposedLateDueAtMs).toISOString();
    const grantedAtMs = Date.now();
    /*
     * THE STUDENT'S RECORD GETS THE DEADLINE; THE STAFF HISTORY GETS THE WHY.
     *
     * The cutoff and the stub attendance reconciliation compares (the
     * cutoff's date key and grant time) go into the student's private
     * override — studentAssignmentOverrides.mjs — readable by them, their
     * teacher and the root administrator only. While previous-release clients
     * may still read the shared assignment (the storage switch is off), the
     * same two values are mirrored onto it exactly as before; once it is
     * retired, this student's shared copy is deleted instead. The absences,
     * meeting counts and granting teacher stay in the immutable private grant
     * record under the student (shared/assignmentPrivacy.mjs), one per grant.
     *
     * The stub's date key must never be empty — reconciliation treats a
     * missing one as "nothing granted yet" and would grant again — so a
     * browser that sent none gets the school-calendar date of the cutoff.
     */
    const details = privacy.sanitizeExtensionDetails(extension);
    const dateKey = details.dateKey || zonedDateKey(proposedLateDueAtMs, SCHOOL_TIME_ZONE);
    const grantsRef = gradeRef.collection(privacy.ATTENDANCE_EXTENSION_GRANTS_COLLECTION);
    const grant = privacy.buildExtensionGrantRecord({
      studentId,
      classId,
      assignmentId,
      details: { ...details, dateKey },
      lateDueAt: lateDueAtIso,
      previousCutoffMs: currentEffectiveCutoffMs,
      grantedByEmail: teacherEmail,
      teacherOfRecordEmail: classRecord?.teacherOfRecord || studentRecord?.assignedTeacherEmail || null,
      grantedAtMs,
      shortenedAfterReview: reviewedShortening,
    });
    /*
     * ASKED FOR AGAIN: what stands already says exactly this, so there is
     * nothing to save. A browser works an extension out from its own copy of
     * the assignment, which may not show the last one yet (two attendance
     * records saved together), or any private one at all. Only when the
     * newest grant, the private record and the cutoff itself all agree.
     */
    if (currentEffectiveCutoffMs === proposedLateDueAtMs && existingPrivate?.extension?.dateKey === dateKey) {
      const stored = await transaction.get(grantsRef.where("assignmentId", "==", assignmentId));
      const newest = stored.docs.map((entry) => entry.data())
        .reduce((held, entry) => (held && Number(held.grantedAtMs) >= Number(entry.grantedAtMs) ? held : entry), null);
      if (repeatsExtensionGrant(newest, grant)) return { assignmentId, studentId, lateDueAt: lateDueAtIso, unchanged: true };
    }
    const plan = overrides.planStudentOverrideChange({
      assignmentId,
      assignment,
      studentId,
      existingPrivate,
      change: {
        kind: overrides.OVERRIDE_CHANGE.ATTENDANCE_EXTENSION,
        lateDueAt: lateDueAtIso,
        dateKey,
        grantedAtMs,
        reason: reviewedShortening ? "attendance-correction-shortened" : "attendance-extension",
      },
      authorization: overrides.overrideAuthorizationContext({ existing: existingPrivate, studentId, classRecord, student: studentRecord }),
      actor: { email: teacherEmail, uid: request.auth?.uid || null, role: isRootAdmin ? "rootAdmin" : "teacher" },
      nowMs: grantedAtMs,
      storageMode,
    });
    transaction.set(overrideRef, stamp(overrideRef, { ...plan.record, updatedAt: FieldValue.serverTimestamp() }, { stored: overrideSnap }));
    transaction.set(await studentOverrideEventRef(db, studentId, plan.eventId), stamp(await studentOverrideEventRef(db, studentId, plan.eventId), { ...plan.event, at: FieldValue.serverTimestamp() }));
    applySharedCopyWrites(transaction, assignmentRef, plan.sharedWrites);
    const grantRef = grantsRef.doc();
    transaction.set(grantRef, stamp(grantRef, { ...grant, grantedAt: FieldValue.serverTimestamp() }));
    const { returnLatePoints } = await import("./shared/studentAssignmentOverrideStore.mjs");
    returnLatePoints({ transaction, gradeRef, gradeData: studentRecord, assignment, untilMsOf: () => proposedLateDueAtMs });

    return { assignmentId, studentId, lateDueAt: lateDueAtIso };
  });
}));

function trustedResponseInspectionEvidence(snapshot, {
  assignmentId,
  questionIndex,
  record,
} = {}) {
  if (!snapshot?.exists || !record || typeof record !== "object") return null;
  const data = snapshot.data() || {};
  if (String(data.assignmentId || "") !== String(assignmentId || "")) return null;
  if (Number(data.questionIndex) !== Number(questionIndex)) return null;

  const submissionId = String(record.lastSubmissionId || "");
  if (!submissionId || String(data.submissionId || "") !== submissionId) return null;
  if (Number(data.variantIndex ?? 0) !== Number(record.variantIndex ?? 0)) return null;
  if (
    Number(data.totalAttempts ?? 0)
    !== Number(record.totalAttempts ?? record.attemptCount ?? 0)
  ) return null;

  return data.evidence && typeof data.evidence === "object" ? data.evidence : null;
}

/**
 * A. WHAT THIS CHROMEBOOK IS STILL HOLDING.
 *
 * An IndexedDB queue is the one part of the incident no server query can see,
 * so the device says so itself after it reconnects. Counts and reasons only —
 * no responses, no records, nothing that could become a grade. The report is
 * keyed by device so one student's two Chromebooks are two rows.
 */
// The largest count one device report may store, per field.
const DEVICE_QUEUE_COUNT_MAX = 10_000;
// How many of a student's rows a new device's report reads to find the oldest.
const DEVICE_REPORT_EVICTION_SCAN = 200;

exports.reportStudentDeviceQueue = onCall(withCallerDistrict("reportStudentDeviceQueue", async (request) => {
  const { studentId } = requireStudent(request);
  const deviceId = String(request.data?.deviceId || "").replace(/[^A-Za-z0-9_-]/g, "").slice(0, 64);
  if (!deviceId) throw new HttpsError("invalid-argument", "A device id is required.");
  const summary = request.data?.summary && typeof request.data.summary === "object" ? request.data.summary : {};
  // Every count is a whole number in [0, DEVICE_QUEUE_COUNT_MAX]: far above
  // what one device's queue holds, and small enough to sum safely.
  const number = (value) => Math.max(0, Math.min(DEVICE_QUEUE_COUNT_MAX, Math.floor(Number(value) || 0)));
  const countMap = (value) => Object.fromEntries(
    Object.entries(value && typeof value === "object" ? value : {})
      .slice(0, 40)
      .map(([key, count]) => [String(key).slice(0, 80), number(count)]),
  );
  /*
   * Firestore map keys cannot contain `/`, `.`, `[`, `]`, `*` or backtick, and
   * an assignment id can. Encoding the key keeps the breakdown storable without
   * losing which assignment it belongs to; the reader decodes with the same
   * function, so a document id that survives a round trip is the only contract.
   */
  const assignmentCountMap = (value) => Object.fromEntries(
    Object.entries(value && typeof value === "object" ? value : {})
      .slice(0, 40)
      .map(([key, count]) => [encodeURIComponent(String(key)).slice(0, 300), number(count)]),
  );
  const assignmentNestedCountMap = (value) => Object.fromEntries(
    Object.entries(value && typeof value === "object" ? value : {})
      .slice(0, 40)
      .map(([key, counts]) => [encodeURIComponent(String(key)).slice(0, 300), countMap(counts)]),
  );

  /*
   * A version 1 device sent only an aggregate. It is stored as an aggregate and
   * never reinterpreted: a per-assignment report that showed it would tell a
   * teacher three submissions are outstanding on the assignment they are
   * looking at when all three belong to a different one.
   */
  const summarySchemaVersion = Math.max(1, Number(summary.summarySchemaVersion) || 1);
  const hasAssignmentBreakdown = summary.queuedGradeBearingByAssignment
    && typeof summary.queuedGradeBearingByAssignment === "object";

  /*
   * WHICH OF TWO REPORTS FROM ONE DEVICE IS NEWER.
   *
   * The client's 12-second bound stops it WAITING; it does not cancel the
   * callable already on the wire. So a "2 queued" report captured before a
   * drain can arrive AFTER the "0 queued" report captured after it, and an
   * unconditional write would restore the stale count — with the tab closed,
   * nothing left to correct it, and the student's final Classroom grade held
   * as sync-pending indefinitely.
   *
   * The device stamps a monotonically increasing generation at CAPTURE (see
   * `deviceIdentity.js`), so arrival order stops mattering. A report that is
   * not strictly newer than what is stored is IGNORED, not rejected: the
   * client is not at fault, nothing is wrong, and an error would only make it
   * retry a report that is already obsolete.
   */
  const reportGeneration = Math.max(0, Number(request.data?.reportGeneration) || 0);

  const db = getFirestore();
  const reportRef = db.collection(DEVICE_QUEUE_REPORT_COLLECTION).doc(`${encodeURIComponent(studentId)}__${deviceId}`);
  const nextByAssignment = assignmentCountMap(summary.queuedGradeBearingByAssignment);
  const gradeData = (await db.collection("grades").doc(studentId).get()).data() || {};
  const stamp = await districtStampFor(request.auth);

  /*
   * THIS DOCUMENT IS A SNAPSHOT, SO IT IS WRITTEN AS ONE.
   *
   * `{ merge: true }` merges Firestore maps RECURSIVELY. A device that
   * reported `queuedGradeBearingByAssignment.assignmentA = 1` and then drained
   * it sends a summary with no `assignmentA` key at all — and a recursive
   * merge leaves the stale `1` exactly where it was. Nothing ever removes it,
   * so the assignment reads as permanently `persistencePending`, its Classroom
   * passback stays `sync-pending` forever, and the teacher recovery report
   * shows queued work on a Chromebook that is empty.
   *
   * A full `set()` replaces the document, so a key the device stopped
   * reporting actually disappears. The device sends its ENTIRE current state
   * on every report, so there is nothing here worth merging — except the
   * fields carried forward below, which are history rather than state.
   *
   * The read and the write share a TRANSACTION so the generation check cannot
   * be raced by the very concurrency it exists to order.
   */
  const outcome = await db.runTransaction(async (transaction) => {
    const previousSnapshot = await transaction.get(reportRef);
    // This student's rows, read before any write: past the cap, the oldest
    // stale or drained rows are evicted (never a fresh row still holding work).
    const siblingSnapshot = await transaction.get(
      db.collection(DEVICE_QUEUE_REPORT_COLLECTION).where("studentId", "==", studentId).limit(DEVICE_REPORT_EVICTION_SCAN),
    );
    const previousData = previousSnapshot.data() || {};
    const storedGeneration = Math.max(0, Number(previousData.reportGeneration) || 0);

    /*
     * A device on the release before generations existed sends none, and
     * arrives here as generation 0. Those reports keep working exactly as they
     * did — there is no newer report from that device to protect, because a
     * device runs one release at a time.
     *
     * The moment a generation-stamped report IS stored for this device id, an
     * unversioned one is necessarily from the older client and loses. The only
     * way to see both is two tabs across a deploy, and there the versioned tab
     * is the one telling the truth.
     */
    const unversionedAndUncontested = reportGeneration === 0 && storedGeneration === 0;
    if (!unversionedAndUncontested && reportGeneration <= storedGeneration) {
      return {
        applied: false,
        reason: "superseded-by-newer-report",
        storedGeneration,
        previousByAssignment: previousData.queuedGradeBearingByAssignment || {},
      };
    }

    const others = siblingSnapshot.docs.filter((doc) => doc.id !== reportRef.id);
    const overCap = others.length + 1 - MAX_DEVICE_REPORTS_PER_STUDENT;
    if (overCap > 0) {
      const nowMs = Date.now();
      const holdsWork = (data) => Object.values(data?.queuedGradeBearingByAssignment || {}).some((count) => Number(count) > 0);
      others
        .filter((doc) => {
          const data = doc.data() || {};
          return nowMs - deviceReportReportedAtMs(data) > DEVICE_REPORT_STALE_MS || !holdsWork(data);
        })
        .sort((a, b) => deviceReportReportedAtMs(a.data()) - deviceReportReportedAtMs(b.data()))
        .slice(0, overCap)
        .forEach((doc) => transaction.delete(doc.ref));
    }

    transaction.set(reportRef, stamp(reportRef, {
      studentId,
      deviceId,
      summarySchemaVersion,
      reportGeneration,
      hasAssignmentBreakdown: Boolean(hasAssignmentBreakdown),
      classId: String(gradeData.classId || "") || null,
      queued: number(summary.queued),
      queuedGradeBearing: number(summary.queuedGradeBearing),
      queuedByKind: countMap(summary.queuedByKind),
      queuedByAssignment: assignmentCountMap(summary.queuedByAssignment),
      queuedGradeBearingByAssignment: nextByAssignment,
      needsReviewByAssignment: assignmentCountMap(summary.needsReviewByAssignment),
      queuedKindsByAssignment: assignmentNestedCountMap(summary.queuedKindsByAssignment),
      blockedReasonsByAssignment: assignmentNestedCountMap(summary.blockedReasonsByAssignment),
      blockedReasons: countMap(summary.blockedReasons),
      needsReview: number(summary.needsReview),
      retired: number(summary.retired),
      retiredByDisposition: countMap(summary.retiredByDisposition),
      oldestCapturedAt: Number(summary.oldestCapturedAt) || null,
      latestCapturedAt: Number(summary.latestCapturedAt) || null,
      // CARRIED FORWARD ON PURPOSE. When this device first said anything is
      // incident history: it survives every later snapshot, and it is how a
      // teacher tells "reported once, three days ago" from "reporting since
      // Tuesday".
      firstReportedAt: previousData.firstReportedAt || FieldValue.serverTimestamp(),
      reportedAt: FieldValue.serverTimestamp(),
    }, { stored: previousSnapshot }));
    return {
      applied: true,
      reason: null,
      storedGeneration,
      previousByAssignment: previousData.queuedGradeBearingByAssignment || {},
    };
  });

  // An ignored report changed nothing, so there is nothing to wake.
  if (!outcome.applied) {
    return {
      success: true,
      applied: false,
      ignored: true,
      reason: outcome.reason,
      reportGeneration,
      storedReportGeneration: outcome.storedGeneration,
      summarySchemaVersion,
    };
  }

  // Clearing the last locally reported item must wake the existing grade
  // trigger; otherwise a passback withheld as sync-pending would wait until the
  // next unrelated grade change.
  const previousByAssignment = outcome.previousByAssignment;
  const resolvedAssignments = Object.keys(previousByAssignment).filter(
    (key) => Number(previousByAssignment[key]) > 0 && Number(nextByAssignment[key] || 0) === 0,
  );
  if (resolvedAssignments.length) {
    const gradeRef = db.collection("grades").doc(studentId);
    const updates = [];
    resolvedAssignments.forEach((encodedAssignmentId) => {
      updates.push(
        new FieldPath("classroomReleaseSignals", decodeURIComponent(encodedAssignmentId)),
        { requestedAt: new Date().toISOString(), reason: "persistence-reconciled" },
      );
    });
    await gradeRef.update(...updates);
  }
  return { success: true, applied: true, ignored: false, reportGeneration, summarySchemaVersion };
}));

/*
 * CLASSWORK COMPLETION IS DERIVED FROM CANONICAL ATTEMPTS, BY THE SERVER.
 *
 * `classworkGradesByAssignment` unlocks the next assignment through
 * `prerequisiteAccess`, so it is a completion projection with real academic
 * consequences — not engagement state. The browser used to compute it from its
 * OWN tracker, which is the local overlay: it contains attempts that are still
 * only durably queued on this Chromebook and have never reached canonical
 * grades. A student could therefore be marked Classwork-complete on evidence
 * the gradebook cannot see, and stay marked complete even if that queued work
 * turned out to be permanently invalid.
 *
 * Ingestion already derives this projection from canonical records every time
 * an attempt lands, which covers every case where a RESPONSE completes the
 * rule. This callable exists for the one case ingestion cannot see: the
 * completion rule also has an engagement-minutes term, so a student whose last
 * response was ingested at minute 8 crosses the threshold at minute 10 with no
 * attempt to trigger anything.
 *
 * The browser may ask for the projection to be refreshed. It may not supply
 * it. Everything below is re-read from the canonical document — the tracker
 * the gradebook shows, and the activity total the server already holds — so
 * the answer is identical to the one ingestion would have computed, and an
 * attempt still sitting in a device queue cannot contribute to it.
 */
exports.reconcileAssignmentActivityProjection = onCall(withCallerDistrict("reconcileAssignmentActivityProjection", async (request) => {
  const { studentId } = requireStudent(request);
  const assignmentId = String(request.data?.assignmentId || "").trim();
  if (!assignmentId) throw new HttpsError("invalid-argument", "An assignmentId is required.");

  const db = getFirestore();
  const [gradeSnapshot, assignmentSnapshot] = await Promise.all([
    db.collection("grades").doc(studentId).get(),
    db.collection("assignments").doc(assignmentId).get(),
  ]);
  if (!gradeSnapshot.exists || !assignmentSnapshot.exists) {
    return { reconciled: false, reason: "context-unavailable", classworkGrade: null };
  }
  const gradeData = gradeSnapshot.data() || {};
  const assignment = { id: assignmentSnapshot.id, ...assignmentSnapshot.data() };
  const classId = authoritativeStudentClassId(gradeData);
  if (!studentMatchesAssignmentAudience({ assignment, classId, gradeData, assignmentId: assignment.id })) {
    return { reconciled: false, reason: "assignment-not-assigned-to-class", classworkGrade: null };
  }
  if (secureAssignmentMode(assignment) || assignment.secure === true) {
    // A Test Cycle has no classwork completion projection to refresh.
    return { reconciled: false, reason: "secure-assignment", classworkGrade: null };
  }

  const { classworkGradeProjection, evaluateClassworkCompletionRule } = await import("./shared/assignmentProjections.mjs");
  // The student's own required classwork (a reduced-item-count accommodation
  // omits some; see studentOmittedFor) — what ingestion would have counted.
  const studentOmitted = await studentOmittedFor({ assignment, gradeData, assignmentId });
  const completion = evaluateClassworkCompletionRule({
    classworkIndices: studentRequiredIndices(runtimeIncludedQuestionIndicesForSection(assignment, "classwork"), studentOmitted),
    // THE CANONICAL TRACKER. Not the caller's, and not a merge of the two.
    assignmentTracker: gradeData?.gradesByAssignment?.[assignmentId] || {},
    totalTimeSeconds: Number(gradeData?.assignmentActivity?.[assignmentId]?.totalTimeSeconds) || 0,
    completionRule: assignment?.completionRule || {},
  });
  const existingGrade = gradeData?.classworkGradesByAssignment?.[assignmentId] || null;
  const classworkGrade = classworkGradeProjection({
    completion,
    existingGrade,
    recordedAt: new Date().toISOString(),
  });
  // Unmet writes NOTHING. This path can only ever add a completion the
  // canonical evidence supports; it never removes or downgrades one, which is
  // a teacher's decision and not a background reconciliation's.
  if (!classworkGrade) {
    return { reconciled: false, reason: "completion-not-met", completion, classworkGrade: null };
  }
  if (existingGrade && Number(existingGrade.score) === Number(classworkGrade.score)) {
    return { reconciled: false, reason: "already-recorded", completion, classworkGrade: existingGrade };
  }
  await db.collection("grades").doc(studentId).update(
    new FieldPath("classworkGradesByAssignment", assignmentId),
    classworkGrade,
  );
  return { reconciled: true, reason: null, completion, classworkGrade };
}));

/*
 * CLOSING A PERSISTENCE INCIDENT THAT CANNOT BE RECOVERED.
 *
 * `session-summary-gap` fires when a student's own session says they worked
 * more questions than the gradebook can account for. That is the right alarm:
 * something happened and no grade came of it. But it can be permanently true.
 * A queued response proven invalid, a Chromebook reimaged, presence counting
 * something that was never going to become an attempt — in each case the work
 * is gone, and the assignment would otherwise sit at `sync-pending` and never
 * pass back to Classroom for the rest of the year.
 *
 * The fix is NOT a timeout. A gate that expires protects nobody, because the
 * case it is protecting against — work that really is still recoverable —
 * looks identical on the clock. The fix is a named human, on the record.
 *
 * WHAT THIS ACTION MEANS, EXACTLY:
 *
 *   "I acknowledge the unrecoverable discrepancy and permit normal
 *    finalization using the canonical evidence that exists."
 *
 * WHAT IT DOES NOT DO. It writes no grade, creates no attempt, manufactures no
 * zero and marks nothing correct or incorrect. The gradebook after this call
 * is byte-for-byte the gradebook before it. All that changes is that ONE
 * safety reason stops withholding the final passback.
 *
 * AND IT ONLY COVERS THE DISCREPANCY THE TEACHER ACTUALLY SAW. The caller must
 * send back the two numbers the panel showed them; if the evidence has moved
 * since, the call is refused rather than applied to a different incident. If
 * new concrete recoverable evidence appears later — a Chromebook reconnects
 * and reports queued grade-bearing work — that raises its own reason, which no
 * resolution suppresses, and the hard hold is active again.
 */
exports.resolveStudentPersistenceHold = onCall(withCallerDistrict("resolveStudentPersistenceHold", async (request) => {
  const studentId = String(request.data?.studentId || "").trim();
  const assignmentId = String(request.data?.assignmentId || "").trim();
  const classId = String(request.data?.classId || "").trim();
  const reason = String(request.data?.reason || "").trim().slice(0, 500);
  if (!studentId || !assignmentId || !classId) {
    throw new HttpsError("invalid-argument", "studentId, assignmentId and classId are required.");
  }
  if (!reason) {
    throw new HttpsError("invalid-argument", "Record why this discrepancy is unrecoverable.");
  }

  // Teacher of record for THIS class, or the root administrator. Nobody else,
  // including a teacher of record for some other class.
  const { email } = await requireClassTeacher(request, classId);
  const db = getFirestore();

  const [gradeSnapshot, assignmentSnapshot] = await Promise.all([
    db.collection("grades").doc(studentId).get(),
    db.collection("assignments").doc(assignmentId).get(),
  ]);
  if (!gradeSnapshot.exists) throw new HttpsError("not-found", "That student record no longer exists.");
  const gradeData = gradeSnapshot.data() || {};
  // The student must be on THIS class's roster, read from the authoritative
  // roster row rather than from anything the caller claimed.
  if (authoritativeStudentClassId(gradeData) !== classId) {
    throw new HttpsError("permission-denied", "That student is not in this class.");
  }
  if (!assignmentSnapshot.exists) throw new HttpsError("not-found", "That assignment no longer exists.");
  const assignment = { id: assignmentSnapshot.id, ...assignmentSnapshot.data() };
  if (!studentMatchesAssignmentAudience({ assignment, classId })) {
    throw new HttpsError("failed-precondition", "That assignment is not assigned to this class.");
  }
  if (secureAssignmentMode(assignment) || assignment.secure === true) {
    // Secure Test Cycle release is a separate, server-authoritative authority.
    // It does not consult this policy, so there is nothing here to resolve.
    throw new HttpsError("failed-precondition", "Secure Test Cycle results are released through their own path.");
  }

  const { normalizeQuestionRecord } = await import("./shared/attemptPolicy.mjs");
  const tracker = gradeData?.gradesByAssignment?.[assignmentId] || {};
  const canonicalAttempted = runtimeIncludedQuestionIndices(assignment).reduce((total, index) => {
    const record = normalizeQuestionRecord(tracker?.[String(index)] ?? tracker?.[index]);
    return total + (Number(record.totalAttempts) > 0 ? 1 : 0);
  }, 0);
  const sessionSnapshot = await db.collection(STUDENT_SESSION_SUMMARY_COLLECTION)
    .where("studentId", "==", studentId).where("assignmentId", "==", assignmentId).limit(50).get();
  const worked = sessionSnapshot.docs.reduce(
    (maximum, snapshot) => Math.max(maximum, Number(snapshot.data()?.answered) || 0), 0,
  );

  if (!(worked > canonicalAttempted)) {
    throw new HttpsError(
      "failed-precondition",
      "There is no session/canonical discrepancy to resolve for this student and assignment.",
    );
  }

  /*
   * REFUSE WHILE THE WORK IS STILL REACHABLE.
   *
   * Every other reason names a concrete artifact a teacher can still recover
   * into a real attempt. Acknowledging the gap while one of those is
   * outstanding would be acknowledging work that has not been lost yet — so
   * the caller is sent to recover it instead. The policy would ignore the
   * resolution for those reasons anyway; refusing here means the audit trail
   * never records an acknowledgement that was not true when it was made.
   */
  const liveState = await readPersistencePending({
    db,
    studentId,
    assignmentId,
    canonicalAttempted,
    secureTestCycle: false,
    assignment,
    gradeData,
  });
  const recoverableReasons = liveState.reasons.filter((entry) => entry !== "session-summary-gap");
  if (recoverableReasons.length) {
    throw new HttpsError(
      "failed-precondition",
      `Recoverable evidence still exists (${recoverableReasons.join(", ")}). Recover it before resolving the hold.`,
    );
  }

  /*
   * THE TEACHER MUST HAVE SEEN THESE EXACT NUMBERS.
   *
   * A confirmation dialog opened ten minutes ago describes a discrepancy that
   * may no longer be the discrepancy. Requiring the panel to send back what it
   * displayed makes a stale confirmation a refusal instead of a resolution of
   * something nobody looked at.
   */
  const seenWorked = Number(request.data?.acknowledgedWorked);
  const seenAttempted = Number(request.data?.acknowledgedCanonicalAttempted);
  if (seenWorked !== worked || seenAttempted !== canonicalAttempted) {
    throw new HttpsError(
      "failed-precondition",
      "The persistence evidence changed since this discrepancy was displayed. Reload the report and look again.",
    );
  }

  const resolutionRef = db.collection(PERSISTENCE_RESOLUTION_COLLECTION)
    .doc(persistenceResolutionDocumentId({ studentId, assignmentId }));
  const stamp = await districtStampFor(request.auth);
  await resolutionRef.set(stamp(resolutionRef, {
    studentId,
    assignmentId,
    classId,
    resolvedByUid: request.auth?.uid || null,
    resolvedByEmail: email,
    resolvedAt: FieldValue.serverTimestamp(),
    reason,
    // The discrepancy that was acknowledged, frozen. Session evidence that
    // grows past this makes the resolution stop applying.
    acknowledgedWorked: worked,
    acknowledgedCanonicalAttempted: canonicalAttempted,
    acknowledgement: "The teacher of record acknowledged an unrecoverable discrepancy and permitted normal "
      + "finalization using the canonical evidence that exists. No grade, attempt or score was created.",
    revokedAt: null,
  }));
  await writeAdminAudit(
    db,
    { uid: request.auth?.uid || null, email },
    "student_persistence_hold_resolved",
    `${studentId}__${assignmentId}`,
    { classId, worked, canonicalAttempted, reason },
  );

  // Wake the existing grade trigger so a passback withheld as `sync-pending`
  // resumes now rather than at the next unrelated grade change.
  await db.collection("grades").doc(studentId).update(
    new FieldPath("classroomReleaseSignals", assignmentId),
    { requestedAt: new Date().toISOString(), reason: "persistence-hold-resolved" },
  );

  return {
    success: true,
    studentId,
    assignmentId,
    acknowledgedWorked: worked,
    acknowledgedCanonicalAttempted: canonicalAttempted,
  };
}));

/**
 * B. FINALIZE OUTSTANDING CHECKPOINTS FOR ONE ASSIGNMENT AND CLASS, NOW.
 *
 * The scheduled finalizer only ever sees checkpoints whose `candidateFinalizeAt`
 * is in the past. A checkpoint written with a NULL hint — which the rules
 * deliberately allow, for a deadline a teacher had not set yet — therefore
 * never entered the due query at all, and a valid response that should have
 * produced a canonical attempt silently never did. That is the path this
 * repairs: the query here is bounded by assignment, class and role rather than
 * by the hint, so a null-hinted checkpoint is examined like any other.
 *
 * The DECISION is unchanged. Every checkpoint still goes through
 * `finalizeOneResponseCheckpoint`, which re-derives the real close, refuses
 * anything acknowledged after it, and skips a question a newer attempt already
 * settled. This makes the finalizer LOOK; it does not make it lenient.
 */
/*
 * HOW MUCH ONE SWEEP CALL WILL DO, AND HOW IT SAYS WHEN IT HAS NOT FINISHED.
 *
 * The first version read one page of 200 and returned. An assignment with 30
 * students and a dozen Classwork questions exceeds that easily, so a teacher
 * pressing "finalize outstanding checkpoints" was told the assignment had been
 * swept when only its first 200 records had been looked at. A recovery command
 * that quietly does part of the job is worse than one that refuses.
 */
const SWEEP_PAGE_SIZE = CHECKPOINT_BATCH_LIMIT;
// A ceiling so one call cannot run past its own function timeout. Reaching it
// is reported as truncation with a cursor, never as completion.
const SWEEP_MAX_EXAMINED = 2_000;
// Checkpoints for DIFFERENT students finalize concurrently; two for the SAME
// student do not, because their transactions would contend on one grade
// document and retry each other.
const SWEEP_STUDENT_CONCURRENCY = 5;

/** Run `worker` over `items` with at most `limit` in flight. */
async function runBounded(items, limit, worker) {
  if (!items.length) return;
  let cursor = 0;
  const take = async () => {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      // eslint-disable-next-line no-await-in-loop
      await worker(items[index]);
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(limit, items.length)) }, take));
}

exports.sweepStudentResponseCheckpoints = onCall({ timeoutSeconds: 540 }, withCallerDistrict("sweepStudentResponseCheckpoints", async (request) => {
  const assignmentId = String(request.data?.assignmentId || "").trim();
  const classId = String(request.data?.classId || "").trim();
  if (!assignmentId || !classId) throw new HttpsError("invalid-argument", "assignmentId and classId are required.");
  await requireClassTeacher(request, classId);
  const cursor = String(request.data?.cursor || "").trim() || null;

  const db = getFirestore();
  const now = Date.now();
  const scheduleSnapshot = await getSharedSetting(db, "classSchedule");
  const schedule = scheduleSnapshot.exists ? scheduleSnapshot.data() : null;
  // Whether records are written split (splitGradeRecords), read once per sweep.
  const serverGradingSettings = (await getSharedSetting(db, "serverGrading")).data() || {};
  const classPeriodCache = new Map();

  const outcomes = {};
  let examined = 0;
  let pages = 0;
  /*
   * PAGED BY DOCUMENT ID, WHICH IS A TOTAL ORDER.
   *
   * Ordering by `__name__` and continuing with `startAfter` means one sweep
   * walks every matching checkpoint exactly once and never revisits one. That
   * matters because a `held` or `rescheduled` checkpoint is STILL `active`: a
   * cursor that re-queried the same filter without an order would keep handing
   * back the same held documents and the sweep would spin on them forever
   * without ever reaching the ones behind them.
   */
  let after = cursor;
  let truncated = false;

  for (;;) {
    let query = db.collection(CHECKPOINT_COLLECTION)
      .where("assignmentId", "==", assignmentId)
      .where("classId", "==", classId)
      .where("status", "==", CHECKPOINT_STATUS_ACTIVE)
      .orderBy(FieldPath.documentId())
      .limit(SWEEP_PAGE_SIZE);
    if (after) query = query.startAfter(after);

    // eslint-disable-next-line no-await-in-loop
    const page = await query.get();
    if (page.empty) break;
    pages += 1;
    after = page.docs[page.docs.length - 1].id;

    // One group per student: different students run together, one student's
    // checkpoints run in order against their single grade document.
    const byStudent = new Map();
    page.docs.forEach((snapshot) => {
      const studentId = String(snapshot.data()?.studentId || snapshot.id);
      if (!byStudent.has(studentId)) byStudent.set(studentId, []);
      byStudent.get(studentId).push(snapshot);
    });

    // eslint-disable-next-line no-await-in-loop
    await runBounded([...byStudent.values()], SWEEP_STUDENT_CONCURRENCY, async (group) => {
      for (const snapshot of group) {
        try {
          // eslint-disable-next-line no-await-in-loop
          const outcome = await finalizeOneResponseCheckpoint({
            db, ref: snapshot.ref, schedule, classPeriodCache, now, serverGradingSettings,
          });
          outcomes[outcome] = (outcomes[outcome] || 0) + 1;
        } catch (error) {
          // One unfinalizable checkpoint must not stop the sweep. It stays
          // active and is retried, exactly as the scheduler would retry it.
          outcomes.failed = (outcomes.failed || 0) + 1;
          logger.error("Could not finalize a checkpoint during a recovery sweep", {
            assignmentId, classId, checkpointId: snapshot.id, message: error.message,
          });
        }
      }
    });

    examined += page.size;
    if (page.size < SWEEP_PAGE_SIZE) break;
    if (examined >= SWEEP_MAX_EXAMINED) {
      truncated = true;
      break;
    }
  }

  /*
   * `complete` is the only thing a teacher should read as "this assignment has
   * been swept". When it is false, `nextCursor` resumes exactly where this call
   * stopped — the same document order, continuing after the last id examined.
   */
  const complete = !truncated;
  logger.info("Checkpoint recovery sweep finished", {
    assignmentId, classId, examined, pages, complete, ...outcomes,
  });
  return {
    assignmentId,
    classId,
    examined,
    pages,
    outcomes,
    complete,
    truncated,
    nextCursor: truncated ? after : null,
    // How many were still outstanding when this call stopped, so "not complete"
    // comes with a number rather than only a flag.
    remainingAtCursor: truncated
      ? (await db.collection(CHECKPOINT_COLLECTION)
        .where("assignmentId", "==", assignmentId)
        .where("classId", "==", classId)
        .where("status", "==", CHECKPOINT_STATUS_ACTIVE)
        .orderBy(FieldPath.documentId())
        .startAfter(after)
        .count()
        .get()).data().count
      : 0,
  };
}));

const RECOVERY_REPORT_STUDENT_LIMIT = 60;

/**
 * C + D. ONE STUDENT'S PERSISTENCE PICTURE, FROM SERVER-AUTHORITATIVE DATA.
 *
 * The discrepancy is the point: `presenceAnswered` is how many questions the
 * student's own live session said they answered, and `canonicalAttempted` is
 * how many the gradebook can prove. When the first exceeds the second, work was
 * done and not recorded, and the rest of the row says where that work still is
 * and what is blocking its recovery.
 *
 * Presence NEVER supplies correctness. It supplies the fact that somebody was
 * working, which is exactly what an incident report needs and exactly what a
 * grade may not be manufactured from.
 */
async function buildStudentRecoveryRow({
  db, studentId, gradeData, assignment, assignmentId, classId, schedule, classPeriod, drafts,
}) {
  const recovery = await workspaceDraftRecovery();
  const { resolveAuthoritativeClose } = await import("./shared/sectionDeadline.mjs");
  const { normalizeQuestionRecord } = await import("./shared/attemptPolicy.mjs");
  const identity = await studentIdentity();

  const questions = runtimeQuestionsFromAssignment(assignment) || [];
  const tracker = gradeData?.gradesByAssignment?.[assignmentId] || {};
  const attemptedByRole = {};
  let canonicalAttempted = 0;
  let latestCanonicalAttemptAt = null;
  runtimeIncludedQuestionIndices(assignment).forEach((index) => {
    const record = normalizeQuestionRecord(tracker?.[String(index)] ?? tracker?.[index]);
    if (!(Number(record.totalAttempts) > 0)) return;
    canonicalAttempted += 1;
    const role = String(questions[index]?.activityRole || "unknown").toLowerCase();
    attemptedByRole[role] = (attemptedByRole[role] || 0) + 1;
    const at = millisOf(record.lastAttemptAt);
    if (at && (!latestCanonicalAttemptAt || at > latestCanonicalAttemptAt)) latestCanonicalAttemptAt = at;
  });

  const overrideRef = await studentOverrideRef(db, studentId, assignmentId);
  const [checkpointSnapshot, receiptSnapshot, deviceDocuments, sessionSnapshot, resolutionSnapshot, overrideSnapshot] = await Promise.all([
    db.collection(CHECKPOINT_COLLECTION)
      .where("studentId", "==", studentId).where("assignmentId", "==", assignmentId)
      .limit(CHECKPOINT_BATCH_LIMIT).get(),
    db.collection(SUBMISSION_RECEIPT_COLLECTION)
      .where("studentId", "==", studentId).where("assignmentId", "==", assignmentId)
      .limit(500).get(),
    // Every device, not the first ten — a teacher's incident report that omits
    // the one Chromebook still holding work is worse than no report at all.
    readAllDeviceReportsForStudent({ db, studentId }),
    db.collection(STUDENT_SESSION_SUMMARY_COLLECTION)
      .where("studentId", "==", studentId).where("assignmentId", "==", assignmentId)
      .limit(50).get(),
    db.collection(PERSISTENCE_RESOLUTION_COLLECTION)
      .doc(persistenceResolutionDocumentId({ studentId, assignmentId })).get(),
    overrideRef ? overrideRef.get() : Promise.resolve(null),
  ]);
  const privateOverride = privateOverrideFrom(overrideSnapshot);
  const persistenceResolution = resolutionSnapshot.exists ? resolutionSnapshot.data() : null;

  const checkpointsByStatus = {};
  let latestCheckpointAcknowledgedAt = null;
  checkpointSnapshot.docs.forEach((snapshot) => {
    const data = snapshot.data() || {};
    const status = String(data.status || "unknown");
    checkpointsByStatus[status] = (checkpointsByStatus[status] || 0) + 1;
    const at = millisOf(data.serverAcknowledgedAt);
    if (at && (!latestCheckpointAcknowledgedAt || at > latestCheckpointAcknowledgedAt)) latestCheckpointAcknowledgedAt = at;
  });

  const receiptsByDisposition = {};
  receiptSnapshot.docs.forEach((snapshot) => {
    const disposition = String(snapshot.data()?.disposition || "unknown");
    receiptsByDisposition[disposition] = (receiptsByDisposition[disposition] || 0) + 1;
  });

  const draftDocument = drafts.get(studentId) || null;
  const draftAssessment = draftDocument
    ? recovery.assessWorkspaceDraftDocument({
      document: draftDocument.data,
      documentSavedAtMs: draftDocument.updatedAtMs,
      resolveQuestion: (entry) => questions[Number(entry.questionIndex)] || null,
      resolveCanonicalRecord: (entry) => tracker?.[String(entry.questionIndex)] ?? tracker?.[entry.questionIndex] ?? null,
      resolveCloseAt: (entry) => resolveAuthoritativeClose({
        assignment,
        activityRole: questions[Number(entry.questionIndex)]?.activityRole || "classwork",
        schedule,
        classId,
        classPeriod,
        // The close is resolved against the day the draft was SAVED, not today,
        // or a Monday draft would be measured against this week's bell.
        nowValue: draftDocument.updatedAtMs || Date.now(),
        studentId,
        studentProfile: gradeData?.profile || null,
        privateOverride,
      }).closesAtMs,
    })
    : null;

  const presenceAnswered = sessionSnapshot.docs.reduce(
    (total, snapshot) => Math.max(total, Number(snapshot.data()?.answered) || 0), 0,
  );
  const presenceActiveSeconds = sessionSnapshot.docs.reduce(
    (total, snapshot) => total + (Number(snapshot.data()?.activeSeconds) || 0), 0,
  );
  const queuedGradeBearingForAssignment = deviceDocuments.reduce((total, snapshot) => {
    const data = snapshot.data() || {};
    return total + (Number(data.queuedGradeBearingByAssignment?.[encodeURIComponent(assignmentId)]) || 0);
  }, 0);
  const { assessPersistencePending } = await persistencePendingLib();
  const persistenceState = assessPersistencePending({
    queuedGradeBearing: queuedGradeBearingForAssignment,
    activeCheckpoints: Object.entries(checkpointsByStatus)
      .filter(([status]) => ["active", "recoverable", "recovered-after-close", "incomplete-at-close"].includes(status))
      .reduce((total, [, count]) => total + Number(count || 0), 0),
    recoverableDrafts: Number(draftAssessment?.recoverable?.length) || 0,
    worked: presenceAnswered,
    canonicalAttempted,
    secureTestCycle: secureAssignmentMode(assignment),
    // The teacher must see the SAME verdict final passback will reach. A panel
    // that still reads "sync pending" after a resolution the passback already
    // honours would send a teacher looking for a fault that is not there.
    sessionGapResolution: persistenceResolution,
  });

  /*
   * WHY A RECOVERY IS BLOCKED, IN ONE LIST.
   *
   * Every entry names a real artifact that still exists and the reason it has
   * not become a grade. None of them is a deletion, and none of them is a
   * grade: they are the queue for a human decision.
   */
  const needsReview = [
    ...Object.entries(checkpointsByStatus)
      .filter(([status]) => ["invalid-context", "unsupported-question", "recovered-after-close", "incomplete-at-close"].includes(status))
      .map(([status, count]) => ({ source: "checkpoint", reason: status, count })),
    ...Object.entries((draftAssessment?.counts) || {})
      .filter(([status]) => status !== "recoverable")
      .map(([status, count]) => ({ source: "workspaceDraft", reason: status, count })),
    ...deviceDocuments.flatMap((snapshot) => {
      const data = snapshot.data() || {};
      const assignmentKey = encodeURIComponent(assignmentId);
      const scoped = data.blockedReasonsByAssignment?.[assignmentKey];
      const reasons = scoped && typeof scoped === "object" ? scoped : data.blockedReasons || {};
      return Object.entries(reasons)
      .map(([reason, count]) => ({
        source: "deviceQueue",
        scope: scoped ? "assignment" : "device-wide",
        reason,
        count,
        deviceId: data.deviceId || null,
      }));
    }),
  ];

  return {
    studentId,
    // The real name or null — never the id; the report resolves a null name
    // against the teacher's roster by studentId.
    studentName: identity.studentNameForStorage(studentIdentityRecord(identity, studentId, gradeData))?.slice(0, 180) || null,
    canonicalAttempted,
    canonicalAttemptedByRole: attemptedByRole,
    expectedQuestionCount: runtimeIncludedQuestionIndices(assignment).length,
    latestCanonicalAttemptAt,
    checkpoints: {
      total: checkpointSnapshot.size,
      byStatus: checkpointsByStatus,
      latestAcknowledgedAt: latestCheckpointAcknowledgedAt,
    },
    workspaceDraft: draftAssessment
      ? {
        present: true,
        entryCount: draftAssessment.entryCount,
        savedAt: draftAssessment.documentSavedAtMs,
        latestEntrySavedAt: draftAssessment.latestSavedAt,
        counts: draftAssessment.counts,
        // Counts and reasons only. A teacher who wants to see the responses
        // runs the dry run below, which says exactly what it would write.
        recoverableCount: draftAssessment.recoverable.length,
      }
      : { present: false, entryCount: 0, savedAt: null, latestEntrySavedAt: null, counts: {}, recoverableCount: 0 },
    /*
     * WHAT THIS DEVICE IS HOLDING FOR *THIS* ASSIGNMENT.
     *
     * Only this student's own devices can report this, and only after they
     * reconnect. An empty list means "nothing has reported", never "nothing is
     * queued" — it is the one number this report cannot prove.
     *
     * A device that sent only an aggregate (the release before the breakdown
     * existed) reports `assignmentQueueKnown: false`. Its aggregate is passed
     * through as an aggregate and never displayed as this assignment's count:
     * three submissions queued for a different assignment must not read as
     * three outstanding here.
     */
    deviceQueues: deviceDocuments.map((snapshot) => {
      const data = snapshot.data() || {};
      const assignmentKey = encodeURIComponent(assignmentId);
      const knowsAssignments = data.hasAssignmentBreakdown === true;
      return {
        deviceId: data.deviceId || null,
        reportedAt: millisOf(data.reportedAt),
        summarySchemaVersion: Number(data.summarySchemaVersion) || 1,
        assignmentQueueKnown: knowsAssignments,
        queuedGradeBearingForAssignment: knowsAssignments
          ? Number(data.queuedGradeBearingByAssignment?.[assignmentKey]) || 0
          : null,
        queuedForAssignment: knowsAssignments
          ? Number(data.queuedByAssignment?.[assignmentKey]) || 0
          : null,
        needsReviewForAssignment: knowsAssignments
          ? Number(data.needsReviewByAssignment?.[assignmentKey]) || 0
          : null,
        blockedReasonsForAssignment: knowsAssignments
          ? (data.blockedReasonsByAssignment?.[assignmentKey] || {})
          : null,
        queuedKindsForAssignment: knowsAssignments
          ? (data.queuedKindsByAssignment?.[assignmentKey] || {})
          : null,
        // Device-wide totals across every assignment. Labelled, so a reader
        // cannot mistake them for this assignment's.
        deviceWideQueued: Number(data.queued) || 0,
        deviceWideQueuedGradeBearing: Number(data.queuedGradeBearing) || 0,
        deviceWideNeedsReview: Number(data.needsReview) || 0,
        retired: Number(data.retired) || 0,
        oldestCapturedAt: Number(data.oldestCapturedAt) || null,
      };
    }),
    recoveredAttempts: Number(receiptsByDisposition.accepted || 0),
    receiptsByDisposition,
    presence: { answered: presenceAnswered, activeSeconds: presenceActiveSeconds, sessions: sessionSnapshot.size },
    // The headline. Work the student's own session says they did, that the
    // gradebook cannot account for.
    unaccountedForQuestions: Math.max(0, presenceAnswered - canonicalAttempted),
    persistencePending: persistenceState.persistencePending,
    persistencePendingReasons: persistenceState.reasons,
    /*
     * A HOLD A TEACHER OF RECORD HAS ALREADY CLOSED.
     *
     * The discrepancy itself is still reported above, unchanged, because it
     * really happened. This says only that a named human looked at it, on a
     * recorded date, and accepted that the work is unrecoverable — so the row
     * reads as a closed incident rather than as a live one, and the panel can
     * refuse to offer the action twice.
     */
    persistenceResolvedReasons: persistenceState.resolvedReasons || [],
    persistenceResolution: persistenceResolution
      ? {
        resolvedByEmail: String(persistenceResolution.resolvedByEmail || "") || null,
        resolvedAt: millisOf(persistenceResolution.resolvedAt),
        reason: String(persistenceResolution.reason || "").slice(0, 500),
        acknowledgedWorked: Number(persistenceResolution.acknowledgedWorked) || 0,
        acknowledgedCanonicalAttempted: Number(persistenceResolution.acknowledgedCanonicalAttempted) || 0,
        // True when evidence has moved past what the teacher acknowledged, so
        // the panel can say the hold came back rather than silently re-arming.
        supersededByNewEvidence: !(persistenceState.resolvedReasons || []).includes("session-summary-gap")
          && presenceAnswered > canonicalAttempted,
      }
      : null,
    needsReview,
  };
}

/**
 * The narrowly scoped teacher/admin recovery report for one assignment and one
 * class. Built entirely from server-authoritative data, and carrying no
 * student's raw responses.
 */
exports.getStudentPersistenceRecoveryReport = onCall({ timeoutSeconds: 300 }, withCallerDistrict("getStudentPersistenceRecoveryReport", async (request) => {
  const assignmentId = String(request.data?.assignmentId || "").trim();
  const classId = String(request.data?.classId || "").trim();
  if (!assignmentId || !classId) throw new HttpsError("invalid-argument", "assignmentId and classId are required.");
  const { classSnapshot } = await requireClassTeacher(request, classId);

  const db = getFirestore();
  const [assignmentSnapshot, scheduleSnapshot, roster] = await Promise.all([
    db.collection("assignments").doc(assignmentId).get(),
    getSharedSetting(db, "classSchedule"),
    db.collection("grades").where("classId", "==", classId).limit(RECOVERY_REPORT_STUDENT_LIMIT).get(),
  ]);
  if (!assignmentSnapshot.exists) throw new HttpsError("not-found", "That assignment no longer exists.");
  const assignment = { id: assignmentSnapshot.id, ...assignmentSnapshot.data() };
  if (!studentMatchesAssignmentAudience({ assignment, classId })) {
    throw new HttpsError("failed-precondition", "That assignment is not assigned to this class.");
  }
  const schedule = scheduleSnapshot.exists ? scheduleSnapshot.data() : null;
  const classPeriod = String(classSnapshot.data()?.period || "") || null;

  // One query for the whole class's drafts rather than one per student.
  const draftSnapshot = await db.collection("studentWorkspaceDrafts")
    .where("assignmentId", "==", assignmentId)
    .where("classId", "==", classId)
    .limit(RECOVERY_REPORT_STUDENT_LIMIT)
    .get();
  const drafts = new Map(draftSnapshot.docs.map((snapshot) => {
    const data = snapshot.data() || {};
    return [String(data.studentId || ""), { data, updatedAtMs: millisOf(data.updatedAt) }];
  }));

  const students = roster.docs.filter((snapshot) => snapshot.data()?.status !== "disabled");
  const rows = [];
  for (const snapshot of students) {
    // eslint-disable-next-line no-await-in-loop
    rows.push(await buildStudentRecoveryRow({
      db,
      studentId: snapshot.id,
      gradeData: snapshot.data() || {},
      assignment,
      assignmentId,
      classId,
      schedule,
      classPeriod,
      drafts,
    }));
  }

  return {
    assignmentId,
    assignmentTitle: String(assignment.title || "").slice(0, 200),
    classId,
    generatedAt: Date.now(),
    studentCount: rows.length,
    totals: {
      canonicalAttempted: rows.reduce((total, row) => total + row.canonicalAttempted, 0),
      unaccountedForQuestions: rows.reduce((total, row) => total + row.unaccountedForQuestions, 0),
      recoverableDrafts: rows.reduce((total, row) => total + row.workspaceDraft.recoverableCount, 0),
      // Only devices that can answer per-assignment are counted here. A legacy
      // aggregate is reported separately rather than folded in, because adding
      // it would be the same misattribution at class scale.
      queuedOnDevices: rows.reduce((total, row) => total + row.deviceQueues.reduce(
        (sum, queue) => sum + (queue.assignmentQueueKnown ? queue.queuedGradeBearingForAssignment : 0), 0,
      ), 0),
      devicesWithoutAssignmentBreakdown: rows.reduce((total, row) => total + row.deviceQueues.filter(
        (queue) => !queue.assignmentQueueKnown,
      ).length, 0),
    },
    persistenceHealth: {
      ingestionService: rows.some((row) => row.needsReview.some(
        (item) => item.source === "deviceQueue" && /^callable-(unavailable|permission-denied|deadline-exceeded)/.test(item.reason),
      )) ? "degraded" : "no-reported-transport-error",
      deviceReportingService: rows.some((row) => row.deviceQueues.length) ? "reporting" : "not-yet-reported",
      queuedGradeBearing: rows.reduce((total, row) => total + row.deviceQueues.reduce(
        (sum, queue) => sum + (Number(queue.queuedGradeBearingForAssignment) || 0), 0,
      ), 0),
      oldestQueuedActionAt: rows.reduce((oldest, row) => row.deviceQueues.reduce((value, queue) => {
        const captured = Number(queue.oldestCapturedAt) || null;
        return captured && (!value || captured < value) ? captured : value;
      }, oldest), null),
    },
    students: rows.sort((left, right) => right.unaccountedForQuestions - left.unaccountedForQuestions),
  };
}));

/*
 * ANSWERS THAT ARRIVED AFTER THE CLOSE: THE TEACHER'S LIST, AND THEIR DECISION.
 *
 * A waiting answer goes with its student (lib/lateAnswerClasses.js): it is
 * listed and decided by the teacher of the class the student is in now. Only
 * classes the caller teaches; `noClass` is the students in no class, or in one
 * without a teacher, for the administrator alone. `list` returns what waits
 * (question numbers and times, never a response); `studentIds` names the
 * students a page has in its classes, whose answers may have arrived in
 * another. `decide` counts one class's named answers or does not.
 * Counting runs each through the ordinary path, in the order the student gave
 * them, so attempts, credit and a newer answer are judged as for any
 * submission, by the class the answer was held in; not counting writes only
 * the receipt, which keeps the answer.
 *
 * A student in no class is tied to the administrator by no class, so there the
 * receipt and the student's roster row are each compared with the request's
 * district (lib/lateAnswerClasses.js ofAnotherDistrict): one that names another
 * district is not listed, and is answered as an answer not in the list.
 */
const LATE_ANSWERS_LIST_LIMIT = 2000;
const LATE_ANSWERS_DECIDE_LIMIT = 100;
const LATE_ANSWERS_CLASS_LIMIT = 30;
const LATE_ANSWERS_STUDENT_LIMIT = 2000;

exports.reviewLateAnswers = onCall({ timeoutSeconds: 300 }, withCallerDistrict("reviewLateAnswers", async (request) => {
  const action = String(request.data?.action || "list");
  const classIds = Array.isArray(request.data?.classIds)
    ? [...new Set(request.data.classIds.map((value) => String(value || "").trim()).filter(Boolean))]
    : [];
  const noClass = request.data?.noClass === true;
  if ((!classIds.length && !noClass) || classIds.length > LATE_ANSWERS_CLASS_LIMIT || !["list", "decide"].includes(action)) {
    throw new HttpsError("invalid-argument", `Choose 1 to ${LATE_ANSWERS_CLASS_LIMIT} classes, and an action.`);
  }
  const classId = classIds[0] || null;
  if (action === "decide" && classIds.length + (noClass ? 1 : 0) !== 1) throw new HttpsError("invalid-argument", "Decide one class's answers at a time.");
  const receiptIds = Array.isArray(request.data?.receiptIds)
    ? [...new Set(request.data.receiptIds.map((value) => String(value || "")).filter((value) => value && !value.includes("/")))]
    : [];
  if (action === "decide" && (!receiptIds.length || receiptIds.length > LATE_ANSWERS_DECIDE_LIMIT || typeof request.data?.count !== "boolean")) {
    throw new HttpsError("invalid-argument", `Choose 1 to ${LATE_ANSWERS_DECIDE_LIMIT} answers, and whether they count.`);
  }
  const email = callerEmail(request);
  // The administrator's part of a teacher's callable, so it is asked here and not by requireRootAdmin.
  if (noClass && !(email && (await import("./shared/rolePolicy.mjs")).isRootAdmin(request.auth))) {
    throw new HttpsError("permission-denied", "Only the administrator decides for students in no class.");
  }
  for (const id of classIds) {
    // eslint-disable-next-line no-await-in-loop
    await requireClassTeacher(request, id);
  }
  const db = getFirestore();
  const { assignmentTitles, classesNow, ofAnotherDistrict, waitingReceipts } = require("./lib/lateAnswerClasses");
  const { recordOfAnotherDistrict } = require("./lib/districtSignIn");
  const { DISTRICT_FIELD } = await import("./shared/districtTenancy.mjs");
  const anotherDistricts = (receipts) => ofAnotherDistrict(db, receipts, { isAnother: recordOfAnotherDistrict, districtField: DISTRICT_FIELD });
  const dispositions = await submissionDisposition();
  const lateArrivals = await import("./shared/lateArrivals.mjs");
  const HELD = dispositions.SUBMISSION_DISPOSITION.HELD_FOR_TEACHER;

  if (action === "list") {
    const named = Array.isArray(request.data?.studentIds) ? request.data.studentIds.filter((id) => typeof id === "string") : [];
    const { waiting, truncated } = await waitingReceipts(
      // Only what a row needs: the answer each receipt keeps can be large, and stays unread.
      db.collection(SUBMISSION_RECEIPT_COLLECTION).where("disposition", "==", HELD)
        .select("classId", "studentId", "assignmentId", "questionIndex", "issuedAt", "capturedAt", "closedAt", DISTRICT_FIELD),
      { classIds, studentIds: named.slice(0, LATE_ANSWERS_STUDENT_LIMIT) },
    );
    const classOf = await classesNow(db, waiting.map((entry) => entry.data().studentId), { known: classIds });
    const here = waiting.map((entry) => ({ receiptId: entry.id, data: entry.data(), now: classOf.get(entry.data().studentId)?.classId }))
      .filter(({ now }) => (now === null ? noClass : classIds.includes(now)));
    const elsewhere = await anotherDistricts(here.filter(({ now }) => now === null).map(({ receiptId, data }) => ({ id: receiptId, data })));
    const rows = here.filter(({ receiptId }) => !elsewhere.has(receiptId));
    const titles = await assignmentTitles(db, rows.filter(({ data, now }) => (data.classId || null) !== now).map(({ data }) => data.assignmentId));
    return {
      truncated: truncated || named.length > LATE_ANSWERS_STUDENT_LIMIT || rows.length > LATE_ANSWERS_LIST_LIMIT,
      answers: rows.slice(0, LATE_ANSWERS_LIST_LIMIT).map(({ receiptId, data, now }) => ({
        receiptId,
        classId: now,
        studentId: data.studentId,
        assignmentId: data.assignmentId,
        questionNumber: Number(data.questionIndex) + 1,
        arrivedAt: millisOf(data.issuedAt),
        deviceSaysAt: millisOf(data.capturedAt),
        closedAt: millisOf(data.closedAt),
        // The page may not have an assignment its student was given in another class.
        fromAnotherClass: (data.classId || null) !== now,
        assignmentTitle: titles.get(data.assignmentId) || null,
      })),
    };
  }

  const count = request.data.count;
  const snapshots = await db.getAll(...receiptIds.map((id) => db.collection(SUBMISSION_RECEIPT_COLLECTION).doc(id)));
  // A receipt that waits, or that a teacher has decided: no other receipt is a late answer.
  const mine = snapshots.filter((entry) => entry.exists && (lateArrivals.receiptIsHeld(entry.data()) || entry.data()?.teacherReview));
  const classOf = await classesNow(db, mine.map((entry) => entry.data().studentId), { known: classIds });
  const isHere = (entry) => classOf.get(entry.data().studentId)?.classId === classId;
  if (mine.length !== receiptIds.length || mine.some((entry) => !isHere(entry) && classId && entry.data().classId !== classId)) {
    throw new HttpsError("not-found", "An answer in this list is not from this class. Load the list again.");
  }
  if (!mine.every(isHere)) throw new HttpsError("permission-denied", "A student in this list is no longer in this class.");
  if (!classId && (await anotherDistricts(mine.map((entry) => ({ id: entry.id, data: entry.data() })))).size) {
    throw new HttpsError("not-found", "An answer in this list is not from this class. Load the list again.");
  }

  const serverGradingSettings = (await getSharedSetting(db, "serverGrading")).data() || {};
  const teacherReview = { classId, count, reviewedByEmail: email };
  const ordered = mine.map((entry) => ({ ref: entry.ref, data: entry.data() }))
    .sort((left, right) => (millisOf(left.data.capturedAt) || 0) - (millisOf(right.data.capturedAt) || 0)
      || (millisOf(left.data.issuedAt) || 0) - (millisOf(right.data.issuedAt) || 0));
  const results = [];
  for (const { ref, data } of ordered) {
    let result;
    const reviewedOnRow = classOf.get(data.studentId).onRow;
    try {
      const envelope = count ? lateArrivals.heldEnvelopeOf(data) : null;
      if (envelope) {
        // eslint-disable-next-line no-await-in-loop
        result = await ingestOneSubmission({ db, studentId: data.studentId, envelope, now: Date.now(), serverGradingSettings, teacherReview, reviewedOnRow });
      } else if (count) {
        result = { disposition: lateArrivals.receiptIsHeld(data) ? "unreadable" : dispositions.SUBMISSION_DISPOSITION.DUPLICATE };
      } else {
        // eslint-disable-next-line no-await-in-loop
        result = await db.runTransaction(async (transaction) => {
          const [current, grade] = await transaction.getAll(ref, db.collection("grades").doc(data.studentId));
          if (!lateArrivals.receiptIsHeld(current.data())) return { disposition: dispositions.SUBMISSION_DISPOSITION.DUPLICATE };
          if (authoritativeStudentClassId(grade.data() || {}) !== reviewedOnRow) {
            return { disposition: dispositions.SUBMISSION_DISPOSITION.RETRYABLE, reason: lateArrivals.STUDENT_CHANGED_CLASS_REASON };
          }
          transaction.update(ref, {
            disposition: dispositions.SUBMISSION_DISPOSITION.PERMANENTLY_INVALID,
            reason: lateArrivals.LATE_ARRIVAL_DECLINED_REASON,
            teacherReview: { ...teacherReview, reviewedAt: FieldValue.serverTimestamp() },
          });
          return { disposition: dispositions.SUBMISSION_DISPOSITION.PERMANENTLY_INVALID };
        });
      }
    } catch (error) {
      logger.error("Could not decide a late answer", { classId, studentId: data.studentId, errorMessage: error?.message, errorCode: error?.code ?? null });
      result = { disposition: dispositions.SUBMISSION_DISPOSITION.RETRYABLE };
    }
    results.push({ receiptId: ref.id, disposition: result.disposition, reason: result.reason || null });
  }
  logger.info("Late answers decided", { classId, count, answers: results.length });
  return { classId, count, results };
}));

/*
 * HOW A CLASS DID ON EACH STAGE OF A CALCULATOR TECHNIQUE ITEM.
 *
 * The one server function of the calculator technique trainings
 * (docs/plans/2026-12-17-staar-calculator-technique-trainings.md, section 10
 * item 5). For one assignment and one class the caller teaches, it counts per
 * technique item how many students' server-graded attempts passed each stage
 * (shared/calculatorTechniques/classStageCounts.mjs). It writes nothing and
 * returns counts only: no student's id, name or answer.
 *
 * While CALCULATOR_TECHNIQUES is off it refuses (after asking for a sign-in)
 * before it reads anything.
 * A technique item is not recovered from a draft, so drafts are not read.
 */
const TECHNIQUE_STAGES_STUDENT_LIMIT = 200;

exports.listClassTechniqueStages = onCall(withCallerDistrict("listClassTechniqueStages", async (request) => {
  if (!request.auth?.uid) throw new HttpsError("unauthenticated", "Sign in to see how your class did.");
  const assignmentId = String(request.data?.assignmentId || "").trim();
  const classId = String(request.data?.classId || "").trim();
  if (!assignmentId || !classId) throw new HttpsError("invalid-argument", "assignmentId and classId are required.");
  const { calculatorTechniquesOn } = await import("./shared/learningDesignSwitches.mjs");
  if (!calculatorTechniquesOn()) throw new HttpsError("failed-precondition", "Calculator technique trainings are off.");
  await requireClassTeacher(request, classId);

  // The class's students, asked as a list would be (shared/rosterMembership.mjs).
  const { studentsOfClassFilter } = await import("./shared/rosterMembership.mjs");
  const db = getFirestore();
  const [assignmentSnapshot, roster] = await Promise.all([
    db.collection("assignments").doc(assignmentId).get(),
    db.collection("grades").where(...studentsOfClassFilter(classId)).limit(TECHNIQUE_STAGES_STUDENT_LIMIT + 1).get(),
  ]);
  if (!assignmentSnapshot.exists) throw new HttpsError("not-found", "That assignment no longer exists.");
  const assignment = { id: assignmentSnapshot.id, ...assignmentSnapshot.data() };
  if (!studentMatchesAssignmentAudience({ assignment, classId })) {
    throw new HttpsError("failed-precondition", "That assignment is not assigned to this class.");
  }

  const students = roster.docs
    .slice(0, TECHNIQUE_STAGES_STUDENT_LIMIT)
    .filter((snapshot) => snapshot.data()?.status !== "disabled");
  const gradeDocs = [];
  for (const snapshot of students) {
    // eslint-disable-next-line no-await-in-loop
    gradeDocs.push(await hydrateGradeData({
      db,
      gradeRef: snapshot.ref,
      gradeData: snapshot.data() || {},
      assignmentIds: [assignmentId],
    }));
  }
  const { classTechniqueStageCounts } = await import("./shared/calculatorTechniques/classStageCounts.mjs");
  const counts = classTechniqueStageCounts({
    assignmentId,
    questions: runtimeQuestionsFromAssignment(assignment),
    gradeDocs,
  });
  return {
    assignmentId,
    assignmentTitle: String(assignment.title || "").slice(0, 200),
    classId,
    generatedAt: Date.now(),
    studentCount: counts.students,
    truncated: roster.docs.length > TECHNIQUE_STAGES_STUDENT_LIMIT,
    items: counts.items,
  };
}));

/*
 * WHO FINISHED THE NOTES, for one assignment and one class the caller teaches.
 *
 * A teacher may not read a student's work backup (firestore.rules): it holds
 * all their unfinished answers. This reads it for them (lib/notesProgressStore.js)
 * and answers with counts (shared/classworkNotesProgress.mjs): for each student, not started, started
 * or finished, how many blanks are filled, and how many of those Show me gave.
 * No word, answer or name. It writes nothing. While NOTES_PROGRESS is off it
 * refuses (after asking for a sign-in) before it reads anything.
 */
exports.getClassNotesProgress = onCall(withCallerDistrict("getClassNotesProgress", async (request) => {
  if (!request.auth?.uid) throw new HttpsError("unauthenticated", "Sign in to see who finished the notes.");
  const assignmentId = String(request.data?.assignmentId || "").trim();
  const classId = String(request.data?.classId || "").trim();
  if (!validDocumentId(assignmentId) || !validDocumentId(classId)) throw new HttpsError("invalid-argument", "assignmentId and classId are required.");
  const { notesProgressOn } = await import("./shared/learningDesignSwitches.mjs");
  if (!notesProgressOn()) throw new HttpsError("failed-precondition", "Seeing who finished the notes is off.");
  const { classSnapshot } = await requireClassTeacher(request, classId);
  const inAnotherDistrict = await inAnotherDistrictFor(request.auth);
  if (inAnotherDistrict(classSnapshot)) throw new HttpsError("not-found", "That class no longer exists.");

  const assignmentSnapshot = await getFirestore().collection("assignments").doc(assignmentId).get();
  if (!assignmentSnapshot.exists || inAnotherDistrict(assignmentSnapshot)) throw new HttpsError("not-found", "That assignment no longer exists.");
  const assignment = { id: assignmentSnapshot.id, ...assignmentSnapshot.data() };
  if (!studentMatchesAssignmentAudience({ assignment, classId })) {
    throw new HttpsError("failed-precondition", "That assignment is not assigned to this class.");
  }
  return require("./lib/notesProgressStore").classNotesProgress(getFirestore(), { assignment, classId, inAnotherDistrict, now: Date.now() });
}));

/**
 * Apply workspace-draft recovery for one assignment and class.
 *
 * DRY RUN BY DEFAULT. A draft is a workspace, not an attempt, so turning one
 * into a grade is a teacher's decision made with the list in front of them —
 * `commit: true` is the only way anything is written.
 *
 * What it writes goes through exactly the path an ordinary submission takes:
 * the same server grader, the same attempt policy, the same projections, the
 * same evidence builder, and the same idempotency key discipline. The draft's
 * proven response becomes an ingestion envelope carrying NO record and NO
 * verdict, so correctness is derived here and cannot come from the draft.
 *
 * Only entries the five proofs hold for are eligible; everything else stays
 * exactly where it is and keeps showing up in the report.
 */
exports.applyWorkspaceDraftRecovery = onCall({ timeoutSeconds: 540 }, withCallerDistrict("applyWorkspaceDraftRecovery", async (request) => {
  const assignmentId = String(request.data?.assignmentId || "").trim();
  const classId = String(request.data?.classId || "").trim();
  const commit = request.data?.commit === true;
  const previewTokens = Array.isArray(request.data?.previewTokens)
    ? request.data.previewTokens.map((value) => String(value || "")).filter(Boolean)
    : [];
  if (!assignmentId || !classId) throw new HttpsError("invalid-argument", "assignmentId and classId are required.");
  if (commit && !previewTokens.length) {
    throw new HttpsError("failed-precondition", "Preview this class and assignment before recovering workspace drafts.");
  }
  const { classSnapshot, email } = await requireClassTeacher(request, classId);

  const db = getFirestore();
  const recovery = await workspaceDraftRecovery();
  const { recoveryPreviewToken, previewTokenSetsMatch } = await import("./shared/recoveryPreviewToken.mjs");
  const ingestion = await submissionIngestion();
  const { resolveAuthoritativeClose } = await import("./shared/sectionDeadline.mjs");
  const identity = await studentIdentity();

  const [assignmentSnapshot, scheduleSnapshot] = await Promise.all([
    db.collection("assignments").doc(assignmentId).get(),
    getSharedSetting(db, "classSchedule"),
  ]);
  if (!assignmentSnapshot.exists) throw new HttpsError("not-found", "That assignment no longer exists.");
  const assignment = { id: assignmentSnapshot.id, ...assignmentSnapshot.data() };
  if (secureAssignmentMode(assignment) || assignment.secure === true) {
    throw new HttpsError("failed-precondition", "Secure Test Cycle work is recovered through its own server-authoritative path.");
  }
  if (!studentMatchesAssignmentAudience({ assignment, classId })) {
    throw new HttpsError("failed-precondition", "That assignment is not assigned to this class.");
  }
  const schedule = scheduleSnapshot.exists ? scheduleSnapshot.data() : null;
  const classPeriod = String(classSnapshot.data()?.period || "") || null;
  const questions = runtimeQuestionsFromAssignment(assignment) || [];

  const draftSnapshot = await db.collection("studentWorkspaceDrafts")
    .where("assignmentId", "==", assignmentId)
    .where("classId", "==", classId)
    .limit(RECOVERY_REPORT_STUDENT_LIMIT)
    .get();

  const proposals = [];
  for (const snapshot of draftSnapshot.docs) {
    const draft = snapshot.data() || {};
    const studentId = String(draft.studentId || "");
    if (!studentId) continue;
    // eslint-disable-next-line no-await-in-loop
    const gradeSnapshot = await db.collection("grades").doc(studentId).get();
    if (!gradeSnapshot.exists) continue;
    const gradeData = gradeSnapshot.data() || {};
    if (String(gradeData.classId || "") !== classId) continue;
    const tracker = gradeData?.gradesByAssignment?.[assignmentId] || {};
    const savedAtMs = millisOf(draft.updatedAt);
    // eslint-disable-next-line no-await-in-loop
    const overrideRef = await studentOverrideRef(db, studentId, assignmentId);
    // eslint-disable-next-line no-await-in-loop
    const privateOverride = privateOverrideFrom(overrideRef ? await overrideRef.get() : null);

    const assessment = recovery.assessWorkspaceDraftDocument({
      document: draft,
      documentSavedAtMs: savedAtMs,
      resolveQuestion: (entry) => questions[Number(entry.questionIndex)] || null,
      resolveCanonicalRecord: (entry) => tracker?.[String(entry.questionIndex)] ?? tracker?.[entry.questionIndex] ?? null,
      resolveCloseAt: (entry) => resolveAuthoritativeClose({
        assignment,
        activityRole: questions[Number(entry.questionIndex)]?.activityRole || "classwork",
        schedule,
        classId,
        classPeriod,
        nowValue: savedAtMs || Date.now(),
        studentId,
        studentProfile: gradeData?.profile || null,
        privateOverride,
      }).closesAtMs,
    });

    assessment.recoverable.forEach((entry) => {
      const question = questions[Number(entry.questionIndex)] || null;
      const proposal = {
        studentId,
        // Real name or null — never the id (resolved by studentId on screen).
        studentName: identity.studentNameForStorage(studentIdentityRecord(identity, studentId, gradeData))?.slice(0, 180) || null,
        questionIndex: Number(entry.questionIndex),
        questionNumber: Number(entry.questionIndex) + 1,
        questionId: question?.questionId || question?.id || null,
        activityRole: question?.activityRole || "classwork",
        draftKey: entry.key,
        savedAt: entry.documentSavedAtMs,
        academicOccurredAt: entry.documentSavedAtMs,
        closesAt: entry.closesAtMs,
        qualificationReason: "Complete response saved on the server before the section closed; no canonical attempt exists.",
        canonicalStatus: "No canonical attempt",
        proposedResult: entry.proposedResult || "Server can grade this response",
        // The ONE thing that makes this idempotent across re-runs: the same
        // draft entry always proposes the same submission id, so a second
        // commit finds it already canonical and writes nothing.
        actionId: `draft-recovery:${snapshot.id}:${entry.key}`.slice(0, 200),
        envelope: ingestion.buildSubmissionEnvelope({
          actionId: `draft-recovery:${snapshot.id}:${entry.key}`.slice(0, 200),
          kind: "ordinarySubmission",
          studentId,
          assignmentId,
          questionIndex: Number(entry.questionIndex),
          questionId: question?.questionId || question?.id || null,
          variantIndex: Number(entry.variantIndex) || 0,
          activityRole: question?.activityRole || "classwork",
          capturedAt: entry.documentSavedAtMs,
          previousTotalAttempts: 0,
          // No record and no verdict. The server grades the raw response.
          record: null,
          response: entry.response,
        }),
      };
      proposal.previewToken = recoveryPreviewToken({
        studentId,
        assignmentId,
        classId,
        questionIndex: proposal.questionIndex,
        questionId: proposal.questionId,
        variantIndex: proposal.envelope.variantIndex,
        draftKey: proposal.draftKey,
        savedAt: proposal.savedAt,
        response: proposal.envelope.response,
        closesAt: proposal.closesAt,
      });
      proposals.push(proposal);
    });
  }

  if (!commit) {
    return {
      assignmentId,
      classId,
      committed: false,
      proposalCount: proposals.length,
      proposals: proposals.map(({ envelope: _envelope, ...rest }) => rest),
    };
  }

  // A commit is bounded to the exact server-issued proposal identities the UI
  // just displayed. Reassessment above still wins: stale/newer attempts simply
  // disappear and can never be overwritten.
  const currentTokens = proposals.map((proposal) => proposal.previewToken);
  if (!previewTokenSetsMatch(previewTokens, currentTokens)) {
    throw new HttpsError("failed-precondition", "The preview is stale. Run draft recovery preview again.");
  }

  // Platform switches for server grading (settings/serverGrading), read once:
  // a recovered response is ingested as any submission is.
  const serverGradingSettings = (await getSharedSetting(db, "serverGrading")).data() || {};
  const applied = [];
  for (const proposal of proposals) {
    try {
      // eslint-disable-next-line no-await-in-loop
      const receipt = await ingestOneSubmission({
        db,
        studentId: proposal.studentId,
        envelope: { ...proposal.envelope, studentId: proposal.studentId },
        now: Date.now(),
        serverGradingSettings,
        historySource: "draft-recovery",
      });
      applied.push({ ...receipt, studentId: proposal.studentId, draftKey: proposal.draftKey });
    } catch (error) {
      logger.error("Could not apply a workspace draft recovery", {
        assignmentId, classId, studentId: proposal.studentId, draftKey: proposal.draftKey, message: error.message,
      });
      applied.push({
        actionId: proposal.actionId,
        studentId: proposal.studentId,
        draftKey: proposal.draftKey,
        disposition: "retryable",
        reason: `recovery-error:${String(error.message || "unknown").slice(0, 120)}`,
      });
    }
  }
  logger.info("Workspace draft recovery committed", { assignmentId, classId, by: email, applied: applied.length });
  return { assignmentId, classId, committed: true, proposalCount: proposals.length, applied };
}));



/**
 * Grade Transfer / TEAMS boundary.
 *
 * Client-side Firestore rules are intentionally not used for this workflow.
 * The server validates teacher-of-record access, freezes export snapshots, and
 * returns only the small audit projection the Grade Transfer Center needs.
 */
function normalizeTeamsSisStudentId(value) {
  const cleaned = String(value ?? "").trim();
  if (!/^\d{1,20}$/.test(cleaned)) {
    throw new HttpsError("invalid-argument", "SIS Student ID must contain digits only.");
  }
  return cleaned;
}

function serializableGradeTransferDate(value) {
  if (!value) return null;
  if (typeof value.toDate === "function") return value.toDate().toISOString();
  const date = value instanceof Date ? value : new Date(value);
  return Number.isFinite(date.getTime()) ? date.toISOString() : null;
}

async function gradeTransferClassAuthority(db, request, classId) {
  const cleanClassId = String(classId || "").trim();
  if (!cleanClassId) throw new HttpsError("invalid-argument", "classId is required.");
  const snapshot = await db.collection(CLASS_COLLECTION).doc(cleanClassId).get();
  if (!snapshot.exists) throw new HttpsError("not-found", "That class no longer exists.");
  const email = callerEmail(request);
  const isRootAdmin = request.auth?.token?.rootAdmin === true && authLib.isRootAdminEmail(email);
  const teacherOfRecord = String(snapshot.data()?.teacherOfRecord || "").trim().toLowerCase();
  if (!isRootAdmin && (!email || teacherOfRecord !== email)) {
    throw new HttpsError("permission-denied", "Only the teacher of record for this class can use Grade Transfer.");
  }
  return { classId: cleanClassId, email, isRootAdmin, classData: snapshot.data() || {} };
}

exports.listGradeTransferState = onCall(withCallerDistrict("listGradeTransferState", async (request) => {
  await requireTeacher(request);
  const db = getFirestore();
  const classIds = [...new Set(
    (Array.isArray(request.data?.classIds) ? request.data.classIds : [])
      .map((value) => String(value || "").trim())
      .filter(Boolean),
  )];
  if (classIds.length > 20) throw new HttpsError("invalid-argument", "Too many classes requested at once.");

  await Promise.all(classIds.map((classId) => gradeTransferClassAuthority(db, request, classId)));

  // The gradebook needs only "which students have Practice excused"; it asks
  // for that alone rather than every transfer snapshot of the class.
  const practicePassesOnly = request.data?.practicePassesOnly === true;
  const [snapshotGroups, redemptionGroups] = await Promise.all([
    practicePassesOnly
      ? Promise.resolve([])
      : Promise.all(classIds.map((classId) => db.collection("gradeTransferSnapshots").where("classId", "==", classId).get())),
    Promise.all(classIds.map((classId) => db.collection("classPointRewardRedemptions").where("classId", "==", classId).get())),
  ]);

  const redemptions = redemptionGroups.flatMap((group) => group.docs.map((entry) => entry.data() || {}));
  const rowsOf = (data) => (Array.isArray(data?.rows) ? data.rows : []);
  // A stored transfer lists the class as it was. Students with another teacher
  // now are left out of the answer; the stored record is not changed.
  const email = callerEmail(request);
  const isRootAdmin = request.auth?.token?.rootAdmin === true && authLib.isRootAdminEmail(email);
  const taught = isRootAdmin ? null : await studentsTaughtNow(db, email, [
    ...snapshotGroups.flatMap((group) => group.docs.flatMap((entry) => rowsOf(entry.data()).map((row) => row?.studentId))),
    ...redemptions.map((value) => value.studentId),
  ]);
  const shown = (studentId) => !taught || taught.has(String(studentId || ""));

  const snapshots = snapshotGroups.flatMap((group) => group.docs.map((entry) => {
    const data = entry.data() || {};
    return {
      id: entry.id,
      ...data,
      ...(Array.isArray(data.rows) ? { rows: data.rows.filter((row) => shown(row?.studentId)) } : {}),
      createdAt: serializableGradeTransferDate(data.createdAt),
      uploadConfirmedAt: serializableGradeTransferDate(data.uploadConfirmedAt),
    };
  }));
  const practicePassKeys = [...new Set(redemptions
    .filter((value) => value.rewardCode === "practicePass" && value.status === "redeemed" && shown(value.studentId))
    .map((value) => `${String(value.studentId || "")}__${String(value.classId || "")}__${String(value.assignmentId || "")}`)
    .filter((value) => !value.startsWith("__")))];

  return { snapshots, practicePassKeys };
}));

// The most rows one Grade Transfer snapshot may hold: far above a class roster.
const GRADE_TRANSFER_MAX_ROWS = 300;

exports.persistGradeTransferSnapshot = onCall(withCallerDistrict("persistGradeTransferSnapshot", async (request) => {
  await requireTeacher(request);
  const db = getFirestore();
  const input = request.data?.snapshot || {};
  const transferId = String(input.transferId || "").trim();
  if (!/^transfer_[A-Za-z0-9_-]{1,120}$/.test(transferId)) {
    throw new HttpsError("invalid-argument", "Invalid transfer snapshot id.");
  }
  const classId = String(input.classId || "").trim();
  const assignmentId = String(input.assignmentId || "").trim();
  if (!assignmentId) throw new HttpsError("invalid-argument", "assignmentId is required.");
  const sectionKey = String(input.sectionKey || "").trim().toLowerCase();
  if (sectionKey && !["warmup", "classwork", "practice", "dol"].includes(sectionKey)) {
    throw new HttpsError("invalid-argument", "Invalid Grade Transfer section.");
  }
  const sectionLabel = String(input.sectionLabel || "").trim().slice(0, 80);
  const authority = await gradeTransferClassAuthority(db, request, classId);

  const inputRows = Array.isArray(input.rows) ? input.rows : [];
  if (inputRows.length > GRADE_TRANSFER_MAX_ROWS) {
    throw new HttpsError("invalid-argument", `A Grade Transfer snapshot holds at most ${GRADE_TRANSFER_MAX_ROWS} rows.`);
  }
  // Only this class's own students: a row for anyone else is dropped.
  const rosterSnapshot = await db.collection("grades").where("classId", "==", classId).select().get();
  const roster = new Set(rosterSnapshot.docs.map((entry) => entry.id));
  const rows = inputRows.filter((row) => roster.has(String(row?.studentId || "").trim())).map((row) => {
    const grade = Number(row?.grade);
    if (!Number.isInteger(grade) || grade < 0 || grade > 100) {
      throw new HttpsError("invalid-argument", "Every TEAMS grade must be a whole number from 0 to 100.");
    }
    return {
      studentId: String(row?.studentId || "").trim().slice(0, 320),
      sisStudentId: normalizeTeamsSisStudentId(row?.sisStudentId),
      grade,
      gradeVersion: String(row?.gradeVersion || "").trim().slice(0, 240),
    };
  });
  if (!rows.length) throw new HttpsError("failed-precondition", "There are no valid finalized rows to export.");

  const withheld = (Array.isArray(input.withheld) ? input.withheld : []).slice(0, 500).map((row) => ({
    studentId: String(row?.studentId || "").trim().slice(0, 320),
    name: String(row?.name || "").trim().slice(0, 180),
    reason: String(row?.reason || "").trim().slice(0, 180),
    deadline: row?.deadline ? String(row.deadline).slice(0, 80) : null,
  }));
  const snapshot = {
    transferId,
    teacherUid: request.auth.uid,
    teacherEmail: authority.email,
    classId,
    assignmentId,
    assignmentTitle: String(input.assignmentTitle || "Untitled assignment").trim().slice(0, 240),
    sectionKey: sectionKey || null,
    sectionLabel: sectionLabel || null,
    exportKind: input.exportKind === "delta" ? "delta" : "initial",
    rows,
    withheld,
    fileName: String(input.fileName || "").trim().slice(0, 240),
    packageId: String(input.packageId || "").trim().slice(0, 160),
    schemaVersion: sectionKey ? 2 : 1,
  };

  const ref = db.collection("gradeTransferSnapshots").doc(transferId);
  const stamp = await districtStampFor(request.auth);
  await db.runTransaction(async (transaction) => {
    const existing = await transaction.get(ref);
    if (existing.exists) {
      const data = existing.data() || {};
      if (
        data.classId !== classId
        || data.assignmentId !== assignmentId
        || String(data.sectionKey || "") !== sectionKey
        || JSON.stringify(data.rows || []) !== JSON.stringify(rows)
      ) {
        throw new HttpsError("already-exists", "Transfer id already belongs to a different immutable snapshot.");
      }
      return;
    }
    transaction.set(ref, stamp(ref, { ...snapshot, createdAt: FieldValue.serverTimestamp() }, { stored: existing }));
  });
  return { transferId };
}));

exports.confirmGradeTransferUploaded = onCall(withCallerDistrict("confirmGradeTransferUploaded", async (request) => {
  await requireTeacher(request);
  const db = getFirestore();
  const transferId = String(request.data?.transferId || "").trim();
  if (!transferId) throw new HttpsError("invalid-argument", "transferId is required.");
  const ref = db.collection("gradeTransferSnapshots").doc(transferId);
  const existing = await ref.get();
  if (!existing.exists) throw new HttpsError("not-found", "Export snapshot was not found.");
  const data = existing.data() || {};
  const authority = await gradeTransferClassAuthority(db, request, data.classId);

  if (!data.uploadConfirmedAt) {
    await ref.update({
      uploadConfirmedAt: FieldValue.serverTimestamp(),
      uploadConfirmedByUid: request.auth.uid,
      uploadConfirmedByEmail: authority.email,
    });
  }
  return { transferId, confirmed: true };
}));

/*
 * Frontline TEAMS sync (route E, #612/#613). MathMaster's server holds the
 * targets, the ledger and the plan; the teacher's Chrome extension, signed in
 * to TEAMS, applies each batch through TEAMS's own pages and reports what it
 * read back. No district credential reaches MathMaster. The engine and every
 * input check are pure and shared: functions/shared/teamsSyncEngine.mjs and
 * functions/shared/teamsSyncServer.mjs. These callables only authorize, load
 * and store. Collections (server-only in firestore.rules):
 *   teamsSyncClasses/{classId}   linked TEAMS sections, the leased batch, last step
 *   teamsSyncTargets/{docId}     what Grade Transfer published to send, per lesson section
 *   teamsSyncLedger/{docId}      what MathMaster wrote to TEAMS, per lesson section and TEAMS section
 */
let teamsSyncServerModule = null;
// The gradebook connector's module is behind gradebookSync whoever loads it:
// a callable hands over its caller, whose district's switch it is.
const teamsSyncServer = async (auth) => {
  await requireDistrictFeature("gradebookSync", auth);
  return loadTeamsSyncServer();
};
// For the scheduled job alone, which has no caller and has asked
// districtFeatureEnabled itself.
const loadTeamsSyncServer = async () => {
  if (!teamsSyncServerModule) teamsSyncServerModule = await import("./shared/teamsSyncServer.mjs");
  return teamsSyncServerModule;
};
// A ledger key carries a TEAMS section ("15001/05"), which a document id cannot.
const teamsSyncDocId = (classId, key) => `${classId}~${require("node:crypto").createHash("sha256").update(`${classId}|${key}`).digest("hex").slice(0, 40)}`;
const teamsSyncInput = (module, fn) => {
  try {
    return fn();
  } catch (error) {
    if (error instanceof module.TeamsSyncInputError) throw new HttpsError("invalid-argument", error.message);
    throw error;
  }
};
// Firestore refuses undefined; the engine's objects are plain JSON.
const teamsSyncPlain = (value) => JSON.parse(JSON.stringify(value ?? null));

exports.setTeamsSyncSections = onCall(withCallerDistrict("setTeamsSyncSections", async (request) => {
  await requireTeacher(request);
  const db = getFirestore();
  const module = await teamsSyncServer(request.auth);
  const authority = await gradeTransferClassAuthority(db, request, request.data?.classId);
  const sections = teamsSyncInput(module, () => module.normalizeTeamsSections(request.data?.sections));
  // THE CAPABILITIES ARE THE CLASS'S OWN, never the request's (review round 2
  // of #728). Grade Export never sends them, so taking them from the request
  // turned extra credit writes off whenever a teacher edited the linked
  // sections, and a hand-made call could turn them on. Only the owner sets
  // them (by hand, on the class document); this keeps what is stored.
  let capabilities = null;
  const ref = db.collection("teamsSyncClasses").doc(authority.classId);
  const stamp = await districtStampFor(request.auth);
  await db.runTransaction(async (transaction) => {
    const existing = (await transaction.get(ref)).data() || {};
    capabilities = teamsSyncInput(module, () => module.normalizeTeamsCapabilities(existing.capabilities || null));
    const pairs = Number(existing.targetCount || 0) * Math.max(1, sections.length);
    if (pairs > module.TEAMS_SYNC_LIMITS.targetSectionPairs) {
      throw new HttpsError("failed-precondition", "Publish fewer lesson sections before linking another TEAMS section.");
    }
    // A section no longer linked keeps no mirror or copy of its grades.
    const linked = new Set(sections.map((entry) => entry.sectionRef));
    (existing.sections || []).filter((entry) => !linked.has(entry.sectionRef))
      .forEach((entry) => {
        transaction.delete(teamsSyncMirrorDoc(ref, authority.classId, entry.sectionRef));
        transaction.delete(teamsGradebookCopyDoc(ref, authority.classId, entry.sectionRef));
        transaction.delete(teamsReportCardDoc(ref, authority.classId, entry.sectionRef));
      });
    transaction.set(ref, stamp(ref, {
      classId: authority.classId,
      teacherOfRecord: authority.email,
      sections,
      // Stored as read: a class with none gets the defaults (writes off).
      capabilities: existing.capabilities || capabilities,
      // A batch leased against the old sections must not be completed.
      issued: null,
      updatedAt: FieldValue.serverTimestamp(),
      updatedByUid: request.auth.uid,
    }, { stored: existing }), { merge: true });
  });
  return { classId: authority.classId, sections, capabilities };
}));

/**
 * Validate and store one class's published targets, replacing its set. Used
 * by "Send current grades" (publishTeamsSyncTargets) and by the scheduled
 * publish, which build them with the same code. A row is kept only when its
 * student is on this class's roster under that district ID, and no other
 * student of this teacher carries that district ID (teamsRosterIndex,
 * normalizeTeamsTargets). A target that has not changed is not rewritten:
 * the schedule runs every 30 minutes and most runs change nothing.
 *
 * UNDER REVIEW (owner 2026-12-03): here, and only here, a row learns that its
 * student's work on that assignment is marked for integrity review and not
 * closed (`holdRaise`). The class's review events are read from the
 * teacher's support log each time, so both ways of publishing see them and
 * nothing is copied that could drift. If they cannot be read, nothing is
 * published: the class keeps the targets it had.
 *
 * MAKE-UP RULES (owner 2026-12-03, functions/shared/teamsMakeupRules.mjs):
 * here, and only here, a rule the teacher set to "Raise the grade" changes
 * what is stored to send. A lesson's row takes the higher of its grade and
 * the make-up score held to the cap. A TEAMS assignment the teacher made by
 * hand gets a row only for a student whose TEAMS grade is a number below
 * that; its original is read from the stored gradebook copy, and the copies
 * are read only when the class has such a rule. Each raise on a lesson is
 * recorded on the class (`makeupRaised`) and kept from then on. A class with
 * no raise rule and none on record stores exactly what it stored before.
 */
async function writeTeamsSyncTargets({ db, module, classId, email, teacherOfRecord = email, targetsInput, publishedBy, walkDistrict = null }) {
  const classRef = db.collection("teamsSyncClasses").doc(classId);
  const recordsOf = (snapshot) => snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() }));
  // The teacher's whole roster, whoever is publishing (a root administrator
  // publishes for the class's teacher of record).
  const rosterEmail = String(teacherOfRecord || "").trim().toLowerCase();
  const [classState, members, teacherRoster, redemptions] = await Promise.all([
    classRef.get().then((snapshot) => snapshot.data() || {}),
    // `mergedInto`: an account combined into another holds no district ID
    // (studentDistrictId.mjs isMergedStudentRecord), so teamsRosterIndex skips it.
    // A scheduled pass with scopeJobWalks on names the district too, so the guard counts the read (decision 6).
    db.collection("grades").where("classId", "==", classId).select(...withDistrictField(["sisStudentId", "mergedInto"], walkDistrict)).get(),
    rosterEmail
      ? db.collection("grades").where("assignedTeacherEmail", "==", rosterEmail).select(...withDistrictField(["sisStudentId", "mergedInto"], walkDistrict)).get()
      : Promise.resolve({ docs: [] }),
    // The class's Practice Pass uses, read here and never taken from the
    // browser: a Grade Export tab opened before the teacher undid a pass
    // still marks it (review of #690). One query, as the schedule reads them.
    db.collection("classPointRewardRedemptions").where("classId", "==", classId).get(),
  ]);
  const activeUses = module.teamsPracticePassActiveUses({ classId, redemptions: redemptions.docs.map((entry) => entry.data()) });
  const roster = module.teamsRosterIndex(recordsOf(members), { sharedWith: recordsOf(teacherRoster) });
  const { targets: categorized, droppedRows } = teamsSyncInput(module, () => module.normalizeTeamsTargets({
    targets: targetsInput,
    classId,
    roster,
    sectionCount: (classState.sections || []).length || 1,
    // DAILY OR TEST: the teacher's stored choice, never the category a
    // browser sent (setTeamsSyncCategory). A lesson with none keeps its own.
    categories: classState.categories || null,
  }));

  // A WAIVED REVIEW (review of #739): read from each student's Test Cycle
  // record, never only from the grade projection the builder saw, so a waiver
  // given before the projection carried it is honoured before any Unit Test
  // Review grade is stored (teamsSyncServer.mjs applyTeamsReviewWaivers).
  // A failed read stops the publish: the class keeps the targets it had.
  const { readTeamsReviewWaivers } = require("./lib/teamsSyncReviewWaivers");
  const waiverRecords = await readTeamsReviewWaivers(db, module.teamsReviewWaiverRecordIds({ classId, targets: categorized }));
  const normalized = module.applyTeamsReviewWaivers({ classId, targets: categorized, waived: module.teamsReviewWaivedRecordIds(waiverRecords) });

  const { readClassIntegrityReviewEvents } = require("./lib/teamsSyncReviewHolds");
  const reviews = module.openIntegrityReviews(await readClassIntegrityReviewEvents(db, classId, module.INTEGRITY_REVIEW_EVENT_KINDS));
  // THE PRACTICE PASS (owner 2026-12-04, functions/shared/teamsPracticePass.mjs):
  // here, and only here, a used pass becomes a 100 on that Practice in TEAMS,
  // unless the class's switch says "excused". Before the review holds and the
  // make-up rules, so both see the row; a pass under review stays excused.
  // The stored gradebook copies: for a make-up rule on a hand-made TEAMS
  // assignment, and for a new pass, to record the TEAMS grade the student had
  // before it (so an undo never leaves them below it). Read only when needed.
  const makeupCopySections = module.teamsMakeupCopySections(classState);
  const passCopySections = module.teamsPracticePassCopySections({ classId, classState, targets: normalized, activeUses });
  const copySections = [...new Set([...makeupCopySections, ...passCopySections])];
  const copySnapshots = copySections.length
    ? await db.getAll(...copySections.map((sectionRef) => teamsGradebookCopyDoc(classRef, classId, sectionRef)))
    : [];
  const copyOf = new Map(copySections.map((sectionRef, index) => [
    sectionRef, copySnapshots[index]?.exists ? module.parseTeamsGradebookCopy(copySnapshots[index].data()?.copy) : null,
  ]));
  const copiesFor = (sections) => Object.fromEntries(sections.map((sectionRef) => [sectionRef, copyOf.get(sectionRef) || null]));
  // A pass's grade, once given, is recorded (passRaised) and never taken back
  // down; a new one is given only once the lesson has closed.
  // A mark counts only for a use the server read as active (activeUses).
  const passes = module.applyTeamsPracticePassGrades({ classId, classState, targets: normalized, activeUses, reviews, copies: copiesFor(passCopySections), at: new Date().toISOString() });
  const held = module.applyIntegrityReviewHolds({ classId, targets: passes.targets, reviews });

  // Replace this class's published set: a lesson section no longer published
  // stops being synced (its ledger stays, so TEAMS values stay recognised).
  const existing = await db.collection("teamsSyncTargets").where("classId", "==", classId).get();

  const makeup = module.applyTeamsMakeupRules({
    classId,
    classState,
    targets: held,
    copies: copiesFor(makeupCopySections),
    roster,
    previous: existing.docs.map((entry) => entry.data()?.target).filter(Boolean),
    maxTargets: Math.max(1, Math.floor(module.TEAMS_SYNC_LIMITS.targetSectionPairs / Math.max(1, (classState.sections || []).length))),
  });
  const targets = makeup.targets;
  const stored = new Map(existing.docs.map((entry) => [entry.id, JSON.stringify(entry.data()?.target ?? null)]));
  const keep = new Set(targets.map((target) => teamsSyncDocId(classId, target.key)));
  const changed = targets.filter((target) => stored.get(teamsSyncDocId(classId, target.key)) !== JSON.stringify(teamsSyncPlain(target)));
  const removed = existing.docs.filter((entry) => !keep.has(entry.id));
  const anyChange = changed.length > 0 || removed.length > 0 || Number(classState.targetCount || 0) !== targets.length;
  const stamp = await districtStampFor();
  const writes = [
    ...changed.map((target) => (batch) => batch.set(
      db.collection("teamsSyncTargets").doc(teamsSyncDocId(classId, target.key)),
      stamp(db.collection("teamsSyncTargets").doc(teamsSyncDocId(classId, target.key)), { classId, key: target.key, target: teamsSyncPlain(target), publishedAt: FieldValue.serverTimestamp(), publishedBy }),
    )),
    ...removed.map((entry) => (batch) => batch.delete(entry.ref)),
    (batch) => batch.set(classRef, stamp(classRef, {
      classId,
      teacherOfRecord: email,
      targetCount: targets.length,
      targetsCheckedAt: FieldValue.serverTimestamp(),
      targetsCheckedBy: publishedBy === "schedule" ? "schedule" : "teacher",
      ...(anyChange ? { targetsPublishedAt: FieldValue.serverTimestamp() } : {}),
    }, { stored: classState }), { merge: true }),
    // The record of raises given, so a grade a rule raised is never lowered
    // by a later change of setting (teamsMakeupRules.mjs). Replaced whole,
    // after the set above has made sure the class document exists.
    ...(makeup.raisedChanged ? [(batch) => batch.update(classRef, { makeupRaised: teamsSyncPlain(makeup.makeupRaised), makeupRaisedBy: teamsSyncPlain(makeup.makeupRaisedBy) })] : []),
    // The record of grades Practice Passes gave (teamsPracticePass.mjs): a
    // pass's grade is never lowered by a later change. Written entry by
    // entry, so two publishes at once never overwrite each other's entries.
    ...(passes.passRaisedChanged ? [(batch) => batch.update(classRef, ...passes.passRaisedChanges.flatMap((change) => [
      new FieldPath("passRaised", change.targetKey, change.studentId),
      change.entry ? teamsSyncPlain(change.entry) : FieldValue.delete(),
    ]))] : []),
  ];
  for (let index = 0; index < writes.length; index += 400) {
    const batch = db.batch();
    writes.slice(index, index + 400).forEach((write) => write(batch));
    // eslint-disable-next-line no-await-in-loop
    await batch.commit();
  }
  return {
    classId, published: targets.length, changed: changed.length, removed: removed.length, droppedRows, reviewHolds: reviews.length,
    // What the class's make-up rules did: grades raised on lessons, raises
    // waiting on a review, raises for hand-made TEAMS assignments, and the
    // rules that could not be applied (ids and a reason only).
    makeupRules: { raised: makeup.raised, waiting: makeup.waiting, handMade: makeup.handMade, skipped: makeup.skipped.slice(0, 50) },
    // What the class's Practice Passes did: Practice rows at 100, whole-lesson
    // grades raised, and passes waiting on an integrity review (counts only).
    practicePasses: { grade: module.teamsPracticePassGrade(classState), hundreds: passes.hundreds, raised: passes.raised, waiting: passes.waiting, kept: passes.kept, released: passes.released, recordFull: passes.recordFull },
  };
}

exports.publishTeamsSyncTargets = onCall(withCallerDistrict("publishTeamsSyncTargets", async (request) => {
  await requireTeacher(request);
  const db = getFirestore();
  const module = await teamsSyncServer(request.auth);
  const authority = await gradeTransferClassAuthority(db, request, request.data?.classId);
  return writeTeamsSyncTargets({
    db, module, classId: authority.classId, email: authority.email, teacherOfRecord: authority.classData.teacherOfRecord,
    targetsInput: request.data?.targets, publishedBy: request.auth.uid,
  });
}));

/*
 * Every linked class's TEAMS sync grades, rebuilt on the server with the
 * builder Grade Export runs (functions/lib/teamsSyncScheduledTargets.js), so
 * the extension in the teacher's TEAMS tab always has current grades without
 * anyone pressing "Send current grades". School hours, Central time.
 */
exports.publishTeamsSyncTargetsOnSchedule = onSchedule({
  schedule: "every 30 minutes from 06:00 to 22:00",
  timeZone: "America/Chicago",
  timeoutSeconds: 300,
}, withEachDistrict("publishTeamsSyncTargetsOnSchedule", undefined, async () => {
  if (!(await districtFeatureEnabled("gradebookSync"))) return runIsOff();
  const db = getFirestore();
  const module = await loadTeamsSyncServer();
  const { publishScheduledTeamsSyncTargets } = require("./lib/teamsSyncScheduledTargets");
  // With scopeJobWalks on, this district's classes only (the jobs design, decision 1).
  const walkDistrict = await jobWalkDistrict();
  const result = await publishScheduledTeamsSyncTargets({
    db,
    logger,
    publish: ({ classId, email, targetsInput, publishedBy }) => writeTeamsSyncTargets({ db, module, classId, email, targetsInput, publishedBy, walkDistrict }),
    walkDistrict,
  });
  countRun(() => ({ published: result.published.length, skipped: result.skipped.length, failed: result.failed.length }));
  logger.info("TEAMS sync scheduled publish", {
    builder: result.builder,
    published: result.published.map((entry) => ({ classId: entry.classId, targets: entry.published, changed: entry.changed, droppedRows: entry.droppedRows, reviewHolds: entry.reviewHolds, makeupRules: entry.makeupRules, practicePasses: entry.practicePasses })),
    skipped: result.skipped,
    failed: result.failed,
  });
}));

/*
 * The gradebook mirror's documents: one per linked TEAMS section, in a
 * server-only subcollection of the class, each replaced whole. Too large a
 * section keeps no grades and says so, rather than failing the sync.
 */
const teamsSyncMirrorDoc = (classRef, classId, sectionRef) => classRef.collection("mirror").doc(teamsSyncDocId(classId, sectionRef));
function writeTeamsSyncMirror({ transaction, module, classRef, classId, mirror, preview, stamp }) {
  Object.entries(mirror || {}).forEach(([sectionRef, value]) => {
    const json = module.serializeTeamsMirror(value);
    transaction.set(teamsSyncMirrorDoc(classRef, classId, sectionRef), stamp(teamsSyncMirrorDoc(classRef, classId, sectionRef), {
      classId, sectionRef, readAt: value.readAt, preview: preview === true,
      mirror: json || "", tooLarge: !json, updatedAt: FieldValue.serverTimestamp(),
    }));
  });
}

/*
 * The TEAMS gradebook copy (teamsGradebookCopy.mjs): every assignment, grade
 * and TEAMS average one section showed, beside the mirror in the same
 * server-only place, one document per section, replaced whole.
 */
const teamsGradebookCopyDoc = (classRef, classId, sectionRef) => classRef.collection("gradebook").doc(teamsSyncDocId(classId, sectionRef));
/*
 * The TEAMS report card copy (teamsReportCardCopy.mjs, "the long game",
 * 2026-12-05): each student's posted MP1-MP6, EX1, S1, EX2, SM2 and F, one
 * document per linked section, server-only like the gradebook copy.
 */
const teamsReportCardDoc = (classRef, classId, sectionRef) => classRef.collection("reportCard").doc(teamsSyncDocId(classId, sectionRef));
function writeTeamsGradebookCopies({ transaction, module, classRef, classId, copies, preview, stamp }) {
  Object.entries(copies || {}).forEach(([sectionRef, value]) => {
    const json = module.serializeTeamsGradebookCopy(value);
    transaction.set(teamsGradebookCopyDoc(classRef, classId, sectionRef), stamp(teamsGradebookCopyDoc(classRef, classId, sectionRef), {
      classId, sectionRef, readAt: value.readAt, preview: preview === true,
      copy: json || "", tooLarge: !json, updatedAt: FieldValue.serverTimestamp(),
    }));
  });
}

/*
 * The gradebook mirror for Grade Export: what TEAMS showed for each linked
 * section at the last preview or sync (teamsSyncMirror.mjs), and what the
 * teacher chose to sync.
 */
exports.getTeamsSyncMirror = onCall(withCallerDistrict("getTeamsSyncMirror", async (request) => {
  await requireTeacher(request);
  const db = getFirestore();
  const module = await teamsSyncServer(request.auth);
  const authority = await gradeTransferClassAuthority(db, request, request.data?.classId);
  const classRef = db.collection("teamsSyncClasses").doc(authority.classId);
  const classState = (await classRef.get()).data() || {};
  const sections = classState.sections || [];
  const snapshots = sections.length
    ? await db.getAll(...sections.flatMap((entry) => [
      teamsSyncMirrorDoc(classRef, authority.classId, entry.sectionRef),
      teamsGradebookCopyDoc(classRef, authority.classId, entry.sectionRef),
    ]))
    : [];
  const parsed = sections.map((entry, index) => ({
    mirror: snapshots[index * 2]?.exists ? module.parseTeamsMirror(snapshots[index * 2].data()?.mirror) : null,
    copy: snapshots[index * 2 + 1]?.exists ? module.parseTeamsGradebookCopy(snapshots[index * 2 + 1].data()?.copy) : null,
  }));
  const forCaller = authority.isRootAdmin ? parsed : await require("./lib/teamsMirrorAudience").sectionsForTeacher(db, {
    teacherEmail: authority.email, classId: authority.classId, sections: parsed,
  });
  return {
    classId: authority.classId,
    selection: module.teamsSelectionState(classState.selection),
    sendOnce: module.activeTeamsSendOnce(classState.sendOnce, Date.now()),
    // Every make-up as a link (the older shape), and as its rule: link only,
    // or raise the grade to a cap (setTeamsSyncMakeupRule).
    makeups: module.teamsMakeupLinkState(classState),
    makeupRules: module.teamsMakeupRuleState(classState),
    // How each lesson goes to TEAMS (setTeamsSyncRoute); none kept means counted.
    routes: module.teamsRouteState(module.teamsRoutesInForce(classState)),
    // Daily or Test for each lesson (setTeamsSyncCategory); none kept means the default.
    categories: module.teamsCategoryState(classState.categories),
    // What a used Practice Pass gives in TEAMS, and the limit (setTeamsSyncPracticePass).
    practicePass: module.teamsPracticePassState(classState),
    sections: sections.map((entry, index) => {
      const stored = snapshots[index * 2]?.exists ? snapshots[index * 2].data() || {} : null;
      const copy = snapshots[index * 2 + 1]?.exists ? snapshots[index * 2 + 1].data() || {} : null;
      return {
        sectionRef: entry.sectionRef,
        readAt: stored?.readAt || null,
        preview: stored?.preview === true,
        tooLarge: stored?.tooLarge === true,
        mirror: forCaller[index].mirror,
        // The whole TEAMS gradebook, as last read (it may be newer than the
        // mirror: a copy needs only its own section read).
        copy: copy ? {
          readAt: copy.readAt || null,
          preview: copy.preview === true,
          tooLarge: copy.tooLarge === true,
          gradebook: forCaller[index].copy,
        } : null,
      };
    }),
  };
}));

/*
 * What a sync sends for this class: every lesson, or only the ones the
 * teacher checked (normalizeTeamsSelectionRequest). teamsSyncStep applies it.
 */
exports.setTeamsSyncSelection = onCall(withCallerDistrict("setTeamsSyncSelection", async (request) => {
  await requireTeacher(request);
  const db = getFirestore();
  const module = await teamsSyncServer(request.auth);
  const authority = await gradeTransferClassAuthority(db, request, request.data?.classId);
  const ref = db.collection("teamsSyncClasses").doc(authority.classId);
  const stamp = await districtStampFor(request.auth);
  // "Send this one now": one lesson, the next sync only; the saved choice is
  // left as it is (teamsSyncServer.mjs normalizeTeamsSendOnceRequest).
  if (request.data && Object.prototype.hasOwnProperty.call(request.data, "sendOnce")) {
    const once = teamsSyncInput(module, () => module.normalizeTeamsSendOnceRequest(request.data, authority.classId));
    const now = Date.now();
    const sendOnce = once ? {
      targetKey: once.targetKey, at: new Date(now).toISOString(), until: new Date(now + module.TEAMS_SEND_ONCE_MS).toISOString(), by: authority.email,
    } : null;
    const selection = await db.runTransaction(async (transaction) => {
      const existing = (await transaction.get(ref)).data() || {};
      if (!(existing.sections || []).length) throw new HttpsError("failed-precondition", "Link this class to its TEAMS section first.");
      transaction.set(ref, stamp(ref, { classId: authority.classId, updatedAt: FieldValue.serverTimestamp(), updatedByUid: request.auth.uid }, { stored: existing }), { merge: true });
      transaction.update(ref, { sendOnce: sendOnce ? teamsSyncPlain(sendOnce) : null });
      return existing.selection;
    });
    logger.info("TEAMS sync send once", { classId: authority.classId, by: authority.email, cancel: !sendOnce });
    return { classId: authority.classId, selection: module.teamsSelectionState(selection), sendOnce: module.activeTeamsSendOnce(sendOnce, now) };
  }
  const selection = teamsSyncInput(module, () => module.normalizeTeamsSelectionRequest(request.data || {}, authority.classId));
  const saved = { ...selection, at: new Date().toISOString(), by: authority.email };
  // The whole choice is replaced, so a lesson unchecked is not merged back in.
  await db.runTransaction(async (transaction) => {
    const existing = (await transaction.get(ref)).data() || {};
    if (!(existing.sections || []).length) throw new HttpsError("failed-precondition", "Link this class to its TEAMS section first.");
    transaction.set(ref, stamp(ref, { classId: authority.classId, updatedAt: FieldValue.serverTimestamp(), updatedByUid: request.auth.uid }, { stored: existing }), { merge: true });
    transaction.update(ref, { selection: teamsSyncPlain(saved) });
  });
  logger.info("TEAMS sync selection", { classId: authority.classId, by: authority.email, mode: selection.mode, lessons: selection.targetKeys.length });
  return { classId: authority.classId, selection: module.teamsSelectionState(saved) };
}));

/*
 * A MAKE-UP RULE ON A TEAMS ASSIGNMENT (functions/shared/teamsMakeupRules.mjs):
 * which MathMaster work makes it up, in one or more of the class's linked
 * sections, and what that does: a link only, or raise the grade to a cap.
 * For the teacher of the class. Every make-up must be an assignment of this
 * class. `rule: null` clears it. The next publish applies it
 * (writeTeamsSyncTargets); nothing is sent from here.
 */
async function saveTeamsSyncMakeupRule(request, ruleInput) {
  await requireTeacher(request);
  const db = getFirestore();
  const module = await teamsSyncServer(request.auth);
  const authority = await gradeTransferClassAuthority(db, request, request.data?.classId);
  const ref = db.collection("teamsSyncClasses").doc(authority.classId);
  const input = (fn) => {
    try {
      return fn();
    } catch (error) {
      if (error instanceof module.TeamsMakeupRuleError) throw new HttpsError("invalid-argument", error.message);
      throw error;
    }
  };
  const stamp = await districtStampFor(request.auth);
  const saved = await db.runTransaction(async (transaction) => {
    const existing = (await transaction.get(ref)).data() || {};
    if (!(existing.sections || []).length) throw new HttpsError("failed-precondition", "Link this class to its TEAMS section first.");
    const asked = input(() => module.normalizeTeamsMakeupRuleRequest({ columns: request.data?.columns, rule: ruleInput }, { sections: existing.sections }));
    const titles = {};
    for (const option of asked.rule ? asked.rule.options : []) {
      // eslint-disable-next-line no-await-in-loop
      const assignment = (await transaction.get(db.collection("assignments").doc(option.assignmentId))).data();
      const classIds = Array.isArray(assignment?.assignedClassIds) ? assignment.assignedClassIds.map((value) => String(value || "").trim()) : [];
      if (!assignment || !classIds.includes(authority.classId)) {
        throw new HttpsError("failed-precondition", "That MathMaster assignment is not assigned to this class. Assign it first.");
      }
      titles[option.assignmentId] = String(assignment.title || "");
    }
    const next = input(() => module.applyTeamsMakeupRuleRequest(existing, asked, {
      classId: authority.classId, titles, by: authority.email, at: new Date().toISOString(),
    }));
    transaction.set(ref, stamp(ref, { classId: authority.classId, updatedAt: FieldValue.serverTimestamp(), updatedByUid: request.auth.uid }, { stored: existing }), { merge: true });
    // Both maps are replaced whole, so a cleared make-up is gone, not merged back.
    transaction.update(ref, { makeupRules: teamsSyncPlain(next.makeupRules), makeups: teamsSyncPlain(next.makeups) });
    return { state: { ...existing, makeupRules: next.makeupRules, makeups: next.makeups }, effect: asked.rule ? asked.rule.effect : "cleared" };
  });
  logger.info("TEAMS sync make-up rule", { classId: authority.classId, by: authority.email, columns: (request.data?.columns || []).length, effect: saved.effect });
  return { classId: authority.classId, makeups: module.teamsMakeupLinkState(saved.state), makeupRules: module.teamsMakeupRuleState(saved.state) };
}

exports.setTeamsSyncMakeupRule = onCall(withCallerDistrict("setTeamsSyncMakeupRule", async (request) => saveTeamsSyncMakeupRule(request, request.data?.rule)));

/*
 * The older call (Grade Export before make-up rules): one assignment as a
 * link, which changes no grade. `assignmentId: null` clears the make-up.
 */
exports.setTeamsSyncMakeup = onCall(withCallerDistrict("setTeamsSyncMakeup", async (request) => {
  const assignmentId = request.data?.assignmentId;
  return saveTeamsSyncMakeupRule(request, assignmentId === null ? null : { options: [{ assignmentId, section: "" }], effect: "link" });
}));

/*
 * How one lesson section goes to TEAMS (teamsSyncServer.mjs
 * normalizeTeamsRouteRequest): counted (the route is cleared), #Count 0 as a
 * make-up, or not sent. The lesson must be this class's. teamsSyncStep
 * applies it from the next sync.
 */
exports.setTeamsSyncRoute = onCall(withCallerDistrict("setTeamsSyncRoute", async (request) => {
  await requireTeacher(request);
  const db = getFirestore();
  const module = await teamsSyncServer(request.auth);
  const authority = await gradeTransferClassAuthority(db, request, request.data?.classId);
  const asked = teamsSyncInput(module, () => module.normalizeTeamsRouteRequest(request.data || {}, authority.classId));
  const ref = db.collection("teamsSyncClasses").doc(authority.classId);
  const stamp = await districtStampFor(request.auth);
  const routes = await db.runTransaction(async (transaction) => {
    const existing = (await transaction.get(ref)).data() || {};
    if (!(existing.sections || []).length) throw new HttpsError("failed-precondition", "Link this class to its TEAMS section first.");
    const next = teamsSyncInput(module, () => module.applyTeamsRouteRequest(existing.routes, asked, {
      by: authority.email, at: new Date().toISOString(),
      // The class's own stored capability, never the request's.
      extraCreditWrites: module.teamsExtraCreditWritesOn(existing.capabilities),
    }));
    transaction.set(ref, stamp(ref, { classId: authority.classId, updatedAt: FieldValue.serverTimestamp(), updatedByUid: request.auth.uid }, { stored: existing }), { merge: true });
    // The whole map is replaced, so a cleared route is gone, not merged back.
    transaction.update(ref, { routes: teamsSyncPlain(next) });
    // Answered as they are in force (teamsRoutesInForce), as Grade Export reads them.
    return module.teamsRoutesInForce({ routes: next, capabilities: existing.capabilities });
  });
  logger.info("TEAMS sync route", { classId: authority.classId, by: authority.email, post: asked.post || "counted" });
  return { classId: authority.classId, routes: module.teamsRouteState(routes) };
}));

/*
 * Daily or Test for one lesson section in TEAMS (teamsSyncServer.mjs
 * normalizeTeamsCategoryRequest): `category: null` goes back to the default
 * (a Unit Test is Test, everything else Daily). The lesson must be this
 * class's. Stored beside the routes; the server applies it to every stored
 * target and every sync step, so a browser cannot send another category.
 */
exports.setTeamsSyncCategory = onCall(withCallerDistrict("setTeamsSyncCategory", async (request) => {
  await requireTeacher(request);
  const db = getFirestore();
  const module = await teamsSyncServer(request.auth);
  const authority = await gradeTransferClassAuthority(db, request, request.data?.classId);
  const asked = teamsSyncInput(module, () => module.normalizeTeamsCategoryRequest(request.data || {}, authority.classId));
  const ref = db.collection("teamsSyncClasses").doc(authority.classId);
  const stamp = await districtStampFor(request.auth);
  const categories = await db.runTransaction(async (transaction) => {
    const existing = (await transaction.get(ref)).data() || {};
    if (!(existing.sections || []).length) throw new HttpsError("failed-precondition", "Link this class to its TEAMS section first.");
    const next = teamsSyncInput(module, () => module.applyTeamsCategoryRequest(existing.categories, asked, {
      by: authority.email, at: new Date().toISOString(),
    }));
    transaction.set(ref, stamp(ref, { classId: authority.classId, updatedAt: FieldValue.serverTimestamp(), updatedByUid: request.auth.uid }, { stored: existing }), { merge: true });
    // The whole map is replaced, so a cleared choice is gone, not merged back.
    transaction.update(ref, { categories: teamsSyncPlain(next) });
    return next;
  });
  logger.info("TEAMS sync category", { classId: authority.classId, by: authority.email, category: asked.category || "default" });
  return { classId: authority.classId, categories: module.teamsCategoryState(categories) };
}));

/*
 * WHAT A USED PRACTICE PASS GIVES IN TEAMS, AND HOW MANY A STUDENT MAY USE
 * (functions/shared/teamsPracticePass.mjs). For the teacher of the class.
 * `grade`: 'hundred' (the default: the Practice counts as 100 in TEAMS) or
 * 'excused' (as before 2026-12-04: no numeric TEAMS grade). `limit`: passes a
 * student may use in one marking period (0: no limit). The next publish
 * applies `grade` (writeTeamsSyncTargets); nothing is sent from here. The
 * class need not be linked to TEAMS: the limit holds either way.
 */
exports.setTeamsSyncPracticePass = onCall(withCallerDistrict("setTeamsSyncPracticePass", async (request) => {
  await requireTeacher(request);
  const db = getFirestore();
  const module = await teamsSyncServer(request.auth);
  const authority = await gradeTransferClassAuthority(db, request, request.data?.classId);
  let asked;
  try {
    asked = module.normalizeTeamsPracticePassRequest(request.data || {});
  } catch (error) {
    if (error instanceof module.TeamsPracticePassError) throw new HttpsError("invalid-argument", error.message);
    throw error;
  }
  const ref = db.collection("teamsSyncClasses").doc(authority.classId);
  const at = new Date().toISOString();
  const stamp = await districtStampFor(request.auth);
  const state = await db.runTransaction(async (transaction) => {
    const existing = (await transaction.get(ref)).data() || {};
    transaction.set(ref, stamp(ref, {
      classId: authority.classId, ...asked, practicePassUpdatedAt: at, practicePassUpdatedBy: authority.email,
      updatedAt: FieldValue.serverTimestamp(), updatedByUid: request.auth.uid,
    }, { stored: existing }), { merge: true });
    return { ...existing, ...asked, practicePassUpdatedAt: at };
  });
  logger.info("TEAMS sync Practice Pass", { classId: authority.classId, by: authority.email, grade: asked.practicePassGrade || null, limit: asked.practicePassLimit ?? null });
  return { classId: authority.classId, practicePass: module.teamsPracticePassState(state) };
}));

exports.teamsSyncStep = onCall(withCallerDistrict("teamsSyncStep", async (request) => {
  await requireTeacher(request);
  const db = getFirestore();
  const module = await teamsSyncServer(request.auth);
  const authority = await gradeTransferClassAuthority(db, request, request.data?.classId);
  const dryRun = request.data?.dryRun === true;
  const classRef = db.collection("teamsSyncClasses").doc(authority.classId);
  const targetDocs = await db.collection("teamsSyncTargets").where("classId", "==", authority.classId).get();
  const targets = targetDocs.docs.map((entry) => entry.data()?.target).filter(Boolean);
  const stamp = await districtStampFor(request.auth);

  return db.runTransaction(async (transaction) => {
    const classState = (await transaction.get(classRef)).data() || {};
    const keys = module.teamsLedgerKeysFor(targets, classState.sections || []);
    const refs = keys.map((key) => db.collection("teamsSyncLedger").doc(teamsSyncDocId(authority.classId, key)));
    const snapshots = refs.length ? await transaction.getAll(...refs) : [];
    const ledger = {};
    snapshots.forEach((entry, index) => { if (entry.exists) ledger[keys[index]] = entry.data()?.entry || {}; });

    const result = teamsSyncInput(module, () => module.teamsSyncStep({
      classState,
      targets,
      ledger,
      readbacks: request.data?.readbacks || {},
      outcomes: request.data?.outcomes || [],
      runnerId: request.data?.runnerId,
      now: Date.now(),
      dryRun,
      // The MathMaster extension's timer: a removal waits for the teacher.
      unattended: request.data?.unattended === true,
    }));
    // What TEAMS showed, for Grade Export's gradebook mirror and the whole
    // gradebook copy (preview or step).
    writeTeamsSyncMirror({ transaction, module, classRef, classId: authority.classId, mirror: result.mirror, preview: dryRun, stamp });
    writeTeamsGradebookCopies({ transaction, module, classRef, classId: authority.classId, copies: result.copies, preview: dryRun, stamp });
    if (!result.changed) {
      // Beside the mirror, a preview records only the TEAMS assignments it
      // read (names and dates), so Grade Export can match lessons to them
      // before any sync.
      if (result.teamsColumns) {
        transaction.set(classRef, stamp(classRef, { updatedAt: FieldValue.serverTimestamp() }, { stored: classState }), { merge: true });
        transaction.update(classRef, { teamsColumns: teamsSyncPlain(result.teamsColumns) });
      }
      return result.response;
    }

    const changed = module.changedTeamsLedgerKeys(ledger, result.ledger);
    if (changed.length > 450) throw new HttpsError("resource-exhausted", "Too many lesson sections changed in one step. Publish fewer at once.");
    changed.forEach((key) => transaction.set(db.collection("teamsSyncLedger").doc(teamsSyncDocId(authority.classId, key)), stamp(db.collection("teamsSyncLedger").doc(teamsSyncDocId(authority.classId, key)), {
      classId: authority.classId, key, entry: teamsSyncPlain(result.ledger[key]), updatedAt: FieldValue.serverTimestamp(),
    })));
    transaction.set(classRef, stamp(classRef, {
      ...teamsSyncPlain({
        stepCounter: result.classState.stepCounter,
        issued: result.classState.issued,
        capabilities: result.classState.capabilities,
      }),
      updatedAt: FieldValue.serverTimestamp(),
    }, { stored: classState }), { merge: true });
    // Replaced whole, not merged: a lesson section that no longer writes to a
    // TEAMS assignment must drop out of the map, and what one step recorded
    // (a choice of lessons) must not outlive it in the next one's.
    transaction.update(classRef, teamsSyncPlain({
      lastStep: result.classState.lastStep,
      teamsColumns: result.classState.teamsColumns || {},
      ...(result.classState.columnMap ? { columnMap: result.classState.columnMap } : {}),
      // A one-time send stays until its lesson is done (teamsSyncServer.mjs).
      sendOnce: result.classState.sendOnce || null,
      // Students' "lock it in" requests, with the ones now in TEAMS stamped.
      ...(Array.isArray(result.classState.sendRequests) ? { sendRequests: result.classState.sendRequests } : {}),
    }));
    logger.info("TEAMS sync step", {
      classId: authority.classId, by: authority.email, status: result.response.status, ops: result.response.ops.length, changed: changed.length,
    });
    return result.response;
  });
}));

/*
 * A STUDENT'S OWN TEAMS GRADES (plan 2026-12-02, steps 3 to 5, and "lock it
 * in"). The gradebook copies stay server-only: these two callables read them
 * with admin access and answer with the signed-in student's own row alone.
 * The student is the one in the sign-in token; nothing in the request names a
 * student. What is read, in what order, and the reads it costs are in
 * functions/lib/myTeamsGrades.js; the rules are in
 * functions/shared/myTeamsGrades.mjs.
 */
const myTeamsGradesLib = require("./lib/myTeamsGrades");
const myTeamsGradesCache = myTeamsGradesLib.createMyTeamsGradesCache();
let myTeamsGradesModules = null;
// The pure modules behind a student's card, loaded once per instance. The
// teacher's views (below) use the same ones, and the class outlook's own.
// The gradebook connector's module is among them, so every caller's district
// is asked for gradebookSync each time: the modules are kept for the whole
// instance, and one district's answer is never another's.
const myTeamsGradesModulesLoaded = async (auth) => {
  await requireDistrictFeature("gradebookSync", auth);
  if (!myTeamsGradesModules) {
    const [model, districtIds, server, recoveryPolicy, testCyclePolicy, outlook, identity, longGame, reportCard] = await Promise.all([
      import("./shared/myTeamsGrades.mjs"),
      import("./shared/studentDistrictId.mjs"),
      loadTeamsSyncServer(),
      import("./shared/recoveryPolicy.mjs"),
      import("./shared/testCyclePolicy.mjs"),
      import("./shared/classTeamsOutlook.mjs"),
      import("./shared/studentIdentity.mjs"),
      // The long game (2026-12-05): semester and year grades from the report card.
      import("./shared/teamsLongGame.mjs"),
      import("./shared/teamsReportCardCopy.mjs"),
    ]);
    myTeamsGradesModules = { model, districtIds, server, recoveryPolicy, testCyclePolicy, outlook, identity, longGame, reportCard };
  }
  return myTeamsGradesModules;
};
const myTeamsGradesContext = async (request) => {
  if (!request.auth) throw new HttpsError("unauthenticated", "Sign in to see your TEAMS grades.");
  const token = request.auth.token || {};
  if (token.role !== "student" || !token.studentId) throw new HttpsError("permission-denied", "TEAMS grades are shown to signed-in students.");
  await requireDistrictFeature("studentGradebookView", request.auth);
  const studentId = String(token.studentId);
  return {
    db: getFirestore(), studentId, data: request.data || {}, now: Date.now(),
    cache: myTeamsGradesCache, modules: await myTeamsGradesModulesLoaded(request.auth), copyDoc: teamsGradebookCopyDoc, reportCardDoc: teamsReportCardDoc,
  };
};

/** The signed-in student's TEAMS average and grades; with `whatIf`, what typed scores would give. */
exports.getMyTeamsGrades = onCall(withCallerDistrict("getMyTeamsGrades", async (request) => {
  const context = await myTeamsGradesContext(request);
  return myTeamsGradesLib.getMyTeamsGrades({ ...context, latePassSteps: await myTeamsLatePassSteps(context.db) });
}));

/*
 * "Use a Late Pass on Lesson 4.3: up to +3" (Late Pass plan, phase 5): the
 * student's own card only. It decides through the use's own rules, reading the
 * assignment the way checkLatePassUse does (functions/lib/latePassFacts.js).
 */
const latePassFactsLib = require("./lib/latePassFacts");
const { addLatePassSteps, decideClassPasses } = require("./lib/latePassSteps");
let myTeamsLatePassAssess = null;
const myTeamsPracticeGradeEffect = async ({ assignment, gradeData, practiceIndices }) => ({
  before: await serverAssignmentTrackerGrade({ assignment, gradeData }),
  after: await serverAssignmentTrackerGrade({ assignment, gradeData, practiceWaived: practiceIndices }),
});
const myTeamsLatePassSteps = async (db) => {
  if (!myTeamsLatePassAssess) {
    myTeamsLatePassAssess = await latePassFactsLib.createLatePassAssessor({
      studentMatchesAssignmentAudience, secureAssignmentMode, runtimeIncludedQuestionIndicesForSection, runtimeQuestionsFromAssignment,
    });
  }
  return {
    add: (input) => addLatePassSteps({
      ...input, assess: myTeamsLatePassAssess, readOpenReviews: (classId) => latePassFactsLib.readOpenIntegrityReviews(db, classId),
      // "With your passes": would a Practice Pass lower the MathMaster grade?
      // The use's own reading (rewardsFunctions.js practicePassStoreInput).
      gradeEffect: myTeamsPracticeGradeEffect,
    }),
    onError: (error) => logger.warn("TEAMS card: the Late Pass step was left out", { message: String(error?.message || error) }),
  };
};

const myTeamsClassPasses = async (db) => {
  await myTeamsLatePassSteps(db);
  return {
    decide: (input) => decideClassPasses({
      ...input, assess: myTeamsLatePassAssess, gradeEffect: myTeamsPracticeGradeEffect,
      readOpenReviews: (classId) => latePassFactsLib.readOpenIntegrityReviews(db, classId),
    }),
    onError: (error) => logger.warn("TEAMS outlook: \"With your passes\" was left out", { message: String(error?.message || error) }),
  };
};

/**
 * "Lock it in": the student asks for one of their own grades to go first in
 * the teacher's next TEAMS sync. It changes no grade. One write.
 */
exports.requestMyTeamsSend = onCall(withCallerDistrict("requestMyTeamsSend", async (request) => {
  const context = await myTeamsGradesContext(request);
  const result = await myTeamsGradesLib.requestMyTeamsSend(context);
  if (result.refused) throw new HttpsError("failed-precondition", result.refused);
  if (result.added) logger.info("TEAMS send requested by a student", { classId: String(context.data.classId || "") });
  return { item: result.item };
}));

/*
 * THE TEACHER'S VIEW OF STUDENTS' TEAMS GRADES (plan 2026-12-04, phase 6;
 * make-up plan 2a, "View as student"). Both are for the teacher of record of
 * the class named, checked exactly as the other TEAMS callables check it; a
 * student, or a teacher of another class, is refused before anything about
 * the class is read. Both only read. What is read, and how many reads, is in
 * functions/lib/classTeamsOutlook.js.
 */
const classTeamsOutlookLib = require("./lib/classTeamsOutlook");

/**
 * One small row per student on the class's TEAMS lists, each read off the
 * answer that student's own card gets: who can still reach 70, in how many steps.
 */
exports.getClassTeamsOutlook = onCall(withCallerDistrict("getClassTeamsOutlook", async (request) => {
  await requireTeacher(request);
  await requireDistrictFeature("gradebookSync", request.auth);
  const db = getFirestore();
  const authority = await gradeTransferClassAuthority(db, request, request.data?.classId);
  return classTeamsOutlookLib.getClassTeamsOutlook({
    db, classId: authority.classId, teacherOfRecord: authority.classData.teacherOfRecord, now: Date.now(),
    cache: myTeamsGradesCache, modules: await myTeamsGradesModulesLoaded(request.auth), copyDoc: teamsGradebookCopyDoc, reportCardDoc: teamsReportCardDoc,
    // "With your passes", decided as each student's own card decides it.
    passes: await myTeamsClassPasses(db),
  });
}));

/**
 * "View as student": what getMyTeamsGrades answers one student of the class,
 * and with `whatIf` what typed scores would give. It changes nothing, and
 * there is no "lock it in" here: only the student can ask for that.
 */
exports.getStudentTeamsGrades = onCall(withCallerDistrict("getStudentTeamsGrades", async (request) => {
  await requireTeacher(request);
  await requireDistrictFeature("gradebookSync", request.auth);
  const db = getFirestore();
  const authority = await gradeTransferClassAuthority(db, request, request.data?.classId);
  const answer = await classTeamsOutlookLib.getStudentTeamsGrades({
    db, classId: authority.classId, studentId: request.data?.studentId, data: { whatIf: request.data?.whatIf }, now: Date.now(),
    cache: myTeamsGradesCache, modules: await myTeamsGradesModulesLoaded(request.auth), copyDoc: teamsGradebookCopyDoc, reportCardDoc: teamsReportCardDoc,
    // Exactly what the student sees, "With your passes", the Late Pass step
    // and the long game included (owner 2026-12-05). It reads; it never spends.
    latePassSteps: await myTeamsLatePassSteps(db),
  });
  // Not in this class: the same answer whether or not the student exists.
  if (answer.notInClass) throw new HttpsError("permission-denied", "That student is not in this class.");
  return answer;
}));

/*
 * "MESSAGE A FAMILY" (docs/plans/2026-12-08-family-message-creator.md): a
 * quick message to a student's family that carries the student's own plan.
 * One door, for the class's teacher of record only, and not even the root
 * administrator for another teacher's class: a text goes out from that
 * teacher's SchoolStatus and an email from their own mail, under their name.
 *
 *   open, messages, saveSettings   need no class (the caller's own only)
 *   draft                one message per student; writes nothing
 *   sendTexts            the teacher pressed Send: the SchoolStatus queue
 *   logEmail             the teacher sent the email and says so: Parent Contacts
 *
 * The plan in a draft is getStudentTeamsGrades' own answer ("View as
 * student"), so the family, the student and the teacher read one plan.
 * What is read and written: functions/lib/familyOutreach.js.
 */
const familyOutreachLib = require("./lib/familyOutreach");
const familyOutreachCall = async (fn) => {
  try {
    return await fn();
  } catch (error) {
    if (error?.name === "FamilyOutreachError" || error?.name === "FamilyMessageError") throw new HttpsError(error.code || "failed-precondition", error.message);
    // A sign-in that names no district the platform has (the text channel asks whose district it is).
    if (error?.name === "DistrictTenancyError") throw new HttpsError(error.code, error.message);
    throw error;
  }
};

exports.familyOutreach = onCall(withCallerDistrict("familyOutreach", async (request) => {
  await requireTeacher(request);
  const db = getFirestore();
  const email = callerEmail(request);
  if (!email) throw new HttpsError("permission-denied", "A teacher account is required.");
  const data = request.data && typeof request.data === "object" ? request.data : {};
  const action = String(data.action || "").slice(0, 20);
  const nowMs = Date.now();
  const fallbackName = String(request.auth?.token?.name || "").slice(0, 120);
  if (action === "open") return familyOutreachCall(() => familyOutreachLib.openOutreach({ auth: request.auth, db, teacherEmail: email, fallbackName, nowMs }));
  // The screen's look at the texts it is waiting on: only the caller's own.
  if (action === "messages") {
    return familyOutreachCall(() => familyOutreachLib.outreachMessageStates({
      db, teacherEmail: email, nowMs,
      messageIds: (Array.isArray(data.messageIds) ? data.messageIds : []).slice(0, 60).map((id) => String(id ?? "").slice(0, 80)),
    }));
  }
  if (action === "saveSettings") {
    const input = data.settings && typeof data.settings === "object" ? data.settings : {};
    return familyOutreachCall(() => familyOutreachLib.saveOutreachSettings({
      db, teacherEmail: email, nowMs,
      input: { signName: String(input.signName ?? "").slice(0, 400), tutoring: String(input.tutoring ?? "").slice(0, 400), ...(input.emailOpensIn !== undefined ? { emailOpensIn: String(input.emailOpensIn).slice(0, 20) } : {}) },
    }));
  }
  if (!["draft", "sendTexts", "logEmail"].includes(action)) throw new HttpsError("invalid-argument", "Choose open, messages, saveSettings, draft, sendTexts or logEmail.");
  // A text rides the district's family messaging system. A district without
  // it is refused here, before anything is read; an email needs no district
  // system, so the rest of this door is for every district.
  if (action === "sendTexts") await requireDistrictFeature("familyMessaging", request.auth);

  // The class, and that the caller is its teacher of record, before anything
  // about a student is read.
  const classId = String(data.classId || "").trim();
  if (!classId || classId.length > 180 || classId.includes("/")) throw new HttpsError("invalid-argument", "Choose a class.");
  const classSnapshot = await db.collection(CLASS_COLLECTION).doc(classId).get();
  const classData = classSnapshot.exists ? classSnapshot.data() || {} : {};
  if (!classSnapshot.exists || String(classData.teacherOfRecord || "").trim().toLowerCase() !== email) {
    // The same answer for a class that is not there and a class that is not theirs.
    throw new HttpsError("permission-denied", "Only the class's teacher of record can message its families.");
  }

  if (action === "draft") {
    const modules = await myTeamsGradesModulesLoaded(request.auth);
    const latePassSteps = await myTeamsLatePassSteps(db);
    // Exactly what the student's own card is answered ("View as student").
    const loadPlan = (studentId) => classTeamsOutlookLib.getStudentTeamsGrades({
      db, classId, studentId, data: {}, now: nowMs, cache: myTeamsGradesCache, modules, copyDoc: teamsGradebookCopyDoc, reportCardDoc: teamsReportCardDoc, latePassSteps,
    });
    return familyOutreachCall(() => familyOutreachLib.draftOutreach({
      auth: request.auth,
      db, teacherEmail: email, classId, classData, fallbackName, loadPlan, now: nowMs,
      studentIds: Array.isArray(data.studentIds) ? data.studentIds.slice(0, 200).map((id) => String(id ?? "").slice(0, 320)) : [],
      purpose: String(data.purpose || "").slice(0, 40),
      includePlan: typeof data.includePlan === "boolean" ? data.includePlan : null,
    }));
  }
  const messageOf = (entry) => ({
    studentId: String(entry?.studentId ?? "").slice(0, 320),
    draftId: String(entry?.draftId ?? "").slice(0, 80),
    purpose: String(entry?.purpose ?? "").slice(0, 40),
    contactCategory: String(entry?.contactCategory ?? "").slice(0, 40),
    subject: String(entry?.subject ?? "").slice(0, 400),
    body: String(entry?.body ?? "").slice(0, 8000),
  });
  if (action === "sendTexts") {
    const result = await familyOutreachCall(() => familyOutreachLib.sendOutreachTexts({
      auth: request.auth,
      db, teacherEmail: email, classId, classData, fallbackName, nowMs,
      messages: (Array.isArray(data.messages) ? data.messages : []).slice(0, 200).map(messageOf),
    }));
    logger.info("Family outreach texts queued", { by: email, classId, mode: result.mode, queued: result.results.filter((entry) => entry.status === "queued").length });
    return result;
  }
  const result = await familyOutreachCall(() => familyOutreachLib.logOutreachEmail({
    auth: request.auth,
    db, teacherEmail: email, classId, classData, fallbackName, nowMs, ...messageOf(data.message), serverTimestamp: () => FieldValue.serverTimestamp(),
  }));
  logger.info("Family outreach email logged", { by: email, classId, logged: result.logged });
  return result;
}));

/*
 * THE LONG GAME (plan 2026-12-05): the TEAMS report card, read by the
 * extension (read only in TEAMS) and posted here by the teacher of record.
 * `reportCards`: { [sectionRef]: { headers, rows } } for the class's linked
 * sections (teamsReportCardCopy.mjs normalizeTeamsReportCard). Each section's
 * copy is replaced whole. READS: the authority check, 1 class. WRITES: one
 * per section sent (at most 3).
 */
exports.postTeamsReportCards = onCall(withCallerDistrict("postTeamsReportCards", async (request) => {
  await requireTeacher(request);
  await requireDistrictFeature("gradebookSync", request.auth);
  const db = getFirestore();
  const authority = await gradeTransferClassAuthority(db, request, request.data?.classId);
  const { reportCard } = await myTeamsGradesModulesLoaded(request.auth);
  const classRef = db.collection("teamsSyncClasses").doc(authority.classId);
  const classState = (await classRef.get()).data() || {};
  const linked = new Set((classState.sections || []).map((entry) => String(entry?.sectionRef || "")));
  const sent = request.data?.reportCards && typeof request.data.reportCards === "object" ? Object.entries(request.data.reportCards) : [];
  if (!sent.length || sent.length > reportCard.TEAMS_REPORT_CARD_LIMITS.sections) throw new HttpsError("invalid-argument", "Send one to three TEAMS sections' report cards.");
  const at = new Date().toISOString();
  const copies = sent.map(([sectionRef, input]) => {
    if (!linked.has(sectionRef)) throw new HttpsError("failed-precondition", `TEAMS section ${sectionRef} is not linked to this class.`);
    let normalized;
    try {
      normalized = reportCard.normalizeTeamsReportCard(input, sectionRef);
    } catch (error) {
      throw new HttpsError("invalid-argument", String(error?.message || error).slice(0, 200));
    }
    const copy = reportCard.buildTeamsReportCardCopy({ sectionRef, reportCard: normalized, at });
    const json = reportCard.serializeTeamsReportCardCopy(copy);
    if (!json) throw new HttpsError("invalid-argument", `The report card for ${sectionRef} is too large.`);
    return { sectionRef, json, students: normalized.students.length, columns: normalized.columns, notes: normalized.notes };
  });
  const batch = db.batch();
  const stamp = await districtStampFor(request.auth);
  copies.forEach(({ sectionRef, json }) => batch.set(teamsReportCardDoc(classRef, authority.classId, sectionRef), stamp(teamsReportCardDoc(classRef, authority.classId, sectionRef), {
    classId: authority.classId, sectionRef, readAt: at, copy: json, updatedAt: FieldValue.serverTimestamp(),
  })));
  await batch.commit();
  logger.info("TEAMS report cards read", { classId: authority.classId, sections: copies.map(({ sectionRef, students, columns }) => ({ sectionRef, students, columns })) });
  return { readAt: at, sections: copies.map(({ sectionRef, students, columns, notes }) => ({ sectionRef, students, columns, notes })) };
}));

/*
 * The teacher's switch for the long game's "the year is still winnable"
 * notice to students below 70 (plan 2026-12-05). On unless turned off.
 * READS: the authority check. WRITES: 1.
 */
exports.setTeamsLongGameNotices = onCall(withCallerDistrict("setTeamsLongGameNotices", async (request) => {
  await requireTeacher(request);
  await requireDistrictFeature("studentGradebookView", request.auth);
  const db = getFirestore();
  const authority = await gradeTransferClassAuthority(db, request, request.data?.classId);
  if (typeof request.data?.on !== "boolean") throw new HttpsError("invalid-argument", "Say on (true) or off (false).");
  const stamp = await districtStampFor(request.auth);
  await db.collection("teamsSyncClasses").doc(authority.classId).set(stamp("teamsSyncClasses", { longGameNotices: request.data.on }), { merge: true });
  return { classId: authority.classId, on: request.data.on };
}));

/*
 * Remove a lesson section from TEAMS, confirm how many TEAMS grades go with
 * it, or send it to TEAMS again (teamsSyncServer.mjs normalizeTeamsRemovalRequest).
 * The lesson stays in MathMaster either way. The extension carries the removal
 * out on its next sync; this only records the teacher's decision.
 */
exports.setTeamsSyncRemoval = onCall(withCallerDistrict("setTeamsSyncRemoval", async (request) => {
  await requireTeacher(request);
  const db = getFirestore();
  const module = await teamsSyncServer(request.auth);
  const authority = await gradeTransferClassAuthority(db, request, request.data?.classId);
  const ref = db.collection("teamsSyncClasses").doc(authority.classId);
  const stamp = await districtStampFor(request.auth);
  // Several lessons at once (`targetKeys`): each is checked and applied on its
  // own, in one transaction, and the answer says what became of each.
  if (module.isTeamsRemovalBatch(request.data)) {
    const batch = teamsSyncInput(module, () => module.normalizeTeamsRemovalBatchRequest(request.data || {}));
    const outcome = await db.runTransaction(async (transaction) => {
      const existing = (await transaction.get(ref)).data() || {};
      const applied = module.applyTeamsRemovalBatch(existing.removals || {}, batch, authority.classId, {
        by: authority.email, at: new Date().toISOString(),
      });
      // Nothing is written when no lesson could be taken.
      if (applied.results.some((result) => result.ok)) {
        transaction.set(ref, stamp(ref, { classId: authority.classId, updatedAt: FieldValue.serverTimestamp(), updatedByUid: request.auth.uid }, { stored: existing }), { merge: true });
        transaction.update(ref, { removals: teamsSyncPlain(applied.removals) });
      }
      return applied;
    });
    logger.info("TEAMS sync removal", {
      classId: authority.classId, by: authority.email, action: batch.action,
      targetKeys: outcome.results.filter((result) => result.ok).map((result) => result.targetKey),
      refused: outcome.results.filter((result) => !result.ok).map((result) => ({ targetKey: result.targetKey, error: result.error })),
    });
    return { classId: authority.classId, removals: outcome.removals, results: outcome.results };
  }
  const removalRequest = teamsSyncInput(module, () => module.normalizeTeamsRemovalRequest(request.data || {}, authority.classId));
  const removals = await db.runTransaction(async (transaction) => {
    const existing = (await transaction.get(ref)).data() || {};
    const next = teamsSyncInput(module, () => module.applyTeamsRemovalRequest(existing.removals || {}, removalRequest, {
      by: authority.email, at: new Date().toISOString(),
    }));
    // The whole map is replaced, so a restored lesson's entry is gone, not merged back.
    transaction.set(ref, stamp(ref, { classId: authority.classId, updatedAt: FieldValue.serverTimestamp(), updatedByUid: request.auth.uid }, { stored: existing }), { merge: true });
    transaction.update(ref, { removals: teamsSyncPlain(next) });
    return next;
  });
  logger.info("TEAMS sync removal", { classId: authority.classId, by: authority.email, action: removalRequest.action, targetKey: removalRequest.targetKey });
  return { classId: authority.classId, removals };
}));

/*
 * Which of the teacher's own TEAMS assignments each lesson section goes to
 * (teamsSyncServer.mjs normalizeTeamsMatchRequest): Grade Export's "Match
 * lessons to assignments already in TEAMS". The list replaces the class's
 * matches, and saving it, even with no match, records that the teacher has
 * reviewed them, which lets the sync create TEAMS assignments for the rest.
 */
exports.setTeamsSyncMatches = onCall(withCallerDistrict("setTeamsSyncMatches", async (request) => {
  await requireTeacher(request);
  const db = getFirestore();
  const module = await teamsSyncServer(request.auth);
  const authority = await gradeTransferClassAuthority(db, request, request.data?.classId);
  const ref = db.collection("teamsSyncClasses").doc(authority.classId);
  const stamp = await districtStampFor(request.auth);
  const saved = await db.runTransaction(async (transaction) => {
    const existing = (await transaction.get(ref)).data() || {};
    if (!(existing.sections || []).length) throw new HttpsError("failed-precondition", "Link this class to its TEAMS section first.");
    const { matches } = teamsSyncInput(module, () => module.normalizeTeamsMatchRequest(request.data || {}, authority.classId, {
      sections: existing.sections,
      teamsColumns: existing.teamsColumns || {},
      columnMap: existing.columnMap || {},
    }));
    const at = new Date().toISOString();
    transaction.set(ref, stamp(ref, {
      classId: authority.classId, matchesReviewedAt: at, matchesReviewedBy: authority.email, updatedAt: FieldValue.serverTimestamp(), updatedByUid: request.auth.uid,
    }, { stored: existing }), { merge: true });
    // The whole map is replaced: a lesson set back to "a new TEAMS assignment" loses its match.
    transaction.update(ref, { matches: teamsSyncPlain(matches) });
    return { matches, matchesReviewedAt: at };
  });
  logger.info("TEAMS sync matches", { classId: authority.classId, by: authority.email, matched: Object.keys(saved.matches).length });
  return { classId: authority.classId, ...saved };
}));

exports.getTeamsSyncState = onCall(withCallerDistrict("getTeamsSyncState", async (request) => {
  await requireTeacher(request);
  const db = getFirestore();
  const module = await teamsSyncServer(request.auth);
  const authority = await gradeTransferClassAuthority(db, request, request.data?.classId);
  const classState = (await db.collection("teamsSyncClasses").doc(authority.classId).get()).data() || {};
  return {
    classId: authority.classId,
    sections: classState.sections || [],
    capabilities: classState.capabilities || null,
    targetCount: Number(classState.targetCount || 0),
    targetsPublishedAt: serializableGradeTransferDate(classState.targetsPublishedAt),
    targetsCheckedAt: serializableGradeTransferDate(classState.targetsCheckedAt),
    targetsCheckedBy: classState.targetsCheckedBy || null,
    lastStep: classState.lastStep || null,
    removals: classState.removals || {},
    // Grade Export's matching: what TEAMS showed per section, the teacher's
    // matches, and which lesson sections already write to a TEAMS assignment.
    teamsColumns: classState.teamsColumns || {},
    matches: classState.matches || {},
    matchesReviewedAt: classState.matchesReviewedAt || null,
    columnMap: classState.columnMap || {},
    // Every lesson, or only those the teacher chose (setTeamsSyncSelection),
    // and a one-time send that outranks it.
    selection: module.teamsSelectionState(classState.selection),
    sendOnce: module.activeTeamsSendOnce(classState.sendOnce, Date.now()),
    // How each lesson goes to TEAMS (setTeamsSyncRoute); none kept means counted.
    routes: module.teamsRouteState(module.teamsRoutesInForce(classState)),
    // Daily or Test for each lesson (setTeamsSyncCategory); none kept means the default.
    categories: module.teamsCategoryState(classState.categories),
    // What a used Practice Pass gives in TEAMS, and the limit (setTeamsSyncPracticePass).
    practicePass: module.teamsPracticePassState(classState),
    batchLeasedUntil: classState.issued?.leaseUntil ? new Date(Number(classState.issued.leaseUntil)).toISOString() : null,
  };
}));
