"use strict";

/**
 * THE SERVER'S OWN FACTS FOR FREEZING A STUDENT'S WEEK.
 *
 * The week a student's browser proposes is only a proposal. How many sessions
 * the week is graded on, and which slots may be two-question retention checks,
 * are decided here from records the browser cannot write:
 *
 *   - settings/weeklyPathGoals — the teacher's settings, by class id, then by
 *     period (the client's storedWeeklyGoalForClassContext): the session count,
 *     and whether the teacher selects every session (the one setting that
 *     explains a week with fewer sessions than the count);
 *   - studentMasteryProfiles/{studentId} and studentRetentionSchedules/
 *     {studentId} — which skills are due a retention check, by the one rule:
 *     the student's assignment record (grades/{studentId}) and the class's
 *     assignments are read too, but only for a proposed Retention slot the
 *     server's profile alone does not explain (favourableMastery.js, MP22);
 *   - for a proposal shorter than the count (and only then), the server's own
 *     plan for the week (weeklyPathServerPlan.js): how many sessions the same
 *     planner the browser runs can fill on these records, the student's
 *     grades document and the class's assignments. A short week is accepted
 *     only when the server's plan is at least as short.
 *
 * Returns the options freezeWeeklyPathGoalProposal takes
 * (functions/shared/weeklyPathSlotAuthority.mjs).
 */

const { loadServerPlannedSessions } = require("./weeklyPathServerPlan");
const { getSharedSetting } = require("./sharedSettings");
const { retentionDueByOneRule } = require("./favourableMastery");
const mathPath = require("./mathPath");

const WEEKLY_GOAL_SETTINGS_DOC = "weeklyPathGoals";

const byCode = (map, code) => {
  if (!map || typeof map !== "object") return null;
  return map[code] || map[`texas:${code}`] || null;
};

/** The day a class's week starts (0 = Sunday), from its weekly settings; Monday when unset. */
const weekStartsOnFromConfig = (config) => (Number.isFinite(Number(config?.weekStartsOn))
  ? Math.min(6, Math.max(0, Math.round(Number(config.weekStartsOn))))
  : 1);

/**
 * The day a class's week starts, read from the same settings, by class id then
 * period, as its students' weeks were frozen with. The publisher and the
 * history use it, so a class's weeks are named the same everywhere.
 */
async function loadClassWeekStartsOn(db, classId) {
  const id = String(classId || "").trim();
  if (!id) return 1;
  const settingsSnapshot = await getSharedSetting(db, WEEKLY_GOAL_SETTINGS_DOC);
  const byClass = settingsSnapshot.exists ? (settingsSnapshot.data()?.byClass || {}) : {};
  if (byClass[id]) return weekStartsOnFromConfig(byClass[id]);
  // Settings kept by period: the class's period, read only when needed.
  const classSnapshot = await db.collection("classes").doc(id).get();
  const period = classSnapshot.exists ? classSnapshot.data()?.period : null;
  return weekStartsOnFromConfig((period && byClass[period]) || null);
}

/**
 * THE CLASS'S GOAL FOR A WEEK, as it stood when the week opened (F1, F2;
 * decision 65): one interface, so the week's goal is decided in one place.
 * The class's current config (by class id, then period, as the freeze reads
 * it), and the records the trigger recordWeeklyPathClassWeekGoals kept of each
 * week's first change (weeklyPathClassWeekGoals, by the same key), read
 * through classGoalForWeek. A class whose goal never changed has no records:
 * every week reads its current config.
 */
async function loadClassGoalForWeek(db, { classId = null, period = null, weekKey } = {}) {
  const settingsSnapshot = await getSharedSetting(db, WEEKLY_GOAL_SETTINGS_DOC);
  const byClass = settingsSnapshot.exists ? (settingsSnapshot.data()?.byClass || {}) : {};
  return classGoalForWeekFrom(db, byClass, { classId, period, weekKey });
}

/** The same, from settings already read (the freeze reads them once). */
async function classGoalForWeekFrom(db, byClass, { classId = null, period = null, weekKey } = {}) {
  const { CLASS_WEEK_GOALS_COLLECTION, classGoalForWeek } = await import("../shared/weeklyPathClassGoal.mjs");
  const id = String(classId || "").trim();
  const byPeriod = String(period || "").trim();
  const keys = [id, byPeriod].filter(Boolean);
  if (!keys.length) return null;
  const recorded = await db.collection(CLASS_WEEK_GOALS_COLLECTION).where("classKey", "in", keys).get();
  const recordsFor = (key) => recorded.docs.map((entry) => entry.data()).filter((record) => record.classKey === key);
  // The class's own key when it has a config or a record, else its period's.
  const key = keys.find((candidate) => byClass[candidate] || recordsFor(candidate).length) || null;
  if (!key) return null;
  return classGoalForWeek({ weekKey, current: byClass[key] || null, records: recordsFor(key) });
}

async function loadWeeklyFreezeInputs({ db, studentId, studentData = null, classRecord = null, goal = null, now = Date.now(), plannerOptions = {} } = {}) {
  const [slotAuthority, retentionCheck] = await Promise.all([
    import("../shared/weeklyPathSlotAuthority.mjs"),
    import("../shared/pathRetentionCheck.mjs"),
  ]);
  const [settingsSnapshot, profilesSnapshot, schedulesSnapshot] = await Promise.all([
    getSharedSetting(db, WEEKLY_GOAL_SETTINGS_DOC),
    db.collection("studentMasteryProfiles").doc(studentId).get(),
    db.collection("studentRetentionSchedules").doc(studentId).get(),
  ]);
  const byClass = settingsSnapshot.exists ? (settingsSnapshot.data()?.byClass || {}) : {};
  // The class's goal for the week being frozen, as it stood when the week opened (F2; decision 65): a change
  // the teacher made mid-week counts from the next week, so everyone in the class has the week's one goal.
  // The week is the proposal's, which freezeWeeklyPathGoalProposal holds to the current week.
  const config = /^\d{4}-\d{2}-\d{2}$/.test(String(goal?.weekKey || ""))
    ? await classGoalForWeekFrom(db, byClass, { classId: classRecord?.classId, period: classRecord?.period, weekKey: goal.weekKey })
    : ((classRecord?.classId && byClass[classRecord.classId]) || (classRecord?.period && byClass[classRecord.period]) || null);
  // Honors as the student's own screen reads it (the student's profile, as
  // My Math Path does), so an honest proposal is never short of the count.
  const courseLevel = studentData?.profile?.courseLevel ?? classRecord?.courseLevel ?? "";
  const honors = String(courseLevel).toLowerCase() === "honors";
  const profiles = profilesSnapshot.exists ? (profilesSnapshot.data()?.profiles || {}) : {};
  const schedules = schedulesSnapshot.exists ? (schedulesSnapshot.data()?.schedules || {}) : {};
  const requestedSessions = slotAuthority.weeklySessionsForClass({ config, honors });
  const shortWeekReason = config?.selectionMode === slotAuthority.TEACHER_SELECTED_MODE ? "teacherSelection" : null;
  // The server plans only when it has to: a proposal shorter than the count
  // that the teacher's own selection does not explain.
  const proposedCount = Array.isArray(goal?.sessions) ? goal.sessions.length : 0;
  const plannedSessions = !shortWeekReason && proposedCount > 0 && proposedCount < requestedSessions
    ? await loadServerPlannedSessions({
      db, studentId, classRecord, honors, requestedSessions, weeklyConfig: config, studentData,
      serverProfiles: profiles, retentionSchedules: schedules, now, plannerOptions,
    })
    : null;
  // The day the class's week starts, read as the student's screen reads it
  // (weeklyPathGoal.js): a week's key must be that day.
  const weekStartsOn = weekStartsOnFromConfig(config);
  // A Retention slot stays a two-question check for a skill due one by the
  // ONE rule (MP22): Mastered by the server's record or by the assignment
  // record, as the student's screen planned it. It used to read the server's
  // profile alone, so a skill Mastered in assignment work froze as a Review.
  // Decided here, once, for the proposal's own Retention slots, keyed as the
  // freeze keys a slot (displayTeks of canonicalTeks).
  const retentionCodes = (Array.isArray(goal?.sessions) ? goal.sessions : [])
    .filter((session) => retentionCheck.isRetentionPurpose(session?.purpose))
    .map((session) => mathPath.displayAlignmentKey(mathPath.canonicalAlignmentKey(session?.teksCode || session?.skillId)))
    .filter(Boolean);
  const dueByOneRule = retentionCodes.length
    ? await retentionDueByOneRule({
      db, studentId, studentData, classRecord, serverProfiles: profiles, schedules, displayCodes: retentionCodes, now, plannerOptions,
    })
    : new Map();
  return {
    requestedSessions,
    shortWeekReason,
    plannedSessions,
    weekStartsOn,
    retentionDue: (displayCode) => (dueByOneRule.has(displayCode)
      ? dueByOneRule.get(displayCode)
      : retentionCheck.retentionCheckIsDue({
        profile: byCode(profiles, displayCode),
        schedule: byCode(schedules, displayCode),
        now,
      })),
  };
}

module.exports = { loadClassGoalForWeek, loadClassWeekStartsOn, loadWeeklyFreezeInputs, weekStartsOnFromConfig, WEEKLY_GOAL_SETTINGS_DOC };
