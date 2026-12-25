"use strict";

/*
 * TEACHER SETTINGS (docs/plans/teacher-settings-design.md, step 1): how a new
 * lesson starts, chosen by its teacher. One callable; the rules are in
 * shared/teachingSettings.mjs and the reads and writes in
 * shared/teachingSettingsStore.mjs.
 *
 *   open      the caller's own choices, and those of the classes asked about
 *             that they teach
 *   changes   the record of changes, for one class or for all their classes
 *   save      new values; undo   one change's old values put back
 *
 * Switched off (shared/teachingSettingsSwitch.mjs), it refuses before it reads
 * a teacher's settings or a class.
 */

const { getFirestore } = require("firebase-admin/firestore");
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { withCallerDistrict } = require("./lib/districtRequest");
const { callerEmail, requireTeacher } = require("./functionsCommon");

exports.teachingSettings = onCall(withCallerDistrict("teachingSettings", async (request) => {
  await requireTeacher(request);
  const { teachingSettingsOn } = await import("./shared/teachingSettingsSwitch.mjs");
  if (!teachingSettingsOn()) throw new HttpsError("failed-precondition", "Starting values for lessons are not on yet.");
  const store = await import("./shared/teachingSettingsStore.mjs");
  const data = request.data || {};
  const given = {
    level: data.level,
    classId: data.classId,
    classIds: data.classIds,
    values: data.values,
    baseRevision: data.baseRevision,
    changeId: data.changeId,
    teacher: { email: callerEmail(request) },
  };
  const actions = {
    open: store.openTeachingSettings,
    changes: store.listTeachingSettingsChanges,
    save: store.saveTeachingSettings,
    undo: store.undoTeachingSettings,
  };
  if (!Object.hasOwn(actions, data.action)) throw new HttpsError("invalid-argument", "Say what to do.");
  try {
    return await actions[data.action](getFirestore(), given);
  } catch (error) {
    if (error?.name === "TeachingSettingsError") throw new HttpsError(error.code, error.message);
    throw error;
  }
}));
