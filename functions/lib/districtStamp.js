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
 * goes through it. With the switch off (as shipped before R1) it returns the record it
 * was given. A writer with
 * no caller (a scheduled job, a library that is handed only an email) asks
 * with nothing and gets the current district's stamp, until callers carry
 * their district.
 */
const { HttpsError } = require("firebase-functions/v2/https");

let tenancy = null;

/**
 * Whether the request now running is one whose stamp is refused only for want of a district: a request the
 * wrapper began with no sign-in that nothing has settled since. Not one whose sign-in names a district the
 * platform does not have, and not code outside any request. Only with requestDistrictFromAccount on: off,
 * nothing settles a request before sign-in from its roster record, so every PIN sign-in would be one.
 */
const requestHasNoDistrictYet = () => tenancy.districtTenancy().requestDistrictFromAccount === true
  && tenancy.requestIsRunning() && !tenancy.requestNamesUnknownDistrict();

async function districtStampFor(auth = null, { guessCounter = false, storedDecides = false, beforeSignIn = false } = {}) {
  if (!tenancy) tenancy = await import("../shared/districtTenancy.mjs");
  // A STAFF RECORD WRITTEN AT SIGN-IN (finding A2 of the real-shape sweep): with claimRequired off, an account
  // whose record names no district is the current district's only BECAUSE it names none. A record of a later
  // district not yet stamped would be stamped the current district's for good. So it is stamped only when the
  // stored record (`options.stored`) or the record written names a district, or claimRequired is on; else it
  // is written as given. With stampNewWrites off (as before R1) the stamp returns it as given anyway.
  if (storedDecides) {
    const stamp = await districtStampFor(auth);
    // claimRequired on, and the caller is counted as the one known district's only because nothing names any (the
    // integrator's ruling of 2026-12-27): the same guess, so the record is written as given, as with the switch
    // off. It is stamped by the backfill, or once its sign-in carries a label.
    const guessed = tenancy.namesNoDistrict(auth?.token?.[tenancy.DISTRICT_FIELD]);
    return (place, record, options) => (
      (!tenancy.districtTenancy().claimRequired || guessed)
      && tenancy.storedDistrictOf(options?.stored) === undefined
      && tenancy.storedDistrictOf(record) === undefined
        ? record
        : stamp(place, record, options));
  }
  // A GUESS COUNTER (authThrottle, functions/lib/auth.js recordFailedAttempt; the audit's SI1) is keyed by
  // what was typed or by the signed-in account (`googleLink_<uid>`) and holds no district data. A first
  // sign-in awaiting its district has nothing yet that says its district, so its wrong guesses are counted
  // unstamped: refusing the write would leave them uncounted, and class codes guessed unthrottled.
  // BEFORE SIGN-IN, WITH NOTHING THAT SAYS A DISTRICT (found cutting release R5): the PIN sign-in of a student
  // ID that has no roster record is a request with no district of its own, and once claimRequired is on its
  // stamp is refused. Its wrong guesses are counted unstamped for the same reason: refused, a class code
  // could be tried against such an ID without limit, and the ID would be answered about its district
  // instead of what it is answered today. Only that request: one whose sign-in names a district the
  // platform does not have is refused as before, and with claimRequired off no stamp is refused here.
  if (guessCounter) {
    let stamp;
    try {
      stamp = await districtStampFor(auth);
    } catch (error) {
      if (!requestHasNoDistrictYet()) throw error;
      return (place, record) => record;
    }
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
    if (!(error instanceof tenancy.DistrictTenancyError)) throw error;
    // A sign-in that names no district the platform has: refused as a callable refuses.
    const refusal = new HttpsError(error.code, error.message);
    // THE PIN SIGN-IN (`beforeSignIn`), FOR A REQUEST THAT NOTHING HAS GIVEN A DISTRICT: the same refusal, when
    // the stamp is used. The sign-in asks for its stamp before its own refusals, and an ID with no roster
    // record is to get those (found cutting release R5). Reached only with claimRequired on.
    if (beforeSignIn && requestHasNoDistrictYet()) return () => { throw refusal; };
    throw refusal;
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
 * REFUSE A SIGN-IN THAT NAMES A DISTRICT THE PLATFORM NEVER ISSUED, BEFORE ANYTHING IS WRITTEN.
 *
 * With requestDistrictFromAccount on, the first write of such a request is refused by its stamp
 * ("This account is not assigned to a district."). A callable that writes once and stamps later
 * (an archive that updates the assignment and then holds its clocks; a health setting changed before
 * its audit line) had already changed something when that refusal came, and one that wraps its
 * errors answered "internal". Called right after the callable's own role check, this gives the same
 * refusal first. Switch off (as shipped): nothing is decided here, as before. A known district, or
 * a request with none, passes. The same decision requestDistrict() makes, with the same words.
 *
 * `onlyWhenClaimRequired` (found cutting release R5): asked only once claimRequired is on, when the caller
 * refused is also one whose sign-in carries no district label and whose own record names none. For a
 * callable that writes before its first stamp (an account disabled before the roster row and the audit
 * line; records deleted before the audit line), called before that first write. With claimRequired off
 * nothing is decided, so nothing changes for it while release R2 is on and R5 is not.
 */
async function refuseUnissuedDistrict(auth = null, { onlyWhenClaimRequired = false } = {}) {
  if (!tenancy) tenancy = await import("../shared/districtTenancy.mjs");
  if (!tenancy.districtTenancy().requestDistrictFromAccount) return;
  if (onlyWhenClaimRequired && !tenancy.districtTenancy().claimRequired) return;
  try {
    tenancy.requestDistrict(auth);
  } catch (error) {
    if (error instanceof tenancy.DistrictTenancyError) throw new HttpsError(error.code, error.message);
    throw error;
  }
}

module.exports = { districtStampFor, refuseUnissuedDistrict };
