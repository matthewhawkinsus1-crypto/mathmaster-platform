"use strict";

/**
 * THE PILOT REPORT'S STORED RECORDS (docs/plans/2026-12-11-pilot-results-report-design.md,
 * sections 5, 11 and 12; the lead's decisions D7 and D8 of 2026-12-12).
 *
 *   districts/{district}/pilots/{pilot}                    the pilot: its weeks, classes, targets
 *   districts/{district}/pilots/{pilot}/weeks/{weekKey}    one ended week's COUNTS, written once
 *   districts/{district}/pilots/{pilot}/members/current    who is in each class now: the rolling record
 *
 * A STORED WEEK HOLDS COUNTS ONLY (D8): per class and for the pilot, how many
 * were enrolled, active, joined and left, the grading counts and, per
 * assignment due that week, how many were assigned it and how many finished.
 * No list of students, no number for a student: a week holds no student data.
 * A class-week that does not print (fewer than 10, or stopped) stores
 * { prints: false } and no count (audit, fourth pass, F4).
 * The students in small classes not included are stored as they print
 * ("fewer than 10", or rounded to 5), never exact (fifth pass, F4).
 *
 * The ONE place a student's id lives is the rolling record, replaced each
 * week with each class's students and the week each has been in it since, and
 * the students on a roster now who have been in the pilot's figures
 * (everIncluded). It is used to count who joined and who left, and for the
 * teacher's version.
 * forgetStudent removes the student's id from it and from nothing else, as
 * nothing else holds it.
 *
 * NOTHING IS RECONSTRUCTED (D7): the report's class and pilot versions are
 * read only from stored weeks. A student who leaves, moves or is deleted
 * takes nothing out of a past week. A student whose record is gone or marked
 * for permanent deletion is not counted in a new week (the gatherer leaves
 * them out of the roster).
 *
 * LOADED BY the pilot report's callables (functions/pilotReportFunctions.js) and, for
 * forgetStudent alone, the student deletion (functions/accountsFunctions.js). Every write is:
 *   - DRY RUN unless `execute: true` (it answers what it would write);
 *   - REFUSED unless the district's pilotReport switch is on (off for every
 *     district: functions/shared/districtFeatures.mjs);
 *   - a week is CREATE-ONLY, and weeks are stored in order: a second write of
 *     the same week, or a week before the last one stored, is refused.
 *
 * Nothing here is run against a real project by the lane that wrote it.
 */

const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const WEEK_KEY = /^\d{4}-\d{2}-\d{2}$/;
const STUDENT_DELETION_MARK = "permanentDeletionStartedAt"; // functions/shared/studentDeletionMark.mjs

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
const membersPath = (district, pilotId) => { pilotPath(district, pilotId); return `districts/${district}/pilots/${pilotId}/members/current`; };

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
 * Count one ended week and store it, once (buildWeekSnapshot does the
 * counting). `input` is the week as the gatherer read it
 * (gatherPilotWeek): the pilot's classes, the rosters at the week's end, each
 * student's activity and grading counts that week, the assignments due that
 * week and completion. In one transaction: the week must not be stored yet,
 * and the rolling record is read, counted against, and replaced.
 */
async function writeWeekSnapshot({ db, district, pilotId, week, input = {}, execute = false } = {}) {
  if (!db) throw new Error("writeWeekSnapshot needs a database.");
  const path = weekPath(district, pilotId, week);
  await requireSwitchOn(district);
  const calc = await import("../shared/pilotReport.mjs");
  const weekRef = db.doc(`districts/${district}/pilots/${pilotId}/weeks/${week}`);
  const membersRef = db.doc(`districts/${district}/pilots/${pilotId}/members/current`);
  const plan = async (read) => {
    const [weekSnapshot, membersSnapshot] = await Promise.all([read(weekRef), read(membersRef)]);
    if (weekSnapshot.exists) throw new PilotStoreRefusal("already-exists", `Week ${week} is already stored. Nothing was written.`);
    const previous = membersSnapshot.exists ? membersSnapshot.data() : null;
    if (previous?.week && text(previous.week) >= week) {
      throw new PilotStoreRefusal("failed-precondition", `Week ${week} is not after the last week stored (${previous.week}). Nothing was written.`);
    }
    // The input was read before this transaction. A student forgotten since then is not in the rolling record just
    // read, so they are NEW here: each new member's roster row is read again, inside the transaction, and one gone,
    // marked for deletion or in another district is left out (audit, fourth pass, F3).
    // A mark written AFTER this read does not stop this write: the mark's write waits for this transaction to commit,
    // and this week writes the id back. What removes it is the deletion's forgetStudent, which runs after the mark and
    // so after this commit. So THE DELETION MUST CALL forgetStudent AFTER IT WRITES ITS MARK (design, section 16);
    // called before, a week written in between would put the id back for good.
    const memberships = (input.memberships || []).filter((m) => text(m.studentId));
    const known = (m) => Object.hasOwn(previous?.classes?.[text(m.classId)] || {}, text(m.studentId));
    const fresh = [...new Set(memberships.filter((m) => !known(m)).map((m) => text(m.studentId)))].sort();
    const rows = await Promise.all(fresh.map((id) => read(db.collection("grades").doc(id))));
    const gone = new Set(fresh.filter((id, index) => {
      const row = rows[index];
      const data = row.exists ? row.data() || {} : {};
      return !row.exists || Boolean(data[STUDENT_DELETION_MARK]) || (Boolean(text(data.district)) && text(data.district) !== text(district));
    }));
    const students = Object.fromEntries(Object.entries(input.students || {}).filter(([id]) => !gone.has(id)));
    return calc.buildWeekSnapshot({ ...input, students, memberships: memberships.filter((m) => !gone.has(text(m.studentId))), week, previous });
  };
  if (!execute) {
    const { snapshot } = await plan((ref) => ref.get());
    return { written: false, path, stored: snapshot };
  }
  return db.runTransaction(async (transaction) => {
    const { snapshot, members } = await plan((ref) => transaction.get(ref));
    transaction.create(weekRef, { ...snapshot, district, pilotId });
    transaction.set(membersRef, { ...members, district, pilotId });
    return { written: true, path, stored: snapshot };
  });
}

/** The stored weeks of a pilot: { [weekKey]: stored week }. Weeks with none are left out. */
async function readWeekSnapshots({ db, district, pilotId, weeks = [] } = {}) {
  pilotPath(district, pilotId);
  const found = {};
  for (const week of weeks) {
    weekPath(district, pilotId, week);
    // eslint-disable-next-line no-await-in-loop
    const stored = await db.doc(`districts/${district}/pilots/${pilotId}/weeks/${week}`).get();
    if (stored.exists) found[week] = stored.data();
  }
  return found;
}

/**
 * Forget a student: remove their id from the rolling record of EVERY pilot of
 * the district, including pilots a newer record replaced (audit, fourth pass,
 * F3): the only place it is (D8). No stored week changes: weeks hold counts
 * only. Answers which pilots' records held them, and which were changed.
 * Called by the student deletion (permanentlyDeleteStudent and the batch) at its stage
 * "pilotMembers", AFTER it writes its mark (design, section 16).
 */
async function forgetStudent({ db, district, studentId, execute = false } = {}) {
  const id = text(studentId);
  if (!id) throw new PilotStoreRefusal("invalid-argument", "Which student?");
  if (!ID.test(text(district))) throw new PilotStoreRefusal("invalid-argument", "A pilot record needs its district's id.");
  // Every pilot, with a record or not (listDocuments also gives one that has only its members record).
  const pilots = (await db.collection(`districts/${district}/pilots`).listDocuments()).map((ref) => ref.id).filter((pilotId) => ID.test(pilotId)).sort();
  const held = [];
  const forgotten = [];
  for (const pilotId of pilots) {
    // eslint-disable-next-line no-await-in-loop
    const result = await forgetInPilot({ db, district, pilotId, id, execute });
    if (result.held) held.push(pilotId);
    if (result.forgotten) forgotten.push(pilotId);
  }
  return { forgotten, held };
}

async function forgetInPilot({ db, district, pilotId, id, execute }) {
  membersPath(district, pilotId);
  const membersRef = db.doc(`districts/${district}/pilots/${pilotId}/members/current`);
  const plan = (snapshot) => {
    const record = snapshot.exists ? snapshot.data() : {};
    const classes = record.classes || {};
    const everIncluded = Array.isArray(record.everIncluded) ? record.everIncluded : [];
    const held = Object.values(classes).some((members) => Object.hasOwn(members || {}, id)) || everIncluded.includes(id);
    const without = Object.fromEntries(Object.entries(classes).map(([classId, members]) => {
      const { [id]: _removed, ...rest } = members || {};
      return [classId, rest];
    }));
    return { held, record: { ...record, classes: without, ...(record.everIncluded ? { everIncluded: everIncluded.filter((entry) => entry !== id) } : {}) } };
  };
  if (!execute) return { forgotten: false, held: plan(await membersRef.get()).held };
  return db.runTransaction(async (transaction) => {
    const { held, record } = plan(await transaction.get(membersRef));
    if (!held) return { forgotten: false, held: false };
    transaction.set(membersRef, record);
    return { forgotten: true, held: true };
  });
}

// The most classes a pilot may name. A real pilot has a handful; this only stops a record so large that its
// reads (every class, every week) would run past a callable's time. Two hundred is far above any pilot planned.
const MAX_PILOT_CLASSES = 200;
const PILOT_RECORD_FIELDS = Object.freeze(["firstWeek", "lastWeek", "skipWeeks", "classIds", "target", "timeZone", "replaces", "reason"]);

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
  const given = record.classIds === undefined ? [] : record.classIds;
  if (!Array.isArray(given) || !given.every((classId) => typeof classId === "string" && classId.trim())) {
    throw new PilotStoreRefusal("invalid-argument", "A pilot's classIds is a list of class ids.");
  }
  const classIds = [...new Set(given.map(text))].sort();
  if (!classIds.length) throw new PilotStoreRefusal("invalid-argument", "A pilot needs at least one class.");
  if (classIds.length > MAX_PILOT_CLASSES) throw new PilotStoreRefusal("invalid-argument", `A pilot has at most ${MAX_PILOT_CLASSES} classes.`);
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
  MAX_PILOT_CLASSES, PILOT_RECORD_FIELDS, PilotStoreRefusal, classKeysFor,
  pilotPath, weekPath, membersPath,
  writeWeekSnapshot, readWeekSnapshots, forgetStudent, writePilotRecord,
};
