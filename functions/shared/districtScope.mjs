// THE SERVER'S ONE WAY TO REACH A DISTRICT'S DOCUMENTS (tenancy design,
// docs/plans/2026-12-07-district-tenancy-design.md, sections 2.2 and 2.4).
//
//   const scope = districtScope(db, districtId);
//   const students = await scope.query('grades').where('classId', '==', classId).get();
//   const student = await scope.get('grades', studentId);     // checked
//   transaction.set(scope.doc('grades', studentId), scope.stamp(record));
//
// NOTHING CALLS THIS YET, and it starts in REPORT mode with stamping off, so
// wiring a module to it changes nothing a district sees and writes nothing
// new:
//
//   report   queries are NOT filtered (no document carries `district` yet;
//            filtering would answer nothing), a document of another district
//            or with no district is counted and reported, never refused, and
//            `stamp` returns the record as it was given.
//   enforce  queries are filtered by `district`, a document of another
//            district or with none is refused (DistrictScopeError,
//            permission-denied), and `stamp` adds the district. For after the
//            backfill (tenancy step 6): turning it on is a decision, not a
//            default.
//
// What is the same in both modes, because it is a mistake in the code and not
// in the data: asking for a collection the tenancy inventory does not list, or
// one that belongs to the platform, throws at once.
//
// Pure: `db` is whatever has `collection(name)` (the Admin SDK's Firestore),
// and `scopeOf(name)` says whose a collection is ('district', 'undecided',
// 'districtSettings', 'platform', or null for one nobody has classified). The
// classification is the tenancy inventory (tests/platform/tenancy/
// tenancyInventory.mjs today); it is passed in, so this module names no
// collection itself. An undecided collection (tenancy Q3) is handled as a
// district's: nothing is shared by default.

/** The scopes a collection can have, as the tenancy inventory names them. */
const DISTRICT_OWNED = Object.freeze(['district', 'undecided']);
const PLATFORM_OWNED = 'platform';

/**
 * The field on a record, and the claim on a sign-in, that says whose it is.
 * It is `district`, NOT `districtId`: on this platform "district ID" already
 * means the number a district gives a student, and account-merge records
 * store that number under `districtId` (studentAccountMerge.mjs). Decided
 * 2026-12-09 (decision log, R9), while nothing had been stamped.
 */
export const DISTRICT_FIELD = 'district';
export const DISTRICT_SCOPE_MODES = Object.freeze({ REPORT: 'report', ENFORCE: 'enforce' });

/** What a checked document turned out to be. */
export const DISTRICT_MATCH = Object.freeze({ SAME: 'same', UNSTAMPED: 'unstamped', OTHER: 'other', MISSING: 'missing' });

export class DistrictScopeError extends Error {
  constructor(code, message, detail = null) {
    super(message);
    this.name = 'DistrictScopeError';
    this.code = code;
    this.detail = detail;
  }
}

const cleanId = (value) => (typeof value === 'string' ? value.trim() : '');

const usageError = (message) => new DistrictScopeError('internal', message);

/** Which of DISTRICT_MATCH a record is for a district. `record` is a document's data, or null when there is no document. */
export const districtMatch = (record, districtId) => {
  if (record === null || record === undefined) return DISTRICT_MATCH.MISSING;
  const found = cleanId(record[DISTRICT_FIELD]);
  if (!found) return DISTRICT_MATCH.UNSTAMPED;
  return found === districtId ? DISTRICT_MATCH.SAME : DISTRICT_MATCH.OTHER;
};

const dataOf = (snapshot) => {
  if (!snapshot || typeof snapshot.data !== 'function') throw usageError('districtScope checks a document snapshot.');
  return snapshot.exists === false ? null : snapshot.data() ?? null;
};

/**
 * A district's view of the database.
 *
 *   options.scopeOf (name) => scope or null. Required: there is no reading a
 *                   district's data without knowing which collections are one's.
 *   options.mode    'report' (default) or 'enforce'
 *   options.stamp   whether `stamp()` adds the district to a record. Off by
 *                   default in BOTH modes: writing a new field is its own
 *                   switch (tenancy steps 2 to 4), never a side effect.
 *   options.report  called with { kind, path, expected, found } for every
 *                   document that is another district's or has none
 */
export const districtScope = (db, districtId, { scopeOf = null, mode = DISTRICT_SCOPE_MODES.REPORT, stamp = false, report = null } = {}) => {
  const district = cleanId(districtId);
  if (!db || typeof db.collection !== 'function') throw usageError('districtScope needs the database.');
  if (typeof scopeOf !== 'function') throw usageError('districtScope needs scopeOf: which collections are a district\'s.');
  if (!district) throw usageError('districtScope needs a district: a request that carries none must be refused before any data is reached.');
  if (!Object.values(DISTRICT_SCOPE_MODES).includes(mode)) throw usageError(`districtScope has no mode "${mode}".`);
  const enforcing = mode === DISTRICT_SCOPE_MODES.ENFORCE;
  const tally = { [DISTRICT_MATCH.SAME]: 0, [DISTRICT_MATCH.UNSTAMPED]: 0, [DISTRICT_MATCH.OTHER]: 0, [DISTRICT_MATCH.MISSING]: 0 };

  const districtCollection = (name) => {
    const collection = cleanId(name);
    if (!collection || collection.includes('/')) throw usageError('districtScope takes a top-level collection name: a subcollection is reached from its checked parent.');
    const scope = scopeOf(collection) ?? null;
    if (scope === null) throw usageError(`${collection} is not in the tenancy inventory: say whose it is before reading it.`);
    if (!DISTRICT_OWNED.includes(scope)) {
      throw usageError(scope === PLATFORM_OWNED
        ? `${collection} belongs to the platform, not to a district: read it from the database directly.`
        : `${collection} is not reached by a district field (it is ${scope}).`);
    }
    return collection;
  };

  const check = (snapshot) => {
    const record = dataOf(snapshot);
    const kind = districtMatch(record, district);
    tally[kind] += 1;
    if (kind === DISTRICT_MATCH.SAME || kind === DISTRICT_MATCH.MISSING) return snapshot;
    const detail = { kind, path: snapshot.ref?.path ?? null, expected: district, found: cleanId(record?.[DISTRICT_FIELD]) || null };
    if (typeof report === 'function') report(detail);
    if (enforcing) {
      // One answer for "another district's" and "nobody's": which it is, is not the caller's to learn.
      throw new DistrictScopeError('permission-denied', 'This record is not in your district.', detail);
    }
    return snapshot;
  };

  const docRef = (name, id) => {
    const documentId = cleanId(id);
    if (!documentId || documentId.includes('/')) throw usageError('districtScope.doc needs a document id.');
    return db.collection(districtCollection(name)).doc(documentId);
  };

  return Object.freeze({
    districtId: district,
    mode,
    /** A query over one of the district's collections: filtered when enforcing. Add `.where`, `.limit` and `.get()` as on any query. */
    query(name) {
      const collection = db.collection(districtCollection(name));
      return enforcing ? collection.where(DISTRICT_FIELD, '==', district) : collection;
    },
    /** A document reference, for a write or for a transaction's read (pass what the transaction reads to `check`). */
    doc: docRef,
    /** Read one document and check whose it is. Answers the snapshot (which may not exist). */
    async get(name, id) {
      return check(await docRef(name, id).get());
    },
    /** Check a snapshot that was read some other way (a transaction, a query's result). Answers it. */
    check,
    /** Check every document of a query's result. Answers the same list. */
    checkAll(snapshots) {
      const list = Array.isArray(snapshots) ? snapshots : snapshots?.docs;
      if (!Array.isArray(list)) throw usageError('districtScope.checkAll takes a query result or a list of snapshots.');
      list.forEach(check);
      return list;
    },
    /** The record to write: with the district on it when stamping is on, untouched otherwise. Refuses to move a record between districts. */
    stamp(record) {
      if (!record || typeof record !== 'object' || Array.isArray(record)) throw usageError('districtScope.stamp takes the record to write.');
      const already = cleanId(record[DISTRICT_FIELD]);
      if (already && already !== district) {
        throw new DistrictScopeError('permission-denied', 'A record cannot be written into another district.', { kind: DISTRICT_MATCH.OTHER, expected: district, found: already });
      }
      return stamp ? { ...record, [DISTRICT_FIELD]: district } : record;
    },
    /** How many checked documents were the district's, unstamped, another district's, or missing. */
    tally: () => ({ ...tally }),
  });
};
