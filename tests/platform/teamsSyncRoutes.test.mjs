// How a lesson goes to TEAMS (owner 2026-12-03): Counted, #Count 0 as a
// make-up named "MU: ...", or Not sent. functions/shared/teamsSyncServer.mjs
// (the routes and the sync step), teamsSyncEngine.mjs (the #Count 0 make-up)
// and src/platform/gradeTransfer/teamsGradebookMirror.js (what Grade Export
// lists). Synthetic data, against the synthetic TEAMS gradebook.
import assert from 'node:assert/strict';
import test from 'node:test';

import {
  TEAMS_SYNC_LIMITS,
  applyTeamsRouteRequest,
  applyTeamsRoutes,
  changedTeamsLedgerKeys,
  normalizeTeamsRouteRequest,
  normalizeTeamsSections,
  normalizeTeamsTargets,
  teamsLedgerKeysFor,
  teamsRosterIndex,
  teamsRouteOf,
  teamsRouteState,
  teamsSyncStep,
} from '../../functions/shared/teamsSyncServer.mjs';
import { PROVISIONAL_MODE, TEAMS_ASSIGNMENT_NAME_MAX, planTeamsSync, teamsAssignmentName, teamsMakeupAssignmentName } from '../../functions/shared/teamsSyncEngine.mjs';
import { buildTeamsMirrorView, routeSavedText, TEAMS_ROUTE_CHOICES } from '../../src/platform/gradeTransfer/teamsGradebookMirror.js';
import { createTeamsTestGradebook } from './helpers/teamsTestGradebook.mjs';
import { functionsBackendSource } from './helpers/functionsBackendSource.mjs';
import fs from 'node:fs';

const CLASS = 'alg1p1';
const SECTION = '15001/01';
const NOW = Date.parse('2026-12-02T15:00:00Z');
const AT = '2026-12-03T12:00:00.000Z';
const ADA = '1500101'; const BEN = '1500102';
const students = [{ id: 'u-ada', sisStudentId: ADA }, { id: 'u-ben', sisStudentId: BEN }];
const MAKEUP = `${CLASS}__systems__makeup`;
const CLASSWORK = `${CLASS}__systems__classwork`;
const lesson = (slug, name, grades, more = {}) => ({
  key: `${CLASS}__${slug}`, name, category: 'Daily', assignedDate: '2026-11-16', dueDate: '2026-11-17', closed: true,
  rows: students.map((student, index) => ({ studentId: student.id, sisStudentId: student.sisStudentId, grade: grades[index] })),
  ...more,
});
const twoLessons = (more = {}) => [
  lesson('systems__makeup', 'Systems Make-Up', [90, 80], more),
  lesson('systems__classwork', 'Systems - Classwork', [70, 60]),
];
const zero = (key = MAKEUP) => ({ [key]: { post: 'zero', at: AT, by: 'teacher@example.org' } });
const none = (key = MAKEUP) => ({ [key]: { post: 'none', at: AT, by: 'teacher@example.org' } });

// The callable, without Firestore: state in, state out; the extension's loop.
const makeServer = (classState = {}, lessons = twoLessons()) => {
  const store = {
    classState: { sections: normalizeTeamsSections([{ sectionRef: SECTION }]), matchesReviewedAt: '2026-12-01T00:00:00Z', capabilities: { provisional: 'assignment-weight-zero' }, ...classState },
    ledger: {},
    lessons,
  };
  const step = ({ readbacks, outcomes = [], dryRun = false, unattended = false, now = NOW }) => {
    const list = normalizeTeamsTargets({ classId: CLASS, roster: teamsRosterIndex(students), targets: store.lessons }).targets;
    const keys = teamsLedgerKeysFor(list, store.classState.sections);
    const ledger = Object.fromEntries(keys.filter((key) => store.ledger[key]).map((key) => [key, store.ledger[key]]));
    const result = teamsSyncStep({ classState: store.classState, targets: list, ledger, readbacks, outcomes, runnerId: 'runner-aaaaaaaa', now, dryRun, unattended });
    if (result.changed) {
      changedTeamsLedgerKeys(ledger, result.ledger).forEach((key) => { store.ledger[key] = structuredClone(result.ledger[key]); });
      store.classState = structuredClone(result.classState);
    }
    store.mirror = result.mirror;
    return result.response;
  };
  return { store, step };
};
const gradebook = () => createTeamsTestGradebook({
  sections: { [SECTION]: { markingPeriods: [{ id: 'MP3', start: '2026-11-02', end: '2026-12-18' }], categories: { Daily: 60, Test: 40 }, roster: students.map(({ sisStudentId }) => ({ sisStudentId, enteredOn: '2026-08-13' })) } },
  importOnly: true,
});
const applyOp = async (book, op) => {
  if (op.type === 'createColumn') return { opId: op.opId, ok: true, columnId: await book.createColumn(op.sectionRef, { ...op.spec, name: op.spec.teamsFields['Assignment Name'], weight: op.spec.teamsFields['#Count'] }) };
  if (op.type === 'setWeight') { assert.equal(op.teamsField, '#Count'); await book.setColumnWeight(op.columnId, op.weight); return { opId: op.opId, ok: true }; }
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
const opTypes = (seen) => seen.flatMap((response) => response.ops.map((op) => op.type));
const names = (book) => book.columnsIn(SECTION).map((column) => column.name).sort();
const columnOf = (book, name) => { const found = book.columnsNamed(SECTION, name); assert.equal(found.length, 1, `one TEAMS assignment named ${name}`); return found[0]; };

test('a route names one of this class\'s lessons and is zero, none or counted', () => {
  assert.deepEqual(normalizeTeamsRouteRequest({ targetKey: MAKEUP, post: 'zero' }, CLASS), { targetKey: MAKEUP, post: 'zero' });
  assert.deepEqual(normalizeTeamsRouteRequest({ targetKey: MAKEUP, post: 'none' }, CLASS), { targetKey: MAKEUP, post: 'none' });
  for (const counted of [null, undefined, '', 'counted']) {
    assert.deepEqual(normalizeTeamsRouteRequest({ targetKey: MAKEUP, post: counted }, CLASS), { targetKey: MAKEUP, post: null });
  }
  assert.throws(() => normalizeTeamsRouteRequest({ targetKey: 'alg1p10__systems__makeup', post: 'none' }, CLASS), /does not belong to this class/);
  assert.throws(() => normalizeTeamsRouteRequest({ targetKey: 'other__systems__makeup', post: 'none' }, CLASS), /does not belong to this class/);
  assert.throws(() => normalizeTeamsRouteRequest({ targetKey: `${CLASS}__bad key!`, post: 'none' }, CLASS), /does not belong/);
  assert.throws(() => normalizeTeamsRouteRequest({ post: 'none' }, CLASS), /does not belong/);
  assert.throws(() => normalizeTeamsRouteRequest({ targetKey: MAKEUP, post: 'none' }, ''), /does not belong/);
  for (const bad of ['Zero', 'all', 0, 'replace', { post: 'none' }]) {
    assert.throws(() => normalizeTeamsRouteRequest({ targetKey: MAKEUP, post: bad }, CLASS), /Counted, #Count 0, Extra credit or Not sent/);
  }
});

test('routes are kept per lesson, cleared by Counted, and read back without who set them', () => {
  let routes = applyTeamsRouteRequest(undefined, { targetKey: MAKEUP, post: 'zero' }, { by: 'teacher@example.org', at: AT });
  assert.deepEqual(routes, { [MAKEUP]: { post: 'zero', at: AT, by: 'teacher@example.org' } });
  routes = applyTeamsRouteRequest(routes, { targetKey: CLASSWORK, post: 'none' }, { by: 'teacher@example.org', at: AT });
  assert.deepEqual(teamsRouteState(routes), { [MAKEUP]: { post: 'zero', at: AT }, [CLASSWORK]: { post: 'none', at: AT } });
  assert.equal(teamsRouteOf(routes, MAKEUP), 'zero');
  assert.equal(teamsRouteOf(routes, CLASSWORK), 'none');
  assert.equal(teamsRouteOf(routes, `${CLASS}__other`), '');
  const cleared = applyTeamsRouteRequest(routes, { targetKey: MAKEUP, post: null }, { at: AT });
  assert.deepEqual(Object.keys(cleared), [CLASSWORK]);
  assert.deepEqual(Object.keys(routes).sort(), [CLASSWORK, MAKEUP].sort(), 'the stored map is not changed in place');
  // Anything that is not a route reads as counted.
  assert.deepEqual(teamsRouteState({ [MAKEUP]: { post: 'counted' }, 'bad key!': { post: 'none' }, [CLASSWORK]: null }), {});
  assert.deepEqual(teamsRouteState(null), {});
  assert.equal(teamsRouteOf({ [MAKEUP]: { post: 'counted' } }, MAKEUP), '');
  // A class cannot hold routes without end; changing one already there is fine.
  const full = Object.fromEntries(Array.from({ length: TEAMS_SYNC_LIMITS.targetSectionPairs }, (_, index) => [`${CLASS}__l${index}`, { post: 'none', at: AT, by: '' }]));
  assert.throws(() => applyTeamsRouteRequest(full, { targetKey: MAKEUP, post: 'none' }, { at: AT }), /Too many lessons/);
  assert.equal(applyTeamsRouteRequest(full, { targetKey: `${CLASS}__l0`, post: 'zero' }, { at: AT })[`${CLASS}__l0`].post, 'zero');
});

test('#Count 0 is reached only through the route: a published target cannot ask for it', () => {
  const publish = (more) => normalizeTeamsTargets({ classId: CLASS, roster: teamsRosterIndex(students), targets: [lesson('systems__makeup', 'Systems Make-Up', [90, 80], more)] });
  assert.throws(() => publish({ countedWeight: 0 }));
  const published = publish({ route: 'zero' }).targets[0];
  assert.equal(published.route, undefined, 'a route sent with the lesson is not kept');
  const [counted] = applyTeamsRoutes([published], {});
  assert.equal(counted.route, undefined);
  assert.notEqual(counted.countedWeight, 0);
  const [made] = applyTeamsRoutes([published], zero());
  assert.equal(made.route, 'zero');
  assert.equal(made.countedWeight, 0);
  assert.deepEqual(applyTeamsRoutes([published], none()), []);
  // A lesson being removed from TEAMS still goes to the engine: the removal was asked for on its own.
  assert.equal(applyTeamsRoutes([{ ...published, removal: { at: AT } }], none()).length, 1);
});

test('a lesson that is not sent is left out altogether: nothing made, written, dated, counted or listed', async () => {
  const book = gradebook();
  const server = makeServer({ routes: none() });
  const seen = await run(server, book);
  assert.deepEqual(names(book), ['Systems - Classwork'], 'only the other lesson is in TEAMS');
  assert.equal(book.calls.createColumn, 1);
  const last = seen.at(-1);
  assert.equal(last.status, 'done');
  assert.equal(last.plans.some((plan) => (plan.targetKey || plan.key).startsWith(MAKEUP)), false);
  assert.equal(last.exceptions.length, 0);
  assert.equal(last.notChosen, undefined, 'it is not counted as a lesson left unchosen');
  assert.deepEqual(server.store.mirror[SECTION].lessons.map((entry) => entry.targetKey), [CLASSWORK], 'and it is in no mirror');
  // A Preview says the same, and so does the 30-minute timer.
  const preview = server.step({ readbacks: { [SECTION]: await book.readGradebook(SECTION) }, dryRun: true });
  assert.equal(preview.ops.length, 0);
  assert.equal((await run(server, book, { unattended: true })).at(-1).ops.length, 0);
  // Checked in "only the lessons I check", or sent "this once": still not sent.
  server.store.classState.selection = { mode: 'chosen', targetKeys: [MAKEUP, CLASSWORK] };
  server.store.classState.sendOnce = { targetKey: MAKEUP, at: new Date(NOW).toISOString(), until: new Date(NOW + 3600000).toISOString() };
  assert.deepEqual(opTypes(await run(server, book)), []);
  assert.deepEqual(names(book), ['Systems - Classwork']);
});

test('a lesson already in TEAMS that becomes not sent is left exactly as TEAMS has it', async () => {
  const book = gradebook();
  const server = makeServer({}, twoLessons({ closed: false }));
  await run(server, book);
  const made = columnOf(book, 'Systems Make-Up');
  assert.equal(made.weight, 0, 'open, so provisional');
  assert.equal(book.cell(made.id, ADA), 90);
  // Now not sent. The lesson closes, a grade changes and its due date moves.
  server.store.classState.routes = none();
  server.store.lessons = twoLessons({ closed: true, dueDate: '2026-11-19', rows: [{ studentId: 'u-ada', sisStudentId: ADA, grade: 100 }, { studentId: 'u-ben', sisStudentId: BEN, grade: 85 }] });
  const writes = { imports: book.calls.importScores.length };
  const seen = await run(server, book);
  assert.equal(opTypes(seen).some((type) => type !== 'importScores' && type !== 'setWeight'), false);
  const after = book.columnById(made.id);
  assert.deepEqual({ weight: after.weight, dueDate: after.dueDate, name: after.name }, { weight: 0, dueDate: '2026-11-17', name: 'Systems Make-Up' });
  assert.equal(book.cell(made.id, ADA), 90, 'its grades are not written');
  assert.equal(book.calls.setColumnWeight.some((call) => call.id === made.id), false);
  assert.equal(book.calls.setColumnDates.length, 0);
  assert.equal(book.calls.importScores.slice(writes.imports).some((call) => call.id === made.id), false);
  // Its TEAMS assignment is still known as MathMaster's: another lesson cannot take it.
  assert.equal(server.store.classState.columnMap[`${MAKEUP}@${SECTION}`], made.id);
});

test('a #Count 0 make-up is made at #Count 0 with a name starting "MU: ", and is never switched to 1', async () => {
  const book = gradebook();
  const server = makeServer({ routes: zero() }, twoLessons({ closed: false }));
  let seen = await run(server, book);
  const made = columnOf(book, 'MU: Systems Make-Up');
  assert.equal(made.weight, 0);
  assert.equal(book.cell(made.id, ADA), 90, 'grades show while it is open, as for any lesson');
  assert.deepEqual(names(book), ['MU: Systems Make-Up', 'Systems - Classwork']);
  assert.equal(seen.flatMap((response) => response.ops).find((op) => op.type === 'createColumn' && op.spec.teamsFields['Assignment Name'].startsWith('MU: '))?.spec.teamsFields['#Count'], 0);
  // It closes with final grades. The counted lesson beside it is switched to 1; the make-up is not.
  server.store.lessons = twoLessons({ closed: true, rows: [{ studentId: 'u-ada', sisStudentId: ADA, grade: 95 }, { studentId: 'u-ben', sisStudentId: BEN, grade: 80 }] });
  seen = await run(server, book);
  assert.equal(book.cell(made.id, ADA), 95);
  assert.equal(book.columnById(made.id).weight, 0);
  assert.equal(columnOf(book, 'Systems - Classwork').weight, 1);
  assert.deepEqual(book.calls.setColumnWeight.map((call) => call.id), [columnOf(book, 'Systems - Classwork').id]);
  assert.equal(seen.at(-1).exceptions.length, 0);
  // Later syncs find it again and leave it: no second assignment, still 0.
  for (let again = 0; again < 3; again += 1) assert.deepEqual(opTypes(await run(server, book)), []);
  assert.equal(book.calls.createColumn, 2);
  assert.equal(book.columnById(made.id).weight, 0);
  assert.equal(book.average(SECTION, ADA, 'MP3'), 70, 'only the counted lesson is in the average');
});

test('a make-up closed from the start is still made at #Count 0, in a district without provisional grades too', async () => {
  for (const capabilities of [{ provisional: 'assignment-weight-zero' }, { provisional: 'none' }]) {
    const book = gradebook();
    const server = makeServer({ routes: zero(), capabilities });
    await run(server, book);
    const made = columnOf(book, 'MU: Systems Make-Up');
    assert.equal(made.weight, 0, JSON.stringify(capabilities));
    assert.equal(book.cell(made.id, BEN), 80);
    assert.equal(book.calls.setColumnWeight.some((call) => call.id === made.id), false);
    assert.equal(columnOf(book, 'Systems - Classwork').weight, 1);
  }
});

test('"MU: " fits inside TEAMS\'s 64 characters, in plain characters, and the assignment is found again', async () => {
  assert.equal(teamsMakeupAssignmentName('Systems Make-Up'), 'MU: Systems Make-Up');
  assert.equal(teamsMakeupAssignmentName('MU: Systems Make-Up'), 'MU: Systems Make-Up', 'never twice');
  const sixty = teamsAssignmentName('S'.repeat(60));
  assert.equal(teamsMakeupAssignmentName(sixty), `MU: ${'S'.repeat(60)}`, 'exactly 64 is kept whole');
  const long = 'Solving Systems of Linear Equations by Elimination and Substitution';
  for (const title of [long, 'S'.repeat(61), 'S'.repeat(64), `${long} — Práctica`]) {
    const plain = teamsAssignmentName(title, 'Classwork');
    const made = teamsMakeupAssignmentName(plain);
    assert.ok(plain.length <= TEAMS_ASSIGNMENT_NAME_MAX);
    assert.ok(made.length <= TEAMS_ASSIGNMENT_NAME_MAX, `${made.length}: ${made}`);
    assert.ok(made.startsWith('MU: '));
    assert.match(made, /^[\x20-\x7E]+$/);
  }
  // Two long names that differ only at the end stay two assignments.
  const first = teamsMakeupAssignmentName(teamsAssignmentName(`${long} One`, 'Classwork'));
  const second = teamsMakeupAssignmentName(teamsAssignmentName(`${long} Two`, 'Classwork'));
  assert.notEqual(first, second);

  const book = gradebook();
  const key = `${CLASS}__long__classwork`;
  const server = makeServer({ routes: zero(key) }, [lesson('long__classwork', teamsAssignmentName(`${long} One`, 'Classwork'), [90, 80])]);
  await run(server, book);
  assert.deepEqual(names(book), [first], 'TEAMS stored the whole name');
  assert.equal(columnOf(book, first).weight, 0);
  // With the record of it lost, a sync still finds it by its "MU: " name and makes no second one.
  server.store.ledger = {};
  server.store.classState.columnMap = {};
  assert.equal(opTypes(await run(server, book)).includes('createColumn'), false);
  assert.equal(book.calls.createColumn, 1);
});

// A created assignment is also known by its name (the renamed-assignment hold).
// A make-up's own "MU: " name must never be taken for a rename, whether the
// answer to its creation was lost or the lesson is later counted again.
test('a make-up whose creation answer was lost is found by its "MU: " name as MathMaster\'s own, and is never held as renamed', async () => {
  const book = createTeamsTestGradebook({
    sections: { [SECTION]: { markingPeriods: [{ id: 'MP3', start: '2026-11-02', end: '2026-12-18' }], categories: { Daily: 60, Test: 40 }, roster: students.map(({ sisStudentId }) => ({ sisStudentId, enteredOn: '2026-08-13' })) } },
    importOnly: true,
    faults: { loseCreateResponse: true },
  });
  const server = makeServer({ routes: zero() }, [lesson('systems__makeup', 'Systems Make-Up', [90, 80], { closed: false })]);
  const lossy = async (options = {}) => {
    let outcomes = [];
    const seen = [];
    for (let round = 0; round < 12; round += 1) {
      const response = server.step({ readbacks: { [SECTION]: await book.readGradebook(SECTION) }, outcomes, ...options });
      seen.push(response);
      if (response.status !== 'work') return seen;
      outcomes = [];
      for (const op of response.ops) outcomes.push(await applyOp(book, op).catch((failure) => ({ opId: op.opId, ok: false, error: failure.message })));
    }
    throw new Error('The sync did not settle.');
  };
  let seen = await lossy();
  const made = columnOf(book, 'MU: Systems Make-Up');
  assert.equal(book.calls.createColumn, 1, 'made once');
  assert.equal(seen.flatMap((response) => response.exceptions).length, 0);
  assert.equal(book.cell(made.id, ADA), 90, 'and its grades went in');
  assert.equal(server.store.ledger[`${MAKEUP}@${SECTION}`].created, true, 'known as made by MathMaster');
  assert.equal(server.store.ledger[`${MAKEUP}@${SECTION}`].columnName, 'MU: Systems Make-Up', 'with the name it was made with');
  // Closed, and later counted again: still its own assignment, under the name it was made with.
  server.store.lessons = [lesson('systems__makeup', 'Systems Make-Up', [95, 80])];
  seen = await lossy();
  assert.equal(book.cell(made.id, ADA), 95);
  assert.equal(book.columnById(made.id).weight, 0);
  server.store.classState.routes = {};
  seen = await lossy();
  assert.equal(seen.flatMap((response) => response.exceptions).length, 0);
  assert.equal(book.columnById(made.id).weight, 1);
  assert.equal(book.columnById(made.id).name, 'MU: Systems Make-Up', 'never renamed');
  assert.equal(book.calls.createColumn, 1);
});

test('a counted assignment MathMaster made is set to #Count 0 when it becomes a make-up, and keeps its name', async () => {
  const book = gradebook();
  const server = makeServer();
  await run(server, book);
  const made = columnOf(book, 'Systems Make-Up');
  assert.equal(made.weight, 1, 'closed and counted');
  assert.equal(book.average(SECTION, ADA, 'MP3'), 80);
  server.store.classState.routes = zero();
  const seen = await run(server, book);
  assert.deepEqual(seen.flatMap((response) => response.ops).map((op) => [op.type, op.columnId, op.weight]), [['setWeight', made.id, 0]]);
  assert.deepEqual(book.columnById(made.id), { ...made, weight: 0 }, 'only its #Count changed: no "MU: " on an assignment already in TEAMS');
  assert.deepEqual(names(book), ['Systems - Classwork', 'Systems Make-Up']);
  assert.equal(book.average(SECTION, ADA, 'MP3'), 70);
  assert.equal(seen.at(-1).exceptions.length, 0);
  // It stays at 0, and is not made a second time under the "MU: " name.
  for (let again = 0; again < 3; again += 1) assert.deepEqual(opTypes(await run(server, book)), []);
  assert.equal(book.calls.createColumn, 2);
  // A teacher who sets it back to 1 by hand sees the next sync set it to 0 again.
  book.teacherSetWeight(made.id, 1);
  await run(server, book);
  assert.equal(book.columnById(made.id).weight, 0);
  // Counted again: the usual switch on closure applies, once.
  server.store.classState.routes = {};
  await run(server, book);
  assert.equal(book.columnById(made.id).weight, 1);
  assert.equal(book.columnById(made.id).name, 'Systems Make-Up');
});

test('an open make-up that counts in TEAMS waits for #Count 0 before any grade goes in', async () => {
  const book = gradebook();
  const server = makeServer();
  await run(server, book);
  const made = columnOf(book, 'Systems Make-Up');
  assert.equal(made.weight, 1);
  // Reopened with a new grade, and now a make-up.
  server.store.classState.routes = zero();
  server.store.lessons = twoLessons({ closed: false, rows: [{ studentId: 'u-ada', sisStudentId: ADA, grade: 100 }] });
  const first = server.step({ readbacks: { [SECTION]: await book.readGradebook(SECTION) } });
  assert.deepEqual(first.ops.map((op) => [op.type, op.weight]), [['setWeight', 0]], 'the #Count first, alone');
  assert.equal(first.exceptions.length, 0);
  assert.equal(book.cell(made.id, ADA), 90, 'nothing written while it still counts');
  await run(server, book);
  assert.equal(book.columnById(made.id).weight, 0);
  assert.equal(book.cell(made.id, ADA), 100);
});

test('a Preview of an open make-up the teacher set to #Count 0 by hand shows its grades going in', async () => {
  const book = gradebook();
  const server = makeServer();
  await run(server, book);
  const made = columnOf(book, 'Systems Make-Up');
  book.teacherSetWeight(made.id, 0);
  server.store.classState.routes = zero();
  server.store.lessons = twoLessons({ closed: false, rows: [{ studentId: 'u-ada', sisStudentId: ADA, grade: 100 }] });
  // The record still says it once counted; a make-up goes by what TEAMS shows.
  const preview = server.step({ readbacks: { [SECTION]: await book.readGradebook(SECTION) }, dryRun: true });
  assert.equal(preview.exceptions.length, 0);
  assert.deepEqual(preview.ops.map((op) => op.type), ['importScores']);
});

test('the engine makes a #Count 0 make-up at 0 whatever weight the lesson carries', () => {
  for (const provisional of [PROVISIONAL_MODE.ASSIGNMENT_WEIGHT_ZERO, PROVISIONAL_MODE.NONE]) {
    const { plans } = planTeamsSync({
      targets: [{ ...lesson('systems__makeup', 'Systems Make-Up', [90, 80]), teamsSectionRefs: [SECTION], route: 'zero', countedWeight: 1 }],
      gradebooks: new Map([[SECTION, { sectionRef: SECTION, markingPeriods: [{ id: 'MP3', start: '2026-11-02', end: '2026-12-18' }], roster: students.map(({ sisStudentId }) => ({ sisStudentId })), columns: [], cells: {} }]]),
      capabilities: { provisional },
    });
    const create = plans.flatMap((plan) => plan.ops).find((op) => op.type === 'createColumn');
    assert.equal(create.spec.weight, 0, provisional);
    assert.equal(create.spec.name, 'MU: Systems Make-Up');
  }
});

test('a teacher\'s own TEAMS assignment keeps its #Count and its name when its lesson is a #Count 0 make-up', async () => {
  for (const how of ['by name', 'matched']) {
    const book = gradebook();
    const own = book.teacherCreateColumn(SECTION, { name: how === 'matched' ? 'Retake day' : 'Systems Make-Up', category: 'Daily', markingPeriod: 'MP3', assignedDate: '2026-11-16', dueDate: '2026-11-17' });
    const server = makeServer({ routes: zero(), ...(how === 'matched' ? { matches: { [`${MAKEUP}@${SECTION}`]: { columnId: own } } } : {}) });
    const seen = await run(server, book);
    assert.equal(opTypes(seen).includes('setWeight') && book.calls.setColumnWeight.some((call) => call.id === own), false, how);
    const after = book.columnById(own);
    assert.equal(after.weight, 1, `${how}: the teacher's #Count`);
    assert.equal(after.name, how === 'matched' ? 'Retake day' : 'Systems Make-Up', how);
    assert.equal(book.cell(own, ADA), 90, `${how}: final grades still go in`);
    assert.equal(book.columnsIn(SECTION).some((column) => column.name.startsWith('MU: ')), false, `${how}: no second assignment`);
  }
});

test('Grade Export lists a lesson that is not sent as not sent: nothing to send, to decide or to check', async () => {
  const book = gradebook();
  const server = makeServer({}, twoLessons({ closed: false }));
  // Read before the teacher chose: the stored reading still has the make-up to send.
  server.step({ readbacks: { [SECTION]: await book.readGradebook(SECTION) }, dryRun: true });
  const sections = [{ sectionRef: SECTION, readAt: AT, mirror: server.store.mirror[SECTION] }];
  const targets = normalizeTeamsTargets({ classId: CLASS, roster: teamsRosterIndex(students), targets: twoLessons({ closed: false, rows: [{ studentId: 'u-ada', sisStudentId: ADA, grade: 100 }] }) }).targets;
  const counted = buildTeamsMirrorView({ sections, targets, routes: {} });
  const before = counted.lessons.find((entry) => entry.targetKey === MAKEUP);
  assert.equal(before.state, 'toSend');
  assert.equal(before.route, '');
  assert.equal(before.changedSince > 0, true);
  assert.equal(counted.selectedCount, 2);

  const view = buildTeamsMirrorView({ sections, targets, routes: teamsRouteState(none()), selection: { mode: 'chosen', targetKeys: [MAKEUP, CLASSWORK] } });
  const after = view.lessons.find((entry) => entry.targetKey === MAKEUP);
  assert.deepEqual({ state: after.state, route: after.route, chosen: after.chosen, changedSince: after.changedSince, text: after.text }, { state: 'notSent', route: 'none', chosen: false, changedSince: 0, text: 'Not sent to TEAMS' });
  assert.equal(['toSend', 'decide'].includes(after.state), false);
  assert.equal(view.selectedCount, 1);
  assert.deepEqual(view.grids[0].columns.map((column) => column.targetKey), [CLASSWORK], 'and it is in no grid');
  assert.equal(view.lessons.find((entry) => entry.targetKey === CLASSWORK).route, '');
  // Never read from TEAMS at all: still "Not sent", not "Not read from TEAMS yet".
  assert.equal(buildTeamsMirrorView({ sections: [{ sectionRef: SECTION, mirror: null }], targets, routes: teamsRouteState(none()) }).lessons.find((entry) => entry.targetKey === MAKEUP).state, 'notSent');
});

test('Grade Export says what a #Count 0 make-up will do, and the choices are plain', async () => {
  const book = gradebook();
  const server = makeServer();
  await run(server, book);
  server.store.classState.routes = zero();
  server.step({ readbacks: { [SECTION]: await book.readGradebook(SECTION) }, dryRun: true });
  const sections = [{ sectionRef: SECTION, readAt: AT, mirror: server.store.mirror[SECTION] }];
  const targets = normalizeTeamsTargets({ classId: CLASS, roster: teamsRosterIndex(students), targets: twoLessons() }).targets;
  const made = buildTeamsMirrorView({ sections, targets, routes: teamsRouteState(zero()) }).lessons.find((entry) => entry.targetKey === MAKEUP);
  assert.equal(made.route, 'zero');
  assert.equal(made.text, 'A sync sends: #Count to 0');
  // The fourth, Extra credit, came with the extra credit route (teamsSyncExtraCredit.test.mjs).
  assert.deepEqual(TEAMS_ROUTE_CHOICES.map((choice) => [choice.value, choice.label]), [['', 'Counted'], ['zero', '#Count 0 (make-up, "MU:")'], ['extra', 'Extra credit'], ['none', 'Not sent']]);
  assert.match(routeSavedText('Systems Make-Up', 'zero'), /#Count 0.*does not count in the average.*parents can see it in TEAMS.*keeps its name/);
  assert.match(routeSavedText('Systems Make-Up', 'none'), /is not sent to TEAMS\. Anything TEAMS already has for it stays as it is\./);
  assert.match(routeSavedText('Systems Make-Up', ''), /counts as usual/);
});

test('setTeamsSyncRoute is the class teacher\'s, checks the lesson, and every reader of the class returns the routes', () => {
  const source = functionsBackendSource();
  const start = source.indexOf('exports.setTeamsSyncRoute = onCall(');
  assert.ok(start > 0);
  const body = source.slice(start, source.indexOf('\nexports.', start + 10));
  assert.match(body, /await requireTeacher\(request\)/);
  assert.match(body, /gradeTransferClassAuthority\(db, request, request\.data\?\.classId\)/);
  assert.match(body, /normalizeTeamsRouteRequest\(request\.data \|\| \{\}, authority\.classId\)/);
  assert.match(body, /db\.runTransaction/);
  assert.match(body, /applyTeamsRouteRequest\(existing\.routes, asked/);
  assert.match(body, /transaction\.update\(ref, \{ routes: teamsSyncPlain\(next\) \}\)/, 'the whole map is replaced, so a cleared route is gone');
  assert.match(body, /Link this class to its TEAMS section first/);
  assert.equal(source.split('routes: module.teamsRouteState(module.teamsRoutesInForce(classState))').length - 1, 2, 'getTeamsSyncMirror and getTeamsSyncState');
  const screen = fs.readFileSync(new URL('../../src/components/teacher/TeamsGradebookMirror.jsx', import.meta.url), 'utf8');
  assert.match(screen, /setTeamsSyncRoute\(\{ classId, targetKey, post: post \|\| null \}\)/);
  assert.match(screen, /data-teams-route-note>\s*Each lesson below is Counted, #Count 0, Extra credit or Not sent\..*parents can see it in TEAMS\./s);
  // (The class's saved categories ride along since Daily/Test, owner 2026-12-07.)
  assert.match(screen, /buildTeamsMirrorView\(\{ sections, selection: [^}]+\}\), routes, targets, labelFor(?:, categories: loaded\?\.categories)? \}\)/);
});

// No extension change was needed: a #Count is typed as given, 0 included, the
// way a new assignment's #Count 0 has been typed since the first sync.
test('the extension types a #Count of 0 on an existing assignment as it does on a new one', async () => {
  const { applyTeamsOp } = await import('../../extensions/teams-sync/lib/runner.js');
  const typed = [];
  const teams = { async setCount(sectionRef, columnId, count) { typed.push([sectionRef, columnId, count]); } };
  assert.deepEqual(await applyTeamsOp(teams, { opId: '3-0', type: 'setWeight', sectionRef: SECTION, columnId: 'A7', weight: 0, teamsField: '#Count' }), { opId: '3-0', ok: true });
  assert.deepEqual(typed, [[SECTION, 'A7', 0]]);
  for (const copy of ['teams-sync/lib', 'mathmaster/lib/teams']) {
    const page = fs.readFileSync(new URL(`../../extensions/${copy}/teamsPage.js`, import.meta.url), 'utf8');
    assert.match(page, /editor\.obj\.value = String\(value\);/, copy);
    assert.match(page, /typeCell\(row\.rowId, columnIndex\(g, 'lcstgbcaNumCatCount'\), args\.count\)/, copy);
    const adapter = fs.readFileSync(new URL(`../../extensions/${copy}/teamsAdapter.js`, import.meta.url), 'utf8');
    assert.match(adapter, /await until\('setCount', \{ \.\.\.row, count \}\)/, copy);
  }
});
