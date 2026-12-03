// The teacher-workflow harness's school (tests/browser/teacherWorkflow/fixture.js)
// as the records Grade Export holds: classes, assignments, students and export
// history. `scale: true` is one teacher's real load
// (gradeExportScaleFixture.js): 7 classes, 165 students, 36 lessons a class.
import assert from 'node:assert/strict';
import { isDeepStrictEqual } from 'node:util';

import { buildTeacherWorkflowFixture, TEACHER_EMAIL } from '../../browser/teacherWorkflow/fixture.js';

class Timestamp {
  constructor(ms) { this.ms = ms; }
  static fromMillis(ms) { return new Timestamp(ms); }
  toMillis() { return this.ms; }
  toDate() { return new Date(this.ms); }
}

// A Wednesday at 11:00 in Chicago, in session (schoolClock.mjs).
export const SCHOOL_NOW = Date.parse('2026-12-02T17:00:00Z');

export const gradeExportSchool = ({ scale = false, now = SCHOOL_NOW, query = '' } = {}) => {
  const params = new URLSearchParams(`${scale ? 'gradeExport=scale' : ''}${query}`);
  const fixture = buildTeacherWorkflowFixture({ now, Timestamp, params });
  const records = (prefix) => Object.entries(fixture)
    .filter(([path]) => path.startsWith(prefix) && path.split('/').length === 2)
    .map(([path, data]) => ({ id: path.split('/')[1], ...data }));
  return {
    now,
    teacherEmail: TEACHER_EMAIL,
    classes: records('classes/').map((entry) => ({ ...entry, classId: entry.id })),
    assignments: records('assignments/'),
    students: records('grades/'),
    snapshots: records('gradeTransferSnapshots/'),
  };
};

/** projectGradeTransferUnits's own argument for that school. */
export const projectionOptions = (school, extra = {}) => ({
  classes: school.classes,
  assignments: school.assignments,
  students: school.students,
  teacherEmail: school.teacherEmail,
  snapshots: school.snapshots,
  practicePasses: new Set(),
  now: school.now,
  ...extra,
});

/**
 * Two long lists of records (units, TEAMS targets) are the same, strictly and
 * deeply. Use this, not assert.deepEqual: when lists this size differ,
 * deepEqual builds a line-by-line diff of both, which took 5.5 GB and the
 * machine with it (2026-12-03). This names the first record and field that
 * differ, and nothing more.
 */
export const assertSameRecords = (actual, expected, label = 'records') => {
  if (isDeepStrictEqual(actual, expected)) return;
  const brief = (value) => String(JSON.stringify(value)).slice(0, 200);
  const at = Array.from({ length: Math.max(actual.length, expected.length) }, (_, index) => index)
    .find((index) => !isDeepStrictEqual(actual[index], expected[index]));
  const [got, want] = [actual[at] || {}, expected[at] || {}];
  const field = [...new Set([...Object.keys(got), ...Object.keys(want)])].find((key) => !isDeepStrictEqual(got[key], want[key]));
  assert.fail(`${label}: ${actual.length} records, expected ${expected.length}; first difference at ${at} (${got.key} / ${want.key}), ${field}: ${brief(got[field])} is not ${brief(want[field])}`);
};
