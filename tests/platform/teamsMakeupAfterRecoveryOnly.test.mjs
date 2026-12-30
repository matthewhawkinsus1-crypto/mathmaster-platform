// A TEACHER'S MAKE-UP ON A PART NEVER DONE: TWO STUDENTS SIDE BY SIDE.
//
// Both left the Classwork of a closed lesson undone, and both then finished the
// make-up the teacher put on it (a rule that raises, up to 70). One had done
// nothing else on the lesson; the other had done only the Warm-Up Recovery.
// The second got nothing from it between 28 December 2026 and this test's mend.
// The targets come from the publish's own builder. Made-up students.
import assert from 'node:assert/strict';
import test from 'node:test';

import { applyTeamsMakeupRules, isTeamsPartNeverDone, TEAMS_NO_GRADE_REASON, TEAMS_RECOVERY_ONLY_REASON } from '../../functions/shared/teamsMakeupRules.mjs';
import { planTeamsTarget, TEAMS_CELL_STATUS } from '../../functions/shared/teamsSyncEngine.mjs';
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

const BOTH = [DID_NOTHING, RECOVERY_ONLY];
/** The publish's rows and problems for the Classwork, with the make-up beside it as `makeup` says. */
const raised = ({ makeup = { rows: BOTH.map((who) => ({ studentId: who.id, sisStudentId: who.sisStudentId, grade: 95 })) }, state = {} } = {}) => {
  const { units } = projectGradeTransferUnits({ classes: [{ classId: CLASS, teacherOfRecord: TEACHER }], assignments: [LESSON], students: BOTH, teacherEmail: TEACHER, now: Date.parse('2026-12-03T18:00:00Z') });
  const unit = units.flatMap((entry) => entry.sectionUnits || [entry]).find((entry) => entry.sectionKey === 'classwork');
  assert.deepEqual(unit.allRows, [], 'neither student has a Classwork grade of their own');
  const sisOf = (id) => BOTH.find((entry) => entry.id === id).sisStudentId;
  const result = applyTeamsMakeupRules({
    classId: CLASS, classState: { ...classState, ...state },
    targets: [
      published(KEY, 'Lesson 1 - Classwork', '2026-11-13', { unresolved: unit.problems.map(({ studentId, reason }) => ({ studentId, sisStudentId: sisOf(studentId), reason })) }),
      ...(makeup ? [published(`${CLASS}__m1`, 'Make-up 1', '2026-12-01', makeup)] : []),
    ],
  });
  return { ...result, classwork: result.targets.find((target) => target.key === KEY) };
};
const gradesIn = (target) => Object.fromEntries(target.rows.map((row) => [row.studentId, row.grade]));

test('both finished the teacher\'s make-up: both get its score on the part they had not done', () => {
  const { classwork, raised: count, makeupRaised } = raised();
  assert.deepEqual(gradesIn(classwork), { 'u-ben': 70, 'u-ada': 70 });
  assert.deepEqual(classwork.rows.map((row) => row.makeup), Array(2).fill({ from: 0, missing: true }));
  assert.deepEqual([classwork.unresolved, count, makeupRaised], [[], 2, { [KEY]: { 'u-ben': 70, 'u-ada': 70 } }]);
});

test('no make-up score, no grade: the part stays blank, and no zero is sent', () => {
  const blank = ({ classwork, raised: count, raisedChanged }) => {
    assert.deepEqual([classwork.rows, count, raisedChanged], [[], 0, false]);
    assert.deepEqual(Object.fromEntries(classwork.unresolved.map((entry) => [entry.studentId, entry.reason])), { 'u-ben': TEAMS_NO_GRADE_REASON, 'u-ada': TEAMS_RECOVERY_ONLY_REASON });
  };
  const rows = BOTH.map((who) => ({ studentId: who.id, sisStudentId: who.sisStudentId, grade: 95 }));
  blank(raised({ makeup: null }));
  blank(raised({ makeup: { closed: false, rows } }));
  blank(raised({ makeup: { rows: rows.map((row) => ({ ...row, grade: 0 })) } }));
  blank(raised({ makeup: { rows: rows.map((row) => ({ ...row, holdRaise: true })) } }));
  blank(raised({ state: { makeupRules: { [teamsMakeupKey(SECTION, 'C')]: { ...classState.makeupRules[teamsMakeupKey(SECTION, 'C')], effect: 'link' } } } }));
});

test('a raise on record from before the rule was taken off is still the student\'s', () => {
  const { classwork, raisedChanged } = raised({ makeup: null, state: { makeupRules: {}, makeupRaised: { [KEY]: { 'u-ada': 60 } } } });
  assert.deepEqual([gradesIn(classwork), raisedChanged], [{ 'u-ada': 60 }, false]);
});

test('only the two ways a part can be never done are raised', () => {
  [TEAMS_NO_GRADE_REASON, TEAMS_RECOVERY_ONLY_REASON].forEach((reason) => assert.equal(isTeamsPartNeverDone(reason), true, reason));
  ['', undefined, 'Canonical grade needs review', 'Missing SIS student ID'].forEach((reason) => assert.equal(isTeamsPartNeverDone(reason), false, String(reason)));
});

test('Sync fills the blank, once; what a teacher put in TEAMS is treated as for any student', () => {
  const target = { ...raised().classwork, teamsSectionRef: SECTION };
  const gradebook = (value) => ({
    sectionRef: SECTION, markingPeriods: [{ id: '3', start: '2026-10-20', end: '2027-01-15', locked: false }], roster: BOTH.map((who) => ({ sisStudentId: who.sisStudentId })),
    columns: [{ id: 'C', name: target.name, category: 'Daily', markingPeriod: '3', assignedDate: '2026-11-13', dueDate: '2026-11-13', weight: 1, max: 100 }],
    cells: { C: { 150002: value, 150001: value } },
  });
  const cells = (value, ledgerCell) => {
    const plan = planTeamsTarget({ target, gradebook: gradebook(value), ledgerEntry: { columnId: 'C', created: false, cells: ledgerCell ? { 150002: ledgerCell, 150001: ledgerCell } : {} } });
    const sent = plan.ops.filter((op) => op.type === 'importScores').flatMap((op) => op.rows.map((row) => row.grade));
    // The two students are never treated differently.
    assert.deepEqual(plan.cells[0].status, plan.cells[1].status);
    return [plan.cells[0].status, sent];
  };
  assert.deepEqual(cells(undefined), [TEAMS_CELL_STATUS.QUEUED, [70, 70]]);
  assert.deepEqual(cells(70, { value: 70, verifiedAt: '2026-12-02T00:00:00Z' }), [TEAMS_CELL_STATUS.VERIFIED, []], 'sent before: not sent again');
  assert.deepEqual(cells(undefined, { value: 70, verifiedAt: '2026-12-02T00:00:00Z' }), [TEAMS_CELL_STATUS.PRESERVED, []], 'cleared by the teacher: left');
  assert.deepEqual(cells('EX'), [TEAMS_CELL_STATUS.PRESERVED, []]);
  assert.deepEqual(cells(85), [TEAMS_CELL_STATUS.PRESERVED, []], 'a higher number typed in TEAMS stays');
  assert.deepEqual(cells(40), [TEAMS_CELL_STATUS.QUEUED, [70, 70]], 'a lower one is raised, as the rule does for everybody');
});
