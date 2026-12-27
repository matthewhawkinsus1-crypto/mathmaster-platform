// AN ASSIGNMENT'S ANCHORS: the one rule the server and the backfill both read (the lead's decision F1,
// 2026-12-14; slice K2, 2026-12-15).
//
//   functions/lib/districtRequest.js   anchorsOf: whose district an assignment's triggers run as, with
//                                      requestDistrictFromAccount on
//   scripts/lib/districtAnchors.mjs    ANCHOR_ROWS.assignments: what the backfill stamps it with
//
// An assignment's district is given by its classes (classes/{id} for each of assignedClassIds) and by every
// teacher it names (assignmentTeachers). For the backfill every one must give a district, and the same one,
// and an assignment in no class has none (listed noClasses). The server's triggers judge them a little
// differently since the lead's ruling of 2026-12-21 (functions/lib/districtRequest.js
// assignmentAnchorsDistrict): a class that no longer exists is left out, a named teacher who gives no district
// is no evidence against the classes', and
// in no class, while knownDistrictsFromRecords is off and one district is listed, it is that district.
//
// assignedClassIds is a field a teacher's browser can write. The rules must keep a teacher to their own
// district's classes (the F1 position): a pointer alone must not be able to move an assignment, and where a
// teacher is named, that teacher must agree.
//
// READS NOTHING: both callers read the anchors themselves.

/** What a named teacher is: an email names a staff record, a uid an Auth account (whose email names one). */
export const ASSIGNMENT_PERSON_KIND = Object.freeze({ STAFF: 'staff', ACCOUNT: 'account' });
const { STAFF, ACCOUNT } = ASSIGNMENT_PERSON_KIND;

const text = (value) => (typeof value === 'string' && value.trim() !== '' ? value.trim() : null);

/** Who an `actor` is: the server writes an email, or a uid when the caller had none. */
const personKind = (value) => (String(value).includes('@') ? STAFF : ACCOUNT);

/** The class ids an assignment is assigned to, as written (trimmed, empty ones left out). None: []. */
export const assignmentClassIds = (data) => (Array.isArray(data?.assignedClassIds) ? data.assignedClassIds.map(text).filter(Boolean) : []);

/**
 * The teachers an assignment names (the lead's decision F1, 2026-12-14): its assignedClassIds is a field a
 * teacher's browser can write, so a pointer alone must not decide its district when a teacher is named too.
 * What the code stores: ownerEmail / teacherEmail (a published assignment carries neither: the browser's
 * publish payload names no owner), archivedBy / unpublishedBy and lifecycleHistory[].by (written only by the
 * server, functions/authoringFunctions.js, an email or a uid), and recoveryContent.history[].by (a uid: written
 * at creation and then only by the server, firestore.rules serverOwnedAssignmentFields). Each one named is an
 * anchor: it must give the classes' district. Each is answered once: { field, kind, value }.
 */
export const assignmentTeachers = (data) => {
  const people = [];
  const seen = new Set();
  const add = (label, value, kind = personKind(value)) => {
    const named = text(value);
    if (!named) return;
    const key = `${kind}:${kind === STAFF ? named.toLowerCase() : named}`;
    if (seen.has(key)) return;
    seen.add(key);
    people.push({ field: label, kind, value: named });
  };
  add('ownerEmail', data?.ownerEmail, STAFF);
  add('teacherEmail', data?.teacherEmail, STAFF);
  add('archivedBy', data?.archivedBy);
  add('unpublishedBy', data?.unpublishedBy);
  (Array.isArray(data?.lifecycleHistory) ? data.lifecycleHistory : []).forEach((entry, index) => add(`lifecycleHistory[${index}].by`, entry?.by));
  (Array.isArray(data?.recoveryContent?.history) ? data.recoveryContent.history : []).forEach((entry, index) => add(`recoveryContent.history[${index}].by`, entry?.by));
  return people;
};
