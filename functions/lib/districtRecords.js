"use strict";

/**
 * THE FIRST SERVER READER OF A DISTRICT'S RECORD.
 *
 * A district's record is two documents (functions/shared/districtRecord.mjs;
 * written by scripts/lib/districtRecordWriter.mjs):
 *
 *   districts/{districtId}                  the record
 *   districts/{districtId}/settings/policy  its settings
 *
 * This module reads them back for the server:
 *
 *   readDistrictRecord(id)       { id, record, settings } or null
 *   listActiveDistrictIds()      the ids whose status is `active` AND whose record
 *                                is valid, sorted (what a scheduled job loops over:
 *                                docs/plans/2026-12-10-scheduled-jobs-per-district-design.md)
 *   listDistrictRecordProblems() the records marked active but left out of that
 *                                list, each with why: to log, never to act on
 *   districtAllowsSignIn(id)     { allowed, code, reason }
 *
 * LOADED BY NOTHING. No function, trigger or job requires this file today
 * (tests/platform/districtRecords.test.mjs holds it), and the switch below is
 * off: wiring it into sign-in is the lead's step, after the current district's
 * record has been written (docs/plans/2026-12-10-district-go-ahead-runbooks.md).
 * Until then nothing here runs in production and nothing anyone sees changes.
 *
 * A SHORT CACHE. Each answer is kept for CACHE_MS (60 seconds) per server
 * instance, so a sign-in does not read two documents every time, and a
 * district suspended by the platform is refused within a minute. A read that
 * FAILS is never kept: the next call reads again. A missing record is an
 * answer and is kept like any other.
 */

/** Where the record lives (scripts/lib/districtRecordWriter.mjs writes the same paths; a test holds them equal). */
const DISTRICT_RECORDS_COLLECTION = "districts";
const DISTRICT_SETTINGS_SUBCOLLECTION = "settings";
const DISTRICT_SETTINGS_DOC = "policy";

/**
 * The switch that would refuse a sign-in to a district that is not active.
 * OFF: with it off nothing calls districtAllowsSignIn. It lives here rather
 * than in functions/shared/districtTenancy.mjs because the lane that built
 * this may not edit that file; the lead may move it there.
 */
const DISTRICT_RECORD_SWITCHES = Object.freeze({ refuseInactiveDistrict: false });

/** How long an answer is kept, per server instance. */
const CACHE_MS = 60 * 1000;

const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
/** Whether a value could be a district id at all (its shape only: a district is looked up, never tested for). */
const couldBeAnId = (value) => typeof value === "string" && ID.test(value);

let shared = null;
async function recordRules() {
  if (!shared) shared = await import("../shared/districtRecord.mjs");
  return shared;
}

/** The plain answer for each reason a sign-in would be refused, or allowed. */
const SIGN_IN_ANSWERS = Object.freeze({
  active: "The district is active.",
  "no-record": "There is no record for this district.",
  malformed: "This district's record is not valid.",
  setup: "This district is still being set up.",
  suspended: "This district's access is suspended.",
  ended: "This district's contract has ended.",
});

const answer = (code) => ({ allowed: code === "active", code, reason: SIGN_IN_ANSWERS[code] });

/**
 * A reader over one database. `db` is the Admin SDK's Firestore, or anything
 * with doc(path).get() and collection(name).where(field, "==", value).get().
 * `now` and `ttlMs` are for tests.
 */
function districtRecordsFor(db, { now = () => Date.now(), ttlMs = CACHE_MS } = {}) {
  const cache = new Map();
  const remembered = (key) => {
    const entry = cache.get(key);
    if (!entry) return undefined;
    if (now() >= entry.expiresAt) {
      cache.delete(key);
      return undefined;
    }
    return entry.value;
  };
  const remember = (key, value) => {
    cache.set(key, { value, expiresAt: now() + ttlMs });
    return value;
  };

  async function readDistrictRecord(districtId) {
    // Not a district id at all: no read, and nothing to remember.
    if (!couldBeAnId(districtId)) return null;
    const key = `record:${districtId}`;
    const kept = remembered(key);
    if (kept !== undefined) return kept;
    // A failed read throws here, before anything is remembered.
    const recordSnapshot = await db.doc(`${DISTRICT_RECORDS_COLLECTION}/${districtId}`).get();
    if (!recordSnapshot.exists) return remember(key, null);
    const settingsSnapshot = await db.doc(`${DISTRICT_RECORDS_COLLECTION}/${districtId}/${DISTRICT_SETTINGS_SUBCOLLECTION}/${DISTRICT_SETTINGS_DOC}`).get();
    return remember(key, {
      id: districtId,
      record: recordSnapshot.data(),
      settings: settingsSnapshot.exists ? settingsSnapshot.data() : null,
    });
  }

  // The one check every answer relies on: the record names the district it is
  // filed under, and passes its own checks. [] when it is valid.
  async function problemsOf(found) {
    if (found.record?.id !== found.id) return ["The record names a different district from the one it is filed under."];
    const { districtRecordProblems } = await recordRules();
    return districtRecordProblems({ record: found.record, settings: found.settings });
  }

  // The records marked active, each read whole and checked: the valid ones,
  // and the ones left out with why. One query, then each district's two
  // documents (through readDistrictRecord, and so its cache). A failed read
  // throws before anything is remembered.
  async function activeScan() {
    const key = "active";
    const kept = remembered(key);
    if (kept !== undefined) return kept;
    const snapshot = await db.collection(DISTRICT_RECORDS_COLLECTION).where("status", "==", "active").get();
    const ids = [];
    const leftOut = [];
    for (const id of snapshot.docs.map((document) => document.id).sort()) {
      const found = await readDistrictRecord(id);
      if (!found) {
        leftOut.push(Object.freeze({ id, code: "no-record", reason: SIGN_IN_ANSWERS["no-record"], problems: Object.freeze([]) }));
        continue;
      }
      const problems = await problemsOf(found);
      if (problems.length) leftOut.push(Object.freeze({ id, code: "malformed", reason: SIGN_IN_ANSWERS.malformed, problems: Object.freeze([...problems]) }));
      else if (found.record.status === "active") ids.push(id);
    }
    return remember(key, Object.freeze({ ids: Object.freeze(ids), leftOut: Object.freeze(leftOut) }));
  }

  /** The districts a per-district pass may run on: marked active and valid, sorted. */
  async function listActiveDistrictIds() {
    return (await activeScan()).ids;
  }

  /** The districts marked active that are left out of that list, each with why: for a scheduled job to log, never to act on. */
  async function listDistrictRecordProblems() {
    return (await activeScan()).leftOut;
  }

  async function districtAllowsSignIn(districtId) {
    const found = await readDistrictRecord(districtId);
    if (!found) return answer("no-record");
    // The record must name the district it is filed under, and be valid whole.
    if ((await problemsOf(found)).length) return answer("malformed");
    const { status } = found.record;
    if (status === "active") return answer("active");
    if (status === "setup" || status === "suspended" || status === "ended") return answer(status);
    return answer("malformed");
  }

  return { readDistrictRecord, listActiveDistrictIds, listDistrictRecordProblems, districtAllowsSignIn, clearDistrictRecordCache: () => cache.clear() };
}

// The reader over the functions' own database, made the first time it is asked for.
let defaultReader = null;
function reader() {
  if (!defaultReader) {
    const { getFirestore } = require("firebase-admin/firestore");
    defaultReader = districtRecordsFor(getFirestore());
  }
  return defaultReader;
}

module.exports = {
  CACHE_MS,
  DISTRICT_RECORDS_COLLECTION,
  DISTRICT_RECORD_SWITCHES,
  DISTRICT_SETTINGS_DOC,
  DISTRICT_SETTINGS_SUBCOLLECTION,
  SIGN_IN_ANSWERS,
  districtRecordsFor,
  readDistrictRecord: (districtId) => reader().readDistrictRecord(districtId),
  listActiveDistrictIds: () => reader().listActiveDistrictIds(),
  listDistrictRecordProblems: () => reader().listDistrictRecordProblems(),
  districtAllowsSignIn: (districtId) => reader().districtAllowsSignIn(districtId),
  clearDistrictRecordCache: () => { if (defaultReader) defaultReader.clearDistrictRecordCache(); },
};
