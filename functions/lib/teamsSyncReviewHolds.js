"use strict";

/**
 * One class's integrity-review events, read for the TEAMS sync's review hold
 * (functions/shared/integrityReviewHolds.mjs says what they mean).
 *
 * One query per kind, each on equality filters alone (`classId`, `kind`), so
 * the collection's ordinary single-field indexes serve them: no index is
 * added. A class's attendance and other support events are not read. Only
 * the fields the pairing needs are selected: no note, summary, evidence,
 * actor or student name leaves the collection.
 */
const REVIEW_EVENT_FIELDS = Object.freeze([
  "kind", "stage", "studentId", "assignmentId", "sessionKey", "createdAt", "createdAtServer",
  "resolvesEventId", "sourceEventId", "parentEventId", "evidence.resolvesEventId", "evidence.sourceEventId",
]);

async function readClassIntegrityReviewEvents(db, classId, kinds) {
  const snapshots = await Promise.all(kinds.map((kind) => db.collection("studentSupportEvents")
    .where("classId", "==", classId)
    .where("kind", "==", kind)
    .select(...REVIEW_EVENT_FIELDS)
    .get()));
  return snapshots.flatMap((snapshot) => snapshot.docs.map((entry) => ({ ...entry.data(), id: entry.id })));
}

module.exports = { REVIEW_EVENT_FIELDS, readClassIntegrityReviewEvents };
