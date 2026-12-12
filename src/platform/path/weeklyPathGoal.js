// Weekly Path Goals — sessions, not consumable TEKS.
//
// THE MISTAKE THIS MODULE EXISTS TO AVOID. The obvious design is "four TEKS a
// week", and it breaks in the second month: a student retires four standards a
// week, runs out of course standards before spring, and the platform has
// nothing left to offer them. A TEKS is not a credit that gets spent. It comes
// back for initial learning, for mastery development, for prerequisite
// recovery, for retention, for cumulative review, for CCMR transfer, and for
// future related instruction.
//
// So the unit of a weekly goal is a SESSION. Four sessions a week is a
// commitment about the student's time, which is a real and finite thing. Which
// standards fill them is decided fresh each week by the recommendation engine,
// and the same standard may legitimately appear in October and again in March.
//
// Pure: no Firestore, no clock of its own. Persistence and the real clock are
// the caller's.

import { PURPOSE, PURPOSE_LABEL } from './recommendationV2.js';
import { attachWeeklyAlternatives, describeWeeklySlotSwaps } from './weeklyPathChoice.js';
// The grading half of this module now lives in functions/shared so the Cloud
// Function that publishes weekly grades to Google Classroom can reach it too.
// Re-exported here so nothing that already imported these names had to change.
import {
  GRADING_POLICY,
  WEEK_TIME_ZONE,
  evaluateWeeklyGoalProgress,
  describeWeeklyGradeForStudent,
  gradeWeeklyGoal,
  gradeWeeklyGoalAsOf,
  matchWeeklyGoalCompletions,
  normalizeGradingPolicy,
  publishedWeeklyGoal,
  weekKeyFor,
  weeklyDueDayName,
  weeklySlotKey,
  requiredWeeklySessions,
} from '../../../functions/shared/weeklyPathGrade.mjs';

export {
  GRADING_POLICY,
  WEEK_TIME_ZONE,
  evaluateWeeklyGoalProgress,
  describeWeeklyGradeForStudent,
  gradeWeeklyGoal,
  matchWeeklyGoalCompletions,
  normalizeGradingPolicy,
  publishedWeeklyGoal,
  weekKeyFor,
  weeklyDueDayName,
  weeklySlotKey,
  requiredWeeklySessions,
};

const DAY = 24 * 60 * 60 * 1000;

/**
 * Session counts. Teacher-configurable inside a range that stays honest about
 * what a week of adolescent attention actually holds.
 *
 * These are STARTING defaults. The brief is explicit that they should later be
 * calibrated from real time-on-task, so they live in one exported constant
 * rather than scattered through the UI.
 */

export const WEEKLY_GOAL = Object.freeze({
  REGULAR_DEFAULT: 4,
  HONORS_DEFAULT: 5,
  MINIMUM: 3,
  MAXIMUM: 6,
});

/** Who picks the standards. The default is autonomous, deliberately. */
export const SELECTION_MODE = Object.freeze({
  AUTOMATIC: 'automatic',
  HYBRID: 'hybrid',
  TEACHER_SELECTED: 'teacherSelected',
});

export const SELECTION_MODE_LABEL = Object.freeze({
  [SELECTION_MODE.AUTOMATIC]: 'MathMaster selects',
  [SELECTION_MODE.HYBRID]: 'Your picks first, then MathMaster',
  [SELECTION_MODE.TEACHER_SELECTED]: 'You select every session',
});

export const CCMR_EXPECTATION = Object.freeze({
  NONE: 'none',
  RECOMMENDED: 'recommended',
  REQUIRED: 'required',
});

export const FRAMEWORK = Object.freeze({
  AUTO: 'auto',
  DIGITAL_SAT: 'digitalSAT',
  ACT: 'act',
  TSIA2: 'tsia2',
  ASVAB: 'asvab',
});


const clamp = (value, low, high) => Math.max(low, Math.min(high, value));

/**
 * The day a class's week starts, 0 = Sunday, read as the server reads it when
 * a student's goal is frozen (functions/lib/weeklyPathFreezeInputs.js): the
 * stored day, rounded and kept to 0..6, or Monday when none is stored. Every
 * screen asks this. Four used `config.weekStartsOn || 1`, which turned a
 * stored Sunday into Monday: the goal was frozen under the Sunday week, and
 * the student's card and the teacher's completions looked in the Monday one.
 */
export const weekStartsOnFor = (config) => (Number.isFinite(Number(config?.weekStartsOn))
  ? clamp(Math.round(Number(config.weekStartsOn)), 0, 6) : 1);
const list = (value) => (Array.isArray(value) ? value : []);
const oneOf = (value, allowed, fallback) => (
  Object.values(allowed).includes(value) ? value : fallback
);

const slotFramework = (value) => {
  const text = String(value || '').trim();
  return text && text !== 'course' && text !== 'auto' ? text : null;
};


/**
 * A teacher's settings, made safe.
 *
 * Everything here has a working default, because the governing rule is that a
 * teacher who configures NOTHING still gets a functioning autonomous Path. A
 * blank settings record must never be the reason a student has no work.
 */
export const normalizeWeeklyGoalConfig = (config = {}, { honors = false } = {}) => {
  const requested = Number(config?.sessions);
  const sessions = Number.isFinite(requested)
    ? clamp(Math.round(requested), WEEKLY_GOAL.MINIMUM, WEEKLY_GOAL.MAXIMUM)
    : (honors ? WEEKLY_GOAL.HONORS_DEFAULT : WEEKLY_GOAL.REGULAR_DEFAULT);

  const ccmrExpectation = oneOf(
    config?.ccmrExpectation, CCMR_EXPECTATION,
    honors ? CCMR_EXPECTATION.RECOMMENDED : CCMR_EXPECTATION.NONE,
  );

  return {
    sessions,
    honors: Boolean(honors),
    selectionMode: oneOf(config?.selectionMode, SELECTION_MODE, SELECTION_MODE.AUTOMATIC),
    ccmrExpectation,
    framework: oneOf(config?.framework, FRAMEWORK, FRAMEWORK.AUTO),
    pinnedSkills: list(config?.pinnedSkills).map(String),
    // Day of week the goal is due, 0 = Sunday. The week runs Monday to Sunday
    // and ends at midnight Sunday night, so a student has the whole weekend.
    dueDayOfWeek: Number.isFinite(Number(config?.dueDayOfWeek))
      ? clamp(Math.round(Number(config.dueDayOfWeek)), 0, 6) : 0,
    weekStartsOn: weekStartsOnFor(config),
    interventionMode: Boolean(config?.interventionMode),
    grading: normalizeGradingPolicy(config?.grading),
  };
};


/**
 * The planner inputs a class's weekly settings decide, for EVERY screen that
 * builds a student's week: the student's own Path, the teacher's Weekly Path
 * table before the week is frozen, and the teacher's profile drawer. Built in
 * one place, so a teacher's preview asks the planner for the week the
 * student's screen asks for: the same number of sessions, transfer work only
 * when the class expects it, and the framework the teacher picked. (A class
 * that expects no CCMR work previewed an EMPTY week to its teacher while its
 * students were given four sessions.)
 *
 * THE STUDENT'S OWN CCMR PLAN IN A TEACHER'S PREVIEW (MP24, recorded
 * 2026-10-25). The plan (studentCcmrPlans) never adds a slot: under the
 * "Auto" framework it picks the FORMAT of transfer slots (weeklyPathPlan.js
 * `ccmrPlan`). The one teacher screen that has it loaded uses it: the roster's
 * read-only My Math Path is the student's own container, which reads the plan.
 * That view gets no class weekly settings from the roster, so it previews the
 * default count and "Auto" even when the teacher chose otherwise (a teacher-
 * screen prop: StudentsRoster → `weeklyGoalConfig`, from the
 * `weeklyGoalsByClass` the teacher workspace already holds). The Weekly Path
 * table, the profile drawer, the Learning Profile tab and the Weekly Path
 * explainer do not load the plan (one more read per student; the table, one per
 * student in the class), so before the week freezes they show transfer slots
 * in the format "Auto" picks without a plan. From the freeze, the Weekly Path
 * table shows the frozen snapshot, which the student's own plan built.
 */
export const weeklyPlanClassInputs = ({ config = {}, honors = false } = {}) => {
  const settings = normalizeWeeklyGoalConfig(config || {}, { honors });
  return {
    sessions: settings.sessions,
    honors: Boolean(honors),
    interventionMode: Boolean(config?.interventionMode),
    allowTransfer: settings.ccmrExpectation !== CCMR_EXPECTATION.NONE,
    pinnedSkills: config?.pinnedSkills || [],
    ccmrFramework: settings.framework,
  };
};

/**
 * The week a moment belongs to, as a stable key.
 *
 * Goals persist per week, and "this week" has to mean the same thing on Monday
 * morning and Friday afternoon, on the student's screen and the teacher's.
 */

/** When this week's goal is due, in real milliseconds. */
// The week ends at midnight where the students are, not at midnight UTC.
//
// This used to add (DAY - 1) to a UTC day boundary. With a Friday deadline that
// was merely a few hours early; with a Sunday-night deadline it is actively
// wrong — Sunday 23:59 UTC is Sunday 6:59pm in Central time, so every student
// working Sunday evening would have been marked late for finishing before
// midnight. A deadline that decides whether work counts has to be the deadline
// the student was told about.
//
// WEEK_TIME_ZONE ('America/Chicago') is defined in weeklyPathGrade.mjs and
// re-exported above, so the student's "the week closes on Friday night" is
// named in the same zone this deadline is built in.

// How far the named zone sits from UTC at a given instant. Read from Intl rather
// than hardcoded, because a fixed offset is wrong for half the year: Central is
// UTC-5 in daylight time and UTC-6 in standard time.
const zoneOffsetMs = (utcMs, timeZone) => {
  try {
    const formatter = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hour12: false,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    // Intl reports whole seconds only. Comparing a wall time with no
    // milliseconds against an instant that has them folds those milliseconds
    // into the offset and pushes the deadline a second past midnight.
    const base = Math.floor(utcMs / 1000) * 1000;
    const parts = {};
    for (const part of formatter.formatToParts(new Date(base))) {
      if (part.type !== 'literal') parts[part.type] = part.value;
    }
    const wall = Date.UTC(
      Number(parts.year),
      Number(parts.month) - 1,
      Number(parts.day),
      Number(parts.hour) % 24,
      Number(parts.minute),
      Number(parts.second),
    );
    return wall - base;
  } catch {
    // An environment without full ICU must still produce a usable deadline.
    return 0;
  }
};

// The instant at which a given local calendar day ends.
const endOfLocalDayUtc = (year, monthIndex, day, timeZone) => {
  const wall = Date.UTC(year, monthIndex, day, 23, 59, 59, 999);
  // Two passes: the first offset is read at the wrong instant when the guess
  // lands on the far side of a daylight-saving change, the second corrects it.
  const first = wall - zoneOffsetMs(wall, timeZone);
  return wall - zoneOffsetMs(first, timeZone);
};

export const dueAtFor = (now = Date.now(), {
  weekStartsOn = 1,
  dueDayOfWeek = 0,
  timeZone = WEEK_TIME_ZONE,
} = {}) => {
  const key = weekKeyFor(now, weekStartsOn);
  const start = Date.parse(`${key}T00:00:00Z`);
  const offset = (dueDayOfWeek - weekStartsOn + 7) % 7;
  const dueDay = new Date(start + offset * DAY);
  // End of the due day where the student is, not the start of it.
  return endOfLocalDayUtc(dueDay.getUTCFullYear(), dueDay.getUTCMonth(), dueDay.getUTCDate(), timeZone);
};

/**
 * This week's goal: the sessions the student is being asked to do.
 *
 * Takes the plan the recommendation engine produced and applies the teacher's
 * settings ON TOP of it, rather than asking the engine to know about teacher
 * settings. The engine reasons about learning; this reasons about a class.
 */
export const buildWeeklyGoal = ({
  plan = null,
  config = {},
  honors = false,
  studentId = null,
  courseId = 'algebra1',
  now = Date.now(),
} = {}) => {
  const settings = normalizeWeeklyGoalConfig(config, { honors });
  const proposed = list(plan?.sessions);

  let sessions = proposed;
  if (settings.selectionMode === SELECTION_MODE.TEACHER_SELECTED) {
    // The teacher owns the week. Anything the engine added on its own is
    // dropped — but the engine's REASONING is kept on the rows that survive,
    // so the student still gets told why each one is there.
    const pinned = new Set(settings.pinnedSkills);
    sessions = proposed.filter((session) => (
      pinned.has(String(session.skillId)) || pinned.has(String(session.teksCode))
    ));
  }

  // CCMR expectation. "Required" means the week must contain transfer work; if
  // the engine did not produce any, that is a gap the teacher needs to see
  // rather than a silent substitution.
  const transferCount = sessions.filter((session) => session.purpose === PURPOSE.TRANSFER).length;
  const ccmrSatisfied = settings.ccmrExpectation !== CCMR_EXPECTATION.REQUIRED || transferCount > 0;

  const filtered = settings.ccmrExpectation === CCMR_EXPECTATION.NONE
    ? sessions.filter((session) => session.purpose !== PURPOSE.TRANSFER)
    : sessions;

  // Each slot keeps its frozen key and gains the equally-useful options the
  // student may put in it instead. Swapping never changes the key, so a week
  // already in progress keeps counting exactly as it did. No more slots than
  // the teacher asked for: the server freezes the same first N.
  const slots = attachWeeklyAlternatives({
    sessions: filtered.slice(0, settings.sessions).map((session, index) => {
      const slot = index + 1;
      return {
        ...session,
        slot,
        weeklySlotKey: weeklySlotKey(session, slot),
        purposeLabel: session.purposeLabel || PURPOSE_LABEL[session.purpose] || null,
        status: 'notStarted',
      };
    }),
    considered: list(plan?.considered),
  });

  return {
    studentId,
    courseId,
    weekKey: weekKeyFor(now, settings.weekStartsOn),
    dueAt: dueAtFor(now, settings),
    createdAt: now,
    settings,
    // The goal is a number of SESSIONS. It is never a number of TEKS, and the
    // distinction is the whole design. It is the sessions this week actually
    // HAS: when the planner cannot fill every slot the teacher asked for, a
    // student given three cards is asked for three, not "0 of 4" forever.
    goalSessions: requiredWeeklySessions({ goalSessions: settings.sessions, sessions: slots }),
    // What the teacher asked for, kept so a short week is visible as short.
    requestedSessions: settings.sessions,
    sessions: slots,
    ccmr: {
      expectation: settings.ccmrExpectation,
      framework: settings.framework,
      transferCount,
      satisfied: ccmrSatisfied,
      // Honest about the shortfall rather than quietly forcing a session.
      shortfallReason: ccmrSatisfied ? null : 'no_transfer_work_was_available_this_week',
    },
    // Carried through so a teacher screen never has to re-derive them.
    profile: plan?.profile || null,
    suppressed: plan?.suppressed || [],
  };
};


/**
 * What the student has actually completed this week, from the evidence.
 *
 * A Path session is not a single question, so completion cannot be counted in
 * questions. It is counted in SESSIONS — distinct activity sessions that
 * produced finalized evidence inside the week — which is also how the goal is
 * expressed, so the two halves of the fraction measure the same thing.
 *
 * Accuracy per session feeds the 20% quality component. It is computed only
 * from evidence that would classify the student at all: modified work and
 * teacher-forced corrections measure something else and must not become a
 * quality score.
 */
export const deriveCompletionsFromEvidence = ({
  evidenceEvents = [],
  weekKey = null,
  weekStartsOn = 1,
  now = Date.now(),
} = {}) => {
  const key = weekKey || weekKeyFor(now, weekStartsOn);
  const weekStart = Date.parse(`${key}T00:00:00Z`);
  const weekEnd = weekStart + 7 * DAY;

  const bySession = new Map();
  list(evidenceEvents).forEach((event) => {
    if (event?.performance?.status !== 'finalized') return;
    const at = Number(event?.recordedAt || event?.occurredAt || event?.createdAt || 0);
    if (!at || at < weekStart || at >= weekEnd) return;
    // Without a session id there is nothing to group by, and counting the event
    // as its own session would inflate completion — four questions in one
    // sitting is one session, not four.
    const sessionId = event?.source?.activitySessionId;
    if (!sessionId) return;

    if (!bySession.has(sessionId)) {
      bySession.set(sessionId, {
        sessionId, completedAt: at, correct: 0, counted: 0, teksCode: null,
        weekKey: event?.source?.weekKey || null,
        weeklySlotKey: event?.source?.weeklySlotKey || null,
        weeklySlot: event?.source?.weeklySlot || null,
        assessmentFramework: event?.source?.assessmentFramework || null,
      });
    }
    const entry = bySession.get(sessionId);
    entry.completedAt = Math.max(entry.completedAt, at);
    if (!entry.teksCode) {
      const alignment = list(event.alignmentKeys)[0];
      entry.teksCode = alignment ? String(alignment).split(':').pop() : null;
    }
    // Quality counts only classifying evidence.
    if (event?.supportUsage?.modified || event?.teacherForced) return;
    entry.counted += 1;
    if (event.performance.isCorrect) entry.correct += 1;
  });

  return [...bySession.values()].map((entry) => ({
    status: 'completed',
    sessionId: entry.sessionId,
    teksCode: entry.teksCode,
    completedAt: entry.completedAt,
    weekKey: entry.weekKey,
    weeklySlotKey: entry.weeklySlotKey,
    weeklySlot: entry.weeklySlot,
    assessmentFramework: entry.assessmentFramework,
    // Null, not zero, when nothing classifying was produced — the grader treats
    // an absent accuracy as neutral rather than as a wrong answer.
    accuracy: entry.counted ? entry.correct / entry.counted : null,
  })).sort((a, b) => a.completedAt - b.completedAt);
};

/**
 * The teacher's class table: goal, progress, academic profile, engagement.
 *
 * Academic profile and engagement are read STRAIGHT off the learning profile
 * and never recomputed here — a fifth status vocabulary is precisely what this
 * work was meant to stop producing.
 */
/** "Graded on 3 of 4 requested sessions", or null for a full week. */
export const describeShortWeek = (goal = null, graded = null) => {
  const requested = Math.round(Number(goal?.requestedSessions) || 0);
  const count = Math.round(Number(graded ?? goal?.goalSessions) || 0);
  if (!requested || !count || count >= requested) return null;
  return `Graded on ${count} of ${requested} requested sessions`;
};

// F2 (decision 65): the owner's sentence, approved 2026-12-12.
export const JOINED_THIS_WEEK_TEACHER_NOTE = 'Joined this class this week: not graded until next week.';

export const buildTeacherWeeklyView = (entries = [], { now = Date.now() } = {}) => (
  list(entries).map(({ studentId, studentName, goal, completions = [], gradedAsOf = null, joinedThisWeek = false }) => {
    // Graded as the Classroom publisher grades it: the frozen goal, without
    // the teacher's live settings (publishedWeeklyGoal), and as of the moment
    // the server says the week is graded at (getTeacherWeeklyPathCompletions'
    // gradedAsOfByStudentId; F5), never later than this screen's own now.
    const grade = gradeWeeklyGoalAsOf({ goal: publishedWeeklyGoal(goal), completions, moment: gradedAsOf, now });
    const profile = goal?.profile || null;
    return {
      studentId,
      studentName,
      // The count the grade was computed against — never more than the slots
      // the student was given — so the table and the grade beside it agree.
      goal: grade.progress.required,
      complete: grade.progress.completed,
      academicProfile: profile
        ? `${profile.instructionalBandLabel} · ${profile.performanceProjectionLabel}`
        : 'Establishing Baseline',
      engagement: profile?.engagementLabel || 'On Track',
      overdue: grade.progress.overdue,
      // A student who joined the class this week is not graded for it (F2).
      grade: joinedThisWeek ? null : grade.grade,
      passing: joinedThisWeek ? null : grade.passing,
      joinedThisWeekNote: joinedThisWeek ? JOINED_THIS_WEEK_TEACHER_NOTE : null,
      // "Chose X instead of Y" for each slot a swapped session filled, so the
      // teacher can see the student made a choice, not only that it counted.
      swaps: describeWeeklySlotSwaps({ goal, completions }),
      // A week frozen with fewer sessions than the class asks for (the server
      // accepts one only when the teacher's own selection explains it).
      shortWeekNote: describeShortWeek(goal, grade.progress.required),
    };
  })
);

/**
 * Each student's goal for the week as the server grades it (decision 65): the
 * frozen goal; for a student who has not opened My Path, the class's goal for
 * the week as it opened (F1: graded on it with nothing done), never the live
 * setting; and `joinedThisWeek` on a student who joined the class this week
 * (F2: not graded for it).
 */
export const teacherWeekGoals = (data = {}) => {
  const frozen = data?.goalsByStudentId || {};
  const joined = data?.joinedThisWeekByStudentId || {};
  const classWeekGoal = data?.classWeekGoal || null;
  const goals = { ...frozen };
  Object.keys(data?.byStudentId || {}).forEach((studentId) => {
    if (!goals[studentId] && classWeekGoal) goals[studentId] = classWeekGoal;
    if (joined[studentId] === true) goals[studentId] = { ...(goals[studentId] || {}), joinedThisWeek: true };
  });
  return goals;
};

export default buildWeeklyGoal;
