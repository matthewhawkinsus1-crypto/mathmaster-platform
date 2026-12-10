// A student's own TEAMS grades (owner 2026-12-02/03): the callables
// getMyTeamsGrades and requestMyTeamsSend.
//
//   functions/shared/myTeamsGrades.mjs   the rules (pure)
//   functions/lib/myTeamsGrades.js       what is read and written
//   functions/shared/teamsSyncServer.mjs "lock it in": the request, and how
//                                        the teacher's sync puts it first
//
// Synthetic students and grades throughout.
import assert from 'node:assert/strict';
import test from 'node:test';
import { createRequire } from 'node:module';

import * as model from '../../functions/shared/myTeamsGrades.mjs';
import * as server from '../../functions/shared/teamsSyncServer.mjs';
import * as districtIds from '../../functions/shared/studentDistrictId.mjs';
import * as recoveryPolicy from '../../functions/shared/recoveryPolicy.mjs';
import * as testCyclePolicy from '../../functions/shared/testCyclePolicy.mjs';
import { TEAMS_COPY_VERSION, serializeTeamsGradebookCopy } from '../../functions/shared/teamsGradebookCopy.mjs';
import { buildTransferUnit } from '../../src/platform/gradeTransfer/gradeTransferModel.js';
import { TEAMS_ITEM_STATUS, normalizeMyTeamsGrades, normalizeMyTeamsItem } from '../../src/platform/student/myTeamsGrades.js';
import { createTeamsTestGradebook } from './helpers/teamsTestGradebook.mjs';
import { functionsDeclaration } from './helpers/functionsBackendSource.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

const require = createRequire(import.meta.url);
const lib = require('../../functions/lib/myTeamsGrades.js');
const modules = { model, districtIds, server, recoveryPolicy, testCyclePolicy };

const { MY_TEAMS_STATUS: STATUS, planMyTeamsGrades, teamsAverageOf } = model;

const CLASS = 'alg1p1';
const SECTION = '15001/05';
const NOW = Date.parse('2026-12-03T18:00:00Z');
const ADA = { studentId: 'u-ada', sisStudentId: '150001', createdAt: '2026-08-13T14:00:00Z' };
const BEN = { studentId: 'u-ben', sisStudentId: '150002', createdAt: '2026-08-13T14:00:00Z' };

const column = (id, name, category, dueDate, extra = {}) => ({
  id, name, category, markingPeriod: '3', assignedDate: dueDate, dueDate, count: 1, max: 100, source: 'teams', lessonKey: '', ...extra,
});
const DOL = `${CLASS}__a1__dol`;
const WARMUP = `${CLASS}__a1__warmup`;
const PRACTICE = `${CLASS}__a2__practice`;
const TEST = `${CLASS}__t1`;
const copyOf = (overrides = {}) => ({
  version: TEAMS_COPY_VERSION,
  sectionRef: SECTION,
  readAt: '2026-12-03T12:00:00.000Z',
  markingPeriod: '3',
  averagesRead: true,
  columns: [
    column('A', 'Quiz 1', 'Daily', '2026-11-10'),
    column('B', 'Unit Test', 'Test', '2026-11-12'),
    column('C', 'Notebook check', 'Daily', '2026-11-14'),
    column('D', 'Not graded by anyone', 'Daily', '2026-11-15'),
    column('E', 'Project', 'Daily', '2026-12-20'),
    column('F', 'Field day', 'Daily', '2026-11-16'),
    column('G', 'Lesson 1 - DOL', 'Daily', '2026-11-13', { source: 'matched', lessonKey: DOL }),
    column('H', 'Lesson 1 - Warm-Up', 'Daily', '2026-11-13', { source: 'created', lessonKey: WARMUP }),
  ],
  students: [
    // Ada: Daily (60 + 50) / 200 = 55, Test 80 → 0.6 × 55 + 0.4 × 80 = 65.
    { sis: ADA.sisStudentId, average: 65, grades: { A: 60, B: 80, F: 'EX', H: 50 } },
    { sis: BEN.sisStudentId, average: 93, grades: { A: 90, B: 95, C: 100, G: 91, H: 92 } },
  ],
  ...overrides,
});
const person = (student, extra = {}) => ({ studentId: student.studentId, sisStudentId: student.sisStudentId, ...extra });
// An open lesson is due after NOW: the card treats one past its due date as
// closed, whatever a stale `closed` flag says (review of #686, 2026-12-04).
const target = (key, name, category, rows = [], extra = {}) => ({
  key, classId: CLASS, name, category, assignedDate: '2026-11-12', dueDate: extra.closed === false ? '2026-12-10' : '2026-11-13', closed: true, countedWeight: 1,
  rows, withheld: [], excused: [], unresolved: [], ...extra,
});
const targetsOf = () => [
  target(DOL, 'Lesson 1 - DOL', 'Daily', [person(ADA, { grade: 88 }), person(BEN, { grade: 91 })]),
  target(WARMUP, 'Lesson 1 - Warm-Up', 'Daily', [person(ADA, { grade: 50 }), person(BEN, { grade: 92 })]),
  target(PRACTICE, 'Lesson 2 - Practice', 'Daily', [person(ADA, { grade: 75 })], { dueDate: '2026-11-20' }),
];
const classStateOf = (extra = {}) => ({ sections: [{ sectionRef: SECTION, label: '' }], matchesReviewedAt: '2026-12-01T00:00:00Z', ...extra });
const CAPS = { a1: { retest: null, recovery: { warmup: 85, dol: 90 } }, t1: { retest: 70, recovery: { warmup: 85, dol: 90 } } };

const answerFor = (student = ADA, { copy = copyOf(), targets = targetsOf(), classState = classStateOf(), now = NOW, caps = CAPS, whatIfScores = null } = {}) => {
  const plan = planMyTeamsGrades({ student, classId: CLASS, className: 'Algebra 1, Period 1', classState, copies: [{ sectionRef: SECTION, copy }], targets, now });
  return plan.nothing ? plan : plan.finish(caps, whatIfScores ? { whatIfScores } : {}).classes[0];
};
const itemOf = (answer, name) => answer.items.find((item) => item.name === name);

test('the average is TEAMS\'s own, and the answer has exactly the agreed shape', () => {
  const answer = answerFor();
  // `possible`, `moves`, `paths`, `goals` and `sandboxWarning`: the student's
  // next steps and the sandbox (owner 2026-12-04, tests/platform/myTeamsMoves.test.mjs).
  assert.deepEqual(Object.keys(answer), ['classId', 'className', 'markingPeriod', 'asOf', 'average', 'projected', 'possible', 'moves', 'paths', 'goals', 'sandboxWarning', 'items']);
  assert.equal(answer.classId, CLASS);
  assert.equal(answer.className, 'Algebra 1, Period 1');
  assert.equal(answer.markingPeriod, '3');
  assert.equal(answer.asOf, '2026-12-03T12:00:00.000Z');
  assert.equal(answer.average, 65);
  // TEAMS's number even when the arithmetic here would give another.
  assert.equal(answerFor(ADA, { copy: copyOf({ students: [{ sis: ADA.sisStudentId, average: 71, grades: { A: 60, B: 80 } }] }) }).average, 71);
  // "NG" (no grades) is no average, never a 0.
  assert.equal(answerFor(ADA, { copy: copyOf({ students: [{ sis: ADA.sisStudentId, average: 'NG', grades: {} }] }) }).average, null);
  for (const item of answer.items) {
    assert.deepEqual(Object.keys(item), ['key', 'name', 'category', 'dueDate', 'max', 'score', 'status', 'counts', 'source', 'open', 'makeup', 'reopened', 'whatIf', 'sandbox', 'impact', 'sendRequest']);
    assert.deepEqual(Object.keys(item.sendRequest), ['canRequest', 'status', 'requestedAt', 'sentAt', 'reason']);
    assert.ok(Object.values(STATUS).includes(item.status));
    assert.ok(['mathmaster', 'teams'].includes(item.source));
    assert.equal(item.reopened, null, 'reopening (step 6) is not built: never a window');
    assert.ok(item.impact >= 0);
  }
  assert.equal(new Set(answer.items.map((item) => item.key)).size, answer.items.length, 'keys are unique');
});

test('the student app reads the answer without dropping anything', () => {
  // The client's own reader (src/platform/student/myTeamsGrades.js): what it
  // would drop as malformed is a contract break. Every status the server can
  // send is one the client knows.
  assert.deepEqual(Object.values(TEAMS_ITEM_STATUS).sort(), Object.values(STATUS).sort());
  const answer = answerFor(ADA, { whatIfScores: { [`teams|${SECTION}|E`]: 90 } });
  const read = normalizeMyTeamsGrades({ classes: [answer] }).classes[0];
  assert.equal(read.items.length, answer.items.length);
  assert.equal(read.average, 65);
  assert.deepEqual(read.projected, answer.projected);
  assert.deepEqual(read.whatIf, answer.whatIf);
  answer.items.forEach((item, index) => {
    const seen = read.items[index];
    for (const field of ['key', 'name', 'category', 'dueDate', 'max', 'score', 'status', 'counts', 'source', 'open', 'makeup', 'whatIf', 'impact', 'sendRequest']) {
      assert.deepEqual(seen[field], item[field], `${item.name}: ${field}`);
    }
    assert.deepEqual(normalizeMyTeamsItem(item), seen);
  });
});

test('each grade says where it stands: graded, a code, missing, turned in, not counted, not due', () => {
  const answer = answerFor();
  const quiz = itemOf(answer, 'Quiz 1');
  assert.deepEqual([quiz.status, quiz.score, quiz.counts, quiz.source, quiz.open], [STATUS.GRADED, 60, true, 'teams', null]);
  // A code the teacher typed is not missing.
  const field = itemOf(answer, 'Field day');
  assert.deepEqual([field.status, field.score, field.counts], [STATUS.EXCUSED, 'EX', false]);
  // Only EX, in any letter case, is excused. Another code is shown as itself.
  const coded = (code) => itemOf(answerFor(ADA, { copy: copyOf({ students: [{ sis: ADA.sisStudentId, average: 65, grades: { A: 60, B: 80, F: code, H: 50 } }, copyOf().students[1]] }) }), 'Field day');
  assert.deepEqual([coded('ex').status, coded('ex').score], [STATUS.EXCUSED, 'ex']);
  for (const code of ['INC', 'NG', 'M', 'EXC']) {
    const item = coded(code);
    assert.deepEqual([item.status, item.score, item.counts, item.whatIf, item.impact, item.makeup], ['teacherCode', code, false, null, 0, null], code);
  }
  assert.equal(answerFor(ADA, { copy: copyOf({ students: [{ sis: ADA.sisStudentId, average: 65, grades: { A: 60, B: 80, F: 'INC', H: 50 } }] }) }).projected.shown, true, 'a code is left out of the average, as TEAMS leaves it');
  // Blank, past due, and the teacher has graded it for someone: missing.
  assert.equal(itemOf(answer, 'Notebook check').status, STATUS.MISSING);
  // Blank for the whole section: the teacher has not graded it yet.
  assert.equal(itemOf(answer, 'Not graded by anyone').status, STATUS.NOT_COUNTED_YET);
  assert.equal(itemOf(answer, 'Project').status, STATUS.NOT_DUE_YET);
  // A final MathMaster grade TEAMS does not hold.
  const dol = itemOf(answer, 'Lesson 1 - DOL');
  assert.deepEqual([dol.status, dol.score, dol.counts, dol.source], [STATUS.TURNED_IN_NOT_IN_TEAMS, 88, false, 'mathmaster']);
  assert.deepEqual(dol.open, { assignmentId: 'a1', section: 'dol' });
  // A lesson with no TEAMS assignment yet.
  const practice = itemOf(answer, 'Lesson 2 - Practice');
  assert.deepEqual([practice.status, practice.score, practice.key], [STATUS.TURNED_IN_NOT_IN_TEAMS, 75, `lesson|${PRACTICE}`]);
  assert.deepEqual(practice.open, { assignmentId: 'a2', section: 'practice' });
  // A grade posted at #Count 0 is in TEAMS and not in the average.
  const provisional = answerFor(ADA, { copy: copyOf({ columns: [...copyOf().columns, column('P', 'Open lesson', 'Daily', '2026-12-10', { count: 0 })], students: [{ sis: ADA.sisStudentId, average: 65, grades: { A: 60, B: 80, H: 50, P: 40 } }] }) });
  assert.deepEqual([itemOf(provisional, 'Open lesson').status, itemOf(provisional, 'Open lesson').counts], [STATUS.NOT_COUNTED_YET, false]);
  assert.equal(provisional.projected.shown, true, 'a #Count 0 grade does not move the average');
});

test('missing needs every part of the owner\'s definition', () => {
  const missing = (options) => itemOf(answerFor(ADA, options), 'Lesson 1 - DOL').status;
  const dolTarget = (extra) => [target(DOL, 'Lesson 1 - DOL', 'Daily', [], extra)];
  const nothing = { unresolved: [person(ADA, { reason: model.NO_GRADE_REASON })] };
  assert.equal(missing({ targets: dolTarget(nothing) }), STATUS.MISSING);
  // 1. Their own extended date has not passed.
  assert.equal(missing({ targets: dolTarget({ withheld: [person(ADA, { reason: 'Active individual extension' })] }) }), STATUS.NOT_DUE_YET);
  assert.equal(missing({ targets: dolTarget({ closed: false }) }), STATUS.NOT_DUE_YET);
  // 2. TEAMS holds a grade or a code.
  const withCell = (value) => copyOf({ students: [{ sis: ADA.sisStudentId, average: 65, grades: { A: 60, B: 80, H: 50, G: value } }] });
  assert.equal(missing({ targets: dolTarget(nothing), copy: withCell('EX') }), STATUS.EXCUSED);
  assert.equal(missing({ targets: dolTarget(nothing), copy: withCell(0) }), STATUS.GRADED);
  // 3. Turned in on MathMaster (a grade, or one waiting on the teacher).
  assert.equal(missing({ targets: dolTarget({ rows: [person(ADA, { grade: 0 })] }) }), STATUS.TURNED_IN_NOT_IN_TEAMS);
  assert.equal(missing({ targets: dolTarget({ unresolved: [person(ADA, { reason: 'Recovery held for teacher review' })] }) }), STATUS.TURNED_IN_NOT_IN_TEAMS);
  // 4. Excused in MathMaster.
  assert.equal(missing({ targets: dolTarget({ excused: [person(ADA, { reason: 'Practice Pass' })] }) }), STATUS.EXCUSED);
  // 5. Not in the class when it was due.
  const late = { ...ADA, createdAt: '2026-11-20T15:00:00Z' };
  const lateCopy = copyOf({ students: [{ sis: ADA.sisStudentId, average: null, grades: {} }, copyOf().students[1]] });
  assert.equal(itemOf(answerFor(late, { targets: dolTarget(nothing), copy: lateCopy }), 'Lesson 1 - DOL').status, STATUS.NOT_COUNTED_YET);
  assert.equal(itemOf(answerFor(late, { copy: lateCopy }), 'Notebook check').status, STATUS.NOT_COUNTED_YET);
  assert.equal(itemOf(answerFor(ADA, { copy: lateCopy }), 'Notebook check').status, STATUS.MISSING);
  // Another student's row in the lesson says nothing of this one.
  assert.equal(missing({ targets: [target(DOL, 'Lesson 1 - DOL', 'Daily', [person(BEN, { grade: 91 })], { unresolved: [person(BEN, { reason: model.NO_GRADE_REASON })] })] }), STATUS.NOT_COUNTED_YET);
});

test('"nothing turned in" is the reason Grade Export gives a student with no grade', () => {
  const unit = buildTransferUnit({
    classRecord: { classId: CLASS }, assignment: { id: 'a1', dueAt: '2026-11-13T22:00:00Z' }, students: [{ id: 'u-ada', sisStudentId: '150001' }],
    now: NOW, projectCanonicalGrade: () => null,
  });
  assert.equal(unit.problems[0].reason, model.NO_GRADE_REASON);
});

test('a due date is a day in the district\'s time zone, wherever the server runs', () => {
  const copy = copyOf({ columns: [column('A', 'Quiz 1', 'Daily', '2026-11-10'), column('T', 'Due today', 'Daily', '2026-12-03')], students: [{ sis: ADA.sisStudentId, average: 60, grades: { A: 60 } }, { sis: BEN.sisStudentId, average: 90, grades: { T: 90 } }] });
  const statusAt = (iso) => itemOf(answerFor(ADA, { copy, targets: [], now: Date.parse(iso) }), 'Due today').status;
  // 9 pm on December 3 in Texas is already December 4 in UTC: still due today.
  assert.equal(statusAt('2026-12-04T03:00:00Z'), STATUS.NOT_DUE_YET);
  // 1 am on December 4 in Texas: the day has passed.
  assert.equal(statusAt('2026-12-04T07:00:00Z'), STATUS.MISSING);
  // An account made at 9 pm on the due day in Texas was in the class that day.
  const dueDay = { ...ADA, createdAt: '2026-12-04T03:00:00Z' };
  const fresh = copyOf({ columns: [column('T', 'Due today', 'Daily', '2026-12-03')], students: [{ sis: ADA.sisStudentId, average: null, grades: {} }, { sis: BEN.sisStudentId, average: 90, grades: { T: 90 } }] });
  assert.equal(itemOf(answerFor(dueDay, { copy: fresh, targets: [], now: Date.parse('2026-12-05T18:00:00Z') }), 'Due today').status, STATUS.MISSING);
  assert.equal(itemOf(answerFor({ ...ADA, createdAt: '2026-12-04T07:00:00Z' }, { copy: fresh, targets: [], now: Date.parse('2026-12-05T18:00:00Z') }), 'Due today').status, STATUS.NOT_COUNTED_YET);
});

test('TEAMS\'s formula: weighted categories, blanks left out, renormalized', () => {
  const entry = (category, score, extra = {}) => ({ category, count: 1, max: 100, score, ...extra });
  assert.equal(teamsAverageOf([entry('Daily', 60), entry('Daily', 50), entry('Test', 80)]), 65);
  assert.equal(teamsAverageOf([entry('Daily', 70)]), 70, 'one category alone carries the whole weight');
  assert.equal(teamsAverageOf([entry('Test', 90)]), 90);
  // #Count and Maximum Value: (40 × 2 + 90) / (50 × 2 + 100) = 85.
  assert.equal(teamsAverageOf([entry('Daily', 40, { count: 2, max: 50 }), entry('Daily', 90)]), 85);
  assert.equal(teamsAverageOf([entry('Daily', 10, { count: 0 }), entry('Daily', 90)]), 90, '#Count 0 does not count');
  assert.equal(teamsAverageOf([]), null);
  // A true 64.5 rounds up, though binary arithmetic first gives 64.49999….
  const half = answerFor(ADA, { targets: [], copy: copyOf({ columns: [column('A', 'Quiz 1', 'Daily', '2026-11-10'), column('B', 'Unit Test', 'Test', '2026-11-12')], students: [{ sis: ADA.sisStudentId, average: 18, grades: { A: 28.5, B: 1 } }] }) });
  assert.equal((0.6 * 28.5 + 0.4 * 1) / (0.6 + 0.4) < 17.5, true, 'the case is a real one');
  assert.equal(half.projected.shown, true);
  assert.equal(teamsAverageOf([entry('Homework', 90)]), null, 'an unknown category cannot be weighed');
  assert.equal(teamsAverageOf([entry('Daily', 90, { max: null })]), null);
});

test('the projected average counts missing as 0 and adds MathMaster grades not in TEAMS', () => {
  const answer = answerFor();
  // Daily: 60, 50, missing 0, DOL 88, Practice 75 = 273 / 500 = 54.6; Test 80.
  assert.equal(answer.projected.value, Math.round(0.6 * 54.6 + 0.4 * 80));
  assert.equal(answer.projected.value, 65);
  assert.equal(answer.projected.shown, true);
  assert.equal(answer.projected.disclaimer, model.PROJECTED_DISCLAIMER);
  // Without the missing work or the pending grades it is TEAMS's own number.
  const plain = answerFor(ADA, { targets: [], copy: copyOf({ columns: copyOf().columns.filter((entry) => !['C', 'G'].includes(entry.id)) }) });
  assert.equal(plain.projected.value, 65);
  // The missing 0 alone: Daily (60 + 50 + 0) / 300 = 36.67 → 0.6 × 36.67 + 32 = 54.
  assert.equal(answerFor(ADA, { targets: [], copy: copyOf({ columns: copyOf().columns.filter((entry) => entry.id !== 'G') }) }).projected.value, 54);
  // A pending MathMaster grade in a TEAMS assignment out of 50 counts out of 50.
  const half = copyOf();
  half.columns = half.columns.map((entry) => (entry.id === 'G' ? { ...entry, max: 50 } : entry));
  assert.equal(itemOf(answerFor(ADA, { copy: half }), 'Lesson 1 - DOL').score, 44);
});

test('the projected average is shown only when the recompute equals TEAMS\'s average', () => {
  const off = answerFor(ADA, { copy: copyOf({ students: [{ sis: ADA.sisStudentId, average: 66, grades: { A: 60, B: 80, F: 'EX', H: 50 } }, copyOf().students[1]] }) });
  assert.deepEqual([off.average, off.projected.shown, off.projected.value], [66, false, null]);
  assert.ok(off.items.every((item) => item.whatIf === null && item.impact === 0), 'no estimate of any kind is built on weights that do not match');
  // TEAMS's averages were not read (an older extension).
  assert.equal(answerFor(ADA, { copy: copyOf({ averagesRead: false, students: [{ sis: ADA.sisStudentId, average: null, grades: { A: 60 } }] }) }).projected.shown, false);
  // No TEAMS grades at all ("NG"): no projected average, never a projected 0
  // (owner 2026-12-03). The work is still listed as missing; what-if and
  // "what this costs" follow the same rule.
  const project = `teams|${SECTION}|E`;
  const noGrades = answerFor(ADA, { targets: [], whatIfScores: { [project]: 100 }, copy: copyOf({ students: [{ sis: ADA.sisStudentId, average: 'NG', grades: {} }, copyOf().students[1]] }) });
  assert.deepEqual([noGrades.average, noGrades.projected.shown, noGrades.projected.value], [null, false, null]);
  assert.equal(itemOf(noGrades, 'Notebook check').status, STATUS.MISSING);
  assert.ok(noGrades.items.every((item) => item.whatIf === null && item.impact === 0));
  assert.equal(noGrades.whatIf.average, null);
  // A Maximum Value that was not read cannot be recomputed.
  const noMax = copyOf();
  noMax.columns = noMax.columns.map((entry) => (entry.id === 'A' ? { ...entry, max: null } : entry));
  assert.equal(answerFor(ADA, { copy: noMax }).projected.shown, false);
  // A category TEAMS weighs that this formula does not know.
  const other = copyOf();
  other.columns = other.columns.map((entry) => (entry.id === 'A' ? { ...entry, category: 'Homework' } : entry));
  assert.equal(answerFor(ADA, { copy: other }).projected.shown, false);
});

test('a grade below 70 links to its make-up; 70 and above does not', () => {
  const answer = answerFor();
  // The lesson's own: a Warm-Up Recovery.
  assert.deepEqual(itemOf(answer, 'Lesson 1 - Warm-Up').makeup, { assignmentId: 'a1', section: 'warmup', kind: 'recovery', label: 'Warm-Up Recovery' });
  assert.equal(itemOf(answer, 'Quiz 1').makeup, null, 'a teacher\'s own assignment has a make-up only when the teacher chose one');
  assert.equal(itemOf(answer, 'Unit Test').makeup, null);
  assert.equal(itemOf(answer, 'Lesson 1 - DOL').makeup, null, '88 is not low');
  // The teacher's choice for a TEAMS assignment, Daily or Test.
  const makeups = { [server.teamsMakeupKey(SECTION, 'A')]: { assignmentId: 'm1', title: 'Quiz 1 make-up' }, [server.teamsMakeupKey(SECTION, 'B')]: { assignmentId: 'm2', title: 'Test make-up' }, [server.teamsMakeupKey(SECTION, 'C')]: { assignmentId: 'm3', title: '' }, [server.teamsMakeupKey('15001/06', 'A')]: { assignmentId: 'other', title: 'Another section' } };
  const chosen = answerFor(ADA, { classState: classStateOf({ makeups }) });
  assert.deepEqual(itemOf(chosen, 'Quiz 1').makeup, { assignmentId: 'm1', section: null, kind: 'assignment', label: 'Quiz 1 make-up' });
  assert.equal(itemOf(chosen, 'Unit Test').makeup, null, '80 is not low');
  assert.deepEqual(itemOf(chosen, 'Notebook check').makeup, { assignmentId: 'm3', section: null, kind: 'assignment', label: 'Make-up assignment' });
  // Exactly 70 is not low; 69 is.
  const at = (score) => itemOf(answerFor(ADA, { classState: classStateOf({ makeups }), copy: copyOf({ students: [{ sis: ADA.sisStudentId, average: null, grades: { A: score } }] }) }), 'Quiz 1').makeup;
  assert.equal(at(70), null);
  assert.equal(at(69).assignmentId, 'm1');
  // A Test lesson: its retest. A Recovery the assignment turned off is not named.
  const testCopy = copyOf({ columns: [column('T', 'Unit 3 Test', 'Test', '2026-11-13', { source: 'created', lessonKey: TEST })], students: [{ sis: ADA.sisStudentId, average: 52, grades: { T: 52 } }] });
  const testTargets = [target(TEST, 'Unit 3 Test', 'Test', [person(ADA, { grade: 52 })])];
  assert.deepEqual(itemOf(answerFor(ADA, { copy: testCopy, targets: testTargets }), 'Unit 3 Test').makeup, { assignmentId: 't1', section: null, kind: 'retest', label: 'Retest' });
  assert.equal(itemOf(answerFor(ADA, { caps: { a1: { retest: null, recovery: { warmup: null, dol: 90 } } } }), 'Lesson 1 - Warm-Up').makeup, null);
  assert.equal(itemOf(answerFor(ADA, { caps: {} }), 'Lesson 1 - Warm-Up').makeup, null, 'an assignment that could not be read offers nothing');
});

test('the plan asks only for the assignments whose rules decide a make-up', () => {
  const plan = planMyTeamsGrades({ student: ADA, classId: CLASS, classState: classStateOf(), copies: [{ sectionRef: SECTION, copy: copyOf() }], targets: targetsOf(), now: NOW });
  assert.deepEqual(plan.capAssignmentIds, ['a1']);
  assert.equal(plan.targetKeyOf(`teams|${SECTION}|G`), DOL);
  assert.equal(plan.targetKeyOf(`teams|${SECTION}|A`), '');
  assert.equal(plan.targetKeyOf('nothing'), '');
});

test('what-if ranges follow MathMaster\'s own rules', () => {
  const makeups = { [server.teamsMakeupKey(SECTION, 'A')]: { assignmentId: 'm1', title: 'Quiz 1 make-up' } };
  const answer = answerFor(ADA, { classState: classStateOf({ makeups }) });
  assert.deepEqual(itemOf(answer, 'Project').whatIf, { min: 0, max: 100 }, 'not due yet: anything can still be earned');
  assert.deepEqual(itemOf(answer, 'Notebook check').whatIf, { min: 0, max: 100 }, 'a teacher\'s own missing assignment is the teacher\'s to grade');
  // A Warm-Up Recovery records at most 85, and never lowers the 50.
  assert.deepEqual(itemOf(answer, 'Lesson 1 - Warm-Up').whatIf, { min: 50, max: 85 });
  // The teacher's chosen make-up, saved as a link: it changes no grade, so no
  // raise is promised (it promised "up to 100" before make-up rules; a rule
  // set to raise gives "up to its cap", tests/platform/teamsMakeupRules.test.mjs).
  assert.equal(itemOf(answer, 'Quiz 1').whatIf, null);
  assert.equal(itemOf(answer, 'Quiz 1').makeup.assignmentId, 'm1', 'the link is still shown');
  assert.equal(itemOf(answer, 'Unit Test').whatIf, null, 'a grade with no make-up cannot change');
  assert.equal(itemOf(answer, 'Lesson 1 - DOL').whatIf, null);
  assert.equal(itemOf(answer, 'Field day').whatIf, null);
  assert.equal(itemOf(answer, 'Not graded by anyone').whatIf, null);
  // A closed lesson with nothing turned in and no make-up earns nothing more.
  const closed = answerFor(ADA, { targets: [target(PRACTICE, 'Lesson 2 - Practice', 'Daily', [], { unresolved: [person(ADA, { reason: model.NO_GRADE_REASON })] })] });
  assert.deepEqual([itemOf(closed, 'Lesson 2 - Practice').status, itemOf(closed, 'Lesson 2 - Practice').whatIf], [STATUS.MISSING, null]);
  // A missing DOL can be recovered up to its cap.
  const dol = answerFor(ADA, { targets: [target(DOL, 'Lesson 1 - DOL', 'Daily', [], { unresolved: [person(ADA, { reason: model.NO_GRADE_REASON })] })] });
  assert.deepEqual(itemOf(dol, 'Lesson 1 - DOL').whatIf, { min: 0, max: 90 });
  // A retest records at most 70: a 52 can become 70, a 70 cannot move.
  const testAt = (score) => itemOf(answerFor(ADA, {
    copy: copyOf({ columns: [column('T', 'Unit 3 Test', 'Test', '2026-11-13', { source: 'created', lessonKey: TEST })], students: [{ sis: ADA.sisStudentId, average: score, grades: { T: score } }] }),
    targets: [target(TEST, 'Unit 3 Test', 'Test', [person(ADA, { grade: score })])],
  }), 'Unit 3 Test').whatIf;
  assert.deepEqual(testAt(52), { min: 52, max: 70 });
  assert.equal(testAt(70), null);
});

test('a what-if answers in the same shape, with each score held to its range', () => {
  const project = `teams|${SECTION}|E`;
  const warmup = `teams|${SECTION}|H`;
  const base = answerFor();
  const answer = answerFor(ADA, { whatIfScores: { [project]: 100 } });
  assert.deepEqual({ ...answer, whatIf: undefined }, { ...base, whatIf: undefined }, 'everything else is the plain answer');
  // Daily: 273 + 100 = 373 / 600 = 62.17 → 0.6 × 62.17 + 32 = 69.3.
  assert.deepEqual(answer.whatIf, { average: 69, disclaimer: model.WHAT_IF_DISCLAIMER });
  // 500 on the project is 100; 200 on the Warm-Up is its cap, 85; 10 is its floor, 50.
  assert.equal(answerFor(ADA, { whatIfScores: { [project]: 500 } }).whatIf.average, 69);
  const capped = answerFor(ADA, { whatIfScores: { [warmup]: 200 } }).whatIf.average;
  assert.equal(capped, Math.round(0.6 * ((273 - 50 + 85) / 500) * 100 + 32));
  assert.equal(answerFor(ADA, { whatIfScores: { [warmup]: 10 } }).whatIf.average, base.projected.value);
  // A score for an item with no range, another student's key, or not a number is ignored.
  for (const scores of [{ [`teams|${SECTION}|B`]: 100 }, { 'teams|15001/06|A': 100 }, { [project]: '100' }, { [project]: Number.NaN }, {}]) {
    assert.equal(answerFor(ADA, { whatIfScores: scores }).whatIf.average, null);
  }
  assert.equal(base.whatIf, undefined, 'a plain load carries no what-if');
});

test('impact is what a low or missing grade costs the projected average', () => {
  const answer = answerFor();
  const impact = (name) => itemOf(answer, name).impact;
  // Full marks on the missing Notebook check: Daily 373 / 500 → + 0.6 × 20 = 12.
  assert.ok(Math.abs(impact('Notebook check') - 12) < 1e-9);
  assert.ok(Math.abs(impact('Quiz 1') - 0.6 * 8) < 1e-9);
  assert.ok(Math.abs(impact('Lesson 1 - Warm-Up') - 0.6 * 10) < 1e-9);
  assert.equal(impact('Unit Test'), 0, '80 is not low');
  assert.equal(impact('Lesson 1 - DOL'), 0);
  assert.equal(impact('Project'), 0);
  assert.equal(impact('Field day'), 0);
});

test('lessons with no TEAMS assignment are listed only when the sync would make one', () => {
  const names = (classState) => answerFor(ADA, { classState }).items.map((item) => item.name);
  assert.ok(names(classStateOf()).includes('Lesson 2 - Practice'));
  // Matches not reviewed: it may be one of the teacher's own assignments under another name.
  assert.ok(!names(classStateOf({ matchesReviewedAt: null })).includes('Lesson 2 - Practice'));
  assert.ok(!names(classStateOf({ removals: { [PRACTICE]: { requestedAt: 'x' } } })).includes('Lesson 2 - Practice'), 'removed from TEAMS by the teacher');
  assert.ok(!names(classStateOf({ selection: { mode: 'chosen', targetKeys: [DOL] } })).includes('Lesson 2 - Practice'), 'left out of what the teacher syncs');
  assert.ok(names(classStateOf({ selection: { mode: 'chosen', targetKeys: [PRACTICE] } })).includes('Lesson 2 - Practice'));
  // A lesson the teacher matched after the copy was read is found by the class's matches.
  const matched = answerFor(ADA, { classState: classStateOf({ matches: { [`${PRACTICE}@${SECTION}`]: { columnId: 'C' }, [`${PRACTICE}@15001/06`]: { columnId: 'A' } } }) });
  assert.deepEqual([itemOf(matched, 'Notebook check').status, itemOf(matched, 'Notebook check').score, itemOf(matched, 'Notebook check').source], [STATUS.TURNED_IN_NOT_IN_TEAMS, 75, 'mathmaster']);
  assert.equal(itemOf(matched, 'Quiz 1').source, 'teams', 'another section\'s match is not this one\'s');
  assert.ok(!matched.items.some((item) => item.key === `lesson|${PRACTICE}`), 'and it is not listed twice');
  // Another class's target is never read.
  const foreign = answerFor(ADA, { targets: [...targetsOf(), target('other__a9__dol', 'Another class', 'Daily', [person(ADA, { grade: 1 })])] });
  assert.ok(!foreign.items.some((item) => item.name === 'Another class'));
});

test('"lock it in" can be asked only for a grade the sync has somewhere to put', () => {
  const request = (name, options) => itemOf(answerFor(ADA, options), name).sendRequest;
  const none = { canRequest: false, status: 'none', requestedAt: null, sentAt: null, reason: null };
  assert.deepEqual(request('Lesson 1 - DOL'), { ...none, canRequest: true }, 'turned in, not in TEAMS, in a matched assignment');
  assert.deepEqual(request('Lesson 2 - Practice'), { ...none, canRequest: true }, 'the sync may make its assignment');
  assert.deepEqual(request('Lesson 1 - Warm-Up'), none, 'TEAMS holds MathMaster\'s grade');
  assert.deepEqual(request('Quiz 1'), none, 'a teacher\'s own assignment');
  // MathMaster's grade beats TEAMS's.
  const higher = targetsOf().map((entry) => (entry.key === WARMUP ? { ...entry, rows: [person(ADA, { grade: 72 })] } : entry));
  assert.equal(request('Lesson 1 - Warm-Up', { targets: higher }).canRequest, true);
  const lower = targetsOf().map((entry) => (entry.key === WARMUP ? { ...entry, rows: [person(ADA, { grade: 49 })] } : entry));
  assert.equal(request('Lesson 1 - Warm-Up', { targets: lower }).canRequest, false);
  // An open lesson's grade is not final: nothing to send.
  const open = targetsOf().map((entry) => (entry.key === DOL ? { ...entry, closed: false } : entry));
  assert.deepEqual(request('Lesson 1 - DOL', { targets: open }), none);
  // A code in TEAMS is the teacher's decision.
  const coded = copyOf({ students: [{ sis: ADA.sisStudentId, average: 65, grades: { A: 60, B: 80, H: 50, G: 'EX' } }] });
  assert.deepEqual(request('Lesson 1 - DOL', { copy: coded }), none);
  // A lesson that is not matched (no TEAMS assignment, and the teacher has not
  // reviewed the class's matches) is not an item at all, so it cannot be asked for.
  const unmatched = copyOf();
  unmatched.columns = unmatched.columns.filter((entry) => entry.id !== 'G');
  assert.equal(itemOf(answerFor(ADA, { copy: unmatched }), 'Lesson 1 - DOL').sendRequest.canRequest, true, 'reviewed: the sync may make it');
  assert.equal(itemOf(answerFor(ADA, { copy: unmatched, classState: classStateOf({ matchesReviewedAt: null }) }), 'Lesson 1 - DOL'), undefined);
  assert.ok(answerFor(ADA).items.every((item) => item.sendRequest.reason === null));
});

test('a request shows as requested, then as sent once TEAMS holds the grade', () => {
  const at = '2026-12-03T17:00:00.000Z';
  const until = '2026-12-10T17:00:00.000Z';
  const mine = { studentId: ADA.studentId, targetKey: DOL, at, until };
  const requested = itemOf(answerFor(ADA, { classState: classStateOf({ sendRequests: [mine] }) }), 'Lesson 1 - DOL').sendRequest;
  assert.deepEqual(requested, { canRequest: false, status: 'requested', requestedAt: at, sentAt: null, reason: null });
  // Another student's request for the same lesson is not this student's.
  const theirs = itemOf(answerFor(ADA, { classState: classStateOf({ sendRequests: [{ ...mine, studentId: BEN.studentId }] }) }), 'Lesson 1 - DOL').sendRequest;
  assert.deepEqual([theirs.canRequest, theirs.status], [true, 'none']);
  // TEAMS now shows the grade: sent, as of the read (or the step's stamp).
  const landed = copyOf({ students: [{ sis: ADA.sisStudentId, average: 66, grades: { A: 60, B: 80, H: 50, G: 88 } }] });
  const sent = itemOf(answerFor(ADA, { copy: landed, classState: classStateOf({ sendRequests: [mine] }) }), 'Lesson 1 - DOL').sendRequest;
  assert.deepEqual(sent, { canRequest: false, status: 'sent', requestedAt: at, sentAt: landed.readAt, reason: null });
  const stamped = itemOf(answerFor(ADA, { copy: landed, classState: classStateOf({ sendRequests: [{ ...mine, sentAt: '2026-12-03T17:30:00.000Z' }] }) }), 'Lesson 1 - DOL').sendRequest;
  assert.equal(stamped.sentAt, '2026-12-03T17:30:00.000Z');
  // A lapsed request is gone.
  const lapsed = itemOf(answerFor(ADA, { classState: classStateOf({ sendRequests: [mine] }), now: Date.parse(until) }), 'Lesson 1 - DOL').sendRequest;
  assert.deepEqual([lapsed.canRequest, lapsed.status], [true, 'none']);
  // A request already met does not stop a newer, higher grade.
  const again = itemOf(answerFor(ADA, { classState: classStateOf({ sendRequests: [{ ...mine, sentAt: at }] }) }), 'Lesson 1 - DOL').sendRequest;
  assert.deepEqual([again.canRequest, again.status], [true, 'none']);
});

test('no row, no answer: a clear sentence and never another student\'s grades', () => {
  const nothing = (student, options) => answerFor(student, options).nothing;
  assert.equal(nothing({ studentId: 'u-new', sisStudentId: '' }), model.NOTHING_TO_SHOW.NO_DISTRICT_ID);
  assert.equal(nothing({ studentId: '', sisStudentId: '150001' }), model.NOTHING_TO_SHOW.NO_RECORD);
  assert.equal(nothing({ studentId: 'u-new', sisStudentId: '150009' }), model.NOTHING_TO_SHOW.NO_ROW);
  assert.equal(nothing(ADA, { classState: { sections: [] } }), model.NOTHING_TO_SHOW.NOT_LINKED);
  // A copy of a section the class is no longer linked to is not read.
  assert.equal(nothing(ADA, { classState: classStateOf({ sections: [{ sectionRef: '15001/06' }] }) }), model.NOTHING_TO_SHOW.NOT_READ);
  const plan = planMyTeamsGrades({ student: ADA, classId: CLASS, classState: classStateOf({ sections: [{ sectionRef: SECTION }, { sectionRef: '15001/06' }] }), copies: [{ sectionRef: SECTION, copy: copyOf() }, { sectionRef: '15001/06', copy: copyOf({ sectionRef: '15001/06' }) }], targets: [], now: NOW });
  assert.equal(plan.nothing, model.NOTHING_TO_SHOW.SEVERAL_ROWS);
  // The row is found by the whole district ID: 15000 is not 150001, and 0150001 is not read as 150001.
  assert.equal(nothing({ studentId: 'u-x', sisStudentId: '15000' }), model.NOTHING_TO_SHOW.NO_ROW);
  assert.equal(nothing({ studentId: 'u-x', sisStudentId: '0150001' }), model.NOTHING_TO_SHOW.NO_ROW);
  // Ben's answer holds none of Ada's numbers.
  const ben = answerFor(BEN);
  assert.equal(ben.average, 93);
  assert.deepEqual(ben.items.filter((item) => item.score !== null).map((item) => item.score), [90, 95, 100, 91, 92]);
  assert.ok(!ben.items.some((item) => item.name === 'Lesson 2 - Practice'), 'a closed lesson that says nothing of Ben is not his');
});

/* ───────────────────────── "lock it in" in the teacher's sync ───────────────────────── */

test('a request is one per student and lesson, bounded, and lapses after a week', () => {
  const { applyTeamsSendRequest, activeTeamsSendRequests, findTeamsSendRequest, TEAMS_SEND_REQUEST_LIMITS: LIMITS, TEAMS_SEND_REQUEST_MS, TEAMS_SEND_REQUEST_REFUSALS: REFUSALS } = server;
  const first = applyTeamsSendRequest(null, { studentId: 'u-ada', targetKey: DOL }, CLASS, NOW);
  assert.equal(first.added, true);
  assert.deepEqual(first.sendRequests, [{ studentId: 'u-ada', targetKey: DOL, at: new Date(NOW).toISOString(), until: new Date(NOW + TEAMS_SEND_REQUEST_MS).toISOString() }]);
  assert.equal(TEAMS_SEND_REQUEST_MS, 7 * 24 * 60 * 60 * 1000);
  // Pressing again adds nothing.
  const again = applyTeamsSendRequest(first.sendRequests, { studentId: 'u-ada', targetKey: DOL }, CLASS, NOW + 60000);
  assert.deepEqual([again.added, again.sendRequests.length, again.entry.at], [false, 1, first.entry.at]);
  // Another student may ask for the same lesson.
  assert.equal(applyTeamsSendRequest(first.sendRequests, { studentId: 'u-ben', targetKey: DOL }, CLASS, NOW).sendRequests.length, 2);
  // Only this class's lessons.
  assert.throws(() => applyTeamsSendRequest(null, { studentId: 'u-ada', targetKey: 'other__a1__dol' }, CLASS, NOW), /does not belong to this class/);
  assert.throws(() => applyTeamsSendRequest(null, { studentId: '', targetKey: DOL }, CLASS, NOW), /needs its student/);
  // Rate limits, read from the list itself.
  assert.deepEqual(applyTeamsSendRequest(first.sendRequests, { studentId: 'u-ada', targetKey: WARMUP }, CLASS, NOW + LIMITS.minGapMs - 1), { refused: REFUSALS.TOO_SOON });
  assert.equal(applyTeamsSendRequest(first.sendRequests, { studentId: 'u-ada', targetKey: WARMUP }, CLASS, NOW + LIMITS.minGapMs).added, true);
  let list = null;
  for (let index = 0; index < LIMITS.perStudentPerHour; index += 1) list = applyTeamsSendRequest(list, { studentId: 'u-ada', targetKey: `${CLASS}__a${index}` }, CLASS, NOW + index * 4000).sendRequests;
  assert.deepEqual(applyTeamsSendRequest(list, { studentId: 'u-ada', targetKey: `${CLASS}__more` }, CLASS, NOW + 100000), { refused: REFUSALS.TOO_MANY });
  assert.equal(applyTeamsSendRequest(list, { studentId: 'u-ben', targetKey: `${CLASS}__more` }, CLASS, NOW + 100000).added, true, 'one student\'s limit is not another\'s');
  assert.equal(applyTeamsSendRequest(list, { studentId: 'u-ada', targetKey: `${CLASS}__more` }, CLASS, NOW + 61 * 60 * 1000).added, true, 'an hour later');
  const full = Array.from({ length: LIMITS.perClass }, (_, index) => ({ studentId: `u-${index}`, targetKey: DOL, at: new Date(NOW).toISOString(), until: new Date(NOW + 1000000).toISOString() }));
  assert.deepEqual(applyTeamsSendRequest(full, { studentId: 'u-ada', targetKey: DOL }, CLASS, NOW), { refused: REFUSALS.CLASS_FULL });
  // Lapsed and malformed entries are dropped.
  assert.equal(findTeamsSendRequest(first.sendRequests, 'u-ada', DOL, NOW + TEAMS_SEND_REQUEST_MS - 1)?.targetKey, DOL);
  assert.equal(findTeamsSendRequest(first.sendRequests, 'u-ada', DOL, NOW + TEAMS_SEND_REQUEST_MS), null);
  assert.deepEqual(activeTeamsSendRequests([null, 'x', { studentId: 'u', targetKey: 'bad key!', at: 'x', until: 'y' }, { studentId: '', targetKey: DOL, at: first.entry.at, until: first.entry.until }], NOW), []);
  assert.deepEqual(activeTeamsSendRequests('x', NOW), []);
});

// Two lessons, as the send-once tests run them: state in, state out.
const SYNC_SECTION = '15001/01';
const syncStudents = [{ id: 'u-ada', sisStudentId: '1500101' }, { id: 'u-ben', sisStudentId: '1500102' }];
const syncLesson = (slug, name, grades) => ({
  key: `${CLASS}__${slug}`, name, category: 'Daily', assignedDate: '2026-11-16', dueDate: '2026-11-17', closed: true,
  rows: syncStudents.map((student, index) => ({ studentId: student.id, sisStudentId: student.sisStudentId, grade: grades[index] })),
});
const syncTargets = () => server.normalizeTeamsTargets({
  classId: CLASS, roster: server.teamsRosterIndex(syncStudents),
  targets: [syncLesson('systems__warmup', 'Systems - Warm-Up', [90, 80]), syncLesson('systems__classwork', 'Systems - Classwork', [70, 60]), syncLesson('systems__dol', 'Systems - DOL', [50, 40])],
}).targets;
const makeSync = (classState = {}) => {
  const store = { classState: { sections: server.normalizeTeamsSections([{ sectionRef: SYNC_SECTION }]), matchesReviewedAt: '2026-12-01T00:00:00Z', ...classState }, ledger: {} };
  const step = ({ readbacks, outcomes = [], dryRun = false, now = NOW }) => {
    const list = syncTargets();
    const keys = server.teamsLedgerKeysFor(list, store.classState.sections);
    const ledger = Object.fromEntries(keys.filter((key) => store.ledger[key]).map((key) => [key, store.ledger[key]]));
    const result = server.teamsSyncStep({ classState: store.classState, targets: list, ledger, readbacks, outcomes, runnerId: 'runner-aaaaaaaa', now, dryRun });
    if (result.changed) {
      server.changedTeamsLedgerKeys(ledger, result.ledger).forEach((key) => { store.ledger[key] = structuredClone(result.ledger[key]); });
      store.classState = structuredClone(result.classState);
    }
    return result.response;
  };
  return { store, step };
};
const syncBook = () => createTeamsTestGradebook({
  sections: { [SYNC_SECTION]: { markingPeriods: [{ id: 'MP3', start: '2026-11-02', end: '2026-12-18' }], categories: { Daily: 60, Test: 40 }, roster: syncStudents.map(({ sisStudentId }) => ({ sisStudentId, enteredOn: '2026-08-13' })) } },
  importOnly: true,
});
const applyOp = async (book, op) => {
  if (op.type === 'createColumn') return { opId: op.opId, ok: true, columnId: await book.createColumn(op.sectionRef, op.spec) };
  if (op.type === 'setWeight') { await book.setColumnWeight(op.columnId, op.weight); return { opId: op.opId, ok: true }; }
  if (op.type === 'setColumnDates') { await book.setColumnDates(op.columnId, op); return { opId: op.opId, ok: true }; }
  return { opId: op.opId, ok: true, ...(await book.importScores(op.columnId, op.importFile.body, { overwrite: op.importFile.overwrite })) };
};
const runSync = async (sync, book) => {
  let outcomes = [];
  const seen = [];
  for (let round = 0; round < 12; round += 1) {
    const response = sync.step({ readbacks: { [SYNC_SECTION]: await book.readGradebook(SYNC_SECTION) }, outcomes });
    seen.push(response);
    if (response.status !== 'work') return seen;
    outcomes = [];
    for (const op of response.ops) outcomes.push(await applyOp(book, op));
  }
  return seen;
};
const lessonsInOrder = (responses) => responses.flatMap((response) => response.ops).map((op) => op.spec?.name || op.columnId);
const SYNC_DOL = `${CLASS}__systems__dol`;
const requestFor = (studentId, targetKey, extra = {}) => ({ studentId, targetKey, at: new Date(NOW - 60000).toISOString(), until: new Date(NOW + 1000000).toISOString(), ...extra });

test('the teacher\'s sync sends a requested lesson first, and nothing else changes', async () => {
  const plainBook = syncBook();
  const plain = makeSync();
  const plainRun = await runSync(plain, plainBook);
  const askedBook = syncBook();
  const asked = makeSync({ sendRequests: [requestFor('u-ben', SYNC_DOL)] });
  const askedRun = await runSync(asked, askedBook);

  assert.match(lessonsInOrder(plainRun)[0], /Warm-Up/, 'without a request the lessons go in their own order');
  assert.match(lessonsInOrder(askedRun)[0], /DOL/, 'the requested lesson goes first');
  // The other lessons keep their order behind it.
  assert.deepEqual(lessonsInOrder(askedRun).filter((name) => /Systems/.test(name)).map((name) => name.replace('Systems - ', '')), ['DOL', 'Warm-Up', 'Classwork']);
  // The same operations, the same steps, the same TEAMS gradebook in the end.
  assert.deepEqual(askedRun.map((response) => response.ops.length), plainRun.map((response) => response.ops.length));
  assert.deepEqual(askedRun.map((response) => [response.status, response.remainingOps]), plainRun.map((response) => [response.status, response.remainingOps]));
  const gradesOf = async (book) => {
    const read = await book.readGradebook(SYNC_SECTION);
    return Object.fromEntries(read.columns.map((entry) => [entry.name, read.cells[entry.id]]).sort(([a], [b]) => a.localeCompare(b)));
  };
  assert.deepEqual(await gradesOf(askedBook), await gradesOf(plainBook));
  assert.equal((await gradesOf(askedBook))['Systems - DOL']['1500102'], 40, 'the grade itself is MathMaster\'s, unchanged');
  // What the teacher is told is the same but for the order.
  const strip = ({ ops: _ops, plans: _plans, stepId: _stepId, ...rest }) => rest;
  assert.deepEqual(askedRun.map(strip), plainRun.map(strip));
  assert.equal(plain.store.classState.sendRequests, undefined, 'a class with no requests keeps none');
  // Once TEAMS shows the student's grade the request is stamped as sent.
  const [settled] = asked.store.classState.sendRequests;
  assert.equal(settled.targetKey, SYNC_DOL);
  assert.equal(settled.sentAt, new Date(NOW).toISOString());
});

test('a request adds nothing to what the teacher chose to send, and a Preview spends nothing', async () => {
  // The teacher syncs only the Warm-Up: a request for the DOL does not send it.
  const book = syncBook();
  const sync = makeSync({ selection: { mode: 'chosen', targetKeys: [`${CLASS}__systems__warmup`] }, sendRequests: [requestFor('u-ada', SYNC_DOL)] });
  await runSync(sync, book);
  assert.deepEqual(book.columnsIn(SYNC_SECTION).map((entry) => entry.name), ['Systems - Warm-Up']);
  assert.equal(sync.store.classState.sendRequests[0].sentAt, undefined, 'still waiting');
  // A Preview changes nothing.
  const preview = makeSync({ sendRequests: [requestFor('u-ada', SYNC_DOL)] });
  const response = preview.step({ readbacks: { [SYNC_SECTION]: await syncBook().readGradebook(SYNC_SECTION) }, dryRun: true });
  assert.match(response.ops[0].spec.name, /DOL/, 'and shows the order a sync would use');
  assert.deepEqual(preview.store.classState.sendRequests, [requestFor('u-ada', SYNC_DOL)]);
  // A lapsed request no longer reorders, and the next step drops it.
  const lapsedBook = syncBook();
  const lapsed = makeSync({ sendRequests: [requestFor('u-ada', SYNC_DOL, { until: new Date(NOW - 1).toISOString() })] });
  const lapsedRun = await runSync(lapsed, lapsedBook);
  assert.match(lessonsInOrder(lapsedRun)[0], /Warm-Up/);
  assert.deepEqual(lapsed.store.classState.sendRequests, []);
  // A request is met only by that student's own cell.
  const { settleTeamsSendRequests } = server;
  const plans = [{ targetKey: SYNC_DOL, cells: [{ studentId: 'u-ben', status: 'verified' }, { studentId: 'u-ada', status: 'queued' }] }];
  assert.equal(settleTeamsSendRequests([requestFor('u-ada', SYNC_DOL)], plans, { now: NOW, at: 'T' })[0].sentAt, undefined);
  assert.equal(settleTeamsSendRequests([requestFor('u-ben', SYNC_DOL)], plans, { now: NOW, at: 'T' })[0].sentAt, 'T');
  assert.equal(settleTeamsSendRequests([requestFor('u-ben', WARMUP)], plans, { now: NOW, at: 'T' })[0].sentAt, undefined);
  // TEAMS keeps the teacher's own grade there: the request is dropped, not left waiting a week.
  const keptPlans = [{ targetKey: SYNC_DOL, cells: [{ studentId: 'u-ada', status: 'preserved' }, { studentId: 'u-ben', status: 'queued' }] }];
  assert.deepEqual(settleTeamsSendRequests([requestFor('u-ada', SYNC_DOL), requestFor('u-ben', SYNC_DOL)], keptPlans, { now: NOW, at: 'T' }), [requestFor('u-ben', SYNC_DOL)]);
  assert.equal(settleTeamsSendRequests([requestFor('u-ada', SYNC_DOL, { sentAt: 'S' })], keptPlans, { now: NOW, at: 'T' }).length, 1, 'one already met stays as sent');
});

/* ───────────────────────── the callables' loader, on a counting store ───────────────────────── */

const docId = (classId, sectionRef) => `${classId}~${sectionRef.replace('/', '_')}`;
const copyDoc = (classRef, classId, sectionRef) => classRef.collection('gradebook').doc(docId(classId, sectionRef));
const createStore = (seed = {}) => {
  const docs = new Map(Object.entries(seed));
  const counters = { reads: 0, writes: 0 };
  const snapshot = (path) => ({ id: path.split('/').pop(), exists: docs.has(path), data: () => (docs.has(path) ? structuredClone(docs.get(path)) : undefined), ref: { path } });
  const docRef = (path) => ({
    path,
    id: path.split('/').pop(),
    collection: (name) => collectionRef(`${path}/${name}`),
    get: async () => { counters.reads += 1; return snapshot(path); },
  });
  const query = (collectionPath, filters) => ({
    where: (field, op, value) => query(collectionPath, [...filters, { field, op, value }]),
    select() { return this; },
    limit() { return this; },
    get: async () => {
      const found = [...docs.keys()]
        .filter((path) => path.startsWith(`${collectionPath}/`) && !path.slice(collectionPath.length + 1).includes('/'))
        .filter((path) => filters.every(({ field, op, value }) => (op === 'in' ? value.includes(docs.get(path)[field]) : docs.get(path)[field] === value)))
        .map(snapshot);
      // Firestore bills a query that finds nothing as one read.
      counters.reads += found.length || 1;
      return { docs: found };
    },
  });
  const collectionRef = (path) => ({ doc: (id) => docRef(`${path}/${id}`), where: (field, op, value) => query(path, [{ field, op, value }]) });
  return {
    docs,
    counters,
    collection: collectionRef,
    getAll: async (...refs) => {
      const list = refs.filter((ref) => typeof ref.path === 'string');
      counters.reads += list.length;
      return list.map((ref) => snapshot(ref.path));
    },
    runTransaction: async (work) => work({
      get: async (ref) => { counters.reads += 1; return snapshot(ref.path); },
      update: (ref, data) => { counters.writes += 1; docs.set(ref.path, { ...docs.get(ref.path), ...structuredClone(data) }); },
    }),
  };
};
const storedCopy = (copy) => ({ classId: CLASS, sectionRef: copy.sectionRef, readAt: copy.readAt, copy: serializeTeamsGradebookCopy(copy) });
const schoolSeed = (extra = {}) => ({
  'grades/u-ada': { classId: CLASS, sisStudentId: '150001', createdAt: '2026-08-13T14:00:00Z' },
  'grades/u-ben': { classId: CLASS, sisStudentId: '150002', createdAt: '2026-08-13T14:00:00Z' },
  [`classes/${CLASS}`]: { name: 'Algebra 1, Period 1', teacherOfRecord: 'teacher@example.org' },
  [`teamsSyncClasses/${CLASS}`]: classStateOf(),
  [`teamsSyncClasses/${CLASS}/gradebook/${docId(CLASS, SECTION)}`]: storedCopy(copyOf()),
  ...Object.fromEntries(targetsOf().map((entry, index) => [`teamsSyncTargets/t${index}`, { classId: CLASS, key: entry.key, target: entry }])),
  'assignments/a1': { title: 'Lesson 1' },
  ...extra,
});
const call = (db, studentId, data = {}, { cache = lib.createMyTeamsGradesCache(), now = NOW } = {}) => lib.getMyTeamsGrades({ db, studentId, data, now, cache, modules, copyDoc });
const ask = (db, studentId, data = {}, { cache = lib.createMyTeamsGradesCache(), now = NOW } = {}) => lib.requestMyTeamsSend({ db, studentId, data, now, cache, modules, copyDoc });

test('the loader answers what the rules answer, from the student\'s own record', async () => {
  const db = createStore(schoolSeed());
  const answer = await call(db, 'u-ada');
  assert.deepEqual(answer.classes[0], answerFor());
  assert.equal((await call(db, 'u-ben')).classes[0].average, 93);
  // A what-if for the student's own class; another class's is a plain load.
  const project = `teams|${SECTION}|E`;
  assert.equal((await call(db, 'u-ada', { whatIf: { classId: CLASS, scores: { [project]: 100 } } })).classes[0].whatIf.average, 69);
  assert.equal((await call(db, 'u-ada', { whatIf: { classId: 'other', scores: { [project]: 100 } } })).classes[0].whatIf, undefined);
  assert.equal((await call(db, 'u-ada', { whatIf: { classId: CLASS, scores: [1] } })).classes[0].whatIf.average, null);
});

test('nothing a browser sends chooses whose row is read', async () => {
  const db = createStore(schoolSeed());
  const mine = await call(db, 'u-ada');
  for (const data of [
    { studentId: 'u-ben' }, { sisStudentId: '150002' }, { classId: 'other', studentId: 'u-ben' },
    { whatIf: { classId: CLASS, studentId: 'u-ben', sisStudentId: '150002', scores: {} } },
  ]) {
    const answer = await call(db, 'u-ada', data);
    assert.deepEqual(answer.classes[0].items, mine.classes[0].items);
    assert.equal(answer.classes[0].average, 65);
  }
  const source = executableSource(functionsDeclaration('myTeamsGradesContext'));
  assert.match(source, /const studentId = String\(token\.studentId\);/, 'the student is the one in the sign-in token');
  assert.match(source, /if \(token\.role !== "student" \|\| !token\.studentId\) throw new HttpsError\("permission-denied"/);
  assert.match(source, /if \(!request\.auth\) throw new HttpsError\("unauthenticated"/);
  assert.doesNotMatch(source, /request\.data\??\.(studentId|sisStudentId)/);
  const libSource = executableSource(String(require('node:fs').readFileSync(new URL('../../functions/lib/myTeamsGrades.js', import.meta.url))));
  assert.doesNotMatch(libSource, /data\??\.(studentId|sisStudentId|sis)\b/, 'the loader never reads a student from the request');
  for (const name of ['getMyTeamsGrades', 'requestMyTeamsSend']) {
    assert.match(executableSource(functionsDeclaration(name)), /await myTeamsGradesContext\(request\)/, `${name} goes through the sign-in check`);
  }
});

test('two students under one district ID see nothing, and neither sees the other\'s row', async () => {
  const shared = (extra) => createStore(schoolSeed(extra));
  const nothing = { classes: [], reason: model.NOTHING_TO_SHOW.SHARED_DISTRICT_ID };
  // The same number stored on two records, in any class.
  let db = shared({ 'grades/u-twin': { classId: 'other', sisStudentId: '150001' } });
  assert.deepEqual(await call(db, 'u-ada'), nothing);
  assert.deepEqual(await call(db, 'u-twin'), nothing);
  // Written with a leading zero.
  db = shared({ 'grades/u-twin': { classId: CLASS, sisStudentId: '0150001' } });
  assert.deepEqual(await call(db, 'u-ada'), nothing);
  assert.deepEqual(await call(db, 'u-twin'), nothing);
  // A legacy account whose all-digit account ID is the number (none stored).
  db = shared({ 'grades/150001': { classId: CLASS } });
  assert.deepEqual(await call(db, 'u-ada'), nothing);
  assert.deepEqual(await call(db, '150001'), nothing);
  // An account ID that was corrected away from the number does not hold it.
  db = shared({ 'grades/150001': { classId: CLASS, sisStudentId: '150077' } });
  assert.equal((await call(db, 'u-ada')).classes[0].average, 65);
  assert.deepEqual(await call(db, '150001'), { classes: [], reason: model.NOTHING_TO_SHOW.NO_ROW });
  // An account combined into another holds no number, and is shown nothing.
  db = shared({ 'grades/u-old': { classId: CLASS, sisStudentId: '150001', mergedInto: 'u-ada' } });
  assert.equal((await call(db, 'u-ada')).classes[0].average, 65);
  assert.deepEqual(await call(db, 'u-old'), { classes: [], reason: model.NOTHING_TO_SHOW.NO_RECORD });
  // And no "lock it in" for a shared number either.
  db = shared({ 'grades/u-twin': { classId: CLASS, sisStudentId: '150001' } });
  assert.deepEqual(await ask(db, 'u-twin', { classId: CLASS, key: `teams|${SECTION}|G` }), { refused: model.NOTHING_TO_SHOW.SHARED_DISTRICT_ID });
  assert.equal(db.counters.writes, 0);
});

test('a student with nothing to show gets a sentence, not an error', async () => {
  const reason = async (seed, studentId = 'u-ada') => (await call(createStore(seed), studentId)).reason;
  const seed = schoolSeed();
  assert.equal(await reason(seed, 'u-nobody'), model.NOTHING_TO_SHOW.NO_RECORD);
  assert.equal(await reason({ ...seed, 'grades/u-ada': { classId: CLASS } }), model.NOTHING_TO_SHOW.NO_DISTRICT_ID);
  assert.equal(await reason({ ...seed, 'grades/u-ada': { classId: CLASS, sisStudentId: 'abc' } }), model.NOTHING_TO_SHOW.NO_DISTRICT_ID);
  assert.equal(await reason({ ...seed, 'grades/u-ada': { sisStudentId: '150001' } }), model.NOTHING_TO_SHOW.NO_CLASS);
  assert.equal(await reason({ ...seed, [`teamsSyncClasses/${CLASS}`]: { sections: [] } }), model.NOTHING_TO_SHOW.NOT_LINKED);
  const { [`teamsSyncClasses/${CLASS}`]: _state, ...unlinked } = seed;
  assert.equal(await reason(unlinked), model.NOTHING_TO_SHOW.NOT_LINKED);
  const { [`teamsSyncClasses/${CLASS}/gradebook/${docId(CLASS, SECTION)}`]: _copy, ...unread } = seed;
  assert.equal(await reason(unread), model.NOTHING_TO_SHOW.NOT_READ);
  assert.equal(await reason({ ...seed, [`teamsSyncClasses/${CLASS}/gradebook/${docId(CLASS, SECTION)}`]: { copy: '', tooLarge: true } }), model.NOTHING_TO_SHOW.NOT_READ);
  assert.equal(await reason({ ...seed, 'grades/u-ada': { classId: CLASS, sisStudentId: '150009' } }), model.NOTHING_TO_SHOW.NO_ROW);
  // The student app reads every one of them as "nothing to show".
  assert.equal(normalizeMyTeamsGrades(await call(createStore(unread), 'u-ada')), null);
});

test('reads per call are counted, and a class opening together shares the class\'s part', async () => {
  const db = createStore(schoolSeed());
  const cache = lib.createMyTeamsGradesCache();
  await call(db, 'u-ada', {}, { cache });
  // 1 own record + 1 class sync state + 1 (no other holder of the ID) + 15
  // (the ways a 6-digit ID can be an account ID) + 1 copy + 3 targets + 1
  // class name + 1 assignment (the Warm-Up Recovery's rules).
  assert.equal(db.counters.reads, 1 + 1 + 1 + 15 + 1 + 3 + 1 + 1);
  assert.equal(db.counters.writes, 0);
  // A classmate a moment later: only their own part is read again.
  db.counters.reads = 0;
  await call(db, 'u-ben', {}, { cache });
  assert.equal(db.counters.reads, 1 + 1 + 1 + 15);
  // A what-if is the same call.
  db.counters.reads = 0;
  await call(db, 'u-ada', { whatIf: { classId: CLASS, scores: {} } }, { cache });
  assert.equal(db.counters.reads, 18);
  // After a minute the class's part is read again; the assignment's rules after five.
  db.counters.reads = 0;
  await call(db, 'u-ada', {}, { cache, now: NOW + 60 * 1000 });
  assert.equal(db.counters.reads, 18 + 5);
  db.counters.reads = 0;
  await call(db, 'u-ada', {}, { cache, now: NOW + 5 * 60 * 1000 });
  assert.equal(db.counters.reads, 18 + 5 + 1);
  // The student's own request state is never served from memory.
  db.docs.set(`teamsSyncClasses/${CLASS}`, classStateOf({ sendRequests: [{ studentId: 'u-ada', targetKey: DOL, at: new Date(NOW).toISOString(), until: new Date(NOW + 1000000).toISOString() }] }));
  const after = await call(db, 'u-ada', {}, { cache, now: NOW + 5 * 60 * 1000 + 1 });
  assert.equal(itemOf(after.classes[0], 'Lesson 1 - DOL').sendRequest.status, 'requested');
});

test('requestMyTeamsSend records one request with one write, and changes no grade', async () => {
  const db = createStore(schoolSeed());
  const key = `teams|${SECTION}|G`;
  const before = structuredClone([...db.docs].filter(([path]) => !path.startsWith(`teamsSyncClasses/${CLASS}`) || path.includes('/gradebook/')));
  const result = await ask(db, 'u-ada', { classId: CLASS, key });
  assert.equal(db.counters.writes, 1);
  assert.equal(result.added, true);
  assert.deepEqual(result.item.sendRequest, { canRequest: false, status: 'requested', requestedAt: new Date(NOW).toISOString(), sentAt: null, reason: null });
  assert.deepEqual({ ...result.item, sendRequest: null }, { ...itemOf(answerFor(), 'Lesson 1 - DOL'), sendRequest: null }, 'the item is otherwise as it was');
  assert.deepEqual(normalizeMyTeamsItem(result.item).sendRequest, result.item.sendRequest);
  // Only the class's request list changed: no grade, target or copy.
  assert.deepEqual([...db.docs].filter(([path]) => !path.startsWith(`teamsSyncClasses/${CLASS}`) || path.includes('/gradebook/')), before);
  const state = db.docs.get(`teamsSyncClasses/${CLASS}`);
  assert.deepEqual(state.sendRequests, [{ studentId: 'u-ada', targetKey: DOL, at: new Date(NOW).toISOString(), until: new Date(NOW + server.TEAMS_SEND_REQUEST_MS).toISOString() }]);
  assert.deepEqual({ ...state, sendRequests: undefined }, { ...classStateOf(), sendRequests: undefined });
  // The next load shows it; pressing again writes nothing.
  assert.equal(itemOf((await call(db, 'u-ada')).classes[0], 'Lesson 1 - DOL').sendRequest.status, 'requested');
  const again = await ask(db, 'u-ada', { classId: CLASS, key }, { now: NOW + 60000 });
  assert.equal(db.counters.writes, 1);
  assert.equal(again.item.sendRequest.requestedAt, new Date(NOW).toISOString());
  // A second grade too soon is refused in words, and nothing is written.
  assert.deepEqual(await ask(db, 'u-ada', { classId: CLASS, key: `lesson|${PRACTICE}` }, { now: NOW + 1000 }), { refused: server.TEAMS_SEND_REQUEST_REFUSALS.TOO_SOON });
  assert.equal(db.counters.writes, 1);
  assert.equal((await ask(db, 'u-ada', { classId: CLASS, key: `lesson|${PRACTICE}` }, { now: NOW + 5000 })).added, true);
  assert.equal(db.docs.get(`teamsSyncClasses/${CLASS}`).sendRequests[1].targetKey, PRACTICE);
});

test('a request that cannot be made is refused with a sentence, and nothing is written', async () => {
  const db = createStore(schoolSeed());
  const refused = async (data, studentId = 'u-ada') => (await ask(db, studentId, data)).refused;
  assert.equal(await refused({ classId: CLASS, key: `teams|${SECTION}|A` }), model.SEND_REASONS.NOTHING_TO_SEND);
  assert.equal(await refused({ classId: CLASS, key: `teams|${SECTION}|H` }), model.SEND_REASONS.NOTHING_TO_SEND);
  assert.equal(await refused({ classId: CLASS, key: 'teams|15001/06|G' }), model.SEND_REASONS.NOT_FOUND);
  assert.equal(await refused({ classId: CLASS, key: '' }), model.SEND_REASONS.NOT_FOUND);
  assert.equal(await refused({ classId: 'other', key: `teams|${SECTION}|G` }), model.SEND_REASONS.NOT_FOUND);
  assert.equal(await refused({}), model.SEND_REASONS.NOT_FOUND);
  // Ben's DOL is in TEAMS already: he has nothing to send, whatever key he names.
  assert.equal(await refused({ classId: CLASS, key: `teams|${SECTION}|G` }, 'u-ben'), model.SEND_REASONS.NOTHING_TO_SEND);
  assert.equal(await refused({ classId: CLASS, key: `lesson|${PRACTICE}` }, 'u-ben'), model.SEND_REASONS.NOT_FOUND, 'a lesson that is not his');
  assert.equal(await refused({ classId: CLASS, key: `teams|${SECTION}|G` }, 'u-nobody'), model.NOTHING_TO_SHOW.NO_RECORD);
  assert.equal(db.counters.writes, 0);
  const source = executableSource(functionsDeclaration('requestMyTeamsSend'));
  assert.match(source, /if \(result\.refused\) throw new HttpsError\("failed-precondition", result\.refused\);/, 'a refusal reaches the student as failed-precondition, in the server\'s words');
  assert.match(source, /return \{ item: result\.item \};/);
});

// The owner, 2026-12-03: the sync raises a lower grade typed into TEAMS by
// hand, so asking over one is valid. Only three things stop a request: TEAMS
// already holds at least MathMaster's grade; the grade is the teacher's
// decision (the target row's `verdict`); the teacher's review holds a raise
// (`holdRaise`). The last two say one neutral sentence.
const withWarmup = (row, base = targetsOf()) => base.map((entry) => (entry.key === WARMUP ? { ...entry, rows: [person(ADA, row), person(BEN, { grade: 92 })] } : entry));
const withDol = (row, base = targetsOf()) => base.map((entry) => (entry.key === DOL ? { ...entry, rows: [person(ADA, row), person(BEN, { grade: 91 })] } : entry));
const NONE = { canRequest: false, status: 'none', requestedAt: null, sentAt: null, reason: null };

test('a lower grade in TEAMS can be asked over, whoever typed it; a teacher\'s review or decision stops it, in one neutral sentence', () => {
  const warmup = (targets, options = {}) => itemOf(answerFor(ADA, { targets, ...options }), 'Lesson 1 - Warm-Up');
  const dol = (targets) => itemOf(answerFor(ADA, { targets }), 'Lesson 1 - DOL');
  // TEAMS shows 50 for the Warm-Up; MathMaster has 72.
  assert.deepEqual(warmup(withWarmup({ grade: 72 })).sendRequest, { ...NONE, canRequest: true });
  // TEAMS already holds at least MathMaster's grade: nothing to ask, and nothing said.
  assert.deepEqual(warmup(withWarmup({ grade: 50 })).sendRequest, NONE);
  assert.deepEqual(warmup(withWarmup({ grade: 49, holdRaise: true })).sendRequest, NONE);

  // The teacher's review holds the raise.
  const held = warmup(withWarmup({ grade: 72, holdRaise: true }));
  assert.deepEqual(held.sendRequest, { ...NONE, reason: model.SEND_REASONS.NEEDS_REVIEW });
  assert.deepEqual({ ...held, sendRequest: null }, { ...warmup(withWarmup({ grade: 72 })), sendRequest: null }, 'a hold changes nothing else: the grade, its make-up and its impact are as they were');
  // A hold is about a grade already in TEAMS. A blank is filled all the same, so it can be asked for.
  assert.deepEqual(dol(withDol({ grade: 88, holdRaise: true })).sendRequest, { ...NONE, canRequest: true });
  // A request made before the hold no longer shows as waiting.
  const asked = classStateOf({ sendRequests: [{ studentId: ADA.studentId, targetKey: WARMUP, at: '2026-12-03T10:00:00.000Z', until: '2026-12-10T10:00:00.000Z' }] });
  assert.equal(warmup(withWarmup({ grade: 72 }), { classState: asked }).sendRequest.status, 'requested');
  assert.deepEqual(warmup(withWarmup({ grade: 72, holdRaise: true }), { classState: asked }).sendRequest, { ...NONE, reason: model.SEND_REASONS.NEEDS_REVIEW });

  // The teacher's decision (a 0 that nothing raises), not in TEAMS yet.
  assert.deepEqual(dol(withDol({ grade: 0, verdict: true })).sendRequest, { ...NONE, reason: model.SEND_REASONS.NEEDS_REVIEW });
  assert.deepEqual(dol(withDol({ grade: 0 })).sendRequest, { ...NONE, canRequest: true }, 'an ordinary 0 is a grade like any other');
  assert.deepEqual(dol(withDol({ grade: 88, verdict: true })).sendRequest, { ...NONE, canRequest: true }, 'only a 0 can be a decision');
  // The same 0 once TEAMS holds it: no make-up is offered and no gain is promised, because no work raises it.
  const zeroInTeams = copyOf({ students: [{ sis: ADA.sisStudentId, average: 50, grades: { A: 60, B: 80, F: 'EX', H: 0 } }] });
  const decided = warmup(withWarmup({ grade: 0, verdict: true }), { copy: zeroInTeams });
  const ordinary = warmup(withWarmup({ grade: 0 }), { copy: zeroInTeams });
  assert.deepEqual([ordinary.makeup?.kind, ordinary.impact > 0, ordinary.whatIf], ['recovery', true, { min: 0, max: 85 }]);
  assert.deepEqual([decided.makeup, decided.impact, decided.whatIf, decided.sendRequest], [null, 0, null, NONE]);
  assert.deepEqual([decided.score, decided.status], [0, 'graded'], 'the grade itself is shown as TEAMS has it');
  // The sentence gives no reason.
  assert.doesNotMatch(model.SEND_REASONS.NEEDS_REVIEW, /cheat|integrity|dishonest|copied|phone/i);
  assert.equal(model.SEND_REASONS.NEEDS_REVIEW, 'Your teacher needs to review this grade.');
});

test('requestMyTeamsSend follows the same rules, and reads no ledger', async () => {
  const seedOf = (targets) => schoolSeed(Object.fromEntries(targets.map((entry, index) => [`teamsSyncTargets/t${index}`, { classId: CLASS, key: entry.key, target: entry }])));
  const key = `teams|${SECTION}|H`;
  // TEAMS shows a 50 nobody's ledger knows (typed by hand); MathMaster has 72. The request is recorded.
  let db = createStore(seedOf(withWarmup({ grade: 72 })));
  const cache = lib.createMyTeamsGradesCache();
  await call(db, 'u-ada', {}, { cache });
  db.counters.reads = 0;
  const asked = await ask(db, 'u-ada', { classId: CLASS, key }, { cache });
  assert.equal(asked.added, true);
  assert.equal(asked.item.sendRequest.status, 'requested');
  assert.equal(db.counters.writes, 1);
  assert.equal(db.counters.reads, 18 + 1, 'the student\'s own part, and the class once more inside the write: nothing else');
  assert.ok(![...db.docs.keys()].some((path) => path.startsWith('teamsSyncLedger/')));
  // Held for the teacher's review, or the teacher's decision: refused in the neutral sentence, nothing written.
  for (const targets of [withWarmup({ grade: 72, holdRaise: true }), withDol({ grade: 0, verdict: true })]) {
    db = createStore(seedOf(targets));
    const item = targets.find((entry) => entry.key === DOL).rows[0].verdict ? `teams|${SECTION}|G` : key;
    assert.deepEqual(await ask(db, 'u-ada', { classId: CLASS, key: item }), { refused: model.SEND_REASONS.NEEDS_REVIEW });
    assert.equal(db.counters.writes, 0);
    assert.equal(db.docs.get(`teamsSyncClasses/${CLASS}`).sendRequests, undefined);
  }
  // TEAMS already holds at least MathMaster's grade.
  db = createStore(seedOf(withWarmup({ grade: 50 })));
  assert.deepEqual(await ask(db, 'u-ada', { classId: CLASS, key }), { refused: model.SEND_REASONS.NOTHING_TO_SEND });
  assert.equal(db.counters.writes, 0);
});

test('an assignment\'s own rules decide what its make-up can record', () => {
  const caps = (assignment) => lib.capsOfAssignment(assignment, modules);
  // (`latePassOnMakeup`, 2026-12-09: the teacher's "Yes, even as a make-up"
  // switch, read here for a closed make-up; false unless it is set.)
  assert.deepEqual(caps({ title: 'Lesson' }), { retest: null, recovery: { warmup: 85, dol: 90 }, latePassOnMakeup: false });
  assert.deepEqual(caps(null), { retest: null, recovery: { warmup: null, dol: null }, latePassOnMakeup: false });
  assert.equal(caps({ rewardPolicy: { latePassEligible: true } }).latePassOnMakeup, true);
  assert.deepEqual(caps({ gradingPolicy: { recovery: { warmup: { maxRecordedScore: 80 }, dol: { enabled: false } } } }).recovery, { warmup: 80, dol: null });
  assert.deepEqual(caps({ gradingPolicy: { recovery: { enabled: false } } }).recovery, { warmup: null, dol: null });
  assert.equal(caps({ assessmentPolicy: { mode: 'testCycle' } }).retest, testCyclePolicy.DEFAULT_MAX_RECORDED_RETEST_GRADE);
  assert.equal(caps({ assessmentPolicy: { mode: 'testCycle', retest: { maxRecordedGrade: 75 } } }).retest, 75);
});

test('the sync step stores students\' requests with the class, in its own transaction', () => {
  const step = executableSource(functionsDeclaration('teamsSyncStep'));
  assert.match(step, /\.\.\.\(Array\.isArray\(result\.classState\.sendRequests\) \? \{ sendRequests: result\.classState\.sendRequests \} : \{\}\),/);
  // The copies stay server-only: no rule opens them.
  const rules = String(require('node:fs').readFileSync(new URL('../../firestore.rules', import.meta.url)));
  assert.match(rules, /match \/teamsSyncClasses\/\{classId\} \{ allow read, write: if false; \}/);
  assert.doesNotMatch(rules, /match \/teamsSyncClasses\/\{classId\}\/gradebook/);
});

test('a lesson\'s route to TEAMS: "Not sent" is not on the card, and a #Count 0 make-up is not in the projection', () => {
  const routes = (post) => ({ [PRACTICE]: { post, at: '2026-12-03T00:00:00Z', by: 'teacher@example.org' } });
  const counted = answerFor(ADA);
  const none = answerFor(ADA, { classState: classStateOf({ routes: routes('none') }) });
  const zero = answerFor(ADA, { classState: classStateOf({ routes: routes('zero') }) });
  assert.ok(itemOf(counted, 'Lesson 2 - Practice'), 'counted: listed as turned in, not in TEAMS');
  assert.equal(itemOf(none, 'Lesson 2 - Practice'), undefined, 'not sent: never on the card, so never asked for');
  assert.ok(itemOf(zero, 'Lesson 2 - Practice'), '#Count 0: still listed');
  // The #Count 0 make-up adds nothing to the projected average: the same as not sending it at all.
  assert.deepEqual(zero.projected, none.projected);
  assert.notDeepEqual(counted.projected, none.projected, 'the practice grade does move a counted projection');
});
