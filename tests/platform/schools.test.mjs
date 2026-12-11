// WHAT A SCHOOL RECORD OF OURS IS, checked without a database
// (functions/shared/schools.mjs; docs/plans/2026-12-10-schools-as-records-design.md,
// S2 and S3, and the lead's answers of 2026-12-11).

import test from 'node:test';
import assert from 'node:assert/strict';

import {
  SCHOOL_GRADE_CODES, SCHOOL_STATUSES, SchoolError, isSchoolId, newSchoolId, newSchoolRecord, schoolProblems,
} from '../../functions/shared/schools.mjs';

const FIELDS = Object.freeze({
  district: 'district-a',
  name: 'North Middle School',
  shortName: 'NMS',
  stateCampusNumber: '000000001',
  grades: ['06', '07', '08'],
  createdAt: '2026-12-11T08:00:00.000Z',
  createdBy: 'platform',
});

test('a school id is sch- and 12 lowercase letters and digits, and means nothing', () => {
  for (let index = 0; index < 200; index += 1) assert.match(newSchoolId(), /^sch-[a-z0-9]{12}$/);
  assert.equal(new Set(Array.from({ length: 500 }, () => newSchoolId())).size, 500, 'ids do not repeat');
  assert.ok(isSchoolId('sch-k3m9q2x7a1bz'));
  for (const value of ['sch-K3M9Q2X7A1BZ', 'sch-k3m9q2x7a1b', 'sch-k3m9q2x7a1bzz', 'k3m9q2x7a1bz', 'sch-k3m9q2x7a1b-', ' sch-k3m9q2x7a1bz', 'sch-000000001xx/', 7, null]) {
    assert.equal(isSchoolId(value), false, String(value));
  }
});

test('every character of an id is drawn evenly: a byte of 252 or more is thrown away', () => {
  const bytes = [255, 252, 0, 35, 36, 251, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  let calls = 0;
  const fill = (array) => { calls += 1; array.set(bytes.slice(0, array.length)); return array; };
  assert.equal(newSchoolId(fill), 'sch-a9a9bcdefghi');
  assert.equal(calls, 1);
  let rounds = 0;
  const highThenLow = (array) => { rounds += 1; array.fill(rounds === 1 ? 252 : 0); return array; };
  assert.equal(newSchoolId(highThenLow), 'sch-aaaaaaaaaaaa', 'a draw of only thrown-away bytes draws again');
  assert.equal(rounds, 2);
});

test('the grade codes are the rostering standard\'s, and a school is active or closed', () => {
  assert.deepEqual(SCHOOL_GRADE_CODES, ['IT', 'PR', 'PK', 'TK', 'KG', '01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', 'PS', 'UG', 'Other']);
  assert.ok(Object.isFrozen(SCHOOL_GRADE_CODES));
  assert.deepEqual(SCHOOL_STATUSES, ['active', 'closed']);
});

test('a new school is built exactly as given, always active', () => {
  assert.deepEqual(schoolProblems(FIELDS), []);
  assert.deepEqual(newSchoolRecord(FIELDS), { ...FIELDS, grades: ['06', '07', '08'], status: 'active' });
  assert.deepEqual(newSchoolRecord({ district: 'district-a', name: 'N', createdAt: FIELDS.createdAt, createdBy: 'platform' }),
    { district: 'district-a', name: 'N', shortName: '', stateCampusNumber: '', grades: [], status: 'active', createdAt: FIELDS.createdAt, createdBy: 'platform' },
    'short name, number and grades may be left out');
  const grades = ['KG'];
  const record = newSchoolRecord({ ...FIELDS, grades });
  grades.push('01');
  assert.deepEqual(record.grades, ['KG'], 'the record keeps its own list');
});

test('the state campus number is text, never interpreted: any text a state uses is kept as it is', () => {
  for (const number of ['', '057905001', '57-905-001', 'CA 19-64733', 'X']) {
    assert.equal(newSchoolRecord({ ...FIELDS, stateCampusNumber: number }).stateCampusNumber, number);
  }
});

test('what cannot be used is refused, each with its sentence, and nothing is cleaned', () => {
  const cases = [
    [{ district: 'District A' }, /district must be one of our own labels/],
    [{ district: undefined }, /district must be one of our own labels/],
    [{ district: 'd'.repeat(41) }, /district must be one of our own labels/],
    [{ name: '' }, /The name is empty/],
    [{ name: 7 }, /The name must be text/],
    [{ name: 'n'.repeat(101) }, /The name is longer than 100/],
    [{ name: ' North' }, /The name starts or ends with a space/],
    [{ name: 'North\u0007' }, /The name holds a control character/],
    [{ shortName: 's'.repeat(21) }, /The short name is longer than 20/],
    [{ stateCampusNumber: '1'.repeat(21) }, /campus number is longer than 20/],
    [{ stateCampusNumber: 57905001 }, /campus number must be text/],
    [{ stateCampusNumber: '057905001 ' }, /campus number starts or ends with a space/],
    [{ grades: '06' }, /grades must be a list/],
    [{ grades: ['6'] }, /grades must be the rostering standard's codes/],
    [{ grades: ['kg'] }, /grades must be the rostering standard's codes/],
    [{ grades: ['06', '06'] }, /grades lists a grade twice/],
    [{ createdAt: '2026-12-11' }, /createdAt must be a time in UTC/],
    [{ createdAt: '2026-13-41T08:00:00.000Z' }, /createdAt must be a time in UTC/],
    [{ createdBy: '' }, /createdBy is empty/],
    [{ status: 'closed' }, /holds only .*; not status/],
    [{ id: 'sch-aaaaaaaaaaa1' }, /holds only .*; not id/],
  ];
  for (const [change, expected] of cases) {
    const fields = { ...FIELDS, ...change };
    assert.match(schoolProblems(fields).join(' '), expected, JSON.stringify(change));
    assert.throws(() => newSchoolRecord(fields), (error) => error instanceof SchoolError && expected.test(error.message), JSON.stringify(change));
  }
  assert.deepEqual(schoolProblems(null), ['A school is { district, name, shortName, stateCampusNumber, grades, createdAt, createdBy }.']);
  assert.deepEqual(schoolProblems([]), schoolProblems(null));
});
