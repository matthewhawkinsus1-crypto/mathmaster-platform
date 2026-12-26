// One student moved to another teacher must not cost the class its progress
// (docs/handoffs/lanes/review-rules-reads.md, finding 5): the hub's grade read
// leaves that student out and says so, and any other failure is still one.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

import { notOpenedSentence, readClassGradeRecords } from '../../src/platform/assignments/classGradeRead.js';
import { normalizeStudentProfile } from '../../src/studentSupport.js';
import { studentsInClass } from '../../functions/shared/classModel.mjs';
import { executableSource, region } from './helpers/sourceContract.mjs';

const refused = () => Object.assign(new Error('Missing or insufficient permissions.'), { code: 'permission-denied' });
const roster = ['s1', 'moved', 's3'].map((id) => ({ id }));

test('a refused student is left out and counted; the others keep their roster order', async () => {
  const read = async ({ id }) => {
    if (id === 'moved') throw refused();
    return { id };
  };
  assert.deepEqual(await readClassGradeRecords(roster, read), { students: [{ id: 's1' }, { id: 's3' }], notOpened: 1 });
});

test('a student with no record is not one who was refused', async () => {
  assert.deepEqual(await readClassGradeRecords(roster, async ({ id }) => (id === 's1' ? null : { id })), { students: [{ id: 'moved' }, { id: 's3' }], notOpened: 0 });
  assert.deepEqual(await readClassGradeRecords([], async () => null), { students: [], notOpened: 0 });
});

test('a lost connection, and a refusal of the whole class, are still errors', async () => {
  const offline = Object.assign(new Error('offline'), { code: 'unavailable' });
  await assert.rejects(readClassGradeRecords(roster, async ({ id }) => { if (id === 's3') throw offline; return { id }; }), offline);
  await assert.rejects(readClassGradeRecords(roster, async () => { throw refused(); }), { code: 'permission-denied' });
});

test('the sentence says how many, and nothing when nobody was left out', () => {
  assert.equal(notOpenedSentence(0), '');
  assert.match(notOpenedSentence(1), /^Not counted: 1 student whose record could not be opened\./);
  assert.match(notOpenedSentence(4), /^Not counted: 4 students whose records could not be opened\./);
});

test('both places in the hub that load a class say who was left out', async () => {
  const hub = executableSource(await readFile(new URL('../../src/components/teacher/AssignmentHub.jsx', import.meta.url), 'utf8'));
  assert.match(hub, /\{fetched\.notOpened > 0 && <div role="status">\{notOpenedSentence\(fetched\.notOpened\)\}<\/div>\}/);
  assert.match(hub, /\{snapshot\.notOpened > 0 && <div role="status">\{notOpenedSentence\(snapshot\.notOpened\)\}<\/div>\}/);
  assert.match(hub, /notOpened: loaded\.notOpened \|\| 0/);
  // Recovery reuses the records Progress loaded, so it is told whom they leave out.
  assert.match(hub, /notOpened=\{hasGradeRecords \? 0 : fetched\?\.notOpened \|\| 0\}/);
});

test('the loader the hub is handed answers { students, notOpened }, for the class asked for', async () => {
  // The function itself, run on a fake database: the module it is in opens the real one.
  const source = executableSource(await readFile(new URL('../../src/app/teacher/controls/gradebookNavigation.js', import.meta.url), 'utf8'));
  const text = region(source, 'const loadClassGradeRecords = async (classId) => {', 'const openGradeExport =', 'class grade loader');
  const allStudents = [{ id: 's1', classId: 'c1' }, { id: 'moved', classId: 'c1' }, { id: 'new', classId: 'c1' }, { id: 'other', classId: 'c2' }];
  const names = {
    allStudents, classes: [{ classId: 'c1', period: 'Period 1' }, { classId: 'c2', period: 'Period 2' }], db: {}, studentsInClass, readClassGradeRecords, normalizeStudentProfile,
    doc: (_db, _collection, id) => id,
    getDoc: async (id) => {
      if (id === 'moved') throw refused();
      return { id, exists: () => id !== 'new', data: () => ({ gradesByAssignment: { a1: {} } }) };
    },
    joinResponseDetail: async (_db, _id, data) => ({ ...data, joined: true }),
  };
  const load = new Function(...Object.keys(names), `${text}\nreturn loadClassGradeRecords;`)(...Object.values(names));
  const { students, notOpened } = await load('c1');
  assert.equal(notOpened, 1);
  assert.deepEqual(students.map(({ id, joined }) => ({ id, joined })), [{ id: 's1', joined: true }]);
});
