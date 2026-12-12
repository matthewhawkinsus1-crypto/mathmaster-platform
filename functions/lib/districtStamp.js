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

async function districtStampFor(auth = null) {
  if (!tenancy) tenancy = await import("../shared/districtTenancy.mjs");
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

module.exports = { districtStampFor };
