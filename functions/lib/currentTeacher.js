/*
 * WHO TEACHES EACH OF THESE STUDENTS NOW.
 *
 * For a record written about a student some time after it was asked for (a
 * queued message to a family), and for a server answer that names students a
 * teacher may no longer teach: the student may have changed class since. The
 * answer is shared/authorizationContext.mjs currentTeacherList, from the
 * student's roster row and the class it names.
 *
 * READS: one roster row a student, and one class for each class they are in.
 * In a transaction, which must read before it writes, call it first.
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

async function teacherLists(db, studentIds, readAll) {
  const { currentTeacherList, CURRENT_TEACHER_FIELDS } = await access();
  const ids = [...new Set((studentIds || []).map(validId).filter(Boolean))];
  const rows = await readAll(ids.map((id) => db.collection("grades").doc(id)), CURRENT_TEACHER_FIELDS.student);
  const students = rows.map((row) => (row.exists ? row.data() || {} : null));
  const classIds = [...new Set(students.map((student) => validId(student?.classId)).filter(Boolean))];
  const classes = await readAll(classIds.map((id) => db.collection("classes").doc(id)), CURRENT_TEACHER_FIELDS.classRecord);
  const classById = new Map(classes.map((entry, index) => [
    classIds[index], entry.exists ? { ...entry.data(), classId: classIds[index] } : null,
  ]));
  return new Map(ids.map((id, index) => [
    id, currentTeacherList({ student: students[index], classRecord: classById.get(validId(students[index]?.classId)) || null }),
  ]));
}

/** Map of student id to the list a new record about them carries: one address, or none. */
const currentTeacherListsInTransaction = (db, transaction, studentIds) => teacherLists(
  db, studentIds, (refs) => Promise.all(refs.map((ref) => transaction.get(ref))),
);

/** The same outside a transaction. Reads only the fields it needs and locks nothing. */
const currentTeacherLists = (db, studentIds) => teacherLists(db, studentIds, async (refs, fieldMask) => {
  const snapshots = [];
  for (let index = 0; index < refs.length; index += 300) {
    // eslint-disable-next-line no-await-in-loop
    snapshots.push(...await db.getAll(...refs.slice(index, index + 300), { fieldMask }));
  }
  return snapshots;
});

/** Which of these students this teacher teaches now: a Set of their ids. */
async function studentsTaughtNow(db, teacherEmail, studentIds) {
  const teacher = String(teacherEmail || "").trim().toLowerCase();
  if (!teacher) return new Set();
  const lists = await currentTeacherLists(db, studentIds);
  return new Set([...lists].filter(([, list]) => list.includes(teacher)).map(([id]) => id));
}

module.exports = { currentTeacherLists, currentTeacherListsInTransaction, studentsTaughtNow };
