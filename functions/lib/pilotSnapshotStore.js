"use strict";

/**
 * THE PILOT REPORT'S STORED RECORDS (docs/plans/2026-12-11-pilot-results-report-design.md,
 * sections 5 and 11; the lead's yes of 2026-12-12).
 *
 *   districts/{district}/pilots/{pilot}                      the pilot: its weeks, classes, targets
 *   districts/{district}/pilots/{pilot}/weeks/{weekKey}      one ended week, written once
 *   districts/{district}/pilots/{pilot}/keys/students        the map from a student's id to their number
 *
 * A week's document names no student: each student on it is a number given
 * them for this pilot. The map from ids to numbers is one document beside
 * the weeks, so a student's id can be removed (forgetStudent) without
 * touching any week: every printed figure stays exactly as it was, and the
 * week reads back with that student as an anonymous number.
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

const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const WEEK_KEY = /^\d{4}-\d{2}-\d{2}$/;
const FORGOTTEN_PREFIX = "forgotten-";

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

/**
 * A week as stored: every student id replaced by their number in `keyMap`
 * ({ keys: { id: n }, next }), new ids given the next numbers in id order.
 * Pure. Answers the stored week, the map after, and the ids that were new.
 */
function weekForStorage(snapshot, keyMap = {}) {
  const keys = { ...(keyMap.keys || {}) };
  let next = Number.isInteger(keyMap.next) ? keyMap.next : 1;
  const ids = new Set();
  Object.values(snapshot.classes || {}).forEach((entry) => [...(entry.members || []), ...(entry.active || [])].forEach((id) => ids.add(text(id))));
  const added = [...ids].filter((id) => !Object.hasOwn(keys, id)).sort();
  added.forEach((id) => { keys[id] = next; next += 1; });
  const numbers = (list) => (list || []).map((id) => keys[text(id)]).sort((left, right) => left - right);
  const classes = Object.fromEntries(Object.keys(snapshot.classes || {}).sort().map((classId) => {
    const entry = snapshot.classes[classId];
    return [classId, { members: numbers(entry.members), active: numbers(entry.active), assignmentsDue: entry.assignmentsDue || [] }];
  }));
  return { stored: { schemaVersion: snapshot.schemaVersion, week: snapshot.week, classes }, keyMap: { keys, next }, added };
}

/** A stored week read back: numbers to ids through the map; a number whose id was removed reads as `forgotten-{n}`. */
function weekFromStorage(stored, keyMap = {}) {
  const idOf = new Map(Object.entries(keyMap.keys || {}).map(([id, n]) => [n, id]));
  const ids = (list) => (list || []).map((n) => idOf.get(n) || `${FORGOTTEN_PREFIX}${n}`);
  const classes = Object.fromEntries(Object.entries(stored.classes || {}).map(([classId, entry]) => [
    classId,
    { members: ids(entry.members).sort(), active: ids(entry.active).sort(), assignmentsDue: entry.assignmentsDue || [] },
  ]));
  return { schemaVersion: stored.schemaVersion, week: stored.week, classes };
}

/** Store one ended week (buildWeekSnapshot's document), once. */
async function writeWeekSnapshot({ db, district, pilotId, snapshot, execute = false } = {}) {
  if (!db) throw new Error("writeWeekSnapshot needs a database.");
  const path = weekPath(district, pilotId, snapshot?.week);
  await requireSwitchOn(district);
  const keysRef = db.doc(`districts/${district}/pilots/${pilotId}/keys/students`);
  const weekRef = db.doc(`districts/${district}/pilots/${pilotId}/weeks/${snapshot.week}`);
  if (!execute) {
    const [keysSnapshot, weekSnapshot] = await Promise.all([keysRef.get(), weekRef.get()]);
    if (weekSnapshot.exists) throw new PilotStoreRefusal("already-exists", `Week ${snapshot.week} is already stored. Nothing was written.`);
    const plan = weekForStorage(snapshot, keysSnapshot.exists ? keysSnapshot.data() : {});
    return { written: false, path, stored: plan.stored, newStudents: plan.added.length };
  }
  return db.runTransaction(async (transaction) => {
    const [keysSnapshot, weekSnapshot] = await Promise.all([transaction.get(keysRef), transaction.get(weekRef)]);
    if (weekSnapshot.exists) throw new PilotStoreRefusal("already-exists", `Week ${snapshot.week} is already stored. Nothing was written.`);
    const plan = weekForStorage(snapshot, keysSnapshot.exists ? keysSnapshot.data() : {});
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
 * Remove a student's id from a pilot's map. Every stored week keeps their
 * number, so every figure stays as it was; the weeks read back with the
 * student as `forgotten-{n}`. Which deletion rule calls this is the owner's.
 */
async function forgetStudent({ db, district, pilotId, studentId, execute = false } = {}) {
  const id = text(studentId);
  if (!id) throw new PilotStoreRefusal("invalid-argument", "Which student?");
  keysPath(district, pilotId);
  const keysRef = db.doc(`districts/${district}/pilots/${pilotId}/keys/students`);
  const keysSnapshot = await keysRef.get();
  const keyMap = keysSnapshot.exists ? keysSnapshot.data() : {};
  if (!Object.hasOwn(keyMap.keys || {}, id)) return { forgotten: false, held: false };
  if (!execute) return { forgotten: false, held: true };
  const { [id]: _removed, ...keys } = keyMap.keys;
  await keysRef.set({ ...keyMap, keys });
  return { forgotten: true, held: true };
}

const PILOT_RECORD_FIELDS = Object.freeze(["firstWeek", "lastWeek", "skipWeeks", "classIds", "target", "joinerRule", "timeZone", "printWeeklyAllOrNone"]);

/** Write a pilot's record: only these fields, validated by the calculation's own week rules. */
async function writePilotRecord({ db, district, pilotId, record = {}, execute = false } = {}) {
  const path = pilotPath(district, pilotId);
  await requireSwitchOn(district);
  const calc = await import("../shared/pilotReport.mjs");
  const unknown = Object.keys(record).filter((field) => !PILOT_RECORD_FIELDS.includes(field));
  if (unknown.length) throw new PilotStoreRefusal("invalid-argument", `A pilot record has no field ${unknown.join(", ")}.`);
  calc.pilotWeeks(record);
  const classIds = [...new Set((record.classIds || []).map(text).filter(Boolean))].sort();
  if (!classIds.length) throw new PilotStoreRefusal("invalid-argument", "A pilot needs at least one class.");
  const document = { ...record, classIds, district, pilotId };
  if (!execute) return { written: false, path, document };
  await db.doc(`districts/${district}/pilots/${pilotId}`).set(document);
  return { written: true, path, document };
}

module.exports = {
  PILOT_RECORD_FIELDS, PilotStoreRefusal, FORGOTTEN_PREFIX,
  pilotPath, weekPath, keysPath, weekForStorage, weekFromStorage,
  writeWeekSnapshot, readWeekSnapshots, forgetStudent, writePilotRecord,
};
