// THE SIGN-IN LIST, THE CLASS CODES AND THE ADMINISTRATORS' LOG HOLD ONE DISTRICT (functions/accountsFunctions.js; owner
// decision Q40). With requestDistrictFromAccount on, another district's records are left out, and one that says no
// district is still there; with it off, every record is listed as before. The real callables, on an in-memory database.
import { ROOT_ADMIN_EMAIL } from '../support/standInAdministrator.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

import { standInDistrictTenancyForTest } from '../../functions/shared/districtTenancy.mjs';
import { documentDb, runOnce } from './helpers/wrappedFunctionsHarness.mjs';
import { SECOND_DISTRICT_ACTIVE } from './helpers/knownDistricts.mjs';
import { CURRENT, TEACHER, modulesOf } from './helpers/wrappedFunctionsProof.mjs';

const OTHER = 'district-elsewhere';
const { wrapped } = modulesOf({ file: 'accountsFunctions.js', fresh: true });
const AUTH = {
  teacher: { uid: 't', token: { role: 'teacher', email: TEACHER, email_verified: true, district: CURRENT } },
  administrator: { uid: 'a', token: { role: 'teacher', rootAdmin: true, admin: true, email: ROOT_ADMIN_EMAIL, email_verified: true, district: CURRENT } },
};
const answer = async (name, who, { on = true, data = {}, makeDb }) => {
  standInDistrictTenancyForTest({ requestDistrictFromAccount: on });
  try {
    const { outcome } = await runOnce(wrapped, name, { data, auth: AUTH[who], rawRequest: { headers: {} } }, { makeDb, dump: () => [], nowMs: Date.parse('2026-12-27T12:00:00Z') });
    assert.ok(outcome.answered, JSON.stringify(outcome.failed));
    return outcome.answered;
  } finally {
    standInDistrictTenancyForTest(null);
  }
};

/** One student, class, code and staff record of each: this district's, one that says none, and the other district's. */
const SEED = Object.fromEntries([['ours', CURRENT], ['unsaid', null], ['theirs', OTHER]].flatMap(([word, district]) => {
  const of = (data) => ({ ...data, ...(district ? { district } : {}) });
  return [
    [`classes/c-${word}`, of({ name: word, period: '1', teacherOfRecord: TEACHER })],
    [`classJoinCodes/${word}`, of({ classId: 'c-ours', active: true })],
    [`grades/s-${word}`, of({ firstName: word, lastName: 'Made Up', classId: `c-${word}`, assignedTeacherEmail: TEACHER })],
    [`studentDirectory/${word}@mail.example`, of({ studentId: 's-ours' })],
    [`teacherDirectory/${word}@staff.example`, of({ email: `${word}@staff.example`, active: true, accessLevel: 'teacher' })],
  ];
}));
const seeded = (extra = {}) => () => documentDb({ ...SEED, [`teacherDirectory/${TEACHER}`]: { email: TEACHER, active: true, accessLevel: 'teacher', district: CURRENT }, ...extra });

test('the sign-in list: this district\'s students and those that say no district, never another\'s; its classes only', async () => {
  for (const who of ['teacher', 'administrator']) {
    const { students, classes } = await answer('listSignInAccess', who, { makeDb: seeded() });
    assert.deepEqual(students.map((entry) => entry.studentId ?? entry.id).sort(), ['s-ours', 's-unsaid'], who);
    assert.deepEqual(classes.map(({ classId }) => classId), ['c-ours', 'c-unsaid'], `${who}: a class that names none is the one known district's`);
    const beside = await answer('listSignInAccess', who, { makeDb: seeded(SECOND_DISTRICT_ACTIVE) });
    assert.deepEqual(beside.classes.map(({ classId }) => classId), ['c-ours'], `${who}: once a second district is known, it is not`);
    assert.doesNotMatch(JSON.stringify([students, classes]), /theirs/, who);
    const before = await answer('listSignInAccess', who, { on: false, makeDb: seeded() });
    assert.deepEqual([before.students.length, before.classes.length], [3, 3], `${who}, as before`);
  }
});

test('the sign-in list reads no other district\'s staff records, PIN records, linked emails or id keys', async () => {
  const theirs = { [`studentAliases/S-X`]: { studentId: 's-ours', district: OTHER }, 'studentCredentials/S-X': { hash: 'x', district: OTHER } };
  const shown = await answer('listSignInAccess', 'administrator', { makeDb: seeded(theirs) });
  const without = await answer('listSignInAccess', 'administrator', { makeDb: () => documentDb(Object.fromEntries(Object.entries({ ...SEED, [`teacherDirectory/${TEACHER}`]: { email: TEACHER, active: true, accessLevel: 'teacher', district: CURRENT } }).filter(([, data]) => data.district !== OTHER))) });
  assert.deepEqual(shown, without, 'as if the other district were not there');
});

test('the class codes: another district\'s code is not listed, even one naming a class of this district', async () => {
  const codes = async (options) => (await answer('listClassJoinCodes', 'administrator', { makeDb: seeded(), ...options })).codes.map(({ code }) => code).sort();
  assert.deepEqual(await codes(), ['ours', 'unsaid']);
  assert.deepEqual(await codes({ on: false }), ['ours', 'theirs', 'unsaid']);
  // A code of a class of the other district, whatever the code itself says.
  const theirClass = seeded({ 'classJoinCodes/odd': { classId: 'c-theirs', active: true } });
  assert.deepEqual(await codes({ makeDb: theirClass }), ['ours', 'unsaid']);
});

/** The log: newest first, `limit` and `startAfter`, as listAdminAuditLog asks; every page read is counted. */
const logOf = (districts) => {
  const pages = [];
  const docs = districts.map((district, index) => ({ id: `e${index}`, data: () => ({ action: `a${index}`, district }) }));
  const query = (limit = Infinity, from = 0) => ({
    orderBy: (field, way) => { assert.deepEqual([field, way], ['createdAt', 'desc']); return query(limit, from); },
    limit: (n) => query(n, from),
    startAfter: (last) => query(limit, docs.indexOf(last) + 1),
    get: async () => { const found = docs.slice(from, from + limit); pages.push(found.length); return { docs: found, size: found.length }; },
  });
  const db = seeded()();
  return { pages, makeDb: () => ({ ...db, collection: (name) => (name === 'adminAuditLog' ? query() : db.collection(name)) }) };
};
const listed = async (log, options = {}) => (await answer('listAdminAuditLog', 'administrator', { makeDb: log.makeDb, data: { limit: 3 }, ...options })).events.map(({ id }) => id);

test('the administrators\' log: another district\'s lines are left out, and older ones fill the list', async () => {
  const mixed = logOf([OTHER, OTHER, OTHER, CURRENT, OTHER, undefined, CURRENT, CURRENT, CURRENT]);
  assert.deepEqual(await listed(mixed), ['e3', 'e5', 'e6']);
  assert.deepEqual(mixed.pages, [3, 3, 3], 'read on only until the list is full');
  const short = logOf([OTHER, CURRENT, OTHER, OTHER]);
  assert.deepEqual(await listed(short), ['e1'], 'and no further than the end');
  assert.deepEqual(short.pages, [3, 1]);
  const off = logOf([OTHER, CURRENT, OTHER, OTHER]);
  assert.deepEqual(await listed(off, { on: false }), ['e0', 'e1', 'e2'], 'with the switch off, the newest, as before');
  assert.deepEqual(off.pages, [3]);
});

test('one district: the administrator finds and helps a student in no class, and records that say no district; another\'s is refused', async () => {
  // R2, and the ruling of 27 December (functions/lib/districtRequest.js onlyKnownDistrict): the student signs in as the
  // one district's, so its administrator must be able to list them, reset their PIN and put them in a class.
  const noClass = (district) => ({ firstName: 'In', lastName: 'No Class', classId: null, classPeriod: 'Unassigned', assignedTeacherEmail: null, ...(district ? { district } : {}) });
  const extra = {
    'grades/n-ours': noClass(CURRENT), 'grades/n-unsaid': noClass(null), 'grades/n-theirs': noClass(OTHER),
    'studentCredentials/N-UNSAID': { studentIdKey: 'N-UNSAID', studentId: 'n-unsaid', hash: 'x', salt: 'y' },
  };
  const { students } = await answer('listSignInAccess', 'administrator', { makeDb: seeded(extra) });
  assert.deepEqual(students.map((entry) => entry.studentId ?? entry.id).sort(), ['n-ours', 'n-unsaid', 's-ours', 's-unsaid']);
  const run = async (name, data) => {
    standInDistrictTenancyForTest({ requestDistrictFromAccount: true });
    try {
      return (await runOnce(wrapped, name, { data, auth: AUTH.administrator, rawRequest: { headers: {} } }, { makeDb: seeded(extra), dump: () => [], nowMs: Date.parse('2026-12-27T12:00:00Z') })).outcome;
    } finally {
      standInDistrictTenancyForTest(null);
    }
  };
  for (const studentId of ['n-ours', 'n-unsaid', 's-unsaid']) {
    const reset = await run('resetStudentPasscode', { studentId });
    assert.equal(reset.answered?.resetRequired, true, `${studentId}: ${JSON.stringify(reset.failed)}`);
    for (const classId of ['c-ours', 'c-unsaid']) {
      const moved = await run('setStudentClass', { studentId, classId });
      assert.equal(moved.answered?.classId, classId, `${studentId} to ${classId}: ${JSON.stringify(moved.failed)}`);
    }
  }
  for (const [name, data] of [['resetStudentPasscode', { studentId: 'n-theirs' }], ['setStudentClass', { studentId: 'n-theirs', classId: 'c-ours' }], ['setStudentClass', { studentId: 'n-ours', classId: 'c-theirs' }]]) {
    assert.match(JSON.stringify((await run(name, data)).failed), /That record belongs to another district/, JSON.stringify(data));
  }
});
