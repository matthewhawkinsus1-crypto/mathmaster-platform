// THE EXTRA CREDIT ROUTE (owner 2026-12-03, plan section 8, decisions 14-16).
// A lesson routed "Extra credit" goes to its own TEAMS assignment with TEAMS's
// "Extra Credit Only" set to Y, #Count 1 once it closes. The sync sets Y on an
// assignment it made, N again on one it set Y, never touches the teacher's
// own assignment, keeps every grade already in TEAMS, and never sends a 0.
// functions/shared/teamsSyncServer.mjs (routes, read-back, ops),
// teamsSyncEngine.mjs (the plan), teamsGradebookCopy.mjs (reading the
// setting), and Grade Export's words (teamsGradebookMirror.js).
// Synthetic data, against the synthetic TEAMS gradebook.
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';

import {
  TEAMS_EXTRA_CREDIT_NO_ZERO,
  applyTeamsRouteRequest,
  applyTeamsRoutes,
  changedTeamsLedgerKeys,
  normalizeTeamsCapabilities,
  normalizeTeamsReadback,
  normalizeTeamsRouteRequest,
  normalizeTeamsSections,
  normalizeTeamsTargets,
  teamsColumnsFromGradebooks,
  teamsLedgerKeysFor,
  teamsRosterIndex,
  teamsRouteOf,
  teamsRoutesInForce,
  teamsRouteState,
  teamsSyncStep,
} from '../../functions/shared/teamsSyncServer.mjs';
import { TEAMS_EXCEPTION } from '../../functions/shared/teamsSyncEngine.mjs';
import { buildTeamsGradebookCopy } from '../../functions/shared/teamsGradebookCopy.mjs';
import { buildTeamsMirrorView, describeMirrorLesson, routeSavedText, TEAMS_EXTRA_CREDIT_EXPLAINED, TEAMS_ROUTE_CHOICES, teamsRouteChoices } from '../../src/platform/gradeTransfer/teamsGradebookMirror.js';
import { groupTeamsExceptions } from '../../src/platform/gradeTransfer/teamsSyncPanelModel.js';
import { createTeamsTestGradebook } from './helpers/teamsTestGradebook.mjs';

const CLASS = 'alg1p1';
const SECTION = '15001/01';
const NOW = Date.parse('2026-12-02T15:00:00Z');
const AT = '2026-12-03T12:00:00.000Z';
const ADA = '1500101'; const BEN = '1500102'; const CY = '1500103';
const students = [{ id: 'u-ada', sisStudentId: ADA }, { id: 'u-ben', sisStudentId: BEN }, { id: 'u-cy', sisStudentId: CY }];
const BONUS = `${CLASS}__bonus__classwork`;
const lesson = (slug, name, grades, more = {}) => ({
  key: `${CLASS}__${slug}`, name, category: 'Daily', assignedDate: '2026-11-16', dueDate: '2026-11-17', closed: true,
  rows: students.flatMap((student, index) => (grades[index] === null ? [] : [{ studentId: student.id, sisStudentId: student.sisStudentId, grade: grades[index] }])),
  ...more,
});
// Ada 95, Ben 0 (did nothing right, or nothing at all), Cy no grade yet.
const bonusLesson = (more = {}) => lesson('bonus__classwork', 'Bonus: Systems puzzle', [95, 0, null], more);
const extra = (key = BONUS) => ({ [key]: { post: 'extra', at: AT, by: 'teacher@example.org' } });

const makeServer = (classState = {}, lessons = [bonusLesson()]) => {
  const store = {
    // Extra credit writes are on here: they are what these tests check. Off is the default (EXTRA_CREDIT_OFF, below).
    classState: { sections: normalizeTeamsSections([{ sectionRef: SECTION }]), matchesReviewedAt: '2026-12-01T00:00:00Z', capabilities: { provisional: 'assignment-weight-zero', extraCreditWrites: true }, ...classState },
    ledger: {},
    lessons,
  };
  const step = ({ readbacks, outcomes = [], dryRun = false, now = NOW }) => {
    const list = normalizeTeamsTargets({ classId: CLASS, roster: teamsRosterIndex(students), targets: store.lessons }).targets;
    const keys = teamsLedgerKeysFor(list, store.classState.sections);
    const ledger = Object.fromEntries(keys.filter((key) => store.ledger[key]).map((key) => [key, store.ledger[key]]));
    const result = teamsSyncStep({ classState: store.classState, targets: list, ledger, readbacks, outcomes, runnerId: 'runner-aaaaaaaa', now, dryRun });
    if (result.changed) {
      changedTeamsLedgerKeys(ledger, result.ledger).forEach((key) => { store.ledger[key] = structuredClone(result.ledger[key]); });
      store.classState = structuredClone(result.classState);
    }
    store.mirror = result.mirror;
    store.copies = result.copies;
    return result.response;
  };
  return { store, step };
};
const gradebook = (options = {}) => createTeamsTestGradebook({
  sections: { [SECTION]: { markingPeriods: [{ id: 'MP3', start: '2026-11-02', end: '2026-12-18' }], categories: { Daily: 60, Test: 40 }, roster: students.map(({ sisStudentId }) => ({ sisStudentId, enteredOn: '2026-08-13' })) } },
  importOnly: true,
  readsExtraCredit: true,
  ...options,
});
// The extension, as runner.js applies each op (the wire format, not the plan).
const applyOp = async (book, op) => {
  if (op.type === 'createColumn') {
    const fields = op.spec.teamsFields;
    return { opId: op.opId, ok: true, columnId: await book.createColumn(op.sectionRef, { ...op.spec, name: fields['Assignment Name'], weight: fields['#Count'], extraCredit: fields['Extra Credit Only'] === 'Y' }) };
  }
  if (op.type === 'setWeight') { assert.equal(op.teamsField, '#Count'); await book.setColumnWeight(op.columnId, op.weight); return { opId: op.opId, ok: true }; }
  if (op.type === 'setExtraCredit') {
    assert.equal(op.teamsField, 'Extra Credit Only');
    assert.ok(['Y', 'N'].includes(op.value));
    await book.setColumnExtraCredit(op.columnId, op.value === 'Y');
    return { opId: op.opId, ok: true };
  }
  if (op.type === 'setColumnDates') { await book.setColumnDates(op.columnId, op); return { opId: op.opId, ok: true }; }
  return { opId: op.opId, ok: true, ...(await book.importScores(op.columnId, op.importFile.body, { overwrite: op.importFile.overwrite })) };
};
const run = async (server, book, options = {}) => {
  let outcomes = [];
  const seen = [];
  for (let round = 0; round < 12; round += 1) {
    const response = server.step({ readbacks: { [SECTION]: await book.readGradebook(SECTION) }, outcomes, ...options });
    seen.push(response);
    if (response.status !== 'work') return seen;
    outcomes = [];
    for (const op of response.ops) outcomes.push(await applyOp(book, op));
  }
  throw new Error('The sync did not settle.');
};
const ops = (seen) => seen.flatMap((response) => response.ops);
const only = (book) => { const columns = book.columnsIn(SECTION); assert.equal(columns.length, 1, 'one TEAMS assignment'); return columns[0]; };
const imported = (seen) => ops(seen).filter((op) => op.type === 'importScores').flatMap((op) => op.importFile.body.trim().split(/\r?\n/));

test('Extra credit is a fourth route: chosen, kept, read back, and refused for another class', () => {
  assert.deepEqual(normalizeTeamsRouteRequest({ targetKey: BONUS, post: 'extra' }, CLASS), { targetKey: BONUS, post: 'extra' });
  assert.throws(() => normalizeTeamsRouteRequest({ targetKey: 'other__bonus', post: 'extra' }, CLASS), /does not belong to this class/);
  assert.throws(() => normalizeTeamsRouteRequest({ targetKey: BONUS, post: 'Extra' }, CLASS), /Counted, #Count 0, Extra credit or Not sent/);
  // Saved only for a class whose extra credit writes are on (review round 2 of #728).
  const routes = applyTeamsRouteRequest({}, { targetKey: BONUS, post: 'extra' }, { by: 'teacher@example.org', at: AT, extraCreditWrites: true });
  assert.deepEqual(teamsRouteState(routes), { [BONUS]: { post: 'extra', at: AT } });
  assert.equal(teamsRouteOf(routes, BONUS), 'extra');
  assert.deepEqual(applyTeamsRouteRequest(routes, { targetKey: BONUS, post: null }), {}, 'Counted clears it');
});

test('extra credit never sends a 0: the student is excused from it instead, unless the 0 is an integrity decision', () => {
  const target = { key: BONUS, rows: [{ studentId: 'u-ada', sisStudentId: ADA, grade: 95 }, { studentId: 'u-ben', sisStudentId: BEN, grade: 0 }, { studentId: 'u-cy', sisStudentId: CY, grade: 0, verdict: true }], excused: [] };
  const [routed] = applyTeamsRoutes([target], extra());
  assert.equal(routed.route, 'extra');
  assert.deepEqual(routed.rows.map((row) => [row.sisStudentId, row.grade]), [[ADA, 95], [CY, 0]]);
  assert.deepEqual(routed.excused, [{ studentId: 'u-ben', sisStudentId: BEN, reason: TEAMS_EXTRA_CREDIT_NO_ZERO }]);
  // Any other route sends what it was given.
  assert.equal(applyTeamsRoutes([target], {})[0].rows.length, 3);
});

test('the sync makes the extra credit assignment with Extra Credit Only Y, sends no 0, and ends at #Count 1', async () => {
  const book = gradebook();
  const server = makeServer({ routes: extra() }, [bonusLesson({ closed: false })]);
  // Open: made at #Count 0 with Y, Ada's provisional 95 only.
  const open = await run(server, book);
  const create = ops(open).find((op) => op.type === 'createColumn');
  assert.equal(create.spec.teamsFields['Extra Credit Only'], 'Y');
  assert.equal(create.spec.teamsFields['Assignment Name'], 'Bonus: Systems puzzle', 'no prefix on its name');
  let column = only(book);
  assert.deepEqual([column.extraCredit, column.weight], [true, 0]);
  // Closed: the grades stay, and #Count goes to 1.
  server.store.lessons = [bonusLesson()];
  const closed = await run(server, book);
  column = only(book);
  assert.deepEqual([column.extraCredit, column.weight], [true, 1]);
  assert.equal(book.cell(column.id, ADA), 95);
  assert.equal(book.cell(column.id, BEN), undefined, 'Ben\'s 0 was never sent');
  assert.ok(![...imported(open), ...imported(closed)].some((line) => line.startsWith(`${BEN},`)));
  assert.equal(ops(closed).filter((op) => op.type === 'setExtraCredit').length, 0, 'made with Y: nothing to set');
  // The mirror says Ben is excused from it, for the stated reason.
  const ben = server.store.mirror[SECTION].lessons[0].cells.find((cell) => cell[0] === BEN);
  assert.equal(ben[5], TEAMS_EXTRA_CREDIT_NO_ZERO);
  assert.equal(server.store.mirror[SECTION].lessons[0].extraCredit, true);
  // An ordinary lesson is made without the field: TEAMS's default N.
  const plain = makeServer({}, [bonusLesson()]);
  const plainBook = gradebook();
  const made = ops(await run(plain, plainBook)).find((op) => op.type === 'createColumn');
  assert.equal('Extra Credit Only' in made.spec.teamsFields, false);
  assert.equal(only(plainBook).extraCredit, false);
});

test('an extension that cannot read Extra Credit Only makes nothing and sends nothing for extra credit', async () => {
  const book = gradebook({ readsExtraCredit: false });
  const server = makeServer({ routes: extra() });
  const seen = await run(server, book);
  assert.deepEqual(ops(seen), []);
  assert.equal(book.columnsIn(SECTION).length, 0);
  assert.ok(seen.at(-1).exceptions.some((item) => item.code === TEAMS_EXCEPTION.EXTRA_CREDIT_NOT_READ));
  // Grade Export lists it under its own heading.
  const groups = groupTeamsExceptions(seen.at(-1).exceptions);
  assert.ok(groups.some((group) => group.title === 'Extra credit not set in TEAMS'));
});

test('decision 16: a lesson made extra credit after students did it gets Y on the assignment the sync made, and keeps every grade', async () => {
  const book = gradebook();
  // Counted first: Ben's 0 goes in like any grade, and #Count is 1.
  const server = makeServer();
  await run(server, book);
  const before = only(book);
  assert.deepEqual([before.extraCredit, before.weight, book.cell(before.id, ADA), book.cell(before.id, BEN)], [false, 1, 95, 0]);
  // Then the teacher routes it Extra credit.
  server.store.classState.routes = extra();
  const seen = await run(server, book);
  assert.deepEqual(ops(seen).map((op) => [op.type, op.value]), [['setExtraCredit', 'Y']], 'Y, and nothing else');
  const after = only(book);
  assert.equal(after.id, before.id, 'the same assignment, not a new one');
  assert.deepEqual([after.extraCredit, after.weight, after.name], [true, 1, before.name]);
  assert.deepEqual([book.cell(after.id, ADA), book.cell(after.id, BEN)], [95, 0], 'every grade already there stays, the 0 too');
  // A later, higher grade still goes, once Y shows.
  server.store.lessons = [lesson('bonus__classwork', 'Bonus: Systems puzzle', [95, 0, 88])];
  await run(server, book);
  assert.equal(book.cell(after.id, CY), 88);
});

test('new grades wait for Y: none goes into an assignment TEAMS still counts as ordinary', async () => {
  const book = gradebook({ faults: { ignoreExtraCredit: 1 } });
  const server = makeServer();
  server.store.lessons = [lesson('bonus__classwork', 'Bonus: Systems puzzle', [95, null, null])];
  await run(server, book);
  server.store.classState.routes = extra();
  server.store.lessons = [lesson('bonus__classwork', 'Bonus: Systems puzzle', [95, 70, null])];
  // First step: Y is asked for; Ben's 70 waits.
  const first = server.step({ readbacks: { [SECTION]: await book.readGradebook(SECTION) } });
  assert.deepEqual(first.ops.map((op) => op.type), ['setExtraCredit']);
  // TEAMS "took" it but still shows N: asked again, and Ben still waits.
  await applyOp(book, first.ops[0]);
  const second = server.step({ readbacks: { [SECTION]: await book.readGradebook(SECTION) }, outcomes: [{ opId: first.ops[0].opId, ok: true }] });
  assert.deepEqual(second.ops.map((op) => op.type), ['setExtraCredit']);
  assert.equal(book.cell(only(book).id, BEN), undefined);
  await applyOp(book, second.ops[0]);
  await run(server, book);
  assert.deepEqual([only(book).extraCredit, book.cell(only(book).id, BEN)], [true, 70]);
});

test('Y that never shows is asked for three times, then reported, and the grades keep waiting', async () => {
  const book = gradebook({ faults: { ignoreExtraCredit: 99 } });
  const server = makeServer();
  server.store.lessons = [lesson('bonus__classwork', 'Bonus: Systems puzzle', [95, null, null])];
  await run(server, book);
  server.store.classState.routes = extra();
  server.store.lessons = [lesson('bonus__classwork', 'Bonus: Systems puzzle', [95, 70, null])];
  const seen = await run(server, book);
  assert.equal(ops(seen).filter((op) => op.type === 'setExtraCredit').length, 3);
  assert.equal(ops(seen).filter((op) => op.type === 'importScores').length, 0);
  assert.ok(seen.at(-1).exceptions.some((item) => item.code === TEAMS_EXCEPTION.EXTRA_CREDIT_NOT_PERSISTING));
});

test('the teacher\'s own TEAMS assignment keeps its Extra Credit Only, whatever the route', async () => {
  const book = gradebook();
  const own = book.teacherCreateColumn(SECTION, { name: 'Puzzle bonus (mine)', category: 'Daily', markingPeriod: 'MP3', assignedDate: '2026-11-16', dueDate: '2026-11-17', weight: 1, max: 100 });
  const server = makeServer({ routes: extra(), matches: { [`${BONUS}@${SECTION}`]: { columnId: own, columnName: 'Puzzle bonus (mine)' } } });
  const seen = await run(server, book);
  assert.equal(ops(seen).filter((op) => op.type === 'setExtraCredit' || op.type === 'createColumn').length, 0);
  assert.equal(book.columnById(own).extraCredit, false, 'left at N, as the teacher set it');
  assert.equal(book.cell(own, ADA), 95, 'grades still go to it');
  assert.equal(book.cell(own, BEN), undefined, 'but never a 0');
  // And one the teacher marked Y keeps Y when the lesson is counted again.
  book.teacherSetExtraCredit(own, true);
  server.store.classState.routes = {};
  assert.equal(ops(await run(server, book)).filter((op) => op.type === 'setExtraCredit').length, 0);
  assert.equal(book.columnById(own).extraCredit, true);
  // Grade Export says so on the lesson.
  const view = buildTeamsMirrorView({ sections: [{ sectionRef: SECTION, readAt: AT, mirror: server.store.mirror[SECTION] }], targets: [], routes: teamsRouteState(extra()) });
  const shown = view.lessons.find((entry) => entry.targetKey === BONUS);
  assert.deepEqual([shown.own, shown.extraCreditInTeams], [true, 'Y']);
});

test('back to Counted: N again only where the sync set Y; a Y the teacher typed is never undone', async () => {
  const book = gradebook();
  const server = makeServer({ routes: extra() });
  await run(server, book);
  assert.equal(only(book).extraCredit, true);
  server.store.classState.routes = {};
  const seen = await run(server, book);
  assert.deepEqual(ops(seen).filter((op) => op.type === 'setExtraCredit').map((op) => op.value), ['N']);
  assert.equal(only(book).extraCredit, false);
  // A counted lesson whose MathMaster-made assignment the teacher set to Y by hand.
  const other = gradebook();
  const counted = makeServer();
  await run(counted, other);
  other.teacherSetExtraCredit(only(other).id, true);
  assert.equal(ops(await run(counted, other)).filter((op) => op.type === 'setExtraCredit').length, 0);
  assert.equal(only(other).extraCredit, true);
});

test('Extra Credit Only is read on every TEAMS assignment, the teacher\'s own included, and kept with the gradebook', async () => {
  const raw = {
    markingPeriods: [{ id: 'MP3', start: '2026-11-02', end: '2026-12-18' }],
    roster: [{ sisStudentId: ADA }],
    columns: [
      { id: 'A1', name: 'Mine, extra credit', category: 'Daily', markingPeriod: 'MP3', weight: 1, max: 100, extraCredit: true },
      { id: 'A2', name: 'Mine, ordinary', category: 'Daily', markingPeriod: 'MP3', weight: 1, max: 100, extraCredit: false },
      { id: 'A3', name: 'Not matched to a row', category: 'Daily', markingPeriod: 'MP3', weight: 1, max: 100 },
      { id: 'A4', name: 'Not a yes or no', category: 'Daily', markingPeriod: 'MP3', weight: 1, max: 100, extraCredit: 'Y' },
    ],
    cells: { A1: { [ADA]: 10 } },
    extraCreditRead: true,
  };
  const read = normalizeTeamsReadback(raw, SECTION);
  assert.deepEqual(read.columns.map((column) => column.extraCredit), [true, false, undefined, undefined]);
  assert.equal(read.extraCreditRead, true);
  assert.equal(normalizeTeamsReadback({ ...raw, extraCreditRead: 'yes' }, SECTION).extraCreditRead, undefined);
  const kept = teamsColumnsFromGradebooks(new Map([[SECTION, read]]), {}, AT)[SECTION].columns;
  assert.deepEqual(kept.map((column) => column.extraCredit), [true, false, undefined, undefined]);
  // The whole-gradebook copy the student's card reads: none of these is a lesson's.
  const copy = buildTeamsGradebookCopy({ gradebook: read, plans: [], at: AT });
  assert.deepEqual(copy.columns.map((column) => [column.source, column.extraCredit]), [['teams', true], ['teams', false], ['teams', null], ['teams', null]]);
  // Through a sync step too: the stored copy carries it.
  const book = gradebook();
  const own = book.teacherCreateColumn(SECTION, { name: 'Bonus (mine)', category: 'Daily', markingPeriod: 'MP3', assignedDate: '2026-11-16', dueDate: '2026-11-17', weight: 1, max: 100 });
  book.teacherSetExtraCredit(own, true);
  const server = makeServer();
  await run(server, book);
  assert.equal(server.store.copies[SECTION].columns.find((column) => column.id === own).extraCredit, true);
});

test('Grade Export: the route picker offers Extra credit, with one line saying what it does', () => {
  assert.deepEqual(TEAMS_ROUTE_CHOICES.find((choice) => choice.value === 'extra'), { value: 'extra', label: 'Extra credit' });
  assert.deepEqual(teamsRouteChoices().find((choice) => choice.value === 'extra'), { value: 'extra', label: 'Extra credit' }, 'offered by default');
  assert.deepEqual(teamsRouteChoices(false).find((choice) => choice.value === 'extra'), { value: 'extra', label: 'Extra credit (off for this class)', disabled: true }, 'not where the class\'s writes are off');
  assert.match(TEAMS_EXTRA_CREDIT_EXPLAINED, /^Extra credit: .*"Assignment for Extra Credit Only\?" set to Y.*can only help.*earned and nothing to what is possible.*0 is never sent/);
  assert.doesNotMatch(TEAMS_EXTRA_CREDIT_EXPLAINED, /no projected average|live check/, 'decision 15 is lifted');
  assert.match(routeSavedText('Bonus', 'extra'), /extra credit.*Extra Credit Only.*every grade already there stays.*keeps the setting you gave it/);
  assert.match(describeMirrorLesson([{ ops: { setExtraCredit: 1 }, cells: [], columnId: 'A1' }], { route: 'extra' }).text, /Extra Credit Only to Y/);
  assert.match(describeMirrorLesson([{ ops: { setExtraCredit: 1 }, cells: [], columnId: 'A1' }], { route: '' }).text, /Extra Credit Only to N/);
  const screen = fs.readFileSync(new URL('../../src/components/teacher/TeamsGradebookMirror.jsx', import.meta.url), 'utf8');
  assert.match(screen, /data-teams-route-extra-note>\{extraCreditWrites \? TEAMS_EXTRA_CREDIT_EXPLAINED : TEAMS_EXTRA_CREDIT_OFF_NOTE\}<\/p>/, 'the line is drawn under the route note');
  assert.match(screen, /\{teamsRouteChoices\(extraCreditWrites\)\.map\(\(choice\) => <option key=\{choice\.value\} value=\{choice\.value\} disabled=\{choice\.disabled\}>\{choice\.label\}<\/option>\)\}/, 'every choice is an option of the picker');
});

test('Grade Export does not call a 0 that extra credit never sends "changed since"', async () => {
  const book = gradebook();
  const server = makeServer({ routes: extra() });
  await run(server, book);
  const targets = normalizeTeamsTargets({ classId: CLASS, roster: teamsRosterIndex(students), targets: [bonusLesson()] }).targets;
  const sections = [{ sectionRef: SECTION, readAt: AT, mirror: server.store.mirror[SECTION] }];
  assert.equal(buildTeamsMirrorView({ sections, targets, routes: teamsRouteState(extra()) }).lessons[0].changedSince, 0);
  // As a counted lesson, the same 0 not in TEAMS would be one to send.
  assert.equal(buildTeamsMirrorView({ sections, targets, routes: {} }).lessons[0].changedSince, 1);
});

// Review of #728 (Codex): a Y TEAMS kept but nobody read back before the
// lesson went back to Counted is still the sync's own, so N is set again.
test('a Y the sync sent is its own even when the lesson is Counted again before TEAMS is read back', async () => {
  // Set on an existing assignment, the answer lost.
  const book = gradebook();
  const server = makeServer();
  await run(server, book);
  server.store.classState.routes = extra();
  const asked = server.step({ readbacks: { [SECTION]: await book.readGradebook(SECTION) } });
  assert.deepEqual(asked.ops.map((op) => op.type), ['setExtraCredit']);
  await applyOp(book, asked.ops[0]);
  server.store.classState.routes = {};
  const back = await run(server, book);
  assert.deepEqual(ops(back).filter((op) => op.type === 'setExtraCredit').map((op) => op.value), ['N']);
  assert.equal(only(book).extraCredit, false);
  // Made with Y, and Counted again before the first read-back.
  const made = gradebook();
  const fresh = makeServer({ routes: extra() });
  const first = fresh.step({ readbacks: { [SECTION]: await made.readGradebook(SECTION) } });
  const outcome = await applyOp(made, first.ops.find((op) => op.type === 'createColumn'));
  fresh.store.classState.routes = {};
  const later = [];
  let outcomes = [outcome];
  for (let round = 0; round < 10; round += 1) {
    const response = fresh.step({ readbacks: { [SECTION]: await made.readGradebook(SECTION) }, outcomes });
    later.push(response);
    if (response.status !== 'work') break;
    outcomes = [];
    for (const op of response.ops) outcomes.push(await applyOp(made, op));
  }
  assert.deepEqual(ops(later).filter((op) => op.type === 'setExtraCredit').map((op) => op.value), ['N']);
  assert.equal(only(made).extraCredit, false);
});

// EXTRA CREDIT WRITES ARE ON BY DEFAULT (live check of 2026-12-06: the
// column is lcstgbcaAssgnExtraCredFlg, and TEAMS takes Y on an assignment
// with grades). A class whose STORED capabilities say
// `extraCreditWrites: false` keeps it off: nothing is made or set for extra
// credit there, the route cannot be saved (applyTeamsRouteRequest), and one
// saved before goes as Counted (teamsRoutesInForce), so the lesson is never
// held whole by a choice TEAMS will not be given.
test('extra credit writes are on by default; a class stored false makes and sets nothing for it, and the lesson goes as Counted', async () => {
  // On by default: no switch stored, or no capabilities at all.
  for (const capabilities of [{ provisional: 'assignment-weight-zero' }, undefined]) {
    const server = makeServer({ routes: extra(), capabilities }, [bonusLesson()]);
    const book = gradebook();
    const seen = await run(server, book);
    assert.equal(ops(seen).some((op) => op.type === 'createColumn' && op.spec.teamsFields['Extra Credit Only'] === 'Y'), true, `made with Y (${JSON.stringify(capabilities)})`);
    assert.deepEqual(book.columnsIn(SECTION).map((column) => [column.name, column.extraCredit]), [['Bonus: Systems puzzle', true]]);
    assert.equal(seen.at(-1).exceptions.some((item) => item.code === TEAMS_EXCEPTION.EXTRA_CREDIT_OFF), false);
  }
  // Off for this one class.
  const off = { provisional: 'assignment-weight-zero', extraCreditWrites: false };
  const counted = lesson('lesson5__classwork', 'Lesson 5 - Classwork', [80, 70, 60]);
  const server = makeServer({ routes: extra(), capabilities: off }, [bonusLesson(), counted]);
  const book = gradebook();
  const seen = await run(server, book);
  assert.equal(ops(seen).some((op) => op.type === 'setExtraCredit' || (op.type === 'createColumn' && op.spec.teamsFields['Extra Credit Only'] === 'Y')), false, 'no extra credit write of any kind');
  assert.deepEqual(book.columnsIn(SECTION).map((column) => [column.name, column.extraCredit]).sort(), [['Bonus: Systems puzzle', false], ['Lesson 5 - Classwork', false]], 'the bonus lesson is made as an ordinary lesson');
  assert.equal(seen.at(-1).exceptions.some((item) => item.code === TEAMS_EXCEPTION.EXTRA_CREDIT_OFF), false, 'nothing is held for it');
  // The route cannot be saved there, and Grade Export is told Counted.
  assert.throws(() => applyTeamsRouteRequest({}, { targetKey: BONUS, post: 'extra' }, { by: 'teacher@example.org', at: AT, extraCreditWrites: false }), /Extra credit is turned off for this class/);
  assert.throws(() => applyTeamsRouteRequest({}, { targetKey: BONUS, post: 'extra' }, { by: 'teacher@example.org', at: AT, extraCreditWrites: 'true' }), /turned off/, 'only a literal true');
  assert.equal(applyTeamsRouteRequest({}, { targetKey: BONUS, post: 'extra' }, { by: 'teacher@example.org', at: AT })[BONUS].post, 'extra', 'on when not told');
  assert.deepEqual(teamsRouteState(teamsRoutesInForce({ routes: extra(), capabilities: off })), {});
  assert.deepEqual(teamsRouteState(teamsRoutesInForce({ routes: extra(), capabilities: { provisional: 'assignment-weight-zero' } })), { [BONUS]: { post: 'extra', at: AT } });
  assert.deepEqual(teamsRouteState(teamsRoutesInForce({ routes: extra() })), { [BONUS]: { post: 'extra', at: AT } });
  // The engine's own guard (EXTRA_CREDIT_OFF) is kept behind both, with its heading.
  assert.equal(groupTeamsExceptions([{ code: TEAMS_EXCEPTION.EXTRA_CREDIT_OFF, key: BONUS }]).some((group) => group.title === 'Extra credit not set in TEAMS'), true, 'its heading is kept');
  assert.deepEqual([normalizeTeamsCapabilities(null).extraCreditWrites, normalizeTeamsCapabilities({ provisional: 'assignment-weight-zero' }).extraCreditWrites], [true, true]);
  assert.deepEqual([normalizeTeamsCapabilities(off).extraCreditWrites, normalizeTeamsCapabilities({ extraCreditWrites: true }).extraCreditWrites], [false, true]);
});
