// SEVERAL AT ONCE, NEVER ALL AT ONCE, AND A DRY RUN'S READS KEPT FOR THE BATCH
// (functions/lib/severalAtOnce.js; functions/lib/dryRunWrites.js readOnce): what makes a purge of a school take minutes.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { severalAtOnce, newGate } = require('../../functions/lib/severalAtOnce.js');
const { recordInsteadOfWriting, recordWhileWriting, readOnce } = require('../../functions/lib/dryRunWrites.js');
const { eachDocument } = require('../../functions/lib/studentOwnWorkErasure.js');
const { findStudentTraces } = require('../../functions/lib/studentTraces.js');
const later = () => new Promise((resolve) => { setTimeout(resolve, 1); });

test('severalAtOnce does every item once, never more than the limit at a time', async () => {
  let running = 0;
  let most = 0;
  const done = [];
  await severalAtOnce(Array.from({ length: 50 }, (_, index) => index), 7, async (item, index) => {
    running += 1;
    most = Math.max(most, running);
    await later();
    done.push([item, index]);
    running -= 1;
  });
  assert.equal(most, 7);
  assert.deepEqual(done.sort((a, b) => a[0] - b[0]), Array.from({ length: 50 }, (_, index) => [index, index]));
  await severalAtOnce([], 7, () => assert.fail('nothing to do'));
});

test('severalAtOnce: a failure starts nothing new, waits for what has started, and is thrown, the first in the items\' order', async () => {
  const started = [];
  let finished = 0;
  await assert.rejects(severalAtOnce(Array.from({ length: 50 }, (_, index) => index), 5, async (item) => {
    started.push(item);
    await later();
    if (item === 3 || item === 1) throw new Error(`item ${item}`);
    await later();
    finished += 1;
  }), /item 1/);
  assert.ok(started.length <= 10, `${started.length} started`);
  assert.equal(finished, started.length - 2, 'nothing is still running when it answers');
});

test('newGate lets the limit through at a time, and a failure gives its place back', async () => {
  const gate = newGate(3);
  let running = 0;
  let most = 0;
  const answers = await Promise.allSettled(Array.from({ length: 20 }, (_, index) => gate(async () => {
    running += 1;
    most = Math.max(most, running);
    await later();
    running -= 1;
    if (index % 5 === 0) throw new Error('made to fail');
    return index;
  })));
  assert.equal(most, 3);
  assert.equal(answers.filter((answer) => answer.status === 'fulfilled').length, 16);
});

test('readOnce: a batch\'s dry runs read a shared thing once; a read that failed is asked again; outside a dry run nothing is remembered', async () => {
  let asked = 0;
  const read = async () => { asked += 1; if (asked === 1) throw new Error('did not answer'); return asked; };
  const reads = new Map();
  const preview = () => recordInsteadOfWriting(() => readOnce('shared', read), { reads });
  await assert.rejects(preview(), /did not answer/);
  assert.deepEqual([(await preview()).result, (await preview()).result, asked], [2, 2, 2]);
  await recordInsteadOfWriting(() => readOnce('shared', read));
  assert.equal(asked, 3, 'a dry run on its own reads for itself');
  await readOnce('shared', read);
  await readOnce('shared', read);
  assert.equal(asked, 5, 'a real run reads the database as it is now, every time');
  await recordWhileWriting(async () => { await readOnce('shared', read); await readOnce('shared', read); }, { reads });
  assert.equal(asked, 7, 'and so does a real run that is counted');
});

// A collection longer than one page: each page is remembered as itself, so every student's preview sees every record.
test('eachDocument: a batch\'s dry runs see every record of a collection longer than one page, each page read once', async () => {
  const ids = Array.from({ length: 650 }, (_, index) => `d${String(index).padStart(4, '0')}`);
  let asked = 0;
  const pageOf = (after, size) => ({
    limit: (most) => pageOf(after, most),
    startAfter: (last) => pageOf(last.id, size),
    get: async () => {
      asked += 1;
      const docs = ids.filter((id) => id > after).slice(0, size).map((id) => ({ id }));
      return { docs, size: docs.length };
    },
  });
  const db = { collection: () => ({ orderBy: () => pageOf('', Infinity) }) };
  const reads = new Map();
  for (const student of ['first', 'second']) {
    const seen = [];
    // eslint-disable-next-line no-await-in-loop
    await recordInsteadOfWriting(() => eachDocument(db, 'log', (document) => {
      assert.ok(seen.length < ids.length, `${student}: a record is seen again`);
      seen.push(document.id);
    }), { reads });
    assert.deepEqual(seen.sort(), ids, `${student} student's preview`);
  }
  assert.equal(asked, 3, 'three pages, read once for both');
});

// The check after a purge reads a collection in groups: a record left out between two groups would be a student's name left behind, said to be gone.
test('findStudentTraces: every record of a collection longer than one group is read and looked at, once', async () => {
  const student = 'zz-probe-7731';
  const asked = [];
  const refOf = (id) => ({ id, path: `log/${id}`, listCollections: async () => [] });
  const log = { id: 'log', path: 'log', listDocuments: async () => Array.from({ length: 305 }, (_, index) => refOf(`d${index}`)) };
  const db = {
    collection: () => ({ select: () => ({ get: async () => ({ docs: [] }) }) }),
    listCollections: async () => [log],
    getAll: async (...refs) => { asked.push(...refs.map((ref) => ref.id)); return refs.map((ref) => ({ id: ref.id, ref, exists: true, data: () => ({ note: student }) })); },
  };
  const found = await findStudentTraces({ db, traces: [student] });
  const all = Array.from({ length: 305 }, (_, index) => `d${index}`);
  assert.deepEqual(asked, all);
  assert.deepEqual([found.read, found.byCollection, found.places], [305, { log: 305 }, all.map((id) => `log/${id}`).sort()]);
});
