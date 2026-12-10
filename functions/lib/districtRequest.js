"use strict";

/**
 * THE REQUEST WRAPPER: WHOSE REQUEST IS RUNNING (priorities item 11, step 1,
 * second half; docs/plans/2026-12-10-district-server-enforcement-design.md;
 * the scheduled jobs design depends on it).
 *
 * APPLIED TO NOTHING. No function is wrapped and nothing under functions/
 * requires this file (tests/platform/districtRequest.test.mjs holds that).
 * It does not install the guard (functions/lib/districtGuard.js): it only
 * runs a handler inside the guard's request context, so that whatever runs
 * under it can ask whose request it is.
 *
 *   withCallerDistrict(name, handler)                  a callable (onCall): the caller's district
 *   withRecordDistrict(name, handler)                  a document trigger: the record's district
 *   withEachDistrict(name, listDistricts, handler)     a scheduled job: once per district, in turn
 *   currentDistrictRequest()                           { district, name } of the request now running, or null
 *
 * Each wrapper returns a handler of the same signature that settles with the
 * handler's own result, or rejects with the handler's own error object. A
 * handler that returns a plain value is answered with a promise of it:
 * firebase-functions awaits what every v2 onCall, onSchedule and onDocument
 * handler returns, so that changes nothing they do.
 */

const { HttpsError } = require("firebase-functions/v2/https");
const logger = require("firebase-functions/logger");
const { runWithDistrictRequest, currentRequestIdentity } = require("./districtGuard");

const DISTRICT_FIELD = "district";
let tenancy = null;
let profiles = null;
const loadTenancy = async () => {
  if (!tenancy) tenancy = await import("../shared/districtTenancy.mjs");
  return tenancy;
};
const loadProfiles = async () => {
  if (!profiles) profiles = await import("../shared/districtProfile.mjs");
  return profiles;
};

/** The request now running, as { district, name }, or null outside one. */
function currentDistrictRequest() {
  return currentRequestIdentity();
}

/**
 * A callable's handler, run as a request of its caller's district. No
 * sign-in: the district is null (several callables run before sign-in; the
 * handler's own checks still decide). A sign-in naming a district the
 * platform does not have is refused exactly as the district stamp refuses it.
 */
function withCallerDistrict(name, handler) {
  if (typeof handler !== "function") throw new Error("withCallerDistrict needs the handler it wraps.");
  return async function callerDistrictHandler(request, ...rest) {
    let district = null;
    if (request?.auth) {
      const loaded = await loadTenancy();
      try {
        district = loaded.callerDistrictId(request.auth);
      } catch (error) {
        if (error instanceof loaded.DistrictTenancyError) throw new HttpsError(error.code, error.message);
        throw error;
      }
    }
    return runWithDistrictRequest({ district, name }, () => handler.call(this, request, ...rest));
  };
}

/** The `district` on a document snapshot (or anything with data()), or undefined. */
const districtOn = (snapshot) => {
  try {
    const data = typeof snapshot?.data === "function" ? snapshot.data() : null;
    const value = data?.[DISTRICT_FIELD];
    return typeof value === "string" && value !== "" ? value : undefined;
  } catch {
    return undefined;
  }
};

/**
 * A document trigger's handler, run as a request of the record's district:
 * the `district` of the record after the write, else before it; a record
 * with none belongs to the current district (the stamp's own fallback). A
 * created or deleted document's event carries one snapshot, not a change.
 */
function withRecordDistrict(name, handler) {
  if (typeof handler !== "function") throw new Error("withRecordDistrict needs the handler it wraps.");
  return async function recordDistrictHandler(event, ...rest) {
    const data = event?.data;
    const isChange = data && typeof data === "object" && ("after" in data || "before" in data);
    const found = isChange ? (districtOn(data.after) ?? districtOn(data.before)) : districtOn(data);
    const district = found ?? (await loadProfiles()).resolveDistrictProfile().id;
    return runWithDistrictRequest({ district, name }, () => handler.call(this, event, ...rest));
  };
}

/** The districts a scheduled job runs for when it is not told: the one current district. */
async function currentDistrictOnly() {
  return [(await loadProfiles()).resolveDistrictProfile().id];
}

/**
 * A scheduled job's handler, run once per district, one after another, each
 * as its own request. A failure in one district is logged with that district
 * and does not stop the others; the job then fails at the end, so the
 * platform's alerting still sees it. `listDistricts` (async allowed) gives
 * the district ids; left out, the one current district. Reading the
 * `districts` collection is a later step, not built here.
 */
function withEachDistrict(name, listDistricts, handler) {
  if (typeof handler !== "function") throw new Error("withEachDistrict needs the handler it wraps.");
  const list = typeof listDistricts === "function" ? listDistricts : currentDistrictOnly;
  return async function eachDistrictHandler(event, ...rest) {
    const districts = await list();
    if (!Array.isArray(districts) || districts.some((id) => typeof id !== "string" || id === "")) {
      throw new Error(`${name}: the list of districts is not a list of district ids.`);
    }
    const failures = [];
    for (const district of districts) {
      try {
        // eslint-disable-next-line no-await-in-loop
        await runWithDistrictRequest({ district, name }, () => handler.call(this, event, ...rest));
      } catch (error) {
        failures.push({ district, error });
        logger.error(`${name} failed for one district; the others still run.`, { name, district, message: String(error?.message ?? error).slice(0, 300) });
      }
    }
    if (failures.length) {
      const failed = new Error(`${name} failed for ${failures.length} of ${districts.length} district(s): ${failures.map((entry) => entry.district).join(", ")}.`);
      failed.failures = failures;
      throw failed;
    }
  };
}

module.exports = {
  currentDistrictRequest,
  withCallerDistrict,
  withEachDistrict,
  withRecordDistrict,
};
