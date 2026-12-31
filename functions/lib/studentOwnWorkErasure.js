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
 *   (whose a row or a number is, when two students hold one number: studentWho.js)
 *
 * Not here: the outside-ids lookup (`outsideIds`). By the lead's decision (O8 of
 * docs/plans/2026-12-10-outside-ids-lookup-design.md) no live function is changed
 * for it until something writes an entry; its lifecycle test is red that day until
 * this deletion handles it, and only the store may name the collection (O4).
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

const { readOnce } = require("./dryRunWrites");
const { severalAtOnce } = require("./severalAtOnce");
const { isTheirNumber, namesStudent, whoIs } = require("./studentWho");

const PAGE = 300;
/** Documents looked at, and rewritten, at a time: each in its own transaction, so their order does not matter. */
const AT_ONCE = 25;

const CHECKPOINT_COLLECTIONS = Object.freeze(["classroomGradeCheckpointState", "classroomSectionGradeCheckpointState"]);
const CHECKPOINT_FIELDS = Object.freeze(["pendingStudentDueAt", "pendingStudentFinalAt"]);
const WEEKLY_PATH_SYNCS = "weeklyPathClassroomSyncs";
const TEST_CYCLE_OPERATIONS = "testCycleOperations";
const TEST_CYCLE_ANSWER_RELEASES = "testCycleAnswerReleases";
const TEST_CYCLE_RECORDS = "testCycleRecords";
const TEAMS_SYNC_TARGETS = "teamsSyncTargets";
const TEAMS_SYNC_LEDGER = "teamsSyncLedger";
const TARGET_LISTS = Object.freeze(["rows", "withheld", "excused", "unresolved"]);

const count = (deleted, label, by = 1) => {
  if (by > 0) deleted[label] = (deleted[label] || 0) + by;
};

/** Every document of a collection, in pages; a page's documents several at a time. */
async function eachDocument(db, collectionName, visit) {
  let last = null;
  for (;;) {
    let query = db.collection(collectionName).orderBy("__name__").limit(PAGE);
    if (last) query = query.startAfter(last);
    // eslint-disable-next-line no-await-in-loop, no-loop-func
    const page = await readOnce(`${collectionName} after ${last?.id ?? ""}`, () => query.get());
    // eslint-disable-next-line no-await-in-loop
    await severalAtOnce(page.docs, AT_ONCE, visit);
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

/** One transaction that takes several students out of one document, each from what the last left. Gives those it named. */
async function rewriteForEach(db, ref, students, change) {
  return db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(ref);
    if (!snapshot.exists) return [];
    let data = snapshot.data() || {};
    const patch = {};
    const changed = [];
    for (const student of students) {
      const part = change(data, student);
      if (!part) continue;
      Object.assign(patch, part);
      data = { ...data, ...part };
      changed.push(student);
    }
    if (changed.length) transaction.update(ref, patch);
    return changed;
  });
}

/**
 * Erase what the student left in records that are not theirs alone. `studentId` is
 * the MathMaster id; `districtNumber` the roster's sisStudentId (may be empty).
 * Adds counts to `deleted`, under names that say what was taken out.
 */
async function eraseStudentOwnWork({ db, studentId, districtNumber = "", who = null, FieldPath, FieldValue, deleted = {} }) {
  await eraseStudentsOwnWork({ db, students: [{ studentId, districtNumber, who, deleted }], FieldPath, FieldValue });
  return deleted;
}

/**
 * The same for several students at once (the batch deletion): each student's own
 * records are found by their own queries; the two TEAMS sync collections, which can
 * only be read whole, are read ONCE, and each document is rewritten once without
 * every listed student. Each student's counts go to their own `deleted`, exactly as
 * a deletion of that student alone would count them. `who` (studentWho.js) says which numbers are theirs alone;
 * without it, all of theirs are.
 */
async function eraseStudentsOwnWork({ db, students, FieldPath, FieldValue }) {
  const listed = students.map((student) => {
    const id = String(student.studentId);
    return { id, who: student.who || whoIs(student), deleted: student.deleted || (student.deleted = {}) };
  });

  for (const { id, deleted } of listed) {
    // Pending Classroom checkpoints and the weekly Path sync: map entries keyed by the student.
    for (const collectionName of CHECKPOINT_COLLECTIONS) {
      for (const field of CHECKPOINT_FIELDS) {
        // eslint-disable-next-line no-await-in-loop
        await removeMapEntry(db, { collectionName, field, key: id, FieldPath, FieldValue, deleted, label: `${collectionName}Entries` });
      }
    }
    // eslint-disable-next-line no-await-in-loop
    await removeMapEntry(db, { collectionName: WEEKLY_PATH_SYNCS, field: "publishedByStudentId", key: id, FieldPath, FieldValue, deleted, label: `${WEEKLY_PATH_SYNCS}Entries` });

    // Test Cycle bulk operations: the student's place in the target list and their result.
    // eslint-disable-next-line no-await-in-loop
    const operations = await db.collection(TEST_CYCLE_OPERATIONS).where("targetStudentIds", "array-contains", id).get();
    for (const document of operations.docs) {
      // eslint-disable-next-line no-await-in-loop
      await document.ref.update("targetStudentIds", FieldValue.arrayRemove(id), new FieldPath("results", id), FieldValue.delete());
    }
    count(deleted, `${TEST_CYCLE_OPERATIONS}Entries`, operations.size);

    // Test Cycle answer releases: the student's covered keys, on the assignments of their test records
    // (read here, before the records themselves are deleted).
    // eslint-disable-next-line no-await-in-loop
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
  }

  // TEAMS sync targets: each listed student's rows (by id or district number) in each target's lists. Read once.
  const inTarget = (target, student) => TARGET_LISTS.some((list) => Array.isArray(target?.[list]) && target[list].some((entry) => namesStudent(entry, student.who)));
  await eachDocument(db, TEAMS_SYNC_TARGETS, async (document) => {
    const named = listed.filter((student) => inTarget(document.data()?.target, student));
    if (!named.length) return;
    const changed = await rewrite(db, document.ref, (data) => {
      const patch = {};
      TARGET_LISTS.forEach((list) => {
        const entries = data?.target?.[list];
        if (!Array.isArray(entries)) return;
        const kept = entries.filter((entry) => !named.some((student) => namesStudent(entry, student.who)));
        if (kept.length !== entries.length) patch[`target.${list}`] = kept;
      });
      return Object.keys(patch).length ? patch : null;
    });
    if (changed) named.forEach((student) => count(student.deleted, `${TEAMS_SYNC_TARGETS}Entries`));
  });

  // TEAMS sync ledger: the cells keyed by each listed student's id or district number. Read once.
  await eachDocument(db, TEAMS_SYNC_LEDGER, async (document) => {
    const cells = document.data()?.entry?.cells;
    if (!cells || typeof cells !== "object") return;
    const named = listed.filter((student) => Object.keys(cells).some((key) => isTheirNumber(key, student.who)));
    if (!named.length) return;
    const keys = Object.keys(cells).filter((key) => named.some((student) => isTheirNumber(key, student.who)));
    const fields = keys.flatMap((key) => [new FieldPath("entry", "cells", key), FieldValue.delete()]);
    await document.ref.update(...fields);
    named.forEach((student) => count(student.deleted, `${TEAMS_SYNC_LEDGER}Entries`));
  });
}

module.exports = { eraseStudentOwnWork, eraseStudentsOwnWork, eachDocument, rewrite, rewriteForEach, AT_ONCE };
