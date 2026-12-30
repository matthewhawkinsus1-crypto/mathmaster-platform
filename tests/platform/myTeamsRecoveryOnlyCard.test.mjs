// THE STUDENT'S TEAMS CARD, WHERE ONLY A RECOVERY WAS DONE ON A CLOSED LESSON.
//
// A part the student never did stays blank in TEAMS and no zero is sent (owner,
// Q598). On the student's own card that part is missing work like any other: it
// is not "turned in", and the estimate counts it as 0.
//
// The published targets here come from the publish's own builder, so the card is
// read against the words the sync really stores. Made-up students throughout.
import assert from 'node:assert/strict';
import test from 'node:test';

import { MY_TEAMS_STATUS as STATUS, planMyTeamsGrades, RECOVERY_ONLY_REASON } from '../../functions/shared/myTeamsGrades.mjs';
import { applyTeamsMakeupRules } from '../../functions/shared/teamsMakeupRules.mjs';
import { teamsMakeupKey } from '../../functions/shared/teamsSyncServer.mjs';
import { projectGradeTransferUnits } from '../../src/platform/gradeTransfer/gradeTransferProjection.js';

const CLASS = 'alg1p1';
const SECTION = '15001/05';
const NOW = Date.parse('2026-12-03T18:00:00Z');
const TEACHER = 'teacher@example.test';
const SECTIONS = ['warmup', 'classwork', 'practice', 'dol'];
const LESSON = {
  id: 'a1', schemaVersion: 5, assignedClassIds: [CLASS], releaseAt: '2026-11-09T14:00:00Z', dueAt: '2026-11-13T22:00:00Z', lateDueAt: '2026-11-20T22:00:00Z',
  sections: SECTIONS.map((role) => ({ role, questions: [{ id: `${role}-1` }] })),
};
const recovery = (status, rawScore) => ({ a1: { warmup: { schemaVersion: 1, section: 'warmup', status, type: 'recovery', rawScore, cap: 90, opportunitiesUsed: 1 } } });

const student = (extra = {}) => ({ id: 'u-ada', sisStudentId: '150001', classId: CLASS, gradesByAssignment: {}, ...extra });
const RECOVERY_ONLY = student({ sectionRecoveryByAssignment: recovery('completed', 80) });
const RECOVERY_HELD = student({ sectionRecoveryByAssignment: recovery('held', null) });
const NOTHING_DONE = student();

/** One published target for each part of the lesson, from the publish's own unit. */
const targetsFor = (who) => {
  const { units } = projectGradeTransferUnits({ classes: [{ classId: CLASS, teacherOfRecord: TEACHER }], assignments: [LESSON], students: [who], teacherEmail: TEACHER, now: NOW });
  const parts = units.flatMap((unit) => unit.sectionUnits || [unit]).filter((unit) => SECTIONS.includes(unit.sectionKey));
  assert.deepEqual(parts.map((unit) => unit.sectionKey).sort(), [...SECTIONS].sort());
  return parts.map((unit) => ({
    key: `${CLASS}__a1__${unit.sectionKey}`, classId: CLASS, name: `Lesson 1 - ${unit.sectionKey}`, category: 'Daily', dueDate: '2026-11-13', closed: true, countedWeight: 1,
    rows: (unit.allRows || unit.rows).map((row) => ({ studentId: row.studentId, sisStudentId: row.sisStudentId, grade: row.grade })),
    withheld: unit.withheld || [], excused: unit.excused || [],
    unresolved: (unit.problems || []).map((problem) => ({ studentId: problem.studentId, sisStudentId: problem.sisStudentId || '150001', reason: problem.reason })),
  }));
};
const COPY = {
  sectionRef: SECTION, readAt: '2026-12-03T12:00:00.000Z', markingPeriod: '3', averagesRead: true,
  columns: [{ id: 'A', name: 'Quiz 1', category: 'Daily', markingPeriod: '3', assignedDate: '2026-11-10', dueDate: '2026-11-10', count: 1, max: 100, source: 'teams', lessonKey: '' }],
  students: [{ sis: '150001', average: 80, grades: { A: 80 } }],
};
const CAPS = { a1: { retest: null, recovery: { warmup: 90, dol: 90 } } };
const finished = (who, { classState = {}, targets = targetsFor(who), copy = COPY, finish = {} } = {}) => planMyTeamsGrades({
  student: { studentId: 'u-ada', sisStudentId: '150001', createdAt: '2026-08-13T14:00:00Z' }, classId: CLASS, className: 'Algebra 1, Period 1',
  classState: { sections: [{ sectionRef: SECTION, label: '' }], matchesReviewedAt: '2026-12-01T00:00:00Z', ...classState }, copies: [{ sectionRef: SECTION, copy }], targets, now: NOW,
}).finish(CAPS, finish);
const cardOf = (who, options) => finished(who, options).classes[0];
const part = (card, section) => card.items.find((item) => item.name === `Lesson 1 - ${section}`);

test('a part never done after a Recovery only is missing on the card, not turned in', () => {
  const card = cardOf(RECOVERY_ONLY);
  assert.deepEqual([part(card, 'warmup').status, part(card, 'warmup').score], [STATUS.TURNED_IN_NOT_IN_TEAMS, 80], 'the recovered part is turned in');
  for (const section of ['classwork', 'practice', 'dol']) {
    assert.deepEqual([part(card, section).status, part(card, section).score, part(card, section).counts], [STATUS.MISSING, null, false], section);
  }
});

test('the estimate counts each part never done as 0', () => {
  const card = cardOf(RECOVERY_ONLY);
  // Quiz 80, Warm-Up Recovery 80, and three parts never done: 160 of 500.
  assert.deepEqual([card.average, card.projected.shown, card.projected.value], [80, true, 32]);
  // The same three parts weigh the same for a student who did nothing at all: 80 of 500.
  assert.equal(cardOf(NOTHING_DONE).projected.value, 16);
});

test('the card knows the publish\'s own words for such a part', () => {
  const reasons = targetsFor(RECOVERY_ONLY).filter((target) => !target.key.endsWith('__warmup')).flatMap((target) => target.unresolved.map((entry) => entry.reason));
  assert.deepEqual(reasons, Array(3).fill(RECOVERY_ONLY_REASON));
});

test('work that waits on the teacher is still turned in: a held Recovery, and a grade held for another reason', () => {
  const held = cardOf(RECOVERY_HELD);
  assert.deepEqual([part(held, 'warmup').status, part(held, 'warmup').score], [STATUS.TURNED_IN_NOT_IN_TEAMS, null]);
  assert.equal(part(held, 'classwork').status, STATUS.MISSING);
  const waiting = targetsFor(NOTHING_DONE).map((target) => ({ ...target, unresolved: target.unresolved.map((entry) => ({ ...entry, reason: 'Canonical grade needs review' })) }));
  const card = cardOf(NOTHING_DONE, { targets: waiting });
  SECTIONS.forEach((section) => assert.equal(part(card, section).status, STATUS.TURNED_IN_NOT_IN_TEAMS, section));
  assert.equal(card.projected.value, 80, 'and is left out of the estimate, as before');
});

test('a grade or a code in TEAMS, and a date before the student came, are read as before', () => {
  const classwork = { id: 'C', name: 'Lesson 1 - classwork', category: 'Daily', markingPeriod: '3', assignedDate: '2026-11-13', dueDate: '2026-11-13', count: 1, max: 100, source: 'created', lessonKey: `${CLASS}__a1__classwork` };
  const withCell = (value, average) => part(cardOf(RECOVERY_ONLY, { copy: { ...COPY, columns: [...COPY.columns, classwork], students: [{ sis: '150001', average, grades: { A: 80, C: value } }] } }), 'classwork').status;
  assert.equal(withCell(60, 70), STATUS.GRADED);
  assert.equal(withCell('EX', 80), STATUS.EXCUSED);
  const late = planMyTeamsGrades({
    student: { studentId: 'u-ada', sisStudentId: '150001', createdAt: '2026-11-25T14:00:00Z' }, classId: CLASS, classState: { sections: [{ sectionRef: SECTION, label: '' }], matchesReviewedAt: '2026-12-01T00:00:00Z' },
    copies: [{ sectionRef: SECTION, copy: { ...COPY, students: [{ sis: '150001', average: null, grades: {} }] } }], targets: targetsFor(RECOVERY_ONLY), now: NOW,
  }).finish(CAPS).classes[0];
  assert.equal(part(late, 'classwork').status, STATUS.NOT_COUNTED_YET);
});

test('the DOL\'s own Recovery is offered up to its cap; a part with none is the teacher\'s to accept', () => {
  const card = cardOf(RECOVERY_ONLY);
  assert.deepEqual([part(card, 'dol').makeup?.kind, part(card, 'dol').whatIf], ['recovery', { min: 0, max: 90 }]);
  assert.deepEqual([part(card, 'classwork').makeup, part(card, 'classwork').whatIf], [null, null]);
});

test('a teacher\'s make-up is a link on such a part: the card promises no raise the sync will not send', () => {
  const key = `${CLASS}__a1__classwork`;
  const column = { id: 'C', name: 'Lesson 1 - classwork', category: 'Daily', markingPeriod: '3', assignedDate: '2026-11-13', dueDate: '2026-11-13', count: 1, max: 100, source: 'created', lessonKey: key };
  const copy = { ...COPY, columns: [...COPY.columns, column] };
  const classState = { sections: [{ sectionRef: SECTION, label: '' }], columnMap: { [`${key}@${SECTION}`]: 'C' }, makeupRules: { [teamsMakeupKey(SECTION, 'C')]: { effect: 'raise', options: [{ assignmentId: 'm1', section: '', title: 'Make-up 1' }], need: 1, cap: 70, at: '2026-12-01T00:00:00Z', by: TEACHER } } };
  const makeup = (rows) => ({ key: `${CLASS}__m1`, classId: CLASS, name: 'Make-up 1', category: 'Daily', dueDate: '2026-12-01', closed: true, countedWeight: 1, rows, withheld: [], excused: [], unresolved: [] });
  const raisedBySync = (who) => applyTeamsMakeupRules({ classId: CLASS, classState, targets: [...targetsFor(who), makeup([{ studentId: 'u-ada', sisStudentId: '150001', grade: 95 }])] })
    .targets.find((target) => target.key === key).rows.map((row) => row.grade);
  // The rule is read: the same make-up does raise the part of a student who did nothing at all.
  assert.deepEqual(raisedBySync(NOTHING_DONE), [70]);
  assert.deepEqual(raisedBySync(RECOVERY_ONLY), []);
  const open = (who) => part(cardOf(who, { copy, classState, targets: [...targetsFor(who), { ...makeup([]), closed: false, dueDate: '2026-12-20' }] }), 'classwork');
  assert.deepEqual([open(NOTHING_DONE).status, open(NOTHING_DONE).makeup.label, open(NOTHING_DONE).whatIf], [STATUS.MISSING, 'Make-up 1', { min: 0, max: 70 }]);
  assert.deepEqual([open(RECOVERY_ONLY).status, open(RECOVERY_ONLY).makeup.label, open(RECOVERY_ONLY).whatIf], [STATUS.MISSING, 'Make-up 1', null]);
});

test('a Late Pass is thought of for such a part as for any missing one', () => {
  const lessons = (who) => finished(who, { finish: { latePass: true } }).latePass.lessons.map((entry) => `${entry.assignmentId} ${entry.reopens.join(' ')}`);
  assert.deepEqual(lessons(NOTHING_DONE), ['a1 classwork practice']);
  assert.deepEqual(lessons(RECOVERY_ONLY), lessons(NOTHING_DONE));
});
