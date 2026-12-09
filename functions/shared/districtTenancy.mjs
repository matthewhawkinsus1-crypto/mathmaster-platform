// STAMPING A DISTRICT'S RECORDS WITH THEIR DISTRICT (tenancy design,
// docs/plans/2026-12-07-district-tenancy-design.md, step 1; priorities item 7).
//
// Keeping districts' data apart starts with every record saying whose it is:
// a `district` field on each document of a district's collections. This
// module is the switch for that, the district a write belongs to, and the
// stamp itself.
//
// THE SWITCH IS OFF. While it is off `stampDistrict` hands back the very
// record it was given, so wiring a writer to it changes nothing that is
// written. Turning it on writes a new field on live records, and is a
// reviewed change of its own with these done first
// (tests/platform/districtStamping.test.mjs holds the switch off and names
// them):
//   1. no rule refuses the browser's next save of a stamped document. DONE for
//      the rules as they stand, and it needed no rules change: the four rules
//      that list a document's keys are for documents the browser writes whole
//      (tests/rules/districtStampRules.test.mjs in the emulator; the list of
//      such rules is held by tests/platform/districtStamping.test.mjs);
//   2. proof that a write changing only `district` wakes none of the
//      grades/assignments triggers into doing anything (priorities item 8).
//      DONE for the code as it stands: tests/platform/districtStampTriggers.test.mjs
//      runs every shipped trigger on a stamp-only write. A new trigger must
//      join it;
//   3. the owner's go-ahead: it writes to production data.
//
// WHICH WRITES ARE STAMPED: a create, and a set (merged or not), of a
// document in a TOP-LEVEL collection that is a district's
// (tests/platform/tenancy/tenancyInventory.mjs). Not an `update` (the
// document exists; the backfill stamps what is already there), not a
// subcollection document (it sits under a stamped parent), and not a
// platform collection.
//
// WHOSE DISTRICT: the caller's `district` claim. No account carries one
// yet, so until the claims are backfilled (priorities item 9) a caller with
// none belongs to the one current district. `claimRequired` ends that.
//
// Pure and shared. It names no collection.

import { resolveDistrictProfile } from './districtProfile.mjs';
import { DISTRICT_FIELD } from './districtScope.mjs';

export { DISTRICT_FIELD };

/** The tenancy switches as shipped. Both off: nothing is stamped, and a caller needs no claim. */
export const DISTRICT_TENANCY = Object.freeze({
  /** Add `district` to the records the wired writers create. */
  stampNewWrites: false,
  /** Refuse a caller whose sign-in carries no district, instead of reading them as the current district's. */
  claimRequired: false,
});

export class DistrictTenancyError extends Error {
  constructor(code, message) {
    super(message);
    this.name = 'DistrictTenancyError';
    this.code = code;
  }
}

let switchesForTest = null;

/**
 * TESTS ONLY: run as if these switches were set, until the returned function
 * is called. Nothing in the program can turn stamping on at run time: that is
 * a change to DISTRICT_TENANCY, reviewed and deployed.
 */
export const standInDistrictTenancyForTest = (switches) => {
  switchesForTest = switches && typeof switches === 'object' ? { ...DISTRICT_TENANCY, ...switches } : null;
  return () => { switchesForTest = null; };
};

/** The switches in force. */
export const districtTenancy = () => switchesForTest || DISTRICT_TENANCY;

/**
 * The district a signed-in caller belongs to. `auth` is a callable's
 * `request.auth`; left out (a scheduled job, a trigger), as a caller with no
 * claim. A claim that names no district the platform has is refused: it is
 * never read as another district.
 */
export const callerDistrictId = (auth = null) => {
  const claim = auth?.token?.[DISTRICT_FIELD];
  if (claim === undefined || claim === null) {
    if (districtTenancy().claimRequired) throw new DistrictTenancyError('permission-denied', 'This account is not assigned to a district.');
    return resolveDistrictProfile().id;
  }
  try {
    if (typeof claim !== 'string') throw new Error('not text');
    return resolveDistrictProfile({ districtId: claim }).id;
  } catch {
    throw new DistrictTenancyError('permission-denied', 'This account is not assigned to a district.');
  }
};

const isText = (value) => typeof value === 'string' && value !== '';
const isPlainRecord = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

/**
 * A record about to be created, with its district on it.
 *
 * Switch off: the record itself, untouched (the same object), whatever it is.
 * Switch on: a copy with `district`. A record that already says another
 * district is refused: a write never moves a record between districts.
 */
export const stampDistrict = (record, districtId) => {
  if (!districtTenancy().stampNewWrites) return record;
  if (!isText(districtId)) throw new DistrictTenancyError('internal', 'A stamp needs the district it is for.');
  if (!isPlainRecord(record)) throw new DistrictTenancyError('internal', 'Only a record (an object) can be stamped with a district.');
  const already = record[DISTRICT_FIELD];
  if (already !== undefined && already !== districtId) {
    throw new DistrictTenancyError('permission-denied', 'That record belongs to another district.');
  }
  return { ...record, [DISTRICT_FIELD]: districtId };
};

/** The stamp for one caller's writes: `const stamp = districtStamper(request.auth); transaction.create(ref, stamp(record))`. */
export const districtStamper = (auth = null) => {
  const districtId = callerDistrictId(auth);
  return (record) => stampDistrict(record, districtId);
};
