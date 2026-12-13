/*
 * THE CLASS'S WEEKLY PATH GOAL FOR A WEEK, AS IT STOOD WHEN THE WEEK OPENED
 * (the owner, 2026-12-12: "goal changes ... count from the next week"; F1 and
 * F2 of docs/plans/2026-12-11-my-path-journey.md).
 *
 * settings/weeklyPathGoals holds only a class's CURRENT goal. A week is graded
 * on the goal as it stood when that week opened, so a change made mid-week
 * counts from the next week.
 *
 * What records it (decision 65: the trigger recordWeeklyPathClassWeekGoals, the
 * one new server function the owner allowed): on the FIRST change to a class's
 * goal within a week, the server keeps the goal as it was before that change,
 * one record per class (by its class id, or its period) and week:
 *
 *   weeklyPathClassWeekGoals/{classKey}__{weekKey} = { classKey, weekKey, before }
 *
 * Read with those records, the goal for week W is:
 *   - record(W).before, when the goal changed during W (it stood so at W's open);
 *   - else the `before` of the earliest record AFTER W: the goal did not change
 *     during W, so it stood through W until that later change;
 *   - else the current goal: it has not changed since W.
 *
 * A class whose goal never changed has no records, and every week reads its
 * current goal, as before. Pure: no Firestore, no clock.
 */

import { normalizeGradingPolicy, weekKeyFor, weekOpensAt, weeklyDueAtFor } from './weeklyPathGrade.mjs';
import { weeklySessionsForClass } from './weeklyPathSlotAuthority.mjs';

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

/** The collection the trigger writes (one record per class and week whose goal changed). */
export const CLASS_WEEK_GOALS_COLLECTION = 'weeklyPathClassWeekGoals';

/** The day a class's week starts (0 = Sunday), from its config; Monday when unset (lib/weeklyPathFreezeInputs.js, the same rule). */
const weekStartsOnOf = (config) => (Number.isFinite(Number(config?.weekStartsOn))
  ? Math.min(6, Math.max(0, Math.round(Number(config.weekStartsOn))))
  : 1);

/** Two configs say the same, whatever order their keys were written in. */
const sameConfig = (a, b) => {
  const canonical = (value) => (value && typeof value === 'object' && !Array.isArray(value)
    ? Object.fromEntries(Object.keys(value).sort().map((key) => [key, canonical(value[key])]))
    : Array.isArray(value) ? value.map(canonical) : value);
  return JSON.stringify(canonical(a ?? null)) === JSON.stringify(canonical(b ?? null));
};

/**
 * WHAT A WRITE TO settings/weeklyPathGoals RECORDS (the trigger
 * recordWeeklyPathClassWeekGoals). For each class key (a class id, or a period
 * for settings kept by period) whose config the write changed: the record of
 * that class's CURRENT week, holding the config from before the change. The
 * writer creates it only when absent, so the first change in a week is the one
 * kept: the goal as the week opened. The week is the class's own (its
 * weekStartsOn, from the config before the change, else after), at `now`.
 * Pure: the documents' data before and after, and the time.
 */
export const classWeekGoalRecordsFor = ({ before = null, after = null, now } = {}) => {
  if (!Number.isFinite(now)) throw new Error('classWeekGoalRecordsFor: now is required');
  const was = before?.byClass && typeof before.byClass === 'object' ? before.byClass : {};
  const is = after?.byClass && typeof after.byClass === 'object' ? after.byClass : {};
  return [...new Set([...Object.keys(was), ...Object.keys(is)])].sort()
    .filter((classKey) => String(classKey).trim() && !sameConfig(was[classKey], is[classKey]))
    .map((classKey) => {
      const weekKey = weekKeyFor(now, weekStartsOnOf(was[classKey] ?? is[classKey]));
      return { id: classWeekGoalId(classKey, weekKey), classKey, weekKey, before: was[classKey] ?? null };
    });
};

/**
 * THE GOAL A STUDENT WHO NEVER OPENED MY PATH IS GRADED ON (F1; the owner,
 * 2026-12-12: "a student who never opened My Path counts as 0 sessions"). The
 * class's goal for that week (classGoalForWeek), shaped as a frozen goal is,
 * with no sessions: graded with no completions it is zero sessions done, the
 * same number a student who opened it and did nothing gets. `config` null (the
 * class had no goal that week): null, so no grade, as before.
 */
export const classWeekGoal = ({ config = null, weekKey, honors = false } = {}) => {
  if (!config) return null;
  if (!isWeekKey(weekKey)) throw new Error(`classWeekGoal: weekKey must be YYYY-MM-DD, got ${weekKey}`);
  const count = weeklySessionsForClass({ config, honors });
  return {
    weekKey,
    goalSessions: count,
    requestedSessions: count,
    weekStartsOn: weekStartsOnOf(config),
    dueAt: weeklyDueAtFor(weekKey, { weekStartsOn: weekStartsOnOf(config), dueDayOfWeek: config?.dueDayOfWeek ?? 0 }),
    sessions: [],
    settings: { grading: normalizeGradingPolicy(config?.grading) },
    // Not frozen by the student: the class's goal, for a student who never opened My Path.
    fromClassGoal: true,
  };
};

/**
 * JOINED THE CLASS DURING THE WEEK (F2; the owner, 2026-12-12: "new joiners
 * count from the next week"). `classJoinedAtMs`: the roster row's classJoinedAt
 * (the server's, functions/shared/classModel.mjs), in epoch ms, or null. A row
 * without it counts as joined before any week. Joined after the week opened (its
 * first day's midnight where the class is): not graded for that week.
 */
export const joinedDuringWeek = ({ classJoinedAtMs = null, weekKey } = {}) => {
  const joined = Number(classJoinedAtMs);
  if (classJoinedAtMs === null || classJoinedAtMs === undefined || !Number.isFinite(joined)) return false;
  const opens = weekOpensAt(weekKey);
  return opens !== null && joined > opens;
};

/** A Firestore Timestamp, a Date or epoch ms, as epoch ms; anything else null. */
export const epochMsOf = (value) => {
  if (value === null || value === undefined) return null;
  if (typeof value?.toMillis === 'function') return value.toMillis();
  if (value instanceof Date) return value.getTime();
  const ms = Number(value);
  return Number.isFinite(ms) ? ms : null;
};

/*
 * THE GOAL A STUDENT'S WEEK IS GRADED ON (decision 65, F1 and F2), the one rule
 * for it. The Classroom publisher grades with weekGoalAsGraded
 * (functions/lib/weeklyPathSync.js), and the teacher's weekly table is sent
 * weekGoalsAsGraded (getTeacherWeeklyPathCompletions' goalsByStudentId), so the
 * two cannot disagree.
 *
 * F1: the frozen goal; with none, the student never opened My Path that week
 * and is graded on the class's goal for the week as it opened (classWeekGoal),
 * nothing done.
 */
export const weekGoalAsGraded = ({ frozen = null, classGoal = null } = {}) => frozen || classGoal || null;

/**
 * Every student's goal for the week as graded, for the teacher's table: the
 * frozen goals as they are, weekGoalAsGraded for each student on the roster,
 * and F2's `joinedThisWeek: true` on a student who joined the class during the
 * week (the publisher skips them, not graded for it). Folding a result again
 * gives the same goals.
 */
export const weekGoalsAsGraded = ({ studentIds = [], goalsByStudentId = {}, classGoal = null, joinedThisWeekIds = [] } = {}) => {
  const clean = (value) => String(value ?? '').trim();
  const joined = new Set((Array.isArray(joinedThisWeekIds) ? joinedThisWeekIds : []).map(clean));
  const goals = { ...goalsByStudentId };
  for (const studentId of (Array.isArray(studentIds) ? studentIds : []).map(clean)) {
    if (!studentId) continue;
    const goal = weekGoalAsGraded({ frozen: goals[studentId], classGoal });
    if (joined.has(studentId)) goals[studentId] = { ...goal, joinedThisWeek: true };
    else if (goal) goals[studentId] = goal;
  }
  return goals;
};
