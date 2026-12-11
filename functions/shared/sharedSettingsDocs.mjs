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
// STEP 3, THE SERVER'S HALF (built, behind two switches that are OFF; see
// STEP 3 below): a district's own copy at `districts/{id}/settings/{name}`
// (and `districts/{id}/status/{name}` for the three status documents), read
// first with a fallback to the shared document, and written to both.
// `sharedSettingsPath` still answers the shared document, always: the
// browser's half (not built) reads it as today. `serverGrading` stays the
// platform's (the design's decision P3).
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
 * The shared document, always. A district's own copy is districtSettingsPath
 * below; the server reaches it only through sharedSettingsDocs, behind its
 * switches (STEP 3 below).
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
 * STEP 3 OF THE SETTINGS MOVE, THE SERVER'S HALF (the design's migration steps 2 and 4), behind two switches
 * that are OFF: DISTRICT_TENANCY.readDistrictSettings and DISTRICT_TENANCY.dualWriteDistrictSettings
 * (functions/shared/districtTenancy.mjs). Who is asking, and whether the switches are on, is told to this
 * module by the server alone (functions/lib/sharedSettings.js binds it when it loads); the browser never binds
 * it. Unbound, or bound with both switches off, every operation below is exactly today's, call for call.
 *
 * With readDistrictSettings ON, for a request whose district is known and a document a district has a copy of
 * (DISTRICT_SETTINGS_PLACES; never serverGrading, the platform's):
 *   get / txGet   read the district's own copy (districtSettingsPath); a district with no copy yet reads the
 *                 shared document, and the fall-back is reported (onFallback: the district and the document's
 *                 name, never a person).
 * With dualWriteDistrictSettings ON, for the same request and document:
 *   set           writes the district's copy FIRST, and it must succeed: its failure is the write's failure,
 *                 and the shared document is not written. Then the shared document, with the same value and
 *                 options. A shared write that fails is reported (onSharedWriteFailed) and is NOT undone: the
 *                 district's copy stands, and the write answers as written.
 * No district known (outside a request, or a sign-in naming a district the platform does not have): the shared
 * document, as today, whatever the switches say.
 */
let serverBinding = null;

/**
 * THE SERVER ONLY (functions/lib/sharedSettings.js): `context()` answers, for the request now running,
 * { readDistrict, dualWrite, district, onFallback, onSharedWriteFailed }. Called with null, unbinds (tests).
 */
export const bindSharedSettingsServer = (context) => {
  serverBinding = typeof context === 'function' ? context : null;
};

/** Where `name` is read and written for this call: { shared, own } references; own is null when the shared one is the only place. */
const placesFor = (db, name, context, { forWrite = false } = {}) => {
  const [collection, id] = sharedSettingsPath(name);
  const shared = db.collection(collection).doc(id);
  const on = forWrite ? context?.dualWrite === true : context?.readDistrict === true;
  if (!on || typeof context?.district !== 'string' || !Object.hasOwn(DISTRICT_SETTINGS_PLACES, name)) return { shared, own: null };
  const [, district, place] = districtSettingsPath(context.district, name);
  return { shared, own: db.collection('districts').doc(district).collection(place).doc(name) };
};

/**
 * The server's access, on the Admin SDK's database:
 *   ref(name)                       today's document reference (kept for what has not moved; nothing on the
 *                                   server reads through it: tests/platform/sharedSettingsStep3.test.mjs)
 *   get(name)                       its snapshot, as ref(name).get()
 *   txGet(transaction, name)        its snapshot inside a transaction, as transaction.get(ref(name))
 *   set(name, value, opts)          ref(name).set(value), or .set(value, opts) when options are given
 * each as described at STEP 3 above.
 */
export const sharedSettingsDocs = (db) => {
  const ref = (name) => {
    const [collection, id] = sharedSettingsPath(name);
    return db.collection(collection).doc(id);
  };
  const context = () => (serverBinding ? serverBinding() : null);
  const fellBack = (current, name) => { if (typeof current?.onFallback === 'function') current.onFallback({ district: current.district, name }); };
  const read = async (name, readOne) => {
    const current = context();
    const { shared, own } = placesFor(db, name, current);
    if (!own) return readOne(shared);
    const mine = await readOne(own);
    if (mine.exists) return mine;
    fellBack(current, name);
    return readOne(shared);
  };
  const write = (reference, value, options) => (options === undefined ? reference.set(value) : reference.set(value, options));
  return Object.freeze({
    ref,
    get: (name) => read(name, (reference) => reference.get()),
    txGet: (transaction, name) => read(name, (reference) => transaction.get(reference)),
    set: async (name, value, options) => {
      const current = context();
      const { shared, own } = placesFor(db, name, current, { forWrite: true });
      if (!own) return write(shared, value, options);
      const written = await write(own, value, options);
      try {
        await write(shared, value, options);
      } catch (error) {
        if (typeof current?.onSharedWriteFailed === 'function') current.onSharedWriteFailed({ district: current.district, name, error });
      }
      return written;
    },
  });
};
