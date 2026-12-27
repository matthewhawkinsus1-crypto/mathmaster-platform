// functions/lib/creationStamp.js: the district of an ask-teacher question a student's browser creates with none,
// stamped from what the student cannot write: their roster row's class, and that class's district. Off unless both
// requestDistrictFromAccount and stampNewWrites are on. Cut to askTeacherQuestions alone (the lead, 2026-12-16):
// checkpoints, presence and spotlight frames are rewritten whole by the browser, so a creation stamp would not last.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { standInDistrictTenancyForTest } from '../../functions/shared/districtTenancy.mjs';
import { oneKnownDistrict, withActiveRecords, withSecondDistrict } from './helpers/knownDistricts.mjs';

const require = createRequire(import.meta.url);
const { CREATION_STAMPED, stampCreatedRecord, standInCreationAnchorReaderForTest } = require('../../functions/lib/creationStamp.js');

/** A Firestore of plain records; its transactions apply their updates at the end and count them. */
const fakeDb = (records) => {
  const writes = [];
  const ref = (where) => ({ path: where, get: async () => ({ exists: Object.hasOwn(records, where), data: () => ({ ...records[where] }) }) });
  return {
    records, writes,
    doc: ref,
    collection: (name) => ({ doc: (id) => ref(`${name}/${id}`) }),
    async runTransaction(update) {
      const pending = [];
      const result = await update({ get: (docRef) => docRef.get(), update: (docRef, fields) => pending.push([docRef.path, fields]) });
      for (const [where, fields] of pending) { records[where] = { ...records[where], ...fields }; writes.push([where, fields]); }
      return result;
    },
  };
};
/** A question as the app creates it (src/platform/supports/askTeacher.js buildTeacherQuestion; the rules' create keys). */
const question = (studentId, extra = {}) => ({
  schemaVersion: 1, studentId, classId: 'c1', teacherEmail: 'teacher@example.org', assignmentId: 'a1', assignmentTitle: 'A1',
  questionIndex: 0, questionLabel: 'Question 1', text: 'Why?', status: 'open', createdAt: 1, updatedAt: 1, ...extra,
});
const ON = { requestDistrictFromAccount: true, stampNewWrites: true };
const withSwitches = async (switches, run) => {
  const restore = standInDistrictTenancyForTest(switches);
  try { return await run(); } finally { restore(); }
};
const ROSTER = { 'grades/s1': { classId: 'c1' }, 'classes/c1': { district: 'district-a' }, 'grades/s2': { classId: 'c-none' }, 'classes/c-none': { name: 'no district yet' }, 'grades/s3': {} };

test('one collection: ask-teacher questions, named by their studentId; the three the browser rewrites whole have no creation stamp', async () => {
  assert.deepEqual(Object.keys(CREATION_STAMPED), ['askTeacherQuestions']);
  assert.equal(CREATION_STAMPED.askTeacherQuestions('x', { studentId: 's1' }), 's1');
  await withSwitches(ON, async () => {
    for (const collection of ['studentResponseCheckpoints', 'presence', 'liveSpotlightFrames', 'grades']) {
      // eslint-disable-next-line no-await-in-loop
      await assert.rejects(stampCreatedRecord({ db: fakeDb({}), collection, id: 's1' }), /not a collection the browser creates unstamped/, collection);
    }
  });
});

test('off (with neither switch, or with only one of the two): nothing read, nothing written', async () => {
  // Each stand-in sets both switches, so each case means what it says whatever ships. Since release R2 both are on
  // as shipped (the as-shipped case is the next test); before R2, as shipped was stamping on alone, the last case.
  for (const switches of [{ requestDistrictFromAccount: false, stampNewWrites: false }, { requestDistrictFromAccount: true, stampNewWrites: false }, { requestDistrictFromAccount: false, stampNewWrites: true }]) {
    const reads = [];
    const restore = standInCreationAnchorReaderForTest(async (db, where) => { reads.push(where); return ROSTER[where] ?? null; });
    const db = fakeDb({ 'askTeacherQuestions/q1': question('s1') });
    try {
      // eslint-disable-next-line no-await-in-loop
      assert.deepEqual(await withSwitches(switches, () => stampCreatedRecord({ db, collection: 'askTeacherQuestions', id: 'q1' })), { outcome: 'off' });
    } finally {
      restore();
    }
    assert.deepEqual([reads, db.writes], [[], []]);
  }
});

test('as shipped (release R2: both switches on, no stand-in): a question is stamped from the student\'s class', async () => {
  const reads = [];
  const restore = standInCreationAnchorReaderForTest(async (db, where) => { reads.push(where); return ROSTER[where] ?? null; });
  const db = fakeDb({ 'askTeacherQuestions/q1': question('s1') });
  try {
    assert.deepEqual(await stampCreatedRecord({ db, collection: 'askTeacherQuestions', id: 'q1' }), { outcome: 'stamped', district: 'district-a' });
  } finally {
    restore();
  }
  assert.deepEqual(db.writes, [['askTeacherQuestions/q1', { district: 'district-a' }]]);
  assert.ok(reads.length > 0, 'the student\'s roster row is read');
});

test('on: stamped from the student\'s class; kept when it agrees; overwritten (and logged) when the student wrote another; left alone with no anchor once a second district is known', () => withSecondDistrict(async () => {
  const reads = [];
  const restore = standInCreationAnchorReaderForTest(async (db, where) => { reads.push(where); return ROSTER[where] ?? null; });
  try {
    await withSwitches(ON, async () => {
      const db = fakeDb({
        'askTeacherQuestions/q1': question('s1'),
        'askTeacherQuestions/q2': question('s1', { district: 'district-a' }),
        'askTeacherQuestions/q3': question('s1', { district: 'district-b' }),
        'askTeacherQuestions/q-class-no-district': question('s2'),
        'askTeacherQuestions/q-no-class': question('s3'),
        'askTeacherQuestions/q-nobody': question(''),
      });
      assert.deepEqual(await stampCreatedRecord({ db, collection: 'askTeacherQuestions', id: 'q1' }), { outcome: 'stamped', district: 'district-a' });
      assert.deepEqual(await stampCreatedRecord({ db, collection: 'askTeacherQuestions', id: 'q2' }), { outcome: 'kept', district: 'district-a' });
      assert.deepEqual(await stampCreatedRecord({ db, collection: 'askTeacherQuestions', id: 'q3' }), { outcome: 'corrected', district: 'district-a', held: 'district-b' });
      assert.deepEqual(await stampCreatedRecord({ db, collection: 'askTeacherQuestions', id: 'q-class-no-district' }), { outcome: 'no-anchor', anchor: 'classes/c-none' });
      assert.deepEqual(await stampCreatedRecord({ db, collection: 'askTeacherQuestions', id: 'q-no-class' }), { outcome: 'no-anchor', anchor: 'grades/s3' });
      assert.deepEqual(await stampCreatedRecord({ db, collection: 'askTeacherQuestions', id: 'q-nobody' }), { outcome: 'no-anchor', anchor: 'no student' });
      assert.deepEqual(await stampCreatedRecord({ db, collection: 'askTeacherQuestions', id: 'gone' }), { outcome: 'gone' });
      assert.deepEqual(db.writes, [['askTeacherQuestions/q1', { district: 'district-a' }], ['askTeacherQuestions/q3', { district: 'district-a' }]]);
    });
  } finally {
    restore();
  }
  // A found anchor is kept a minute: s1's row and class were each read once for three questions.
  assert.deepEqual(reads.filter((where) => where === 'grades/s1' || where === 'classes/c1'), ['grades/s1', 'classes/c1']);
}));

test('while one district is known, a question whose student is in no class, or whose class names no district, is stamped with it; not when a label or a teacher names another, or the class\'s label is no text', async () => {
  const [ONE] = await oneKnownDistrict.programDistrictIds();
  const roster = {
    'grades/s-none': { classId: 'c-none' }, 'classes/c-none': { name: 'no district yet', teacherOfRecord: 'T@example.org' }, 'teacherDirectory/t@example.org': { district: ONE },
    'grades/s-odd': { classId: 'c-odd' }, 'classes/c-odd': { district: 42, teacherOfRecord: 't@example.org' }, 'grades/s-empty': { classId: 'c-empty' }, 'classes/c-empty': { district: '' },
    'grades/s-slash': { classId: 'Period 1/A' }, 'grades/s-out': {}, 'grades/s-gone': { classId: 'c-gone' },
    'grades/s-other': { classId: 'c-none', district: 'district-b' }, 'grades/s-out-other': { district: 'district-b' },
    'grades/s-staff': { classId: 'c-staff' }, 'classes/c-staff': { teacherOfRecord: 'b@example.org' }, 'teacherDirectory/b@example.org': { district: 'district-b' },
  };
  const stampedFor = async (studentId, extra = {}) => {
    const restore = standInCreationAnchorReaderForTest(async (db, where) => { if (where.split('/').length !== 2) throw new Error('no document can be there'); return roster[where] ?? null; });
    const db = fakeDb({ 'askTeacherQuestions/q': question(studentId, extra) });
    try {
      const { outcome } = await withSwitches(ON, () => stampCreatedRecord({ db, collection: 'askTeacherQuestions', id: 'q' }));
      return [outcome, db.records['askTeacherQuestions/q'].district ?? null];
    } finally { restore(); }
  };
  await withActiveRecords([ONE], async () => {
    for (const studentId of ['s-none', 's-out', 's-gone', 's-empty', 's-slash']) assert.deepEqual(await stampedFor(studentId), ['stamped', ONE], studentId);
    assert.deepEqual(await stampedFor('s-none', { district: 'district-b' }), ['corrected', ONE], 'the student\'s own word never decides');
    for (const studentId of ['s-other', 's-out-other', 's-staff', 's-nobody', 's-odd']) assert.deepEqual(await stampedFor(studentId), ['no-anchor', null], studentId);
  });
  await withSecondDistrict(async () => {
    for (const studentId of ['s-none', 's-out', 's-gone']) assert.deepEqual(await stampedFor(studentId), ['no-anchor', null], studentId);
  });
});

test('the audit\'s J3: an anchor that is not there yet is not kept, so a student placed (or a class given its district) a moment later is stamped at once', () => withSecondDistrict(async () => {
  const roster = { 'grades/s4': {}, 'grades/s5': { classId: 'c5' }, 'classes/c5': { name: 'no district yet' } };
  const reads = [];
  const restore = standInCreationAnchorReaderForTest(async (db, where) => { reads.push(where); return roster[where] ?? null; });
  try {
    await withSwitches(ON, async () => {
      const db = fakeDb({
        'askTeacherQuestions/before-placed': question('s4'), 'askTeacherQuestions/after-placed': question('s4'),
        'askTeacherQuestions/before-stamped': question('s5'), 'askTeacherQuestions/after-stamped': question('s5'),
      });
      assert.deepEqual(await stampCreatedRecord({ db, collection: 'askTeacherQuestions', id: 'before-placed' }), { outcome: 'no-anchor', anchor: 'grades/s4' });
      assert.deepEqual(await stampCreatedRecord({ db, collection: 'askTeacherQuestions', id: 'before-stamped' }), { outcome: 'no-anchor', anchor: 'classes/c5' });
      roster['grades/s4'] = { classId: 'c5' };
      roster['classes/c5'] = { district: 'district-a' };
      assert.deepEqual(await stampCreatedRecord({ db, collection: 'askTeacherQuestions', id: 'after-placed' }), { outcome: 'stamped', district: 'district-a' });
      assert.deepEqual(await stampCreatedRecord({ db, collection: 'askTeacherQuestions', id: 'after-stamped' }), { outcome: 'stamped', district: 'district-a' });
    });
  } finally {
    restore();
  }
  // Each anchor that was missing is read again; once found, it is kept (s5's row is read once, c5 twice, then kept).
  assert.deepEqual(reads, ['grades/s4', 'grades/s5', 'classes/c5', 'grades/s4', 'classes/c5']);
}));
