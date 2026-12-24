"use strict";

/*
 * A DRY RUN: THE SAME CODE, AND NOT ONE WRITE (the lead's decision of 2026-12-12,
 * for permanentlyDeleteStudent's `dryRun: true`).
 *
 * Inside recordInsteadOfWriting(fn), every write the database library would make
 * (a document's set, update, delete or create; the same on a batch, a transaction or
 * a bulk writer; a collection's add; a recursive delete) is recorded with its path
 * and not made. Reads are made as usual, so every finder runs as written. Outside it
 * nothing changes: the methods are wrapped once, the first time a dry run asks, and
 * a wrapped method only records while a dry run is running in the same request.
 *
 * Because nothing is written, a later step sees what an earlier one would have
 * deleted: the counts are what each step would do to the database as it is now.
 */

const { AsyncLocalStorage } = require("node:async_hooks");
const { severalAtOnce, newGate } = require("./severalAtOnce");

const storage = new AsyncLocalStorage();
let installed = false;

const WRITE_METHODS = Object.freeze(["set", "update", "delete", "create"]);
const KIND = Object.freeze({ set: "set", update: "update", delete: "delete", create: "create" });

const pathOf = (ref) => String(ref?.path || "");

/*
 * TWO MODES share the wrapped methods. "dry" (recordInsteadOfWriting): each write is
 * recorded and not made. "count" (recordWhileWriting, a real deletion; the lead's request
 * of 2026-12-13): each write is made exactly as without it, and recorded once it is
 * made, a delete only when its document was there, so a real run is counted as its dry
 * run is (by collection, each document once). Counting costs reads: one per document a
 * delete names, and a recursive delete lists what it deletes first, as a dry run does.
 * In "count" the library's own work under a wrapped method (a document's set is a batch,
 * a transaction's writes are a batch, a recursive delete is a bulk writer) runs outside
 * the count, so nothing is counted twice; what the caller's own code does inside a
 * transaction is counted when the transaction commits, from its last attempt only.
 */
const pending = new WeakMap();
const pendingOf = (holder) => {
  if (!pending.has(holder)) pending.set(holder, []);
  return pending.get(holder);
};
/** The library's own work under a wrapped method, outside the count. */
const uncounted = (original, self, args) => storage.exit(() => original.apply(self, args));
/** The reads made here to count, at most this many at a time however many documents are being looked under. */
const reading = newGate(60);
/** Whether each delete's document is there now (other writes are always counted). */
const thereNow = (entries) => Promise.all(entries.map((entry) => (entry.kind === "delete" ? reading(() => entry.ref.get()).then((snapshot) => snapshot.exists) : true)));
const countMade = (run, entries, there) => entries.forEach((entry, index) => {
  if (there[index]) run.writes.push({ kind: entry.kind, path: entry.path });
});

/** Every document under a document reference, the document itself first when it exists. */
async function documentsUnder(ref, known = false) {
  const [there, collections] = await Promise.all([
    known || reading(() => ref.get()).then((snapshot) => snapshot.exists), reading(() => ref.listCollections()),
  ]);
  const below = await Promise.all(collections.map(async (collection) => {
    const { docs } = await reading(() => collection.get());
    return (await Promise.all(docs.map((child) => documentsUnder(child.ref, true)))).flat();
  }));
  return [...(there ? [ref.path] : []), ...below.flat()];
}
const pathsUnder = async (ref) => (typeof ref?.listCollections === "function" ? documentsUnder(ref) : (await ref.get()).docs.map((entry) => entry.ref.path));

function install() {
  if (installed) return;
  const library = require("firebase-admin/firestore");
  // dry or count null: the method is used as it is in that mode.
  const wrap = (proto, method, { dry = null, count = null }) => {
    const original = proto[method];
    if (typeof original !== "function") throw new Error(`The database library has no ${method}: a dry run cannot hold it back.`);
    proto[method] = function dryRunAware(...args) {
      const run = storage.getStore();
      if (!run) return original.apply(this, args);
      if (run.mode === "count") return count ? count.call(this, run, original, ...args) : original.apply(this, args);
      return dry ? dry.call(this, run, ...args) : original.apply(this, args);
    };
  };
  for (const method of WRITE_METHODS) {
    wrap(library.DocumentReference.prototype, method, {
      dry(run) {
        run.writes.push({ kind: KIND[method], path: pathOf(this), ref: this });
        return Promise.resolve({ writeTime: null });
      },
      async count(run, original, ...args) {
        const entries = [{ kind: KIND[method], path: pathOf(this), ref: this }];
        const there = await thereNow(entries);
        const made = await uncounted(original, this, args);
        countMade(run, entries, there);
        return made;
      },
    });
    // A batch, a transaction and a bulk writer take the reference first, and chain.
    for (const holder of [library.WriteBatch, library.Transaction]) {
      wrap(holder.prototype, method, {
        dry(run, ref) {
          run.writes.push({ kind: KIND[method], path: pathOf(ref), ref });
          return this;
        },
        count(run, original, ref, ...rest) {
          pendingOf(this).push({ kind: KIND[method], path: pathOf(ref), ref });
          return uncounted(original, this, [ref, ...rest]);
        },
      });
    }
    wrap(library.BulkWriter.prototype, method, {
      dry(run, ref) {
        run.writes.push({ kind: KIND[method], path: pathOf(ref), ref });
        return Promise.resolve({ writeTime: null });
      },
      count(run, original, ref, ...rest) {
        // A bulk writer sends when it chooses: the delete's document is asked for at once,
        // and the count waits for both before the run gives its writes.
        const entries = [{ kind: KIND[method], path: pathOf(ref), ref }];
        const there = thereNow(entries);
        const made = uncounted(original, this, [ref, ...rest]);
        run.settling.push(Promise.all([there, made]).then(([seen]) => countMade(run, entries, seen), () => {}));
        return made;
      },
    });
  }
  // A batch is counted when it commits: the deletes' documents are read first.
  wrap(library.WriteBatch.prototype, "commit", {
    async count(run, original, ...args) {
      const entries = pendingOf(this).splice(0);
      const there = await thereNow(entries);
      const made = await uncounted(original, this, args);
      countMade(run, entries, there);
      return made;
    },
  });
  // A transaction is counted from its last attempt, once it has committed.
  wrap(library.Firestore.prototype, "runTransaction", {
    async count(run, original, updateFunction, ...rest) {
      let attempt = [];
      let there = [];
      const counted = async (transaction) => {
        pending.set(transaction, []);
        const value = await updateFunction(transaction);
        attempt = pendingOf(transaction).splice(0);
        there = await thereNow(attempt);
        return value;
      };
      const value = await original.call(this, counted, ...rest);
      countMade(run, attempt, there);
      return value;
    },
  });
  wrap(library.CollectionReference.prototype, "add", {
    dry(run) {
      const ref = this.doc();
      run.writes.push({ kind: "create", path: pathOf(ref) });
      return Promise.resolve(ref);
    },
    // count: the library's add is a document's create, counted there.
  });
  wrap(library.Firestore.prototype, "recursiveDelete", {
    async dry(run, ref) {
      (await pathsUnder(ref)).forEach((path) => run.writes.push({ kind: "delete", path }));
    },
    async count(run, original, ref, ...rest) {
      const paths = await pathsUnder(ref);
      const made = await uncounted(original, this, [ref, ...rest]);
      paths.forEach((path) => run.writes.push({ kind: "delete", path }));
      return made;
    },
  });
  installed = true;
}

/**
 * Runs `fn` with every write recorded instead of made. Gives `{ result, writes }`. `reads` (a Map, optional): what
 * readOnce remembers, given again to each dry run of one batch. Nothing is written between them, so what was read
 * for the first student is still so for the last.
 */
async function recordInsteadOfWriting(fn, { reads = null } = {}) {
  install();
  const run = { mode: "dry", writes: [], settling: [], reads };
  const result = await storage.run(run, fn);
  // A delete of a document that is not there deletes nothing: it is not counted.
  const there = run.writes.map(() => true);
  await severalAtOnce(run.writes, 60, async (write, index) => {
    if (write.kind === "delete" && write.ref) there[index] = (await write.ref.get()).exists;
  });
  return { result, writes: run.writes.filter((write, index) => there[index]).map(({ kind, path }) => ({ kind, path })) };
}

/**
 * Runs `fn` with every write MADE, and recorded as a dry run records it (a delete only
 * when its document was there). Gives `{ result, writes }`; a throw is thrown as it is.
 */
async function recordWhileWriting(fn) {
  install();
  const run = { mode: "count", writes: [], settling: [] };
  const result = await storage.run(run, fn);
  await Promise.all(run.settling);
  return { result, writes: run.writes.slice() };
}

/** Runs `fn` outside any dry run or count (a caller's own work, such as a batch's onStudentDone). */
const outsideTheRecord = (fn) => storage.exit(fn);

/**
 * What `read` gives, read once for all the students of a dry run's batch (`reads` above). Anywhere else, and in every
 * real run, it is read now: a record may have changed since. For what every student's preview reads whole.
 */
function readOnce(key, read) {
  const reads = storage.getStore()?.mode === "dry" ? storage.getStore().reads : null;
  if (!reads) return read();
  if (!reads.has(key)) {
    const reading = Promise.resolve().then(read);
    reads.set(key, reading);
    // A read that failed is not remembered: the next student's preview asks again.
    reading.catch(() => { if (reads.get(key) === reading) reads.delete(key); });
  }
  return reads.get(key);
}

/** Whether a dry run is running in this request. */
const isDryRun = () => storage.getStore()?.mode === "dry";

/**
 * The collection a path is counted under, as the student-deletion suite names them:
 * every collection on the way down, without the document ids. A top-level document by
 * its collection, a subcollection document as `parent/name`, and one a level further
 * down as `grandparent/parent/name` (a pilot's rolling record: `districts/pilots/members`).
 */
const collectionOf = (path) => String(path).split("/").filter((segment, index) => index % 2 === 0).join("/");

/** Counts per collection: what would be deleted, and what would be rewritten in place (or written). */
function countWrites(writes) {
  const wouldDelete = {};
  const wouldRewrite = {};
  const byDocument = new Map();
  for (const { kind, path } of writes) {
    const previous = byDocument.get(path);
    // A document both rewritten and then deleted counts once, as deleted.
    if (kind === "delete" || !previous) byDocument.set(path, kind === "delete" ? "delete" : "rewrite");
  }
  for (const [path, what] of byDocument) {
    const target = what === "delete" ? wouldDelete : wouldRewrite;
    const name = collectionOf(path);
    target[name] = (target[name] || 0) + 1;
  }
  return { wouldDelete, wouldRewrite };
}

/**
 * The same counts in the one shape a dry run and a real run both give (byCollection):
 * { deleted, rewritten }, by collection, each document once. A dry run's are what
 * would be deleted and rewritten.
 */
function byCollection(writes) {
  const { wouldDelete, wouldRewrite } = countWrites(writes);
  return { deleted: wouldDelete, rewritten: wouldRewrite };
}

module.exports = { recordInsteadOfWriting, recordWhileWriting, outsideTheRecord, readOnce, isDryRun, countWrites, byCollection, collectionOf };
