// Who may read a record about a student, answerable from the record itself.
//
// THE CONSTRAINT. Firestore Security Rules can join, but barely: a rule that
// calls get() to look up a student's class is capped at ten document accesses
// per request, so any roster or evidence query bigger than ten documents stops
// working. Authorization therefore has to be readable from the document being
// queried. That is not a shortcut around the rules — it is the only shape that
// scales, and it is why these fields exist.
//
// THE POLICY, which is two different questions wearing one name.
//
//   WHAT HAPPENED is history, and history does not change when a timetable
//   does. An evidence event records the class and the teacher it occurred
//   under, in `originClassId` and `originTeacherEmail`, and those fields are
//   written once and never rewritten. A student who moves in March did not
//   retroactively do their February work in a different class.
//
//   WHO MAY READ IT is the student's current teacher, and nobody else but an
//   administrator. The owner's rule (23 December 2026): "No former teacher
//   access to student records." `authorizedTeacherEmails` holds that one
//   address, or none for a student with no teacher. The origin fields say
//   where a record came from; they give nobody access.
//
// So a reassignment rewrites the access list and never the record. Both halves
// of "preserve an honest historical record" and "the new teacher can actually
// teach" are satisfied, without either one lying about the other.
//
// The cost is that moving a student rewrites the access list on their existing
// records. That is bounded — one student's history, batched — and it happens
// on a rare administrative action, which is the right place to pay for a read
// path that has to be fast and correct every day.

import { classIdsOfStudent, teachersOfClass } from './rosterMembership.mjs';

/** Fields every teacher-readable child record carries. (Marked pure: the browser build then drops it, and no screen loads a file for it.) */
export const AUTHORIZATION_FIELDS = /* @__PURE__ */ Object.freeze([
  'studentId',
  'classId',
  'authorizedTeacherEmails',
  'originClassId',
  'originTeacherEmail',
]);

/** What of a student's row and of a class `currentTeacherList` reads, for a query that asks for no more. */
export const CURRENT_TEACHER_FIELDS = /* @__PURE__ */ Object.freeze({ student: ['classId', 'assignedTeacherEmail'], classRecord: ['teacherOfRecord'] });

const email = (value) => {
  const text = String(value ?? '').trim().toLowerCase();
  return text || null;
};

const uniqueEmails = (values) => [...new Set(values.map(email).filter(Boolean))].sort();

/**
 * THE ONE ANSWER TO "WHO TEACHES THIS STUDENT NOW".
 *
 * The teacher of record of the class the student is in. `classRecord` is
 * believed only when it IS that class: a record about an old class (a wallet, a
 * reward request) must not name the old class's teacher. Otherwise the roster
 * row's own copy of its class's teacher answers. Empty when there is nobody.
 * A row that names no class is in none: no class's teacher answers for it.
 * This list is what a record's `authorizedTeacherEmails` holds.
 *
 * `student` may be left out only where `classRecord` is known to be the
 * student's class (a class move, a roster check just made).
 *
 * AN ARCHIVED CLASS STILL ANSWERS WITH ITS TEACHER, as it always has. When that
 * ends is the owner's to decide; this is the place it would change.
 */
export const currentTeacherList = ({ student = null, classRecord = null } = {}) => {
  const classIds = classIdsOfStudent(student);
  const recordClassId = String(classRecord?.classId ?? '').trim();
  const isTheirClass = !student || (classIds.length > 0 && (!recordClassId || classIds.includes(recordClassId)));
  const ofClass = isTheirClass ? teachersOfClass(classRecord).map((teacher) => teacher.email) : [];
  return uniqueEmails(ofClass.length ? ofClass : [student?.assignedTeacherEmail]);
};

/** That teacher's address, or null when there is nobody. */
export const currentTeacherEmail = (context = {}) => currentTeacherList(context)[0] || null;

/**
 * The authorization context for a NEW record.
 *
 * `classRecord` is the student's class at the moment the record is created, so
 * origin and current are the same thing here — they only diverge later, when
 * the student moves.
 */
export const buildAuthorizationContext = ({ studentId, classRecord = null, student = null }) => {
  const classId = classRecord?.classId ?? student?.classId ?? null;
  const teacher = currentTeacherEmail({ student, classRecord });
  return {
    studentId: String(studentId || ''),
    classId,
    // Frozen at creation. Nothing below ever rewrites these two.
    originClassId: classId,
    originTeacherEmail: teacher,
    authorizedTeacherEmails: uniqueEmails([teacher]),
  };
};

/**
 * The authorization context after a student changes class.
 *
 * Returns only the fields that change, so a caller can merge it without
 * touching the record's history — and returns null when nothing would change,
 * so a no-op reassignment writes nothing.
 */
export const reauthorizeContext = (existing = {}, { classRecord = null } = {}) => {
  const nextClassId = classRecord?.classId ?? null;
  // Replaced, never added to: the teacher the student left is not kept.
  const authorizedTeacherEmails = currentTeacherList({ classRecord });

  const unchanged = (existing.classId ?? null) === nextClassId
    && isList(existing.authorizedTeacherEmails, authorizedTeacherEmails);
  if (unchanged) return null;

  return { classId: nextClassId, authorizedTeacherEmails };
};

/** `stored` is exactly this list. The database rules compare letter for letter, so an address in capitals or named twice is put right. */
const isList = (stored, list) => Array.isArray(stored) && stored.length === list.length && list.every((value) => stored.includes(value));

/**
 * Whether this record is missing the fields the security rule reads.
 *
 * An EMPTY list is not missing: it is a student with no teacher now.
 *
 * Used by the backfill to find records written before this existed, and by a
 * test that refuses to let a new write path forget them.
 */
export const needsAuthorizationBackfill = (record = {}) => (
  !Array.isArray(record.authorizedTeacherEmails)
  || record.originTeacherEmail === undefined
);

/**
 * Can this teacher read the record, from the record alone?
 *
 * The exact predicate firestore.rules implements. Kept here so it can be tested
 * as a function and asserted to agree with the rule in the emulator.
 */
export const teacherMayRead = (record = {}, teacherEmail) => {
  const caller = email(teacherEmail);
  if (!caller) return false;
  return (Array.isArray(record.authorizedTeacherEmails) ? record.authorizedTeacherEmails : [])
    .map(email)
    .includes(caller);
};

/**
 * Plan the backfill for one student's child records.
 *
 * Pure, so the counts can be asserted before anything is written, and so the
 * "run it twice" property is a test rather than a hope.
 */
export const planAuthorizationBackfill = ({ records = [], studentId, classRecord = null, student = null }) => {
  const fresh = buildAuthorizationContext({ studentId, classRecord, student });
  const updates = [];
  const skipped = [];

  records.forEach((record) => {
    if (!needsAuthorizationBackfill(record)) { skipped.push(record.id); return; }
    updates.push({
      id: record.id,
      fields: {
        studentId: fresh.studentId,
        classId: fresh.classId,
        // A record written before origin existed has no honest origin to
        // recover, so the student's class at backfill time is the best
        // available answer — and it is recorded as such rather than guessed at
        // per-record from data that is not there.
        originClassId: record.originClassId ?? fresh.originClassId,
        originTeacherEmail: record.originTeacherEmail ?? fresh.originTeacherEmail,
        authorizedTeacherEmails: fresh.authorizedTeacherEmails,
        authorizationBackfilledAt: true,
      },
    });
  });

  return { updates, skipped, report: { scanned: records.length, toUpdate: updates.length, alreadyAuthorized: skipped.length } };
};
