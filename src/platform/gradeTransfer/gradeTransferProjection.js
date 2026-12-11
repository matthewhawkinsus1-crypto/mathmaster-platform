import { assignmentIsForStudent } from '../../assignmentLifecycle.js';
import { isTestCycleAssignment } from '../assessment/testCycle.js';
import { projectCurrentAssignmentContent } from '../assignments/currentContentProjection.js';
import {
  canonicalPresentedAssignmentGrade,
  canonicalPresentedSectionGrade,
  recoveryHoldFor,
  sectionNotRequiredForStudent,
} from '../grading/canonicalGradeProjection.js';
import {
  canonicalTestCycleReviewGrade, TEST_CYCLE_REVIEW_SECTION, testCycleReviewExcusal, testCycleReviewTargetIndices,
} from '../grading/testCycleReviewGrade.js';
import { practicePassTeamsAssignmentGrade } from '../grading/practicePassTeamsGrade.js';
import { SECTION_GRADE_KEYS } from '../teacher/gradeEvidence.js';
import { resolveStudentFinalDeadlineFromAssignment } from './studentDeadlineResolver.js';
import { authorizedGradeTransferClasses, gradeTransferRoster } from './gradeTransferScope.js';
import { buildTransferUnit, SECTION_TRANSFER_LABELS, sharedSisStudentIds, TRANSFER_STATE } from './gradeTransferModel.js';

const snapshotTime = (value) => typeof value?.toMillis === 'function' ? value.toMillis() : new Date(value || 0).getTime();
const newestFirst = (left, right) => snapshotTime(right.createdAt) - snapshotTime(left.createdAt);

const lessonSectionKeys = (assignment) => {
  if (isTestCycleAssignment(assignment)) return [];
  const roles = new Set(
    projectCurrentAssignmentContent(assignment).entries
      .map((entry) => entry.logicalRole)
      .filter(Boolean),
  );

  // Only split a pure lesson assignment into Warm-Up/Classwork/Practice/DOL.
  // If a supported V5 assignment mixes in an assessment role (for example
  // quiz/test), keep the established whole-assignment export so no evidence
  // is silently dropped from the TEAMS package.
  if ([...roles].some((role) => !SECTION_GRADE_KEYS.includes(role))) return [];

  return SECTION_GRADE_KEYS.filter((key) => roles.has(key));
};

const dedupePeople = (rows = []) => {
  const seen = new Set();
  return rows.filter((row) => {
    const key = `${row.studentId || ''}|${row.reason || ''}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

const aggregateSectionState = (sectionUnits) => {
  const states = new Set(sectionUnits.map((unit) => unit.state));
  if (states.has(TRANSFER_STATE.ROSTER_ID_PROBLEM)) return TRANSFER_STATE.ROSTER_ID_PROBLEM;
  if (states.has(TRANSFER_STATE.REVIEW_REQUIRED)) return TRANSFER_STATE.REVIEW_REQUIRED;
  if (states.has(TRANSFER_STATE.UPDATE_REQUIRED)) return TRANSFER_STATE.UPDATE_REQUIRED;
  if (states.has(TRANSFER_STATE.EXPORTED)) return TRANSFER_STATE.EXPORTED;
  if (states.has(TRANSFER_STATE.READY_TO_EXPORT)) return TRANSFER_STATE.READY_TO_EXPORT;
  if (states.has(TRANSFER_STATE.WAITING_ON_EXTENDED_STUDENTS)) return TRANSFER_STATE.WAITING_ON_EXTENDED_STUDENTS;
  if (sectionUnits.every((unit) => [TRANSFER_STATE.UPLOAD_CONFIRMED, TRANSFER_STATE.NO_TRANSFER_REQUIRED].includes(unit.state))) {
    return TRANSFER_STATE.UPLOAD_CONFIRMED;
  }
  return TRANSFER_STATE.WAITING_FOR_FINALIZATION;
};

const aggregateSectionUnits = (sectionUnits) => {
  const first = sectionUnits[0];
  const rows = sectionUnits.flatMap((unit) => unit.rows || []);
  const allRows = sectionUnits.flatMap((unit) => unit.allRows || []);
  const verdictStudentIds = [...new Set(sectionUnits.flatMap((unit) => unit.verdictStudentIds || []))];
  const practicePassStudentIds = [...new Set(sectionUnits.flatMap((unit) => unit.practicePassStudentIds || []))];
  const withheld = dedupePeople(sectionUnits.flatMap((unit) => unit.withheld || []));
  const problems = dedupePeople(sectionUnits.flatMap((unit) => unit.problems || []));
  const excused = dedupePeople(sectionUnits.flatMap((unit) => unit.excused || []));
  return {
    ...first,
    key: first.assignmentKey,
    sectionKey: '',
    sectionLabel: '',
    sectionUnits,
    sectionCount: sectionUnits.length,
    state: aggregateSectionState(sectionUnits),
    rows,
    allRows,
    verdictStudentIds,
    // Read from each section unit by the TEAMS sync; the aggregate only
    // carries them along (a split lesson has no whole-lesson raise).
    practicePassStudentIds,
    practicePassVerdictStudentIds: [...new Set(sectionUnits.flatMap((unit) => unit.practicePassVerdictStudentIds || []))],
    practicePassRaises: [],
    withheld,
    problems,
    excused,
    exportKind: sectionUnits.some((unit) => unit.exportKind === 'delta') ? 'delta' : 'initial',
    finalizedCount: Math.max(0, ...sectionUnits.map((unit) => Number(unit.finalizedCount) || 0)),
    extensionCount: withheld.length,
    changedCount: sectionUnits.reduce((sum, unit) => sum + (Number(unit.changedCount) || 0), 0),
  };
};

/**
 * One projection pass, a lesson of a class at a time.
 *
 * `pairs` lists every class and assignment the pass covers, in the order
 * projectGradeTransferUnits returns their units; `projectPair(pair)` builds
 * one. Every pair is judged at the same `now` and shares the pass's memos, so
 * building them one by one, in any order, some now and some later, gives the
 * units projectGradeTransferUnits gives. Grade Export builds them between the
 * teacher's clicks (gradeTransferUnitsJob.js) instead of all at once: with 7
 * classes of 36 lessons the whole pass took 0.6 s on the teacher's Chromebook.
 */
/** A test cycle whose policy keeps it out of the gradebook (testCyclePolicy.mjs testCycleKeepsOutOfGradebook, read inline: no import on this path). */
const keptOutOfGradebook = (assignment) => String(assignment?.assessmentPolicy?.mode || '') === 'testCycle'
  && String(assignment?.assessmentPolicy?.gradebook || '').trim() === 'none';

export const createGradeTransferProjection = ({
  classes = [], assignments = [], students = [], teacherEmail = '', isRootAdmin = false,
  snapshots = [], practicePasses = new Set(), resolveStudentFinalDeadline = resolveStudentFinalDeadlineFromAssignment,
  // The moment finality is judged at. Grade Transfer uses the present; the
  // TEAMS sync also asks "what would each student's grade be if it were final
  // now" to post open-lesson scores at #Count 0 (buildTeamsSyncTargets).
  now = Date.now(),
} = {}) => {
  const authorizedClasses = authorizedGradeTransferClasses({ classes, teacherEmail, isRootAdmin });
  // Across every student this teacher holds, not one class: two children
  // under one district ID collide in TEAMS whichever files they travel in.
  const sharedDistrictIds = sharedSisStudentIds(students);
  // Each student's split of each lesson into sections, computed once for this
  // pass (canonicalGradeProjection.js sectionSplitFor), not once per section.
  const sectionMemo = new Map();
  // Each student's final deadline for each lesson, resolved once for this pass
  // (it is the same for every section of the lesson), keyed by the exact
  // records it was asked about.
  const deadlineMemo = new Map();
  const resolveDeadlineOnce = (args = {}) => {
    const { student, assignment, classRecord } = args;
    if (!student || typeof student !== 'object' || !assignment || typeof assignment !== 'object') return resolveStudentFinalDeadline(args);
    if (!deadlineMemo.has(student)) deadlineMemo.set(student, new Map());
    const byStudent = deadlineMemo.get(student);
    if (!byStudent.has(assignment)) byStudent.set(assignment, new Map());
    const byAssignment = byStudent.get(assignment);
    if (!byAssignment.has(classRecord)) byAssignment.set(classRecord, resolveStudentFinalDeadline(args));
    return byAssignment.get(classRecord);
  };
  const pairs = authorizedClasses.flatMap((classRecord) => assignments
    .filter((assignment) => assignmentIsForStudent(assignment, { classId: classRecord.classId, classPeriod: classRecord.period }))
    // A test cycle kept out of the gradebook (`gradebook: "none"`, the pilot report's start and end checks:
    // functions/shared/testCyclePolicy.mjs) is in no grade file and no district gradebook, its Review included.
    .filter((assignment) => !keptOutOfGradebook(assignment))
    .map((assignment) => ({ classRecord, assignment })));
  const projectPair = ({ classRecord, assignment }) => {
    const eligible = gradeTransferRoster({ students, classes: authorizedClasses, classId: classRecord.classId });
    const sectionKeys = lessonSectionKeys(assignment);
    if (!sectionKeys.length) {
      const history = snapshots
        .filter((item) => item.classId === classRecord.classId && item.assignmentId === assignment.id && !item.sectionKey)
        .sort(newestFirst);
      return buildTransferUnit({
        classRecord,
        assignment,
        now,
        students: eligible,
        projectCanonicalGrade: canonicalPresentedAssignmentGrade,
        projectPracticePassGrade: practicePassTeamsAssignmentGrade,
        hasAuthoritativePracticePass: ({ student }) => practicePasses.has(`${student.id}__${classRecord.classId}__${assignment.id}`),
        // A held Practice-based Recovery: the whole grade is not settled.
        recoveryHeldFor: ({ student }) => Boolean(recoveryHoldFor({ student, assignment })),
        resolveStudentFinalDeadline: resolveDeadlineOnce,
        sharedDistrictIds,
        confirmedSnapshots: history.filter((item) => item.uploadConfirmedAt),
        latestExport: history[0],
      });
    }

    const sectionUnits = sectionKeys.map((sectionKey) => {
      const history = snapshots
        .filter((item) => item.classId === classRecord.classId
          && item.assignmentId === assignment.id
          && item.sectionKey === sectionKey)
        .sort(newestFirst);
      return buildTransferUnit({
        classRecord,
        assignment,
        now,
        students: eligible,
        sectionKey,
        sectionLabel: SECTION_TRANSFER_LABELS[sectionKey],
        projectCanonicalGrade: (args) => canonicalPresentedSectionGrade({ ...args, sectionKey, memo: sectionMemo }),
        hasAuthoritativePracticePass: ({ student }) => practicePasses.has(`${student.id}__${classRecord.classId}__${assignment.id}`),
        // The canonical grades above already read each student's own
        // required items (a reduced-item-count accommodation shrinks the
        // denominator, never adds zeros); this only names the degenerate
        // case where a section holds none of them.
        isSectionNotRequired: ({ student, practicePassRedeemed }) => sectionNotRequiredForStudent({
          student, assignment, sectionKey, practicePassRedeemed, memo: sectionMemo,
        }),
        // A held Practice-based Recovery holds its own section's row only.
        recoveryHeldFor: ({ student }) => Boolean(recoveryHoldFor({ student, assignment, sectionKey })),
        resolveStudentFinalDeadline: resolveDeadlineOnce,
        sharedDistrictIds,
        confirmedSnapshots: history.filter((item) => item.uploadConfirmedAt),
        latestExport: history[0],
      });
    });

    return aggregateSectionUnits(sectionUnits);
  };
  /*
   * A UNIT TEST'S REVIEW, ITS OWN UNIT (owner 2026-12-07). Only the TEAMS
   * sync asks for it (teamsSync.js buildTeamsSyncTargets): `projectPair`
   * above, Grade Transfer's file and the Test's unit are exactly what they
   * were. Null for anything but a Test Cycle with a required Review.
   *
   * Key `${classId}__${assignmentId}__review`, label Review. It closes when
   * the assignment does (its late due date, then each student's own
   * extension, as every unit here): the Review has no deadline of its own,
   * and a student who missed the Test still works on it to unlock the
   * Retest, so the Test's class-time window is not its end. No Practice
   * Pass and no Recovery apply to it.
   */
  const projectReview = ({ classRecord, assignment }) => {
    if (!testCycleReviewTargetIndices(assignment).length) return null;
    const eligible = gradeTransferRoster({ students, classes: authorizedClasses, classId: classRecord.classId });
    const history = snapshots
      .filter((item) => item.classId === classRecord.classId && item.assignmentId === assignment.id && item.sectionKey === TEST_CYCLE_REVIEW_SECTION)
      .sort(newestFirst);
    return buildTransferUnit({
      classRecord,
      assignment,
      now,
      students: eligible,
      sectionKey: TEST_CYCLE_REVIEW_SECTION,
      sectionLabel: 'Review',
      projectCanonicalGrade: canonicalTestCycleReviewGrade,
      excusalFor: testCycleReviewExcusal,
      resolveStudentFinalDeadline: resolveDeadlineOnce,
      sharedDistrictIds,
      confirmedSnapshots: history.filter((item) => item.uploadConfirmedAt),
      latestExport: history[0],
    });
  };
  return { authorizedClasses, authorizedClassIds: authorizedClasses.map((entry) => entry.classId), now, pairs, projectPair, projectReview };
};

/** One projection shared by Grade Transfer and the Action Center. */
export const projectGradeTransferUnits = (options = {}) => {
  const { authorizedClasses, authorizedClassIds, pairs, projectPair } = createGradeTransferProjection(options);
  return { authorizedClasses, authorizedClassIds, units: pairs.map(projectPair) };
};

export { newestFirst };
// For screens that need Grade Transfer's class scope without a first-load file
// of its own (DisciplineTracker.jsx).
export { authorizedGradeTransferClasses, gradeTransferRoster };
