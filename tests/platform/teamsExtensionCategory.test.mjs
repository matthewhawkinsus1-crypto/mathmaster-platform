// THE EXTENSION CHANGES AN ASSIGNMENT'S CATEGORY (TEAMS Sync 0.8.3; the
// MathMaster extension 1.2.4 carries the same files). The server's
// setCategory op asks for Daily or Test on an existing TEAMS assignment and
// the #Count to set after it.
//
// The TEAMS quirk this is about: choosing a Category on the Assignments grid
// RESETS #Count. So the category is chosen from TEAMS's own list and saved
// first, #Count is set LAST, and both are read back from the grid.
//
// The real page code (teamsPage.js), the real adapter (teamsAdapter.js) and
// the runner run here against the TEAMS stand-in
// (helpers/teamsAssignmentsPageFake.mjs), which puts #Count back to 1
// whenever a Category is chosen. Synthetic data.
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';

import { teamsPage } from '../../extensions/teams-sync/lib/teamsPage.js';
import { createTeamsAdapter } from '../../extensions/teams-sync/lib/teamsAdapter.js';
import { applyTeamsOp } from '../../extensions/teams-sync/lib/runner.js';
import { installTeamsAssignmentsFake, TEAMS_FAKE_SECTION } from './helpers/teamsAssignmentsPageFake.mjs';

const EXISTING = [
  { name: 'Unit 3 Quiz', category: 'Test', dueDate: '11-12-2026', count: '1' },
  { name: 'Lesson 5 - Classwork', category: 'Daily', dueDate: '11-20-2026', count: '3' },
];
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
const byName = (world, name) => world.assignments().find((entry) => entry.name === name);
const opFor = (columnId, category, weight, extra = {}) => ({
  opId: '7-0', type: 'setCategory', sectionRef: TEAMS_FAKE_SECTION, columnId, category, weight,
  name: 'Lesson 5 - Classwork', dueDate: '2026-11-20', teamsFields: { Category: category, '#Count': weight }, ...extra,
});
const idOf = async (teams, name) => (await teams.readSection(TEAMS_FAKE_SECTION)).columns.find((column) => column.name === name).id;
// What was put into one row, in order: [column, value].
const editsTo = (world, name) => world.typed.filter(([before]) => before === name).map(([, column, value]) => [column, value]);

test('the category is chosen, THEN #Count is set (TEAMS resets it), and both read back', async () => {
  for (const editReplyMs of [0, 5000]) {
    await withFake({ assignments: EXISTING, editReplyMs }, async (world) => {
      const teams = adapterFor();
      const id = await idOf(teams, 'Lesson 5 - Classwork');
      assert.deepEqual(await applyTeamsOp(teams, opFor(id, 'Test', 2)), { opId: '7-0', ok: true }, `reply after ${editReplyMs} ms`);
      const row = byName(world, 'Lesson 5 - Classwork');
      assert.deepEqual([row.category, row.count], ['Test', '2']);
      // The fake reset #Count when the category was chosen; the final #Count is the op's.
      assert.equal(world.categoryResets, 1);
      const edits = editsTo(world, 'Lesson 5 - Classwork').map(([column]) => column);
      assert.ok(edits.includes('rfdDistGbacNm'), 'the category was chosen');
      assert.ok(edits.indexOf('rfdDistGbacNm') < edits.lastIndexOf('lcstgbcaNumCatCount'), '#Count is set after the category');
      assert.equal(edits[edits.length - 1], 'lcstgbcaNumCatCount', '#Count is the last thing set');
      // No other row was touched.
      assert.deepEqual([byName(world, 'Unit 3 Quiz').category, byName(world, 'Unit 3 Quiz').count], ['Test', '1']);
      assert.deepEqual(editsTo(world, 'Unit 3 Quiz'), []);
      // A second read agrees.
      const again = (await teams.readSection(TEAMS_FAKE_SECTION)).columns.find((column) => column.id === id);
      assert.deepEqual([again.category, again.weight], ['Test', 2]);
    });
  }
});

test('back to Daily with a new #Count, chosen from TEAMS\'s own list', async () => {
  await withFake({ assignments: EXISTING }, async (world) => {
    const teams = adapterFor();
    const id = await idOf(teams, 'Unit 3 Quiz');
    assert.equal((await applyTeamsOp(teams, opFor(id, 'Daily', 4, { name: 'Unit 3 Quiz' }))).ok, true);
    assert.deepEqual([byName(world, 'Unit 3 Quiz').category, byName(world, 'Unit 3 Quiz').count], ['Daily', '4']);
    // The category went in through the list (the fake's Category editor has no text box to type into).
    assert.deepEqual(editsTo(world, 'Unit 3 Quiz')[0], ['rfdDistGbacNm', 'Daily']);
  });
});

test('a category already right: only #Count is set, and nothing resets it', async () => {
  await withFake({ assignments: EXISTING }, async (world) => {
    const teams = adapterFor();
    const id = await idOf(teams, 'Lesson 5 - Classwork');
    assert.equal((await applyTeamsOp(teams, opFor(id, 'Daily', 5))).ok, true);
    assert.equal(world.categoryResets, 0);
    assert.deepEqual(editsTo(world, 'Lesson 5 - Classwork'), [['lcstgbcaNumCatCount', '5']]);
    assert.deepEqual([byName(world, 'Lesson 5 - Classwork').category, byName(world, 'Lesson 5 - Classwork').count], ['Daily', '5']);
  });
});

test('a category not in TEAMS\'s own list fails in plain words and changes nothing', async () => {
  // TEAMS's list here has no Test.
  await withFake({ assignments: EXISTING, categories: ['Daily'] }, async (world) => {
    const teams = adapterFor();
    const id = await idOf(teams, 'Lesson 5 - Classwork');
    const outcome = await applyTeamsOp(teams, opFor(id, 'Test', 2));
    assert.equal(outcome.ok, false);
    assert.match(outcome.error, /TEAMS has no "Test" category to choose\. Nothing was changed\./);
    assert.deepEqual(world.typed, [], 'nothing was put into any cell');
    assert.deepEqual([byName(world, 'Lesson 5 - Classwork').category, byName(world, 'Lesson 5 - Classwork').count], ['Daily', '3']);
  });
  // A category MathMaster does not know is refused before TEAMS is touched.
  await withFake({ assignments: EXISTING }, async (world) => {
    const teams = adapterFor();
    const id = await idOf(teams, 'Lesson 5 - Classwork');
    const visits = world.visits;
    for (const [category, weight] of [['Quiz', 2], ['Test', 1.5], ['Test', undefined]]) {
      const outcome = await applyTeamsOp(teams, opFor(id, category, weight));
      assert.equal(outcome.ok, false, `${category} ${weight}`);
    }
    assert.equal(world.visits, visits, 'the Assignments page was not even opened');
    assert.deepEqual(world.typed, []);
  });
});

test('the runner hands setCategory to the adapter in order (section, column, category, #Count) and reports ok or the error', async () => {
  const calls = [];
  const teams = { async setCategory(...args) { calls.push(args); } };
  assert.deepEqual(await applyTeamsOp(teams, opFor('9001', 'Test', 3)), { opId: '7-0', ok: true });
  assert.deepEqual(calls, [[TEAMS_FAKE_SECTION, '9001', 'Test', 3]]);
  const failing = { async setCategory() { throw new Error('TEAMS shows category Daily and #Count 1, not Test and 3. Check this assignment in TEAMS.'); } };
  assert.deepEqual(await applyTeamsOp(failing, opFor('9001', 'Test', 3)), { opId: '7-0', ok: false, error: 'TEAMS shows category Daily and #Count 1, not Test and 3. Check this assignment in TEAMS.' });
});

test('both extensions carry it: the same files, panel words, and new versions', () => {
  for (const file of ['teamsPage.js', 'teamsAdapter.js', 'runner.js']) {
    assert.equal(fs.readFileSync(`extensions/mathmaster/lib/teams/${file}`, 'utf8'), fs.readFileSync(`extensions/teams-sync/lib/${file}`, 'utf8'), file);
  }
  for (const panel of ['extensions/teams-sync/panel.js', 'extensions/mathmaster/panel.js']) {
    assert.match(fs.readFileSync(panel, 'utf8'), /setCategory: 'category change\(s\)'/, panel);
  }
  const version = (path) => JSON.parse(fs.readFileSync(path, 'utf8')).version.split('.').map(Number);
  const atLeast = (have, want) => have[0] > want[0] || (have[0] === want[0] && (have[1] > want[1] || (have[1] === want[1] && have[2] >= want[2])));
  assert.ok(atLeast(version('extensions/teams-sync/manifest.json'), [0, 8, 3]));
  assert.ok(atLeast(version('extensions/mathmaster/manifest.json'), [1, 2, 4]));
});
