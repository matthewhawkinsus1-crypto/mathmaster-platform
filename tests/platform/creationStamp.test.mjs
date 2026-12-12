// functions/lib/creationStamp.js: the district of a record a student's browser creates with none
// (studentResponseCheckpoints, presence, askTeacherQuestions, liveSpotlightFrames), stamped from what the
// student cannot write: their roster row's class, and that class's district. Off unless both
// requestDistrictFromAccount and stampNewWrites are on. Called by nothing deployed yet.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

import { standInDistrictTenancyForTest } from '../../functions/shared/districtTenancy.mjs';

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
const ON = { requestDistrictFromAccount: true, stampNewWrites: true };
const withSwitches = async (switches, run) => {
  const restore = standInDistrictTenancyForTest(switches);
  try { return await run(); } finally { restore(); }
};
const ROSTER = { 'grades/s1': { classId: 'c1' }, 'classes/c1': { district: 'district-a' }, 'grades/s2': { classId: 'c-none' }, 'classes/c-none': { name: 'no district yet' }, 'grades/s3': {} };

test('the four collections the browser creates unstamped, and how each names its student', () => {
  assert.deepEqual(Object.keys(CREATION_STAMPED).sort(), ['askTeacherQuestions', 'liveSpotlightFrames', 'presence', 'studentResponseCheckpoints']);
  assert.equal(CREATION_STAMPED.presence('s1', {}), 's1', 'presence is keyed by the student');
  for (const collection of ['studentResponseCheckpoints', 'askTeacherQuestions', 'liveSpotlightFrames']) assert.equal(CREATION_STAMPED[collection]('x', { studentId: 's1' }), 's1');
});

test('off (as shipped, or with only one of the two switches): nothing read, nothing written', async () => {
  for (const switches of [null, { requestDistrictFromAccount: true }, { stampNewWrites: true }]) {
    const reads = [];
    const restore = standInCreationAnchorReaderForTest(async (db, where) => { reads.push(where); return ROSTER[where] ?? null; });
    const db = fakeDb({ 'presence/s1': { studentId: 's1' } });
    try {
      // eslint-disable-next-line no-await-in-loop
      assert.deepEqual(await withSwitches(switches, () => stampCreatedRecord({ db, collection: 'presence', id: 's1' })), { outcome: 'off' });
    } finally {
      restore();
    }
    assert.deepEqual([reads, db.writes], [[], []]);
  }
});

test('on: stamped from the student\'s class; kept when it agrees; overwritten (and logged) when the student wrote another; left alone with no anchor', async () => {
  const reads = [];
  const restore = standInCreationAnchorReaderForTest(async (db, where) => { reads.push(where); return ROSTER[where] ?? null; });
  try {
    await withSwitches(ON, async () => {
      const db = fakeDb({
        'studentResponseCheckpoints/k1': { studentId: 's1' },
        'askTeacherQuestions/q1': { studentId: 's1', district: 'district-a' },
        'liveSpotlightFrames/f1': { studentId: 's1', district: 'district-b' },
        'presence/s2': { studentId: 's2' },
        'presence/s3': { studentId: 's3' },
        'askTeacherQuestions/q-nobody': {},
      });
      assert.deepEqual(await stampCreatedRecord({ db, collection: 'studentResponseCheckpoints', id: 'k1' }), { outcome: 'stamped', district: 'district-a' });
      assert.deepEqual(await stampCreatedRecord({ db, collection: 'askTeacherQuestions', id: 'q1' }), { outcome: 'kept', district: 'district-a' });
      assert.deepEqual(await stampCreatedRecord({ db, collection: 'liveSpotlightFrames', id: 'f1' }), { outcome: 'corrected', district: 'district-a', held: 'district-b' });
      assert.deepEqual(await stampCreatedRecord({ db, collection: 'presence', id: 's2' }), { outcome: 'no-anchor', anchor: 'classes/c-none' });
      assert.deepEqual(await stampCreatedRecord({ db, collection: 'presence', id: 's3' }), { outcome: 'no-anchor', anchor: 'grades/s3' });
      assert.deepEqual(await stampCreatedRecord({ db, collection: 'askTeacherQuestions', id: 'q-nobody' }), { outcome: 'no-anchor', anchor: 'no student' });
      assert.deepEqual(await stampCreatedRecord({ db, collection: 'presence', id: 'gone' }), { outcome: 'gone' });
      assert.deepEqual(db.writes, [['studentResponseCheckpoints/k1', { district: 'district-a' }], ['liveSpotlightFrames/f1', { district: 'district-a' }]]);
      await assert.rejects(stampCreatedRecord({ db, collection: 'grades', id: 's1' }), /not a collection the browser creates unstamped/);
    });
  } finally {
    restore();
  }
  // Kept a minute: s1's row and class were each read once for three records.
  assert.deepEqual(reads.filter((where) => where === 'grades/s1' || where === 'classes/c1'), ['grades/s1', 'classes/c1']);
});
