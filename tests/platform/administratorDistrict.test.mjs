// THE ADMINISTRATOR IS HELD TO ITS OWN DISTRICT (owner decision Q40; functions/lib/administratorDistrict.js, asked by
// the request wrapper). What each callable does with it is measured by tests/integration/demoDistrictRehearsal.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { standInDistrictTenancyForTest } from '../../functions/shared/districtTenancy.mjs';
import { CURRENT } from './helpers/wrappedFunctionsProof.mjs';

const require = createRequire(import.meta.url);
const { ANOTHER_DISTRICTS_RECORD, ASKED_OF_EVERYONE, recordsNamed, refuseAnotherDistrictsRecords, standInDistrictsReaderForTest } = require('../../functions/lib/administratorDistrict.js');
const { withCallerDistrict } = require('../../functions/lib/districtRequest.js');

const STORED = { 'classes/mine': CURRENT, 'classes/empty': '', 'classes/theirs': 'district-elsewhere', 'grades/900000001': 'district-elsewhere', 'grades/1001': CURRENT, 'teacherDirectory/them@example.org': 'district-elsewhere' };
const ADMINISTRATOR = { rootAdmin: true, admin: true, role: 'teacher', email: 'administrator@example.com', district: CURRENT };
/** One call through the wrapper: what it answered, whether its handler ran, and the records read. */
const call = async (data, { token = ADMINISTRATOR, on = true, name = 'probe' } = {}) => {
  const reads = [];
  let ran = false;
  const restoreSwitches = standInDistrictTenancyForTest({ requestDistrictFromAccount: on });
  const restoreReader = standInDistrictsReaderForTest(async (paths) => { reads.push(...paths); return paths.map((path) => STORED[path]); });
  try {
    const answer = await withCallerDistrict(name, async () => { ran = true; return 'done'; })({ auth: token && { uid: 'u', token }, data })
      .catch((error) => `${error.code}: ${error.message}`);
    return { answer, ran, reads };
  } finally {
    restoreReader();
    restoreSwitches();
  }
};
const REFUSED = `permission-denied: ${ANOTHER_DISTRICTS_RECORD}`;

test('a request that names another district\'s class, student or staff account is refused before the callable runs', async () => {
  for (const data of [
    { classId: 'theirs' }, { studentId: '900000001' }, { studentId: 900000001 }, { email: ' Them@Example.org ' },
    { classId: 'mine', studentIds: ['1001', '900000001'] }, { snapshot: { classId: 'theirs' } },
  ]) {
    const { answer, ran } = await call(data);
    assert.deepEqual([answer, ran], [REFUSED, false], JSON.stringify(data));
  }
});

test('its own district\'s records, a record that says no district, one that does not exist and a request that names none go on', async () => {
  for (const data of [{ classId: 'mine', studentId: '1001' }, { classId: 'unstamped' }, { classId: 'empty' }, { studentId: 'nobody' }, {}, null, undefined]) {
    const { answer, ran } = await call(data);
    assert.deepEqual([answer, ran], ['done', true], JSON.stringify(data));
  }
});

test('with the switch off, and for a teacher, a student or nobody signed in, nothing is read and nothing refused', async () => {
  const theirs = { classId: 'theirs' };
  assert.deepEqual(await call(theirs, { on: false }), { answer: 'done', ran: true, reads: [] });
  for (const token of [{ role: 'teacher', email: 't@example.com', district: CURRENT }, { role: 'student', studentId: '1001', district: CURRENT }, null]) {
    assert.deepEqual(await call(theirs, { token }), { answer: 'done', ran: true, reads: [] });
  }
});

test('the four Classroom publishing callables and a Test\'s added people are asked of a teacher too', async () => {
  const token = { role: 'teacher', email: 't@example.com', district: CURRENT };
  assert.equal(ASKED_OF_EVERYONE.length, 5);
  for (const data of [{ addStudentIds: ['1001', '900000001'] }, { addClassIds: ['theirs'] }, { sitsWithClassId: 'theirs' }]) {
    assert.deepEqual([(await call(data, { token, name: 'updateTestCycleAudience' })).answer, (await call(data)).answer], [REFUSED, REFUSED], JSON.stringify(data));
  }
  for (const name of ASKED_OF_EVERYONE) {
    assert.deepEqual(await call({ classId: 'theirs' }, { token, name }), { answer: REFUSED, ran: false, reads: ['classes/theirs'] });
    assert.equal((await call({ classId: 'mine' }, { token, name })).answer, 'done');
  }
});

test('an id that cannot be a document\'s is left to the callable, and each record is named once', () => {
  assert.deepEqual(recordsNamed({ classId: 'a/b', studentId: '..', assignmentId: '', email: null, roomId: '__x__' }), []);
  assert.deepEqual(recordsNamed({ classId: 'a', classIds: ['a', 'b'], deep: { classId: 'c', deeper: { classId: 'd' } } }), ['classes/a', 'classes/b', 'classes/c']);
});

test('a very long list is read to its end: the last student named is judged as the first is', async () => {
  const own = Array.from({ length: 900 }, (_, index) => `s${index}`);
  assert.equal((await call({ studentIds: own })).reads.length, 900);
  assert.deepEqual(await call({ studentIds: [...own, '900000001'] }).then(({ answer, ran }) => [answer, ran]), [REFUSED, false]);
});

test('the read asks the database for the district and nothing else of the record', async () => {
  // firebase-admin/firestore, as functions/ loads it, answered here for the length of one check.
  const place = createRequire(new URL('../../functions/lib/administratorDistrict.js', import.meta.url)).resolve('firebase-admin/firestore');
  const kept = require.cache[place];
  const calls = [];
  const db = { doc: (path) => ({ path }), getAll: async (...asked) => { calls.push(asked); return [{ exists: true, data: () => ({ district: 'district-elsewhere' }) }, { exists: false }]; } };
  require.cache[place] = { id: place, filename: place, loaded: true, exports: { getFirestore: () => db } };
  try {
    await assert.rejects(refuseAnotherDistrictsRecords({ data: { classId: 'theirs', studentId: 'nobody' }, district: CURRENT }), { code: 'permission-denied', message: ANOTHER_DISTRICTS_RECORD });
  } finally {
    if (kept) require.cache[place] = kept;
    else delete require.cache[place];
  }
  assert.deepEqual(calls, [[{ path: 'classes/theirs' }, { path: 'grades/nobody' }, { fieldMask: ['district'] }]]);
});
