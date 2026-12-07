// THE EXTENSION AND TEAMS'S "EXTRA CREDIT ONLY" (extension 0.7.0; the
// MathMaster extension 1.2.0 carries the same files). It reads the setting on
// every row of the Assignments page, makes an extra credit assignment with Y,
// and sets Y or N on one when the server asks.
//
// The real page code (teamsPage.js), the real read-back (readback.js), the
// real adapter (teamsAdapter.js) and the runner run here against the TEAMS
// stand-in (helpers/teamsAssignmentsPageFake.mjs), which has the column as
// the owner read it on the live TEAMS on 2026-12-06: index 9, id
// 'lcstgbcaAssgnExtraCredFlg', header "Assignment for Extra Credit Only? *"
// read with getHeaderCol, a Y/N combo after High/Low Drop; and the gradebook
// header "EC" for an extra credit column. The page code finds the column by
// that id first, then by its header, then by the older fallbacks, so the
// tests run it each way. Synthetic data.
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';

import { teamsPage } from '../../extensions/teams-sync/lib/teamsPage.js';
import { createTeamsAdapter } from '../../extensions/teams-sync/lib/teamsAdapter.js';
import { buildTeamsReadback } from '../../extensions/teams-sync/lib/readback.js';
import { applyTeamsOp } from '../../extensions/teams-sync/lib/runner.js';
import { installTeamsAssignmentsFake, TEAMS_FAKE_EXTRA_CREDIT_ID, TEAMS_FAKE_SECTION } from './helpers/teamsAssignmentsPageFake.mjs';

const EXISTING = [
  { name: 'Unit 3 Quiz', category: 'Test', dueDate: '11-12-2026' },
  { name: 'Puzzle bonus', dueDate: '11-17-2026', extraCredit: 'Y' },
];
const fieldsOf = (name, extra = {}) => ({ Category: 'Daily', 'Assignment Name': name, 'Assign Date': '12-03-2026', 'Due Date': '12-04-2026', 'Maximum Value': 100, '#Count': 0, ...extra });
const run = async (action, args) => {
  const { value, error } = await teamsPage(action, args);
  if (error) throw new Error(error);
  return value;
};
const adapterFor = () => createTeamsAdapter({ run, wait: (ms) => new Promise((resolve) => { setTimeout(resolve, ms); }), timeoutMs: 120000 });
const withFake = async (options, body) => {
  const world = installTeamsAssignmentsFake(options);
  try { return await body(world); } finally { world.uninstall(); }
};
const until = async (action, args) => {
  for (let i = 0; i < 400; i += 1) {
    const result = await run(action, args);
    if (!result?.waiting) return result;
    await new Promise((resolve) => { setTimeout(resolve, 400); });
  }
  throw new Error('never answered');
};
const byName = (world, name) => world.assignments().find((entry) => entry.name === name);

test('the Assignments page is read with each row\'s Extra Credit Only, and the read-back carries it for every assignment', async () => {
  await withFake({ assignments: EXISTING }, async () => {
    const teams = adapterFor();
    const read = await teams.readSection(TEAMS_FAKE_SECTION);
    assert.equal(read.extraCreditRead, true);
    assert.deepEqual(read.columns.map((column) => [column.name, column.extraCredit]), [['Unit 3 Quiz', false], ['Puzzle bonus', true]]);
  });
});

test('found by TEAMS\'s exact id, by its real header alone, or by the older fallbacks; a grid without it reads nothing about extra credit', async () => {
  // The exact id decides even beside a look-alike column (which alone would make two candidates).
  await withFake({ assignments: EXISTING, secondExtraCreditId: 'lcstgbcaExtraCrPts', labels: false }, async (world) => {
    const read = await adapterFor().readSection(TEAMS_FAKE_SECTION);
    assert.equal(read.extraCreditRead, true, 'the exact id alone');
    assert.deepEqual(read.columns.map((column) => column.extraCredit), [false, true]);
    assert.equal(world.assignments().length, 2);
  });
  // The real header, with and without its trailing " *" and "?", on an id that says nothing.
  for (const header of ['Assignment for Extra Credit Only? *', 'Assignment for Extra Credit Only?', 'assignment for extra credit only', 'Extra Credit Only']) {
    await withFake({ assignments: EXISTING, extraCreditId: 'lcstgbcaFlag7', extraCreditHeader: header }, async () => {
      const read = await adapterFor().readSection(TEAMS_FAKE_SECTION);
      assert.deepEqual(read.columns.map((column) => column.extraCredit), [false, true], `by header "${header}"`);
    });
  }
  // A header that only mentions extra credit is not it.
  await withFake({ assignments: EXISTING, extraCreditId: 'lcstgbcaFlag7', extraCreditHeader: 'Extra Credit Only points' }, async () => {
    assert.equal((await adapterFor().readSection(TEAMS_FAKE_SECTION)).extraCreditRead, undefined);
  });
  await withFake({ assignments: EXISTING, labels: false, extraCreditId: 'lcstgbcaExtrCrdtOnlyFlg' }, async () => {
    const read = await adapterFor().readSection(TEAMS_FAKE_SECTION);
    assert.deepEqual(read.columns.map((column) => column.extraCredit), [false, true], 'by an id that names extra credit');
  });
  await withFake({ assignments: EXISTING, extraCreditColumn: false }, async () => {
    const read = await adapterFor().readSection(TEAMS_FAKE_SECTION);
    assert.equal(read.extraCreditRead, undefined);
    assert.deepEqual(read.columns.map((column) => 'extraCredit' in column), [false, false]);
  });
  // Neither header nor id: not guessed.
  await withFake({ assignments: EXISTING, extraCreditId: 'lcstgbcaFlag7', labels: false }, async () => {
    assert.equal((await adapterFor().readSection(TEAMS_FAKE_SECTION)).extraCreditRead, undefined);
  });
});

test('the read-back keeps Extra Credit Only only from a matched row that says Y or N', () => {
  const gradebook = { sectionText: '15001/01 - Algebra I', markingPeriod: 'MP3', columns: [{ id: '1', name: 'A', maxCount: '100x1', category: 'Daily', dueLabel: 'Nov 12' }, { id: '2', name: 'B', maxCount: '100x1', category: 'Daily', dueLabel: 'Nov 13' }], roster: [], cells: {} };
  const rows = [{ name: 'A', dueDate: '11-12-2026', count: '1', cycle: '3', extraCredit: 'Y' }, { name: 'B', dueDate: '11-13-2026', count: '1', cycle: '3', extraCredit: '' }];
  const { readback } = buildTeamsReadback({ gradebook, assignments: { cycle: { id: '3' }, extraCreditColumn: true, rows } });
  assert.deepEqual(readback.columns.map((column) => column.extraCredit), [true, undefined]);
  assert.equal(readback.extraCreditRead, true);
  const older = buildTeamsReadback({ gradebook, assignments: { cycle: { id: '3' }, rows } }).readback;
  assert.deepEqual([older.extraCreditRead, older.columns.map((column) => 'extraCredit' in column)], [undefined, [false, false]]);
});

// THE GRADEBOOK HEADER "EC" (live TEAMS, 2026-12-06): an extra credit
// column shows "EC" where any other shows "100x1". Its #Count and Maximum
// Value come from its Assignments row.
test('an extra credit column headed "EC" on the gradebook keeps its #Count and Maximum Value from the Assignments row', async () => {
  const gradebook = { sectionText: '15001/01 - Algebra I', markingPeriod: 'MP3', columns: [{ id: '1', name: 'A', maxCount: '100x1', category: 'Daily', dueLabel: 'Nov 12' }, { id: '2', name: 'Bonus', maxCount: 'EC', category: 'Daily', dueLabel: 'Nov 13' }], roster: [], cells: {} };
  const rows = [{ name: 'A', dueDate: '11-12-2026', count: '1', maxValue: '100', cycle: '3', extraCredit: 'N' }, { name: 'Bonus', dueDate: '11-13-2026', count: '2', maxValue: '50', cycle: '3', extraCredit: 'Y' }];
  const { readback } = buildTeamsReadback({ gradebook, assignments: { cycle: { id: '3' }, extraCreditColumn: true, rows } });
  assert.deepEqual(readback.columns.map((column) => [column.id, column.weight, column.max, column.extraCredit]), [['1', 1, 100, false], ['2', 2, 50, true]]);
  // With no Assignments row to read it from, an "EC" column has no #Count and is left out, as before.
  const alone = buildTeamsReadback({ gradebook }).readback;
  assert.deepEqual(alone.columns.map((column) => column.id), ['1']);
  // On the stand-in page, end to end.
  await withFake({ assignments: [...EXISTING, { name: 'Bonus two', dueDate: '11-18-2026', extraCredit: 'Y', count: '2', max: '40' }] }, async () => {
    const read = await adapterFor().readSection(TEAMS_FAKE_SECTION);
    assert.deepEqual(read.columns.map((column) => [column.name, column.weight, column.max, column.extraCredit]), [['Unit 3 Quiz', 1, 100, false], ['Puzzle bonus', 1, 100, true], ['Bonus two', 2, 40, true]]);
  });
});

test('an extra credit assignment is added with Y, before #Count; any other keeps TEAMS\'s N', async () => {
  await withFake({ assignments: EXISTING, rowsArriveAfterMs: 3000 }, async (world) => {
    await run('openAssignments');
    await until('addAssignment', { fields: fieldsOf('Challenge: Systems puzzle', { 'Extra Credit Only': 'Y' }), knownRows: 2 });
    await run('returnToGradebook');
    assert.deepEqual([byName(world, 'Challenge: Systems puzzle').extraCredit, byName(world, 'Challenge: Systems puzzle').count], ['Y', '0']);
    // Every value put into the new row (blank until its name is typed), in order.
    const order = world.typed.filter(([nameBefore]) => !nameBefore || nameBefore === 'Challenge: Systems puzzle').map(([, column]) => column);
    assert.ok(order.indexOf(TEAMS_FAKE_EXTRA_CREDIT_ID) < order.lastIndexOf('lcstgbcaNumCatCount'), 'Y is chosen before #Count is typed');
    // Nothing of another row was touched.
    assert.equal(byName(world, 'Puzzle bonus').extraCredit, 'Y');
    assert.equal(byName(world, 'Unit 3 Quiz').extraCredit, 'N');
    await run('openAssignments');
    await until('addAssignment', { fields: fieldsOf('Lesson 6 - Practice'), knownRows: 3 });
    await run('returnToGradebook');
    assert.equal(byName(world, 'Lesson 6 - Practice').extraCredit, 'N');
    assert.ok(!world.typed.some(([name, column]) => name === 'Lesson 6 - Practice' && column === TEAMS_FAKE_EXTRA_CREDIT_ID));
  });
});

test('with no Extra Credit Only on the page, an extra credit assignment is not added at all', async () => {
  await withFake({ assignments: EXISTING, extraCreditColumn: false }, async (world) => {
    await run('openAssignments');
    await assert.rejects(until('addAssignment', { fields: fieldsOf('Challenge: Systems puzzle', { 'Extra Credit Only': 'Y' }), knownRows: 2 }), /no Extra Credit Only column, so the extra credit assignment was not added/);
    assert.equal(world.rows.length, 2, 'Add was never pressed');
  });
  await withFake({ assignments: EXISTING }, async () => {
    await run('openAssignments');
    await assert.rejects(until('addAssignment', { fields: fieldsOf('X', { 'Extra Credit Only': 'Maybe' }), knownRows: 2 }), /Y or N/);
  });
});

test('the server\'s setExtraCredit sets Y, then N, on that one row, through the runner and the adapter', async () => {
  await withFake({ assignments: [...EXISTING, { name: 'Lesson 5 - Classwork', dueDate: '11-20-2026' }] }, async (world) => {
    const teams = adapterFor();
    const read = await teams.readSection(TEAMS_FAKE_SECTION);
    const id = read.columns.find((column) => column.name === 'Lesson 5 - Classwork').id;
    assert.deepEqual(await applyTeamsOp(teams, { opId: '4-0', type: 'setExtraCredit', sectionRef: TEAMS_FAKE_SECTION, columnId: id, value: 'Y', teamsField: 'Extra Credit Only' }), { opId: '4-0', ok: true });
    assert.equal(byName(world, 'Lesson 5 - Classwork').extraCredit, 'Y');
    assert.deepEqual([byName(world, 'Unit 3 Quiz').extraCredit, byName(world, 'Puzzle bonus').extraCredit], ['N', 'Y'], 'no other row changed');
    assert.equal(byName(world, 'Lesson 5 - Classwork').count, '1', '#Count left alone');
    assert.deepEqual(await applyTeamsOp(teams, { opId: '4-1', type: 'setExtraCredit', sectionRef: TEAMS_FAKE_SECTION, columnId: id, value: 'N', teamsField: 'Extra Credit Only' }), { opId: '4-1', ok: true });
    assert.equal(byName(world, 'Lesson 5 - Classwork').extraCredit, 'N');
    // A malformed op changes nothing.
    assert.equal((await applyTeamsOp(teams, { opId: '4-2', type: 'setExtraCredit', sectionRef: TEAMS_FAKE_SECTION, columnId: id, value: 'yes', teamsField: 'Extra Credit Only' })).ok, false);
    assert.equal(byName(world, 'Lesson 5 - Classwork').extraCredit, 'N');
  });
});

// THE FALLBACKS (review of #728, 2026-12-05; kept after the live check of
// 2026-12-06 in case TEAMS renames the column). Two columns that both look
// like Extra Credit Only, neither with TEAMS's exact id, must not stop the sync: every ordinary
// read of the Assignments page answers "not found" and goes on without extra
// credit; only the extra-credit steps refuse. On a stand-in page with 0, 1
// and 2 candidate columns.
test('0, 1 or 2 candidate Extra Credit Only columns: ordinary reads never stop; only the extra-credit steps refuse two', async () => {
  const cases = [
    ['none', { extraCreditColumn: false }, undefined],
    ['one', {}, true],
    ['two', { extraCreditId: 'lcstgbcaExtraCrdOnly', secondExtraCreditId: 'lcstgbcaExtraCrPts' }, undefined],
  ];
  for (const [label, options, readFlag] of cases) {
    await withFake({ assignments: [...EXISTING, { name: 'Lesson 5 - Classwork', dueDate: '11-20-2026' }], ...options }, async (world) => {
      // The whole read the sync makes of a section, Assignments page included.
      const teams = adapterFor();
      const read = await teams.readSection(TEAMS_FAKE_SECTION);
      assert.equal(read.extraCreditRead, readFlag, `${label}: extra credit read`);
      assert.deepEqual(read.columns.map((column) => column.name), ['Unit 3 Quiz', 'Puzzle bonus', 'Lesson 5 - Classwork'], `${label}: every assignment read`);
      if (readFlag !== true) assert.deepEqual(read.columns.map((column) => 'extraCredit' in column), [false, false, false], `${label}: nothing said of extra credit`);
      // An ordinary assignment is still added, and #Count still set.
      await run('openAssignments');
      await until('addAssignment', { fields: fieldsOf('Lesson 6 - Practice'), knownRows: 3 });
      await run('returnToGradebook');
      assert.ok(byName(world, 'Lesson 6 - Practice'), `${label}: an ordinary assignment is added`);
      const id = (await teams.readSection(TEAMS_FAKE_SECTION)).columns.find((column) => column.name === 'Lesson 5 - Classwork').id;
      assert.deepEqual(await applyTeamsOp(teams, { opId: '5-0', type: 'setWeight', sectionRef: TEAMS_FAKE_SECTION, columnId: id, weight: 0, teamsField: '#Count' }), { opId: '5-0', ok: true }, `${label}: #Count set`);
      // The extra-credit steps.
      const setY = await applyTeamsOp(teams, { opId: '5-1', type: 'setExtraCredit', sectionRef: TEAMS_FAKE_SECTION, columnId: id, value: 'Y', teamsField: 'Extra Credit Only' });
      if (label === 'one') assert.equal(setY.ok, true);
      else {
        assert.equal(setY.ok, false, `${label}: extra credit is refused`);
        assert.match(JSON.stringify(setY), label === 'two' ? /more than one Extra Credit Only column, so extra credit was not set/ : /no Extra Credit Only column/);
        assert.equal(world.typed.some(([, column]) => /Extr|Extra/.test(column)), false, `${label}: no extra-credit cell was touched`);
      }
      if (label === 'two') {
        await run('openAssignments');
        await assert.rejects(until('addAssignment', { fields: fieldsOf('Challenge', { 'Extra Credit Only': 'Y' }), knownRows: 4 }), /more than one Extra Credit Only column/);
        await run('returnToGradebook');
        assert.equal(byName(world, 'Challenge'), undefined, 'two: the extra credit assignment is not added');
      }
    });
  }
});

test('both extensions carry it: the same files, and a new version each', () => {
  for (const file of ['teamsPage.js', 'readback.js', 'teamsAdapter.js', 'runner.js']) {
    assert.equal(fs.readFileSync(`extensions/mathmaster/lib/teams/${file}`, 'utf8'), fs.readFileSync(`extensions/teams-sync/lib/${file}`, 'utf8'), file);
  }
  const version = (path) => JSON.parse(fs.readFileSync(path, 'utf8')).version.split('.').map(Number);
  const atLeast = (have, want) => have[0] > want[0] || (have[0] === want[0] && (have[1] > want[1] || (have[1] === want[1] && have[2] >= want[2])));
  assert.ok(atLeast(version('extensions/teams-sync/manifest.json'), [0, 7, 0]));
  assert.ok(atLeast(version('extensions/mathmaster/manifest.json'), [1, 2, 0]));
});
