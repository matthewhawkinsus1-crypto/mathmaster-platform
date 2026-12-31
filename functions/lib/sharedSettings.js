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
 * .dualWriteDistrictSettings are on (as shipped: both ON, the dual write since R1, reading since the second settings release), whose district a call
 * is for, and where a fall-back to the shared document is reported (the server log: the district and the
 * document's name, never a person; the design's P5). With both switches off nothing changes, and the district is
 * never asked.
 */
const logger = require("firebase-functions/logger");

let loaded = null;
let tenancyModule = null;
// The district the shared documents belong to: the first one (functions/shared/districtProfile.mjs).
let sharedDistrict = null;

/**
 * What the shared module is told, per call: the switches in force, and how to ask the district, which it asks
 * only when a switch is on for that call. The district is requestDistrict()'s answer (functions/shared/
 * districtTenancy.mjs), never worked out here: with requestDistrictFromAccount off, callerDistrictId() of no
 * sign-in, the one current district; on, the district of the request now running. A sign-in naming a district
 * the platform does not have is refused there, and so is the read or write.
 */
function serverContext() {
  const switches = tenancyModule.districtTenancy();
  return {
    readDistrict: switches.readDistrictSettings === true,
    dualWrite: switches.dualWriteDistrictSettings === true,
    district: () => tenancyModule.requestDistrict(),
    sharedDistrict,
    onFallback: ({ district, name, readShared }) => logger.info(`shared settings: the district has no copy, ${readShared ? "the shared document was read" : "its built-in values are used"}`, {
      event: readShared ? "sharedSettingsFallback" : "districtSettingsMissing", district, document: name,
    }),
  };
}

async function sharedSettings() {
  if (!loaded) {
    loaded = Promise.all([import("../shared/sharedSettingsDocs.mjs"), import("../shared/districtTenancy.mjs"), import("../shared/districtProfile.mjs")]).then(([docs, tenancy, profiles]) => {
      tenancyModule = tenancy;
      sharedDistrict = profiles.resolveDistrictProfile().id;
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

module.exports = { getSharedSetting, txGetSharedSetting, setSharedSetting, sharedSettingRef, sharedSettingsBound };
