"use strict";

/**
 * WHILE ONE DISTRICT IS KNOWN, A RECORD THAT NAMES NONE IS THAT DISTRICT'S (the integrator's ruling of 2026-12-27,
 * extending the ones on an assignment in no class, of 2026-12-21, and a student in no class, of 2026-12-27).
 *
 *   onlyKnownDistrict(tenancy)              the one known district's id, or null
 *   unlabelledClassDistrict(...)            the district of a class that names none: that one, or null
 *   unlabelledClassIsOf(id, record, d)      whether a class that names none is district `d`'s
 *   classDocsOf(query, district)            a list's classes: `district`'s, and those naming none that are its
 *
 * There is no other district it could belong to, and refusing it locks a real class out, or leaves it off a list, for
 * one record the backfill missed. Only for a record with no `district`: one naming an unknown or inactive district is
 * refused as before. Once a second district is known, a record naming none is nobody's, and refused as before.
 *
 * It does not hide: each class it is used for is logged, once per server instance, by its id alone. Readiness line 3
 * counts every record with no district either way.
 */
const logger = require("firebase-functions/logger");
const { HttpsError } = require("firebase-functions/v2/https");

const DISTRICTS_UNAVAILABLE = "MathMaster could not check this student's district just now. Try again.";
const RECORDS_UNAVAILABLE = "MathMaster could not check your district just now. Try again.";

let profiles = null;
let tenancyModule = null;
let membership = null;
let readProgramDistrictIds = async () => {
  if (!profiles) profiles = await import("../shared/districtProfile.mjs");
  return profiles.programDistrictIds();
};
let readActiveRecordIds = async (records = require("./districtRecords")) => {
  return [...await records.listActiveDistrictIds(), ...(await records.listDistrictRecordProblems()).map(({ id }) => id)];
};

/**
 * THE ONE KNOWN DISTRICT. Its id while exactly one district is known: the program's own list has one, and no other
 * district's record says active. Else null. The same with knownDistrictsFromRecords on (release R7; the integrator's
 * ruling of 2026-12-27): a district is known then from the program's list or from an active record, and while those
 * come to one district the ruling holds. The records are read only here, only for a
 * record that needs it, and kept a minute (functions/lib/districtRecords.js). A record marked active but not valid
 * counts: it is a second district all the same. A read that fails refuses for now ("unavailable"): with a second
 * district not ruled out, none is assumed. `records`: for an operator's script, which opens its own database, the
 * reader over it (functions/lib/districtRecords.js districtRecordsFor); the server leaves it out.
 */
async function onlyKnownDistrict(tenancy, unavailable = DISTRICTS_UNAVAILABLE, records = undefined) {
  const listed = await readProgramDistrictIds();
  if (listed.length !== 1) return null;
  let active;
  try {
    active = await readActiveRecordIds(records);
  } catch (error) {
    logger.error("The district records could not be read, so a record naming no district was given none.", { message: String(error?.message ?? error).slice(0, 300) });
    throw new HttpsError("unavailable", unavailable);
  }
  return active.every((id) => id === listed[0]) ? listed[0] : null;
}

const LOGGED_LIMIT = 5000;
const logged = new Set();
/** Says once per instance that the class at `where` names no district, or is `gone`, and was taken as the one known district's. */
function noteUnlabelledClass(where, district, gone = false) {
  if (logged.has(where)) return;
  if (logged.size >= LOGGED_LIMIT) logged.clear();
  logged.add(where);
  logger.warn(gone ? `${where} no longer exists: its students are taken as ${district}'s, the only district known. Put them in a class before a second district is known.`
    : `${where} names no district: taken as ${district}'s, the only district known. Give it its district (the backfill) before a second district is known.`, { path: where, district });
}

/** Whether "collection/id" is a place a document can be: one id, without a slash, not "." or "..", not reserved ("__x__"). */
const isDocumentPath = (where) => {
  const [collection, id, ...more] = String(where).split("/");
  return Boolean(collection && id) && !more.length && id !== "." && id !== ".." && !/^__.*__$/.test(id) && Buffer.byteLength(id, "utf8") <= 1500;
};
/** As functions/shared/districtTenancy.mjs namesNoDistrict. */
const namesNone = (value) => value === undefined || value === null || value === "";

/**
 * The district of a class that names none. Null once a second district is known, and when another clue disagrees:
 * `staffDistricts()` answers the districts its teachers' staff records name (missing ones left out). `gone`: the class was
 * deleted (the log says so).
 */
async function unlabelledClassDistrict({ where, tenancy, staffDistricts, gone = false }) {
  const only = await onlyKnownDistrict(tenancy);
  if (!only) return null;
  if ((await staffDistricts()).some((given) => given !== only)) return null;
  noteUnlabelledClass(where, only, gone);
  return only;
}

/**
 * Whether `district` is the one known district, for a listing or a check that asks by district: false, and nothing
 * read, with requestDistrictFromAccount off (nothing asks by district then).
 */
async function isTheOnlyOne(district) {
  if (typeof district !== "string" || district === "") return false;
  if (!tenancyModule) tenancyModule = await import("../shared/districtTenancy.mjs");
  if (tenancyModule.districtTenancy().requestDistrictFromAccount !== true) return false;
  return await onlyKnownDistrict(tenancyModule, RECORDS_UNAVAILABLE) === district;
}

/** Whether the class `record`, read by the caller, names no district and is `district`'s (unlabelledClassDistrict). */
async function unlabelledClassIsOf(id, record, district) {
  if (!record || !namesNone(record.district) || !await isTheOnlyOne(district)) return false;
  if (!membership) membership = await import("../shared/rosterMembership.mjs");
  const { staffDistrictsOf } = require("./districtRequest");
  return await unlabelledClassDistrict({
    where: `classes/${id}`,
    tenancy: tenancyModule,
    staffDistricts: () => staffDistrictsOf(membership.teachersOfClass(record).map((teacher) => teacher.email)),
  }) === district;
}

/**
 * The documents of `query` that are `district`'s: asked by district, as a listing is, once a second district is known.
 * While one is known, the whole query is read and a class naming none is kept (and logged) unless its teacher's staff
 * record names another; one naming another is not.
 */
async function classDocsOf(query, district) {
  if (!await isTheOnlyOne(district)) return (await query.where("district", "==", district).get()).docs;
  const { docs } = await query.get();
  const kept = await Promise.all(docs.map((doc) => doc.data()?.district === district || unlabelledClassIsOf(doc.id, doc.data(), district)));
  return docs.filter((doc, index) => kept[index]);
}

/** TESTS ONLY: answer the ids of the records marked active with `reader()` until the returned function is called. */
function standInActiveRecordIdsForTest(reader) {
  const original = readActiveRecordIds;
  readActiveRecordIds = reader;
  return () => { readActiveRecordIds = original; };
}

/** TESTS ONLY: take the program's own list of districts from `reader()` until the returned function is called. */
function standInProgramDistrictIdsForTest(reader) {
  const original = readProgramDistrictIds;
  readProgramDistrictIds = reader;
  return () => { readProgramDistrictIds = original; };
}

/** TESTS ONLY: forget which classes were logged. */
const forgetUnlabelledClassesForTest = () => logged.clear();

module.exports = {
  DISTRICTS_UNAVAILABLE, RECORDS_UNAVAILABLE, classDocsOf, forgetUnlabelledClassesForTest, isDocumentPath, namesNone, noteUnlabelledClass, onlyKnownDistrict,
  programDistrictIds: () => readProgramDistrictIds(), standInActiveRecordIdsForTest, standInProgramDistrictIdsForTest,
  unlabelledClassDistrict, unlabelledClassIsOf,
};
