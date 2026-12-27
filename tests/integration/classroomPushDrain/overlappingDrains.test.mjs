// TWO RUNS OF THE CLASSROOM PUSH DRAIN AT ONCE, AGAINST REAL FIRESTORE.
//
// HOW TO RUN: npm run test:classroom-push-drain:emulator
//
// drainClassroomPushQueue runs every minute with a 120-second timeout, so a
// slow run is still releasing when the next one starts. As shipped, a run read
// the queue before it took the lease, the lease lasted 55 seconds, and the
// release deleted each entry without checking it was still the one it read.
// Two overlapping runs then released the same push twice (two grade pushes to
// Google), and a run that outlived its lease deleted the quota retry Google's
// refusal had queued in the meantime, so that grade never reached Classroom.
//
// Each case runs the REAL drain twice against the emulator, holding one run's
// writes until the other has done its part, so the interleaving is exact and
// no clock is faked: the drain takes its time as `nowMs`.
//
//   * a run that starts while another is still releasing does nothing, and
//     reads nothing of the queue (the lease comes first and outlasts a run);
//   * once a run ends, the next minute's run goes ahead and a run in the same
//     minute still does nothing (one minute's worth a minute, as before);
//   * a run that outlived its lease releases nothing another run released
//     since it read the queue, and deletes no entry queued since: each delete
//     carries the entry's update time, and a refused one is skipped;
//   * a run that outlived its lease leaves the newer run's lease alone;
//   * the lease outlasts the scheduled job's timeout.

import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { standInClaimNotRequired } from '../../platform/helpers/claimNotRequired.mjs';

// R5 (claimRequired on as shipped): the callers here carry no district label, and nothing here holds a record
// that names their district, so before R5 the server read them as the current district's. These cases measure
// their own subject, not the claim: claimRequired is stood in as off, by name, and every assertion is as it was
// (tests/platform/helpers/claimNotRequired.mjs says where R5 as shipped is measured).
// Not undone: this file runs as its own process, and a hook that undoes it can run before tests registered
// after a top-level await.
standInClaimNotRequired();

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const PROJECT = process.env.GCLOUD_PROJECT || 'demo-classroom-push-drain';
assert.ok(process.env.FIRESTORE_EMULATOR_HOST, 'This test runs only inside the Firestore emulator (npm run test:classroom-push-drain:emulator).');
assert.ok(/^demo-[a-z0-9-]+$/.test(PROJECT), `"${PROJECT}" is not a demo- project.`);

const functionsRequire = createRequire(path.join(repoRoot, 'functions/index.js'));
const { initializeApp } = functionsRequire('firebase-admin/app');
const { getFirestore } = functionsRequire('firebase-admin/firestore');
const queue = functionsRequire('./lib/classroomPushQueue.js');
const db = getFirestore(initializeApp({ projectId: PROJECT }, 'classroom-push-drain-test'));

const ASSIGNMENT = 'drain-assignment';
const STUDENT = 'drain-student';
const REASON = 'reconcile';
const T = Date.UTC(2026, 11, 14, 15, 0, 0);
const MINUTE = 60_000;
const entryRef = () => db.collection(queue.CLASSROOM_PUSH_QUEUE).doc(queue.queueEntryId(ASSIGNMENT, STUDENT, REASON));

const deferred = () => {
  let resolve;
  const promise = new Promise((done) => { resolve = done; });
  return { promise, resolve };
};

/*
 * The real Firestore, seen by one run: every collection it opens and every
 * transaction it runs are logged in order, and each batch it commits waits for
 * `open` and is logged (with its release signals) only once it went through.
 */
function oneRun() {
  const run = { log: [], releases: [], atCommit: deferred(), gate: deferred(), done: null };
  run.open = () => run.gate.resolve();
  run.db = new Proxy(db, {
    get(target, prop) {
      if (prop === 'collection') return (name) => { run.log.push(`collection ${name}`); return target.collection(name); };
      if (prop === 'runTransaction') return (update, options) => { run.log.push('transaction'); return target.runTransaction(update, options); };
      if (prop === 'batch') {
        return () => {
          const batch = target.batch();
          const signals = [];
          return new Proxy(batch, {
            get(inner, key) {
              if (key === 'update') return (ref, ...rest) => { if (ref.path.startsWith('grades/')) signals.push(ref.path); inner.update(ref, ...rest); return inner; };
              if (key === 'commit') {
                return async () => {
                  run.atCommit.resolve();
                  await run.gate.promise;
                  const result = await inner.commit();
                  run.releases.push(...signals);
                  return result;
                };
              }
              const value = inner[key];
              return typeof value === 'function' ? value.bind(inner) : value;
            },
          });
        };
      }
      const value = target[prop];
      return typeof value === 'function' ? value.bind(target) : value;
    },
  });
  return run;
}

const drain = (run, nowMs) => {
  run.done = queue.drainClassroomPushQueue(run.db, { nowMs });
  // A run that never reaches a commit (skipped, or nothing to release) is done instead.
  run.done.then(() => run.atCommit.resolve(), () => run.atCommit.resolve());
  return run.done;
};

const wipe = async (name) => {
  const snapshot = await db.collection(name).get();
  await Promise.all(snapshot.docs.map((doc) => doc.ref.delete()));
};

beforeEach(async () => {
  await wipe(queue.CLASSROOM_PUSH_QUEUE);
  await wipe('classroomPushQueueState');
  await wipe('grades');
  await db.collection('grades').doc(STUDENT).set({ studentId: STUDENT });
  await queue.enqueueClassroomPushes(db, { assignmentId: ASSIGNMENT, studentIds: [STUDENT], reason: REASON, nowMs: T - MINUTE });
});

test('a run that starts while another is still releasing does nothing, and the next minute goes ahead', async () => {
  const first = oneRun();
  drain(first, T);
  await first.atCommit.promise;

  // A minute later, the first run still holding its writes: the scheduler starts the next.
  const second = oneRun();
  second.open();
  let overlapping;
  try {
    overlapping = await drain(second, T + MINUTE);
  } finally {
    first.open();
  }
  assert.equal(overlapping.skipped, 'another run holds the lease', 'the first run is still releasing');
  assert.deepEqual(second.log, ['collection classroomPushQueueState', 'transaction'], 'a run that does not hold the lease reads nothing of the queue');

  const finished = await first.done;
  assert.equal(finished.released, 1);
  assert.deepEqual([...first.releases, ...second.releases], [`grades/${STUDENT}`], 'the push is released once');
  assert.equal((await entryRef().get()).exists, false);

  // The first run is over: a run later in its minute still waits, the next minute's goes ahead.
  await queue.enqueueClassroomPushes(db, { assignmentId: ASSIGNMENT, studentIds: [STUDENT], reason: REASON, nowMs: T });
  const sameMinute = await queue.drainClassroomPushQueue(db, { nowMs: T + 30_000 });
  assert.equal(sameMinute.skipped, 'another run holds the lease', 'one minute\'s worth a minute');
  const nextMinute = await queue.drainClassroomPushQueue(db, { nowMs: T + 2 * MINUTE });
  assert.equal(nextMinute.skipped, undefined, 'a finished run does not hold the next minute');
  assert.equal(nextMinute.released, 1);
});

test('a run that outlived its lease neither releases a push again nor deletes the quota retry queued since', async () => {
  const stale = oneRun();
  drain(stale, T);
  await stale.atCommit.promise;

  // Past the stale run's lease, the next run releases the push itself.
  const fresh = oneRun();
  fresh.open();
  let freshResult;
  try {
    freshResult = await drain(fresh, T + 3 * MINUTE);
  } catch (error) {
    stale.open();
    throw error;
  }
  assert.equal(freshResult.released, 1);

  // Google refuses that push for the per-minute limit: the trigger queues it again.
  const requeued = await queue.requeueClassroomPushAfterQuota(db, { assignmentId: ASSIGNMENT, studentId: STUDENT, reason: REASON, quotaRetry: 0, nowMs: T + 3 * MINUTE + 5_000 });
  assert.equal(requeued.requeued, true);
  const retry = await entryRef().get();
  assert.equal(retry.data().quotaRetry, 1);

  // The stale run now commits what it planned from its old read.
  stale.open();
  const staleResult = await stale.done;
  assert.equal(staleResult.released, 0, 'the entry it read is gone: nothing of it is released');
  assert.deepEqual([...fresh.releases, ...stale.releases], [`grades/${STUDENT}`], 'the push is released once');
  const after = await entryRef().get();
  assert.equal(after.exists, true, 'the quota retry queued since the stale run read the queue is still waiting');
  assert.equal(after.data().quotaRetry, 1);

  // The stale run left the fresh run's lease alone: later in the fresh run's minute still waits.
  const sameMinute = await queue.drainClassroomPushQueue(db, { nowMs: T + 3 * MINUTE + 30_000 });
  assert.equal(sameMinute.skipped, 'another run holds the lease');
});

test('the lease outlasts the scheduled job\'s timeout', () => {
  const { drainClassroomPushQueue } = functionsRequire('./classroomSectionEntry.js').cloudFunctions;
  const timeoutMs = drainClassroomPushQueue.__endpoint.timeoutSeconds * 1000;
  assert.equal(drainClassroomPushQueue.__endpoint.scheduleTrigger.schedule, 'every 1 minutes');
  assert.ok(queue.DRAIN_LEASE_MS > timeoutMs, `a ${queue.DRAIN_LEASE_MS} ms lease outlasts a ${timeoutMs} ms run`);
});
