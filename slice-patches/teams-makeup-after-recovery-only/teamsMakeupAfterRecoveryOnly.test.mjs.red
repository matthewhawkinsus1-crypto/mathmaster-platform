// A TEACHER'S MAKE-UP ON A PART NEVER DONE: TWO STUDENTS SIDE BY SIDE.
//
// Both left the Classwork of a closed lesson undone, and both then finished the
// make-up the teacher put on it (a rule that raises, up to 70). One had done
// nothing else on the lesson; the other had done only the Warm-Up Recovery.
// The targets come from the publish's own builder. Made-up students.
import assert from 'node:assert/strict';
import test from 'node:test';

import { applyTeamsMakeupRules } from '../../functions/shared/teamsMakeupRules.mjs';
import { teamsMakeupKey } from '../../functions/shared/teamsSyncServer.mjs';
import { projectGradeTransferUnits } from '../../src/platform/gradeTransfer/gradeTransferProjection.js';

const CLASS = 'alg1p1';
const SECTION = '15001/05';
const TEACHER = 'teacher@example.test';
const KEY = `${CLASS}__a1__classwork`;
const LESSON = {
  id: 'a1', schemaVersion: 5, assignedClassIds: [CLASS], releaseAt: '2026-11-09T14:00:00Z', dueAt: '2026-11-13T22:00:00Z', lateDueAt: '2026-11-20T22:00:00Z',
  sections: ['warmup', 'classwork'].map((role) => ({ role, questions: [{ id: `${role}-1` }] })),
};
const student = (id, sisStudentId, extra = {}) => ({ id, sisStudentId, classId: CLASS, gradesByAssignment: {}, ...extra });
const DID_NOTHING = student('u-ben', '150002');
const RECOVERY_ONLY = student('u-ada', '150001', { sectionRecoveryByAssignment: { a1: { warmup: { schemaVersion: 1, section: 'warmup', status: 'completed', type: 'recovery', rawScore: 80, cap: 90, opportunitiesUsed: 1 } } } });
const classState = {
  sections: [{ sectionRef: SECTION, label: '' }], columnMap: { [`${KEY}@${SECTION}`]: 'C' },
  makeupRules: { [teamsMakeupKey(SECTION, 'C')]: { effect: 'raise', options: [{ assignmentId: 'm1', section: '', title: 'Make-up 1' }], need: 1, cap: 70, at: '2026-12-01T00:00:00Z', by: TEACHER } },
};
const published = (key, name, dueDate, extra) => ({ key, classId: CLASS, name, category: 'Daily', dueDate, closed: true, countedWeight: 1, rows: [], withheld: [], excused: [], unresolved: [], ...extra });

/** What Sync would send for the Classwork: { studentId: grade }, a student with nothing to send left out. */
const classworkSent = (students) => {
  const { units } = projectGradeTransferUnits({ classes: [{ classId: CLASS, teacherOfRecord: TEACHER }], assignments: [LESSON], students, teacherEmail: TEACHER, now: Date.parse('2026-12-03T18:00:00Z') });
  const unit = units.flatMap((entry) => entry.sectionUnits || [entry]).find((entry) => entry.sectionKey === 'classwork');
  assert.deepEqual(unit.allRows, [], 'neither student has a Classwork grade of their own');
  const { targets } = applyTeamsMakeupRules({
    classId: CLASS, classState,
    targets: [
      published(KEY, 'Lesson 1 - Classwork', '2026-11-13', { unresolved: unit.problems.map(({ studentId, reason }) => ({ studentId, sisStudentId: students.find((entry) => entry.id === studentId).sisStudentId, reason })) }),
      published(`${CLASS}__m1`, 'Make-up 1', '2026-12-01', { rows: students.map(({ id, sisStudentId }) => ({ studentId: id, sisStudentId, grade: 95 })) }),
    ],
  });
  return Object.fromEntries(targets.find((target) => target.key === KEY).rows.map((row) => [row.studentId, row.grade]));
};

test('both finished the teacher\'s make-up: both get its score on the part they had not done', () => {
  assert.deepEqual(classworkSent([DID_NOTHING, RECOVERY_ONLY]), { 'u-ben': 70, 'u-ada': 70 });
});
