"use strict";

/**
 * THE PILOT RESULTS REPORT: WHAT IT READS
 * (docs/plans/2026-12-11-pilot-results-report-design.md, decided by the owner
 * 2026-12-11; the calculation is functions/shared/pilotReport.mjs).
 *
 *   gatherPilotWeek({ db, district, pilotId, week, nowMs })     ->  { input, reads }
 *     one ended week, read to be counted and stored (pilotSnapshotStore.writeWeekSnapshot)
 *   gatherPilotReport({ db, district, pilotId, nowMs, audience, teacherClassIds })  ->  { report, reads }
 *     the report: the class and pilot versions from the stored weeks ONLY (decision D7: nothing is
 *     reconstructed; no stored week, no report), and the teachers' versions from live records. With no
 *     audience decided by the server, the whole-pilot version alone (audit, fifth pass, F5)
 *
 * Reads only records MathMaster already keeps, by the pilot's classes, and
 * writes nothing. The pilot's record, each class once, and either each stored
 * week (the report) or, for the classes' students, over the weeks asked:
 *
 *   grades/{student}                          the roster and completion (one read each)
 *   grades/{student}/evidenceEvents           one "any answer this week?" per week
 *                                             (limit 1), and a count of answers (every
 *                                             answer the server recorded)
 *   grades/{student}/gradeOverrideAudits      a count of grades changed by hand
 *   classroomGradeSyncs (studentId ==)        grades sent to Google Classroom
 *   assignments (assignedClassIds)            the assignments due, each with its due week
 *
 * A skipped week is never read or counted. A student whose roster record is
 * marked for permanent deletion is left out. `reads` is what the database
 * bills: a document read is one, a query is the documents it returns and at
 * least one, a count is one per thousand counted and at least one.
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

const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const STUDENT_DELETION_MARK = "permanentDeletionStartedAt"; // functions/shared/studentDeletionMark.mjs

/** The pilot's record and its classes, as trusted (see above). */
async function readPilot({ db, district, pilotId, callerPilot, meter }) {
  if (!db) throw new Error("The pilot report needs a database.");
  if (!text(district)) throw new PilotReportRefusal("invalid-argument", "A pilot report is for one district: say which.");
  if (callerPilot !== undefined) throw new PilotReportRefusal("invalid-argument", "A pilot's classes and weeks are read from the pilot's record, not given by the caller: pass its pilotId.");
  if (!ID.test(text(pilotId)) || !ID.test(text(district))) {
    throw new PilotReportRefusal("invalid-argument", "Which pilot? (its id: lowercase letters, numbers and dashes)");
  }
  const pilotSnapshot = await meter.doc(db.doc(`districts/${district}/pilots/${pilotId}`));
  if (!pilotSnapshot.exists) throw new PilotReportRefusal("not-found", `This district has no pilot ${pilotId}.`);
  const pilot = pilotSnapshot.data() || {};
  const classIds = [...new Set((pilot.classIds || []).map(text).filter(Boolean))].sort();
  if (!classIds.length) throw new Error("A pilot needs at least one class.");
  const { roster } = await shared();
  const foreign = foreignTo(district);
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
  return { pilot, classes };
}

// A record's district field leaves it out when it names another district; it never lets one in.
const foreignTo = (district) => (record) => Boolean(text(record?.district)) && text(record.district) !== text(district);

/** The weeks as runs of consecutive weeks (a skipped week between two is not counted: audit R13). */
function rangesOf(calc, weeks, timeZone) {
  const ranges = [];
  weeks.forEach((week) => {
    const range = calc.weekRange(week, { timeZone });
    const last = ranges[ranges.length - 1];
    if (last && last.endMs === range.startMs) last.endMs = range.endMs;
    else ranges.push({ ...range });
  });
  return ranges;
}

/**
 * The classes' students, records and assignments, and per student over `weeks`: which weeks they answered in,
 * the grading counts, completion. A student whose record is marked for permanent deletion is left out.
 */
async function readClassRecords({ db, district, classIds, weeks, timeZone, meter, startOf = () => weeks[0] }) {
  const { report: calc, roster } = await shared();
  const foreign = foreignTo(district);
  const ranges = rangesOf(calc, weeks, timeZone);
  const inCountedWeek = (ms) => ms !== null && ranges.some((range) => ms >= range.startMs && ms < range.endMs);
  const wanted = new Set(classIds);

  const gradeRecords = new Map();
  for (const filter of roster.rosterFiltersForClasses(classIds)) {
    // eslint-disable-next-line no-await-in-loop
    const snapshot = await meter.query(db.collection("grades").where(filter.field, filter.op, filter.values));
    snapshot.docs.forEach((doc) => {
      const data = doc.data() || {};
      if (!foreign(data) && !data[STUDENT_DELETION_MARK]) gradeRecords.set(doc.id, data);
    });
  }
  const memberships = [];
  gradeRecords.forEach((record, studentId) => {
    roster.classIdsOfStudent(record).filter((classId) => wanted.has(classId)).forEach((classId) => memberships.push({ studentId, classId }));
  });

  // The assignments given to the classes and due in the weeks (test cycles are tests, not assignments).
  const assignmentRecords = new Map();
  for (let start = 0; start < classIds.length; start += 30) {
    // eslint-disable-next-line no-await-in-loop
    const snapshot = await meter.query(db.collection("assignments").where("assignedClassIds", "array-contains-any", classIds.slice(start, start + 30)));
    snapshot.docs.forEach((doc) => { if (!foreign(doc.data())) assignmentRecords.set(doc.id, { id: doc.id, ...doc.data() }); });
  }
  const assignments = [...assignmentRecords.values()]
    .filter((assignment) => calc.isCountedAssignment(assignment))
    .filter((assignment) => inCountedWeek(millisOf(assignment.dueAt ?? assignment.dueDate)))
    .map((assignment) => ({
      record: assignment,
      assignmentId: assignment.id,
      dueWeek: calc.weekKeyOf(millisOf(assignment.dueAt ?? assignment.dueDate), { timeZone }),
      classIds: (Array.isArray(assignment.assignedClassIds) ? assignment.assignedClassIds : []).map(text).filter((id) => wanted.has(id)),
    }));

  const studentIds = [...new Set(memberships.map((entry) => entry.studentId))].sort();
  const students = {};
  const completion = {};
  await inBatches(studentIds, PARALLEL_STUDENTS, async (studentId) => {
    const record = gradeRecords.get(studentId) || {};
    // Only from the week this student joined the class (decision D10); none, if they are in no counted week of it.
    const start = startOf(studentId, roster.classIdsOfStudent(record).filter((classId) => wanted.has(classId)));
    const theirWeeks = start ? weeks.filter((week) => week >= start) : [];
    const theirRanges = rangesOf(calc, theirWeeks, timeZone);
    const inTheirWeek = (ms) => ms !== null && theirRanges.some((range) => ms >= range.startMs && ms < range.endMs);
    const gradeRef = db.collection("grades").doc(studentId);
    const evidence = gradeRef.collection("evidenceEvents");
    const activeWeeks = [];
    for (const week of theirWeeks) {
      const { startMs, endMs } = calc.weekRange(week, { timeZone });
      // eslint-disable-next-line no-await-in-loop
      const found = await meter.query(evidence.where("occurredAt", ">=", startMs).where("occurredAt", "<", endMs).select().limit(1));
      if (!found.empty) activeWeeks.push(week);
    }
    let answersRecorded = 0;
    let gradesChangedByHand = 0;
    for (const { startMs, endMs } of theirRanges) {
      // eslint-disable-next-line no-await-in-loop
      answersRecorded += await meter.count(evidence.where("occurredAt", ">=", startMs).where("occurredAt", "<", endMs));
      // eslint-disable-next-line no-await-in-loop
      gradesChangedByHand += await meter.count(gradeRef.collection("gradeOverrideAudits")
        .where("at", ">=", new Date(startMs).toISOString()).where("at", "<", new Date(endMs).toISOString()));
    }
    const syncs = theirWeeks.length ? await meter.query(db.collection("classroomGradeSyncs").where("studentId", "==", studentId)) : { docs: [] };
    const gradesSentToGradebook = syncs.docs.filter((doc) => {
      const data = doc.data() || {};
      return !foreign(data) && data.status === "synced" && inTheirWeek(millisOf(data.syncedAt ?? data.updatedAt));
    }).length;
    students[studentId] = {
      name: nameOf(record),
      // A student counts from their account-creation week (the owner's decision, 2026-12-12). createStudentAccount
      // stamps createdAt; an older record has none, and counts from week 1.
      recordCreatedWeek: millisOf(record.createdAt) === null ? null : calc.weekKeyOf(millisOf(record.createdAt), { timeZone }),
      activeWeeks,
      grading: { answersRecorded, gradesSentToGradebook, gradesChangedByHand },
    };
    const studentClasses = new Set(roster.classIdsOfStudent(record));
    completion[studentId] = Object.fromEntries(assignments
      .filter((assignment) => assignment.classIds.some((classId) => studentClasses.has(classId)))
      .map((assignment) => [assignment.assignmentId, calc.assignmentCompletionState({ gradeRecord: record, assignment: assignment.record })]));
  });
  return {
    memberships,
    students,
    assignments: assignments.map(({ assignmentId, classIds: ids, dueWeek }) => ({ assignmentId, classIds: ids, dueWeek })),
    completion,
  };
}

/**
 * ONE ENDED WEEK, READ TO BE COUNTED AND STORED (D7): the pilot's classes, the rosters now (at the week's end),
 * each student's activity and grading counts that week, the assignments due that week and completion. What
 * pilotSnapshotStore.writeWeekSnapshot counts. Refuses a week that is not the pilot's or has not ended.
 */
async function gatherPilotWeek({ db, district = null, pilotId = null, week = null, nowMs = Date.now() } = {}) {
  const meter = readMeter();
  const { pilot, classes } = await readPilot({ db, district, pilotId, callerPilot: undefined, meter });
  const { report: calc } = await shared();
  const timeZone = text(pilot.timeZone) || undefined;
  if (!calc.pilotWeeks(pilot).includes(text(week))) throw new PilotReportRefusal("invalid-argument", `${week} is not a week of pilot ${pilotId}.`);
  if (!calc.completedPilotWeeks([text(week)], nowMs, { timeZone }).length) throw new PilotReportRefusal("failed-precondition", `Week ${week} has not ended.`);
  const records = await readClassRecords({ db, district, classIds: classes.map((entry) => entry.classId), weeks: [text(week)], timeZone, meter });
  return { input: { classes: classes.map(({ classId }) => ({ classId })), ...records }, reads: meter.reads };
}

/**
 * THE REPORT'S RECORDS, as read: the stored weeks, and the teachers' records of `teacherClassIds` (none unless
 * named). INTERNAL: it holds every class's counts and, for the classes named, students by name. Only
 * gatherPilotReport and the tests call it; it is never handed to a caller.
 */
async function readPilotReportInput({ db, district = null, pilotId = null, nowMs = Date.now(), teacherClassIds = [], pilot: callerPilot } = {}) {
  const meter = readMeter();
  const { pilot, classes } = await readPilot({ db, district, pilotId, callerPilot, meter });
  const { report: calc } = await shared();
  const timeZone = text(pilot.timeZone) || undefined;
  const ended = calc.completedPilotWeeks(calc.pilotWeeks(pilot), nowMs, { timeZone });
  const weekSnapshots = {};
  for (const week of ended) {
    // eslint-disable-next-line no-await-in-loop
    const stored = await meter.doc(db.doc(`districts/${district}/pilots/${pilotId}/weeks/${week}`));
    if (stored.exists) weekSnapshots[week] = stored.data();
  }
  const weeks = ended.filter((week) => weekSnapshots[week]);
  if (!weeks.length) throw new PilotReportRefusal("failed-precondition", "No stored week yet: the report is made only from weeks counted when they ended.");
  const pilotClassIds = classes.map((entry) => entry.classId);
  const teacherFor = [...new Set((Array.isArray(teacherClassIds) ? teacherClassIds : []).map(text))].filter((classId) => pilotClassIds.includes(classId));
  let teacher = null;
  if (teacherFor.length) {
    // Since when each student has been in each class: the rolling members record (decision D10).
    const membersSnapshot = await meter.doc(db.doc(`districts/${district}/pilots/${pilotId}/members/current`));
    const since = membersSnapshot.exists ? (membersSnapshot.data().classes || {}) : {};
    const startOf = (studentId, studentClasses) => studentClasses.map((classId) => text(since[classId]?.[studentId])).filter(Boolean).sort()[0] || null;
    teacher = { classIds: teacherFor, since, ...await readClassRecords({ db, district, classIds: teacherFor, weeks, timeZone, meter, startOf }) };
  }
  const input = {
    pilot: { weeks, target: pilot.target, ...(pilot.classKeys ? { classKeys: pilot.classKeys } : {}) },
    classes,
    weekSnapshots,
    teacher,
  };
  return { input, reads: meter.reads };
}

/** An object's own data property, or undefined: never a getter's answer, never an inherited value. */
const ownValue = (object, key) => {
  if (!object || typeof object !== "object") return undefined;
  const descriptor = Object.getOwnPropertyDescriptor(object, key);
  return descriptor && Object.hasOwn(descriptor, "value") ? descriptor.value : undefined;
};

/**
 * THE REPORT. `district`: whose report (the request's district). `pilotId`: the pilot, whose record
 * (districts/{district}/pilots/{pilotId}, the server's) gives its classes, weeks, target and time zone. `nowMs`:
 * the report's date. The class and pilot versions are read ONLY from the stored weeks (D7); none stored yet, it
 * refuses.
 *
 * THE SAFE THING IS THE DEFAULT (audit, fifth pass, F5). `audience` is the SERVER's decision, never the request's:
 *   none                                       the whole-pilot version alone: no class, no name
 *   { role: 'teacher', ownClassIds }           that teacher's own classes, by name, and nothing else
 *   { role: 'districtAdministrator' }          the class and pilot versions, and the teacher's version of
 *                                              `teacherClassIds` (none unless named)
 * A role that is not exactly one of these is refused (N12). The callable decides the role from the verified token
 * and the teacher's classes from the class records (design, section 16).
 */
async function gatherPilotReport({ db, district = null, pilotId = null, nowMs = Date.now(), audience = null, teacherClassIds = [], pilot } = {}) {
  const { report: calc } = await shared();
  // Each read ONCE, and only the audience's own plain value: a getter (which could answer the check one way and the
  // use another) or a value inherited from a prototype is not a role (audit, sixth pass).
  const role = audience === null ? null : ownValue(audience, "role");
  if (audience !== null && !calc.isPilotReportRole(role)) {
    throw new PilotReportRefusal("permission-denied", "This caller may not have the pilot report.");
  }
  const ownClassIdsGiven = role === "teacher" ? ownValue(audience, "ownClassIds") : undefined;
  const ownClassIds = Array.isArray(ownClassIdsGiven) ? [...ownClassIdsGiven] : [];
  const namesFor = role === "teacher" ? ownClassIds : role === "districtAdministrator" ? teacherClassIds : [];
  const { input, reads } = await readPilotReportInput({ db, district, pilotId, nowMs, teacherClassIds: namesFor, pilot });
  const full = calc.buildPilotReport(input);
  const report = role ? calc.reportFor(full, { role, ownClassIds }) : calc.pilotOnly(full);
  return { report, reads };
}

module.exports = { gatherPilotReport, gatherPilotWeek, readPilotReportInput, PilotReportRefusal, PARALLEL_STUDENTS };
