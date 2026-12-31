/*
 * WHERE A WAITING LATE ANSWER IS DECIDED: THE CLASS ITS STUDENT IS IN NOW.
 *
 * A held receipt (shared/lateArrivals.mjs) names the class its student was in
 * when it arrived, and keeps that name. The student may have changed class
 * since, so who lists and decides it is read from the student's roster row
 * each time (gradingFunctions.js reviewLateAnswers).
 *
 * `null` is "no teacher's class": no class on the row, one that no longer
 * exists, or one that names no teacher. The administrator decides those.
 */
const validId = (value) => {
  const id = String(value ?? "").trim();
  return id && !id.includes("/") ? id : "";
};
const unique = (values) => [...new Set((values || []).map(validId).filter(Boolean))];

/** Firestore's limit for one `in` filter. */
const STUDENTS_PER_QUERY = 30;

async function getAll(db, refs, fieldMask) {
  const snapshots = [];
  for (let index = 0; index < refs.length; index += 300) {
    // eslint-disable-next-line no-await-in-loop
    snapshots.push(...await db.getAll(...refs.slice(index, index + 300), { fieldMask }));
  }
  return snapshots;
}

/**
 * Map of student id to `{ classId, onRow }`: the class they are in now, or
 * null, and the class id as their roster row has it (what a transaction checks
 * again). A student with no roster row is not in the map. `known` are classes
 * the caller has already read and may ask about.
 */
async function classesNow(db, studentIds, { known = [] } = {}) {
  const ids = unique(studentIds);
  const rows = await getAll(db, ids.map((id) => db.collection("grades").doc(id)), ["classId"]);
  const onRow = new Map(rows.flatMap((row, index) => (row.exists ? [[ids[index], validId(row.data()?.classId) || null]] : [])));
  const toRead = unique([...onRow.values()].filter((classId) => classId && !known.includes(classId)));
  const classes = await getAll(db, toRead.map((id) => db.collection("classes").doc(id)), ["teacherOfRecord"]);
  const taught = new Set([...known, ...toRead.filter((id, index) => classes[index].exists && String(classes[index].data()?.teacherOfRecord || "").trim())]);
  return new Map([...onRow].map(([id, classId]) => [id, { classId: taught.has(classId) ? classId : null, onRow: classId }]));
}

/**
 * The receipts that may wait in these classes: those that arrived there, and
 * those of the named students, wherever they arrived. Every query is read to
 * its end, page by page, because the caller drops the students who have moved
 * away: a limit on what is read would let their answers hide the others.
 * `truncated` when a query is still not finished after `maxPages`. Equality
 * filters only, so no composite index.
 */
async function waitingReceipts(query, { classIds, studentIds, pageSize = 300, maxPages = 10 }) {
  const students = unique(studentIds);
  const filters = classIds.map((id) => ["classId", "==", id]);
  for (let index = 0; index < students.length; index += STUDENTS_PER_QUERY) {
    filters.push(["studentId", "in", students.slice(index, index + STUDENTS_PER_QUERY)]);
  }
  const found = new Map();
  const readToEnd = async (filter) => {
    let next = query.where(...filter).limit(pageSize);
    for (let page = 0; page < maxPages; page += 1) {
      // eslint-disable-next-line no-await-in-loop
      const { docs } = await next.get();
      docs.forEach((entry) => found.set(entry.id, entry));
      if (docs.length < pageSize) return true;
      next = query.where(...filter).startAfter(docs.at(-1)).limit(pageSize);
    }
    return false;
  };
  const finished = await Promise.all(filters.map(readToEnd));
  return { waiting: [...found.values()], truncated: finished.includes(false) };
}

/**
 * The ids, among `receipts` (`{ id, data }`), of those that are another district's than the request's: the receipt
 * itself, or its student's roster row, names a district that is not the request's (`isAnother`, the request
 * wrapper's own recordOfAnotherDistrict; a record naming none is not another's). For the students in no class,
 * whom no class ties to the caller. `districtField` is read from each roster row, and nothing else.
 */
async function ofAnotherDistrict(db, receipts, { isAnother, districtField }) {
  const ids = unique(receipts.map((receipt) => receipt.data?.studentId));
  const rows = await getAll(db, ids.map((id) => db.collection("grades").doc(id)), [districtField]);
  const rowOf = new Map(ids.map((id, index) => [id, rows[index].exists ? rows[index].data() : null]));
  const elsewhere = new Set();
  for (const receipt of receipts) {
    // eslint-disable-next-line no-await-in-loop
    if (await isAnother(receipt.data) || await isAnother(rowOf.get(validId(receipt.data?.studentId)) || null)) elsewhere.add(receipt.id);
  }
  return elsewhere;
}

/** Map of assignment id to its title, for rows whose page may not have the assignment. */
async function assignmentTitles(db, assignmentIds) {
  const ids = unique(assignmentIds);
  const rows = await getAll(db, ids.map((id) => db.collection("assignments").doc(id)), ["title"]);
  return new Map(rows.map((row, index) => [ids[index], (row.exists && String(row.data()?.title || "").trim()) || null]));
}

module.exports = { assignmentTitles, classesNow, ofAnotherDistrict, waitingReceipts };
