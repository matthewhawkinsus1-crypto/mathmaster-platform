"use strict";

/**
 * THE DISTRICT GUARD, COUNTING ONLY (priorities item 11, step 1;
 * docs/plans/2026-12-10-district-server-enforcement-design.md, option C).
 *
 * NOTHING LOADS THIS YET. No function and no function module requires it
 * (tests/platform/districtGuard.test.mjs holds that), so merging it changes
 * nothing that runs. Attaching it, and starting every function through
 * runWithDistrictRequest, are later steps and the lead's decisions.
 *
 *   runWithDistrictRequest({ district, name }, fn)   run fn as one request of that district
 *   installDistrictGuard({ firestore, classify })    attach once to the database library's own methods
 *   currentRequestSummary()                          the counts of the request now running, or null
 *
 * WHERE IT ATTACHES, the lowest layer, so each operation is seen once
 * (proven against the real library in tests/integration/districtGuard/):
 *   reads    Firestore.prototype.getAll (a DocumentReference's get goes through it),
 *            Query.prototype.get, Transaction.prototype.get and .getAll
 *            (a transaction reads through its own reader, not getAll, and a
 *            transactional query through query._get, not Query.get)
 *   writes   WriteBatch.prototype.set, .update, .create, .delete (a
 *            DocumentReference's own writes, a transaction's, and the bulk
 *            writer's all go through a WriteBatch)
 *   noted    Firestore.prototype.recursiveDelete: its deletes reach
 *            WriteBatch.delete through the bulk writer and are counted as
 *            `recursiveDeleted`, apart from the blind writes
 *   counted  AggregateQuery.prototype._getResponse: every aggregate (count(),
 *            aggregate(), in a transaction or not, explain()) runs through it
 *            once per call. Counted as `aggregateQueries` by collection; its
 *            result is NEVER inspected (it holds no documents). The library
 *            does not export AggregateQuery: the installer passes the class
 *            (`db.collection(name).count().constructor`).
 *
 * WHAT IT COUNTS, per request (see `emptySummary`). A record of a district's
 * collection (classify says so) read at the top level: sameDistrict,
 * otherDistrict, unstamped, or missing; or notSelected, when the read's own
 * projection (a query's select(), getAll's fieldMask) leaves the district
 * field out, so the record comes back without it whatever it holds (the
 * lead's decision of 2026-12-11, docs/plans/2026-12-11-jobs-walk-their-own-district.md). A record under a parent:
 * parentChecked or parentUnchecked, by whether its top-level ancestor was
 * read in this request. A write: writeAfterRead or blindWrite by the same
 * rule; a create apart, as created. Everything else: notADistricts.
 *
 * THE SUMMARY NAMES COLLECTIONS AND COUNTS, NEVER A RECORD'S ID: ids here
 * are student ids. A path is only ever kept with every id replaced.
 *
 * IT NEVER THROWS AND NEVER CHANGES A RESULT. Every bit of its own logic is
 * inside try/catch; a failure counts a guardError and the database call goes
 * on, returning exactly what the library returned.
 */

const { AsyncLocalStorage } = require("node:async_hooks");

const DISTRICT_FIELD = "district";
const storage = new AsyncLocalStorage();
let installed = null;
let outside = { reads: 0, writes: 0, aggregateQueries: 0, guardErrors: 0 };

const emptySummary = (name, district) => ({
  name: String(name ?? ""),
  district: typeof district === "string" && district !== "" ? district : null,
  reads: { byCollection: {}, parentChecked: 0, parentUnchecked: 0 },
  writes: { byCollection: {} },
  notADistricts: 0,
  noDistrict: 0,
  recursiveDeletes: {},
  aggregateQueries: {},
  guardErrors: 0,
});

const segmentsOf = (path) => String(path ?? "").split("/").filter(Boolean);
/** A collection's path with every document id replaced: `grades`, `grades/{id}/responseDetail`. */
const collectionPattern = (segments) => segments.filter((_, index) => index % 2 === 0).join("/{id}/");
/** A document's or collection's path with every document id replaced, for a recursive delete. */
const pathPattern = (segments) => segments.map((segment, index) => (index % 2 === 1 ? "{id}" : segment)).join("/");

const bump = (table, key, field) => {
  if (!table[key]) table[key] = {};
  table[key][field] = (table[key][field] || 0) + 1;
};

/** Run `fn` as one request of `district`. A call inside a request keeps the outer request. */
function runWithDistrictRequest({ district = null, name = "", unknownDistrict = false, awaitingDistrict = false, oneKnown = null, districtUnavailable = null } = {}, fn) {
  if (storage.getStore()) return fn();
  return storage.run({
    summary: emptySummary(name, district),
    unknownDistrict: unknownDistrict === true,
    awaitingDistrict: awaitingDistrict === true && district === null && unknownDistrict !== true,
    // claimRequired on (release R5): this request's own answer to "which is the one known district", so that
    // nothing decided inside it goes by another request's; and the words to refuse with when the districts
    // could not be read for it ("try again"). Null when the wrapper read none.
    oneKnown: oneKnown && typeof oneKnown === "object" ? { district: oneKnown.district ?? null, unavailable: oneKnown.unavailable ?? null } : null,
    districtUnavailable: typeof districtUnavailable === "string" && districtUnavailable !== "" ? districtUnavailable : null,
    readTops: new Set(),
    inRecursiveDelete: false,
  }, fn);
}

/** The counts of the request now running (a copy), or null outside one. */
function currentRequestSummary() {
  const context = storage.getStore();
  return context ? JSON.parse(JSON.stringify(context.summary)) : null;
}

/**
 * The request now running, as { district, name, unknownDistrict }, or null
 * outside one (functions/lib/districtRequest.js reads it). unknownDistrict is
 * true when the caller's sign-in named a district the platform does not have
 * (the district is then null). A first sign-in whose district is not settled
 * yet (functions/lib/districtRequest.js FIRST_SIGN_IN_CALLABLES) also carries
 * awaitingDistrict: true, until settleRequestDistrict; no other request has
 * the key.
 */
function currentRequestIdentity() {
  const context = storage.getStore();
  if (!context) return null;
  const identity = { district: context.summary.district, name: context.summary.name, unknownDistrict: context.unknownDistrict === true };
  return context.awaitingDistrict ? { ...identity, awaitingDistrict: true } : identity;
}

/**
 * What the wrapper read for the request now running, with claimRequired on (release R5): its own one known
 * district, `oneKnown` ({ district, unavailable }), and the "try again" words, `districtUnavailable`, when the
 * districts could not be read for it. Null outside a request and for one the wrapper handed neither.
 */
function currentRequestOwnAnswer() {
  const context = storage.getStore();
  if (!context || (!context.oneKnown && !context.districtUnavailable)) return null;
  return { oneKnown: context.oneKnown, districtUnavailable: context.districtUnavailable };
}

/**
 * A request that began with no district (a callable before sign-in) is given
 * the district it turns out to be in, once: the PIN sign-in, from the roster
 * record of the student it signs in; a first sign-in awaiting its district,
 * from the caller's own staff record or roster row. A request that already has a district,
 * or whose district could not be worked out, keeps what it has. Answers
 * whether it was set. Outside any request it does nothing.
 */
function settleRequestDistrict(district) {
  const context = storage.getStore();
  if (!context || context.unknownDistrict || context.summary.district !== null) return false;
  if (typeof district !== "string" || district === "") return false;
  context.summary.district = district;
  context.awaitingDistrict = false;
  return true;
}

/** What was read or written outside any request, process-wide (a copy). */
function outsideAnyRequest() {
  return { ...outside };
}

const guardError = () => {
  const context = storage.getStore();
  if (context) context.summary.guardErrors += 1;
  else outside.guardErrors += 1;
};
/** Run the guard's own logic; nothing it does may reach the caller. */
const safely = (work) => {
  try {
    work();
  } catch {
    try {
      guardError();
    } catch {
      // Nothing more to do: the database call goes on regardless.
    }
  }
};

/**
 * Whether a read's own projection leaves the district field out: a query's
 * select() (the library keeps it as `_queryOptions.projection.fields`, each
 * a `{ fieldPath }`; select() with nothing keeps only `__name__`), or the
 * `fieldMask` of getAll's last argument (names or FieldPaths). `target` is the
 * query a Query.get runs on, or what a transaction's get was given.
 */
const fieldName = (field) => (typeof field === "string" ? field : String(field?.formattedName ?? field?.fieldPath ?? field));
const leavesOutDistrict = (target, args) => {
  const projection = target?._queryOptions?.projection;
  if (projection && Array.isArray(projection.fields)) return !projection.fields.some((field) => fieldName(field) === DISTRICT_FIELD);
  const last = args[args.length - 1];
  const mask = last && typeof last === "object" && !("path" in last) ? last.fieldMask : undefined;
  if (Array.isArray(mask)) return !mask.some((field) => fieldName(field) === DISTRICT_FIELD);
  return false;
};

/** One document read. `snapshot` is a DocumentSnapshot (or anything with ref, exists and get). */
const observeDocument = (context, snapshot, masked = false) => {
  const segments = segmentsOf(snapshot?.ref?.path);
  if (segments.length < 2) return;
  const { summary } = context;
  if (!installed.classify(segments[0])) {
    summary.notADistricts += 1;
    return;
  }
  if (summary.district === null) {
    summary.noDistrict += 1;
    return;
  }
  const top = `${segments[0]}/${segments[1]}`;
  if (segments.length > 2) {
    summary.reads[context.readTops.has(top) ? "parentChecked" : "parentUnchecked"] += 1;
    return;
  }
  context.readTops.add(top);
  if (!snapshot.exists) {
    bump(summary.reads.byCollection, segments[0], "missing");
    return;
  }
  if (masked) {
    bump(summary.reads.byCollection, segments[0], "notSelected");
    return;
  }
  const held = snapshot.get(DISTRICT_FIELD);
  bump(summary.reads.byCollection, segments[0], held === undefined || held === null ? "unstamped" : held === summary.district ? "sameDistrict" : "otherDistrict");
};

/** A read's result: a DocumentSnapshot, a QuerySnapshot, or an array of DocumentSnapshots. */
const observeRead = (result, masked = false) => {
  const context = storage.getStore();
  const snapshots = Array.isArray(result) ? result : Array.isArray(result?.docs) ? result.docs : result ? [result] : [];
  if (!context) {
    outside.reads += snapshots.length;
    return;
  }
  snapshots.forEach((snapshot) => safely(() => observeDocument(context, snapshot, masked)));
};

const observeWrite = (kind, ref) => {
  const context = storage.getStore();
  if (!context) {
    outside.writes += 1;
    return;
  }
  const segments = segmentsOf(ref?.path);
  if (segments.length < 2) return;
  const { summary } = context;
  if (!installed.classify(segments[0])) {
    summary.notADistricts += 1;
    return;
  }
  if (summary.district === null) {
    summary.noDistrict += 1;
    return;
  }
  const collection = collectionPattern(segments);
  if (context.inRecursiveDelete && kind === "delete") bump(summary.writes.byCollection, collection, "recursiveDeleted");
  else if (kind === "create") bump(summary.writes.byCollection, collection, "created");
  else bump(summary.writes.byCollection, collection, context.readTops.has(`${segments[0]}/${segments[1]}`) ? "writeAfterRead" : "blindWrite");
};

/**
 * One aggregate query run. Its collection is read from the query it was made
 * from (the library's own query options: parentPath, collectionId,
 * allDescendants, held by the emulator suite); a collection group is
 * `*\/name`. The result is never looked at.
 */
const observeAggregate = (aggregateQuery) => {
  const context = storage.getStore();
  if (!context) {
    outside.aggregateQueries += 1;
    return;
  }
  const options = aggregateQuery?._query?._queryOptions;
  const parent = Array.isArray(options?.parentPath?.segments) ? options.parentPath.segments : [];
  const collectionId = String(options?.collectionId ?? "");
  if (!collectionId) throw new Error("An aggregate query whose collection cannot be told.");
  const { summary } = context;
  const top = options.allDescendants ? collectionId : (parent[0] ?? collectionId);
  if (!installed.classify(top)) {
    summary.notADistricts += 1;
    return;
  }
  const key = options.allDescendants ? `*/${collectionId}` : collectionPattern([...parent, collectionId, "-"]);
  summary.aggregateQueries[key] = (summary.aggregateQueries[key] || 0) + 1;
};

const READS = [["Firestore", "getAll"], ["Query", "get"], ["Transaction", "get"], ["Transaction", "getAll"]];
const WRITES = [["WriteBatch", "set"], ["WriteBatch", "update"], ["WriteBatch", "create"], ["WriteBatch", "delete"]];

/**
 * Attach to the database library's classes (the exports of
 * @google-cloud/firestore, which firebase-admin/firestore re-exports). Once:
 * a second call changes nothing and answers false. `classify(collection)` is
 * true for a top-level collection whose records are a district's.
 */
function installDistrictGuard({ firestore, classify, aggregateQuery } = {}) {
  if (installed) return false;
  if (!firestore || typeof classify !== "function") throw new Error("installDistrictGuard needs the database library's classes and a classify function.");
  if (typeof aggregateQuery !== "function") throw new Error("installDistrictGuard needs the library's AggregateQuery class (it is not exported: db.collection(name).count().constructor).");
  const originals = [];
  const classes = { ...firestore, AggregateQuery: aggregateQuery };
  const replace = (className, method, wrapper) => {
    const proto = classes[className]?.prototype;
    if (!proto || typeof proto[method] !== "function") throw new Error(`The database library has no ${className}.prototype.${method}: the guard cannot attach.`);
    const original = proto[method];
    originals.push([proto, method, original]);
    proto[method] = wrapper(original);
  };
  installed = { classify: (collection) => classify(collection) === true, originals };
  try {
    attachAll(replace);
  } catch (error) {
    // Never attached in part: put back everything this call changed.
    originals.reverse().forEach(([proto, method, original]) => { proto[method] = original; });
    installed = null;
    throw error;
  }
  return true;
}

/** Every method the guard attaches to, through `replace`. */
function attachAll(replace) {
  READS.forEach(([className, method]) => replace(className, method, (original) => function guardedRead(...args) {
    let masked = false;
    safely(() => { masked = leavesOutDistrict(className === "Query" ? this : args[0], args); });
    const result = original.apply(this, args);
    if (!result || typeof result.then !== "function") return result;
    return result.then((value) => {
      safely(() => observeRead(value, masked));
      return value;
    });
  }));
  WRITES.forEach(([className, method]) => replace(className, method, (original) => function guardedWrite(...args) {
    safely(() => observeWrite(method, args[0]));
    return original.apply(this, args);
  }));
  replace("AggregateQuery", "_getResponse", (original) => function guardedAggregate(...args) {
    safely(() => observeAggregate(this));
    return original.apply(this, args);
  });
  replace("Firestore", "recursiveDelete", (original) => function guardedRecursiveDelete(...args) {
    const context = storage.getStore();
    if (!context) return original.apply(this, args);
    safely(() => {
      const pattern = pathPattern(segmentsOf(args[0]?.path));
      context.summary.recursiveDeletes[pattern] = (context.summary.recursiveDeletes[pattern] || 0) + 1;
    });
    // Its deletes run inside a context that says so, sharing this request's counts.
    return storage.run({ ...context, inRecursiveDelete: true }, () => original.apply(this, args));
  });
}

/** TESTS ONLY: take the guard off and forget every count. */
function uninstallDistrictGuardForTest() {
  if (installed) installed.originals.reverse().forEach(([proto, method, original]) => { proto[method] = original; });
  installed = null;
  outside = { reads: 0, writes: 0, aggregateQueries: 0, guardErrors: 0 };
}

/** The classify the guard is meant to run with: placeIsStamped, the writers' own rule (functions/shared/districtTenancy.mjs). */
async function loadDistrictClassify() {
  const { placeIsStamped } = await import("../shared/districtTenancy.mjs");
  return (collection) => placeIsStamped(collection);
}

module.exports = {
  DISTRICT_FIELD,
  currentRequestIdentity,
  currentRequestOwnAnswer,
  currentRequestSummary,
  installDistrictGuard,
  loadDistrictClassify,
  outsideAnyRequest,
  runWithDistrictRequest,
  settleRequestDistrict,
  uninstallDistrictGuardForTest,
};
