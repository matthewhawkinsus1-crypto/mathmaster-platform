"use strict";

/**
 * THE DISTRICT A CALLABLE'S LISTING IS SCOPED TO (the two-district
 * rehearsal's finding 4a: listClasses gave a second district's teacher every
 * class of the first).
 *
 *   listingDistrictFor(auth)   with requestDistrictFromAccount on, the request's district (refused, as a
 *                              stamp is, when it cannot be worked out); off, null: list everything, as before
 *
 * The listing adds a where on `district` (never an in-memory skip), so
 * another district's records are not read. Kept apart from the request
 * wrapper's own require, as functions/lib/districtSignIn.js is: the backend
 * is read as text with the wrapper taken out. Nothing here reads the
 * database.
 */
const { HttpsError } = require("firebase-functions/v2/https");

let tenancy = null;

async function listingDistrictFor(auth = null) {
  if (!tenancy) tenancy = await import("../shared/districtTenancy.mjs");
  if (tenancy.districtTenancy().requestDistrictFromAccount !== true) return null;
  try {
    return tenancy.requestDistrict(auth);
  } catch (error) {
    if (error instanceof tenancy.DistrictTenancyError) throw new HttpsError(error.code, error.message);
    throw error;
  }
}

module.exports = { listingDistrictFor };
