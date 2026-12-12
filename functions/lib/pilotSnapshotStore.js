"use strict";

/**
 * THE PILOT REPORT'S STORED RECORDS (docs/plans/2026-12-11-pilot-results-report-design.md,
 * sections 5 and 11; the lead's yes of 2026-12-12).
 *
 *   districts/{district}/pilots/{pilot}                      the pilot: its weeks, classes, targets
 *   districts/{district}/pilots/{pilot}/weeks/{weekKey}      one ended week, written once
 *   districts/{district}/pilots/{pilot}/keys/students        the map from a student's id to their number
 *
 * A week's document names no student: each student on it is a random number
 * given them for this pilot (not given in id order, which would give the ids
 * back). The map from ids to numbers is one document beside the weeks. So a
 * week holds PSEUDONYMOUS membership until the student is forgotten.
 *
 * FORGETTING REALLY FORGETS (decision D4): forgetStudent removes the
 * student's number from every week's lists and their entry from the map, in
 * one transaction. Each week also stores, per class, how many were enrolled
 * and active (enrolledCount, activeCount); those counts are history and stay
 * as they were, so every printed figure (rounded on print) stays as it was.
 * A student whose record (grades/{id}) is gone or marked for permanent
 * deletion is not written into a new week.
 *
 * LOADED BY NOTHING, and every write is:
 *   - DRY RUN unless `execute: true` (it answers what it would write);
 *   - REFUSED unless the district's pilotReport switch is on (off for every
 *     district: functions/shared/districtFeatures.mjs);
 *   - a week is CREATE-ONLY: a second write of the same week is refused, so a
 *     past week is never rewritten and its export is the same whenever it is made.
 *
 * Nothing here is run against a real project by the lane that wrote it.
 */

const crypto = require("node:crypto");

const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const NUMBER_LIMIT = 2 ** 31 - 1;
const STUDENT_DELETION_MARK = "permanentDeletionStartedAt"; // functions/shared/studentDeletionMark.mjs
const WEEK_KEY = /^\d{4}-\d{2}-\d{2}$/;

const text = (value) => (typeof value === "string" || typeof value === "number" ? String(value).trim() : "");

class PilotStoreRefusal extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
}

let gateModule = null;
async function gate() {
  if (!gateModule) gateModule = await import("../shared/districtFeatureGate.mjs");
  return gateModule;
}

const pilotPath = (district, pilotId) => {
  if (!ID.test(text(district))) throw new PilotStoreRefusal("invalid-argument", "A pilot record needs its district's id.");
  if (!ID.test(text(pilotId))) throw new PilotStoreRefusal("invalid-argument", "A pilot needs an id of lowercase letters, numbers and dashes.");
  return `districts/${district}/pilots/${pilotId}`;
};
const weekPath = (district, pilotId, week) => {
  if (!WEEK_KEY.test(text(week))) throw new PilotStoreRefusal("invalid-argument", "A week is a Monday date (YYYY-MM-DD).");
  pilotPath(district, pilotId);
  return `districts/${district}/pilots/${pilotId}/weeks/${week}`;
};
const keysPath = (district, pilotId) => { pilotPath(district, pilotId); return `districts/${district}/pilots/${pilotId}/keys/students`; };

async function requireSwitchOn(district) {
  const { districtFeatureOnFor } = await gate();
  let on = false;
  try {
    on = districtFeatureOnFor("pilotReport", district);
  } catch {
    on = false;
  }
  if (!on) throw new PilotStoreRefusal("failed-precondition", "The pilot report is not turned on for this district. Nothing was written.");
}

/** A random number for a student, unused in this pilot. */
const randomNumber = (taken) => {
  for (;;) {
    const number = crypto.randomInt(1, NUMBER_LIMIT);
    if (!taken.has(number)) return number;
  }
};

/**
 * A week as stored: every student id replaced by their number in `keyMap`
 * ({ keys: { id: n } }); a new id is given a random unused number. Each
 * class keeps its counts (enrolledCount, activeCount). Pure but for the
 * random numbers (`numberFor` may be passed). Answers the stored week, the
 * map after, and the ids that were new.
 */
function weekForStorage(snapshot, keyMap = {}, numberFor = randomNumber) {
  const keys = { ...(keyMap.keys || {}) };
  const taken = new Set(Object.values(keys));
  const ids = new Set();
  Object.values(snapshot.classes || {}).forEach((entry) => [...(entry.members || []), ...(entry.active || [])].forEach((id) => ids.add(text(id))));
  const added = [...ids].filter((id) => !Object.hasOwn(keys, id)).sort();
  added.forEach((id) => { keys[id] = numberFor(taken); taken.add(keys[id]); });
  const numbers = (list) => (list || []).map((id) => keys[text(id)]).sort((left, right) => left - right);
  const classes = Object.fromEntries(Object.keys(snapshot.classes || {}).sort().map((classId) => {
    const entry = snapshot.classes[classId];
    const members = numbers(entry.members);
    const active = numbers(entry.active);
    return [classId, {
      enrolledCount: Number.isInteger(entry.enrolledCount) ? entry.enrolledCount : members.length,
      activeCount: Number.isInteger(entry.activeCount) ? entry.activeCount : active.length,
      members, active, assignmentsDue: entry.assignmentsDue || [],
    }];
  }));
  return { stored: { schemaVersion: snapshot.schemaVersion, week: snapshot.week, classes }, keyMap: { keys }, added };
}

/** A stored week read back: numbers to ids through the map. A number with no id (none, once forgotten) is left out; the counts are as stored. */
function weekFromStorage(stored, keyMap = {}) {
  const idOf = new Map(Object.entries(keyMap.keys || {}).map(([id, n]) => [n, id]));
  const ids = (list) => (list || []).map((n) => idOf.get(n)).filter(Boolean).sort();
  const classes = Object.fromEntries(Object.entries(stored.classes || {}).map(([classId, entry]) => [
    classId,
    { enrolledCount: entry.enrolledCount, activeCount: entry.activeCount, members: ids(entry.members), active: ids(entry.active), assignmentsDue: entry.assignmentsDue || [] },
  ]));
  return { schemaVersion: stored.schemaVersion, week: stored.week, classes };
}

/** The snapshot less students whose record is gone or marked for permanent deletion; their counts drop with them. */
function withoutDeleted(snapshot, live) {
  const classes = Object.fromEntries(Object.entries(snapshot.classes || {}).map(([classId, entry]) => {
    const members = (entry.members || []).filter((id) => live.has(text(id)));
    const active = (entry.active || []).filter((id) => live.has(text(id)));
    return [classId, { ...entry, enrolledCount: members.length, activeCount: active.length, members, active }];
  }));
  return { ...snapshot, classes };
}
const idsOf = (snapshot) => [...new Set(Object.values(snapshot.classes || {}).flatMap((entry) => [...(entry.members || []), ...(entry.active || [])].map(text)))].sort();
const liveIds = (ids, rows) => new Set(ids.filter((_, index) => rows[index].exists && !rows[index].data()?.[STUDENT_DELETION_MARK]));

/** Store one ended week (buildWeekSnapshot's document), once. */
async function writeWeekSnapshot({ db, district, pilotId, snapshot, execute = false } = {}) {
  if (!db) throw new Error("writeWeekSnapshot needs a database.");
  const path = weekPath(district, pilotId, snapshot?.week);
  await requireSwitchOn(district);
  const keysRef = db.doc(`districts/${district}/pilots/${pilotId}/keys/students`);
  const weekRef = db.doc(`districts/${district}/pilots/${pilotId}/weeks/${snapshot.week}`);
  const ids = idsOf(snapshot);
  const rowRefs = ids.map((id) => db.doc(`grades/${id}`));
  if (!execute) {
    const [keysSnapshot, weekSnapshot, ...rows] = await Promise.all([keysRef.get(), weekRef.get(), ...rowRefs.map((ref) => ref.get())]);
    if (weekSnapshot.exists) throw new PilotStoreRefusal("already-exists", `Week ${snapshot.week} is already stored. Nothing was written.`);
    const plan = weekForStorage(withoutDeleted(snapshot, liveIds(ids, rows)), keysSnapshot.exists ? keysSnapshot.data() : {});
    return { written: false, path, stored: plan.stored, newStudents: plan.added.length };
  }
  return db.runTransaction(async (transaction) => {
    const [keysSnapshot, weekSnapshot, ...rows] = await transaction.getAll(keysRef, weekRef, ...rowRefs);
    if (weekSnapshot.exists) throw new PilotStoreRefusal("already-exists", `Week ${snapshot.week} is already stored. Nothing was written.`);
    const plan = weekForStorage(withoutDeleted(snapshot, liveIds(ids, rows)), keysSnapshot.exists ? keysSnapshot.data() : {});
    transaction.create(weekRef, { ...plan.stored, district, pilotId });
    transaction.set(keysRef, { district, pilotId, ...plan.keyMap });
    return { written: true, path, stored: plan.stored, newStudents: plan.added.length };
  });
}

/** The stored weeks of a pilot, read back with ids: { [weekKey]: snapshot }. Weeks with none are left out. */
async function readWeekSnapshots({ db, district, pilotId, weeks = [] } = {}) {
  keysPath(district, pilotId);
  const keysSnapshot = await db.doc(`districts/${district}/pilots/${pilotId}/keys/students`).get();
  const keyMap = keysSnapshot.exists ? keysSnapshot.data() : {};
  const found = {};
  for (const week of weeks) {
    weekPath(district, pilotId, week);
    // eslint-disable-next-line no-await-in-loop
    const stored = await db.doc(`districts/${district}/pilots/${pilotId}/weeks/${week}`).get();
    if (stored.exists) found[week] = weekFromStorage(stored.data(), keyMap);
  }
  return found;
}

/**
 * Forget a student: in one transaction, their number leaves every stored
 * week's lists and their entry leaves the map. The weeks' counts stay as
 * they were (history), so every printed figure stays as it was. Answers
 * whether the pilot held them and in how many weeks. Which deletion rule
 * calls this is the owner's.
 */
async function forgetStudent({ db, district, pilotId, studentId, execute = false } = {}) {
  const id = text(studentId);
  if (!id) throw new PilotStoreRefusal("invalid-argument", "Which student?");
  keysPath(district, pilotId);
  const keysRef = db.doc(`districts/${district}/pilots/${pilotId}/keys/students`);
  const weeksRef = db.collection(`districts/${district}/pilots/${pilotId}/weeks`);
  const plan = async (read) => {
    const [keysSnapshot, weeks] = await Promise.all([read(keysRef), read(weeksRef)]);
    const keyMap = keysSnapshot.exists ? keysSnapshot.data() : {};
    if (!Object.hasOwn(keyMap.keys || {}, id)) return { held: false, keyMap, holding: [] };
    const number = keyMap.keys[id];
    const holding = weeks.docs.filter((week) => Object.values(week.data().classes || {})
      .some((entry) => (entry.members || []).includes(number) || (entry.active || []).includes(number)));
    return { held: true, keyMap, number, holding };
  };
  if (!execute) {
    const { held, holding } = await plan((ref) => ref.get());
    return { forgotten: false, held, weeks: holding.length };
  }
  return db.runTransaction(async (transaction) => {
    const { held, keyMap, number, holding } = await plan((ref) => transaction.get(ref));
    if (!held) return { forgotten: false, held: false, weeks: 0 };
    holding.forEach((week) => {
      const classes = Object.fromEntries(Object.entries(week.data().classes || {}).map(([classId, entry]) => [classId, {
        ...entry,
        members: (entry.members || []).filter((n) => n !== number),
        active: (entry.active || []).filter((n) => n !== number),
      }]));
      transaction.update(week.ref, { classes });
    });
    const { [id]: _removed, ...keys } = keyMap.keys;
    transaction.set(keysRef, { ...keyMap, keys });
    return { forgotten: true, held: true, weeks: holding.length };
  });
}

const PILOT_RECORD_FIELDS = Object.freeze(["firstWeek", "lastWeek", "skipWeeks", "classIds", "target", "joinerRule", "timeZone", "replaces", "reason"]);

/**
 * The class keys of a pilot's no-names versions (class-1, class-2, ...): the
 * replaced record's, for the classes still in the pilot; then the next
 * numbers, in class id order, for the classes new to it (audit R14).
 */
function classKeysFor(classIds, previous = {}) {
  const keys = {};
  classIds.forEach((classId) => { if (previous[classId]) keys[classId] = previous[classId]; });
  let next = Math.max(0, ...Object.values(previous).map((key) => Number(String(key).slice("class-".length)) || 0)) + 1;
  classIds.filter((classId) => !keys[classId]).sort().forEach((classId) => { keys[classId] = `class-${next}`; next += 1; });
  return Object.fromEntries(Object.entries(keys).sort(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0)));
}

/**
 * Write a pilot's record: only these fields, validated by the calculation's
 * own week rules. WRITTEN ONCE (audit R13): a second write of the same pilot
 * is refused, so its weeks, skipped weeks and target cannot be changed after
 * the fact. A change is a new record that names the one it `replaces` and
 * gives a `reason`; its classes keep their class keys.
 */
async function writePilotRecord({ db, district, pilotId, record = {}, execute = false } = {}) {
  const path = pilotPath(district, pilotId);
  await requireSwitchOn(district);
  const calc = await import("../shared/pilotReport.mjs");
  const unknown = Object.keys(record).filter((field) => !PILOT_RECORD_FIELDS.includes(field));
  if (unknown.length) throw new PilotStoreRefusal("invalid-argument", `A pilot record has no field ${unknown.join(", ")}.`);
  calc.pilotWeeks(record);
  const classIds = [...new Set((record.classIds || []).map(text).filter(Boolean))].sort();
  if (!classIds.length) throw new PilotStoreRefusal("invalid-argument", "A pilot needs at least one class.");
  const replaces = text(record.replaces);
  if (replaces && !text(record.reason)) throw new PilotStoreRefusal("invalid-argument", "A record that replaces another says why (reason).");
  if (!replaces && record.reason !== undefined) throw new PilotStoreRefusal("invalid-argument", "A reason goes with the record it replaces (replaces).");
  if (replaces) pilotPath(district, replaces);
  const ref = db.doc(`districts/${district}/pilots/${pilotId}`);
  const plan = async (read) => {
    const [existing, previous] = await Promise.all([
      read(ref),
      replaces ? read(db.doc(`districts/${district}/pilots/${replaces}`)) : null,
    ]);
    if (existing.exists) throw new PilotStoreRefusal("already-exists", `Pilot ${pilotId} is already written. A change is a new record that replaces it, with a reason.`);
    if (replaces && !previous.exists) throw new PilotStoreRefusal("not-found", `There is no pilot ${replaces} to replace.`);
    const classKeys = classKeysFor(classIds, replaces ? previous.data().classKeys || {} : {});
    return { ...record, classIds, classKeys, district, pilotId };
  };
  if (!execute) return { written: false, path, document: await plan((target) => target.get()) };
  return db.runTransaction(async (transaction) => {
    const document = await plan((target) => transaction.get(target));
    transaction.create(ref, document);
    return { written: true, path, document };
  });
}

module.exports = {
  PILOT_RECORD_FIELDS, PilotStoreRefusal, classKeysFor,
  pilotPath, weekPath, keysPath, weekForStorage, weekFromStorage,
  writeWeekSnapshot, readWeekSnapshots, forgetStudent, writePilotRecord,
};
