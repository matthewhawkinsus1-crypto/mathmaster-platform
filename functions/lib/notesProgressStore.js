"use strict";

/*
 * WHO FINISHED THE NOTES: THE READS (the counting is shared/classworkNotesProgress.mjs).
 *
 * Reads only. Called by getClassNotesProgress (gradingFunctions.js) after it has checked the switch, that the caller
 * teaches the class (or is the platform's administrator, in that account's own district), and that the class and the assignment are the caller's
 * district's. One query for the class's students and one read for each student's backup; both bounded. Of a backup,
 * only the counts leave this file.
 */
const STUDENT_LIMIT = 200;
const READ_AT_ONCE = 25;

async function classNotesProgress(db, { assignment, classId, inAnotherDistrict, now }) {
  const [progress, membership, { isMergedStudentRecord }, { workspaceDraftDocumentId }, { DISTRICT_FIELD }] = await Promise.all([
    import("../shared/classworkNotesProgress.mjs"),
    import("../shared/rosterMembership.mjs"),
    import("../shared/studentDistrictId.mjs"),
    import("../shared/workspaceDraftSchema.mjs"),
    import("../shared/districtScope.mjs"),
  ]);
  const cards = progress.progressCards(assignment);
  const answer = { assignmentId: assignment.id, classId, generatedAt: now, notes: Boolean(cards), blanks: cards ? progress.blanksOf(cards) : 0, truncated: false, students: [] };
  if (!cards) return answer;

  const roster = await db.collection("grades").where(...membership.studentsOfClassFilter(classId))
    .select("status", "mergedInto", DISTRICT_FIELD).limit(STUDENT_LIMIT + 1).get();
  const studentIds = roster.docs.slice(0, STUDENT_LIMIT)
    .filter((snapshot) => snapshot.data()?.status !== "disabled" && !isMergedStudentRecord(snapshot.data()) && !inAnotherDistrict(snapshot))
    .map((snapshot) => snapshot.id);
  // A backup can be large and only its counts are kept, so a few are held at a time.
  for (let from = 0; from < studentIds.length; from += READ_AT_ONCE) {
    const some = studentIds.slice(from, from + READ_AT_ONCE);
    // eslint-disable-next-line no-await-in-loop
    const backups = await db.getAll(...some.map((studentId) => db.collection("studentWorkspaceDrafts").doc(workspaceDraftDocumentId({ studentId, assignmentId: assignment.id }))));
    some.forEach((studentId, at) => {
      const backup = backups[at].exists && !inAnotherDistrict(backups[at]) ? backups[at].data() : null;
      answer.students.push({ studentId, ...progress.notesProgress(cards, backup) });
    });
  }
  return { ...answer, truncated: roster.docs.length > STUDENT_LIMIT };
}

module.exports = { classNotesProgress };
