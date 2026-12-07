// THE TEAMS AUDIT GRID (phase 2b, docs/plans/2026-12-03-teams-make-up-rules.md).
// Every reason a cell can give, read from what the sync engine itself says
// about the cell (planTeamsTarget), so the grid cannot claim something the
// sync would not do; then a whole class through the real sync and the stored
// copy and mirror, as getTeamsSyncMirror returns them. Synthetic data.
import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';

import { planTeamsTarget } from '../../functions/shared/teamsSyncEngine.mjs';
import {
  changedTeamsLedgerKeys, normalizeTeamsSections, normalizeTeamsTargets, teamsLedgerKeysFor, teamsRosterIndex, teamsSyncStep,
} from '../../functions/shared/teamsSyncServer.mjs';
import { parseTeamsGradebookCopy, serializeTeamsGradebookCopy } from '../../functions/shared/teamsGradebookCopy.mjs';
import { parseTeamsMirror, serializeTeamsMirror } from '../../functions/shared/teamsSyncMirror.mjs';
import {
  AUDIT_EXTRA_OFF_WORDS, AUDIT_EXTRA_OWN_WORDS, AUDIT_REASONS, auditCellReason, auditRowWindow, auditSummary, buildTeamsAuditGrid, explainAuditCell, filterAuditGrid,
} from '../../src/platform/gradeTransfer/teamsAuditGrid.js';
import { createTeamsTestGradebook } from './helpers/teamsTestGradebook.mjs';

const R = AUDIT_REASONS;
const SIS = '1500001';
const MP = { id: 'MP3', start: '2026-11-02', end: '2026-12-18' };
const COLUMN = { id: 'A1', name: 'Roots - Classwork', category: 'Daily', markingPeriod: 'MP3', assignedDate: '2026-11-09', dueDate: '2026-11-10', weight: 1, max: 100 };

// One cell as the engine plans it: TEAMS holds `teams`; the ledger says
// whether MathMaster wrote it.
const engineCell = ({ row = {}, teams, owned = null, target = {}, excused = null, withheld = null, unresolved = null, roster = [SIS], inTeams = true } = {}) => {
  const plan = planTeamsTarget({
    target: {
      key: 'c__roots__classwork', name: 'Roots - Classwork', category: 'Daily', assignedDate: '2026-11-09', dueDate: '2026-11-10', closed: true,
      rows: row === null ? [] : [{ studentId: 'u-ada', sisStudentId: SIS, grade: 80, ...row }],
      ...(excused ? { excused } : {}), ...(withheld ? { withheld } : {}), ...(unresolved ? { unresolved } : {}),
      ...target,
    },
    ledgerEntry: inTeams ? { columnId: 'A1', created: true, weight: 1, cells: owned === null ? {} : { [SIS]: { value: owned, verifiedAt: '2026-11-20T00:00:00Z' } } } : {},
    gradebook: {
      markingPeriods: [MP],
      roster: roster.map((sis) => ({ sisStudentId: sis, enteredOn: '2026-08-13' })),
      columns: inTeams ? [COLUMN] : [],
      cells: inTeams ? { A1: teams === undefined ? {} : { [SIS]: teams } } : {},
    },
    capabilities: {},
  });
  const cell = plan.cells.find((entry) => entry.sisStudentId === SIS);
  const desired = row === null ? null : (row.grade ?? 80);
  return [SIS, 'u-ada', cell.status, teams ?? '', excused || withheld || unresolved ? null : desired, cell.detail];
};
const reasonOf = (input, options = {}) => auditCellReason({ teams: input[3], cell: input, ...options });

test('waiting to send: a new grade, a correction, and a lower grade typed in TEAMS that the sync raises', () => {
  const fresh = reasonOf(engineCell({}));
  assert.equal(fresh.code, R.WAITING);
  assert.equal(fresh.words, 'waiting to send');
  assert.equal(fresh.differs, true);
  assert.equal(fresh.mathmaster, '80');
  assert.equal(reasonOf(engineCell({ teams: 70, owned: 70 })).code, R.WAITING, 'a correction of a grade MathMaster wrote');
  const raised = reasonOf(engineCell({ teams: 60 }));
  assert.equal(raised.code, R.WAITING, 'a lower typed grade is raised');
});

test('in TEAMS already: no flag', () => {
  const same = reasonOf(engineCell({ teams: 80, owned: 80 }));
  assert.equal(same.code, R.MATCH);
  assert.equal(same.differs, false);
  assert.equal(reasonOf(engineCell({ teams: 80 })).differs, false, 'typed by hand, the same grade');
});

test('typed in TEAMS, higher, kept', () => {
  const kept = reasonOf(engineCell({ teams: 92 }));
  assert.equal(kept.code, R.KEPT_HIGHER);
  assert.equal(kept.words, 'typed in TEAMS, higher, kept');
  assert.equal(kept.differs, true);
});

test('held: under integrity review (the raise waits)', () => {
  const held = reasonOf(engineCell({ teams: 60, row: { holdRaise: true } }));
  assert.equal(held.code, R.REVIEW);
  assert.equal(held.words, 'held: under integrity review');
  assert.equal(held.differs, true);
  // A make-up rule's raise waiting on the review of the make-up itself.
  const makeup = reasonOf(engineCell({ teams: 60, owned: 60, row: { grade: 60, makeup: { waiting: 'review', to: 70 } } }));
  assert.equal(makeup.code, R.REVIEW);
});

test('raised by make-up rule', () => {
  const raised = reasonOf(engineCell({ teams: 40, owned: 40, row: { grade: 70, makeup: { from: 40 } } }));
  assert.equal(raised.code, R.MAKEUP);
  assert.equal(raised.words, 'raised by make-up rule');
  assert.equal(raised.differs, true);
  assert.equal(raised.mathmaster, '70');
  // Once TEAMS has it, it agrees, and the cell still says where it came from.
  const done = engineCell({ teams: 70, owned: 70, row: { grade: 70, makeup: { from: 40 } } });
  assert.equal(reasonOf(done).differs, false);
  assert.match(done[5], /Raised by make-up rule, from 40/);
});

test('integrity decision: a confirmed 0 written over a typed grade', () => {
  const verdict = reasonOf(engineCell({ teams: 85, row: { grade: 0, verdict: true } }));
  assert.equal(verdict.code, R.VERDICT);
  assert.equal(verdict.differs, true);
});

test('Practice Pass: excused, and TEAMS keeps what the teacher put there', () => {
  const pass = (teams) => reasonOf(engineCell({ teams, row: null, excused: [{ studentId: 'u-ada', sisStudentId: SIS, reason: 'Practice Pass' }] }));
  assert.deepEqual([pass(100).code, pass(100).words, pass(100).differs], [R.PRACTICE_PASS, 'Practice Pass 100', true]);
  assert.deepEqual([pass(undefined).words, pass(undefined).differs], ['Practice Pass', false], 'a blank agrees with nothing sent');
  const excused = reasonOf(engineCell({ teams: 'EX', row: null, excused: [{ studentId: 'u-ada', sisStudentId: SIS, reason: 'Not required (fewer items, same rigor)' }] }));
  assert.deepEqual([excused.code, excused.differs], [R.EXCUSED, false], 'a code is not a grade that differs');
});

test('not in TEAMS: the sync has not made the assignment yet', () => {
  const cell = engineCell({ inTeams: false });
  const missing = auditCellReason({ teams: '', cell, inTeams: false });
  assert.equal(missing.code, R.NOT_IN_TEAMS);
  assert.equal(missing.words, 'not in TEAMS');
  assert.equal(missing.differs, true);
});

test('student not on TEAMS roster', () => {
  const blocked = reasonOf(engineCell({ teams: undefined, roster: [] }), { onRoster: false });
  assert.equal(blocked.code, R.NOT_ON_ROSTER);
  assert.equal(blocked.words, 'student not on TEAMS roster');
  assert.equal(blocked.differs, true);
  assert.equal(auditCellReason({ teams: '', cell: null, onRoster: false }).code, R.NOT_ON_ROSTER);
  // The copy is newer than the mirror: the student left the TEAMS roster after the sync planned their grade.
  const left = auditCellReason({ teams: '', cell: [SIS, 'u-ada', 'verified', 80, 80, ''], onRoster: false });
  assert.deepEqual([left.code, left.differs], [R.NOT_ON_ROSTER, true]);
});

// ON THE ROSTER, NOT ON THE SECTION FOR THE DUE DATE (review of #731). TEAMS
// has the student, but their entry date is after the assignment's due date:
// the engine blocks the grade "for the due date". The grid says that, not
// "not on roster", and explains what to check.
test('on the TEAMS roster but not on the section for the due date', () => {
  const late = reasonOf(engineCell({ teams: undefined, roster: [] }), { onRoster: true });
  assert.deepEqual([late.code, late.words, late.differs], [R.NOT_ON_SECTION_FOR_DUE, 'not on this TEAMS section on the due date', true]);
  assert.notEqual(late.words, 'student not on TEAMS roster');
  const lines = explainAuditCell({ grid: {}, row: { onRoster: true }, column: { source: 'created' }, cell: { teams: '', mathmaster: '80', reason: late, detail: 'Not on the TEAMS section for the due date', source: true } });
  assert.ok(lines.some((line) => /not on this assignment's due date/.test(line)), lines.join(' | '));
});

test('a code in TEAMS is kept; a grade cleared in TEAMS stays blank', () => {
  const code = reasonOf(engineCell({ teams: 'EX' }));
  assert.equal(code.code, R.CODE);
  assert.equal(code.words, 'TEAMS code EX kept');
  const cleared = reasonOf(engineCell({ teams: undefined, owned: 80 }));
  assert.equal(cleared.code, R.CLEARED);
  assert.equal(cleared.differs, true);
});

test('not final, not checked to sync, not sent, and a grade sent but not yet seen', () => {
  const notFinal = reasonOf(engineCell({ row: null, withheld: [{ studentId: 'u-ada', sisStudentId: SIS, reason: 'Active individual extension' }] }));
  assert.deepEqual([notFinal.code, notFinal.differs], [R.NOT_FINAL, false]);
  const review = reasonOf(engineCell({ teams: 50, row: null, unresolved: [{ studentId: 'u-ada', sisStudentId: SIS, reason: 'Needs teacher review' }] }));
  assert.deepEqual([review.code, review.differs], [R.NEEDS_REVIEW, true]);
  assert.equal(reasonOf(engineCell({}), { chosen: false }).code, R.NOT_CHOSEN);
  const notSent = reasonOf(engineCell({ teams: 40 }), { route: 'none' });
  assert.deepEqual([notSent.code, notSent.differs], [R.NOT_SENT, false], 'the teacher said not to send it');
  assert.equal(auditCellReason({ teams: '', cell: [SIS, 'u-ada', 'delivered', '', 80, 'Awaiting read-back'] }).code, R.SENT);
  assert.equal(auditCellReason({ teams: '', cell: [SIS, 'u-ada', 'delivered', '', 80, 'Accepted but not persisting'] }).code, R.STUCK);
});

test('changed in MathMaster since TEAMS was read; a rule\'s raise above the new grade is not a change', () => {
  const cell = engineCell({ teams: 80, owned: 80 });
  assert.equal(auditCellReason({ teams: '80', cell, current: 85 }).code, R.CHANGED);
  assert.equal(auditCellReason({ teams: '80', cell, current: 85 }).mathmaster, '85');
  assert.equal(auditCellReason({ teams: '80', cell, current: 80 }).code, R.MATCH);
  const raised = engineCell({ teams: 70, owned: 70, row: { grade: 70, makeup: { from: 40 } } });
  assert.equal(auditCellReason({ teams: '70', cell: raised, current: 40 }).differs, false, 'the server applies the rule; the browser\'s grade is before it');
  // A queued cell whose grade moved to exactly what TEAMS has agrees.
  assert.equal(auditCellReason({ teams: '85', cell: engineCell({ teams: 85, owned: 85, row: { grade: 90 } }), current: 85 }).differs, false);
});

test('a column only in TEAMS is never flagged', () => {
  assert.deepEqual(auditCellReason({ teams: '55', cell: null, lesson: false }), { code: R.TEAMS_ONLY, words: '', differs: false, mathmaster: '' });
});

// ---- a whole class, through the real sync and what the server stores ----

const CLASS = 'alg1p5';
const SECTION = '15000/01';
const ROSTER = [
  { id: 'u-ada', sisStudentId: '1500001' },
  { id: 'u-ben', sisStudentId: '1500002' },
  { id: 'u-cy', sisStudentId: '1500003' }, // in MathMaster, not on the TEAMS roster
];
const ROOTS = `${CLASS}__roots__classwork`;
const LINES = `${CLASS}__lines__classwork`;
const CURVES = `${CLASS}__curves__classwork`;
const lessonRows = (grades) => Object.entries(grades).map(([studentId, grade]) => ({ studentId, sisStudentId: ROSTER.find((entry) => entry.id === studentId).sisStudentId, grade }));
const makeTargets = ({ roots = { 'u-ada': 90, 'u-ben': 60, 'u-cy': 80 }, withCurves = false } = {}) => normalizeTeamsTargets({
  classId: CLASS,
  roster: teamsRosterIndex(ROSTER),
  targets: [
    { key: ROOTS, name: 'Roots - Classwork', category: 'Daily', assignedDate: '2026-11-09', dueDate: '2026-11-10', closed: true, rows: lessonRows(roots) },
    { key: LINES, name: 'Lines - Classwork', category: 'Daily', assignedDate: '2026-11-11', dueDate: '2026-11-12', closed: true, rows: lessonRows({ 'u-ada': 70, 'u-ben': 50 }) },
    ...(withCurves ? [{ key: CURVES, name: 'Curves - Classwork', category: 'Daily', assignedDate: '2026-11-13', dueDate: '2026-11-14', closed: true, rows: lessonRows({ 'u-ada': 77 }) }] : []),
  ],
}).targets;

const makeClass = () => {
  const gradebook = createTeamsTestGradebook({
    sections: { [SECTION]: { markingPeriods: [MP], categories: { Daily: 60, Test: 40 }, roster: ['1500001', '1500002', '1500004'].map((sisStudentId) => ({ sisStudentId, enteredOn: '2026-08-13' })) } },
    importOnly: true,
  });
  const store = { classState: { sections: normalizeTeamsSections([{ sectionRef: SECTION }]), matchesReviewedAt: '2026-11-30T14:00:00Z' }, ledger: {}, mirror: null, copy: null };
  const step = async ({ list, outcomes = [], dryRun = false }) => {
    const keys = teamsLedgerKeysFor(list, store.classState.sections);
    const ledger = Object.fromEntries(keys.filter((key) => store.ledger[key]).map((key) => [key, store.ledger[key]]));
    const result = teamsSyncStep({ classState: store.classState, targets: list, ledger, readbacks: { [SECTION]: await gradebook.readGradebook(SECTION) }, outcomes, runnerId: 'runner-aaaaaaaa', now: Date.parse('2026-11-30T15:00:00Z'), dryRun });
    // Stored and read back exactly as the callables do.
    if (result.mirror) store.mirror = parseTeamsMirror(serializeTeamsMirror(result.mirror[SECTION]));
    if (result.copies) store.copy = parseTeamsGradebookCopy(serializeTeamsGradebookCopy(result.copies[SECTION]));
    if (result.changed) {
      changedTeamsLedgerKeys(ledger, result.ledger).forEach((key) => { store.ledger[key] = structuredClone(result.ledger[key]); });
      store.classState = structuredClone(result.classState);
    }
    return result.response;
  };
  const sync = async (list) => {
    let outcomes = [];
    for (let round = 0; round < 12; round += 1) {
      const response = await step({ list, outcomes });
      if (response.status !== 'work') return response;
      outcomes = [];
      for (const op of response.ops) {
        if (op.type === 'createColumn') outcomes.push({ opId: op.opId, ok: true, columnId: await gradebook.createColumn(op.sectionRef, op.spec) });
        else if (op.type === 'setWeight') { await gradebook.setColumnWeight(op.columnId, op.weight); outcomes.push({ opId: op.opId, ok: true }); }
        else outcomes.push({ opId: op.opId, ok: true, ...(await gradebook.importScores(op.columnId, op.importFile.body, { overwrite: op.importFile.overwrite })) });
      }
    }
    throw new Error('the sync did not finish');
  };
  // getTeamsSyncMirror's sections, as the screen gets them.
  const answer = () => [{ sectionRef: SECTION, readAt: store.mirror?.readAt, mirror: store.mirror, copy: store.copy ? { readAt: store.copy.readAt, gradebook: store.copy } : null }];
  return { gradebook, store, step, sync, answer };
};
const NAMES = { 'u-ada': 'Ada', 'u-ben': 'Ben', 'u-cy': 'Cy' };
const labelFor = ({ studentId }) => NAMES[studentId] || '';
const studentIdFor = (sis) => ROSTER.find((entry) => entry.sisStudentId === sis)?.id || '';

test('a whole class: TEAMS\'s order, every reason from the real sync, counts per column, and no read per cell', async () => {
  const room = makeClass();
  assert.equal((await room.sync(makeTargets())).status, 'done');
  const [roots, lines] = room.gradebook.columnsIn(SECTION);
  // The teacher, by hand in TEAMS: a higher grade, a lower one, a code, and their own quiz.
  room.gradebook.teacherEnter(roots.id, '1500002', 75);
  room.gradebook.teacherEnter(lines.id, '1500001', 40);
  room.gradebook.teacherEnter(lines.id, '1500002', 'EX');
  const quiz = room.gradebook.teacherCreateColumn(SECTION, { name: 'District Quiz', category: 'Test', markingPeriod: 'MP3', assignedDate: '2026-11-15', dueDate: '2026-11-15' });
  room.gradebook.teacherEnter(quiz, '1500001', 88);
  room.gradebook.teacherEnter(quiz, '1500004', 61);
  // A Preview: reads TEAMS, plans, writes nothing. A new lesson is not in TEAMS yet.
  await room.step({ list: makeTargets({ withCurves: true }), dryRun: true });

  const [grid] = buildTeamsAuditGrid({ sections: room.answer(), routes: {}, targets: makeTargets({ withCurves: true }), studentIdFor, labelFor });
  assert.equal(grid.read, true);
  assert.deepEqual(grid.columns.map((column) => [column.name, column.source]), [
    ['Roots - Classwork', 'created'], ['Lines - Classwork', 'created'], ['District Quiz', 'teams'], ['Curves - Classwork', 'missing'],
  ], 'TEAMS\'s columns in TEAMS\'s order, then the lesson not in TEAMS yet');
  assert.deepEqual(grid.rows.map((row) => [row.label, row.onRoster]), [
    ['Ada', true], ['Ben', true], ['Not in MathMaster · ID 1500004', true], ['Cy', false],
  ], 'TEAMS\'s roster in its order, then the student who is not on it');
  const at = (label, name) => {
    const row = grid.rows.find((entry) => entry.label === label);
    return row.cells[grid.columns.findIndex((column) => column.name === name)];
  };
  assert.deepEqual([at('Ada', 'Roots - Classwork').teams, at('Ada', 'Roots - Classwork').reason.differs], ['90', false]);
  assert.equal(at('Ben', 'Roots - Classwork').reason.code, R.KEPT_HIGHER);
  assert.equal(at('Ada', 'Lines - Classwork').reason.code, R.WAITING, 'the lower typed 40 is raised to 70 at the next sync');
  assert.equal(at('Ada', 'Lines - Classwork').mathmaster, '70');
  assert.equal(at('Ben', 'Lines - Classwork').reason.code, R.CODE);
  assert.equal(at('Cy', 'Roots - Classwork').reason.code, R.NOT_ON_ROSTER);
  assert.equal(at('Ada', 'District Quiz').teams, '88');
  assert.equal(at('Ada', 'District Quiz').reason.differs, false, 'the teacher\'s own column is TEAMS\'s alone');
  assert.equal(at('Ada', 'Curves - Classwork').reason.code, R.NOT_IN_TEAMS);
  // An EX over MathMaster's 50 differs (TEAMS keeps the code), as a higher typed grade does.
  assert.deepEqual(grid.columns.map((column) => column.mismatches), [2, 2, 0, 1], 'Roots: Ben kept, Cy not on the roster; Lines: Ada raised, Ben\'s EX kept');
  assert.equal(grid.mismatches, 5);
  assert.equal(auditSummary(grid), '5 differences in 3 columns');

  // MathMaster changed after the Preview: flagged until a Preview shows it.
  const [later] = buildTeamsAuditGrid({ sections: room.answer(), routes: {}, targets: makeTargets({ roots: { 'u-ada': 95, 'u-ben': 60, 'u-cy': 80 }, withCurves: true }), studentIdFor, labelFor });
  const ada = later.rows[0].cells[0];
  assert.deepEqual([ada.reason.code, ada.mathmaster, ada.teams], [R.CHANGED, '95', '90']);

  // Not sent: what TEAMS has stays, and nothing in it is a difference.
  const [notSent] = buildTeamsAuditGrid({ sections: room.answer(), routes: { [LINES]: { post: 'none' } }, studentIdFor, labelFor });
  assert.equal(notSent.columns[1].route, 'none');
  assert.equal(notSent.columns[1].mismatches, 0);

  // Where a grade comes from.
  const ben = grid.rows[1];
  const lines2 = explainAuditCell({ grid, row: ben, column: grid.columns[0], cell: ben.cells[0] });
  assert.match(lines2[0], /^TEAMS has 75/);
  assert.match(lines2.join(' '), /MathMaster made this TEAMS assignment \(Roots - Classwork\)/);
  assert.match(lines2.join(' '), /MathMaster's grade: 60/);
  assert.match(lines2.join(' '), /never lowered/);
  const cy = grid.rows[3];
  assert.match(explainAuditCell({ grid, row: cy, column: grid.columns[0], cell: cy.cells[0] }).join(' '), /not on this TEAMS section's roster/);
});

test('filters: only differences, MathMaster\'s columns, TEAMS only, and one column', async () => {
  const room = makeClass();
  await room.sync(makeTargets());
  const [roots] = room.gradebook.columnsIn(SECTION);
  room.gradebook.teacherEnter(roots.id, '1500002', 75);
  const quiz = room.gradebook.teacherCreateColumn(SECTION, { name: 'District Quiz', category: 'Test', markingPeriod: 'MP3', assignedDate: '2026-11-15', dueDate: '2026-11-15' });
  room.gradebook.teacherEnter(quiz, '1500001', 88);
  await room.step({ list: makeTargets(), dryRun: true });
  const [grid] = buildTeamsAuditGrid({ sections: room.answer(), studentIdFor, labelFor });
  assert.deepEqual(filterAuditGrid(grid).columns, [0, 1, 2]);
  assert.deepEqual(filterAuditGrid(grid, { columns: 'mathmaster' }).columns, [0, 1]);
  assert.deepEqual(filterAuditGrid(grid, { columns: 'teams' }).columns, [2]);
  assert.deepEqual(filterAuditGrid(grid, { columns: quiz }).columns, [2], 'only my column');
  const only = filterAuditGrid(grid, { onlyMismatches: true });
  assert.deepEqual(only.columns, [0]);
  assert.deepEqual(only.rows.map((row) => row.label), ['Ben', 'Cy']);
  assert.deepEqual(filterAuditGrid(grid, { columns: quiz, onlyMismatches: true }), { columns: [], rows: [] });
});

test('a make-up rule on the teacher\'s own TEAMS assignment, and a section not read yet', () => {
  const sections = [
    {
      sectionRef: SECTION, readAt: '2026-12-04T15:00:00Z',
      mirror: { version: 1, sectionRef: SECTION, readAt: '2026-12-04T15:00:00Z', lessons: [{ key: 'k', targetKey: `${CLASS}__makeup:${SECTION}:A9`, name: 'Quiz make-up', columnId: 'A9', cells: [['1500001', 'u-ada', 'queued', 40, 70, 'Raised by make-up rule 40 → 70']] }] },
      copy: { readAt: '2026-12-04T15:00:00Z', gradebook: { version: 1, sectionRef: SECTION, columns: [{ id: 'A9', name: 'Paper Quiz', category: 'Test', dueDate: '2026-11-20', count: 1, max: 100, source: 'matched', lessonKey: `${CLASS}__makeup:${SECTION}:A9` }], students: [{ sis: '1500001', average: 71, grades: { A9: 40 } }] } },
    },
    { sectionRef: '15000/55', mirror: null, copy: null },
  ];
  const grids = buildTeamsAuditGrid({ sections, makeupRules: { [`${SECTION}|A9`]: { options: [{ assignmentId: 'm1', title: 'Quiz Retake' }], effect: 'raise', cap: 70 } }, studentIdFor, labelFor });
  const [grid, unread] = grids;
  assert.equal(grid.columns[0].source, 'makeup');
  assert.equal(grid.rows[0].cells[0].reason.code, R.MAKEUP);
  assert.equal(grid.rows[0].average, '71');
  const lines = explainAuditCell({ grid, row: grid.rows[0], column: grid.columns[0], cell: grid.rows[0].cells[0] });
  assert.match(lines.join(' '), /a make-up rule raises grades here/);
  assert.match(lines.join(' '), /Quiz Retake can raise a grade here up to 70/);
  assert.deepEqual([unread.read, unread.columns.length], [false, 0]);
});

// THE WHOLE RULE (review of #731). A make-up rule with several options was
// described by its first option alone ("Practice A can raise a grade here"),
// which says less than the rule does. Every option and how many are needed.
test('"where from" describes a several-option make-up rule whole: every option and how many are needed', () => {
  const sectionsWith = () => [{
    sectionRef: SECTION, readAt: '2026-12-04T15:00:00Z',
    mirror: { version: 1, sectionRef: SECTION, readAt: '2026-12-04T15:00:00Z', lessons: [{ key: 'k', targetKey: `${CLASS}__makeup:${SECTION}:A9`, name: 'Quiz make-up', columnId: 'A9', cells: [['1500001', 'u-ada', 'queued', 40, 70, 'Raised by make-up rule 40 → 70']] }] },
    copy: { readAt: '2026-12-04T15:00:00Z', gradebook: { version: 1, sectionRef: SECTION, columns: [{ id: 'A9', name: 'Paper Quiz', category: 'Test', dueDate: '2026-11-20', count: 1, max: 100, source: 'matched', lessonKey: `${CLASS}__makeup:${SECTION}:A9` }], students: [{ sis: '1500001', average: 71, grades: { A9: 40 } }] } },
  }];
  const options = [{ assignmentId: 'm1', section: '', title: 'Practice A' }, { assignmentId: 'm2', section: '', title: 'Practice B' }, { assignmentId: 'm3', section: 'practice', title: 'Practice C' }];
  const linesFor = (rule) => {
    const [grid] = buildTeamsAuditGrid({ sections: sectionsWith(), makeupRules: { [`${SECTION}|A9`]: rule }, studentIdFor, labelFor });
    return explainAuditCell({ grid, row: grid.rows[0], column: grid.columns[0], cell: grid.rows[0].cells[0] }).join(' ');
  };
  const all = linesFor({ options, need: 'all', effect: 'raise', cap: 70 });
  assert.match(all, /Make-up rule: Raises Paper Quiz to the average of all 3, at most 70, once a student finishes every one: Practice A, Practice B and Practice C\./);
  assert.doesNotMatch(all, /Practice A can raise a grade here/, 'never the first option alone');
  assert.match(linesFor({ options, need: 1, effect: 'raise', cap: 80 }), /the best score, at most 80, once a student finishes any one of Practice A, Practice B or Practice C/);
  assert.match(linesFor({ options, need: 2, effect: 'raise', cap: 70 }), /the average of the best 2, at most 70, once a student finishes any 2 of Practice A, Practice B, Practice C/);
  // One option reads as before.
  assert.match(linesFor({ options: [options[0]], effect: 'raise', cap: 70 }), /Practice A can raise a grade here up to 70/);
});

// PRACTICE PASS GRADES ARE EXPECTED (review of #731). The grade the browser
// builds is the student's own, before the pass; the pass's 100 (or the grade
// kept when a pass is undone) is no "change in MathMaster".
test('a grade a Practice Pass gave, or kept when undone, is expected and labelled "Practice Pass", not "changed in MathMaster"', () => {
  const given = auditCellReason({ teams: 100, cell: [SIS, 'u-ada', 'verified', 100, 100, 'Already in TEAMS (entered by a teacher). Practice Pass: Practice counted as 100, from 45'], current: 45 });
  assert.deepEqual([given.code, given.words, given.differs], [R.PRACTICE_PASS, 'Practice Pass', false]);
  const plain = auditCellReason({ teams: 100, cell: [SIS, 'u-ada', 'verified', 100, 100, 'Practice Pass'], current: null });
  assert.deepEqual([plain.code, plain.differs], [R.PRACTICE_PASS, false]);
  const undone = auditCellReason({ teams: 62, cell: [SIS, 'u-ada', 'verified', 62, 62, 'Practice Pass undone: kept at 62, the TEAMS grade from before the pass'], current: 40 });
  assert.deepEqual([undone.code, undone.words, undone.differs], [R.PRACTICE_PASS, 'Practice Pass undone', false]);
  // Still to send: labelled, and still a difference (TEAMS does not have it yet).
  const toSend = auditCellReason({ teams: 45, cell: [SIS, 'u-ada', 'queued', 45, 100, 'Correction 45 → 100. Practice Pass: Practice counted as 100, from 45'], current: 45 });
  assert.deepEqual([toSend.code, toSend.words, toSend.differs], [R.PRACTICE_PASS, 'Practice Pass: waiting to send', true]);
  // The same cell with no pass note, and a changed grade: still "changed in MathMaster".
  const changed = auditCellReason({ teams: 100, cell: [SIS, 'u-ada', 'verified', 100, 100, ''], current: 45 });
  assert.equal(changed.code, R.CHANGED);
  // A pass still waiting on a review is not a grade the pass gave.
  const waiting = auditCellReason({ teams: 40, cell: [SIS, 'u-ada', 'verified', 40, 40, 'Practice Pass would make it 100, waiting for your integrity review'], current: 40 });
  assert.notEqual(waiting.code, R.PRACTICE_PASS);
  // Opened, it says why.
  const lines = explainAuditCell({ grid: {}, row: { onRoster: true }, column: { source: 'created' }, cell: { teams: '100', mathmaster: '100', reason: given, detail: 'Practice Pass: Practice counted as 100, from 45', source: true } });
  assert.ok(lines.some((line) => /A Practice Pass gave this grade/.test(line)), lines.join(' | '));
});

test('extra credit in "where from": the route, TEAMS\'s Extra Credit Only, and a 0 that is never sent', () => {
  const sections = [{
    sectionRef: SECTION, readAt: '2026-12-04T15:00:00Z',
    mirror: { version: 1, sectionRef: SECTION, readAt: '2026-12-04T15:00:00Z', lessons: [{ key: 'k', targetKey: `${CLASS}__bonus__classwork`, name: 'Bonus', columnId: 'B1', cells: [['1500001', 'u-ada', 'excused', '', null, 'Extra credit: no 0 is sent']] }] },
    copy: { readAt: '2026-12-04T15:00:00Z', gradebook: { version: 1, sectionRef: SECTION, columns: [{ id: 'B1', name: 'Bonus', category: 'Daily', dueDate: '2026-11-20', count: 1, max: 100, source: 'created', lessonKey: `${CLASS}__bonus__classwork`, extraCredit: true }], students: [{ sis: '1500001', average: 71, grades: {} }] } },
  }];
  // (Extra credit writes on for this class: the route is in force.)
  const [grid] = buildTeamsAuditGrid({ sections, routes: { [`${CLASS}__bonus__classwork`]: { post: 'extra' } }, studentIdFor, labelFor, extraCreditWrites: true });
  const cell = grid.rows[0].cells[0];
  assert.deepEqual([cell.reason.code, cell.reason.differs], [R.EXTRA_NO_ZERO, false]);
  const lines = explainAuditCell({ grid, row: grid.rows[0], column: grid.columns[0], cell }).join(' ');
  assert.match(lines, /Route: Extra credit\. The sync makes its TEAMS assignment with Extra Credit Only Y/);
  assert.match(lines, /TEAMS marks this assignment Extra Credit Only\./);
  assert.match(lines, /Extra credit never sends a 0/);
});

// Review round 2 of #731: "where this grade comes from" says only what is
// true for the class. With extra credit writes off, the sync makes and sets
// nothing for it; on the teacher's own assignment it never changes the setting.
test('extra credit in "where from" is true when writes are off, and on the teacher\'s own assignment', () => {
  const sectionsWith = (source) => [{
    sectionRef: SECTION, readAt: '2026-12-04T15:00:00Z',
    mirror: { version: 1, sectionRef: SECTION, readAt: '2026-12-04T15:00:00Z', lessons: [{ key: 'k', targetKey: `${CLASS}__bonus__classwork`, name: 'Bonus', columnId: 'B1', cells: [['1500001', 'u-ada', 'verified', 90, 90, '']] }] },
    copy: { readAt: '2026-12-04T15:00:00Z', gradebook: { version: 1, sectionRef: SECTION, columns: [{ id: 'B1', name: 'Bonus', category: 'Daily', dueDate: '2026-11-20', count: 1, max: 100, source, lessonKey: `${CLASS}__bonus__classwork` }], students: [{ sis: '1500001', average: 71, grades: { B1: 90 } }] } },
  }];
  const explain = (source, extraCreditWrites) => {
    const [grid] = buildTeamsAuditGrid({ sections: sectionsWith(source), routes: { [`${CLASS}__bonus__classwork`]: { post: 'extra' } }, studentIdFor, labelFor, extraCreditWrites });
    return explainAuditCell({ grid, row: grid.rows[0], column: grid.columns[0], cell: grid.rows[0].cells[0] }).join(' ');
  };
  const explainNoSwitch = () => {
    const [grid] = buildTeamsAuditGrid({ sections: sectionsWith('created'), routes: { [`${CLASS}__bonus__classwork`]: { post: 'extra' } }, studentIdFor, labelFor });
    return explainAuditCell({ grid, row: grid.rows[0], column: grid.columns[0], cell: grid.rows[0].cells[0] }).join(' ');
  };
  for (const source of ['created', 'matched']) {
    const off = explain(source, false);
    assert.ok(off.includes(AUDIT_EXTRA_OFF_WORDS), off);
    assert.doesNotMatch(off, /makes its TEAMS assignment with Extra Credit Only Y/, 'never promised while off');
  }
  assert.match(explain('created', true), /makes its TEAMS assignment with Extra Credit Only Y/);
  const own = explain('matched', true);
  assert.ok(own.includes(AUDIT_EXTRA_OWN_WORDS), own);
  assert.doesNotMatch(own, /makes its TEAMS assignment with Extra Credit Only Y/, 'the teacher\'s own is never made or changed');
  // The screen is told the class's stored switch.
  const card = readFileSync(new URL('../../src/components/teacher/TeamsSyncClassCard.jsx', import.meta.url), 'utf8');
  // On unless the class's stored switch says false (live check of 2026-12-06).
  assert.match(card, /<TeamsAuditGrid [^>]*extraCreditWrites=\{server\?\.capabilities\?\.extraCreditWrites !== false\}/);
  // Not told at all: on, as for any class without the stored switch.
  assert.match(explainNoSwitch(), /makes its TEAMS assignment with Extra Credit Only Y/);
  const screen = readFileSync(new URL('../../src/components/teacher/TeamsAuditGrid.jsx', import.meta.url), 'utf8');
  assert.match(screen, /targets, studentIdFor, labelFor, extraCreditWrites,\n {2}\}\) : null\), \[sections, targets, extraCreditWrites\]\)/);
});

test('speed: 35 students by 40 columns builds well inside a frame budget, and rows are windowed past 60', () => {
  const sis = Array.from({ length: 35 }, (_, index) => String(1600000 + index));
  const columns = Array.from({ length: 40 }, (_, index) => ({ id: `C${index}`, name: `Lesson ${index} - Classwork`, category: 'Daily', dueDate: '2026-11-10', count: 1, max: 100, source: 'created', lessonKey: `${CLASS}__l${index}__classwork` }));
  const lessons = columns.map((column, index) => ({ key: column.lessonKey, targetKey: column.lessonKey, name: column.name, columnId: column.id, cells: sis.map((id, row) => [id, `u${row}`, (row + index) % 7 === 0 ? 'queued' : 'verified', 80, (row + index) % 7 === 0 ? 85 : 80, (row + index) % 7 === 0 ? 'Correction 80 → 85' : '']) }));
  const sections = [{ sectionRef: SECTION, mirror: { version: 1, lessons }, copy: { readAt: 'x', gradebook: { version: 1, columns, students: sis.map((id) => ({ sis: id, average: 80, grades: Object.fromEntries(columns.map((column) => [column.id, 80])) })) } } }];
  const started = performance.now();
  for (let round = 0; round < 10; round += 1) buildTeamsAuditGrid({ sections, studentIdFor: () => '', labelFor });
  const each = (performance.now() - started) / 10;
  const [grid] = buildTeamsAuditGrid({ sections });
  assert.equal(grid.rows.length * grid.columns.length, 1400);
  assert.equal(grid.mismatches, 200);
  assert.ok(each < 50, `built in ${each.toFixed(1)} ms`);
  assert.deepEqual(auditRowWindow({ count: 35 }), { start: 0, end: 35, before: 0, after: 0 }, 'a class is drawn whole');
  const big = auditRowWindow({ count: 400, rowHeight: 40, scrollTop: 4000, height: 600 });
  assert.deepEqual([big.start, big.end, big.before, big.after], [94, 121, 3760, 11160]);
});

test('a newer TEAMS reading that already shows the grade the older mirror queued (or sent) agrees', () => {
  // The copy can be newer than the mirror: it needs only its own section read.
  assert.equal(auditCellReason({ teams: '80', cell: [SIS, 'u-ada', 'queued', 40, 80, 'Raised 40 → 80'] }).differs, false);
  assert.equal(auditCellReason({ teams: '80', cell: [SIS, 'u-ada', 'delivered', '', 80, 'Awaiting read-back'] }).differs, false);
  assert.equal(auditCellReason({ teams: '0', cell: [SIS, 'u-ada', 'queued', 85, 0, 'Integrity decision 85 → 0'] }).differs, false);
  assert.equal(auditCellReason({ teams: '40', cell: [SIS, 'u-ada', 'queued', 40, 80, 'Raised 40 → 80'] }).differs, true, 'still lower: still waiting');
  assert.equal(auditCellReason({ teams: '80', cell: [SIS, 'u-ada', 'queued', '', 80, 'New grade'] }, ).code, R.MATCH);
});

test('a class with two TEAMS sections: a student on neither roster is listed, blocked, and counted', () => {
  const lesson = (sectionRef, columnId, cells) => ({ key: `${ROOTS}@${sectionRef}`, targetKey: ROOTS, name: 'Roots - Classwork', columnId, cells });
  const copy = (sectionRef, columnId, sis) => ({ readAt: 'x', gradebook: { version: 1, sectionRef, columns: [{ id: columnId, name: 'Roots - Classwork', category: 'Daily', count: 1, max: 100, source: 'created', lessonKey: ROOTS }], students: [{ sis, average: 80, grades: { [columnId]: 90 } }] } });
  const sections = [
    { sectionRef: '15000/05', mirror: { version: 1, lessons: [lesson('15000/05', 'A1', [['1500001', 'u-ada', 'verified', 90, 90, '']])], unrouted: [{ targetKey: ROOTS, sisStudentId: '1500003', studentId: 'u-cy', status: 'blocked', detail: 'Not on any linked TEAMS section for the due date' }] }, copy: copy('15000/05', 'A1', '1500001') },
    { sectionRef: '15000/55', mirror: { version: 1, lessons: [lesson('15000/55', 'B1', [['1500002', 'u-ben', 'verified', 90, 90, '']])] }, copy: copy('15000/55', 'B1', '1500002') },
  ];
  const [first, second] = buildTeamsAuditGrid({ sections, targets: makeTargets(), studentIdFor, labelFor });
  const cy = first.rows.find((row) => row.label === 'Cy');
  assert.ok(cy, 'Cy is listed');
  assert.equal(cy.onRoster, false);
  assert.deepEqual([cy.cells[0].reason.code, cy.cells[0].reason.differs, cy.cells[0].mathmaster], [R.NOT_ON_ROSTER, true, '80']);
  assert.equal(first.mismatches, 1, 'the section does not say it agrees');
  assert.equal(second.rows.some((row) => row.label === 'Cy'), false, 'listed once, on the first section');
});

test('the routing screen lets the class\'s newer matches replace one it saved itself', () => {
  const source = readFileSync(new URL('../../src/components/teacher/TeamsRoutingScreen.jsx', import.meta.url), 'utf8');
  assert.match(source, /const stateMatches = state\?\.matches;\s*useEffect\(\(\) => \{ setSavedMatches\(null\); \}, \[stateMatches\]\);/);
  assert.match(source, /const matches = savedMatches \|\| state\?\.matches \|\| \{\};/);
});
