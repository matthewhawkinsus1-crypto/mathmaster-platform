"use strict";

/**
 * The Test Cycle records the TEAMS sync reads to excuse a waived Review
 * (functions/shared/teamsSyncServer.mjs applyTeamsReviewWaivers says why).
 *
 * Read by document id (`testCycleRecords/{assignmentId}__{studentId}`), only
 * for the students on a Unit Test's Review target, so no query and no index.
 * Only the waiver leaves the record: no score, answer or session state.
 * A record that does not exist is no waiver. If the read fails, the caller
 * fails and nothing is published (the class keeps the targets it had).
 */
const TEST_CYCLE_RECORDS = "testCycleRecords";
const WAIVER_FIELDS = Object.freeze(["teacherControls.reviewWaived"]);
const READ_CHUNK = 300;

async function readTeamsReviewWaivers(db, recordIds = []) {
  const ids = [...new Set((recordIds || []).filter(Boolean))];
  const records = [];
  for (let index = 0; index < ids.length; index += READ_CHUNK) {
    const refs = ids.slice(index, index + READ_CHUNK).map((id) => db.collection(TEST_CYCLE_RECORDS).doc(id));
    // eslint-disable-next-line no-await-in-loop
    const snapshots = await db.getAll(...refs, { fieldMask: [...WAIVER_FIELDS] });
    snapshots.forEach((snapshot) => {
      if (!snapshot.exists) return;
      const data = snapshot.data() || {};
      records.push({ recordId: snapshot.id, teacherControls: { reviewWaived: data.teacherControls?.reviewWaived === true } });
    });
  }
  return records;
}

module.exports = { TEST_CYCLE_RECORDS, WAIVER_FIELDS, readTeamsReviewWaivers };
