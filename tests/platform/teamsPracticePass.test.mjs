// THE PRACTICE PASS IN TEAMS (owner 2026-12-04, phase 3 of
// docs/plans/2026-12-04-student-teams-gradebook-next.md).
//
// A used pass still EXCUSES Practice in MathMaster and in Grade Transfer's
// files. In TEAMS it is a 100 on that Practice:
//
//   Practice sent as its own TEAMS assignment   a row of 100 in place of "excused"
//   a lesson sent as one grade                  Practice counts as 100 inside it
//
// decided on the server, when the class's targets are stored
// (functions/shared/teamsPracticePass.mjs), by the class's switch
// (default 'hundred'). Held here:
//
//   - nothing but the TEAMS target changes (the unit, its rows, its files);
//   - a confirmed integrity zero is never replaced; an open review holds the 100;
//   - a grade is never lowered; a browser cannot write the marks;
//   - 'excused' stores exactly what was stored before this change;
//   - a pass's 100 is no make-up score, and offers the student nothing more.
//
// Synthetic students throughout, on the synthetic TEAMS gradebook.
import assert from 'node:assert/strict';
import test from 'node:test';

import { buildTeamsSyncTargets, runTeamsSync, TEAMS_CELL_STATUS } from '../../src/platform/gradeTransfer/teamsSync.js';
import { projectGradeTransferUnits } from '../../src/platform/gradeTransfer/gradeTransferProjection.js';
import { buildTransferUnit, teamsCsv } from '../../src/platform/gradeTransfer/gradeTransferModel.js';
import { canonicalPresentedAssignmentGrade } from '../../src/platform/grading/canonicalGradeProjection.js';
import { practicePassTeamsAssignmentGrade } from '../../src/platform/grading/practicePassTeamsGrade.js';
import {
  buildTeamsMirrorView, describeMirrorCell, practicePassLimitSavedText, practicePassSavedText, practicePassSetting,
} from '../../src/platform/gradeTransfer/teamsGradebookMirror.js';
import * as server from '../../functions/shared/teamsSyncServer.mjs';
import {
  PRACTICE_PASS_DEFAULT_LIMIT, PRACTICE_PASS_TEAMS_EFFECTS, PRACTICE_PASS_WAITING_REASON, TeamsPracticePassError,
  applyTeamsPracticePassGrades, normalizeTeamsPracticePassRequest, practicePassLimit, practicePassTeamsEffect,
  teamsPracticePassActiveUses, teamsPracticePassGrade, teamsPracticePassRecordFull, teamsPracticePassState,
} from '../../functions/shared/teamsPracticePass.mjs';
import { PRACTICE_PASS_REWARD_CODE, isActivePracticePassRedemption } from '../../functions/shared/classPointRewards.mjs';
import { describePracticePassUse } from '../../src/platform/rewards/rewardWallet.js';
import { teamsMakeupOptionScore } from '../../functions/shared/teamsMakeupRules.mjs';
import { planMyTeamsGrades, MY_TEAMS_STATUS } from '../../functions/shared/myTeamsGrades.mjs';
import { TEAMS_COPY_VERSION } from '../../functions/shared/teamsGradebookCopy.mjs';
import { createTeamsTestGradebook } from './helpers/teamsTestGradebook.mjs';
import { functionsDeclaration, functionsBackendSource, topLevelDeclaration, withoutDistrictStamp } from './helpers/functionsBackendSource.mjs';
import { readFileSync } from 'node:fs';
import { executableSource, region } from './helpers/sourceContract.mjs';

const CLASS = 'c1';
const REF = '15001/05';
const TEACHER = 'teacher@school.org';
const ADA = '1500123'; const BEN = '1500456'; const CAL = '1500789';
const CLOSED = Date.parse('2026-12-04T15:00:00Z');
const PRACTICE_KEY = `${CLASS}__a1__practice`;

const klass = { classId: CLASS, name: 'Algebra I', period: 'P1', teacherOfRecord: TEACHER };
const lesson = (overrides = {}) => ({
  id: 'a1',
  schemaVersion: 5,
  title: 'Lesson 1',
  assignedClassIds: [CLASS],
  dueAt: '2026-11-20T23:59:00Z',
  lateDueAt: '2026-11-21T23:59:00Z',
  sections: [
    { id: 'warmup', role: 'warmup', questions: [{ questionId: 'w1', activityRole: 'warmup' }] },
    { id: 'classwork', role: 'classwork', questions: [{ questionId: 'c1', activityRole: 'classwork' }] },
    { id: 'practice', role: 'practice', questions: [{ questionId: 'p1', activityRole: 'practice' }] },
    { id: 'dol', role: 'dol', questions: [{ questionId: 'd1', activityRole: 'dol' }] },
  ],
  ...overrides,
});
const record = (status) => ({ status, totalAttempts: 1, variantIndex: 0, lastSubmissionId: 'submission-1', partialCredit: status === 'correct' ? 100 : 0 });
const student = (id, name, tracker, extra = {}) => ({ id, classId: CLASS, displayName: name, gradesByAssignment: tracker ? { a1: tracker } : {}, ...extra });
// Ada did everything but Practice. Ben got Practice wrong. Cal did nothing at all.
const roster = (extra = {}) => [
  student(ADA, 'Ada', { 0: record('correct'), 1: record('correct'), 3: record('correct') }, extra[ADA]),
  student(BEN, 'Ben', { 0: record('correct'), 1: record('correct'), 2: record('expired'), 3: record('correct') }, extra[BEN]),
  student(CAL, 'Cal', null, extra[CAL]),
];
const passesOf = (...ids) => new Set(ids.map((id) => `${id}__${CLASS}__a1`));

// What the browser (or the schedule) builds, then what the server stores:
// the pure steps of gradingFunctions.js writeTeamsSyncTargets, in its order.
const built = ({ students = roster(), assignments = [lesson()], practicePasses = new Set(), now = CLOSED } = {}) => buildTeamsSyncTargets({
  classId: CLASS, classes: [klass], assignments, students, teacherEmail: TEACHER, practicePasses, now,
});
// `next`: the class document after this publish, with the record of passes
// given (passRaised) stored as writeTeamsSyncTargets stores it.
// `activeUses`: the uses the server reads itself (teamsPracticePassActiveUses),
// by default the same ones the builder was given.
const usesOf = (practicePasses = new Set()) => teamsPracticePassActiveUses({
  classId: CLASS,
  redemptions: [...practicePasses].map((key) => key.split('__')).map(([studentId, classId, assignmentId]) => ({ rewardCode: 'practicePass', status: 'redeemed', studentId, classId, assignmentId })),
});
const stored = ({ classState = {}, reviews = [], students = roster(), targetsInput = null, copies = {}, at = '2026-12-04T15:00:00.000Z', activeUses = null, ...rest } = {}) => {
  const index = server.teamsRosterIndex(students.map((entry) => ({ id: entry.id, sisStudentId: entry.sisStudentId })));
  const { targets: normalized } = server.normalizeTeamsTargets({ targets: targetsInput || built({ students, ...rest }), classId: CLASS, roster: index, sectionCount: 1 });
  const passes = applyTeamsPracticePassGrades({ classId: CLASS, classState, targets: normalized, activeUses: activeUses || usesOf(rest.practicePasses), reviews, copies, at });
  const held = server.applyIntegrityReviewHolds({ classId: CLASS, targets: passes.targets, reviews });
  const makeup = server.applyTeamsMakeupRules({ classId: CLASS, classState, targets: held, copies: {}, roster: index, previous: [] });
  return { targets: makeup.targets, report: passes, next: passes.passRaisedChanged ? { ...classState, passRaised: passes.passRaised } : classState };
};
const targetOf = (targets, key = PRACTICE_KEY) => targets.find((target) => target.key === key);
const rowOf = (target, id) => target.rows.find((row) => row.studentId === id) || null;

test('Practice sent as its own TEAMS assignment: a used pass is a row of 100, marked, in place of "excused"', () => {
  const { targets, report } = stored({ practicePasses: passesOf(ADA, CAL) });
  const practice = targetOf(targets);
  assert.deepEqual(rowOf(practice, ADA), { studentId: ADA, sisStudentId: ADA, grade: 100, pass: true });
  // Cal has no record at all: the pass still gives the Practice its 100.
  assert.deepEqual(rowOf(practice, CAL), { studentId: CAL, sisStudentId: CAL, grade: 100, pass: true });
  assert.deepEqual(practice.excused, [], 'nobody with a pass is left as excused');
  assert.deepEqual(rowOf(practice, BEN), { studentId: BEN, sisStudentId: BEN, grade: 0 }, 'a student with no pass keeps their own grade');
  assert.deepEqual({ hundreds: report.hundreds, raised: report.raised, waiting: report.waiting }, { hundreds: 2, raised: 0, waiting: 0 });
  // No other section of the lesson moves, and nothing is marked there.
  for (const section of ['warmup', 'classwork', 'dol']) {
    const other = targetOf(targets, `${CLASS}__a1__${section}`);
    assert.deepEqual(other, targetOf(stored().targets, `${CLASS}__a1__${section}`), section);
    assert.ok(other.rows.every((row) => row.pass === undefined), section);
  }
});

test('nothing but the TEAMS target changes: Grade Transfer still excuses, and its file has no row for the pass', () => {
  const [unit] = projectGradeTransferUnits({ classes: [klass], assignments: [lesson()], students: roster(), teacherEmail: TEACHER, practicePasses: passesOf(ADA), now: CLOSED }).units;
  const practice = unit.sectionUnits.find((part) => part.sectionKey === 'practice');
  assert.deepEqual(practice.excused.map((row) => [row.studentId, row.reason]), [[ADA, 'Practice Pass']]);
  assert.ok(!practice.allRows.some((row) => row.studentId === ADA), 'no numeric row in any export');
  assert.ok(!teamsCsv(practice.allRows).includes(ADA), 'the TEAMS Import file of Grade Transfer carries no grade for the pass');
  // MathMaster's own grade: Practice stays out of it (3 of 3 = 100, not 4 of 4).
  const ada = roster()[0];
  assert.equal(canonicalPresentedAssignmentGrade({ student: ada, assignment: lesson(), practicePassRedeemed: true }), 100);
  // The unit only gains ids for the sync to read.
  assert.deepEqual(practice.practicePassStudentIds, [ADA]);
  assert.deepEqual(practice.practicePassRaises, []);
});

test('the class switch: "hundred" unless the teacher chose "excused", which stores exactly what was stored before', () => {
  assert.equal(teamsPracticePassGrade({}), 'hundred');
  assert.equal(teamsPracticePassGrade(null), 'hundred');
  assert.equal(teamsPracticePassGrade({ practicePassGrade: 'nonsense' }), 'hundred');
  assert.equal(teamsPracticePassGrade({ practicePassGrade: 'excused' }), 'excused');

  const { targets, report } = stored({ practicePasses: passesOf(ADA), classState: { practicePassGrade: 'excused' } });
  const practice = targetOf(targets);
  assert.equal(rowOf(practice, ADA), null);
  // Exactly the entry stored before 2026-12-04: no mark of any kind.
  assert.deepEqual(practice.excused, [{ studentId: ADA, sisStudentId: ADA, reason: 'Practice Pass' }]);
  assert.equal(report.hundreds, 0);
  assert.ok(!JSON.stringify(targets).includes('"pass'), 'no pass mark is stored when the class excuses');
});

test('a browser that has not been reloaded sends no mark, and nothing is made a 100 for it', () => {
  // Before this change a target listed the student as excused, with the reason only.
  const old = built({ practicePasses: passesOf(ADA) }).map((target) => ({ ...target, excused: target.excused.map(({ pass: _mark, ...row }) => row) }));
  const practice = targetOf(stored({ targetsInput: old }).targets);
  assert.equal(rowOf(practice, ADA), null);
  assert.deepEqual(practice.excused, [{ studentId: ADA, sisStudentId: ADA, reason: 'Practice Pass' }]);
});

test('a teacher\'s confirmed integrity zero is never replaced by a pass', () => {
  // On the Practice section: MathMaster excuses it; TEAMS gets no 100.
  const zeroedPractice = roster({ [BEN]: { teacherGradeOverridesByAssignment: { a1: { __sectionIntegrity_practice: { active: true } } } } });
  const section = targetOf(stored({ students: zeroedPractice, practicePasses: passesOf(BEN) }).targets);
  assert.equal(rowOf(section, BEN), null, 'no 100');
  // `verdict`: the sync takes back a grade it had itself sent there (below, "AFTER its pass").
  assert.deepEqual(section.excused, [{ studentId: BEN, sisStudentId: BEN, reason: 'Practice Pass', verdict: true }]);

  // On the whole assignment: the 0 stands on every section, the Practice too.
  const zeroedAll = roster({ [BEN]: { teacherGradeOverridesByAssignment: { a1: { __assignment: { active: true, score: 0, source: 'teacher-assignment-zero' } } } } });
  const whole = targetOf(stored({ students: zeroedAll, practicePasses: passesOf(BEN) }).targets);
  assert.deepEqual(rowOf(whole, BEN), { studentId: BEN, sisStudentId: BEN, grade: 0, verdict: true });
});

test('while the teacher reviews that student\'s work on that assignment, the 100 waits', () => {
  const reviews = [{ studentId: ADA, assignmentId: 'a1' }];
  const waiting = stored({ practicePasses: passesOf(ADA, CAL), reviews });
  const practice = targetOf(waiting.targets);
  assert.equal(rowOf(practice, ADA), null, 'no 100 while the review is open');
  assert.deepEqual(practice.excused, [{ studentId: ADA, sisStudentId: ADA, reason: PRACTICE_PASS_WAITING_REASON }]);
  assert.equal(rowOf(practice, CAL).grade, 100, 'another student\'s pass is not held');
  assert.equal(waiting.report.waiting, 1);
  // A review of other work holds nothing here.
  assert.equal(rowOf(targetOf(stored({ practicePasses: passesOf(ADA), reviews: [{ studentId: ADA, assignmentId: 'other' }] }).targets), ADA).grade, 100);
  // Closed: the next publish sends it.
  assert.equal(rowOf(targetOf(stored({ practicePasses: passesOf(ADA), reviews: [] }).targets), ADA).grade, 100);
});

// Owner 2026-12-04 (#690 question A): a Practice the teacher graded question
// by question is the teacher's. A pass already used on it gives no 100.
// Decision A, then the owner's direction on review (2), finding 5: a
// Practice the teacher graded is the teacher's. Graded before the pass, the
// pass is refused (practicePassEligibilityPhase3.test.mjs); graded AFTER the
// pass's 100 was recorded, the teacher's grade wins in TEAMS: the record
// goes, their grade is sent, and the cell is no longer the pass's.
// A real question grade is bound to the attempt it grades.
const questionGrade = (index, score) => ({ teacherGradeOverridesByAssignment: { a1: { [index]: { active: true, score, totalAttempts: 1, variantIndex: 0, submissionId: 'submission-1' } } } });
test('a Practice the teacher graded question by question: the teacher\'s grade is what TEAMS gets, never the pass\'s 100, in either shape', async () => {
  // Lesson 1's Practice is question 2 (Warm-Up 0, Classwork 1, Practice 2, DOL 3). Ben answered it (wrong).
  const first = stored({ practicePasses: passesOf(BEN) });
  assert.deepEqual(rowOf(targetOf(first.targets), BEN), { studentId: BEN, sisStudentId: BEN, grade: 100, pass: true });
  assert.equal(first.next.passRaised[PRACTICE_KEY][BEN].g, 100);
  const gradebook = teams();
  let result = await runTeamsSync({ targets: linked(first.targets), ledger: {}, adapter: gradebook, now: clock() });
  const column = await practiceColumn(gradebook);
  assert.equal(gradebook.cell(column, BEN), 100);
  // The teacher then grades Ben's Practice question: 60.
  const later = stored({ students: roster({ [BEN]: questionGrade(2, 60) }), classState: first.next, practicePasses: passesOf(BEN) });
  assert.deepEqual(rowOf(targetOf(later.targets), BEN), { studentId: BEN, sisStudentId: BEN, grade: 60 }, 'the teacher\'s grade, with no pass label');
  assert.equal(later.next.passRaised?.[PRACTICE_KEY]?.[BEN], undefined, 'the record goes');
  assert.equal(later.report.released, 1);
  result = await runTeamsSync({ targets: linked(later.targets), ledger: result.ledger, adapter: gradebook, now: clock() });
  assert.equal(gradebook.cell(column, BEN), 60, 'the teacher\'s later grade wins in TEAMS');
  assert.doesNotMatch(cellsOf(result).find((cell) => cell.sisStudentId === BEN).detail || '', /Practice Pass/, 'the mirror no longer calls it the pass\'s');
  // Graded before the pass had given anything: the same, and no 100 ever.
  const before = stored({ students: roster({ [BEN]: questionGrade(2, 60) }), practicePasses: passesOf(BEN) });
  assert.deepEqual(rowOf(targetOf(before.targets), BEN), { studentId: BEN, sisStudentId: BEN, grade: 60 });
  assert.equal(before.report.hundreds, 0);
  // Grade Transfer's own file still excuses Ben's Practice: only TEAMS hears the teacher's grade.
  const [unit] = projectGradeTransferUnits({ classes: [klass], assignments: [lesson()], students: roster({ [BEN]: questionGrade(2, 60) }), teacherEmail: TEACHER, practicePasses: passesOf(BEN), now: CLOSED }).units;
  const section = unit.sectionUnits.find((part) => part.sectionKey === 'practice');
  assert.ok(section.excused.some((row) => row.studentId === BEN));
  assert.ok(!section.allRows.some((row) => row.studentId === BEN));
  assert.deepEqual(section.practicePassTeacherGrades, [{ studentId: BEN, grade: 60 }]);
  // A grade the teacher set on another section's question changes nothing.
  assert.equal(rowOf(targetOf(stored({ students: roster({ [BEN]: questionGrade(1, 60) }), practicePasses: passesOf(BEN) }).targets), BEN).grade, 100);

  // A lesson sent as one grade. Ada answered Practice's first question (wrong): with the pass, 75.
  const ada = (extra = {}) => [student(ADA, 'Ada', { 0: record('expired'), 1: record('expired'), 3: record('correct') }, extra)];
  const given = stored({ students: ada(), assignments: [mixed()], practicePasses: passesOf(ADA) });
  assert.equal(rowOf(given.targets[0], ADA).grade, 75);
  assert.equal(given.next.passRaised[WHOLE_KEY][ADA].g, 75);
  const graded = ada(questionGrade(1, 100));
  assert.equal(practicePassTeamsAssignmentGrade({ student: graded[0], assignment: mixed() }), null, 'no Practice counted as 100');
  const teachers = canonicalPresentedAssignmentGrade({ student: graded[0], assignment: mixed(), practicePassRedeemed: false });
  const wholeLater = stored({ students: graded, assignments: [mixed()], classState: given.next, practicePasses: passesOf(ADA) });
  assert.deepEqual(rowOf(wholeLater.targets[0], ADA), { studentId: ADA, sisStudentId: ADA, grade: teachers }, 'the lesson with the teacher\'s Practice grade counted, unlabelled');
  assert.equal(wholeLater.next.passRaised?.[WHOLE_KEY]?.[ADA], undefined);
  // The whole assignment's grade set by the teacher after the raise: 70, not the record's 75.
  const setWhole = ada({ teacherGradeOverridesByAssignment: { a1: { __assignment: { active: true, score: 70, source: 'teacher-assignment-grade' } } } });
  const wholeSet = stored({ students: setWhole, assignments: [mixed()], classState: given.next, practicePasses: passesOf(ADA) });
  assert.deepEqual(rowOf(wholeSet.targets[0], ADA), { studentId: ADA, sisStudentId: ADA, grade: 70 });
  assert.equal(wholeSet.next.passRaised?.[WHOLE_KEY]?.[ADA], undefined);
  // The mark counts only for a use the server reads as active.
  const stale = stored({ students: setWhole, assignments: [mixed()], classState: given.next, practicePasses: passesOf(ADA), activeUses: usesOf(new Set()) });
  assert.equal(rowOf(stale.targets[0], ADA).teacherGrade, undefined, 'no mark is stored');
});

// Review of #690 (2), finding 2: a lesson sent as one grade, a pass raised
// it, and the teacher then confirmed a zero on its Practice. The raise goes.
test('a lesson sent as one grade: a Practice zero confirmed after the raise takes it back to the student\'s own grade', () => {
  const students = [student(ADA, 'Ada', { 0: record('expired'), 3: record('correct') })];
  const given = stored({ students, assignments: [mixed()], practicePasses: passesOf(ADA) });
  assert.equal(rowOf(given.targets[0], ADA).grade, 75);
  const zeroed = [student(ADA, 'Ada', { 0: record('expired'), 3: record('correct') }, { teacherGradeOverridesByAssignment: { a1: { __sectionIntegrity_practice: { active: true } } } })];
  const own = canonicalPresentedAssignmentGrade({ student: zeroed[0], assignment: mixed(), practicePassRedeemed: true });
  const after = stored({ students: zeroed, assignments: [mixed()], classState: given.next, practicePasses: passesOf(ADA) });
  assert.deepEqual(rowOf(after.targets[0], ADA), { studentId: ADA, sisStudentId: ADA, grade: own }, 'the zeroed grade, unlabelled');
  assert.ok(own < 75);
  assert.equal(after.next.passRaised?.[WHOLE_KEY]?.[ADA], undefined, 'the record entry is cleared');
  assert.equal(after.report.released, 1);
  // The builder marks the row; a browser's mark alone, with no record, changes nothing.
  assert.equal(built({ students: zeroed, assignments: [mixed()], practicePasses: passesOf(ADA) })[0].rows.find((row) => row.studentId === ADA).passVerdict, true);
});

test('a browser cannot write the marks: only an excused student of a Practice target, marked by the builder, becomes a 100', () => {
  const forged = built({ practicePasses: new Set() }).map((target) => ({
    ...target,
    // `pass` and `passFrom` on a row, and a pass on a Warm-Up's excused student.
    rows: target.rows.map((row) => ({ ...row, pass: true, passFrom: 1, passWaiting: 99 })),
    excused: target.key.endsWith('__warmup') ? [{ studentId: CAL, sisStudentId: CAL, reason: 'Practice Pass', pass: true }] : target.excused,
  }));
  const { targets, report } = stored({ targetsInput: forged });
  assert.ok(targets.every((target) => target.rows.every((row) => row.pass === undefined && row.passFrom === undefined && row.passWaiting === undefined)));
  assert.deepEqual({ hundreds: report.hundreds, raised: report.raised }, { hundreds: 0, raised: 0 });
  const warmup = targetOf(targets, `${CLASS}__a1__warmup`);
  assert.equal(rowOf(warmup, CAL), null, 'a pass never gives a Warm-Up a grade');
  // A `passGrade` on a section target (not a lesson sent as one grade) does nothing.
  const sectionRaise = built().map((target) => ({ ...target, rows: target.rows.map((row) => ({ ...row, passGrade: 100 })) }));
  assert.deepEqual(stored({ targetsInput: sectionRaise }).targets.flatMap((target) => target.rows.map((row) => row.grade)), stored().targets.flatMap((target) => target.rows.map((row) => row.grade)));
});

// A lesson that mixes in a quiz question is sent to TEAMS as ONE grade.
const mixed = (overrides = {}) => lesson({
  sections: [
    { id: 'warmup', role: 'warmup', questions: [{ questionId: 'w1', activityRole: 'warmup' }] },
    { id: 'practice', role: 'practice', questions: [{ questionId: 'p1', activityRole: 'practice' }, { questionId: 'p2', activityRole: 'practice' }] },
    { id: 'check', role: 'classwork', questions: [{ questionId: 'q1', activityRole: 'quiz' }] },
  ],
  ...overrides,
});
const WHOLE_KEY = `${CLASS}__a1`;

test('a lesson sent as one grade: Practice counts as 100 inside it, instead of being left out', () => {
  // Ada: Warm-Up wrong, quiz right, Practice not done. Without Practice 1 of 2 = 50.
  const students = [student(ADA, 'Ada', { 0: record('expired'), 3: record('correct') }), student(BEN, 'Ben', { 0: record('expired'), 3: record('correct') })];
  const ada = students[0];
  assert.equal(canonicalPresentedAssignmentGrade({ student: ada, assignment: mixed(), practicePassRedeemed: true }), 50, 'MathMaster\'s own grade is unchanged');
  assert.equal(practicePassTeamsAssignmentGrade({ student: ada, assignment: mixed() }), 75, '(1 + 2 Practice) of 4');

  const { targets, report } = stored({ students, assignments: [mixed()], practicePasses: passesOf(ADA) });
  assert.deepEqual(targets.map((target) => target.key), [WHOLE_KEY], 'one TEAMS assignment for the lesson');
  assert.deepEqual(rowOf(targets[0], ADA), { studentId: ADA, sisStudentId: ADA, grade: 75, pass: true, passFrom: 50 });
  // Ben has no pass: Practice counts against him as it always did (1 of 4).
  assert.deepEqual(rowOf(targets[0], BEN), { studentId: BEN, sisStudentId: BEN, grade: 25 });
  assert.equal(report.raised, 1);

  // "excused": the grade stored before this change, and no mark.
  const excused = stored({ students, assignments: [mixed()], practicePasses: passesOf(ADA), classState: { practicePassGrade: 'excused' } }).targets[0];
  assert.deepEqual(rowOf(excused, ADA), { studentId: ADA, sisStudentId: ADA, grade: 50 });
  // Under review: the student keeps their own grade, and the row says what waits.
  const review = stored({ students, assignments: [mixed()], practicePasses: passesOf(ADA), reviews: [{ studentId: ADA, assignmentId: 'a1' }] }).targets[0];
  assert.deepEqual(rowOf(review, ADA), { studentId: ADA, sisStudentId: ADA, grade: 50, holdRaise: true, passWaiting: 75 });
  // The teacher's whole-assignment grade stands: nothing is offered above it.
  const decided = [student(ADA, 'Ada', { 0: record('expired'), 3: record('correct') }, { teacherGradeOverridesByAssignment: { a1: { __assignment: { active: true, score: 0, source: 'teacher-assignment-zero' } } } })];
  assert.equal(practicePassTeamsAssignmentGrade({ student: decided[0], assignment: mixed() }), null);
  assert.deepEqual(rowOf(stored({ students: decided, assignments: [mixed()], practicePasses: passesOf(ADA) }).targets[0], ADA), { studentId: ADA, sisStudentId: ADA, grade: 0, verdict: true });
});

// Review of #690 (P1): a pass used BEFORE the teacher confirms a zero on the
// Practice section. Refusing new uses does not cover it, so the grade itself
// must not rise, in the lesson-as-one-grade shape too.
test('a lesson sent as one grade: a confirmed zero on its Practice is never counted as 100 by a pass used earlier', () => {
  const zeroed = { teacherGradeOverridesByAssignment: { a1: { __sectionIntegrity_practice: { active: true } } } };
  const ada = student(ADA, 'Ada', { 0: record('expired'), 3: record('correct') }, zeroed);
  assert.equal(practicePassTeamsAssignmentGrade({ student: ada, assignment: mixed() }), null, 'no raise is offered');
  const own = canonicalPresentedAssignmentGrade({ student: ada, assignment: mixed(), practicePassRedeemed: true });
  const { targets, report } = stored({ students: [ada], assignments: [mixed()], practicePasses: passesOf(ADA) });
  assert.deepEqual(rowOf(targets[0], ADA), { studentId: ADA, sisStudentId: ADA, grade: own }, 'the grade is the student\'s own, unmarked');
  assert.equal(report.raised, 0);
  // The builder marks nothing either, whatever function it is handed.
  const [unit] = projectGradeTransferUnits({ classes: [klass], assignments: [mixed()], students: [ada], teacherEmail: TEACHER, practicePasses: passesOf(ADA), now: CLOSED }).units;
  assert.deepEqual(unit.practicePassRaises, []);
  const forced = buildTransferUnit({
    classRecord: klass, assignment: mixed(), students: [ada], now: CLOSED, projectCanonicalGrade: canonicalPresentedAssignmentGrade,
    hasAuthoritativePracticePass: () => true, projectPracticePassGrade: () => 100,
  });
  assert.deepEqual(forced.practicePassRaises, [], 'the unit refuses a raise even from a function that offers one');
  // An inactive (withdrawn) decision does not block the pass.
  const withdrawn = student(ADA, 'Ada', { 0: record('expired'), 3: record('correct') }, { teacherGradeOverridesByAssignment: { a1: { __sectionIntegrity_practice: { active: false } } } });
  assert.equal(practicePassTeamsAssignmentGrade({ student: withdrawn, assignment: mixed() }), 75);
});

test('counting Practice as 100 can only raise: every mix of right and wrong, with and without Practice answered', () => {
  const outcomes = ['correct', 'expired', null];
  let checked = 0;
  for (const warmup of outcomes) for (const first of outcomes) for (const second of outcomes) for (const quiz of outcomes) {
    const tracker = Object.fromEntries([[0, warmup], [1, first], [2, second], [3, quiz]].filter(([, status]) => status).map(([index, status]) => [index, record(status)]));
    if (!Object.keys(tracker).length) continue;
    const one = student(ADA, 'Ada', tracker);
    const own = canonicalPresentedAssignmentGrade({ student: one, assignment: mixed(), practicePassRedeemed: true });
    const withPass = practicePassTeamsAssignmentGrade({ student: one, assignment: mixed() });
    assert.ok(withPass >= own, `${JSON.stringify(tracker)}: ${withPass} < ${own}`);
    const row = rowOf(stored({ students: [one], assignments: [mixed()], practicePasses: passesOf(ADA) }).targets[0], ADA);
    assert.ok(row.grade >= own, 'the stored grade is never below the student\'s own');
    assert.equal(row.grade, Math.max(own, withPass));
    checked += 1;
  }
  assert.equal(checked, 80);
  // The server takes a `passGrade` only when it is higher, whatever it is sent.
  const lower = built({ assignments: [mixed()], students: [student(ADA, 'Ada', { 0: record('correct'), 3: record('correct') })], practicePasses: passesOf(ADA) })
    .map((target) => ({ ...target, rows: target.rows.map((row) => ({ ...row, passGrade: 10 })) }));
  assert.deepEqual(stored({ targetsInput: lower, students: [student(ADA, 'Ada', null)] }).targets[0].rows, [{ studentId: ADA, sisStudentId: ADA, grade: 100 }]);
});

test('the server step on its own: never a lower grade, never over a verdict, never outside the class, whatever it is handed', () => {
  const row = (extra) => ({ studentId: ADA, sisStudentId: ADA, grade: 60, ...extra });
  const whole = (rows, key = WHOLE_KEY) => applyTeamsPracticePassGrades({ classId: CLASS, classState: {}, activeUses: usesOf(passesOf(ADA)), targets: [{ key, closed: true, rows, excused: [] }] }).targets[0].rows[0];
  assert.deepEqual(whole([row({ passGrade: 80 })]), row({ grade: 80, pass: true, passFrom: 60 }));
  assert.deepEqual(whole([row({ passGrade: 59 })]), row(), 'a lower grade is never taken');
  assert.deepEqual(whole([row({ passGrade: 60 })]), row(), 'the same grade is not a pass\'s');
  assert.deepEqual(whole([row({ passGrade: 101 })]), row(), 'nothing above 100');
  assert.deepEqual(whole([row({ passGrade: 80.5 })]), row(), 'whole numbers only');
  assert.deepEqual(whole([row({ grade: 0, verdict: true, passGrade: 80 })]), row({ grade: 0, verdict: true }), 'the teacher\'s decision stands');
  assert.deepEqual(whole([row({ passGrade: 80 })], 'other-class__a1'), row(), 'another class\'s key is not this class\'s lesson');
  assert.deepEqual(whole([row({ passGrade: 80 })], `${CLASS}__makeup:x:y`), row(), 'a make-up rule\'s own line is no lesson');
  // The marks only this step writes are dropped from whatever it is handed.
  assert.deepEqual(whole([row({ pass: true, passFrom: 1, passWaiting: 99 })]), row());
  assert.deepEqual(whole([row({ pass: true, passFrom: 1, passGrade: 80 })]), row({ grade: 80, pass: true, passFrom: 60 }));
  // A Practice target: only a marked, excused student with a district ID, and never twice.
  const practice = (excused, rows = []) => applyTeamsPracticePassGrades({ classId: CLASS, classState: {}, activeUses: usesOf(passesOf(ADA)), targets: [{ key: PRACTICE_KEY, closed: true, rows, excused }] }).targets[0];
  const person = (extra) => ({ studentId: ADA, sisStudentId: ADA, reason: 'Practice Pass', ...extra });
  assert.deepEqual(practice([person({ pass: true })]).rows, [{ studentId: ADA, sisStudentId: ADA, grade: 100, pass: true }]);
  assert.deepEqual(practice([person()]).rows, [], 'no mark, no grade');
  assert.deepEqual(practice([person({ pass: 'yes' })]).rows, [], 'the mark is exactly true');
  assert.deepEqual(practice([person({ pass: true, sisStudentId: '' })]).rows, [], 'no district ID, no row');
  const twice = practice([person({ pass: true })], [{ studentId: ADA, sisStudentId: ADA, grade: 40 }]);
  assert.deepEqual(twice.rows, [{ studentId: ADA, sisStudentId: ADA, grade: 40 }], 'a student with a row keeps it: one grade per student');
  // Targets with no mark at all come back as the same objects.
  const plain = [{ key: PRACTICE_KEY, closed: true, rows: [{ studentId: BEN, sisStudentId: BEN, grade: 70 }], excused: [{ studentId: CAL, sisStudentId: CAL, reason: 'Not required (fewer items, same rigor)' }] }];
  assert.equal(applyTeamsPracticePassGrades({ classId: CLASS, classState: {}, targets: plain }).targets[0], plain[0]);
});

// Review of #690, finding 2: an early 100 on an open lesson could not be told
// apart from a provisional score. If the student were then excused (the
// switch, a review) before the close, the sync would clear it, or, where TEAMS
// cannot clear a cell, hold the whole lesson at #Count 0. So no 100 is sent
// until the lesson closes.
test('an open lesson: no 100 until it closes; the student stays excused, and others keep their score so far', () => {
  const open = lesson({ dueAt: '2026-12-10T23:59:00Z', lateDueAt: '2026-12-11T23:59:00Z' });
  const openStored = stored({ assignments: [open], practicePasses: passesOf(ADA) });
  const practice = targetOf(openStored.targets);
  assert.equal(practice.closed, false);
  assert.equal(rowOf(practice, ADA), null, 'no 100 on an open lesson');
  assert.deepEqual(practice.excused, [{ studentId: ADA, sisStudentId: ADA, reason: 'Practice Pass' }]);
  assert.equal(openStored.report.hundreds, 0);
  assert.equal(openStored.report.passRaisedChanged, false, 'nothing is recorded while it is open');
  assert.deepEqual(rowOf(practice, BEN), { studentId: BEN, sisStudentId: BEN, grade: 0 });
  // A lesson sent as one grade, open: the student keeps their score so far.
  const students = [student(ADA, 'Ada', { 0: record('expired'), 3: record('correct') })];
  const openMixed = mixed({ dueAt: '2026-12-10T23:59:00Z', lateDueAt: '2026-12-11T23:59:00Z' });
  const whole = stored({ students, assignments: [openMixed], practicePasses: passesOf(ADA) }).targets[0];
  assert.equal(whole.closed, false);
  assert.equal(rowOf(whole, ADA).pass, undefined, 'no pass grade inside an open lesson');
  // Closed: the 100 is given, and recorded.
  const closed = stored({ practicePasses: passesOf(ADA) });
  assert.equal(rowOf(targetOf(closed.targets), ADA).grade, 100);
  assert.deepEqual(closed.next.passRaised, { [PRACTICE_KEY]: { [ADA]: { g: 100, b: null, at: '2026-12-04T15:00:00.000Z' } } });
  // With the class excusing, an open lesson lists the student as excused and sends no number.
  const excused = targetOf(stored({ assignments: [open], practicePasses: passesOf(ADA), classState: { practicePassGrade: 'excused' } }).targets);
  assert.equal(rowOf(excused, ADA), null);
  assert.deepEqual(excused.excused, [{ studentId: ADA, sisStudentId: ADA, reason: 'Practice Pass' }]);
});

// --- In TEAMS -------------------------------------------------------------
const MP = 'MP2';
const teams = () => createTeamsTestGradebook({
  sections: { [REF]: {
    markingPeriods: [{ id: MP, start: '2026-10-19', end: '2026-12-18', locked: false }],
    categories: { Daily: 60, Test: 40 },
    roster: [ADA, BEN, CAL].map((sisStudentId) => ({ sisStudentId, enteredOn: '2026-08-13' })),
  } },
});
const clock = () => { let tick = 0; return () => new Date(Date.UTC(2026, 11, 4, 16, 0, tick++)).toISOString(); };
const linked = (targets) => targets.map((target) => ({ ...target, teamsSectionRefs: [REF] }));
const practiceColumn = (gradebook) => gradebook.readGradebook(REF).then((book) => book.columns.find((column) => column.name.endsWith('Practice')).id);
const cellsOf = (result, key = PRACTICE_KEY) => result.plans.find((plan) => plan.targetKey === key).cells;

test('in TEAMS: the 100 is written, a lower score MathMaster sent is corrected up, and the teacher\'s mirror names the pass', async () => {
  const gradebook = teams();
  // First, before anyone uses a pass: the closed lesson's grades go to TEAMS.
  // Ben got Practice wrong (0), Ada left it blank (0), Cal has no record (no grade).
  let ledger = {};
  let result = await runTeamsSync({ targets: linked(stored().targets), ledger, adapter: gradebook, now: clock() });
  ledger = result.ledger;
  const column = await practiceColumn(gradebook);
  assert.equal(gradebook.cell(column, BEN), 0);
  assert.equal(gradebook.cell(column, ADA), 0);
  assert.equal(gradebook.cell(column, CAL), undefined, 'Cal has no grade yet');

  // All three use a pass on the closed lesson.
  result = await runTeamsSync({ targets: linked(stored({ practicePasses: passesOf(ADA, BEN, CAL) }).targets), ledger, adapter: gradebook, now: clock() });
  assert.equal(gradebook.cell(column, BEN), 100, 'the 0 MathMaster sent becomes the 100');
  assert.equal(gradebook.cell(column, ADA), 100);
  assert.equal(gradebook.cell(column, CAL), 100, 'the blank becomes the 100');
  const ada = cellsOf(result).find((cell) => cell.sisStudentId === ADA);
  assert.equal(ada.status, TEAMS_CELL_STATUS.VERIFIED);
  assert.match(ada.detail, /Practice Pass/);

  // The mirror cell says where the grade came from.
  const described = describeMirrorCell([ADA, ADA, 'verified', 100, 100, ada.detail]);
  assert.equal(described.practicePass, true);
  assert.match(described.words, /Practice Pass/);
  assert.equal(describeMirrorCell([BEN, BEN, 'verified', 80, 80, '']).practicePass, false);
  assert.equal(describeMirrorCell([BEN, BEN, 'excused', '', null, PRACTICE_PASS_WAITING_REASON]).practicePass, false, 'a pass still waiting is not a grade from a pass');
});

test('in TEAMS: a code or a cleared cell is the teacher\'s and stays; a 100 is never sent over it', async () => {
  const gradebook = teams();
  let result = await runTeamsSync({ targets: linked(stored().targets), ledger: {}, adapter: gradebook, now: clock() });
  const column = await practiceColumn(gradebook);
  gradebook.teacherEnter(column, ADA, 'EX');
  result = await runTeamsSync({ targets: linked(stored({ practicePasses: passesOf(ADA) }).targets), ledger: result.ledger, adapter: gradebook, now: clock() });
  assert.equal(gradebook.cell(column, ADA), 'EX');
  assert.equal(cellsOf(result).find((cell) => cell.sisStudentId === ADA).status, TEAMS_CELL_STATUS.PRESERVED);
});

test('going back to "excused": a 100 already in TEAMS is not lowered or cleared; the teacher is told it is there', async () => {
  // (Without the record of passes given: a class document from before it, or
  // a record that could not be stored. The engine itself still never lowers it.)
  const gradebook = teams();
  let result = await runTeamsSync({ targets: linked(stored({ practicePasses: passesOf(ADA) }).targets), ledger: {}, adapter: gradebook, now: clock() });
  const column = await practiceColumn(gradebook);
  assert.equal(gradebook.cell(column, ADA), 100);
  const before = gradebook.calls.importScores.length;
  result = await runTeamsSync({ targets: linked(stored({ practicePasses: passesOf(ADA), classState: { practicePassGrade: 'excused' } }).targets), ledger: result.ledger, adapter: gradebook, now: clock() });
  assert.equal(gradebook.cell(column, ADA), 100, 'left exactly as it is');
  assert.equal(gradebook.calls.importScores.length, before, 'nothing is sent');
  assert.equal(gradebook.calls.clearScores, 0);
  const cell = cellsOf(result).find((entry) => entry.sisStudentId === ADA);
  assert.equal(cell.status, TEAMS_CELL_STATUS.EXCUSED);
  assert.match(cell.detail, /TEAMS still has the 100 MathMaster sent\. Clear it in TEAMS/);
});

// Review of #690, finding 1: nothing a pass gave is taken back down. A
// review that opens later, the class switched to "excused", and a browser
// that has not been reloaded (no pass marks) each leave the grade as it is.
test('a pass\'s grade is kept: a later review, the switch to "excused", and an old browser tab never lower it', async () => {
  // Practice as its own TEAMS assignment.
  const first = stored({ practicePasses: passesOf(ADA) });
  const gradebook = teams();
  let result = await runTeamsSync({ targets: linked(first.targets), ledger: {}, adapter: gradebook, now: clock() });
  const column = await practiceColumn(gradebook);
  assert.equal(gradebook.cell(column, ADA), 100);
  const oldTab = built({ practicePasses: passesOf(ADA) }).map((target) => ({ ...target, excused: target.excused.map(({ pass: _mark, ...row }) => row) }));
  const later = [
    ['a review opened later', stored({ classState: first.next, practicePasses: passesOf(ADA), reviews: [{ studentId: ADA, assignmentId: 'a1' }] })],
    ['the class switched to "excused"', stored({ classState: { ...first.next, practicePassGrade: 'excused' }, practicePasses: passesOf(ADA) })],
    // The use is still active: the server reads it, whatever the tab sent.
    ['an old tab pressed Send now', stored({ classState: first.next, targetsInput: oldTab, activeUses: usesOf(passesOf(ADA)) })],
  ];
  for (const [label, publish] of later) {
    const kept = rowOf(targetOf(publish.targets), ADA);
    assert.deepEqual([kept?.grade, kept?.pass], [100, true], label);
    const sent = gradebook.calls.importScores.length;
    // eslint-disable-next-line no-await-in-loop
    result = await runTeamsSync({ targets: linked(publish.targets), ledger: result.ledger, adapter: gradebook, now: clock() });
    assert.equal(gradebook.cell(column, ADA), 100, label);
    assert.equal(gradebook.calls.importScores.length, sent, `${label}: nothing is sent`);
  }

  // A lesson sent as one grade: 75 with Practice at 100, from 50.
  const students = [student(ADA, 'Ada', { 0: record('expired'), 3: record('correct') })];
  const given = stored({ students, assignments: [mixed()], practicePasses: passesOf(ADA) });
  assert.equal(rowOf(given.targets[0], ADA).grade, 75);
  assert.deepEqual(given.next.passRaised[WHOLE_KEY][ADA].g, 75);
  const oldWhole = built({ students, assignments: [mixed()], practicePasses: passesOf(ADA) }).map((target) => ({ ...target, rows: target.rows.map(({ passGrade: _g, ...row }) => row) }));
  for (const [label, publish] of [
    ['a review opened later', stored({ students, assignments: [mixed()], classState: given.next, practicePasses: passesOf(ADA), reviews: [{ studentId: ADA, assignmentId: 'a1' }] })],
    ['the class switched to "excused"', stored({ students, assignments: [mixed()], classState: { ...given.next, practicePassGrade: 'excused' }, practicePasses: passesOf(ADA) })],
    ['an old tab pressed Send now', stored({ students, classState: given.next, targetsInput: oldWhole, activeUses: usesOf(passesOf(ADA)) })],
  ]) {
    assert.equal(rowOf(publish.targets[0], ADA).grade, 75, label);
  }
  // A confirmed zero still wins, and the record goes.
  const zeroed = [student(ADA, 'Ada', { 0: record('expired'), 3: record('correct') }, { teacherGradeOverridesByAssignment: { a1: { __assignment: { active: true, score: 0, source: 'teacher-assignment-zero' } } } })];
  const decided = stored({ students: zeroed, assignments: [mixed()], classState: given.next, practicePasses: passesOf(ADA) });
  assert.deepEqual(rowOf(decided.targets[0], ADA), { studentId: ADA, sisStudentId: ADA, grade: 0, verdict: true });
  assert.equal(decided.next.passRaised[WHOLE_KEY], undefined);
});

test('a zero confirmed on a Practice AFTER its pass put 100 in TEAMS: the sync takes its own 100 back to 0, and touches nothing it did not write', async () => {
  const gradebook = teams();
  // Ada, Ben and Cal use a pass; the sync writes three 100s. Cal's is then replaced by hand in TEAMS.
  let result = await runTeamsSync({ targets: linked(stored({ practicePasses: passesOf(ADA, BEN, CAL) }).targets), ledger: {}, adapter: gradebook, now: clock() });
  const column = await practiceColumn(gradebook);
  assert.deepEqual([ADA, BEN, CAL].map((sis) => gradebook.cell(column, sis)), [100, 100, 100]);
  gradebook.teacherEnter(column, CAL, 85);
  // The teacher confirms a zero on Ada's and Cal's Practice. Their passes are still in use.
  const zero = { teacherGradeOverridesByAssignment: { a1: { __sectionIntegrity_practice: { active: true } } } };
  const after = stored({ students: roster({ [ADA]: zero, [CAL]: zero }), practicePasses: passesOf(ADA, BEN, CAL) });
  const practice = targetOf(after.targets);
  assert.equal(rowOf(practice, ADA), null, 'never a 100');
  assert.deepEqual(practice.excused.find((entry) => entry.studentId === ADA), { studentId: ADA, sisStudentId: ADA, reason: 'Practice Pass', verdict: true });
  result = await runTeamsSync({ targets: linked(after.targets), ledger: result.ledger, adapter: gradebook, now: clock() });
  assert.equal(gradebook.cell(column, ADA), 0, 'the 100 the sync wrote does not outlive the decision');
  assert.equal(gradebook.cell(column, BEN), 100, 'a pass with no decision keeps its 100');
  assert.equal(gradebook.cell(column, CAL), 85, 'a number typed in TEAMS by hand is the teacher\'s');
  // Settled: the next sync sends nothing more.
  const sent = gradebook.calls.importScores.length;
  result = await runTeamsSync({ targets: linked(after.targets), ledger: result.ledger, adapter: gradebook, now: clock() });
  assert.equal(gradebook.calls.importScores.length, sent);
  assert.match(cellsOf(result).find((cell) => cell.sisStudentId === ADA).detail, /your integrity decision's 0 is in TEAMS/);

  // A zero confirmed before anything was sent: the cell stays blank, as it always did.
  const fresh = teams();
  await runTeamsSync({ targets: linked(stored({ students: roster({ [CAL]: zero }), practicePasses: passesOf(CAL) }).targets), ledger: {}, adapter: fresh, now: clock() });
  assert.equal(fresh.cell(await practiceColumn(fresh), CAL), undefined);
  // A browser cannot pair the two marks: a verdict wins, and nothing becomes 100.
  const both = applyTeamsPracticePassGrades({ classId: CLASS, classState: {}, activeUses: usesOf(passesOf(ADA)), targets: [{ key: PRACTICE_KEY, closed: true, rows: [], excused: [{ studentId: ADA, sisStudentId: ADA, reason: 'Practice Pass', pass: true, verdict: true }] }] });
  assert.deepEqual(both.targets[0].rows, []);
});

test('undoing the pass (the teacher\'s own action): the cell follows the student\'s own grade at the next sync', async () => {
  const gradebook = teams();
  const given = stored({ practicePasses: passesOf(BEN) });
  let result = await runTeamsSync({ targets: linked(given.targets), ledger: {}, adapter: gradebook, now: clock() });
  const column = await practiceColumn(gradebook);
  assert.equal(gradebook.cell(column, BEN), 100);
  // The undo (undoPracticePassRedemption) marks it on the class document.
  const undone = { ...given.next, passUndone: { [`${CLASS}__a1`]: { [BEN]: '2026-12-05T09:00:00.000Z' } } };
  const after = stored({ classState: undone, practicePasses: new Set() });
  assert.equal(after.next.passRaised?.[PRACTICE_KEY]?.[BEN], undefined, 'TEAMS had nothing before the pass: the record goes');
  result = await runTeamsSync({ targets: linked(after.targets), ledger: result.ledger, adapter: gradebook, now: clock() });
  assert.equal(gradebook.cell(column, BEN), 0, 'Practice is required again, and Ben\'s own score is what counts');
  // The use still active, a tab sending no pass mark: the 100 stays.
  assert.equal(rowOf(targetOf(stored({ classState: given.next, practicePasses: new Set(), activeUses: usesOf(passesOf(BEN)) }).targets), BEN).grade, 100);
});

// Review of #690 (2), finding 1: Grade Export loads the used passes once. A
// tab opened before the teacher's undo still marks the pass; its Send now (or
// the extension's send) must not give a fresh 100 that postdates the undo.
// The server reads the class's uses itself, and a mark with no active use is
// dropped.
test('an old Grade Export tab cannot give the 100 back after the teacher undid the pass', async () => {
  const gradebook = teams();
  const classState = { sections: [{ sectionRef: REF }] };
  const given = stored({ classState, practicePasses: passesOf(BEN) });
  let result = await runTeamsSync({ targets: linked(given.targets), ledger: {}, adapter: gradebook, now: clock() });
  const column = await practiceColumn(gradebook);
  assert.equal(gradebook.cell(column, BEN), 100);
  // The teacher undoes it. The server's reading of the class's uses has none for Ben now.
  const undone = { ...given.next, passUndone: { [`${CLASS}__a1`]: { [BEN]: '2026-12-05T09:00:00.000Z' } } };
  const afterUndo = stored({ classState: undone, practicePasses: new Set(), at: '2026-12-05T09:30:00.000Z' });
  result = await runTeamsSync({ targets: linked(afterUndo.targets), ledger: result.ledger, adapter: gradebook, now: clock() });
  assert.equal(gradebook.cell(column, BEN), 0);
  // The old tab still holds Ben's pass and marks it, an hour after the undo.
  const oldTabTargets = built({ practicePasses: passesOf(BEN) });
  assert.ok(targetOf(oldTabTargets).excused.some((entry) => entry.studentId === BEN && entry.pass === true), 'the old tab marks the pass');
  for (const state of [afterUndo.next, undone]) {
    const oldTab = stored({ classState: state, targetsInput: oldTabTargets, activeUses: usesOf(new Set()), at: '2026-12-05T10:30:00.000Z' });
    assert.equal(rowOf(targetOf(oldTab.targets), BEN), null, 'no 100 from a pass that is no longer in use');
    assert.equal(oldTab.report.hundreds, 0);
    assert.equal(oldTab.next.passRaised?.[PRACTICE_KEY]?.[BEN], undefined, 'nothing new on record');
    result = await runTeamsSync({ targets: linked(oldTab.targets), ledger: result.ledger, adapter: gradebook, now: clock() });
    assert.equal(gradebook.cell(column, BEN), 0, 'the undo stands in TEAMS');
  }
  // An undo whose mark never reached the class (no passUndone): a grade on
  // record with no active use is undone all the same, never kept at 100.
  const unmarked = stored({ classState: given.next, targetsInput: oldTabTargets, activeUses: usesOf(new Set()) });
  assert.equal(rowOf(targetOf(unmarked.targets), BEN), null);
  assert.equal(unmarked.next.passRaised?.[PRACTICE_KEY]?.[BEN], undefined);
  // The same pass used again (a new active use): 100 again.
  const again = stored({ classState: afterUndo.next, practicePasses: passesOf(BEN), at: '2026-12-06T09:00:00.000Z' });
  assert.equal(rowOf(targetOf(again.targets), BEN).grade, 100);
});

test('the server reads which passes are in use: only active Practice Pass uses of this class, never a lock or another class\'s', () => {
  const use = (extra) => ({ rewardCode: 'practicePass', status: 'redeemed', studentId: ADA, classId: CLASS, assignmentId: 'a1', ...extra });
  const uses = teamsPracticePassActiveUses({
    classId: CLASS,
    redemptions: [
      use(), use({ studentId: BEN, status: undefined }), use({ studentId: CAL, status: 'reversed' }),
      use({ studentId: 'x', classId: 'other' }), use({ studentId: 'y', rewardCode: 'latePass' }),
      { kind: 'practicePassUseLock', status: 'use-lock', uses: 2 }, use({ studentId: 'z', status: 'use-lock' }), null,
    ],
  });
  assert.deepEqual([...uses].sort(), [`${ADA}\na1`, `${BEN}\na1`]);
  // The same rule as classPointRewards.mjs, for every status a document can carry.
  for (const status of ['redeemed', undefined, '', 'reversed', 'use-lock', 'other']) {
    const doc = use({ status });
    assert.equal(teamsPracticePassActiveUses({ classId: CLASS, redemptions: [doc] }).size === 1, isActivePracticePassRedemption(doc), String(status));
  }
  assert.equal(teamsPracticePassActiveUses({ classId: CLASS, redemptions: [use({ rewardCode: PRACTICE_PASS_REWARD_CODE })] }).size, 1);
});

// Review of #690, finding 3: Ben had 60 typed by hand in TEAMS, MathMaster
// has 40. The pass raised the cell to 100. An undo must not leave 40 there.
test('an undo never leaves the student below the TEAMS grade they had before the pass', async () => {
  const gradebook = teams();
  // Ben's own Practice is 0 in MathMaster; the first sync sends it.
  let result = await runTeamsSync({ targets: linked(stored().targets), ledger: {}, adapter: gradebook, now: clock() });
  const column = await practiceColumn(gradebook);
  gradebook.teacherEnter(column, BEN, 60);
  // The stored gradebook copy, as read after the teacher typed 60.
  const classState = { sections: [{ sectionRef: REF }], columnMap: { [`${PRACTICE_KEY}@${REF}`]: column } };
  const copies = { [REF]: { students: [{ sis: BEN, grades: { [column]: 60 } }] } };
  const given = stored({ classState, copies, practicePasses: passesOf(BEN) });
  assert.deepEqual(given.next.passRaised[PRACTICE_KEY][BEN], { g: 100, b: 60, at: '2026-12-04T15:00:00.000Z' });
  result = await runTeamsSync({ targets: linked(given.targets), ledger: result.ledger, adapter: gradebook, now: clock() });
  assert.equal(gradebook.cell(column, BEN), 100);
  const undone = { ...given.next, passUndone: { [`${CLASS}__a1`]: { [BEN]: '2026-12-05T09:00:00.000Z' } } };
  const after = stored({ classState: undone, practicePasses: new Set() });
  assert.deepEqual(after.next.passRaised[PRACTICE_KEY][BEN], { f: 60 }, 'a floor at the grade from before');
  assert.equal(rowOf(targetOf(after.targets), BEN).grade, 60);
  result = await runTeamsSync({ targets: linked(after.targets), ledger: result.ledger, adapter: gradebook, now: clock() });
  assert.equal(gradebook.cell(column, BEN), 60, 'back to the 60 TEAMS had, never MathMaster\'s 40 or 0');
  // A pass used again after the undo is a new pass: 100 again.
  const again = stored({ classState: after.next, practicePasses: passesOf(BEN), at: '2026-12-06T09:00:00.000Z' });
  assert.equal(rowOf(targetOf(again.targets), BEN).grade, 100);
  assert.deepEqual(again.next.passRaised[PRACTICE_KEY][BEN], { g: 100, b: 60, at: '2026-12-06T09:00:00.000Z' });
});

// --- Review of #690 (2): the record ------------------------------------------
const wholeTarget = (rows) => ({ key: WHOLE_KEY, closed: true, rows, excused: [] });
const applyWhole = ({ classState = {}, rows, copies = {}, at = '2026-12-04T15:00:00.000Z', activeUses = usesOf(passesOf(ADA)), targets = null }) => applyTeamsPracticePassGrades({
  classId: CLASS, classState, targets: targets || [wholeTarget(rows)], activeUses, copies, at,
});

// Finding 3: a whole-lesson pass grade that rises again keeps the undo's floor.
test('a whole-lesson pass grade that rises keeps the TEAMS grade from before the first pass as the undo\'s floor', () => {
  const classState = { sections: [{ sectionRef: REF }], columnMap: { [`${WHOLE_KEY}@${REF}`]: 'col' } };
  const copies = { [REF]: { students: [{ sis: ADA, grades: { col: 55 } }] } };
  const first = applyWhole({ classState, copies, rows: [{ studentId: ADA, sisStudentId: ADA, grade: 50, passGrade: 75 }] });
  assert.deepEqual(first.passRaised[WHOLE_KEY][ADA], { g: 75, b: 55, at: '2026-12-04T15:00:00.000Z' });
  // More work done: 60 of her own, 85 with Practice at 100. The copies are not read again.
  const next = { ...classState, passRaised: first.passRaised };
  const risen = applyWhole({ classState: next, rows: [{ studentId: ADA, sisStudentId: ADA, grade: 60, passGrade: 85 }], at: '2026-12-05T15:00:00.000Z' });
  assert.equal(rowOf(risen.targets[0], ADA).grade, 85);
  assert.deepEqual(risen.passRaised[WHOLE_KEY][ADA], { g: 85, b: 55, at: '2026-12-05T15:00:00.000Z' }, 'b is still the 55 TEAMS had before the pass');
  // The undo then holds her at 60 (her own), never below the 55.
  const undone = applyWhole({ classState: { ...next, passRaised: risen.passRaised }, rows: [{ studentId: ADA, sisStudentId: ADA, grade: 40 }], activeUses: usesOf(new Set()) });
  assert.deepEqual(undone.passRaised[WHOLE_KEY][ADA], { f: 55 });
  assert.equal(rowOf(undone.targets[0], ADA).grade, 55);
});

// Finding 9 (nit): no stored copy of TEAMS to read: the floor is the student's own grade then.
test('with no stored copy of TEAMS, the undo\'s floor is the student\'s own grade when the pass was given', () => {
  const given = applyWhole({ rows: [{ studentId: ADA, sisStudentId: ADA, grade: 50, passGrade: 75 }] });
  assert.deepEqual(given.passRaised[WHOLE_KEY][ADA], { g: 75, b: 50, at: '2026-12-04T15:00:00.000Z' });
  const undone = applyWhole({ classState: { passRaised: given.passRaised }, rows: [{ studentId: ADA, sisStudentId: ADA, grade: 30 }], activeUses: usesOf(new Set()) });
  assert.equal(rowOf(undone.targets[0], ADA).grade, 50, 'never below the 50 she had');
  // A copy that was read and shows a blank cell: TEAMS had nothing, so no floor.
  const classState = { sections: [{ sectionRef: REF }], columnMap: { [`${WHOLE_KEY}@${REF}`]: 'col' } };
  const blank = applyWhole({ classState, copies: { [REF]: { students: [{ sis: ADA, grades: {} }] } }, rows: [{ studentId: ADA, sisStudentId: ADA, grade: 50, passGrade: 75 }] });
  assert.equal(blank.passRaised[WHOLE_KEY][ADA].b, null);
});

// Finding 4: two publishes at once each write only the entries they changed.
test('two publishes at once never overwrite each other\'s record entries', () => {
  const start = { passRaised: { [PRACTICE_KEY]: { [CAL]: { g: 100, b: null, at: '2026-12-01T00:00:00.000Z' } } } };
  const both = usesOf(passesOf(ADA, BEN, CAL));
  const target = (who) => [{ key: PRACTICE_KEY, closed: true, rows: [], excused: [...who, CAL].map((id) => ({ studentId: id, sisStudentId: id, reason: 'Practice Pass', pass: true })) }];
  // Each read the class before the other wrote: one sees Ada's new pass, the other Ben's.
  const a = applyTeamsPracticePassGrades({ classId: CLASS, classState: start, targets: target([ADA]), activeUses: both, at: 'A' });
  const b = applyTeamsPracticePassGrades({ classId: CLASS, classState: start, targets: target([BEN]), activeUses: both, at: 'B' });
  assert.deepEqual(a.passRaisedChanges, [{ targetKey: PRACTICE_KEY, studentId: ADA, entry: { g: 100, b: null, at: 'A' } }]);
  assert.deepEqual(b.passRaisedChanges, [{ targetKey: PRACTICE_KEY, studentId: BEN, entry: { g: 100, b: null, at: 'B' } }]);
  // Written as the publish writes them (FieldPath passRaised.<key>.<student>), in either order.
  const write = (doc, changes) => {
    const next = structuredClone(doc);
    changes.forEach(({ targetKey, studentId, entry }) => {
      next.passRaised[targetKey] ||= {};
      if (entry) next.passRaised[targetKey][studentId] = entry; else delete next.passRaised[targetKey][studentId];
    });
    return next;
  };
  for (const order of [[a, b], [b, a]]) {
    const end = write(write(start, order[0].passRaisedChanges), order[1].passRaisedChanges);
    assert.deepEqual(Object.keys(end.passRaised[PRACTICE_KEY]).sort(), [ADA, BEN, CAL].sort(), 'nobody\'s entry is lost');
  }
  // A removal is one entry too.
  const zero = applyTeamsPracticePassGrades({ classId: CLASS, classState: start, targets: [{ key: PRACTICE_KEY, closed: true, rows: [], excused: [{ studentId: CAL, sisStudentId: CAL, reason: 'Practice Pass', verdict: true }] }], activeUses: both });
  assert.deepEqual(zero.passRaisedChanges, [{ targetKey: PRACTICE_KEY, studentId: CAL, entry: null }]);
});

// Finding 8: a full record.
test('a full record: entries of targets no longer published go first; past that no 100 is given, the teacher is told, and the student is warned', () => {
  const filler = (key, count) => ({ [key]: Object.fromEntries(Array.from({ length: count }, (_, index) => [`s${String(index).padStart(6, '0')}`, { g: 100, b: 40, at: '2026-12-01T00:00:00.000Z' }])) });
  const OLD = `${CLASS}__old__practice`;
  const per = JSON.stringify({ s000000: { g: 100, b: 40, at: '2026-12-01T00:00:00.000Z' } }).length;
  const count = Math.ceil(200000 / (per - 2)) + 5;
  const practiceTarget = [{ key: PRACTICE_KEY, closed: true, rows: [], excused: [{ studentId: ADA, sisStudentId: ADA, reason: 'Practice Pass', pass: true }] }];
  // Full of a lesson this publish no longer sends: those entries go, and Ada gets her 100.
  const stale = { passRaised: filler(OLD, count) };
  assert.equal(teamsPracticePassRecordFull(stale), true);
  const pruned = applyTeamsPracticePassGrades({ classId: CLASS, classState: stale, targets: practiceTarget, activeUses: usesOf(passesOf(ADA)) });
  assert.equal(pruned.recordFull, 0);
  assert.equal(rowOf(pruned.targets[0], ADA).grade, 100);
  assert.equal(pruned.passRaised[OLD], undefined);
  assert.ok(pruned.passRaisedChanges.some((change) => change.targetKey === OLD && change.entry === null), 'the removals are written');
  // Full of lessons still sent: nothing is dropped, Ada stays excused, and it is counted.
  const full = { passRaised: filler(PRACTICE_KEY, count) };
  const refused = applyTeamsPracticePassGrades({ classId: CLASS, classState: full, targets: practiceTarget, activeUses: usesOf(passesOf(ADA)) });
  assert.equal(refused.recordFull, 1);
  assert.equal(rowOf(refused.targets[0], ADA), null);
  assert.deepEqual(refused.passRaisedChanges, [], 'nothing is written: no entry of a lesson still sent is dropped');
  // The student's check says so before the pass is spent, never "will count as 100".
  const effect = practicePassTeamsEffect({ classId: CLASS, classState: { sections: [{ sectionRef: REF }], ...full }, assignmentId: 'a1' });
  assert.equal(effect.effect, PRACTICE_PASS_TEAMS_EFFECTS.RECORD_FULL);
  assert.equal(effect.counts, false);
  assert.match(effect.sentence, /cannot put 100 in TEAMS/);
  assert.equal(practicePassTeamsEffect({ classId: CLASS, classState: { sections: [{ sectionRef: REF }] }, assignmentId: 'a1' }).counts, true);
  // The wallet says it as a warning, before anything is spent.
  const plan = describePracticePassUse({ wallet: { payment: 'pass', practicePasses: { count: 2 }, classPoints: { balance: 0 } }, assignmentTitle: 'Lesson 1', teams: effect });
  assert.equal(plan.warning, effect.sentence);
  assert.ok(!plan.effects.some((line) => /count as 100/.test(line)), 'never "will count as 100"');
});

// Finding 7: decision C's limit applies in every class, so its control is
// beside the class's rewards, which every class has, not only in the TEAMS mirror.
test('the Practice Pass limit can be set for every class, beside its rewards, linked to TEAMS or not', () => {
  const workspace = executableSource(readFileSync('src/app/teacher/TeacherWorkspace.jsx', 'utf8'));
  const rewards = region(workspace, '<section aria-label="Class rewards"', '</section>', 'class rewards');
  assert.match(rewards, /<PracticePassLimitSetting\s+classId=\{activeClass\.classId\}/);
  // The section is shown for any class in the workspace: no TEAMS link is asked for.
  const gate = workspace.slice(workspace.lastIndexOf('{', workspace.indexOf('<section aria-label="Class rewards"')), workspace.indexOf('<section aria-label="Class rewards"'));
  assert.match(gate, /^\{teacherTab === 'classesWorkspace' && activeClass\.classId && \(\s*$/);
  assert.doesNotMatch(gate, /sections|teams/i);
  const control = executableSource(readFileSync('src/components/rewards/PracticePassLimitSetting.jsx', 'utf8'));
  assert.match(control, /getTeamsSyncState\(\{ classId \}\)/, 'reads the setting for any class');
  assert.match(control, /setTeamsSyncPracticePass\(\{ classId, limit: next \}\)/, 'saves the limit alone');
  assert.doesNotMatch(control, /grade:/, 'what a pass gives in TEAMS stays in the TEAMS mirror');
  assert.match(readFileSync('src/app/lazyScreens.js', 'utf8'), /export const PracticePassLimitSetting = teacherPanel\(\(\) => import\('\.\.\/components\/rewards\/PracticePassLimitSetting\.jsx'\)\);/);
  // The server keeps the limit on the class's TEAMS sync record, which a class not linked to TEAMS may have too.
  assert.deepEqual(normalizeTeamsPracticePassRequest({ limit: 5 }), { practicePassLimit: 5 });
  assert.equal(practicePassTeamsEffect({ classId: CLASS, classState: { practicePassLimit: 5 }, assignmentId: 'a1' }).effect, PRACTICE_PASS_TEAMS_EFFECTS.NOT_LINKED, 'a limit alone does not make a class linked');
  assert.match(practicePassLimitSavedText('P2', 2), /a student may use 2 Practice Passes in one marking period/);
  assert.match(practicePassLimitSavedText('P2', 0), /any number/);
});

test('the mirror does not count a pass as "changed in MathMaster since": the grade built in the browser is before the pass', () => {
  const targets = built({ practicePasses: passesOf(ADA) });
  const cells = [[ADA, ADA, 'verified', 100, 100, 'Practice Pass'], [BEN, BEN, 'verified', 0, 0, '']];
  const view = buildTeamsMirrorView({
    sections: [{ sectionRef: REF, readAt: '2026-12-04T16:00:00Z', mirror: { lessons: [{ targetKey: PRACTICE_KEY, name: 'Lesson 1 - Practice', columnId: 'col1', cells }] } }],
    targets,
  });
  assert.equal(view.lessons.find((entry) => entry.targetKey === PRACTICE_KEY).changedSince, 0);
  assert.equal(view.grids[0].rows.find((row) => row.sis === ADA).cells.find(Boolean).practicePass, true);
  // A lesson sent as one grade: the browser builds the student's own 50, the
  // server stored 75 with the pass. That is not a change since the reading;
  // a grade that really moved (Ben's) still is.
  const wholeTargets = [{ key: WHOLE_KEY, name: 'Lesson 1', dueDate: '2026-11-20', rows: [{ studentId: ADA, sisStudentId: ADA, grade: 50, passGrade: 75 }, { studentId: BEN, sisStudentId: BEN, grade: 30 }] }];
  const wholeCells = [[ADA, ADA, 'verified', 75, 75, 'Practice Pass: Practice counted as 100, from 50'], [BEN, BEN, 'verified', 25, 25, '']];
  const whole = buildTeamsMirrorView({
    sections: [{ sectionRef: REF, readAt: '2026-12-04T16:00:00Z', mirror: { lessons: [{ targetKey: WHOLE_KEY, name: 'Lesson 1', columnId: 'col2', cells: wholeCells }] } }],
    targets: wholeTargets,
  });
  assert.equal(whole.lessons.find((entry) => entry.targetKey === WHOLE_KEY).changedSince, 1, 'only Ben\'s');
  assert.match(describeMirrorCell(wholeCells[0]).words, /Practice Pass: Practice counted as 100, from 50/);
});

test('a pass is not make-up work: its 100 raises no other grade through a make-up rule', () => {
  const { targets } = stored({ practicePasses: passesOf(ADA) });
  const targetMap = new Map(targets.map((target) => [target.key, target]));
  const rule = { effect: 'raise', cap: 70, options: [{ assignmentId: 'a1', section: 'practice' }] };
  // (Make-up rules phase 3 gave the answer more fields: which options were
  // used, how many are done and needed. What a pass may not change is the
  // score and whether it is final, so those two are what is checked.)
  const scoreOf = (args) => { const { final, score } = teamsMakeupOptionScore(args); return { final, score }; };
  assert.deepEqual(scoreOf({ classId: CLASS, rule, targetOf: targetMap, studentId: ADA }), { final: false, score: null });
  // Ben did the Practice himself: his own score is his make-up score, as before.
  assert.deepEqual(scoreOf({ classId: CLASS, rule, targetOf: targetMap, studentId: BEN }), { final: true, score: 0 });
  // A lesson sent as one grade counts as the student's own grade, without the pass.
  const whole = new Map([[WHOLE_KEY, { key: WHOLE_KEY, closed: true, rows: [{ studentId: ADA, sisStudentId: ADA, grade: 75, pass: true, passFrom: 50 }] }]]);
  assert.deepEqual(scoreOf({ classId: CLASS, rule: { ...rule, options: [{ assignmentId: 'a1', section: '' }] }, targetOf: whole, studentId: ADA }), { final: true, score: 50 });
  // And with several options, the pass still is no score: Ada's raise comes from nothing.
  const two = { ...rule, options: [{ assignmentId: 'a1', section: 'practice' }, { assignmentId: 'a9', section: '' }] };
  assert.deepEqual(teamsMakeupOptionScore({ classId: CLASS, rule: two, targetOf: targetMap, studentId: ADA }).used, []);
});

// --- The student's card ------------------------------------------------------
const cardFor = ({ targets, grades = {}, columns = [], average = 80 }) => {
  const copy = {
    version: TEAMS_COPY_VERSION, sectionRef: REF, readAt: '2026-12-04T16:00:00.000Z', markingPeriod: MP, averagesRead: true,
    columns: [{ id: 'T', name: 'Unit Test', category: 'Test', markingPeriod: MP, assignedDate: '2026-11-12', dueDate: '2026-11-12', count: 1, max: 100, source: 'teams', lessonKey: '' }, ...columns],
    students: [{ sis: ADA, average, grades: { T: 80, ...grades } }],
  };
  const plan = planMyTeamsGrades({
    student: { studentId: ADA, sisStudentId: ADA, createdAt: '2026-08-13T14:00:00Z' }, classId: CLASS, className: 'Algebra I',
    classState: { sections: [{ sectionRef: REF, label: '' }], matchesReviewedAt: '2026-12-01T00:00:00Z' }, copies: [{ sectionRef: REF, copy }], targets, now: CLOSED,
  });
  return plan.finish({}).classes[0];
};
const practiceColumnOf = (extra = {}) => ({
  id: 'P', name: 'Lesson 1 - Practice', category: 'Daily', markingPeriod: MP, assignedDate: '2026-11-20', dueDate: '2026-11-20', count: 1, max: 100, source: 'created', lessonKey: PRACTICE_KEY, ...extra,
});

test('the student\'s card: a pass\'s 100 is simply a grade of 100, and nothing more is offered on it', () => {
  const targets = stored({ practicePasses: passesOf(ADA) }).targets.filter((target) => target.key === PRACTICE_KEY);
  // In TEAMS already: Daily 100, Test 80 → 0.6 × 100 + 0.4 × 80 = 92.
  const inTeams = cardFor({ targets, grades: { P: 100 }, columns: [practiceColumnOf()], average: 92 });
  const item = inTeams.items.find((entry) => entry.name === 'Lesson 1 - Practice');
  assert.equal(item.score, 100);
  assert.equal(item.status, MY_TEAMS_STATUS.GRADED);
  assert.equal(item.whatIf, null, 'no what-if box');
  assert.equal(item.makeup, null);
  assert.equal(inTeams.projected.value, 92);
  assert.ok(!inTeams.moves.some((move) => move.raises.some((raise) => raise.key === item.key)), 'no step for it');

  // Not in TEAMS yet: it is counted in the projected average as 100, and still offers nothing.
  const waiting = cardFor({ targets, columns: [practiceColumnOf()] });
  const pending = waiting.items.find((entry) => entry.name === 'Lesson 1 - Practice');
  assert.equal(pending.status, MY_TEAMS_STATUS.TURNED_IN_NOT_IN_TEAMS);
  assert.equal(pending.score, 100);
  assert.equal(pending.whatIf, null);
  assert.equal(waiting.projected.value, 92);
});

test('the student\'s card: a pass on a lesson that is still open is excused until it closes, with no what-if and no step', () => {
  const open = lesson({ dueAt: '2026-12-10T23:59:00Z', lateDueAt: '2026-12-11T23:59:00Z' });
  const targets = stored({ assignments: [open], practicePasses: passesOf(ADA) }).targets.filter((target) => target.key === PRACTICE_KEY);
  assert.equal(targets[0].closed, false);
  const card = cardFor({ targets, columns: [practiceColumnOf({ dueDate: '2026-12-10', count: 0 })] });
  const item = card.items.find((entry) => entry.name === 'Lesson 1 - Practice');
  assert.equal(item.status, MY_TEAMS_STATUS.EXCUSED, 'no 100 is sent before the lesson closes (review of #690)');
  assert.equal(item.whatIf, null, 'an open lesson usually offers 0 to 100; a pass has nothing left to earn');
  assert.ok(!card.moves.some((move) => move.raises.some((raise) => raise.key === item.key)));
  // Ben, with no pass, on the same open lesson: his what-if is offered as before.
  const benTargets = stored({ assignments: [open] }).targets.filter((target) => target.key === PRACTICE_KEY).map((target) => ({ ...target, rows: target.rows.filter((row) => row.studentId === BEN).map((row) => ({ ...row, studentId: ADA, sisStudentId: ADA })) }));
  const other = cardFor({ targets: benTargets, columns: [practiceColumnOf({ dueDate: '2026-12-10', count: 0 })] }).items.find((entry) => entry.name === 'Lesson 1 - Practice');
  assert.deepEqual(other.whatIf, { min: 0, max: 100 });
});

// --- The teacher's switch ----------------------------------------------------
test('the teacher\'s setting: 100 or excused, and a limit from 0 (none) to 50; anything else is refused', () => {
  assert.deepEqual(normalizeTeamsPracticePassRequest({ grade: 'excused' }), { practicePassGrade: 'excused' });
  assert.deepEqual(normalizeTeamsPracticePassRequest({ grade: 'hundred', limit: 5 }), { practicePassGrade: 'hundred', practicePassLimit: 5 });
  assert.deepEqual(normalizeTeamsPracticePassRequest({ limit: 0 }), { practicePassLimit: 0 });
  for (const bad of [{}, { grade: '100' }, { grade: 'none' }, { limit: -1 }, { limit: 1.5 }, { limit: 51 }, { limit: 'many' }]) {
    assert.throws(() => normalizeTeamsPracticePassRequest(bad), TeamsPracticePassError, JSON.stringify(bad));
  }
  assert.equal(PRACTICE_PASS_DEFAULT_LIMIT, 3);
  assert.equal(practicePassLimit({}), 3);
  assert.equal(practicePassLimit({ practicePassLimit: 0 }), 0);
  assert.equal(practicePassLimit({ practicePassLimit: 7 }), 7);
  assert.equal(practicePassLimit({ practicePassLimit: '7' }), 3, 'only a stored whole number counts');
  assert.deepEqual(teamsPracticePassState({ practicePassGrade: 'excused', practicePassLimit: 2, practicePassUpdatedAt: '2026-12-04T00:00:00Z' }), { grade: 'excused', limit: 2, at: '2026-12-04T00:00:00Z' });
  assert.deepEqual(teamsPracticePassState(null), { grade: 'hundred', limit: 3, at: null });
  // The screen's reading of it, and what saving says.
  assert.deepEqual(practicePassSetting(undefined), { grade: 'hundred', limit: 3 }, 'an older server sends no setting');
  assert.match(practicePassSavedText('P1', { grade: 'hundred', limit: 3 }), /puts 100 on that Practice in TEAMS.*passes already used.*3 in one marking period/);
  assert.match(practicePassSavedText('P1', { grade: 'excused', limit: 0 }), /sends no grade to TEAMS.*A 100 already in TEAMS stays there until you clear it in TEAMS.*any number/);
});

test('the callable is the class teacher\'s, changes only the two settings, and both readers answer the setting', () => {
  const callable = executableSource(topLevelDeclaration(functionsBackendSource(), 'exports.setTeamsSyncPracticePass'));
  assert.match(callable, /await requireTeacher\(request\);/);
  assert.match(callable, /const authority = await gradeTransferClassAuthority\(db, request, request\.data\?\.classId\);/);
  assert.ok(callable.indexOf('gradeTransferClassAuthority(') < callable.indexOf('runTransaction('), 'authorized before anything is read or written');
  assert.match(callable, /asked = module\.normalizeTeamsPracticePassRequest\(request\.data \|\| \{\}\);/);
  assert.match(callable, /db\.collection\("teamsSyncClasses"\)\.doc\(authority\.classId\)/);
  assert.match(callable, /transaction\.set\(ref, \{\s*classId: authority\.classId, \.\.\.asked, practicePassUpdatedAt: at, practicePassUpdatedBy: authority\.email,/);
  assert.match(callable, /\{ merge: true \}/, 'nothing else on the class is replaced');
  assert.doesNotMatch(callable, /teamsSyncTargets|teamsSyncLedger/, 'nothing is sent or published from here');
  for (const reader of ['exports.getTeamsSyncMirror', 'exports.getTeamsSyncState']) {
    assert.match(executableSource(topLevelDeclaration(functionsBackendSource(), reader)), /practicePass: module\.teamsPracticePassState\(classState\),/, reader);
  }
  // The one place a pass becomes a grade is the publish both ways go through.
  const write = executableSource(functionsDeclaration('writeTeamsSyncTargets'));
  assert.match(write, /module\.applyTeamsPracticePassGrades\(\{ classId, classState, targets: normalized, activeUses, reviews, copies: copiesFor\(passCopySections\), at: new Date\(\)\.toISOString\(\) \}\)/);
  // Which passes are in use is read on the server, never taken from the
  // browser (review of #690 (2), finding 1): one query for the class's uses.
  assert.match(write, /db\.collection\("classPointRewardRedemptions"\)\.where\("classId", "==", classId\)\.get\(\),\s*\]\);\s*const activeUses = module\.teamsPracticePassActiveUses\(\{ classId, redemptions: redemptions\.docs\.map\(\(entry\) => entry\.data\(\)\) \}\);/);
  // The record of grades passes gave is stored only when it changed, entry by
  // entry, so two publishes at once never overwrite each other's (finding 4).
  assert.match(write, /\.\.\.\(passes\.passRaisedChanged \? \[\(batch\) => batch\.update\(classRef, \.\.\.passes\.passRaisedChanges\.flatMap\(\(change\) => \[\s*new FieldPath\("passRaised", change\.targetKey, change\.studentId\),\s*change\.entry \? teamsSyncPlain\(change\.entry\) : FieldValue\.delete\(\),\s*\]\)\)\] : \[\]\),/);
  assert.doesNotMatch(write, /passRaised: teamsSyncPlain\(passes\.passRaised\)/, 'the map is never replaced whole');
  assert.match(write, /const passCopySections = module\.teamsPracticePassCopySections\(\{ classId, classState, targets: normalized, activeUses \}\);/);
  // The teacher's undo marks the class's TEAMS document, only when it exists.
  const undo = executableSource(region(withoutDistrictStamp(readFileSync('functions/shared/rewardActionStore.mjs', 'utf8')), 'export async function undoPracticePassRedemption(', 'export async function awardRewardGrant(', 'undo'));
  assert.match(undo, /if \(teamsClassSnap\.exists && undoneAssignment && studentId\) \{\s*transaction\.set\(teamsClassRef, \{ passUndone: \{ \[`\$\{classId\}__\$\{undoneAssignment\}`\]: \{ \[studentId\]: at \} \} \}, \{ merge: true \}\);/);
  assert.ok(undo.indexOf('transaction.get(teamsClassRef)') < undo.indexOf('transaction.set('), 'read before any write');
  assert.equal(server.applyTeamsPracticePassGrades, applyTeamsPracticePassGrades);
});

test('"will a pass here change my TEAMS grade?": only when the class is linked, gives 100, and counts this Practice', () => {
  const sections = [{ sectionRef: REF }];
  const effect = (classState, assignmentId = 'a1') => practicePassTeamsEffect({ classId: CLASS, classState, assignmentId });
  assert.deepEqual(effect({ sections }), { effect: PRACTICE_PASS_TEAMS_EFFECTS.HUNDRED, counts: true, sentence: 'In TEAMS this Practice will count as 100 once it is closed.' });
  assert.equal(effect({}).effect, PRACTICE_PASS_TEAMS_EFFECTS.NOT_LINKED);
  assert.equal(effect(null).counts, false);
  assert.equal(effect({ sections, practicePassGrade: 'excused' }).effect, PRACTICE_PASS_TEAMS_EFFECTS.EXCUSED);
  const notCounted = (state) => {
    const answer = effect({ sections, ...state });
    assert.equal(answer.effect, PRACTICE_PASS_TEAMS_EFFECTS.NOT_COUNTED, JSON.stringify(state));
    assert.equal(answer.counts, false);
    assert.equal(answer.sentence, 'This Practice does not count in TEAMS. A pass here will not change your TEAMS grade.');
  };
  notCounted({ routes: { [PRACTICE_KEY]: { post: 'none' } } });
  notCounted({ routes: { [PRACTICE_KEY]: { post: 'zero' } } });
  notCounted({ routes: { [WHOLE_KEY]: { post: 'none' } } });
  notCounted({ removals: { [PRACTICE_KEY]: { requestedAt: '2026-12-01' } } });
  notCounted({ selection: { mode: 'chosen', targetKeys: [`${CLASS}__a1__dol`] } });
  // Another lesson's route, or a choice that includes this Practice, changes nothing.
  assert.equal(effect({ sections, routes: { [`${CLASS}__a2__practice`]: { post: 'none' } } }).counts, true);
  assert.equal(effect({ sections, selection: { mode: 'chosen', targetKeys: [PRACTICE_KEY] } }).counts, true);
  assert.equal(effect({ sections, selection: { mode: 'all', targetKeys: [] } }).counts, true);
});
