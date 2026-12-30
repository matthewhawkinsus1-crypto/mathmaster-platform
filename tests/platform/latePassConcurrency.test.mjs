// Two Late Pass uses at once (review, 2026-12-05): only one window opens and
// only one pass is spent. Against an in-memory database whose transactions
// behave like Firestore's under contention: each one records what it read,
// and a commit whose reads changed underneath it (a document, or the result
// of a query) is thrown away and the transaction re-run from the start.
// The same two-at-once case runs against the Firestore emulator in
// tests/integration/latePassConcurrency.test.mjs (npm run test:challenge-finish).
import test from 'node:test';
import assert from 'node:assert/strict';
import { LATE_PASS_USES_COLLECTION, spendLatePass } from '../../functions/shared/latePassStore.mjs';
import { plain } from './helpers/latePassMemoryDb.mjs';
import { standInClaimNotRequired } from './helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
test.after(standInClaimNotRequired());

const HOUR = 3_600_000;
const NOW = Date.parse('2026-12-09T16:00:00Z');
const TEACHER = 'teacher@school.org';

/** Firestore-like optimistic transactions: a read set validated at commit, retried on conflict. */
const contendedDb = (seed = {}) => {
  const store = new Map(Object.entries(seed).map(([path, data]) => [path, { data: plain(data), version: 1 }]));
  const stats = { commits: 0, conflicts: 0 };
  const versionOf = (path) => store.get(path)?.version ?? 0;
  const snap = (path) => {
    const entry = store.get(path);
    return { id: path.split('/').pop(), exists: Boolean(entry), data: () => (entry ? structuredClone(entry.data) : undefined) };
  };
  const matches = (path, base, filters) => path.startsWith(`${base}/`) && !path.slice(base.length + 1).includes('/')
    && filters.every(({ field, value }) => store.get(path).data[field] === value);
  const runQuery = ({ base, filters }) => {
    const paths = [...store.keys()].filter((path) => matches(path, base, filters)).sort();
    return { paths, result: { docs: paths.map(snap), size: paths.length, empty: paths.length === 0 } };
  };
  const docRef = (path) => ({ path, id: path.split('/').pop(), collection: (name) => collectionRef(`${path}/${name}`), get: async () => snap(path) });
  const collectionRef = (base, filters = []) => ({
    doc: (id) => docRef(`${base}/${id}`),
    where: (field, op, value) => collectionRef(base, [...filters, { field, op, value }]),
    _query: { base, filters },
  });
  const tick = () => new Promise((resolve) => setImmediate(resolve));
  return {
    store,
    stats,
    data: (path) => store.get(path)?.data,
    collection: (name) => collectionRef(name),
    runTransaction: async (fn) => {
      for (let attempt = 1; attempt <= 5; attempt += 1) {
        const reads = new Map();
        const queries = [];
        const pending = [];
        // eslint-disable-next-line no-await-in-loop
        const result = await fn({
          get: async (ref) => {
            await tick(); // a network round trip: the other transaction runs meanwhile
            if (ref._query) {
              const { paths, result: answer } = runQuery(ref._query);
              queries.push({ query: ref._query, signature: paths.map((path) => `${path}@${versionOf(path)}`).join(',') });
              return answer;
            }
            reads.set(ref.path, versionOf(ref.path));
            return snap(ref.path);
          },
          set: (ref, data) => pending.push(['set', ref.path, data]),
          update: (ref, ...args) => pending.push(['update', ref.path, args]),
        });
        // eslint-disable-next-line no-await-in-loop
        await tick();
        const stale = [...reads].some(([path, version]) => versionOf(path) !== version)
          || queries.some(({ query, signature }) => runQuery(query).paths.map((path) => `${path}@${versionOf(path)}`).join(',') !== signature);
        if (stale) { stats.conflicts += 1; continue; }
        pending.forEach(([op, path, payload]) => {
          if (op === 'set') store.set(path, { data: plain(payload), version: versionOf(path) + 1 });
          else {
            const current = structuredClone(store.get(path)?.data || {});
            for (let index = 0; index < payload.length; index += 2) {
              const segments = payload[index].segments;
              let target = current;
              segments.slice(0, -1).forEach((segment) => { target[segment] = target[segment] || {}; target = target[segment]; });
              target[segments.at(-1)] = plain(payload[index + 1]);
            }
            store.set(path, { data: current, version: versionOf(path) + 1 });
          }
        });
        stats.commits += 1;
        return result;
      }
      throw new Error('ABORTED: too much contention');
    },
  };
};

const LESSON = { title: 'Lesson', assignedClassIds: ['c1'], dueAt: '2026-12-07T23:59:00-06:00' };
const assess = ({ assignment }) => ({
  assignedToClass: (assignment.assignedClassIds || []).includes('c1'),
  isAssessment: false,
  indicesByRole: { warmup: [0], classwork: [1], practice: [2], dol: [3] },
  manuallyClosedRoles: [],
});
const pass = (id) => ({
  grantId: id, rewardCode: 'latePass', category: 'pass', studentId: 's1', classId: 'c1', status: 'available',
  source: { type: 'program', id: 'late-pass-2026-27-mp3' }, expiresAt: '2026-12-19T05:59:59.999Z', awardedAt: '2026-12-07T15:00:00.000Z', history: [],
});
const world = () => ({
  'grades/s1': { classId: 'c1', assignedTeacherEmail: TEACHER, gradesByAssignment: {} },
  'classes/c1': { teacherOfRecord: TEACHER, status: 'active' },
  'assignments/a1': LESSON,
  'assignments/a2': { ...LESSON, title: 'Lesson 2' },
  'rewardGrants/lp1': pass('lp1'),
  'rewardGrants/lp2': pass('lp2'),
  'rewardGrants/lp3': pass('lp3'),
  'rewardGrants/lp4': pass('lp4'),
});
const settle = (promise) => promise.then((value) => ({ ok: true, value }), (error) => ({ ok: false, error }));
const spent = (db) => [...db.store.keys()].filter((path) => path.startsWith('rewardGrants/') && db.data(path).status === 'redeemed');
const uses = (db) => [...db.store.keys()].filter((path) => path.startsWith(`${LATE_PASS_USES_COLLECTION}/`));

test('two uses on two assignments at once: one window opens, one pass is spent, the other is refused', async () => {
  const db = contendedDb(world());
  const results = await Promise.all(['a1', 'a2'].map((assignmentId) => settle(spendLatePass(db, { studentId: 's1', assignmentId, assess, nowMs: NOW }))));
  const used = results.filter((result) => result.ok && result.value.outcome === 'used');
  const refused = results.filter((result) => !result.ok);
  assert.equal(used.length, 1);
  assert.equal(refused.length, 1);
  assert.equal(refused[0].error.detail?.reason, 'window-open');
  assert.ok(db.stats.conflicts >= 1, 'the two transactions really did overlap');
  assert.equal(spent(db).length, 1);
  assert.equal(uses(db).length, 1);
});

test('two uses on the same assignment at once (a double click): one pass is spent, the other answers "already used"', async () => {
  const db = contendedDb(world());
  const results = await Promise.all([0, 1].map(() => settle(spendLatePass(db, { studentId: 's1', assignmentId: 'a1', assess, nowMs: NOW + HOUR }))));
  assert.deepEqual(results.map((result) => result.value?.outcome).sort(), ['alreadyUsed', 'used']);
  assert.ok(db.stats.conflicts >= 1);
  assert.equal(spent(db).length, 1);
  assert.equal(uses(db).length, 1);
});
