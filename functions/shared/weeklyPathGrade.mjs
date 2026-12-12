/*
 * THE WEEKLY PATH GRADE, IN THE ONE PLACE BOTH SIDES CAN REACH IT.
 *
 * This is the grading half of weeklyPathGoal.js, moved here rather than copied.
 * Cloud Functions deploy only the functions/ directory, so the scheduled job
 * that publishes a weekly grade to Google Classroom cannot import from src/.
 * The alternative was a second implementation of a live grading formula, which
 * is exactly how two systems begin quietly disagreeing about what a student
 * earned — and the student would have no way to tell which number was real.
 *
 * src/platform/path/weeklyPathGoal.js re-exports everything below, so nothing
 * that already imported these names had to change, and there is still exactly
 * one definition of the grade.
 *
 * Pure by construction: no Firestore, no googleapis, no network.
 */

const DAY = 24 * 60 * 60 * 1000;

/*
 * The week closes at midnight where the students are, not at midnight UTC
 * (dueAtFor in src/platform/path/weeklyPathGoal.js builds the deadline in this
 * zone), and since MP06 it also BEGINS there: weekKeyFor reads the week in this
 * zone. It lives here, beside the grade, so the sentence that names the due
 * day reads the same zone the deadline and the week were built in.
 */
export const WEEK_TIME_ZONE = 'America/Chicago';

const DUE_DAY_NAMES = Object.freeze(['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']);

const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const list = (value) => (Array.isArray(value) ? value : []);

const slotFramework = (value) => {
  const text = String(value || '').trim();
  return text && text !== 'course' && text !== 'auto' ? text : null;
};

/*
 * WHICH WEEK A MOMENT BELONGS TO, IN THE SCHOOL'S TIME ZONE (MP06).
 *
 * A week key is the date of the week's first day (Monday) as YYYY-MM-DD, and a
 * week runs from Monday 00:00 to Sunday 24:00 WHERE THE STUDENTS ARE
 * (WEEK_TIME_ZONE), the same zone the deadline is built in (dueAtFor). It used
 * to be read in UTC, which turns over at 7pm Central on Sunday (6pm in standard
 * time): from then on a student was shown next week's goal while this week still
 * had hours to run, and what they did was filed under next week.
 *
 * ONLY THE MOMENT THAT CHANGES WEEKS MOVED. The key has the same form, a Monday's
 * date, so every key already stored (goals, sessions, completions, Classroom
 * syncs, history) is still a valid key and is read as it always was; nothing is
 * migrated. A moment gets the same key as before except in that one window on
 * Sunday evening, where it now gets the week that is still running. Work done in
 * that window before this change keeps the next week's key it was stored with,
 * and the completion window (weeklyPathCompletion.mjs) already reaches across
 * the boundary, so it is still found and graded where it was.
 *
 * `weekKeyFor` takes an INSTANT. To step from one key to another (the week
 * before, the week after) use `shiftWeekKey`, which is date arithmetic: handing a
 * key's own midnight (Date.parse(`${key}T00:00:00Z`)) back to `weekKeyFor`
 * would read it as Sunday evening in Texas and land a week early.
 */
const dateFormatters = new Map();
const dateFormatterFor = (timeZone) => {
  if (!dateFormatters.has(timeZone)) {
    dateFormatters.set(timeZone, new Intl.DateTimeFormat('en-US', {
      timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
    }));
  }
  return dateFormatters.get(timeZone);
};

// The calendar date it is on a wall clock in `timeZone` at instant `ms`, as
// that date's midnight in UTC (so the rest is plain date arithmetic).
const calendarDateAsUtc = (ms, timeZone) => {
  try {
    const parts = {};
    for (const part of dateFormatterFor(timeZone).formatToParts(new Date(ms))) parts[part.type] = part.value;
    const local = Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day));
    if (Number.isFinite(local)) return local;
  } catch {
    // No time-zone data in this runtime (or an instant that is not a time).
    // The UTC date is what every caller got before the zone was read, and
    // dueAtFor falls back the same way.
  }
  const date = new Date(ms);
  return Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
};

// The week key of a calendar DATE (its midnight in UTC): no clock, no zone.
const weekKeyOfDate = (utcMidnight, weekStartsOn = 1) => {
  const day = new Date(utcMidnight).getUTCDay();
  const back = (day - weekStartsOn + 7) % 7;
  const start = new Date(utcMidnight - back * DAY);
  const month = String(start.getUTCMonth() + 1).padStart(2, '0');
  const dayOfMonth = String(start.getUTCDate()).padStart(2, '0');
  return `${start.getUTCFullYear()}-${month}-${dayOfMonth}`;
};

export const weekKeyFor = (now = Date.now(), weekStartsOn = 1, { timeZone = WEEK_TIME_ZONE } = {}) => (
  weekKeyOfDate(calendarDateAsUtc(now, timeZone), weekStartsOn)
);

/** The week key `weeks` whole weeks after (negative: before) `weekKey`. Date arithmetic, not a clock. */
export const shiftWeekKey = (weekKey, weeks = 0, weekStartsOn = 1) => (
  weekKeyOfDate(Date.parse(`${weekKey}T00:00:00Z`) + Math.round(Number(weeks) || 0) * 7 * DAY, weekStartsOn)
);

/**
 * The week that has most recently CLOSED at instant `now`: the week before the
 * one `now` is in, on every day of the week. (Not "three days ago": that is the
 * closed week only on Monday to Wednesday; from Thursday it is the open week.)
 */
export const closedWeekKeyFor = (now = Date.now(), weekStartsOn = 1, options = {}) => (
  shiftWeekKey(weekKeyFor(now, weekStartsOn, options), -1, weekStartsOn)
);

/**
 * The grading policy.
 *
 * WHY IT LEANS THIS FAR TOWARD COMPLETION. Adaptive practice exists to find out
 * what a student does not know yet. If the weekly grade punishes them for what
 * it discovers, the rational student response is to avoid the hard
 * recommendation — which destroys the evidence the whole system runs on. So
 * completion carries the grade and quality adjusts it.
 */
export const GRADING_POLICY = Object.freeze({
  completionWeight: 0.8,
  qualityWeight: 0.2,
  // A student who did everything asked of them passes. Full stop. This is a
  // floor, not a target: quality still lifts the grade above it.
  fullCompletionFloor: 80,
  passingGrade: 70,
});

// A weekly slot is more specific than a TEKS. The same standard may appear
// twice in one week for different purposes (current learning + retention, or
// course practice + assessment transfer). The stable key travels to the server
// and is what prevents one completed session from filling both rows.
export const weeklySlotKey = (session = {}, slot = session?.slot) => [
  Number(slot) || 0,
  String(session?.skillId || ''),
  String(session?.teksCode || ''),
  String(session?.purpose || ''),
  String(session?.context || 'course'),
  Number(session?.dok) || 0,
  Number(session?.difficultyBand) || 0,
].join('|');

/**
 * How many sessions a weekly goal can require: its count, but never more than
 * the slots the week was actually given.
 *
 * The planner can come back short — a student early in the course may have
 * three open skills, not four — and the week is then frozen with three cards.
 * Requiring four of them made a finished week impossible: the panel read
 * "3 of 4", the grade stopped near 75, and that is what Classroom received.
 * Weeks frozen before the count was capped at the server still carry the
 * larger number, so the cap is applied here, where every reader of the goal
 * (student panel, teacher table, Classroom publisher) gets it.
 *
 * A goal with no slots at all keeps its count: that is an older count-only
 * week, graded by count.
 */
export const requiredWeeklySessions = (goal = null) => {
  const requested = Math.max(0, Math.round(Number(goal?.goalSessions) || 0));
  const slots = list(goal?.sessions).length;
  if (!slots) return requested;
  return requested ? Math.min(requested, slots) : slots;
};

const completionMatchesLegacySlot = (slot, completion, weekKey) => {
  if (completion?.weekKey && weekKey && completion.weekKey !== weekKey) return false;
  const slotTeks = String(slot?.teksCode || '').trim();
  const completionTeks = String(completion?.teksCode || '').trim();
  if (!slotTeks || !completionTeks || slotTeks !== completionTeks) return false;
  const expectedFramework = slotFramework(slot?.context || slot?.assessmentFramework);
  const actualFramework = slotFramework(completion?.assessmentFramework || completion?.context);
  return expectedFramework === actualFramework;
};

/**
 * Match completed Path sessions to assigned weekly slots one-to-one.
 *
 * Modern sessions carry `weeklySlotKey`, so matching is exact. Older sessions
 * predate snapshots; they receive a controlled TEKS/framework fallback, but a
 * completion is consumed after one match and can never fill a second slot.
 * Unmatched voluntary practice stays mastery evidence and is excluded here.
 */
export const matchWeeklyGoalCompletions = ({ goal, completions = [] } = {}) => {
  const slots = list(goal?.sessions).map((session, index) => ({
    ...session,
    slot: Number(session?.slot) || index + 1,
    weeklySlotKey: session?.weeklySlotKey || weeklySlotKey(session, Number(session?.slot) || index + 1),
  }));
  const available = list(completions)
    .filter((entry) => entry?.status === 'completed')
    .map((entry, index) => ({ ...entry, __index: index }));
  const used = new Set();
  const matched = [];
  const strictAssignedMatching = goal?.assignmentState === 'assigned'
    || available.some((entry) => Boolean(entry.weeklySlotKey));

  // Historical weekly-grade rows predate frozen slot identity. Preserve their
  // count-based semantics so old weeks do not retroactively become zeroes.
  // Current assigned weeks are strict: only the frozen slot can earn that slot.
  if (!strictAssignedMatching) {
    const required = requiredWeeklySessions({ goalSessions: goal?.goalSessions, sessions: slots });
    available.slice(0, required).forEach((entry, index) => {
      const { __index, ...completion } = entry;
      used.add(__index);
      const slot = slots[index] || null;
      matched.push({
        ...completion,
        matchedSlot: slot?.slot || index + 1,
        weeklySlotKey: slot?.weeklySlotKey || completion.weeklySlotKey || null,
      });
    });
    return {
      matched,
      unmatched: available.filter((entry) => !used.has(entry.__index)).map(({ __index, ...entry }) => entry),
      slots,
    };
  }

  slots.forEach((slot) => {
    let match = available.find((entry) => !used.has(entry.__index)
      && entry.weeklySlotKey
      && entry.weeklySlotKey === slot.weeklySlotKey
      && (!entry.weekKey || !goal?.weekKey || entry.weekKey === goal.weekKey));
    if (!match) {
      match = available.find((entry) => !used.has(entry.__index)
        && !entry.weeklySlotKey
        && completionMatchesLegacySlot(slot, entry, goal?.weekKey));
    }
    if (!match) return;
    used.add(match.__index);
    const { __index, ...completion } = match;
    matched.push({ ...completion, matchedSlot: slot.slot, weeklySlotKey: slot.weeklySlotKey });
  });

  return {
    matched,
    unmatched: available.filter((entry) => !used.has(entry.__index)).map(({ __index, ...entry }) => entry),
    slots,
  };
};

/**
 * The grading weights, with the one invariant that cannot be configured away.
 *
 * A teacher may move the completion/quality balance. They may not create a
 * policy where a student who completed every required session can fail — that
 * is not a weighting preference, it is the failure mode the policy exists to
 * prevent.
 */
export const normalizeGradingPolicy = (policy = {}) => {
  const completionWeight = Number.isFinite(Number(policy?.completionWeight))
    ? clamp(Number(policy.completionWeight), 0, 1)
    : GRADING_POLICY.completionWeight;
  const passingGrade = Number.isFinite(Number(policy?.passingGrade))
    ? clamp(Number(policy.passingGrade), 0, 100)
    : GRADING_POLICY.passingGrade;

  return {
    completionWeight,
    qualityWeight: Number((1 - completionWeight).toFixed(4)),
    passingGrade,
    fullCompletionFloor: Math.max(
      passingGrade,
      Number.isFinite(Number(policy?.fullCompletionFloor))
        ? clamp(Number(policy.fullCompletionFloor), 0, 100)
        : GRADING_POLICY.fullCompletionFloor,
    ),
  };
};

/**
 * Where the student is against this week's goal.
 *
 * Completion counts FINISHED sessions. A session opened and abandoned is not
 * completion, and is also not a failure — it is simply not yet done.
 */
export const evaluateWeeklyGoalProgress = ({ goal, completions = [], now = Date.now() } = {}) => {
  const required = requiredWeeklySessions(goal);
  const { matched: done, unmatched } = matchWeeklyGoalCompletions({ goal, completions });
  const onTime = done.filter((entry) => !goal?.dueAt || Number(entry.completedAt) <= Number(goal.dueAt));

  const completed = Math.min(done.length, required);
  const remaining = Math.max(0, required - done.length);
  const daysLeft = goal?.dueAt ? Math.ceil((Number(goal.dueAt) - now) / DAY) : null;

  return {
    required,
    completed,
    completedOnTime: Math.min(onTime.length, required),
    remaining,
    // Work done past the deadline still counts as learning. It just does not
    // rewrite a grade that has already closed.
    lateCompletions: done.length - onTime.length,
    complete: remaining === 0,
    ratio: required ? Number((completed / required).toFixed(4)) : 0,
    daysLeft,
    overdue: Boolean(goal?.dueAt && now > Number(goal.dueAt) && remaining > 0),
    matchedCompletions: done,
    extraPracticeCompletions: unmatched,
  };
};

/**
 * The weekly Path grade.
 *
 * THE RULE: a student who completes all required adaptive practice must not
 * fail because the system discovered they still need remediation. Finding a gap
 * is the system working, and the student who exposed it did the right thing.
 *
 * After the due date the completion component FREEZES — the grade reflects what
 * was done by the deadline, per normal deadline policy — while continued
 * practice still feeds mastery, which lives elsewhere and is not a grade.
 */
/*
 * WHEN A CLOSED WEEK IS GRADED (the owner, 2026-12-11: "grade a closed week as
 * of when it was published"; docs/plans/2026-12-11-my-path-journey.md, F5).
 * One moment per student and week, decided here and used by the publisher, the
 * student's history and the teacher's table alike, so one number shows in all:
 *   - published: the moment the publisher graded it at (recorded with the send);
 *   - not published: the Monday job's scheduled time for the week, or now if
 *     that has not come yet (a week is live until it is graded).
 * Late work finished before the moment counts as the policy says; work finished
 * after it is not in that week's grade anywhere.
 */
// publishWeeklyPathGrades runs at 07:00 every Monday, America/Chicago (its schedule, "0 7 * * 1").
export const WEEKLY_PUBLISH_HOUR = 7;
export const WEEKLY_PUBLISH_DAY = 1;

const hourFormatters = new Map();
const zoneOffsetMs = (ms, timeZone) => {
  if (!hourFormatters.has(timeZone)) {
    hourFormatters.set(timeZone, new Intl.DateTimeFormat('en-US', {
      timeZone, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
    }));
  }
  const parts = {};
  for (const part of hourFormatters.get(timeZone).formatToParts(new Date(ms))) parts[part.type] = part.value;
  return Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day), Number(parts.hour), Number(parts.minute), Number(parts.second)) - Math.floor(ms / 1000) * 1000;
};
/** The instant a wall-clock time in `timeZone` happens (two passes, right across a clock change). */
const wallTimeUtc = (year, monthIndex, day, hour, timeZone) => {
  const wall = Date.UTC(year, monthIndex, day, hour, 0, 0);
  const first = wall - zoneOffsetMs(wall, timeZone);
  return wall - zoneOffsetMs(first, timeZone);
};

/** The instant week `weekKey` opens: 00:00 on its first day where the class is. */
export const weekOpensAt = (weekKey, { timeZone = WEEK_TIME_ZONE } = {}) => {
  const start = Date.parse(`${weekKey}T00:00:00Z`);
  if (!Number.isFinite(start)) return null;
  const day = new Date(start);
  return wallTimeUtc(day.getUTCFullYear(), day.getUTCMonth(), day.getUTCDate(), 0, timeZone);
};

/**
 * When week `weekKey` is due: the end of its due day (0 = Sunday) where the
 * class is, the instant src/platform/path/weeklyPathGoal.js dueAtFor gives a
 * student who freezes the week (held equal by weeklyPathClassGoal.test.mjs).
 * For a week nobody froze (F1): the class's goal for it is due when the class's was.
 */
export const weeklyDueAtFor = (weekKey, { weekStartsOn = 1, dueDayOfWeek = 0, timeZone = WEEK_TIME_ZONE } = {}) => {
  const start = Date.parse(`${weekKey}T00:00:00Z`);
  if (!Number.isFinite(start)) return null;
  const offset = (((Math.round(Number(dueDayOfWeek)) || 0) - weekStartsOn) % 7 + 7) % 7;
  const after = new Date(start + (offset + 1) * DAY);
  // The next local midnight, less a millisecond: 23:59:59.999 on the due day.
  return wallTimeUtc(after.getUTCFullYear(), after.getUTCMonth(), after.getUTCDate(), 0, timeZone) - 1;
};

/** When the Monday job publishes week `weekKey`: 07:00 on the first Monday of the weeks after it, in Texas. */
export const scheduledPublishAt = (weekKey, weekStartsOn = 1, { timeZone = WEEK_TIME_ZONE } = {}) => {
  const next = Date.parse(`${shiftWeekKey(weekKey, 1, weekStartsOn)}T00:00:00Z`);
  if (!Number.isFinite(next)) return null;
  const toMonday = (WEEKLY_PUBLISH_DAY - new Date(next).getUTCDay() + 7) % 7;
  const monday = new Date(next + toMonday * DAY);
  return wallTimeUtc(monday.getUTCFullYear(), monday.getUTCMonth(), monday.getUTCDate(), WEEKLY_PUBLISH_HOUR, timeZone);
};

/** The moment a student's week is graded at: when it was published, else when it will be (or now, if sooner). */
export const weeklyGradeMoment = ({ weekKey, weekStartsOn = 1, publishedAt = null, now = Date.now() } = {}) => {
  const sent = Number(publishedAt);
  if (Number.isFinite(sent) && sent > 0) return Math.min(sent, Number(now));
  const scheduled = scheduledPublishAt(weekKey, weekStartsOn);
  return scheduled === null ? Number(now) : Math.min(scheduled, Number(now));
};

/**
 * The week's grade as of `moment` (weeklyGradeMoment): only what was finished by then, graded then. With no moment,
 * today's grade. `afterGrading` counts completions finished after the moment, for a screen that names them.
 */
export const gradeWeeklyGoalAsOf = ({ goal, completions = [], moment = null, now = Date.now(), policy = null } = {}) => {
  const at = Number.isFinite(Number(moment)) && moment !== null ? Math.min(Number(moment), Number(now)) : Number(now);
  const all = list(completions);
  const counted = all.filter((entry) => !(Number(entry?.completedAt) > at));
  return { ...gradeWeeklyGoal({ goal, completions: counted, now: at, policy }), gradedAsOf: at, afterGrading: all.length - counted.length };
};

export const gradeWeeklyGoal = ({
  goal,
  completions = [],
  policy = null,
  now = Date.now(),
} = {}) => {
  const rules = policy ? normalizeGradingPolicy(policy) : (goal?.settings?.grading || normalizeGradingPolicy());
  const progress = evaluateWeeklyGoalProgress({ goal, completions, now });
  const frozen = Boolean(goal?.dueAt && now > Number(goal.dueAt));

  // Completion is measured on time. Quality is measured over everything that
  // has actually been finished, because the mathematics does not get worse for
  // having been done on Saturday.
  const completionRatio = progress.required
    ? Math.min(1, progress.completedOnTime / progress.required)
    : 0;

  const finished = progress.matchedCompletions || [];
  const graded = finished.filter((entry) => Number.isFinite(Number(entry?.accuracy)));
  const qualityRatio = graded.length
    ? graded.reduce((sum, entry) => sum + clamp(Number(entry.accuracy), 0, 1), 0) / graded.length
    // No quality evidence yet is not zero quality. Neutral, until there is
    // something to say.
    : null;

  const completionPoints = completionRatio * rules.completionWeight * 100;
  const qualityPoints = qualityRatio == null
    ? completionRatio * rules.qualityWeight * 100
    : qualityRatio * rules.qualityWeight * 100;

  let grade = completionPoints + qualityPoints;
  const floorApplied = completionRatio >= 1 && grade < rules.fullCompletionFloor;
  if (floorApplied) grade = rules.fullCompletionFloor;

  return {
    grade: Number(grade.toFixed(2)),
    passing: grade >= rules.passingGrade,
    frozen,
    progress,
    components: {
      completionRatio: Number(completionRatio.toFixed(4)),
      completionPoints: Number(completionPoints.toFixed(2)),
      qualityRatio: qualityRatio == null ? null : Number(qualityRatio.toFixed(4)),
      qualityPoints: Number(qualityPoints.toFixed(2)),
      floorApplied,
    },
    policy: rules,
    // A sentence a teacher can put in front of a parent. Full completion earns
    // the reassuring version whether or not the floor had to engage — the point
    // is what the student did, not which branch of the formula produced it.
    explanation: completionRatio >= 1
      ? 'Completed every assigned session. The grade reflects that, regardless of what the practice revealed.'
      : `${progress.completedOnTime} of ${progress.required} sessions completed by the due date.`,
  };
};

/**
 * The day this week's goal is due, named in the school's time zone ("Friday").
 *
 * Teachers choose the due day, so a fixed "Sunday night" told a class due on
 * Friday the wrong deadline. The name is read from goal.dueAt — the instant
 * the week actually closes, 11:59pm local — in WEEK_TIME_ZONE: that instant is
 * already the next morning in UTC, so a UTC weekday would name the day after.
 * A goal without a usable deadline falls back to its configured
 * dueDayOfWeek, and to null when neither is known, so the caller can say
 * "when the week closes" without naming a day it does not know.
 */
export const weeklyDueDayName = (goal = null, { timeZone = WEEK_TIME_ZONE } = {}) => {
  const dueAt = Number(goal?.dueAt);
  if (Number.isFinite(dueAt) && dueAt > 0) {
    try {
      const name = new Intl.DateTimeFormat('en-US', { timeZone, weekday: 'long' }).format(new Date(dueAt));
      if (DUE_DAY_NAMES.includes(name)) return name;
    } catch {
      // No time-zone data in this runtime. Naming the UTC weekday instead
      // would be a day late, so fall through to the configured day.
    }
  }
  const configured = goal?.settings?.dueDayOfWeek;
  return Number.isInteger(configured) && configured >= 0 && configured <= 6 ? DUE_DAY_NAMES[configured] : null;
};

/*
 * THE WEEK'S GRADE, IN WORDS A STUDENT CAN ACT ON.
 *
 * A progress bar says how much is done. It does not say what that is worth,
 * and "how am I doing" is the question students actually ask. The grade was
 * computed all along — it just went to Google Classroom on Monday morning and
 * was never shown to the person who earned it.
 *
 * THE NUMBER IS NOT RECOMPUTED HERE. It comes from gradeWeeklyGoal, the same
 * call the Classroom publisher makes. A second implementation for the student
 * view would drift, and the day it drifted a student would read one number on
 * their screen while their family read another in the gradebook — which is
 * exactly the failure this feature is supposed to prevent.
 *
 * MID-WEEK, THE NUMBER IS TRUE BUT NOT FINAL, AND SAYING SO IS THE WHOLE JOB.
 * A student two sessions into a four-session week is genuinely at a low score
 * and will be at a high one on Friday. The publisher already refuses to send a
 * grade before the week ends for that reason. Showing the same number without
 * the word "so far" would tell a student they are failing a week they have four
 * days left to finish, so the provisional grade is always labelled, and it is
 * always paired with what finishing is worth.
 *
 * WHAT FINISHING IS WORTH IS A PROMISE, NOT AN ESTIMATE. fullCompletionFloor is
 * a floor in the grading policy: a student who completes every session cannot
 * score below it whatever the practice revealed. That makes it safe to state as
 * a guarantee, and it is the one sentence that turns a discouraging mid-week
 * number into a reason to do the next session.
 */
export const describeWeeklyGradeForStudent = ({
  goal = null,
  completions = [],
  policy = null,
  now = Date.now(),
} = {}) => {
  if (!goal || !Array.isArray(goal.sessions) || !goal.sessions.length) return null;

  const graded = gradeWeeklyGoal({ goal, completions, policy, now });
  const { progress } = graded;
  const required = Number(progress?.required) || 0;
  const done = Number(progress?.completed) || 0;
  const remaining = Math.max(0, required - done);
  const complete = required > 0 && remaining === 0;
  const floor = Number(graded.policy?.fullCompletionFloor) || 0;
  const started = done > 0;

  // Once the week is closed the number stops moving, so it stops being "so far"
  // and becomes the grade.
  const final = Boolean(graded.frozen);
  // The number Classroom receives (two decimals at the default 100 points),
  // not a rounding of it: a student who read 97 while the gradebook showed
  // 96.67 would rightly ask which one is real.
  const score = graded.grade;

  const status = final ? 'final' : complete ? 'complete' : started ? 'in_progress' : 'not_started';

  const label = final ? "This week's grade" : 'Grade so far';

  const nextStep = final
    ? null
    : complete
      ? 'Every session is done. Anything else you practise this week is extra.'
      : `Finish ${remaining} more session${remaining === 1 ? '' : 's'} to earn at least ${floor}.`;

  const dueDay = weeklyDueDayName(goal);

  return {
    // The same number the gradebook will carry, out of 100.
    score,
    outOf: 100,
    final,
    complete,
    status,
    passing: graded.passing,
    label,
    headline: `${label}: ${score} out of 100`,
    nextStep,
    // Stated once, plainly, so a student is never surprised by where it went.
    teacherNote: final
      ? 'Your teacher has this grade for the week.'
      : dueDay
        ? `This goes to your teacher when the week closes on ${dueDay} night.`
        : 'This goes to your teacher when the week closes.',
    completed: done,
    required,
    remaining,
  };
};

/**
 * The weekly goal exactly as the Classroom publisher grades it.
 *
 * The publisher (weeklyPathSync → gradeWeeklyGoal) grades the frozen snapshot
 * document as it is stored. That document carries no `settings`, so the
 * default grading policy applies, and its own `dueAt`, so a due day the
 * teacher changes after the freeze applies from the next week. A screen that
 * grades the client-merged goal — the frozen snapshot plus the teacher's live
 * settings — would apply a policy the publisher never sees, and the student's
 * "Grade so far" could then differ from what Classroom receives. Every client
 * grade of an assigned (or simulated-frozen) week goes through this. A week
 * not yet frozen has no published grade and is graded as proposed.
 */
export const publishedWeeklyGoal = (goal) => {
  if (!goal || typeof goal !== 'object') return goal;
  if (goal.assignmentState !== 'assigned' && goal.assignmentState !== 'simulation') return goal;
  const { settings: _clientSettings, ...published } = goal;
  return published;
};
