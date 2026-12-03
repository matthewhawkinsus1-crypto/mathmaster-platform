// Grade Export's TEAMS gradebook mirror and choosing what to sync (owner
// 2026-11-30), against the synthetic TEAMS gradebook: what a preview and a
// sync keep, that a choice really limits what is written to TEAMS, and what
// the screen shows for each state.
import assert from 'node:assert/strict';
import test from 'node:test';

import {
  TeamsSyncInputError,
  changedTeamsLedgerKeys,
  chosenTeamsTargets,
  normalizeTeamsSections,
  normalizeTeamsSelectionRequest,
  normalizeTeamsTargets,
  teamsLedgerKeysFor,
  teamsRosterIndex,
  teamsSelectionState,
  teamsSyncStep,
} from '../../functions/shared/teamsSyncServer.mjs';
import { TEAMS_MIRROR_MAX_BYTES, buildTeamsMirror, parseTeamsMirror, serializeTeamsMirror } from '../../functions/shared/teamsSyncMirror.mjs';
import {
  buildTeamsMirrorView,
  describeMirrorCell,
  describeMirrorLesson,
  mirrorCellText,
  selectionSummary,
  selectionToSave,
} from '../../src/platform/gradeTransfer/teamsGradebookMirror.js';
import { describeTeamsSyncState } from '../../src/platform/gradeTransfer/teamsSyncPanelModel.js';
import { TEAMS_EXCEPTION } from '../../functions/shared/teamsSyncEngine.mjs';
import { createTeamsTestGradebook } from './helpers/teamsTestGradebook.mjs';

const CLASS = 'alg1p5';
const SECTION = '15000/01';
const students = [{ id: 'u-ada', sisStudentId: '1500001' }, { id: 'u-ben', sisStudentId: '1500002' }];
const ROOTS = `${CLASS}__roots__classwork`;
const LINES = `${CLASS}__lines__classwork`;
const makeTargets = ({ roots = 90, lines = 70, rootsClosed = true } = {}) => normalizeTeamsTargets({
  classId: CLASS,
  roster: teamsRosterIndex(students),
  targets: [
    { key: ROOTS, name: 'Roots - Classwork', category: 'Daily', assignedDate: '2026-11-09', dueDate: '2026-11-10', closed: rootsClosed, rows: [{ studentId: 'u-ada', sisStudentId: '1500001', grade: roots }, { studentId: 'u-ben', sisStudentId: '1500002', grade: 60 }] },
    { key: LINES, name: 'Lines - Classwork', category: 'Daily', assignedDate: '2026-11-11', dueDate: '2026-11-12', closed: true, rows: [{ studentId: 'u-ada', sisStudentId: '1500001', grade: lines }, { studentId: 'u-ben', sisStudentId: '1500002', grade: 50 }] },
  ],
}).targets;
const makeGradebook = () => createTeamsTestGradebook({
  sections: { [SECTION]: { markingPeriods: [{ id: 'MP3', start: '2026-11-02', end: '2026-12-18' }], categories: { Daily: 60 }, roster: students.map(({ sisStudentId }) => ({ sisStudentId, enteredOn: '2026-08-13' })) } },
  importOnly: true,
});

const makeServer = () => {
  const store = { classState: { sections: normalizeTeamsSections([{ sectionRef: SECTION }]), matchesReviewedAt: '2026-11-30T14:00:00Z' }, ledger: {}, mirror: null };
  const step = ({ list, readbacks, outcomes = [], dryRun = false }) => {
    const keys = teamsLedgerKeysFor(list, store.classState.sections);
    const ledger = Object.fromEntries(keys.filter((key) => store.ledger[key]).map((key) => [key, store.ledger[key]]));
    const result = teamsSyncStep({ classState: store.classState, targets: list, ledger, readbacks, outcomes, runnerId: 'runner-aaaaaaaa', now: Date.parse('2026-11-30T15:00:00Z'), dryRun });
    if (result.mirror) store.mirror = structuredClone(result.mirror);
    if (result.changed) {
      changedTeamsLedgerKeys(ledger, result.ledger).forEach((key) => { store.ledger[key] = structuredClone(result.ledger[key]); });
      store.classState = structuredClone(result.classState);
    }
    return result.response;
  };
  const choose = (request) => { store.classState = { ...store.classState, selection: normalizeTeamsSelectionRequest(request, CLASS) }; };
  return { store, step, choose };
};
const applyOp = async (gradebook, op) => {
  if (op.type === 'createColumn') return { opId: op.opId, ok: true, columnId: await gradebook.createColumn(op.sectionRef, op.spec) };
  if (op.type === 'setWeight') { await gradebook.setColumnWeight(op.columnId, op.weight); return { opId: op.opId, ok: true }; }
  if (op.type === 'setColumnDates') { await gradebook.setColumnDates(op.columnId, op); return { opId: op.opId, ok: true }; }
  if (op.type === 'deleteColumn') { await gradebook.deleteColumn(op.columnId); return { opId: op.opId, ok: true }; }
  return { opId: op.opId, ok: true, ...(await gradebook.importScores(op.columnId, op.importFile.body, { overwrite: op.importFile.overwrite })) };
};
const sync = async (server, gradebook, list) => {
  let outcomes = [];
  let response;
  for (let round = 0; round < 12; round += 1) {
    response = server.step({ list, readbacks: { [SECTION]: await gradebook.readGradebook(SECTION) }, outcomes });
    if (response.status !== 'work') return response;
    outcomes = [];
    for (const op of response.ops) outcomes.push(await applyOp(gradebook, op));
  }
  return response;
};
const view = (server, { list = makeTargets(), selection } = {}) => buildTeamsMirrorView({
  sections: [{ sectionRef: SECTION, readAt: server.store.mirror?.[SECTION]?.readAt, mirror: server.store.mirror?.[SECTION] || null }],
  selection: selection || teamsSelectionState(server.store.classState.selection),
  targets: list,
  labelFor: ({ studentId }) => ({ 'u-ada': 'Ada', 'u-ben': 'Ben' }[studentId] || studentId),
});
const lesson = (screen, key) => screen.lessons.find((item) => item.targetKey === key);
const readAll = async (gradebook) => ({ [SECTION]: await gradebook.readGradebook(SECTION) });

test('a preview shows the gradebook before anything is sent, and changes nothing in TEAMS', async () => {
  const gradebook = makeGradebook();
  const server = makeServer();
  const response = server.step({ list: makeTargets(), readbacks: await readAll(gradebook), dryRun: true });
  assert.equal(response.status, 'work');
  assert.equal(gradebook.columnsIn(SECTION).length, 0);
  assert.deepEqual(server.store.ledger, {}, 'a preview records no ledger');
  const screen = view(server);
  assert.equal(lesson(screen, ROOTS).state, 'toSend');
  assert.match(lesson(screen, ROOTS).text, /^A sync makes the TEAMS assignment, then sends: 2 grades$/);
  const [grid] = screen.grids;
  assert.deepEqual(grid.rows.map((row) => row.label), ['Ada', 'Ben']);
  assert.deepEqual(grid.rows[0].cells.map((cell) => [cell.teams, cell.after, cell.mark]), [['', '90', 'new'], ['', '70', 'new']]);
  assert.equal(mirrorCellText(grid.rows[0].cells[0], 'teams'), '');
  assert.equal(mirrorCellText(grid.rows[0].cells[0], 'after'), '90');
});

test('after a sync, the mirror says what TEAMS has, and a later change in MathMaster is counted', async () => {
  const gradebook = makeGradebook();
  const server = makeServer();
  assert.equal((await sync(server, gradebook, makeTargets())).status, 'done');
  const screen = view(server);
  assert.equal(lesson(screen, ROOTS).state, 'synced');
  assert.equal(lesson(screen, LINES).state, 'synced');
  assert.equal(screen.grids[0].rows[0].cells[0].mark, 'ok');
  assert.equal(screen.changedSince, 0);
  const later = view(server, { list: makeTargets({ roots: 95 }) });
  assert.equal(lesson(later, ROOTS).changedSince, 1, 'the changed grade is counted, not silently shown as synced');
  assert.equal(lesson(later, LINES).changedSince, 0);
});

test('syncing one chosen lesson writes only that lesson, and the rest is still mirrored', async () => {
  const gradebook = makeGradebook();
  const server = makeServer();
  server.choose({ mode: 'chosen', targetKeys: [ROOTS] });
  const response = await sync(server, gradebook, makeTargets());
  assert.equal(response.status, 'done');
  assert.deepEqual(gradebook.columnsIn(SECTION).map((column) => column.name), ['Roots - Classwork'], 'the other lesson made no TEAMS assignment');
  assert.equal(response.chosen, 1);
  assert.equal(response.notChosen > 0, true, 'what was left out is counted');
  assert.equal(server.store.classState.lastStep.notChosen > 0, true);
  const screen = view(server);
  assert.equal(lesson(screen, ROOTS).state, 'synced');
  assert.equal(lesson(screen, LINES).state, 'toSend', 'not sent, and still shown as something to send');
  assert.equal(lesson(screen, LINES).chosen, false);
  const status = describeTeamsSyncState({ sections: [{ sectionRef: SECTION }], targetCount: 2, lastStep: { ...server.store.classState.lastStep, at: new Date().toISOString() } });
  assert.match(status.headline, /the lessons you chose are in TEAMS/);
  assert.doesNotMatch(status.headline, /TEAMS matches MathMaster/);
  assert.ok(status.details.some((line) => /not sent/.test(line)));
});

test('choosing several then widening the choice sends the rest, and nothing is written twice', async () => {
  const gradebook = makeGradebook();
  const server = makeServer();
  server.choose({ mode: 'chosen', targetKeys: [ROOTS] });
  await sync(server, gradebook, makeTargets());
  server.choose({ mode: 'all' });
  assert.equal((await sync(server, gradebook, makeTargets())).status, 'done');
  assert.deepEqual(gradebook.columnsIn(SECTION).map((column) => column.name).sort(), ['Lines - Classwork', 'Roots - Classwork']);
  assert.equal(gradebook.calls.createColumn, 2);
});

test('a chosen lesson changed in MathMaster is corrected, and an unchosen one is not', async () => {
  const gradebook = makeGradebook();
  const server = makeServer();
  await sync(server, gradebook, makeTargets());
  server.choose({ mode: 'chosen', targetKeys: [ROOTS] });
  const rows = await readAll(gradebook);
  const before = JSON.stringify(rows[SECTION].cells);
  const response = server.step({ list: makeTargets({ roots: 95, lines: 75 }), readbacks: rows });
  assert.ok(response.ops.length, 'the chosen lesson has work to do');
  assert.deepEqual([...new Set(response.ops.map((op) => op.type))], ['importScores']);
  const written = response.ops.map((op) => op.importFile.body).join('\n');
  assert.match(written, /1500001,95/);
  assert.doesNotMatch(written, /,75/, 'the unchosen lesson\'s new grade is not in any file');
  assert.equal(JSON.stringify(rows[SECTION].cells), before, 'the read-back the plan used was not altered');
});

test('the counts and the items needing a decision are the chosen lessons\' own', async () => {
  const gradebook = makeGradebook();
  const server = makeServer();
  await sync(server, gradebook, makeTargets());
  // A teacher raised an unchosen lesson's grade in TEAMS above MathMaster's:
  // theirs to see in the mirror, not something this sync needs from them.
  const linesColumn = gradebook.columnsIn(SECTION).find((column) => column.name === 'Lines - Classwork');
  gradebook.teacherEnter(linesColumn.id, '1500001', '99');
  server.choose({ mode: 'chosen', targetKeys: [ROOTS] });
  const chosen = await sync(server, gradebook, makeTargets());
  assert.equal(chosen.status, 'done');
  assert.deepEqual(chosen.exceptions, [], 'nothing is asked about a lesson that is not chosen');
  assert.deepEqual([chosen.summary.verified, chosen.summary.preserved], [2, 0], 'the two chosen grades, and no other');
  server.choose({ mode: 'all' });
  const everything = await sync(server, gradebook, makeTargets());
  assert.equal(everything.exceptions.length, 1);
  assert.deepEqual([everything.summary.verified, everything.summary.preserved], [3, 1]);
});

test('the mirror holds the grades TEAMS has, as TEAMS has them', async () => {
  const gradebook = makeGradebook();
  const server = makeServer();
  await sync(server, gradebook, makeTargets());
  gradebook.teacherEnter(gradebook.columnsIn(SECTION).find((column) => column.name === 'Lines - Classwork').id, '1500001', '99');
  await sync(server, gradebook, makeTargets());
  const { rows: [ada], columns } = view(server).grids[0];
  assert.deepEqual(ada.cells.map((cell) => cell.teams), ['90', '99']);
  assert.equal(ada.cells[1].after, '99', 'a teacher\'s own higher grade is what TEAMS will still have');
  assert.equal(ada.cells[1].mark, 'kept');
  assert.deepEqual(columns.map((column) => column.inTeams), [true, true]);
});

test('nothing chosen sends nothing, and the extension is told so', async () => {
  const gradebook = makeGradebook();
  const server = makeServer();
  server.choose({ mode: 'chosen', targetKeys: [] });
  const response = await sync(server, gradebook, makeTargets());
  assert.equal(response.status, 'done');
  assert.deepEqual(response.ops, []);
  assert.equal(gradebook.columnsIn(SECTION).length, 0);
  assert.match(describeTeamsSyncState({ sections: [{ sectionRef: SECTION }], targetCount: 2, lastStep: { ...server.store.classState.lastStep, at: new Date().toISOString() } }).headline, /no lessons were chosen/);
});

test('a removal goes even when its lesson is not chosen', async () => {
  const gradebook = makeGradebook();
  const server = makeServer();
  await sync(server, gradebook, makeTargets());
  server.store.classState = { ...server.store.classState, removals: { [LINES]: { requestedAt: '2026-11-30T14:30:00Z', confirmedGradeCount: 2 } } };
  server.choose({ mode: 'chosen', targetKeys: [ROOTS] });
  const response = server.step({ list: makeTargets(), readbacks: await readAll(gradebook) });
  assert.deepEqual(response.ops.map((op) => op.type), ['deleteColumn']);
});

test('what a removal asks of the teacher is reported even when its lesson is not chosen', async () => {
  const gradebook = makeGradebook();
  const server = makeServer();
  await sync(server, gradebook, makeTargets());
  // Two grades are in the TEAMS assignment and the teacher has confirmed none.
  server.store.classState = { ...server.store.classState, removals: { [LINES]: { requestedAt: '2026-11-30T14:30:00Z', confirmedGradeCount: 0 } } };
  server.choose({ mode: 'chosen', targetKeys: [ROOTS] });
  const response = await sync(server, gradebook, makeTargets());
  assert.equal(response.status, 'done');
  assert.deepEqual(response.exceptions.map((item) => [item.code, item.targetKey]), [[TEAMS_EXCEPTION.REMOVAL_NEEDS_CONFIRMATION, LINES]]);
  assert.match(describeTeamsSyncState({ sections: [{ sectionRef: SECTION }], targetCount: 2, lastStep: { ...server.store.classState.lastStep, at: new Date().toISOString() } }).headline, /1 needs your decision/);
  assert.equal(response.summary.held || 0, 0, 'the counts stay the chosen lessons\' own');
});

test('the mirror keeps no TEAMS grades for lessons MathMaster does not send', async () => {
  const gradebook = makeGradebook();
  gradebook.teacherEnter(gradebook.teacherCreateColumn(SECTION, { name: 'My own quiz', category: 'Daily', markingPeriod: 'MP3', assignedDate: '2026-11-09', dueDate: '2026-11-10', weight: 1 }), '1500001', '77');
  const server = makeServer();
  server.step({ list: makeTargets(), readbacks: await readAll(gradebook), dryRun: true });
  const text = JSON.stringify(server.store.mirror);
  assert.doesNotMatch(text, /My own quiz/, 'an assignment the sync does not write is not in the mirror');
  assert.doesNotMatch(text, /"77"|,77\b/, 'nor its grades');
});

test('no mirror until every linked section has been read', () => {
  const result = teamsSyncStep({
    classState: { sections: [{ sectionRef: SECTION }, { sectionRef: '15000-I/01' }], matchesReviewedAt: 'x' }, targets: makeTargets(), ledger: {}, readbacks: { [SECTION]: { markingPeriods: [], roster: [], columns: [], cells: {} } }, runnerId: 'runner-aaaaaaaa', now: 0, dryRun: true,
  });
  assert.equal(result.mirror, null);
});

test('students no one linked section can take are shown, and their lesson is not called synced', async () => {
  const other = '15000-I/01';
  const gradebook = createTeamsTestGradebook({
    sections: Object.fromEntries([[SECTION, [students[0]]], [other, []]].map(([ref, roster]) => [ref, { markingPeriods: [{ id: 'MP3', start: '2026-11-02', end: '2026-12-18' }], categories: { Daily: 60 }, roster: roster.map(({ sisStudentId }) => ({ sisStudentId, enteredOn: '2026-08-13' })) }])),
    importOnly: true,
  });
  const server = makeServer();
  server.store.classState = { ...server.store.classState, sections: normalizeTeamsSections([{ sectionRef: SECTION }, { sectionRef: other }]) };
  const list = makeTargets();
  let outcomes = [];
  for (let round = 0; round < 12; round += 1) {
    const readbacks = { [SECTION]: await gradebook.readGradebook(SECTION), [other]: await gradebook.readGradebook(other) };
    const response = server.step({ list, readbacks, outcomes });
    if (response.status !== 'work') break;
    outcomes = [];
    for (const op of response.ops) outcomes.push(await applyOp(gradebook, op));
  }
  const screen = buildTeamsMirrorView({
    sections: [SECTION, other].map((sectionRef) => ({ sectionRef, readAt: '2026-11-30T15:00:00Z', mirror: server.store.mirror[sectionRef] })),
    selection: { mode: 'all', targetKeys: [] }, targets: list,
    labelFor: ({ studentId }) => ({ 'u-ada': 'Ada', 'u-ben': 'Ben' }[studentId] || studentId),
  });
  assert.deepEqual(screen.unrouted.map((row) => [row.label, row.lessons]), [['Ben', 2]], 'Ben is on neither section, and is shown');
  assert.match(screen.unrouted[0].detail, /Not on any linked TEAMS section/);
  assert.equal(lesson(screen, ROOTS).state, 'decide', 'a lesson with a grade that cannot be sent is not called synced');
  assert.match(lesson(screen, ROOTS).text, /1 student's grade cannot be sent/);
  assert.equal(lesson(screen, ROOTS).changedSince, 0, 'and the unsendable grade is not counted as a change in MathMaster');
});

test('going back to every lesson drops what the chosen-only sync recorded', async () => {
  const gradebook = makeGradebook();
  const server = makeServer();
  server.choose({ mode: 'chosen', targetKeys: [] });
  await sync(server, gradebook, makeTargets());
  server.choose({ mode: 'all' });
  await sync(server, gradebook, makeTargets());
  const { lastStep } = server.store.classState;
  assert.deepEqual(['chosen' in lastStep, 'notChosen' in lastStep], [false, false]);
});

test('a choice is checked: its mode, its lessons, and only this class', () => {
  assert.deepEqual(normalizeTeamsSelectionRequest({ mode: 'all', targetKeys: [ROOTS] }, CLASS), { mode: 'all', targetKeys: [] });
  assert.deepEqual(normalizeTeamsSelectionRequest({ mode: 'chosen', targetKeys: [ROOTS] }, CLASS), { mode: 'chosen', targetKeys: [ROOTS] });
  for (const bad of [{ mode: 'some' }, { mode: 'chosen', targetKeys: ['other__x'] }, { mode: 'chosen', targetKeys: [ROOTS, ROOTS] }, { mode: 'chosen', targetKeys: 'x' }]) {
    assert.throws(() => normalizeTeamsSelectionRequest(bad, CLASS), TeamsSyncInputError);
  }
  assert.equal(chosenTeamsTargets(null), null);
  assert.deepEqual([...chosenTeamsTargets({ mode: 'chosen', targetKeys: [ROOTS] })], [ROOTS]);
  assert.deepEqual(teamsSelectionState({ mode: 'weird', targetKeys: [ROOTS] }), { mode: 'all', targetKeys: [], at: null });
});

test('a stored mirror reads back, and one too large is refused rather than failing a sync', () => {
  const mirror = buildTeamsMirror({ plans: [], units: [], gradebooks: new Map([[SECTION, { columns: [], cells: {} }]]), sectionRefs: [SECTION], at: '2026-11-30T15:00:00Z' })[SECTION];
  assert.deepEqual(parseTeamsMirror(serializeTeamsMirror(mirror)), mirror);
  assert.equal(parseTeamsMirror(''), null);
  assert.equal(parseTeamsMirror('{"version":99,"lessons":[]}'), null, 'an older shape is not shown');
  assert.equal(serializeTeamsMirror({ ...mirror, pad: 'x'.repeat(TEAMS_MIRROR_MAX_BYTES + 1) }), null);
});

test('each state the screen can show is named in words', () => {
  const cell = (status, teams, mathmaster, detail = '') => ['1', 'u', status, teams, mathmaster, detail];
  assert.deepEqual([describeMirrorCell(cell('queued', '', 95)).mark, describeMirrorCell(cell('queued', 80, 95)).mark, describeMirrorCell(cell('queued', 80, null)).mark], ['new', 'change', 'clear']);
  assert.equal(describeMirrorCell(cell('queued', '', 95), { chosen: false }).mark, 'not chosen');
  assert.equal(describeMirrorCell(cell('queued', '', 95), { chosen: false }).after, '', 'an unchosen grade is not shown as sent');
  assert.equal(mirrorCellText(describeMirrorCell(cell('queued', 80, 95)), 'changes'), '80 → 95');
  assert.equal(mirrorCellText(describeMirrorCell(cell('verified', 95, 95)), 'changes'), '');
  const entry = (extra) => ({ columnId: 'A1', ops: {}, exceptions: [], cells: [], ...extra });
  assert.equal(describeMirrorLesson([entry({ cells: [cell('verified', 95, 95)] })]).state, 'synced');
  assert.equal(describeMirrorLesson([entry({ ops: { newGrades: 2 } })]).state, 'toSend');
  assert.equal(describeMirrorLesson([entry({ ops: { newGrades: 2, setWeight: 1 } })]).text, 'A sync sends: 2 new grades, #Count to 1');
  assert.equal(describeMirrorLesson([entry({ columnId: '', ops: { createColumn: 1 } })]).text, 'A sync makes the TEAMS assignment', 'an assignment with no grades ready promises none');
  assert.equal(describeMirrorLesson([entry({ exceptions: [{ code: 'x' }] })]).state, 'decide');
  assert.equal(describeMirrorLesson([entry({ removal: 'removed', ops: { deleteColumn: 1 } })]).state, 'removed');
  assert.equal(describeMirrorLesson([entry({ cells: [cell('delivered', '', 95)] })]).state, 'sent');
  assert.equal(describeMirrorLesson([entry({ columnId: '', cells: [cell('held', '', null)] })]).state, 'waiting');
  // A removal is called done only when every section's is.
  const removal = (...states) => describeMirrorLesson(states.map((state) => entry({ removal: state })));
  assert.deepEqual(['removed', 'left', 'removing', 'otherPeriod', 'stuck', 'confirm'].map((state) => removal(state).state), ['removed', 'removed', 'removing', 'removing', 'decide', 'decide']);
  assert.deepEqual([removal('removed', 'confirm').state, removal('removed', 'removing').state, removal('removed', 'stuck').state], ['decide', 'removing', 'decide'], 'a finished section does not hide one that is not');
  for (const state of ['removing', 'otherPeriod', 'stuck', 'confirm']) assert.doesNotMatch(removal(state).text, /^Removed/, `${state} is not called removed`);
  assert.equal(removal('removing').removal, true);
  assert.match(removal('otherPeriod').text, /another marking period/, 'what could not be checked says why');
  assert.equal(buildTeamsMirrorView({ sections: [], targets: makeTargets() }).lessons[0].state, 'unread');
  assert.deepEqual(selectionToSave({ mode: 'all', checked: new Set([ROOTS]) }), { mode: 'all', targetKeys: [] });
  assert.equal(selectionSummary({ mode: 'all', targetKeys: [] }, 5), '');
  assert.match(selectionSummary({ mode: 'chosen', targetKeys: [ROOTS] }, 5), /only the 1 lesson you chose of 5/);
});
