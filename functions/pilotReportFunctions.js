"use strict";

/**
 * THE PILOT RESULTS REPORT'S CALLABLES (docs/plans/2026-12-11-pilot-results-report-design.md,
 * sections 13 and 16; the owner's yes, and the lead's order of 2026-12-13 once the sixth audit was clean).
 *
 *   createPilot({ pilotId, record, dryRun? })      the root administrator writes a pilot's record, once
 *   storePilotWeeks({ pilotId, dryRun? })          the root administrator counts and stores the pilot's ended weeks
 *   getPilotReport({ pilotId, teacherClassIds? })  the report: a teacher's own classes, or the root
 *                                                  administrator's class-by-class and whole-pilot versions
 *
 * EVERY ONE, IN THIS ORDER (as setFamilyMessagingMode): a signed-in teacher (the verified token's role); then
 * the district's `pilotReport` switch (OFF for every district as shipped: functions/shared/districtFeatures.mjs),
 * refused before anything is read or written; then, for createPilot and storePilotWeeks, the root
 * administrator; then the district from the token (the request wrapper's), never from the request.
 *
 * A teacher's classes are the pilot's classes whose class record names the caller's verified email as
 * teacher of record, never the request's. The class-by-class version is the root administrator's alone for
 * now (requireRootAdmin): who else may have it is the owner's call (design, section 16). A teacher of none of the
 * pilot's classes is refused exactly as for a pilot that does not exist.
 *
 * Writes go only under districts/{district}/pilots (the store, functions/lib/pilotSnapshotStore.js), which
 * no browser may read or write (tests/rules/pilotRecordRules.test.mjs).
 */

const { getFirestore } = require("firebase-admin/firestore");
const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { withCallerDistrict } = require("./lib/districtRequest");
const authLib = require("./lib/auth");
const { CLASS_COLLECTION, callerEmail, requireDistrictFeature, requireEnteredPlatformAdmin, requireTeacher } = require("./functionsCommon");
const store = require("./lib/pilotSnapshotStore");
const { gatherPilotReport, gatherPilotWeek, PilotReportRefusal } = require("./lib/pilotReportGatherer");

const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

let tenancyModule = null;
async function tenancy() {
  if (!tenancyModule) tenancyModule = await import("./shared/districtTenancy.mjs");
  return tenancyModule;
}
let calcModule = null;
async function calc() {
  if (!calcModule) calcModule = await import("./shared/pilotReport.mjs");
  return calcModule;
}
let rolePolicyModule = null;
async function rolePolicy() {
  if (!rolePolicyModule) rolePolicyModule = await import("./shared/rolePolicy.mjs");
  return rolePolicyModule;
}

/** The request's district, from the token (the wrapper's), refused as a callable refuses. */
async function callerDistrict(request) {
  try {
    return (await tenancy()).requestDistrict(request.auth);
  } catch (error) {
    if (error?.name === "DistrictTenancyError") throw new HttpsError(error.code, error.message);
    throw error;
  }
}

/** A store's or gatherer's refusal, answered as a callable answers. Anything else is thrown as it is. */
async function answered(run) {
  try {
    return await run();
  } catch (error) {
    if (error instanceof store.PilotStoreRefusal || error instanceof PilotReportRefusal) throw new HttpsError(error.code, error.message);
    // The calculation's own refusal when no week is stored yet (buildPilotReport).
    if (String(error?.message || "").startsWith("No stored week yet")) throw new HttpsError("failed-precondition", error.message);
    throw error;
  }
}

const pilotIdOf = (data) => {
  const pilotId = typeof data?.pilotId === "string" ? data.pilotId.trim() : "";
  if (!ID.test(pilotId)) throw new HttpsError("invalid-argument", "Which pilot? (its id: lowercase letters, numbers and dashes)");
  return pilotId;
};

/** The refusal for a pilot this district does not have; a teacher of none of its classes gets the same. */
const noSuchPilot = (pilotId) => new HttpsError("not-found", `This district has no pilot ${pilotId}.`);

/** Whether the verified token is the root administrator's: the same decision requireRootAdmin makes, without refusing. */
async function isRootAdmin(request) {
  const email = callerEmail(request);
  const auth = request.auth ? { ...request.auth, token: { ...(request.auth.token || {}), email } } : null;
  return (await rolePolicy()).authorizeRootAdmin(auth, { rootAdminEmail: authLib.ROOT_ADMIN_EMAIL }).allowed === true;
}

/**
 * A teacher's own classes in this pilot: the pilot record's classes whose class record names the caller's
 * verified email as teacher of record. Never the request's (design, section 16).
 */
async function ownClassIdsOf(db, request, district, pilotId) {
  const email = callerEmail(request);
  if (!email) return [];
  const pilot = await db.doc(`districts/${district}/pilots/${pilotId}`).get();
  if (!pilot.exists) throw noSuchPilot(pilotId);
  const classIds = [...new Set((Array.isArray(pilot.data()?.classIds) ? pilot.data().classIds : []).map((id) => String(id || "").trim()).filter(Boolean))].sort();
  if (!classIds.length) return [];
  const records = await db.getAll(...classIds.map((classId) => db.collection(CLASS_COLLECTION).doc(classId)));
  return records
    .filter((record) => record.exists && String(record.data()?.teacherOfRecord || "").trim().toLowerCase() === email)
    .map((record) => record.id);
}

exports.createPilot = onCall(withCallerDistrict("createPilot", async (request) => {
  await requireTeacher(request);
  await requireDistrictFeature("pilotReport", request.auth);
  await requireEnteredPlatformAdmin(request);
  const district = await callerDistrict(request);
  const pilotId = pilotIdOf(request.data);
  const record = request.data?.record;
  if (!record || typeof record !== "object" || Array.isArray(record)) throw new HttpsError("invalid-argument", "A pilot needs its record: its weeks and classes.");
  // The weeks are checked by the calculation's own rule before anything is read: a bad record is the caller's.
  try {
    (await calc()).pilotWeeks(record);
  } catch (error) {
    throw new HttpsError("invalid-argument", String(error?.message || "The pilot's weeks are not valid."));
  }
  const db = getFirestore();
  return answered(() => store.writePilotRecord({ db, district, pilotId, record, execute: request.data?.dryRun !== true }));
}));

exports.storePilotWeeks = onCall({ timeoutSeconds: 540 }, withCallerDistrict("storePilotWeeks", async (request) => {
  await requireTeacher(request);
  await requireDistrictFeature("pilotReport", request.auth);
  await requireEnteredPlatformAdmin(request);
  const district = await callerDistrict(request);
  const pilotId = pilotIdOf(request.data);
  const execute = request.data?.dryRun !== true;
  const db = getFirestore();
  const nowMs = Date.now();
  const { pilotWeeks, completedPilotWeeks } = await calc();
  const pilot = await db.doc(store.pilotPath(district, pilotId)).get();
  if (!pilot.exists) throw noSuchPilot(pilotId);
  const record = pilot.data() || {};
  const timeZone = typeof record.timeZone === "string" && record.timeZone.trim() ? record.timeZone.trim() : undefined;
  const ended = completedPilotWeeks(pilotWeeks(record), nowMs, { timeZone });
  const already = await store.readWeekSnapshots({ db, district, pilotId, weeks: ended });
  // In order, oldest first; a week already stored is left as it is (a stored week is written once).
  const stored = [];
  const notStored = [];
  for (const week of ended.filter((candidate) => !already[candidate])) {
    try {
      // eslint-disable-next-line no-await-in-loop
      const { input } = await gatherPilotWeek({ db, district, pilotId, week, nowMs });
      // eslint-disable-next-line no-await-in-loop
      await store.writeWeekSnapshot({ db, district, pilotId, week, input, execute });
      stored.push(week);
    } catch (error) {
      if (!(error instanceof store.PilotStoreRefusal || error instanceof PilotReportRefusal)) throw error;
      notStored.push({ week, code: error.code, reason: error.message });
      // A week that could not be stored stops the run: a later week stored before it would leave it out for good.
      break;
    }
  }
  return { written: execute, pilotId, alreadyStored: Object.keys(already).sort(), stored, notStored };
}));

exports.getPilotReport = onCall(withCallerDistrict("getPilotReport", async (request) => {
  await requireTeacher(request);
  await requireDistrictFeature("pilotReport", request.auth);
  // The role, from the verified token: the root administrator, or else a teacher. Never the request's.
  const role = (await isRootAdmin(request)) ? "districtAdministrator" : "teacher";
  const district = await callerDistrict(request);
  const pilotId = pilotIdOf(request.data);
  const db = getFirestore();
  const audience = role === "teacher"
    ? { role, ownClassIds: await ownClassIdsOf(db, request, district, pilotId) }
    : { role };
  // A teacher of no class of the pilot is refused as if the pilot did not exist, word for word: they learn
  // neither that it exists nor its weeks (the lead's decision of 2026-12-13).
  if (role === "teacher" && !audience.ownClassIds.length) throw noSuchPilot(pilotId);
  // The root administrator names the classes whose by-name version they want (none unless named); a teacher's
  // own classes are their by-name version, and anything the request names is ignored.
  const named = Array.isArray(request.data?.teacherClassIds) ? request.data.teacherClassIds.filter((id) => typeof id === "string") : [];
  const { report } = await answered(() => gatherPilotReport({ db, district, pilotId, nowMs: Date.now(), audience, teacherClassIds: role === "districtAdministrator" ? named : [] }));
  return { report };
}));
