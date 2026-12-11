"use strict";

/**
 * THE REQUEST WRAPPER: WHOSE REQUEST IS RUNNING (priorities item 11, step 1,
 * second half; docs/plans/2026-12-10-district-server-enforcement-design.md;
 * the scheduled jobs design depends on it).
 *
 * Which functions are wrapped is listed, by name, in
 * tests/platform/districtRequestCoverage.test.mjs. It does not install the
 * guard (functions/lib/districtGuard.js; nothing under functions/ calls
 * installDistrictGuard, a test holds that): requiring this file loads the
 * guard module and its AsyncLocalStorage, and patches nothing. It only runs a
 * handler inside the guard's request context, so that whatever runs under it
 * can ask whose request it is.
 *
 * IT NEVER REFUSES ANYONE (the lead, 2026-12-10). A sign-in naming a district
 * the platform does not have runs the handler with district null and
 * unknownDistrict true; each function's own checks then decide exactly as
 * they did before it was wrapped, in the same order, with the same messages.
 * Refusing here is a later step of its own, a named behaviour change released
 * alone: today a function that never reads the district (platformBuildInfo,
 * reportClientCrashes, managePlatformHealthReporting) accepts such a sign-in,
 * and one that does refuses it after its own role check.
 *
 *   withCallerDistrict(name, handler)                  a callable (onCall): the caller's district
 *   withRecordDistrict(name, handler)                  a document trigger: the record's district
 *   withEachDistrict(name, listDistricts, handler)     a scheduled job: once per district, in turn
 *   currentDistrictRequest()                           { district, name, unknownDistrict } of the request now running, or null
 *
 * Each wrapper returns a handler of the same signature that settles with the
 * handler's own result, or rejects with the handler's own error object. A
 * handler that returns a plain value is answered with a promise of it:
 * firebase-functions awaits what every v2 onCall, onSchedule and onDocument
 * handler returns, so that changes nothing they do.
 */

const logger = require("firebase-functions/logger");
const { runWithDistrictRequest, currentRequestIdentity } = require("./districtGuard");

const DISTRICT_FIELD = "district";
let tenancy = null;
let profiles = null;
const loadTenancy = async () => {
  if (!tenancy) {
    tenancy = await import("../shared/districtTenancy.mjs");
    // requestDistrict() reads the request this wrapper keeps. Every wrapper loads this before its
    // handler runs, so inside any wrapped request requestDistrict() can find it.
    tenancy.useRequestContextForDistrict(currentRequestIdentity);
  }
  return tenancy;
};
const loadProfiles = async () => {
  if (!profiles) profiles = await import("../shared/districtProfile.mjs");
  return profiles;
};

/** The request now running, as { district, name, unknownDistrict }, or null outside one. */
function currentDistrictRequest() {
  return currentRequestIdentity();
}

/**
 * A callable's handler, run as a request of its caller's district. No
 * sign-in: the district is null (several callables run before sign-in; the
 * handler's own checks still decide). A sign-in whose district cannot be
 * worked out (it names a district the platform does not have) is NOT refused
 * here: the handler runs with district null and unknownDistrict true, and its
 * own checks decide, as before it was wrapped.
 */
function withCallerDistrict(name, handler) {
  if (typeof handler !== "function") throw new Error("withCallerDistrict needs the handler it wraps.");
  return async function callerDistrictHandler(request, ...rest) {
    let district = null;
    let unknownDistrict = false;
    const loaded = await loadTenancy();
    if (request?.auth) {
      try {
        // The one decision for this request (docs/plans/2026-12-11-callers-district-design.md).
        // With requestDistrictFromAccount off, or a label on the sign-in, nothing is read and
        // the answer is callerDistrictId(request.auth), as before.
        const accountRecord = await accountRecordFor(loaded, request.auth);
        district = loaded.decideRequestDistrict(request.auth, { accountRecord });
      } catch {
        district = null;
        unknownDistrict = true;
      }
    }
    return runWithDistrictRequest({ district, name, unknownDistrict }, () => handler.call(this, request, ...rest));
  };
}

/**
 * The caller's own record, read only when requestDistrictFromAccount is on and
 * the sign-in carries no label; undefined otherwise (no read at all). A record
 * that does not exist is null. Kept for ACCOUNT_RECORD_CACHE_MS per sign-in.
 */
const ACCOUNT_RECORD_CACHE_MS = 60 * 1000;
const accountRecords = new Map();
let readAccountRecord = async (path) => {
  const { getFirestore } = require("firebase-admin/firestore");
  const snapshot = await getFirestore().doc(path).get();
  return snapshot.exists ? snapshot.data() : null;
};
async function accountRecordFor(loaded, auth) {
  const claim = auth?.token?.[DISTRICT_FIELD];
  if (!loaded.districtTenancy().requestDistrictFromAccount || (claim !== undefined && claim !== null)) return undefined;
  const path = loaded.accountRecordPathFor(auth);
  if (!path) return null;
  const kept = accountRecords.get(path);
  if (kept && Date.now() < kept.expiresAt) return kept.record;
  const record = await readAccountRecord(path);
  accountRecords.set(path, { record, expiresAt: Date.now() + ACCOUNT_RECORD_CACHE_MS });
  return record;
}

/** TESTS ONLY: read callers' own records with `reader(path)` (and forget what was kept) until the returned function is called. */
function standInAccountRecordReaderForTest(reader) {
  const original = readAccountRecord;
  readAccountRecord = reader;
  accountRecords.clear();
  return () => { readAccountRecord = original; accountRecords.clear(); };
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
    await loadTenancy();
    return runWithDistrictRequest({ district, name }, () => handler.call(this, event, ...rest));
  };
}

/** The districts a scheduled job runs for when it is not told: the one current district. */
async function currentDistrictOnly() {
  return [(await loadProfiles()).resolveDistrictProfile().id];
}

/**
 * A scheduled job's handler, run once per district, one after another, each
 * as its own request. `listDistricts` (async allowed) gives the district ids;
 * left out, the one current district. Reading the `districts` collection is a
 * later step, not built here.
 *
 * With one district (today's only case) nothing is caught or logged: the
 * handler's own result and its own error object pass through unchanged. From
 * two districts up, a failure in one is logged with that district and does
 * not stop the others; the job then fails at the end, so the platform's
 * alerting still sees it.
 */
function withEachDistrict(name, listDistricts, handler) {
  if (typeof handler !== "function") throw new Error("withEachDistrict needs the handler it wraps.");
  const list = typeof listDistricts === "function" ? listDistricts : currentDistrictOnly;
  return async function eachDistrictHandler(event, ...rest) {
    const districts = await list();
    await loadTenancy();
    if (!Array.isArray(districts) || districts.some((id) => typeof id !== "string" || id === "")) {
      throw new Error(`${name}: the list of districts is not a list of district ids.`);
    }
    if (districts.length === 1) {
      return runWithDistrictRequest({ district: districts[0], name }, () => handler.call(this, event, ...rest));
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
  ACCOUNT_RECORD_CACHE_MS,
  currentDistrictRequest,
  standInAccountRecordReaderForTest,
  withCallerDistrict,
  withEachDistrict,
  withRecordDistrict,
};
