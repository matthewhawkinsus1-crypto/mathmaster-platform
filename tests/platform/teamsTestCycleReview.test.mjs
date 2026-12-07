// A UNIT TEST'S REVIEW AS ITS OWN DAILY TEAMS ASSIGNMENT (owner 2026-12-07).
//
// Every Test Cycle with a required Review gets a second TEAMS target beside
// its Test: `${classId}__${assignmentId}__review`, "<title> - Review", Daily,
// counted. Its grade is the review gate's own percent of the Review
// questions (functions/shared/testCycleReviewScore.mjs). The Test's target is
// exactly what it was: key, name, grade, category, Grade Transfer's unit and
// its snapshot matching.
// Synthetic data only.
import assert from 'node:assert/strict';
import test from 'node:test';

import { buildTeamsSyncTargets, teamsTargetFromTransferUnit } from '../../src/platform/gradeTransfer/teamsSync.js';
import { projectGradeTransferUnits } from '../../src/platform/gradeTransfer/gradeTransferProjection.js';
import { TRANSFER_STATE } from '../../src/platform/gradeTransfer/gradeTransferModel.js';
import { canonicalTestCycleReviewGrade, testCycleReviewWaivedFor } from '../../src/platform/grading/testCycleReviewGrade.js';
import { testCycleReviewPercent, testCycleReviewIndices } from '../../functions/shared/testCycleReviewScore.mjs';
import { reviewProgressFromTracker } from '../../src/platform/student/testCycleDiscovery.js';
import { lessonOfTargetKey, planMyTeamsGrades } from '../../functions/shared/myTeamsGrades.mjs';
import { TEAMS_COPY_VERSION } from '../../functions/shared/teamsGradebookCopy.mjs';
import {
  applyTeamsCategories, applyTeamsReviewWaivers, applyTeamsRoutes, normalizeTeamsTargets, teamsReviewAssignmentOf,
  teamsReviewWaivedRecordIds, teamsReviewWaiverRecordIds, teamsRosterIndex,
} from '../../functions/shared/teamsSyncServer.mjs';
import teamsReviewWaiverReader from '../../functions/lib/teamsSyncReviewWaivers.js';
import { functionsDeclaration } from './helpers/functionsBackendSource.mjs';
import { executableSource } from './helpers/sourceContract.mjs';
import testCycleLib from '../../functions/lib/testCycle.js';
import { buildSupportProjection } from '../../functions/shared/supportProfileModel.mjs';

const CLASS = 'alg1p1';
const TEACHER = 'teacher@example.org';
const classRecord = { classId: CLASS, name: 'Algebra 1', period: '1', teacherOfRecord: TEACHER };
const OPEN = Date.parse('2026-12-05T17:00:00Z');
const CLOSED = Date.parse('2026-12-12T17:00:00Z');
const TEST_KEY = `${CLASS}__ut3`;
const REVIEW_KEY = `${CLASS}__ut3__review`;

// Three Review questions (the middle one counts double) and a 80% bar.
const unitTest = (more = {}) => ({
  id: 'ut3', title: 'Unit 3 Test', schemaVersion: 5, assignedClassIds: [CLASS],
  assignedAt: '2026-12-01T14:00:00Z', dueAt: '2026-12-10T23:00:00Z',
  assessmentPolicy: { mode: 'testCycle', passingScore: 70, review: { minimumMastery: 80 } },
  sections: [{ id: 'review', role: 'review', questions: [{ questionId: 'r1' }, { questionId: 'r2', questionWeight: 2 }, { questionId: 'r3' }] }],
  ...more,
});
const raw = (credit) => ({ status: credit === 100 ? 'correct' : 'attempted', totalAttempts: 1, bestPartialCredit: credit, bestRawPartialCredit: credit });
const student = (id, sis, more = {}) => ({ id, classId: CLASS, sisStudentId: sis, displayName: id, ...more });
// Ada: 100, 50, 100 → (100 + 100 + 100) / 4 = 75. Test recorded 82.
const ada = (more = {}) => student('u-ada', '1500101', {
  gradesByAssignment: { ut3: { 0: raw(100), 1: raw(50), 2: raw(100) } },
  testCycleGrades: { ut3: { originalTestGrade: 82, reviewComplete: false, testState: 'none' } },
  ...more,
});
const build = ({ assignments = [unitTest()], students = [ada()], now = CLOSED, snapshots = [], ...more } = {}) => buildTeamsSyncTargets({
  classId: CLASS, classes: [classRecord], assignments, students, teacherEmail: TEACHER, snapshots, now, ...more,
});
const byKey = (targets) => new Map(targets.map((entry) => [entry.key, entry]));

/* ───────────── the Test target is what it was ───────────── */

// The builder as it was before the Review (teamsSync.js at cb9a534c): the
// whole-assignment unit of Grade Transfer's projection, as one target.
const testTargetBefore = ({ assignments, students, now, snapshots = [] }) => {
  const options = { classes: [classRecord], assignments, students, teacherEmail: TEACHER, snapshots, practicePasses: new Set() };
  const [unit] = projectGradeTransferUnits({ ...options, now }).units.filter((entry) => entry.assignmentId === 'ut3');
  const provisional = projectGradeTransferUnits({ ...options, now: Date.UTC(9999, 0, 1) }).units.find((entry) => entry.key === unit.key);
  const { teamsSectionRefs: _sections, ...target } = teamsTargetFromTransferUnit({
    unit, assignment: assignments[0], students, now,
    provisionalRows: provisional.allRows, provisionalVerdictStudentIds: provisional.verdictStudentIds, provisionalUnit: provisional,
  });
  return target;
};

test('the Test target is byte for byte what it was, open and closed, and the Review sits beside it', () => {
  for (const now of [OPEN, CLOSED]) {
    const built = build({ now });
    assert.deepEqual(built.map((entry) => entry.key), [TEST_KEY, REVIEW_KEY], 'the Review right after its Test');
    const before = testTargetBefore({ assignments: [unitTest()], students: [ada()], now });
    assert.equal(JSON.stringify(built[0]), JSON.stringify(before));
  }
  // Pinned for the fixture: key, name, category, grade.
  assert.deepEqual(build()[0], {
    key: TEST_KEY, classId: CLASS, name: 'Unit 3 Test', category: 'Test', assignedDate: '2026-12-01', dueDate: '2026-12-10', closed: true, countedWeight: 1,
    rows: [{ studentId: 'u-ada', sisStudentId: '1500101', grade: 82 }], withheld: [], excused: [], unresolved: [],
  });
});

test('Grade Transfer\'s unit for the Test is unchanged: one whole-assignment unit, snapshots matched with an empty section', () => {
  const snapshots = [{ classId: CLASS, assignmentId: 'ut3', sectionKey: '', createdAt: '2026-12-11T00:00:00Z', rows: [] }];
  const { units } = projectGradeTransferUnits({ classes: [classRecord], assignments: [unitTest()], students: [ada()], teacherEmail: TEACHER, snapshots, now: CLOSED });
  assert.equal(units.length, 1, 'no Review unit in Grade Transfer\'s file');
  assert.deepEqual([units[0].key, units[0].sectionKey, units[0].sectionUnits], [TEST_KEY, '', undefined]);
  assert.equal(units[0].state, TRANSFER_STATE.EXPORTED, 'the empty-section snapshot is the Test\'s');
  // A Review snapshot is never taken for the Test's.
  const reviewOnly = [{ ...snapshots[0], sectionKey: 'review' }];
  const [unit] = projectGradeTransferUnits({ classes: [classRecord], assignments: [unitTest()], students: [ada()], teacherEmail: TEACHER, snapshots: reviewOnly, now: CLOSED }).units;
  assert.equal(unit.state, TRANSFER_STATE.READY_TO_EXPORT);
});

/* ───────────── the Review target ───────────── */

test('the Review: its own key and name, Daily, counted, closing with the assignment', () => {
  const review = byKey(build()).get(REVIEW_KEY);
  assert.deepEqual(review, {
    key: REVIEW_KEY, classId: CLASS, name: 'Unit 3 Test - Review', category: 'Daily', assignedDate: '2026-12-01', dueDate: '2026-12-10', closed: true, countedWeight: 1,
    rows: [{ studentId: 'u-ada', sisStudentId: '1500101', grade: 75 }], withheld: [], excused: [], unresolved: [],
  });
  // Counted by default; the teacher can route it like any lesson.
  assert.equal(applyTeamsRoutes([review], null)[0], review);
  assert.equal(applyTeamsRoutes([review], { [REVIEW_KEY]: { post: 'none' } }).length, 0);
  assert.equal(applyTeamsRoutes([review], { [REVIEW_KEY]: { post: 'zero' } })[0].countedWeight, 0);
  // Its category follows the teacher's choice too, applied where targets are stored.
  const stored = byKey(applyTeamsCategories(build(), { [REVIEW_KEY]: { category: 'Test' } }));
  assert.deepEqual([stored.get(REVIEW_KEY).category, stored.get(REVIEW_KEY).categoryDefault], ['Test', 'Daily']);
  assert.equal(stored.get(TEST_KEY).category, 'Test');
});

test('no Review target for a lesson, a Test Cycle with no Review questions, or a Review that is not required', () => {
  const lesson = { id: 'l1', title: 'Lesson', schemaVersion: 5, assignedClassIds: [CLASS], dueAt: '2026-12-10T23:00:00Z', sections: [{ id: 'cw', role: 'classwork', questions: [{ questionId: 'c1' }] }] };
  assert.ok(!build({ assignments: [lesson] }).some((entry) => entry.key.endsWith('__review')));
  const noReview = unitTest({ sections: [{ id: 'test', role: 'test', questions: [{ questionId: 't1' }] }] });
  assert.deepEqual(build({ assignments: [noReview] }).map((entry) => entry.key), [TEST_KEY]);
  const optional = unitTest({ assessmentPolicy: { mode: 'testCycle', review: { required: false } } });
  assert.deepEqual(build({ assignments: [optional] }).map((entry) => entry.key), [TEST_KEY]);
  // The marking-period rule applies to it as to its Test.
  assert.deepEqual(build({ includeAssignment: () => false }), []);
});

/* ───────────── the Review's grade ───────────── */

test('the grade is the review gate\'s own percent, the server\'s and the student card\'s alike', () => {
  const assignment = unitTest();
  const trackers = [{}, { 0: raw(100), 1: raw(50), 2: raw(100) }, { 0: raw(40), 1: raw(85) }, { 0: { status: 'correct', totalAttempts: 1 } }];
  for (const tracker of trackers) {
    const gate = testCycleLib.reviewProgress(assignment, tracker);
    const card = reviewProgressFromTracker({ questions: [{ activityRole: 'review' }, { activityRole: 'review', questionWeight: 2 }, { activityRole: 'review' }], tracker, minimumMastery: 80 });
    const percent = testCycleReviewPercent({ questions: [{ activityRole: 'review' }, { activityRole: 'review', questionWeight: 2 }, { activityRole: 'review' }], tracker, masteryGated: true });
    assert.equal(percent, gate.mastery, JSON.stringify(tracker));
    assert.equal(percent, card.mastery, JSON.stringify(tracker));
    const graded = canonicalTestCycleReviewGrade({ student: { gradesByAssignment: { ut3: tracker } }, assignment });
    assert.equal(graded, gate.mastery);
  }
  // A correct answer with no exact credit on file counts 0, as the gate counts it.
  assert.equal(canonicalTestCycleReviewGrade({ student: { gradesByAssignment: { ut3: { 0: { status: 'correct', totalAttempts: 1 } } } }, assignment }), 0);
  // With no mastery bar, the gradebook's credit (the teacher's Review summary).
  const plain = unitTest({ assessmentPolicy: { mode: 'testCycle' } });
  const tracker = { 0: { status: 'correct', totalAttempts: 1 }, 1: { status: 'attempted', totalAttempts: 1, bestPartialCredit: 50 } };
  assert.equal(canonicalTestCycleReviewGrade({ student: { gradesByAssignment: { ut3: tracker } }, assignment: plain }), 50);
  assert.equal(testCycleLib.reviewSummary(plain, tracker).percent, 50);
  assert.deepEqual(testCycleReviewIndices([{ activityRole: 'review' }, { activityRole: 'classwork' }, { activityRole: 'review', teacherExcluded: true }]), [0]);
});

test('open: the current score goes as a provisional grade; closed: the final grade', () => {
  const open = byKey(build({ now: OPEN })).get(REVIEW_KEY);
  assert.equal(open.closed, false);
  assert.deepEqual(open.rows, [{ studentId: 'u-ada', sisStudentId: '1500101', grade: 75 }]);
  // The sync posts an open lesson's rows at #Count 0 (teamsSyncEngine.mjs); here it is the same shape as a lesson's.
  const closed = byKey(build({ now: CLOSED })).get(REVIEW_KEY);
  assert.equal(closed.closed, true);
  assert.deepEqual(closed.rows, open.rows);
});

test('waived: excused, from the teacher\'s own flag only', () => {
  const waived = ada({ testCycleGrades: { ut3: { originalTestGrade: 82, reviewWaived: true, testState: 'none' } } });
  const review = byKey(build({ students: [waived] })).get(REVIEW_KEY);
  assert.deepEqual(review.rows, []);
  assert.deepEqual(review.excused.map((row) => [row.studentId, row.reason]), [['u-ada', 'Review waived']]);
  // A Test under way with the Review not marked complete is no proof of a
  // waiver (a force-submitted session, an older one): graded (review of #739).
  const past = ada({ testCycleGrades: { ut3: { originalTestGrade: 82, reviewComplete: false, testState: 'released' } } });
  assert.equal(testCycleReviewWaivedFor({ student: past, assignment: unitTest() }), false);
  assert.deepEqual(byKey(build({ students: [past] })).get(REVIEW_KEY).rows.map((row) => row.grade), [75]);
  assert.deepEqual(byKey(build({ students: [past] })).get(REVIEW_KEY).excused, []);
});

test('never started and closed: missing (0) like any closed lesson part; no work saved at all: as a lesson with none', () => {
  // Work saved on the assignment, none on the Review: a 0.
  const none = ada({ gradesByAssignment: { ut3: { 5: { status: 'attempted', totalAttempts: 1 } } } });
  assert.deepEqual(byKey(build({ students: [none] })).get(REVIEW_KEY).rows.map((row) => row.grade), [0]);
  // Nothing saved at all: the same as a lesson section with no record (no finalized grade).
  const blank = ada({ gradesByAssignment: {} });
  const review = byKey(build({ students: [blank] })).get(REVIEW_KEY);
  assert.deepEqual(review.rows, []);
  assert.deepEqual(review.unresolved.map((row) => row.reason), ['No finalized canonical grade']);
});

/* ───────────── a waiver given before the flag existed (review of #739) ───────────── */

// The store as writeTeamsSyncTargets runs it: normalize, then the records read by id, then the waivers.
const storeWithRecords = async (targets, records) => {
  const roster = teamsRosterIndex([{ id: 'u-ada', sisStudentId: '1500101' }, { id: 'u-ben', sisStudentId: '1500102' }]);
  const { targets: normalized } = normalizeTeamsTargets({ targets, classId: CLASS, roster });
  const reads = [];
  const db = {
    collection: (name) => ({ doc: (id) => ({ name, id }) }),
    getAll: async (...args) => {
      const options = args.pop();
      reads.push({ refs: args.map((ref) => `${ref.name}/${ref.id}`), fieldMask: options.fieldMask });
      return args.map((ref) => ({ id: ref.id, exists: Object.hasOwn(records, ref.id), data: () => records[ref.id] }));
    },
  };
  const found = await teamsReviewWaiverReader.readTeamsReviewWaivers(db, teamsReviewWaiverRecordIds({ classId: CLASS, targets: normalized }));
  return { stored: applyTeamsReviewWaivers({ classId: CLASS, targets: normalized, waived: teamsReviewWaivedRecordIds(found) }), reads, normalized };
};

test('a waiver on the Test Cycle record alone (no flag on the projection) is excused before the Review is stored', async () => {
  // Ada was waived before deploy: her record says so, her projection does not.
  const ben = student('u-ben', '1500102', { gradesByAssignment: { ut3: { 0: raw(100), 1: raw(100), 2: raw(100) } }, testCycleGrades: { ut3: { originalTestGrade: 90 } } });
  for (const now of [OPEN, CLOSED]) {
    const built = build({ students: [ada(), ben], now });
    assert.deepEqual(byKey(built).get(REVIEW_KEY).rows.map((row) => row.grade), [75, 100], 'the builder alone cannot see the waiver');
    const { stored, reads, normalized } = await storeWithRecords(built, {
      'ut3__u-ada': { teacherControls: { reviewWaived: true }, test: { state: 'released' } },
      'ut3__u-ben': { teacherControls: { reviewWaived: false } },
    });
    const review = byKey(stored).get(REVIEW_KEY);
    assert.deepEqual(review.rows, [{ studentId: 'u-ben', sisStudentId: '1500102', grade: 100 }]);
    assert.deepEqual(review.excused, [{ studentId: 'u-ada', sisStudentId: '1500101', reason: 'Review waived' }]);
    // Only the Review target's students are read, by id, and only the waiver field.
    assert.deepEqual(reads, [{ refs: ['testCycleRecords/ut3__u-ada', 'testCycleRecords/ut3__u-ben'], fieldMask: ['teacherControls.reviewWaived'] }]);
    // The Test target is never touched: the same object, byte for byte.
    assert.equal(byKey(stored).get(TEST_KEY), byKey(normalized).get(TEST_KEY));
  }
  // A verdict on the Review gives way to a waiver, as in the builder.
  const zeroed = ada({ teacherGradeOverridesByAssignment: { ut3: { __sectionIntegrity_review: { active: true } } } });
  const { stored } = await storeWithRecords(build({ students: [zeroed] }), { 'ut3__u-ada': { teacherControls: { reviewWaived: true } } });
  assert.deepEqual(byKey(stored).get(REVIEW_KEY).rows, []);
  assert.deepEqual(byKey(stored).get(REVIEW_KEY).excused.map((row) => row.reason), ['Review waived']);
  // No record, or a record without a waiver: nothing changes (the same object).
  const { stored: none, normalized } = await storeWithRecords(build(), {});
  assert.equal(byKey(none).get(REVIEW_KEY), byKey(normalized).get(REVIEW_KEY));
  // A waived student already excused by the flag stays excused once.
  const flagged = ada({ testCycleGrades: { ut3: { originalTestGrade: 82, reviewWaived: true } } });
  const { stored: both } = await storeWithRecords(build({ students: [flagged] }), { 'ut3__u-ada': { teacherControls: { reviewWaived: true } } });
  assert.deepEqual(byKey(both).get(REVIEW_KEY).excused, [{ studentId: 'u-ada', sisStudentId: '1500101', reason: 'Review waived' }]);
  // Only a Review key of this class names an assignment.
  assert.equal(teamsReviewAssignmentOf(CLASS, REVIEW_KEY), 'ut3');
  assert.equal(teamsReviewAssignmentOf(CLASS, TEST_KEY), '');
  assert.equal(teamsReviewAssignmentOf(CLASS, `${CLASS}__l1__dol`), '');
  assert.equal(teamsReviewAssignmentOf('other', REVIEW_KEY), '');
});

test('both ways of publishing store through the waiver read, before anything else sees the rows', () => {
  const write = executableSource(functionsDeclaration('writeTeamsSyncTargets'));
  const at = (pattern) => { const found = write.search(pattern); assert.ok(found >= 0, String(pattern)); return found; };
  const normalize = at(/const \{ targets: categorized, droppedRows \} = teamsSyncInput\(module, \(\) => module\.normalizeTeamsTargets\(/);
  const read = at(/await readTeamsReviewWaivers\(db, module\.teamsReviewWaiverRecordIds\(\{ classId, targets: categorized \}\)\)/);
  const apply = at(/const normalized = module\.applyTeamsReviewWaivers\(\{ classId, targets: categorized, waived: module\.teamsReviewWaivedRecordIds\(waiverRecords\) \}\)/);
  const passes = at(/module\.applyTeamsPracticePassGrades\(\{ classId, classState, targets: normalized,/);
  assert.ok(normalize < read && read < apply && apply < passes);
  assert.equal(write.split('categorized').length - 1, 3, 'nothing else reads the targets before the waivers');
});

/* ───────────── the teacher's own regrade of a Review question (review of #739) ───────────── */

test('a Review question the teacher regraded counts at the teacher\'s score, with and without a mastery bar; the gate is unchanged', () => {
  const stamped = (credit) => ({ ...raw(credit), lastAttemptAt: '2026-12-04T15:00:00.000Z' });
  const tracker = { 0: stamped(100), 1: stamped(0), 2: stamped(100) };
  const regrade = { active: true, score: 100, totalAttempts: 1, variantIndex: 0, lastAttemptAt: '2026-12-04T15:00:00.000Z', source: 'grantFullCredit' };
  const regraded = { gradesByAssignment: { ut3: tracker }, teacherGradeOverridesByAssignment: { ut3: { 1: regrade } } };
  // With the 80% bar: (100 + 2 x 100 + 100) / 4, not (100 + 0 + 100) / 4.
  assert.equal(canonicalTestCycleReviewGrade({ student: { gradesByAssignment: { ut3: tracker } }, assignment: unitTest() }), 50);
  assert.equal(canonicalTestCycleReviewGrade({ student: regraded, assignment: unitTest() }), 100);
  // A partial regrade counts as given.
  const half = { ...regraded, teacherGradeOverridesByAssignment: { ut3: { 1: { ...regrade, score: 60 } } } };
  assert.equal(canonicalTestCycleReviewGrade({ student: half, assignment: unitTest() }), 80);
  // Without a bar, the gradebook's credit, with the regrade.
  const plain = unitTest({ assessmentPolicy: { mode: 'testCycle' } });
  assert.equal(canonicalTestCycleReviewGrade({ student: { gradesByAssignment: { ut3: tracker } }, assignment: plain }), 50);
  assert.equal(canonicalTestCycleReviewGrade({ student: regraded, assignment: plain }), 100);
  // An override written for an older attempt is not the teacher's grade of this one.
  const stale = { ...regraded, teacherGradeOverridesByAssignment: { ut3: { 1: { ...regrade, totalAttempts: 0 } } } };
  assert.equal(canonicalTestCycleReviewGrade({ student: stale, assignment: unitTest() }), 50);
  // In the TEAMS target too.
  const target = byKey(build({ students: [ada({ gradesByAssignment: { ut3: tracker }, teacherGradeOverridesByAssignment: { ut3: { 1: regrade } } })] })).get(REVIEW_KEY);
  assert.deepEqual(target.rows.map((row) => row.grade), [100]);
  // The Review gate reads the student's own saved work, as before.
  assert.equal(testCycleLib.reviewProgress(unitTest(), tracker).mastery, 50);
});

test('a teacher-confirmed integrity zero on the Review is a verdict', () => {
  const zeroed = ada({ teacherGradeOverridesByAssignment: { ut3: { __sectionIntegrity_review: { active: true } } } });
  const review = byKey(build({ students: [zeroed] })).get(REVIEW_KEY);
  assert.deepEqual(review.rows, [{ studentId: 'u-ada', sisStudentId: '1500101', grade: 0, verdict: true }]);
  // The Test is not touched by a Review verdict.
  assert.deepEqual(byKey(build({ students: [zeroed] })).get(TEST_KEY).rows.map((row) => row.grade), [82]);
});

test('a whole-assignment integrity zero is a 0 on the Review too; a verdict on the Test alone leaves the Review grade as it was', () => {
  // The owner's rule: a confirmed integrity zero is written as 0. The whole
  // assignment's covers its Review column.
  const whole = ada({ teacherGradeOverridesByAssignment: { ut3: { __assignment: { active: true, source: 'teacher-assignment-zero', score: 0 } } } });
  assert.equal(canonicalTestCycleReviewGrade({ student: whole, assignment: unitTest() }), 0);
  assert.deepEqual(byKey(build({ students: [whole] })).get(REVIEW_KEY).rows, [{ studentId: 'u-ada', sisStudentId: '1500101', grade: 0, verdict: true }]);
  // A verdict on the Test section only (its restore state and its per-question
  // zero copies on Test questions): the Review is the student's own work.
  const withTest = { 0: raw(100), 1: raw(50), 2: raw(100), 3: { ...raw(90), lastAttemptAt: '2026-12-04T15:00:00.000Z' } };
  const testOnly = ada({
    gradesByAssignment: { ut3: withTest },
    teacherGradeOverridesByAssignment: { ut3: {
      __sectionIntegrity_test: { active: true, sectionRole: 'test' },
      3: { active: true, score: 0, persistent: true, source: 'teacher-section-zero' },
    } },
  });
  const sections = [
    { id: 'review', role: 'review', questions: [{ questionId: 'r1' }, { questionId: 'r2', questionWeight: 2 }, { questionId: 'r3' }] },
    { id: 'test', role: 'test', questions: [{ questionId: 't1' }] },
  ];
  const assignment = unitTest({ sections });
  assert.equal(canonicalTestCycleReviewGrade({ student: testOnly, assignment }), 75);
  assert.equal(canonicalTestCycleReviewGrade({ student: ada({ gradesByAssignment: { ut3: withTest } }), assignment }), 75);
  const review = byKey(build({ assignments: [assignment], students: [testOnly] })).get(REVIEW_KEY);
  assert.deepEqual(review.rows, [{ studentId: 'u-ada', sisStudentId: '1500101', grade: 75 }], 'no verdict, no 0');
});

test('reduced items: the Review follows the existing rule, which never reshapes a Test Cycle, so nothing is added as a zero', () => {
  const profile = buildSupportProjection({
    revisions: [{
      id: 'r1', revisionId: 'r1', revision: 1, status: 'active', effectiveStart: '2026-08-17', effectiveEnd: null, inclusionStatus: false,
      accommodations: [{ id: 'reduced-item-count-same-rigor', params: { itemReduction: { mode: 'percent', value: 25 } }, appliesTo: [] }], modifications: [],
    }],
    todayKey: '2026-12-01',
    updatedAt: '2026-12-01T12:00:00.000Z',
  });
  const supported = ada({ profile });
  assert.equal(canonicalTestCycleReviewGrade({ student: supported, assignment: unitTest() }), 75, 'every Review question counts, as the student was given every one');
  assert.deepEqual(byKey(build({ students: [supported] })).get(REVIEW_KEY).rows.map((row) => row.grade), [75]);
});

test('no Practice Pass and no Late Pass on a Unit Test\'s Review', () => {
  const passes = new Set([`u-ada__${CLASS}__ut3`]);
  const review = byKey(build({ practicePasses: passes })).get(REVIEW_KEY);
  assert.deepEqual(review.excused, []);
  assert.deepEqual(review.rows, [{ studentId: 'u-ada', sisStudentId: '1500101', grade: 75 }]);
});

test('the student card reads the Review as its own item of the Unit Test', () => {
  assert.deepEqual(lessonOfTargetKey(CLASS, REVIEW_KEY), { assignmentId: 'ut3', section: 'review' });
  assert.deepEqual(lessonOfTargetKey(CLASS, TEST_KEY), { assignmentId: 'ut3', section: null });
});

/* ───────────── the student's own TEAMS card ───────────── */

const cardFor = ({ categories = {}, columns = [] } = {}) => {
  const SECTION = '15001/05';
  const student = { studentId: 'u-ada', sisStudentId: '150001', createdAt: '2026-08-13T14:00:00Z' };
  const copy = {
    version: TEAMS_COPY_VERSION, sectionRef: SECTION, readAt: '2026-12-03T12:00:00.000Z', markingPeriod: '3', averagesRead: true,
    columns: [{ id: 'A', name: 'Quiz 1', category: 'Daily', markingPeriod: '3', assignedDate: '2026-11-10', dueDate: '2026-11-10', count: 1, max: 100, source: 'teams', lessonKey: '' }, ...columns],
    students: [{ sis: student.sisStudentId, average: 60, grades: { A: 60 } }],
  };
  const row = (grade) => [{ studentId: 'u-ada', sisStudentId: student.sisStudentId, grade }];
  const targets = [
    { key: TEST_KEY, classId: CLASS, name: 'Unit 3 Test', category: 'Test', assignedDate: '2026-11-12', dueDate: '2026-11-13', closed: true, countedWeight: 1, rows: row(80), withheld: [], excused: [], unresolved: [] },
    { key: REVIEW_KEY, classId: CLASS, name: 'Unit 3 Test - Review', category: 'Daily', assignedDate: '2026-11-12', dueDate: '2026-12-10', closed: false, countedWeight: 1, rows: row(60), withheld: [], excused: [], unresolved: [] },
  ];
  const plan = planMyTeamsGrades({
    student, classId: CLASS, className: 'Algebra 1', classState: { sections: [{ sectionRef: SECTION }], matchesReviewedAt: '2026-12-01T00:00:00Z', categories },
    copies: [{ sectionRef: SECTION, copy }], targets, now: Date.parse('2026-12-03T18:00:00Z'),
  });
  return plan.finish({ ut3: { retest: 70, recovery: {} } }).classes[0];
};

test('the student card: the Review is its own item, open with a next step and a what-if up to 100; the Test item is as it was', () => {
  const card = cardFor();
  const review = card.items.find((item) => item.name === 'Unit 3 Test - Review');
  const unit = card.items.find((item) => item.name === 'Unit 3 Test');
  assert.deepEqual([review.category, review.status, review.whatIf, review.open], ['Daily', 'notDueYet', { min: 0, max: 100 }, { assignmentId: 'ut3', section: null }]);
  assert.deepEqual([unit.category, unit.status], ['Test', 'turnedInNotInTeams']);
  assert.ok(card.moves.some((move) => move.label === 'Unit 3 Test - Review'), 'a next step for the open Review');
  // Not in TEAMS yet: the teacher's choice of category.
  const chosen = cardFor({ categories: { [REVIEW_KEY]: { category: 'Test' } } });
  assert.equal(chosen.items.find((item) => item.name === 'Unit 3 Test - Review').category, 'Test');
  // Already in TEAMS: TEAMS's own category, whatever the choice.
  const inTeams = cardFor({
    categories: { [REVIEW_KEY]: { category: 'Test' } },
    columns: [{ id: 'R', name: 'Unit 3 Test - Review', category: 'Daily', markingPeriod: '3', assignedDate: '2026-11-12', dueDate: '2026-12-10', count: 0, max: 100, source: 'created', lessonKey: REVIEW_KEY }],
  });
  assert.equal(inTeams.items.find((item) => item.name === 'Unit 3 Test - Review').category, 'Daily');
});

test('the student card: a Unit Test keeps its Retest whatever its category, and a quiz moved to Test offers none', () => {
  const retestOf = (card, name) => card.items.find((item) => item.name === name).makeup;
  const low = (key, name, category, more = {}) => ({ key, classId: CLASS, name, category, assignedDate: '2026-11-12', dueDate: '2026-11-13', closed: true, countedWeight: 1, rows: [{ studentId: 'u-ada', sisStudentId: '150001', grade: 40 }], withheld: [], excused: [], unresolved: [], ...more });
  const plan = (targets, categories) => planMyTeamsGrades({
    student: { studentId: 'u-ada', sisStudentId: '150001', createdAt: '2026-08-13T14:00:00Z' }, classId: CLASS, className: 'Algebra 1',
    classState: { sections: [{ sectionRef: '15001/05' }], matchesReviewedAt: '2026-12-01T00:00:00Z', categories },
    copies: [{ sectionRef: '15001/05', copy: { version: TEAMS_COPY_VERSION, sectionRef: '15001/05', readAt: '2026-12-03T12:00:00.000Z', markingPeriod: '3', averagesRead: true, columns: [], students: [{ sis: '150001', average: 40, grades: {} }] } }],
    targets, now: Date.parse('2026-12-03T18:00:00Z'),
  }).finish({ ut3: { retest: 70, recovery: {} }, q1: { retest: null, recovery: {} } }).classes[0];
  // Stored after a publish with the teacher's choices (applyTeamsCategories keeps each default).
  const unitDaily = low(TEST_KEY, 'Unit 3 Test', 'Daily', { categoryDefault: 'Test' });
  const quizTest = low(`${CLASS}__q1`, 'Quiz 1', 'Test', { categoryDefault: 'Daily' });
  const card = plan([unitDaily, quizTest], { [TEST_KEY]: { category: 'Daily' }, [`${CLASS}__q1`]: { category: 'Test' } });
  assert.equal(retestOf(card, 'Unit 3 Test')?.kind, 'retest');
  assert.equal(retestOf(card, 'Quiz 1'), null);
  // The choice cleared since: the Unit Test is Test again, with its Retest.
  const cleared = plan([unitDaily], {});
  assert.deepEqual([cleared.items.find((item) => item.name === 'Unit 3 Test').category, retestOf(cleared, 'Unit 3 Test')?.kind], ['Test', 'retest']);
});
