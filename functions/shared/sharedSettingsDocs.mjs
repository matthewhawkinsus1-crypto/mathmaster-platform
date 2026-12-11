// THE SHARED SETTINGS DOCUMENTS, REACHED THROUGH ONE PLACE
// (docs/plans/2026-12-10-district-settings-per-district-design.md, step 1;
// tests/platform/settingsReachGuard.test.mjs: this module is its one EXEMPT
// entry).
//
// The district's settings (the bell schedule, the grading periods, each
// period's course, the assignment folders, each class's pacing, weekly Path
// goals, skill overrides), the platform's `serverGrading`, and the three
// status documents the server keeps (the discipline form's last check, the
// family-texting and TEAMS-notice switches) are single documents for the
// whole deployment today. Every reader and writer, on the server and in the
// browser, names one of them here, by name, and never by its path.
//
// STEP 1 (this): each name reaches EXACTLY the document it reaches today,
// `settings/{name}` or `disciplineStatus/{name}`, with the same reads, the
// same writes and their options, and the same errors. Nothing a person sees
// or saves changes.
//
// LATER STEPS (not built): a district's own copy at
// `districts/{id}/settings/{name}` (and `districts/{id}/status/{name}` for the
// three status documents), read first with a fallback to the old path, then
// written to both. They change `sharedSettingsPath` below and nothing else
// (the one place marked LATER STEPS); `serverGrading` stays the platform's
// (the design's decision P3).
//
// Pure and import-free: the server binds it to the Admin SDK's database
// (sharedSettingsDocs below; functions/lib/sharedSettings.js for the
// CommonJS modules), the browser to the Web SDK's
// (src/platform/settings/sharedSettings.js).

/**
 * Each shared document by its name, and where it lives today:
 * [collection, document id]. The keys are the names a district's own copy
 * will have (the design's table: the status documents are renamed there,
 * `form` becoming `disciplineForm`).
 */
export const SHARED_SETTINGS_DOCS = Object.freeze({
  classSchedule: Object.freeze(['settings', 'classSchedule']),
  gradingPeriods: Object.freeze(['settings', 'gradingPeriods']),
  courseProfiles: Object.freeze(['settings', 'courseProfiles']),
  assignmentFolders: Object.freeze(['settings', 'assignmentFolders']),
  classPacing: Object.freeze(['settings', 'classPacing']),
  weeklyPathGoals: Object.freeze(['settings', 'weeklyPathGoals']),
  skillOverrides: Object.freeze(['settings', 'skillOverrides']),
  // The platform's: the same for every district, and it does not move (P3).
  serverGrading: Object.freeze(['settings', 'serverGrading']),
  // Written by the server alone.
  disciplineForm: Object.freeze(['disciplineStatus', 'form']),
  familyMessaging: Object.freeze(['disciplineStatus', 'familyMessaging']),
  teamsNotices: Object.freeze(['disciplineStatus', 'teamsNotices']),
});

export const SHARED_SETTINGS_NAMES = Object.freeze(Object.keys(SHARED_SETTINGS_DOCS));

export class SharedSettingsError extends Error {
  constructor(message) {
    super(message);
    this.name = 'SharedSettingsError';
  }
}

/**
 * The [collection, document id] a name is read and written at.
 *
 * LATER STEPS: the per-district path, its fallback to this one, and the dual
 * write go here (the design's steps 2 and 4). Today: the old path, always.
 */
export const sharedSettingsPath = (name) => {
  if (typeof name !== 'string' || !Object.hasOwn(SHARED_SETTINGS_DOCS, name)) {
    throw new SharedSettingsError(`"${name}" is not a shared settings document (${SHARED_SETTINGS_NAMES.join(', ')}).`);
  }
  return SHARED_SETTINGS_DOCS[name];
};

/**
 * Where a district's OWN copy of each document lives (the design's P1 and P2):
 * the seven district settings at districts/{id}/settings/{name}, the three
 * status documents, which the server alone writes, at
 * districts/{id}/status/{name}. serverGrading has none: it stays the
 * platform's (P3). Nothing reads or writes these yet; the settings copy tool
 * (scripts/copy-district-settings.mjs) fills them, and the accessor's later
 * steps will read them through districtSettingsPath.
 */
export const DISTRICT_SETTINGS_PLACES = Object.freeze({
  classSchedule: 'settings',
  gradingPeriods: 'settings',
  courseProfiles: 'settings',
  assignmentFolders: 'settings',
  classPacing: 'settings',
  weeklyPathGoals: 'settings',
  skillOverrides: 'settings',
  disciplineForm: 'status',
  familyMessaging: 'status',
  teamsNotices: 'status',
});

/** The path of a district's own copy of a document: ['districts', id, 'settings' or 'status', name]. */
export const districtSettingsPath = (district, name) => {
  // The district record's own rule for an id (functions/shared/districtRecord.mjs, SLUG); this module imports nothing.
  if (typeof district !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(district)) {
    throw new SharedSettingsError(`"${district}" is not a district id (lowercase letters, digits and hyphens).`);
  }
  if (typeof name !== 'string' || !Object.hasOwn(DISTRICT_SETTINGS_PLACES, name)) {
    throw new SharedSettingsError(`"${name}" has no copy of a district's own (${Object.keys(DISTRICT_SETTINGS_PLACES).join(', ')}).`);
  }
  return ['districts', district, DISTRICT_SETTINGS_PLACES[name], name];
};

/**
 * The server's access, on the Admin SDK's database:
 *   ref(name)                the document reference (for a transaction's read)
 *   get(name)                its snapshot, as ref(name).get()
 *   set(name, value, opts)   ref(name).set(value), or .set(value, opts) when
 *                            options are given: exactly the call it replaces
 */
export const sharedSettingsDocs = (db) => {
  const ref = (name) => {
    const [collection, id] = sharedSettingsPath(name);
    return db.collection(collection).doc(id);
  };
  return Object.freeze({
    ref,
    get: (name) => ref(name).get(),
    set: (name, value, options) => (options === undefined ? ref(name).set(value) : ref(name).set(value, options)),
  });
};
