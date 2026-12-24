/*
 * THE COUNT OF ANSWERS THAT ARRIVED AFTER THE CLOSE: WHAT IT COUNTS, AND THAT
 * IT ONLY READS (scripts/lib/lateArrivalsCount.mjs).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { NO_DISTRICT, countLateArrivals, countLines } from '../../scripts/lib/lateArrivalsCount.mjs';
import { studentAssignmentOverrideId } from '../../functions/shared/studentAssignmentOverrides.mjs';

const HOUR = 3_600_000;
const CLOSE = Date.parse('2026-11-12T20:00:00Z');
const at = (ms) => ({ toMillis: () => ms });

/** Only what the count may use. Anything else, every write included, is a TypeError. */
const reader = (documents) => {
  const reads = [];
  const snapshot = (path) => ({ id: path.split('/').at(-1), exists: path in documents, data: () => documents[path] });
  const doc = (path) => ({ path, collection: (name) => collection(`${path}/${name}`) });
  const collection = (name) => ({
    doc: (id) => doc(`${name}/${id}`),
    orderBy: () => {
      const query = (limit, after) => ({
        select: () => query(limit, after),
        limit: (n) => query(n, after),
        startAfter: (last) => query(limit, last.id),
        get: async () => ({
          docs: Object.keys(documents).filter((path) => path.startsWith(`${name}/`)).sort()
            .map(snapshot).filter((entry) => !after || entry.id > after).slice(0, limit),
        }),
      });
      return query(Infinity, null);
    },
  });
  return {
    reads,
    db: {
      collection,
      getAll: async (...refs) => refs.filter((ref) => typeof ref.path === 'string').map((ref) => { reads.push(ref.path); return snapshot(ref.path); }),
    },
  };
};

const ROLES = ['classwork', 'dol', 'warmup'];
const assignment = {
  title: 'Slope', schemaVersion: 5, assignedClassIds: ['c1'],
  dueAt: new Date(CLOSE).toISOString(), lateDueAt: new Date(CLOSE).toISOString(),
  sections: ROLES.map((role) => ({ id: role, role, title: role, questions: [{ questionId: role, id: role, type: 'literal', activityRole: role, prompt: 'p' }] })),
};
let n = 0;
const receipt = (studentId, lateMs, over = {}) => {
  n += 1;
  return [`studentSubmissionReceipts/r${String(n).padStart(3, '0')}`, {
    studentId, assignmentId: 'a1', questionIndex: 0, disposition: 'accepted', actionId: `x${n}`, issuedAt: at(CLOSE + lateMs), ...over,
  }];
};
const world = () => Object.fromEntries([
  ['assignments/a1', assignment],
  ['grades/s1', { profile: null }], ['grades/s2', { profile: null }], ['grades/s3', { profile: null }], ['grades/s4', { profile: null }],
  // s2 opened the solutions two hours after the close; s4 did too, and a teacher has since allowed a Late Pass.
  ['grades/s2/reviewMyWorkOpens/a1', { firstOpenedAtMs: CLOSE + 2 * HOUR }],
  ['grades/s4/latePassSolutionUnlocks/a1', { unlocks: [{ solutionsFirstOpenedAtMs: CLOSE + 2 * HOUR }] }],
  // s3 has until two days later.
  [`studentAssignmentOverrides/${studentAssignmentOverrideId('s3', 'a1')}`, { studentId: 's3', assignmentId: 'a1', lateDueAt: new Date(CLOSE + 48 * HOUR).toISOString() }],
  receipt('s1', -HOUR),
  receipt('s1', 30_000), // the minute it takes to arrive
  receipt('s1', HOUR / 2),
  receipt('s1', 5 * HOUR, { questionIndex: 1 }),
  receipt('s1', 100 * HOUR),
  receipt('s1', 1000 * HOUR),
  receipt('s2', HOUR), // before they opened the solutions
  receipt('s2', 3 * HOUR), // after
  receipt('s4', 3 * HOUR), // after
  receipt('s3', 24 * HOUR), // inside their own time
  receipt('s1', 5 * HOUR, { questionIndex: 2 }), // a Warm-Up
  receipt('s1', 5 * HOUR, { actionId: 'draft-recovery:d:k' }), // a teacher recovered it
  receipt('s1', 5 * HOUR, { disposition: 'permanently-invalid' }),
  receipt('s1', 5 * HOUR, { assignmentId: 'gone' }),
  receipt('', 5 * HOUR),
  receipt('s1', 5 * HOUR, { assignmentId: 'a/b' }),
]);

test('it counts late arrivals by how late, and those after the solutions', async () => {
  for (const pageSize of [300, 2]) {
    const { db } = reader(world());
    const counted = await countLateArrivals({ db, pageSize });
    assert.deepEqual(counted.totals, { accepted: 10, afterClose: 7, withinTheHour: 2, withinADay: 3, withinAWeek: 1, later: 1, afterSolutions: 2 }, `pages of ${pageSize}`);
    assert.equal(counted.notJudged, 1);
    assert.deepEqual(counted.leftOut, { warmUps: 1, draftRecoveries: 1, noStudentOrAssignment: 2 });
    assert.deepEqual(Object.keys(counted.districts), [NO_DISTRICT]);
    assert.equal(counted.districts[NO_DISTRICT].dol.afterClose, 1);
    assert.equal(counted.districts[NO_DISTRICT].warmup, undefined);
  }
});

test('what it prints holds no student, assignment or title', async () => {
  const { db } = reader(world());
  const printed = countLines(await countLateArrivals({ db })).join('\n');
  assert.match(printed, /All districts: answers counted 10 · arrived after the close 7/);
  assert.match(printed, /Left out: Warm-Ups 1 · recovered from a saved draft 1 · no student or assignment named 2/);
  assert.doesNotMatch(printed, /\bs\d\b|\ba1\b|Slope/);
});

test('the close as it stands decides which opening matters', async () => {
  const moved = CLOSE + 48 * HOUR;
  const own = { [`studentAssignmentOverrides/${studentAssignmentOverrideId('s2', 'a1')}`]: { studentId: 's2', assignmentId: 'a1', lateDueAt: new Date(moved).toISOString() } };
  const after = async (documents) => (await countLateArrivals({ db: reader({
    'assignments/a1': assignment, 'grades/s2': { profile: null }, ...own, ...Object.fromEntries([receipt('s2', 60 * HOUR)]), ...documents,
  }).db })).totals.afterSolutions;
  const first = CLOSE + HOUR;
  assert.equal(await after({ 'grades/s2/reviewMyWorkOpens/a1': { firstOpenedAtMs: first } }), 0, 'more time was given after it');
  assert.equal(await after({ 'grades/s2/reviewMyWorkOpens/a1': { firstOpenedAtMs: first, lastOpenedAtMs: moved + HOUR } }), 1);
  assert.equal(await after({ 'grades/s2/latePassSolutionUnlocks/a1': { unlocks: [{ solutionsFirstOpenedAtMs: first, solutionsLastOpenedAtMs: moved + HOUR }] } }), 1);
  assert.equal(await after({ 'grades/s2/reviewMyWorkOpens/a1': { firstOpenedAtMs: moved + HOUR, lastOpenedAtMs: moved + 90 * HOUR } }), 1, 'opened before the answer came, and again since');
});

test('a close that cannot be read is said, not taken as on time', async () => {
  const lateDueAt = { toMillis: () => { throw new Error('unreadable'); } };
  const { totals, notJudged } = await countLateArrivals({ db: reader({
    'assignments/a1': assignment, 'grades/s1': { profile: null }, ...Object.fromEntries([receipt('s1', HOUR)]),
    [`studentAssignmentOverrides/${studentAssignmentOverrideId('s1', 'a1')}`]: { studentId: 's1', assignmentId: 'a1', lateDueAt },
  }).db });
  assert.deepEqual([totals.accepted, notJudged], [0, 1]);
});

test('an empty project counts nothing', async () => {
  const counted = await countLateArrivals({ db: reader({}).db });
  assert.equal(counted.totals.accepted, 0);
});
