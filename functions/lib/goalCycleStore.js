"use strict";

/*
 * A CLASS GOAL CYCLE: THE RECORDS (the rule is functions/shared/goalCycles.mjs).
 *
 * The only reader and writer of classGoalCycles; the rules refuse every browser (firestore.rules: a deny-all block).
 * Called by the goal cycle callables in mathPathFunctions.js, which have already checked both switches, that the
 * caller is the class's teacher of record (or, for a student's read, a student of the class) and that the district is
 * known. A cycle is stamped with the district of its teacher's sign-in at its first write.
 *
 * A cycle's id is `${classId}__${number}`, its number counting the class's cycles from 1: two starts at the same moment
 * ask for the same id and the second is refused by the create, so a class never has two cycles open.
 *
 * Bounded reads: a class's cycles by one equality on classId (Firestore's automatic single-field index), at most
 * CYCLES_LIMIT, sorted here.
 */

const { districtStampFor } = require("./districtStamp");

let rule = null;
const load = async () => {
  if (!rule) rule = await import("../shared/goalCycles.mjs");
  return rule;
};

// A class starts a handful of cycles a year; past this many the oldest are not listed.
const CYCLES_LIMIT = 60;

const refuse = (code, message) => Object.assign(new Error(message), { code });
const dayOf = (instant) => new Date(Number(instant) - 60 * 1000).toLocaleDateString("en-US", { timeZone: "America/Chicago", weekday: "long", month: "long", day: "numeric" });

/** The class's cycles, newest first: [{ id, ref, cycle }]. */
async function cyclesOfClass(db, classId, transaction = null) {
  const cycles = await load();
  const query = db.collection(cycles.GOAL_CYCLES_COLLECTION).where("classId", "==", classId).limit(CYCLES_LIMIT);
  const snapshot = transaction ? await transaction.get(query) : await query.get();
  return snapshot.docs.map((doc) => ({ id: doc.id, ref: doc.ref, cycle: doc.data() || {} }))
    .sort((a, b) => Number(b.cycle.number) - Number(a.cycle.number));
}

/** The class's cycle that has not ended at `now`, or null. */
async function openCycle(db, classId, now, transaction = null) {
  const cycles = await load();
  const list = await cyclesOfClass(db, classId, transaction);
  return { list, open: list.find(({ cycle }) => cycles.cycleState(cycle, now) !== cycles.GOAL_CYCLE_STATE.ENDED) || null };
}

/**
 * Start a cycle for a class. Its settings are the class's last cycle's (or the defaults) with `changes` applied, so a
 * teacher who changes nothing starts one in a single step. Refused while one is running.
 */
async function startCycle(db, { auth, classId, teacherEmail, changes = null, now }) {
  const cycles = await load();
  if (!auth?.token) throw refuse("failed-precondition", "A cycle is stamped with its teacher's own district: the sign-in is needed.");
  const stamp = await districtStampFor(auth);
  return db.runTransaction(async (transaction) => {
    const { list, open } = await openCycle(db, classId, now, transaction);
    if (open) throw refuse("failed-precondition", `This class already has a goal cycle running. Its last day is ${dayOf(open.cycle.endsAt)}.`);
    let settings = cycles.normalizeCycleSettings(list[0]?.cycle.settings);
    if (changes != null) {
      const applied = cycles.applyCycleSettingChanges(settings, changes);
      if (!applied.ok) throw refuse("invalid-argument", applied.message);
      settings = applied.settings;
    }
    const number = (Number(list[0]?.cycle.number) || 0) + 1;
    const record = cycles.buildCycleRecord({ classId, teacherEmail, number, settings, now });
    const ref = db.collection(cycles.GOAL_CYCLES_COLLECTION).doc(`${classId}__${number}`);
    transaction.create(ref, stamp(ref, record));
    return { id: ref.id, cycle: record };
  });
}

/** Change the running cycle's settings. A new length moves its last day, never into the past. */
async function changeCycle(db, { classId, changes, now }) {
  const cycles = await load();
  return db.runTransaction(async (transaction) => {
    const { open } = await openCycle(db, classId, now, transaction);
    if (!open) throw refuse("failed-precondition", "This class has no goal cycle running. Start one first.");
    const applied = cycles.applyCycleSettingChanges(open.cycle.settings, changes);
    if (!applied.ok) throw refuse("invalid-argument", applied.message);
    const update = { settings: applied.settings, updatedAt: now };
    if (applied.changed.includes("weeks")) {
      update.endsAt = cycles.cycleEndsAt(Number(open.cycle.startsAt), applied.settings.weeks);
      if (update.endsAt <= now) throw refuse("failed-precondition", "That length would end the cycle before today. Close the cycle instead.");
    }
    if (applied.changed.length) transaction.update(open.ref, update);
    return { id: open.id, cycle: { ...open.cycle, ...(applied.changed.length ? update : {}) }, changed: applied.changed };
  });
}

/** Close the running cycle now. Its goals stop where it stops; nothing is deleted. */
async function closeCycle(db, { classId, now }) {
  const cycles = await load();
  return db.runTransaction(async (transaction) => {
    const { open } = await openCycle(db, classId, now, transaction);
    if (!open) throw refuse("failed-precondition", "This class has no goal cycle running.");
    const update = { status: cycles.GOAL_CYCLE_STATUS.CLOSED, closedAt: now, updatedAt: now };
    transaction.update(open.ref, update);
    return { id: open.id, cycle: { ...open.cycle, ...update } };
  });
}

/** What the class's teacher is sent of one cycle: the record without its district stamp or its teacher's address. */
async function teacherCycle({ id, cycle }, now) {
  const cycles = await load();
  return {
    id,
    number: cycle.number,
    startsAt: cycle.startsAt,
    endsAt: cycle.endsAt,
    closedAt: cycle.closedAt || null,
    state: cycles.cycleState(cycle, now),
    settings: cycles.normalizeCycleSettings(cycle.settings),
  };
}

/** The class's cycles as its teacher sees them: the running one, the settings a start would use, and the past ones. */
async function cyclesForTeacher(db, { classId, now }) {
  const cycles = await load();
  const { list, open } = await openCycle(db, classId, now);
  const past = await Promise.all(list.filter((entry) => entry !== open).map((entry) => teacherCycle(entry, now)));
  return {
    cycle: open ? await teacherCycle(open, now) : null,
    nextSettings: cycles.normalizeCycleSettings(list[0]?.cycle.settings),
    settingsList: cycles.cycleSettingsList(),
    past,
  };
}

module.exports = { cyclesOfClass, openCycle, startCycle, changeCycle, closeCycle, teacherCycle, cyclesForTeacher, CYCLES_LIMIT };
