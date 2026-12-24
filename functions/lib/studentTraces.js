"use strict";

/*
 * WHERE STUDENTS ARE STILL NAMED, read only (the connectors lane's ask of 2026-12-13, for the purge's --verify step;
 * the deletion suite's own search, tests/integration/studentDeletion, made a library so both use one).
 *
 *   const { findStudentTraces } = require("functions/lib/studentTraces.js");
 *   const { byCollection, places, read } = await findStudentTraces({ db, traces, names, includeKept, collections });
 *
 *   traces       what names a student: their ids, district numbers, emails, Google uids, player keys (and names, if
 *                the caller has them). Matched in a document's path or stored data, ignoring case. Each must be at
 *                least 4 characters, so a short name cannot match half the database.
 *   includeKept  false (the default): the records a deletion keeps unless asked (KEPT_COLLECTIONS) are not reported.
 *                true: they are, as after a purge that deleted them too.
 *   collections  null (the default): every top-level collection. Or a list of top-level collection names.
 *
 * GIVES { byCollection: { [collection]: count }, places, read, byName, namePlaces }: the collection is named as the deletion's counts
 * name it (functions/lib/dryRunWrites.js collectionOf); `places` are the documents' paths, which NAME STUDENTS:
 * keep them in memory or in a private place, never in output; `read` is how many documents were read.
 *
 * COST: it reads EVERY document of the collections it walks, once, subcollections and documents under a parent
 * that no longer exists included. On the whole database that is one read per document stored. It writes nothing.
 */
const { collectionOf } = require("./dryRunWrites");
const { severalAtOnce, newGate } = require("./severalAtOnce");
const { KEPT_RECORD_COLLECTIONS, WHO_DID_WHAT, idsThatHold, holdsWhole, idIsKeptIn, pathReadsBothWays } = require("./studentKeptRecords");

/** The most calls waiting on the database at a time, documents asked for in one call, and collections walked at a time. */
const READS_AT_ONCE = 60;
const GROUP = 100;
const COLLECTIONS_AT_ONCE = 6;
/**
 * The records a deletion keeps, still naming the student, unless the district asks for them too, by top-level
 * collection: the deletion's own list, but for the audit log, whose entries are always kept without the student.
 */
const KEPT_COLLECTIONS = Object.freeze(KEPT_RECORD_COLLECTIONS.filter((name) => name !== "adminAuditLog"));
const MIN_TRACE_LENGTH = 4;

function tracesFrom(traces) {
  if (!Array.isArray(traces) || !traces.length) throw new Error("findStudentTraces needs the traces to look for (ids, numbers, emails).");
  const checked = [...new Set(traces.map((trace) => String(trace ?? "").trim().toLowerCase()))];
  if (checked.some((trace) => trace.length < MIN_TRACE_LENGTH)) {
    throw new Error(`Each trace must be at least ${MIN_TRACE_LENGTH} characters, so that it cannot match most of the database.`);
  }
  return checked;
}

const NUMBER_FIELDS = /(^|[a-z_])(id|ids|sis|number|student)$/i;
/** Whether a document names any of `lookFor`: in its path, a field name or a stored value, at any depth. */
function documentNames(path, data, lookFor, rules = {}) {
  const inText = (value) => {
    const text = value.toLowerCase();
    return lookFor.some((trace) => holdsWhole(text, trace, rules));
  };
  const walk = (value, field) => {
    if (typeof value === "string") {
      if (inText(value)) return true;
      // A record kept as JSON text: its numbers are read as numbers below, never as words.
      return false;
    }
    if (typeof value === "number") return NUMBER_FIELDS.test(field) && lookFor.includes(String(value));
    if (Array.isArray(value)) return value.some((entry) => walk(entry, field));
    if (!value || typeof value !== "object") return false;
    if (typeof value.path === "string" && typeof value.firestore === "object") return inText(value.path);
    return Object.entries(value).some(([name, entry]) => inText(name) || walk(entry, name));
  };
  return inText(path) || walk(data, "");
}

/** The fields that hold a district number, or a list of them; `cells` of a TEAMS record is keyed by it. */
const DISTRICT_NUMBER_FIELD = /^(sis|sisStudentIds?|districtId|previousKeepSisStudentId|previousSisStudentId|exportId|selectedAtSend|sentTo|unexpectedDistrictIds|testDistrictIds)$/;
const isMap = (value) => Boolean(value) && typeof value === "object" && [Object.prototype, null].includes(Object.getPrototypeOf(value));
/**
 * A document's data without the district numbers that are a staying student's own, though a planned student's id is the
 * same (`numbersOfOthers`: { [id]: the ids of the students whose number it is }): only in a field of district numbers, and
 * only where what holds it names that student, or nobody. The very same data when there is none.
 */
function withoutNumbersOfOthers(path, data, numbersOfOthers) {
  const parts = path.split("/");
  const owns = (value, owner) => {
    const holders = Object.hasOwn(numbersOfOthers, String(value)) ? numbersOfOthers[String(value)] : null;
    return Boolean(holders) && (!owner || holders.includes(owner));
  };
  const ownerOf = (value, otherwise) => String(value.studentId ?? value.keepStudentId ?? value.keepId ?? "") || otherwise;
  const walk = (value, field, owner) => {
    if (typeof value === "string" || typeof value === "number") {
      if (DISTRICT_NUMBER_FIELD.test(field) && owns(value, owner)) return "";
      // A copy of TEAMS's page, or a merge's snapshot: a record kept as JSON text.
      if (typeof value === "string" && /^[[{]/.test(value)) {
        try {
          const read = JSON.parse(value);
          const next = walk(read, field, owner);
          return next === read ? value : JSON.stringify(next);
        } catch {
          return value;
        }
      }
      return value;
    }
    if (Array.isArray(value)) {
      // The compact row of a copy: [number, our id or the number, ...].
      const row = field === "cells" && value.length > 2 && !value.some((entry) => typeof entry === "object" && entry !== null);
      const next = value.map((entry, index) => (row && index < 2 && owns(entry, "") ? "" : walk(entry, field, owner)));
      return next.some((entry, index) => entry !== value[index]) ? next : value;
    }
    if (!isMap(value)) return value;
    const whose = ownerOf(value, owner);
    // A snapshot keeps a field as { value }.
    const entries = Object.entries(value).map(([key, entry]) => [field === "cells" && owns(key, whose) ? "" : key, walk(entry, key === "value" ? field : key, whose), key, entry]);
    return entries.some(([key, entry, was, had]) => key !== was || entry !== had) ? Object.fromEntries(entries.map(([key, entry]) => [key, entry])) : value;
  };
  const top = parts[0] === "grades" ? parts[1] : (parts[0] === "adminAuditLog" ? String(data.target ?? "") : "");
  return walk(data, "", top);
}

// Who made an entry in the administrators' log is never the student: the deletion leaves those fields as they are.
const inTheLog = (ref) => ref.path.startsWith("adminAuditLog/");
const searched = (ref, data) => (inTheLog(ref) ? Object.fromEntries(Object.entries(data).filter(([field]) => !WHO_DID_WHAT.includes(field))) : data);

/** Whether a document is one of `accounts`' own: kept under their id, or saying it is theirs. */
const isTheirs = (path, data, accounts) => path.split("/").some((part) => part.split("__").some((id) => accounts.has(id))) || accounts.has(String(data?.studentId ?? ""));

/**
 * `traces`: what only a planned student has (ids, addresses, numbers, player keys). `names`: whole names, counted apart.
 * `combined`: { accounts, details }: older accounts combined into a planned student stay, and hold the same person's
 * details; in those accounts' own records `details` (some of `traces`) and names are not counted. An id of theirs is.
 * `numbers`: which of `traces` and `names` are district numbers without the zeros they start with: found with any zeros.
 * `numbersOfOthers`: { [id]: ids of staying students whose own district number is the same }. A document that holds the id
 * only there is counted apart (`numberPlaces`).
 * `ids`: which of `traces` are students' ids, as they are written. In the administrators' log one that stands only in what
 * somebody wrote is counted apart (`textPlaces`), as a deletion leaves it: it may be a word, or somebody's name.
 */
async function findStudentTraces({ db, traces, names: wholeNames = [], includeKept = false, collections = null, combined = {}, ids = [], numbers = [], numbersOfOthers = {} } = {}) {
  if (!db || typeof db.collection !== "function") throw new Error("findStudentTraces needs a Firestore instance (db).");
  const lookFor = tracesFrom(traces);
  if (collections !== null && (!Array.isArray(collections) || collections.some((name) => typeof name !== "string" || !name || name.includes("/")))) {
    throw new Error("collections must be a list of top-level collection names, or null for all of them.");
  }
  const zeros = new Set(numbers.map(String));
  const lookForNames = wholeNames.length ? tracesFrom(wholeNames) : [];
  const accounts = new Set((combined.accounts || []).map(String));
  const details = new Set((combined.details || []).map((value) => String(value).trim().toLowerCase()));
  const inTheirs = lookFor.filter((trace) => !details.has(trace));
  // The ids of the students who are here: one that holds a planned id ("zz-7731-2") is not a trace of it.
  const others = [...new Set([...(await idsThatHold(db, lookFor)).values()].flat())].filter((id) => !lookFor.includes(id));
  const idTraces = new Set(ids.map((id) => String(id).toLowerCase()));
  const notIds = lookFor.filter((trace) => !idTraces.has(trace));
  // Whether an entry of the log names an id only in what somebody wrote.
  const onlyInText = (ref, data, whole) => inTheLog(ref) && idTraces.size > 0
    && !documentNames(ref.path, {}, lookFor, { others, numbers: zeros }) && !(notIds.length && documentNames(ref.path, data, notIds, { notAnAddress: true, numbers: zeros }))
    && !ids.some((id) => idIsKeptIn(whole, String(id), others));
  const byCollection = {};
  const textPlaces = [];
  const numberPlaces = [];
  const places = [];
  const byName = {};
  const namePlaces = [];
  let read = 0;
  // Several documents at a time, and no more than that however deep they lie.
  const gate = newGate(READS_AT_ONCE);
  const look = (snapshot) => {
    read += 1;
    if (!snapshot.exists) return;
    const { ref } = snapshot;
    const name = collectionOf(ref.path);
    const data = searched(ref, snapshot.data());
    const theirs = accounts.size > 0 && isTheirs(ref.path, data, accounts);
    if (documentNames(ref.path, data, theirs ? inTheirs : lookFor, { others, notAnAddress: inTheLog(ref), numbers: zeros })) {
      const rest = Object.keys(numbersOfOthers).length ? withoutNumbersOfOthers(ref.path, data, numbersOfOthers) : data;
      if (rest !== data && !documentNames(ref.path, rest, theirs ? inTheirs : lookFor, { others, notAnAddress: inTheLog(ref), numbers: zeros })) numberPlaces.push(ref.path);
      else if (onlyInText(ref, data, snapshot.data())) textPlaces.push(ref.path);
      else {
        byCollection[name] = (byCollection[name] || 0) + 1;
        places.push(ref.path);
      }
    } else if (!theirs && lookForNames.length && documentNames(ref.path, data, lookForNames, { numbers: zeros })) {
      byName[name] = (byName[name] || 0) + 1;
      namePlaces.push(ref.path);
    } else if (inTheLog(ref) && ids.some((id) => pathReadsBothWays(data, String(id), others))) textPlaces.push(ref.path);
  };
  const walk = async (collection) => {
    // listDocuments also gives a document that does not exist but has subcollections under it.
    const refs = await gate(() => collection.listDocuments());
    // A group is read, looked at and let go before the next, so a large collection is never held whole.
    for (let start = 0; start < refs.length; start += GROUP) {
      const group = refs.slice(start, start + GROUP);
      // eslint-disable-next-line no-await-in-loop
      const [, below] = await Promise.all([
        gate(() => db.getAll(...group)).then((snapshots) => snapshots.forEach(look)),
        Promise.all(group.map((ref) => gate(() => ref.listCollections()))),
      ]);
      // eslint-disable-next-line no-await-in-loop
      await Promise.all(below.flat().map(walk));
    }
  };
  const tops = (collections === null ? await db.listCollections() : collections.map((name) => db.collection(name)))
    .filter((top) => includeKept || !KEPT_COLLECTIONS.includes(top.id));
  await severalAtOnce(tops, COLLECTIONS_AT_ONCE, walk);
  return { byCollection, places: places.sort(), read, byName, namePlaces: namePlaces.sort(), textPlaces: textPlaces.sort(), numberPlaces: numberPlaces.sort() };
}

module.exports = { KEPT_COLLECTIONS, MIN_TRACE_LENGTH, findStudentTraces };
