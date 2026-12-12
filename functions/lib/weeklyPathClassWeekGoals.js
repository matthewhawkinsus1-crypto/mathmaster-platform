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
 * A trigger has no caller, so each record takes the current district's stamp
 * (with the switch off, as shipped, the record as given).
 *
 * Read back by loadClassGoalForWeek (weeklyPathFreezeInputs.js) through
 * classGoalForWeek (functions/shared/weeklyPathClassGoal.mjs).
 */

const { districtStampFor } = require("./districtStamp");

const ALREADY_EXISTS = 6;

async function recordClassWeekGoals({ db, before = null, after = null, now = Date.now() } = {}) {
  const stamp = await districtStampFor();
  const { CLASS_WEEK_GOALS_COLLECTION, classWeekGoalRecordsFor } = await import("../shared/weeklyPathClassGoal.mjs");
  const planned = classWeekGoalRecordsFor({ before, after, now });
  const kept = [];
  for (const record of planned) {
    const ref = db.collection(CLASS_WEEK_GOALS_COLLECTION).doc(record.id);
    try {
      // eslint-disable-next-line no-await-in-loop
      await ref.create(stamp(ref, {
        classKey: record.classKey,
        weekKey: record.weekKey,
        before: record.before,
        recordedAt: now,
      }));
      kept.push(record.id);
    } catch (error) {
      // The week's first change is already recorded: that is how the week opened.
      if (error?.code !== ALREADY_EXISTS && error?.code !== "already-exists") throw error;
    }
  }
  return { planned: planned.map((record) => record.id), kept };
}

module.exports = { recordClassWeekGoals };
