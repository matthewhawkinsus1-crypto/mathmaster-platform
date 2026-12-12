/*
 * PAST WEEKS, THEIR GRADES, AND THE "WEEKS HIT" STREAK — ONE DEFINITION.
 *
 * The weekly panel shows THIS week. On Monday last week's goal, the grade it
 * earned and whether it was hit vanished from the student's screen, although
 * the grade had just gone to their teacher's gradebook.
 *
 * Every number here comes from the functions the Classroom publisher uses:
 * completions from weeklyPathCompletion.mjs (only a session the server marked
 * completed, inside the week's window) and the grade from gradeWeeklyGoal, over
 * the FROZEN weekly goal (weeklyPathGoalSnapshots/{studentId}__{weekKey}). The
 * grade a student reads for a past week is therefore the grade the gradebook
 * received — a second formula here is how the two would start to disagree.
 *
 * A grade is given only for a CLOSED week. Mid-week the Path panel owns "grade
 * so far", with its own wording about what finishing is worth; repeating a
 * provisional number here would put two numbers for one week on two tabs.
 *
 * THE STREAK. Consecutive weeks whose goal was HIT — every assigned session
 * done by the due date, which is exactly the grade's full completion credit.
 * The week still in progress never breaks it: it joins the streak the moment
 * it is hit and is otherwise not counted yet. A closed week that was not hit
 * ends it, and that includes a week with no goal at all (the Path was never
 * opened, so nothing was assigned and nothing was graded): a streak claims
 * "in a row", and a week nobody worked is not one of them.
 *
 * Pure: no Firestore. Shared by the getMyWeeklyPathHistory callable, the
 * Teacher Path Simulator (the same builder over its synthetic sessions) and any
 * reward reader that needs "hit N weeks in a row".
 */

import { gradeWeeklyGoalAsOf, shiftWeekKey, weekKeyFor, weeklyGradeMoment } from './weeklyPathGrade.mjs';
import { weeklyActiveSeconds } from './pathActiveTime.mjs';
import { collectWeeklyPathSessions, weeklyCompletionWindow } from './weeklyPathCompletion.mjs';

export const WEEKLY_PATH_HISTORY_WEEKS = 12;

const WEEK_KEY = /^\d{4}-\d{2}-\d{2}$/;

const isWeekKey = (value) => {
  const text = String(value ?? '');
  return WEEK_KEY.test(text) && Number.isFinite(Date.parse(`${text}T00:00:00Z`));
};

/** This week and the ones before it, newest first. Deterministic: no scan. */
export const recentWeeklyPathWeekKeys = (now = Date.now(), count = WEEKLY_PATH_HISTORY_WEEKS, weekStartsOn = 1) => {
  const current = weekKeyFor(now, weekStartsOn);
  const total = Math.max(1, Math.min(52, Math.round(Number(count) || WEEKLY_PATH_HISTORY_WEEKS)));
  return Array.from({ length: total }, (_, index) => shiftWeekKey(current, -index, weekStartsOn));
};

/** One time range covering every listed week's completion window, or null. */
export const weeklyPathHistoryWindow = (weekKeys = []) => {
  const windows = (Array.isArray(weekKeys) ? weekKeys : []).map(weeklyCompletionWindow).filter(Boolean);
  if (!windows.length) return null;
  return {
    start: Math.min(...windows.map((window) => window.start)),
    end: Math.max(...windows.map((window) => window.end)),
  };
};

// A frozen goal with its sessions, or the class's goal a student who never opened My Path was graded on (F1:
// weeklyPathClassGoal.mjs classWeekGoal, no sessions, its count in goalSessions).
const hasWeeklyGoal = (goal) => Boolean(goal && (
  (Array.isArray(goal.sessions) && goal.sessions.length) || (goal.fromClassGoal === true && Number(goal.goalSessions) > 0)
));

/**
 * One week as the student's history shows it.
 *
 * `completions` must be the week's completions as the publisher collects them
 * (collectWeeklyPathSessions for that weekKey). `hit` is full on-time
 * completion.
 *
 * `published` is what the Classroom publisher actually sent for this student
 * and week (weeklyPathClassroomSyncs → publishedByStudentId[studentId]). When
 * it exists, THAT is the grade: the quality half of the grade counts work
 * finished after the deadline, so recomputing a closed week after Monday's
 * publish could show a number Classroom never received. Without a published
 * record the week shows the MathMaster weekly grade once it is closed, and says
 * it was not sent (`gradeSource`).
 */
export const summarizeWeeklyPathWeek = ({
  weekKey,
  goal = null,
  completions = [],
  now = Date.now(),
  currentWeekKey = weekKeyFor(now),
  published = null,
  weekStartsOn = 1,
} = {}) => {
  const key = String(weekKey || '');
  const current = key === currentWeekKey;
  if (!hasWeeklyGoal(goal)) {
    return {
      weekKey: key,
      current,
      hasGoal: false,
      // Nothing was assigned. Once the week is over it is a week not hit.
      closed: key < currentWeekKey,
      hit: false,
      required: 0,
      completed: 0,
      completedOnTime: 0,
      lateCompletions: 0,
      finishedAfterGrading: 0,
      grade: null,
      score: null,
      gradeSource: null,
      publishedAt: null,
      passing: null,
      dueAt: null,
    };
  }

  // As of the one moment the week is graded at (F5): its publish, else the Monday job's time, else now.
  const moment = weeklyGradeMoment({ weekKey: key, weekStartsOn, publishedAt: published?.gradedAsOf ?? published?.at ?? null, now });
  const graded = gradeWeeklyGoalAsOf({ goal, completions, moment, now });
  const dueAt = Number(goal.dueAt) || null;
  const publishedScore = published && Number.isFinite(Number(published.score)) ? Number(published.score) : null;
  // Sent, and since changed by the teacher in Classroom (the sync saw the edit):
  // the score is still what MathMaster sent, and the source says it was changed.
  const teacherChanged = publishedScore !== null && Number.isFinite(Number(published?.teacherChangedAt));
  // Closed exactly when the grade is final. A goal frozen without a due date
  // never freezes its grade, so it closes with its calendar week instead. And
  // no week stays open past its completion window, whatever due date it was
  // stored with: an open week never ends a streak.
  const windowEnd = weeklyCompletionWindow(key)?.end ?? Number.POSITIVE_INFINITY;
  const closed = graded.frozen || now >= windowEnd || (!dueAt && key < currentWeekKey);
  return {
    weekKey: key,
    current,
    hasGoal: true,
    closed,
    hit: graded.components.completionRatio >= 1,
    required: graded.progress.required,
    completed: graded.progress.completed,
    completedOnTime: graded.progress.completedOnTime,
    lateCompletions: graded.progress.lateCompletions,
    // Sessions for this week finished after it was graded: in no number, named so the student knows (F5).
    finishedAfterGrading: graded.afterGrading,
    // Active seconds on the week's sessions, where recorded (F7; off as shipped, when it is absent).
    ...(completions.some((entry) => Number.isFinite(Number(entry?.activeSeconds))) ? { activeSeconds: weeklyActiveSeconds(completions) } : {}),
    // The number Classroom was sent, when it was sent; otherwise, once the
    // week is closed, the MathMaster weekly grade.
    grade: publishedScore ?? (closed ? graded.grade : null),
    score: publishedScore ?? (closed ? graded.grade : null),
    gradeSource: teacherChanged ? 'classroomChangedByTeacher' : publishedScore !== null ? 'classroom' : (closed ? 'mathmaster' : null),
    publishedAt: publishedScore !== null ? (Number(published?.at) || null) : null,
    // The teacher's own grade is not ours to judge: no passing mark is given for it.
    passing: teacherChanged ? null : publishedScore !== null
      ? publishedScore >= Number(graded.policy?.passingGrade ?? 0)
      : (closed ? graded.passing : null),
    dueAt,
  };
};

/**
 * Consecutive weeks hit, counting back from the newest. An open week that is
 * not hit yet is skipped; the first closed week that was not hit ends the
 * count. `atLeast` means no end was found inside the weeks given, so the real
 * streak may be longer than the window.
 */
export const weeklyPathStreak = (weeks = []) => {
  const newestFirst = (Array.isArray(weeks) ? weeks : [])
    .filter((week) => isWeekKey(week?.weekKey))
    .sort((a, b) => b.weekKey.localeCompare(a.weekKey));
  let count = 0;
  let includesOpenWeek = false;
  let endedBy = null;
  for (const week of newestFirst) {
    if (week.hit) {
      count += 1;
      if (!week.closed) includesOpenWeek = true;
      continue;
    }
    if (!week.closed) continue;
    endedBy = week.weekKey;
    break;
  }
  return { weeks: count, includesOpenWeek, atLeast: count > 0 && endedBy === null, endedBy };
};

/**
 * The whole history: one row per week (newest first), the streak and totals.
 *
 * `goalsByWeekKey` holds the frozen goals; `sessions` are pathSessions
 * documents as [{ id, data }] covering weeklyPathHistoryWindow(weekKeys).
 */
export const buildWeeklyPathHistory = ({
  weekKeys = null,
  goalsByWeekKey = {},
  sessions = [],
  now = Date.now(),
  displayTeks = null,
  truncated = false,
  // weekKey → what the Classroom publisher sent this student ({ score, points, at }).
  publishedByWeekKey = {},
  // The day the class's week starts (0 = Sunday); its weeks are keyed by that day.
  weekStartsOn = 1,
  // F2 (decision 65): the weeks the student joined their class in (weeklyPathClassGoal.mjs joinedDuringWeek).
  joinedWeekKeys = [],
} = {}) => {
  const currentWeekKey = weekKeyFor(now, weekStartsOn);
  const joined = new Set(Array.isArray(joinedWeekKeys) ? joinedWeekKeys : []);
  const requested = Array.isArray(weekKeys) && weekKeys.length ? weekKeys : recentWeeklyPathWeekKeys(now, undefined, weekStartsOn);
  const keys = [...new Set(requested.filter(isWeekKey))]
    .filter((key) => key <= currentWeekKey)
    .sort((a, b) => b.localeCompare(a));
  const weeks = keys.map((weekKey) => {
    const goal = goalsByWeekKey?.[weekKey] || null;
    const completions = hasWeeklyGoal(goal)
      ? collectWeeklyPathSessions({ sessions, weekKey, displayTeks }).completions
      : [];
    const week = summarizeWeeklyPathWeek({ weekKey, goal, completions, now, currentWeekKey, published: publishedByWeekKey?.[weekKey] || null, weekStartsOn });
    // F2: joined the class during this week, so it is not graded: no number, neither a hit nor a miss.
    return joined.has(weekKey)
      ? { ...week, joinedThisWeek: true, hit: false, grade: null, score: null, gradeSource: null, publishedAt: null, passing: null }
      : week;
  });
  // A week the student joined their class in is judged neither way: not in the streak, not in the counts.
  const judged = weeks.filter((week) => !week.joinedThisWeek);
  return {
    currentWeekKey,
    weeks,
    streak: weeklyPathStreak(judged),
    weeksHit: weeks.filter((week) => week.hit).length,
    weeksWithGoal: weeks.filter((week) => week.hasGoal).length,
    // The weeks "N of M recent weeks hit" can judge: every closed week that
    // had a goal, and an open one only once it is hit. The week in progress
    // is not a miss, here as in the streak.
    weeksCounted: judged.filter((week) => week.hasGoal && (week.closed || week.hit)).length,
    // A partial read of the student's sessions would grade a week too low; the
    // screen has to be able to say so rather than present it as fact.
    truncated: Boolean(truncated),
  };
};
