// MathMaster -> Frontline TEAMS gradebook sync, browser side (issues #612, #613).
//
// The engine itself is shared with the backend: functions/shared/teamsSyncEngine.mjs.
// What stays here turns Grade Transfer's units into sync targets.

import { isTestCycleAssignment } from '../assessment/testCycle.js';
import {
  MISSING_SIS_TRANSFER_REASON,
  SECTION_TRANSFER_LABELS,
  SHARED_SIS_TRANSFER_REASON,
  authoritativeSisStudentId,
} from './gradeTransferModel.js';
import { createGradeTransferProjection } from './gradeTransferProjection.js';
import { normalizeGradingPeriodSettings, resolveAssignmentGradingPeriod } from '../student/gradingPeriods.js';
import { teacherAssignmentView } from '../../../functions/shared/studentAssignmentOverrides.mjs';
import { applyTeamsCategories, teamsAssignmentName, teamsDay } from '../../../functions/shared/teamsSyncEngine.mjs';

export * from '../../../functions/shared/teamsSyncEngine.mjs';

const text = (value) => String(value ?? '').trim();

/**
 * A lesson section's TEAMS category when the teacher has not chosen one
 * (owner 2026-12-07): a Unit Test (Test Cycle) is Test, everything else
 * Daily, a DOL or quiz included. A Unit Test's Review is Daily.
 */
export const teamsDefaultCategory = ({ assignment = {}, sectionKey = '' } = {}) => (
  sectionKey !== 'review' && isTestCycleAssignment(assignment) ? 'Test' : 'Daily'
);
const ROSTER_ID_REASONS = new Set([MISSING_SIS_TRANSFER_REASON, SHARED_SIS_TRANSFER_REASON]);

/**
 * One sync target from a Grade Transfer section unit (buildTransferUnit),
 * so the sync posts exactly the grades the export already would: the same
 * finality, extension, Recovery-hold, excusal and district-ID rules.
 * `provisionalRows` are open-lesson scores; they are used only while the
 * unit is not final yet.
 */
export const teamsTargetFromTransferUnit = ({
  unit, assignment = {}, teamsSectionRef = '', teamsSectionRefs = null, students = [], provisionalRows = [], provisionalVerdictStudentIds = [], now = Date.now(),
  timeZone = 'America/Chicago', category = null, countedWeight = 1,
  // The same lesson section "if it were final now" (buildTeamsSyncTargets):
  // while the lesson is open, who a Practice Pass excuses and what a pass
  // would make a whole-lesson grade are read from it.
  provisionalUnit = null,
}) => {
  // The same district-ID rule as every export (a stored ID wins; an all-digit
  // legacy account ID stands in only when none is stored).
  // Looked up only for a student held back, excused or unresolved: most lesson sections have none.
  let sisOf = null;
  const sisFor = (studentId) => {
    if (!sisOf) sisOf = new Map((students || []).map((student) => [text(student.id), text(authoritativeSisStudentId(student))]));
    return sisOf.get(text(studentId));
  };
  const person = (row) => ({ studentId: row.studentId, sisStudentId: row.sisStudentId || sisFor(row.studentId) || '', reason: row.reason });
  const closed = unit.ordinaryDeadline !== null && unit.ordinaryDeadline !== undefined && now >= unit.ordinaryDeadline;
  const label = unit.sectionLabel || SECTION_TRANSFER_LABELS[unit.sectionKey] || '';
  // A teacher-confirmed integrity verdict (buildTransferUnit): the row says
  // only that its 0 is one. The reason, note and actor stay where they are.
  const verdicts = new Set(closed ? unit.verdictStudentIds || [] : provisionalVerdictStudentIds || []);
  // THE PRACTICE PASS (owner 2026-12-04). The marks below say only "a pass
  // excuses this student here" (`pass`) and "with that Practice counted as
  // 100 this grade would be N" (`passGrade`). The server decides what they
  // do, by the class's switch (functions/shared/teamsPracticePass.mjs): a
  // 100 in TEAMS, or nothing, as before. No grade is changed here.
  const passSource = closed ? unit : provisionalUnit;
  const passIds = new Set(passSource?.practicePassStudentIds || []);
  const passGrades = new Map((passSource?.practicePassRaises || []).map((entry) => [entry.studentId, entry.grade]));
  // `verdict` on an excused student: the teacher zeroed this Practice with a
  // pass in use. Nothing is sent for it, except that a grade the sync itself
  // wrote there earlier (the pass's 100) is taken back to 0 (teamsSyncEngine.mjs).
  // On a lesson sent as one grade the same list marks the row (`passVerdict`):
  // a grade the pass raised there goes back to the student's own.
  const passVerdicts = new Set(passSource?.practicePassVerdictStudentIds || []);
  // `teacherGrade`: the teacher graded this work while a pass was in use; the
  // server sends their grade in place of the pass's (owner 2026-12-05).
  const teacherGrades = new Map((passSource?.practicePassTeacherGrades || []).map((entry) => [entry.studentId, entry.grade]));
  const teacherMark = (studentId) => (Number.isInteger(teacherGrades.get(studentId)) ? { teacherGrade: teacherGrades.get(studentId) } : {});
  const excusedPerson = (row) => ({
    ...person(row), ...(passIds.has(row.studentId) ? { pass: true } : {}), ...(passVerdicts.has(row.studentId) ? { verdict: true } : teacherMark(row.studentId)),
  });
  // An open lesson lists nobody as excused yet; a student with a pass on it
  // is, so TEAMS and the student's card show that Practice as excused while
  // the lesson is open. No 100 is sent before it closes: the server gives
  // the pass's grade only on a closed lesson (teamsPracticePass.mjs).
  const excusedRows = closed ? unit.excused || [] : (provisionalUnit?.excused || []).filter((row) => passIds.has(row.studentId) || passVerdicts.has(row.studentId));
  const dueDate = teamsDay(assignment.dueAt || assignment.dueDate || unit.ordinaryDeadline, timeZone);
  // THE LAST DAY WORK COUNTS, when a late window runs past the due date
  // (owner 2026-12-04): the student's card treats the work as open until
  // then. Sent only when it is later than the due date; TEAMS never sees it.
  const closesOn = unit.ordinaryDeadline !== null && unit.ordinaryDeadline !== undefined ? teamsDay(unit.ordinaryDeadline, timeZone) : '';
  return {
    key: unit.key,
    classId: unit.classId,
    // Every TEAMS section the class is linked to (an inclusion class is two);
    // the engine routes each student by the TEAMS roster.
    teamsSectionRefs: Array.isArray(teamsSectionRefs) ? teamsSectionRefs : [teamsSectionRef].filter(Boolean),
    name: teamsAssignmentName(unit.assignmentTitle, label),
    category: category || teamsDefaultCategory({ assignment, sectionKey: unit.sectionKey }),
    assignedDate: teamsDay(assignment.assignedAt || assignment.startAt || assignment.createdAt, timeZone),
    dueDate,
    ...(closesOn && dueDate && closesOn > dueDate ? { closesOn } : {}),
    closed,
    countedWeight,
    rows: (closed ? unit.allRows : provisionalRows || []).map((row) => ({
      studentId: row.studentId,
      sisStudentId: text(row.sisStudentId),
      grade: Math.max(0, Math.min(100, Math.round(Number(row.grade)))),
      ...(verdicts.has(row.studentId) && Math.round(Number(row.grade)) === 0 ? { verdict: true } : {}),
      ...(passGrades.has(row.studentId) ? { passGrade: passGrades.get(row.studentId) } : {}),
      ...(passVerdicts.has(row.studentId) ? { passVerdict: true } : teacherMark(row.studentId)),
    })),
    withheld: closed ? (unit.withheld || []).map(person) : [],
    excused: excusedRows.map(excusedPerson),
    // Recovery held, no finalized grade, needs review. A district-ID problem
    // is left out: its ID cannot address a TEAMS row safely.
    unresolved: closed
      ? (unit.problems || []).filter((row) => !ROSTER_ID_REASONS.has(row.reason)).map(person)
      : [],
  };
};

// A moment after every deadline: "the grade if it were final now". Used only
// for open-lesson scores posted at #Count 0, never as a final grade.
const PROVISIONAL_NOW = Date.UTC(9999, 0, 1);

/**
 * Every TEAMS sync target for one class: one per lesson section (Warm-Up,
 * Classwork, Practice, DOL) or whole assignment, built from the same
 * projection Grade Transfer exports from. Closed lessons carry final grades;
 * open lessons carry each student's current grade as a provisional row.
 * `dueOnOrAfter` (YYYY-MM-DD) keeps the set to the current marking period.
 * The server checks every row against the class roster again before keeping
 * it (functions/shared/teamsSyncServer.mjs normalizeTeamsTargets).
 *
 * Only this class's lessons are projected, only those `includeAssignment`
 * keeps, and the "if it were final now" pass only for a lesson with a part
 * still open: a closed part never reads it. The targets are the ones two
 * passes over every class and lesson gave, which took over a second for a
 * teacher with 7 classes (tests/platform/teamsSyncTargetsOneClass.test.mjs
 * compares the two).
 *
 * `currentUnits`: the units of a pass already made at `now` over these same
 * records (Grade Export keeps one for its own list, of every class; only this
 * class's are read). Given, the pass at `now` is not made again. Only what Grade Export shows uses it; what
 * is sent ("Send now", the extension) is always projected at the click.
 */
export const buildTeamsSyncTargets = ({
  classId, classes = [], assignments = [], students = [], teacherEmail = '', isRootAdmin = false,
  snapshots = [], practicePasses = new Set(), now = Date.now(), dueOnOrAfter = '', timeZone = 'America/Chicago',
  resolveStudentFinalDeadline,
  // (assignment) => boolean: e.g. "in the current marking period". Absent: all.
  includeAssignment = null,
  currentUnits = null,
  // The teacher's Daily or Test per lesson section (the class's stored
  // `categories`, getTeamsSyncMirror). The server applies the same choice
  // again wherever targets are stored, so none given changes nothing sent.
  categories = null,
} = {}) => {
  const options = { classes, assignments, students, teacherEmail, isRootAdmin, snapshots, practicePasses, ...(resolveStudentFinalDeadline ? { resolveStudentFinalDeadline } : {}) };
  const byId = new Map((assignments || []).map((assignment) => [assignment.id, assignment]));
  const included = (assignmentId) => typeof includeAssignment !== 'function' || includeAssignment(byId.get(assignmentId) || null);
  const wanted = ({ classRecord, assignment }) => classRecord.classId === classId && included(assignment.id);
  const partsOf = (unit) => unit.sectionUnits || [unit];
  // A list handed in may hold every class's units: keep this class's, so
  // one class's targets never carry another's students.
  let current = Array.isArray(currentUnits) ? currentUnits.filter((unit) => unit.classId === classId) : null;
  let pass = null;
  if (!current) {
    pass = createGradeTransferProjection({ ...options, now });
    current = pass.pairs.filter(wanted).map(pass.projectPair);
  }
  // A Unit Test's Review is its own target, right after its Test
  // (gradeTransferProjection.js projectReview). The Test's unit is untouched.
  const testCycleIds = new Set(current.filter((unit) => isTestCycleAssignment(byId.get(unit.assignmentId))).map((unit) => unit.assignmentId));
  if (testCycleIds.size) {
    pass ||= createGradeTransferProjection({ ...options, now });
    const reviews = new Map(pass.pairs
      .filter((pair) => wanted(pair) && testCycleIds.has(pair.assignment.id))
      .map((pair) => [pair.assignment.id, pass.projectReview(pair)])
      .filter(([, unit]) => unit));
    if (reviews.size) current = current.flatMap((unit) => (reviews.has(unit.assignmentId) && !unit.sectionUnits ? [unit, reviews.get(unit.assignmentId)] : [unit]));
  }
  // The lessons with a part not yet closed: only they read "final now" grades.
  const closedAt = (part) => part.ordinaryDeadline !== null && part.ordinaryDeadline !== undefined && now >= part.ordinaryDeadline;
  const open = new Set(current.filter((unit) => partsOf(unit).some((part) => !closedAt(part))).map((unit) => unit.assignmentId));
  const finalNow = createGradeTransferProjection({ ...options, now: PROVISIONAL_NOW });
  const provisional = new Map(finalNow.pairs
    .filter((pair) => wanted(pair) && open.has(pair.assignment.id))
    .flatMap((pair) => [finalNow.projectPair(pair), ...(testCycleIds.has(pair.assignment.id) ? [finalNow.projectReview(pair)].filter(Boolean) : [])])
    .flatMap((unit) => partsOf(unit).map((part) => [part.key, part])));
  const built = current
    .flatMap(partsOf)
    .filter((part) => part.ordinaryDeadline !== null && part.ordinaryDeadline !== undefined)
    .filter((part) => included(part.assignmentId))
    .map((part) => teamsTargetFromTransferUnit({
      unit: part,
      assignment: byId.get(part.assignmentId) || {},
      students,
      provisionalRows: provisional.get(part.key)?.allRows || [],
      provisionalVerdictStudentIds: provisional.get(part.key)?.verdictStudentIds || [],
      provisionalUnit: provisional.get(part.key) || null,
      now,
      timeZone,
    }))
    .filter((target) => !dueOnOrAfter || target.dueDate >= dueOnOrAfter)
    // The server links the TEAMS sections; a target names none of its own.
    .map(({ teamsSectionRefs: _sections, ...target }) => target);
  return applyTeamsCategories(built, categories);
};

/**
 * The same targets, built on the server from the records Grade Export reads
 * in the browser (the scheduled publish, functions/lib/teamsSyncScheduledTargets.js).
 * Each input is assembled the way the teacher's screen assembles it, so a
 * scheduled publish sends what pressing "Send now" would:
 *
 *   assignments    this class's, with each student's private controls merged
 *                  in (teacherClassControls.js projectTeacherAssignments)
 *   students       grades/{id} records of the class, plus the teacher's
 *                  whole roster (grades where assignedTeacherEmail, district
 *                  ID and class only) for the shared-district-ID check
 *   snapshots      Grade Transfer's export history (listGradeTransferState)
 *   practicePasses redeemed Practice Pass rewards (listGradeTransferState)
 *   marking period the current one (settings/gradingPeriods)
 */
export const buildTeamsSyncTargetsFromRecords = ({
  classId, classRecord = {}, assignmentDocs = [], studentDocs = [], rosterStudentDocs = [], snapshotDocs = [], redemptionDocs = [],
  controlDocs = [], gradingPeriodSettings = {}, now = Date.now(),
  // teamsSyncClasses/{classId}.categories: the teacher's Daily or Test.
  categories = null,
} = {}) => {
  const byAssignment = {};
  (controlDocs || []).forEach((record) => {
    const assignmentId = text(record?.assignmentId);
    const studentId = text(record?.studentId);
    if (!assignmentId || !studentId || text(record?.classId) !== classId) return;
    (byAssignment[assignmentId] ||= {})[studentId] = record;
  });
  const assignments = (assignmentDocs || []).filter((entry) => entry?.id).map((entry) => teacherAssignmentView(entry, byAssignment[entry.id] || {}));
  const practicePasses = new Set((redemptionDocs || [])
    .filter((entry) => entry?.rewardCode === 'practicePass' && entry?.status === 'redeemed')
    .map((entry) => `${text(entry.studentId)}__${text(entry.classId)}__${text(entry.assignmentId)}`)
    .filter((key) => !key.startsWith('__')));
  const settings = normalizeGradingPeriodSettings(gradingPeriodSettings || {});
  // Grade Export holds the teacher's whole roster, and a district ID two of
  // those students carry holds both back in every class
  // (projectGradeTransferUnits sharedSisStudentIds). The roster rides along
  // for that check only: each unit still lists this class's students alone.
  const students = new Map();
  [...(studentDocs || []), ...(rosterStudentDocs || [])].forEach((student) => {
    const id = text(student?.id);
    if (id && !students.has(id)) students.set(id, student);
  });
  return buildTeamsSyncTargets({
    classId,
    classes: [{ ...classRecord, classId }],
    assignments,
    students: [...students.values()],
    teacherEmail: text(classRecord.teacherOfRecord).toLowerCase(),
    snapshots: snapshotDocs || [],
    practicePasses,
    now,
    includeAssignment: (assignment) => resolveAssignmentGradingPeriod(assignment, settings).isCurrent,
    categories,
  });
};
