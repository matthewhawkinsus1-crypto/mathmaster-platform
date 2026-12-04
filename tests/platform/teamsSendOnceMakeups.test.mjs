// "Send this one now" and make-ups for TEAMS grades (owner 2026-12-02):
// functions/shared/teamsSyncServer.mjs (the rules and the sync step) and
// src/platform/gradeTransfer/teamsGradebookCopyView.js (what Grade Export
// lists). Synthetic data, against the synthetic TEAMS gradebook.
import assert from 'node:assert/strict';
import test from 'node:test';

import {
  TEAMS_MAKEUP_LIMIT,
  TEAMS_SEND_ONCE_MS,
  activeTeamsSendOnce,
  applyTeamsMakeupRequest,
  changedTeamsLedgerKeys,
  normalizeTeamsMakeupRequest,
  normalizeTeamsSections,
  normalizeTeamsSendOnceRequest,
  normalizeTeamsTargets,
  teamsLedgerKeysFor,
  teamsMakeupKey,
  teamsMakeupState,
  teamsRosterIndex,
  teamsSyncStep,
} from '../../functions/shared/teamsSyncServer.mjs';
import { buildTeamsMakeupRows, teamsMakeupOptions } from '../../src/platform/gradeTransfer/teamsGradebookCopyView.js';
import { createTeamsTestGradebook } from './helpers/teamsTestGradebook.mjs';

const CLASS = 'alg1p1';
const SECTION = '15001/01';
const NOW = Date.parse('2026-12-02T15:00:00Z');
const students = [{ id: 'u-ada', sisStudentId: '1500101' }, { id: 'u-ben', sisStudentId: '1500102' }];
const lesson = (slug, name, grades) => ({
  key: `${CLASS}__${slug}`, name, category: 'Daily', assignedDate: '2026-11-16', dueDate: '2026-11-17', closed: true,
  rows: students.map((student, index) => ({ studentId: student.id, sisStudentId: student.sisStudentId, grade: grades[index] })),
});
const targets = () => normalizeTeamsTargets({
  classId: CLASS,
  roster: teamsRosterIndex(students),
  targets: [lesson('systems__warmup', 'Systems - Warm-Up', [90, 80]), lesson('systems__classwork', 'Systems - Classwork', [70, 60])],
}).targets;
const WARMUP = `${CLASS}__systems__warmup`;
const CLASSWORK = `${CLASS}__systems__classwork`;

test('a one-time send names one of this class\'s lessons, or cancels; it lapses after a day', () => {
  assert.deepEqual(normalizeTeamsSendOnceRequest({ sendOnce: WARMUP }, CLASS), { targetKey: WARMUP });
  assert.equal(normalizeTeamsSendOnceRequest({ sendOnce: null }, CLASS), null);
  assert.throws(() => normalizeTeamsSendOnceRequest({ sendOnce: 'other__systems__warmup' }, CLASS), /does not belong to this class/);
  assert.throws(() => normalizeTeamsSendOnceRequest({ sendOnce: '' }, CLASS), /does not belong/);
  assert.throws(() => normalizeTeamsSendOnceRequest({}, CLASS), /does not belong/, 'absent is not a cancel');
  const at = new Date(NOW).toISOString();
  const until = new Date(NOW + TEAMS_SEND_ONCE_MS).toISOString();
  assert.equal(TEAMS_SEND_ONCE_MS, 24 * 60 * 60 * 1000);
  assert.deepEqual(activeTeamsSendOnce({ targetKey: WARMUP, at, until }, NOW), { targetKey: WARMUP, at, until });
  assert.deepEqual(activeTeamsSendOnce({ targetKey: WARMUP, until }, NOW + TEAMS_SEND_ONCE_MS - 1)?.targetKey, WARMUP);
  assert.equal(activeTeamsSendOnce({ targetKey: WARMUP, until }, NOW + TEAMS_SEND_ONCE_MS), null, 'lapsed');
  assert.equal(activeTeamsSendOnce({ targetKey: WARMUP, until: 'never' }, NOW), null);
  assert.equal(activeTeamsSendOnce({ targetKey: 'bad key!', until }, NOW), null);
  assert.equal(activeTeamsSendOnce(null, NOW), null);
  assert.equal(activeTeamsSendOnce('x', NOW), null);
});

// The callable, without Firestore: state in, state out; the extension's loop.
const makeServer = (classState = {}) => {
  const store = { classState: { sections: normalizeTeamsSections([{ sectionRef: SECTION }]), matchesReviewedAt: '2026-12-01T00:00:00Z', ...classState }, ledger: {} };
  const step = ({ readbacks, outcomes = [], dryRun = false, now = NOW }) => {
    const list = targets();
    const keys = teamsLedgerKeysFor(list, store.classState.sections);
    const ledger = Object.fromEntries(keys.filter((key) => store.ledger[key]).map((key) => [key, store.ledger[key]]));
    const result = teamsSyncStep({ classState: store.classState, targets: list, ledger, readbacks, outcomes, runnerId: 'runner-aaaaaaaa', now, dryRun });
    if (result.changed) {
      changedTeamsLedgerKeys(ledger, result.ledger).forEach((key) => { store.ledger[key] = structuredClone(result.ledger[key]); });
      store.classState = structuredClone(result.classState);
    }
    return result.response;
  };
  return { store, step };
};
const gradebook = () => createTeamsTestGradebook({
  sections: { [SECTION]: { markingPeriods: [{ id: 'MP3', start: '2026-11-02', end: '2026-12-18' }], categories: { Daily: 60, Test: 40 }, roster: students.map(({ sisStudentId }) => ({ sisStudentId, enteredOn: '2026-08-13' })) } },
  importOnly: true,
});
const applyOp = async (book, op) => {
  if (op.type === 'createColumn') return { opId: op.opId, ok: true, columnId: await book.createColumn(op.sectionRef, op.spec) };
  if (op.type === 'setWeight') { await book.setColumnWeight(op.columnId, op.weight); return { opId: op.opId, ok: true }; }
  if (op.type === 'setColumnDates') { await book.setColumnDates(op.columnId, op); return { opId: op.opId, ok: true }; }
  return { opId: op.opId, ok: true, ...(await book.importScores(op.columnId, op.importFile.body, { overwrite: op.importFile.overwrite })) };
};
const run = async (server, book, { now = NOW } = {}) => {
  let outcomes = [];
  const seen = [];
  for (let round = 0; round < 12; round += 1) {
    const response = server.step({ readbacks: { [SECTION]: await book.readGradebook(SECTION) }, outcomes, now });
    seen.push(response);
    if (response.status !== 'work') return seen;
    outcomes = [];
    for (const op of response.ops) outcomes.push(await applyOp(book, op));
  }
  return seen;
};
const sendOnce = (targetKey, now = NOW) => ({ targetKey, at: new Date(now).toISOString(), until: new Date(now + TEAMS_SEND_ONCE_MS).toISOString() });

test('a one-time send writes only its lesson, and once that is done the saved choice applies again', async () => {
  const book = gradebook();
  const server = makeServer({ sendOnce: sendOnce(CLASSWORK) });
  // A Preview shows what the one-time send would do, and spends nothing.
  const preview = server.step({ readbacks: { [SECTION]: await book.readGradebook(SECTION) }, dryRun: true });
  assert.equal(preview.sendOnce, CLASSWORK);
  assert.equal(preview.chosen, 1);
  assert.equal(server.store.classState.sendOnce.targetKey, CLASSWORK);

  const first = await run(server, book);
  const names = book.columnsIn(SECTION).map((column) => column.name);
  assert.equal(names.length, 1, 'only the one lesson was made in TEAMS');
  assert.match(names[0], /Classwork/);
  assert.ok(first.every((response) => response.sendOnce === CLASSWORK));
  assert.equal(first.at(-1).status, 'done');
  assert.equal(server.store.classState.sendOnce, null, 'spent once its lesson had nothing left to send');
  assert.equal(server.store.classState.lastStep.sendOnce, CLASSWORK);

  // The next sync is the class's own choice: every lesson.
  const next = await run(server, book);
  assert.equal(book.columnsIn(SECTION).length, 2);
  assert.ok(next.every((response) => response.sendOnce === undefined && response.chosen === undefined));
});

test('a one-time send outranks a saved choice that leaves its lesson out, and the choice is kept', async () => {
  const book = gradebook();
  const selection = { mode: 'chosen', targetKeys: [WARMUP] };
  const server = makeServer({ selection, sendOnce: sendOnce(CLASSWORK) });
  await run(server, book);
  assert.deepEqual(book.columnsIn(SECTION).map((column) => column.name).filter((name) => /Warm-Up/.test(name)), [], 'the saved choice waits');
  assert.deepEqual(server.store.classState.selection, selection);
  await run(server, book);
  assert.equal(book.columnsIn(SECTION).length, 2, 'then the saved choice (Warm-Up) is sent');
});

test('a lapsed one-time send is ignored and dropped', async () => {
  const book = gradebook();
  const server = makeServer({ sendOnce: sendOnce(CLASSWORK, NOW - TEAMS_SEND_ONCE_MS - 1) });
  const seen = await run(server, book);
  assert.ok(seen.every((response) => response.sendOnce === undefined));
  assert.equal(book.columnsIn(SECTION).length, 2, 'every lesson, as the class chose');
  assert.equal(server.store.classState.sendOnce, null);
});

test('a make-up names linked sections, TEAMS assignments and a MathMaster assignment; null clears it', () => {
  const sections = normalizeTeamsSections([{ sectionRef: '15001/05' }, { sectionRef: '15001/55' }]);
  const both = [{ sectionRef: '15001/05', columnId: '2919485' }, { sectionRef: '15001/55', columnId: '2919612' }];
  assert.deepEqual(normalizeTeamsMakeupRequest({ columns: both, assignmentId: 'asg_m3t1-makeup' }, { sections }), { columns: both, assignmentId: 'asg_m3t1-makeup' });
  assert.deepEqual(normalizeTeamsMakeupRequest({ columns: both, assignmentId: null }, { sections }).assignmentId, null);
  assert.throws(() => normalizeTeamsMakeupRequest({ columns: [{ sectionRef: '15001/09', columnId: '1' }], assignmentId: 'a' }, { sections }), /not linked to this class/);
  assert.throws(() => normalizeTeamsMakeupRequest({ columns: [{ sectionRef: '15001/05', columnId: 'bad id!' }], assignmentId: 'a' }, { sections }), /not a TEAMS assignment/);
  assert.throws(() => normalizeTeamsMakeupRequest({ columns: [both[0], both[0]], assignmentId: 'a' }, { sections }), /listed twice/);
  assert.throws(() => normalizeTeamsMakeupRequest({ columns: [], assignmentId: 'a' }, { sections }), /Choose the TEAMS assignment/);
  assert.throws(() => normalizeTeamsMakeupRequest({ columns: both, assignmentId: 'no/slashes' }, { sections }), /not a MathMaster assignment/);
  assert.throws(() => normalizeTeamsMakeupRequest({ columns: both }, { sections }), /not a MathMaster assignment/, 'absent is not a clear');
  assert.throws(() => normalizeTeamsMakeupRequest({ columns: Array.from({ length: 6 }, (_, index) => ({ sectionRef: '15001/05', columnId: String(index) })), assignmentId: 'a' }, { sections }), /TEAMS assignments/);
});

test('make-ups are set and cleared per TEAMS assignment, kept for the others, and capped', () => {
  const columns = [{ sectionRef: '15001/05', columnId: 'C1' }, { sectionRef: '15001/55', columnId: 'C9' }];
  const set = applyTeamsMakeupRequest({ [teamsMakeupKey('15001/05', 'C2')]: { assignmentId: 'keep', title: 'Kept' } }, { columns, assignmentId: 'asg1' }, { title: 'M3 T1 Make-Up', by: 't@x', at: 'now' });
  assert.deepEqual(set, {
    '15001/05|C2': { assignmentId: 'keep', title: 'Kept' },
    '15001/05|C1': { assignmentId: 'asg1', title: 'M3 T1 Make-Up', at: 'now', by: 't@x' },
    '15001/55|C9': { assignmentId: 'asg1', title: 'M3 T1 Make-Up', at: 'now', by: 't@x' },
  });
  const long = applyTeamsMakeupRequest({}, { columns: [columns[0]], assignmentId: 'asg1' }, { title: 'T'.repeat(300) });
  assert.equal(long['15001/05|C1'].title.length, 200, 'a title is kept short');
  const cleared = applyTeamsMakeupRequest(set, { columns: [columns[0]], assignmentId: null });
  assert.deepEqual(Object.keys(cleared).sort(), ['15001/05|C2', '15001/55|C9']);
  assert.deepEqual(applyTeamsMakeupRequest(null, { columns, assignmentId: null }), {});
  const full = Object.fromEntries(Array.from({ length: TEAMS_MAKEUP_LIMIT }, (_, index) => [`15001/05|X${index}`, { assignmentId: 'a' }]));
  assert.throws(() => applyTeamsMakeupRequest(full, { columns: [columns[0]], assignmentId: 'b' }), /at most 400 make-ups/);
  assert.equal(Object.keys(applyTeamsMakeupRequest(full, { columns: [{ sectionRef: '15001/05', columnId: 'X0' }], assignmentId: 'b' })).length, TEAMS_MAKEUP_LIMIT, 'replacing one is not adding one');
  assert.deepEqual(teamsMakeupState({ a: { assignmentId: 'asg1', title: 'T', by: 'hidden@x' }, b: { assignmentId: 'bad id' }, c: null }), { a: { assignmentId: 'asg1', title: 'T' } });
  assert.deepEqual(teamsMakeupState(undefined), {});
});

test('Grade Export lists each TEAMS assignment once across the class\'s sections, with its make-up', () => {
  const column = (id, name, category, source = 'teams') => ({ id, name, category, due: 'Nov 12', source });
  const copies = [
    { sectionRef: '15001/05', read: true, columns: [column('A1', 'District M3 T1 Assessment', 'Test'), column('A2', '1. Warm-up: Systems', 'Daily', 'created')] },
    { sectionRef: '15001/55', read: true, columns: [column('B1', 'District M3 T1 Assessment', 'Test'), column('B2', '1. Warm-up: Systems', 'Daily', 'created')] },
    { sectionRef: '15001/66', read: false },
  ];
  const rows = buildTeamsMakeupRows({
    copies,
    makeups: { '15001/05|A1': { assignmentId: 'm1', title: 'Make-Up' }, '15001/55|B1': { assignmentId: 'm1', title: 'Make-Up' }, '15001/05|A2': { assignmentId: 'm2', title: 'X' } },
  });
  assert.deepEqual(rows.map((row) => [row.name, row.mathmaster, row.columns.length, row.current]), [
    // (With make-up rules, 2026-12-03: an older entry is a link, at the default cap.)
    ['District M3 T1 Assessment', false, 2, { assignmentId: 'm1', title: 'Make-Up', section: '', effect: 'link', cap: 70 }],
    ['1. Warm-up: Systems', true, 2, 'mixed'],
  ]);
  assert.deepEqual(rows[0].columns, [{ sectionRef: '15001/05', columnId: 'A1' }, { sectionRef: '15001/55', columnId: 'B1' }]);
  assert.equal(buildTeamsMakeupRows({ copies, makeups: {} })[0].current, null);
  // MathMaster's in one section and not the other (a lesson matched in one) is still MathMaster's.
  const once = buildTeamsMakeupRows({ copies: [
    { sectionRef: '15001/05', read: true, columns: [column('M1', 'Lesson', 'Daily', 'matched')] },
    { sectionRef: '15001/55', read: true, columns: [column('M2', 'Lesson', 'Daily', 'teams')] },
  ] });
  assert.equal(once[0].mathmaster, true);
  // One name in two categories is two TEAMS assignments.
  const quiz = buildTeamsMakeupRows({ copies: [{ sectionRef: '15001/05', read: true, columns: [column('Q1', 'Quiz', 'Daily'), column('Q2', 'quiz', 'Test')] }] });
  assert.deepEqual(quiz.map((row) => [row.name, row.category]), [['Quiz', 'Daily'], ['quiz', 'Test']]);
  assert.deepEqual(buildTeamsMakeupRows(), []);

  const options = teamsMakeupOptions([
    { id: 'z', title: 'Zeta Retest', assignedClassIds: [CLASS] },
    { id: 'a', title: 'Alpha Make-Up', assignedClassIds: ['other', CLASS] },
    { id: 'o', title: 'Other class', assignedClassIds: ['other'] },
    { id: 'x', title: 'Archived', assignedClassIds: [CLASS], archived: true },
    { id: 'u', assignedClassIds: [CLASS] },
    { title: 'No id', assignedClassIds: [CLASS] },
  ], CLASS);
  assert.deepEqual(options, [{ id: 'a', title: 'Alpha Make-Up' }, { id: 'u', title: 'Untitled' }, { id: 'z', title: 'Zeta Retest' }]);
});
