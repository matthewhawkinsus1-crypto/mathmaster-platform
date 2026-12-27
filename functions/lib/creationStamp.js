"use strict";

/*
 * THE DISTRICT OF AN ASK-TEACHER QUESTION THE BROWSER CREATES (the lead's
 * order of 2026-12-12, from the audit lane's finding; cut to this one
 * collection by the lead's decision of 2026-12-16). A student's browser
 * creates askTeacherQuestions/{id} with no `district`, and
 * expireAskTeacherQuestions walks it: a walk scoped by district
 * (scopeJobWalks) never finds a record with none. Every later change the app
 * makes to a question is an update (src/platform/supports/askTeacherStore.js:
 * updateDoc), so a stamp put on at creation stays.
 *
 * Not the three other collections a job walks that the browser creates:
 * studentResponseCheckpoints (transaction.set on every revision), presence
 * (setDoc on every heartbeat) and liveSpotlightFrames (setDoc on every frame)
 * are rewritten whole, and the rules accept a whole save with no `district`,
 * so a stamp put on at creation is gone at the next save (the connectors
 * lane's outage hunt and docs/plans/2026-12-16-real-shape-sweep.md, B1). They
 * carry a district only once the browser writes it itself
 * (BROWSER_CARRIES_DISTRICT, with labelled tokens).
 *
 * The stamp is taken from what the student cannot write: their roster row's
 * class (grades/{studentId}.classId; a student cannot change it, the rules'
 * rosterAuthorizationUnchanged) and that class's district (classes/{classId},
 * written by the server only). Two reads, each kept a minute per instance
 * once found (a student's class and a class's district do not move in normal
 * use; a move is seen within that minute; a row with no class yet, or a
 * class with no district yet, is read again next time), and one transaction:
 *   the record already carries the anchor's district   nothing written
 *   it carries none                                    stamped
 *   it carries another (a student can write it while   overwritten, and logged:
 *   the rules' switch is off)                          a student's own record
 *                                                      never decides its district
 *   no anchor (no roster row, no class, no district)   nothing written, logged; but while one district is known, a
 *                                                      roster row in no class, or a class naming none, gives that one
 *                                                      (functions/lib/oneKnownDistrict.js)
 *
 * Only with requestDistrictFromAccount and stampNewWrites on; off, it reads
 * and writes nothing. Called by the onDocumentCreated trigger
 * stampCreatedAskTeacherQuestion in functions/platformFunctions.js.
 */

const logger = require("firebase-functions/logger");

const { rowInNoClassDistrict } = require("./districtRequest");
const { isDocumentPath, namesNone, unlabelledClassDistrict } = require("./oneKnownDistrict");

const DISTRICT_FIELD = "district";
const CREATION_STAMPED = Object.freeze({
  askTeacherQuestions: (id, data) => data?.studentId,
});

const ANCHOR_CACHE_MS = 60 * 1000;
const ANCHOR_CACHE_LIMIT = 5000;
const kept = new Map();
let membership = null;
let readDocument = async (db, where) => {
  const snapshot = await db.doc(where).get();
  return snapshot.exists ? snapshot.data() : null;
};
const text = (value) => (typeof value === "string" ? value.trim() : "");
async function keptRead(db, where, pick) {
  const held = kept.get(where);
  if (held && Date.now() < held.expiresAt) return held.value;
  const value = pick(isDocumentPath(where) ? await readDocument(db, where) : null);
  // Only what was found is kept: a student placed in a class, or a class given its district, a moment after a
  // first read is stamped at once, not a minute later (the audit's J3).
  if (value === null) return value;
  while (kept.size >= ANCHOR_CACHE_LIMIT) kept.delete(kept.keys().next().value);
  kept.set(where, { value, expiresAt: Date.now() + ANCHOR_CACHE_MS });
  return value;
}

/** The district of a student, from their roster row's class: { district, anchor } or { district: null, anchor }. */
async function studentAnchorDistrict(db, studentId, tenancy) {
  const student = text(studentId);
  if (!student) return { district: null, anchor: "no student" };
  let row = null;
  const inClass = await keptRead(db, `grades/${student}`, (record) => { row = record; return text(record?.classId) ? { classId: text(record.classId), own: record[DISTRICT_FIELD] } : null; });
  if (!inClass) return { district: row ? await rowInNoClassDistrict(row, tenancy) : null, anchor: `grades/${student}` };
  const { classId, own } = inClass;
  const where = `classes/${classId}`;
  let teachers = [];
  let gone = false;
  const named = await keptRead(db, where, (record) => { gone = !record; teachers = record ? membership.teachersOfClass(record) : []; return text(record?.[DISTRICT_FIELD]) || (namesNone(record?.[DISTRICT_FIELD]) ? null : ""); });
  // ("" is a label that is no text: not a missing one, so no district.)
  const district = named ?? await unlabelledClassDistrict({
    where,
    tenancy,
    gone,
    staffDistricts: async () => (await Promise.all(teachers.map(({ email }) => keptRead(db, `teacherDirectory/${email}`, (record) => text(record?.[DISTRICT_FIELD]) || null)))).filter(Boolean),
  });
  // A class naming none gives no district to a student whose own record names another.
  return { district: district && (named || namesNone(own) || own === district) ? district : null, anchor: where };
}

/**
 * Stamps one newly created ask-teacher question. Answers what it did: "off",
 * "gone", "kept", "stamped", "corrected" or "no-anchor".
 */
async function stampCreatedRecord({ db, collection, id }) {
  const tenancy = await import("../shared/districtTenancy.mjs");
  const switches = tenancy.districtTenancy();
  if (!switches.requestDistrictFromAccount || !switches.stampNewWrites) return { outcome: "off" };
  if (!membership) membership = await import("../shared/rosterMembership.mjs");
  const studentOf = CREATION_STAMPED[collection];
  if (!studentOf) throw new Error(`${collection} is not a collection the browser creates unstamped.`);
  const ref = db.collection(collection).doc(id);
  return db.runTransaction(async (transaction) => {
    const stored = await transaction.get(ref);
    if (!stored.exists) return { outcome: "gone" };
    const data = stored.data() || {};
    const { district, anchor } = await studentAnchorDistrict(db, studentOf(id, data), tenancy);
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
