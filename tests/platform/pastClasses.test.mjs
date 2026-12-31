/*
 * THE CLASS A STUDENT LEFT (Q445: a lesson both classes were given still counts after a move). A move saves
 * a new joining time over the old one, so the server also keeps the class that was left, with its times, in
 * `pastClasses` on the student's row.
 *
 * setStudentClass runs as written, against the stand-in database.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { ROOT_ADMIN_EMAIL } from '../support/standInAdministrator.mjs';
import { PAST_CLASSES_KEPT, classMoveFields } from '../../functions/shared/classModel.mjs';
import { DISTRICT_FIELD } from '../../functions/shared/districtTenancy.mjs';
import { resolveDistrictProfile } from '../../functions/shared/districtProfile.mjs';
import { FakeFirestore, NOW_ON_THE_SERVER, runServerCallable, teacherRequest } from './helpers/serverCallableHarness.mjs';

const TEACHER = 'teacher@example.org';
const SEPTEMBER = { seconds: 1788300000, nanoseconds: 0 };
// Stamped with the district as the backfill stamps every class: with R2 on, a class is listed in its caller's district.
const klass = (period, more = {}) => ({ [DISTRICT_FIELD]: resolveDistrictProfile().id, name: `Algebra 1, ${period}`, course: 'algebra1', period, teacherOfRecord: TEACHER, coTeachers: [], status: 'active', ...more });
const CLASSES = { a: klass('Period 1'), b: klass('Period 3'), c: klass('Period 5') };
const school = (student, classes = CLASSES) => new FakeFirestore({
  classes,
  teacherDirectory: { [TEACHER]: { email: TEACHER, active: true } },
  grades: { 104512: { firstName: 'Ada', lastName: 'Student', status: 'active', classPeriod: 'Period 1', assignedTeacherEmail: TEACHER, ...student } },
});
const move = (db, classId) => runServerCallable('setStudentClass', { db, request: teacherRequest(ROOT_ADMIN_EMAIL, { studentId: '104512', classId }, { rootAdmin: true }) });
const row = (db) => db.dump().grades['104512'];
const has = (db, field) => Object.hasOwn(row(db), field);

test('a move keeps the class that was left, from the day it was joined to the time of the move', async () => {
  const db = school({ classId: 'a', classJoinedAt: SEPTEMBER });
  await move(db, 'b');
  assert.equal(row(db).classId, 'b');
  assert.deepEqual(row(db).pastClasses, [{ classId: 'a', from: SEPTEMBER, to: NOW_ON_THE_SERVER }]);
  // One time for both: two clocks could fall on either side of midnight.
  assert.deepEqual(row(db).classJoinedAt, row(db).pastClasses[0].to);
});

test('a student with no joining time was in the class from the start', async () => {
  const db = school({ classId: 'a' });
  await move(db, 'b');
  assert.deepEqual(row(db).pastClasses, [{ classId: 'a', from: null, to: NOW_ON_THE_SERVER }]);
});

test('a removal is kept too, and the return after it adds nothing but the new joining time', async () => {
  const db = school({ classId: 'a', classJoinedAt: SEPTEMBER });
  await move(db, null);
  const left = [{ classId: 'a', from: SEPTEMBER, to: NOW_ON_THE_SERVER }];
  assert.equal(row(db).classId, null);
  assert.deepEqual(row(db).pastClasses, left);
  assert.deepEqual(row(db).classJoinedAt, SEPTEMBER, 'a removal joins nothing');
  await move(db, 'a');
  assert.deepEqual(row(db).pastClasses, left);
  assert.deepEqual(row(db).classJoinedAt, NOW_ON_THE_SERVER);
});

test('the same class again, and a first class, leave no past class', async () => {
  const same = school({ classId: 'a', classJoinedAt: SEPTEMBER });
  await move(same, 'a');
  assert.equal(has(same, 'pastClasses'), false);
  assert.deepEqual(row(same).classJoinedAt, SEPTEMBER);
  const first = school({ classId: null, classPeriod: 'Unassigned' });
  await move(first, 'b');
  assert.equal(has(first, 'pastClasses'), false);
  assert.deepEqual(row(first).classJoinedAt, NOW_ON_THE_SERVER);
});

test('a student with a period and no class, given that period\'s class, was already in it', async () => {
  const db = school({ classId: null, classPeriod: 'Period 1' });
  await move(db, 'a');
  assert.equal(row(db).classId, 'a');
  assert.equal(has(db, 'classJoinedAt'), false, 'they did not newly join');
  assert.equal(has(db, 'pastClasses'), false);
  // The same where two classes share the period, and no screen could place them before.
  const shared = school({ classId: null, classPeriod: 'Period 1' }, { ...CLASSES, a2: klass('Period 1') });
  await move(shared, 'a2');
  assert.equal(row(shared).classId, 'a2');
  assert.equal(has(shared, 'classJoinedAt'), false);
  // "Unassigned" is no period: they were in no class, whatever the class says of its own.
  assert.deepEqual(classMoveFields({ previous: { classPeriod: 'Unassigned' }, nextClass: { classId: 'b', period: 'Unassigned' }, at: 5 }), { classJoinedAt: 5 });
});

test('given a class of another period, they joined it, and left the class their period showed them in', async () => {
  const db = school({ classId: null, classPeriod: 'Period 1' });
  await move(db, 'b');
  assert.deepEqual(row(db).classJoinedAt, NOW_ON_THE_SERVER);
  assert.deepEqual(row(db).pastClasses, [{ classId: 'a', from: null, to: NOW_ON_THE_SERVER }]);
  // Two classes in that period, or none: no screen could say which was theirs, so none is named.
  for (const classes of [{ ...CLASSES, a2: klass('Period 1') }, { a: klass('Period 1', { status: 'archived' }), b: CLASSES.b }]) {
    const unclear = school({ classId: null, classPeriod: 'Period 1' }, classes);
    await move(unclear, 'b');
    assert.deepEqual(row(unclear).classJoinedAt, NOW_ON_THE_SERVER);
    assert.equal(has(unclear, 'pastClasses'), false);
  }
});

test('moves add up, newest last, and only the newest are kept', async () => {
  const db = school({ classId: 'a' });
  await move(db, 'b');
  await move(db, 'c');
  assert.deepEqual(row(db).pastClasses.map((entry) => entry.classId), ['a', 'b']);
  const many = Array.from({ length: PAST_CLASSES_KEPT }, (_, index) => ({ classId: `old-${index}`, from: null, to: SEPTEMBER }));
  const full = school({ classId: 'a', pastClasses: many });
  await move(full, 'b');
  assert.equal(row(full).pastClasses.length, PAST_CLASSES_KEPT);
  assert.equal(row(full).pastClasses[0].classId, 'old-1');
  assert.equal(row(full).pastClasses.at(-1).classId, 'a');
});

test('the row is read and written in one transaction, so another move between them is not lost', async () => {
  const db = school({ classId: 'a' });
  const run = db.runTransaction.bind(db);
  // Another press lands after this one's first look at the row, before its transaction.
  db.runTransaction = async (callback) => {
    db.docsOf('grades').set('104512', { ...db.data('grades', '104512'), classId: 'b', pastClasses: [{ classId: 'a', from: null, to: SEPTEMBER }] });
    return run(callback);
  };
  await move(db, 'c');
  assert.deepEqual(row(db).pastClasses.map((entry) => entry.classId), ['a', 'b']);
  const written = db.writes.filter((write) => write.collection === 'grades');
  assert.equal(written.length, 1);
  assert.match(written[0].group, /^transaction-/);
  assert.equal(Object.values(db.dump().adminAuditLog)[0].details.fromClassId, 'b', 'the log says what the move really left');
});

test('a time must be given, and a list that is not one is replaced', () => {
  assert.throws(() => classMoveFields({ previous: { classId: 'a' }, nextClass: { classId: 'b' } }), /at is required/);
  assert.deepEqual(classMoveFields({ previous: { classId: 'a', pastClasses: 'broken' }, nextClass: null, at: 5 }), { pastClasses: [{ classId: 'a', from: null, to: 5 }] });
  assert.deepEqual(classMoveFields({ previous: { classId: ' a ' }, nextClass: { classId: 'a' }, at: 5 }), {});
});
