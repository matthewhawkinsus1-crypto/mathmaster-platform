"use strict";

const crypto = require("crypto");
const { districtStampFor } = require("./lib/districtStamp");
const { getFirestore, FieldPath, FieldValue } = require("firebase-admin/firestore");
const { onCall, onRequest, HttpsError } = require("firebase-functions/v2/https");
const { onDocumentWritten } = require("firebase-functions/v2/firestore");
const { onSchedule } = require("firebase-functions/v2/scheduler");
const logger = require("firebase-functions/logger");
const { withCallerDistrict, withEachDistrict, withRecordDistrict } = require("./lib/districtRequest");
const { countRun, runIsOff } = require("./lib/scheduledRunRecord");
const { jobWalkDistrict, withDistrictField } = require("./lib/jobWalkScope");
const { ownedMappings } = require("./lib/classroomMappingOwnership");
const { requireDistrictFeature, districtFeatureEnabled } = require("./functionsCommon");

const classroomLib = require("./lib/classroom");
const authLib = require("./lib/auth");
const {
  GOOGLE_API_SECRETS,
  LINK_ENCRYPTION_KEY,
  readPublicEnv,
  readStudentAppBaseUrl,
} = require("./lib/config");
const { encryptLaunchPayload, decryptLaunchToken } = require("./lib/linkToken");
const {
  requestedSectionKeys,
  classroomPublicationTargets,
} = require("./lib/classroomSectionPublishing");
const {
  launchPayloadForPublication,
  launchRedirectParams,
} = require("./lib/classroomLaunch");
const {
  publicationMarker,
  publicationSectionKey,
  rosterLinkDocumentId,
  gradeSyncDocumentId,
} = require("./lib/publication");
const { runtimeQuestionsFromAssignment } = require("./lib/assignmentRuntime");
const {
  activeAssignmentGradeOverride,
  classroomPublicationGrade,
  gradeProgressWithTeacherOverrides,
} = require("./lib/classroomSectionGrade");
const { studentOmittedFor } = require("./lib/studentWorkloadIndices");
const studentWorkloadIndices = require("./lib/studentWorkloadIndices");
const {
  releaseSignalReason,
  resolveClassroomGradeStage,
  classroomGradeReleasePolicy,
  classroomReceiptNeedsWriting,
  deferredClassCheckpoint,
  toDate,
} = require("./lib/classroomGradeRuntime");
const { CLASSROOM_RECOVERY_BLANK_MESSAGE, noWorkIsMissingNotZero, noWorkRetryRow, noWorkRetryRowIsDue } = require("./lib/classroomMissingWork");
const { trackerChangedBeyondTimeOnTask } = require("./lib/classroomTrackerChange");
const { assignmentFeedbackIsHeld } = require("./lib/activityFeedback");
const { publicationsForStudent } = require("./lib/classroomGradeAudience");
const sectionRecoveryGrades = require("./lib/sectionRecoveryGrades");
const { CLASSROOM_GRADE_TRIGGER_CAPACITY } = require("./lib/classroomGradeTriggerCapacity");
const {
  classroomPushFailure,
  classroomPushHeldForLimit,
  classroomReturnRefusal,
  clearedClassroomErrorFields,
  clearedReturnRefusalFields,
  standingClassroomReturnRefusal,
} = require("./lib/classroomPushErrors");
const classroomPushQueue = require("./lib/classroomPushQueue");
const classroomReconcileRuns = require("./lib/classroomReconcileRuns");
const classroomCheckpointScan = require("./lib/classroomCheckpointScan");
const classroomStudentCheckpoints = require("./lib/classroomStudentCheckpoints");
const {
  sectionGradeHeldByClassroom,
  CLASSROOM_SECTION_GRADE_RECONCILIATION_VERSION,
  sectionGradeEvidenceFingerprint,
  sectionGradeSyncIsCurrent,
} = require("./lib/classroomSectionGradeReconciliation");

const MAX_CLASSROOM_COURSES_PER_BATCH = 20;
const PUBLISH_LEASE_MS = 5 * 60 * 1000;
const SECTION_CHECKPOINT_COLLECTION = "classroomSectionGradeCheckpointState";
const SECTION_CHECKPOINT_LOOKBACK_MS = 14 * 24 * 60 * 60 * 1000;
// The only assignment fields the checkpoint scheduler reads. An assignment
// document carries its questions and can be over 1.5 MB; reading all of the
// published ones in full every 5 minutes is what made a run outlast its limit.
const SECTION_CHECKPOINT_ASSIGNMENT_FIELDS = Object.freeze([
  "releaseAt",
  "releaseDate",
  "dueAt",
  "dueDate",
  "lateDueAt",
  "lateDueDate",
  "assignedClassIds",
]);
// The only publication fields syncSectionGradeToClassroom reads: a link also
// carries its launch URL, materials and title. Kept in step with the trigger
// by tests/platform/classroomSectionPassbackReads.test.mjs.
const SECTION_PASSBACK_LINK_FIELDS = Object.freeze([
  "status",
  "publicationKind",
  "courseworkId",
  "sectionGradePassbackEnabled",
  "publishAt",
  "sectionKey",
  "sectionLabel",
  "courseId",
  "maxPoints",
  "teacherUid",
  // Which class's course the column is in, for a reconcile run's counts.
  "classId",
]);

function requireTeacher(request) {
  if (!request?.auth) {
    throw new HttpsError("unauthenticated", "Sign in before publishing to Google Classroom.");
  }
  if (request.auth.token?.role !== "teacher") {
    throw new HttpsError("permission-denied", "Only a teacher can publish to Google Classroom.");
  }
  return String(request.auth.uid || "").trim();
}

function assignmentClassIds(assignment = {}) {
  return [...new Set(
    (Array.isArray(assignment.assignedClassIds) ? assignment.assignedClassIds : [])
      .map((value) => String(value).trim())
      .filter(Boolean)
  )];
}

function cleanMaterials(materials) {
  if (!Array.isArray(materials)) return [];
  const result = [];
  for (const item of materials) {
    if (!item) continue;
    const title = String(item.title || "Resource").trim().slice(0, 500);
    const driveFileId = String(item.driveFileId || "").trim();
    if (driveFileId) {
      result.push({ title: title || "Google Drive resource", driveFileId, shareMode: "VIEW" });
      continue;
    }
    const url = String(item.url || "").trim();
    if (title && /^https?:\/\//i.test(url)) result.push({ title, url });
  }
  return result.slice(0, 20);
}

function serializableDate(value) {
  const date = toDate(value);
  return date ? date.toISOString() : value || null;
}

function classroomMaxPoints(value) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(1, Math.min(1000, number)) : 100;
}

async function loadTeacherMappings(db, teacherUid) {
  const snapshot = await db
    .collection("classroomCourseMappings")
    .where("teacherUid", "==", teacherUid)
    .limit(100)
    .get();
  // Only the mappings whose class this teacher still teaches
  // (lib/classroomMappingOwnership.js).
  const owned = await ownedMappings(db, snapshot.docs.map((doc) => ({ id: doc.id, ...(doc.data() || {}) })), { isRootAdminEmail: authLib.isRootAdminEmail });
  return new Map(owned.map((mapping) => [String(mapping.courseId || ""), mapping]).filter(([courseId]) => courseId));
}

async function claimSectionPublication(ref, baseRecord) {
  const db = getFirestore();
  const stamp = await districtStampFor();
  return db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);
    const current = snapshot.exists ? snapshot.data() || {} : {};
    if (current.status === "published" && current.courseworkId) {
      return { action: "already-published", current };
    }
    if (current.status === "publishing" && Number(current.publishLeaseExpiresAt || 0) > Date.now()) {
      return { action: "in-progress", current };
    }

    const attemptId = crypto.randomUUID();
    transaction.set(ref, stamp(ref, {
      ...baseRecord,
      status: "publishing",
      attemptId,
      publishLeaseExpiresAt: Date.now() + PUBLISH_LEASE_MS,
      error: FieldValue.delete(),
      updatedAt: FieldValue.serverTimestamp(),
      ...(snapshot.exists ? {} : { createdAt: FieldValue.serverTimestamp() }),
    }, { stored: snapshot }), { merge: true });
    return { action: "publish", attemptId, current };
  });
}

async function finishSectionPublication(ref, attemptId, patch) {
  const db = getFirestore();
  const stamp = await districtStampFor();
  return db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);
    if (!snapshot.exists || snapshot.data()?.attemptId !== attemptId) return false;
    transaction.set(ref, stamp(ref, {
      ...patch,
      publishLeaseExpiresAt: FieldValue.delete(),
      updatedAt: FieldValue.serverTimestamp(),
    }, { stored: snapshot }), { merge: true });
    return true;
  });
}

function sectionFunctionsBaseUrl() {
  const baseUrl = String(readPublicEnv("FUNCTIONS_BASE_URL") || "").trim().replace(/\/$/, "");
  if (!baseUrl) {
    throw new HttpsError(
      "failed-precondition",
      "FUNCTIONS_BASE_URL is not configured for secure Classroom section links."
    );
  }
  return baseUrl;
}

async function publishOneSection({
  db,
  classroom,
  teacherUid,
  assignmentId,
  assignment,
  course,
  mapping,
  target,
  materials,
  topicName,
  maxPoints,
  gradePassbackEnabled,
}) {
  const linkRef = db.doc(`classroomLinks/${target.publicationId}`);
  const courseId = String(target.courseId);
  const dueAtValue = assignment.dueAt || assignment.dueDate || null;
  const baseRecord = {
    schemaVersion: 5,
    publicationKind: "section",
    publicationId: target.publicationId,
    teacherUid,
    assignmentId,
    classId: mapping.classId,
    classPeriod: mapping.classPeriod || null,
    courseId,
    courseName: course.name || courseId,
    courseSection: course.section || "",
    title: target.title,
    dueAt: serializableDate(dueAtValue),
    publishAt: serializableDate(target.publishAt),
    maxPoints,
    // Critical compatibility guard: the mature whole-assignment trigger reads
    // classroomLinks too. It must skip split publications so it can never send
    // the whole assignment score to a Warm-Up/Classwork/Practice/DOL slot.
    gradePassbackEnabled: false,
    sectionGradePassbackEnabled: gradePassbackEnabled !== false,
    sectionKey: target.sectionKey,
    sectionLabel: target.sectionLabel,
    questionIndices: [...target.questionIndices],
    materials,
    topicName: topicName || null,
  };

  const claim = await claimSectionPublication(linkRef, baseRecord);
  if (claim.action === "already-published") {
    return {
      courseId,
      courseName: baseRecord.courseName,
      publicationId: target.publicationId,
      sectionKey: target.sectionKey,
      sectionLabel: target.sectionLabel,
      status: "already-published",
      courseworkId: claim.current.courseworkId,
      classroomUrl: claim.current.classroomUrl || null,
    };
  }
  if (claim.action === "in-progress") {
    return {
      courseId,
      courseName: baseRecord.courseName,
      publicationId: target.publicationId,
      sectionKey: target.sectionKey,
      sectionLabel: target.sectionLabel,
      status: "in-progress",
    };
  }

  const marker = publicationMarker(target.publicationId);
  const launchPayload = launchPayloadForPublication({
    assignmentId,
    courseId,
    publicationId: target.publicationId,
    sectionKey: target.sectionKey,
  });
  const launchToken = encryptLaunchPayload(launchPayload);
  const launchUrl = `${sectionFunctionsBaseUrl()}/resolveClassroomSectionLaunchToken?token=${encodeURIComponent(launchToken)}`;

  try {
    let courseWork = null;
    const priorCourseworkId = String(claim.current?.courseworkId || "").trim();
    if (priorCourseworkId) {
      try {
        const candidate = await classroomLib.getCourseWork(classroom, courseId, priorCourseworkId);
        if (String(candidate?.description || "").includes(marker)) courseWork = candidate;
      } catch {
        courseWork = null;
      }
    }
    if (!courseWork) {
      courseWork = await classroomLib.findCourseWorkByPublicationMarker(classroom, courseId, marker);
    }

    const topic = topicName
      ? await classroomLib.ensureTopic(classroom, courseId, topicName)
      : null;

    if (!courseWork) {
      courseWork = await classroomLib.createCourseWork(classroom, {
        courseId,
        title: target.title,
        description: [target.instructions, marker].filter(Boolean).join("\n\n"),
        dueDate: toDate(dueAtValue) || undefined,
        materials,
        launchUrl,
        maxPoints,
        topicId: topic?.topicId || null,
        publishAt: target.publishAt,
      });
    }

    await finishSectionPublication(linkRef, claim.attemptId, {
      ...baseRecord,
      status: "published",
      courseworkId: courseWork.id,
      classroomUrl: courseWork.alternateLink || null,
      launchUrl,
      topicId: topic?.topicId || null,
      topicName: topic?.name || topicName || null,
      publishedAt: FieldValue.serverTimestamp(),
      syncedDueAt: serializableDate(dueAtValue),
      lastSyncedAt: FieldValue.serverTimestamp(),
      syncStatus: "in-sync",
      error: FieldValue.delete(),
    });

    return {
      courseId,
      courseName: baseRecord.courseName,
      publicationId: target.publicationId,
      sectionKey: target.sectionKey,
      sectionLabel: target.sectionLabel,
      status: "published",
      courseworkId: courseWork.id,
      classroomUrl: courseWork.alternateLink || null,
      launchUrl,
    };
  } catch (error) {
    logger.error("Classroom section publication failed", {
      assignmentId,
      courseId,
      sectionKey: target.sectionKey,
      message: error?.message || String(error),
    });
    await finishSectionPublication(linkRef, claim.attemptId, {
      status: "failed",
      error: String(error?.message || error),
      failedAt: FieldValue.serverTimestamp(),
    });
    return {
      courseId,
      courseName: baseRecord.courseName,
      publicationId: target.publicationId,
      sectionKey: target.sectionKey,
      sectionLabel: target.sectionLabel,
      status: "failed",
      error: String(error?.message || error),
    };
  }
}

async function queueGradeSignalForAssignmentAudience({
  db,
  assignmentId,
  assignment,
  reason,
  requireSavedTracker = false,
  // A reconcile run: its id and the caller, carried on every entry.
  run = null,
  beforeEnqueue = null,
  // The scheduled pass's district with scopeJobWalks on: the read names it, so the guard counts it.
  walkDistrict = null,
  // The scheduler's { stateRef, stateFields(count) }: the assignment's state, written in the same transaction as its pushes.
  withState = null,
}) {
  const classIds = assignmentClassIds(assignment);
  if (!classIds.length && !withState) {
    if (beforeEnqueue) await beforeEnqueue(0);
    return 0;
  }
  // A grade document is a student's whole year (about 300 KB). Only its
  // reference is needed to flag it, plus, for a reconcile, whether this one
  // assignment has a saved tracker.
  const projection = requireSavedTracker ? [new FieldPath("gradesByAssignment", assignmentId)] : [];
  const byPath = new Map();
  for (const classId of classIds) {
    // eslint-disable-next-line no-await-in-loop
    const snapshot = await db.collection("grades").where("classId", "==", classId).select(...withDistrictField(projection, walkDistrict)).get();
    snapshot.docs.forEach((doc) => byPath.set(doc.ref.path, doc));
  }
  const gradeDocs = [...byPath.values()].filter((gradeDoc) => (
    !requireSavedTracker
    || gradeDoc.data()?.gradesByAssignment?.[assignmentId] != null
  ));
  const studentIds = [...new Set(gradeDocs.map((gradeDoc) => gradeDoc.id))];
  // The run's document is written before any entry can be released.
  if (beforeEnqueue) await beforeEnqueue(studentIds.length);
  // Queued, not signalled: a whole class at once is more Classroom requests
  // than Google allows a teacher in a minute (lib/classroomPushQueue.js).
  const entries = {
    assignmentId,
    studentIds,
    reason,
    source: reason,
    ...(run ? { runId: run.runId, scopeTeacherUid: run.teacherUid } : {}),
  };
  return withState
    ? classroomPushQueue.enqueueClassroomPushesWithState(db, entries, { ...withState, logger })
    : classroomPushQueue.enqueueClassroomPushes(db, entries);
}

const reconcileClassroomSectionGrades = onCall(withCallerDistrict("reconcileClassroomSectionGrades", async (request) => {
  const teacherUid = requireTeacher(request);
  await requireDistrictFeature("lmsSync", request.auth);
  const assignmentId = String(request.data?.assignmentId || "").trim();
  if (!assignmentId) throw new HttpsError("invalid-argument", "assignmentId is required.");

  const db = getFirestore();
  const assignmentSnapshot = await db.doc(`assignments/${assignmentId}`).get();
  if (!assignmentSnapshot.exists) throw new HttpsError("not-found", "Assignment not found.");

  const publicationSnapshot = await db
    .collection("classroomLinks")
    .where("assignmentId", "==", assignmentId)
    .get();
  const ownedSections = publicationSnapshot.docs.filter((doc) => {
    const publication = doc.data() || {};
    return publication.publicationKind === "section"
      && publication.status === "published"
      && Boolean(publication.courseworkId)
      && publication.sectionGradePassbackEnabled !== false
      && String(publication.teacherUid || "") === teacherUid;
  });
  if (!ownedSections.length) {
    throw new HttpsError(
      "failed-precondition",
      "This assignment has no published section grade columns owned by this teacher."
    );
  }

  // The caller's own posts only (the owner, 2026-11-19): the run carries the
  // caller on every queue entry and release signal, and both grade triggers
  // leave every other teacher's column alone for it. Every assigned class is
  // still queued, as before: the class a post records is the course's mapping
  // when it was published, and a student who has since changed class, or a
  // course mapped again, must not drop out of the repair.
  const assignment = assignmentSnapshot.data() || {};
  // R1: the run's id rides with each student through the queue, so the
  // monitor can say what the run did (lib/classroomReconcileRuns.js).
  const run = { runId: classroomReconcileRuns.newReconcileRunId(), teacherUid };
  const requestedAt = new Date().toISOString();

  // This deliberately writes only a release signal. The existing trigger reads
  // canonical saved trackers and updates the preserved CourseWork IDs; it does
  // not create posts, recreate assignments, or mutate student answers.
  const queuedStudents = await queueGradeSignalForAssignmentAudience({
    db,
    assignmentId,
    assignment,
    reason: "section-grade-reconcile",
    requireSavedTracker: true,
    run,
    beforeEnqueue: (students) => classroomReconcileRuns.startReconcileRun(db, {
      assignmentId,
      teacherUid,
      runId: run.runId,
      queuedStudents: students,
      publications: ownedSections.length,
      requestedAt,
    }),
  });
  return {
    assignmentId,
    queuedStudents,
    publications: ownedSections.length,
    runId: run.runId,
    reconciliationVersion: CLASSROOM_SECTION_GRADE_RECONCILIATION_VERSION,
  };
}));

async function publishAssignmentSectionsHandler(request) {
  const teacherUid = requireTeacher(request);
  const data = request.data || {};
  const assignmentId = String(data.assignmentId || "").trim();
  if (!assignmentId) throw new HttpsError("invalid-argument", "assignmentId is required.");

  const sectionKeys = requestedSectionKeys(data).filter((sectionKey) => sectionKey !== "whole");
  if (!sectionKeys.length) {
    throw new HttpsError("invalid-argument", "Choose at least one split Classroom section.");
  }

  const rawCourseIds = Array.isArray(data.courseIds)
    ? data.courseIds
    : data.courseId ? [data.courseId] : [];
  const courseIds = [...new Set(rawCourseIds.map((value) => String(value).trim()).filter(Boolean))];
  if (!courseIds.length) throw new HttpsError("invalid-argument", "Select at least one Google Classroom course.");
  if (courseIds.length > MAX_CLASSROOM_COURSES_PER_BATCH) {
    throw new HttpsError(
      "invalid-argument",
      `A maximum of ${MAX_CLASSROOM_COURSES_PER_BATCH} courses may be published at once.`
    );
  }

  const db = getFirestore();
  const assignmentSnapshot = await db.doc(`assignments/${assignmentId}`).get();
  if (!assignmentSnapshot.exists) throw new HttpsError("not-found", "Assignment not found.");
  const assignment = assignmentSnapshot.data() || {};
  if (Number(assignment.schemaVersion) !== 5 || !Array.isArray(assignment.sections)) {
    throw new HttpsError(
      "failed-precondition",
      "Split Google Classroom publishing requires an Assignment V5 lesson with sections."
    );
  }
  const audienceClassIds = assignmentClassIds(assignment);
  if (!audienceClassIds.length) {
    throw new HttpsError(
      "failed-precondition",
      "Assign this MathMaster lesson to a class before publishing it to Google Classroom."
    );
  }

  const classroom = await classroomLib.getClassroomClient(teacherUid);
  const [activeCourses, mappings] = await Promise.all([
    classroomLib.listCourses(classroom),
    loadTeacherMappings(db, teacherUid),
  ]);
  const courseMap = new Map(activeCourses.map((course) => [String(course.id), course]));
  const targets = classroomPublicationTargets({
    assignmentId,
    assignment,
    courseIds,
    requestData: { ...data, sectionKeys },
  });
  const safeMaterials = cleanMaterials(data.materials);
  const topicName = String(data.topicName || "").trim().slice(0, 200);
  const maxPoints = classroomMaxPoints(data.maxPoints);
  const gradePassbackEnabled = data.gradePassbackEnabled !== false;
  const results = [];

  for (const target of targets) {
    const course = courseMap.get(String(target.courseId));
    const mapping = mappings.get(String(target.courseId));
    if (!course) {
      results.push({
        courseId: target.courseId,
        sectionKey: target.sectionKey,
        sectionLabel: target.sectionLabel,
        status: "failed",
        error: "The connected teacher is not an active teacher in this Google Classroom course.",
      });
      continue;
    }
    if (!mapping?.classId) {
      results.push({
        courseId: target.courseId,
        courseName: course.name || target.courseId,
        sectionKey: target.sectionKey,
        sectionLabel: target.sectionLabel,
        status: "failed",
        error: "Map this Google Classroom course to a MathMaster class first.",
      });
      continue;
    }
    if (!audienceClassIds.includes(String(mapping.classId))) {
      results.push({
        courseId: target.courseId,
        courseName: course.name || target.courseId,
        sectionKey: target.sectionKey,
        sectionLabel: target.sectionLabel,
        status: "failed",
        error: `This assignment is not assigned to ${mapping.className || mapping.classPeriod || "the mapped MathMaster class"}.`,
      });
      continue;
    }

    // eslint-disable-next-line no-await-in-loop
    results.push(await publishOneSection({
      db,
      classroom,
      teacherUid,
      assignmentId,
      assignment,
      course,
      mapping,
      target,
      materials: safeMaterials,
      topicName,
      maxPoints,
      gradePassbackEnabled,
    }));
  }

  const hasPublishedDestination = results.some((item) =>
    ["published", "already-published"].includes(item.status));
  let queuedStudents = 0;
  if (hasPublishedDestination && gradePassbackEnabled) {
    queuedStudents = await queueGradeSignalForAssignmentAudience({
      db,
      assignmentId,
      assignment,
      reason: "initial-reconcile",
    });
  }

  return {
    assignmentId,
    results,
    queuedStudents,
    summary: {
      selected: results.length,
      published: results.filter((item) => item.status === "published").length,
      alreadyPublished: results.filter((item) => item.status === "already-published").length,
      inProgress: results.filter((item) => item.status === "in-progress").length,
      failed: results.filter((item) => item.status === "failed").length,
    },
  };
}

const resolveClassroomSectionLaunchToken = onRequest(
  { secrets: [LINK_ENCRYPTION_KEY] },
  (req, res) => {
    const appBaseUrl = readStudentAppBaseUrl();
    try {
      const payload = decryptLaunchToken(req.query.token);
      const sectionKey = publicationSectionKey(payload?.sectionKey);
      if (sectionKey === "whole") throw new Error("Section launch token is missing section identity.");
      const params = launchRedirectParams({ ...payload, sectionKey });
      res.redirect(302, `${appBaseUrl}?${params.toString()}`);
    } catch (error) {
      logger.warn("Rejected invalid Classroom section launch token", error);
      res.redirect(302, `${appBaseUrl}?launchError=invalid_token`);
    }
  }
);

async function writeGradeSyncAudit(db, publicationId, studentId, patch) {
  const syncId = gradeSyncDocumentId(publicationId, studentId);
  const stamp = await districtStampFor();
  await db.doc(`classroomGradeSyncs/${syncId}`).set(stamp("classroomGradeSyncs", {
    syncId,
    publicationId,
    studentId,
    ...patch,
    updatedAt: FieldValue.serverTimestamp(),
  }), { merge: true });
}

function sectionPublicationReleased(publication, now = Date.now()) {
  const publishAt = toDate(publication?.publishAt);
  return !publishAt || publishAt.getTime() <= now;
}

const syncSectionGradeToClassroom = onDocumentWritten(
  {
    document: "grades/{studentId}",
    secrets: GOOGLE_API_SECRETS,
    ...CLASSROOM_GRADE_TRIGGER_CAPACITY,
  },
  withRecordDistrict("syncSectionGradeToClassroom", async (event) => {
    const after = event.data?.after;
    if (!after?.exists) return;
    const afterData = after.data() || {};
    const beforeData = event.data?.before?.exists ? event.data.before.data() || {} : {};
    const afterByAssignment = afterData.gradesByAssignment || {};
    const beforeByAssignment = beforeData.gradesByAssignment || {};
    // A change that moves only time on task (a Next's `timeSpent`) is no
    // change: nothing here reads it (lib/classroomTrackerChange.js).
    const gradeChangedAssignmentIds = Object.keys(afterByAssignment).filter(
      (assignmentId) => trackerChangedBeyondTimeOnTask(beforeByAssignment[assignmentId], afterByAssignment[assignmentId])
    );
    const afterSignals = afterData.classroomReleaseSignals || {};
    const beforeSignals = beforeData.classroomReleaseSignals || {};
    const signaledAssignmentIds = Object.keys(afterSignals).filter(
      (assignmentId) => JSON.stringify(afterSignals[assignmentId]) !== JSON.stringify(beforeSignals[assignmentId])
    );
    const signaledSet = new Set(signaledAssignmentIds);
    // A completed Practice-based Recovery rescores a Warm-Up/DOL section, so it
    // wakes the section passback exactly like a changed answer does.
    const recoveryChangedIds = sectionRecoveryGrades.recoveryChangedAssignmentIds(afterData, beforeData);
    // A teacher's override changes the grade MathMaster shows, so it wakes the
    // section columns as it wakes the whole-assignment one. The two override
    // callables also send a Retry in the same write, so this reads nothing
    // more for them.
    const afterOverrides = afterData.teacherGradeOverridesByAssignment || {};
    const beforeOverrides = beforeData.teacherGradeOverridesByAssignment || {};
    const overrideChangedIds = [...new Set([...Object.keys(afterOverrides), ...Object.keys(beforeOverrides)])].filter(
      (assignmentId) => JSON.stringify(afterOverrides[assignmentId] || {}) !== JSON.stringify(beforeOverrides[assignmentId] || {})
    );
    const assignmentIds = [...new Set([...gradeChangedAssignmentIds, ...signaledAssignmentIds, ...recoveryChangedIds, ...overrideChangedIds])];
    // TT23: a support-profile change that moves which items the student owes
    // moves their section columns too. It gets the same push an answer would,
    // but only to correct a grade Classroom already holds (the whole-assignment
    // trigger in functions/index.js explains why).
    const profileMovedIds = await studentWorkloadIndices.profileMovedAssignmentIds({
      db: getFirestore(),
      beforeData,
      afterData,
      onError: (error) => logger.warn("Support-profile change: could not tell which assignments it moved", {
        studentId: event.params.studentId,
        message: String(error?.message || error),
      }),
    });
    const profileOnlyIds = new Set(profileMovedIds.filter((id) => !assignmentIds.includes(id)));
    assignmentIds.push(...profileOnlyIds);
    if (!assignmentIds.length) return;

    const db = getFirestore();
    const classroomByTeacher = new Map();
    // Once Google refuses a teacher for the per-minute limit, this push stops
    // calling it for that teacher; the rest of the columns wait in the queue.
    const teachersAtClassroomLimit = new Set();

    const changedBeyondSignal = new Set([...gradeChangedAssignmentIds, ...recoveryChangedIds, ...overrideChangedIds]);
    for (const assignmentId of assignmentIds) {
      const releaseSignal = signaledSet.has(assignmentId) ? afterSignals[assignmentId] : null;
      const signalReason = releaseSignalReason(releaseSignal);
      // A teacher's "Reconcile section grades" acts on that teacher's own
      // posts only, never a co-teacher's column, and reports what it did to
      // its run (lib/classroomReconcileRuns.js). A write that also changed the
      // student's work is an ordinary push to every column.
      const reconcileScope = changedBeyondSignal.has(assignmentId)
        ? null
        : classroomReconcileRuns.reconcileScopeOfSignal(releaseSignal);
      const runTally = reconcileScope?.runId ? classroomReconcileRuns.reconcileTally() : null;
      const reportRun = () => (runTally
        ? classroomReconcileRuns.recordReconcileStudent(db, {
          assignmentId,
          scope: reconcileScope,
          studentId: event.params.studentId,
          counts: runTally.counts,
          onError: (error) => logger.warn("Reconcile run report was not written", {
            assignmentId, studentId: event.params.studentId, message: String(error?.message || error),
          }),
        })
        : null);
      // eslint-disable-next-line no-await-in-loop
      const assignmentSnapshot = await db.doc(`assignments/${assignmentId}`).get();
      // A student the run cannot act on still reports, with no columns, so
      // the monitor does not wait for them.
      // eslint-disable-next-line no-await-in-loop
      if (!assignmentSnapshot.exists) { await reportRun(); continue; }
      const assignment = assignmentSnapshot.data() || {};
      // eslint-disable-next-line no-await-in-loop
      if (assignmentFeedbackIsHeld(assignment)) { await reportRun(); continue; }
      // eslint-disable-next-line no-await-in-loop
      if (!await require("./lib/retroactiveAccommodation").correctionSyncAllowed({ db, studentId: event.params.studentId, gradeData: afterData, assignment: { ...assignment, id: assignmentId } })) { await reportRun(); continue; }
      const questions = runtimeQuestionsFromAssignment(assignment);
      // A reduced-item-count accommodation omits items from this student's
      // work; every section column (and the Recovery original inside it) is
      // graded over the student's own required items, never with the omitted
      // ones as zeros (functions/lib/studentWorkloadIndices.js). Empty for
      // everyone else. (This path does not apply a Practice Pass; that is
      // unchanged here.)
      // eslint-disable-next-line no-await-in-loop
      const studentOmitted = await studentOmittedFor({
        assignment,
        gradeData: afterData,
        assignmentId,
        onError: (error) => logger.warn("Reduced-workload projection failed; grading every included item", {
          assignmentId, studentId: event.params.studentId, message: String(error?.message || error),
        }),
      });
      // A teacher's overrides decide the grade MathMaster shows, so every
      // column is graded with them, by the whole-assignment trigger's rules
      // (lib/classroomSectionGrade.js): a per-question score for the attempt
      // it was given on, and an assignment-level grade that replaces each
      // column's. They are applied once, here, with or without a workload
      // correction.
      const teacherOverrides = afterData.teacherGradeOverridesByAssignment?.[assignmentId] || {};
      const assignmentGradeOverride = activeAssignmentGradeOverride(teacherOverrides);
      let correctionPracticeWaived = [];
      if (afterData.profile?.workloadCorrections?.[assignmentId]) {
        const corrections = require("./lib/retroactiveAccommodation");
        correctionPracticeWaived = await corrections.readPracticeWaiver({ db, studentId: event.params.studentId, gradeData: afterData, assignment: { ...assignment, id: assignmentId } });
        correctionPracticeWaived.forEach((index) => studentOmitted.add(index));
      }
      // A completed Recovery credits its section at the recorded score in the
      // same section grade (functions/lib/sectionRecoveryGrades.js). Its
      // original is read with the teacher's corrections, as the whole
      // assignment's is, and the overrides inside a section it rescored are
      // dropped: they only shaped that original.
      // eslint-disable-next-line no-await-in-loop
      const recovered = await sectionRecoveryGrades.projectRecoveredGradeInputs({
        assignment,
        tracker: afterByAssignment[assignmentId] || {},
        questions,
        overrides: teacherOverrides,
        recoveryForAssignment: afterData.sectionRecoveryByAssignment?.[assignmentId] || null,
        // A Live Challenge Warm-Up result is the Warm-Up grade.
        challengeCredit: afterData.warmupChallengeByAssignment?.[assignmentId] || null,
        gradeProgress: gradeProgressWithTeacherOverrides,
        omittedIndices: studentOmitted,
      });
      const { tracker } = recovered;
      // A push queued again after Google's per-minute limit sends only the
      // columns that did not go through; the rest are already current.
      const quotaRetry = Math.max(0, Number(releaseSignal?.quotaRetry) || 0);
      // Only a teacher's Retry sends a column Classroom already holds. A
      // reconcile no longer does (the owner, 2026-11-19, option A): it sends
      // the columns whose evidence, stage or return state differ from what
      // was last sent, so a second run costs no Classroom call and a grade a
      // teacher typed in Classroom over a current column is left alone.
      const forceRetry = signalReason === "manual-retry" && quotaRetry === 0;
      // A teacher sending this grade again asks Google to return a submission
      // even if it refused before: Retry, Retry all, a grade override, a
      // resolved Recovery, a repost or a correction sync, all "manual-retry".
      // Nothing else does while the submission is unchanged.
      const teacherRetry = signalReason === "manual-retry" && quotaRetry === 0;
      const mayRequeue = quotaRetry < classroomPushQueue.MAX_QUOTA_RETRIES;
      let requeueForLimit = false;
      // Grades saved in Classroom whose return Google refused: counted for one
      // warning per assignment, not an error per column.
      const notReturned = { refused: 0, notAskedAgain: 0, states: new Set(), reasons: new Set() };

      // Only the publication fields used below: a link also carries its
      // launch URL, materials and title (issue #545, item 2). The same
      // documents as before, in the same place, so the same reads.
      // eslint-disable-next-line no-await-in-loop
      const publicationSnapshot = await db
        .collection("classroomLinks")
        .where("assignmentId", "==", assignmentId)
        .select(...SECTION_PASSBACK_LINK_FIELDS)
        .get();
      // Only to a course of the student's teacher now (lib/classroomGradeAudience.js).
      // eslint-disable-next-line no-await-in-loop
      const publications = await publicationsForStudent(db, {
        studentId: event.params.studentId,
        isRootAdminEmail: authLib.isRootAdminEmail,
        publications: publicationSnapshot.docs.filter((doc) => {
          const publication = doc.data() || {};
          return publication.publicationKind === "section"
            && publication.status === "published"
            && Boolean(publication.courseworkId)
            && publication.sectionGradePassbackEnabled !== false
            && classroomReconcileRuns.publicationInReconcileScope(reconcileScope, publication);
        }),
      });
      // eslint-disable-next-line no-await-in-loop
      if (!publications.length) { await reportRun(); continue; }

      const successfulBySection = new Map();
      let ownDeadlines = null;
      // A held return (NV02) is recorded for the scheduler once per student.
      let heldReturnRecorded = false;
      // One clock for this student's stage, deferral and release (H-116).
      const stageNow = Date.now();
      for (const publicationDoc of publications) {
        const publication = publicationDoc.data() || {};
        // "Not sent" is counted for the run only on the student's own class's
        // column: a column in another class's course was never theirs. (A
        // post that records no class counts; a column that is sent, or
        // fails, always counts, whatever class the student is in now.)
        const ownClassColumn = !publication.classId || String(publication.classId) === String(afterData.classId || "");
        const countNotSent = () => { if (ownClassColumn) runTally?.count("notSent"); };
        if (!sectionPublicationReleased(publication, Date.now())) { countNotSent(); continue; }
        if (publication.sectionKey === 'practice' && correctionPracticeWaived.length) { countNotSent(); continue; }

        let gradeResult;
        try {
          gradeResult = classroomPublicationGrade({
            assignment,
            publication,
            tracker,
            questions,
            gradeProgress: gradeProgressWithTeacherOverrides,
            overrides: recovered.overrides,
            assignmentGradeOverride,
            omittedIndices: studentOmitted,
          });
        } catch (error) {
          // eslint-disable-next-line no-await-in-loop
          await writeGradeSyncAudit(db, publicationDoc.id, event.params.studentId, {
            ...(afterData.profile?.workloadCorrections?.[assignmentId] ? { correctionEventId: afterData.profile.workloadCorrections[assignmentId].eventId } : {}),
            assignmentId,
            courseId: publication.courseId || null,
            courseworkId: publication.courseworkId || null,
            sectionKey: publication.sectionKey || null,
            sectionLabel: publication.sectionLabel || null,
            status: "invalid-section-publication",
            error: String(error?.message || error),
          });
          runTally?.count("failed");
          continue;
        }

        // A HELD Practice-based Recovery in this column's section (or any, for
        // a whole-assignment column): the section grade is not settled, so
        // nothing is sent until the teacher resolves the hold
        // (functions/lib/sectionRecoveryGrades.js). It holds this column even
        // when an assignment-level teacher grade decides the other columns:
        // the Recovery is still the teacher's to resolve
        // (tests/integration/sectionRecoveryPlatformFailure.test.mjs).
        const recoveryHold = sectionRecoveryGrades.recoveryPassbackHold({
          recoveryForAssignment: afterData.sectionRecoveryByAssignment?.[assignmentId] || null,
          sectionKey: gradeResult.sectionKey,
        });
        if (recoveryHold.held) {
          // eslint-disable-next-line no-await-in-loop
          await writeGradeSyncAudit(db, publicationDoc.id, event.params.studentId, {
            ...(afterData.profile?.workloadCorrections?.[assignmentId] ? { correctionEventId: afterData.profile.workloadCorrections[assignmentId].eventId } : {}),
            assignmentId,
            courseId: publication.courseId || null,
            courseworkId: publication.courseworkId || null,
            sectionKey: gradeResult.sectionKey,
            sectionLabel: gradeResult.sectionLabel,
            status: "recovery-held",
            stage: "recovery-held",
            // No number: a held row must never read as a grade that was sent.
            grade: null,
            isFinal: false,
            recoveryHeldSections: recoveryHold.sections,
            studentVisible: false,
            returnedToStudent: false,
            message: sectionRecoveryGrades.RECOVERY_HELD_SYNC_MESSAGE,
          });
          countNotSent();
          continue;
        }

        // The student's own due time and final cutoff — their private
        // extension and extra-time dates (H-116) — read once per assignment.
        if (!ownDeadlines) {
          // eslint-disable-next-line no-await-in-loop
          ownDeadlines = await classroomStudentCheckpoints.studentClassroomDeadlinesFor({
            db, assignmentId, assignment, studentId: event.params.studentId, studentProfile: afterData.profile || null,
          });
          // A class-wide "final"/"due" wake-up that reached this student
          // before their own time is set aside below; record their own time
          // so the section checkpoint scheduler wakes them again then.
          const deferredCheckpoint = deferredClassCheckpoint({
            assignment, releaseSignal, nowValue: stageNow,
            studentFinalCutoff: ownDeadlines.studentFinalCutoff, studentDueAt: ownDeadlines.studentDueAt,
          });
          if (deferredCheckpoint) {
            // eslint-disable-next-line no-await-in-loop
            await classroomStudentCheckpoints.recordDeferredStudentCheckpoint({
              stateRef: db.collection(SECTION_CHECKPOINT_COLLECTION).doc(assignmentId),
              assignmentId,
              studentId: event.params.studentId,
              deferred: deferredCheckpoint,
            });
          }
        }
        const stage = resolveClassroomGradeStage({
          assignment,
          progress: gradeResult,
          releaseSignal,
          nowValue: stageNow,
          studentFinalCutoff: ownDeadlines.studentFinalCutoff,
          studentDueAt: ownDeadlines.studentDueAt,
        });
        if (!stage) { countNotSent(); continue; }
        // Only a Recovery on record: the other parts are left blank at every
        // stage, the final cutoff included (the same rule as TEAMS).
        // eslint-disable-next-line no-await-in-loop
        const leftBlank = !assignmentGradeOverride && await sectionRecoveryGrades.partLeftBlankAfterRecovery({
          sectionKey: gradeResult.sectionKey,
          partIndices: gradeResult.questionIndices,
          recoveryForAssignment: afterData.sectionRecoveryByAssignment?.[assignmentId] || null,
          tracker: afterByAssignment[assignmentId] || null,
          challengeCredit: afterData.warmupChallengeByAssignment?.[assignmentId] || null,
          overrides: teacherOverrides,
        });
        // No work at the due date: nothing is sent, and Classroom shows the
        // work as Missing (lib/classroomMissingWork.js).
        if (leftBlank) gradeResult.leftBlankAfterRecovery = true;
        if (noWorkIsMissingNotZero({ stage, progress: gradeResult })) {
          // A teacher's Retry on a row that was left failed is answered on
          // the row: why nothing was sent (lib/classroomMissingWork.js).
          const sayBlank = leftBlank && stage === "final-deadline";
          if (signalReason === "manual-retry" || sayBlank) {
            // eslint-disable-next-line no-await-in-loop
            const noWorkPrior = await db.doc(`classroomGradeSyncs/${gradeSyncDocumentId(publicationDoc.id, event.params.studentId)}`).get();
            if (noWorkRetryRowIsDue({
              signalReason: sayBlank ? "manual-retry" : signalReason,
              priorExists: sayBlank || noWorkPrior.exists,
              prior: noWorkPrior.data() || {},
            })) {
              // eslint-disable-next-line no-await-in-loop
              await writeGradeSyncAudit(db, publicationDoc.id, event.params.studentId, {
                // A correction sync's event, as every row of this trigger carries it.
                ...(afterData.profile?.workloadCorrections?.[assignmentId] ? { correctionEventId: afterData.profile.workloadCorrections[assignmentId].eventId } : {}),
                assignmentId,
                courseId: publication.courseId || null,
                courseworkId: publication.courseworkId || null,
                sectionKey: gradeResult.sectionKey,
                sectionLabel: gradeResult.sectionLabel,
                ...noWorkRetryRow({
                  stage, progress: gradeResult, clearedErrors: clearedClassroomErrorFields(),
                  ...(leftBlank ? { message: CLASSROOM_RECOVERY_BLANK_MESSAGE } : {}),
                }),
              });
            }
          }
          countNotSent();
          continue;
        }
        const releasePolicy = classroomGradeReleasePolicy({
          stage, assignment, nowValue: stageNow, studentDueAt: ownDeadlines.studentDueAt, studentFinalCutoff: ownDeadlines.studentFinalCutoff,
        });
        // NV02: a partial grade held for the student's own extended time is
        // returned at their own cutoff; the section scheduler wakes them then.
        if (releasePolicy.heldUntilMs && !heldReturnRecorded) {
          heldReturnRecorded = true;
          // eslint-disable-next-line no-await-in-loop
          await classroomStudentCheckpoints.recordDeferredStudentCheckpoint({
            stateRef: db.collection(SECTION_CHECKPOINT_COLLECTION).doc(assignmentId),
            assignmentId,
            studentId: event.params.studentId,
            deferred: { kind: "final", atMs: releasePolicy.heldUntilMs },
          });
        }
        const courseId = String(publication.courseId || "");
        if (!courseId) { countNotSent(); continue; }
        const maxPoints = classroomMaxPoints(publication.maxPoints);
        const classroomGrade = Math.round((gradeResult.grade / 100) * maxPoints * 100) / 100;
        const isFinal = ["final-complete", "final-deadline"].includes(stage);

        const syncId = gradeSyncDocumentId(publicationDoc.id, event.params.studentId);
        // eslint-disable-next-line no-await-in-loop
        const priorSnapshot = await db.doc(`classroomGradeSyncs/${syncId}`).get();
        const prior = priorSnapshot.exists ? priorSnapshot.data() || {} : {};
        // TT23: woken by a profile change alone, this column is corrected only
        // if Classroom already holds a pushed grade and the grade now differs.
        if (profileOnlyIds.has(assignmentId) && !studentWorkloadIndices.profileChangeNeedsPush(prior, gradeResult.grade)) continue;
        const priorReturned = prior.returnedToStudent === true
          || String(prior.submissionState || "").toUpperCase() === "RETURNED";
        const evidenceFingerprint = sectionGradeEvidenceFingerprint({
          assignmentId,
          publicationId: publicationDoc.id,
          sectionKey: gradeResult.sectionKey,
          questionIndices: gradeResult.questionIndices,
          tracker,
          grade: gradeResult.grade,
          classroomGrade,
          maxPoints,
          stage,
          studentVisible: releasePolicy.studentVisible,
        });
        if (
          (!forceRetry || (afterData.profile?.workloadCorrections?.[assignmentId]?.eventId
            && prior.correctionEventId === afterData.profile.workloadCorrections[assignmentId].eventId))
          && (sectionGradeSyncIsCurrent({
            prior,
            evidenceFingerprint,
            returnedToStudent: priorReturned,
            shouldReturn: releasePolicy.shouldReturn,
          })
            // A reconcile's own stage label never matches the last ordinary
            // push's: for it, "current" is the grade Classroom holds
            // (lib/classroomSectionGradeReconciliation.js).
            || (signalReason === classroomReconcileRuns.RECONCILE_REASON && sectionGradeHeldByClassroom({
              prior,
              grade: gradeResult.grade,
              classroomGrade,
              maxPoints,
              studentVisible: releasePolicy.studentVisible,
              returnedToStudent: priorReturned,
              shouldReturn: releasePolicy.shouldReturn,
              courseworkId: publication.courseworkId,
            })))
        ) {
          // Current because this run sent it (an earlier pass, or the same
          // event delivered twice): still repaired, not "already up to date".
          runTally?.count(prior.reconcileRunId && prior.reconcileRunId === reconcileScope?.runId ? "repaired" : "upToDate");
          continue;
        }
        // Which run sent this column, on the row it writes anyway.
        const runStamp = reconcileScope?.runId ? { reconcileRunId: reconcileScope.runId } : {};

        const teacherUid = String(publication.teacherUid || "").trim();
        if (!teacherUid) { countNotSent(); continue; }
        // The roster link before the teacher's Google client: a student who
        // is not in this course is "not linked", whatever state the teacher's
        // connection is in. Asked the other way round, an expired connection
        // marked every student of every other course "auth-error" on this
        // teacher's columns, and a reconcile counted them as failed.
        const rosterLinkId = rosterLinkDocumentId(courseId, event.params.studentId);
        // eslint-disable-next-line no-await-in-loop
        const rosterLinkSnapshot = await db.doc(`classroomRosterLinks/${rosterLinkId}`).get();
        const googleUserId = rosterLinkSnapshot.exists
          ? String(rosterLinkSnapshot.data()?.googleUserId || "").trim()
          : "";
        if (!googleUserId) {
          // eslint-disable-next-line no-await-in-loop
          await writeGradeSyncAudit(db, publicationDoc.id, event.params.studentId, {
            ...(afterData.profile?.workloadCorrections?.[assignmentId] ? { correctionEventId: afterData.profile.workloadCorrections[assignmentId].eventId } : {}),
            assignmentId,
            courseId,
            courseworkId: publication.courseworkId,
            sectionKey: gradeResult.sectionKey,
            sectionLabel: gradeResult.sectionLabel,
            status: "skipped-unlinked",
            stage,
            grade: gradeResult.grade,
            classroomGrade,
            maxPoints,
            attempted: gradeResult.attempted,
            total: gradeResult.total,
            creditOnAttempted: gradeResult.creditOnAttempted,
            isFinal,
            studentVisible: releasePolicy.studentVisible,
            returnedToStudent: false,
            message: "Student is not linked to this Classroom course.",
          });
          countNotSent();
          continue;
        }

        let classroom = classroomByTeacher.get(teacherUid);
        if (!classroom) {
          try {
            // eslint-disable-next-line no-await-in-loop
            classroom = await classroomLib.getClassroomClient(teacherUid);
            classroomByTeacher.set(teacherUid, classroom);
          } catch (error) {
            // eslint-disable-next-line no-await-in-loop
            await writeGradeSyncAudit(db, publicationDoc.id, event.params.studentId, {
            ...(afterData.profile?.workloadCorrections?.[assignmentId] ? { correctionEventId: afterData.profile.workloadCorrections[assignmentId].eventId } : {}),
              assignmentId,
              courseId,
              courseworkId: publication.courseworkId,
              sectionKey: gradeResult.sectionKey,
              sectionLabel: gradeResult.sectionLabel,
              status: "auth-error",
              stage,
              grade: gradeResult.grade,
              classroomGrade,
              maxPoints,
              attempted: gradeResult.attempted,
              total: gradeResult.total,
              creditOnAttempted: gradeResult.creditOnAttempted,
              isFinal,
              studentVisible: releasePolicy.studentVisible,
              returnedToStudent: false,
              message: String(error?.message || error),
            });
            runTally?.count("failed");
            continue;
          }
        }

        if (teachersAtClassroomLimit.has(teacherUid)) {
          // eslint-disable-next-line no-await-in-loop
          await writeGradeSyncAudit(db, publicationDoc.id, event.params.studentId, {
            ...(afterData.profile?.workloadCorrections?.[assignmentId] ? { correctionEventId: afterData.profile.workloadCorrections[assignmentId].eventId } : {}),
            assignmentId,
            courseId,
            courseworkId: publication.courseworkId,
            sectionKey: gradeResult.sectionKey,
            sectionLabel: gradeResult.sectionLabel,
            stage,
            grade: gradeResult.grade,
            classroomGrade,
            maxPoints,
            attempted: gradeResult.attempted,
            total: gradeResult.total,
            creditOnAttempted: gradeResult.creditOnAttempted,
            isFinal,
            studentVisible: releasePolicy.studentVisible,
            returnedToStudent: false,
            ...classroomPushHeldForLimit({ mayRequeue }),
          });
          requeueForLimit = requeueForLimit || mayRequeue;
          runTally?.count(mayRequeue ? "waiting" : "failed");
          continue;
        }

        try {
          // eslint-disable-next-line no-await-in-loop
          const submission = await classroomLib.findSubmissionForStudent(classroom, {
            courseId,
            courseWorkId: publication.courseworkId,
            googleUserId,
          });
          if (!submission) {
            // eslint-disable-next-line no-await-in-loop
            await writeGradeSyncAudit(db, publicationDoc.id, event.params.studentId, {
            ...(afterData.profile?.workloadCorrections?.[assignmentId] ? { correctionEventId: afterData.profile.workloadCorrections[assignmentId].eventId } : {}),
              assignmentId,
              courseId,
              courseworkId: publication.courseworkId,
              sectionKey: gradeResult.sectionKey,
              sectionLabel: gradeResult.sectionLabel,
              status: "submission-not-found",
              stage,
              grade: gradeResult.grade,
              classroomGrade,
              maxPoints,
              attempted: gradeResult.attempted,
              total: gradeResult.total,
              creditOnAttempted: gradeResult.creditOnAttempted,
              isFinal,
              studentVisible: releasePolicy.studentVisible,
              returnedToStudent: false,
            });
            runTally?.count("failed");
            continue;
          }

          // eslint-disable-next-line no-await-in-loop
          if (!await require("./lib/retroactiveAccommodation").correctionSyncAllowed({ db, studentId: event.params.studentId, gradeData: afterData, assignment: { ...assignment, id: assignmentId } })) { countNotSent(); continue; }
          const patched = await classroomLib.patchGrade(classroom, {
            courseId,
            courseWorkId: publication.courseworkId,
            submissionId: submission.id,
            grade: classroomGrade,
            assignToStudent: releasePolicy.assignToStudent,
          });
          let submissionState = patched.state || submission.state || null;
          let returnedToStudent = String(submissionState || "").toUpperCase() === "RETURNED";
          let returnRefusal = null;
          if (releasePolicy.shouldReturn && !returnedToStudent) {
            // Google returns only work the student turned in. Once it has
            // refused this submission, it is not asked again while the
            // submission is in the same state (lib/classroomPushErrors.js).
            returnRefusal = teacherRetry ? null : standingClassroomReturnRefusal({
              prior,
              courseworkId: publication.courseworkId,
              submissionId: submission.id,
              submissionState,
            });
            if (returnRefusal) {
              notReturned.notAskedAgain += 1;
            } else {
              try {
                // eslint-disable-next-line no-await-in-loop
                await classroomLib.returnSubmission(classroom, {
                  courseId,
                  courseWorkId: publication.courseworkId,
                  submissionId: submission.id,
                });
                submissionState = "RETURNED";
                returnedToStudent = true;
              } catch (error) {
                returnRefusal = classroomReturnRefusal(error, { submissionState });
                // Every other refusal is a failed push, as before.
                if (!returnRefusal) throw error;
                notReturned.refused += 1;
              }
            }
          }

          if (returnRefusal) {
            notReturned.states.add(returnRefusal.submissionState || "unknown");
            notReturned.reasons.add(returnRefusal.reason);
            // The grade is in Classroom; only its return is missing.
            // eslint-disable-next-line no-await-in-loop
            await writeGradeSyncAudit(db, publicationDoc.id, event.params.studentId, {
              ...(afterData.profile?.workloadCorrections?.[assignmentId] ? { correctionEventId: afterData.profile.workloadCorrections[assignmentId].eventId } : {}),
              assignmentId,
              courseId,
              courseworkId: publication.courseworkId,
              submissionId: submission.id,
              submissionState,
              stage,
              grade: gradeResult.grade,
              classroomGrade,
              maxPoints,
              attempted: gradeResult.attempted,
              total: gradeResult.total,
              creditOnAttempted: gradeResult.creditOnAttempted,
              isFinal,
              studentVisible: releasePolicy.studentVisible,
              returnedToStudent: false,
              sectionKey: gradeResult.sectionKey,
              sectionLabel: gradeResult.sectionLabel,
              questionIndices: gradeResult.questionIndices,
              gradePassbackMode: "section",
              reconciliationVersion: CLASSROOM_SECTION_GRADE_RECONCILIATION_VERSION,
              evidenceFingerprint,
              syncedAt: FieldValue.serverTimestamp(),
              ...returnRefusal.audit,
              ...runStamp,
            });
            // The grade is in Classroom; only its return is missing.
            runTally?.count("repaired");
            continue;
          }

          // eslint-disable-next-line no-await-in-loop
          await writeGradeSyncAudit(db, publicationDoc.id, event.params.studentId, {
            ...(afterData.profile?.workloadCorrections?.[assignmentId] ? { correctionEventId: afterData.profile.workloadCorrections[assignmentId].eventId } : {}),
            ...clearedReturnRefusalFields(prior),
            ...clearedClassroomErrorFields(),
            assignmentId,
            courseId,
            courseworkId: publication.courseworkId,
            submissionId: submission.id,
            submissionState,
            status: "synced",
            stage,
            grade: gradeResult.grade,
            classroomGrade,
            maxPoints,
            attempted: gradeResult.attempted,
            total: gradeResult.total,
            creditOnAttempted: gradeResult.creditOnAttempted,
            isFinal,
            studentVisible: releasePolicy.studentVisible,
            returnedToStudent,
            sectionKey: gradeResult.sectionKey,
            sectionLabel: gradeResult.sectionLabel,
            questionIndices: gradeResult.questionIndices,
            gradePassbackMode: "section",
            reconciliationVersion: CLASSROOM_SECTION_GRADE_RECONCILIATION_VERSION,
            evidenceFingerprint,
            syncedAt: FieldValue.serverTimestamp(),
            ...runStamp,
          });
          runTally?.count("repaired");
          successfulBySection.set(gradeResult.sectionKey, {
            assignmentId,
            sectionKey: gradeResult.sectionKey,
            sectionLabel: gradeResult.sectionLabel,
            grade: gradeResult.grade,
            stage,
            attempted: gradeResult.attempted,
            total: gradeResult.total,
            isFinal,
            studentVisible: releasePolicy.studentVisible,
            returnedToStudent,
            syncedAt: new Date().toISOString(),
          });
        } catch (error) {
          const failure = classroomPushFailure(error, { mayRequeue });
          if (failure.quota) {
            teachersAtClassroomLimit.add(teacherUid);
            requeueForLimit = requeueForLimit || mayRequeue;
          }
          runTally?.count(failure.quota && mayRequeue ? "waiting" : "failed");
          // Not `message`: the logger's own message field would replace it.
          logger.error("Section grade passback failed", {
            assignmentId,
            studentId: event.params.studentId,
            courseId,
            sectionKey: gradeResult.sectionKey,
            step: failure.description.step,
            httpStatus: failure.description.httpStatus,
            googleStatus: failure.description.googleStatus,
            reasons: failure.description.reasons,
            error: failure.description.message,
          });
          // eslint-disable-next-line no-await-in-loop
          await writeGradeSyncAudit(db, publicationDoc.id, event.params.studentId, {
            ...(afterData.profile?.workloadCorrections?.[assignmentId] ? { correctionEventId: afterData.profile.workloadCorrections[assignmentId].eventId } : {}),
            assignmentId,
            courseId,
            courseworkId: publication.courseworkId,
            sectionKey: gradeResult.sectionKey,
            sectionLabel: gradeResult.sectionLabel,
            stage,
            grade: gradeResult.grade,
            classroomGrade,
            maxPoints,
            attempted: gradeResult.attempted,
            total: gradeResult.total,
            creditOnAttempted: gradeResult.creditOnAttempted,
            isFinal,
            studentVisible: releasePolicy.studentVisible,
            returnedToStudent: false,
            ...failure.audit,
          });
        }
      }

      if (notReturned.refused || notReturned.notAskedAgain) {
        logger.warn("Section grades saved in Classroom but not returned", {
          assignmentId,
          studentId: event.params.studentId,
          // Google refused the return in this push.
          refused: notReturned.refused,
          // Refused before, and the submission has not changed: not asked.
          notAskedAgain: notReturned.notAskedAgain,
          submissionStates: [...notReturned.states],
          reasons: [...notReturned.reasons],
        });
      }

      if (successfulBySection.size) {
        // A draft receipt no student screen shows, over none or another
        // draft, is not written (lib/classroomGradeRuntime.js
        // classroomReceiptNeedsWriting): the write would only run both grades
        // triggers again.
        const storedReceipts = afterData.classroomSectionSyncStatusByAssignment?.[assignmentId] || {};
        const updateArgs = [];
        successfulBySection.forEach((status, sectionKey) => {
          if (!classroomReceiptNeedsWriting(status, storedReceipts[sectionKey])) return;
          updateArgs.push(
            new FieldPath("classroomSectionSyncStatusByAssignment", assignmentId, sectionKey),
            status
          );
        });
        // eslint-disable-next-line no-await-in-loop
        if (updateArgs.length) await after.ref.update(...updateArgs);
      }

      if (requeueForLimit) {
        // eslint-disable-next-line no-await-in-loop
        await classroomPushQueue.requeueClassroomPushAfterQuota(db, {
          assignmentId,
          studentId: event.params.studentId,
          reason: signalReason,
          quotaRetry,
          // A reconcile run's retry stays that run's, and that teacher's.
          runId: releaseSignal?.runId,
          scopeTeacherUid: releaseSignal?.scopeTeacherUid,
        });
      }
      // eslint-disable-next-line no-await-in-loop
      await reportRun();
    }
  }
));

const queueClassroomSectionGradeCheckpoints = onSchedule({
  schedule: "every 5 minutes",
  invoker: "private",
  // A catch-up flags several whole classes. A run cut off at the 60 s default
  // carries on without CPU and overlaps the next one (Oct 14, 2026).
  timeoutSeconds: 300,
}, withEachDistrict("queueClassroomSectionGradeCheckpoints", undefined, async () => {
  if (!(await districtFeatureEnabled("lmsSync"))) return runIsOff();
  const db = getFirestore();
  const now = Date.now();
  const cutoff = now - SECTION_CHECKPOINT_LOOKBACK_MS;
  // Split-section publications only, asked of Firestore (issue #545): 445 of
  // the 480 published links on Nov 11, 2026, where this read all 480 every 5
  // minutes and dropped the whole-assignment ones itself
  // (tests/platform/classroomCheckpointScans.test.mjs). Every one of them, a
  // page at a time: one unordered limit(1000) would have dropped classes'
  // checkpoints past 1,000 links (lib/classroomCheckpointScan.js).
  // With scopeJobWalks on, this district's links only (the jobs design, decision 1); off, every link, as before.
  const walkDistrict = await jobWalkDistrict();
  const scan = await classroomCheckpointScan.scanPublishedLinks(db, {
    filters: [["status", "published"], ["publicationKind", "section"], ...(walkDistrict ? [["district", walkDistrict]] : [])],
    fields: ["publicationKind", "courseworkId", "sectionGradePassbackEnabled", "assignmentId", ...(walkDistrict ? ["district"] : [])],
  });
  const scanConcerns = classroomCheckpointScan.checkpointScanConcerns({ links: scan.docs.length, complete: scan.complete });
  if (!scan.complete) {
    logger.error("Section checkpoint scan stopped at its limit", { links: scan.docs.length, pages: scan.pages, concerns: scanConcerns });
  } else if (scanConcerns.length) {
    logger.warn("Section checkpoint scan is near its limits", { links: scan.docs.length, pages: scan.pages, concerns: scanConcerns });
  }
  const assignmentIds = [...new Set(scan.docs
    .map((doc) => doc.data() || {})
    .filter((publication) => publication.publicationKind === "section"
      && publication.courseworkId
      && publication.sectionGradePassbackEnabled !== false)
    .map((publication) => String(publication.assignmentId || "").trim())
    .filter(Boolean))];
  if (!assignmentIds.length) return;

  const assignmentSnapshots = await classroomCheckpointScan.getAllInBatches(
    db,
    assignmentIds.map((assignmentId) => db.doc(`assignments/${assignmentId}`)),
    { fieldMask: walkDistrict ? [...SECTION_CHECKPOINT_ASSIGNMENT_FIELDS, "district"] : SECTION_CHECKPOINT_ASSIGNMENT_FIELDS }
  );
  const existingAssignments = assignmentSnapshots.filter((snapshot) => snapshot.exists);
  // Each assignment's state document, read a hundred at a time rather than one
  // by one: 81 on Nov 11, 2026, most of a run's 3.5 s. A run writes only each
  // assignment's own state, so this reads what the loop would have read; a
  // student a trigger records meanwhile is woken on the next run.
  const stateSnapshots = await classroomCheckpointScan.getAllInBatches(
    db,
    existingAssignments.map((snapshot) => db.collection(SECTION_CHECKPOINT_COLLECTION).doc(snapshot.id))
  );
  const stateById = new Map(stateSnapshots.map((snapshot) => [snapshot.id, snapshot]));
  const stamp = await districtStampFor();

  const refused = [];
  for (const assignmentSnapshot of existingAssignments) {
    const assignmentId = assignmentSnapshot.id;
    const assignment = assignmentSnapshot.data() || {};
    const releaseAt = toDate(assignment.releaseAt || assignment.releaseDate);
    const dueAt = toDate(assignment.dueAt || assignment.dueDate);
    const lateDueAt = toDate(
      assignment.lateDueAt || assignment.lateDueDate || assignment.dueAt || assignment.dueDate
    );
    const stateRef = db.collection(SECTION_CHECKPOINT_COLLECTION).doc(assignmentId);
    const stateSnapshot = stateById.get(assignmentId);
    const state = stateSnapshot?.exists ? stateSnapshot.data() || {} : {};
    try {
      // A state the stamp refuses (stored as another district's) is refused before any push is queued.
      stamp(stateRef, {}, { stored: stateSnapshot });

      // H-116: wake each student whose OWN due time or final cutoff has now
      // arrived — recorded by the section trigger when it set the class's
      // wake-up aside for them (deferredClassCheckpoint).
      // eslint-disable-next-line no-await-in-loop
      await classroomStudentCheckpoints.wakeArrivedStudentCheckpoints({
        stateRef,
        state,
        now,
        enqueue: ({ studentIds, reason }) => classroomPushQueue.enqueueClassroomPushes(db, {
          assignmentId, studentIds, reason, source: reason,
        }),
      });

      let reason = null;
      let statePatch = null;
      if (
        lateDueAt
        && lateDueAt.getTime() <= now
        && lateDueAt.getTime() >= cutoff
        && (!state.finalQueuedAt || state.finalDueAt !== lateDueAt.toISOString())
      ) {
        reason = "final-deadline";
        statePatch = { finalQueuedAt: new Date(now).toISOString(), finalDueAt: lateDueAt.toISOString() };
      } else if (
        dueAt
        && dueAt.getTime() <= now
        && dueAt.getTime() >= cutoff
        && (!state.dueQueuedAt || state.dueAt !== dueAt.toISOString())
      ) {
        reason = "due-checkpoint";
        statePatch = { dueQueuedAt: new Date(now).toISOString(), dueAt: dueAt.toISOString() };
      } else if (
        releaseAt
        && releaseAt.getTime() <= now
        && releaseAt.getTime() >= cutoff
        && (!state.releaseQueuedAt || state.releaseAt !== releaseAt.toISOString())
      ) {
        reason = "initial-reconcile";
        statePatch = { releaseQueuedAt: new Date(now).toISOString(), releaseAt: releaseAt.toISOString() };
      }

      if (!reason) continue;
      // The pushes and the state that says so, in one transaction (lib/classroomPushQueue.js).
      // eslint-disable-next-line no-await-in-loop
      await queueGradeSignalForAssignmentAudience({
        db,
        assignmentId,
        assignment,
        reason,
        walkDistrict,
        withState: { stateRef, stateFields: (queuedStudents) => ({
          assignmentId,
          ...statePatch,
          queuedStudents,
          updatedAt: FieldValue.serverTimestamp(),
        }) },
      });
    } catch (error) {
      refused.push({ assignmentId, message: String(error?.message ?? error).slice(0, 200) });
    }
  }

  // The run may last 300 s; one that takes this long says so while it still fits.
  const elapsedMs = Date.now() - now;
  if (elapsedMs >= classroomCheckpointScan.CHECKPOINT_SLOW_RUN_MS) {
    logger.warn("Section checkpoint scan is near its limits", {
      links: scan.docs.length, assignments: assignmentIds.length, elapsedMs, concerns: ["slow-run"],
    });
  }
  // An assignment refused or failed above was set aside so the others still ran: the run fails naming it.
  countRun(() => ({ examined: existingAssignments.length, refused: refused.length }));
  classroomCheckpointScan.failIfAnyRefused(logger, "queueClassroomSectionGradeCheckpoints", refused);
}));

// Releases queued Classroom grade pushes a minute's worth at a time.
const drainClassroomPushQueue = onSchedule({
  schedule: "every 1 minutes",
  invoker: "private",
  timeoutSeconds: 120,
}, withEachDistrict("drainClassroomPushQueue", undefined, async () => {
  if (!(await districtFeatureEnabled("lmsSync"))) return runIsOff();
  // With scopeJobWalks on, this district's pushes, under its own lease (the jobs design, decision 1).
  const result = await classroomPushQueue.drainClassroomPushQueue(getFirestore(), { walkDistrict: await jobWalkDistrict() });
  countRun(() => ({ examined: result.due, released: result.released, held: result.held, missingGradeRecords: result.missingGradeRecords }));
  if (result.due) logger.info("Classroom push queue", result);
}));

module.exports = {
  publishAssignmentSectionsHandler,
  cloudFunctions: {
    drainClassroomPushQueue,
    reconcileClassroomSectionGrades,
    resolveClassroomSectionLaunchToken,
    syncSectionGradeToClassroom,
    queueClassroomSectionGradeCheckpoints,
  },
};
