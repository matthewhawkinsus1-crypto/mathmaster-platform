/*
 * The shared settings documents, for the backend's CommonJS modules: the same
 * access as functions/shared/sharedSettingsDocs.mjs (which says what they are
 * and where they live), loaded the first time it is used, as the other shared
 * modules are.
 *
 *   await getSharedSetting(db, "classSchedule")             the snapshot
 *   await setSharedSetting(db, "disciplineForm", value)      the write
 *   await setSharedSetting(db, name, value, { merge: true }) with its options
 */
let sharedSettingsModule = null;
async function sharedSettings() {
  if (!sharedSettingsModule) sharedSettingsModule = await import("../shared/sharedSettingsDocs.mjs");
  return sharedSettingsModule;
}

async function getSharedSetting(db, name) {
  return (await sharedSettings()).sharedSettingsDocs(db).get(name);
}

async function setSharedSetting(db, name, value, options) {
  return (await sharedSettings()).sharedSettingsDocs(db).set(name, value, options);
}

module.exports = { getSharedSetting, setSharedSetting };
