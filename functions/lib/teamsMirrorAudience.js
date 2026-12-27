"use strict";

/**
 * THE STORED COPY OF A TEAMS SECTION, WITHOUT STUDENTS WHO NOW HAVE ANOTHER
 * TEACHER HERE.
 *
 * The copy is TEAMS' own roster as last read, so a student who has left can
 * stay in it until the next read. Only a student MathMaster knows, and whom
 * the caller does not teach now, is taken out: a TEAMS student MathMaster has
 * no record of stays, as today. A student number is unique only inside one
 * district, so another district's student with the same number says nothing
 * here (once requestDistrictFromAccount is on).
 */
const { studentsTaughtNow } = require("./currentTeacher");
const { inAnotherDistrictFor } = require("./districtRead");

const text = (value) => String(value ?? "").trim();
const chunksOf = (list, size) => Array.from({ length: Math.ceil(list.length / size) }, (_, index) => list.slice(index * size, (index + 1) * size));

const districtIdsIn = ({ mirror, copy }) => [
  ...(copy?.students || []).map((student) => student.sis),
  ...(mirror?.lessons || []).flatMap((lesson) => [
    ...(lesson.cells || []).map(([sis]) => sis),
    ...(lesson.exceptions || []).map((entry) => entry.sis),
  ]),
  ...(mirror?.unrouted || []).map((entry) => entry.sisStudentId),
];

/** The district ids among these sections of students with another teacher now. */
async function departedDistrictIds(db, { teacherEmail, classId, sections }) {
  const [ids, { studentsOfClassFilter }] = await Promise.all([import("../shared/studentDistrictId.mjs"), import("../shared/rosterMembership.mjs")]);
  const present = [...new Set(sections.flatMap(districtIdsIn).map(text).filter(Boolean))];
  if (!present.length) return new Set();
  const roster = await db.collection("grades").where(...studentsOfClassFilter(classId)).select("sisStudentId").get();
  const inClass = new Set(roster.docs.map((entry) => ids.canonicalDistrictStudentId(ids.effectiveDistrictStudentId({ id: entry.id, ...entry.data() }))));
  const others = present.filter((sis) => ids.canonicalDistrictStudentId(sis) && !inClass.has(ids.canonicalDistrictStudentId(sis)));
  if (!others.length) return new Set();
  const variants = [...new Set(others.flatMap((sis) => ids.districtStudentIdVariants(sis)))];
  const [stored, accounts] = await Promise.all([
    Promise.all(chunksOf(variants, 30).map((chunk) => db.collection("grades").where("sisStudentId", "in", chunk).select("sisStudentId", "mergedInto", "district").get())),
    // A legacy record has no district id stored: its account id is the number.
    Promise.all(chunksOf(variants, 300).map((chunk) => db.getAll(...chunk.map((id) => db.collection("grades").doc(id)), { fieldMask: ["sisStudentId", "mergedInto", "district"] }))),
  ]);
  const inAnotherDistrict = await inAnotherDistrictFor();
  const holders = new Map([...stored.flatMap((snapshot) => snapshot.docs), ...accounts.flat().filter((entry) => entry.exists)]
    .map((entry) => ({ id: entry.id, ...entry.data() }))
    .filter((record) => !inAnotherDistrict(record) && !ids.isMergedStudentRecord(record))
    .map((record) => [record.id, ids.canonicalDistrictStudentId(ids.effectiveDistrictStudentId(record))]));
  const taught = await studentsTaughtNow(db, teacherEmail, [...holders.keys()]);
  const known = new Set(holders.values());
  const stillTheirs = new Set([...holders].filter(([id]) => taught.has(id)).map(([, sis]) => sis));
  return new Set(others.filter((sis) => {
    const canonical = ids.canonicalDistrictStudentId(sis);
    return known.has(canonical) && !stillTheirs.has(canonical);
  }));
}

const withoutStudents = ({ mirror, copy }, gone) => {
  const stays = (sis) => !gone.has(text(sis));
  return {
    copy: copy && { ...copy, students: copy.students.filter((student) => stays(student.sis)) },
    mirror: mirror && {
      ...mirror,
      lessons: mirror.lessons.map((lesson) => ({
        ...lesson,
        ...(lesson.cells ? { cells: lesson.cells.filter(([sis]) => stays(sis)) } : {}),
        ...(lesson.exceptions ? { exceptions: lesson.exceptions.filter((entry) => stays(entry.sis)) } : {}),
      })),
      ...(mirror.unrouted ? { unrouted: mirror.unrouted.filter((entry) => stays(entry.sisStudentId)) } : {}),
    },
  };
};

/** `sections`: [{ mirror, copy }], each parsed or null. The same, for this teacher. */
async function sectionsForTeacher(db, { teacherEmail, classId, sections }) {
  const gone = await departedDistrictIds(db, { teacherEmail, classId, sections });
  return gone.size ? sections.map((section) => withoutStudents(section, gone)) : sections;
}

module.exports = { sectionsForTeacher };
