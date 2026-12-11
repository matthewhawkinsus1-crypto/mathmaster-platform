"use strict";

/**
 * WHICH DISTRICT A SCHEDULED JOB'S WALK IS SCOPED TO (the lead's decision of
 * 2026-12-11, docs/plans/2026-12-11-jobs-walk-their-own-district.md).
 *
 *   jobWalkDistrict()            the pass's district when scopeJobWalks is on; null when it is off
 *   withDistrictField(fields)    `fields` with "district" added when scoped, else `fields` itself
 *
 * withEachDistrict runs a job once per district, each pass as a request of
 * that district. With scopeJobWalks on, each walk adds a where on the
 * district (never an in-memory skip), so a pass reads and writes only its own
 * district's records. Off (as shipped): null, and every walk is today's, byte
 * for byte. A read that selects fields names "district" too when scoped, so
 * the guard can count it (decision 6).
 *
 * Nothing here reads the database.
 */

const { currentDistrictRequest } = require("./districtRequest");

let tenancy = null;

async function jobWalkDistrict() {
  if (!tenancy) tenancy = await import("../shared/districtTenancy.mjs");
  if (tenancy.districtTenancy().scopeJobWalks !== true) return null;
  const district = currentDistrictRequest()?.district;
  // A scoped walk outside a district's pass would walk every district: refused.
  if (typeof district !== "string" || district === "") throw new Error("A scoped job walk needs the pass's district: it runs only inside withEachDistrict.");
  return district;
}

const withDistrictField = (fields, walkDistrict) => (walkDistrict ? [...fields, "district"] : fields);

module.exports = { jobWalkDistrict, withDistrictField };
