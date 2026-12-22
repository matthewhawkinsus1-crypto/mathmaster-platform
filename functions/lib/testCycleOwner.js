/*
 * WHOSE TEST IS THIS? NOT THE CLASS LIST'S WORD ALONE.
 *
 * A teacher manages a Test when they teach every class it is assigned to, and
 * `assignedClassIds` is a field a teacher's browser may write. Moved to a
 * class of theirs, another teacher's Test handed them its students' names,
 * scores and grades. A Test's records (`testCycleRecords`) are written only by
 * the server, so they say whose it is whatever the class list says now: the
 * student who came first was in the class of the teacher it belongs to.
 *
 * Asked only after the class list has said yes. While every record is of a
 * class the Test is assigned to, that is two counts and no document. Otherwise
 * (a student since moved, one added on their own, or a Test that was moved)
 * the oldest record that names a class decides, by the time Firestore created
 * it, which nobody writes. The caller must teach that class; or have taught it
 * when that record was made (the server's own log of class changes says so),
 * with work from their own class on the Test too: a Test given to two of a
 * teacher's classes stays theirs when one of the classes is handed over.
 *
 * `openedInClassId` is the student's class when the record was first written,
 * and is never filled in later from a class the student has since moved to. A
 * record from before that field, made by the teacher before the student began,
 * names no class; only when no record does is a student's present class asked.
 * A class that no longer exists says nothing, and the next is asked.
 *
 * A Test with no record yet has no student's work to protect: the class list
 * decides, as before.
 */
const RECORDS = "testCycleRecords";
const CLASS_CHANGES = "adminAuditLog";
const MOST_CLASSES_IN_ONE_QUERY = 30;
const text = (value) => String(value || "").trim();
const lower = (value) => text(value).toLowerCase();
const classOf = (record) => text(record.openedInClassId) || text(record.classId);

/** Who taught `classId` at that time, by the server's log of class changes; "" when it does not say. */
async function teacherOfClassAt(db, classId, atMs) {
  const changes = (await db.collection(CLASS_CHANGES).where("target", "==", classId).get()).docs
    .map((doc) => doc.data())
    .filter((change) => ["class_created", "class_updated"].includes(change.action) && change.createdAt?.toMillis?.() <= atMs)
    .sort((a, b) => b.createdAt.toMillis() - a.createdAt.toMillis());
  return lower(changes[0]?.details?.teacherOfRecord);
}

/** May the teacher of all of `classIds` manage this Test, by its students' records? */
async function recordsAgreeWithClassList(db, { assignmentId, classIds, teacherEmail }) {
  const records = db.collection(RECORDS).where("assignmentId", "==", assignmentId);
  if (classIds.length && classIds.length <= MOST_CLASSES_IN_ONE_QUERY) {
    const [all, here] = await Promise.all([records.count().get(), records.where("classId", "in", classIds).count().get()]);
    if (all.data().count === here.data().count) return true;
  }

  const found = (await records.select("classId", "openedInClassId", "studentId").get()).docs
    .sort((a, b) => a.createTime.valueOf().localeCompare(b.createTime.valueOf()))
    .map((doc) => ({ ...doc.data(), atMs: doc.createTime.toMillis() }));
  const own = new Set(classIds);
  const askOldest = async (list, classIdOf) => {
    for (const record of list) {
      // eslint-disable-next-line no-await-in-loop
      const classId = await classIdOf(record);
      if (own.has(classId)) return true;
      // eslint-disable-next-line no-await-in-loop
      const classRecord = classId ? await db.collection("classes").doc(classId).get() : null;
      if (classRecord?.exists) {
        if (lower(classRecord.data().teacherOfRecord) === teacherEmail) return true;
        // eslint-disable-next-line no-await-in-loop
        return found.some((entry) => own.has(classOf(entry))) && await teacherOfClassAt(db, classId, record.atMs) === teacherEmail;
      }
    }
    return null;
  };
  const named = await askOldest(found.filter(classOf), async (record) => classOf(record));
  if (named !== null) return named;
  const byStudent = await askOldest(found.filter((record) => !classOf(record) && text(record.studentId)), async (record) => {
    const [student] = await db.getAll(db.collection("grades").doc(text(record.studentId)), { fieldMask: ["classId"] });
    return text(student.data()?.classId);
  });
  return byStudent !== false;
}

module.exports = { recordsAgreeWithClassList };
