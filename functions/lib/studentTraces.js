"use strict";

/*
 * WHERE STUDENTS ARE STILL NAMED, read only (the connectors lane's ask of 2026-12-13, for the purge's --verify step;
 * the deletion suite's own search, tests/integration/studentDeletion, made a library so both use one).
 *
 *   const { findStudentTraces } = require("functions/lib/studentTraces.js");
 *   const { byCollection, places, read } = await findStudentTraces({ db, traces, includeKept, collections });
 *
 *   traces       what names a student: their ids, district numbers, emails, Google uids, player keys (and names, if
 *                the caller has them). Matched in a document's path or stored data, ignoring case. Each must be at
 *                least 4 characters, so a short name cannot match half the database.
 *   includeKept  false (the default): the records a deletion keeps unless asked (KEPT_COLLECTIONS) are not reported.
 *                true: they are, as after a purge that deleted them too.
 *   collections  null (the default): every top-level collection. Or a list of top-level collection names.
 *
 * GIVES { byCollection: { [collection]: count }, places, read }: the collection is named as the deletion's counts
 * name it (functions/lib/dryRunWrites.js collectionOf); `places` are the documents' paths, which NAME STUDENTS:
 * keep them in memory or in a private place, never in output; `read` is how many documents were read.
 *
 * COST: it reads EVERY document of the collections it walks, once, subcollections and documents under a parent
 * that no longer exists included. On the whole database that is one read per document stored. It writes nothing.
 */
const { collectionOf } = require("./dryRunWrites");
const { KEPT_RECORD_COLLECTIONS } = require("./studentKeptRecords");

/** The records a deletion keeps unless the district asks for them too, by top-level collection: the deletion's own list. */
const KEPT_COLLECTIONS = Object.freeze([...KEPT_RECORD_COLLECTIONS]);
const MIN_TRACE_LENGTH = 4;

function tracesFrom(traces) {
  if (!Array.isArray(traces) || !traces.length) throw new Error("findStudentTraces needs the traces to look for (ids, numbers, emails).");
  const checked = [...new Set(traces.map((trace) => String(trace ?? "").trim().toLowerCase()))];
  if (checked.some((trace) => trace.length < MIN_TRACE_LENGTH)) {
    throw new Error(`Each trace must be at least ${MIN_TRACE_LENGTH} characters, so that it cannot match most of the database.`);
  }
  return checked;
}

async function findStudentTraces({ db, traces, includeKept = false, collections = null } = {}) {
  if (!db || typeof db.collection !== "function") throw new Error("findStudentTraces needs a Firestore instance (db).");
  const lookFor = tracesFrom(traces);
  if (collections !== null && (!Array.isArray(collections) || collections.some((name) => typeof name !== "string" || !name || name.includes("/")))) {
    throw new Error("collections must be a list of top-level collection names, or null for all of them.");
  }
  const names = (text) => lookFor.some((trace) => text.toLowerCase().includes(trace));
  const byCollection = {};
  const places = [];
  let read = 0;
  const walk = async (collection) => {
    // listDocuments also gives a document that does not exist but has subcollections under it.
    for (const ref of await collection.listDocuments()) {
      // eslint-disable-next-line no-await-in-loop
      const snapshot = await ref.get();
      read += 1;
      if (snapshot.exists && names(`${ref.path} ${JSON.stringify(snapshot.data())}`)) {
        const name = collectionOf(ref.path);
        byCollection[name] = (byCollection[name] || 0) + 1;
        places.push(ref.path);
      }
      // eslint-disable-next-line no-await-in-loop
      for (const sub of await ref.listCollections()) await walk(sub);
    }
  };
  const tops = collections === null ? await db.listCollections() : collections.map((name) => db.collection(name));
  for (const top of tops) {
    if (!includeKept && KEPT_COLLECTIONS.includes(top.id)) continue;
    // eslint-disable-next-line no-await-in-loop
    await walk(top);
  }
  return { byCollection, places: places.sort(), read };
}

module.exports = { KEPT_COLLECTIONS, MIN_TRACE_LENGTH, findStudentTraces };
