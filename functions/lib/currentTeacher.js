/*
 * WHO TEACHES EACH OF THESE STUDENTS NOW, read inside a transaction.
 *
 * For a record written about a student some time after it was asked for (a
 * queued message to a family): the student may have changed class since. The
 * answer is shared/authorizationContext.mjs currentTeacherList, from the
 * student's roster row and the class it names.
 *
 * READS: one roster row a student, and one class for each class they are in.
 * A transaction must read before it writes, so call this first.
 */
let sharedModule = null;
const access = async () => {
  if (!sharedModule) sharedModule = await import("../shared/authorizationContext.mjs");
  return sharedModule;
};

const validId = (value) => {
  const id = String(value ?? "").trim();
  return id && !id.includes("/") ? id : "";
};

/** Map of student id to the list a new record about them carries: one address, or none. */
async function currentTeacherListsInTransaction(db, transaction, studentIds) {
  const { currentTeacherList } = await access();
  const ids = [...new Set((studentIds || []).map(validId).filter(Boolean))];
  const rows = await Promise.all(ids.map((id) => transaction.get(db.collection("grades").doc(id))));
  const students = rows.map((row) => (row.exists ? row.data() || {} : null));
  const classIds = [...new Set(students.map((student) => validId(student?.classId)).filter(Boolean))];
  const classes = await Promise.all(classIds.map((id) => transaction.get(db.collection("classes").doc(id))));
  const classById = new Map(classes.map((entry, index) => [
    classIds[index], entry.exists ? { ...entry.data(), classId: classIds[index] } : null,
  ]));
  return new Map(ids.map((id, index) => [
    id, currentTeacherList({ student: students[index], classRecord: classById.get(validId(students[index]?.classId)) || null }),
  ]));
}

module.exports = { currentTeacherListsInTransaction };
