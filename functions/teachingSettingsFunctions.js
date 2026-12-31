"use strict";

/*
 * TEACHER SETTINGS (docs/plans/teacher-settings-design.md): how a new lesson
 * starts, chosen by its teacher (step 1), and the rules it is given with (step
 * 2, writeLessonRules at the end). One callable; the rules are in
 * shared/teachingSettings.mjs and the reads and writes in
 * shared/teachingSettingsStore.mjs.
 *
 *   open      the caller's own choices, and those of the classes asked about
 *             that they teach
 *   changes   the record of changes, for one class or for all their classes
 *   save      new values; undo   one change's old values put back
 *
 *   saveProposed   what the built-in AI proposed, once the teacher presses the
 *             button (step 6; its own switch, TEACHING_SETTINGS_AI)
 *
 * Switched off (shared/teachingSettingsSwitch.mjs), it refuses before it reads
 * a teacher's settings or a class.
 */

const { getFirestore } = require("firebase-admin/firestore");
const { onDocumentCreated, onDocumentWritten } = require("firebase-functions/v2/firestore");
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const logger = require("firebase-functions/logger");
const { withCallerDistrict, withRecordDistrict } = require("./lib/districtRequest");
const { sharedSettingsBound } = require("./lib/sharedSettings");
const { callerEmail, requireDistrictFeature, requireTeacher } = require("./functionsCommon");
const { districtStampFor } = require("./lib/districtStamp");
const { ANTHROPIC_SECRETS } = require("./lib/config");

/** One class's pacing, weekly Path goal or skill choices, by its teacher (shared/classChoicesStore.mjs; its own switch, OWN_CLASS_CHOICES). */
async function saveClassChoice(request) {
  const { ownClassChoicesOn } = await import("./shared/teachingSettingsSwitch.mjs");
  if (!ownClassChoicesOn()) throw new HttpsError("failed-precondition", "This is not on yet.");
  await sharedSettingsBound();
  const store = await import("./shared/classChoicesStore.mjs");
  const { kind, classId, value } = request.data;
  try {
    return await store.saveClassChoice(getFirestore(), { kind, classId, value, teacher: { email: callerEmail(request) } });
  } catch (error) {
    if (error?.name === "TeachingSettingsError") throw new HttpsError(error.code, error.message);
    throw error;
  }
}

exports.teachingSettings = onCall(withCallerDistrict("teachingSettings", async (request) => {
  await requireTeacher(request);
  if (request.data?.action === "classChoice") return saveClassChoice(request);
  const { teachingSettingsAiOn, teachingSettingsOn } = await import("./shared/teachingSettingsSwitch.mjs");
  if (!teachingSettingsOn()) throw new HttpsError("failed-precondition", "Starting values for lessons are not on yet.");
  if (request.data?.action === "saveProposed" && !teachingSettingsAiOn()) throw new HttpsError("failed-precondition", "This is not on yet.");
  const store = await import("./shared/teachingSettingsStore.mjs");
  const data = request.data || {};
  const given = {
    level: data.level,
    classId: data.classId,
    classIds: data.classIds,
    values: data.values,
    baseRevision: data.baseRevision,
    changeId: data.changeId,
    targets: data.targets,
    teacherRevision: data.teacherRevision,
    teacher: { email: callerEmail(request) },
  };
  const actions = {
    open: store.openTeachingSettings,
    changes: store.listTeachingSettingsChanges,
    save: store.saveTeachingSettings,
    undo: store.undoTeachingSettings,
    saveProposed: store.saveProposedTeachingSettings,
  };
  if (!Object.hasOwn(actions, data.action)) throw new HttpsError("invalid-argument", "Say what to do.");
  try {
    return await actions[data.action](getFirestore(), given);
  } catch (error) {
    if (error?.name === "TeachingSettingsError") throw new HttpsError(error.code, error.message);
    throw error;
  }
}));

/**
 * WHAT A TEACHER ASKED FOR, AS A LIST OF CHANGES (step 6; lib/teachingSettingsProposalRun.js).
 * It answers and saves nothing. Switched off, it refuses before it reads or sends anything.
 */
exports.proposeTeachingSettings = onCall({ secrets: ANTHROPIC_SECRETS, timeoutSeconds: 90, memory: "512MiB" }, withCallerDistrict("proposeTeachingSettings", async (request) => {
  const uid = await requireTeacher(request);
  // A district without AI help is told so first, whatever this switch says.
  await requireDistrictFeature("aiAssist", request.auth);
  const { teachingSettingsAiOn } = await import("./shared/teachingSettingsSwitch.mjs");
  if (!teachingSettingsAiOn()) throw new HttpsError("failed-precondition", "This is not on yet.");
  const { requestDistrict } = await import("./shared/districtTenancy.mjs");
  const { proposeTeachingSettings } = require("./lib/teachingSettingsProposalRun");
  const stamp = await districtStampFor(request.auth);
  try {
    return await proposeTeachingSettings({
      db: getFirestore(),
      stamp,
      district: requestDistrict(request.auth),
      uid: String(uid),
      email: callerEmail(request),
      words: request.data?.words,
    });
  } catch (error) {
    if (["AiSpendError", "TeachingSettingsError"].includes(error?.name)) throw new HttpsError(error.code, error.message);
    throw error;
  }
}));

/**
 * THE RULES ON THE LESSON (step 2; shared/lessonRules.mjs): when a lesson is
 * given to a class, that class's rules are written onto it, once. Switched off,
 * it ends before it reads anything. Retried: a copy that was never written
 * would leave the lesson with today's rules for good, and a second delivery
 * writes nothing.
 */
exports.writeLessonRules = onDocumentWritten(
  { document: "assignments/{assignmentId}", retry: true },
  withRecordDistrict("writeLessonRules", async (event) => {
    const { latePointsOn, lessonRulesOn } = await import("./shared/teachingSettingsSwitch.mjs");
    if (!lessonRulesOn()) return;
    const dataOf = (snapshot) => (snapshot?.exists ? snapshot.data() || {} : null);
    const store = await import("./shared/lessonRulesStore.mjs");
    const { written } = await store.writeLessonRules(getFirestore(), {
      assignmentId: event.params.assignmentId, before: dataOf(event.data?.before), after: dataOf(event.data?.after), givenAt: event.time,
    });
    if (written.length) logger.info("A lesson was given with its class's rules", { assignmentId: event.params.assignmentId, classes: written.length });
    if (!latePointsOn()) return;
    // A due date moved later gives late answers their points back (step 4).
    const { returnLatePointsForLesson } = await import("./shared/latePointsReturn.mjs");
    const returned = await returnLatePointsForLesson(getFirestore(), {
      assignmentId: event.params.assignmentId, before: dataOf(event.data?.before), after: dataOf(event.data?.after),
    });
    if (returned) logger.info("A due date moved later gave late points back", { assignmentId: event.params.assignmentId, answers: returned });
  }),
);

/**
 * MORE TIME IN A STUDENT'S PLAN (step 4): a late answer it covers gets its points
 * back. Asked when a plan is saved, which writes one revision with the plan
 * itself. Switched off, it ends before it reads anything.
 */
exports.returnLatePointsForPlan = onDocumentCreated(
  { document: "grades/{studentId}/supportProfileRevisions/{revisionId}", retry: true },
  withRecordDistrict("returnLatePointsForPlan", async (event) => {
    const { latePointsOn } = await import("./shared/teachingSettingsSwitch.mjs");
    if (!latePointsOn()) return;
    const { returnLatePointsForStudent } = await import("./shared/latePointsReturn.mjs");
    const returned = await returnLatePointsForStudent(getFirestore(), { studentId: event.params.studentId });
    if (returned) logger.info("A student's plan gave late points back", { answers: returned });
  }),
);
