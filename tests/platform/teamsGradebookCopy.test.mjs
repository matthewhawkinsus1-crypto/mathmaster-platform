// The TEAMS gradebook copy (functions/shared/teamsGradebookCopy.mjs, owner
// 2026-12-02): every assignment and grade one TEAMS section showed, the
// teacher's own too, and TEAMS's own average; and what Grade Export shows of
// it (src/platform/gradeTransfer/teamsGradebookCopyView.js). Synthetic data.
import assert from 'node:assert/strict';
import test from 'node:test';

import {
  TEAMS_COPY_MAX_BYTES,
  TEAMS_COPY_VERSION,
  buildTeamsGradebookCopies,
  buildTeamsGradebookCopy,
  parseTeamsGradebookCopy,
  serializeTeamsGradebookCopy,
} from '../../functions/shared/teamsGradebookCopy.mjs';
import { normalizeTeamsReadback } from '../../functions/shared/teamsSyncServer.mjs';
import { buildTeamsCopyView, copyCellText, copyDueLabel, studentIdsBySis } from '../../src/platform/gradeTransfer/teamsGradebookCopyView.js';

const REF = '15001/01';
const gradebook = (overrides = {}) => normalizeTeamsReadback({
  markingPeriods: [{ id: '3', start: '2026-11-02', end: '2026-12-18' }],
  roster: [{ sisStudentId: '1500101' }, { sisStudentId: '1500102' }, { sisStudentId: '1500103' }],
  columns: [
    { id: 'C1', name: '1. Warm-up: Systems', category: 'Daily', markingPeriod: '3', assignedDate: '2026-11-16', dueDate: '2026-11-17', weight: 1, max: 100 },
    { id: 'C2', name: 'Your Quiz', category: 'Daily', markingPeriod: '3', assignedDate: '', dueDate: '2026-11-10', weight: 1, max: 50 },
    { id: 'C3', name: 'District M3 T1 Assessment', category: 'Test', markingPeriod: '3', assignedDate: '', dueDate: '2026-11-12', weight: 1 },
    { id: 'C4', name: '2. Classwork: Systems', category: 'Daily', markingPeriod: '3', assignedDate: '2026-11-16', dueDate: '2026-11-17', weight: 0, max: 100 },
  ],
  cells: {
    C1: { 1500101: 90, 1500102: 0 },
    C2: { 1500101: 40, 1500103: 'EX' },
    C3: { 1500102: 72 },
    C4: { 1500101: 88 },
  },
  averages: { 1500101: 91, 1500102: 'NG', 1500103: '75' },
  ...overrides,
}, REF);
const plans = [
  { key: 'k-warmup', targetKey: 'lesson-warmup', sectionRef: REF, columnId: 'C1', columnSource: 'created' },
  { key: 'k-quiz', targetKey: 'lesson-quiz', sectionRef: REF, columnId: 'C2', columnSource: 'matched' },
  { key: 'k-classwork', sectionRef: REF, columnId: 'C4', columnSource: 'created' },
  { key: 'k-other', targetKey: 'lesson-other', sectionRef: '15001/55', columnId: 'C3', columnSource: 'created' },
  { key: 'k-new', targetKey: 'lesson-new', sectionRef: REF, columnId: null, columnSource: null },
];

test('the copy keeps every TEAMS column, says which are MathMaster\'s, and keeps TEAMS\'s average', () => {
  const copy = buildTeamsGradebookCopy({ gradebook: gradebook(), plans, at: '2026-12-02T15:00:00.000Z' });
  assert.equal(copy.version, TEAMS_COPY_VERSION);
  assert.equal(copy.sectionRef, REF);
  assert.equal(copy.readAt, '2026-12-02T15:00:00.000Z');
  assert.equal(copy.markingPeriod, '3');
  assert.equal(copy.averagesRead, true);
  assert.deepEqual(copy.columns.map((column) => [column.id, column.source, column.lessonKey, column.count, column.max]), [
    ['C1', 'created', 'lesson-warmup', 1, 100],
    ['C2', 'matched', 'lesson-quiz', 1, 50],
    ['C3', 'teams', '', 1, null], // another section's plan names C3: not this section's
    ['C4', 'created', 'k-classwork', 0, 100], // no targetKey: the plan's own key
  ]);
  assert.deepEqual(copy.students, [
    { sis: '1500101', average: 91, grades: { C1: 90, C2: 40, C4: 88 } },
    { sis: '1500102', average: 'NG', grades: { C1: 0, C3: 72 } },
    { sis: '1500103', average: 75, grades: { C2: 'EX' } }, // digits that came as text are the number
  ]);
});

test('without a read Avg the copy says so; a blank never becomes a grade; two lessons in one column name neither', () => {
  const { averages: _averages, ...rest } = gradebook();
  const copy = buildTeamsGradebookCopy({ gradebook: rest, plans: [
    ...plans,
    { key: 'k-dup', targetKey: 'lesson-dup', sectionRef: REF, columnId: 'C1', columnSource: 'created' },
  ] });
  assert.equal(copy.averagesRead, false);
  assert.ok(copy.students.every((student) => student.average === null));
  assert.deepEqual([copy.columns[0].source, copy.columns[0].lessonKey], ['created', '']);
  assert.ok(!('C3' in copy.students[0].grades));
  assert.equal(buildTeamsGradebookCopy({ gradebook: { sectionRef: REF } }).columns.length, 0);
});

test('copies are built per read section; none read is null', () => {
  const books = new Map([[REF, gradebook()]]);
  const copies = buildTeamsGradebookCopies({ gradebooks: books, plans, at: 'x' });
  assert.deepEqual(Object.keys(copies), [REF]);
  assert.equal(copies[REF].sectionRef, REF);
  assert.equal(buildTeamsGradebookCopies({ gradebooks: new Map(), plans }), null);
});

test('a copy is stored as JSON under the size limit and read back only in its own shape', () => {
  const copy = buildTeamsGradebookCopy({ gradebook: gradebook(), plans, at: 'x' });
  const json = serializeTeamsGradebookCopy(copy);
  assert.deepEqual(parseTeamsGradebookCopy(json), copy);
  const huge = { ...copy, students: [{ sis: '1', average: null, grades: { C1: 'x'.repeat(TEAMS_COPY_MAX_BYTES) } }] };
  assert.equal(serializeTeamsGradebookCopy(huge), null);
  assert.equal(parseTeamsGradebookCopy(JSON.stringify({ ...copy, version: 2 })), null);
  assert.equal(parseTeamsGradebookCopy(JSON.stringify({ ...copy, columns: null })), null);
  assert.equal(parseTeamsGradebookCopy(JSON.stringify({ ...copy, students: {} })), null);
  assert.equal(parseTeamsGradebookCopy('{not json'), null);
  assert.equal(parseTeamsGradebookCopy(''), null);
});

test('Grade Export shows each section by student name, MathMaster\'s students first, with TEAMS\'s average', () => {
  const copy = buildTeamsGradebookCopy({ gradebook: gradebook(), plans, at: '2026-12-02T15:00:00.000Z' });
  // "Zoe" sorts after "Not in MathMaster": MathMaster's students still come first.
  const names = { 'u-ada': 'Ada Lovelace', 'u-ben': 'Zoe Ito' };
  const ids = new Map([['1500101', 'u-ada'], ['1500102', 'u-ben']]);
  const [view, unread, large] = buildTeamsCopyView({
    sections: [
      { sectionRef: REF, copy: { readAt: '2026-12-02T15:00:00.000Z', preview: true, tooLarge: false, gradebook: copy } },
      { sectionRef: '15001/55', copy: null },
      { sectionRef: '15001/66', copy: { tooLarge: true, gradebook: null } },
    ],
    targets: [{ key: 'lesson-warmup', name: 'Systems - Warm-Up' }],
    studentIdFor: (sis) => ids.get(sis) || '',
    labelFor: ({ studentId }) => names[studentId] || '',
  });
  assert.deepEqual(unread, { sectionRef: '15001/55', read: false, tooLarge: false });
  assert.deepEqual(large, { sectionRef: '15001/66', read: false, tooLarge: true });
  assert.equal(view.read, true);
  assert.equal(view.preview, true);
  assert.equal(view.averagesRead, true);
  assert.deepEqual(view.columns.map((column) => [column.name, column.due, column.source, column.lesson]), [
    ['1. Warm-up: Systems', 'Nov 17', 'created', 'Systems - Warm-Up'],
    ['Your Quiz', 'Nov 10', 'matched', ''],
    ['District M3 T1 Assessment', 'Nov 12', 'teams', ''],
    ['2. Classwork: Systems', 'Nov 17', 'created', ''],
  ]);
  assert.deepEqual(view.rows.map((row) => [row.label, row.average, row.cells]), [
    ['Ada Lovelace', '91', ['90', '40', '', '88']],
    ['Zoe Ito', 'NG', ['0', '', '72', '']],
    ['Not in MathMaster · ID 1500103', '75', ['', 'EX', '', '']],
  ]);
  assert.deepEqual(view.counts, { created: 2, matched: 1, teams: 1, students: 3, notInMathMaster: 1 });
});

test('the small helpers: due labels, cell text, and district IDs two students share', () => {
  assert.equal(copyDueLabel('2026-11-04'), 'Nov 4');
  assert.equal(copyDueLabel('2026-12-18'), 'Dec 18');
  assert.equal(copyDueLabel(''), '');
  assert.equal(copyDueLabel('11-04-2026'), '');
  assert.equal(copyCellText(0), '0');
  assert.equal(copyCellText(null), '');
  assert.equal(copyCellText(undefined), '');
  assert.equal(copyCellText('EX'), 'EX');
  const map = studentIdsBySis([
    { id: 'a', sis: '1' }, { id: 'a', sis: '1' }, { id: 'b', sis: '2' }, { id: 'c', sis: '2' }, { id: 'd', sis: '' }, { id: '', sis: '3' },
  ], (student) => student.sis);
  assert.deepEqual([...map], [['1', 'a'], ['2', '']]);
});
