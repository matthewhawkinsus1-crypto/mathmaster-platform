// THE PILOT REPORT'S PRINTING RULE AND FROZEN WEEKS, HELD OVER GENERATED WORLDS (the lead's decisions D1, D2, D7,
// D8, D9 and D11, 2026-12-12; functions/shared/pilotReport.mjs).
//
// Each world: two to four classes of 1 to 30 students; accounts made in different weeks; activity, grading counts
// and completion drawn at random; assignments due in chosen weeks, one of them shared by two classes; and, after
// week 2, one student who leaves, moves to another class, or is deleted. Each week is counted as the weekly job
// counts it (buildWeekSnapshot, each from the one before) from the world as it stands that week, and the report is
// made from the stored weeks only.
//
// The figures are then worked out AGAIN HERE, from the world, by the rules as the decisions state them (an oracle
// that shares no code with the calculation): which weeks a class prints (10 or more enrolled, and never again once a
// class that printed drops under 10), the rounding to 5, every share from rounded counts, weeks at target from the
// printed shares, "fewer than 10" for counts of students, the pilot over the classes that print each week, sums over
// printed weeks only. Every figure of every class and pilot version must equal the oracle's.
//
// And D7: an export made after week 2 and one made after week 4 (the change between them) agree on every figure of
// weeks 1 and 2, byte for byte.
//
// Several seeds. Mutation-checked against the audit's list; which test catches which mutation is in
// docs/handoffs/lanes/pilot-report.md.
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  COMPLETION_STATE, FEWER_THAN_TEN, NOT_SHOWN, buildPilotReport, buildWeekSnapshots, pilotWeeks,
} from '../../functions/shared/pilotReport.mjs';

const WEEKS = pilotWeeks({ firstWeek: '2027-01-11', lastWeek: '2027-02-08' }); // five weeks
const FIELDS = ['answersRecorded', 'gradesSentToGradebook', 'gradesChangedByHand'];
const TEN = 10; // the rule's 10, written here, not imported: a change to it must change this test
const TARGET_PERCENT = 80;

/** A small linear congruential generator: the same worlds every run of a seed. */
const generator = (seed) => {
  let state = seed;
  return () => { state = (state * 1103515245 + 12345) % 2147483648; return state / 2147483648; };
};
const pick = (random, list) => list[Math.floor(random() * list.length)];

const makeWorld = (random) => {
  const classCount = 2 + Math.floor(random() * 3);
  const classes = [];
  const students = {};
  const homeOf = {};
  const alsoIn = {};
  for (let c = 0; c < classCount; c += 1) {
    const classId = `class-${String.fromCharCode(97 + c)}`;
    classes.push({ classId, course: 'Algebra I', teachers: [`t${c}@example.org`] });
    const size = 1 + Math.floor(random() * 30);
    for (let i = 0; i < size; i += 1) {
      const studentId = `${classId}-s${i}`;
      homeOf[studentId] = classId;
      // About one student in twelve is also in another class (today's rosters cannot say so; memberships will).
      if (classCount > 1 && random() < 0.08) alsoIn[studentId] = `class-${String.fromCharCode(97 + ((c + 1) % classCount))}`;
      students[studentId] = {
        createdWeek: random() < 0.2 ? pick(random, WEEKS.slice(1)) : null,
        activeWeeks: WEEKS.filter(() => random() < 0.7),
        gradingByWeek: Object.fromEntries(WEEKS.map((week) => [week, {
          answersRecorded: Math.floor(random() * 12), gradesSentToGradebook: random() < 0.3 ? 1 : 0, gradesChangedByHand: random() < 0.1 ? 1 : 0,
        }])),
      };
    }
  }
  const assignments = classes.map((entry, c) => ({ assignmentId: `lesson-${c}`, classIds: [entry.classId], dueWeek: pick(random, WEEKS) }));
  assignments.push({ assignmentId: 'shared', classIds: classes.slice(0, 2).map((entry) => entry.classId), dueWeek: pick(random, WEEKS) });
  const completion = Object.fromEntries(Object.keys(students).map((id) => [id, Object.fromEntries(assignments.map((a) => [a.assignmentId, random() < 0.6 ? COMPLETION_STATE.COMPLETE : COMPLETION_STATE.IN_PROGRESS]))]));
  // After week 2, one student leaves, moves to another class, or is deleted.
  const victim = pick(random, Object.keys(students));
  const kind = pick(random, ['leaves', 'moves', 'deleted']);
  const elsewhere = classes.find((entry) => entry.classId !== homeOf[victim])?.classId;
  return { classes, students, homeOf, alsoIn, assignments, completion, change: { victim, kind, elsewhere, after: WEEKS[1] } };
};

/** Who is on each class's roster when `week` is counted. */
const rosterAt = (world, week) => {
  const roster = new Map(world.classes.map((entry) => [entry.classId, new Set()]));
  Object.keys(world.students).forEach((id) => {
    const created = world.students[id].createdWeek;
    if (created && created > week) return;
    let classId = world.homeOf[id];
    if (id === world.change.victim && week > world.change.after) {
      if (world.change.kind !== 'moves' || !world.change.elsewhere) return;
      classId = world.change.elsewhere;
    }
    roster.get(classId).add(id);
    if (world.alsoIn?.[id] && roster.has(world.alsoIn[id])) roster.get(world.alsoIn[id]).add(id);
  });
  return roster;
};

/** The week's input, as the gatherer reads it from the world as it stands. */
const weekInput = (world) => (week) => {
  const roster = rosterAt(world, week);
  return {
    classes: world.classes,
    memberships: [...roster.entries()].flatMap(([classId, ids]) => [...ids].map((studentId) => ({ studentId, classId }))),
    students: Object.fromEntries(Object.entries(world.students).map(([id, student]) => [id, { activeWeeks: student.activeWeeks, grading: student.gradingByWeek[week] }])),
    assignments: world.assignments.filter((assignment) => assignment.dueWeek === week),
    completion: world.completion,
  };
};

const reportAfter = (world, weeks) => {
  const { snapshots } = buildWeekSnapshots(weeks, weekInput(world));
  return buildPilotReport({ pilot: { weeks: WEEKS }, classes: world.classes, weekSnapshots: snapshots });
};

// --- The oracle: the rules as the decisions state them ----------------------------------------

const r5 = (count) => 5 * Math.round(count / 5);
const shareOf = (numerator, denominator) => (r5(denominator) > 0 ? Math.round((100 * r5(numerator)) / r5(denominator)) : NOT_SHOWN);
const studentCount = (count) => (count < TEN ? FEWER_THAN_TEN : r5(count));
const medianOf = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
};

/** One group's figures from its weekly sets: [{ ids, previous, prints, due: [{ assignmentId, ids }] }]. */
const figuresOf = (world, weeks, groupWeeks) => {
  const printed = groupWeeks.filter((entry) => entry.prints);
  const enrolledByWeek = groupWeeks.map((entry) => (entry.prints ? r5(entry.ids.size) : NOT_SHOWN));
  const activeShareByWeek = groupWeeks.map((entry, index) => (entry.prints
    ? shareOf([...entry.ids].filter((id) => world.students[id].activeWeeks.includes(weeks[index])).length, entry.ids.size) : NOT_SHOWN));
  const sumOver = (count) => printed.reduce((sum, entry) => sum + count(entry), 0);
  const byAssignment = new Map();
  printed.forEach((entry) => entry.due.forEach(({ assignmentId, ids }) => {
    const sum = byAssignment.get(assignmentId) || { assigned: 0, complete: 0 };
    byAssignment.set(assignmentId, { assigned: sum.assigned + ids.length, complete: sum.complete + ids.filter((id) => world.completion[id][assignmentId] === COMPLETION_STATE.COMPLETE).length });
  }));
  // Nothing due in a printed week: "not shown" if any week was not shown, otherwise nothing (F4).
  const noneDue = groupWeeks.some((entry) => !entry.prints) ? NOT_SHOWN : null;
  const totals = [...byAssignment.values()].reduce((sum, entry) => ({ assigned: sum.assigned + entry.assigned, complete: sum.complete + entry.complete }), { assigned: 0, complete: 0 });
  const shares = [...byAssignment.values()].map((entry) => (entry.assigned >= TEN ? shareOf(entry.complete, entry.assigned) : NOT_SHOWN));
  return {
    enrolledByWeek,
    activeShareByWeek,
    enrolledFirstWeek: enrolledByWeek[0],
    enrolledLastWeek: enrolledByWeek[enrolledByWeek.length - 1],
    weeksAtOrAboveTarget: activeShareByWeek.filter((value) => typeof value === 'number' && value >= TARGET_PERCENT).length,
    weeksNotShown: groupWeeks.filter((entry) => !entry.prints).length,
    leftDuringPilot: printed.length ? studentCount(sumOver((entry) => [...entry.previous].filter((id) => !(entry.stillIn || entry.ids).has(id)).length)) : NOT_SHOWN,
    assignmentsCounted: byAssignment.size,
    completionShare: !byAssignment.size ? noneDue : (totals.assigned >= TEN ? shareOf(totals.complete, totals.assigned) : NOT_SHOWN),
    completionMedianByAssignment: !shares.length ? noneDue : (shares.every((value) => typeof value === 'number') ? Math.round(medianOf(shares)) : NOT_SHOWN),
    ...Object.fromEntries(FIELDS.map((field) => [field, printed.length
      ? r5(sumOver((entry) => [...entry.ids].reduce((sum, id) => sum + (world.students[id].gradingByWeek[weeks[groupWeeks.indexOf(entry)]][field] || 0), 0)))
      : NOT_SHOWN])),
  };
};

const oracle = (world, weeks) => {
  const rosters = weeks.map((week) => rosterAt(world, week));
  const classIds = world.classes.map((entry) => entry.classId);
  // Which weeks each class prints: 10 or more, and never again once a class that printed drops under 10.
  const prints = new Map(classIds.map((classId) => {
    let printedBefore = false;
    let stopped = false;
    return [classId, rosters.map((roster) => {
      const n = roster.get(classId).size;
      if (printedBefore && n < TEN) stopped = true;
      const value = !stopped && n >= TEN;
      if (value) printedBefore = true;
      return value;
    })];
  }));
  const dueIn = (week, ids, classes) => world.assignments.filter((a) => a.dueWeek === week && a.classIds.some((c) => classes.includes(c)))
    .map((a) => ({ assignmentId: a.assignmentId, ids: [...new Set(a.classIds.filter((c) => classes.includes(c)).flatMap((c) => [...rosters[weeks.indexOf(week)].get(c)]))] }))
    .filter((entry) => entry.ids.length && ids.size);
  const classFigures = Object.fromEntries(classIds.map((classId) => [classId, figuresOf(world, weeks, weeks.map((week, index) => ({
    ids: rosters[index].get(classId),
    previous: index ? rosters[index - 1].get(classId) : new Set(),
    prints: prints.get(classId)[index],
    due: dueIn(week, rosters[index].get(classId), [classId]),
  })))]));
  const includedAt = (index) => classIds.filter((classId) => prints.get(classId)[index]);
  const unionOf = (index, classes) => new Set(classes.flatMap((classId) => [...rosters[index].get(classId)]));
  // Ever in the pilot's figures, as of each week: in a printed class that week or any week before it since they last came
  // onto a roster of the pilot (a student on no roster starts again).
  const everIn = [];
  weeks.forEach((week, index) => {
    const earlier = index ? everIn[index - 1] : new Set();
    const onAny = unionOf(index, classIds);
    everIn.push(new Set([...earlier, ...unionOf(index, includedAt(index))].filter((id) => onAny.has(id))));
  });
  const pilotFigures = figuresOf(world, weeks, weeks.map((week, index) => {
    const ids = unionOf(index, includedAt(index));
    return {
      ids,
      // A pilot leaver was ever in the pilot's figures and is on no roster of it now (audit, fourth and fifth passes, F1).
      previous: index ? everIn[index - 1] : new Set(),
      stillIn: unionOf(index, classIds),
      prints: ids.size >= TEN,
      due: dueIn(week, ids, includedAt(index)),
    };
  }));
  const last = weeks.length - 1;
  const inPilot = unionOf(last, includedAt(last));
  const leftOut = new Set(classIds.filter((classId) => !includedAt(last).includes(classId)).flatMap((classId) => [...rosters[last].get(classId)]).filter((id) => !inPilot.has(id)));
  return { classFigures, pilotFigures, studentsInSmallClassesNotIncluded: studentCount(leftOut.size), classesCount: includedAt(last).length };
};

const keyOf = (world, classId) => `class-${[...world.classes.map((entry) => entry.classId)].sort().indexOf(classId) + 1}`;

const checkAgainstOracle = (world, weeks, report, label) => {
  const expected = oracle(world, weeks);
  for (const { classId } of world.classes) {
    const version = report.class[keyOf(world, classId)];
    for (const [field, value] of Object.entries(expected.classFigures[classId])) {
      assert.deepEqual(version[field], value, `${label}, ${classId}: ${field}`);
    }
  }
  for (const [field, value] of Object.entries(expected.pilotFigures)) assert.deepEqual(report.pilot[field], value, `${label}, the pilot: ${field}`);
  assert.equal(report.pilot.studentsInSmallClassesNotIncluded, expected.studentsInSmallClassesNotIncluded, `${label}, the pilot: studentsInSmallClassesNotIncluded`);
  assert.equal(report.pilot.classesCount, expected.classesCount, `${label}, the pilot: classesCount`);
  // Every printed count a multiple of 5, every share a whole percent of 0 to 100.
  for (const version of [...Object.values(report.class), report.pilot]) {
    version.enrolledByWeek.forEach((value) => assert.ok(value === NOT_SHOWN || value % 5 === 0, `${label}: enrolled ${value}`));
    version.activeShareByWeek.forEach((value) => assert.ok(value === NOT_SHOWN || (Number.isInteger(value) && value >= 0 && value <= 100), `${label}: share ${value}`));
  }
};

const SEEDS = [20261212, 7, 424242, 99991];

test('every figure of every class and pilot version is what the decisions say, from the stored weeks: four seeds, 120 worlds each (D1, D2, D9, D11)', () => {
  for (const seed of SEEDS) {
    const random = generator(seed);
    for (let w = 0; w < 120; w += 1) {
      const world = makeWorld(random);
      checkAgainstOracle(world, WEEKS, reportAfter(world, WEEKS), `seed ${seed}, world ${w}`);
    }
  }
});

test('a small class is in no pilot figure: the pilot of a world equals the pilot of the same world without its classes that never print (D2)', () => {
  let compared = 0;
  for (const seed of SEEDS) {
    const random = generator(seed);
    for (let w = 0; w < 150; w += 1) {
      const world = makeWorld(random);
      const never = world.classes.filter(({ classId }) => WEEKS.every((week) => rosterAt(world, week).get(classId).size < TEN)).map((entry) => entry.classId);
      if (!never.length || never.length === world.classes.length) continue;
      if (never.includes(world.homeOf[world.change.victim]) || never.includes(world.change.elsewhere)) continue;
      if (Object.entries(world.alsoIn).some(([id, classId]) => never.includes(classId) || never.includes(world.homeOf[id]))) continue;
      const students = Object.fromEntries(Object.entries(world.students).filter(([id]) => !never.includes(world.homeOf[id])));
      const without = { ...world, students, classes: world.classes.filter((entry) => !never.includes(entry.classId)), assignments: world.assignments.map((a) => ({ ...a, classIds: a.classIds.filter((c) => !never.includes(c)) })).filter((a) => a.classIds.length) };
      const pilotOf = (report) => { const { studentsInSmallClassesNotIncluded: _left, teachersCount: _t, ...rest } = report.pilot; return rest; };
      assert.deepEqual(pilotOf(reportAfter(world, WEEKS)), pilotOf(reportAfter(without, WEEKS)), `seed ${seed}, world ${w}`);
      compared += 1;
    }
  }
  assert.ok(compared >= 20, `only ${compared} worlds had a small class to leave out`);
});

test('two exports either side of a leave, a move or a deletion: every figure of a week in both is byte-identical (D7)', () => {
  for (const seed of SEEDS) {
    const random = generator(seed);
    for (let w = 0; w < 120; w += 1) {
      const world = makeWorld(random);
      const early = reportAfter(world, WEEKS.slice(0, 2));
      const late = reportAfter(world, WEEKS);
      const firstTwo = (version) => JSON.stringify([version.enrolledByWeek.slice(0, 2), version.activeShareByWeek.slice(0, 2)]);
      for (const [key, version] of Object.entries(early.class)) {
        assert.equal(firstTwo(late.class[key]), firstTwo(version), `seed ${seed}, world ${w}, ${key}`);
      }
      assert.equal(firstTwo(late.pilot), firstTwo(early.pilot), `seed ${seed}, world ${w}, the pilot`);
    }
  }
});
