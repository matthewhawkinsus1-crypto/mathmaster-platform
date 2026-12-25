/*
 * THE DURABLE STUDENT ACTION OUTBOX.
 *
 * A student's Submit crosses this boundary before React advances, so the
 * interaction stays fast and the work survives a closed Chromebook. Everything
 * after that is delivery, and delivery is where the September 14 incident
 * happened. Two properties are now structural rather than incidental:
 *
 *   1. A NON-GRADE ACTION CAN NEVER BLOCK A GRADE-BEARING ACTION.
 *      The queue used to be one serial list drained by a `for` loop that
 *      `break`s on the first failure. A response checkpoint or a progress save
 *      that could not be written therefore held every later Submit behind it —
 *      indefinitely, because the retry restarted at the same stuck head. Work
 *      is now split into an ordered stream per question, grade-bearing streams
 *      are drained first, and a stalled stream only stalls itself.
 *
 *   2. CAPTURED ACADEMIC WORK IS NEVER SILENTLY DISCARDED.
 *      A submission leaves this queue only when the outcome PROVES it may:
 *      the canonical write succeeded, the same submission is already canonical,
 *      a newer canonical attempt superseded it, or it was never eligible for
 *      credit. Everything else is kept. A retired submission is moved to the
 *      `retired` store with its reason, not deleted — it is the evidence a
 *      teacher recovery report is built from.
 *
 * Per-question ordering is preserved; global ordering across unrelated
 * questions is not, and never needed to be.
 */
import { recordPerformanceSample, startPerformanceSpan } from './performanceTelemetry.js';
import { generateRuntimeUUID } from '../../utils/idUtils.js';
import { setOutboxReader } from './outboxReader.js';
import {
  RETIRING_DISPOSITIONS,
  SUBMISSION_DISPOSITION,
  isTerminalDisposition,
  normalizeReconcileOutcome,
} from '../../../functions/shared/studentSubmissionDisposition.mjs';

const DATABASE_NAME = 'mathmaster-student-actions';
const STORE_NAME = 'outbox';
const RETIRED_STORE_NAME = 'retired';
/*
 * WHO THIS DEVICE IS, STORED WHERE ITS QUEUE IS.
 *
 * Device identity lives in the SAME database as the outbox, and that placement
 * is the whole point: a device report is a claim about what this queue holds,
 * so the identity making the claim has to survive exactly as long as the queue
 * does. Identity in `localStorage` and queue in IndexedDB can diverge — a
 * browser that clears one and not the other leaves rows nobody can clear.
 *
 * The same store keeps the device's other bookkeeping ABOUT its queue, each
 * record under its own key: a tally of the `retired` store per student
 * (`retiredTally:<studentId>`) and the last device report the server
 * acknowledged (`lastAcknowledgedReport`). A new key needs no schema change —
 * the store exists on every version 3 database — so neither needed a version
 * bump, and a version bump is not free: a tab left open from the previous
 * release cannot open a newer database at all, so its next Submit would have
 * nowhere durable to go.
 */
const DEVICE_IDENTITY_STORE_NAME = 'deviceIdentity';
const DEVICE_IDENTITY_KEY = 'self';
const DEVICE_REPORT_ACKNOWLEDGEMENT_KEY = 'lastAcknowledgedReport';
/*
 * EVERY VERSION BUMP IS ADDITIVE ON PURPOSE.
 *
 * Chromebooks in the field are holding version 1 rows written by PR #226 and
 * PR #243, and those rows ARE the September 14 recovery. Each upgrade adds a
 * store and leaves every existing row untouched; nothing reads a field an
 * older row lacks without a default. Opening the database must never be able
 * to cost a student their queued work.
 *
 * Version 3 adds `deviceIdentity`.
 */
const DATABASE_VERSION = 3;

export const DURABLE_ACTION_SCHEMA_VERSION = 2;

const SUPPORTED_KINDS = ['ordinarySubmission', 'stepSubmission', 'questionProgress', 'questionReplacement', 'responseCheckpoint'];

/** The kinds that carry academic credit. These are drained first, always. */
export const GRADE_BEARING_KINDS = Object.freeze(['ordinarySubmission', 'stepSubmission', 'questionReplacement']);

export const LANE = Object.freeze({ GRADE: 'grade', BACKGROUND: 'background' });

export const actionLane = (action) => (
  GRADE_BEARING_KINDS.includes(String(action?.kind || '')) ? LANE.GRADE : LANE.BACKGROUND
);

export const isGradeBearingAction = (action) => actionLane(action) === LANE.GRADE;

/*
 * THE UNIT OF ORDERING.
 *
 * Two attempts at the SAME question must reach Firestore in the order the
 * student made them, because the second one's `previousTotalAttempts` names
 * the first one's result. Nothing else needs an order: question 4 has no
 * opinion about question 7, and a checkpoint has no opinion about anything.
 *
 * Background work is keyed by kind as well, so a stuck checkpoint for a
 * question cannot hold up that question's progress save either. The key is
 * JSON so that an assignment id containing the separator cannot collide two
 * unrelated streams into one.
 */
export const actionStreamKey = (action) => JSON.stringify([
  isGradeBearingAction(action) ? LANE.GRADE : String(action?.kind ?? ''),
  String(action?.assignmentId ?? ''),
  Number(action?.questionIndex ?? -1),
]);

/*
 * A RECONCILE THAT NEVER RETURNS MUST NOT OWN THE QUEUE.
 *
 * Firestore client transactions do NOT behave like ordinary writes when the
 * network is gone: `runTransaction` waits for connectivity rather than failing,
 * so one offline Submit could hold the single global drain chain forever and
 * every later submission with it. Bounding the wait turns that into a retry.
 * The transaction may still commit afterwards, which is harmless — every
 * reconciliation path is idempotent on the action id.
 */
export const RECONCILE_TIMEOUT_MS = 15_000;

/*
 * HOW MANY INDEPENDENT QUESTIONS RECONCILE AT ONCE.
 *
 * Grouping work into a stream per question stops a stalled question from
 * blocking another one PERMANENTLY, but draining those streams one after
 * another still makes question 2 wait out question 1's whole reconcile
 * timeout. Fifteen seconds is not "immediately", and the invariant this
 * architecture exists for is that one question cannot hold another's grade
 * delivery at all.
 *
 * So independent streams run through a bounded worker pool. Bounded, because
 * `Promise.all` over a recovered Chromebook's queue would fire a hundred
 * Firestore transactions at once from a device on school Wi-Fi — which is the
 * failure mode this whole change exists to avoid, pointed the other way.
 *
 * Ordering is untouched: a stream is still one question's attempts in capture
 * order, and a worker runs a whole stream before taking the next one.
 */
export const GRADE_STREAM_CONCURRENCY = 4;
export const BACKGROUND_STREAM_CONCURRENCY = 2;

/**
 * Run `worker` over `items` with at most `limit` in flight.
 *
 * Each worker takes the next index and runs it to completion, so nothing is
 * processed twice and a slow item delays only its own worker.
 */
const runWithBoundedConcurrency = async (items, limit, worker) => {
  if (!items.length) return;
  let cursor = 0;
  const take = async () => {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      // eslint-disable-next-line no-await-in-loop
      await worker(items[index]);
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(limit, items.length)) }, take));
};

let drainChain = Promise.resolve();
let lastCreatedOrder = 0;

const nextCreatedOrder = () => {
  lastCreatedOrder = Math.max(lastCreatedOrder + 1, Date.now() * 1000);
  return lastCreatedOrder;
};

const clone = (value) => (typeof structuredClone === 'function'
  ? structuredClone(value)
  : JSON.parse(JSON.stringify(value)));

const openDatabase = () => new Promise((resolve, reject) => {
  if (typeof indexedDB === 'undefined') {
    reject(new Error('Durable browser storage is unavailable.'));
    return;
  }
  const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
  request.onerror = () => reject(request.error || new Error('Could not open the student action outbox.'));
  request.onupgradeneeded = () => {
    const database = request.result;
    // Additive only. An existing `outbox` keeps every row it already holds.
    if (!database.objectStoreNames.contains(STORE_NAME)) {
      const store = database.createObjectStore(STORE_NAME, { keyPath: 'actionId' });
      store.createIndex('studentId', 'studentId', { unique: false });
    }
    if (!database.objectStoreNames.contains(RETIRED_STORE_NAME)) {
      const retired = database.createObjectStore(RETIRED_STORE_NAME, { keyPath: 'actionId' });
      retired.createIndex('studentId', 'studentId', { unique: false });
    }
    if (!database.objectStoreNames.contains(DEVICE_IDENTITY_STORE_NAME)) {
      // One record, `self`. Not keyed by student: the identity belongs to the
      // BROWSER INSTALLATION, so two students sharing a Chromebook are two
      // report rows for one device rather than two devices.
      database.createObjectStore(DEVICE_IDENTITY_STORE_NAME, { keyPath: 'key' });
    }
  };
  request.onsuccess = () => resolve(request.result);
});

const transactionRequest = async (mode, operation, storeName = STORE_NAME) => {
  const database = await openDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(storeName, mode);
      const request = operation(transaction.objectStore(storeName));
      let result;
      request.onerror = () => reject(request.error || new Error('Student action outbox request failed.'));
      request.onsuccess = () => { result = request.result; };
      transaction.oncomplete = () => resolve(result);
      transaction.onabort = () => reject(transaction.error || new Error('Student action outbox transaction aborted.'));
      transaction.onerror = () => reject(transaction.error || new Error('Student action outbox transaction failed.'));
    });
  } finally {
    database.close();
  }
};

/*
 * `removeIfCurrent` IS THE ONLY SAFE WAY TO DELETE A COALESCED ACTION.
 *
 * A response checkpoint's queue id is DETERMINISTIC so revisions coalesce into
 * one row. A plain delete after reconciling therefore races: revision 2 can be
 * written while revision 1 is still in flight, and deleting "the row" then
 * throws revision 2 away — leaving the server holding the STALE response,
 * which is the exact bug checkpoints exist to prevent.
 *
 * The read and the delete happen inside ONE readwrite transaction, so nothing
 * can be written between them.
 *
 * This owns its whole transaction rather than going through
 * `transactionRequest`, which assigns its own `onsuccess` to whatever request
 * it is handed — that would silently replace the handler below and the delete
 * would never be issued. It is the kind of mistake unit tests against the
 * in-memory adapter cannot see, so tests/browser/durableOutboxRecovery.mjs
 * exercises this against real IndexedDB.
 */
const removeIfCurrentTransaction = async (actionId, expectedCreatedOrder) => {
  const database = await openDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      // Assume removal unless the read proves this row has moved on.
      let removed = true;
      const read = store.get(actionId);
      read.onerror = () => reject(read.error || new Error('Student action outbox request failed.'));
      read.onsuccess = () => {
        const current = read.result;
        // Already gone: nothing to do, and nothing was lost.
        if (!current) return;
        if (Number(current.createdOrder ?? current.createdAt ?? 0) > Number(expectedCreatedOrder ?? 0)) {
          removed = false;
          return;
        }
        store.delete(actionId);
      };
      transaction.oncomplete = () => resolve(removed);
      transaction.onabort = () => reject(transaction.error || new Error('Student action outbox transaction aborted.'));
      transaction.onerror = () => reject(transaction.error || new Error('Student action outbox transaction failed.'));
    });
  } finally {
    database.close();
  }
};

/*
 * A TRANSACTION THIS MODULE DRIVES ITSELF.
 *
 * `body` issues every request and owns every handler, and the promise settles
 * when the TRANSACTION completes — never on a request's own success. That is
 * the shape `removeIfCurrent` needs and the shared request helper above cannot
 * give, kept in one place for the transactions added after it.
 */
const runOwnTransaction = async (storeNames, mode, body) => {
  const database = await openDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(storeNames, mode);
      let result;
      body(
        transaction,
        (value) => { result = value; },
        (error) => reject(error || new Error('Student action outbox request failed.')),
      );
      transaction.oncomplete = () => resolve(result);
      transaction.onabort = () => reject(transaction.error || new Error('Student action outbox transaction aborted.'));
      transaction.onerror = () => reject(transaction.error || new Error('Student action outbox transaction failed.'));
    });
  } finally {
    database.close();
  }
};

/*
 * THE RETIRED STORE IS COUNTED AS IT GROWS, NOT EVERY TIME IT IS DESCRIBED.
 *
 * `retired` is never pruned — every row in it is recovery evidence — and the
 * device summary used to describe it with a `getAll()` of the whole store.
 * Summaries run on every device report and reports run after every drain, so
 * over a semester each Submit deserialized every submission the Chromebook had
 * ever retired, for every student who had ever used it.
 *
 * Each student now has a tally record in the `deviceIdentity` store, changed
 * inside the SAME readwrite transaction that moves a row into `retired`. The
 * move and the count commit together or not at all, and a second tab cannot
 * count a row twice: IndexedDB runs readwrite transactions over overlapping
 * stores one at a time, and a tab retiring a row another tab already moved
 * finds no queue row and changes nothing.
 *
 * A device that already holds retired rows has no tally. One is built lazily
 * by the first summary that needs it, in ONE readwrite transaction over both
 * stores that writes only if the tally is still absent — so two tabs racing to
 * build it produce one tally, and a retirement lands either before the count
 * (and is counted) or after it (and is added). Until a tally exists a
 * retirement leaves it absent rather than starting one, because a tally that
 * began counting late would start out short of the rows already there.
 *
 * The numbers are the ones the summary always reported: rows whose
 * `studentId` is this student, grouped by `retirement.disposition`, or
 * `'unknown'` when a row has none.
 */
export const RETIRED_TALLY_VERSION = 1;
const RETIRED_TALLY_KEY_PREFIX = 'retiredTally:';
const RETIRED_STUDENT_INDEX = 'studentId';

export const retiredTallyKey = (studentId) => `${RETIRED_TALLY_KEY_PREFIX}${studentId}`;

// Only a real student id has a tally. The summary's filter is strict equality,
// so a row stored under any other kind of id can never match one, and anything
// that is not a student id is still counted from the rows, as before.
const isTalliedStudentId = (studentId) => typeof studentId === 'string' && studentId.length > 0;

// Exactly the key the summary has always filed a retired row under.
const retiredDispositionOf = (row) => String(row?.retirement?.disposition || 'unknown');

/** Count retired rows that are already selected: the summary's own arithmetic. */
export const countRetiredRows = (rows = []) => {
  const byDisposition = new Map();
  let total = 0;
  (Array.isArray(rows) ? rows : []).forEach((row) => {
    if (!row) return;
    total += 1;
    const disposition = retiredDispositionOf(row);
    byDisposition.set(disposition, (byDisposition.get(disposition) || 0) + 1);
  });
  return { total, byDisposition: Object.fromEntries(byDisposition) };
};

/** One student's tally from scratch — the full read the tally exists to replace. */
export const tallyRetiredRows = (rows, studentId) => countRetiredRows(
  (Array.isArray(rows) ? rows : []).filter((row) => row && row.studentId === studentId),
);

/**
 * A stored tally this release can trust, or null.
 *
 * Null for a missing record, another release's format, or a record that does
 * not add up — and null always means "count the rows again", never "zero".
 */
const readRetiredTallyRecord = (record, studentId) => {
  if (!record || typeof record !== 'object') return null;
  if (record.version !== RETIRED_TALLY_VERSION || record.studentId !== studentId) return null;
  const { total, byDisposition } = record;
  if (!Number.isSafeInteger(total) || total < 0) return null;
  if (!byDisposition || typeof byDisposition !== 'object' || Array.isArray(byDisposition)) return null;
  const entries = Object.entries(byDisposition);
  if (entries.some(([, count]) => !Number.isSafeInteger(count) || count < 1)) return null;
  if (entries.reduce((sum, [, count]) => sum + count, 0) !== total) return null;
  return { total, byDisposition: Object.fromEntries(entries) };
};

const retiredTallyRecord = (studentId, tally) => ({
  key: retiredTallyKey(studentId),
  version: RETIRED_TALLY_VERSION,
  studentId,
  total: tally.total,
  byDisposition: { ...tally.byDisposition },
});

/**
 * The tally after one row replaces another in `retired`; either may be null.
 *
 * A `put` REPLACES a row already retired under the same action id, so a
 * re-retired id moves its count from one disposition to another instead of
 * adding one. Null means the tally cannot have described the store — it would
 * remove a row it never counted — so the caller discards it and the next
 * summary counts the rows again rather than carrying a wrong number forward.
 */
export const applyRetiredTallyChange = (tally, { studentId, removed = null, added = null } = {}) => {
  const byDisposition = new Map(Object.entries(tally?.byDisposition || {}));
  let total = Number(tally?.total) || 0;
  if (removed && removed.studentId === studentId) {
    const disposition = retiredDispositionOf(removed);
    const remaining = (byDisposition.get(disposition) || 0) - 1;
    if (remaining < 0 || total < 1) return null;
    total -= 1;
    if (remaining === 0) byDisposition.delete(disposition);
    else byDisposition.set(disposition, remaining);
  }
  if (added && added.studentId === studentId) {
    const disposition = retiredDispositionOf(added);
    byDisposition.set(disposition, (byDisposition.get(disposition) || 0) + 1);
    total += 1;
  }
  return { total, byDisposition: Object.fromEntries(byDisposition) };
};

const retiredStudentIndex = (retiredStore) => (
  retiredStore.indexNames.contains(RETIRED_STUDENT_INDEX) ? retiredStore.index(RETIRED_STUDENT_INDEX) : null
);

/*
 * THE COUNT IS NEVER ALLOWED TO COST THE MOVE.
 *
 * This runs inside the retirement transaction, and in IndexedDB a failed
 * request or a handler that throws aborts the WHOLE transaction — which would
 * leave a proven-retirable submission in the queue, re-delivered on every
 * drain, over a bookkeeping error. So every failure here is contained: the
 * error is kept from aborting the transaction (and from reaching the handler
 * that would report the retirement as failed), and the tally is deleted
 * instead, which only means the next summary counts the rows again.
 */
const keepRetiredTallyCurrent = (tallies, { replaced, added }) => {
  const owners = [...new Set([replaced?.studentId, added?.studentId])].filter(isTalliedStudentId);
  owners.forEach((studentId) => {
    const key = retiredTallyKey(studentId);
    const contain = (event) => {
      event?.preventDefault?.();
      event?.stopPropagation?.();
    };
    const discard = (event) => {
      contain(event);
      try {
        tallies.delete(key).onerror = contain;
      } catch {
        // Nothing more can be done inside this transaction. The move still commits.
      }
    };
    try {
      const read = tallies.get(key);
      read.onerror = discard;
      read.onsuccess = () => {
        try {
          const stored = readRetiredTallyRecord(read.result, studentId);
          // No tally yet: the first summary that needs one counts this row with the rest.
          if (!stored) return;
          const next = applyRetiredTallyChange(stored, { studentId, removed: replaced, added });
          if (!next) {
            discard();
            return;
          }
          tallies.put(retiredTallyRecord(studentId, next)).onerror = discard;
        } catch {
          discard();
        }
      };
    } catch {
      discard();
    }
  });
};

/*
 * RETIREMENT IS A MOVE, NOT A DELETE.
 *
 * The retired row is what proves to a teacher that a student's submission
 * existed and why it never became a grade. Writing it and removing the queue
 * row happen in ONE transaction across both stores, so a crash between them
 * cannot lose the envelope. If the queue row has moved on, nothing is retired:
 * the newer revision is still owed a delivery.
 *
 * The same transaction keeps the student's retired tally current (see above),
 * which is why it also opens the store that holds the tally.
 */
const retireIfCurrentTransaction = async (actionId, expectedCreatedOrder, retirement) => {
  const database = await openDatabase();
  try {
    return await new Promise((resolve, reject) => {
      // Every version 3 database has the tally's store. The check only keeps a
      // database that somehow lacks it retiring exactly as it always did.
      const keepsTally = database.objectStoreNames.contains(DEVICE_IDENTITY_STORE_NAME);
      const transaction = database.transaction(
        keepsTally ? [STORE_NAME, RETIRED_STORE_NAME, DEVICE_IDENTITY_STORE_NAME] : [STORE_NAME, RETIRED_STORE_NAME],
        'readwrite',
      );
      const store = transaction.objectStore(STORE_NAME);
      const retiredStore = transaction.objectStore(RETIRED_STORE_NAME);
      let retired = true;
      const read = store.get(actionId);
      read.onerror = () => reject(read.error || new Error('Student action outbox request failed.'));
      read.onsuccess = () => {
        const current = read.result;
        if (!current) return;
        if (Number(current.createdOrder ?? current.createdAt ?? 0) > Number(expectedCreatedOrder ?? 0)) {
          retired = false;
          return;
        }
        const entry = clone({ ...current, retirement });
        // The `put` below replaces anything already retired under this id, so
        // the tally has to see that row before it is overwritten.
        const replaced = retiredStore.get(actionId);
        replaced.onerror = () => reject(replaced.error || new Error('Student action outbox request failed.'));
        replaced.onsuccess = () => {
          retiredStore.put(entry);
          store.delete(actionId);
          if (keepsTally) {
            keepRetiredTallyCurrent(transaction.objectStore(DEVICE_IDENTITY_STORE_NAME), {
              replaced: replaced.result || null,
              added: entry,
            });
          }
        };
      };
      transaction.oncomplete = () => resolve(retired);
      transaction.onabort = () => reject(transaction.error || new Error('Student action outbox transaction aborted.'));
      transaction.onerror = () => reject(transaction.error || new Error('Student action outbox transaction failed.'));
    });
  } finally {
    database.close();
  }
};

/** Is `row` still the retirement the caller chose? Reason and time both. */
const sameRetirement = (row, expected) => Boolean(row)
  && String(row.retirement?.reason || '') === String(expected?.reason || '')
  && Number(row.retirement?.retiredAt ?? 0) === Number(expected?.retiredAt ?? 0);

/*
 * RESTORING IS THE SAME MOVE, BACKWARDS.
 *
 * Only for a retirement that was the server's mistake (resendRetiredReviewWork).
 * The retired row is read, checked to still be the one the caller chose, put
 * back in the queue and removed from `retired`, with the student's tally
 * adjusted, in ONE transaction: a crash cannot leave the envelope in neither
 * store. A second tab that moved it first, or a drain that has since retired
 * it again, leaves nothing for this one to move, and a row already back in the
 * queue is never overwritten.
 */
const restoreRetiredIfUnchangedTransaction = async (actionId, expectedRetirement, restored) => {
  const database = await openDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const keepsTally = database.objectStoreNames.contains(DEVICE_IDENTITY_STORE_NAME);
      const transaction = database.transaction(
        keepsTally ? [STORE_NAME, RETIRED_STORE_NAME, DEVICE_IDENTITY_STORE_NAME] : [STORE_NAME, RETIRED_STORE_NAME],
        'readwrite',
      );
      const store = transaction.objectStore(STORE_NAME);
      const retiredStore = transaction.objectStore(RETIRED_STORE_NAME);
      let moved = false;
      const read = retiredStore.get(actionId);
      read.onerror = () => reject(read.error || new Error('Student action outbox request failed.'));
      read.onsuccess = () => {
        const current = read.result;
        if (!sameRetirement(current, expectedRetirement)) return;
        const queued = store.get(actionId);
        queued.onerror = () => reject(queued.error || new Error('Student action outbox request failed.'));
        queued.onsuccess = () => {
          if (queued.result) return;
          store.put(clone(restored));
          retiredStore.delete(actionId);
          moved = true;
          if (keepsTally) {
            keepRetiredTallyCurrent(transaction.objectStore(DEVICE_IDENTITY_STORE_NAME), { replaced: current, added: null });
          }
        };
      };
      transaction.oncomplete = () => resolve(moved);
      transaction.onabort = () => reject(transaction.error || new Error('Student action outbox transaction aborted.'));
      transaction.onerror = () => reject(transaction.error || new Error('Student action outbox transaction failed.'));
    });
  } finally {
    database.close();
  }
};

/** Record why a delivery has not succeeded yet, without disturbing the row's order. */
const annotateIfCurrentTransaction = async (actionId, expectedCreatedOrder, delivery) => {
  const database = await openDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readwrite');
      const store = transaction.objectStore(STORE_NAME);
      let annotated = true;
      const read = store.get(actionId);
      read.onerror = () => reject(read.error || new Error('Student action outbox request failed.'));
      read.onsuccess = () => {
        const current = read.result;
        if (!current) { annotated = false; return; }
        if (Number(current.createdOrder ?? current.createdAt ?? 0) > Number(expectedCreatedOrder ?? 0)) {
          annotated = false;
          return;
        }
        store.put({ ...current, delivery: clone(delivery) });
      };
      transaction.oncomplete = () => resolve(annotated);
      transaction.onabort = () => reject(transaction.error || new Error('Student action outbox transaction aborted.'));
      transaction.onerror = () => reject(transaction.error || new Error('Student action outbox transaction failed.'));
    });
  } finally {
    database.close();
  }
};

/*
 * READ-MODIFY-WRITE ON THE DEVICE IDENTITY, IN ONE TRANSACTION.
 *
 * Two tabs reporting at the same moment must not mint two device ids, and two
 * reports captured in the same millisecond must not be handed the same
 * generation. Both are read-then-write races, so both happen inside a single
 * IndexedDB `readwrite` transaction rather than as a get followed by a put.
 */
const deviceIdentityTransaction = async (mutate) => {
  const database = await openDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(DEVICE_IDENTITY_STORE_NAME, 'readwrite');
      const store = transaction.objectStore(DEVICE_IDENTITY_STORE_NAME);
      let result = null;
      const read = store.get(DEVICE_IDENTITY_KEY);
      read.onerror = () => reject(read.error || new Error('Could not read this device identity.'));
      read.onsuccess = () => {
        const next = mutate(read.result || null);
        result = next;
        if (next) store.put({ ...next, key: DEVICE_IDENTITY_KEY });
      };
      transaction.oncomplete = () => resolve(result);
      transaction.onabort = () => reject(transaction.error || new Error('Device identity transaction aborted.'));
      transaction.onerror = () => reject(transaction.error || new Error('Device identity transaction failed.'));
    });
  } finally {
    database.close();
  }
};

/*
 * READING A TALLY: ONE RECORD, ALMOST ALWAYS.
 *
 * The ordinary read is a single `get` of the tally record; `retired` is not
 * even opened. Only when there is no tally this release can trust does a
 * readwrite transaction over both stores look again and, if it is STILL
 * missing, read this student's retired rows once and store what they add up to.
 *
 * `verify` adds a count of this student's retired rows — an index count of
 * keys, nothing deserialized — and rebuilds the tally if the two disagree. The
 * summary asks for it once per page per student. It is what heals a tally left
 * behind by code that does not know tallies exist: a tab still running the
 * previous release, or a rollback, retires rows without counting them.
 */
const rebuildRetiredTallyTransaction = (studentId, { verify }) => runOwnTransaction(
  [RETIRED_STORE_NAME, DEVICE_IDENTITY_STORE_NAME],
  'readwrite',
  (transaction, settle, fail) => {
    const tallies = transaction.objectStore(DEVICE_IDENTITY_STORE_NAME);
    const retiredStore = transaction.objectStore(RETIRED_STORE_NAME);
    const index = retiredStudentIndex(retiredStore);
    const build = () => {
      // The one full read of this student's retired rows, inside the same
      // transaction that stores what it found.
      const rows = index ? index.getAll(IDBKeyRange.only(studentId)) : retiredStore.getAll();
      rows.onerror = () => fail(rows.error);
      rows.onsuccess = () => {
        const tally = tallyRetiredRows(rows.result, studentId);
        tallies.put(retiredTallyRecord(studentId, tally));
        settle(tally);
      };
    };
    const read = tallies.get(retiredTallyKey(studentId));
    read.onerror = () => fail(read.error);
    read.onsuccess = () => {
      const stored = readRetiredTallyRecord(read.result, studentId);
      // Another tab built it after this one looked: use it, write nothing.
      if (stored && !verify) {
        settle(stored);
        return;
      }
      if (!stored || !index) {
        build();
        return;
      }
      const count = index.count(IDBKeyRange.only(studentId));
      count.onerror = () => fail(count.error);
      count.onsuccess = () => {
        if (count.result === stored.total) settle(stored);
        else build();
      };
    };
  },
);

const readRetiredTallyTransaction = async (studentId, { verify = false } = {}) => {
  if (!isTalliedStudentId(studentId)) throw new TypeError('A retired tally belongs to one student id.');
  const snapshot = await runOwnTransaction(
    verify ? [DEVICE_IDENTITY_STORE_NAME, RETIRED_STORE_NAME] : DEVICE_IDENTITY_STORE_NAME,
    'readonly',
    (transaction, settle, fail) => {
      const found = { tally: null, counted: null };
      settle(found);
      const read = transaction.objectStore(DEVICE_IDENTITY_STORE_NAME).get(retiredTallyKey(studentId));
      read.onerror = () => fail(read.error);
      read.onsuccess = () => { found.tally = readRetiredTallyRecord(read.result, studentId); };
      if (!verify) return;
      // No index means no cheap count, so the tally goes unverified and the
      // readwrite path below rebuilds it from the rows.
      const index = retiredStudentIndex(transaction.objectStore(RETIRED_STORE_NAME));
      if (!index) return;
      const count = index.count(IDBKeyRange.only(studentId));
      count.onerror = () => fail(count.error);
      count.onsuccess = () => { found.counted = count.result; };
    },
  );
  if (snapshot.tally && (!verify || snapshot.counted === snapshot.tally.total)) return snapshot.tally;
  return rebuildRetiredTallyTransaction(studentId, { verify });
};

/*
 * THE LAST DEVICE REPORT THE SERVER ACKNOWLEDGED.
 *
 * Read in the same transaction as the identity record, because the decision
 * to skip a report compares the two: the acknowledgement is only good while
 * its generation is still the latest this device has started (see
 * src/platform/persistence/deviceReportDedupe.js).
 */
const withoutStoreKey = (record) => {
  if (!record || typeof record !== 'object') return null;
  const copy = { ...record };
  delete copy.key;
  return copy;
};

/** Acknowledgements only move forward: a late answer never replaces a newer one. */
const newerAcknowledgement = (stored, candidate) => {
  const candidateGeneration = Number(candidate?.generation);
  if (!Number.isFinite(candidateGeneration) || candidateGeneration <= 0) return stored;
  const storedGeneration = Number(stored?.generation);
  return Number.isFinite(storedGeneration) && storedGeneration >= candidateGeneration ? stored : candidate;
};

const readDeviceReportStateTransaction = () => runOwnTransaction(
  DEVICE_IDENTITY_STORE_NAME,
  'readonly',
  (transaction, settle, fail) => {
    const store = transaction.objectStore(DEVICE_IDENTITY_STORE_NAME);
    const state = { identity: null, acknowledged: null };
    settle(state);
    const identity = store.get(DEVICE_IDENTITY_KEY);
    identity.onerror = () => fail(identity.error);
    identity.onsuccess = () => { state.identity = identity.result || null; };
    const acknowledged = store.get(DEVICE_REPORT_ACKNOWLEDGEMENT_KEY);
    acknowledged.onerror = () => fail(acknowledged.error);
    acknowledged.onsuccess = () => { state.acknowledged = withoutStoreKey(acknowledged.result); };
  },
);

const recordDeviceReportAcknowledgementTransaction = (acknowledgement) => runOwnTransaction(
  DEVICE_IDENTITY_STORE_NAME,
  'readwrite',
  (transaction, settle, fail) => {
    const store = transaction.objectStore(DEVICE_IDENTITY_STORE_NAME);
    const read = store.get(DEVICE_REPORT_ACKNOWLEDGEMENT_KEY);
    read.onerror = () => fail(read.error);
    read.onsuccess = () => {
      const stored = withoutStoreKey(read.result);
      const kept = newerAcknowledgement(stored, acknowledgement);
      if (kept === acknowledgement) store.put({ ...clone(acknowledgement), key: DEVICE_REPORT_ACKNOWLEDGEMENT_KEY });
      settle(kept ? clone(kept) : null);
    };
  },
);

const clearDeviceReportAcknowledgementTransaction = () => runOwnTransaction(
  DEVICE_IDENTITY_STORE_NAME,
  'readwrite',
  (transaction, settle) => {
    transaction.objectStore(DEVICE_IDENTITY_STORE_NAME).delete(DEVICE_REPORT_ACKNOWLEDGEMENT_KEY);
    settle(true);
  },
);

export const indexedDbOutboxStorage = Object.freeze({
  put: (action) => transactionRequest('readwrite', (store) => store.put(clone(action))),
  remove: (actionId) => transactionRequest('readwrite', (store) => store.delete(actionId)),
  /** Delete only while the stored row is still the revision that was reconciled. */
  removeIfCurrent: (actionId, expectedCreatedOrder) => removeIfCurrentTransaction(actionId, expectedCreatedOrder),
  /** Move to the retained `retired` store only while the row is still current. */
  retireIfCurrent: (actionId, expectedCreatedOrder, retirement) => retireIfCurrentTransaction(actionId, expectedCreatedOrder, retirement),
  annotateIfCurrent: (actionId, expectedCreatedOrder, delivery) => annotateIfCurrentTransaction(actionId, expectedCreatedOrder, delivery),
  /** Move a retired row back into the queue, only while it is still the retirement chosen. */
  restoreRetiredIfUnchanged: (actionId, expectedRetirement, restored) => restoreRetiredIfUnchangedTransaction(actionId, expectedRetirement, restored),
  list: () => transactionRequest('readonly', (store) => store.getAll()),
  /** Every retired row. The device summary no longer calls this; see `readRetiredTally`. */
  listRetired: () => transactionRequest('readonly', (store) => store.getAll(), RETIRED_STORE_NAME),
  /**
   * `{ total, byDisposition }` for one student's retired rows, from the tally
   * record — built from the rows once if this device has none, and rebuilt if
   * `verify` finds it disagreeing with them.
   */
  readRetiredTally: (studentId, options) => readRetiredTallyTransaction(studentId, options),
  /** The identity record and the last acknowledged device report, read together. */
  readDeviceReportState: () => readDeviceReportStateTransaction(),
  /** Remember an acknowledged report unless a newer generation is already remembered. */
  recordDeviceReportAcknowledgement: (acknowledgement) => recordDeviceReportAcknowledgementTransaction(acknowledgement),
  /** Forget it: the server may now hold a report this device has no durable record of. */
  clearDeviceReportAcknowledgement: () => clearDeviceReportAcknowledgementTransaction(),
  /** The stored identity, or null when this browser has never reported. */
  readDeviceIdentity: () => deviceIdentityTransaction((current) => current),
  /**
   * Adopt `candidate` only if nothing is stored yet; an existing identity
   * always wins, so a second tab joins the device rather than forking it.
   */
  claimDeviceIdentity: (candidate) => deviceIdentityTransaction(
    (current) => (current?.deviceId ? current : { ...candidate, reportGeneration: Number(current?.reportGeneration) || 0 }),
  ),
  /**
   * The next report generation for this device, strictly greater than the
   * stored one and never below `floor`. Returns the whole identity so a caller
   * can never pair a generation with the wrong device id.
   */
  nextReportGeneration: (floor) => deviceIdentityTransaction((current) => ({
    ...current,
    reportGeneration: Math.max(Number(current?.reportGeneration || 0) + 1, Number(floor) || 0),
  })),
});

export const createDurableAction = ({ kind, studentId, assignmentId, questionIndex, payload, actionId = null, createdAt = Date.now() }) => {
  if (!SUPPORTED_KINDS.includes(kind)) throw new Error('Unsupported durable student action.');
  if (payload?.secure === true || payload?.answerKey != null || payload?.seed != null) throw new Error('Protected assessment data cannot enter the ordinary student outbox.');
  if (!studentId || !assignmentId || !Number.isInteger(Number(questionIndex))) throw new Error('Durable student actions require student, assignment, and question identity.');
  return Object.freeze({
    schemaVersion: DURABLE_ACTION_SCHEMA_VERSION,
    actionId: actionId || `student_action_${generateRuntimeUUID()}`,
    kind,
    studentId: String(studentId),
    assignmentId: String(assignmentId),
    questionIndex: Number(questionIndex),
    createdAt: Number(createdAt) || Date.now(),
    createdOrder: nextCreatedOrder(),
    payload: clone(payload || {}),
  });
};

/*
 * READ A ROW WRITTEN BY ANY RELEASE.
 *
 * A Chromebook that has not been reloaded since September 14 holds PR #226 and
 * PR #243 rows: `schemaVersion: 1`, no `delivery`, and for the oldest of them
 * no `createdOrder` either. They are read here without being rewritten, because
 * the recovery depends on them being usable exactly as they were stored.
 * Anything this release added is defaulted, never required.
 */
export const migrateLegacyDurableAction = (action) => {
  if (!action || typeof action !== 'object') return null;
  if (!SUPPORTED_KINDS.includes(String(action.kind || ''))) return null;
  if (!action.actionId || !action.studentId || !action.assignmentId) return null;
  if (!Number.isInteger(Number(action.questionIndex))) return null;
  const createdAt = Number(action.createdAt) || 0;
  const createdOrder = Number(action.createdOrder) || createdAt * 1000 || 0;
  return {
    ...action,
    schemaVersion: Number(action.schemaVersion) || 1,
    questionIndex: Number(action.questionIndex),
    createdAt: createdAt || Math.round(createdOrder / 1000) || 0,
    createdOrder,
    payload: action.payload && typeof action.payload === 'object' ? action.payload : {},
    delivery: action.delivery && typeof action.delivery === 'object' ? action.delivery : null,
  };
};

const reportDepth = async (storage) => {
  const depth = (await storage.list()).length;
  recordPerformanceSample('submission_queue_depth', depth, { flow: 'outbox' });
  return depth;
};

export const enqueueDurableAction = async (action, { storage = indexedDbOutboxStorage } = {}) => {
  const captureSpan = startPerformanceSpan('submission_capture_ms', { flow: action.kind });
  const immutable = clone(action);
  captureSpan.finish({ status: 'captured' });
  const writeSpan = startPerformanceSpan('submission_queue_write_ms', { flow: action.kind });
  await storage.put(immutable);
  writeSpan.finish({ status: 'durable_local' });
  await reportDepth(storage).catch(() => null);
  return immutable;
};

const byCaptureOrder = (left, right) => (
  (left.createdOrder || left.createdAt || 0) - (right.createdOrder || right.createdAt || 0)
  || String(left.actionId || '').localeCompare(String(right.actionId || ''))
);

export const listDurableActions = async ({ storage = indexedDbOutboxStorage, studentId = null } = {}) => {
  const actions = await storage.list();
  return actions
    .map(migrateLegacyDurableAction)
    .filter((action) => action && (!studentId || action.studentId === studentId))
    .sort(byCaptureOrder);
};

/** Submissions this device retired, with the reason each one was retired for. */
export const listRetiredDurableActions = async ({ storage = indexedDbOutboxStorage, studentId = null } = {}) => {
  if (typeof storage.listRetired !== 'function') return [];
  const actions = await storage.listRetired();
  return (Array.isArray(actions) ? actions : [])
    .filter((action) => action && (!studentId || action.studentId === studentId))
    .sort(byCaptureOrder);
};

/*
 * REVIEW WORK THE SERVER REFUSED BY MISTAKE IS SENT AGAIN.
 *
 * Until the server learned that a Test Cycle's Review is ordinary work
 * (functions/shared/submissionIngestion.mjs, excludedAsSecureWork), every
 * Review answer was answered "permanently-invalid / secure-assignment-excluded"
 * and retired here. The answer was right about nothing: the student did the
 * work, and their teacher saw 0/12. Retirement keeps the envelope, so the work
 * is still on the Chromebook that captured it, and this puts it back in the
 * queue for the server to judge again.
 *
 * Narrow on purpose:
 *   - only rows retired with exactly that disposition and reason;
 *   - only work the device itself recorded as Review (`payload.activityRole`).
 *     The server still decides from its own copy of the question, so a row
 *     that is not Review there is simply refused again;
 *   - at most REVIEW_RESEND.maxAttempts times per row, at least minIntervalMs
 *     apart. A page loaded before the fixed functions were live would be
 *     refused again, and this gives it later chances without ever turning into
 *     a loop. A resent row carries `reviewResend`, and keeps it if retired again;
 *   - once per student per page load. Finding the rows reads the whole
 *     `retired` store, which is exactly the cost the tally exists to avoid on
 *     every report, so it must not run on every visibility change.
 */
export const REVIEW_RESEND = Object.freeze({
  reason: 'secure-assignment-excluded',
  maxAttempts: 3,
  minIntervalMs: 6 * 60 * 60 * 1000,
});
const RESENDABLE_KINDS = Object.freeze(['ordinarySubmission', 'stepSubmission', 'questionReplacement', 'questionProgress']);

export const isRetiredReviewWorkToResend = (row, { studentId, now = Date.now() } = {}) => {
  if (!row || !studentId || row.studentId !== studentId) return false;
  if (!RESENDABLE_KINDS.includes(row.kind)) return false;
  if (row.retirement?.disposition !== SUBMISSION_DISPOSITION.PERMANENTLY_INVALID) return false;
  if (row.retirement?.reason !== REVIEW_RESEND.reason) return false;
  if (String(row.payload?.activityRole || '').trim().toLowerCase() !== 'review') return false;
  if ((Number(row.reviewResend?.attempts) || 0) >= REVIEW_RESEND.maxAttempts) return false;
  const lastAt = Number(row.reviewResend?.lastAt) || 0;
  return !lastAt || Number(now) - lastAt >= REVIEW_RESEND.minIntervalMs;
};

/** The queue row a retired one becomes: its own envelope, minus the verdict. */
export const reviewResendAction = (row, now = Date.now()) => {
  const { retirement, delivery: _delivery, ...action } = row;
  return {
    ...action,
    reviewResend: {
      attempts: (Number(row.reviewResend?.attempts) || 0) + 1,
      lastAt: Number(now),
      previousReason: retirement?.reason || null,
      previousRetiredAt: retirement?.retiredAt ?? null,
    },
  };
};

// Storage adapter -> student ids already checked by this page.
const reviewResendCheckedThisPage = new WeakMap();

export const resendRetiredReviewWork = async ({ storage = indexedDbOutboxStorage, studentId, now = Date.now() } = {}) => {
  if (!studentId || typeof storage.restoreRetiredIfUnchanged !== 'function' || typeof storage.listRetired !== 'function') {
    return { checked: false, resent: 0 };
  }
  const checked = reviewResendCheckedThisPage.get(storage) || new Set();
  reviewResendCheckedThisPage.set(storage, checked);
  if (checked.has(studentId)) return { checked: false, resent: 0 };
  checked.add(studentId);

  const rows = await listRetiredDurableActions({ storage, studentId });
  let resent = 0;
  for (const row of rows) {
    if (!isRetiredReviewWorkToResend(row, { studentId, now })) continue;
    // eslint-disable-next-line no-await-in-loop
    if (await storage.restoreRetiredIfUnchanged(row.actionId, row.retirement, reviewResendAction(row, now))) resent += 1;
  }
  if (resent) recordPerformanceSample('review_work_resent', resent, { flow: 'outbox' });
  return { checked: true, resent };
};

export const overlayDurableActionsOnGrades = (gradesByAssignment = {}, actions = []) => {
  let next = gradesByAssignment && typeof gradesByAssignment === 'object' ? gradesByAssignment : {};
  const ordered = [...(Array.isArray(actions) ? actions : [])].sort(byCaptureOrder);

  ordered.forEach((action) => {
    if (!action?.assignmentId || !Number.isInteger(Number(action.questionIndex))) return;
    const assignmentId = String(action.assignmentId);
    const questionIndex = Number(action.questionIndex);
    const assignmentGrades = next[assignmentId] || {};
    const currentRecord = assignmentGrades[questionIndex] || {};

    if (action.kind === 'questionProgress') {
      const pendingTime = Number(action.payload?.timeSpent) || 0;
      const currentTime = Number(currentRecord?.timeSpent) || 0;
      if (pendingTime <= currentTime) return;
      next = {
        ...next,
        [assignmentId]: {
          ...assignmentGrades,
          [questionIndex]: { ...currentRecord, timeSpent: pendingTime },
        },
      };
      return;
    }

    if (!GRADE_BEARING_KINDS.includes(action.kind) || !action.payload?.record) return;
    const pendingRecord = clone(action.payload.record);
    const pendingAttempts = Number(pendingRecord.totalAttempts) || 0;
    const currentAttempts = Number(currentRecord?.totalAttempts) || 0;
    if (pendingAttempts < currentAttempts) return;

    next = {
      ...next,
      [assignmentId]: {
        ...assignmentGrades,
        [questionIndex]: pendingRecord,
      },
    };
  });

  return next;
};

/**
 * Remove the row we reconciled, never whatever is there now.
 *
 * Storage that implements `removeIfCurrent` does this atomically. The fallback
 * exists only for a storage adapter that predates it.
 */
const removeReconciledAction = async (storage, action) => {
  const expectedOrder = action.createdOrder ?? action.createdAt ?? 0;
  if (typeof storage.removeIfCurrent === 'function') {
    return storage.removeIfCurrent(action.actionId, expectedOrder);
  }
  const current = (await storage.list()).find((entry) => entry.actionId === action.actionId);
  if (current && Number(current.createdOrder ?? current.createdAt ?? 0) > Number(expectedOrder)) return false;
  await storage.remove(action.actionId);
  return true;
};

/**
 * Retire a submission that PROVABLY may leave the queue, keeping its envelope.
 *
 * An adapter with no `retired` store falls back to removal, which is what a
 * successful canonical write needs anyway. Retirement for any other reason is
 * refused there rather than silently destroying the work.
 */
const retireReconciledAction = async (storage, action, retirement) => {
  const expectedOrder = action.createdOrder ?? action.createdAt ?? 0;
  if (typeof storage.retireIfCurrent === 'function') {
    return storage.retireIfCurrent(action.actionId, expectedOrder, retirement);
  }
  if (retirement.disposition === SUBMISSION_DISPOSITION.ACCEPTED) {
    return removeReconciledAction(storage, action);
  }
  return false;
};

const withTimeout = (promise, timeoutMs) => {
  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) return promise;
  let timer = null;
  return Promise.race([
    Promise.resolve(promise).finally(() => { if (timer) clearTimeout(timer); }),
    // Deliberately NOT unref'd. The point of this timer is to be the thing that
    // still resolves when the reconcile never does; a timer that lets the loop
    // drain out from under it would put the queue right back where it was.
    new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error('Reconciliation did not answer in time.')), timeoutMs);
    }),
  ]);
};

/** Group actions into independently drainable, internally ordered streams. */
export const groupDurableActionsIntoStreams = (actions = []) => {
  const streams = new Map();
  [...actions].sort(byCaptureOrder).forEach((action) => {
    const key = actionStreamKey(action);
    if (!streams.has(key)) streams.set(key, { key, lane: actionLane(action), actions: [] });
    streams.get(key).actions.push(action);
  });
  return [...streams.values()];
};

const emptyTally = () => ({
  accepted: 0,
  duplicate: 0,
  superseded: 0,
  permanentlyInvalid: 0,
  heldForTeacher: 0,
  // Those of them refused because nothing was entered (blankWork.mjs).
  blankResponse: 0,
  needsReview: 0,
  retryable: 0,
  failed: 0,
});

/**
 * Drain the outbox.
 *
 * Grade-bearing streams first, then background streams, each stream
 * independently. A stream stops at its first retained action so that question's
 * attempts stay ordered; every other stream keeps going.
 */
export const drainDurableActions = ({
  storage = indexedDbOutboxStorage,
  studentId,
  reconcile,
  timeoutMs = RECONCILE_TIMEOUT_MS,
  now = Date.now(),
  gradeConcurrency = GRADE_STREAM_CONCURRENCY,
  backgroundConcurrency = BACKGROUND_STREAM_CONCURRENCY,
} = {}) => {
  const run = async () => {
    const queued = await listDurableActions({ storage, studentId });
    const streams = groupDurableActionsIntoStreams(queued);
    const tally = emptyTally();
    let recovered = 0;
    let rejected = 0;
    let gradeBlocked = 0;
    const retained = [];

    const drainStream = async (stream) => {
      for (const action of stream.actions) {
        const span = startPerformanceSpan('submission_reconcile_ms', { flow: action.kind });
        let normalized;
        try {
          normalized = normalizeReconcileOutcome(await withTimeout(reconcile(action), timeoutMs));
        } catch (error) {
          normalized = {
            disposition: SUBMISSION_DISPOSITION.RETRYABLE,
            reason: `delivery-error:${String(error?.message || error || 'unknown').slice(0, 120)}`,
          };
          tally.failed += 1;
        }

        if (isTerminalDisposition(normalized.disposition)) {
          const retirement = {
            disposition: normalized.disposition,
            reason: normalized.reason,
            retiredAt: now,
            receipt: normalized.receipt || null,
          };
          if (RETIRING_DISPOSITIONS.includes(normalized.disposition)) {
            await retireReconciledAction(storage, action, retirement);
          } else {
            await removeReconciledAction(storage, action);
          }
          recovered += 1;
          if (normalized.disposition === SUBMISSION_DISPOSITION.ACCEPTED) tally.accepted += 1;
          if (normalized.disposition === SUBMISSION_DISPOSITION.DUPLICATE) tally.duplicate += 1;
          if (normalized.disposition === SUBMISSION_DISPOSITION.SUPERSEDED) tally.superseded += 1;
          if (normalized.disposition === SUBMISSION_DISPOSITION.HELD_FOR_TEACHER) tally.heldForTeacher += 1;
          if (normalized.disposition === SUBMISSION_DISPOSITION.PERMANENTLY_INVALID) {
            tally.permanentlyInvalid += 1;
            if (normalized.reason === 'blank-response') tally.blankResponse += 1;
            rejected += 1;
          }
          span.finish({ status: normalized.disposition });
          continue;
        }

        /*
         * KEPT. The student's work stays exactly where it is, and the reason is
         * written next to it so the recovery report can say why. The rest of
         * this stream waits — attempts at one question stay in order — and
         * every other stream carries on.
         */
        if (normalized.disposition === SUBMISSION_DISPOSITION.NEEDS_REVIEW) tally.needsReview += 1;
        else tally.retryable += 1;
        if (stream.lane === LANE.GRADE) gradeBlocked += 1;
        retained.push({ actionId: action.actionId, kind: action.kind, assignmentId: String(action.assignmentId || ''), ...normalized });
        const attemptedAt = Number(now) || Date.now();
        const delivery = {
          attempts: Number(action.delivery?.attempts || 0) + 1,
          disposition: normalized.disposition,
          reason: String(normalized.reason || 'delivery-failed').slice(0, 160),
          safeReason: String(normalized.diagnostic?.safeReason || normalized.reason || 'delivery-failed').slice(0, 160),
          transport: String(normalized.diagnostic?.transport || action.delivery?.transport || 'unknown').slice(0, 40),
          firebaseCode: normalized.diagnostic?.firebaseCode
            ? String(normalized.diagnostic.firebaseCode).slice(0, 80)
            : (action.delivery?.firebaseCode || null),
          firstFailureAt: Number(action.delivery?.firstFailureAt) || attemptedAt,
          latestFailureAt: attemptedAt,
          lastAttemptAt: attemptedAt,
        };
        if (typeof storage.annotateIfCurrent === 'function') {
          await storage.annotateIfCurrent(action.actionId, action.createdOrder ?? action.createdAt ?? 0, delivery)
            .catch(() => null);
        }
        span.finish({ status: normalized.disposition });
        break;
      }
    };

    /*
     * GRADE-BEARING WORK FIRST, AND INDEPENDENT QUESTIONS TOGETHER.
     *
     * The grade lane is drained before the background lane is started at all,
     * so a checkpoint or a progress save can never get in front of a Submit —
     * not even by being older. Within the lane, independent questions run
     * concurrently up to the bound, so a question whose reconcile hangs delays
     * only itself: question 2 reaches canonical storage while question 1 is
     * still waiting out its timeout.
     */
    await runWithBoundedConcurrency(
      streams.filter((entry) => entry.lane === LANE.GRADE),
      gradeConcurrency,
      drainStream,
    );
    await runWithBoundedConcurrency(
      streams.filter((entry) => entry.lane !== LANE.GRADE),
      backgroundConcurrency,
      drainStream,
    );

    if (recovered) recordPerformanceSample('submission_recovery_count', recovered, { flow: 'outbox' });
    if (tally.needsReview) recordPerformanceSample('submission_needs_review_count', tally.needsReview, { flow: 'outbox' });
    await reportDepth(storage).catch(() => null);
    const remainingActions = await listDurableActions({ storage, studentId });
    return {
      recovered,
      // Retained for callers written against the previous shape. It counts only
      // PROVEN-invalid work now, never a submission that is merely waiting.
      rejected,
      remaining: remainingActions.length,
      remainingGrade: remainingActions.filter(isGradeBearingAction).length,
      gradeBlocked,
      retained,
      tally,
    };
  };
  const result = drainChain.then(run, run);
  drainChain = result.catch(() => {});
  return result;
};

/**
 * What this device is still holding.
 *
 * Reported by the student's own browser after it reconnects, because an
 * IndexedDB queue is the one part of the incident no server query can see.
 */
/*
 * VERSION 2 OF THE DEVICE SUMMARY BROKE THE COUNTS DOWN BY ASSIGNMENT.
 *
 * Version 1 reported one aggregate, and a teacher's recovery report for
 * Assignment A then showed "3 queued" for a Chromebook whose three pending
 * submissions all belonged to Assignment B. That is not a rounding error — it
 * tells a teacher that work is outstanding on the assignment in front of them
 * when none is, and it hides that nothing is outstanding on it.
 *
 * The server never reinterprets a version 1 aggregate as assignment-specific.
 * It reports it as what it is: an aggregate from a device that has not been
 * updated yet.
 */
export const DEVICE_SUMMARY_SCHEMA_VERSION = 3;

// A device with work queued across more assignments than this is reporting a
// shape nobody will read; the cap keeps one bad row from bloating a document.
const MAX_SUMMARIZED_ASSIGNMENTS = 40;

const countByAssignment = (actions) => {
  const counts = {};
  actions.forEach((action) => {
    const assignmentId = String(action.assignmentId || '');
    if (!assignmentId) return;
    counts[assignmentId] = (counts[assignmentId] || 0) + 1;
  });
  return Object.fromEntries(
    Object.entries(counts)
      .sort((left, right) => right[1] - left[1])
      .slice(0, MAX_SUMMARIZED_ASSIGNMENTS),
  );
};

const nestedCountByAssignment = (actions, valueForAction) => {
  const summaries = {};
  actions.forEach((action) => {
    const assignmentId = String(action.assignmentId || '');
    const value = String(valueForAction(action) || '');
    if (!assignmentId || !value) return;
    const counts = summaries[assignmentId] || {};
    counts[value] = (counts[value] || 0) + 1;
    summaries[assignmentId] = counts;
  });
  return Object.fromEntries(Object.entries(summaries).slice(0, MAX_SUMMARIZED_ASSIGNMENTS));
};

/*
 * WHICH TALLIES THIS PAGE HAS ALREADY CHECKED AGAINST THEIR ROWS.
 *
 * The first summary for a student on each page load asks for a verified tally
 * (a key count, nothing deserialized); every later one on that page reads the
 * tally record alone. A tally can only drift when code that does not maintain
 * it retires a row — a tab still on the previous release, or a rollback — and
 * the stored tally is shared, so the next page of this release to load on the
 * device corrects it for every tab. Keyed by storage so a test's in-memory
 * device is never mistaken for the browser's.
 */
let retiredTalliesVerified = new WeakMap();

const EMPTY_RETIRED_COUNTS = Object.freeze({ total: 0, byDisposition: Object.freeze({}) });

const retiredCountsFor = async ({ storage, studentId }) => {
  if (isTalliedStudentId(studentId) && typeof storage.readRetiredTally === 'function') {
    let verified = retiredTalliesVerified.get(storage);
    if (!verified) {
      verified = new Set();
      retiredTalliesVerified.set(storage, verified);
    }
    const verify = !verified.has(studentId);
    const tally = await storage.readRetiredTally(studentId, { verify });
    if (verify) verified.add(studentId);
    return tally;
  }
  // A device-wide summary (no student — nothing on the report path asks for
  // one) and a storage adapter that keeps no tally count the rows, as before.
  return countRetiredRows(await listRetiredDurableActions({ storage, studentId }));
};

/** Test seam: what a page reload does to the memory above. Never called in the browser. */
export const resetRetiredTallyVerificationForTests = () => {
  retiredTalliesVerified = new WeakMap();
};

export const summarizeDurableOutbox = async ({ storage = indexedDbOutboxStorage, studentId = null } = {}) => {
  const [queued, retired] = await Promise.all([
    listDurableActions({ storage, studentId }),
    // A summary that cannot count retired rows reports none, exactly as the
    // full read it replaces did when that read failed.
    retiredCountsFor({ storage, studentId }).catch(() => EMPTY_RETIRED_COUNTS),
  ]);
  const gradeBearing = queued.filter(isGradeBearingAction);
  const needsReviewActions = queued.filter(
    (action) => action.delivery?.disposition === SUBMISSION_DISPOSITION.NEEDS_REVIEW,
  );
  const byReason = {};
  queued.forEach((action) => {
    const reason = action.delivery?.reason || 'not-attempted';
    byReason[reason] = (byReason[reason] || 0) + 1;
  });
  return {
    summarySchemaVersion: DEVICE_SUMMARY_SCHEMA_VERSION,
    studentId: studentId || null,
    queued: queued.length,
    queuedGradeBearing: gradeBearing.length,
    queuedByKind: queued.reduce((counts, action) => ({ ...counts, [action.kind]: (counts[action.kind] || 0) + 1 }), {}),
    // The counts a per-assignment report can honestly display.
    queuedByAssignment: countByAssignment(queued),
    queuedGradeBearingByAssignment: countByAssignment(gradeBearing),
    needsReviewByAssignment: countByAssignment(needsReviewActions),
    queuedKindsByAssignment: nestedCountByAssignment(queued, (action) => action.kind),
    blockedReasonsByAssignment: nestedCountByAssignment(
      queued,
      (action) => action.delivery?.safeReason || action.delivery?.reason || 'not-attempted',
    ),
    oldestCapturedAt: queued.length ? Math.min(...queued.map((action) => Number(action.createdAt) || 0)) : null,
    latestCapturedAt: queued.length ? Math.max(...queued.map((action) => Number(action.createdAt) || 0)) : null,
    blockedReasons: byReason,
    needsReview: needsReviewActions.length,
    // From the student's retired tally — the same two numbers the full read
    // of `retired` produced, without reading a single retired row.
    retired: retired.total,
    retiredByDisposition: { ...retired.byDisposition },
  };
};

/*
 * THE SAME STORAGE, IN MEMORY, WITH THE SAME RULES.
 *
 * Tests run the outbox against this, so every rule the IndexedDB adapter
 * enforces is enforced here too — including the ones that only matter under
 * concurrency. `readRetiredTally` yields between its read and its rebuild just
 * as the IndexedDB adapter runs them as two transactions, so two concurrent
 * callers interleave the way two tabs do.
 *
 * `retired` seeds rows retired before this adapter existed — a Chromebook
 * carrying evidence from an earlier release, with no tally — and
 * `deviceRecords` seeds the identity store's other records, by key.
 */
export const createMemoryOutboxStorage = (initial = [], { retired: initialRetired = [], deviceRecords: initialDeviceRecords = [] } = {}) => {
  const records = new Map(initial.map((action) => [action.actionId, clone(action)]));
  const retired = new Map(initialRetired.map((row) => [row.actionId, clone(row)]));
  const deviceRecords = new Map(initialDeviceRecords.map((record) => [record.key, clone(record)]));
  let deviceIdentity = null;
  let retiredScanCount = 0;

  const countRetiredFor = (studentId) => [...retired.values()].filter((row) => row?.studentId === studentId).length;
  const trustedTally = (studentId, verify) => {
    const stored = readRetiredTallyRecord(deviceRecords.get(retiredTallyKey(studentId)), studentId);
    if (!stored) return null;
    if (verify && countRetiredFor(studentId) !== stored.total) return null;
    return stored;
  };
  // The retirement transaction's tally upkeep, for the same rows.
  const keepTallyCurrent = ({ replaced, added }) => {
    [...new Set([replaced?.studentId, added?.studentId])].filter(isTalliedStudentId).forEach((studentId) => {
      const key = retiredTallyKey(studentId);
      const stored = readRetiredTallyRecord(deviceRecords.get(key), studentId);
      if (!stored) return;
      const next = applyRetiredTallyChange(stored, { studentId, removed: replaced, added });
      if (next) deviceRecords.set(key, retiredTallyRecord(studentId, next));
      else deviceRecords.delete(key);
    });
  };

  return {
    async put(action) { records.set(action.actionId, clone(action)); },
    async remove(actionId) { records.delete(actionId); },
    // Mirrors the IndexedDB guard so tests exercise the real semantics.
    async removeIfCurrent(actionId, expectedCreatedOrder) {
      const current = records.get(actionId);
      if (!current) return true;
      if (Number(current.createdOrder ?? current.createdAt ?? 0) > Number(expectedCreatedOrder ?? 0)) return false;
      records.delete(actionId);
      return true;
    },
    async retireIfCurrent(actionId, expectedCreatedOrder, retirement) {
      const current = records.get(actionId);
      if (!current) return true;
      if (Number(current.createdOrder ?? current.createdAt ?? 0) > Number(expectedCreatedOrder ?? 0)) return false;
      const entry = clone({ ...current, retirement });
      const replaced = retired.get(actionId) || null;
      retired.set(actionId, entry);
      records.delete(actionId);
      keepTallyCurrent({ replaced, added: entry });
      return true;
    },
    async annotateIfCurrent(actionId, expectedCreatedOrder, delivery) {
      const current = records.get(actionId);
      if (!current) return false;
      if (Number(current.createdOrder ?? current.createdAt ?? 0) > Number(expectedCreatedOrder ?? 0)) return false;
      records.set(actionId, clone({ ...current, delivery }));
      return true;
    },
    // Mirrors the IndexedDB restore: same guard, same tally upkeep.
    async restoreRetiredIfUnchanged(actionId, expectedRetirement, restored) {
      const current = retired.get(actionId) || null;
      if (!sameRetirement(current, expectedRetirement)) return false;
      if (records.has(actionId)) return false;
      records.set(actionId, clone(restored));
      retired.delete(actionId);
      keepTallyCurrent({ replaced: current, added: null });
      return true;
    },
    async list() { return [...records.values()].map(clone); },
    async listRetired() { return [...retired.values()].map(clone); },
    async readRetiredTally(studentId, { verify = false } = {}) {
      if (!isTalliedStudentId(studentId)) throw new TypeError('A retired tally belongs to one student id.');
      // Like the IndexedDB adapter's readonly read: the tally record alone.
      const found = trustedTally(studentId, verify);
      if (found) return clone(found);
      // The gap between that read and the readwrite transaction, where
      // another tab can run.
      await Promise.resolve();
      // Like its readwrite transaction: look again, and build only if still needed.
      const settled = trustedTally(studentId, verify);
      if (settled) return clone(settled);
      retiredScanCount += 1;
      const tally = tallyRetiredRows([...retired.values()], studentId);
      deviceRecords.set(retiredTallyKey(studentId), retiredTallyRecord(studentId, tally));
      return clone(tally);
    },
    /** For tests: how many times a tally was built by reading retired rows. */
    retiredRowScans() { return retiredScanCount; },
    async readDeviceReportState() {
      return {
        identity: deviceIdentity ? clone(deviceIdentity) : null,
        acknowledged: withoutStoreKey(deviceRecords.get(DEVICE_REPORT_ACKNOWLEDGEMENT_KEY)),
      };
    },
    async recordDeviceReportAcknowledgement(acknowledgement) {
      const stored = withoutStoreKey(deviceRecords.get(DEVICE_REPORT_ACKNOWLEDGEMENT_KEY));
      const kept = newerAcknowledgement(stored, acknowledgement);
      if (kept === acknowledgement) {
        deviceRecords.set(DEVICE_REPORT_ACKNOWLEDGEMENT_KEY, { ...clone(acknowledgement), key: DEVICE_REPORT_ACKNOWLEDGEMENT_KEY });
      }
      return kept ? clone(kept) : null;
    },
    async clearDeviceReportAcknowledgement() {
      deviceRecords.delete(DEVICE_REPORT_ACKNOWLEDGEMENT_KEY);
      return true;
    },
    // The same device-identity semantics, in memory, so tests exercise the
    // real read-modify-write rules rather than a simplified stand-in.
    async readDeviceIdentity() { return deviceIdentity ? clone(deviceIdentity) : null; },
    async claimDeviceIdentity(candidate) {
      if (!deviceIdentity?.deviceId) {
        deviceIdentity = clone({ ...candidate, reportGeneration: Number(deviceIdentity?.reportGeneration) || 0 });
      }
      return clone(deviceIdentity);
    },
    async nextReportGeneration(floor) {
      deviceIdentity = clone({
        ...deviceIdentity,
        reportGeneration: Math.max(Number(deviceIdentity?.reportGeneration || 0) + 1, Number(floor) || 0),
      });
      return clone(deviceIdentity);
    },
  };
};

/**
 * The answers still to be sent. One a teacher has to look at is not, and
 * neither is a later try at the same question: it is not sent before that one.
 */
export const answersWaiting = (actions) => groupDurableActionsIntoStreams(actions.filter(isGradeBearingAction)).flatMap(({ actions: tries }) => {
  const stopped = tries.findIndex((action) => action.delivery?.disposition === SUBMISSION_DISPOSITION.NEEDS_REVIEW);
  return stopped < 0 ? tries : tries.slice(0, stopped);
});
setOutboxReader(async (query) => answersWaiting(await listDurableActions(query)));

export { SUBMISSION_DISPOSITION };
