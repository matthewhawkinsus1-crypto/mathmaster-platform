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

const storage = new AsyncLocalStorage();
let installed = false;

const WRITE_METHODS = Object.freeze(["set", "update", "delete", "create"]);
const KIND = Object.freeze({ set: "set", update: "update", delete: "delete", create: "create" });

const pathOf = (ref) => String(ref?.path || "");

/** Every document under a document reference, the document itself first when it exists. */
async function documentsUnder(ref) {
  const paths = [];
  const snapshot = await ref.get();
  if (snapshot.exists) paths.push(ref.path);
  for (const collection of await ref.listCollections()) {
    // eslint-disable-next-line no-await-in-loop
    for (const child of (await collection.get()).docs) paths.push(...(await documentsUnder(child.ref)));
  }
  return paths;
}

function install() {
  if (installed) return;
  const library = require("firebase-admin/firestore");
  const wrap = (proto, method, record) => {
    const original = proto[method];
    if (typeof original !== "function") throw new Error(`The database library has no ${method}: a dry run cannot hold it back.`);
    proto[method] = function dryRunAware(...args) {
      const run = storage.getStore();
      if (!run) return original.apply(this, args);
      return record.call(this, run, ...args);
    };
  };
  for (const method of WRITE_METHODS) {
    wrap(library.DocumentReference.prototype, method, function recorded(run) {
      run.writes.push({ kind: KIND[method], path: pathOf(this), ref: this });
      return Promise.resolve({ writeTime: null });
    });
    // A batch, a transaction and a bulk writer take the reference first, and chain.
    for (const holder of [library.WriteBatch, library.Transaction]) {
      wrap(holder.prototype, method, function recorded(run, ref) {
        run.writes.push({ kind: KIND[method], path: pathOf(ref), ref });
        return this;
      });
    }
    wrap(library.BulkWriter.prototype, method, function recorded(run, ref) {
      run.writes.push({ kind: KIND[method], path: pathOf(ref), ref });
      return Promise.resolve({ writeTime: null });
    });
  }
  wrap(library.CollectionReference.prototype, "add", function recorded(run) {
    const ref = this.doc();
    run.writes.push({ kind: "create", path: pathOf(ref) });
    return Promise.resolve(ref);
  });
  wrap(library.Firestore.prototype, "recursiveDelete", async function recorded(run, ref) {
    const under = typeof ref?.listCollections === "function" ? await documentsUnder(ref) : (await ref.get()).docs.map((entry) => entry.ref.path);
    under.forEach((path) => run.writes.push({ kind: "delete", path }));
  });
  installed = true;
}

/** Runs `fn` with every write recorded instead of made. Gives `{ result, writes }`. */
async function recordInsteadOfWriting(fn) {
  install();
  const run = { writes: [] };
  const result = await storage.run(run, fn);
  // A delete of a document that is not there deletes nothing: it is not counted.
  const writes = [];
  for (const write of run.writes) {
    // eslint-disable-next-line no-await-in-loop
    if (write.kind === "delete" && write.ref && !(await write.ref.get()).exists) continue;
    writes.push({ kind: write.kind, path: write.path });
  }
  return { result, writes };
}

/** Whether a dry run is running in this request. */
const isDryRun = () => Boolean(storage.getStore());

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

module.exports = { recordInsteadOfWriting, isDryRun, countWrites, collectionOf };
