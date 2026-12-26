/*
 * WHICH STUDENTS OF A TEST THIS TEACHER MAY SEE AND ACT ON.
 *
 * Managing a Test (assertTeacherMayManageAssignment) is about its classes. A
 * student may have changed class since they began it, and then their work on it
 * is their teacher's now, not the Test's: the owner's rule of 23 December,
 * "No former teacher access to student records."
 *
 * So, for a teacher who manages the Test, a student is theirs when they teach
 * the student now; or when the administrator added that student to this Test
 * from another teacher's class. That is the administrator's decision, not a
 * class the student has left. (A teacher can only add a student they teach, so
 * one they added themselves needs no exception.)
 *
 * Another teacher's THEN, and never this teacher's SINCE: the record says who
 * taught the student when they were added (`audience.classTeacher`,
 * updateTestCycleAudience) and who has since (`audience.taughtSince`, written
 * as the student's records move, reauthorizeStudentRecords). A teacher who had
 * the student for a while is a former teacher once they leave, and does not keep
 * this Test (the owner, 24 December 2026). A record that does not say who taught
 * the student when they were added makes no exception.
 */
const authLib = require("./auth");
const { studentsTaughtNow } = require("./currentTeacher");

const RECORDS = "testCycleRecords";
const text = (value) => String(value || "").trim();
const lower = (value) => text(value).toLowerCase();

/** A Set of those of `studentIds` who are this teacher's on this Test. The administrator's are all of them. */
async function testStudentsFor(db, { teacherEmail, assignmentId, studentIds }) {
  const ids = [...new Set((studentIds || []).map(text).filter((id) => id && !id.includes("/")))];
  if (authLib.isRootAdminEmail(lower(teacherEmail))) return new Set(ids);
  const theirs = await studentsTaughtNow(db, teacherEmail, ids);
  const others = ids.filter((id) => !theirs.has(id));
  const teacher = lower(teacherEmail);
  for (let index = 0; index < others.length; index += 300) {
    // eslint-disable-next-line no-await-in-loop
    const records = await db.getAll(
      ...others.slice(index, index + 300).map((id) => db.collection(RECORDS).doc(`${assignmentId}__${id}`)),
      { fieldMask: ["audience"] },
    );
    records.forEach((record, at) => {
      const { individual, addedBy, classTeacher, taughtSince } = record.data()?.audience || {};
      if (individual === true && authLib.isRootAdminEmail(lower(addedBy)) && classTeacher
        && ![classTeacher, ...(taughtSince || [])].map(lower).includes(teacher)) theirs.add(others[index + at]);
    });
  }
  return theirs;
}

module.exports = { testStudentsFor };
