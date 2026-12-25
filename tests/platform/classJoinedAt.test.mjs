/*
 * WHEN A STUDENT JOINED THEIR CLASS (decision 65: "new joiners count from the
 * next week"; Q444). The server saves it on the roster row when it puts a
 * student into a class they were not in, and nothing else changes it.
 *
 * The callables run as written, against the stand-in database.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { ROOT_ADMIN_EMAIL } from '../../functions/shared/rolePolicy.mjs';
import { classJoinFields } from '../../functions/shared/classModel.mjs';
import { FakeFirestore, NOW_ON_THE_SERVER, SERVER_TIME, runServerCallable, teacherRequest } from './helpers/serverCallableHarness.mjs';

const TEACHER = 'teacher@example.org';
const BEFORE = 'an earlier join';
const klass = (name, period, more = {}) => ({ name, course: 'algebra1', period, teacherOfRecord: TEACHER, coTeachers: [], status: 'active', ...more });
const school = (student = null) => new FakeFirestore({
  classes: { a: klass('Algebra 1', 'Period 1'), b: klass('Algebra 1 Lab', 'Period 3') },
  teacherDirectory: { [TEACHER]: { email: TEACHER, active: true }, 'new@example.org': { email: 'new@example.org', active: true } },
  grades: student ? { 104512: { firstName: 'Ada', lastName: 'Student', status: 'active', classPeriod: 'Period 1', assignedTeacherEmail: TEACHER, ...student } } : {},
});
const call = (db, name, data) => runServerCallable(name, { db, request: teacherRequest(ROOT_ADMIN_EMAIL, data, { rootAdmin: true }) });
const row = (db) => db.dump().grades['104512'];

test('a new account placed in a class saves the server\'s time; one with no class saves nothing', async () => {
  const placed = school();
  await call(placed, 'createStudentAccount', { studentId: '104512', firstName: 'Ada', lastName: 'Student', classId: 'a' });
  assert.equal(row(placed).classId, 'a');
  assert.deepEqual(row(placed).classJoinedAt, SERVER_TIME);

  const waiting = school();
  await call(waiting, 'createStudentAccount', { studentId: '104512', firstName: 'Ada', lastName: 'Student' });
  assert.equal(Object.hasOwn(row(waiting), 'classJoinedAt'), false);
});

test('a move to another class, or a first class, saves the new time', async () => {
  for (const student of [{ classId: 'a', classJoinedAt: BEFORE }, { classId: 'a' }, { classId: null, classPeriod: 'Unassigned' }]) {
    const db = school(student);
    await call(db, 'setStudentClass', { studentId: '104512', classId: 'b' });
    assert.equal(row(db).classId, 'b');
    assert.deepEqual(row(db).classJoinedAt, NOW_ON_THE_SERVER);
  }
});

test('the same class again, or out of a class, leaves the time as it was', async () => {
  for (const classId of ['a', null]) {
    const db = school({ classId: 'a', classJoinedAt: BEFORE });
    await call(db, 'setStudentClass', { studentId: '104512', classId });
    assert.equal(row(db).classId, classId);
    assert.equal(row(db).classJoinedAt, BEFORE);
  }
});

test('a class given another teacher and period does not make its students new', async () => {
  const db = school({ classId: 'a', classJoinedAt: BEFORE });
  await call(db, 'saveClass', { classId: 'a', ...klass('Algebra 1', 'Period 5', { teacherOfRecord: 'new@example.org' }) });
  assert.equal(row(db).assignedTeacherEmail, 'new@example.org', 'the row was rewritten');
  assert.equal(row(db).classJoinedAt, BEFORE);
});

test('a time must be given, and spacing does not make a class another class', () => {
  assert.throws(() => classJoinFields({ previousClassId: null, nextClassId: 'a' }), /at is required/);
  assert.deepEqual(classJoinFields({ previousClassId: ' a ', nextClassId: 'a', at: 1 }), {});
});
