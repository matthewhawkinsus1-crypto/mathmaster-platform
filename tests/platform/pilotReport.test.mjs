// THE PILOT RESULTS REPORT'S CALCULATION (functions/shared/pilotReport.mjs;
// docs/plans/2026-12-11-pilot-results-report-design.md, decided by the owner
// 2026-12-11), on made-up records:
//
//   - the class and pilot versions carry exactly their fixed fields, and no
//     name, id or email of a student or teacher, whatever the input holds;
//   - weekly active, joiners and leavers, and completion as decided;
//   - a student in two classes counts in each class and once in the pilot;
//   - small numbers are hidden: a class of 4 shows no student number at all;
//   - nothing under functions/ loads the gatherer (no callable yet: the owner's).
//
// tests/integration/pilotReport runs the gatherer against the real database
// software and measures its reads for 600 students.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  COMPLETION_STATE, DEFAULT_WEEKLY_TARGET, FEWER_THAN_TEN, NOT_SHOWN, PILOT_CLASS_FIELDS, PILOT_WHOLE_FIELDS,
  buildPilotReport, buildWeekSnapshot, buildWeekSnapshots, completedPilotWeeks, pilotWeeks, weekKeyOf, weekRange,
} from '../../functions/shared/pilotReport.mjs';
import { ROSTER_QUERY_CHUNK, rosterFiltersForClasses } from '../../functions/shared/rosterMembership.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

/** A class's no-names version, found through the teacher's version (the class versions are keyed class-1, class-2, ...). */
const classOf = (report, classId) => report.class[report.teacher[classId].classKey];

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const WEEKS = pilotWeeks({ firstWeek: '2027-01-11', lastWeek: '2027-02-01' }); // four weeks

/** A made-up class of `size` students, each active in the weeks `activeFor(i)` gives. */
const makeClass = (classId, size, { activeFor = () => WEEKS, createdWeek = () => '2026-08-17', course = 'Algebra I', teacher = `${classId}.teacher@example.org` } = {}) => {
  const students = {};
  const memberships = [];
  for (let i = 0; i < size; i += 1) {
    const studentId = `${classId}-student-${i}`;
    students[studentId] = {
      name: `Made-Up Student ${classId} ${i}`,
      recordCreatedWeek: createdWeek(i),
      activeWeeks: activeFor(i),
      grading: { answersRecorded: 10, gradesSentToGradebook: 2, gradesChangedByHand: 1 },
    };
    memberships.push({ studentId, classId });
  }
  return { entry: { classId, course, name: `Made-up class ${classId}`, teachers: [teacher] }, students, memberships };
};
/**
 * The report as the real path makes it (decision D7): each week counted when it ended (buildWeekSnapshot, each from
 * the one before) and the class and pilot versions read only from those counts; the teacher's version from the same
 * made-up records. A student is on the roster from the week their account was made; their grading counts are all in
 * the last week; an assignment is due in its dueWeek, or the last week.
 */
const reportOf = ({ pilot = {}, classes, memberships, students, assignments = [], completion = {} }) => {
  const weeks = pilot.weeks || WEEKS;
  const { snapshots } = buildWeekSnapshots(weeks, (week) => ({
    classes,
    memberships: memberships.filter((m) => !students[m.studentId]?.recordCreatedWeek || students[m.studentId].recordCreatedWeek <= week),
    students: Object.fromEntries(Object.entries(students).map(([id, student]) => [id, { activeWeeks: student.activeWeeks, grading: week === weeks[weeks.length - 1] ? student.grading : {} }])),
    assignments: assignments.filter((assignment) => (assignment.dueWeek || weeks[weeks.length - 1]) === week),
    completion,
  }));
  return buildPilotReport({ pilot: { ...pilot, weeks }, classes, weekSnapshots: snapshots, teacher: { memberships, students, assignments, completion } });
};

const classOf2 = (report, key) => report.class[key];
const merge = (...made) => ({
  classes: made.map((m) => m.entry),
  students: Object.assign({}, ...made.map((m) => m.students)),
  memberships: made.flatMap((m) => m.memberships),
});

test('pilotWeeks: Monday to Monday, skipping the weeks with no school; weekRange starts each in the school\'s time zone, across the clock change', () => {
  assert.deepEqual(pilotWeeks({ firstWeek: '2027-03-01', lastWeek: '2027-03-22', skipWeeks: ['2027-03-15'] }), ['2027-03-01', '2027-03-08', '2027-03-22']);
  assert.throws(() => pilotWeeks({ firstWeek: '2027-03-02', lastWeek: '2027-03-22' }), /Monday/);
  assert.throws(() => pilotWeeks({ firstWeek: '2027-03-22', lastWeek: '2027-03-01' }), /ends after/);
  assert.throws(() => pilotWeeks({ firstWeek: 'March', lastWeek: '2027-03-01' }), /Monday dates/);
  // Chicago: six hours behind in winter, five after the second Sunday of March.
  assert.equal(new Date(weekRange('2027-03-08').startMs).toISOString(), '2027-03-08T06:00:00.000Z');
  assert.equal(new Date(weekRange('2027-03-08').endMs).toISOString(), '2027-03-15T05:00:00.000Z');
  assert.equal(weekKeyOf(Date.parse('2027-03-15T04:59:59Z')), '2027-03-08', 'Sunday night in Chicago is still the week before');
  assert.equal(weekKeyOf(Date.parse('2027-03-15T05:00:00Z')), '2027-03-15');
});

test('the class and pilot versions carry exactly their fixed fields, and every text in them is a week, a course or a hidden word', () => {
  const made = merge(makeClass('a', 12), makeClass('b', 11, { course: 'Grade 8' }));
  const report = reportOf({ pilot: { weeks: WEEKS }, ...made, assignments: [], completion: {} });
  const allowedText = new Set([...WEEKS, 'Algebra I', 'Grade 8', NOT_SHOWN, FEWER_THAN_TEN]);
  const textsIn = (value) => (Array.isArray(value) ? value.flatMap(textsIn)
    : value && typeof value === 'object' ? Object.values(value).flatMap(textsIn)
      : typeof value === 'string' ? [value] : []);
  for (const version of Object.values(report.class)) {
    assert.deepEqual(Object.keys(version), [...PILOT_CLASS_FIELDS]);
    textsIn(version).forEach((value) => assert.ok(allowedText.has(value), `unexpected text in a class version: ${value}`));
  }
  assert.deepEqual(Object.keys(report.pilot), [...PILOT_WHOLE_FIELDS]);
  textsIn(report.pilot).forEach((value) => assert.ok(allowedText.has(value) && value !== 'Algebra I' && value !== 'Grade 8', `unexpected text in the pilot version: ${value}`));
});

test('no student or teacher name, id or email reaches the class or pilot version; the teacher\'s version has the names', () => {
  const made = merge(makeClass('a', 12), makeClass('b', 15));
  const report = reportOf({ pilot: { weeks: WEEKS }, ...made, assignments: [{ assignmentId: 'made-up-assignment', classIds: ['a', 'b'] }], completion: {} });
  const outside = JSON.stringify({ class: report.class, pilot: report.pilot });
  for (const [studentId, student] of Object.entries(made.students)) {
    assert.ok(!outside.includes(studentId), `${studentId} appears`);
    assert.ok(!outside.includes(student.name), `${student.name} appears`);
  }
  for (const entry of made.classes) {
    entry.teachers.forEach((email) => assert.ok(!outside.includes(email), `${email} appears`));
    assert.ok(!outside.includes(entry.name), `${entry.name} appears`);
  }
  assert.ok(!outside.includes('made-up-assignment'));
  assert.equal(report.teacher.a.students.length, 12);
  assert.equal(report.teacher.a.students[0].name, 'Made-Up Student a 0');
});

test('weekly active: an answer in the week; an enrolled student who never answered stays in the denominator', () => {
  // 25 students: 15 active every week, 10 never answered anything (both sides 5 or more, so the shares print).
  const made = merge(makeClass('a', 25, {
    activeFor: (i) => (i < 15 ? WEEKS : []),
    createdWeek: (i) => (i < 15 ? '2026-08-17' : null),
  }));
  const version = reportOf({ pilot: { weeks: WEEKS }, ...made }).class['class-1'];
  assert.deepEqual(version.enrolledByWeek, [25, 25, 25, 25]);
  assert.deepEqual(version.activeShareByWeek, [60, 60, 60, 60], 'whole percents: 15 of 25');
  assert.equal(version.target, DEFAULT_WEEKLY_TARGET);
  assert.equal(version.weeksAtOrAboveTarget, 0);
  // Five of the ten start in week 3: 20 of 25 then, exactly the target.
  for (let i = 15; i < 20; i += 1) made.students[`a-student-${i}`].activeWeeks = WEEKS.slice(2);
  const later = reportOf({ pilot: { weeks: WEEKS }, ...made }).class['class-1'];
  assert.deepEqual(later.activeShareByWeek, [60, 60, 80, 80]);
  assert.equal(later.weeksAtOrAboveTarget, 2);
});

test('a joiner counts from the week their account was made; an account made before the pilot counts from week 1; leavers are in no week', () => {
  // 30 students, 20 active every week; one (a-student-0) whose account was made in week 3. The class version prints counts
  // rounded to 5 (decision D1), so the exact weeks are checked in the teacher's version.
  const made = merge(makeClass('a', 30, {
    createdWeek: (i) => (i === 0 ? WEEKS[2] : '2026-08-17'),
    activeFor: (i) => (i === 0 ? WEEKS.slice(2) : (i <= 20 ? WEEKS : [])),
  }));
  const report = reportOf({ pilot: { weeks: WEEKS }, ...made });
  assert.deepEqual(classOf(report, 'a').enrolledByWeek, [30, 30, 30, 30], '29, 29, 30, 30 rounded to 5');
  assert.deepEqual(classOf(report, 'a').activeShareByWeek, [67, 67, 67, 67], '20 of 29 and 21 of 30, from rounded counts: 20 of 30');
  const joiner = report.teacher.a.students.find((row) => row.studentId === 'a-student-0');
  assert.equal(joiner.countedFrom, WEEKS[2]);
  assert.equal(joiner.weeksEnrolled, 2);
  // A leaver is not on the roster: not in the memberships, so in no week and no total.
  const withoutLeaver = { ...made, memberships: made.memberships.filter((m) => m.studentId !== 'a-student-5') };
  const left = reportOf({ pilot: { weeks: WEEKS }, ...withoutLeaver });
  assert.equal(left.teacher.a.students.length, 29);
  assert.ok(!left.teacher.a.students.some((row) => row.studentId === 'a-student-5'));
});

test('a student counts from their account-creation week (the owner\'s decision, 2026-12-12): a slow starter enrolled from the start is in week 1', () => {
  // 50 students whose records were made before the pilot; 40 answer in week 1, 10 only from week 2. All 50 are in
  // week 1's denominator, so week 1 reads 40 of 50, not the 40 of 40 a first-answer rule would give.
  const made = merge(makeClass('a', 50, { activeFor: (i) => (i < 40 ? WEEKS : WEEKS.slice(1)) }));
  const report = reportOf({ pilot: { weeks: WEEKS }, ...made });
  assert.deepEqual(classOf(report, 'a').enrolledByWeek, [50, 50, 50, 50]);
  assert.equal(classOf(report, 'a').activeShareByWeek[0], 80, '40 of 50');
  assert.ok(!('joinerRule' in report), 'one rule, no option');
});

test('a real joiner counts from the week their record was made, and a record with no date from week 1', () => {
  const made = merge(makeClass('a', 12));
  made.students['a-student-0'].recordCreatedWeek = WEEKS[2];
  made.students['a-student-0'].activeWeeks = WEEKS.slice(2);
  made.students['a-student-1'].recordCreatedWeek = null;
  const report = reportOf({ pilot: { weeks: WEEKS }, ...made });
  assert.deepEqual(report.class['class-1'].enrolledByWeek, [10, 10, 10, 10], '11, 11, 12, 12 rounded to 5');
  const rowOf = (id) => report.teacher.a.students.find((row) => row.studentId === id);
  assert.equal(rowOf('a-student-0').countedFrom, WEEKS[2]);
  assert.equal(rowOf('a-student-1').countedFrom, WEEKS[0]);
});

test('completion: complete over assigned, per class and once per student and assignment for the pilot; the median per assignment', () => {
  const made = merge(makeClass('a', 12), makeClass('b', 12));
  const assignments = [{ assignmentId: 'x', classIds: ['a', 'b'] }, { assignmentId: 'y', classIds: ['a'] }];
  const completion = {};
  Object.keys(made.students).forEach((studentId, index) => {
    // x: every other student; y (class a only): the first seven of a.
    completion[studentId] = { x: index % 2 ? COMPLETION_STATE.COMPLETE : COMPLETION_STATE.IN_PROGRESS, y: index < 7 ? COMPLETION_STATE.COMPLETE : COMPLETION_STATE.IN_PROGRESS };
  });
  const report = reportOf({ pilot: { weeks: WEEKS }, ...made, assignments, completion });
  // Class a: x 6 of 12, y 7 of 12 -> 13 of 24, printed from rounded counts as 15 of 25; each assignment 5 of 10.
  assert.equal(classOf(report, 'a').completionShare, 60);
  assert.equal(classOf(report, 'a').completionMedianByAssignment, 50);
  assert.equal(classOf(report, 'a').assignmentsCounted, 2);
  // Class b: x only, 6 of 12 -> 5 of 10.
  assert.equal(classOf(report, 'b').completionShare, 50);
  // The pilot: 24 pairs for x (12 complete), 12 for y (7) -> 19 of 36 -> 20 of 35.
  assert.equal(report.pilot.completionShare, 57);
  assert.equal(report.teacher.a.students[1].assignmentsComplete, 2);
});

test('a student in two classes counts in each class and once in the pilot', () => {
  const made = merge(makeClass('a', 10), makeClass('b', 10));
  made.memberships.push({ studentId: 'a-student-0', classId: 'b' });
  const report = reportOf({ pilot: { weeks: WEEKS }, ...made, assignments: [{ assignmentId: 'x', classIds: ['a', 'b'] }] });
  assert.equal(classOf(report, 'a').enrolledFirstWeek, 10);
  assert.equal(classOf(report, 'b').enrolledFirstWeek, 10, '11 rounded to 5');
  assert.equal(report.pilot.enrolledFirstWeek, 20, 'one student, counted once');
  assert.equal(report.pilot.answersRecorded, 200, 'their answers counted once');
  assert.equal(report.pilot.assignmentsCounted, 1);
  // Five of a finish x (the shared student among them), and four of b's own: 5 of 11 in b, and 9 of 20 in the
  // pilot (not 10 of 21: the shared student's x is one piece of work). Printed from rounded counts: 5 of 10, 10 of 20.
  const finishers = ['a-student-0', 'a-student-1', 'a-student-2', 'a-student-3', 'a-student-4', 'b-student-0', 'b-student-1', 'b-student-2', 'b-student-3'];
  const completion = Object.fromEntries(Object.keys(made.students).map((id) => [id, { x: finishers.includes(id) ? COMPLETION_STATE.COMPLETE : COMPLETION_STATE.IN_PROGRESS }]));
  const finished = reportOf({ pilot: { weeks: WEEKS }, ...made, assignments: [{ assignmentId: 'x', classIds: ['a', 'b'] }], completion });
  assert.equal(classOf(finished, 'a').completionShare, 50);
  assert.equal(classOf(finished, 'b').completionShare, 50);
  assert.equal(finished.pilot.completionShare, 50);
  assert.equal(finished.teacher.b.students.filter((row) => row.assignmentsComplete === 1).length, 5, 'exact in the teacher\'s version');
  assert.equal(report.teacher.b.students.length, 11);
});

test('a class of 4 shows no student number at all, and is left out of the pilot\'s figures (decision D2)', () => {
  const made = merge(makeClass('a', 12), makeClass('tiny', 4));
  const report = reportOf({ pilot: { weeks: WEEKS }, ...made, assignments: [{ assignmentId: 'x', classIds: ['a', 'tiny'] }], completion: {} });
  const tiny = classOf(report, 'tiny');
  // Weeks at target counts printed weeks, and none is printed: 0, with all four not shown (finding 11).
  assert.equal(tiny.weeksAtOrAboveTarget, 0);
  assert.equal(tiny.weeksNotShown, 4);
  const studentNumbers = ['enrolledFirstWeek', 'enrolledLastWeek', 'enrolledByWeek', 'leftDuringPilot', 'activeShareByWeek',
    'completionShare', 'completionMedianByAssignment', 'answersRecorded', 'gradesSentToGradebook', 'gradesChangedByHand'];
  for (const field of studentNumbers) {
    [tiny[field]].flat().forEach((value) => assert.ok(value === NOT_SHOWN, `${field} shows ${value} for a class of 4`));
  }
  assert.equal(classOf(report, 'a').enrolledFirstWeek, 10, '12 rounded to 5');
  // The pilot's 16 minus class a's 12 would give the class of 4 back (audit finding 1, R2): the pilot is class a only,
  // and says about how many students in small classes are not included.
  assert.equal(report.pilot.enrolledFirstWeek, 10);
  assert.equal(report.pilot.answersRecorded, 120, 'class a\'s 12 students, 10 answers each');
  assert.equal(report.pilot.classesCount, 1);
  assert.equal(report.pilot.teachersCount, 1);
  assert.equal(report.pilot.studentsInSmallClassesNotIncluded, FEWER_THAN_TEN, '4 students (decision D9)');
  assert.deepEqual(classOf(report, 'a'), reportOf({ pilot: { weeks: WEEKS }, ...merge(makeClass('a', 12)), assignments: [{ assignmentId: 'x', classIds: ['a'] }], completion: {} }).class['class-1']);
  // A student of the small class who is also in an included class is in the pilot through it, and not counted twice.
  const shared = merge(makeClass('a', 12), makeClass('tiny', 4));
  shared.memberships.push({ studentId: 'a-student-0', classId: 'tiny' });
  shared.memberships = shared.memberships.filter((m) => m.studentId !== 'tiny-student-0' || m.classId !== 'tiny');
  const sharedReport = reportOf({ pilot: { weeks: WEEKS }, ...shared });
  assert.equal(sharedReport.pilot.studentsInSmallClassesNotIncluded, FEWER_THAN_TEN, '3 students');
  // The teacher's own version is not hidden: it is their students.
  assert.equal(report.teacher.tiny.students.length, 4);
});

test('in a class of 10 or more, a week with fewer than 10 enrolled prints nothing; the other figures print rounded', () => {
  const made = merge(makeClass('a', 12, { createdWeek: (i) => (i < 4 ? '2026-08-17' : WEEKS[1]) }));
  Object.values(made.students).forEach((student) => { student.grading = { answersRecorded: 50, gradesSentToGradebook: 4, gradesChangedByHand: 0 }; });
  made.students['a-student-0'].grading.gradesSentToGradebook = 0;
  const version = reportOf({ pilot: { weeks: WEEKS }, ...made }).class['class-1'];
  // Week 1: only the 4 with earlier answers are counted.
  assert.equal(version.enrolledByWeek[0], NOT_SHOWN);
  assert.equal(version.activeShareByWeek[0], NOT_SHOWN);
  assert.equal(version.enrolledByWeek[1], 10, '12 rounded to 5');
  // Weeks 2 to 4: 12 of 12, printed from rounded counts as 100%.
  assert.deepEqual(version.activeShareByWeek.slice(1), [100, 100, 100]);
  assert.equal(version.weeksAtOrAboveTarget, 3, 'counted over printed weeks only');
  assert.equal(version.weeksNotShown, 1);
  assert.equal(version.gradesChangedByHand, 0, 'a count of 0 among 12 students rounds to 0');
  assert.equal(version.gradesSentToGradebook, 45, '44 rounded to 5');
  assert.equal(version.answersRecorded, 600, 'already a multiple of 5');
});

test('the classes and teachers of a pilot are counted, not named, and not hidden', () => {
  const made = merge(makeClass('a', 12, { teacher: 'one@example.org' }), makeClass('b', 12, { teacher: 'one@example.org' }), makeClass('c', 12, { teacher: 'two@example.org' }));
  const report = reportOf({ pilot: { weeks: WEEKS }, ...made });
  assert.equal(report.pilot.classesCount, 3);
  assert.equal(report.pilot.teachersCount, 2);
});

test('the roster filter: the class field today, in chunks of 30, and nothing for no classes', () => {
  assert.deepEqual(rosterFiltersForClasses([]), []);
  assert.deepEqual(rosterFiltersForClasses([' ', null]), []);
  const ids = Array.from({ length: 65 }, (_, i) => `class-${String(i).padStart(2, '0')}`);
  const filters = rosterFiltersForClasses([...ids, ids[0]]);
  assert.equal(ROSTER_QUERY_CHUNK, 30);
  assert.deepEqual(filters.map((filter) => filter.values.length), [30, 30, 5]);
  assert.deepEqual(filters.flatMap((filter) => filter.values), ids);
  filters.forEach((filter) => assert.deepEqual([filter.field, filter.op], ['classId', 'in']));
});

test('only the pilot report\'s callables load the gatherer; they and the student deletion load the snapshot store; nothing else loads any of them', () => {
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name === 'node_modules' || entry.name.startsWith('.')) return [];
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : (/\.(c|m)?js$/.test(entry.name) ? [full] : []);
  });
  const loaders = walk(path.join(repoRoot, 'functions'))
    .filter((file) => /pilotReportGatherer|pilotReport\.mjs|pilotSnapshotStore/.test(executableSource(fs.readFileSync(file, 'utf8'))))
    .map((file) => path.relative(repoRoot, file).split(path.sep).join('/'))
    .sort();
  // The gatherer and the snapshot store load the calculation; the callables (functions/pilotReportFunctions.js) load
  // all three; the student deletion (functions/accountsFunctions.js) loads the store alone, to forget a student.
  assert.deepEqual(loaders, ['functions/accountsFunctions.js', 'functions/lib/pilotReportGatherer.js', 'functions/lib/pilotSnapshotStore.js', 'functions/pilotReportFunctions.js']);
  const accounts = executableSource(fs.readFileSync(path.join(repoRoot, 'functions/accountsFunctions.js'), 'utf8'));
  assert.ok(!/pilotReportGatherer|pilotReport\.mjs/.test(accounts), 'the deletion loads the store alone');
});

/*
 * EVERY PRINTED FIGURE IS SAFE AGAINST SUBTRACTION (audit of ffbc0eb2e, finding 1).
 *
 * For each additive figure of the pilot version (students enrolled and active in each week, completion, the grading
 * counts), the reader can subtract the same figure of every class whose figure is printed. What is left describes the
 * pilot's students in no such class. That group must be empty or at least SMALL_GROUP: never a hidden class of one.
 * The groups are worked out here from the input, not from the calculation.
 */
const subtractionResiduals = ({ report, made, assignments = [] }) => {
  const weeks = report.pilot.weeks;
  const classIds = made.classes.map((entry) => entry.classId);
  const membersOf = (classId) => made.memberships.filter((m) => m.classId === classId).map((m) => m.studentId);
  const startOf = (studentId) => {
    const first = made.students[studentId]?.recordCreatedWeek;
    return first && first > weeks[0] ? first : weeks[0];
  };
  const enrolledIn = (studentId, week) => week >= startOf(studentId);
  const printed = (value) => value !== NOT_SHOWN && value !== null && value !== undefined;
  // The pilot is the classes of 10 or more (decision D2): a smaller class is left out of its figures.
  const everyone = [...new Set(classIds.filter((classId) => membersOf(classId).length >= 10).flatMap(membersOf))];
  const residuals = [];
  const check = (figure, pilotValue, groupOf, classValueOf) => {
    if (!printed(pilotValue)) return;
    const covered = new Set(classIds.filter((classId) => printed(classValueOf(classId))).flatMap((classId) => groupOf(membersOf(classId))));
    const left = groupOf(everyone).filter((studentId) => !covered.has(studentId));
    residuals.push({ figure, size: left.length });
  };
  weeks.forEach((week, index) => {
    const inWeek = (ids) => ids.filter((id) => enrolledIn(id, week));
    check(`enrolledByWeek[${index}]`, report.pilot.enrolledByWeek[index], inWeek, (c) => classOf(report, c).enrolledByWeek[index]);
    check(`activeShareByWeek[${index}]`, report.pilot.activeShareByWeek[index], inWeek, (c) => classOf(report, c).activeShareByWeek[index]);
  });
  const withWork = (ids) => ids.filter((id) => assignments.some((a) => a.classIds.some((c) => membersOf(c).includes(id))));
  check('completionShare', report.pilot.completionShare, withWork, (c) => classOf(report, c).completionShare);
  for (const field of ['answersRecorded', 'gradesSentToGradebook', 'gradesChangedByHand']) {
    check(field, report.pilot[field], (ids) => ids, (c) => classOf(report, c)[field]);
  }
  return residuals;
};

test('the pilot minus its printed classes never leaves a group of 1 to 9: a small class is not in the pilot (decision D2)', () => {
  const layouts = [
    [12, 11, 1], // a class of one beside two large ones (the audit's case)
    [12, 11, 4], // a class of four
    [12, 4, 3], // two small classes together still under 10
    [15, 12, 6, 5], // two small classes together 11
    [9, 30], // a class of nine
    [3, 3, 3], // a pilot of nine
    [20, 20], // nothing small
  ];
  for (const sizes of layouts) {
    const made = merge(...sizes.map((size, index) => makeClass(`k${index}`, size)));
    const assignments = [{ assignmentId: 'x', classIds: made.classes.map((entry) => entry.classId) }];
    const report = reportOf({ pilot: { weeks: WEEKS }, ...made, assignments, completion: {} });
    for (const { figure, size } of subtractionResiduals({ report, made, assignments })) {
      assert.ok(size === 0 || size >= 10, `classes of ${sizes.join(', ')}: ${figure} printed for the pilot leaves ${size} students when its printed classes are subtracted`);
    }
  }
});

test('a share is computed from rounded counts, so it names no child: 1 of 12 active prints as 0 of 12 does (audit finding 2, decision D1)', () => {
  const shareFor = (activeCount) => reportOf({ pilot: { weeks: WEEKS }, ...merge(makeClass('a', 12, { activeFor: (i) => (i < activeCount ? WEEKS : []) })) }).class['class-1'].activeShareByWeek[0];
  // 12 rounds to 10; 0, 1 and 2 round to 0; 3 to 7 to 5; 8 to 12 to 10.
  assert.deepEqual([0, 1, 2].map(shareFor), [0, 0, 0], 'one child active looks the same as none');
  assert.deepEqual([3, 4, 5, 6, 7].map(shareFor), [50, 50, 50, 50, 50]);
  assert.deepEqual([8, 9, 10, 11, 12].map(shareFor), [100, 100, 100, 100, 100], 'all 12 looks the same as 8 of 12');
});

test('weeks at target are counted from the PRINTED shares, over printed weeks only (decision D9)', () => {
  // 399 of 499 is 79.96%, printed from rounded counts (400 of 500) as 80%: what is printed is what is counted, so a
  // reader can check it, and the count carries nothing the printed shares do not.
  const made = merge(makeClass('a', 499, { activeFor: (i) => (i < 399 ? WEEKS : []) }));
  const version = reportOf({ pilot: { weeks: WEEKS }, ...made }).class['class-1'];
  assert.equal(version.activeShareByWeek[0], 80);
  assert.equal(version.weeksAtOrAboveTarget, 4, 'every printed share is 80%');
  const below = merge(makeClass('b', 500, { activeFor: (i) => (i < 397 ? WEEKS : []) }));
  assert.deepEqual(reportOf({ pilot: { weeks: WEEKS }, ...below }).class['class-1'].activeShareByWeek, [79, 79, 79, 79], '395 of 500');
  assert.equal(reportOf({ pilot: { weeks: WEEKS }, ...below }).class['class-1'].weeksAtOrAboveTarget, 0);
});

test('the count of answers is named for what it counts: every answer the server recorded (audit finding 8)', () => {
  // It counts each answer record (grades/{student}/evidenceEvents) in the pilot's weeks; it does not tell a server's
  // grading from a person's, so it is not called "graded automatically".
  assert.ok(PILOT_CLASS_FIELDS.includes('answersRecorded') && PILOT_WHOLE_FIELDS.includes('answersRecorded'));
  assert.ok(!PILOT_CLASS_FIELDS.includes('answersGradedAutomatically') && !PILOT_WHOLE_FIELDS.includes('answersGradedAutomatically'));
});

test('the week in progress is not scored: only weeks that have ended count (audit finding 12)', () => {
  const lastMonday = WEEKS[WEEKS.length - 1];
  const wednesday = weekRange(lastMonday).startMs + 2 * 24 * 3600 * 1000;
  assert.deepEqual(completedPilotWeeks(WEEKS, wednesday), WEEKS.slice(0, -1), 'Wednesday of the last week: three weeks');
  assert.deepEqual(completedPilotWeeks(WEEKS, weekRange(lastMonday).endMs), WEEKS, 'the Monday after: all four');
  assert.deepEqual(completedPilotWeeks(WEEKS, weekRange(WEEKS[0]).endMs - 1), [], 'before the first week ends: none');
});

test('one hidden week does not hide "weeks at target": it counts the printed weeks and says how many were not shown (audit finding 11)', () => {
  // 30 students; 26 accounts made in week 2, so week 1 has 4 enrolled (hidden); weeks 2 to 4: 25 of 30 active.
  const made = merge(makeClass('a', 30, {
    createdWeek: (i) => (i < 4 ? '2026-08-17' : WEEKS[1]),
    activeFor: (i) => (i < 25 ? WEEKS : []),
  }));
  const version = reportOf({ pilot: { weeks: WEEKS }, ...made }).class['class-1'];
  assert.equal(version.activeShareByWeek[0], NOT_SHOWN);
  assert.equal(version.weeksAtOrAboveTarget, 3, 'the three printed weeks, all at target');
  assert.equal(version.weeksNotShown, 1);
  assert.ok(PILOT_CLASS_FIELDS.includes('weeksNotShown') && PILOT_WHOLE_FIELDS.includes('weeksNotShown'));
});

test('the class versions are keyed class-1, class-2, ...: no class id, which can be made from a period name, reaches them (audit finding 13)', () => {
  const made = merge(makeClass('period-3-smith', 12), makeClass('period-1-jones', 12));
  const report = reportOf({ pilot: { weeks: WEEKS }, ...made });
  assert.deepEqual(Object.keys(report.class), ['class-1', 'class-2']);
  // The pilot's class order (by id): period-1-jones is class-1. Only the teacher's version holds the map.
  assert.equal(report.teacher['period-1-jones'].classKey, 'class-1');
  assert.equal(report.teacher['period-3-smith'].classKey, 'class-2');
  const outside = JSON.stringify({ class: report.class, pilot: report.pilot });
  assert.ok(!/period|smith|jones/i.test(outside), outside.slice(0, 200));
});

test('the class keys are the pilot record\'s: a class added later does not move the others (audit R14)', () => {
  const made = merge(makeClass('a', 12), makeClass('b', 12), makeClass('c', 12));
  const report = reportOf({ pilot: { weeks: WEEKS, classKeys: { a: 'class-1', c: 'class-2', b: 'class-3' } }, ...made });
  assert.equal(report.teacher.a.classKey, 'class-1');
  assert.equal(report.teacher.c.classKey, 'class-2');
  assert.equal(report.teacher.b.classKey, 'class-3');
  assert.deepEqual(Object.keys(report.class), ['class-1', 'class-2', 'class-3']);
  assert.throws(() => reportOf({ pilot: { weeks: WEEKS, classKeys: { a: 'class-1', c: 'class-1', b: 'class-2' } }, ...made }), /class key/);
  assert.throws(() => reportOf({ pilot: { weeks: WEEKS, classKeys: { a: 'class-1', c: 'class-2' } }, ...made }), /class key/);
});

/*
 * NOTHING IS RECONSTRUCTED; A STORED WEEK HOLDS COUNTS ONLY (decisions D7 and D8, after the audit's third pass).
 */

test('no stored week, no report; a week with none is not in it (decision D7)', () => {
  const made = merge(makeClass('a', 12));
  assert.throws(() => buildPilotReport({ pilot: { weeks: WEEKS }, classes: made.classes, weekSnapshots: {} }), /No stored week yet/);
  const { snapshots } = buildWeekSnapshots([WEEKS[0], WEEKS[2]], () => ({ ...made, students: made.students }));
  const report = buildPilotReport({ pilot: { weeks: WEEKS }, classes: made.classes, weekSnapshots: snapshots });
  assert.deepEqual(report.class['class-1'].weeks, [WEEKS[0], WEEKS[2]]);
  assert.ok(!('weeksReconstructed' in report.class['class-1']), 'no week is reconstructed, so there is nothing to count');
});

test('a stored week holds counts only: no student\'s id, list or number is in it (decision D8)', () => {
  const made = merge(makeClass('a', 12), makeClass('b', 4));
  const completion = Object.fromEntries(Object.keys(made.students).map((id) => [id, { x: COMPLETION_STATE.COMPLETE }]));
  const { snapshot, members } = buildWeekSnapshot({ week: WEEKS[0], ...made, assignments: [{ assignmentId: 'x', classIds: ['a', 'b'] }], completion });
  const stored = JSON.stringify(snapshot);
  Object.keys(made.students).forEach((id) => assert.ok(!stored.includes(id), `${id} is in a stored week`));
  const numbersOnly = (value, where) => {
    if (Array.isArray(value)) return value.forEach((item, index) => numbersOnly(item, `${where}[${index}]`));
    if (value && typeof value === 'object') return Object.entries(value).forEach(([key, item]) => numbersOnly(item, `${where}.${key}`));
    assert.ok(typeof value === 'number' || typeof value === 'boolean' || ['a', 'b', 'x', WEEKS[0], FEWER_THAN_TEN].includes(value), `${where} holds ${value}`);
    return undefined;
  };
  numbersOnly(snapshot, 'week');
  assert.deepEqual(Object.keys(snapshot.classes.a).sort(), ['activeCount', 'answersRecorded', 'assignmentsDue', 'enrolledCount', 'gradesChangedByHand', 'gradesSentToGradebook', 'joined', 'left', 'prints'].sort());
  // The one place an id lives: the rolling record, with the week each student has been in the class since.
  assert.equal(Object.keys(members.classes.a).length, 12);
  assert.equal(members.classes.a['a-student-0'], WEEKS[0]);
});

/** A made-up world, and the same world after one student leaves, moves to another class, or is deleted. */
const generator = (seed) => {
  let state = seed;
  return () => { state = (state * 1103515245 + 12345) % 2147483648; return state / 2147483648; };
};
const worldOf = (random) => {
  const made = merge(...Array.from({ length: 2 + Math.floor(random() * 3) }, (_, c) => makeClass(`k${c}`, 1 + Math.floor(random() * 25), {
    activeFor: () => WEEKS.filter(() => random() < 0.7),
  })));
  Object.values(made.students).forEach((student) => {
    student.grading = { answersRecorded: Math.floor(random() * 30), gradesSentToGradebook: Math.floor(random() * 3), gradesChangedByHand: Math.floor(random() * 2) };
  });
  return made;
};
const changedWorld = (made, random) => {
  const victim = made.memberships[Math.floor(random() * made.memberships.length)];
  const kind = ['leaves', 'moves', 'deleted'][Math.floor(random() * 3)];
  const other = made.classes.find((entry) => entry.classId !== victim.classId);
  const memberships = made.memberships.filter((m) => m.studentId !== victim.studentId);
  if (kind === 'moves' && other) memberships.push({ studentId: victim.studentId, classId: other.classId });
  const students = { ...made.students };
  if (kind === 'deleted') delete students[victim.studentId];
  return { ...made, memberships, students };
};
const weekly = (world) => (week) => ({
  ...world,
  students: Object.fromEntries(Object.entries(world.students).map(([id, student]) => [id, { activeWeeks: student.activeWeeks, grading: week ? student.grading : {} }])),
});

test('two exports either side of a leave, a move or a deletion: every figure of a week in both is byte-identical (decision D7)', () => {
  for (const seed of [20261212, 7, 424242]) {
    const random = generator(seed);
    for (let w = 0; w < 60; w += 1) {
      const world = worldOf(random);
      const changed = changedWorld(world, random);
      // Weeks 1 to 3 were stored before the change; week 4 after it.
      const first = buildWeekSnapshots(WEEKS.slice(0, 3), weekly(world));
      const fourth = buildWeekSnapshot({ week: WEEKS[3], ...weekly(changed)(WEEKS[3]), previous: first.members }).snapshot;
      const exportOne = buildPilotReport({ pilot: { weeks: WEEKS }, classes: world.classes, weekSnapshots: first.snapshots });
      const exportTwo = buildPilotReport({ pilot: { weeks: WEEKS }, classes: world.classes, weekSnapshots: first.snapshots });
      const exportThree = buildPilotReport({ pilot: { weeks: WEEKS }, classes: world.classes, weekSnapshots: { ...first.snapshots, [WEEKS[3]]: fourth } });
      const label = `seed ${seed}, world ${w}`;
      assert.equal(JSON.stringify([exportTwo.class, exportTwo.pilot]), JSON.stringify([exportOne.class, exportOne.pilot]), `${label}: the same weeks, after the change`);
      const weeklyFigures = (version) => [version.enrolledByWeek.slice(0, 3), version.activeShareByWeek.slice(0, 3)];
      for (const [key, version] of Object.entries(exportOne.class)) {
        assert.deepEqual(weeklyFigures(exportThree.class[key]), weeklyFigures(version), `${label}, ${key}: weeks 1 to 3 after week 4 was added`);
      }
      assert.deepEqual(weeklyFigures(exportThree.pilot), weeklyFigures(exportOne.pilot), `${label}, pilot: weeks 1 to 3 after week 4 was added`);
    }
  }
});

test('a count OF students under 10 prints as "fewer than 10": the leavers, and the students in small classes not included (decision D9)', () => {
  const weeks = WEEKS;
  const made = merge(makeClass('a', 30), makeClass('tiny', 4));
  // Three of class a leave after week 2.
  const gone = ['a-student-0', 'a-student-1', 'a-student-2'];
  const { snapshots } = buildWeekSnapshots(weeks, (week) => ({
    ...made,
    memberships: made.memberships.filter((m) => week < weeks[2] || !gone.includes(m.studentId)),
  }));
  const report = buildPilotReport({ pilot: { weeks }, classes: made.classes, weekSnapshots: snapshots });
  assert.equal(classOf2(report, 'class-1').leftDuringPilot, FEWER_THAN_TEN, '3 leavers');
  assert.equal(report.pilot.leftDuringPilot, FEWER_THAN_TEN);
  assert.equal(report.pilot.studentsInSmallClassesNotIncluded, FEWER_THAN_TEN, '4 students');
  // Twelve leave: 10, rounded.
  const many = Array.from({ length: 12 }, (_, i) => `a-student-${i}`);
  const later = buildWeekSnapshots(weeks, (week) => ({ ...made, memberships: made.memberships.filter((m) => week < weeks[2] || !many.includes(m.studentId)) }));
  assert.equal(buildPilotReport({ pilot: { weeks }, classes: made.classes, weekSnapshots: later.snapshots }).class['class-1'].leftDuringPilot, 10);
});

test('a class that drops under 10 stops printing from that week on; its past weeks, and the pilot\'s, stay as they were (decision D9)', () => {
  const made = merge(makeClass('a', 12), makeClass('b', 20));
  // Class a: 12, then 9 in week 2, then 12 again from week 3.
  const away = ['a-student-0', 'a-student-1', 'a-student-2'];
  const weekly = (week) => ({ ...made, memberships: made.memberships.filter((m) => week !== WEEKS[1] || !away.includes(m.studentId)) });
  const two = buildWeekSnapshots(WEEKS.slice(0, 2), weekly);
  const all = buildWeekSnapshots(WEEKS, weekly);
  const early = buildPilotReport({ pilot: { weeks: WEEKS }, classes: made.classes, weekSnapshots: two.snapshots });
  const late = buildPilotReport({ pilot: { weeks: WEEKS }, classes: made.classes, weekSnapshots: all.snapshots });
  assert.deepEqual(late.class['class-1'].enrolledByWeek, [10, NOT_SHOWN, NOT_SHOWN, NOT_SHOWN], 'back to 12, but it stopped in week 2');
  assert.deepEqual(late.class['class-1'].enrolledByWeek.slice(0, 2), early.class['class-1'].enrolledByWeek);
  assert.deepEqual(late.pilot.enrolledByWeek.slice(0, 2), early.pilot.enrolledByWeek, 'the pilot\'s past weeks do not change');
  assert.deepEqual(late.pilot.enrolledByWeek, [30, 20, 20, 20], 'from week 2 the pilot is class b only');
});

test('the teacher\'s version shows a student who moved in only from the week they joined this class, and says the earlier weeks are not shown (decision D10)', () => {
  const made = merge(makeClass('a', 12), makeClass('b', 12));
  // a-student-0 was in class a for weeks 1 and 2, and in class b from week 3: the rolling record says so.
  made.memberships = made.memberships.filter((m) => m.studentId !== 'a-student-0');
  made.memberships.push({ studentId: 'a-student-0', classId: 'b' });
  const weekly = (week) => ({ ...made, memberships: week < WEEKS[2]
    ? [...made.memberships.filter((m) => m.studentId !== 'a-student-0'), { studentId: 'a-student-0', classId: 'a' }]
    : made.memberships });
  const { snapshots, members } = buildWeekSnapshots(WEEKS, weekly);
  assert.equal(members.classes.b['a-student-0'], WEEKS[2]);
  const assignments = [{ assignmentId: 'early', classIds: ['a', 'b'], dueWeek: WEEKS[0] }, { assignmentId: 'late', classIds: ['b'], dueWeek: WEEKS[3] }];
  const completion = { 'a-student-0': { early: COMPLETION_STATE.COMPLETE, late: COMPLETION_STATE.COMPLETE } };
  const report = buildPilotReport({ pilot: { weeks: WEEKS }, classes: made.classes, weekSnapshots: snapshots, teacher: { ...made, assignments, completion, since: members.classes } });
  const row = report.teacher.b.students.find((entry) => entry.studentId === 'a-student-0');
  assert.equal(row.inClassSince, WEEKS[2]);
  assert.equal(row.earlierWeeksNotShown, true, 'the page says: joined this class in week 3; earlier work is not shown');
  assert.deepEqual(row.activeWeeks, WEEKS.slice(2), 'weeks 1 and 2 were earned in class a');
  assert.equal(row.weeksEnrolled, 2);
  assert.equal(row.assignmentsAssigned, 1, 'only the assignment due since they joined');
  assert.equal(row.assignmentsComplete, 1);
  const stayer = report.teacher.b.students.find((entry) => entry.studentId === 'b-student-0');
  assert.equal(stayer.inClassSince, WEEKS[0]);
  assert.equal(stayer.earlierWeeksNotShown, false);
  assert.equal(stayer.assignmentsAssigned, 2);
  // On a roster now but in no stored week of this class: nothing is shown for them, and the page says so.
  const newcomer = buildPilotReport({ pilot: { weeks: WEEKS }, classes: made.classes, weekSnapshots: snapshots, teacher: { ...made, memberships: [...made.memberships, { studentId: 'a-student-1', classId: 'b' }], assignments, completion, since: members.classes } })
    .teacher.b.students.find((entry) => entry.studentId === 'a-student-1');
  assert.equal(newcomer.inClassSince, null);
  assert.equal(newcomer.earlierWeeksNotShown, true);
  assert.equal(newcomer.weeksEnrolled, 0);
  assert.equal(newcomer.answersRecorded, null, 'their counts are not attributed to this class');
});

test('a student who moves into a class that prints is no pilot leaver, and a stopped class\'s students are not leavers either (audit, fourth pass, F1)', () => {
  // The audit's case: one student moves from a class of 10 to a class of 20; nobody leaves the pilot.
  const small = makeClass('class-a', 10);
  const large = makeClass('class-b', 20);
  const { classes, students, memberships } = merge(small, large);
  const mover = 'class-a-student-0';
  const weekly = (week) => ({
    classes,
    memberships: week === WEEKS[0] ? memberships : memberships.map((m) => (m.studentId === mover ? { ...m, classId: 'class-b' } : m)),
    students: Object.fromEntries(Object.keys(students).map((id) => [id, { activeWeeks: WEEKS, grading: {} }])),
  });
  const { snapshots } = buildWeekSnapshots(WEEKS.slice(0, 2), weekly);
  const second = snapshots[WEEKS[1]];
  assert.equal(second.classes['class-a'].prints, false, 'class-a dropped to 9 and stopped');
  assert.equal(second.pilot.left, 0, 'nobody is on no roster of the pilot');
  assert.equal(second.pilot.joined, 0);
  assert.equal(second.pilot.studentsInSmallClassesNotIncluded, FEWER_THAN_TEN, 'the stopped class\'s nine, stored as they print');
  // A student who really leaves every roster is a pilot leaver.
  const { snapshots: gone } = buildWeekSnapshots(WEEKS.slice(0, 2), (week) => ({
    ...weekly(week),
    memberships: week === WEEKS[0] ? memberships : memberships.filter((m) => m.studentId !== 'class-b-student-3'),
  }));
  assert.equal(gone[WEEKS[1]].pilot.left, 1);
});

test('a week that does not print says "not shown", never "fewer than 5": a class running 10, 9, 15, 15 (audit, fourth pass, F2)', async () => {
  const { NOT_SHOWN } = await import('../../functions/shared/pilotReport.mjs');
  assert.equal(NOT_SHOWN, 'not shown');
  const made = makeClass('class-1', 15);
  const sizes = [10, 9, 15, 15];
  const { snapshots } = buildWeekSnapshots(WEEKS, (week) => ({
    classes: [made.entry],
    memberships: made.memberships.slice(0, sizes[WEEKS.indexOf(week)]),
    students: Object.fromEntries(Object.keys(made.students).map((id) => [id, { activeWeeks: WEEKS, grading: {} }])),
  }));
  const report = buildPilotReport({ pilot: { weeks: WEEKS }, classes: [made.entry], weekSnapshots: snapshots });
  assert.deepEqual(report.class['class-1'].enrolledByWeek, [10, NOT_SHOWN, NOT_SHOWN, NOT_SHOWN]);
  assert.equal(report.class['class-1'].enrolledLastWeek, NOT_SHOWN);
  // A class that never prints: its sums and its leavers are not shown either (they are not "fewer than 5").
  const tiny = makeClass('class-1', 4);
  const never = reportOf(merge(tiny));
  ['enrolledFirstWeek', 'leftDuringPilot', 'answersRecorded', 'gradesSentToGradebook', 'gradesChangedByHand'].forEach((field) => assert.equal(never.class['class-1'][field], NOT_SHOWN, field));
  assert.ok(!JSON.stringify(report).includes('fewer than 5') && !JSON.stringify(never).includes('fewer than 5'));
});

test('a class-week that does not print stores { prints: false } and nothing else: a class of 1\'s stored week does not differ with that student\'s activity (audit, fourth pass, F4)', () => {
  const big = makeClass('class-big', 12);
  const lone = makeClass('class-lone', 1);
  const { classes, memberships } = merge(big, lone);
  const loneId = 'class-lone-student-0';
  const storedWith = (busy) => buildWeekSnapshots(WEEKS.slice(0, 2), (week) => ({
    classes,
    memberships,
    students: {
      ...Object.fromEntries(Object.keys(big.students).map((id) => [id, { activeWeeks: WEEKS, grading: { answersRecorded: 3 } }])),
      [loneId]: busy
        ? { activeWeeks: WEEKS, grading: { answersRecorded: 40, gradesSentToGradebook: 6, gradesChangedByHand: 2 } }
        : { activeWeeks: [], grading: {} },
    },
    assignments: week === WEEKS[1] ? [{ assignmentId: 'lone-a', classIds: ['class-lone'] }, { assignmentId: 'big-a', classIds: ['class-big'] }] : [],
    completion: busy ? { [loneId]: { 'lone-a': COMPLETION_STATE.COMPLETE } } : {},
  })).snapshots;
  const busy = storedWith(true);
  const idle = storedWith(false);
  WEEKS.slice(0, 2).forEach((week) => {
    assert.deepEqual(busy[week].classes['class-lone'], { prints: false }, `${week}: the lone class stores only that it does not print`);
    assert.equal(JSON.stringify(busy[week]), JSON.stringify(idle[week]), `${week}: nothing stored differs with the lone student's activity`);
  });
  // The report reads the flag alone: the lone class is not shown, and its completion is "not shown".
  const report = buildPilotReport({ pilot: { weeks: WEEKS.slice(0, 2) }, classes, weekSnapshots: busy });
  const loneVersion = Object.values(report.class).find((version) => version.weeksNotShown === 2);
  assert.ok(loneVersion);
  assert.equal(loneVersion.completionShare, NOT_SHOWN);
  assert.deepEqual(loneVersion.enrolledByWeek, [NOT_SHOWN, NOT_SHOWN]);
});

test('who may ask for which version: a teacher gets only their own class\'s version; the class-by-class and pilot versions stay with the district\'s administrators (audit, fourth pass, F5)', async () => {
  const { PILOT_REPORT_AUDIENCES, reportFor } = await import('../../functions/shared/pilotReport.mjs');
  assert.deepEqual(PILOT_REPORT_AUDIENCES, { teacher: ['teacher'], districtAdministrator: ['teacher', 'class', 'pilot'] }, 'widening who sees what is the owner\'s call');
  const report = reportOf(merge(makeClass('class-a', 12), makeClass('class-b', 14)));
  const own = reportFor(report, { role: 'teacher', ownClassIds: ['class-a'] });
  assert.deepEqual(Object.keys(own).sort(), ['firstWeek', 'lastWeek', 'notes', 'teacher']);
  assert.deepEqual(Object.keys(own.teacher), ['class-a']);
  assert.ok(!JSON.stringify(own).includes('class-b'), 'nothing of another class');
  assert.ok(!Object.hasOwn(own.teacher['class-a'], 'classKey') || own.teacher['class-a'].classKey === undefined, 'no key into the no-names versions');
  assert.deepEqual(reportFor(report, { role: 'teacher', ownClassIds: [] }).teacher, {}, 'a teacher of no pilot class gets nothing');
  const admin = reportFor(report, { role: 'districtAdministrator' });
  assert.deepEqual(Object.keys(admin).sort(), ['class', 'firstWeek', 'lastWeek', 'notes', 'pilot', 'teacher']);
  assert.equal(JSON.stringify(admin), JSON.stringify(report));
  for (const role of ['student', 'platformStaff', '', undefined]) assert.throws(() => reportFor(report, { role }), /may not/, String(role));
});

// Second, independent tests for three of the audit's mutations that each rested on one test (fourth pass).
test('grading counts are summed over printed weeks only, whatever a stored week that does not print holds (audit M8, second test)', () => {
  const counts = (n, answers) => ({ enrolledCount: n, activeCount: n, joined: 0, left: 0, answersRecorded: answers, gradesSentToGradebook: answers, gradesChangedByHand: answers, assignmentsDue: [], prints: true });
  // Hand-made stored weeks; the hidden week carries counts as an older or altered record might.
  const weekSnapshots = {
    [WEEKS[0]]: { week: WEEKS[0], classes: { c: counts(12, 100) }, pilot: { ...counts(12, 100), classesIncluded: ['c'], studentsInSmallClassesNotIncluded: 0 } },
    [WEEKS[1]]: { week: WEEKS[1], classes: { c: { ...counts(12, 7000), prints: false } }, pilot: { ...counts(0, 0), classesIncluded: [], studentsInSmallClassesNotIncluded: 12 } },
    [WEEKS[2]]: { week: WEEKS[2], classes: { c: counts(12, 200) }, pilot: { ...counts(12, 200), classesIncluded: ['c'], studentsInSmallClassesNotIncluded: 0 } },
  };
  const report = buildPilotReport({ pilot: { weeks: WEEKS.slice(0, 3) }, classes: [{ classId: 'c', course: 'Algebra I', teachers: [] }], weekSnapshots });
  ['answersRecorded', 'gradesSentToGradebook', 'gradesChangedByHand'].forEach((field) => {
    assert.equal(report.class['class-1'][field], 300, `${field}: weeks 1 and 3, not the week not shown`);
    assert.equal(report.pilot[field], 300, field);
  });
  assert.equal(report.class['class-1'].weeksNotShown, 1);
});

test('a student who moved in is counted from the week the rolling record gives, not from week 1, nor from their account\'s week (audit M14, second test)', () => {
  const made = merge(makeClass('d', 12));
  // A hand-written rolling record: d-student-5 has been in class d since week 2; their account is older than the pilot.
  const since = { d: Object.fromEntries(Object.keys(made.students).map((id) => [id, id === 'd-student-5' ? WEEKS[1] : WEEKS[0]])) };
  const { snapshots } = buildWeekSnapshots(WEEKS, () => made);
  const assignments = [{ assignmentId: 'w1', classIds: ['d'], dueWeek: WEEKS[0] }, { assignmentId: 'w2', classIds: ['d'], dueWeek: WEEKS[1] }];
  const completion = { 'd-student-5': { w1: COMPLETION_STATE.COMPLETE, w2: COMPLETION_STATE.COMPLETE } };
  const report = buildPilotReport({ pilot: { weeks: WEEKS }, classes: made.classes, weekSnapshots: snapshots, teacher: { ...made, assignments, completion, since } });
  const row = report.teacher.d.students.find((entry) => entry.studentId === 'd-student-5');
  assert.equal(row.inClassSince, WEEKS[1]);
  assert.equal(row.weeksEnrolled, 3);
  assert.deepEqual(row.activeWeeks, WEEKS.slice(1));
  assert.equal(row.weeksActive, 3);
  assert.equal(row.assignmentsAssigned, 1, 'w1 was due before they joined');
  assert.equal(row.earlierWeeksNotShown, true);
});

test('the rolling record keeps the week each student has been in a class since: not reset each week; a student who leaves and comes back starts again (audit M15, second test)', () => {
  const made = makeClass('e', 12);
  const at = (week) => {
    const index = WEEKS.indexOf(week);
    return made.memberships.filter((m) => (m.studentId === 'e-student-1' ? index >= 1 : true) && (m.studentId === 'e-student-2' ? index !== 1 : true));
  };
  let previous = null;
  const sinceByWeek = WEEKS.map((week) => {
    const { members } = buildWeekSnapshot({ week, classes: [made.entry], memberships: at(week), students: made.students, previous });
    previous = members;
    return members.classes.e;
  });
  assert.deepEqual(sinceByWeek.map((since) => since['e-student-0']), [WEEKS[0], WEEKS[0], WEEKS[0], WEEKS[0]], 'a stayer, from week 1 throughout');
  assert.deepEqual(sinceByWeek.map((since) => since['e-student-1'] || null), [null, WEEKS[1], WEEKS[1], WEEKS[1]], 'a joiner, from week 2 throughout');
  assert.deepEqual(sinceByWeek.map((since) => since['e-student-2'] || null), [WEEKS[0], null, WEEKS[2], WEEKS[2]], 'left in week 2, back from week 3');
});

test('a week or group not shown says "not shown" in every field, shares too: a stopped week of 15, and a class with nothing due (audit, fifth pass, F2)', () => {
  // In a printed week every share has 10 or more behind it, so the only thing a hidden word can mark is a week not shown.
  const made = makeClass('class-1', 15);
  const sizes = [10, 9, 15, 15];
  const { snapshots } = buildWeekSnapshots(WEEKS, (week) => ({
    classes: [made.entry],
    memberships: made.memberships.slice(0, sizes[WEEKS.indexOf(week)]),
    students: Object.fromEntries(Object.keys(made.students).map((id) => [id, { activeWeeks: WEEKS, grading: {} }])),
  }));
  const report = buildPilotReport({ pilot: { weeks: WEEKS }, classes: [made.entry], weekSnapshots: snapshots });
  const version = report.class['class-1'];
  assert.equal(snapshots[WEEKS[2]].classes['class-1'].prints, false, 'week 3 has 15 enrolled and is not shown: the class stopped');
  assert.deepEqual(version.activeShareByWeek, [100, NOT_SHOWN, NOT_SHOWN, NOT_SHOWN]);
  assert.equal(version.completionShare, NOT_SHOWN, 'nothing due in the printed week, and weeks not shown');
  assert.equal(version.completionMedianByAssignment, NOT_SHOWN);
  const text = JSON.stringify(report);
  assert.ok(!text.includes('too few to show') && !text.includes('fewer than 5'), 'only "not shown" marks a figure that is not printed');
  // Every week printed and nothing due: there is nothing to show, and nothing is hidden.
  const all = reportOf(merge(makeClass('class-1', 12)));
  assert.equal(all.class['class-1'].completionShare, null);
});

test('a student who moves into a small class and then leaves the district is a pilot leaver: leavers count against everyone ever in the pilot (audit, fifth pass, F1)', () => {
  // The audit's case: a class of 12 and a class of 4; one student moves from the 12 to the 4, then leaves the district.
  const large = makeClass('class-big', 12);
  const small = makeClass('class-small', 4);
  const { classes, students, memberships } = merge(large, small);
  const mover = 'class-big-student-0';
  const rosterIn = [
    memberships,
    memberships.map((m) => (m.studentId === mover ? { ...m, classId: 'class-small' } : m)),
    memberships.filter((m) => m.studentId !== mover),
    memberships.filter((m) => m.studentId !== mover),
  ];
  const run = (rosters) => buildWeekSnapshots(WEEKS, (week) => ({
    classes,
    memberships: rosters[WEEKS.indexOf(week)],
    students: Object.fromEntries(Object.keys(students).map((id) => [id, { activeWeeks: WEEKS, grading: {} }])),
  }));
  const { snapshots, members } = run(rosterIn);
  assert.deepEqual(WEEKS.map((week) => snapshots[week].pilot.left), [0, 0, 1, 0], 'counted once, the week they left every roster');
  assert.ok(!JSON.stringify(members).includes(mover), 'the rolling record holds no one who left');
  // A student only ever in the small class who leaves was never in the pilot's figures: not a pilot leaver.
  const smallOnly = 'class-small-student-1';
  const { snapshots: other } = run(WEEKS.map((week, index) => (index < 2 ? memberships : memberships.filter((m) => m.studentId !== smallOnly))));
  assert.deepEqual(WEEKS.map((week) => other[week].pilot.left), [0, 0, 0, 0]);
  // Coming back after moving away and back again is not joining the pilot anew.
  const { snapshots: back } = run([memberships, rosterIn[1], memberships, memberships]);
  assert.deepEqual(WEEKS.map((week) => back[week].pilot.joined), [12, 0, 0, 0]);
});

test('a stored pilot week keeps the students in small classes as the count prints, never exact: a class of 4, a stopped class of 13 (audit, fifth pass, F4)', () => {
  const big = makeClass('class-big', 12);
  const small = makeClass('class-small', 4);
  const { classes, memberships } = merge(big, small);
  const quiet = (ids) => Object.fromEntries(ids.map((id) => [id, { activeWeeks: [], grading: {} }]));
  const { snapshots } = buildWeekSnapshots(WEEKS.slice(0, 2), () => ({ classes, memberships, students: quiet(memberships.map((m) => m.studentId)) }));
  WEEKS.slice(0, 2).forEach((week) => assert.equal(snapshots[week].pilot.studentsInSmallClassesNotIncluded, FEWER_THAN_TEN, week));
  // A class that printed with 10, dropped to 9 and stopped, then grew to 13: its 13 are stored rounded, as they print.
  const was = makeClass('class-was', 13);
  const all = merge(big, was);
  const sizes = [10, 9, 13];
  const { snapshots: stopped } = buildWeekSnapshots(WEEKS.slice(0, 3), (week) => ({
    classes: all.classes,
    memberships: [...big.memberships, ...was.memberships.slice(0, sizes[WEEKS.indexOf(week)])],
    students: quiet(all.memberships.map((m) => m.studentId)),
  }));
  assert.equal(stopped[WEEKS[2]].classes['class-was'].prints, false, 'the class stopped');
  assert.deepEqual(WEEKS.slice(0, 3).map((week) => stopped[week].pilot.studentsInSmallClassesNotIncluded), [FEWER_THAN_TEN, FEWER_THAN_TEN, 15]);
  const report = buildPilotReport({ pilot: { weeks: WEEKS.slice(0, 3) }, classes: all.classes, weekSnapshots: stopped });
  assert.equal(report.pilot.studentsInSmallClassesNotIncluded, 15, 'printed as stored');
});

test('a role is matched exactly: " teacher", "teacher ", "TEACHER", an inherited name or a non-string is refused, never given a version (audit, fifth pass, N12)', async () => {
  const { reportFor } = await import('../../functions/shared/pilotReport.mjs');
  const report = reportOf(merge(makeClass('class-a', 12), makeClass('class-b', 14)));
  const near = [' teacher', 'teacher ', 'TEACHER', ' districtAdministrator', 'districtAdministrator\n', 'toString', '__proto__', 'constructor', { toString: () => 'districtAdministrator' }, ['teacher'], null];
  for (const role of near) assert.throws(() => reportFor(report, { role, ownClassIds: ['class-a'] }), /may not/, JSON.stringify(String(role)));
  assert.throws(() => reportFor(report, { role: 'teacher', ownClassIds: 'class-a' }), /classes/, 'a teacher\'s classes are a list');
});

test('a stored week says which meaning it was counted under: version 4 since the fifth audit (audit, sixth pass)', () => {
  // 3: the fourth audit's weeks. 4: leavers counted against everIncluded (F1) and the students in small classes
  // not included stored as they print (F4). A week stored under 3 means something else; a reader can tell.
  const made = makeClass('a', 12);
  const { snapshot } = buildWeekSnapshot({ week: WEEKS[0], ...made });
  assert.equal(snapshot.schemaVersion, 4);
});

test('the report\'s notes say a student deleted between two weeks is not counted as having left, in every version (audit, sixth pass)', async () => {
  const { PILOT_REPORT_NOTES, pilotOnly, reportFor } = await import('../../functions/shared/pilotReport.mjs');
  assert.ok(PILOT_REPORT_NOTES.includes('A student whose record was deleted between two weeks is not counted as having left.'));
  assert.ok(Object.isFrozen(PILOT_REPORT_NOTES));
  const report = reportOf(makeClass('class-a', 12));
  assert.deepEqual(report.notes, PILOT_REPORT_NOTES);
  assert.deepEqual(pilotOnly(report).notes, PILOT_REPORT_NOTES, 'the whole-pilot version');
  assert.deepEqual(reportFor(report, { role: 'districtAdministrator' }).notes, PILOT_REPORT_NOTES, 'the administrator\'s');
  assert.deepEqual(reportFor(report, { role: 'teacher', ownClassIds: ['class-a'] }).notes, PILOT_REPORT_NOTES, 'the teacher\'s');
});
