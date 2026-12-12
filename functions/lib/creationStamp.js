"use strict";

/*
 * THE DISTRICT OF A RECORD THE BROWSER CREATES (the lead's order of
 * 2026-12-12, from the audit lane's finding; the design is in the lane's status
 * file). Four collections a scheduled job walks are created by a student's
 * browser, and the app writes no `district` on them:
 *
 *   studentResponseCheckpoints   finalizeStudentResponseCheckpoints
 *   presence                     expireStaleStudentPresence (and its archive)
 *   askTeacherQuestions          expireAskTeacherQuestions
 *   liveSpotlightFrames          deleteExpiredStudentSpotlightFrames
 *
 * A walk scoped by district (scopeJobWalks) never finds a record with none, so
 * each must be stamped right after it is created. stampCreatedRecord does it
 * from what the student cannot write: their roster row's class
 * (grades/{studentId}.classId; a student cannot change it, the rules'
 * rosterAuthorizationUnchanged) and that class's district (classes/{classId},
 * written by the server only). Two reads, each kept a minute per instance (a
 * student's class and a class's district do not move in normal use; a move is
 * seen within that minute), and one transaction:
 *   the record already carries the anchor's district   nothing written
 *   it carries none                                    stamped
 *   it carries another (a student can write it while   overwritten, and logged:
 *   the rules' switch is off)                          a student's own record
 *                                                      never decides its district
 *   no anchor (no roster row, no class, no district)   nothing written, logged
 *
 * Only with requestDistrictFromAccount and stampNewWrites on; off, it reads
 * and writes nothing. Called by nothing deployed yet: the four
 * onDocumentCreated triggers that would call it await the owner's yes (the
 * list is in the lane's status file).
 */

const logger = require("firebase-functions/logger");

const DISTRICT_FIELD = "district";
const CREATION_STAMPED = Object.freeze({
  studentResponseCheckpoints: (id, data) => data?.studentId,
  presence: (id) => id,
  askTeacherQuestions: (id, data) => data?.studentId,
  liveSpotlightFrames: (id, data) => data?.studentId,
});

const ANCHOR_CACHE_MS = 60 * 1000;
const ANCHOR_CACHE_LIMIT = 5000;
const kept = new Map();
let readDocument = async (db, where) => {
  const snapshot = await db.doc(where).get();
  return snapshot.exists ? snapshot.data() : null;
};
const text = (value) => (typeof value === "string" ? value.trim() : "");
async function keptRead(db, where, pick) {
  const held = kept.get(where);
  if (held && Date.now() < held.expiresAt) return held.value;
  const value = pick(await readDocument(db, where));
  while (kept.size >= ANCHOR_CACHE_LIMIT) kept.delete(kept.keys().next().value);
  kept.set(where, { value, expiresAt: Date.now() + ANCHOR_CACHE_MS });
  return value;
}

/** The district of a student, from their roster row's class: { district, anchor } or { district: null, anchor }. */
async function studentAnchorDistrict(db, studentId) {
  const student = text(studentId);
  if (!student) return { district: null, anchor: "no student" };
  const classId = await keptRead(db, `grades/${student}`, (row) => text(row?.classId) || null);
  if (!classId) return { district: null, anchor: `grades/${student}` };
  const district = await keptRead(db, `classes/${classId}`, (record) => text(record?.[DISTRICT_FIELD]) || null);
  return { district, anchor: `classes/${classId}` };
}

/**
 * Stamps one newly created record of the four. Answers what it did: "off",
 * "gone", "kept", "stamped", "corrected" or "no-anchor".
 */
async function stampCreatedRecord({ db, collection, id }) {
  const tenancy = await import("../shared/districtTenancy.mjs");
  const switches = tenancy.districtTenancy();
  if (!switches.requestDistrictFromAccount || !switches.stampNewWrites) return { outcome: "off" };
  const studentOf = CREATION_STAMPED[collection];
  if (!studentOf) throw new Error(`${collection} is not a collection the browser creates unstamped.`);
  const ref = db.collection(collection).doc(id);
  return db.runTransaction(async (transaction) => {
    const stored = await transaction.get(ref);
    if (!stored.exists) return { outcome: "gone" };
    const data = stored.data() || {};
    const { district, anchor } = await studentAnchorDistrict(db, studentOf(id, data));
    if (!district) {
      logger.error(`${collection}/${id}: no district from what the student cannot write (${anchor}); left unstamped.`, { collection, id, anchor });
      return { outcome: "no-anchor", anchor };
    }
    const held = data[DISTRICT_FIELD];
    if (held === district) return { outcome: "kept", district };
    transaction.update(ref, { [DISTRICT_FIELD]: district });
    if (held === undefined || held === null || held === "") return { outcome: "stamped", district };
    logger.error(`${collection}/${id}: the record named "${held}"; its student's class says "${district}". Overwritten.`, { collection, id, held, district, anchor });
    return { outcome: "corrected", district, held };
  });
}

/** TESTS ONLY: read anchors with `reader(db, path)` (and forget what was kept) until the returned function is called. */
function standInCreationAnchorReaderForTest(reader) {
  const original = readDocument;
  readDocument = reader;
  kept.clear();
  return () => { readDocument = original; kept.clear(); };
}

module.exports = { ANCHOR_CACHE_MS, CREATION_STAMPED, stampCreatedRecord, standInCreationAnchorReaderForTest, studentAnchorDistrict };
