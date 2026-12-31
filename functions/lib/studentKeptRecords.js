"use strict";

/*
 * RECORDS ABOUT A STUDENT THAT A DISTRICT MAY BE REQUIRED TO KEEP (the owner's
 * deletion rule, 2026-12-12, group 3 of docs/plans/2026-12-11-student-deletion-trace.md).
 *
 * A permanent deletion KEEPS these by default: contact with the family, messages
 * to the family, conduct records, account merges and the administrators' audit
 * entries are records a district may have to hold. They are deleted
 *   - when the district asks, for one student: permanentlyDeleteStudent with
 *     `deleteKeptRecords: true` and its own typed confirmation; or
 *   - when the district's contract ends: the district purge takes every district
 *     collection, these included (scripts/purge-district-data.mjs).
 * A deletion that keeps them says so, with a count per collection, in its result
 * and its audit entry, so its receipt never reads as "everything".
 *
 * The audit entries are not deleted when asked: each event stays, so the log of
 * what administrators did is whole, but the student is taken out of it (its
 * target becomes the deletion receipt, and its details, which may hold names
 * and district numbers, are replaced by the receipt).
 */

const KEPT = Object.freeze({
  parentContactLogs: "parentContactLogs",
  familyMessages: "familyMessages",
  disciplineIncidents: "disciplineIncidents",
  studentAccountMerges: "studentAccountMerges",
  adminAuditLog: "adminAuditLog",
});

/** The confirmation a district's request to delete the kept records too is typed with. */
const keptRecordsConfirmation = (studentId) => `DELETE THE KEPT RECORDS OF ${String(studentId || "").trim()}`;

/** Each kept record of the student, as query snapshots by collection (audit entries by every way they name the student). */
async function findKeptRecords(db, studentId) {
  const id = String(studentId);
  const byStudentId = (name) => db.collection(name).where("studentId", "==", id).get();
  const [contacts, messages, incidents, mergesKept, mergesRetired, auditByTarget, auditByAssignment, auditByMerge] = await Promise.all([
    byStudentId(KEPT.parentContactLogs),
    byStudentId(KEPT.familyMessages),
    byStudentId(KEPT.disciplineIncidents),
    db.collection(KEPT.studentAccountMerges).where("keepStudentId", "==", id).get(),
    db.collection(KEPT.studentAccountMerges).where("retireStudentId", "==", id).get(),
    db.collection(KEPT.adminAuditLog).where("target", "==", id).get(),
    // Entries whose target is `<studentId>__<assignmentId>` (grade overrides).
    db.collection(KEPT.adminAuditLog).where("target", ">=", `${id}__`).where("target", "<", `${id}__`).get(),
    db.collection(KEPT.adminAuditLog).where("details.retireStudentId", "==", id).get(),
  ]);
  const unique = (...snapshots) => [...new Map(snapshots.flatMap((snapshot) => snapshot.docs).map((document) => [document.ref.path, document])).values()];
  return {
    [KEPT.parentContactLogs]: contacts.docs,
    [KEPT.familyMessages]: messages.docs,
    [KEPT.disciplineIncidents]: incidents.docs,
    [KEPT.studentAccountMerges]: unique(mergesKept, mergesRetired),
    [KEPT.adminAuditLog]: unique(auditByTarget, auditByAssignment, auditByMerge),
  };
}

/** { collection: count } of what a deletion keeps. */
async function countKeptRecords(db, studentId) {
  const found = await findKeptRecords(db, studentId);
  return Object.fromEntries(Object.entries(found).filter(([, documents]) => documents.length).map(([name, documents]) => [name, documents.length]));
}

/**
 * The district asked: delete the kept records too (each with what lies under it),
 * and take the student out of the audit entries. Adds counts to `deleted`.
 */
async function deleteKeptRecords({ db, studentId, receipt, deleted = {} }) {
  const found = await findKeptRecords(db, studentId);
  for (const name of [KEPT.parentContactLogs, KEPT.familyMessages, KEPT.disciplineIncidents, KEPT.studentAccountMerges]) {
    for (const document of found[name]) {
      // eslint-disable-next-line no-await-in-loop
      await db.recursiveDelete(document.ref);
    }
    if (found[name].length) deleted[`kept.${name}`] = found[name].length;
  }
  for (const document of found[KEPT.adminAuditLog]) {
    // eslint-disable-next-line no-await-in-loop
    await document.ref.update({ target: `deleted-student:${receipt}`, details: { redactedForDeletion: receipt } });
  }
  if (found[KEPT.adminAuditLog].length) deleted[`kept.${KEPT.adminAuditLog}.redacted`] = found[KEPT.adminAuditLog].length;
  return deleted;
}

module.exports = { KEPT_RECORD_COLLECTIONS: Object.values(KEPT), keptRecordsConfirmation, countKeptRecords, deleteKeptRecords };
