// DAILY OR TEST, PER ASSIGNMENT (owner 2026-12-07).
//
// Each lesson section's TEAMS category is the teacher's choice (Daily or
// Test), stored on the class beside its route and applied by the server.
// Default: a Unit Test (Test Cycle) is Test, everything else Daily, a DOL
// included. A NEW TEAMS assignment is made in the chosen category. One the
// sync made itself is moved to it, Category first and #Count set again after
// (TEAMS resets #Count), only with the class's `categoryWrites` on, which is
// off by default; off, the teacher is told to do it. The teacher's own TEAMS
// assignment is never moved: a note, not a decision.
// Synthetic data only.
import assert from 'node:assert/strict';
import test from 'node:test';
import fs from 'node:fs';

import {
  PROVISIONAL_MODE,
  TEAMS_EXCEPTION,
  TEAMS_INFO_EXCEPTIONS,
  planTeamsTarget,
  reconcileTeamsLedger,
  recordTeamsIntent,
  planTeamsSync,
  runTeamsSync,
} from '../../functions/shared/teamsSyncEngine.mjs';
import {
  applyTeamsCategories,
  applyTeamsCategoryRequest,
  normalizeTeamsCapabilities,
  normalizeTeamsCategoryRequest,
  normalizeTeamsSections,
  normalizeTeamsTargets,
  teamsCategoryOf,
  teamsCategoryState,
  teamsCategoryWritesOn,
  teamsRosterIndex,
  teamsSyncStep,
  TeamsSyncInputError,
} from '../../functions/shared/teamsSyncServer.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';

// The district's own capabilities live in its profile (districtProfileData.mjs), not in the engine.
const DESOTO_TEAMS_CAPABILITIES = resolveDistrictProfile({ districtId: 'tx-desoto' }).gradebook.capabilities;
import { buildTeamsSyncTargets, buildTeamsSyncTargetsFromRecords, teamsDefaultCategory } from '../../src/platform/gradeTransfer/teamsSync.js';
import { groupTeamsExceptions, describeTeamsSyncState } from '../../src/platform/gradeTransfer/teamsSyncPanelModel.js';
import { buildTeamsRouting, routingCategoryToSave, TEAMS_CATEGORY_CHOICES } from '../../src/platform/gradeTransfer/teamsRoutingModel.js';
import { functionsDeclaration } from './helpers/functionsBackendSource.mjs';
import { planMyTeamsGrades } from '../../functions/shared/myTeamsGrades.mjs';
import { TEAMS_COPY_VERSION } from '../../functions/shared/teamsGradebookCopy.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const CLASS = 'alg1p1';
const SECTION = '15001/01';
const AT = '2026-12-07T12:00:00.000Z';
const ADA = '1500101';
const BEN = '1500102';
const students = [{ id: 'u-ada', sisStudentId: ADA }, { id: 'u-ben', sisStudentId: BEN }];
const KEY = `${CLASS}__quiz1__dol`;
const PERIOD = { id: 'MP3', start: '2026-11-02', end: '2026-12-18' };
const ON = { provisional: PROVISIONAL_MODE.ASSIGNMENT_WEIGHT_ZERO, categoryWrites: true };
const OFF = { provisional: PROVISIONAL_MODE.ASSIGNMENT_WEIGHT_ZERO, categoryWrites: false };

const target = (more = {}) => ({
  key: KEY, name: 'Quiz 1 - DOL', category: 'Test', assignedDate: '2026-12-01', dueDate: '2026-12-04', closed: true, countedWeight: 1,
  rows: [{ studentId: 'u-ada', sisStudentId: ADA, grade: 90 }, { studentId: 'u-ben', sisStudentId: BEN, grade: 70 }],
  teamsSectionRef: SECTION, ...more,
});
const column = (more = {}) => ({ id: 'C1', name: 'Quiz 1 - DOL', category: 'Daily', markingPeriod: 'MP3', assignedDate: '2026-12-01', dueDate: '2026-12-04', weight: 1, max: 100, ...more });
const gradebook = (columns = [column()], cells = {}) => ({
  sectionRef: SECTION, markingPeriods: [PERIOD], columns, cells,
  roster: students.map(({ sisStudentId }) => ({ sisStudentId, enteredOn: '2026-08-13' })),
});

/* ───────────── the default, and the teacher's choice in the targets ───────────── */

test('the default: a Unit Test is Test, a Unit Test\'s Review and everything else (a DOL too) Daily', () => {
  const cycle = { id: 'ut', assessmentPolicy: { mode: 'testCycle' } };
  assert.equal(teamsDefaultCategory({ assignment: cycle, sectionKey: '' }), 'Test');
  assert.equal(teamsDefaultCategory({ assignment: cycle, sectionKey: 'review' }), 'Daily');
  for (const sectionKey of ['', 'warmup', 'classwork', 'practice', 'dol']) {
    assert.equal(teamsDefaultCategory({ assignment: { id: 'l1', title: 'Quiz' }, sectionKey }), 'Daily', sectionKey);
  }
});

test('the teacher\'s choice is applied to the targets built, by key; none given changes nothing', () => {
  const targets = [{ key: `${CLASS}__a__dol`, category: 'Daily' }, { key: `${CLASS}__ut`, category: 'Test' }];
  assert.equal(applyTeamsCategories(targets, null)[0], targets[0], 'the same object when nothing is chosen');
  const chosen = applyTeamsCategories(targets, { [`${CLASS}__a__dol`]: { category: 'Test' }, [`${CLASS}__ut`]: { category: 'Bogus' } });
  assert.deepEqual(chosen.map((entry) => entry.category), ['Test', 'Test']);
  assert.equal(chosen[0].categoryDefault, 'Daily', 'the default is kept beside the choice');
  assert.equal(chosen[1].categoryDefault, undefined, 'a target left as it was carries nothing new');
  // Cleared later (review of #739): the stored target, already moved, goes back to its default at once.
  const cleared = applyTeamsCategories(chosen, {});
  assert.deepEqual(cleared, targets);
  // Chosen again: the same as choosing it the first time.
  assert.deepEqual(applyTeamsCategories(chosen, { [`${CLASS}__a__dol`]: { category: 'Test' } }), chosen);
  // Chosen back to the default: the default, nothing extra.
  assert.deepEqual(applyTeamsCategories(chosen, { [`${CLASS}__a__dol`]: { category: 'Daily' } })[0], targets[0]);
  assert.equal(teamsCategoryOf({ [KEY]: { category: 'Daily' } }, KEY), 'Daily');
  assert.equal(teamsCategoryOf({ [KEY]: { category: 'Quiz' } }, KEY), '');
});

test('Send now and the scheduled publish store the same target, its default kept beside the choice (review of #739)', () => {
  // A DOL moved to Test and a Unit Test moved to Daily: the student card
  // reads the Unit Test's Retest from its default (myTeamsGrades.mjs), so
  // the stored target must carry it whichever way it was published.
  const lesson = {
    id: 'quiz1', title: 'Quiz 1', schemaVersion: 5, assignedClassIds: [CLASS], assignedAt: '2026-12-01T14:00:00Z', dueAt: '2026-12-04T23:00:00Z',
    sections: [{ id: 'dol', role: 'dol', questions: [{ questionId: 'd1' }] }],
  };
  const unit = {
    id: 'ut', title: 'Unit 2 Test', schemaVersion: 5, assignedClassIds: [CLASS], assignedAt: '2026-12-01T14:00:00Z', dueAt: '2026-12-04T23:00:00Z',
    assessmentPolicy: { mode: 'testCycle', passingScore: 70 },
    sections: [{ id: 'review', role: 'review', questions: [{ questionId: 'r1' }] }],
  };
  const studentDocs = [{
    id: 'u-ada', classId: CLASS, sisStudentId: ADA,
    gradesByAssignment: { quiz1: { 0: { status: 'correct', totalAttempts: 1 } }, ut: { 0: { status: 'correct', totalAttempts: 1 } } },
    testCycleGrades: { ut: { originalTestGrade: 64 } },
  }];
  const now = Date.parse('2026-12-07T17:00:00Z');
  const UT = `${CLASS}__ut`;
  const categories = { [KEY]: { category: 'Test', at: AT, by: 'teacher@example.org' }, [UT]: { category: 'Daily', at: AT, by: 'teacher@example.org' } };
  const classRecord = { classId: CLASS, name: 'Algebra 1', teacherOfRecord: 'teacher@example.org' };
  // Send now: Grade Export's builder (GradeTransferCenter.jsx buildSyncTargets), then the server's store.
  const sendNow = buildTeamsSyncTargets({ classId: CLASS, classes: [classRecord], assignments: [lesson, unit], students: studentDocs, teacherEmail: 'teacher@example.org', now });
  // The schedule: the records the reader returns. A `categories` handed in with them changes nothing built.
  const scheduled = buildTeamsSyncTargetsFromRecords({ classId: CLASS, classRecord, assignmentDocs: [lesson, unit], studentDocs, now, categories });
  assert.deepEqual(scheduled, sendNow, 'both build the same targets, in their default categories');
  assert.deepEqual(sendNow.map((entry) => [entry.key, entry.category]), [[KEY, 'Daily'], [UT, 'Test'], [`${UT}__review`, 'Daily']]);
  const roster = teamsRosterIndex([{ id: 'u-ada', sisStudentId: ADA }]);
  const store = (targets) => normalizeTeamsTargets({ targets, classId: CLASS, roster, categories }).targets;
  const storedNow = store(sendNow);
  assert.deepEqual(store(scheduled), storedNow, 'the stored targets are the same');
  const byKey = new Map(storedNow.map((entry) => [entry.key, entry]));
  assert.deepEqual([byKey.get(KEY).category, byKey.get(KEY).categoryDefault], ['Test', 'Daily']);
  assert.deepEqual([byKey.get(UT).category, byKey.get(UT).categoryDefault], ['Daily', 'Test'], 'the Unit Test keeps its default');
  // On the student card, that stored Unit Test still offers its Retest.
  const card = planMyTeamsGrades({
    student: { studentId: 'u-ada', sisStudentId: ADA, createdAt: '2026-08-13T14:00:00Z' }, classId: CLASS, className: 'Algebra 1',
    classState: { sections: [{ sectionRef: SECTION }], matchesReviewedAt: AT, categories },
    copies: [{ sectionRef: SECTION, copy: { version: TEAMS_COPY_VERSION, sectionRef: SECTION, readAt: AT, markingPeriod: '3', averagesRead: true, columns: [], students: [{ sis: ADA, average: 64, grades: {} }] } }],
    targets: storedNow, now: Date.parse('2026-12-07T18:00:00Z'),
  }).finish({ ut: { retest: 70, recovery: {} }, quiz1: { retest: null, recovery: {} } }).classes[0];
  assert.equal(card.items.find((item) => item.name === 'Unit 2 Test').makeup?.kind, 'retest');
  // The scheduled publish no longer reads the class's choice to build: the store applies it.
  const reader = executableSource(fs.readFileSync(new URL('../../functions/lib/teamsSyncScheduledTargets.js', import.meta.url), 'utf8'));
  assert.doesNotMatch(reader, /categories/);
  assert.match(reader, /builder\.buildTeamsSyncTargetsFromRecords\(\{ \.\.\.records, now \}\)/);
});

/* ───────────── the server: the choice, its check and where it is applied ───────────── */

test('a choice is Daily, Test or the default, for this class\'s lessons only', () => {
  assert.deepEqual(normalizeTeamsCategoryRequest({ targetKey: KEY, category: 'Test' }, CLASS), { targetKey: KEY, category: 'Test' });
  assert.deepEqual(normalizeTeamsCategoryRequest({ targetKey: KEY, category: null }, CLASS), { targetKey: KEY, category: null });
  assert.deepEqual(normalizeTeamsCategoryRequest({ targetKey: KEY }, CLASS), { targetKey: KEY, category: null });
  assert.throws(() => normalizeTeamsCategoryRequest({ targetKey: KEY, category: 'Quiz' }, CLASS), /Daily or Test/);
  assert.throws(() => normalizeTeamsCategoryRequest({ targetKey: 'other__quiz1', category: 'Test' }, CLASS), TeamsSyncInputError);
  assert.throws(() => normalizeTeamsCategoryRequest({ targetKey: KEY, category: 'Test' }, ''), TeamsSyncInputError);
  const saved = applyTeamsCategoryRequest({}, { targetKey: KEY, category: 'Test' }, { by: 'teacher@example.org', at: AT });
  assert.deepEqual(saved, { [KEY]: { category: 'Test', at: AT, by: 'teacher@example.org' } });
  assert.deepEqual(teamsCategoryState(saved), { [KEY]: { category: 'Test', at: AT } }, 'Grade Export is not told who');
  assert.deepEqual(applyTeamsCategoryRequest(saved, { targetKey: KEY, category: null }), {}, 'the default keeps nothing');
});

test('what a browser sends never outranks the stored choice when targets are stored', () => {
  const roster = teamsRosterIndex(students);
  const sent = [{ key: KEY, name: 'Quiz 1 - DOL', category: 'Daily', dueDate: '2026-12-04', closed: true, rows: [] }];
  assert.equal(normalizeTeamsTargets({ targets: sent, classId: CLASS, roster }).targets[0].category, 'Daily');
  const stored = normalizeTeamsTargets({ targets: sent, classId: CLASS, roster, categories: { [KEY]: { category: 'Test' } } }).targets[0];
  assert.deepEqual([stored.category, stored.categoryDefault], ['Test', 'Daily']);
  // A browser cannot send its own default either.
  assert.equal(normalizeTeamsTargets({ targets: [{ ...sent[0], categoryDefault: 'Test' }], classId: CLASS, roster }).targets[0].categoryDefault, undefined);
  // The teacher clears the choice after that publish: the next step makes the assignment in Daily.
  const classState = { sections: normalizeTeamsSections([{ sectionRef: SECTION }]), matchesReviewedAt: AT, capabilities: OFF, categories: {} };
  const readback = { sectionRef: SECTION, markingPeriods: [PERIOD], columns: [], cells: {}, roster: [] };
  const step = teamsSyncStep({ classState, targets: [stored], ledger: {}, readbacks: { [SECTION]: readback }, runnerId: 'runner-aaaaaaaa', now: Date.parse(AT) });
  assert.equal(step.response.ops.find((op) => op.type === 'createColumn').spec.category, 'Daily');
  // Both ways of publishing store through writeTeamsSyncTargets, with the class's own choice.
  const write = executableSource(functionsDeclaration('writeTeamsSyncTargets'));
  assert.match(write, /module\.normalizeTeamsTargets\(\{[^}]*categories: classState\.categories \|\| null,\s*\}\)/s);
});

test('setTeamsSyncCategory is the class teacher\'s, checks the lesson and keeps an audit of who and when, like the route', () => {
  const body = executableSource(functionsDeclaration('setTeamsSyncCategory'));
  assert.match(body, /await requireTeacher\(request\)/);
  assert.match(body, /gradeTransferClassAuthority\(db, request, request\.data\?\.classId\)/);
  assert.match(body, /normalizeTeamsCategoryRequest\(request\.data \|\| \{\}, authority\.classId\)/);
  assert.match(body, /applyTeamsCategoryRequest\(existing\.categories, asked, \{\s*by: authority\.email, at: new Date\(\)\.toISOString\(\),/);
  assert.match(body, /transaction\.update\(ref, \{ categories: teamsSyncPlain\(next\) \}\)/);
  assert.match(body, /Link this class to its TEAMS section first/);
  assert.match(body, /logger\.info\("TEAMS sync category"/);
  // Grade Export's two readers return the class's choices.
  const source = executableSource(functionsDeclaration('getTeamsSyncMirror')) + executableSource(functionsDeclaration('getTeamsSyncState'));
  assert.equal(source.split('categories: module.teamsCategoryState(classState.categories)').length - 1, 2);
});

test('category writes are off unless the class\'s stored capabilities turn them on', () => {
  assert.equal(DESOTO_TEAMS_CAPABILITIES.categoryWrites, false);
  assert.equal(teamsCategoryWritesOn(null), false);
  assert.equal(teamsCategoryWritesOn({ provisional: 'assignment-weight-zero' }), false);
  assert.equal(teamsCategoryWritesOn({ categoryWrites: 'yes' }), false);
  assert.equal(teamsCategoryWritesOn({ categoryWrites: true }), true);
  assert.equal(normalizeTeamsCapabilities(null).categoryWrites, false);
  assert.equal(normalizeTeamsCapabilities({ categoryWrites: true }).categoryWrites, true);
  // Extra credit keeps its own default.
  assert.equal(normalizeTeamsCapabilities({ categoryWrites: true }).extraCreditWrites, true);
});

/* ───────────── the engine ───────────── */

test('a new TEAMS assignment is made in the chosen category', () => {
  const plan = planTeamsTarget({ target: target({ category: 'Test' }), gradebook: gradebook([]), capabilities: OFF });
  const create = plan.ops.find((op) => op.type === 'createColumn');
  assert.equal(create.spec.category, 'Test');
  const daily = planTeamsTarget({ target: target({ category: 'Daily' }), gradebook: gradebook([]), capabilities: OFF });
  assert.equal(daily.ops.find((op) => op.type === 'createColumn').spec.category, 'Daily');
});

test('the teacher\'s own TEAMS assignment is never moved: a plain note, and grades go on as before', () => {
  const own = planTeamsTarget({ target: target(), ledgerEntry: { columnId: 'C1', created: false }, gradebook: gradebook(), capabilities: ON });
  assert.ok(!own.ops.some((op) => op.type === 'setCategory'));
  const [note] = own.exceptions;
  assert.equal(note.code, TEAMS_EXCEPTION.CATEGORY_MISMATCH);
  assert.equal(note.info, true);
  assert.equal(note.message, 'In TEAMS this is in Daily. It is your own TEAMS assignment, so MathMaster leaves it there.');
  assert.ok(TEAMS_INFO_EXCEPTIONS.includes(TEAMS_EXCEPTION.CATEGORY_MISMATCH));
  assert.ok(own.ops.some((op) => op.type === 'importScores'), 'its grades are still sent');
  // A matched one (Match lessons), the same.
  const matched = planTeamsTarget({ target: target(), gradebook: gradebook(), capabilities: ON, match: { columnId: 'C1' } });
  assert.ok(!matched.ops.some((op) => op.type === 'setCategory'));
  assert.equal(matched.exceptions[0].code, TEAMS_EXCEPTION.CATEGORY_MISMATCH);
});

test('writes off: an assignment the sync made is reported in plain words, and nothing else changes', () => {
  const entry = { columnId: 'C1', created: true, columnName: 'Quiz 1 - DOL', weightState: 'counted' };
  const off = planTeamsTarget({ target: target(), ledgerEntry: entry, gradebook: gradebook(), capabilities: OFF });
  const same = planTeamsTarget({ target: target({ category: 'Daily' }), ledgerEntry: entry, gradebook: gradebook(), capabilities: OFF });
  assert.ok(!off.ops.some((op) => op.type === 'setCategory'));
  assert.deepEqual(off.ops, same.ops, 'the same operations as with no category to change');
  assert.equal(off.exceptions.length, 1);
  assert.equal(off.exceptions[0].code, TEAMS_EXCEPTION.CATEGORY_CHANGE_BY_HAND);
  assert.match(off.exceptions[0].message, /In TEAMS this is in Daily, but you chose Test\. Change its Category to Test in TEAMS on the Assignments page, then set #Count back to 1\./);
  // The default capabilities are off.
  const byDefault = planTeamsTarget({ target: target(), ledgerEntry: entry, gradebook: gradebook(), capabilities: normalizeTeamsCapabilities(null) });
  assert.equal(byDefault.exceptions[0].code, TEAMS_EXCEPTION.CATEGORY_CHANGE_BY_HAND);
});

test('writes on: the category, then #Count set again, confirmed by a read-back before anything else is written', () => {
  // A closed, counted assignment the sync made, in Daily, now chosen Test. #Count 2.
  const at = '2026-12-07T13:00:00.000Z';
  let ledger = { [KEY]: { columnId: 'C1', created: true, columnName: 'Quiz 1 - DOL', weightState: 'counted', cells: { [ADA]: { value: 90, verifiedAt: at }, [BEN]: { value: 60, verifiedAt: at } } } };
  const unit = target({ countedWeight: 2 });
  const cells = { C1: { [ADA]: 90, [BEN]: 60 } };
  const plan1 = planTeamsTarget({ target: unit, ledgerEntry: ledger[KEY], gradebook: gradebook([column({ weight: 2 })], cells), capabilities: ON });
  assert.deepEqual(plan1.ops.map((op) => op.type), ['setCategory'], 'one operation, and no grade until it shows');
  assert.deepEqual({ category: plan1.ops[0].category, weight: plan1.ops[0].weight, columnId: plan1.ops[0].columnId }, { category: 'Test', weight: 2, columnId: 'C1' });
  assert.ok(plan1.cells.every((item) => item.status === 'held'));
  recordTeamsIntent(ledger, plan1.ops[0], at);
  assert.deepEqual(ledger[KEY].pendingCategory, { value: 'Test', weight: 2, attempts: 1, attemptedAt: at });

  // TEAMS took the Category but reset #Count to 1: not done. The #Count it
  // shows is no count, so the weight state is not learned from it.
  const reset = gradebook([column({ category: 'Test', weight: 1 })], cells);
  ledger = reconcileTeamsLedger({ units: [{ ...unit, key: KEY }], plans: [{ ...plan1, key: KEY }], ledger, gradebooks: new Map([[SECTION, reset]]), at });
  assert.ok(ledger[KEY].pendingCategory, 'kept until both show');
  assert.equal(ledger[KEY].weightState, 'counted');
  const plan2 = planTeamsTarget({ target: unit, ledgerEntry: ledger[KEY], gradebook: reset, capabilities: ON });
  assert.deepEqual(plan2.ops.map((op) => [op.type, op.category, op.weight]), [['setCategory', 'Test', 2]], '#Count is set again, last');

  // Both show: the change is done, and the grades go on (Ben's 70 over the 60 MathMaster sent).
  const done = gradebook([column({ category: 'Test', weight: 2 })], cells);
  ledger = reconcileTeamsLedger({ units: [{ ...unit, key: KEY }], plans: [{ ...plan2, key: KEY }], ledger, gradebooks: new Map([[SECTION, done]]), at });
  assert.equal(ledger[KEY].pendingCategory, undefined);
  const plan3 = planTeamsTarget({ target: unit, ledgerEntry: ledger[KEY], gradebook: done, capabilities: ON });
  assert.ok(!plan3.ops.some((op) => op.type === 'setCategory'));
  assert.deepEqual(plan3.ops.map((op) => op.type), ['importScores']);
  assert.equal(plan3.exceptions.length, 0);
});

test('writes on: an open assignment keeps #Count 0 through the change, and a change that never shows is reported', () => {
  const entry = { columnId: 'C1', created: true, columnName: 'Quiz 1 - DOL', weightState: 'provisional' };
  const open = target({ closed: false });
  const plan = planTeamsTarget({ target: open, ledgerEntry: entry, gradebook: gradebook([column({ weight: 0 })]), capabilities: ON });
  assert.deepEqual(plan.ops.map((op) => [op.type, op.weight]), [['setCategory', 0]]);
  // TEAMS took the Category and reset #Count to 1: that 1 is no count, so
  // the open assignment is not taken for one that counts.
  const ledger = { [KEY]: { ...entry, cells: {} } };
  recordTeamsIntent(ledger, plan.ops[0], AT);
  const reset = gradebook([column({ category: 'Test', weight: 1 })]);
  const after = reconcileTeamsLedger({ units: [{ ...open, key: KEY }], plans: [{ ...plan, key: KEY }], ledger, gradebooks: new Map([[SECTION, reset]]), at: AT });
  assert.equal(after[KEY].weightState, 'provisional');
  assert.equal(after[KEY].countedAt, undefined);
  assert.deepEqual(planTeamsTarget({ target: open, ledgerEntry: after[KEY], gradebook: reset, capabilities: ON }).ops.map((op) => [op.type, op.weight]), [['setCategory', 0]]);
  // A #Count 0 make-up is set back to 0 whatever TEAMS showed.
  const makeup = planTeamsTarget({ target: { ...open, route: 'zero', countedWeight: 0 }, ledgerEntry: entry, gradebook: gradebook([column({ weight: 1 })]), capabilities: ON });
  assert.equal(makeup.ops.find((op) => op.type === 'setCategory').weight, 0);
  const stuck = { ...entry, pendingCategory: { value: 'Test', weight: 0, attempts: 3 } };
  const given = planTeamsTarget({ target: open, ledgerEntry: stuck, gradebook: gradebook([column({ weight: 0 })]), capabilities: ON });
  assert.deepEqual(given.ops, []);
  assert.equal(given.exceptions[0].code, TEAMS_EXCEPTION.CATEGORY_NOT_PERSISTING);
});

test('an adapter applies the change as one call, Category then #Count', async () => {
  const calls = [];
  const book = gradebook([column({ category: 'Daily', weight: 1 })], { C1: { [ADA]: 90, [BEN]: 70 } });
  const adapter = {
    readGradebook: async () => structuredClone(book),
    setColumnCategory: async (columnId, category, weight) => {
      calls.push([columnId, category, weight]);
      const found = book.columns.find((entry) => entry.id === columnId);
      found.category = category;
      found.weight = weight;
    },
    importScores: async () => ({}),
  };
  const ledger = { [`${KEY}@${SECTION}`]: { columnId: 'C1', created: true, columnName: 'Quiz 1 - DOL', weightState: 'counted', cells: { [ADA]: { value: 90 }, [BEN]: { value: 70 } } } };
  const { target: _unit, ...plainTarget } = { target: null, ...target() };
  const result = await runTeamsSync({ targets: [{ ...plainTarget, teamsSectionRefs: [SECTION] }], ledger, adapter, capabilities: ON });
  assert.deepEqual(calls, [['C1', 'Test', 1]]);
  assert.equal(result.complete, true);
  assert.equal(result.ledger[`${KEY}@${SECTION}`].pendingCategory, undefined);
});

test('a sync step applies the stored choice, says it in the plan, and counts a note apart from the decisions', () => {
  const classState = {
    sections: normalizeTeamsSections([{ sectionRef: SECTION }]), matchesReviewedAt: AT, capabilities: OFF,
    categories: { [KEY]: { category: 'Test', at: AT, by: 'teacher@example.org' } },
  };
  const { targets } = normalizeTeamsTargets({ classId: CLASS, roster: teamsRosterIndex(students), targets: [{ ...target({ category: 'Daily' }), teamsSectionRef: undefined }] });
  const readback = { sectionRef: SECTION, markingPeriods: [PERIOD], columns: [], cells: {}, roster: students.map(({ sisStudentId }) => ({ sisStudentId, enteredOn: '2026-08-13' })) };
  const step = teamsSyncStep({ classState, targets, ledger: {}, readbacks: { [SECTION]: readback }, runnerId: 'runner-aaaaaaaa', now: Date.parse(AT) });
  const create = step.response.ops.find((op) => op.type === 'createColumn');
  assert.equal(create.spec.category, 'Test');
  assert.equal(create.spec.teamsFields.Category, 'Test');
  // The teacher's own assignment in Daily: a note, no decision.
  const own = { ...readback, columns: [{ id: 'T9', name: 'Quiz 1 - DOL', category: 'Daily', markingPeriod: 'MP3', dueDate: '2026-12-04', weight: 1, max: 100 }] };
  const matched = { ...classState, matches: { [`${KEY}@${SECTION}`]: { columnId: 'T9' } } };
  const second = teamsSyncStep({ classState: matched, targets, ledger: {}, readbacks: { [SECTION]: own }, runnerId: 'runner-aaaaaaaa', now: Date.parse(AT) });
  assert.equal(second.classState.lastStep.exceptionCount, 0);
  assert.equal(second.classState.lastStep.noteCount, 1);
  assert.deepEqual(second.classState.lastStep.exceptions.map((item) => [item.code, item.info, item.teamsCategory, item.intended]), [[TEAMS_EXCEPTION.CATEGORY_MISMATCH, true, 'Daily', 'Test']]);
  assert.doesNotMatch(describeTeamsSyncState({ sections: [{ sectionRef: SECTION }], targetCount: 1, lastStep: second.classState.lastStep }).headline, /decision/);
});

test('the setCategory operation goes to the extension with TEAMS\'s field names', () => {
  const classState = {
    sections: normalizeTeamsSections([{ sectionRef: SECTION }]), matchesReviewedAt: AT, capabilities: ON,
  };
  const { targets } = normalizeTeamsTargets({ classId: CLASS, roster: teamsRosterIndex(students), targets: [target()] });
  const ledger = { [`${KEY}@${SECTION}`]: { columnId: 'C1', created: true, columnName: 'Quiz 1 - DOL', weightState: 'counted', cells: {} } };
  const step = teamsSyncStep({ classState, targets, ledger, readbacks: { [SECTION]: gradebook([column({ weight: 1 })]) }, runnerId: 'runner-aaaaaaaa', now: Date.parse(AT) });
  const [op] = step.response.ops;
  assert.deepEqual({ type: op.type, columnId: op.columnId, category: op.category, weight: op.weight, teamsFields: op.teamsFields }, {
    type: 'setCategory', columnId: 'C1', category: 'Test', weight: 1, teamsFields: { Category: 'Test', '#Count': 1 },
  });
  assert.equal(step.response.ops.length, 1);
});

/* ───────────── Grade Export's words ───────────── */

test('Grade Export groups a category to change as a decision, and the teacher\'s own as a note', () => {
  const groups = groupTeamsExceptions([
    { code: TEAMS_EXCEPTION.CATEGORY_CHANGE_BY_HAND, lesson: 'Quiz 1 - DOL', sectionRef: SECTION, message: 'In TEAMS this is in Daily, but you chose Test.' },
    { code: TEAMS_EXCEPTION.CATEGORY_MISMATCH, lesson: 'Unit 2 Test', sectionRef: SECTION, info: true, message: 'In TEAMS this is in Test. It is your own TEAMS assignment, so MathMaster leaves it there.' },
  ]);
  assert.deepEqual(groups.map((group) => [group.title, group.info === true, group.items[0].values]), [
    ['Categories to change in TEAMS', false, 'In TEAMS this is in Daily, but you chose Test.'],
    ['For your information (nothing to do)', true, 'In TEAMS this is in Test. It is your own TEAMS assignment, so MathMaster leaves it there.'],
  ]);
});

test('the routing screen shows Daily or Test per lesson, and saves the default as no choice', () => {
  const targets = [
    { key: KEY, name: 'Quiz 1 - DOL', category: 'Daily', dueDate: '2026-12-04', rows: [] },
    { key: `${CLASS}__ut`, name: 'Unit 3 Test', category: 'Test', dueDate: '2026-12-10', rows: [] },
  ];
  const routing = buildTeamsRouting({ targets, sections: [{ sectionRef: SECTION }], categories: { [KEY]: { category: 'Test' } }, pendingCategories: { [`${CLASS}__ut`]: 'Daily' } });
  const lines = routing.lines.filter((line) => line.kind === 'lesson');
  assert.deepEqual(lines.map((line) => [line.key, line.category, line.defaultCategory]), [[KEY, 'Test', 'Daily'], [`${CLASS}__ut`, 'Daily', 'Test']]);
  assert.equal(routingCategoryToSave(lines[0], 'Test'), 'Test');
  assert.equal(routingCategoryToSave(lines[0], 'Daily'), null);
  assert.deepEqual(TEAMS_CATEGORY_CHOICES.map((choice) => choice.value), ['Daily', 'Test']);
  const screen = executableSource(fs.readFileSync(new URL('../../src/components/teacher/TeamsRoutingScreen.jsx', import.meta.url), 'utf8'));
  assert.match(screen, /api\.setTeamsSyncCategory\(\{ classId, targetKey, category: routingCategoryToSave\(line, category\) \}\)/);
  assert.match(screen, /data-routing-category=\{line\.key\}/);
});

test('a plan with nothing to change about the category is the plan it was', () => {
  // A same-category column, created or not: no op, no exception.
  for (const created of [true, false]) {
    const plan = planTeamsTarget({ target: target({ category: 'Daily' }), ledgerEntry: { columnId: 'C1', created }, gradebook: gradebook(), capabilities: ON });
    assert.ok(!plan.exceptions.length && !plan.ops.some((op) => op.type === 'setCategory'), String(created));
  }
  assert.ok(planTeamsSync);
});
