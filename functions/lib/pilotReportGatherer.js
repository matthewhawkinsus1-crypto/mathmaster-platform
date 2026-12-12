"use strict";

/**
 * THE PILOT RESULTS REPORT: WHAT IT READS
 * (docs/plans/2026-12-11-pilot-results-report-design.md, decided by the owner
 * 2026-12-11; the calculation is functions/shared/pilotReport.mjs).
 *
 *   gatherPilotReport({ db, pilot, nowMs })  ->  { report, input, reads }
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
 * plus each class once and the classes' assignments. `reads` is what the
 * database bills: a document read is one, a query is the documents it returns
 * and at least one, a count is one per thousand counted and at least one.
 * tests/integration/pilotReport measures it for 600 students.
 *
 * LOADED BY NOTHING. No callable, trigger or job requires this file yet
 * (tests/platform/pilotReport.test.mjs holds that); adding the callable is
 * the owner's. The district switch `pilotReport` is for that callable.
 *
 * ONE DISTRICT (audit of ffbc0eb2e, finding 4). The caller says whose report
 * it is (`district`, the request's district); there is no default. A record's
 * district is its own `district` field, or, while records may still carry none
 * (DISTRICT_TENANCY.claimRequired off), the current district. Every record
 * read is checked: a requested class of another district refuses the whole
 * report (permission-denied, naming it); a student record, an assignment or a
 * Classroom post of another district that a query returns is left out. A
 * student's answers and overrides are read under their own record, so they
 * are only ever read for a student already kept. The queries themselves are
 * not filtered by `district` (records written before stamping carry none, and
 * the grades index guard holds the fields grades are queried by), so what is
 * billed is what the query returns, before the check.
 */

const PARALLEL_STUDENTS = 20;

let sharedModules = null;
async function shared() {
  if (!sharedModules) {
    const [report, roster, tenancy, profile] = await Promise.all([
      import("../shared/pilotReport.mjs"),
      import("../shared/rosterMembership.mjs"),
      import("../shared/districtTenancy.mjs"),
      import("../shared/districtProfile.mjs"),
    ]);
    sharedModules = { report, roster, tenancy, profile };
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
 * `pilot`: { classIds, firstWeek, lastWeek, skipWeeks?, target?, timeZone? }.
 * `nowMs`: the report's date; assignments due after it, and weeks that have
 * not started, are left out.
 */
async function gatherPilotReport({ db, pilot = {}, nowMs = Date.now(), district = null } = {}) {
  if (!db) throw new Error("gatherPilotReport needs a database.");
  if (!text(district)) throw new PilotReportRefusal("invalid-argument", "A pilot report is for one district: say which.");
  const { report: calc, roster, tenancy, profile } = await shared();
  const currentDistrict = profile.resolveDistrictProfile().id;
  const districtOf = (record) => text(record?.district) || (tenancy.districtTenancy().claimRequired ? null : currentDistrict);
  const ours = (record) => districtOf(record) === text(district);
  const timeZone = text(pilot.timeZone) || undefined;
  const allWeeks = calc.pilotWeeks(pilot);
  // Only weeks that have ended: the week in progress is not scored (audit finding 12).
  const weeks = calc.completedPilotWeeks(allWeeks, nowMs, { timeZone });
  if (!weeks.length) throw new PilotReportRefusal("failed-precondition", "No week of the pilot has ended yet.");
  const windowStart = calc.weekRange(weeks[0], { timeZone }).startMs;
  const windowEnd = calc.weekRange(weeks[weeks.length - 1], { timeZone }).endMs;
  const classIds = [...new Set((pilot.classIds || []).map(text).filter(Boolean))].sort();
  if (!classIds.length) throw new Error("A pilot needs at least one class.");
  const meter = readMeter();

  // The classes.
  const classes = [];
  for (const classId of classIds) {
    // eslint-disable-next-line no-await-in-loop
    const snapshot = await meter.doc(db.collection("classes").doc(classId));
    if (!snapshot.exists) continue;
    const record = snapshot.data() || {};
    if (!ours(record)) throw new PilotReportRefusal("permission-denied", `Class ${classId} is not in this district.`);
    classes.push({
      classId,
      course: text(record.course) || null,
      name: text(record.name) || null,
      teachers: roster.teachersOfClass(record).map((teacher) => teacher.email),
    });
  }
  const knownClassIds = classes.map((entry) => entry.classId);

  // The students, from the roster filter the membership module gives.
  const gradeRecords = new Map();
  for (const filter of roster.rosterFiltersForClasses(knownClassIds)) {
    // eslint-disable-next-line no-await-in-loop
    const snapshot = await meter.query(db.collection("grades").where(filter.field, filter.op, filter.values));
    snapshot.docs.forEach((doc) => { if (ours(doc.data())) gradeRecords.set(doc.id, doc.data() || {}); });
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
    snapshot.docs.forEach((doc) => { if (ours(doc.data())) assignmentRecords.set(doc.id, { id: doc.id, ...doc.data() }); });
  }
  const assignments = [...assignmentRecords.values()]
    .filter((assignment) => calc.isCountedAssignment(assignment))
    .filter((assignment) => {
      const due = millisOf(assignment.dueAt ?? assignment.dueDate);
      return due !== null && due >= windowStart && due < windowEnd;
    })
    .map((assignment) => ({
      record: assignment,
      assignmentId: assignment.id,
      classIds: (Array.isArray(assignment.assignedClassIds) ? assignment.assignedClassIds : []).map(text).filter((id) => pilotClassIds.has(id)),
    }));

  // Per student: weeks active, first answer, the grading counts, completion.
  const startIso = new Date(windowStart).toISOString();
  const endIso = new Date(windowEnd).toISOString();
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
    const answersRecorded = await meter.count(evidence.where("occurredAt", ">=", windowStart).where("occurredAt", "<", windowEnd));
    const gradesChangedByHand = await meter.count(gradeRef.collection("gradeOverrideAudits").where("at", ">=", startIso).where("at", "<", endIso));
    const syncs = await meter.query(db.collection("classroomGradeSyncs").where("studentId", "==", studentId));
    const gradesSentToGradebook = syncs.docs.filter((doc) => {
      const data = doc.data() || {};
      if (!ours(data)) return false;
      const at = millisOf(data.syncedAt ?? data.updatedAt);
      return data.status === "synced" && at !== null && at >= windowStart && at < windowEnd;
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
    pilot: { weeks, target: pilot.target, joinerRule: pilot.joinerRule, printWeeklyAllOrNone: pilot.printWeeklyAllOrNone === true },
    classes,
    memberships,
    students,
    assignments: assignments.map(({ assignmentId, classIds: ids }) => ({ assignmentId, classIds: ids })),
    completion,
  };
  return { report: calc.buildPilotReport(input), input, reads: meter.reads };
}

module.exports = { gatherPilotReport, PilotReportRefusal, PARALLEL_STUDENTS };
