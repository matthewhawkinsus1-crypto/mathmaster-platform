// The teacher's view of students' TEAMS grades (owner 2026-12-04, plan phase
// 6; make-up plan 2a): the callables getClassTeamsOutlook and
// getStudentTeamsGrades.
//
//   functions/shared/classTeamsOutlook.mjs   the rules (pure)
//   functions/lib/classTeamsOutlook.js       what is read
//   functions/gradingFunctions.js            who may ask
//
// The class is synthetic (fixtures/classTeamsOutlook.mjs) and every expected
// number is the one the student's own planner gives that student. The two
// callables are the real exported ones, run on a counting in-memory store, so
// "a student is refused" is what the shipped function does, not what its text
// says.
import { noDistrictRecords, withSecondDistrict } from './helpers/knownDistricts.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import * as model from '../../functions/shared/myTeamsGrades.mjs';
import * as server from '../../functions/shared/teamsSyncServer.mjs';
import * as districtIds from '../../functions/shared/studentDistrictId.mjs';
import * as recoveryPolicy from '../../functions/shared/recoveryPolicy.mjs';
import * as testCyclePolicy from '../../functions/shared/testCyclePolicy.mjs';
import * as identity from '../../functions/shared/studentIdentity.mjs';
import * as outlook from '../../functions/shared/classTeamsOutlook.mjs';
import { serializeTeamsGradebookCopy } from '../../functions/shared/teamsGradebookCopy.mjs';
import * as longGame from '../../functions/shared/teamsLongGame.mjs';
import * as reportCard from '../../functions/shared/teamsReportCardCopy.mjs';
import {
  OUTLOOK_CLASS_ID as CLASS, OUTLOOK_NAMES, OUTLOOK_SECTION as SECTION, OUTLOOK_TEACHER as TEACHER,
  buildClassOutlookSchool, buildClassTeamsOutlookFixture, buildStudentTeamsGradesFixture,
} from './fixtures/classTeamsOutlook.mjs';
import { functionsDeclaration } from './helpers/functionsBackendSource.mjs';
import { executableSource } from './helpers/sourceContract.mjs';
import { standInClaimNotRequired } from './helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
test.after(standInClaimNotRequired());

const require = createRequire(import.meta.url);
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const lib = require('../../functions/lib/classTeamsOutlook.js');
const studentLib = require('../../functions/lib/myTeamsGrades.js');
// (longGame, reportCard: the long game's columns and the student's own long game, 2026-12-05.)
const modules = { model, districtIds, server, recoveryPolicy, testCyclePolicy, outlook, identity, longGame, reportCard };

const { OUTLOOK_GROUP: GROUP, OUTLOOK_NOTHING, compareOutlookRows, outlookRowOf, planClassTeamsOutlook } = outlook;

const school = buildClassOutlookSchool();
const planFor = (overrides = {}) => planClassTeamsOutlook({
  classId: school.classId, className: school.className, classState: school.classState, copies: school.copies, targets: school.targets,
  roster: school.roster, sharedWith: [...school.roster, ...school.otherClassRoster], now: school.now, ...overrides,
});
const outlookFor = (overrides = {}) => planFor(overrides).finish(school.caps);
const rowOf = (answer, studentId) => answer.rows.find((row) => row.studentId === studentId);
// What the student's own card is answered.
const cardOf = (studentId) => buildStudentTeamsGradesFixture({ studentId }).classes[0];

/* ───────────────────────── the rules ───────────────────────── */

test('every row is read off the answer that student\'s own card gets', () => {
  const answer = buildClassTeamsOutlookFixture();
  assert.deepEqual(answer.rows.map((row) => row.studentId), ['u-cara', 'u-hugo', 'u-ada', 'u-gia', 'u-dev', 'u-eli', 'u-ben']);
  for (const row of answer.rows) {
    const card = cardOf(row.studentId);
    const goal = card.goals.find((entry) => entry.target === 70);
    assert.equal(row.average, card.average, `${row.name}: TEAMS's own average`);
    assert.equal(row.projected, card.projected.shown ? card.projected.value : null, `${row.name}: the projected average`);
    assert.equal(row.best, card.possible.shown ? card.possible.best : null, `${row.name}: the best still possible`);
    assert.equal(row.stepsTo70, goal?.reachable ? goal.steps.length : null, `${row.name}: steps to 70`);
    assert.equal(row.missing, card.items.filter((item) => item.status === 'missing').length, `${row.name}: missing`);
    assert.equal(row.steps, card.moves.length, `${row.name}: steps open`);
    assert.equal(row.topStep?.label ?? null, card.moves.find((move) => move.key === card.paths.impact[0])?.label ?? null, `${row.name}: the first step`);
  }
  // The numbers themselves, so a change in the student's planner shows here too.
  assert.deepEqual(
    answer.rows.map((row) => [row.name, row.average, row.projected, row.best, row.stepsTo70, row.missing, row.steps]),
    [
      ['Cara Nguyen', 69, 69, 80, 1, 0, 2],
      ['Hugo Diaz', 65, 65, 75, 2, 0, 3],
      ['Ada Lovelace', 60, 60, 81, 3, 0, 4],
      ['Gia Russo', 37, 37, 72, 4, 0, 4],
      ['Dev Patel', 37, 30, 66, null, 1, 4],
      ['Eli Brooks', null, null, null, null, 4, 0],
      ['Ben Ortiz', 90, 90, 92, null, 0, 2],
    ],
  );
  assert.deepEqual(rowOf(answer, 'u-cara').topStep, { label: OUTLOOK_NAMES.practice, gain: 12 });
  assert.equal(answer.asOf, school.copies[0].copy.readAt, 'when TEAMS was last read');
  assert.deepEqual(answer.sections, [{ sectionRef: SECTION, readAt: school.copies[0].copy.readAt }]);
  assert.equal(answer.classId, CLASS);
});

test('the order: 1 to 3 steps from 70 first, then reachable, out of reach, no estimate, passing', () => {
  const answer = buildClassTeamsOutlookFixture();
  assert.deepEqual(answer.rows.map((row) => row.group), [GROUP.NEAR, GROUP.NEAR, GROUP.NEAR, GROUP.REACHABLE, GROUP.OUT_OF_REACH, GROUP.NO_ESTIMATE, GROUP.PASSING]);
  // The same whatever order the roster arrives in.
  const reversed = outlookFor({ roster: [...school.roster].reverse() });
  assert.deepEqual(reversed.rows, answer.rows);

  const row = (studentId, group, stepsTo70, projected, name = studentId) => ({ studentId, name, group, stepsTo70, projected, average: projected });
  const sorted = (rows) => [...rows].sort(compareOutlookRows).map((entry) => entry.studentId);
  assert.deepEqual(sorted([
    row('passing', GROUP.PASSING, null, 88),
    row('none', GROUP.NO_ESTIMATE, null, null),
    row('out', GROUP.OUT_OF_REACH, null, 20),
    row('far', GROUP.REACHABLE, 5, 40),
    row('near3', GROUP.NEAR, 3, 50),
    row('near1', GROUP.NEAR, 1, 68),
  ]), ['near1', 'near3', 'far', 'out', 'none', 'passing']);
  // A student far below 70 who needs 1 step comes before one close to 70 who needs 3.
  assert.deepEqual(sorted([row('b', GROUP.NEAR, 3, 69), row('a', GROUP.NEAR, 1, 40)]), ['a', 'b']);
  // The same steps: the lower grade first; the same grade: by name.
  assert.deepEqual(sorted([row('b', GROUP.NEAR, 2, 66), row('a', GROUP.NEAR, 2, 61)]), ['a', 'b']);
  assert.deepEqual(sorted([row('2', GROUP.NEAR, 2, 61, 'Zed'), row('1', GROUP.NEAR, 2, 61, 'Amy')]), ['1', '2']);
  // No number at all sorts after every number.
  assert.deepEqual(sorted([row('blank', GROUP.OUT_OF_REACH, null, null), row('low', GROUP.OUT_OF_REACH, null, 12)]), ['low', 'blank']);
});

test('steps to 70 come from the student\'s own goal, and only from it', () => {
  const answerOf = ({ goals = [], projected = 60, shown = true, moves = [{ key: 'a', label: 'A', gain: 6.44 }, { key: 'b', label: 'B', gain: 2 }] } = {}) => ({
    average: 61, projected: { value: projected, shown }, possible: { shown, best: 84 }, moves, paths: { impact: ['b', 'a'] }, goals, items: [{ status: 'missing' }, { status: 'graded' }],
  });
  const goal = (target, steps, extra = {}) => ({ target, reachable: true, steps, withOther: 0, reaches: 75, ...extra });
  const who = { studentId: 'u-x', name: 'X' };

  const two = outlookRowOf(answerOf({ goals: [goal(70, ['a', 'b']), goal(80, ['a', 'b', 'c'])] }), who);
  assert.deepEqual([two.group, two.stepsTo70, two.outOfReach, two.comingWork], [GROUP.NEAR, 2, false, 0]);
  assert.deepEqual(two.topStep, { label: 'B', gain: 2 }, 'the server\'s first step, not the first listed');
  assert.equal(two.missing, 1);
  assert.equal(two.steps, 2);
  // Three steps is still close; four is not.
  assert.equal(outlookRowOf(answerOf({ goals: [goal(70, ['a', 'b', 'c'])] }), who).group, GROUP.NEAR);
  const four = outlookRowOf(answerOf({ goals: [goal(70, ['a', 'b', 'c', 'd'])] }), who);
  assert.deepEqual([four.group, four.stepsTo70], [GROUP.REACHABLE, 4]);
  // 70 cannot be reached.
  const out = outlookRowOf(answerOf({ goals: [{ target: 70, reachable: false, steps: [], withOther: 0, reaches: 66 }] }), who);
  assert.deepEqual([out.group, out.stepsTo70, out.outOfReach], [GROUP.OUT_OF_REACH, null, true]);
  // Already at 70: the student's goals start at 80, and that is not "steps to 70".
  const passing = outlookRowOf(answerOf({ projected: 74, goals: [goal(80, ['a']), goal(90, ['a', 'b'])] }), who);
  assert.deepEqual([passing.group, passing.stepsTo70, passing.outOfReach], [GROUP.PASSING, null, false]);
  // Reachable only with the teacher's own coming assignments too: said, and not called close.
  const coming = outlookRowOf(answerOf({ goals: [goal(70, ['a'], { withOther: 2 })] }), who);
  assert.deepEqual([coming.group, coming.stepsTo70, coming.comingWork], [GROUP.REACHABLE, 1, 2]);
  const onlyComing = outlookRowOf(answerOf({ goals: [goal(70, [], { withOther: 1 })], moves: [] }), who);
  assert.deepEqual([onlyComing.group, onlyComing.stepsTo70, onlyComing.comingWork, onlyComing.topStep], [GROUP.REACHABLE, 0, 1, null]);
  // In the class: one finished exit ticket leaves Cara one step; Dev's missing notebook puts 70 out of reach.
  const answer = buildClassTeamsOutlookFixture();
  assert.equal(rowOf(answer, 'u-cara').stepsTo70, 1);
  assert.deepEqual([rowOf(answer, 'u-dev').outOfReach, rowOf(answer, 'u-dev').best], [true, 66]);
});

test('where the student\'s card withholds the projected average, the row withholds it and everything built on it', () => {
  const answer = buildClassTeamsOutlookFixture();
  const eli = rowOf(answer, 'u-eli');
  assert.equal(cardOf('u-eli').projected.shown, false, 'TEAMS shows no average for Eli');
  assert.deepEqual([eli.average, eli.projected, eli.best, eli.stepsTo70, eli.outOfReach, eli.group], [null, null, null, null, false, GROUP.NO_ESTIMATE]);
  // TEAMS's average is not the one MathMaster's sums give (a weight changed in TEAMS): no estimate either.
  const copy = structuredClone(school.copies[0].copy);
  copy.students.find((row) => row.sis === '150001').average = 71;
  const ada = rowOf(outlookFor({ copies: [{ sectionRef: SECTION, copy }] }), 'u-ada');
  assert.deepEqual([ada.average, ada.projected, ada.best, ada.stepsTo70, ada.group], [71, null, null, null, GROUP.NO_ESTIMATE]);
  // Even if an answer still carried numbers beside "not shown", none is used.
  const leaky = outlookRowOf({
    average: 50, projected: { value: 55, shown: false }, possible: { shown: true, best: 90 }, moves: [], paths: { impact: [] },
    goals: [{ target: 70, reachable: true, steps: ['a'], withOther: 0 }], items: [],
  }, { studentId: 'u-x' });
  assert.deepEqual([leaky.projected, leaky.best, leaky.stepsTo70, leaky.group], [null, null, null, GROUP.NO_ESTIMATE]);
});

test('a row that might be someone else\'s is never shown', () => {
  const answer = buildClassTeamsOutlookFixture();
  // Fay's number is also on a student in another class of the same teacher (written with a leading zero).
  assert.equal(rowOf(answer, 'u-fay'), undefined);
  assert.deepEqual(answer.notShown, { sharedDistrictId: 1, notInClass: 1 });
  assert.ok(!JSON.stringify(answer).includes('150099'), 'a TEAMS row with no MathMaster student is counted, never listed');
  assert.ok(!JSON.stringify(answer).includes('Kim'), 'nor is the name of the student whose number is shared');
  // The student's own card says the same.
  assert.deepEqual(buildStudentTeamsGradesFixture({ studentId: 'u-fay' }), { classes: [], reason: model.NOTHING_TO_SHOW.SHARED_DISTRICT_ID });
  // Without the other class's student the number is Fay's alone.
  const alone = outlookFor({ sharedWith: school.roster });
  assert.equal(rowOf(alone, 'u-fay').average, 55);
  assert.deepEqual(alone.notShown, { sharedDistrictId: 0, notInClass: 1 });
  // Two students of the class under one number: neither is shown.
  const twin = { id: 'u-twin', classId: CLASS, sisStudentId: '150003', firstName: 'Cora', lastName: 'Twin', createdAt: '2026-08-13T14:00:00Z' };
  const twins = outlookFor({ roster: [...school.roster, twin] });
  assert.equal(rowOf(twins, 'u-cara'), undefined);
  assert.equal(rowOf(twins, 'u-twin'), undefined);
  assert.deepEqual(twins.notShown, { sharedDistrictId: 2, notInClass: 1 }, 'two TEAMS rows are held back: Cara\'s and Fay\'s');
  // A legacy account whose all-digit account ID is the number (none stored).
  const legacy = outlookFor({ roster: [...school.roster, { id: '150009', classId: CLASS, firstName: 'Old', lastName: 'Account' }] });
  assert.equal(rowOf(legacy, 'u-hugo'), undefined);
  assert.equal(rowOf(legacy, '150009'), undefined);
  // An account combined into another holds no number: it does not hide Ada, and has no row.
  assert.ok(school.roster.some((record) => record.id === 'u-ada-old' && record.sisStudentId === '150001'));
  assert.equal(rowOf(answer, 'u-ada').name, 'Ada Lovelace');
  assert.equal(rowOf(answer, 'u-ada-old'), undefined);
  // In the MathMaster class but not on the TEAMS list: no row, as the student's card has none.
  assert.equal(rowOf(answer, 'u-hana'), undefined);
  assert.deepEqual(buildStudentTeamsGradesFixture({ studentId: 'u-hana' }), { classes: [], reason: model.NOTHING_TO_SHOW.NO_ROW });
  // A student with no district ID at all.
  const noId = outlookFor({ roster: [...school.roster, { id: 'u-new', classId: CLASS, firstName: 'New', lastName: 'Student' }] });
  assert.equal(rowOf(noId, 'u-new'), undefined);
  assert.deepEqual(noId.rows, answer.rows);
});

test('a class with nothing to list says why', () => {
  assert.deepEqual(planFor({ classState: { ...school.classState, sections: [] } }), { nothing: OUTLOOK_NOTHING.NOT_LINKED });
  assert.deepEqual(planFor({ copies: [{ sectionRef: SECTION, copy: null }] }), { nothing: OUTLOOK_NOTHING.NOT_READ });
  // A copy of a section the class is not linked to is not the class's.
  assert.deepEqual(planFor({ copies: [{ sectionRef: '15001/99', copy: school.copies[0].copy }] }), { nothing: OUTLOOK_NOTHING.NOT_READ });
  // Nobody of the class on the list: an empty list, not an error.
  assert.deepEqual(outlookFor({ roster: [] }).rows, []);
});

test('each assignment\'s make-up rules are asked for once, however many students need them', () => {
  const plan = planFor();
  assert.deepEqual(plan.capAssignmentIds, [school.assignmentIds.lesson1]);
  // Four students have a low Warm-Up whose Recovery that assignment decides.
  const low = buildClassTeamsOutlookFixture().rows.filter((row) => cardOf(row.studentId).items.some((item) => item.makeup?.kind === 'recovery'));
  assert.equal(low.length, 4, 'four students need the same assignment\'s rules');
});

/* ───────────────────────── the real callables, on a counting store ───────────────────────── */

// The gradebook copy's document id, as gradingFunctions.js teamsSyncDocId builds it.
const copyDocId = (classId, sectionRef) => `${classId}~${createHash('sha256').update(`${classId}|${sectionRef}`).digest('hex').slice(0, 40)}`;
const copyDoc = (classRef, classId, sectionRef) => classRef.collection('gradebook').doc(copyDocId(classId, sectionRef));
const reportCardDoc = (classRef, classId, sectionRef) => classRef.collection('reportCard').doc(copyDocId(classId, sectionRef));
const createStore = (seed = {}) => {
  const docs = new Map(Object.entries(seed));
  const counters = { reads: 0, writes: 0, paths: [] };
  const snapshot = (docPath) => ({ id: docPath.split('/').pop(), exists: docs.has(docPath), data: () => (docs.has(docPath) ? structuredClone(docs.get(docPath)) : undefined), ref: { path: docPath } });
  const docRef = (docPath) => ({
    path: docPath,
    id: docPath.split('/').pop(),
    collection: (name) => collectionRef(`${docPath}/${name}`),
    get: async () => { counters.reads += 1; counters.paths.push(docPath); return snapshot(docPath); },
  });
  const query = (collectionPath, filters) => ({
    where: (field, op, value) => query(collectionPath, [...filters, { field, op, value }]),
    select() { return this; },
    limit() { return this; },
    get: async () => {
      const found = [...docs.keys()]
        .filter((docPath) => docPath.startsWith(`${collectionPath}/`) && !docPath.slice(collectionPath.length + 1).includes('/'))
        .filter((docPath) => filters.every(({ field, op, value }) => (op === 'in' ? value.includes(docs.get(docPath)[field]) : docs.get(docPath)[field] === value)))
        .map((docPath) => snapshot(docPath));
      // Firestore bills a query that finds nothing as one read.
      counters.reads += found.length || 1;
      counters.paths.push(`${collectionPath}?${filters.map((filter) => filter.field).join('&')}`);
      return { docs: found };
    },
  });
  const collectionRef = (collectionPath) => ({ doc: (id) => docRef(`${collectionPath}/${id}`), where: (field, op, value) => query(collectionPath, [{ field, op, value }]) });
  const refuseWrite = () => { counters.writes += 1; throw new Error('these callables never write'); };
  return {
    docs, counters, collection: collectionRef,
    getAll: async (...refs) => {
      const list = refs.filter((ref) => typeof ref.path === 'string');
      counters.reads += list.length;
      list.forEach((ref) => counters.paths.push(ref.path));
      return list.map((ref) => snapshot(ref.path));
    },
    runTransaction: refuseWrite, batch: refuseWrite,
  };
};
const OTHER_CLASS = 'alg1-p4';
const OTHER_TEACHER = 'other.teacher@example.org';
const schoolSeed = (extra = {}) => ({
  [`classes/${CLASS}`]: { name: school.className, teacherOfRecord: TEACHER },
  [`classes/${OTHER_CLASS}`]: { name: 'Algebra I — Period 4', teacherOfRecord: TEACHER },
  'classes/geo-p2': { name: 'Geometry — Period 2', teacherOfRecord: OTHER_TEACHER },
  [`teamsSyncClasses/${CLASS}`]: school.classState,
  [`teamsSyncClasses/${CLASS}/gradebook/${copyDocId(CLASS, SECTION)}`]: { classId: CLASS, sectionRef: SECTION, readAt: school.copies[0].copy.readAt, copy: serializeTeamsGradebookCopy(school.copies[0].copy) },
  ...Object.fromEntries(school.targets.map((target, index) => [`teamsSyncTargets/t${index}`, { classId: CLASS, key: target.key, target }])),
  ...Object.fromEntries([...school.roster, ...school.otherClassRoster].map(({ id, ...record }) => [`grades/${id}`, record])),
  // A student of another teacher's class.
  'grades/u-zed': { classId: 'geo-p2', sisStudentId: '150500', firstName: 'Zed', lastName: 'Okafor', assignedTeacherEmail: OTHER_TEACHER },
  [`assignments/${school.assignmentIds.lesson1}`]: { title: 'Lesson 1' },
  ...extra,
});

// The shipped callables, with the Admin SDK's database replaced by the
// counting store. Nothing else is stubbed: requireTeacher, the class check
// and the loaders are the real ones.
let db = createStore(schoolSeed());
const Module = require('node:module');
const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));
const adminFirestore = functionsRequire('firebase-admin/firestore');
const loadModule = Module._load;
Module._load = function load(request, ...rest) {
  if (request === 'firebase-admin/firestore') return { ...adminFirestore, getFirestore: () => db };
  return loadModule.call(this, request, ...rest);
};
const backend = functionsRequire('./gradingFunctions.js');
Module._load = loadModule;
// With requestDistrictFromAccount on (R2), the request wrapper reads a caller with no district label's own
// record (the teacher's staff record, the student's roster row) before the handler runs. Its lazy require of
// firebase-admin comes after the stand-in above is gone, so it is handed this test's store here: the same
// module instance gradingFunctions.js wraps its callables with. The read is the wrapper's, outside the
// handler, and is not counted in db.counters: the counts below are the callables' own, as before.
const { standInAccountRecordReaderForTest, standInRecordAnchorReaderForTest } = functionsRequire('./lib/districtRequest.js');
// No district's record is written: one district is known (helpers/knownDistricts.mjs).
noDistrictRecords();
const restoreAccountReader = standInAccountRecordReaderForTest(async (place) => (db.docs.has(place) ? structuredClone(db.docs.get(place)) : null));
// A student's roster row decides as its class says (studentRecordFromClass): the wrapper reads the class through the
// anchor reader, from this store, and that read is not counted either.
const restoreAnchorReader = standInRecordAnchorReaderForTest(async (place) => (db.docs.has(place) ? structuredClone(db.docs.get(place)) : null));
test.after(() => { restoreAnchorReader(); restoreAccountReader(); });

const teacherAuth = (email = TEACHER) => ({ uid: `uid-${email}`, token: { role: 'teacher', email, email_verified: true } });
const studentAuth = (studentId = 'u-ada', extra = {}) => ({ uid: `uid-${studentId}`, token: { role: 'student', studentId, ...extra } });
const callOutlook = (auth, data = { classId: CLASS }) => backend.getClassTeamsOutlook.run({ auth, data });
const callStudent = (auth, data) => backend.getStudentTeamsGrades.run({ auth, data });
const refused = (code) => (error) => { assert.equal(error.code, code, `${error.code}: ${error.message}`); return true; };
// The callables keep the class's part in memory for a minute, by the real
// clock. A fresh class id per test keeps each count its own.
let seedNumber = 0;
const freshSchool = (extra = {}) => {
  seedNumber += 1;
  const classId = `${CLASS}-${seedNumber}`;
  // (Its own lesson per test too: an assignment's rules are kept for five minutes.)
  const fresh = buildClassOutlookSchool({ classId, now: Date.now(), work: { lesson1: `a-lesson-1-${seedNumber}` } });
  const seed = {
    [`classes/${classId}`]: { name: fresh.className, teacherOfRecord: TEACHER },
    'classes/geo-p2': { name: 'Geometry — Period 2', teacherOfRecord: OTHER_TEACHER },
    [`teamsSyncClasses/${classId}`]: fresh.classState,
    [`teamsSyncClasses/${classId}/gradebook/${copyDocId(classId, SECTION)}`]: { classId, sectionRef: SECTION, readAt: fresh.copies[0].copy.readAt, copy: serializeTeamsGradebookCopy(fresh.copies[0].copy) },
    ...Object.fromEntries(fresh.targets.map((target, index) => [`teamsSyncTargets/t${index}`, { classId, key: target.key, target }])),
    ...Object.fromEntries([...fresh.roster, ...fresh.otherClassRoster].map(({ id, ...record }) => [`grades/${id}`, record])),
    'grades/u-zed': { classId: 'geo-p2', sisStudentId: '150500', firstName: 'Zed', lastName: 'Okafor', assignedTeacherEmail: OTHER_TEACHER },
    [`assignments/${fresh.assignmentIds.lesson1}`]: { title: 'Lesson 1' },
    ...extra,
  };
  db = createStore(seed);
  return { classId, fresh };
};

test('the teacher of the class gets the list the rules give, and nothing is written', async () => {
  const { classId, fresh } = freshSchool();
  const answer = await callOutlook(teacherAuth(), { classId });
  const expected = planClassTeamsOutlook({
    classId, className: fresh.className, classState: fresh.classState, copies: fresh.copies, targets: fresh.targets,
    roster: fresh.roster, sharedWith: [...fresh.roster, ...fresh.otherClassRoster], now: fresh.now,
  }).finish(fresh.caps);
  // The long game adds its columns to each row and two class facts
  // (2026-12-05); everything else is exactly the rules' list.
  const { reportCardRead, longGameNotices, ...rest } = answer;
  assert.equal(reportCardRead, false, 'no report card read for this class yet');
  assert.equal(longGameNotices, true, 'the notice is on unless the teacher turns it off');
  assert.ok(rest.rows.every((row) => row.longGame && row.longGame.read === false));
  assert.deepEqual({ ...rest, rows: rest.rows.map(({ longGame: _game, ...row }) => row) }, expected);
  assert.deepEqual(answer.rows.map((row) => row.name), ['Cara Nguyen', 'Hugo Diaz', 'Ada Lovelace', 'Gia Russo', 'Dev Patel', 'Eli Brooks', 'Ben Ortiz']);
  assert.equal(db.counters.writes, 0);
  // A class TEAMS has not been linked or read for answers a sentence.
  db.docs.set(`teamsSyncClasses/${classId}`, { ...fresh.classState, sections: [] });
  assert.deepEqual(await callOutlook(teacherAuth(), { classId }), { classId, rows: [], reason: OUTLOOK_NOTHING.NOT_LINKED });
});

test('a student, a signed-out caller and a teacher of another class are refused before anything of the class is read', async () => {
  const { classId } = freshSchool();
  const untouched = () => {
    assert.ok(!db.counters.paths.some((entry) => /^(teamsSync|grades|assignments)/.test(entry)), `nothing of the class was read: ${db.counters.paths.join(', ')}`);
    assert.equal(db.counters.writes, 0);
  };
  const calls = [
    (auth) => callOutlook(auth, { classId }),
    (auth) => callStudent(auth, { classId, studentId: 'u-ada' }),
    (auth) => callStudent(auth, { classId, studentId: 'u-ada', whatIf: { classId, scores: {} } }),
  ];
  for (const call of calls) {
    // Signed out.
    await assert.rejects(call(undefined), refused('unauthenticated'));
    // A student of the class, asking about their own class (and themselves).
    await assert.rejects(call(studentAuth('u-ada')), refused('permission-denied'));
    await assert.rejects(withSecondDistrict(() => call(studentAuth('u-ada'))), refused('permission-denied'));
    // A student whose token carries the teacher's own address is still a student.
    await assert.rejects(call(studentAuth('u-ada', { email: TEACHER, email_verified: true })), refused('permission-denied'));
    assert.equal(db.counters.reads, 0, 'a caller who is not a teacher reads nothing at all');
    // A teacher, but of another class.
    await assert.rejects(call(teacherAuth(OTHER_TEACHER)), refused('permission-denied'));
    // The class's teacher by address, but the address is not verified.
    await assert.rejects(call({ uid: 'u', token: { role: 'teacher', email: TEACHER, email_verified: false } }), refused('permission-denied'));
    untouched();
    db.counters.reads = 0;
    db.counters.paths.length = 0;
  }
  // No class named, and a class that does not exist.
  await assert.rejects(callOutlook(teacherAuth(), {}), refused('invalid-argument'));
  await assert.rejects(callOutlook(teacherAuth(), { classId: 'no-such-class' }), refused('not-found'));
  // The other teacher's own class is theirs to ask about, and not this teacher's.
  await assert.rejects(callOutlook(teacherAuth(), { classId: 'geo-p2' }), refused('permission-denied'));
  assert.deepEqual(await callOutlook(teacherAuth(OTHER_TEACHER), { classId: 'geo-p2' }), { classId: 'geo-p2', rows: [], reason: OUTLOOK_NOTHING.NOT_LINKED });
});

test('both callables check the teacher, then the teacher of record, before any TEAMS state', () => {
  for (const name of ['getClassTeamsOutlook', 'getStudentTeamsGrades']) {
    const source = executableSource(functionsDeclaration(name));
    const teacher = source.indexOf('await requireTeacher(request)');
    const authority = source.indexOf('await gradeTransferClassAuthority(db, request, request.data?.classId)');
    const work = source.indexOf(`classTeamsOutlookLib.${name}(`);
    assert.ok(teacher >= 0 && authority > teacher && work > authority, `${name}: teacher, then teacher of record, then the work`);
    const after = source.slice(authority + 'await gradeTransferClassAuthority(db, request, request.data?.classId)'.length);
    assert.match(after, /classId: authority\.classId,/, `${name} hands on the class the check returned`);
    assert.doesNotMatch(after, /request\.data\??\.classId/, `${name} uses only the class id the authority check returned`);
  }
  // The loader cannot write (the rules beside it touch no database at all).
  assert.doesNotMatch(executableSource(readFileSync(path.join(repoRoot, 'functions/lib/classTeamsOutlook.js'), 'utf8')), /\.(set|update|delete|add|create)\(|runTransaction|batch\(/, 'the loader only reads');
  assert.doesNotMatch(executableSource(readFileSync(path.join(repoRoot, 'functions/shared/classTeamsOutlook.mjs'), 'utf8')), /\bdb\b|firebase|collection\(/, 'the rules are pure');
});

test('reads are counted: two roster queries, the class once, each assignment once, and nothing per student', async () => {
  const { classId, fresh } = freshSchool();
  await callOutlook(teacherAuth(), { classId });
  const students = fresh.roster.length; // 9 accounts and one combined into another
  const teachers = fresh.roster.length + fresh.otherClassRoster.length;
  // 1 the caller's class check + 1 class sync state + the class's roster
  // (one query) + the teacher's roster (one query) + 1 copy + 4 targets + 1
  // class name + 1 assignment's rules (which four students' Recovery needs)
  // + 1 report card (the long game: one per linked section, kept with the copies).
  assert.equal(db.counters.reads, 1 + 1 + students + teachers + 1 + 4 + 1 + 1 + 1);
  assert.equal(db.counters.reads, 31);
  assert.equal(db.counters.paths.filter((entry) => entry.startsWith('grades?')).length, 2, 'two roster queries');
  assert.ok(!db.counters.paths.some((entry) => entry.startsWith('grades/')), 'no student\'s record is read on its own');
  assert.equal(db.counters.paths.filter((entry) => entry.startsWith('assignments/')).length, 1, 'the assignment\'s rules are read once');
  assert.equal(db.counters.writes, 0);
  // Again within the minute: only the class check, the sync state and the rosters.
  db.counters.reads = 0;
  await callOutlook(teacherAuth(), { classId });
  assert.equal(db.counters.reads, 1 + 1 + students + teachers);

  // Three more students on the TEAMS list cost three more roster documents in
  // each query, and not one read more.
  const bigger = freshSchool();
  const copyPath = `teamsSyncClasses/${bigger.classId}/gradebook/${copyDocId(bigger.classId, SECTION)}`;
  const copy = structuredClone(bigger.fresh.copies[0].copy);
  ['150201', '150202', '150203'].forEach((sis, index) => {
    copy.students.push({ sis, average: 60, grades: { HW: 80, NB: 80, T1: 40, T2: 50, WU: 50 } });
    db.docs.set(`grades/u-more-${index}`, { classId: bigger.classId, sisStudentId: sis, firstName: 'More', lastName: `Student ${index}`, createdAt: '2026-08-13T14:00:00Z', assignedTeacherEmail: TEACHER });
  });
  db.docs.set(copyPath, { ...db.docs.get(copyPath), copy: serializeTeamsGradebookCopy(copy) });
  const more = await callOutlook(teacherAuth(), { classId: bigger.classId });
  assert.equal(more.rows.length, 7 + 3);
  assert.equal(db.counters.reads, 31 + 3 + 3);
});

test('"View as student" answers exactly what the student\'s own card is answered', async () => {
  const { classId } = freshSchool();
  const cache = studentLib.createMyTeamsGradesCache();
  const own = (studentId, data = {}) => studentLib.getMyTeamsGrades({ db, studentId, data, now: Date.now(), cache, modules, copyDoc, reportCardDoc });
  // The fixed parts of the answer, with "now" left out of nothing: both are computed in the same moment's day.
  for (const studentId of ['u-ada', 'u-cara', 'u-dev', 'u-eli', 'u-ben']) {
    assert.deepEqual(await callStudent(teacherAuth(), { classId, studentId }), await own(studentId), studentId);
  }
  const ada = await callStudent(teacherAuth(), { classId, studentId: 'u-ada' });
  assert.equal(ada.classes[0].average, 60);
  assert.equal(ada.classes[0].possible.best, 81);
  // What the student is told when there is nothing to show is what the teacher is told.
  assert.deepEqual(await callStudent(teacherAuth(), { classId, studentId: 'u-fay' }), { classes: [], reason: model.NOTHING_TO_SHOW.SHARED_DISTRICT_ID });
  assert.deepEqual(await callStudent(teacherAuth(), { classId, studentId: 'u-hana' }), { classes: [], reason: model.NOTHING_TO_SHOW.NO_ROW });
  // The what-if is the student's own: a make-up typed at 95 gives 70 on both grades it raises.
  const move = ada.classes[0].moves.find((entry) => entry.label === OUTLOOK_NAMES.makeup).key;
  const whatIf = { classId, moves: { [move]: 95 } };
  const asked = await callStudent(teacherAuth(), { classId, studentId: 'u-ada', whatIf });
  assert.deepEqual(asked, await own('u-ada', { whatIf }));
  assert.equal(typeof asked.classes[0].whatIf.average, 'number');
  assert.ok(asked.classes[0].whatIf.average > ada.classes[0].projected.value);
  // Nothing was written by any of it, and no request to send a grade exists for the teacher.
  assert.equal(db.counters.writes, 0);
  assert.equal(db.docs.get(`teamsSyncClasses/${classId}`).sendRequests, undefined);
  assert.equal(backend.requestStudentTeamsSend, undefined, 'there is no teacher callable that asks for a grade to be sent');
  await assert.rejects(backend.requestMyTeamsSend.run({ auth: teacherAuth(), data: { classId, key: ada.classes[0].items[0].key } }), refused('permission-denied'));
});

test('"View as student" is for students of that class only', async () => {
  const { classId } = freshSchool();
  const reads = async (data) => {
    db.counters.reads = 0;
    db.counters.paths.length = 0;
    await assert.rejects(callStudent(teacherAuth(), { classId, ...data }), (error) => {
      assert.equal(error.code, 'permission-denied');
      assert.equal(error.message, 'That student is not in this class.');
      return true;
    });
    return db.counters.paths.filter((entry) => !entry.startsWith('classes/'));
  };
  // Another teacher's student, a student of this teacher's other class, a student who does not exist:
  // the same refusal, after reading that one record and nothing else.
  assert.deepEqual(await reads({ studentId: 'u-zed' }), ['grades/u-zed']);
  assert.deepEqual(await reads({ studentId: 'u-fay-twin' }), ['grades/u-fay-twin']);
  assert.deepEqual(await reads({ studentId: 'nobody' }), ['grades/nobody']);
  // No student named, or something that is no account id: nothing is read.
  for (const studentId of [undefined, '', '   ', 'a/b', '.', '..', '__x__', 'x'.repeat(181)]) {
    assert.deepEqual(await reads({ studentId }), [], JSON.stringify(studentId));
  }
  // The class is the one the teacher was checked for: naming another inside the request changes nothing.
  const answer = await callStudent(teacherAuth(), { classId, studentId: 'u-ada', whatIf: { classId: 'geo-p2', scores: {} } });
  assert.equal(answer.classes[0].classId, classId);
  assert.equal(answer.classes[0].whatIf, undefined, 'a what-if for another class is a plain load');
  // The loader refuses without a class to hold the student to.
  assert.deepEqual(await lib.getStudentTeamsGrades({ db, classId: '', studentId: 'u-ada', modules, copyDoc, cache: studentLib.createMyTeamsGradesCache() }), { notInClass: true });
  // The student's own callable is unchanged: it takes the student from the sign-in token and no class check applies.
  assert.match(executableSource(functionsDeclaration('myTeamsGradesContext')), /const studentId = String\(token\.studentId\);/);
  assert.doesNotMatch(executableSource(functionsDeclaration('myTeamsGradesContext')), /onlyInClassId/);
});

test('"View as student" costs one student\'s own load and the class check', async () => {
  const { classId } = freshSchool();
  await callStudent(teacherAuth(), { classId, studentId: 'u-ada' });
  // 1 class check + 1 own record + 1 class sync state + 2 (the query for the
  // number finds Ada's own record and the old account combined into it) + 15
  // (the ways a 6-digit ID can be an account ID) + 1 copy + 4 targets + 1
  // class name + 1 assignment (the Warm-Up Recovery's rules) + 1 report card
  // (the long game, read with the copies).
  assert.equal(db.counters.reads, 1 + 1 + 1 + 2 + 15 + 1 + 4 + 1 + 1 + 1);
  // The class's part is shared with the outlook and with the students' own loads.
  db.counters.reads = 0;
  await callOutlook(teacherAuth(), { classId });
  assert.equal(db.counters.reads, 1 + 1 + 10 + 11, 'the outlook reads no copy, target or assignment again');
  db.counters.reads = 0;
  await callStudent(teacherAuth(), { classId, studentId: 'u-ben' });
  assert.equal(db.counters.reads, 1 + 1 + 1 + 1 + 15);
});
