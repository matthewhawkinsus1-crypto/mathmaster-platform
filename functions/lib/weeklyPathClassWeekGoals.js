"use strict";

/**
 * THE WEEKLY GOAL, AS EACH WEEK OPENED: the writer behind the trigger
 * recordWeeklyPathClassWeekGoals (decision 65; F1 and F2 of
 * docs/plans/2026-12-11-my-path-journey.md).
 *
 * On a write to settings/weeklyPathGoals, for each class whose goal the write
 * changed, it creates weeklyPathClassWeekGoals/{classKey}__{weekKey} holding
 * the class's config from BEFORE the change, for the class's current week.
 * Create only: a record already there is the week's first change, and is
 * kept, so the record always says how the week opened. One write per class
 * changed; a write that changes no class's goal writes nothing.
 *
 * WHOSE RECORD IT IS (finding P1 of the switch-on outage hunt): the settings
 * document is one for every district, and the trigger runs as the current
 * district, so the current district's stamp would name every class's record
 * as the current district's. With stampNewWrites off (as shipped) the stamp
 * returns the record as given, and this writer does exactly what it did
 * before: no class is read. With it on, each record is stamped by the class
 * its key names (one read of those classes for the whole write), each record
 * on its own, so one left out never stops the others:
 *   a. a class that names a district: that district;
 *   b. a class that names none (before the backfill): the current district,
 *      the stamp's own fallback;
 *   c. with requestDistrictFromAccount on, a class naming no known active
 *      district: not written, logged;
 *   d. a key that is no class (a period, from settings kept by period): the
 *      current district while it is the only district the platform knows;
 *      with two or more, not written, logged (nothing says whose period it is).
 *
 * Read back by loadClassGoalForWeek (weeklyPathFreezeInputs.js) through
 * classGoalForWeek (functions/shared/weeklyPathClassGoal.mjs).
 */

const logger = require("firebase-functions/logger");
const { districtStampFor } = require("./districtStamp");

const ALREADY_EXISTS = 6;
const CLASS_COLLECTION = "classes";

const alreadyRecorded = (error) => error?.code === ALREADY_EXISTS || error?.code === "already-exists";

/**
 * Every district the platform knows (knownDistrictIds: the program's own
 * list, and, with knownDistrictsFromRecords on, the active records the
 * request wrapper read for this trigger). Asked only for a key that is no
 * class, with stampNewWrites on.
 */
let listKnownDistricts = async (tenancy) => tenancy.knownDistrictIds();

/** TESTS ONLY: take the districts the platform knows from `reader()` until the returned function is called. */
function standInKnownDistrictsForTest(reader) {
  const original = listKnownDistricts;
  listKnownDistricts = reader;
  return () => { listKnownDistricts = original; };
}

/** One week's record, created (never replaced) through the stamp it takes. */
async function createWeekRecord(ref, data, { stamp }) {
  await ref.create(stamp(ref, data));
}

async function recordClassWeekGoals({ db, before = null, after = null, now = Date.now() } = {}) {
  const stamp = await districtStampFor();
  const { CLASS_WEEK_GOALS_COLLECTION, classWeekGoalRecordsFor } = await import("../shared/weeklyPathClassGoal.mjs");
  const tenancy = await import("../shared/districtTenancy.mjs");
  const planned = classWeekGoalRecordsFor({ before, after, now });
  const kept = [];
  const recordOf = (record) => ({
    classKey: record.classKey,
    weekKey: record.weekKey,
    before: record.before,
    recordedAt: now,
  });
  if (!tenancy.districtTenancy().stampNewWrites) {
    // As shipped: the stamp returns the record as given; nothing is read.
    for (const record of planned) {
      const ref = db.collection(CLASS_WEEK_GOALS_COLLECTION).doc(record.id);
      try {
        // eslint-disable-next-line no-await-in-loop
        await ref.create(stamp(ref, recordOf(record)));
        kept.push(record.id);
      } catch (error) {
        // The week's first change is already recorded: that is how the week opened.
        if (!alreadyRecorded(error)) throw error;
      }
    }
    return { planned: planned.map((record) => record.id), kept };
  }

  // Stamping on: each record by its own class (a to d above).
  const refused = [];
  const classes = planned.length
    ? await db.getAll(...planned.map((record) => db.collection(CLASS_COLLECTION).doc(record.classKey)))
    : [];
  let knownDistricts = null;
  const onlyOneDistrict = async () => {
    if (knownDistricts === null) {
      try {
        knownDistricts = await listKnownDistricts(tenancy);
      } catch (error) {
        // Unable to tell how many districts there are: a period is no one's for sure.
        logger.error("Weekly Path goal: the districts the platform knows could not be read.", { message: String(error?.message ?? error).slice(0, 300) });
        knownDistricts = [];
      }
    }
    return knownDistricts.length === 1;
  };
  for (const [index, record] of planned.entries()) {
    const ref = db.collection(CLASS_WEEK_GOALS_COLLECTION).doc(record.id);
    const classSnapshot = classes[index];
    // The stamp this record takes (a, b or d); a record not written (c, d) takes none.
    let stampForRecord = null;
    if (classSnapshot?.exists) {
      const district = classSnapshot.data()?.district;
      if (typeof district === "string" && district.trim()) {
        let known = true;
        // c: a class naming no known active district, with the request's district taken from accounts.
        if (tenancy.districtTenancy().requestDistrictFromAccount) {
          try {
            tenancy.districtProfileOf(district);
          } catch {
            known = false;
          }
        }
        if (!known) {
          refused.push({ id: record.id, reason: "class-district-unknown" });
          logger.error("Weekly Path goal: the class names a district that is not a known active district; its week's record was not written.", { classKey: record.classKey, weekKey: record.weekKey, district });
          continue;
        }
        // a: the class's own district.
        stampForRecord = (place, data) => tenancy.stampDistrict(place, data, district);
      } else {
        // b: a class not yet stamped belongs to the current district.
        stampForRecord = stamp;
      }
    } else if (await onlyOneDistrict()) {
      // d, one district: the period can only be the current district's.
      stampForRecord = stamp;
    } else {
      // d, two or more: nothing says whose period it is.
      refused.push({ id: record.id, reason: "period-key-with-several-districts" });
      logger.error("Weekly Path goal: a goal kept by period, with more than one district; its week's record was not written.", { classKey: record.classKey, weekKey: record.weekKey });
      continue;
    }
    try {
      // eslint-disable-next-line no-await-in-loop
      await createWeekRecord(ref, recordOf(record), { stamp: stampForRecord });
      kept.push(record.id);
    } catch (error) {
      if (alreadyRecorded(error)) continue;
      // A stamp the tenancy refuses leaves this record out, never the others.
      if (!(error instanceof tenancy.DistrictTenancyError)) throw error;
      refused.push({ id: record.id, reason: "stamp-refused" });
      logger.error("Weekly Path goal: the record could not be stamped; its week's record was not written.", { classKey: record.classKey, weekKey: record.weekKey, message: String(error?.message ?? error).slice(0, 300) });
    }
  }
  return { planned: planned.map((record) => record.id), kept, refused };
}

module.exports = { recordClassWeekGoals, standInKnownDistrictsForTest };
