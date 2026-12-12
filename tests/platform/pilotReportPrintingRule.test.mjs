// THE ONE PRINTING RULE OF THE PILOT REPORT (the lead's decision D1, 2026-12-12, after the audit's second pass):
// in the class and pilot versions, which a district sees and exports, every printed count is rounded to the
// nearest 5, every share is a whole percent computed from rounded counts, and a figure about fewer than 10
// students prints nothing. Then no arithmetic over printed figures, across versions, weeks and two exports, pins
// a group of 1 to 9 students' count more tightly than plus or minus 2: each printed count carries at least that.
//
// A property test over generated worlds (a fixed seed, so it is the same run every time): two to four classes of
// 1 to 30 students, activity, joiners, assignments and grading counts drawn at random; each world exported twice,
// before and after one student leaves, moves to another class, or is deleted. The groups behind each figure are
// worked out here from the world, not from the calculation. Mutation-checked by breaking the rounding.
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  COMPLETION_STATE, FEWER_THAN_TEN, HIDDEN_COUNT, HIDDEN_SHARE, buildPilotReport, buildWeekSnapshots, pilotWeeks,
} from '../../functions/shared/pilotReport.mjs';

const WEEKS = pilotWeeks({ firstWeek: '2027-01-11', lastWeek: '2027-02-01' });
const COUNT_FIELDS = ['enrolledFirstWeek', 'enrolledLastWeek', 'leftDuringPilot', 'answersRecorded', 'gradesSentToGradebook', 'gradesChangedByHand', 'studentsInSmallClassesNotIncluded'];
const SHARE_FIELDS = ['completionShare', 'completionMedianByAssignment'];

/** A small linear congruential generator: the same worlds every run. */
const generator = (seed) => {
  let state = seed;
  return () => { state = (state * 1103515245 + 12345) % 2147483648; return state / 2147483648; };
};

const makeWorld = (random) => {
  const classCount = 2 + Math.floor(random() * 3);
  const classes = [];
  const memberships = [];
  const students = {};
  const completion = {};
  const assignments = [];
  for (let c = 0; c < classCount; c += 1) {
    const classId = `class-${String.fromCharCode(97 + c)}`;
    classes.push({ classId, course: 'Algebra I', teachers: [`t${c}@example.org`] });
    assignments.push({ assignmentId: `lesson-${c}`, classIds: [classId] });
    const size = 1 + Math.floor(random() * 30);
    for (let i = 0; i < size; i += 1) {
      const studentId = `${classId}-s${i}`;
      const joins = random() < 0.15 ? WEEKS[1 + Math.floor(random() * 3)] : '2026-12-07';
      students[studentId] = {
        recordCreatedWeek: joins,
        activeWeeks: WEEKS.filter((week) => week >= joins && random() < 0.7),
        grading: { answersRecorded: Math.floor(random() * 40), gradesSentToGradebook: Math.floor(random() * 4), gradesChangedByHand: Math.floor(random() * 2) },
      };
      memberships.push({ studentId, classId });
      completion[studentId] = { [`lesson-${c}`]: random() < 0.6 ? COMPLETION_STATE.COMPLETE : COMPLETION_STATE.IN_PROGRESS };
    }
  }
  return { classes, memberships, students, completion, assignments };
};

/** The same world after one student leaves, moves to another class, or is deleted. */
const afterOneChange = (world, random) => {
  const victim = world.memberships[Math.floor(random() * world.memberships.length)];
  const kind = ['leaves', 'moves', 'deleted'][Math.floor(random() * 3)];
  const others = world.classes.filter((entry) => entry.classId !== victim.classId);
  const memberships = world.memberships.filter((m) => m.studentId !== victim.studentId);
  if (kind === 'moves' && others.length) memberships.push({ studentId: victim.studentId, classId: others[0].classId });
  const students = { ...world.students };
  if (kind === 'deleted') delete students[victim.studentId];
  return { ...world, memberships, students };
};

/** The report as the real path makes it: each week counted from the world as it stands, the report from the counts. */
const reportOf = (world) => {
  const { snapshots } = buildWeekSnapshots(WEEKS, (week) => ({
    ...world,
    memberships: world.memberships.filter((m) => !world.students[m.studentId]?.recordCreatedWeek || world.students[m.studentId].recordCreatedWeek <= week),
    students: Object.fromEntries(Object.entries(world.students).map(([id, student]) => [id, { activeWeeks: student.activeWeeks, grading: week === WEEKS[0] ? student.grading : {} }])),
    assignments: week === WEEKS[WEEKS.length - 1] ? world.assignments : [],
  }));
  return buildPilotReport({ pilot: { weeks: WEEKS }, classes: world.classes, weekSnapshots: snapshots, teacher: world });
};

const printedCount = (value) => value !== HIDDEN_COUNT && value !== FEWER_THAN_TEN && value !== null && value !== undefined;

const checkExport = (report, world, label) => {
  const versions = [...Object.entries(report.class).map(([key, version]) => [`class ${key}`, version]), ['pilot', report.pilot]];
  for (const [name, version] of versions) {
    for (const field of COUNT_FIELDS) {
      if (!(field in version) || !printedCount(version[field])) continue;
      assert.equal(version[field] % 5, 0, `${label}, ${name}: ${field} printed ${version[field]}, not rounded to 5`);
    }
    for (const [index, value] of (version.enrolledByWeek || []).entries()) {
      if (printedCount(value)) assert.equal(value % 5, 0, `${label}, ${name}: week ${index + 1} enrolled ${value}, not rounded to 5`);
    }
    for (const value of [...(version.activeShareByWeek || []), ...SHARE_FIELDS.map((field) => version[field])]) {
      if (value === HIDDEN_SHARE || value === null || value === undefined) continue;
      assert.ok(Number.isInteger(value) && value >= 0 && value <= 100, `${label}, ${name}: a share printed as ${value}, not a whole percent`);
    }
  }
  // A class version is about its roster now (and, week by week, that week's set): fewer than 10 prints nothing.
  const teacherOf = (key) => Object.values(report.teacher).find((entry) => entry.classKey === key);
  for (const [key, version] of Object.entries(report.class)) {
    const roster = world.memberships.filter((m) => m.classId === teacherOf(key).classId && world.students[m.studentId]).length;
    if (roster > 0 && roster < 10) { // the rule's 10, written here, not imported: a change to it must change this test
      for (const field of COUNT_FIELDS.filter((name) => name in version)) assert.ok(!printedCount(version[field]), `${label}, class of ${roster}: ${field} printed`);
      version.activeShareByWeek.forEach((value) => assert.equal(value, HIDDEN_SHARE, `${label}, class of ${roster}: a weekly share printed`));
    }
  }
};

test('every printed count is rounded to 5, every share a whole percent, and nothing about 1 to 9 students prints: 200 worlds, two exports each', () => {
  const random = generator(20261212);
  for (let w = 0; w < 200; w += 1) {
    const world = makeWorld(random);
    const before = reportOf(world);
    const changed = afterOneChange(world, random);
    const after = reportOf(changed);
    checkExport(before, world, `world ${w}, first export`);
    checkExport(after, changed, `world ${w}, second export`);
  }
});
