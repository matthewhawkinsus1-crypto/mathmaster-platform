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
  buildPilotReport, pilotWeeks, weekKeyOf, weekRange,
} from '../../functions/shared/pilotReport.mjs';
import { ROSTER_QUERY_CHUNK, rosterFiltersForClasses } from '../../functions/shared/rosterMembership.mjs';
import { executableSource } from './helpers/sourceContract.mjs';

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
      grading: { answersGradedAutomatically: 10, gradesSentToGradebook: 2, gradesChangedByHand: 1 },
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
  // 12 students: 9 active every week, 3 never answered anything.
  const made = merge(makeClass('a', 12, {
    activeFor: (i) => (i < 9 ? WEEKS : []),
    firstAnswerWeek: (i) => (i < 9 ? '2026-12-07' : null),
  }));
  const version = buildPilotReport({ pilot: { weeks: WEEKS }, ...made }).class.a;
  assert.deepEqual(version.enrolledByWeek, [12, 12, 12, 12]);
  assert.deepEqual(version.activeShareByWeek, [0.75, 0.75, 0.75, 0.75]);
  assert.equal(version.target, DEFAULT_WEEKLY_TARGET);
  assert.equal(version.weeksAtOrAboveTarget, 0);
  // Two more weeks of use by two of the three, in weeks 3 and 4: 11 of 12 then.
  made.students['a-student-9'].activeWeeks = WEEKS.slice(2);
  made.students['a-student-10'].activeWeeks = WEEKS.slice(2);
  const later = buildPilotReport({ pilot: { weeks: WEEKS }, ...made }).class.a;
  assert.deepEqual(later.activeShareByWeek, [0.75, 0.75, 0.917, 0.917]);
  assert.equal(later.weeksAtOrAboveTarget, 2);
});

test('joiners count from the week of their first answer; a student whose first answer was before the pilot counts from week 1; leavers are in no week', () => {
  const made = merge(makeClass('a', 12, {
    firstAnswerWeek: (i) => (i === 0 ? WEEKS[2] : '2026-12-07'),
    activeFor: (i) => (i === 0 ? WEEKS.slice(2) : WEEKS),
  }));
  const report = buildPilotReport({ pilot: { weeks: WEEKS }, ...made });
  assert.deepEqual(report.class.a.enrolledByWeek, [11, 11, 12, 12]);
  assert.deepEqual(report.class.a.activeShareByWeek, [1, 1, 1, 1]);
  const joiner = report.teacher.a.students.find((row) => row.studentId === 'a-student-0');
  assert.equal(joiner.countedFrom, WEEKS[2]);
  assert.equal(joiner.weeksEnrolled, 2);
  // A leaver is not on the roster: not in the memberships, so in no week and no total.
  const withoutLeaver = { ...made, memberships: made.memberships.filter((m) => m.studentId !== 'a-student-5') };
  assert.deepEqual(buildPilotReport({ pilot: { weeks: WEEKS }, ...withoutLeaver }).class.a.enrolledByWeek, [10, 10, 11, 11]);
});

test('THE JOINER RULE, both ways, on a class where 10 of 12 answer in week 1 and 2 first answer in week 2 (enrolled from the start)', () => {
  // 'firstAnswer' (decision 3, the default until the owner answers): the two slow starters look like joiners and
  // leave week 1's denominator, so week 1 reads 10 of 10. 'recordCreated' (the fix put to the owner): their records
  // were made before the pilot, so they count from week 1 and week 1 reads 10 of 12, as it was.
  const made = merge(makeClass('a', 12, {
    firstAnswerWeek: (i) => (i < 10 ? '2026-12-07' : WEEKS[1]),
    activeFor: (i) => (i < 10 ? WEEKS : WEEKS.slice(1)),
  }));
  Object.values(made.students).forEach((student) => { student.recordCreatedWeek = '2026-08-17'; });
  const firstAnswer = buildPilotReport({ pilot: { weeks: WEEKS }, ...made });
  assert.equal(firstAnswer.joinerRule, DEFAULT_JOINER_RULE);
  assert.equal(DEFAULT_JOINER_RULE, JOINER_RULES.FIRST_ANSWER);
  assert.deepEqual(firstAnswer.class.a.enrolledByWeek, [10, 12, 12, 12]);
  assert.deepEqual(firstAnswer.class.a.activeShareByWeek, [1, 1, 1, 1]);
  const recordCreated = buildPilotReport({ pilot: { weeks: WEEKS, joinerRule: JOINER_RULES.RECORD_CREATED }, ...made });
  assert.equal(recordCreated.joinerRule, 'recordCreated');
  assert.deepEqual(recordCreated.class.a.enrolledByWeek, [12, 12, 12, 12]);
  assert.deepEqual(recordCreated.class.a.activeShareByWeek, [0.833, 1, 1, 1]);
});

test('the recordCreated rule still counts a real joiner from the week their record was made, and a record with no date from week 1', () => {
  const made = merge(makeClass('a', 12));
  made.students['a-student-0'].recordCreatedWeek = WEEKS[2];
  made.students['a-student-0'].activeWeeks = WEEKS.slice(2);
  made.students['a-student-1'].recordCreatedWeek = null;
  const version = buildPilotReport({ pilot: { weeks: WEEKS, joinerRule: 'recordCreated' }, ...made }).class.a;
  assert.deepEqual(version.enrolledByWeek, [11, 11, 12, 12]);
  assert.throws(() => buildPilotReport({ pilot: { weeks: WEEKS, joinerRule: 'whenever' }, ...made }), /Unknown joiner rule/);
});

test('completion: complete over assigned, per class and once per student and assignment for the pilot; the median per assignment', () => {
  const made = merge(makeClass('a', 10), makeClass('b', 10));
  const assignments = [{ assignmentId: 'x', classIds: ['a', 'b'] }, { assignmentId: 'y', classIds: ['a'] }];
  const completion = {};
  Object.keys(made.students).forEach((studentId, index) => {
    completion[studentId] = { x: index % 2 ? COMPLETION_STATE.COMPLETE : COMPLETION_STATE.IN_PROGRESS, y: COMPLETION_STATE.COMPLETE };
  });
  const report = buildPilotReport({ pilot: { weeks: WEEKS }, ...made, assignments, completion });
  // Class a: x 5 of 10, y 10 of 10 -> 15 of 20; median of 0.5 and 1.
  assert.equal(report.class.a.completionShare, 0.75);
  assert.equal(report.class.a.completionMedianByAssignment, 0.75);
  assert.equal(report.class.a.assignmentsCounted, 2);
  // Class b: x only, 5 of 10.
  assert.equal(report.class.b.completionShare, 0.5);
  // The pilot: 20 pairs for x, 10 for y -> 20 of 30.
  assert.equal(report.pilot.completionShare, 0.667);
  assert.equal(report.teacher.a.students[1].assignmentsComplete, 2);
});

test('a student in two classes counts in each class and once in the pilot', () => {
  const made = merge(makeClass('a', 10), makeClass('b', 10));
  made.memberships.push({ studentId: 'a-student-0', classId: 'b' });
  const report = buildPilotReport({ pilot: { weeks: WEEKS }, ...made, assignments: [{ assignmentId: 'x', classIds: ['a', 'b'] }] });
  assert.equal(report.class.a.enrolledFirstWeek, 10);
  assert.equal(report.class.b.enrolledFirstWeek, 11);
  assert.equal(report.pilot.enrolledFirstWeek, 20, 'one student, counted once');
  assert.equal(report.pilot.answersGradedAutomatically, 200, 'their answers counted once');
  assert.equal(report.pilot.assignmentsCounted, 1);
  // Nobody finished x but that student: 1 of 11 in b, and 1 of 20 in the pilot (not 2 of 21).
  const finishedOne = buildPilotReport({ pilot: { weeks: WEEKS }, ...made, assignments: [{ assignmentId: 'x', classIds: ['a', 'b'] }], completion: { 'a-student-0': { x: COMPLETION_STATE.COMPLETE } } });
  assert.equal(finishedOne.class.b.completionShare, 0.091);
  assert.equal(finishedOne.pilot.completionShare, 0.05);
  assert.equal(report.teacher.b.students.length, 11);
});

test('a class of 4 shows no student number at all, and the pilot hides what it could be recovered from', () => {
  const made = merge(makeClass('a', 12), makeClass('tiny', 4));
  const report = buildPilotReport({ pilot: { weeks: WEEKS }, ...made, assignments: [{ assignmentId: 'x', classIds: ['a', 'tiny'] }], completion: {} });
  const tiny = report.class.tiny;
  const studentNumbers = ['enrolledFirstWeek', 'enrolledLastWeek', 'enrolledByWeek', 'activeShareByWeek', 'weeksAtOrAboveTarget',
    'completionShare', 'completionMedianByAssignment', 'answersGradedAutomatically', 'gradesSentToGradebook', 'gradesChangedByHand'];
  for (const field of studentNumbers) {
    [tiny[field]].flat().forEach((value) => assert.ok(value === HIDDEN_COUNT || value === HIDDEN_SHARE, `${field} shows ${value} for a class of 4`));
  }
  assert.equal(report.class.a.enrolledFirstWeek, 12);
  // The pilot's 16 minus class a's 12 would give the class of 4 back (audit finding 1): the pilot figure is hidden.
  assert.equal(report.pilot.enrolledFirstWeek, HIDDEN_COUNT);
  // The teacher's own version is not hidden: it is their students.
  assert.equal(report.teacher.tiny.students.length, 4);
});

test('in a class of 10 or more, a count under 5 and a share of a week with fewer than 10 enrolled are hidden', () => {
  const made = merge(makeClass('a', 12, { firstAnswerWeek: (i) => (i < 4 ? '2026-12-07' : WEEKS[1]) }));
  Object.values(made.students).forEach((student) => { student.grading = { answersGradedAutomatically: 50, gradesSentToGradebook: 4, gradesChangedByHand: 0 }; });
  made.students['a-student-0'].grading.gradesSentToGradebook = 0;
  const version = buildPilotReport({ pilot: { weeks: WEEKS }, ...made }).class.a;
  // Week 1: only the 4 with earlier answers are counted.
  assert.equal(version.enrolledByWeek[0], HIDDEN_COUNT);
  assert.equal(version.activeShareByWeek[0], HIDDEN_SHARE);
  assert.equal(version.enrolledByWeek[1], 12);
  assert.equal(version.weeksAtOrAboveTarget, HIDDEN_COUNT, 'a total over a hidden week is hidden');
  assert.equal(version.gradesChangedByHand, HIDDEN_COUNT);
  assert.equal(version.gradesSentToGradebook, 44);
  assert.equal(version.answersGradedAutomatically, 600);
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

test('nothing under functions/ loads the gatherer or the calculation but the gatherer itself', () => {
  const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    if (entry.name === 'node_modules' || entry.name.startsWith('.')) return [];
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : (/\.(c|m)?js$/.test(entry.name) ? [full] : []);
  });
  const loaders = walk(path.join(repoRoot, 'functions'))
    .filter((file) => /pilotReportGatherer|pilotReport\.mjs/.test(executableSource(fs.readFileSync(file, 'utf8'))))
    .map((file) => path.relative(repoRoot, file).split(path.sep).join('/'));
  assert.deepEqual(loaders, ['functions/lib/pilotReportGatherer.js']);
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
  const everyone = [...new Set(made.memberships.map((m) => m.studentId))];
  const residuals = [];
  const check = (figure, pilotValue, groupOf, classValueOf) => {
    if (!printed(pilotValue)) return;
    const covered = new Set(classIds.filter((classId) => printed(classValueOf(classId))).flatMap((classId) => groupOf(membersOf(classId))));
    const left = groupOf(everyone).filter((studentId) => !covered.has(studentId));
    residuals.push({ figure, size: left.length });
  };
  weeks.forEach((week, index) => {
    const inWeek = (ids) => ids.filter((id) => enrolledIn(id, week));
    check(`enrolledByWeek[${index}]`, report.pilot.enrolledByWeek[index], inWeek, (c) => report.class[c].enrolledByWeek[index]);
    check(`activeShareByWeek[${index}]`, report.pilot.activeShareByWeek[index], inWeek, (c) => report.class[c].activeShareByWeek[index]);
  });
  const withWork = (ids) => ids.filter((id) => assignments.some((a) => a.classIds.some((c) => membersOf(c).includes(id))));
  check('completionShare', report.pilot.completionShare, withWork, (c) => report.class[c].completionShare);
  for (const field of ['answersGradedAutomatically', 'gradesSentToGradebook', 'gradesChangedByHand']) {
    check(field, report.pilot[field], (ids) => ids, (c) => report.class[c][field]);
  }
  return residuals;
};

test('every printed figure is safe against subtraction: the pilot minus its printed classes never leaves a group of 1 to 9', () => {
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
