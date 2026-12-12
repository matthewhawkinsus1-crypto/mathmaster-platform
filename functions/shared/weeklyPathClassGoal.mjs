/*
 * THE CLASS'S WEEKLY PATH GOAL FOR A WEEK, AS IT STOOD WHEN THE WEEK OPENED
 * (the owner, 2026-12-12: "goal changes ... count from the next week"; F1 and
 * F2 of docs/plans/2026-12-11-my-path-journey.md).
 *
 * settings/weeklyPathGoals holds only a class's CURRENT goal. A week is graded
 * on the goal as it stood when that week opened, so a change made mid-week
 * counts from the next week.
 *
 * What records it (the lead's choice (i), awaiting the owner's yes for a new
 * server function): on the FIRST change to a class's goal within a week, the
 * server keeps the goal as it was before that change, one record per class and
 * week:
 *
 *   weeklyPathClassWeekGoals/{classId}__{weekKey} = { classId, weekKey, before }
 *
 * Read with those records, the goal for week W is:
 *   - record(W).before, when the goal changed during W (it stood so at W's open);
 *   - else the `before` of the earliest record AFTER W: the goal did not change
 *     during W, so it stood through W until that later change;
 *   - else the current goal: it has not changed since W.
 *
 * Nothing writes those records yet: until the owner's yes, `records` is always
 * empty and every week reads the current goal, exactly as today. Pure: no
 * Firestore, no clock.
 */

/** A week key is an ISO date (YYYY-MM-DD), so keys order as strings. */
const isWeekKey = (value) => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);

/**
 * The class's goal config for `weekKey`.
 *   current: the class's config in settings/weeklyPathGoals now, or null.
 *   records: that class's weeklyPathClassWeekGoals records ({ weekKey, before }), in any order.
 * Returns the config (null when the class had none: no goal that week, no grade).
 */
export const classGoalForWeek = ({ weekKey, current = null, records = [] } = {}) => {
  if (!isWeekKey(weekKey)) throw new Error(`classGoalForWeek: weekKey must be YYYY-MM-DD, got ${weekKey}`);
  const kept = (Array.isArray(records) ? records : [])
    .filter((record) => record && isWeekKey(record.weekKey) && Object.hasOwn(record, 'before'))
    .sort((a, b) => (a.weekKey < b.weekKey ? -1 : a.weekKey > b.weekKey ? 1 : 0));
  const same = kept.find((record) => record.weekKey === weekKey);
  if (same) return same.before ?? null;
  const later = kept.find((record) => record.weekKey > weekKey);
  if (later) return later.before ?? null;
  return current ?? null;
};

/** The record id for a class and week. */
export const classWeekGoalId = (classId, weekKey) => `${String(classId || '').trim()}__${weekKey}`;
