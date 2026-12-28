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
// STEP 3, THE SERVER'S HALF (behind two switches, both ON as shipped; see
// STEP 3 below): a district's own copy at `districts/{id}/settings/{name}`
// (and `districts/{id}/status/{name}` for the three status documents), read
// first with a fallback to the shared document, and written to both.
// `sharedSettingsPath` still answers the shared document, always: the
// browser's half is its own module's (src/platform/district/districtSettings.js). `serverGrading` stays the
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
 * STEP 3 OF THE SETTINGS MOVE, THE SERVER'S HALF (the design's migration steps 2 and 4), behind two switches,
 * both ON as shipped: DISTRICT_TENANCY.readDistrictSettings and DISTRICT_TENANCY.dualWriteDistrictSettings
 * (functions/shared/districtTenancy.mjs). Who is asking, and whether the switches are on, is told to this
 * module by the server alone (functions/lib/sharedSettings.js binds it when it loads); the browser never binds
 * it. Unbound, or bound with both switches off, every operation below is exactly today's, call for call.
 *
 * With readDistrictSettings ON (it counts only while dualWriteDistrictSettings is on too: a district's copy
 * that writes do not reach would go stale), for a document a district has a copy of (DISTRICT_SETTINGS_PLACES; never
 * serverGrading, the platform's), and the district the server names for the call (requestDistrict()):
 *   get / txGet   read the district's own copy (districtSettingsPath). With no copy yet, the district the shared
 *                 documents belong to (sharedDistrict) reads the shared one. ANY OTHER district gets its own
 *                 missing copy, so the caller takes its built-in values: the shared documents are another
 *                 district's. Either way it is reported (onFallback: the district, the document's name, and
 *                 whether the shared one was read; never a person).
 * With dualWriteDistrictSettings ON, for the same document and district:
 *   set           writes the district's copy and the shared document in ONE batch, with the same value and
 *                 options: both or neither (the design's step 4). A failure is the write's failure, and leaves
 *                 both as they were. With readDistrictSettings on too, any other district's write goes to its
 *                 own copy alone: it reads nothing else, and the shared one is not its own to change.
 * The district is asked only when a switch is on for the call and the document has a district's copy.
 */
let serverBinding = null;

/**
 * THE SERVER ONLY (functions/lib/sharedSettings.js): `context()` answers, per call,
 * { readDistrict, dualWrite, district(), sharedDistrict, onFallback }; district() gives the district's id, and
 * sharedDistrict is the id the shared documents belong to. Called with null,
 * unbinds (tests).
 */
export const bindSharedSettingsServer = (context) => {
  serverBinding = typeof context === 'function' ? context : null;
};

/** Where `name` is read and written for this call: { shared, own } references; own is null when the shared one is the only place, shared when it is another district's. */
const placesFor = (db, name, context, { forWrite = false } = {}) => {
  const [collection, id] = sharedSettingsPath(name);
  const shared = db.collection(collection).doc(id);
  // Reading a district's copy while writes do not reach it would let the copy go stale: the read switch counts
  // only with the dual-write switch on too (the lead, 2026-12-11), so flipping one switch cannot produce it.
  const on = context?.dualWrite === true && (forWrite || context?.readDistrict === true);
  if (!on || !Object.hasOwn(DISTRICT_SETTINGS_PLACES, name)) return { shared, own: null };
  const [, district, place] = districtSettingsPath(context.district(), name);
  const others = context.readDistrict === true && district !== context.sharedDistrict;
  return { shared: others ? null : shared, own: db.collection('districts').doc(district).collection(place).doc(name), district };
};

/**
 * The server's access, on the Admin SDK's database:
 *   ref(name)                       today's document reference (kept for what has not moved; nothing on the
 *                                   server reads through it: tests/platform/sharedSettingsStep3.test.mjs)
 *   get(name)                       its snapshot, as ref(name).get()
 *   txGet(transaction, name)        its snapshot inside a transaction, as transaction.get(ref(name))
 *   set(name, value, opts)          ref(name).set(value), or .set(value, opts) when options are given (with dual
 *                                   write on: one batch of both, each set as that)
 *   txChange(transaction, name, change)   its content, changed by change(content), read and written in the
 *                                   transaction, before any other write in it
 * each as described at STEP 3 above.
 */
export const sharedSettingsDocs = (db) => {
  const ref = (name) => {
    const [collection, id] = sharedSettingsPath(name);
    return db.collection(collection).doc(id);
  };
  const context = () => (serverBinding ? serverBinding() : null);
  const read = async (name, readOne) => {
    const current = context();
    const { shared, own, district } = placesFor(db, name, current);
    if (!own) return readOne(shared);
    const mine = await readOne(own);
    if (mine.exists) return mine;
    if (typeof current.onFallback === 'function') current.onFallback({ district, name, readShared: shared !== null });
    return shared ? readOne(shared) : mine;
  };
  const write = (writer, reference, value, options) => (options === undefined ? writer.set(reference, value) : writer.set(reference, value, options));
  return Object.freeze({
    ref,
    get: (name) => read(name, (reference) => reference.get()),
    txGet: (transaction, name) => read(name, (reference) => transaction.get(reference)),
    set: async (name, value, options) => {
      const { shared, own } = placesFor(db, name, context(), { forWrite: true });
      if (!own) return options === undefined ? shared.set(value) : shared.set(value, options);
      if (!shared) return options === undefined ? own.set(value) : own.set(value, options);
      // One batch, not a transaction: no server write of a shared settings document is inside a transaction
      // today. A write added inside one must set both places on that transaction instead (transaction.set).
      const batch = db.batch();
      write(batch, own, value, options);
      write(batch, shared, value, options);
      const [written] = await batch.commit();
      return written;
    },
    // Each place is changed from what IT holds: one district's part must not replace the shared document's others.
    // Where the shared document is another district's (placesFor gives none), only the district's own copy is.
    txChange: async (transaction, name, change) => {
      const { shared, own } = placesFor(db, name, context(), { forWrite: true });
      const [sharedNow, ownNow] = await Promise.all([shared ? transaction.get(shared) : null, own ? transaction.get(own) : null]);
      const dataOf = (snapshot) => (snapshot?.exists ? snapshot.data() || {} : null);
      if (own) transaction.set(own, change(dataOf(ownNow) ?? dataOf(sharedNow) ?? {}));
      if (shared) transaction.set(shared, change(dataOf(sharedNow) ?? {}));
    },
  });
};
