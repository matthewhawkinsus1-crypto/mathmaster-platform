/*
 * "MY GOAL": THE WORDS AND THE CHOICES (docs/plans/2026-12-20-student-goal-setting-design.md on
 * claude/lane-goal-setting-design, 3.1; docs/plans/2026-12-22-goal-evidence-slice-plan.md on
 * claude/lane-goal-setting-build, E2; the owner's Q140).
 *
 * What the panel on My Math Path's My Progress says and offers. The rule itself (what a goal is, when it ends, how it
 * ends) is the server's own module, functions/shared/studentGoals.mjs, read here so the two cannot disagree. Fetched
 * only with the panel. Pure: no React and no network; the one thing kept on the device is "Not now".
 *
 * NOTHING HERE MAY REACH A FIRST LOAD, goals on or off. A file the first load already has must not have to share one
 * more name with this one (each is bytes in every student's and teacher's first load), so the zone, the order of the
 * levels and the way a district without goals is recognised (studentGoalService.js) are this panel's own copies, held
 * equal to the originals by tests/platform/studentGoalPanel.test.mjs. Before importing anything more: build with goals
 * on, and compare the first load's files with a build with goals off (studentGoalPanelFirstLoad.test.mjs does).
 */

import {
  GOAL_KIND, GOAL_RULES, GOAL_STATUS, GOAL_TARGET, PLAN_WHEN, PLAN_WILL, currentWeekKey, goalEndsAt,
} from '../../../functions/shared/studentGoals.mjs';
import { MASTERY_STATUS } from '../../../functions/shared/masteryRule.mjs';
import { studentLabelForTeks } from '../path/skillLabels.js';

/** Central time, the weeks' own zone (weeklyPathGrade.mjs WEEK_TIME_ZONE). */
export const GOAL_TIME_ZONE = 'America/Chicago';

export const OWN_WORDS_MAX_LENGTH = GOAL_RULES.ownWordsMaxLength;
/** Beside any box a student types about a goal in, word for word the owner's (Q232). No such box is drawn without it. */
export const OWN_WORDS_ARE_READ = 'Your teacher can read this. Your parent or your school can ask to see it too. If something is worrying you, talk to your teacher or school counselor; this box is not watched all the time.';

/** Said before a student sets any goal (the owner's Q140, item 6). */
export const TEACHER_SEES_GOALS = 'Your teacher can see your goals and may use them to show how our class is learning.';
/** Said on the first step; the last step says the day (newGoalDayLine). */
export const GOAL_IS_KEPT = "You keep this goal for 3 to 4 weeks. You can't change it once you set it.";
export const NO_SKILLS_YET = 'There is no skill to suggest yet. Answer a few more questions in your classwork or on your Path, then come back.';

// Lowest to highest, the order of masteryRule.mjs masteryStatusRank (a test holds them equal).
export const LEVELS = [
  MASTERY_STATUS.NOT_ENOUGH_EVIDENCE, MASTERY_STATUS.NEEDS_ATTENTION, MASTERY_STATUS.DEVELOPING, MASTERY_STATUS.SECURE, MASTERY_STATUS.MASTERED,
];

/** "Monday, February 8": a day in Central time (the weeks' own zone), whatever the device's clock is set to. */
export const goalDay = (instant, { weekday = true, year = false } = {}) => new Intl.DateTimeFormat('en-US', {
  timeZone: GOAL_TIME_ZONE, month: 'long', day: 'numeric', ...(weekday ? { weekday: 'long' } : {}), ...(year ? { year: 'numeric' } : {}),
}).format(new Date(Number(instant)));

/** The day a goal set now would make way for a new one, and a goal's last day (the day before). */
export const newGoalDayLine = (endsAt) => `You can set a new goal on ${goalDay(endsAt)}.`;
export const lastDayLine = (endsAt) => `Last day: ${goalDay(Number(endsAt) - 1)}.`;
export const endOfGoalSetAt = (now) => goalEndsAt(now);

export const WHEN_WORDS = Object.freeze({
  getOneWrong: 'get one wrong',
  feelStuck: 'feel stuck',
  startPathSession: 'start a My Math Path session',
});
export const WILL_WORDS = Object.freeze({
  workedExampleBeforeNext: 'look at a worked example before my next question (on assignments)',
  doCorrections: 'do my Corrections',
  askMyTeacher: 'use Ask my teacher',
  extraPathSession: 'do one extra Path session on this skill',
});
export const WHEN_CHOICES = PLAN_WHEN;
/*
 * "Do my Corrections" is right only for a student whose Test has Corrections to do. This screen is not told that, and
 * the server does not check it, so it is not offered here (the plan: "if the browser cannot tell, the choice is left
 * out"). Its words stay above, for a goal that carries it.
 */
export const WILL_CHOICES = Object.freeze(PLAN_WILL.filter((will) => will !== 'doCorrections'));

export const planSentence = (plan = {}) => `When I ${WHEN_WORDS[plan.when] || 'work on it'}, I will ${WILL_WORDS[plan.will] || 'keep trying'}.`;

const counted = (count, one, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;

/** The skills offered, as the first step lists them: the close ones, then "a skill I keep missing". */
export const skillChoices = ({ skills = [], keepMissing = null } = {}) => [
  ...skills.map((entry) => ({ ...entry, kind: GOAL_KIND.SKILL })),
  ...(keepMissing ? [{ ...keepMissing, kind: GOAL_KIND.KEEP_MISSING }] : []),
].map((entry) => ({
  standard: entry.standard,
  kind: entry.kind,
  status: entry.status,
  masteredReachable: entry.masteredReachable === true,
  name: studentLabelForTeks(entry.standard),
  tag: entry.kind === GOAL_KIND.KEEP_MISSING ? 'A skill I keep missing' : null,
  // Facts from the student's own work (the server reads the last six weeks), never a prediction.
  fact: `You are at ${entry.status}. Lately: ${counted(entry.tries, 'try', 'tries')}, ${entry.right} right.`,
}));

/** One level above a level, or null at the top. Not Enough Evidence is no level to start from (studentGoals.mjs hasLevel). */
const levelAbove = (status) => LEVELS[Math.max(1, LEVELS.indexOf(status)) + 1] || null;
/** The level a goal aims for, in the platform's own words. */
export const aimedLevel = ({ start = {}, target } = {}) => (
  target === GOAL_TARGET.MASTERED ? MASTERY_STATUS.MASTERED : levelAbove(start.status) || MASTERY_STATUS.MASTERED
);

/**
 * How far: one level up always; Mastered only where the student's record says it can be reached, and not twice (from
 * Secure, one level up IS Mastered). From Secure with no harder question met yet, the note says what Mastered needs.
 */
export const targetChoices = (skill) => {
  const next = levelAbove(skill.status);
  return [
    {
      target: GOAL_TARGET.ONE_LEVEL,
      label: `Move up one level, to ${next}`,
      note: next === MASTERY_STATUS.MASTERED && !skill.masteredReachable
        ? 'Mastered also needs a right answer on a harder question. You have not met one on this skill yet.'
        : null,
    },
    ...(skill.masteredReachable && next !== MASTERY_STATUS.MASTERED ? [{ target: GOAL_TARGET.MASTERED, label: 'Reach Mastered', note: null }] : []),
  ];
};

/** What is sent to setMyGoal. Typed words only where the district has turned them on. */
export const goalRequest = ({ skill, target, when, will, ownWords = '' }, { ownWordsAllowed = false } = {}) => {
  const words = ownWordsAllowed ? String(ownWords).trim() : '';
  return { standard: skill.standard, kind: skill.kind, target, plan: { when, will }, ...(words ? { ownWords: words } : {}) };
};

/** This week's tries on a goal's skill, or null when the goal came without them (one set a moment ago). */
export const weekLine = (week) => {
  if (!week) return null;
  if (!week.tries) return 'This week: no tries on this skill yet.';
  const right = week.right ? `${week.right} right: ${week.onOwn} on your own, ${week.withHelp} with help` : 'none right yet';
  return `This week: ${counted(week.tries, 'try', 'tries')}, ${right}.`;
};

/** How an ended goal ended. Moving up without reaching the aim is progress and says so; "not yet" is not a failure. */
export const RESULT_WORDS = Object.freeze({
  [GOAL_STATUS.REACHED]: 'Reached',
  [GOAL_STATUS.MOVED_UP]: 'Moved up, but not all the way to your goal',
  [GOAL_STATUS.NOT_YET]: 'Not yet',
  [GOAL_STATUS.SWITCHED]: 'Ended when two accounts were combined',
});

/** A running goal as the card says it. */
export const describeGoal = (goal) => ({
  id: goal.id,
  standard: goal.standard,
  name: studentLabelForTeks(goal.standard),
  started: goal.start?.status || MASTERY_STATUS.NOT_ENOUGH_EVIDENCE,
  now: goal.now?.status || goal.start?.status || MASTERY_STATUS.NOT_ENOUGH_EVIDENCE,
  aim: aimedLevel(goal),
  plan: planSentence(goal.plan),
  week: weekLine(goal.week),
  lastDay: lastDayLine(goal.endsAt),
  newGoalDay: newGoalDayLine(goal.endsAt),
  ownWords: goal.ownWords || null,
});
export const describePastGoal = (goal) => ({
  id: goal.id,
  name: studentLabelForTeks(goal.standard),
  result: RESULT_WORDS[goal.status] || 'Ended',
  aim: aimedLevel(goal),
  dates: `${goalDay(goal.startsAt, { weekday: false })} to ${goalDay(Number(goal.endsAt) - 1, { weekday: false, year: true })}`,
});

/* "NOT NOW": for the rest of the school week, for this student only (Chromebooks are shared). */
const NOT_NOW_PREFIX = 'mathmaster:goalNotNow:';
const deviceStorage = () => {
  // Private browsing and blocked storage throw on access; neither is a reason to break the screen.
  try { return typeof window !== 'undefined' ? window.localStorage : null; } catch { return null; }
};
export const saidNotNow = (studentId, now, storage = deviceStorage()) => {
  try { return storage?.getItem(`${NOT_NOW_PREFIX}${studentId}`) === currentWeekKey(now); } catch { return false; }
};
export const sayNotNow = (studentId, now, storage = deviceStorage()) => {
  try { storage?.setItem(`${NOT_NOW_PREFIX}${studentId}`, currentWeekKey(now)); } catch { /* the panel is still put away until this screen closes */ }
};
