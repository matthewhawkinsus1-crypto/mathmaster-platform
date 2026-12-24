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
 * from a class the teacher does not teach. That is the administrator's present
 * decision, not a class the student has left. (A teacher can only add a
 * student they teach, so one they added themselves needs no exception.)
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
  const added = [];
  for (let index = 0; index < others.length; index += 300) {
    // eslint-disable-next-line no-await-in-loop
    const records = await db.getAll(
      ...others.slice(index, index + 300).map((id) => db.collection(RECORDS).doc(`${assignmentId}__${id}`)),
      { fieldMask: ["audience", "openedInClassId", "classId"] },
    );
    records.forEach((record, at) => {
      const data = record.data() || {};
      if (data.audience?.individual === true && authLib.isRootAdminEmail(lower(data.audience.addedBy))) {
        added.push({ id: others[index + at], classId: text(data.openedInClassId) || text(data.classId) });
      }
    });
  }
  const classIds = [...new Set(added.map((entry) => entry.classId).filter((id) => id && !id.includes("/")))];
  const classes = classIds.length
    ? await db.getAll(...classIds.map((id) => db.collection("classes").doc(id)), { fieldMask: ["teacherOfRecord"] })
    : [];
  const teacherOf = new Map(classes.map((entry, index) => [classIds[index], lower(entry.data()?.teacherOfRecord)]));
  added.filter(({ classId }) => teacherOf.get(classId) && teacherOf.get(classId) !== lower(teacherEmail))
    .forEach(({ id }) => theirs.add(id));
  return theirs;
}

module.exports = { testStudentsFor };
