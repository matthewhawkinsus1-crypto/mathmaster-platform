// THE PILOT RESULTS REPORT'S GATHERER AGAINST THE REAL DATABASE SOFTWARE
// (functions/lib/pilotReportGatherer.js, loaded by nothing yet; the
// calculation is functions/shared/pilotReport.mjs, held case by case in
// tests/platform/pilotReport.test.mjs).
//
// A made-up district, written straight into the emulator: two classes of 12
// and 11, a class of 4, a student who moved from one pilot class to the other,
// assignments due in the pilot (one finished by some), a test cycle and an
// assignment due after the report (both left out), answers in chosen weeks,
// grades sent to Google Classroom and grades changed by hand, in the pilot and
// outside it. The report comes back with the numbers worked out by hand here,
// the class of 4 shows no student number, and the database is read exactly as
// many times as the gatherer says. Then 600 made-up students in 6 classes, to
// MEASURE what the report costs for the largest pilot.
//
// Today a student's record names one class, so the roster cannot put a
// student in two classes; the calculation's handling of that is held in
// tests/platform/pilotReport.test.mjs. The real case here is a student who
// moved between pilot classes: counted in the class they are in now.
//
//   npm run test:pilot-report:emulator
//
// EMULATOR ONLY: a demo- project with FIRESTORE_EMULATOR_HOST set.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { resolveDistrictProfile } from '../../../functions/shared/districtProfile.mjs';
import { standInDistrictFeaturesForTest } from '../../../functions/shared/districtFeatureGate.mjs';
import { NOT_SHOWN, PILOT_CLASS_FIELDS, PILOT_WHOLE_FIELDS, pilotWeeks, weekRange } from '../../../functions/shared/pilotReport.mjs';
import { isEmulatorOnlyProject } from '../../../scripts/lib/districtTestFixture.mjs';

/** A class's no-names version, found through the teacher's version (the class versions are keyed class-1, class-2, ...). */
const classOf = (report, classId) => report.class[report.teacher[classId].classKey];

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PROJECT = process.env.GCLOUD_PROJECT || 'demo-pilot-report';
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'This test runs only inside the Firestore emulator (npm run test:pilot-report:emulator).');
assert.ok(isEmulatorOnlyProject(PROJECT), `"${PROJECT}" is not a demo- project.`);

const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));
const { initializeApp } = functionsRequire('firebase-admin/app');
const { Timestamp, getFirestore } = functionsRequire('firebase-admin/firestore');
const db = getFirestore(initializeApp({ projectId: PROJECT }));
const { gatherPilotReport, gatherPilotWeek, readPilotReportInput } = functionsRequire('./lib/pilotReportGatherer.js');
const store = functionsRequire('./lib/pilotSnapshotStore.js');
// Records written here carry no district, as today's do: they are the current district's.
const CURRENT = resolveDistrictProfile().id;

const PILOT = { firstWeek: '2027-01-11', lastWeek: '2027-02-08', skipWeeks: [] };
const WEEKS = pilotWeeks(PILOT); // five weeks
const NOW = Date.parse('2027-02-15T18:00:00Z'); // the Monday after the last week: every pilot week has ended
const inWeek = (week, day = 2) => weekRange(week).startMs + day * 24 * 3600 * 1000 + 15 * 3600 * 1000;
const BEFORE_PILOT = Date.parse('2026-12-08T16:00:00Z');
const AFTER_NOW = Date.parse('2027-03-01T16:00:00Z');

const question = (questionId) => ({ questionId, type: 'numeric', prompt: 'Solve for x.', dok: 2, standard: 'A.5A' });
const lesson = (id, classIds, dueAt, extra = {}) => ({
  schemaVersion: 5, title: `Made-up lesson ${id}`, assignedClassIds: classIds, dueAt,
  sections: [{ id: 's0', role: 'practice', title: 'Practice', questions: [question(`${id}-1`), question(`${id}-2`)] }],
  ...extra,
});
const answered = { 0: { status: 'correct', attemptCount: 1, totalAttempts: 1 }, 1: { status: 'attempted', attemptCount: 1, totalAttempts: 1 } };
const half = { 0: { status: 'correct', attemptCount: 1, totalAttempts: 1 } };

async function clearDatabase() {
  const host = process.env.FIRESTORE_EMULATOR_HOST;
  const response = await fetch(`http://${host}/emulator/v1/projects/${PROJECT}/databases/(default)/documents`, { method: 'DELETE' });
  assert.ok(response.ok, `the emulator could not be cleared: ${response.status}`);
}

async function writeAll(writes) {
  for (let start = 0; start < writes.length; start += 400) {
    const batch = db.batch();
    writes.slice(start, start + 400).forEach(([ref, data]) => batch.set(ref, data));
    // eslint-disable-next-line no-await-in-loop
    await batch.commit();
  }
}

/** A made-up student: their record, answers at the given instants, and any extra documents. */
function student(studentId, classId, { answersAt = [], trackers = {}, firstName = 'Made', lastName = `Up ${studentId}` } = {}) {
  const gradeRef = db.collection('grades').doc(studentId);
  const writes = [[gradeRef, { studentId, classId, firstName, lastName, gradesByAssignment: trackers }]];
  answersAt.forEach((at, index) => writes.push([gradeRef.collection('evidenceEvents').doc(`e${index}`), { studentId, occurredAt: at, source: { kind: 'assignment' } }]));
  return writes;
}

/**
 * Each week counted and stored as the weekly job will (decision D7): read as the week stands (gatherPilotWeek), then
 * counted and written once (writeWeekSnapshot), with the district's switch on for the writes.
 */
async function storeWeeks(district, pilotId, weeks) {
  const restore = standInDistrictFeaturesForTest({ pilotReport: true });
  try {
    for (const week of weeks) {
      // eslint-disable-next-line no-await-in-loop
      const { input } = await gatherPilotWeek({ db, district, pilotId, week, nowMs: NOW });
      // eslint-disable-next-line no-await-in-loop
      await store.writeWeekSnapshot({ db, district, pilotId, week, input, execute: true });
    }
  } finally {
    restore();
  }
}

/**
 * The report as a district administrator asks for it, with every class's teacher's version unless the test names
 * the classes (gatherPilotReport gives neither unless the server passes the role: audit, fifth pass, F5), and the
 * records it was made from (the internal reader, which is never handed to a caller).
 */
const ADMINISTRATOR = { role: 'districtAdministrator' };
async function gatherAll(args) {
  const teacherClassIds = args.teacherClassIds ?? (args.pilot?.classIds || (await db.doc(`districts/${args.district}/pilots/${args.pilotId}`).get()).data()?.classIds || []);
  const { report, reads } = await gatherPilotReport({ ...args, audience: ADMINISTRATOR, teacherClassIds });
  const { input } = await readPilotReportInput({ ...args, teacherClassIds });
  return { report, input, reads };
}

/** The pilot's record, as only the server writes it (functions/lib/pilotSnapshotStore.js writePilotRecord). */
const writePilotRecord = (district, pilotId, classIds, extra = {}) => db.doc(`districts/${district}/pilots/${pilotId}`).set({ ...PILOT, classIds, district, pilotId, ...extra });

test('the report for a made-up district comes back with the numbers worked out by hand, and its reads as counted', async () => {
  await clearDatabase();
  const writes = [
    [db.collection('classes').doc('alg-a'), { classId: 'alg-a', name: 'Made-up Algebra A', course: 'Algebra I', teacherOfRecord: 'teacher.one@example.org', status: 'active' }],
    [db.collection('classes').doc('alg-b'), { classId: 'alg-b', name: 'Made-up Algebra B', course: 'Algebra I', teacherOfRecord: 'teacher.one@example.org', status: 'active' }],
    [db.collection('classes').doc('tiny'), { classId: 'tiny', name: 'Made-up small group', course: 'Grade 8', teacherOfRecord: 'teacher.two@example.org', status: 'active' }],
    [db.collection('classes').doc('not-in-pilot'), { classId: 'not-in-pilot', name: 'Not in the pilot', course: 'Algebra I', teacherOfRecord: 'teacher.three@example.org' }],
    // Due in the pilot, for both Algebra classes.
    [db.collection('assignments').doc('lesson-1'), lesson('lesson-1', ['alg-a', 'alg-b'], new Date(inWeek(WEEKS[1])).toISOString())],
    // Due in the pilot, for class A and the small group.
    [db.collection('assignments').doc('lesson-2'), lesson('lesson-2', ['alg-a', 'tiny'], Timestamp.fromMillis(inWeek(WEEKS[3])))],
    // Left out: due after the report; a test cycle; no due date; another class only.
    [db.collection('assignments').doc('later'), lesson('later', ['alg-a'], new Date(AFTER_NOW).toISOString())],
    [db.collection('assignments').doc('unit-test'), lesson('unit-test', ['alg-a'], new Date(inWeek(WEEKS[2])).toISOString(), {
      gradingPurpose: 'test', deliveryPolicy: { sectionGating: 'rolePolicy' },
      sections: [{ id: 's0', role: 'review', title: 'Review', questions: [question('t-1')] }],
    })],
    [db.collection('assignments').doc('undated'), lesson('undated', ['alg-a'], null)],
    [db.collection('assignments').doc('elsewhere'), lesson('elsewhere', ['not-in-pilot'], new Date(inWeek(WEEKS[1])).toISOString())],
  ];
  // Class A, 12 students: 7 answer every week (their first answer before the pilot); 5 never answer.
  // Students a0 to a5 finish lesson-1, a0 to a4 finish lesson-2; a6 starts lesson-1.
  for (let i = 0; i < 12; i += 1) {
    const trackers = {};
    if (i < 6) trackers['lesson-1'] = answered;
    if (i === 6) trackers['lesson-1'] = half;
    if (i < 5) trackers['lesson-2'] = answered;
    writes.push(...student(`a${i}`, 'alg-a', { trackers, answersAt: i < 7 ? [BEFORE_PILOT, ...WEEKS.map((week) => inWeek(week))] : [] }));
  }
  // Class B, 10 students in it from the start, answering in weeks 1, 2 and 4 only; and one who moved there from A
  // (their record says B now), answering every week since before the pilot.
  // Five of them answer in weeks 1, 2 and 4; five never answer.
  for (let i = 0; i < 10; i += 1) {
    writes.push(...student(`b${i}`, 'alg-b', { answersAt: i < 5 ? [BEFORE_PILOT, inWeek(WEEKS[0]), inWeek(WEEKS[1]), inWeek(WEEKS[3])] : [] }));
  }
  writes.push(...student('moved', 'alg-b', { answersAt: [BEFORE_PILOT, ...WEEKS.map((week) => inWeek(week))], trackers: { 'lesson-1': answered } }));
  // A joiner in B: account made in week 3 (below), first answer the same week.
  writes.push(...student('joiner', 'alg-b', { answersAt: [inWeek(WEEKS[2]), inWeek(WEEKS[3])] }));
  // The joiner's record was made in week 3 (createStudentAccount stamps createdAt); b0's long before the pilot.
  writes[writes.findIndex(([ref]) => ref.path === 'grades/joiner')][1].createdAt = Timestamp.fromMillis(inWeek(WEEKS[2], 0));
  writes[writes.findIndex(([ref]) => ref.path === 'grades/b0')][1].createdAt = Timestamp.fromMillis(BEFORE_PILOT);
  // The small group: 4 students, all active.
  for (let i = 0; i < 4; i += 1) writes.push(...student(`t${i}`, 'tiny', { answersAt: WEEKS.map((week) => inWeek(week)), trackers: { 'lesson-2': answered } }));
  // A student of another class, active: never read.
  writes.push(...student('outsider', 'not-in-pilot', { answersAt: WEEKS.map((week) => inWeek(week)) }));
  // Grades sent to Classroom: 6 in A in the pilot; one refused (not sent); one before the pilot.
  for (let i = 0; i < 6; i += 1) writes.push([db.collection('classroomGradeSyncs').doc(`pub-1_a${i}`), { syncId: `pub-1_a${i}`, studentId: `a${i}`, status: 'synced', syncedAt: Timestamp.fromMillis(inWeek(WEEKS[2])), updatedAt: Timestamp.fromMillis(inWeek(WEEKS[2])) }]);
  writes.push([db.collection('classroomGradeSyncs').doc('pub-1_a6'), { studentId: 'a6', status: 'skipped-would-lower', updatedAt: Timestamp.fromMillis(inWeek(WEEKS[2])) }]);
  writes.push([db.collection('classroomGradeSyncs').doc('pub-0_a7'), { studentId: 'a7', status: 'synced', syncedAt: Timestamp.fromMillis(BEFORE_PILOT), updatedAt: Timestamp.fromMillis(BEFORE_PILOT) }]);
  // Grades changed by hand: 5 in A in the pilot, 1 before it.
  for (let i = 0; i < 5; i += 1) writes.push([db.collection('grades').doc(`a${i}`).collection('gradeOverrideAudits').doc('o1'), { at: new Date(inWeek(WEEKS[1])).toISOString(), reason: 'Platform/grader issue' }]);
  writes.push([db.collection('grades').doc('a9').collection('gradeOverrideAudits').doc('old'), { at: new Date(BEFORE_PILOT).toISOString() }]);
  // The joiner's record is made in week 3: weeks 1 and 2 are counted and stored before it exists.
  const joinerWrites = writes.filter(([ref]) => ref.path.startsWith('grades/joiner'));
  await writeAll(writes.filter(([ref]) => !ref.path.startsWith('grades/joiner')));
  await writePilotRecord(CURRENT, 'spring-2027', ['alg-a', 'alg-b', 'tiny']);
  await writePilotRecord(CURRENT, 'only-a', ['alg-a']);
  await storeWeeks(CURRENT, 'spring-2027', WEEKS.slice(0, 2));
  await storeWeeks(CURRENT, 'only-a', WEEKS.slice(0, 2));
  await writeAll(joinerWrites);
  await storeWeeks(CURRENT, 'spring-2027', WEEKS.slice(2));
  await storeWeeks(CURRENT, 'only-a', WEEKS.slice(2));
  const { report, input, reads } = await gatherAll({ db, district: CURRENT, pilotId: 'spring-2027', nowMs: NOW });

  // What was read: the pilot's classes, their students, and the four counted assignments' neighbours left out.
  assert.deepEqual(input.classes.map((entry) => entry.classId), ['alg-a', 'alg-b', 'tiny']);
  assert.deepEqual(Object.keys(input.weekSnapshots), WEEKS, 'every week was stored when it ended');
  assert.deepEqual(input.teacher.assignments.map((entry) => entry.assignmentId).sort(), ['lesson-1', 'lesson-2']);
  assert.ok(!input.teacher.students.outsider, 'a student of another class is not read');
  assert.equal(input.teacher.students.joiner.recordCreatedWeek, WEEKS[2], 'the week the record was made, from createdAt');
  assert.equal(input.teacher.students.b0.recordCreatedWeek, '2026-12-07');
  assert.equal(input.teacher.students.a0.recordCreatedWeek, null, 'a record with no date');

  // The week in progress is not scored (audit finding 12): on the Wednesday of the last week, four weeks.
  const midWeek = await gatherAll({ db, district: CURRENT, pilotId: 'only-a', nowMs: inWeek(WEEKS[4], 2) });
  assert.deepEqual(classOf(midWeek.report, 'alg-a').weeks, WEEKS.slice(0, 4));

  // Class A: 12 enrolled every week, 7 active (5 not): printed by the one rule (decision D1) from rounded counts,
  // 5 of 10, so 50% each week; no week at 80%.
  const a = classOf(report, 'alg-a');
  assert.deepEqual(Object.keys(a), [...PILOT_CLASS_FIELDS]);
  assert.equal(a.course, 'Algebra I');
  assert.deepEqual(a.enrolledByWeek, [10, 10, 10, 10, 10], '12 rounded to 5');
  assert.deepEqual(a.activeShareByWeek, [50, 50, 50, 50, 50]);
  assert.equal(a.weeksAtOrAboveTarget, 0);
  // Completion: lesson-1 6 of 12, lesson-2 5 of 12 -> 11 of 24, from rounded counts 10 of 25; each 5 of 10.
  assert.equal(a.assignmentsCounted, 2);
  assert.equal(a.completionShare, 40);
  assert.equal(a.completionMedianByAssignment, 50);
  // Grading: 7 students x 5 weeks of answers in the pilot; 6 grades sent; 5 changed by hand.
  assert.equal(a.answersRecorded, 35);
  assert.equal(a.gradesSentToGradebook, 5, '6 rounded to 5');
  assert.equal(a.gradesChangedByHand, 5);

  // Class B: 11 from week 1 (10 + the one who moved), 12 from week 3 (the joiner).
  const b = classOf(report, 'alg-b');
  assert.deepEqual(b.enrolledByWeek, [10, 10, 10, 10, 10], '11, 11, 12, 12, 12 rounded to 5');
  // Week 1: 5 + the mover, 6 of 11 (5 of 10); week 3: the mover and the joiner, 2 of 12 (0 of 10);
  // week 4: 5 + mover + joiner, 7 of 12 (5 of 10); week 5: the mover only, 1 of 12 (0 of 10).
  assert.deepEqual(b.activeShareByWeek, [50, 50, 0, 50, 0]);
  assert.equal(b.completionShare, 0, 'lesson-1: the mover finished it, 1 of 12, prints as none did: no child named');
  assert.equal(b.gradesSentToGradebook, 0);
  assert.deepEqual(report.teacher['alg-b'].students.map((row) => row.weeksEnrolled).sort(), [...Array(11).fill(5), 3].sort(), 'the teacher\'s version is exact');
  assert.ok(!report.teacher['alg-a'].students.some((row) => row.studentId === 'moved'), 'the mover is counted where their record says, not where they were');

  // The small group: no student number at all.
  const tiny = classOf(report, 'tiny');
  // Weeks at target and weeks not shown count weeks, not students: none of its weeks is printed (finding 11).
  assert.equal(tiny.weeksAtOrAboveTarget, 0);
  assert.equal(tiny.weeksNotShown, 5);
  for (const field of PILOT_CLASS_FIELDS.filter((name) => !['course', 'weeks', 'weeksCounted', 'target', 'assignmentsCounted', 'weeksAtOrAboveTarget', 'weeksNotShown'].includes(name))) {
    [tiny[field]].flat().forEach((value) => assert.ok(value === NOT_SHOWN, `${field} shows ${value} for a class of 4`));
  }
  assert.equal(report.teacher.tiny.students.length, 4, 'the teacher still sees their four students');

  // The whole pilot: the two Algebra classes (12 + 10 + the mover + the joiner); the class of 4 is left out of its
  // figures (decision D2), as the pilot less the two would give it back, and is said as "about 5 students".
  assert.deepEqual(Object.keys(report.pilot), [...PILOT_WHOLE_FIELDS]);
  assert.equal(report.pilot.classesCount, 2);
  assert.equal(report.pilot.teachersCount, 1, 'one teacher has both Algebra classes');
  assert.deepEqual(report.pilot.enrolledByWeek, Array(5).fill(25), '23, 23, 24, 24, 24 rounded to 5');
  assert.equal(report.pilot.studentsInSmallClassesNotIncluded, 'fewer than 10', '4 students (decision D9)');
  const outside = JSON.stringify({ class: report.class, pilot: report.pilot });
  for (const forbidden of ['a0', 'moved', 'joiner', 'Made', 'teacher.one', 'Made-up Algebra', 'lesson-1']) {
    assert.ok(!outside.includes(`"${forbidden}`) && !outside.includes(forbidden === 'a0' ? '"a0"' : forbidden), `${forbidden} reached a no-names version`);
  }
  assert.equal(report.teacher['alg-a'].students.find((row) => row.studentId === 'a0').name, 'Made Up a0');

  // The reads, as the database bills them: the pilot record; 3 classes; each week's stored counts; then, for the
  // teachers' versions only, the roster query's 28 records, the assignments query's 5 records (the pilot's six, less
  // the one for another class), and per student one per week, two counts, and the Classroom posts (at least one).
  const syncsOf = { a0: 1, a1: 1, a2: 1, a3: 1, a4: 1, a5: 1, a6: 1, a7: 1 };
  // Each student is read from the week they joined their class (decision D10): the joiner from week 3.
  const weeksOf = (id) => WEEKS.filter((week) => week >= Object.values(input.teacher.since).map((members) => members[id]).find(Boolean)).length;
  assert.equal(weeksOf('joiner'), 3);
  const perStudent = Object.keys(input.teacher.students).reduce((sum, id) => sum + weeksOf(id) + 2 + (syncsOf[id] || 1), 0);
  assert.equal(reads, 1 + 3 + WEEKS.length + 1 + 28 + 5 + perStudent, 'the record, the classes, the stored weeks, the members record, then the teachers\' records');
  // Without the teachers' versions: the class and pilot versions come from the stored weeks alone.
  const countsOnly = await gatherAll({ db, district: CURRENT, pilotId: 'spring-2027', nowMs: NOW, teacherClassIds: [] });
  assert.equal(countsOnly.reads, 1 + 3 + WEEKS.length);
  assert.equal(JSON.stringify([countsOnly.report.class, countsOnly.report.pilot]), JSON.stringify([report.class, report.pilot]));
  assert.deepEqual(countsOnly.report.teacher, {});
});

test('600 made-up students in 6 classes: the report\'s reads, measured', async (t) => {
  await clearDatabase();
  const writes = [];
  const classIds = Array.from({ length: 6 }, (_, i) => `big-${i}`);
  classIds.forEach((classId) => {
    writes.push([db.collection('classes').doc(classId), { classId, name: `Made-up ${classId}`, course: 'Algebra I', teacherOfRecord: `${classId}@example.org` }]);
    writes.push([db.collection('assignments').doc(`${classId}-lesson`), lesson(`${classId}-lesson`, [classId], new Date(inWeek(WEEKS[1])).toISOString())]);
  });
  for (let i = 0; i < 600; i += 1) {
    const classId = classIds[i % 6];
    // Students of a district already using MathMaster: an answer before the pilot, then two a week in four of the five weeks.
    const answersAt = [BEFORE_PILOT, ...WEEKS.filter((_, w) => (i + w) % 5 !== 0).flatMap((week) => [inWeek(week, 1), inWeek(week, 3)])];
    writes.push(...student(`s${i}`, classId, { answersAt, trackers: i % 3 ? { [`${classId}-lesson`]: answered } : {} }));
  }
  await writeAll(writes);
  await writePilotRecord(CURRENT, 'big', classIds);
  // One week read to be counted (what the weekly job reads, per pilot per week).
  const { reads: weekReads } = await gatherPilotWeek({ db, district: CURRENT, pilotId: 'big', week: WEEKS[0], nowMs: NOW });
  // the pilot record + 6 classes + 600 roster records + the assignments query (its 6 records) + per student: the week + 2 counts + 1 (no posts).
  assert.equal(weekReads, 1 + 6 + 600 + 6 + 600 * 4);
  t.diagnostic(`one week of 600 students read to be counted: ${weekReads} reads`);
  await storeWeeks(CURRENT, 'big', WEEKS);
  const started = Date.now();
  const { report, reads } = await gatherAll({ db, district: CURRENT, pilotId: 'big', nowMs: NOW });
  const seconds = (Date.now() - started) / 1000;
  t.diagnostic(`600 students, ${WEEKS.length} weeks: ${reads} reads, ${(reads / 600).toFixed(1)} per student, ${seconds.toFixed(1)} s against the emulator`);
  const countsOnly = await gatherAll({ db, district: CURRENT, pilotId: 'big', nowMs: NOW, teacherClassIds: [] });
  assert.equal(countsOnly.reads, 1 + 6 + WEEKS.length, 'the class and pilot versions: the record, the classes and the stored weeks');
  assert.equal(report.pilot.enrolledFirstWeek, 600);
  assert.equal(report.pilot.activeShareByWeek[0], 80);
  assert.equal(report.pilot.completionShare, 67, '400 of 600');
  // the pilot record + 6 classes + 5 stored weeks + the members record + 600 roster records + 6 assignments, then per
  // student: 5 weeks + 2 counts + 1 (no posts).
  const fixed = 1 + 6 + WEEKS.length + 1 + 600 + 6;
  assert.equal(reads, fixed + 600 * (WEEKS.length + 3));
  // With every teacher's version, 10 weeks: 600 x 13 + 623 = 8,423.
  assert.ok((reads - fixed) / 600 <= WEEKS.length + 3, 'per student: one read a week and three more');
});

test('a district\'s report reads only its district: another district\'s class is refused, and its records that turn up are left out (audit finding 4)', async () => {
  await clearDatabase();
  const NORTH = 'district-north';
  const SOUTH = 'district-south';
  const writes = [
    [db.collection('classes').doc('north-1'), { classId: 'north-1', name: 'North class', course: 'Algebra I', teacherOfRecord: 'north.teacher@example.org', district: NORTH }],
    [db.collection('classes').doc('south-1'), { classId: 'south-1', name: 'South class', course: 'Algebra I', teacherOfRecord: 'south.teacher@example.org', district: SOUTH }],
    // An assignment stamped south but naming the north class (a record that should never exist; it must not count).
    [db.collection('assignments').doc('north-lesson'), { ...lesson('north-lesson', ['north-1'], new Date(inWeek(WEEKS[1])).toISOString()), district: NORTH }],
    [db.collection('assignments').doc('stray-lesson'), { ...lesson('stray-lesson', ['north-1'], new Date(inWeek(WEEKS[1])).toISOString()), district: SOUTH }],
  ];
  for (let i = 0; i < 12; i += 1) {
    const rows = student(`n${i}`, 'north-1', { answersAt: [BEFORE_PILOT, ...WEEKS.map((week) => inWeek(week))], trackers: i < 6 ? { 'north-lesson': answered, 'stray-lesson': answered } : {} });
    rows[0][1].district = NORTH;
    writes.push(...rows);
    writes.push([db.collection('classroomGradeSyncs').doc(`p_n${i}`), { studentId: `n${i}`, status: 'synced', syncedAt: Timestamp.fromMillis(inWeek(WEEKS[2])), district: NORTH }]);
  }
  // A south student whose record names the north class, and a south Classroom post for a north student.
  const stray = student('south-stray', 'north-1', { answersAt: WEEKS.map((week) => inWeek(week)) });
  stray[0][1].district = SOUTH;
  writes.push(...stray);
  writes.push([db.collection('classroomGradeSyncs').doc('q_n0'), { studentId: 'n0', status: 'synced', syncedAt: Timestamp.fromMillis(inWeek(WEEKS[2])), district: SOUTH }]);
  for (let i = 0; i < 12; i += 1) {
    const rows = student(`s${i}`, 'south-1', { answersAt: WEEKS.map((week) => inWeek(week)) });
    rows[0][1].district = SOUTH;
    writes.push(...rows);
  }
  await writeAll(writes);

  await writePilotRecord(NORTH, 'mixed', ['north-1', 'south-1']);
  await writePilotRecord(NORTH, 'north-only', ['north-1']);
  await assert.rejects(gatherPilotWeek({ db, district: NORTH, pilotId: 'mixed', week: WEEKS[0], nowMs: NOW }), (error) => error.code === 'permission-denied');
  await storeWeeks(NORTH, 'north-only', WEEKS);
  await assert.rejects(
    gatherAll({ db, district: NORTH, pilotId: 'mixed', nowMs: NOW }),
    (error) => error.code === 'permission-denied' && /south-1/.test(error.message),
    'a class of another district is refused, naming it',
  );
  const { report, input } = await gatherAll({ db, district: NORTH, pilotId: 'north-only', nowMs: NOW });
  assert.deepEqual(Object.keys(input.teacher.students).sort(), Array.from({ length: 12 }, (_, i) => `n${i}`).sort(), 'only north\'s students');
  assert.deepEqual(input.teacher.assignments.map((entry) => entry.assignmentId), ['north-lesson'], 'only north\'s assignments');
  assert.equal(input.teacher.students.n0.grading.gradesSentToGradebook, 1, 'only north\'s Classroom posts');
  assert.equal(input.weekSnapshots[WEEKS[0]].classes['north-1'].enrolledCount, 12, 'the stored weeks counted north\'s students only');
  assert.equal(classOf(report, 'north-1').enrolledFirstWeek, 10, '12 rounded to 5');
  await assert.rejects(gatherAll({ db, pilotId: 'north-only', nowMs: NOW }), (error) => error.code === 'invalid-argument', 'a report must say whose it is');
});


test('the classes come only from the pilot\'s record, which only the server writes; a record\'s district field is never proof (decision D5, audit R3, R9)', async () => {
  await clearDatabase();
  const writes = [
    [db.collection('classes').doc('alg-a'), { classId: 'alg-a', name: 'Made-up A', course: 'Algebra I', teacherOfRecord: 'one@example.org', district: CURRENT }],
    // Stamped with this district, as a browser could stamp it, but not in the pilot: never read.
    [db.collection('classes').doc('stamped'), { classId: 'stamped', name: 'Made-up stamped', course: 'Algebra I', teacherOfRecord: 'two@example.org', district: CURRENT }],
  ];
  for (let i = 0; i < 12; i += 1) writes.push(...student(`a${i}`, 'alg-a', { answersAt: WEEKS.map((week) => inWeek(week)) }));
  for (let i = 0; i < 12; i += 1) writes.push(...student(`x${i}`, 'stamped', { answersAt: WEEKS.map((week) => inWeek(week)) }));
  await writeAll(writes);
  await writePilotRecord(CURRENT, 'spring-2027', ['alg-a']);
  // No week stored yet: no report (decision D7).
  await assert.rejects(gatherAll({ db, district: CURRENT, pilotId: 'spring-2027', nowMs: NOW }), (error) => error.code === 'failed-precondition' && /No stored week/.test(error.message));
  await storeWeeks(CURRENT, 'spring-2027', WEEKS);

  // A caller cannot name the classes: the report is of a pilot, by its id.
  await assert.rejects(
    gatherAll({ db, district: CURRENT, pilot: { ...PILOT, classIds: ['alg-a', 'stamped'] }, nowMs: NOW }),
    (error) => error.code === 'invalid-argument' && /pilot's record/.test(error.message),
  );
  const { report, input } = await gatherAll({ db, district: CURRENT, pilotId: 'spring-2027', nowMs: NOW });
  assert.deepEqual(input.classes.map((entry) => entry.classId), ['alg-a']);
  assert.ok(Object.keys(input.teacher.students).every((id) => id.startsWith('a')), 'only the pilot classes\' rosters');
  assert.deepEqual(Object.keys(input.weekSnapshots[WEEKS[0]].classes), ['alg-a']);
  assert.deepEqual(Object.keys(report.teacher), ['alg-a']);
  // No record, no report; and a pilot of another district is not this district's.
  await assert.rejects(gatherAll({ db, district: CURRENT, pilotId: 'no-such-pilot', nowMs: NOW }), (error) => error.code === 'not-found');
  await writePilotRecord('district-elsewhere', 'their-pilot', ['alg-a']);
  await assert.rejects(gatherAll({ db, district: CURRENT, pilotId: 'their-pilot', nowMs: NOW }), (error) => error.code === 'not-found');
});

test('a stored week is read, never recomputed: a leaver, a late finish and a backdated assignment change no past week; the record\'s class keys are used (audit R12, R14; decision D7)', async () => {
  await clearDatabase();
  const writes = [
    [db.collection('classes').doc('alg-a'), { classId: 'alg-a', name: 'Made-up A', course: 'Algebra I', teacherOfRecord: 'one@example.org' }],
    [db.collection('classes').doc('alg-b'), { classId: 'alg-b', name: 'Made-up B', course: 'Algebra I', teacherOfRecord: 'one@example.org' }],
    [db.collection('assignments').doc('lesson-1'), lesson('lesson-1', ['alg-a'], new Date(inWeek(WEEKS[1])).toISOString())],
  ];
  for (let i = 0; i < 13; i += 1) writes.push(...student(`a${i}`, 'alg-a', { answersAt: WEEKS.map((week) => inWeek(week)), trackers: i < 6 ? { 'lesson-1': answered } : {} }));
  for (let i = 0; i < 12; i += 1) writes.push(...student(`b${i}`, 'alg-b', { answersAt: WEEKS.map((week) => inWeek(week)) }));
  await writeAll(writes);
  await writePilotRecord(CURRENT, 'stored', ['alg-a', 'alg-b'], { classKeys: { 'alg-b': 'class-1', 'alg-a': 'class-2' } });
  await storeWeeks(CURRENT, 'stored', WEEKS.slice(0, 2));
  const early = await gatherAll({ db, district: CURRENT, pilotId: 'stored', nowMs: NOW, teacherClassIds: [] });
  // Since then: a12 left class A; a6 to a12 finished lesson-1 late; an assignment was made with a due date back in week 1.
  await db.doc('grades/a12').set({ studentId: 'a12', classId: 'elsewhere' });
  for (let i = 6; i < 12; i += 1) await db.doc(`grades/a${i}`).set({ gradesByAssignment: { 'lesson-1': answered } }, { merge: true });
  await db.doc('assignments/backdated').set(lesson('backdated', ['alg-a'], new Date(inWeek(WEEKS[0])).toISOString()));
  const again = await gatherAll({ db, district: CURRENT, pilotId: 'stored', nowMs: NOW, teacherClassIds: [] });
  assert.equal(JSON.stringify([again.report.class, again.report.pilot]), JSON.stringify([early.report.class, early.report.pilot]), 'the same two weeks, the same figures');
  await storeWeeks(CURRENT, 'stored', WEEKS.slice(2));
  const { report, input } = await gatherAll({ db, district: CURRENT, pilotId: 'stored', nowMs: NOW });
  assert.deepEqual(Object.keys(input.weekSnapshots), WEEKS);
  const a = classOf(report, 'alg-a');
  assert.equal(report.teacher['alg-a'].classKey, 'class-2', 'the record\'s key, not class id order');
  assert.deepEqual(a.enrolledByWeek, [15, 15, 10, 10, 10], '13 in the weeks stored before a12 left, 12 since');
  assert.deepEqual(a.enrolledByWeek.slice(0, 2), early.report.class['class-2'].enrolledByWeek.slice(0, 2));
  assert.equal(a.leftDuringPilot, 'fewer than 10', 'one leaver (decision D9)');
  assert.equal(a.completionShare, 33, 'lesson-1 as it stood when week 2 was counted: 6 of 13 (5 of 15 from rounded counts), not the 12 of 13 finished since');
  assert.equal(a.assignmentsCounted, 1, 'lesson-1 only: week 1 was counted before the backdated one existed');
  assert.equal(report.teacher['alg-a'].students.length, 12);
  assert.ok(input.teacher.assignments.every((entry) => entry.dueWeek), 'each assignment carries its due week');
});

test('a skipped week is not counted: its answers, grades changed by hand and assignments due are left out (audit R13)', async () => {
  await clearDatabase();
  const writes = [
    [db.collection('classes').doc('alg-a'), { classId: 'alg-a', name: 'Made-up A', course: 'Algebra I', teacherOfRecord: 'one@example.org' }],
    [db.collection('assignments').doc('in-break'), lesson('in-break', ['alg-a'], new Date(inWeek(WEEKS[2])).toISOString())],
    [db.collection('assignments').doc('kept'), lesson('kept', ['alg-a'], new Date(inWeek(WEEKS[3])).toISOString())],
  ];
  for (let i = 0; i < 12; i += 1) {
    writes.push(...student(`a${i}`, 'alg-a', { answersAt: [BEFORE_PILOT, ...WEEKS.map((week) => inWeek(week))] }));
    writes.push([db.collection('grades').doc(`a${i}`).collection('gradeOverrideAudits').doc('in-break'), { at: new Date(inWeek(WEEKS[2])).toISOString() }]);
    writes.push([db.collection('grades').doc(`a${i}`).collection('gradeOverrideAudits').doc('kept'), { at: new Date(inWeek(WEEKS[3])).toISOString() }]);
    writes.push([db.collection('classroomGradeSyncs').doc(`brk_a${i}`), { studentId: `a${i}`, status: 'synced', syncedAt: Timestamp.fromMillis(inWeek(WEEKS[2])) }]);
  }
  await writeAll(writes);
  await writePilotRecord(CURRENT, 'with-break', ['alg-a'], { skipWeeks: [WEEKS[2]] });
  await assert.rejects(gatherPilotWeek({ db, district: CURRENT, pilotId: 'with-break', week: WEEKS[2], nowMs: NOW }), (error) => error.code === 'invalid-argument', 'a skipped week is never counted');
  await storeWeeks(CURRENT, 'with-break', [WEEKS[0], WEEKS[1], WEEKS[3], WEEKS[4]]);
  const { report, input } = await gatherAll({ db, district: CURRENT, pilotId: 'with-break', nowMs: NOW });
  assert.deepEqual(classOf(report, 'alg-a').weeks, [WEEKS[0], WEEKS[1], WEEKS[3], WEEKS[4]]);
  assert.equal(classOf(report, 'alg-a').answersRecorded, 50, '12 students, one answer in each of the four weeks kept: 48, rounded');
  assert.equal(classOf(report, 'alg-a').gradesChangedByHand, 10, 'one each in week 4: 12, rounded; none from the break');
  assert.equal(classOf(report, 'alg-a').gradesSentToGradebook, 0);
  assert.equal(classOf(report, 'alg-a').assignmentsCounted, 1, 'kept only');
  assert.equal(input.teacher.students.a0.grading.answersRecorded, 4, 'one answer in each of the four weeks kept, none from the break');
  assert.equal(input.teacher.students.a0.grading.gradesChangedByHand, 1);
  assert.equal(input.teacher.students.a0.grading.gradesSentToGradebook, 0);
  assert.deepEqual(input.teacher.assignments.map((entry) => entry.assignmentId), ['kept']);
});

test('the teacher\'s version shows a student who moved in only from the week they joined the class: their answers and grades before it are not counted there (decision D10)', async () => {
  await clearDatabase();
  const writes = [
    [db.collection('classes').doc('alg-a'), { classId: 'alg-a', name: 'Made-up A', course: 'Algebra I', teacherOfRecord: 'one@example.org' }],
    [db.collection('classes').doc('alg-b'), { classId: 'alg-b', name: 'Made-up B', course: 'Algebra I', teacherOfRecord: 'two@example.org' }],
  ];
  for (let i = 0; i < 12; i += 1) writes.push(...student(`a${i}`, 'alg-a', { answersAt: WEEKS.map((week) => inWeek(week)) }));
  for (let i = 0; i < 12; i += 1) writes.push(...student(`b${i}`, 'alg-b', { answersAt: WEEKS.map((week) => inWeek(week)) }));
  // a0 is changed by hand in week 1, in class A.
  writes.push([db.collection('grades').doc('a0').collection('gradeOverrideAudits').doc('o1'), { at: new Date(inWeek(WEEKS[0])).toISOString() }]);
  await writeAll(writes);
  await writePilotRecord(CURRENT, 'moves', ['alg-a', 'alg-b']);
  await storeWeeks(CURRENT, 'moves', WEEKS.slice(0, 2));
  await db.doc('grades/a0').set({ classId: 'alg-b' }, { merge: true });
  await storeWeeks(CURRENT, 'moves', WEEKS.slice(2));
  const { report } = await gatherAll({ db, district: CURRENT, pilotId: 'moves', nowMs: NOW });
  const row = report.teacher['alg-b'].students.find((entry) => entry.studentId === 'a0');
  assert.equal(row.inClassSince, WEEKS[2]);
  assert.equal(row.earlierWeeksNotShown, true);
  assert.deepEqual(row.activeWeeks, WEEKS.slice(2));
  assert.equal(row.answersRecorded, 3, 'weeks 3 to 5 only: weeks 1 and 2 were answered in class A');
  assert.equal(row.gradesChangedByHand, 0, 'the change by hand was in class A');
  assert.ok(!report.teacher['alg-a'].students.some((entry) => entry.studentId === 'a0'), 'not on class A\'s roster now');
});

test('the safe report is the default: nothing by class or by name unless the server passes a role, matched exactly (audit, fifth pass, F5)', async () => {
  await clearDatabase();
  const writes = [[db.collection('classes').doc('solo'), { classId: 'solo', name: 'Made-up Solo', course: 'Algebra I', teacherOfRecord: 'teacher.solo@example.org', status: 'active' }]];
  for (let i = 0; i < 12; i += 1) writes.push(...student(`s${i}`, 'solo', { answersAt: [inWeek(WEEKS[0])], firstName: 'Namedfor', lastName: `Test ${i}` }));
  await writeAll(writes);
  await writePilotRecord(CURRENT, 'solo-pilot', ['solo']);
  await storeWeeks(CURRENT, 'solo-pilot', WEEKS.slice(0, 2));
  const ask = (extra) => gatherPilotReport({ db, district: CURRENT, pilotId: 'solo-pilot', nowMs: NOW, ...extra });

  const plain = await ask({});
  assert.deepEqual(Object.keys(plain).sort(), ['reads', 'report'], 'no input is handed back');
  assert.deepEqual(Object.keys(plain.report).sort(), ['firstWeek', 'lastWeek', 'notes', 'pilot'], 'no role: the whole pilot alone');
  assert.ok(!JSON.stringify(plain).includes('Namedfor') && !JSON.stringify(plain).includes('solo'), 'no name, no class');

  const admin = await ask({ audience: { role: 'districtAdministrator' } });
  assert.deepEqual(Object.keys(admin.report).sort(), ['class', 'firstWeek', 'lastWeek', 'notes', 'pilot', 'teacher']);
  assert.deepEqual(admin.report.teacher, {}, 'no teacher\'s version unless its classes are named');
  assert.ok(!JSON.stringify(admin).includes('Namedfor'));
  assert.ok(admin.reads < (await ask({ audience: { role: 'districtAdministrator' }, teacherClassIds: ['solo'] })).reads, 'no roster read for names');

  const teacher = await ask({ audience: { role: 'teacher', ownClassIds: ['solo'] }, teacherClassIds: [] });
  assert.deepEqual(Object.keys(teacher.report).sort(), ['firstWeek', 'lastWeek', 'notes', 'teacher']);
  assert.equal(teacher.report.teacher.solo.students.length, 12, 'their own class, by name');

  for (const role of [' teacher', 'teacher ', 'TEACHER', 'districtAdministrator ', 'toString', 'student']) {
    // eslint-disable-next-line no-await-in-loop
    await assert.rejects(ask({ audience: { role, ownClassIds: ['solo'] } }), (error) => error.code === 'permission-denied', JSON.stringify(role));
  }
});

test('a teacher never gets a class the request names: only their own classes are read and returned (audit, sixth pass, GA2)', async () => {
  await clearDatabase();
  const writes = [
    [db.collection('classes').doc('mine'), { classId: 'mine', name: 'Made-up Mine', course: 'Algebra I', teacherOfRecord: 'teacher.mine@example.org', status: 'active' }],
    [db.collection('classes').doc('theirs'), { classId: 'theirs', name: 'Made-up Theirs', course: 'Algebra I', teacherOfRecord: 'teacher.theirs@example.org', status: 'active' }],
  ];
  for (let i = 0; i < 12; i += 1) {
    writes.push(...student(`m${i}`, 'mine', { answersAt: [inWeek(WEEKS[0])], firstName: 'Mine', lastName: `Test ${i}` }));
    writes.push(...student(`t${i}`, 'theirs', { answersAt: [inWeek(WEEKS[0])], firstName: 'Theirs', lastName: `Test ${i}` }));
  }
  await writeAll(writes);
  await writePilotRecord(CURRENT, 'two-pilot', ['mine', 'theirs']);
  await storeWeeks(CURRENT, 'two-pilot', WEEKS.slice(0, 2));
  const ask = (teacherClassIds) => gatherPilotReport({ db, district: CURRENT, pilotId: 'two-pilot', nowMs: NOW, audience: { role: 'teacher', ownClassIds: ['mine'] }, teacherClassIds });

  const own = await ask([]);
  assert.deepEqual(Object.keys(own.report.teacher), ['mine']);
  for (const named of [['theirs'], ['mine', 'theirs']]) {
    // eslint-disable-next-line no-await-in-loop
    const asked = await ask(named);
    assert.deepEqual(asked.report, own.report, `named ${named.join(', ')}: the same report`);
    assert.equal(asked.reads, own.reads, `named ${named.join(', ')}: nothing more read`);
    assert.ok(!JSON.stringify(asked).includes('Theirs') && !JSON.stringify(asked).includes('theirs'), 'no other class, no other name');
  }
});

test('the role is read once, from the audience\'s own value: a getter or an inherited role is refused, never given the administrator\'s report (audit, sixth pass)', async () => {
  await clearDatabase();
  const writes = [[db.collection('classes').doc('solo'), { classId: 'solo', name: 'Made-up Solo', course: 'Algebra I', teacherOfRecord: 'teacher.solo@example.org', status: 'active' }]];
  for (let i = 0; i < 12; i += 1) writes.push(...student(`s${i}`, 'solo', { answersAt: [inWeek(WEEKS[0])], firstName: 'Namedfor', lastName: `Test ${i}` }));
  await writeAll(writes);
  await writePilotRecord(CURRENT, 'solo-pilot', ['solo']);
  await storeWeeks(CURRENT, 'solo-pilot', WEEKS.slice(0, 2));
  const ask = (audience) => gatherPilotReport({ db, district: CURRENT, pilotId: 'solo-pilot', nowMs: NOW, audience, teacherClassIds: ['solo'] });

  // A getter that says "teacher" when checked and "districtAdministrator" after.
  let reads = 0;
  const shifting = { ownClassIds: [] };
  Object.defineProperty(shifting, 'role', { enumerable: true, get: () => { reads += 1; return reads === 1 ? 'teacher' : 'districtAdministrator'; } });
  await assert.rejects(ask(shifting), (error) => error.code === 'permission-denied', 'a getter');
  // A role inherited from the audience's prototype, and own class ids inherited the same way.
  await assert.rejects(ask(Object.create({ role: 'districtAdministrator' })), (error) => error.code === 'permission-denied', 'an inherited role');
  const inheritedClasses = Object.assign(Object.create({ ownClassIds: ['solo'] }), { role: 'teacher' });
  assert.deepEqual((await ask(inheritedClasses)).report.teacher, {}, 'inherited class ids are none');
  // The plain own values still work.
  assert.deepEqual(Object.keys((await ask({ role: 'teacher', ownClassIds: ['solo'] })).report.teacher), ['solo']);
});
