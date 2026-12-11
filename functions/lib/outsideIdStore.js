"use strict";

/**
 * THE OUTSIDE-IDS LOOKUP, IN THE DATABASE: the one module that reads or
 * writes `outsideIds` (docs/plans/2026-12-10-outside-ids-lookup-design.md).
 *
 *   readOutsideId(db, parts)                  the entry for one outside id, or null
 *   listOutsideIds(db, { district, ... })     a district's entries (one system, one status, if asked)
 *   linkOutsideId(db, { parts, record, ... }) a new link: one entry and one audit line, in one transaction
 *
 * An entry says: in this DISTRICT, this SYSTEM's id for this KIND of thing
 * means this record of ours. Its key is the fingerprint the pure module
 * builds (functions/shared/outsideIds.mjs outsideIdKey), which holds the
 * district, so two districts holding the same outside id have two entries
 * and one district's lookup can never land on the other's.
 *
 * LOADED BY NOTHING. No function, trigger or job requires this file, and its
 * switch is OFF. With the switch off every function refuses (link) or returns
 * nothing (read, list) BEFORE it reads anything. The day a caller is wired,
 * tests/integration/outsideIds/outsideIdsLifecycle.test.mjs turns on by
 * itself and stays red until the permanent delete and the account combine
 * handle entries (design O8).
 *
 * The switch lives here, as DISTRICT_RECORD_SWITCHES lives in
 * districtRecords.js. The rehearsal lane's piece 5 is moving
 * refuseInactiveDistrict into DISTRICT_TENANCY (functions/shared/
 * districtTenancy.mjs); this switch may follow it there later.
 *
 * A LINK (design O2, O4, O5):
 *   - is made only to a record of ours that exists and carries the same
 *     district, read in the same transaction. Today that is a student
 *     (grades/{id}), a teacher (teacherDirectory/{email}: design Q4, an
 *     email as a target only), a class (classes/{id}) or, while school
 *     records are on, a school (schools/{id}); every other kind is refused
 *     until its record exists. A record that carries NO district
 *     (every record before the backfill) is refused too, so the lookup
 *     cannot be used before the backfill is complete;
 *   - is refused when any entry is already at its key. An entry there that
 *     holds other parts (a fingerprint collision) is refused AND logged as
 *     an error, with the key only;
 *   - writes one line to adminAuditLog in the same transaction, naming the
 *     key, the system and the kind, never the outside id;
 *   - goes through the district stamp, as every backend create does: the
 *     entry is born carrying its district, and with stamping on the stamp
 *     refuses one that is not the caller's district.
 *
 * NO OUTSIDE ID IN ANY MESSAGE OR LOG LINE: a district's student number is
 * often used as its id. Errors name the key, the system and the kind.
 */
const { HttpsError } = require("firebase-functions/v2/https");
const logger = require("firebase-functions/logger");
const { districtStampFor } = require("./districtStamp");
const { schoolRecordsOn } = require("./schoolStore");

const OUTSIDE_IDS_COLLECTION = "outsideIds";
const OUTSIDE_ID_AUDIT_COLLECTION = "adminAuditLog";
const OUTSIDE_ID_SWITCHES = Object.freeze({ lookup: false });

/**
 * Where a record of ours lives, by its kind. Only the kinds that have a
 * record. A school (functions/lib/schoolStore.js) is one only while school
 * records are on: off, a link to a school is refused as a kind with no
 * record, before anything is read.
 */
const OUR_RECORD_PLACES = Object.freeze({
  student: "grades",
  teacher: "teacherDirectory",
  class: "classes",
  school: "schools",
});
const placeOf = (kind) => (kind === "school" && !schoolRecordsOn() ? undefined : OUR_RECORD_PLACES[kind]);

let switches = OUTSIDE_ID_SWITCHES;
let pure = null;
const outsideIds = async () => {
  if (!pure) pure = await import("../shared/outsideIds.mjs");
  return pure;
};

/** Tests only: stand in other switch values; returns the function that puts them back. */
function standInOutsideIdSwitchesForTest(values) {
  const before = switches;
  switches = Object.freeze({ ...OUTSIDE_ID_SWITCHES, ...values });
  return () => {
    switches = before;
  };
}

const lookupOn = () => switches.lookup === true;

const refusePlainly = async (code, message, work) => {
  const { OutsideIdError } = await outsideIds();
  try {
    return await work();
  } catch (error) {
    // The pure module's sentences name the parts' problems, never the id itself.
    if (error instanceof OutsideIdError) throw new HttpsError(code, message ? `${message} ${error.message}` : error.message);
    throw error;
  }
};

/** The four parts and their key, checked; refused (invalid-argument) when they cannot be used. */
const keyed = async (parts) => refusePlainly("invalid-argument", "", async () => {
  const { outsideIdParts, outsideIdKey } = await outsideIds();
  const checked = outsideIdParts(parts);
  return { parts: checked, key: await outsideIdKey(checked) };
});

const holdsParts = (data, parts) => Boolean(data)
  && data.district === parts.district
  && data.system === parts.system
  && data.kind === parts.kind
  && data.outsideId === parts.id;

/**
 * The entry for one outside id, with its key, or null. READS NOTHING while
 * the switch is off. An entry at the key that holds other parts is not
 * returned: it is logged as an error (by key) and read as missing.
 */
async function readOutsideId(db, parts) {
  if (!lookupOn()) return null;
  const { parts: checked, key } = await keyed(parts);
  const snapshot = await db.collection(OUTSIDE_IDS_COLLECTION).doc(key).get();
  if (!snapshot.exists) return null;
  const data = snapshot.data();
  if (!holdsParts(data, checked)) {
    logger.error("outsideIdKeyHoldsOtherParts", { key, system: checked.system, kind: checked.kind });
    return null;
  }
  return { key, ...data };
}

/**
 * Every entry of one district, with its key; only one system's, or only
 * active or retired ones, when asked. Equality only, so no index is needed.
 * READS NOTHING while the switch is off.
 */
async function listOutsideIds(db, { district, system = null, status = null } = {}) {
  if (!lookupOn()) return [];
  const { isOurLabel, OUTSIDE_ID_STATUSES } = await outsideIds();
  if (!isOurLabel(district)) throw new HttpsError("invalid-argument", "A list of outside ids is for one district, named by its id.");
  if (system !== null && !isOurLabel(system)) throw new HttpsError("invalid-argument", "system must be one of our own labels.");
  if (status !== null && !OUTSIDE_ID_STATUSES.includes(status)) throw new HttpsError("invalid-argument", `status must be one of: ${OUTSIDE_ID_STATUSES.join(", ")}.`);
  let query = db.collection(OUTSIDE_IDS_COLLECTION).where("district", "==", district);
  if (system !== null) query = query.where("system", "==", system);
  if (status !== null) query = query.where("status", "==", status);
  const snapshot = await query.get();
  return snapshot.docs
    .map((entry) => ({ key: entry.id, ...entry.data() }))
    .filter((entry) => entry.district === district)
    .sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
}

/**
 * Link an outside id to a record of ours: one new entry and one audit line,
 * in one transaction. `auth` is the caller's (a person), or null for a sync,
 * which then names itself in `linkedBy`. REFUSED, having read nothing, while
 * the switch is off.
 */
async function linkOutsideId(db, { parts, record, linkedBy, reason = "", auth = null, now = () => new Date() } = {}) {
  if (!lookupOn()) throw new HttpsError("failed-precondition", "The outside-ids lookup is off.");
  const { parts: checked, key } = await keyed(parts);
  const { OUR_RECORD_KINDS } = await outsideIds();
  if (!record || typeof record !== "object" || !OUR_RECORD_KINDS.includes(record.kind)) {
    throw new HttpsError("invalid-argument", `record.kind must be one of: ${OUR_RECORD_KINDS.join(", ")}.`);
  }
  const place = placeOf(record.kind);
  if (!place) throw new HttpsError("failed-precondition", `No record of ours of kind ${record.kind} exists yet.`);
  if (typeof record.id !== "string" || !record.id || record.id.includes("/")) {
    throw new HttpsError("invalid-argument", "record.id must name one record of ours.");
  }
  const linkedAt = now().toISOString();
  const entry = await refusePlainly("invalid-argument", "", async () => (await outsideIds()).outsideIdEntry({
    ...checked, record: { kind: record.kind, id: record.id }, linkedAt, linkedBy,
  }));
  const stamp = await districtStampFor(auth);
  const entryRef = db.collection(OUTSIDE_IDS_COLLECTION).doc(key);
  const recordRef = db.collection(place).doc(record.id);
  const auditRef = db.collection(OUTSIDE_ID_AUDIT_COLLECTION).doc();
  await db.runTransaction(async (transaction) => {
    const [existing, ours] = await Promise.all([transaction.get(entryRef), transaction.get(recordRef)]);
    if (existing.exists) {
      if (!holdsParts(existing.data(), checked)) {
        logger.error("outsideIdKeyHoldsOtherParts", { key, system: checked.system, kind: checked.kind });
        throw new HttpsError("internal", `The key ${key} already holds another outside id. Nothing was linked.`);
      }
      throw new HttpsError("already-exists", `The ${checked.system} ${checked.kind} id is already linked (key ${key}). Nothing was linked: a link is changed by re-pointing it, never by linking again.`);
    }
    if (!ours.exists) throw new HttpsError("not-found", `There is no ${record.kind} of ours with that id. Nothing was linked.`);
    const ourDistrict = ours.data()?.district;
    if (ourDistrict === undefined || ourDistrict === null || ourDistrict === "") {
      throw new HttpsError("failed-precondition", `That ${record.kind} has no district yet. Nothing was linked: the lookup is used only once the backfill is complete.`);
    }
    if (ourDistrict !== checked.district) {
      throw new HttpsError("permission-denied", `That ${record.kind} belongs to another district. Nothing was linked.`);
    }
    transaction.create(entryRef, stamp(entryRef, entry));
    transaction.create(auditRef, stamp(auditRef, {
      action: "outsideIdLinked",
      key,
      district: checked.district,
      system: checked.system,
      kind: checked.kind,
      recordBefore: null,
      recordAfter: { kind: record.kind, id: record.id },
      by: linkedBy,
      reason: String(reason || ""),
      at: linkedAt,
    }));
  });
  return { key, entry: { ...entry } };
}

module.exports = {
  OUR_RECORD_PLACES,
  OUTSIDE_IDS_COLLECTION,
  OUTSIDE_ID_AUDIT_COLLECTION,
  OUTSIDE_ID_SWITCHES,
  linkOutsideId,
  listOutsideIds,
  readOutsideId,
  standInOutsideIdSwitchesForTest,
};
