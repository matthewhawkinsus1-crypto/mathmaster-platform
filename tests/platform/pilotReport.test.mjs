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
  COMPLETION_STATE, DEFAULT_JOINER_RULE, DEFAULT_WEEKLY_TARGET, HIDDEN_COUNT, JOINER_RULES, HIDDEN_SHARE, PILOT_CLASS_FIELDS, PILOT_WHOLE_FIELDS,
  buildPilotReport, buildWeekSnapshot, completedPilotWeeks, pilotWeeks, weekKeyOf, weekRange,
} from '../../functions/shared/pilotReport.mjs';
import { ROSTER_QUERY_CHUNK, rosterFiltersForClasses } from '../../functions/shared/rosterMembership.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

/** A class's no-names version, found through the teacher's version (the class versions are keyed class-1, class-2, ...). */
const classOf = (report, classId) => report.class[report.teacher[classId].classKey];

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const WEEKS = pilotWeeks({ firstWeek: '2027-01-11', lastWeek: '2027-02-01' }); // four weeks

/** A made-up class of `size` students, each active in the weeks `activeFor(i)` gives. */
const makeClass = (classId, size, { activeFor = () => WEEKS, firstAnswerWeek = () => '2026-12-07', course = 'Algebra I', teacher = `${classId}.teacher@example.org` } = {}) => {
  const students = {};
  const memberships = [];
  for (let i = 0; i < size; i += 1) {
    const studentId = `${classId}-student-${i}`;
    students[studentId] = {
      name: `Made-Up Student ${classId} ${i}`,
      firstAnswerWeek: firstAnswerWeek(i),
      activeWeeks: activeFor(i),
      grading: { answersRecorded: 10, gradesSentToGradebook: 2, gradesChangedByHand: 1 },
    };
    memberships.push({ studentId, classId });
  }
  return { entry: { classId, course, name: `Made-up class ${classId}`, teachers: [teacher] }, students, memberships };
};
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
  const report = buildPilotReport({ pilot: { weeks: WEEKS }, ...made, assignments: [], completion: {} });
  const allowedText = new Set([...WEEKS, 'Algebra I', 'Grade 8', HIDDEN_COUNT, HIDDEN_SHARE]);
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
  const report = buildPilotReport({ pilot: { weeks: WEEKS }, ...made, assignments: [{ assignmentId: 'made-up-assignment', classIds: ['a', 'b'] }], completion: {} });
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
    firstAnswerWeek: (i) => (i < 15 ? '2026-12-07' : null),
  }));
  const version = buildPilotReport({ pilot: { weeks: WEEKS }, ...made }).class['class-1'];
  assert.deepEqual(version.enrolledByWeek, [25, 25, 25, 25]);
  assert.deepEqual(version.activeShareByWeek, [60, 60, 60, 60], 'whole percents: 15 of 25');
  assert.equal(version.target, DEFAULT_WEEKLY_TARGET);
  assert.equal(version.weeksAtOrAboveTarget, 0);
  // Five of the ten start in week 3: 20 of 25 then, exactly the target.
  for (let i = 15; i < 20; i += 1) made.students[`a-student-${i}`].activeWeeks = WEEKS.slice(2);
  const later = buildPilotReport({ pilot: { weeks: WEEKS }, ...made }).class['class-1'];
  assert.deepEqual(later.activeShareByWeek, [60, 60, 80, 80]);
  assert.equal(later.weeksAtOrAboveTarget, 2);
});

test('joiners count from the week of their first answer; a student whose first answer was before the pilot counts from week 1; leavers are in no week', () => {
  // 30 students, 20 active every week; one (a-student-0) first answers in week 3. The class version prints counts
  // rounded to 5 (decision D1), so the exact weeks are checked in the teacher's version.
  const made = merge(makeClass('a', 30, {
    firstAnswerWeek: (i) => (i === 0 ? WEEKS[2] : '2026-12-07'),
    activeFor: (i) => (i === 0 ? WEEKS.slice(2) : (i <= 20 ? WEEKS : [])),
  }));
  const report = buildPilotReport({ pilot: { weeks: WEEKS }, ...made });
  assert.deepEqual(classOf(report, 'a').enrolledByWeek, [30, 30, 30, 30], '29, 29, 30, 30 rounded to 5');
  assert.deepEqual(classOf(report, 'a').activeShareByWeek, [67, 67, 67, 67], '20 of 29 and 21 of 30, from rounded counts: 20 of 30');
  const joiner = report.teacher.a.students.find((row) => row.studentId === 'a-student-0');
  assert.equal(joiner.countedFrom, WEEKS[2]);
  assert.equal(joiner.weeksEnrolled, 2);
  // A leaver is not on the roster: not in the memberships, so in no week and no total.
  const withoutLeaver = { ...made, memberships: made.memberships.filter((m) => m.studentId !== 'a-student-5') };
  const left = buildPilotReport({ pilot: { weeks: WEEKS }, ...withoutLeaver });
  assert.equal(left.teacher.a.students.length, 29);
  assert.ok(!left.teacher.a.students.some((row) => row.studentId === 'a-student-5'));
});

test('THE JOINER RULE, both ways, on a class where 40 of 50 answer in week 1 and 10 first answer in week 2 (enrolled from the start)', () => {
  // 'firstAnswer' (decision 3, the default until the owner answers): the ten slow starters look like joiners and
  // leave week 1's denominator, so week 1 reads 40 of 40: 100%.
  // 'recordCreated' (the fix put to the owner): their records were made before the pilot, so they count from week 1
  // and week 1 reads 40 of 50.
  const made = merge(makeClass('a', 50, {
    firstAnswerWeek: (i) => (i < 40 ? '2026-12-07' : WEEKS[1]),
    activeFor: (i) => (i < 40 ? WEEKS : WEEKS.slice(1)),
  }));
  Object.values(made.students).forEach((student) => { student.recordCreatedWeek = '2026-08-17'; });
  const firstAnswer = buildPilotReport({ pilot: { weeks: WEEKS }, ...made });
  assert.equal(firstAnswer.joinerRule, DEFAULT_JOINER_RULE);
  assert.equal(DEFAULT_JOINER_RULE, JOINER_RULES.FIRST_ANSWER);
  assert.deepEqual(classOf(firstAnswer, 'a').enrolledByWeek, [40, 50, 50, 50]);
  assert.equal(classOf(firstAnswer, 'a').activeShareByWeek[0], 100, '40 of 40');
  const recordCreated = buildPilotReport({ pilot: { weeks: WEEKS, joinerRule: JOINER_RULES.RECORD_CREATED }, ...made });
  assert.equal(recordCreated.joinerRule, 'recordCreated');
  assert.deepEqual(classOf(recordCreated, 'a').enrolledByWeek, [50, 50, 50, 50]);
  assert.equal(classOf(recordCreated, 'a').activeShareByWeek[0], 80, '40 of 50');
});

test('the recordCreated rule still counts a real joiner from the week their record was made, and a record with no date from week 1', () => {
  const made = merge(makeClass('a', 12));
  made.students['a-student-0'].recordCreatedWeek = WEEKS[2];
  made.students['a-student-0'].activeWeeks = WEEKS.slice(2);
  made.students['a-student-1'].recordCreatedWeek = null;
  const report = buildPilotReport({ pilot: { weeks: WEEKS, joinerRule: 'recordCreated' }, ...made });
  assert.deepEqual(report.class['class-1'].enrolledByWeek, [10, 10, 10, 10], '11, 11, 12, 12 rounded to 5');
  const rowOf = (id) => report.teacher.a.students.find((row) => row.studentId === id);
  assert.equal(rowOf('a-student-0').countedFrom, WEEKS[2]);
  assert.equal(rowOf('a-student-1').countedFrom, WEEKS[0]);
  assert.throws(() => buildPilotReport({ pilot: { weeks: WEEKS, joinerRule: 'whenever' }, ...made }), /Unknown joiner rule/);
});

test('completion: complete over assigned, per class and once per student and assignment for the pilot; the median per assignment', () => {
  const made = merge(makeClass('a', 12), makeClass('b', 12));
  const assignments = [{ assignmentId: 'x', classIds: ['a', 'b'] }, { assignmentId: 'y', classIds: ['a'] }];
  const completion = {};
  Object.keys(made.students).forEach((studentId, index) => {
    // x: every other student; y (class a only): the first seven of a.
    completion[studentId] = { x: index % 2 ? COMPLETION_STATE.COMPLETE : COMPLETION_STATE.IN_PROGRESS, y: index < 7 ? COMPLETION_STATE.COMPLETE : COMPLETION_STATE.IN_PROGRESS };
  });
  const report = buildPilotReport({ pilot: { weeks: WEEKS }, ...made, assignments, completion });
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
  const report = buildPilotReport({ pilot: { weeks: WEEKS }, ...made, assignments: [{ assignmentId: 'x', classIds: ['a', 'b'] }] });
  assert.equal(classOf(report, 'a').enrolledFirstWeek, 10);
  assert.equal(classOf(report, 'b').enrolledFirstWeek, 10, '11 rounded to 5');
  assert.equal(report.pilot.enrolledFirstWeek, 20, 'one student, counted once');
  assert.equal(report.pilot.answersRecorded, 200, 'their answers counted once');
  assert.equal(report.pilot.assignmentsCounted, 1);
  // Five of a finish x (the shared student among them), and four of b's own: 5 of 11 in b, and 9 of 20 in the
  // pilot (not 10 of 21: the shared student's x is one piece of work). Printed from rounded counts: 5 of 10, 10 of 20.
  const finishers = ['a-student-0', 'a-student-1', 'a-student-2', 'a-student-3', 'a-student-4', 'b-student-0', 'b-student-1', 'b-student-2', 'b-student-3'];
  const completion = Object.fromEntries(Object.keys(made.students).map((id) => [id, { x: finishers.includes(id) ? COMPLETION_STATE.COMPLETE : COMPLETION_STATE.IN_PROGRESS }]));
  const finished = buildPilotReport({ pilot: { weeks: WEEKS }, ...made, assignments: [{ assignmentId: 'x', classIds: ['a', 'b'] }], completion });
  assert.equal(classOf(finished, 'a').completionShare, 50);
  assert.equal(classOf(finished, 'b').completionShare, 50);
  assert.equal(finished.pilot.completionShare, 50);
  assert.equal(finished.teacher.b.students.filter((row) => row.assignmentsComplete === 1).length, 5, 'exact in the teacher\'s version');
  assert.equal(report.teacher.b.students.length, 11);
});

test('a class of 4 shows no student number at all, and is left out of the pilot\'s figures (decision D2)', () => {
  const made = merge(makeClass('a', 12), makeClass('tiny', 4));
  const report = buildPilotReport({ pilot: { weeks: WEEKS }, ...made, assignments: [{ assignmentId: 'x', classIds: ['a', 'tiny'] }], completion: {} });
  const tiny = classOf(report, 'tiny');
  // Weeks at target counts printed weeks, and none is printed: 0, with all four not shown (finding 11).
  assert.equal(tiny.weeksAtOrAboveTarget, 0);
  assert.equal(tiny.weeksNotShown, 4);
  const studentNumbers = ['enrolledFirstWeek', 'enrolledLastWeek', 'enrolledByWeek', 'leftDuringPilot', 'activeShareByWeek',
    'completionShare', 'completionMedianByAssignment', 'answersRecorded', 'gradesSentToGradebook', 'gradesChangedByHand'];
  for (const field of studentNumbers) {
    [tiny[field]].flat().forEach((value) => assert.ok(value === HIDDEN_COUNT || value === HIDDEN_SHARE, `${field} shows ${value} for a class of 4`));
  }
  assert.equal(classOf(report, 'a').enrolledFirstWeek, 10, '12 rounded to 5');
  // The pilot's 16 minus class a's 12 would give the class of 4 back (audit finding 1, R2): the pilot is class a only,
  // and says about how many students in small classes are not included.
  assert.equal(report.pilot.enrolledFirstWeek, 10);
  assert.equal(report.pilot.answersRecorded, 120, 'class a\'s 12 students, 10 answers each');
  assert.equal(report.pilot.classesCount, 1);
  assert.equal(report.pilot.teachersCount, 1);
  assert.equal(report.pilot.studentsInSmallClassesNotIncluded, 5, 'about 5 (4 rounded to 5)');
  assert.deepEqual(classOf(report, 'a'), buildPilotReport({ pilot: { weeks: WEEKS }, ...merge(makeClass('a', 12)), assignments: [{ assignmentId: 'x', classIds: ['a'] }], completion: {} }).class['class-1']);
  // A student of the small class who is also in an included class is in the pilot through it, and not counted twice.
  const shared = merge(makeClass('a', 12), makeClass('tiny', 4));
  shared.memberships.push({ studentId: 'a-student-0', classId: 'tiny' });
  shared.memberships = shared.memberships.filter((m) => m.studentId !== 'tiny-student-0' || m.classId !== 'tiny');
  const sharedReport = buildPilotReport({ pilot: { weeks: WEEKS }, ...shared });
  assert.equal(sharedReport.pilot.studentsInSmallClassesNotIncluded, 5, '3 rounded to 5');
  // The teacher's own version is not hidden: it is their students.
  assert.equal(report.teacher.tiny.students.length, 4);
});

test('in a class of 10 or more, a week with fewer than 10 enrolled prints nothing; the other figures print rounded', () => {
  const made = merge(makeClass('a', 12, { firstAnswerWeek: (i) => (i < 4 ? '2026-12-07' : WEEKS[1]) }));
  Object.values(made.students).forEach((student) => { student.grading = { answersRecorded: 50, gradesSentToGradebook: 4, gradesChangedByHand: 0 }; });
  made.students['a-student-0'].grading.gradesSentToGradebook = 0;
  const version = buildPilotReport({ pilot: { weeks: WEEKS }, ...made }).class['class-1'];
  // Week 1: only the 4 with earlier answers are counted.
  assert.equal(version.enrolledByWeek[0], HIDDEN_COUNT);
  assert.equal(version.activeShareByWeek[0], HIDDEN_SHARE);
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
  const report = buildPilotReport({ pilot: { weeks: WEEKS }, ...made });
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

test('nothing under functions/ loads the gatherer or the snapshot store, and only they load the calculation', () => {
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name === 'node_modules' || entry.name.startsWith('.')) return [];
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : (/\.(c|m)?js$/.test(entry.name) ? [full] : []);
  });
  const loaders = walk(path.join(repoRoot, 'functions'))
    .filter((file) => /pilotReportGatherer|pilotReport\.mjs|pilotSnapshotStore/.test(executableSource(fs.readFileSync(file, 'utf8'))))
    .map((file) => path.relative(repoRoot, file).split(path.sep).join('/'))
    .sort();
  // The gatherer and the snapshot store load the calculation; nothing loads either of them.
  assert.deepEqual(loaders, ['functions/lib/pilotReportGatherer.js', 'functions/lib/pilotSnapshotStore.js']);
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
    const first = made.students[studentId]?.firstAnswerWeek;
    return first && first > weeks[0] ? first : weeks[0];
  };
  const enrolledIn = (studentId, week) => week >= startOf(studentId);
  const printed = (value) => value !== HIDDEN_COUNT && value !== HIDDEN_SHARE && value !== null && value !== undefined;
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
    const report = buildPilotReport({ pilot: { weeks: WEEKS }, ...made, assignments, completion: {} });
    for (const { figure, size } of subtractionResiduals({ report, made, assignments })) {
      assert.ok(size === 0 || size >= 10, `classes of ${sizes.join(', ')}: ${figure} printed for the pilot leaves ${size} students when its printed classes are subtracted`);
    }
  }
});

test('a share is computed from rounded counts, so it names no child: 1 of 12 active prints as 0 of 12 does (audit finding 2, decision D1)', () => {
  const shareFor = (activeCount) => buildPilotReport({ pilot: { weeks: WEEKS }, ...merge(makeClass('a', 12, { activeFor: (i) => (i < activeCount ? WEEKS : []) })) }).class['class-1'].activeShareByWeek[0];
  // 12 rounds to 10; 0, 1 and 2 round to 0; 3 to 7 to 5; 8 to 12 to 10.
  assert.deepEqual([0, 1, 2].map(shareFor), [0, 0, 0], 'one child active looks the same as none');
  assert.deepEqual([3, 4, 5, 6, 7].map(shareFor), [50, 50, 50, 50, 50]);
  assert.deepEqual([8, 9, 10, 11, 12].map(shareFor), [100, 100, 100, 100, 100], 'all 12 looks the same as 8 of 12');
});

test('a week reaches the target on the share itself, not its rounding: 399 of 499 (79.96%) is not 80% (audit finding 10)', () => {
  const made = merge(makeClass('a', 499, { activeFor: (i) => (i < 399 ? WEEKS : []) }));
  const version = buildPilotReport({ pilot: { weeks: WEEKS }, ...made }).class['class-1'];
  assert.equal(version.activeShareByWeek[0], 80, 'printed from rounded counts (400 of 500) as 80%');
  assert.equal(version.weeksAtOrAboveTarget, 0, 'but below the target');
  const exactly = merge(makeClass('b', 500, { activeFor: (i) => (i < 400 ? WEEKS : []) }));
  assert.equal(buildPilotReport({ pilot: { weeks: WEEKS }, ...exactly }).class['class-1'].weeksAtOrAboveTarget, 4, '400 of 500 is');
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
  // 30 students; 26 first answer in week 2, so week 1 has 4 enrolled (hidden); weeks 2 to 4: 25 of 30 active.
  const made = merge(makeClass('a', 30, {
    firstAnswerWeek: (i) => (i < 4 ? '2026-12-07' : WEEKS[1]),
    activeFor: (i) => (i < 25 ? WEEKS : []),
  }));
  const version = buildPilotReport({ pilot: { weeks: WEEKS }, ...made }).class['class-1'];
  assert.equal(version.activeShareByWeek[0], HIDDEN_SHARE);
  assert.equal(version.weeksAtOrAboveTarget, 3, 'the three printed weeks, all at target');
  assert.equal(version.weeksNotShown, 1);
  assert.ok(PILOT_CLASS_FIELDS.includes('weeksNotShown') && PILOT_WHOLE_FIELDS.includes('weeksNotShown'));
});

test('the class versions are keyed class-1, class-2, ...: no class id, which can be made from a period name, reaches them (audit finding 13)', () => {
  const made = merge(makeClass('period-3-smith', 12), makeClass('period-1-jones', 12));
  const report = buildPilotReport({ pilot: { weeks: WEEKS }, ...made });
  assert.deepEqual(Object.keys(report.class), ['class-1', 'class-2']);
  // The pilot's class order (by id): period-1-jones is class-1. Only the teacher's version holds the map.
  assert.equal(report.teacher['period-1-jones'].classKey, 'class-1');
  assert.equal(report.teacher['period-3-smith'].classKey, 'class-2');
  const outside = JSON.stringify({ class: report.class, pilot: report.pilot });
  assert.ok(!/period|smith|jones/i.test(outside), outside.slice(0, 200));
});

/*
 * WHO WAS IN EACH WEEK, AND WHAT WAS COUNTED (audit findings 5, 6, 7, 9; design section 11). A week that has a
 * snapshot is read from it and never recomputed: a past week's figures are the same whenever the report is made.
 */
const snapshotFor = (week, made, assignments = []) => buildWeekSnapshot({ week, ...made, assignments });

test('a week snapshot is the same document whatever order its inputs come in', () => {
  const made = merge(makeClass('a', 12), makeClass('b', 12));
  const assignments = [{ assignmentId: 'x', classIds: ['a', 'b'], dueWeek: WEEKS[0], dueAt: '2027-01-13T06:00:00.000Z' }];
  const one = snapshotFor(WEEKS[0], made, assignments);
  const shuffled = { ...made, classes: [...made.classes].reverse(), memberships: [...made.memberships].reverse() };
  assert.equal(JSON.stringify(snapshotFor(WEEKS[0], shuffled, assignments)), JSON.stringify(one));
  assert.equal(one.week, WEEKS[0]);
  assert.deepEqual(one.classes.a.members.length, 12);
  assert.deepEqual(one.classes.a.assignmentsDue, [{ assignmentId: 'x', dueAt: '2027-01-13T06:00:00.000Z' }]);
});

test('a past week read from its snapshot does not change when a student leaves, an answer arrives late, or an assignment is archived', () => {
  const made = merge(makeClass('a', 30, { activeFor: (i) => (i < 20 ? WEEKS : []) }));
  const assignments = [{ assignmentId: 'x', classIds: ['a'], dueWeek: WEEKS[0], dueAt: '2027-01-13T06:00:00.000Z' }];
  const weekSnapshots = { [WEEKS[0]]: snapshotFor(WEEKS[0], made, assignments), [WEEKS[1]]: snapshotFor(WEEKS[1], made, assignments) };
  const before = buildPilotReport({ pilot: { weeks: WEEKS }, ...made, assignments, weekSnapshots });
  // Five students leave; one late answer is recorded in week 1 for a student who was not active; x is archived.
  const after = {
    ...made,
    memberships: made.memberships.filter((m) => !['a-student-0', 'a-student-1', 'a-student-2', 'a-student-3', 'a-student-4'].includes(m.studentId)),
    students: { ...made.students, 'a-student-25': { ...made.students['a-student-25'], activeWeeks: [WEEKS[0]] } },
  };
  const later = buildPilotReport({ pilot: { weeks: WEEKS }, ...after, assignments: [], weekSnapshots });
  const pastWeeks = (version) => JSON.stringify([version.enrolledByWeek.slice(0, 2), version.activeShareByWeek.slice(0, 2)]);
  assert.equal(pastWeeks(later.class['class-1']), pastWeeks(before.class['class-1']), 'weeks 1 and 2 are as they were');
  assert.deepEqual(later.class['class-1'].enrolledByWeek, [30, 30, 25, 25], 'the leavers are in the weeks they were enrolled');
  assert.equal(later.class['class-1'].leftDuringPilot, 5);
  assert.equal(later.class['class-1'].assignmentsCounted, 1, 'x was due in a snapshot week: still counted after it was archived');
  assert.equal(later.class['class-1'].weeksReconstructed, 2, 'weeks 3 and 4 have no snapshot');
  // An assignment made later with a due date in a snapshot week the snapshot does not list: the snapshot says what
  // was due that week, so it is not counted.
  const backdated = buildPilotReport({ pilot: { weeks: WEEKS }, ...after, assignments: [{ assignmentId: 'y', classIds: ['a'], dueWeek: WEEKS[1], dueAt: '2027-01-20T06:00:00.000Z' }], weekSnapshots });
  assert.equal(backdated.class['class-1'].assignmentsCounted, 1, 'x only');
});

test('a forgotten student leaves a week\'s lists but not its counts: the printed figures are as they were (decision D4)', () => {
  const made = merge(makeClass('a', 10, { activeFor: (i) => (i < 8 ? WEEKS : []) }));
  const weekSnapshots = Object.fromEntries(WEEKS.map((week) => [week, snapshotFor(week, made)]));
  assert.equal(weekSnapshots[WEEKS[0]].classes.a.enrolledCount, 10);
  assert.equal(weekSnapshots[WEEKS[0]].classes.a.activeCount, 8);
  const before = buildPilotReport({ pilot: { weeks: WEEKS }, ...made, weekSnapshots });
  // Three students forgotten (two of them active): out of every list, and off today's roster.
  const gone = ['a-student-0', 'a-student-1', 'a-student-9'];
  const forgotten = Object.fromEntries(Object.entries(weekSnapshots).map(([week, snapshot]) => [week, {
    ...snapshot,
    classes: { a: { ...snapshot.classes.a, members: snapshot.classes.a.members.filter((id) => !gone.includes(id)), active: snapshot.classes.a.active.filter((id) => !gone.includes(id)) } },
  }]));
  const after = buildPilotReport({ pilot: { weeks: WEEKS }, ...made, memberships: made.memberships.filter((m) => !gone.includes(m.studentId)), weekSnapshots: forgotten });
  // 10 enrolled and 8 active, as stored: still printed (7 on the lists would not be), still 10, and 8 of 10 from
  // rounded counts (10 of 10) still 100%.
  assert.deepEqual(after.class['class-1'].enrolledByWeek, [10, 10, 10, 10]);
  assert.deepEqual(after.class['class-1'].activeShareByWeek, [100, 100, 100, 100]);
  const weekly = (version) => JSON.stringify([version.enrolledByWeek, version.activeShareByWeek, version.weeksAtOrAboveTarget, version.weeksNotShown]);
  assert.equal(weekly(after.class['class-1']), weekly(before.class['class-1']));
  // The figures about today's roster (7 now) follow it: under 10, they print nothing.
  assert.equal(after.class['class-1'].answersRecorded, HIDDEN_COUNT);
});

test('the class keys are the pilot record\'s: a class added later does not move the others (audit R14)', () => {
  const made = merge(makeClass('a', 12), makeClass('b', 12), makeClass('c', 12));
  const report = buildPilotReport({ pilot: { weeks: WEEKS, classKeys: { a: 'class-1', c: 'class-2', b: 'class-3' } }, ...made });
  assert.equal(report.teacher.a.classKey, 'class-1');
  assert.equal(report.teacher.c.classKey, 'class-2');
  assert.equal(report.teacher.b.classKey, 'class-3');
  assert.deepEqual(Object.keys(report.class), ['class-1', 'class-2', 'class-3']);
  assert.throws(() => buildPilotReport({ pilot: { weeks: WEEKS, classKeys: { a: 'class-1', c: 'class-1', b: 'class-2' } }, ...made }), /class key/);
  assert.throws(() => buildPilotReport({ pilot: { weeks: WEEKS, classKeys: { a: 'class-1', c: 'class-2' } }, ...made }), /class key/);
});
