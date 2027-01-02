"use strict";

/*
 * THE FIGURE OF A CYCLE GOAL: THE READS (the rule is functions/shared/goalKinds.mjs).
 *
 * Reads only: nothing here writes. Called by functions/lib/goalCycleStore.js for one student's goal, after the
 * callable has checked both switches and who is asking. Every figure is counted from records the platform already
 * keeps for its own screens; nothing new is recorded for a goal.
 *
 *   skill      studentMasteryProfiles/{studentId} (the level now) and, at the end, the weekly mastery history: the
 *              same reads and the same rule as the goals that came before cycles (studentGoals.mjs goalVerdict).
 *   onTime     the class's assignments (one array-contains query, light fields, then the few due in the goal's days
 *              read whole), the student's own grades record, their private due-date record and a Practice Pass for
 *              each. Finished: every question that counts for this student is closed (correct, or out of tries).
 *   pathWeeks  the weekly Path history exactly as the student's own My Path shows it (lib/weeklyPathHistory.js).
 *   testScore  testCycleRecords of the student: a Test's score counts only once its state is released.
 *
 * Bounded: at most WORK_LIMIT class assignments are listed and at most WORK_IN_GOAL_LIMIT read whole; at most
 * TESTS_LIMIT Test records. Past a bound the figure says so (`incomplete`) and is not used to end a goal as reached.
 */

const { runtimeIncludedQuestionIndices, runtimeIncludedQuestionIndicesForSection } = require("./assignmentRuntime");
const studentWorkloadIndices = require("./studentWorkloadIndices");
const mathPath = require("./mathPath");

const WORK_LIMIT = 300;
const WORK_IN_GOAL_LIMIT = 40;
const TESTS_LIMIT = 200;
const WEEKLY_PATH_GOAL_SNAPSHOTS = "weeklyPathGoalSnapshots";
const TEST_CYCLE_RECORDS = "testCycleRecords";
const DAY = 24 * 60 * 60 * 1000;

let modules = null;
const load = async () => {
  if (!modules) {
    const [kinds, goals, calendar, overrides, support, rewards, weeks, history, testRecord] = await Promise.all([
      import("../shared/goalKinds.mjs"),
      import("../shared/studentGoals.mjs"),
      import("../shared/instructionalCalendar.mjs"),
      import("../shared/studentAssignmentOverrides.mjs"),
      import("../shared/supportDeadline.mjs"),
      import("../shared/classPointRewards.mjs"),
      import("../shared/weeklyPathGrade.mjs"),
      import("../shared/masteryHistory.mjs"),
      import("../shared/testCycleRecord.mjs"),
    ]);
    modules = { kinds, goals, calendar, overrides, support, rewards, weeks, history, testRecord };
  }
  return modules;
};

const toMillis = (value) => {
  if (value == null) return null;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value?.toMillis === "function") return value.toMillis();
  const parsed = Date.parse(String(value));
  return Number.isFinite(parsed) ? parsed : null;
};
const closed = (record) => record?.status === "correct" || record?.status === "expired";

/**
 * The class's published assignments with a due time, light: [{ id, classDueAtMs }] and whether the list was cut.
 * Read once for a class and handed to every student's figure (`classWork`).
 */
async function readClassWork(db, classId) {
  const { calendar, support } = await load();
  const { docs } = await db.collection("assignments").where("assignedClassIds", "array-contains", classId)
    .select("dueAt", "dueDate", "unpublished", "archived").limit(WORK_LIMIT + 1).get();
  const list = docs.slice(0, WORK_LIMIT).map((doc) => ({ id: doc.id, data: doc.data() || {} }))
    .filter(({ data }) => data.unpublished !== true && data.archived !== true)
    .map(({ id, data }) => ({ id, classDueAtMs: calendar.parseInstant(data.dueAt || data.dueDate, { endOfDay: true, timeZone: support.SUPPORT_DEADLINE_TIME_ZONE }) }))
    .filter((entry) => Number.isFinite(entry.classDueAtMs));
  return { list, more: docs.length > WORK_LIMIT };
}

/** The class's assignments due around [from, to), read whole once for the class: Map(id -> assignment). */
async function readWorkInGoal(db, classWork, { from, to }) {
  // A student's own due time is never earlier than the class's, and extra time is a matter of days.
  const near = classWork.list.filter((entry) => entry.classDueAtMs < to && entry.classDueAtMs >= from - 14 * DAY)
    .sort((a, b) => a.classDueAtMs - b.classDueAtMs);
  const kept = near.slice(0, WORK_IN_GOAL_LIMIT);
  const snapshots = kept.length ? await db.getAll(...kept.map((entry) => db.collection("assignments").doc(entry.id))) : [];
  const assignments = new Map(snapshots.filter((snapshot) => snapshot.exists).map((snapshot) => [snapshot.id, { ...snapshot.data(), id: snapshot.id }]));
  return { assignments, more: classWork.more || near.length > kept.length };
}

/** One student's standing on each assignment of the goal's days, as onTimeFigure counts it. */
async function studentWork(db, { studentId, classId, gradeData, workInGoal }) {
  const { overrides, support, rewards } = await load();
  const ids = [...workInGoal.assignments.keys()];
  if (!ids.length) return [];
  const overrideRefs = ids.map((id) => db.collection(overrides.STUDENT_ASSIGNMENT_OVERRIDES_COLLECTION).doc(overrides.studentAssignmentOverrideId(studentId, id)));
  const passRefs = ids.map((id) => db.collection("classPointRewardRedemptions")
    .doc(rewards.practicePassRedemptionId({ studentId, classId, assignmentId: id, rewardCode: rewards.PRACTICE_PASS_REWARD_CODE })));
  const snapshots = await db.getAll(...overrideRefs, ...passRefs);
  const work = [];
  for (let at = 0; at < ids.length; at += 1) {
    const assignment = workInGoal.assignments.get(ids[at]);
    const privateOverride = snapshots[at].exists ? snapshots[at].data() || null : null;
    const pass = snapshots[ids.length + at];
    const withSupport = support.withStudentSupportDates(assignment, studentId, gradeData.profile || null);
    const resolved = overrides.resolveStudentOverride({ assignment: withSupport, studentId, privateOverride });
    const deadlines = overrides.resolveStudentDeadlines({ assignment: withSupport, override: resolved, timeZone: support.SUPPORT_DEADLINE_TIME_ZONE });
    // eslint-disable-next-line no-await-in-loop
    const omitted = await studentWorkloadIndices.studentOmittedFor({ assignment, gradeData, assignmentId: assignment.id });
    const waived = rewards.isActivePracticePassRedemption(pass.exists ? pass.data() : null)
      ? runtimeIncludedQuestionIndicesForSection(assignment, "practice") : [];
    const indices = runtimeIncludedQuestionIndices(assignment).filter((index) => !omitted.has(index) && !waived.includes(index));
    const tracker = gradeData.gradesByAssignment?.[assignment.id] || {};
    const complete = indices.length > 0 && indices.every((index) => closed(tracker[index] ?? tracker[String(index)]));
    const times = indices.map((index) => toMillis((tracker[index] ?? tracker[String(index)])?.lastAttemptAt)).filter(Number.isFinite);
    work.push({
      assignmentId: assignment.id,
      dueAtMs: deadlines.dueAtMs,
      excused: deadlines.excused === true || indices.length === 0,
      complete,
      finishedAtMs: complete && times.length ? Math.max(...times) : null,
    });
  }
  return work;
}

/** The student's Tests as testScoreFigure reads them: only a released Test carries a release time. */
async function readTests(db, { studentId, classId }) {
  const { testRecord } = await load();
  const { docs } = await db.collection(TEST_CYCLE_RECORDS).where("studentId", "==", studentId).limit(TESTS_LIMIT + 1).get();
  const tests = docs.slice(0, TESTS_LIMIT).map((doc) => ({ id: doc.id, record: testRecord.normalizeTestCycleRecord(doc.data() || {}) }))
    // A Test of another class is not this class's next Test. A record that names no class is kept.
    .filter(({ record }) => !record.classId || record.classId === classId)
    // Where the first score came from outside, the platform holds no Test of its own to count.
    .filter(({ record }) => !record.externalAssessment)
    .map(({ id, record }) => ({
      assignmentId: id,
      score: record.test?.rawScore ?? null,
      submittedAt: record.test?.submittedAt ?? null,
      releasedAt: record.test?.state === "released" ? record.test?.releasedAt ?? null : null,
    }));
  return { tests, more: docs.length > TESTS_LIMIT };
}

/**
 * The figure of one cycle goal between the goal's start and `to` (now, or where its cycle stopped).
 * `shared` is a per-class cache ({}): the class's work is read once however many students are asked about.
 * `deps.weekStartsOn(classId)` gives the day the class's week starts; `deps.loadWeeklyPathHistory` is
 * lib/weeklyPathHistory.js's. Returns the figure, with `incomplete: true` when a bound cut a read.
 */
async function cycleGoalFigure(db, deps, { goal, studentId, classId, gradeData = null, to, now, shared = {} }) {
  const { kinds, goals, weeks } = await load();
  const from = Number(goal.startsAt);
  const until = Math.min(Number(to), now);
  if (goal.kind === kinds.CYCLE_GOAL_KIND.SKILL) {
    const snapshot = await db.collection("studentMasteryProfiles").doc(studentId).get();
    const profiles = (snapshot.exists && snapshot.data()?.profiles) || {};
    return { kind: goal.kind, started: goal.start?.status || null, now: goals.skillStatus(profiles[goal.standard]), source: kinds.FIGURE_SOURCE.skill };
  }
  if (goal.kind === kinds.CYCLE_GOAL_KIND.ON_TIME) {
    if (!shared.classWork) shared.classWork = readClassWork(db, classId);
    const classWork = await shared.classWork;
    const key = `work:${from}:${until}`;
    if (!shared[key]) shared[key] = readWorkInGoal(db, classWork, { from, to: until });
    const workInGoal = await shared[key];
    const grades = gradeData || (await db.collection("grades").doc(studentId).get()).data() || {};
    const hydrated = deps.hydrateGradeData
      ? await deps.hydrateGradeData({ db, gradeRef: db.collection("grades").doc(studentId), gradeData: grades, assignmentIds: [...workInGoal.assignments.keys()] })
      : grades;
    const work = await studentWork(db, { studentId, classId, gradeData: hydrated, workInGoal });
    return { ...kinds.onTimeFigure({ work, from, to: until }), ...(workInGoal.more ? { incomplete: true } : {}) };
  }
  if (goal.kind === kinds.CYCLE_GOAL_KIND.PATH_WEEKS) {
    const weekStartsOn = await deps.weekStartsOn(classId);
    const history = await deps.loadWeeklyPathHistory(db, {
      studentId, now: until, displayTeks: mathPath.displayAlignmentKey, weekStartsOn, goalCollection: WEEKLY_PATH_GOAL_SNAPSHOTS,
    });
    // A week counts once it is over, or as soon as it is finished.
    const counted = (history.weeks || []).filter((week) => week.hasGoal && (week.closed || week.hit))
      .map((week) => ({ weekKey: week.weekKey, required: week.required, hit: week.hit === true }));
    const figure = kinds.pathWeeksFigure({ weeks: counted, fromWeek: weeks.weekKeyFor(from, weekStartsOn), toWeek: weeks.weekKeyFor(until - 1, weekStartsOn) });
    return { ...figure, ...(history.truncated ? { incomplete: true } : {}) };
  }
  if (goal.kind === kinds.CYCLE_GOAL_KIND.TEST_SCORE) {
    const { tests, more } = await readTests(db, { studentId, classId });
    return { ...kinds.testScoreFigure({ tests, from, to: until }), ...(more ? { incomplete: true } : {}) };
  }
  throw new Error(`No figure is kept for a ${goal.kind} goal.`);
}

/** A skill goal's result at its end, by the rule the earlier goals use: { status, endStatus, verdictWeek }. */
async function skillGoalVerdict(db, { goal, studentId, stopsAt }) {
  const { goals, history } = await load();
  const snapshot = await db.collection(history.MASTERY_HISTORY_COLLECTION).doc(studentId).get();
  return goals.goalVerdict({ goal: { ...goal, endsAt: stopsAt }, history: snapshot.exists ? snapshot.data() : null });
}

module.exports = { cycleGoalFigure, skillGoalVerdict, readClassWork, WORK_LIMIT, WORK_IN_GOAL_LIMIT, TESTS_LIMIT };
