"use strict";

/**
 * THE PILOT RESULTS REPORT: WHAT IT READS
 * (docs/plans/2026-12-11-pilot-results-report-design.md, decided by the owner
 * 2026-12-11; the calculation is functions/shared/pilotReport.mjs).
 *
 *   gatherPilotReport({ db, district, pilotId, nowMs })  ->  { report, input, reads }
 *
 * Reads only records MathMaster already keeps, by the pilot's classes, and
 * writes nothing. Per student, over the pilot's weeks:
 *
 *   grades/{student}                          completion (one read, with the roster)
 *   grades/{student}/evidenceEvents           one "any answer this week?" per week
 *                                             (limit 1), the first answer ever
 *                                             (limit 1), and a count of answers in
 *                                             the pilot (every answer the server recorded)
 *   grades/{student}/gradeOverrideAudits      a count of grades changed by hand
 *   classroomGradeSyncs (studentId ==)        grades sent to Google Classroom
 *
 * plus the pilot's record, each class once, the pilot's id map and each
 * week's stored record (a stored week is read, never recomputed), and the
 * classes' assignments, each with its due week. Only the weeks counted are
 * read: a skipped week's answers, grades and assignments are left out. `reads` is what the
 * database bills: a document read is one, a query is the documents it returns
 * and at least one, a count is one per thousand counted and at least one.
 * tests/integration/pilotReport measures it for 600 students.
 *
 * LOADED BY NOTHING. No callable, trigger or job requires this file yet
 * (tests/platform/pilotReport.test.mjs holds that); adding the callable is
 * the owner's. The district switch `pilotReport` is for that callable.
 *
 * WHAT IS TRUSTED, EXACTLY (decision D5; audit R3, R9):
 *   - THE PILOT'S RECORD, districts/{district}/pilots/{pilotId}. Only the
 *     server writes it (no browser reads or writes it:
 *     tests/rules/pilotRecordRules.test.mjs). It is read under the caller's
 *     district, so it is that district's. Its classIds are the classes of the
 *     report; a caller cannot name classes (passing `pilot` is refused).
 *   - THOSE CLASSES' ROSTERS: grades records naming a pilot class. Today any
 *     teacher can create a grades record naming any class (firestore.rules),
 *     and an assignment naming any class; that rules gap is the spine's work,
 *     not this file's. Until it is closed, a roster row or assignment written
 *     from a browser into a pilot class is counted.
 *   - Answers (evidenceEvents) and grades changed by hand
 *     (gradeOverrideAudits) under each roster student's own record, and the
 *     Classroom posts (classroomGradeSyncs): the server's alone.
 *   - A RECORD'S `district` FIELD IS NEVER PROOF that it belongs: a browser
 *     can write it. It is used only to leave out: a pilot class whose record
 *     names another district refuses the whole report (permission-denied,
 *     naming it); a roster row, an assignment or a Classroom post naming
 *     another district is left out. The caller says whose report it is
 *     (`district`); there is no default.
 * The queries are not filtered by `district` (records written before
 * stamping carry none), so what is billed is what a query returns.
 */

const store = require("./pilotSnapshotStore.js");

const PARALLEL_STUDENTS = 20;

let sharedModules = null;
async function shared() {
  if (!sharedModules) {
    const [report, roster] = await Promise.all([
      import("../shared/pilotReport.mjs"),
      import("../shared/rosterMembership.mjs"),
    ]);
    sharedModules = { report, roster };
  }
  return sharedModules;
}

class PilotReportRefusal extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

const text = (value) => (typeof value === "string" || typeof value === "number" ? String(value).trim() : "");
const millisOf = (value) => {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value?.toMillis === "function") return value.toMillis();
  if (value instanceof Date) return value.getTime();
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  const parsed = Date.parse(String(value));
  return Number.isFinite(parsed) ? parsed : null;
};
const nameOf = (record = {}) => text(record.displayName)
  || [text(record.firstName), text(record.lastName)].filter(Boolean).join(" ")
  || null;

/** A meter for what the database bills. */
function readMeter() {
  const meter = {
    reads: 0,
    async doc(ref) { const snapshot = await ref.get(); meter.reads += 1; return snapshot; },
    async query(query) { const snapshot = await query.get(); meter.reads += Math.max(1, snapshot.size); return snapshot; },
    async count(query) {
      const snapshot = await query.count().get();
      const count = Number(snapshot.data().count) || 0;
      meter.reads += Math.max(1, Math.ceil(count / 1000));
      return count;
    },
  };
  return meter;
}

async function inBatches(items, size, work) {
  const results = [];
  for (let start = 0; start < items.length; start += size) {
    // eslint-disable-next-line no-await-in-loop
    results.push(...await Promise.all(items.slice(start, start + size).map(work)));
  }
  return results;
}

/**
 * `district`: whose report (the request's district). `pilotId`: the pilot,
 * whose record (districts/{district}/pilots/{pilotId}, the server's) gives
 * its classes, weeks, target, joiner rule and time zone. `nowMs`: the
 * report's date; assignments due after it, and weeks that have not ended,
 * are left out.
 */
async function gatherPilotReport({ db, district = null, pilotId = null, nowMs = Date.now(), pilot: callerPilot } = {}) {
  if (!db) throw new Error("gatherPilotReport needs a database.");
  if (!text(district)) throw new PilotReportRefusal("invalid-argument", "A pilot report is for one district: say which.");
  if (callerPilot !== undefined) throw new PilotReportRefusal("invalid-argument", "A pilot's classes and weeks are read from the pilot's record, not given by the caller: pass its pilotId.");
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(text(pilotId)) || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(text(district))) {
    throw new PilotReportRefusal("invalid-argument", "Which pilot? (its id: lowercase letters, numbers and dashes)");
  }
  const { report: calc, roster } = await shared();
  // A record's district field leaves it out when it names another district; it never lets one in.
  const foreign = (record) => Boolean(text(record?.district)) && text(record.district) !== text(district);
  const meter = readMeter();
  const pilotSnapshot = await meter.doc(db.doc(`districts/${district}/pilots/${pilotId}`));
  if (!pilotSnapshot.exists) throw new PilotReportRefusal("not-found", `This district has no pilot ${pilotId}.`);
  const pilot = pilotSnapshot.data() || {};
  const timeZone = text(pilot.timeZone) || undefined;
  const allWeeks = calc.pilotWeeks(pilot);
  // Only weeks that have ended: the week in progress is not scored (audit finding 12).
  const weeks = calc.completedPilotWeeks(allWeeks, nowMs, { timeZone });
  if (!weeks.length) throw new PilotReportRefusal("failed-precondition", "No week of the pilot has ended yet.");
  // The weeks counted, as runs of consecutive weeks: a skipped week (no school) between two is not counted, so its
  // answers, grades and assignments are left out (audit R13).
  const ranges = [];
  weeks.forEach((week) => {
    const range = calc.weekRange(week, { timeZone });
    const last = ranges[ranges.length - 1];
    if (last && last.endMs === range.startMs) last.endMs = range.endMs;
    else ranges.push({ ...range });
  });
  const inCountedWeek = (ms) => ms !== null && ranges.some((range) => ms >= range.startMs && ms < range.endMs);
  const classIds = [...new Set((pilot.classIds || []).map(text).filter(Boolean))].sort();
  if (!classIds.length) throw new Error("A pilot needs at least one class.");

  // The classes.
  const classes = [];
  for (const classId of classIds) {
    // eslint-disable-next-line no-await-in-loop
    const snapshot = await meter.doc(db.collection("classes").doc(classId));
    if (!snapshot.exists) continue;
    const record = snapshot.data() || {};
    if (foreign(record)) throw new PilotReportRefusal("permission-denied", `Class ${classId} is not in this district.`);
    classes.push({
      classId,
      course: text(record.course) || null,
      name: text(record.name) || null,
      teachers: roster.teachersOfClass(record).map((teacher) => teacher.email),
    });
  }
  const knownClassIds = classes.map((entry) => entry.classId);

  // The weeks stored when they ended (design section 11): read from them, never recomputed (audit R12).
  const keysSnapshot = await meter.doc(db.doc(`districts/${district}/pilots/${pilotId}/keys/students`));
  const keyMap = keysSnapshot.exists ? keysSnapshot.data() : {};
  const weekSnapshots = {};
  for (const week of weeks) {
    // eslint-disable-next-line no-await-in-loop
    const stored = await meter.doc(db.doc(`districts/${district}/pilots/${pilotId}/weeks/${week}`));
    if (stored.exists) weekSnapshots[week] = store.weekFromStorage(stored.data(), keyMap);
  }

  // The students, from the roster filter the membership module gives.
  const gradeRecords = new Map();
  for (const filter of roster.rosterFiltersForClasses(knownClassIds)) {
    // eslint-disable-next-line no-await-in-loop
    const snapshot = await meter.query(db.collection("grades").where(filter.field, filter.op, filter.values));
    snapshot.docs.forEach((doc) => { if (!foreign(doc.data())) gradeRecords.set(doc.id, doc.data() || {}); });
  }
  const pilotClassIds = new Set(knownClassIds);
  const memberships = [];
  gradeRecords.forEach((record, studentId) => {
    roster.classIdsOfStudent(record).filter((classId) => pilotClassIds.has(classId))
      .forEach((classId) => memberships.push({ studentId, classId }));
  });

  // The assignments given to the classes and due in the pilot (test cycles are tests, not assignments).
  const assignmentRecords = new Map();
  for (let start = 0; start < knownClassIds.length; start += 30) {
    // eslint-disable-next-line no-await-in-loop
    const snapshot = await meter.query(db.collection("assignments").where("assignedClassIds", "array-contains-any", knownClassIds.slice(start, start + 30)));
    snapshot.docs.forEach((doc) => { if (!foreign(doc.data())) assignmentRecords.set(doc.id, { id: doc.id, ...doc.data() }); });
  }
  const assignments = [...assignmentRecords.values()]
    .filter((assignment) => calc.isCountedAssignment(assignment))
    .filter((assignment) => inCountedWeek(millisOf(assignment.dueAt ?? assignment.dueDate)))
    .map((assignment) => ({
      record: assignment,
      assignmentId: assignment.id,
      // Its due week: a week stored when it ended says itself what was due then (pilotReport.mjs).
      dueWeek: calc.weekKeyOf(millisOf(assignment.dueAt ?? assignment.dueDate), { timeZone }),
      dueAt: new Date(millisOf(assignment.dueAt ?? assignment.dueDate)).toISOString(),
      classIds: (Array.isArray(assignment.assignedClassIds) ? assignment.assignedClassIds : []).map(text).filter((id) => pilotClassIds.has(id)),
    }));

  // Per student: weeks active, first answer, the grading counts, completion.
  const studentIds = [...new Set(memberships.map((entry) => entry.studentId))].sort();
  const students = {};
  const completion = {};
  await inBatches(studentIds, PARALLEL_STUDENTS, async (studentId) => {
    const gradeRef = db.collection("grades").doc(studentId);
    const evidence = gradeRef.collection("evidenceEvents");
    const activeWeeks = [];
    for (const week of weeks) {
      const { startMs, endMs } = calc.weekRange(week, { timeZone });
      // eslint-disable-next-line no-await-in-loop
      const found = await meter.query(evidence.where("occurredAt", ">=", startMs).where("occurredAt", "<", endMs).select().limit(1));
      if (!found.empty) activeWeeks.push(week);
    }
    const first = await meter.query(evidence.orderBy("occurredAt", "asc").select("occurredAt").limit(1));
    const firstAt = first.empty ? null : millisOf(first.docs[0].get("occurredAt"));
    let answersRecorded = 0;
    let gradesChangedByHand = 0;
    for (const { startMs, endMs } of ranges) {
      // eslint-disable-next-line no-await-in-loop
      answersRecorded += await meter.count(evidence.where("occurredAt", ">=", startMs).where("occurredAt", "<", endMs));
      // eslint-disable-next-line no-await-in-loop
      gradesChangedByHand += await meter.count(gradeRef.collection("gradeOverrideAudits")
        .where("at", ">=", new Date(startMs).toISOString()).where("at", "<", new Date(endMs).toISOString()));
    }
    const syncs = await meter.query(db.collection("classroomGradeSyncs").where("studentId", "==", studentId));
    const gradesSentToGradebook = syncs.docs.filter((doc) => {
      const data = doc.data() || {};
      if (foreign(data)) return false;
      const at = millisOf(data.syncedAt ?? data.updatedAt);
      return data.status === "synced" && inCountedWeek(at);
    }).length;
    const record = gradeRecords.get(studentId) || {};
    students[studentId] = {
      name: nameOf(record),
      firstAnswerWeek: firstAt === null ? null : calc.weekKeyOf(firstAt, { timeZone }),
      // createStudentAccount stamps createdAt; an older record has none (it then counts from week 1).
      recordCreatedWeek: millisOf(record.createdAt) === null ? null : calc.weekKeyOf(millisOf(record.createdAt), { timeZone }),
      activeWeeks,
      grading: { answersRecorded, gradesSentToGradebook, gradesChangedByHand },
    };
    const studentClasses = new Set(roster.classIdsOfStudent(record));
    completion[studentId] = Object.fromEntries(assignments
      .filter((assignment) => assignment.classIds.some((classId) => studentClasses.has(classId)))
      .map((assignment) => [assignment.assignmentId, calc.assignmentCompletionState({ gradeRecord: record, assignment: assignment.record })]));
  });

  const input = {
    pilot: { weeks, target: pilot.target, joinerRule: pilot.joinerRule, ...(pilot.classKeys ? { classKeys: pilot.classKeys } : {}) },
    classes,
    memberships,
    students,
    assignments: assignments.map(({ assignmentId, classIds: ids, dueWeek, dueAt }) => ({ assignmentId, classIds: ids, dueWeek, dueAt })),
    completion,
    weekSnapshots,
  };
  return { report: calc.buildPilotReport(input), input, reads: meter.reads };
}

module.exports = { gatherPilotReport, PilotReportRefusal, PARALLEL_STUDENTS };
