/*
 * The shared settings documents, for the backend's CommonJS modules: the same
 * access as functions/shared/sharedSettingsDocs.mjs (which says what they are
 * and where they live), loaded the first time it is used, as the other shared
 * modules are.
 *
 *   await getSharedSetting(db, "classSchedule")                 the snapshot
 *   await txGetSharedSetting(db, transaction, "teamsNotices")   the snapshot, read inside a transaction
 *   await setSharedSetting(db, "disciplineForm", value)          the write
 *   await setSharedSetting(db, name, value, { merge: true })     with its options
 *   await sharedSettingRef(db, "teamsNotices")                   today's reference (nothing on the server reads through it)
 *   await sharedSettingsBound()                                  for a module that reads through the shared module directly
 *                                                                (latePassStore, rewardActionStore): binds it first
 *
 * STEP 3 OF THE SETTINGS MOVE, THE SERVER'S HALF (sharedSettingsDocs.mjs says what it does). Loading the shared
 * module through here binds it to the server: whether DISTRICT_TENANCY.readDistrictSettings and
 * .dualWriteDistrictSettings are on (both OFF as shipped), the district of the request now running, and where a
 * fall-back to the shared document and a failed shared write are reported (the server log: the district and the
 * document's name, never a person; the design's P5). With both switches off nothing changes.
 */
const logger = require("firebase-functions/logger");
const { currentDistrictRequest } = require("./districtRequest");

let loaded = null;
let tenancyModule = null;

/**
 * The district of the request now running, or null: outside a request, or a sign-in naming a district the
 * platform does not have. THE ONE PLACE this module learns it: the request context
 * (functions/lib/districtRequest.js), never worked out here.
 */
function requestDistrictOf(request) {
  return request && request.unknownDistrict !== true && typeof request.district === "string" && request.district ? request.district : null;
}

/** What the shared module is told, per call: the switches in force and whose request is running. */
function serverContext() {
  const switches = tenancyModule.districtTenancy();
  const request = currentDistrictRequest();
  return {
    readDistrict: switches.readDistrictSettings === true,
    dualWrite: switches.dualWriteDistrictSettings === true,
    district: requestDistrictOf(request),
    onFallback: ({ district, name }) => logger.info("shared settings: the district has no copy, the shared document was read", {
      event: "sharedSettingsFallback", district, document: name, request: request?.name ?? null,
    }),
    onSharedWriteFailed: ({ district, name, error }) => logger.error("shared settings: the district's copy was written, the shared document was not", {
      event: "sharedSettingsSharedWriteFailed", district, document: name, request: request?.name ?? null, error: String(error?.message ?? error),
    }),
  };
}

async function sharedSettings() {
  if (!loaded) {
    loaded = Promise.all([import("../shared/sharedSettingsDocs.mjs"), import("../shared/districtTenancy.mjs")]).then(([docs, tenancy]) => {
      tenancyModule = tenancy;
      docs.bindSharedSettingsServer(serverContext);
      return docs;
    });
  }
  return loaded;
}

async function sharedSettingsBound() {
  await sharedSettings();
}

async function getSharedSetting(db, name) {
  return (await sharedSettings()).sharedSettingsDocs(db).get(name);
}

async function txGetSharedSetting(db, transaction, name) {
  return (await sharedSettings()).sharedSettingsDocs(db).txGet(transaction, name);
}

async function setSharedSetting(db, name, value, options) {
  return (await sharedSettings()).sharedSettingsDocs(db).set(name, value, options);
}

async function sharedSettingRef(db, name) {
  return (await sharedSettings()).sharedSettingsDocs(db).ref(name);
}

module.exports = { getSharedSetting, txGetSharedSetting, setSharedSetting, sharedSettingRef, sharedSettingsBound, requestDistrictOf };
