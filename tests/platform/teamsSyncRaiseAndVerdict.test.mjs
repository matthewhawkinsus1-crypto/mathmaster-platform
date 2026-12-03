// How the TEAMS sync treats a grade it did not write (owner 2026-12-03).
//
// In an assignment the sync manages (made by it, or matched to a lesson):
//   blank                         MathMaster's grade is written
//   a value the sync wrote        corrected to MathMaster's grade, up or down
//   a number it did not write
//     lower than MathMaster's     raised to MathMaster's grade, every sync
//     higher or equal             kept: never lowered
//   a confirmed integrity verdict its 0 is written over any number, and
//                                 nothing raises it afterwards
//   a review hold                 changes no grade; it only stops a raise
//   a teacher's code              never overwritten
// A teacher's TEAMS assignment that no lesson is matched to is not touched.
//
// functions/shared/teamsSyncEngine.mjs (the rules), teamsSyncServer.mjs (what
// a published row may carry), src/platform/gradeTransfer (where a row learns
// its 0 is a verdict). Synthetic students, on the synthetic TEAMS gradebook.
import assert from 'node:assert/strict';
import test from 'node:test';

import {
  TEAMS_CELL_STATUS,
  TEAMS_EXCEPTION,
  planTeamsTarget,
  runTeamsSync,
  buildTeamsSyncTargets,
  teamsTargetFromTransferUnit,
} from '../../src/platform/gradeTransfer/teamsSync.js';
import { projectGradeTransferUnits } from '../../src/platform/gradeTransfer/gradeTransferProjection.js';
import { normalizeTeamsTargets, teamsRosterIndex } from '../../functions/shared/teamsSyncServer.mjs';
import { hasConfirmedIntegrityVerdict, splitIntegrityConsequence } from '../../functions/shared/integrityOverridePrivacy.mjs';
import { groupTeamsExceptions } from '../../src/platform/gradeTransfer/teamsSyncPanelModel.js';
import { createTeamsTestGradebook } from './helpers/teamsTestGradebook.mjs';

const REF = 'DESOTO-HS-ALG2-P2';
const MP2 = 'MP2';
const ADA = '1500101'; const BEN = '1500102'; const CAL = '1500103'; const DEE = '1500104';
const NAME = 'Nth Roots - Classwork';
const KEY = 'alg2p2__nth-roots__classwork';

const target = (grades, overrides = {}, flags = {}) => ({
  key: KEY, classId: 'alg2p2', teamsSectionRef: REF, name: NAME, category: 'Daily', assignedDate: '2026-11-16', dueDate: '2026-11-18',
  closed: true, countedWeight: 1, withheld: [], excused: [],
  rows: Object.entries(grades).map(([sisStudentId, grade]) => ({ studentId: `s${sisStudentId}`, sisStudentId, grade, ...flags[sisStudentId] })),
  ...overrides,
});
const clock = () => { let tick = 0; return () => new Date(Date.UTC(2026, 10, 19, 12, 0, tick++)).toISOString(); };
const cellOf = (result, sis) => result.plans[0].cells.find((cell) => cell.sisStudentId === sis);
const codes = (result) => result.exceptions.map((item) => item.code);

// A TEAMS section with the teacher's own assignment for the lesson (found by
// its name) and one no lesson is matched to.
const teams = (typed = {}) => {
  const gradebook = createTeamsTestGradebook({
    sections: { [REF]: {
      markingPeriods: [{ id: MP2, start: '2026-10-19', end: '2026-12-18', locked: false }],
      categories: { Daily: 60, Test: 40 },
      roster: [ADA, BEN, CAL, DEE].map((sisStudentId) => ({ sisStudentId, enteredOn: '2026-08-13' })),
    } },
  });
  const lesson = gradebook.teacherCreateColumn(REF, { name: NAME, category: 'Daily', markingPeriod: MP2, assignedDate: '2026-11-16', dueDate: '2026-11-18' });
  const own = gradebook.teacherCreateColumn(REF, { name: 'District benchmark', category: 'Test', markingPeriod: MP2, assignedDate: '2026-11-10', dueDate: '2026-11-10' });
  Object.entries(typed).forEach(([sis, value]) => gradebook.teacherEnter(lesson, sis, value));
  [[ADA, 10], [BEN, 20], [CAL, 'EX']].forEach(([sis, value]) => gradebook.teacherEnter(own, sis, value));
  return { gradebook, lesson, own };
};
const sync = (gradebook, list, ledger = {}) => runTeamsSync({ targets: [list], ledger, adapter: gradebook, now: clock() });

test('a lower grade typed into TEAMS by hand is raised to MathMaster\'s, on every sync', async () => {
  const { gradebook, lesson } = teams({ [BEN]: 65 });
  let result = await sync(gradebook, target({ [ADA]: 90, [BEN]: 80 }));
  assert.equal(gradebook.cell(lesson, BEN), 80, 'raised');
  assert.equal(gradebook.cell(lesson, ADA), 90, 'the blank is filled, as before');
  assert.deepEqual(codes(result), [], 'a raise is nothing to decide');
  assert.equal(cellOf(result, BEN).status, TEAMS_CELL_STATUS.VERIFIED);
  assert.equal(result.complete, true);
  // The raise went in the overwriting file, alone; the new grade did not.
  assert.deepEqual(gradebook.calls.importScores.map((call) => [call.overwrite, call.lines]).sort(), [[false, 1], [true, 1]]);

  // What the plan says before anything is sent.
  const { gradebook: fresh } = teams({ [BEN]: 65 });
  const read = await fresh.readGradebook(REF);
  const plan = planTeamsTarget({ target: target({ [BEN]: 80 }), gradebook: read });
  assert.deepEqual(plan.cells.map((cell) => [cell.status, cell.detail]), [[TEAMS_CELL_STATUS.QUEUED, 'Raised 65 → 80']]);
  assert.deepEqual(plan.ops.map((op) => [op.type, op.overwrite, op.rows]), [['importScores', true, [{ sisStudentId: BEN, grade: 80 }]]]);

  // The teacher lowers it again in TEAMS (a late penalty, say): raised back.
  gradebook.teacherEnter(lesson, BEN, 70);
  result = await sync(gradebook, target({ [ADA]: 90, [BEN]: 80 }), result.ledger);
  assert.equal(gradebook.cell(lesson, BEN), 80, 'lowering by hand in TEAMS does not hold; it is done in MathMaster');
  assert.deepEqual(codes(result), []);
  // Once raised the grade is the sync's own: MathMaster's later change is followed, down too.
  result = await sync(gradebook, target({ [ADA]: 90, [BEN]: 74 }), result.ledger);
  assert.equal(gradebook.cell(lesson, BEN), 74);
});

test('a hand-typed grade that is higher than or equal to MathMaster\'s is never lowered', async () => {
  const { gradebook, lesson } = teams({ [BEN]: 85, [CAL]: 60, [DEE]: 0 });
  let result = await sync(gradebook, target({ [BEN]: 80, [CAL]: 60, [DEE]: 0 }));
  assert.equal(gradebook.cell(lesson, BEN), 85, 'kept');
  assert.equal(cellOf(result, BEN).status, TEAMS_CELL_STATUS.PRESERVED);
  const [kept] = result.exceptions;
  assert.deepEqual([kept.code, kept.teams, kept.mathmaster], [TEAMS_EXCEPTION.MANUAL_GRADE_DIFFERS, 85, 80]);
  assert.match(kept.message, /higher grade.*kept/i);
  assert.equal(result.exceptions.length, 1, 'the equal grades are simply in TEAMS already');
  assert.equal(cellOf(result, CAL).status, TEAMS_CELL_STATUS.VERIFIED);
  assert.deepEqual(gradebook.calls.importScores, [], 'nothing was sent at all');

  // A grade the sync wrote, then raised by the teacher above MathMaster's: kept too.
  const { gradebook: second, lesson: column } = teams();
  result = await sync(second, target({ [BEN]: 80 }));
  second.teacherEnter(column, BEN, 95);
  result = await sync(second, target({ [BEN]: 82 }), result.ledger);
  assert.equal(second.cell(column, BEN), 95);
  assert.deepEqual(codes(result), [TEAMS_EXCEPTION.TEACHER_OVERRIDE]);
  assert.ok(second.calls.importScores.every((call) => call.overwrite === false));
});

test('a review hold changes no grade: it only stops the raise, and says so to the teacher', async () => {
  const { gradebook, lesson } = teams({ [BEN]: 65, [CAL]: 90 });
  const held = { [ADA]: { holdRaise: true }, [BEN]: { holdRaise: true }, [CAL]: { holdRaise: true } };
  let result = await sync(gradebook, target({ [ADA]: 88, [BEN]: 80, [CAL]: 70 }, {}, held));
  assert.equal(gradebook.cell(lesson, BEN), 65, 'the lower TEAMS grade is kept while the hold stands');
  assert.equal(cellOf(result, BEN).status, TEAMS_CELL_STATUS.PRESERVED);
  const hold = result.exceptions.find((item) => item.code === TEAMS_EXCEPTION.RAISE_HELD_FOR_REVIEW);
  assert.deepEqual([hold.sisStudentId, hold.teams, hold.mathmaster], [BEN, 65, 80]);
  assert.match(hold.message, /you marked this student's work on this assignment for integrity review, so the TEAMS grade was kept\. A review is not a finding\./);
  assert.doesNotMatch(`${hold.message} ${cellOf(result, BEN).detail}`, /cheat|dishonest|violation/i, 'a hold is not a finding');
  // It never lowers, and never stops a blank from being filled.
  assert.equal(gradebook.cell(lesson, CAL), 90);
  assert.equal(gradebook.cell(lesson, ADA), 88);
  assert.ok(gradebook.calls.importScores.every((call) => call.overwrite === false));
  // A grade the sync wrote is still corrected: the hold is only about hand-typed ones.
  result = await sync(gradebook, target({ [ADA]: 91, [BEN]: 80, [CAL]: 70 }, {}, held), result.ledger);
  assert.equal(gradebook.cell(lesson, ADA), 91);
  // The hold is lifted: the next sync raises.
  result = await sync(gradebook, target({ [ADA]: 91, [BEN]: 80, [CAL]: 70 }), result.ledger);
  assert.equal(gradebook.cell(lesson, BEN), 80);
  // The teacher's screen has a group for it.
  assert.deepEqual(groupTeamsExceptions([{ code: TEAMS_EXCEPTION.RAISE_HELD_FOR_REVIEW, sisStudentId: BEN, teams: 65, mathmaster: 80 }], () => 'Ben').map((group) => group.title), ['Raises waiting for your integrity review']);
  assert.deepEqual(groupTeamsExceptions([{ code: TEAMS_EXCEPTION.OVERWRITE_NOT_PERSISTING, sisStudentId: BEN }], () => 'Ben').map((group) => group.title), ['TEAMS did not keep a grade']);
});

test('a confirmed integrity verdict is written as 0 over a hand-typed grade, and over the sync\'s own', async () => {
  const verdict = { [BEN]: { verdict: true }, [CAL]: { verdict: true }, [DEE]: { verdict: true } };
  // Ben: typed by hand, higher. Cal: the sync's own 77. Dee: blank.
  const { gradebook, lesson } = teams({ [BEN]: 85 });
  let result = await sync(gradebook, target({ [ADA]: 90, [CAL]: 77 }));
  assert.equal(gradebook.cell(lesson, CAL), 77);
  const read = await gradebook.readGradebook(REF);
  const plan = planTeamsTarget({ target: target({ [BEN]: 0 }, {}, verdict), ledgerEntry: result.ledger[`${KEY}@${REF}`], gradebook: read });
  assert.deepEqual(plan.cells.map((cell) => [cell.status, cell.detail]), [[TEAMS_CELL_STATUS.QUEUED, 'Integrity decision 85 → 0']]);
  assert.equal(plan.ops[0].overwrite, true);

  result = await sync(gradebook, target({ [ADA]: 90, [BEN]: 0, [CAL]: 0, [DEE]: 0 }, {}, verdict), result.ledger);
  assert.equal(gradebook.cell(lesson, BEN), 0, 'over a higher hand-typed grade');
  assert.equal(gradebook.cell(lesson, CAL), 0, 'over the sync\'s own grade');
  assert.equal(gradebook.cell(lesson, DEE), 0, 'into a blank');
  assert.equal(gradebook.cell(lesson, ADA), 90);
  assert.deepEqual(codes(result), []);
  assert.equal(result.complete, true);

  // Without the verdict a 0 is an ordinary grade: it does not go over a higher hand-typed one.
  const { gradebook: plain, lesson: column } = teams({ [BEN]: 85 });
  await sync(plain, target({ [BEN]: 0 }));
  assert.equal(plain.cell(column, BEN), 85);
});

test('nothing raises a verdict afterwards: a grade typed over it, or a cleared cell, gets the 0 again', async () => {
  const verdict = { [BEN]: { verdict: true } };
  const { gradebook, lesson } = teams({ [BEN]: 85 });
  let result = await sync(gradebook, target({ [BEN]: 0 }, {}, verdict));
  assert.equal(gradebook.cell(lesson, BEN), 0);
  // Someone types a grade over the 0 in TEAMS.
  gradebook.teacherEnter(lesson, BEN, 50);
  result = await sync(gradebook, target({ [BEN]: 0 }, {}, verdict), result.ledger);
  assert.equal(gradebook.cell(lesson, BEN), 0, 'the verdict is written again');
  // Or clears the cell.
  gradebook.teacherEnter(lesson, BEN, '');
  result = await sync(gradebook, target({ [BEN]: 0 }, {}, verdict), result.ledger);
  assert.equal(gradebook.cell(lesson, BEN), 0);
  assert.deepEqual(codes(result), []);
  // A verdict is always a 0: a row claiming one with another grade is an ordinary row.
  const { gradebook: other, lesson: column } = teams({ [BEN]: 85 });
  await sync(other, target({ [BEN]: 40 }, {}, verdict));
  assert.equal(other.cell(column, BEN), 85, 'a "verdict" of 40 lowers nothing');
  // Once the teacher lifts the consequence in MathMaster the row is ordinary again, and the real grade is sent.
  result = await sync(gradebook, target({ [BEN]: 72 }), result.ledger);
  assert.equal(gradebook.cell(lesson, BEN), 72);
});

test('a teacher\'s code is never overwritten: not by a raise, and not by a verdict', async () => {
  const { gradebook, lesson } = teams({ [BEN]: 'EX', [CAL]: 'INC' });
  const result = await sync(gradebook, target({ [BEN]: 80, [CAL]: 0 }, {}, { [CAL]: { verdict: true } }));
  assert.equal(gradebook.cell(lesson, BEN), 'EX');
  assert.equal(gradebook.cell(lesson, CAL), 'INC');
  assert.deepEqual(result.plans[0].cells.map((cell) => cell.status), [TEAMS_CELL_STATUS.PRESERVED, TEAMS_CELL_STATUS.PRESERVED]);
  assert.deepEqual(gradebook.calls.importScores, []);
});

test('a teacher\'s TEAMS assignment that no lesson is matched to is not touched', async () => {
  const { gradebook, lesson, own } = teams({ [BEN]: 65 });
  const before = (await gradebook.readGradebook(REF)).cells[own];
  await sync(gradebook, target({ [ADA]: 90, [BEN]: 80, [CAL]: 0 }, {}, { [CAL]: { verdict: true } }));
  assert.deepEqual((await gradebook.readGradebook(REF)).cells[own], before, 'its 10, 20 and EX are as they were');
  assert.equal(gradebook.cell(own, ADA), 10, 'though MathMaster\'s grades for these students are higher');
  assert.ok(gradebook.calls.importScores.length > 0);
  assert.equal(gradebook.cell(lesson, BEN), 80);
  assert.equal(gradebook.columnsNamed(REF, 'District benchmark').length, 1);
});

test('with the ledger gone (a restored backup) the same rules hold: every number is one the sync did not write', async () => {
  const { gradebook, lesson } = teams();
  await sync(gradebook, target({ [ADA]: 90, [BEN]: 80, [CAL]: 70, [DEE]: 60 }));
  // The ledger is lost. MathMaster's grades have moved since.
  const result = await sync(gradebook, target({ [ADA]: 95, [BEN]: 75, [CAL]: 0, [DEE]: 60 }, {}, { [CAL]: { verdict: true } }), {});
  assert.equal(gradebook.cell(lesson, ADA), 95, 'a lower grade is raised');
  assert.equal(gradebook.cell(lesson, BEN), 80, 'a higher one is kept, since the sync cannot know it wrote it');
  assert.equal(gradebook.cell(lesson, CAL), 0, 'a verdict is written');
  assert.equal(gradebook.cell(lesson, DEE), 60);
  assert.deepEqual(codes(result), [TEAMS_EXCEPTION.MANUAL_GRADE_DIFFERS]);
  assert.equal(gradebook.columnsNamed(REF, NAME).length, 1, 'and no second assignment is made');
});

test('a raise TEAMS keeps refusing is reported, not sent for ever', async () => {
  const { gradebook } = teams({ [BEN]: 65 });
  const read = await gradebook.readGradebook(REF);
  const ledgerEntry = (attempts) => ({ cells: { [BEN]: { pending: { value: 80, attempts } } } });
  const again = planTeamsTarget({ target: target({ [BEN]: 80 }), ledgerEntry: ledgerEntry(2), gradebook: read });
  assert.equal(again.ops.length, 1, 'a second and third try');
  const stuck = planTeamsTarget({ target: target({ [BEN]: 80 }), ledgerEntry: ledgerEntry(3), gradebook: read });
  assert.deepEqual(stuck.ops, []);
  assert.deepEqual(stuck.exceptions.map((item) => [item.code, item.teams, item.mathmaster]), [[TEAMS_EXCEPTION.OVERWRITE_NOT_PERSISTING, 65, 80]]);
  assert.equal(stuck.cells[0].status, TEAMS_CELL_STATUS.DELIVERED);
});

/* ───────────── where a row learns its 0 is a verdict, and what it may carry ───────────── */

const klass = { classId: 'c1', name: 'Algebra II', period: 'P1', teacherOfRecord: 'teacher@school.org' };
const lessonAssignment = {
  id: 'a1', schemaVersion: 5, title: 'Systems', assignedClassIds: ['c1'], lateDueAt: '2020-01-01T00:00:00Z', dueAt: '2020-01-01T00:00:00Z',
  sections: ['warmup', 'classwork', 'practice', 'dol'].map((role, index) => ({ id: role, role, questions: [{ questionId: `q${index}`, activityRole: role }] })),
};
const correct = { status: 'correct', totalAttempts: 1, variantIndex: 0, lastSubmissionId: 's1', partialCredit: 100 };
const work = { gradesByAssignment: { a1: { 0: correct, 1: correct, 2: correct, 3: correct } } };
const { studentOverride: assignmentZero } = splitIntegrityConsequence({ scope: 'assignment', reasonCode: 'academicDishonesty', reasonLabel: 'Unauthorized assistance / cheating', participantRole: 'received', note: 'Copied from Ben', actor: { email: 'teacher@school.org' }, incidentId: 'inc1', at: '2026-11-19T00:00:00Z' });
const studentsOf = (overrides) => [
  { id: 'u-ada', classId: 'c1', sisStudentId: '1500123', ...work, ...(overrides ? { teacherGradeOverridesByAssignment: { a1: overrides } } : {}) },
  { id: 'u-ben', classId: 'c1', sisStudentId: '1500456', ...work },
];
const targetsFor = (overrides, now = Date.parse('2026-11-20T00:00:00Z')) => buildTeamsSyncTargets({
  classId: 'c1', classes: [klass], assignments: [lessonAssignment], students: studentsOf(overrides), teacherEmail: 'teacher@school.org', now,
});
const adaIn = (item) => item.rows.find((row) => row.studentId === 'u-ada');

test('an assignment-level integrity zero is 0 in every lesson section, as in Grade Export, and each row says it is a verdict', () => {
  const { units } = projectGradeTransferUnits({ classes: [klass], assignments: [lessonAssignment], students: studentsOf({ __assignment: assignmentZero }), teacherEmail: 'teacher@school.org', now: Date.parse('2026-11-20T00:00:00Z') });
  assert.deepEqual(units[0].sectionUnits.map((unit) => [unit.sectionKey, unit.allRows.find((row) => row.studentId === 'u-ada').grade]), [['warmup', 0], ['classwork', 0], ['practice', 0], ['dol', 0]]);
  assert.deepEqual(units[0].sectionUnits.map((unit) => unit.verdictStudentIds), [['u-ada'], ['u-ada'], ['u-ada'], ['u-ada']]);
  assert.deepEqual(units[0].verdictStudentIds, ['u-ada']);
  // Grade Export's own rows are unchanged: nothing new travels in a file or a snapshot.
  assert.deepEqual(Object.keys(units[0].sectionUnits[0].allRows[0]), ['studentId', 'sisStudentId', 'grade', 'gradeVersion']);

  const list = targetsFor({ __assignment: assignmentZero });
  assert.equal(list.length, 4);
  for (const item of list) {
    assert.deepEqual(adaIn(item), { studentId: 'u-ada', sisStudentId: '1500123', grade: 0, verdict: true }, item.name);
    assert.deepEqual(item.rows.find((row) => row.studentId === 'u-ben'), { studentId: 'u-ben', sisStudentId: '1500456', grade: 100 }, 'the other student is untouched');
  }
  // Nothing of the incident is in a target: no reason, note, role or teacher.
  assert.doesNotMatch(JSON.stringify(list), /Copied|academicDishonesty|cheat|received|teacher@|inc1|reason/i);
});

test('only a confirmed, active consequence is a verdict', () => {
  const verdictsOf = (overrides) => targetsFor(overrides).map((item) => adaIn(item)?.verdict === true);
  assert.deepEqual(verdictsOf(null), [false, false, false, false]);
  // Lifted by the teacher: the automatic grade is back, and no verdict.
  assert.deepEqual(verdictsOf({ __assignment: { ...assignmentZero, active: false } }), [false, false, false, false]);
  assert.equal(adaIn(targetsFor({ __assignment: { ...assignmentZero, active: false } })[0]).grade, 100);
  // A teacher's per-question correction to 0 is a grade, not a verdict.
  const zeroed = { 3: { active: true, score: 0, totalAttempts: 1, variantIndex: 0, submissionId: 's1', source: 'teacher-override' } };
  assert.deepEqual(targetsFor(zeroed).map((item) => [adaIn(item).grade, adaIn(item).verdict]), [[100, undefined], [100, undefined], [100, undefined], [0, undefined]]);
  // A section consequence is a verdict for its own section only.
  const { studentOverride: sectionZero } = splitIntegrityConsequence({ scope: 'section', sectionRole: 'dol', reasonCode: 'cellPhoneUse', reasonLabel: 'Prohibited cellphone use', incidentId: 'inc2', at: 'x' });
  const section = { 3: sectionZero, __sectionIntegrity_dol: { active: true, incidentId: 'inc2', sectionRole: 'dol', previousOverridesByQuestion: {} } };
  assert.deepEqual(targetsFor(section).map((item) => [adaIn(item).grade, adaIn(item).verdict]), [[100, undefined], [100, undefined], [100, undefined], [0, true]]);
  // The rule itself.
  const record = (overrides) => ({ teacherGradeOverridesByAssignment: { a1: overrides } });
  assert.equal(hasConfirmedIntegrityVerdict(record({ __assignment: assignmentZero }), 'a1', 'warmup'), true);
  assert.equal(hasConfirmedIntegrityVerdict(record({ __assignment: assignmentZero }), 'a2'), false);
  assert.equal(hasConfirmedIntegrityVerdict(record({ __assignment: { ...assignmentZero, active: false } }), 'a1'), false, 'lifted');
  assert.equal(hasConfirmedIntegrityVerdict(record({ __assignment: { ...assignmentZero, source: 'something-else' } }), 'a1'), false);
  assert.equal(hasConfirmedIntegrityVerdict(record({ __assignment: { ...assignmentZero, score: 50 } }), 'a1'), false);
  assert.equal(hasConfirmedIntegrityVerdict(record(section), 'a1', 'warmup'), false);
  assert.equal(hasConfirmedIntegrityVerdict(record(section), 'a1', 'dol'), true);
  assert.equal(hasConfirmedIntegrityVerdict(record({ __sectionIntegrity_dol: { active: false } }), 'a1', 'dol'), false);
  assert.equal(hasConfirmedIntegrityVerdict(null, 'a1'), false);
});

test('an open lesson\'s provisional row carries the verdict too', () => {
  const open = { ...lessonAssignment, lateDueAt: '2026-12-10T00:00:00Z', dueAt: '2026-12-10T00:00:00Z' };
  const list = buildTeamsSyncTargets({
    classId: 'c1', classes: [klass], assignments: [open], students: studentsOf({ __assignment: assignmentZero }), teacherEmail: 'teacher@school.org', now: Date.parse('2026-11-20T00:00:00Z'),
  });
  assert.equal(list[0].closed, false);
  assert.deepEqual(adaIn(list[0]), { studentId: 'u-ada', sisStudentId: '1500123', grade: 0, verdict: true });
  // And a unit's verdicts are read from the pass its rows came from.
  const unit = { key: 'k', classId: 'c1', assignmentTitle: 'T', sectionKey: 'dol', ordinaryDeadline: Date.parse('2026-12-10T00:00:00Z'), allRows: [], verdictStudentIds: ['u-ben'] };
  const made = teamsTargetFromTransferUnit({ unit, provisionalRows: [{ studentId: 'u-ada', sisStudentId: '1', grade: 0 }, { studentId: 'u-ben', sisStudentId: '2', grade: 0 }], provisionalVerdictStudentIds: ['u-ada'], now: Date.parse('2026-11-20T00:00:00Z') });
  assert.deepEqual(made.rows.map((row) => row.verdict), [true, undefined]);
});

test('the server keeps a verdict only on a 0, a hold as yes or no, and nothing else a browser adds', () => {
  const roster = teamsRosterIndex([{ id: 'u-ada', sisStudentId: '1500123' }, { id: 'u-ben', sisStudentId: '1500456' }, { id: 'u-cal', sisStudentId: '1500789' }]);
  const row = (studentId, sisStudentId, grade, extra) => ({ studentId, sisStudentId, grade, ...extra });
  const { targets: [kept] } = normalizeTeamsTargets({
    classId: 'c1', roster,
    targets: [{ key: 'c1__a1__dol', name: 'Systems - DOL', category: 'Daily', dueDate: '2026-11-18', closed: true, rows: [
      row('u-ada', '1500123', 0, { verdict: true, note: 'Copied from Ben', reasonCode: 'academicDishonesty', actor: 'teacher@school.org', participantRole: 'received' }),
      row('u-ben', '1500456', 40, { verdict: true, holdRaise: true }),
      row('u-cal', '1500789', 0, { verdict: 'yes', holdRaise: 1 }),
    ] }],
  });
  assert.deepEqual(kept.rows, [
    { studentId: 'u-ada', sisStudentId: '1500123', grade: 0, verdict: true },
    { studentId: 'u-ben', sisStudentId: '1500456', grade: 40, holdRaise: true },
    { studentId: 'u-cal', sisStudentId: '1500789', grade: 0 },
  ]);
});
