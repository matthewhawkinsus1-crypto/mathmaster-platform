/*
 * WHILE A STUDENT'S SIGN-IN WAS OFF (the owner's Q475: lessons due in that time are left out). Turning sign-in back
 * on clears the time it was turned off, so the server also keeps the time away, in `signInOff` on the student's row.
 *
 * setStudentAccountStatus runs as written, against the stand-in database.
 */
import assert from 'node:assert/strict';
import test from 'node:test';
import { ROOT_ADMIN_EMAIL } from '../../functions/shared/rolePolicy.mjs';
import { SIGN_IN_OFF_KEPT } from '../../functions/shared/classModel.mjs';
import { FakeFirestore, NOW_ON_THE_SERVER, runServerCallable, teacherRequest } from './helpers/serverCallableHarness.mjs';

const OCTOBER = { seconds: 1791300000, nanoseconds: 0 };
const EARLIER = { from: { seconds: 1788300000, nanoseconds: 0 }, to: { seconds: 1788900000, nanoseconds: 0 } };
const school = (student) => new FakeFirestore({ grades: { 104512: { firstName: 'Ada', lastName: 'Student', classPeriod: 'Period 1', ...student } } });
const turn = (db, active) => runServerCallable('setStudentAccountStatus', { db, request: teacherRequest(ROOT_ADMIN_EMAIL, { studentId: '104512', active }, { rootAdmin: true }) });
const row = (db) => db.dump().grades['104512'];
const has = (db, field) => Object.hasOwn(row(db), field);

test('turning sign-in back on keeps when it was off, from the day it was turned off', async () => {
  const db = school({ status: 'disabled', deactivatedAt: OCTOBER });
  await turn(db, true);
  assert.equal(row(db).status, 'active');
  assert.equal(row(db).deactivatedAt, null);
  assert.deepEqual(row(db).signInOff, [{ from: OCTOBER, to: NOW_ON_THE_SERVER }]);
});

test('a second time away is added after the first', async () => {
  const db = school({ status: 'disabled', deactivatedAt: OCTOBER, signInOff: [EARLIER] });
  await turn(db, true);
  assert.deepEqual(row(db).signInOff, [EARLIER, { from: OCTOBER, to: NOW_ON_THE_SERVER }]);
});

test('turning it on when it is on already, or off, adds nothing', async () => {
  for (const status of [{ status: 'active' }, {}, { status: 'active', deactivatedAt: null }]) {
    const db = school(status);
    await turn(db, true);
    assert.equal(has(db, 'signInOff'), false, JSON.stringify(status));
    await turn(db, false);
    assert.equal(has(db, 'signInOff'), false);
    assert.equal(row(db).status, 'disabled');
    assert.ok(row(db).deactivatedAt);
  }
});

test('turned off twice: the first day is the one kept', async () => {
  const db = school({ status: 'disabled', deactivatedAt: OCTOBER });
  await turn(db, false);
  assert.deepEqual(row(db).deactivatedAt, OCTOBER);
  await turn(db, true);
  assert.deepEqual(row(db).signInOff, [{ from: OCTOBER, to: NOW_ON_THE_SERVER }]);
});

test('off, with no time saved for when: nothing is guessed, and turning it off again saves a time', async () => {
  const back = school({ status: 'disabled' });
  await turn(back, true);
  assert.equal(has(back, 'signInOff'), false);
  const again = school({ status: 'disabled' });
  await turn(again, false);
  assert.ok(row(again).deactivatedAt);
});

test('the newest times are kept, and something that is not a list is replaced', async () => {
  const many = Array.from({ length: SIGN_IN_OFF_KEPT }, (_, index) => ({ from: { seconds: index, nanoseconds: 0 }, to: { seconds: index, nanoseconds: 1 } }));
  const full = school({ status: 'disabled', deactivatedAt: OCTOBER, signInOff: many });
  await turn(full, true);
  assert.deepEqual(row(full).signInOff, [...many.slice(1), { from: OCTOBER, to: NOW_ON_THE_SERVER }]);
  const odd = school({ status: 'disabled', deactivatedAt: OCTOBER, signInOff: 'soon' });
  await turn(odd, true);
  assert.deepEqual(row(odd).signInOff, [{ from: OCTOBER, to: NOW_ON_THE_SERVER }]);
});

test('two presses at once keep one entry', async () => {
  const db = school({ status: 'disabled', deactivatedAt: OCTOBER });
  await Promise.all([turn(db, true), turn(db, true)]);
  assert.equal(row(db).signInOff.length, 1);
});

test('an old time left on a row whose sign-in is on is not a time away', async () => {
  const on = school({ status: 'active', deactivatedAt: OCTOBER });
  await turn(on, true);
  assert.equal(has(on, 'signInOff'), false);
  const off = school({ status: 'active', deactivatedAt: OCTOBER });
  await turn(off, false);
  assert.notDeepEqual(row(off).deactivatedAt, OCTOBER, 'turned off now, not then');
});

/** The row as another request leaves it, just before this one reads it to write. */
const meanwhile = (db, change) => {
  const run = db.runTransaction.bind(db);
  db.runTransaction = async (work) => { await change(db.collection('grades').doc('104512')); return run(work); };
  return db;
};

test('the row as it stands when it is written is the one read', async () => {
  const db = meanwhile(school({ status: 'disabled', deactivatedAt: OCTOBER }), (ref) => ref.set({ signInOff: [EARLIER] }, { merge: true }));
  await turn(db, true);
  assert.deepEqual(row(db).signInOff, [EARLIER, { from: OCTOBER, to: NOW_ON_THE_SERVER }]);
});

test('a student deleted meanwhile is not made again', async () => {
  const db = meanwhile(school({ status: 'active' }), (ref) => ref.delete());
  await assert.rejects(turn(db, false), { code: 'not-found' });
  assert.equal(row(db), undefined);
});
