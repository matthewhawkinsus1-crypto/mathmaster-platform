// Adding a TEAMS assignment never writes into an assignment that is already
// there (extensions/teams-sync/lib/teamsPage.js addAssignment, teamsAdapter.js
// createColumn; the same files serve extensions/mathmaster).
//
// Seen live on 2026-12-03: TEAMS shows the Assignments page, and its grid
// object, 4-8 s before the grid's rows. Add was pressed in that gap. The rows
// then arrived, one of them was taken for the new blank row, and the new
// assignment's category, name, dates and #Count were typed into a real
// assignment, which was saved under the new name.
//
// The real page code and the real adapter run here against a fake of the two
// TEAMS pages (helpers/teamsAssignmentsPageFake.mjs). Synthetic data.
import assert from 'node:assert/strict';
import test from 'node:test';

import { teamsPage } from '../../extensions/teams-sync/lib/teamsPage.js';
import { createTeamsAdapter } from '../../extensions/teams-sync/lib/teamsAdapter.js';
import { installTeamsAssignmentsFake, TEAMS_FAKE_SECTION } from './helpers/teamsAssignmentsPageFake.mjs';

const EXISTING = [
  { name: 'Unit 3 Quiz', category: 'Test', dueDate: '11-12-2026' },
  { name: 'Bell Ringer 7', dueDate: '11-17-2026' },
  { name: "Teacher's newest assignment", dueDate: '12-01-2026' },
];
const fieldsOf = (name, extra = {}) => ({ Category: 'Daily', 'Assignment Name': name, 'Assign Date': '12-03-2026', 'Due Date': '12-04-2026', 'Maximum Value': 100, '#Count': 0, ...extra });
// One page step, as chromeTabs.js hands it to the adapter.
const run = async (action, args) => {
  const { value, error } = await teamsPage(action, args);
  if (error) throw new Error(error);
  return value;
};
const adapterFor = () => createTeamsAdapter({ run, wait: (ms) => new Promise((resolve) => { setTimeout(resolve, ms); }), timeoutMs: 120000 });
const namesOf = (world) => world.assignments().map((entry) => entry.name);
const withFake = async (options, body) => {
  const world = installTeamsAssignmentsFake(options);
  try { return await body(world); } finally { world.uninstall(); }
};
// Ask the page until it answers, counting how often it said "not yet".
const untilDone = async (action, args) => {
  for (let waits = 0; waits < 400; waits += 1) {
    const result = await run(action, args);
    if (!result?.waiting) return { result, waits };
    await new Promise((resolve) => { setTimeout(resolve, 400); }); // as the adapter waits between asks
  }
  throw new Error('never answered');
};

test('Add waits for the Assignments rows: a row that arrives late is never taken for the new one', async () => {
  await withFake({ assignments: EXISTING, rowsArriveAfterMs: 6000 }, async (world) => {
    await run('openAssignments');
    assert.deepEqual(await run('openAssignments'), { done: true }, 'the page is there');
    assert.equal(globalThis.document.getElementById('grid').grid.getRowsNum(), 0, 'and its rows are not');
    const { result, waits } = await untilDone('addAssignment', { fields: fieldsOf('Lesson 5 - Warm-Up'), knownRows: 3 });
    assert.deepEqual(result, { done: true });
    assert.ok(waits >= 1, 'it answered "not yet" while the rows were on their way');
    // Every value went into the blank row: no cell of a named row was typed in before the name itself.
    assert.deepEqual(world.typed.filter(([nameBefore]) => nameBefore && nameBefore !== 'Lesson 5 - Warm-Up'), []);
    await run('returnToGradebook');
    assert.deepEqual(namesOf(world), [...EXISTING.map((entry) => entry.name), 'Lesson 5 - Warm-Up']);
    const made = world.assignments().at(-1);
    assert.deepEqual([made.category, made.assignedDate, made.dueDate, made.count], ['Daily', '12-03-2026', '12-04-2026', '0']);
    assert.deepEqual(world.assignments().slice(0, 3).map((entry) => [entry.dueDate, entry.count]), [['11-12-2026', '1'], ['11-17-2026', '1'], ['12-01-2026', '1']], 'dates and #Count of the others are as they were');
  });
});

test('rows that arrive after Add was pressed stop it before anything is typed', async () => {
  // The rows take longer than the 20 s an empty grid is waited for.
  await withFake({ assignments: EXISTING, rowsArriveAfterMs: 25000 }, async (world) => {
    await run('openAssignments');
    await assert.rejects(untilDone('addAssignment', { fields: fieldsOf('Lesson 5 - Warm-Up'), knownRows: 3 }), /TEAMS did not add a blank assignment row; nothing was changed/);
    assert.deepEqual(world.typed, [], 'not one cell was written');
    assert.deepEqual(namesOf(world), EXISTING.map((entry) => entry.name));
  });
});

test('rows that arrive in parts: a grid that is neither empty nor complete is not added to', async () => {
  // One row shows first and the others a second later. Nothing says how many to expect.
  await withFake({ assignments: EXISTING, rowsArriveAfterMs: 3000, firstRows: 1, restAfterMs: 1000 }, async (world) => {
    await run('openAssignments');
    assert.deepEqual((await untilDone('addAssignment', { fields: fieldsOf('Lesson 5 - Warm-Up') })).result, { done: true }, 'it waited until the rows stopped changing');
    await run('returnToGradebook');
    assert.deepEqual(namesOf(world), [...EXISTING.map((entry) => entry.name), 'Lesson 5 - Warm-Up']);
  });
  // One row shows, and the others 5 s later: long enough to look finished. The gradebook showed three
  // assignments, and the adapter says so, so the grid is not believed with one.
  await withFake({ assignments: EXISTING, rowsArriveAfterMs: 3000, firstRows: 1, restAfterMs: 5000 }, async (world) => {
    assert.match(await adapterFor().createColumn(TEAMS_FAKE_SECTION, { spec: { teamsFields: fieldsOf('Lesson 5 - Warm-Up') } }), /^\d+$/);
    assert.deepEqual(namesOf(world), [...EXISTING.map((entry) => entry.name), 'Lesson 5 - Warm-Up']);
  });
});

test('more than one new row, even blank ones, stops it: which is "the" new row is not guessed', async () => {
  await withFake({ assignments: EXISTING }, async (world) => {
    await run('openAssignments');
    const add = globalThis.document.querySelectorAll('#add')[0];
    const original = globalThis.document.querySelectorAll;
    // TEAMS answers one Add with two blank rows.
    globalThis.document.querySelectorAll = (selector) => (selector === '#add' ? [{ ...add, dispatchEvent: (event) => { add.dispatchEvent(event); if (event.type === 'click') add.click(); } }] : original(selector));
    await assert.rejects(untilDone('addAssignment', { fields: fieldsOf('Lesson 5 - Warm-Up'), knownRows: 3 }), /did not add a blank assignment row/);
    assert.deepEqual(world.typed, []);
  });
});

test('a "new" row that already has a name is not typed into', async () => {
  await withFake({ assignments: EXISTING }, async (world) => {
    await run('openAssignments');
    // TEAMS answers Add with a row that is not blank.
    const add = globalThis.document.querySelectorAll('#add')[0];
    const original = globalThis.document.querySelectorAll;
    globalThis.document.querySelectorAll = (selector) => (selector === '#add' ? [{ ...add, dispatchEvent: (event) => { add.dispatchEvent(event); if (event.type === 'click') world.rows.at(-1).values.lcstgbcaName = 'Somebody else\'s row'; } }] : original(selector));
    await assert.rejects(untilDone('addAssignment', { fields: fieldsOf('Lesson 5 - Warm-Up'), knownRows: 3 }), /did not add a blank assignment row/);
    assert.deepEqual(world.typed, []);
  });
});

test('the name is not typed if the row has gained a name since it was checked', async () => {
  await withFake({ assignments: EXISTING }, async (world) => {
    await run('openAssignments');
    // The name appears while the category is being chosen.
    const put = world.put;
    world.put = (row, columnId, value) => { put(row, columnId, value); if (columnId === 'rfdDistGbacNm') row.values.lcstgbcaName = 'Appeared meanwhile'; };
    await assert.rejects(untilDone('addAssignment', { fields: fieldsOf('Lesson 5 - Warm-Up'), knownRows: 3 }), /already has a name; its name was not changed/);
    assert.deepEqual(world.typed.map(([, columnId]) => columnId), ['rfdDistGbacNm'], 'the name was not written over');
  });
});

test('a name TEAMS already has is found once the rows are there, not before', async () => {
  await withFake({ assignments: EXISTING, rowsArriveAfterMs: 6000 }, async (world) => {
    await run('openAssignments');
    await assert.rejects(untilDone('addAssignment', { fields: fieldsOf('bell ringer 7'), knownRows: 3 }), /TEAMS already has an assignment named "bell ringer 7"/);
    assert.deepEqual(world.typed, []);
    assert.equal(world.rows.length, 3, 'Add was not pressed');
  });
});

test('two assignments made in one batch while the rows arrive late: both are made, and no other is renamed', async () => {
  await withFake({ assignments: EXISTING, rowsArriveAfterMs: 6000 }, async (world) => {
    const teams = adapterFor();
    const first = await teams.createColumn(TEAMS_FAKE_SECTION, { spec: { teamsFields: fieldsOf('DOL 4 Review - Practice') } });
    const second = await teams.createColumn(TEAMS_FAKE_SECTION, { spec: { teamsFields: fieldsOf('Lesson 5 - Warm-Up') } });
    assert.deepEqual(world.assignments().map((entry) => [entry.id, entry.name]), [
      ['9000', 'Unit 3 Quiz'], ['9001', 'Bell Ringer 7'], ['9002', "Teacher's newest assignment"],
      [first, 'DOL 4 Review - Practice'], [second, 'Lesson 5 - Warm-Up'],
    ]);
    assert.notEqual(first, second);
    assert.equal(world.visits, 2, 'the Assignments page was opened afresh for each');
  });
});

test('other grid actions wait for the rows too', async () => {
  await withFake({ assignments: EXISTING, rowsArriveAfterMs: 6000 }, async (world) => {
    await run('openAssignments');
    assert.deepEqual(await run('setCount', { name: 'Bell Ringer 7', dueDate: '11-17-2026', count: 2 }), { waiting: true });
    assert.deepEqual(await run('setDates', { name: 'Bell Ringer 7', dueDate: '11-17-2026', fields: { 'Due Date': '11-18-2026' } }), { waiting: true });
    assert.deepEqual(await run('readAssignments'), { waiting: true });
    const { result } = await untilDone('readAssignments');
    assert.deepEqual(result.assignments.rows.map((row) => row.name), EXISTING.map((entry) => entry.name));
    assert.deepEqual((await untilDone('setCount', { name: 'Bell Ringer 7', dueDate: '11-17-2026', count: 2 })).result, { done: true });
    assert.deepEqual(world.typed, [['Bell Ringer 7', 'lcstgbcaNumCatCount', '2']]);
  });
});

test('a renamed assignment can never pass silently: the adapter names it and stops', async () => {
  await withFake({ assignments: EXISTING }, async (world) => {
    // Whatever the cause, a column that was there before comes back under another name.
    const put = world.put;
    world.put = (row, columnId, value) => { put(row, columnId, value); if (columnId === 'lcstgbcaNumCatCount') world.rows[2].values.lcstgbcaName = 'Written over'; };
    await assert.rejects(
      adapterFor().createColumn(TEAMS_FAKE_SECTION, { spec: { teamsFields: fieldsOf('Lesson 5 - Warm-Up') } }),
      /STOP: adding "Lesson 5 - Warm-Up" changed another TEAMS assignment: "Teacher's newest assignment" is now "Written over"\. Rename it back in TEAMS/,
    );
  });
  // A column whose spaces TEAMS shows differently is not "renamed".
  await withFake({ assignments: [{ name: 'Bell  Ringer 7' }] }, async () => {
    assert.match(await adapterFor().createColumn(TEAMS_FAKE_SECTION, { spec: { teamsFields: fieldsOf('Lesson 5 - Warm-Up') } }), /^\d+$/);
  });
});

test('a slow TEAMS: each value shows 5 s after it is put in, and the new assignment is still made right', async () => {
  // Seen live on 2026-12-03 afternoon: TEAMS took "Daily" but showed it about
  // 5 s after the click, and the sync stopped with "TEAMS did not take Daily".
  await withFake({ assignments: EXISTING, editReplyMs: 5000 }, async (world) => {
    await run('openAssignments');
    assert.deepEqual((await untilDone('addAssignment', { fields: fieldsOf('Lesson 5 - Warm-Up'), knownRows: 3 })).result, { done: true });
    await run('returnToGradebook');
    assert.deepEqual(namesOf(world), [...EXISTING.map((entry) => entry.name), 'Lesson 5 - Warm-Up']);
    const made = world.assignments().at(-1);
    assert.deepEqual([made.category, made.assignedDate, made.dueDate, made.count], ['Daily', '12-03-2026', '12-04-2026', '0']);
    assert.deepEqual(world.typed.filter(([nameBefore]) => nameBefore && nameBefore !== 'Lesson 5 - Warm-Up'), [], 'nothing went into another row');
  });
});

test('a value TEAMS never shows still stops the step, after 20 s', async () => {
  await withFake({ assignments: EXISTING, editReplyMs: 25000 }, async (world) => {
    await run('openAssignments');
    await assert.rejects(untilDone('addAssignment', { fields: fieldsOf('Lesson 5 - Warm-Up'), knownRows: 3 }), /TEAMS did not take Daily for rfdDistGbacNm/);
    assert.deepEqual(namesOf(world), EXISTING.map((entry) => entry.name), 'nothing was saved');
  });
});
