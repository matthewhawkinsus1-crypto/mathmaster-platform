// What is sent to TEAMS did not change when Grade Export stopped projecting
// every class to build one class's targets (owner, 2026-12-02: Grade Export
// "sluggish and unresponsive").
//
// buildTeamsSyncTargets used to make two passes over every class and every
// lesson, and keep one class's part. It now projects that class's lessons, of
// the marking period asked for, and makes the "if it were final now" pass only
// for a lesson with a part still open. `twoPassTargets` below is the old
// builder, word for word, on the whole-school projection: the targets must be
// the same for every class, at every moment tried, in the harness's school
// and in one teacher's real load.

import assert from 'node:assert/strict';
import test from 'node:test';

import { projectGradeTransferUnits } from '../../src/platform/gradeTransfer/gradeTransferProjection.js';
import { buildTeamsSyncTargets, teamsTargetFromTransferUnit } from '../../src/platform/gradeTransfer/teamsSync.js';
import { resolveAssignmentGradingPeriod } from '../../src/platform/student/gradingPeriods.js';
import { assertSameRecords, gradeExportSchool, projectionOptions, SCHOOL_NOW } from './helpers/gradeExportSchool.mjs';

const DAY = 24 * 60 * 60 * 1000;
const PROVISIONAL_NOW = Date.UTC(9999, 0, 1);

// The builder as it was before this change (teamsSync.js at 36251df9d).
const twoPassTargets = ({ classId, now, includeAssignment = null, dueOnOrAfter = '', timeZone = 'America/Chicago', ...options }) => {
  const current = projectGradeTransferUnits({ ...options, now }).units.filter((unit) => unit.classId === classId);
  const provisional = new Map(projectGradeTransferUnits({ ...options, now: PROVISIONAL_NOW }).units
    .filter((unit) => unit.classId === classId)
    .flatMap((unit) => (unit.sectionUnits || [unit]).map((part) => [part.key, part])));
  const byId = new Map((options.assignments || []).map((assignment) => [assignment.id, assignment]));
  return current
    .flatMap((unit) => unit.sectionUnits || [unit])
    .filter((part) => part.ordinaryDeadline !== null && part.ordinaryDeadline !== undefined)
    .filter((part) => typeof includeAssignment !== 'function' || includeAssignment(byId.get(part.assignmentId) || null))
    .map((part) => teamsTargetFromTransferUnit({
      unit: part,
      assignment: byId.get(part.assignmentId) || {},
      students: options.students,
      provisionalRows: provisional.get(part.key)?.allRows || [],
      now,
      timeZone,
    }))
    .filter((target) => !dueOnOrAfter || target.dueDate >= dueOnOrAfter)
    .map(({ teamsSectionRefs: _sections, ...target }) => target);
};

const currentPeriod = (assignment) => resolveAssignmentGradingPeriod(assignment, { currentPeriodId: 'mp2', periods: [{ id: 'mp1', label: '1st', order: 1 }, { id: 'mp2', label: '2nd', order: 2 }] }).isCurrent;

test('one class\'s targets are the ones two passes over the whole school gave, at any moment', () => {
  const school = gradeExportSchool();
  // Now; before anything was due; after everything closed; and the minute a deadline passes.
  const moments = [SCHOOL_NOW, SCHOOL_NOW - 60 * DAY, SCHOOL_NOW + 60 * DAY, SCHOOL_NOW + 5 * DAY, SCHOOL_NOW - 2 * DAY];
  let compared = 0;
  for (const now of moments) {
    for (const { classId } of school.classes) {
      for (const includeAssignment of [null, currentPeriod]) {
        const options = { ...projectionOptions(school, { now }), classId, includeAssignment };
        const built = buildTeamsSyncTargets(options);
        assertSameRecords(built, twoPassTargets(options), `${classId} at ${new Date(now).toISOString()}`);
        compared += built.length;
      }
    }
  }
  assert.ok(compared > 100, `the school has targets to compare (${compared})`);
});

test('the same holds for one teacher\'s real load, with open and closed lessons and a marking-period filter', () => {
  const school = gradeExportSchool({ scale: true });
  for (const classId of ['c-alg1-p1', 'c-lab-p3']) {
    const options = { ...projectionOptions(school), classId, includeAssignment: currentPeriod };
    const built = buildTeamsSyncTargets(options);
    assertSameRecords(built, twoPassTargets(options), classId);
    assert.ok(built.some((target) => target.closed && target.rows.length), 'closed lessons carry final grades');
    assert.ok(built.some((target) => !target.closed && target.rows.length), 'open lessons carry provisional scores');
    assert.ok(built.length >= 100, `${classId} has a real number of lesson sections (${built.length})`);
  }
});

test('a due-date floor and a student held back are carried as before', () => {
  const school = gradeExportSchool();
  const options = { ...projectionOptions(school), classId: 'c-alg2-p3', dueOnOrAfter: '2026-11-25' };
  assertSameRecords(buildTeamsSyncTargets(options), twoPassTargets(options), 'due-date floor');
  // A student with no district ID is unresolved or left out exactly as before.
  const students = school.students.map((student, index) => (index % 3 === 0 ? { ...student, id: `account-${index}`, sisStudentId: '' } : student));
  const withProblems = { ...projectionOptions({ ...school, students }), classId: 'c-alg2-p3' };
  assertSameRecords(buildTeamsSyncTargets(withProblems), twoPassTargets(withProblems), 'students held back');
});

test('what Grade Export shows is built from the list it already made, and is the same targets', () => {
  const school = gradeExportSchool({ scale: true });
  const options = projectionOptions(school);
  // The screen's own list: every class, judged at one moment.
  const { units } = projectGradeTransferUnits(options);
  for (const classId of ['c-alg1-p1', 'c-alg2-p3']) {
    const sent = buildTeamsSyncTargets({ ...options, classId, includeAssignment: currentPeriod });
    const shown = buildTeamsSyncTargets({ ...options, classId, includeAssignment: currentPeriod, currentUnits: units });
    assertSameRecords(shown, sent, classId);
    assert.ok(shown.length && shown.every((target) => target.classId === classId), 'and only this class\'s, from a list of every class');
  }
});
