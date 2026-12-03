// Matching lessons to the teacher's own TEAMS assignments (Grade Export,
// 2026-11-29). On DeSoto's TEAMS every class already had its first lessons as
// the teacher's own assignments ("1. Warm-up: Literal Equations", #Count 1),
// and a sync would have made a second assignment for each and counted those
// grades twice. Here:
//   - the proposals, on the names read from DeSoto's TEAMS that day;
//   - the server: a preview keeps what TEAMS showed, a real sync waits for the
//     teacher's review, and a matched lesson writes into the teacher's own
//     assignment as a teacher's assignment (their grades, #Count and dates
//     stay; nothing new is made);
//   - the match request's checks.
import assert from 'node:assert/strict';
import test from 'node:test';

import {
  TeamsSyncInputError,
  changedTeamsLedgerKeys,
  normalizeTeamsMatchRequest,
  normalizeTeamsSections,
  normalizeTeamsTargets,
  teamsLedgerKeysFor,
  teamsRosterIndex,
  teamsSyncStep,
} from '../../functions/shared/teamsSyncServer.mjs';
import { TEAMS_EXCEPTION } from '../../functions/shared/teamsSyncEngine.mjs';
import {
  mathmasterLesson,
  teamsColumnLesson,
  teamsMatchConflicts,
  teamsMatchPayload,
  teamsMatchTable,
} from '../../src/platform/gradeTransfer/teamsSyncMatch.js';
import { createTeamsTestGradebook } from './helpers/teamsTestGradebook.mjs';

// ---- the proposals, on what DeSoto's TEAMS and MathMaster held (Algebra I, Period 7) ----

const P7_LESSONS = [
  ['Solving Linear Equations (M3 T1 L1)', '2026-10-29', '2026-11-02'],
  ['Literal Equations (M3 T1 L2)', '2026-11-05', '2026-11-06'],
  ['Modeling and Solving Linear Inequalities (M3 T1 L3)', '2026-11-06', '2026-11-09'],
  ['Solving Systems by Substitution (M3 T2 L2)', '2026-11-12', '2026-11-13'],
  ['Solving Systems by Graphing (M3 T2 L1)', '2026-11-10', '2026-11-13'],
].flatMap(([title, assignedDate, dueDate], lesson) => ['Warm-Up', 'Classwork', 'Practice', 'DOL'].map((part) => ({
  key: `period-7__l${lesson}__${part.toLowerCase()}`,
  name: `${title} - ${part}`,
  assignedDate, dueDate, closed: true,
}))).concat([
  { key: 'period-7__dol4__practice', name: 'Algebra I — DOL #4 Review - Practice', assignedDate: '2026-11-17', dueDate: '2026-11-18', closed: true },
  { key: 'period-7__m3t1makeup', name: 'Algebra I M3 T1 Assessment — Make-Up', assignedDate: '2026-11-13', dueDate: '2026-11-20', closed: false },
]);
// As TEAMS listed them, including the teacher's own spacing.
const P7_TEAMS = [
  ['1. Warm-up: Literal Equations', '2026-11-05'], ['1. Warm-up: Solving Linear Equations', '2026-11-05'], ['1.Warm-up: Solving Inequalities', '2026-11-05'],
  ['2. Classwork: Literal Equations', '2026-11-05'], ['2. Classwork: Solving Linear Equations', '2026-11-05'], ['2.Classwork:Solving Inequalities', '2026-11-05'],
  ['3. Practice: Solving Inequalities', '2026-11-05'], ['3. Practice: Solving Linear Equations', '2026-11-05'], ['3.Practice: Literal Equations', '2026-11-05'],
  ['4. DOL/ET: Literal Equations', '2026-11-05'], ['4. DOL/ET: Solving Inequalities', '2026-11-05'], ['4. DOL/ET: Solving Linear Equations', '2026-11-05'],
  ['District M3 T1 Assessment', '2026-11-12'],
  ['1. Warm-up: Solving Systems by Graphing', '2026-11-17'], ['2. Classwork: Solving Systems by Graphing', '2026-11-17'],
  ['3. Practice: Solving Systems by Graphing', '2026-11-17'], ['4.DOL/ET: Solving Systems by Graphing', '2026-11-17'],
  ['DOL 4', '2026-11-19'],
].map(([name, dueDate], index) => ({ id: `C${index}`, name, dueDate, assignedDate: dueDate, category: 'Daily', weight: 1, markingPeriod: '3rd Six Weeks' }));
const P7_SECTION = '15000/09';
const p7Table = (extra = {}) => teamsMatchTable({
  targets: P7_LESSONS, sections: [{ sectionRef: P7_SECTION }], teamsColumns: { [P7_SECTION]: { readAt: '2026-11-29T19:00:00Z', columns: P7_TEAMS } }, ...extra,
});
const nameOf = (id) => P7_TEAMS.find((column) => column.id === id)?.name || '';

test('a TEAMS name is read as the teacher wrote it: its numbering, part and lesson', () => {
  assert.deepEqual(teamsColumnLesson('4. DOL/ET: Literal Equations'), { part: 'DOL', words: ['literal', 'equation'] });
  assert.deepEqual(teamsColumnLesson('2.Classwork:Solving Inequalities'), { part: 'Classwork', words: ['solving', 'inequality'] });
  assert.deepEqual(teamsColumnLesson('1.Warm-up Rational Exponents'), { part: 'Warm-Up', words: ['rational', 'exponent'] });
  assert.deepEqual(teamsColumnLesson('District M3 T1 Assessment').part, '');
  // MathMaster's fitted names: the part after the last " - ", a ~hash dropped.
  assert.deepEqual(mathmasterLesson('Modeling and Solving Linear Inequalities Honors ~u3lq - Practice'), { part: 'Practice', words: ['modeling', 'solving', 'linear', 'inequality'] });
  assert.equal(mathmasterLesson('Algebra I M3 T1 Assessment — Make-Up').part, '');
});

test('each of the teacher\'s lesson assignments is proposed for its own lesson section, and nothing else is', () => {
  const [section] = p7Table();
  const proposed = Object.fromEntries(section.rows.filter((row) => row.choice).map((row) => [row.lesson, nameOf(row.choice)]));
  assert.deepEqual(proposed, {
    'Solving Linear Equations (M3 T1 L1) - Warm-Up': '1. Warm-up: Solving Linear Equations',
    'Solving Linear Equations (M3 T1 L1) - Classwork': '2. Classwork: Solving Linear Equations',
    'Solving Linear Equations (M3 T1 L1) - Practice': '3. Practice: Solving Linear Equations',
    'Solving Linear Equations (M3 T1 L1) - DOL': '4. DOL/ET: Solving Linear Equations',
    'Literal Equations (M3 T1 L2) - Warm-Up': '1. Warm-up: Literal Equations',
    'Literal Equations (M3 T1 L2) - Classwork': '2. Classwork: Literal Equations',
    'Literal Equations (M3 T1 L2) - Practice': '3.Practice: Literal Equations',
    'Literal Equations (M3 T1 L2) - DOL': '4. DOL/ET: Literal Equations',
    'Modeling and Solving Linear Inequalities (M3 T1 L3) - Warm-Up': '1.Warm-up: Solving Inequalities',
    'Modeling and Solving Linear Inequalities (M3 T1 L3) - Classwork': '2.Classwork:Solving Inequalities',
    'Modeling and Solving Linear Inequalities (M3 T1 L3) - Practice': '3. Practice: Solving Inequalities',
    'Modeling and Solving Linear Inequalities (M3 T1 L3) - DOL': '4. DOL/ET: Solving Inequalities',
    // Graphing, not Substitution: the TEAMS name's every lesson word must be in the title.
    'Solving Systems by Graphing (M3 T2 L1) - Warm-Up': '1. Warm-up: Solving Systems by Graphing',
    'Solving Systems by Graphing (M3 T2 L1) - Classwork': '2. Classwork: Solving Systems by Graphing',
    'Solving Systems by Graphing (M3 T2 L1) - Practice': '3. Practice: Solving Systems by Graphing',
    'Solving Systems by Graphing (M3 T2 L1) - DOL': '4.DOL/ET: Solving Systems by Graphing',
  });
  // A whole assignment's name says too little: the district test is not the make-up.
  assert.ok(section.rows.every((row) => row.choice !== 'C12' && row.choice !== 'C17'));
  assert.ok(section.rows.filter((row) => row.choice).every((row) => row.proposed));
});

test('a lesson with no TEAMS assignment of its own is not given one that only shares some words', () => {
  // Substitution was never entered in TEAMS; Graphing was. They share "Solving Systems".
  const [section] = teamsMatchTable({
    targets: [{ key: 'p7__sub__classwork', name: 'Solving Systems by Substitution (M3 T2 L2) - Classwork', assignedDate: '2026-11-12', dueDate: '2026-11-13' }],
    sections: [{ sectionRef: P7_SECTION }],
    teamsColumns: { [P7_SECTION]: { readAt: '2026-11-29T19:00:00Z', columns: [{ id: 'G2', name: '2. Classwork: Solving Systems by Graphing', dueDate: '2026-11-12' }] } },
  });
  assert.equal(section.rows[0].choice, '', 'left for a new TEAMS assignment');
});

test('a saved match holds its assignment, a synced lesson is not offered, and after a review nothing is proposed again', () => {
  const graphingWarmUp = 'period-7__l4__warm-up@15000/09';
  const linearWarmUp = 'period-7__l0__warm-up@15000/09';
  const [saved] = p7Table({ matches: { [graphingWarmUp]: { columnId: 'C1' } }, columnMap: { [linearWarmUp]: 'A77' } });
  const rowOf = (key) => saved.rows.find((row) => row.key === key);
  assert.equal(rowOf(graphingWarmUp).choice, 'C1');
  assert.equal(rowOf(graphingWarmUp).proposed, false);
  assert.equal(rowOf(linearWarmUp).synced, 'A77');
  assert.ok(saved.rows.every((row) => row.key === graphingWarmUp || row.choice !== 'C1'), 'a saved column is not proposed for another lesson');

  const [reviewed] = p7Table({ reviewed: true, matches: { [graphingWarmUp]: { columnId: 'C1' } } });
  assert.deepEqual(reviewed.rows.filter((row) => row.choice).map((row) => row.key), [graphingWarmUp]);
});

test('Save sends every lesson section, matched or new, and two lessons on one assignment are caught first', () => {
  const table = p7Table();
  const payload = teamsMatchPayload(table, { 'period-7__l1__dol@15000/09': '' });
  assert.equal(payload.length, P7_LESSONS.length);
  assert.equal(payload.filter((entry) => entry.columnId).length, 15, 'the 16 proposals, less the one set back to new');
  assert.equal(payload.find((entry) => entry.targetKey === 'period-7__l1__dol').columnId, null);
  assert.deepEqual(teamsMatchConflicts(table, { 'period-7__l3__dol@15000/09': 'C9' }), [
    { sectionRef: P7_SECTION, columnId: 'C9', keys: ['period-7__l1__dol@15000/09', 'period-7__l3__dol@15000/09'] },
  ]);
});

// ---- the server, against the synthetic TEAMS gradebook ----

const CLASS = 'alg2p2';
const SECTION = '15041/02';
const periods = [{ id: 'MP3', start: '2026-11-02', end: '2026-12-18' }];
const students = [{ id: 'u-ada', sisStudentId: '1504101' }, { id: 'u-ben', sisStudentId: '1504102' }, { id: 'u-cal', sisStudentId: '1504103' }];
const NTH_ROOTS = `${CLASS}__nth-roots__classwork`;
const targets = (overrides = {}) => normalizeTeamsTargets({
  classId: CLASS,
  roster: teamsRosterIndex(students),
  targets: [{
    key: NTH_ROOTS, name: 'Algebra II Honors — nth Roots - Classwork', category: 'Daily',
    assignedDate: '2026-11-09', dueDate: '2026-11-10', closed: true,
    rows: [{ studentId: 'u-ada', sisStudentId: '1504101', grade: 90 }, { studentId: 'u-ben', sisStudentId: '1504102', grade: 72 }, { studentId: 'u-cal', sisStudentId: '1504103', grade: 85 }],
    ...overrides,
  }],
}).targets;

// TEAMS as the teacher left it: their own assignment for the lesson, with two grades entered by hand.
const teacherTeams = () => {
  const gradebook = createTeamsTestGradebook({
    sections: { [SECTION]: { markingPeriods: periods, categories: { Daily: 60, Test: 40 }, roster: students.map(({ sisStudentId }) => ({ sisStudentId, enteredOn: '2026-08-13' })) } },
    importOnly: true,
  });
  const own = gradebook.teacherCreateColumn(SECTION, { name: '2. Classwork: Nth Roots', category: 'Daily', markingPeriod: 'MP3', assignedDate: '2026-11-09', dueDate: '2026-11-09', weight: 1 });
  gradebook.teacherEnter(own, '1504101', '90');
  gradebook.teacherEnter(own, '1504102', '70'); // lower than MathMaster's 72: the sync raises it
  return { gradebook, own };
};

const makeServer = () => {
  const store = { classState: { sections: normalizeTeamsSections([{ sectionRef: SECTION }]) }, ledger: {} };
  const step = ({ list, readbacks, outcomes = [], dryRun = false }) => {
    const keys = teamsLedgerKeysFor(list, store.classState.sections);
    const ledger = Object.fromEntries(keys.filter((key) => store.ledger[key]).map((key) => [key, store.ledger[key]]));
    const result = teamsSyncStep({ classState: store.classState, targets: list, ledger, readbacks, outcomes, runnerId: 'runner-aaaaaaaa', now: Date.parse('2026-11-30T15:00:00Z'), dryRun });
    if (result.changed) {
      changedTeamsLedgerKeys(ledger, result.ledger).forEach((key) => { store.ledger[key] = structuredClone(result.ledger[key]); });
      store.classState = structuredClone(result.classState);
    } else if (result.teamsColumns) {
      store.classState = { ...store.classState, teamsColumns: structuredClone(result.teamsColumns) }; // as the callable keeps a preview's
    }
    return result.response;
  };
  // What setTeamsSyncMatches stores.
  const saveMatches = (matches) => {
    const saved = normalizeTeamsMatchRequest({ matches }, CLASS, store.classState);
    store.classState = { ...store.classState, matches: saved.matches, matchesReviewedAt: '2026-11-30T14:00:00Z' };
  };
  return { store, step, saveMatches };
};

const applyOp = async (gradebook, op) => {
  if (op.type === 'createColumn') return { opId: op.opId, ok: true, columnId: await gradebook.createColumn(op.sectionRef, op.spec) };
  if (op.type === 'setWeight') { await gradebook.setColumnWeight(op.columnId, op.weight); return { opId: op.opId, ok: true }; }
  if (op.type === 'deleteColumn') { await gradebook.deleteColumn(op.columnId); return { opId: op.opId, ok: true }; }
  if (op.type === 'setColumnDates') { await gradebook.setColumnDates(op.columnId, op); return { opId: op.opId, ok: true }; }
  return { opId: op.opId, ok: true, ...(await gradebook.importScores(op.columnId, op.importFile.body, { overwrite: op.importFile.overwrite })) };
};
const sync = async (server, gradebook, list) => {
  let outcomes = [];
  let response;
  for (let round = 0; round < 10; round += 1) {
    response = server.step({ list, readbacks: { [SECTION]: await gradebook.readGradebook(SECTION) }, outcomes });
    if (response.status !== 'work') return response;
    outcomes = [];
    for (const op of response.ops) outcomes.push(await applyOp(gradebook, op));
  }
  return response;
};

test('a preview keeps the TEAMS assignments it read, names and dates only, and records nothing else', async () => {
  const { gradebook, own } = teacherTeams();
  const server = makeServer();
  const preview = server.step({ list: targets(), readbacks: { [SECTION]: await gradebook.readGradebook(SECTION) }, dryRun: true });
  assert.deepEqual(preview.ops.map((op) => op.type), ['createColumn'], 'unmatched, the preview shows a second assignment would be made');
  assert.deepEqual(server.store.ledger, {});
  assert.equal(server.store.classState.lastStep, undefined);
  const kept = server.store.classState.teamsColumns[SECTION];
  assert.deepEqual(kept.columns.map((column) => [column.id, column.name, column.dueDate, column.weight]), [[own, '2. Classwork: Nth Roots', '2026-11-09', 1]]);
  assert.doesNotMatch(JSON.stringify(kept), /1504101|"90"|"70"/, 'no student and no grade is kept');
});

test('until the teacher has reviewed the matches, a sync makes no TEAMS assignment beside theirs', async () => {
  const { gradebook } = teacherTeams();
  const server = makeServer();
  const response = await sync(server, gradebook, targets());
  assert.equal(response.status, 'needsMatching');
  assert.deepEqual(response.ops, []);
  assert.equal(gradebook.columnsIn(SECTION).length, 1, 'still only the teacher\'s own assignment');
  assert.equal(server.store.classState.lastStep.status, 'needsMatching');
  assert.equal(server.store.classState.lastStep.unknownColumns, 1);
  assert.ok(server.store.classState.teamsColumns[SECTION], 'what TEAMS showed is kept, so Grade Export can match');
});

test('a matched lesson goes into the teacher\'s own assignment: nothing new is made, their #Count and dates stay, blanks are filled, and a lower grade is raised', async () => {
  const { gradebook, own } = teacherTeams();
  const server = makeServer();
  server.step({ list: targets(), readbacks: { [SECTION]: await gradebook.readGradebook(SECTION) }, dryRun: true });
  server.saveMatches([{ targetKey: NTH_ROOTS, sectionRef: SECTION, columnId: own }]);
  const response = await sync(server, gradebook, targets());
  assert.equal(response.status, 'done');
  assert.equal(gradebook.columnsIn(SECTION).length, 1, 'no second assignment');
  assert.equal(gradebook.cell(own, '1504101'), '90');
  assert.equal(String(gradebook.cell(own, '1504102')), '72', 'the lower grade the teacher entered is raised to MathMaster\'s');
  assert.equal(String(gradebook.cell(own, '1504103')), '85', 'the missing grade is added');
  assert.equal(gradebook.columnById(own).weight, 1, 'their #Count is left as it was');
  assert.equal(gradebook.columnById(own).dueDate, '2026-11-09', 'and their dates');
  assert.deepEqual(response.exceptions, [], 'a raise is not something to decide');
  const entry = server.store.ledger[`${NTH_ROOTS}@${SECTION}`];
  assert.equal(entry.columnId, own);
  assert.equal(entry.created, false, 'recorded as the teacher\'s assignment');
  assert.equal(server.store.classState.columnMap[`${NTH_ROOTS}@${SECTION}`], own);
});

test('reviewed with no match, the sync makes the lesson its own TEAMS assignment, as before', async () => {
  const { gradebook } = teacherTeams();
  const server = makeServer();
  server.step({ list: targets(), readbacks: { [SECTION]: await gradebook.readGradebook(SECTION) }, dryRun: true });
  server.saveMatches([{ targetKey: NTH_ROOTS, sectionRef: SECTION, columnId: null }]);
  assert.equal((await sync(server, gradebook, targets())).status, 'done');
  assert.deepEqual(gradebook.columnsIn(SECTION).map((column) => column.name).sort(), ['2. Classwork: Nth Roots', 'Algebra II Honors — nth Roots - Classwork']);
});

test('a matched assignment that is gone from TEAMS is reported, and nothing is made in its place', async () => {
  const { gradebook, own } = teacherTeams();
  const server = makeServer();
  server.step({ list: targets(), readbacks: { [SECTION]: await gradebook.readGradebook(SECTION) }, dryRun: true });
  server.saveMatches([{ targetKey: NTH_ROOTS, sectionRef: SECTION, columnId: own }]);
  gradebook.teacherDelete(own);
  const response = await sync(server, gradebook, targets());
  assert.equal(response.status, 'done');
  assert.equal(gradebook.columnsIn(SECTION).length, 0);
  assert.ok(response.exceptions.some((item) => item.code === TEAMS_EXCEPTION.MATCHED_COLUMN_MISSING));
});

test('Remove from TEAMS on a matched lesson leaves the teacher\'s assignment in TEAMS', async () => {
  const { gradebook, own } = teacherTeams();
  const server = makeServer();
  server.step({ list: targets(), readbacks: { [SECTION]: await gradebook.readGradebook(SECTION) }, dryRun: true });
  server.saveMatches([{ targetKey: NTH_ROOTS, sectionRef: SECTION, columnId: own }]);
  server.store.classState.removals = { [NTH_ROOTS]: { requestedAt: '2026-11-30T14:30:00Z' } };
  const response = await sync(server, gradebook, targets());
  assert.equal(response.status, 'done');
  assert.ok(gradebook.columnById(own), 'never deleted');
  assert.equal(gradebook.calls.deleteColumn.length, 0);
  // Grade Export's "Removed from TEAMS" list says it was left there.
  assert.deepEqual(server.store.classState.lastStep.removals.map((item) => [item.targetKey, item.state]), [[NTH_ROOTS, 'left']]);
  assert.equal(server.store.ledger[`${NTH_ROOTS}@${SECTION}`].leftColumnId, own);
});

test('a teacher\'s matched assignment is not taken by another lesson whose name is the same', async () => {
  const { gradebook } = teacherTeams();
  const twin = gradebook.teacherCreateColumn(SECTION, { name: 'Algebra II Honors — nth Roots - Classwork', category: 'Daily', markingPeriod: 'MP3', assignedDate: '2026-11-09', dueDate: '2026-11-10', weight: 1 });
  const server = makeServer();
  const list = [...targets(), ...normalizeTeamsTargets({
    classId: CLASS, roster: teamsRosterIndex(students),
    targets: [{ key: `${CLASS}__nth-roots__classwork-copy`, name: 'Algebra II Honors — nth Roots - Classwork', category: 'Daily', assignedDate: '2026-11-09', dueDate: '2026-11-10', closed: true, rows: [] }],
  }).targets];
  server.step({ list, readbacks: { [SECTION]: await gradebook.readGradebook(SECTION) }, dryRun: true });
  // The teacher matched the first lesson to the same-named assignment.
  server.saveMatches([{ targetKey: NTH_ROOTS, sectionRef: SECTION, columnId: twin }, { targetKey: `${CLASS}__nth-roots__classwork-copy`, sectionRef: SECTION, columnId: null }]);
  const response = server.step({ list, readbacks: { [SECTION]: await gradebook.readGradebook(SECTION) }, dryRun: true });
  const plans = Object.fromEntries(response.plans.map((plan) => [plan.targetKey, plan.columnId]));
  assert.equal(plans[NTH_ROOTS], twin);
  assert.notEqual(plans[`${CLASS}__nth-roots__classwork-copy`], twin);
});

test('a match request is checked against the class, its sections and what TEAMS showed', () => {
  const classState = {
    sections: normalizeTeamsSections([{ sectionRef: SECTION }]),
    teamsColumns: { [SECTION]: { columns: [{ id: 'A1', name: '2. Classwork: Nth Roots' }, { id: 'A2', name: '3. Practice: Nth Roots' }] } },
    columnMap: { [`${CLASS}__synced__dol@${SECTION}`]: 'A9' },
  };
  const check = (matches) => normalizeTeamsMatchRequest({ matches }, CLASS, classState);
  assert.deepEqual(check([{ targetKey: NTH_ROOTS, sectionRef: SECTION, columnId: 'A1' }, { targetKey: `${CLASS}__other`, sectionRef: SECTION, columnId: null }]).matches, {
    [`${NTH_ROOTS}@${SECTION}`]: { columnId: 'A1', columnName: '2. Classwork: Nth Roots' },
  });
  assert.throws(() => check([{ targetKey: NTH_ROOTS, sectionRef: SECTION, columnId: 'A7' }]), TeamsSyncInputError, 'an assignment MathMaster did not read');
  assert.throws(() => check([{ targetKey: NTH_ROOTS, sectionRef: SECTION, columnId: 'A1' }, { targetKey: `${CLASS}__b`, sectionRef: SECTION, columnId: 'A1' }]), /matched to two lessons/);
  assert.throws(() => check([{ targetKey: NTH_ROOTS, sectionRef: '15041/03', columnId: 'A1' }]), /not one of this class's TEAMS sections/);
  assert.throws(() => check([{ targetKey: 'other-class__nth-roots__classwork', sectionRef: SECTION, columnId: 'A1' }]), /does not belong to this class/);
  assert.throws(() => check([{ targetKey: `${CLASS}__synced__dol`, sectionRef: SECTION, columnId: 'A2' }]), /already writes to TEAMS/);
  assert.throws(() => check([{ targetKey: NTH_ROOTS, sectionRef: SECTION, columnId: 'A9' }]), TeamsSyncInputError, 'an assignment another lesson already writes to');
  assert.throws(() => check([{ targetKey: NTH_ROOTS, sectionRef: SECTION, columnId: null }, { targetKey: NTH_ROOTS, sectionRef: SECTION, columnId: 'A1' }]), /listed twice/);
});

test('every preview and step keeps a copy of the whole TEAMS gradebook: the teacher\'s own assignment and grades, and TEAMS\'s average', async () => {
  const { gradebook, own } = teacherTeams();
  const server = makeServer();
  // What the extension (0.5.2) adds from the roster's Avg column.
  const readbacks = async () => ({ [SECTION]: { ...(await gradebook.readGradebook(SECTION)), averages: { 1504101: 90, 1504102: 'NG' } } });
  const copiesOf = async ({ dryRun }) => teamsSyncStep({
    classState: server.store.classState, targets: targets(), ledger: server.store.ledger, readbacks: await readbacks(),
    runnerId: 'runner-aaaaaaaa', now: Date.parse('2026-11-30T15:00:00Z'), dryRun,
  }).copies;

  const preview = (await copiesOf({ dryRun: true }))[SECTION];
  assert.deepEqual(preview.columns.map((column) => [column.id, column.name, column.source, column.lessonKey]), [[own, '2. Classwork: Nth Roots', 'teams', '']]);
  assert.deepEqual(preview.students.map((student) => [student.sis, student.average, student.grades[own]]), [
    ['1504101', 90, 90], ['1504102', 'NG', 70], ['1504103', null, undefined],
  ]);
  // A step that stops for matching still keeps what TEAMS showed.
  const held = await copiesOf({ dryRun: false });
  assert.equal(held[SECTION].columns.length, 1);

  server.step({ list: targets(), readbacks: await readbacks(), dryRun: true }); // as the teacher's Preview, before matching
  server.saveMatches([{ targetKey: NTH_ROOTS, sectionRef: SECTION, columnId: own }]);
  await sync(server, gradebook, targets());
  const after = (await copiesOf({ dryRun: false }))[SECTION];
  assert.deepEqual(after.columns.map((column) => [column.id, column.source, column.lessonKey]), [[own, 'matched', NTH_ROOTS]]);
  assert.deepEqual(after.students.map((student) => student.grades[own]), [90, 72, 85], 'their higher grade stays, the lower one is raised, the blank is filled');
});
