"use strict";

const { HttpsError } = require("firebase-functions/v2/https");

let tenancy = null;

/**
 * THE READER'S DISTRICT CHECK: whether a record already stored belongs to a district other than the request's.
 *
 *   const inAnotherDistrict = await inAnotherDistrictFor(request.auth);
 *   if (inAnotherDistrict(classSnapshot)) throw ...;
 *
 * With requestDistrictFromAccount off (as shipped): never, and nothing more is asked. On: the record names a
 * district, and it is not the request's. A record that names no district (every record before the backfill) is
 * never another district's, as the stamp's `stored` rule. `stored` is a snapshot or its data.
 */
async function inAnotherDistrictFor(auth = null) {
  if (!tenancy) tenancy = await import("../shared/districtTenancy.mjs");
  if (tenancy.districtTenancy().requestDistrictFromAccount !== true) return () => false;
  let district;
  try {
    district = tenancy.requestDistrict(auth);
  } catch (error) {
    if (error instanceof tenancy.DistrictTenancyError) throw new HttpsError(error.code, error.message);
    throw error;
  }
  return (stored) => {
    const data = stored && typeof stored.data === "function" ? stored.data() : stored;
    const found = data?.[tenancy.DISTRICT_FIELD];
    return found !== undefined && found !== null && found !== district;
  };
}

module.exports = { inAnotherDistrictFor };
