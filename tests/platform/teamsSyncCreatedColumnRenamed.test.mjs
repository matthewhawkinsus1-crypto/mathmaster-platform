// A TEAMS assignment the sync made, which now has another name in TEAMS, is
// not written to (functions/shared/teamsSyncEngine.mjs createdColumnRenamed).
//
// On 2026-12-03 the extension typed a new assignment's name, dates and #Count
// into an existing TEAMS assignment. The server's ledger still pointed the
// first lesson at that TEAMS id, so the next sync would have sent that
// lesson's dates, #Count and grades to an assignment that had become another
// lesson's. The id alone is no longer enough: the name must still be the
// lesson's. An assignment the teacher matched is theirs, and named as they
// like. Synthetic students, on the synthetic TEAMS gradebook.
import assert from 'node:assert/strict';
import test from 'node:test';

import { TEAMS_CELL_STATUS, TEAMS_EXCEPTION, planTeamsTarget, recordTeamsOutcome, runTeamsSync } from '../../src/platform/gradeTransfer/teamsSync.js';
import { groupTeamsExceptions } from '../../src/platform/gradeTransfer/teamsSyncPanelModel.js';
import { createTeamsTestGradebook } from './helpers/teamsTestGradebook.mjs';

const REF = 'DESOTO-HS-ALG1-P1';
const ADA = '1500101'; const BEN = '1500102';
const KEY = 'alg1p1__dol4__practice';
const LEDGER_KEY = `${KEY}@${REF}`;
const NAME = 'DOL 4 Review - Practice';
const OTHER = 'Systems of Linear Inequalities - Warm-Up';
const target = (grades, overrides = {}) => ({
  key: KEY, classId: 'alg1p1', teamsSectionRef: REF, name: NAME, category: 'Daily', assignedDate: '2026-12-01', dueDate: '2026-12-02',
  closed: true, countedWeight: 1, withheld: [], excused: [],
  rows: Object.entries(grades).map(([sisStudentId, grade]) => ({ studentId: `s${sisStudentId}`, sisStudentId, grade })),
  ...overrides,
});
const teams = () => createTeamsTestGradebook({
  sections: { [REF]: {
    markingPeriods: [{ id: 'MP3', start: '2026-11-02', end: '2026-12-18', locked: false }],
    categories: { Daily: 60, Test: 40 },
    roster: [ADA, BEN].map((sisStudentId) => ({ sisStudentId, enteredOn: '2026-08-13' })),
  } },
});
const clock = () => { let tick = 0; return () => new Date(Date.UTC(2026, 11, 3, 16, 0, tick++)).toISOString(); };
const sync = (gradebook, list, ledger = {}) => runTeamsSync({ targets: [list], ledger, adapter: gradebook, now: clock() });
// What the damaged extension did: the row keeps its TEAMS id and its grades, and has another lesson's name and dates.
const writeOver = (gradebook, id) => gradebook.teacherRename(id, { name: OTHER, assignedDate: '2026-12-03', dueDate: '2026-12-04' });

test('a made assignment that now has another name gets no dates, #Count, grades or removal', async () => {
  const gradebook = teams();
  let result = await sync(gradebook, target({ [ADA]: 80 }));
  const id = result.ledger[LEDGER_KEY].columnId;
  assert.equal(result.ledger[LEDGER_KEY].created, true);
  assert.equal(result.ledger[LEDGER_KEY].columnName, NAME, 'the ledger keeps the name it was made with');
  writeOver(gradebook, id);
  const calls = () => JSON.stringify(gradebook.calls);
  const before = calls();

  // The lesson's grades, due date and #Count have all moved on: none of it is sent.
  const next = target({ [ADA]: 95, [BEN]: 70 }, { dueDate: '2026-12-05', countedWeight: 2 });
  result = await sync(gradebook, next, result.ledger);
  assert.equal(calls(), before, 'TEAMS was not written to');
  assert.deepEqual(result.plans[0].ops, []);
  assert.deepEqual(result.exceptions.map((item) => [item.code, item.columnId, item.teamsName]), [[TEAMS_EXCEPTION.CREATED_COLUMN_RENAMED, id, OTHER]]);
  assert.equal(result.exceptions[0].message, 'The TEAMS assignment MathMaster made for this lesson now has another name in TEAMS. Nothing was sent to it.');
  assert.deepEqual(result.plans[0].cells.map((cell) => cell.status), [TEAMS_CELL_STATUS.HELD, TEAMS_CELL_STATUS.HELD]);
  assert.deepEqual([gradebook.cell(id, ADA), gradebook.cell(id, BEN)], [80, undefined]);
  assert.equal(gradebook.columnById(id).dueDate, '2026-12-04');
  assert.equal(gradebook.columnsIn(REF).length, 1, 'and no second assignment is made in its place');
  assert.deepEqual(result.ledger[LEDGER_KEY].cells[ADA].value, 80, 'the ledger is as it was');

  // Remove from TEAMS does not delete it either: under that name it may hold another lesson's grades.
  const removing = await sync(gradebook, { ...next, removal: { requestedAt: 'x', confirmedGradeCount: 99 } }, result.ledger);
  assert.equal(calls(), before);
  assert.deepEqual(removing.exceptions.map((item) => item.code), [TEAMS_EXCEPTION.CREATED_COLUMN_RENAMED]);
  assert.equal(removing.ledger[LEDGER_KEY].removed, undefined, 'and the removal is not recorded as done');
  assert.ok(gradebook.columnById(id));

  // The teacher's screen lists it with the TEAMS assignments to check.
  assert.deepEqual(groupTeamsExceptions(result.exceptions, () => '').map((group) => group.title), ['TEAMS assignments to check']);

  // Named back in TEAMS, the lesson is synced again.
  gradebook.teacherRename(id, { name: NAME });
  result = await sync(gradebook, target({ [ADA]: 95, [BEN]: 70 }), result.ledger);
  assert.deepEqual(result.exceptions, []);
  assert.deepEqual([gradebook.cell(id, ADA), gradebook.cell(id, BEN)], [95, 70]);
});

test('renaming the lesson in MathMaster does not hold its own TEAMS assignment', async () => {
  const gradebook = teams();
  let result = await sync(gradebook, target({ [ADA]: 80 }));
  const id = result.ledger[LEDGER_KEY].columnId;
  // The lesson has a new title; TEAMS still shows the name the assignment was made with.
  result = await sync(gradebook, target({ [ADA]: 85 }, { name: 'DOL 4 Review (updated) - Practice' }), result.ledger);
  assert.deepEqual(result.exceptions, []);
  assert.equal(gradebook.cell(id, ADA), 85);
  // An older ledger entry has no recorded name: it learns it from a read in which the names still agree.
  const old = structuredClone(result.ledger);
  delete old[LEDGER_KEY].columnName;
  result = await sync(gradebook, target({ [ADA]: 85 }), old);
  assert.equal(result.ledger[LEDGER_KEY].columnName, NAME);
  // With neither name matching, it is held.
  delete old[LEDGER_KEY].columnName;
  const plan = planTeamsTarget({ target: target({ [ADA]: 90 }, { name: 'Something else' }), ledgerEntry: old[LEDGER_KEY], gradebook: await gradebook.readGradebook(REF) });
  assert.deepEqual(plan.exceptions.map((item) => item.code), [TEAMS_EXCEPTION.CREATED_COLUMN_RENAMED]);
  // Letter case and spacing are not a rename.
  gradebook.teacherRename(id, { name: 'dol 4  review - practice' });
  assert.deepEqual((await sync(gradebook, target({ [ADA]: 88 }), result.ledger)).exceptions, []);
  // The extension's answer to a create records the name.
  assert.deepEqual(recordTeamsOutcome({}, { type: 'createColumn', key: KEY, spec: { name: NAME } }, { ok: true, columnId: 'A7' })[KEY], { cells: {}, columnId: 'A7', created: true, columnName: NAME });
});

test('an assignment the teacher matched is theirs: another name never holds it', async () => {
  const gradebook = teams();
  const own = gradebook.teacherCreateColumn(REF, { name: '4. Practice: DOL review', category: 'Daily', markingPeriod: 'MP3', assignedDate: '2026-12-01', dueDate: '2026-12-02' });
  const ledger = { [LEDGER_KEY]: { columnId: own, created: false, cells: {} } };
  let result = await sync(gradebook, target({ [ADA]: 80 }), ledger);
  assert.deepEqual(result.exceptions, []);
  assert.equal(gradebook.cell(own, ADA), 80);
  gradebook.teacherRename(own, { name: 'Renamed by the teacher' });
  result = await sync(gradebook, target({ [ADA]: 80, [BEN]: 75 }), result.ledger);
  assert.deepEqual(result.exceptions, []);
  assert.equal(gradebook.cell(own, BEN), 75);
  assert.equal(result.ledger[LEDGER_KEY].columnName, undefined, 'no name is kept for a teacher\'s assignment');
});
