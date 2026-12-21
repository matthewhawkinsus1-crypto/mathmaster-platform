// STUDENT GOALS: WHAT getMyGoal READS, AND WHEN IT OPENS A TRANSACTION (functions/lib/studentGoalStore.js goalsFor;
// the audit's item 4: it read up to about 265 documents and opened a transaction on every call).
//
// On a small database that counts every document a query or a get returns, every query, and every transaction:
//   - no goal: two small queries (the running goals, the newest goals), no profile, no evidence, no history, no transaction;
//   - a goal running: also the profile and this week's evidence (at most 100 events), still no history and no transaction;
//   - a running goal whose end has passed: the history and ONE transaction (it is settled), and no evidence or profile.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';

const require = createRequire(import.meta.url);
const store = require('../../functions/lib/studentGoalStore.js');
const { goalEndsAt } = await import('../../functions/shared/studentGoals.mjs');

const DAY = 24 * 60 * 60 * 1000;
const NOW = Date.parse('2027-01-13T15:00:00Z');
const STUDENT = 'S-READS';

/** A database of plain documents at any depth that answers, applies writes, and counts. */
const makeDb = (documents) => {
  const data = new Map(Object.entries(structuredClone(documents)));
  const count = { queries: [], documents: 0, transactions: 0, writes: 0 };
  const snapshotOf = (fullPath) => {
    const value = data.get(fullPath);
    return { id: fullPath.split('/').pop(), exists: value !== undefined, data: () => structuredClone(value), ref: docAt(fullPath) };
  };
  const collectionAt = (collectionPath, filters = [], order = null, cap = Infinity) => ({
    where: (field, op, value) => collectionAt(collectionPath, [...filters, { field, op, value }], order, cap),
    orderBy: (field, direction = 'asc') => collectionAt(collectionPath, filters, { field, direction }, cap),
    limit: (n) => collectionAt(collectionPath, filters, order, n),
    doc: (id) => docAt(`${collectionPath}/${id}`),
    get: async () => {
      count.queries.push(collectionPath.split('/').pop());
      const depth = collectionPath.split('/').length + 1;
      let docs = [...data.keys()].filter((key) => key.startsWith(`${collectionPath}/`) && key.split('/').length === depth).sort().map(snapshotOf)
        .filter((snapshot) => filters.every(({ field, op, value }) => (op === '==' ? snapshot.data()[field] === value : snapshot.data()[field] >= value)));
      if (order) docs = docs.sort((a, b) => (order.direction === 'desc' ? -1 : 1) * (a.data()[order.field] - b.data()[order.field]));
      docs = docs.slice(0, cap);
      count.documents += Math.max(1, docs.length);
      return { docs, empty: !docs.length, size: docs.length };
    },
  });
  const docAt = (fullPath) => ({
    id: fullPath.split('/').pop(),
    path: fullPath,
    collection: (name) => collectionAt(`${fullPath}/${name}`),
    get: async () => { count.documents += 1; count.queries.push(fullPath.split('/')[0]); return snapshotOf(fullPath); },
  });
  const write = (ref, value) => { count.writes += 1; if (value === undefined) data.delete(ref.path); else data.set(ref.path, { ...(data.get(ref.path) || {}), ...value }); };
  return {
    count,
    data,
    collection: (name) => collectionAt(name),
    runTransaction: async (run) => {
      count.transactions += 1;
      return run({ get: (target) => target.get(), update: (ref, value) => write(ref, value), delete: (ref) => write(ref), create: (ref, value) => write(ref, value), set: (ref, value) => write(ref, value) });
    },
  };
};

const goal = (id, { endsAt, status = 'active', classId = 'c1' }) => [`studentGoals/${id}`, {
  studentId: STUDENT, classId, standard: '8.5I', status, start: { status: 'Developing' }, target: 'oneLevel', hasOwnWords: false, startsAt: NOW - 3 * DAY, endsAt,
}];
const evidence = Object.fromEntries(Array.from({ length: 150 }, (_, n) => [`grades/${STUDENT}/evidenceEvents/e${n}`, {
  eventKey: `e${n}`, occurredAt: NOW - n * 60 * 1000, alignmentKeys: ['texas:8.5I'], performance: { score: 1, isCorrect: true }, source: { kind: 'assignment' }, supportUsage: {},
}]));
const WORLD = {
  [`studentMasteryProfiles/${STUDENT}`]: { profiles: { '8.5I': { mastery: { estimate: 60 }, dimensions: { eligibleGradeLevelEvents: 4, independentSuccesses: 1, dokRepresented: [1] } } } },
  [`studentMasteryHistory/${STUDENT}`]: { weeks: {} },
  ...evidence,
};
const read = async (documents) => {
  const db = makeDb({ ...WORLD, ...documents });
  const answer = await store.goalsFor(db, { studentId: STUDENT, classId: 'c1', now: NOW });
  return { answer, count: db.count };
};

test('no goal: two small queries, nothing else read, no transaction', async () => {
  const { answer, count } = await read({});
  assert.deepEqual([answer.active, answer.past], [null, []]);
  assert.deepEqual(count.queries, ['studentGoals', 'studentGoals']);
  assert.equal(count.transactions, 0);
  assert.equal(count.writes, 0);
  assert.ok(count.documents <= 2, `${count.documents} documents`);
});

test('a goal running: also the profile and this week\'s evidence (at most 100), no history, no transaction', async () => {
  const { answer, count } = await read(Object.fromEntries([goal('g1', { endsAt: goalEndsAt(NOW) })]));
  assert.equal(answer.active?.id, 'g1');
  assert.equal(count.transactions, 0);
  assert.ok(!count.queries.includes('studentMasteryHistory'), 'no history');
  assert.deepEqual(count.queries.filter((name) => name === 'evidenceEvents').length, 1);
  assert.ok(count.documents <= 1 + 1 + 100 + 2, `${count.documents} documents: the running goal, the profile, at most 100 events, the newest goals`);
});

test('a running goal whose end has passed: the history and one transaction to settle it, and no profile or evidence', async () => {
  const { answer, count } = await read(Object.fromEntries([goal('g1', { endsAt: NOW - DAY })]));
  assert.equal(answer.active, null);
  assert.equal(answer.past[0]?.status, 'notYet');
  assert.equal(count.transactions, 1);
  assert.ok(count.queries.includes('studentMasteryHistory'));
  assert.ok(!count.queries.includes('evidenceEvents') && !count.queries.includes('studentMasteryProfiles'), count.queries.join(', '));
});
