"use strict";

/*
 * A DELETED STUDENT'S OWN WORK, AND WHAT IT PRODUCED, GOES WITH THEM (the owner's
 * deletion rule, 2026-12-12, group 1 of docs/plans/2026-12-11-student-deletion-trace.md).
 *
 * permanentlyDeleteStudent already deletes every collection that holds one record
 * per student (STUDENT_QUERY_COLLECTIONS, functions/lib/admin.js). This erases what
 * the student left inside records that are not theirs alone, where nothing else
 * changes: the student's entry is taken out and every other student's entry, and
 * every other field, is left exactly as it was.
 *
 *   classroomGradeCheckpointState, classroomSectionGradeCheckpointState
 *                       pendingStudentDueAt.{id}, pendingStudentFinalAt.{id}
 *   weeklyPathClassroomSyncs   publishedByStudentId.{id}
 *   testCycleOperations        targetStudentIds[] and results.{id}
 *   testCycleAnswerReleases    the `{id}#…` entries of each stage's coveredKeys
 *   teamsSyncTargets           target.rows / withheld / excused / unresolved entries
 *                              that carry the student id or district number
 *   teamsSyncLedger            entry.cells.{id} and entry.cells.{district number}
 *   outsideIds                 the district's ids for the student (deleted)
 *
 * The district number (sisStudentId) is read from the roster row by the caller
 * BEFORE the row is deleted. Each read-modify-write runs in its own transaction,
 * so a concurrent writer's change to another student's entry is never lost.
 *
 * The TEAMS sync documents can only be found by reading them: the student's rows
 * sit inside arrays and are not queryable, and a student who moved classes left
 * rows in the old class's documents. A deletion is a rare, root-only action, so
 * both collections are read in pages, every document checked.
 */

const PAGE = 300;

const CHECKPOINT_COLLECTIONS = Object.freeze(["classroomGradeCheckpointState", "classroomSectionGradeCheckpointState"]);
const CHECKPOINT_FIELDS = Object.freeze(["pendingStudentDueAt", "pendingStudentFinalAt"]);
const WEEKLY_PATH_SYNCS = "weeklyPathClassroomSyncs";
const TEST_CYCLE_OPERATIONS = "testCycleOperations";
const TEST_CYCLE_ANSWER_RELEASES = "testCycleAnswerReleases";
const TEST_CYCLE_RECORDS = "testCycleRecords";
const TEAMS_SYNC_TARGETS = "teamsSyncTargets";
const TEAMS_SYNC_LEDGER = "teamsSyncLedger";
const OUTSIDE_IDS = "outsideIds";
const TARGET_LISTS = Object.freeze(["rows", "withheld", "excused", "unresolved"]);

const count = (deleted, label, by = 1) => {
  if (by > 0) deleted[label] = (deleted[label] || 0) + by;
};

/** Every document of a collection, in pages. */
async function eachDocument(db, collectionName, visit) {
  let last = null;
  for (;;) {
    let query = db.collection(collectionName).orderBy("__name__").limit(PAGE);
    if (last) query = query.startAfter(last);
    // eslint-disable-next-line no-await-in-loop
    const page = await query.get();
    for (const document of page.docs) {
      // eslint-disable-next-line no-await-in-loop
      await visit(document);
    }
    if (page.size < PAGE) return;
    last = page.docs[page.docs.length - 1];
  }
}

/** Removes one map key from every document that has it (found by ordering on the key: only documents that hold it are returned). */
async function removeMapEntry(db, { collectionName, field, key, FieldPath, FieldValue, deleted, label }) {
  const path = new FieldPath(field, key);
  const found = await db.collection(collectionName).orderBy(path).get();
  for (const document of found.docs) {
    // eslint-disable-next-line no-await-in-loop
    await document.ref.update(path, FieldValue.delete());
  }
  count(deleted, label, found.size);
}

/** A transaction that rewrites one document only when `change` returns a patch. */
async function rewrite(db, ref, change) {
  return db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);
    if (!snapshot.exists) return false;
    const patch = change(snapshot.data() || {});
    if (!patch) return false;
    transaction.update(ref, patch);
    return true;
  });
}

const namesStudent = (entry, ids) => entry && typeof entry === "object"
  && [entry.studentId, entry.sisStudentId, entry.sis].some((value) => value !== undefined && value !== null && ids.has(String(value)));

/**
 * Erase what the student left in records that are not theirs alone. `studentId` is
 * the MathMaster id; `districtNumber` the roster's sisStudentId (may be empty).
 * Adds counts to `deleted`, under names that say what was taken out.
 */
async function eraseStudentOwnWork({ db, studentId, districtNumber = "", FieldPath, FieldValue, deleted = {} }) {
  const id = String(studentId);
  const sis = String(districtNumber || "").trim();
  const ids = new Set([id, ...(sis ? [sis] : [])]);

  // Pending Classroom checkpoints and the weekly Path sync: map entries keyed by the student.
  for (const collectionName of CHECKPOINT_COLLECTIONS) {
    for (const field of CHECKPOINT_FIELDS) {
      // eslint-disable-next-line no-await-in-loop
      await removeMapEntry(db, { collectionName, field, key: id, FieldPath, FieldValue, deleted, label: `${collectionName}Entries` });
    }
  }
  await removeMapEntry(db, { collectionName: WEEKLY_PATH_SYNCS, field: "publishedByStudentId", key: id, FieldPath, FieldValue, deleted, label: `${WEEKLY_PATH_SYNCS}Entries` });

  // Test Cycle bulk operations: the student's place in the target list and their result.
  const operations = await db.collection(TEST_CYCLE_OPERATIONS).where("targetStudentIds", "array-contains", id).get();
  for (const document of operations.docs) {
    // eslint-disable-next-line no-await-in-loop
    await document.ref.update("targetStudentIds", FieldValue.arrayRemove(id), new FieldPath("results", id), FieldValue.delete());
  }
  count(deleted, `${TEST_CYCLE_OPERATIONS}Entries`, operations.size);

  // Test Cycle answer releases: the student's covered keys, on the assignments of their test records
  // (read here, before the records themselves are deleted).
  const records = await db.collection(TEST_CYCLE_RECORDS).where("studentId", "==", id).get();
  const assignmentIds = [...new Set(records.docs.map((document) => String(document.data()?.assignmentId || "")).filter(Boolean))];
  let releaseEntries = 0;
  for (const assignmentId of assignmentIds) {
    // eslint-disable-next-line no-await-in-loop
    const changed = await rewrite(db, db.collection(TEST_CYCLE_ANSWER_RELEASES).doc(assignmentId), (data) => {
      const patch = {};
      Object.entries(data).forEach(([stage, value]) => {
        if (!value || typeof value !== "object" || !Array.isArray(value.coveredKeys)) return;
        const kept = value.coveredKeys.filter((key) => !String(key).startsWith(`${id}#`));
        if (kept.length !== value.coveredKeys.length) patch[`${stage}.coveredKeys`] = kept;
      });
      return Object.keys(patch).length ? patch : null;
    });
    if (changed) releaseEntries += 1;
  }
  count(deleted, `${TEST_CYCLE_ANSWER_RELEASES}Entries`, releaseEntries);

  // TEAMS sync targets: the student's rows (by id or district number) in each target's lists.
  let targetEntries = 0;
  await eachDocument(db, TEAMS_SYNC_TARGETS, async (document) => {
    const target = document.data()?.target;
    if (!target || !TARGET_LISTS.some((list) => Array.isArray(target[list]) && target[list].some((entry) => namesStudent(entry, ids)))) return;
    const changed = await rewrite(db, document.ref, (data) => {
      const patch = {};
      TARGET_LISTS.forEach((list) => {
        const entries = data?.target?.[list];
        if (!Array.isArray(entries)) return;
        const kept = entries.filter((entry) => !namesStudent(entry, ids));
        if (kept.length !== entries.length) patch[`target.${list}`] = kept;
      });
      return Object.keys(patch).length ? patch : null;
    });
    if (changed) targetEntries += 1;
  });
  count(deleted, `${TEAMS_SYNC_TARGETS}Entries`, targetEntries);

  // TEAMS sync ledger: the cells keyed by the student's id or district number.
  let ledgerEntries = 0;
  await eachDocument(db, TEAMS_SYNC_LEDGER, async (document) => {
    const cells = document.data()?.entry?.cells;
    if (!cells || typeof cells !== "object") return;
    const keys = Object.keys(cells).filter((key) => ids.has(key));
    if (!keys.length) return;
    const fields = keys.flatMap((key) => [new FieldPath("entry", "cells", key), FieldValue.delete()]);
    await document.ref.update(...fields);
    ledgerEntries += 1;
  });
  count(deleted, `${TEAMS_SYNC_LEDGER}Entries`, ledgerEntries);

  // The district's own ids for the student (the outside-ids lookup; nothing writes it yet).
  const outside = await db.collection(OUTSIDE_IDS).where("record.id", "==", id).get();
  const ownOutside = outside.docs.filter((document) => document.data()?.record?.kind === "student");
  for (const document of ownOutside) {
    // eslint-disable-next-line no-await-in-loop
    await document.ref.delete();
  }
  count(deleted, OUTSIDE_IDS, ownOutside.length);

  return deleted;
}

module.exports = { eraseStudentOwnWork };
