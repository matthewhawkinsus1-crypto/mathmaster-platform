"use strict";

/**
 * THE STAMP, FOR THE BACKEND'S WRITERS (functions/shared/districtTenancy.mjs).
 *
 *   const stamp = await districtStampFor(request.auth);
 *   transaction.create(ref, stamp(ref, record));
 *   await db.collection("things").doc(id).set(stamp("things", record), { merge: true });
 *
 * `stamp` is synchronous, so it can be used inside a transaction. It is given
 * the place written to (a reference, or the collection's name) and decides
 * from it whether that record is a district's to stamp: every create and set
 * goes through it. With the switch off (as shipped) it returns the record it
 * was given. A writer with
 * no caller (a scheduled job, a library that is handed only an email) asks
 * with nothing and gets the current district's stamp, until callers carry
 * their district.
 */
const { HttpsError } = require("firebase-functions/v2/https");

let tenancy = null;

async function districtStampFor(auth = null, { guessCounter = false, storedDecides = false } = {}) {
  if (!tenancy) tenancy = await import("../shared/districtTenancy.mjs");
  // A STAFF RECORD WRITTEN AT SIGN-IN (finding A2 of the real-shape sweep): with claimRequired off, an account
  // whose record names no district is the current district's only BECAUSE it names none. A record of a later
  // district not yet stamped would be stamped the current district's for good. So it is stamped only when the
  // stored record (`options.stored`) or the record written names a district, or claimRequired is on; else it
  // is written as given. With stampNewWrites off (as shipped) the stamp returns it as given anyway.
  if (storedDecides) {
    const stamp = await districtStampFor(auth);
    return (place, record, options) => (
      !tenancy.districtTenancy().claimRequired
      && tenancy.storedDistrictOf(options?.stored) === undefined
      && tenancy.storedDistrictOf(record) === undefined
        ? record
        : stamp(place, record, options));
  }
  // A GUESS COUNTER (authThrottle, functions/lib/auth.js recordFailedAttempt; the audit's SI1) is keyed by
  // what was typed or by the signed-in account (`googleLink_<uid>`) and holds no district data. A first
  // sign-in awaiting its district has nothing yet that says its district, so its wrong guesses are counted
  // unstamped: refusing the write would leave them uncounted, and class codes guessed unthrottled.
  if (guessCounter) {
    const stamp = await districtStampFor(auth);
    return (place, record, options) => (tenancy.requestAwaitsDistrict() ? record : stamp(place, record, options));
  }
  // A first sign-in awaiting its district (KG14, functions/lib/districtRequest.js FIRST_SIGN_IN_CALLABLES):
  // the stamp is decided when it is used, so after the handler settles the district from the caller's own
  // record. Used before that, it refuses, and nothing is written. No other request ever awaits.
  if (tenancy.requestAwaitsDistrict()) {
    return (place, record, options) => {
      try {
        return tenancy.districtStamper(auth)(place, record, options);
      } catch (error) {
        if (error instanceof tenancy.DistrictTenancyError) throw new HttpsError(error.code, error.message);
        throw error;
      }
    };
  }
  let stamp;
  try {
    stamp = tenancy.districtStamper(auth);
  } catch (error) {
    // A sign-in that names no district the platform has: refused as a callable refuses.
    if (error instanceof tenancy.DistrictTenancyError) throw new HttpsError(error.code, error.message);
    throw error;
  }
  // `options.stored`: the record already stored at `place`, when the writer holds it (a snapshot or its data).
  return (place, record, options) => {
    try {
      return stamp(place, record, options);
    } catch (error) {
      if (error instanceof tenancy.DistrictTenancyError) throw new HttpsError(error.code, error.message);
      throw error;
    }
  };
}


/**
 * THE PLATFORM'S OWN RECORDS, WRITTEN BY A SIGN-IN IN NO DISTRICT (the district-admin build plan, step 2). A
 * platform record is never stamped, so it needs no district; districtStampFor asks for the request's district at
 * once, and a platform administrator's request has none (refused once claimRequired is on). This stamp asks for no
 * district: it returns a platform record as given and refuses a district's place, which only the district stamp may
 * write. Used only with ROLE_SWITCHES.districtAdminGates on (functionsCommon.js platformRecordStampFor).
 */
async function platformStampFor() {
  if (!tenancy) tenancy = await import("../shared/districtTenancy.mjs");
  return (place, record) => {
    if (tenancy.placeIsStamped(place)) throw new HttpsError("internal", "A district's record is not written with the platform's stamp.");
    return record;
  };
}

/** The stamp for a platform callable's own records: off, the district stamp as before; on, the platform's. */
let platformRolesModule = null;
async function platformRecordStampFor(auth = null) {
  if (!platformRolesModule) platformRolesModule = await import("../shared/platformRoles.mjs");
  if (platformRolesModule.roleSwitches().districtAdminGates) return platformStampFor();
  return districtStampFor(auth);
}

module.exports = {
  platformRecordStampFor,
  platformStampFor, districtStampFor };
