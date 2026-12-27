"use strict";

/**
 * THE ADMINISTRATOR IS HELD TO ITS OWN DISTRICT (owner decision Q40; the demo district rehearsal,
 * docs/plans/2026-12-26-demo-district-rehearsal.md).
 *
 * A teacher or a student is kept to their own records by each callable's own check (the teacher of record, the
 * student's own id). The root administrator passes every one of those, so with two districts it could change the
 * other's: a passcode reset, a grade, a staff account. The request wrapper (functions/lib/districtRequest.js) asks
 * this before an administrator's handler runs, so nothing is half done when it refuses.
 *
 * It reads the records the request NAMES, by the keys below, and refuses when one says another district. A record that
 * says no district, or that does not exist, is left to the callable, as before. Only an administrator's request, or
 * anyone's to the four callables of ASKED_OF_EVERYONE, and only with requestDistrictFromAccount on: off, nothing is read or awaited.
 *
 * What it does not see: a list (the callable asks by district, functions/lib/districtReads.js), and an id under a key
 * not named here. tests/integration/demoDistrictRehearsal/callableSweep.test.mjs measures what is left, callable by callable.
 */
const { HttpsError } = require("firebase-functions/v2/https");

const DISTRICT_FIELD = "district";
/** The keys of a callable's request that name a record, and the collection it is in. */
const NAMED_RECORDS = Object.freeze({
  classId: "classes",
  classIds: "classes",
  targetClassId: "classes",
  addClassIds: "classes",
  sitsWithClassId: "classes",
  studentId: "grades",
  studentIds: "grades",
  addStudentIds: "grades",
  keepStudentId: "grades",
  retireStudentId: "grades",
  assignmentId: "assignments",
  assignmentIds: "assignments",
  targetAssignmentId: "assignments",
  sourceAssignmentId: "assignments",
  email: "teacherDirectory",
  teacherEmail: "teacherDirectory",
  incidentId: "disciplineIncidents",
  incidentIds: "disciplineIncidents",
  transferId: "gradeTransferSnapshots",
  publicationId: "classroomLinks",
  roomId: "liveChallengeRooms",
});
/**
 * Callables whose own check lets any teacher name an assignment, and answer with its title; and the one whose answer
 * to a teacher tells another district's student from one who does not exist: asked of everyone.
 */
const ASKED_OF_EVERYONE = Object.freeze([
  "publishAssignmentToClassrooms", "forceRepublishAssignmentToClassrooms", "repairClassroomAssignmentPublications", "updateAssignmentClassroomPublications",
  "updateTestCycleAudience",
]);
/** Every record named is read, this many at a time. */
const READ_AT_ONCE = 300;
const ANOTHER_DISTRICTS_RECORD = "That record belongs to another district.";

const isAdministrator = (auth) => auth?.token?.rootAdmin === true || auth?.token?.admin === true;
const isHeldToItsDistrict = (name, auth) => Boolean(auth) && (isAdministrator(auth) || ASKED_OF_EVERYONE.includes(name));
const isRecord = (value) => Boolean(value) && typeof value === "object" && !Array.isArray(value);

/** The records a request names: ["classes/abc", ...], each once. Its own keys, and those one level down (`snapshot.classId`). */
function recordsNamed(data) {
  const paths = new Set();
  const take = (from, deeper) => Object.entries(from).forEach(([key, value]) => {
    const collection = Object.hasOwn(NAMED_RECORDS, key) ? NAMED_RECORDS[key] : null;
    if (collection) {
      (Array.isArray(value) ? value : [value]).forEach((entry) => {
        const id = typeof entry === "string" || typeof entry === "number" ? String(entry).trim() : "";
        // An id that cannot be a document's is the callable's to refuse.
        if (!id || id.includes("/") || id === "." || id === ".." || /^__.*__$/.test(id)) return;
        paths.add(`${collection}/${collection === "teacherDirectory" ? id.toLowerCase() : id}`);
      });
    } else if (deeper && isRecord(value)) take(value, false);
  });
  if (isRecord(data)) take(data, true);
  return [...paths];
}

/** The districts of the records at `paths`: read with nothing but the field. */
let readDistricts = async (paths) => {
  const { getFirestore } = require("firebase-admin/firestore");
  const db = getFirestore();
  const found = await db.getAll(...paths.map((path) => db.doc(path)), { fieldMask: [DISTRICT_FIELD] });
  return found.map((snapshot) => (snapshot.exists ? snapshot.data()?.[DISTRICT_FIELD] : undefined));
};

/** Refuses a request that names another district's record. `district` is the request's. */
async function refuseAnotherDistrictsRecords({ data, district }) {
  if (typeof district !== "string" || !district) return;
  const paths = recordsNamed(data);
  if (!paths.length) return;
  for (let start = 0; start < paths.length; start += READ_AT_ONCE) {
    // eslint-disable-next-line no-await-in-loop
    const districts = await readDistricts(paths.slice(start, start + READ_AT_ONCE));
    if (districts.some((found) => found !== undefined && found !== null && found !== "" && found !== district)) {
      throw new HttpsError("permission-denied", ANOTHER_DISTRICTS_RECORD);
    }
  }
}

/** TESTS ONLY: read the records' districts with `reader(paths)` until the returned function is called. */
function standInDistrictsReaderForTest(reader) {
  const original = readDistricts;
  readDistricts = reader;
  return () => { readDistricts = original; };
}

module.exports = {
  ANOTHER_DISTRICTS_RECORD, ASKED_OF_EVERYONE, NAMED_RECORDS, isHeldToItsDistrict, recordsNamed, refuseAnotherDistrictsRecords, standInDistrictsReaderForTest,
};
