"use strict";

/**
 * SCHOOLS AS RECORDS, IN THE DATABASE: the one module that reads or writes
 * `schools` (docs/plans/2026-12-10-schools-as-records-design.md).
 *
 *   readSchool(db, id)                        one school, or null
 *   listSchools(db, { district, status })     a district's schools
 *   createSchool(db, { id, fields, ... })     a new school: one record and one audit line, in one transaction
 *
 * A school is a record of a district (S1): top-level, carrying `district`
 * like every district record, so the stamp, the export and purge walk, the
 * server guard and the data map work on it unchanged. Its id means nothing
 * (S2); the state's campus number is a field, compared as text and never
 * interpreted (S3).
 *
 * LOADED BY NOTHING but the outside-ids store (itself loaded by nothing),
 * which asks only whether the switch is on. No function, trigger or job
 * requires this file, and its switch is OFF. With the switch off every
 * function refuses (create) or returns nothing (read, list) BEFORE it reads
 * anything.
 *
 * The switch lives here, as OUTSIDE_ID_SWITCHES lives in outsideIdStore.js.
 * The rehearsal lane's piece 5 is moving refuseInactiveDistrict into
 * DISTRICT_TENANCY (functions/shared/districtTenancy.mjs); this switch may
 * follow it there later.
 *
 * A NEW SCHOOL (decided by the lead, 2026-12-11):
 *   - comes with its id, made beforehand by newSchoolId() (the pure module),
 *     so a dry run can show the id and the write use the same one; an id
 *     already held is refused, so a retried write never makes a second school;
 *   - is refused when another school of the same district already has the
 *     same non-empty state campus number, checked in the same transaction.
 *     The number is compared as text, never interpreted; an empty number is
 *     never compared; two districts may hold the same number;
 *   - is always active (closed, never deleted, comes later with its caller);
 *   - writes one line to adminAuditLog in the same transaction, naming the
 *     school's id and not its name;
 *   - goes through the district stamp, as every backend create does: with
 *     stamping on, the stamp refuses a school that is not the caller's district.
 */
const { HttpsError } = require("firebase-functions/v2/https");
const { districtStampFor } = require("./districtStamp");

const SCHOOLS_COLLECTION = "schools";
const SCHOOL_AUDIT_COLLECTION = "adminAuditLog";
const SCHOOL_SWITCHES = Object.freeze({ records: false });

let switches = SCHOOL_SWITCHES;
let pure = null;
const schools = async () => {
  if (!pure) pure = await import("../shared/schools.mjs");
  return pure;
};

/** Tests only: stand in other switch values; returns the function that puts them back. */
function standInSchoolSwitchesForTest(values) {
  const before = switches;
  switches = Object.freeze({ ...SCHOOL_SWITCHES, ...values });
  return () => {
    switches = before;
  };
}

/** Whether school records are on. The outside-ids store asks this before it links to a school. */
const schoolRecordsOn = () => switches.records === true;

const checkedId = async (id) => {
  const { isSchoolId } = await schools();
  if (!isSchoolId(id)) throw new HttpsError("invalid-argument", "A school is named by its id: sch- and 12 lowercase letters and digits.");
  return id;
};

/** One school, with its id, or null. READS NOTHING while the switch is off. */
async function readSchool(db, id) {
  if (!schoolRecordsOn()) return null;
  await checkedId(id);
  const snapshot = await db.collection(SCHOOLS_COLLECTION).doc(id).get();
  return snapshot.exists ? { id, ...snapshot.data() } : null;
}

/**
 * Every school of one district, with its id; only active or only closed
 * ones, when asked. Equality only, so no index is needed. READS NOTHING
 * while the switch is off.
 */
async function listSchools(db, { district, status = null } = {}) {
  if (!schoolRecordsOn()) return [];
  const { SCHOOL_STATUSES } = await schools();
  if (typeof district !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(district) || district.length > 40) {
    throw new HttpsError("invalid-argument", "A list of schools is for one district, named by its id.");
  }
  if (status !== null && !SCHOOL_STATUSES.includes(status)) throw new HttpsError("invalid-argument", `status must be one of: ${SCHOOL_STATUSES.join(", ")}.`);
  let query = db.collection(SCHOOLS_COLLECTION).where("district", "==", district);
  if (status !== null) query = query.where("status", "==", status);
  const snapshot = await query.get();
  return snapshot.docs
    .map((school) => ({ id: school.id, ...school.data() }))
    .filter((school) => school.district === district)
    .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}

/**
 * A new school: one record and one audit line, in one transaction. `fields`
 * are the school's own (district, name, shortName, stateCampusNumber,
 * grades); `createdBy` names the person or the script. `auth` is the
 * caller's, or null for a script. REFUSED, having read nothing, while the
 * switch is off.
 */
async function createSchool(db, { id, fields, createdBy, reason = "", auth = null, now = () => new Date() } = {}) {
  if (!schoolRecordsOn()) throw new HttpsError("failed-precondition", "School records are off.");
  await checkedId(id);
  const { newSchoolRecord, SchoolError } = await schools();
  const createdAt = now().toISOString();
  let record;
  try {
    record = newSchoolRecord({ ...(fields && typeof fields === "object" ? fields : {}), createdAt, createdBy });
  } catch (error) {
    if (error instanceof SchoolError) throw new HttpsError("invalid-argument", error.message);
    throw error;
  }
  const stamp = await districtStampFor(auth);
  const schoolRef = db.collection(SCHOOLS_COLLECTION).doc(id);
  const auditRef = db.collection(SCHOOL_AUDIT_COLLECTION).doc();
  const sameNumber = record.stateCampusNumber
    ? db.collection(SCHOOLS_COLLECTION)
      .where("district", "==", record.district)
      .where("stateCampusNumber", "==", record.stateCampusNumber)
    : null;
  await db.runTransaction(async (transaction) => {
    const [existing, numbered] = await Promise.all([
      transaction.get(schoolRef),
      sameNumber ? transaction.get(sameNumber) : Promise.resolve(null),
    ]);
    if (existing.exists) throw new HttpsError("already-exists", `The school id ${id} is already held. Nothing was created.`);
    const holder = numbered?.docs.find((school) => school.id !== id
      && school.data()?.district === record.district
      && school.data()?.stateCampusNumber === record.stateCampusNumber);
    if (holder) {
      throw new HttpsError("already-exists", `School ${holder.id} of this district already has that state campus number. Nothing was created.`);
    }
    transaction.create(schoolRef, stamp(schoolRef, record));
    transaction.create(auditRef, stamp(auditRef, {
      action: "schoolCreated",
      school: id,
      district: record.district,
      by: createdBy,
      reason: String(reason || ""),
      at: createdAt,
    }));
  });
  return { id, school: { ...record } };
}

module.exports = {
  SCHOOLS_COLLECTION,
  SCHOOL_AUDIT_COLLECTION,
  SCHOOL_SWITCHES,
  createSchool,
  listSchools,
  readSchool,
  schoolRecordsOn,
  standInSchoolSwitchesForTest,
};
