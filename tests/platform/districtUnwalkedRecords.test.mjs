// THE RECORDS NO SCHEDULED JOB'S PASS WALKS (scripts/lib/districtUnwalkedRecords.mjs; the audit of
// 2026-12-12, item 5): why a stamped value is walked by no pass (ended, suspended, unknown, an active id in
// another letter case), and the count over every walked collection: read only, the district field only, a
// page at a time, values normalised with their spellings kept, records with no district counted apart.

import test from 'node:test';
import assert from 'node:assert/strict';

import { JOB_WALKED_COLLECTIONS } from '../../functions/shared/districtTenancy.mjs';
import { UNWALKED, countUnwalkedRecords, unwalkedBecause, unwalkedSummary } from '../../scripts/lib/districtUnwalkedRecords.mjs';

const STATUS = { 'tx-desoto': 'active', 'district-b': 'active', 'district-c': 'suspended', 'district-d': 'ended' };

test('why a stamped value is walked by no pass', () => {
  assert.equal(unwalkedBecause('tx-desoto', STATUS), null);
  assert.equal(unwalkedBecause('district-b', STATUS), null);
  assert.equal(unwalkedBecause('district-c', STATUS), UNWALKED.SUSPENDED);
  assert.equal(unwalkedBecause('district-d', STATUS), UNWALKED.ENDED);
  assert.equal(unwalkedBecause('District-D', STATUS), UNWALKED.ENDED, 'an ended district in another letter case is still ended');
  assert.equal(unwalkedBecause('TX-DeSoto', STATUS), UNWALKED.LETTER_CASE);
  assert.equal(unwalkedBecause(' tx-desoto ', STATUS), UNWALKED.LETTER_CASE, 'spaces too: equality is exact');
  assert.equal(unwalkedBecause('nowhere', STATUS), UNWALKED.UNKNOWN);
  assert.equal(unwalkedBecause(7, STATUS), UNWALKED.UNKNOWN);
});

/** A Firestore that answers the paged, district-only read and records each query it was asked. */
const fakeDb = (collections) => {
  const asked = [];
  const query = (name, state) => ({
    select: (...fields) => query(name, { ...state, fields }),
    orderBy: (field) => query(name, { ...state, orderBy: String(field) }),
    limit: (limit) => query(name, { ...state, limit }),
    startAfter: (cursor) => query(name, { ...state, cursor }),
    async get() {
      asked.push({ name, ...state });
      const docs = Object.entries(collections[name] || {}).sort(([a], [b]) => (a < b ? -1 : 1))
        .filter(([id]) => !state.cursor || id > state.cursor).slice(0, state.limit)
        .map(([id, data]) => ({ id, data: () => Object.fromEntries(Object.entries(data).filter(([field]) => state.fields.includes(field))) }));
      return { docs };
    },
    set: () => { throw new Error('read only'); },
  });
  return { asked, collection: (name) => query(name, {}), batch: () => { throw new Error('read only'); } };
};

test('every walked collection is counted, a page at a time, the district field only; nothing is written', async () => {
  const db = fakeDb({
    presence: {
      p1: { district: 'tx-desoto', studentId: 's1' }, p2: { district: 'district-d' }, p3: { district: 'District-D' },
      p4: { district: 'TX-DeSoto' }, p5: {}, p6: { district: 'district-c' }, p7: { district: 'gone' },
    },
    examSessions: { e1: { district: 'district-b' }, e2: { district: 'gone' } },
  });
  const report = await countUnwalkedRecords({ db, statusById: STATUS, pageSize: 2, now: () => new Date('2026-12-12T09:00:00Z') });
  assert.deepEqual(report.collections.map((entry) => entry.collection), [...JOB_WALKED_COLLECTIONS]);
  const presence = report.collections.find((entry) => entry.collection === 'presence');
  assert.deepEqual(presence, {
    collection: 'presence', records: 7, none: 1,
    unwalked: {
      'district-d': { why: 'ended', records: 2, spellings: ['district-d', 'District-D'] },
      'tx-desoto': { why: 'letter case', records: 1, spellings: ['TX-DeSoto'] },
      'district-c': { why: 'suspended', records: 1, spellings: ['district-c'] },
      gone: { why: 'unknown', records: 1, spellings: ['gone'] },
    },
  });
  assert.deepEqual(report.byWhy, { ended: 2, suspended: 1, unknown: 2, 'letter case': 1 });
  assert.equal(report.unwalked, 6);
  assert.equal(report.countedAt, '2026-12-12T09:00:00.000Z');
  // Paged by document id, the district field only: presence's seven records in four pages of two.
  const presenceReads = db.asked.filter((entry) => entry.name === 'presence');
  assert.deepEqual(presenceReads.map((entry) => [entry.fields, entry.orderBy, entry.limit, entry.cursor ?? null]), [
    [['district'], '__name__', 2, null], [['district'], '__name__', 2, 'p2'], [['district'], '__name__', 2, 'p4'], [['district'], '__name__', 2, 'p6'],
  ]);
  // In the walked collections' own order.
  assert.deepEqual(unwalkedSummary(report), [
    'examSessions: 1 of "gone" (unknown)',
    'presence: 1 of "district-c" (suspended), 2 of "district-d" (ended; written "district-d", "District-D"), 1 of "gone" (unknown), 1 of "tx-desoto" (letter case; written "TX-DeSoto")',
  ]);
});
