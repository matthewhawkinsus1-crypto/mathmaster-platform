/*
 * STUDENT GOALS: "PICK, PLAN, LOOK BACK" (docs/plans/2026-12-20-student-goal-setting-design.md on
 * claude/lane-goal-setting-design; the owner's Q48: built switched off, one audited slice at a time).
 *
 * A student picks ONE skill they are close on, how far to take it (one level up, or Mastered where it
 * can be reached) and a plan from two short lists; MathMaster reads progress from the mastery record it
 * already keeps. This module is the rule, pure: no Firestore, no clock of its own. The records are written
 * only by the studentGoals functions (functions/lib/studentGoalStore.js), behind the studentGoals switch.
 *
 * What a goal never is: a grade, a score target, a rank, anything another student sees, or anything sent
 * to a gradebook. Progress is never stored: it is read from the mastery profile when shown, and the end
 * verdict from the weekly mastery history at the goal's end, so the day someone looks changes nothing.
 *
 * The words are the mastery rule's own (masteryRule.mjs MASTERY_STATUS), the ones My Path's wheel shows.
 */

import { MASTERY_RULE, MASTERY_STATUS, classifyMasteryStatus, masteryFactsFromProfile, masteryStatusRank } from './masteryRule.mjs';
import { masteryStatusFromCode } from './masteryHistory.mjs';
import { shiftWeekKey, weekKeyFor } from './weeklyPathGrade.mjs';

export const STUDENT_GOALS_COLLECTION = 'studentGoals';
export const STUDENT_GOAL_CHECK_INS_COLLECTION = 'studentGoalCheckIns';
export const STUDENT_GOAL_WORDS_COLLECTION = 'studentGoalWords';
export const STUDENT_GOAL_SCHEMA_VERSION = 1;

/**
 * Whether a goal may be SET. It was false until combineStudentAccounts and resetPreproductionTestData handled the three
 * goal collections; slice S1b made them do so (a merge ends the retired account's running goals as switched and deletes
 * its typed words in its own transaction; the reset clears all three), and turned this on. The studentGoals switch,
 * off for every district, still guards every goal function. tests/platform/studentGoalsMergeReset.test.mjs holds this
 * equal to whether both functions handle the collections.
 */
export const GOAL_WRITES_UNLOCKED = true;

const DAY = 24 * 60 * 60 * 1000;

/** The bounds every read keeps to (the design, 5.4) and the cycle. */
export const GOAL_RULES = Object.freeze({
  // A cycle with no unit set (G3: the teacher's unit when set, otherwise 21 days), rounded UP to the start of a week
  // (goalEndsAt): the mastery history keeps one entry per week, so a goal ends where a week does.
  cycleDays: 21,
  // How many close skills are offered, besides "a skill I keep missing".
  suggestionCount: 3,
  // The suggestions read the student's evidence events from this many weeks back, at most this many.
  recentWeeks: 6,
  recentEventLimit: 200,
  // A skill is offered only with at least this many recent tries on it.
  minimumRecentTries: 2,
  // "A skill I keep missing" needs at least this many recent misses on assignments.
  minimumRecentMisses: 2,
  // A student's own words (only where the district turns them on).
  ownWordsMaxLength: 140,
  // How many ended goals a student is shown.
  pastGoalsLimit: 20,
  // This week's evidence on a running goal: at most this many events.
  weekEventLimit: 100,
});

export const GOAL_KIND = Object.freeze({ SKILL: 'skill', KEEP_MISSING: 'keepMissing' });
export const GOAL_TARGET = Object.freeze({ ONE_LEVEL: 'oneLevel', MASTERED: 'mastered' });
export const GOAL_STATUS = Object.freeze({
  ACTIVE: 'active',
  REACHED: 'reached',
  MOVED_UP: 'movedUp',
  NOT_YET: 'notYet',
  // Replaced by a new goal before its end.
  SWITCHED: 'switched',
});

/**
 * The plan: "When I …, I will …". Each "I will" is something MathMaster records the student doing (the
 * design, 3.1, "The plan's choices, checked"); "check my work" was left out because nothing records it.
 * The worked example is counted on assignments only: on My Path it is the item's review, released when
 * the item closes, so it is not a choice there.
 */
export const PLAN_WHEN = Object.freeze(['getOneWrong', 'feelStuck', 'startPathSession']);
export const PLAN_WILL = Object.freeze(['workedExampleBeforeNext', 'doCorrections', 'askMyTeacher', 'extraPathSession']);

/** The skills a goal can be about: Developing or Secure, never one already Mastered or never seen. */
const CLOSE_STATUSES = new Set([MASTERY_STATUS.DEVELOPING, MASTERY_STATUS.SECURE]);

/** A skill's status by the one rule, as the history records it (masteryHistory.mjs masteryHistorySnapshot). */
export const skillStatus = (entry) => (entry ? classifyMasteryStatus(masteryFactsFromProfile(entry)) : MASTERY_STATUS.NOT_ENOUGH_EVIDENCE);

/**
 * Whether a skill has a level a goal can start from. "Not Enough Evidence" is not a level: a second answer, even a wrong
 * one, can give the skill its first (Needs Attention, or Developing), so "one level up" from there could be reached by
 * doing worse. No goal starts there; a wrong answer never raises Needs Attention or Developing.
 */
export const hasLevel = (status) => masteryStatusRank(status) >= masteryStatusRank(MASTERY_STATUS.NEEDS_ATTENTION);

/** Whether Mastered can be reached on a skill: the rule needs a DOK-3 question on record, so the student must have met one. */
export const masteredReachable = (entry) => (entry?.dimensions?.dokRepresented || [])
  .map(Number).some((dok) => dok >= MASTERY_RULE.masteredDok);

/**
 * One evidence event as the goals read it. `codes` is the mastery profile's own keys for it, worked out by
 * the caller with masteryScoring.mjs masteryEventFacts (so a goal counts exactly what the profile counts).
 */
export const goalEventFacts = ({ codes = [], event = {} }) => ({
  codes: [...new Set(codes)],
  correct: event.performance?.isCorrect === true,
  onOwn: event.performance?.isCorrect === true && event.performance?.isMathematicallyIndependent !== false,
  source: String(event.source?.kind || ''),
  occurredAt: Number(event.occurredAt) || 0,
});

const tally = (facts, keep) => {
  const counts = new Map();
  facts.forEach((fact) => fact.codes.forEach((code) => {
    if (!keep(fact)) return;
    counts.set(code, (counts.get(code) || 0) + 1);
  }));
  return counts;
};

/**
 * The suggestions: up to three skills the student is close on (Developing or Secure, with recent tries),
 * the most-tried first, and "a skill I keep missing": the skill of the most recent misses on assignments,
 * when it has a level (hasLevel), is not Mastered and is not already one of the three. Each says only facts from the
 * student's work.
 */
export const suggestGoals = ({ profiles = {}, facts = [] } = {}) => {
  const tries = tally(facts, () => true);
  const right = tally(facts, (fact) => fact.correct);
  const offered = (code) => ({
    standard: code,
    status: skillStatus(profiles[code]),
    tries: tries.get(code) || 0,
    right: right.get(code) || 0,
    masteredReachable: masteredReachable(profiles[code]),
  });
  const skills = Object.keys(profiles)
    .filter((code) => CLOSE_STATUSES.has(skillStatus(profiles[code])) && (tries.get(code) || 0) >= GOAL_RULES.minimumRecentTries)
    .sort((a, b) => (tries.get(b) - tries.get(a)) || a.localeCompare(b))
    .slice(0, GOAL_RULES.suggestionCount)
    .map(offered);
  const chosen = new Set(skills.map((entry) => entry.standard));
  const misses = tally(facts, (fact) => fact.source === 'assignment' && !fact.correct);
  const [missed] = [...misses.entries()]
    .filter(([code, count]) => count >= GOAL_RULES.minimumRecentMisses && !chosen.has(code)
      && hasLevel(skillStatus(profiles[code])) && skillStatus(profiles[code]) !== MASTERY_STATUS.MASTERED)
    .sort((a, b) => (b[1] - a[1]) || a[0].localeCompare(b[0]));
  return { skills, keepMissing: missed ? { ...offered(missed[0]), misses: missed[1] } : null };
};

// eslint-disable-next-line no-control-regex
const CONTROL = /[\u0000-\u001f\u007f]/g;
// Unicode format characters: the bidirectional overrides and isolates (U+202A–202E, U+2066–2069), zero-width spaces
// and joiners, the byte-order mark. Invisible, and able to make words read differently from what they hold.
const FORMAT = /\p{Cf}/gu;
const STANDARD = /^[A-Za-z0-9.()_-]{1,24}$/;

/**
 * A student's choices, checked. `ownWordsAllowed` is the district's setting (studentGoalOwnWords): off,
 * any words are refused, so nothing typed is ever stored. Returns { ok, message } or { ok, choice }.
 */
export const validateGoalInput = (data = {}, { ownWordsAllowed = false } = {}) => {
  const refuse = (message) => ({ ok: false, message });
  const standard = typeof data.standard === 'string' ? data.standard.trim() : '';
  if (!STANDARD.test(standard)) return refuse('Choose a skill.');
  if (!Object.values(GOAL_KIND).includes(data.kind)) return refuse('Choose a skill.');
  if (!Object.values(GOAL_TARGET).includes(data.target)) return refuse('Choose how far to go.');
  if (!PLAN_WHEN.includes(data.plan?.when) || !PLAN_WILL.includes(data.plan?.will)) return refuse('Choose your plan.');
  const rawWords = data.ownWords == null ? '' : data.ownWords;
  if (typeof rawWords !== 'string') return refuse('Your own words must be text.');
  const ownWords = rawWords.replace(FORMAT, '').replace(CONTROL, ' ').trim();
  if (ownWords && !ownWordsAllowed) return refuse('Your school has not turned on writing your own words.');
  if (ownWords.length > GOAL_RULES.ownWordsMaxLength) return refuse(`Keep your own words to ${GOAL_RULES.ownWordsMaxLength} letters.`);
  return { ok: true, choice: { standard, kind: data.kind, target: data.target, plan: { when: data.plan.when, will: data.plan.will }, ownWords } };
};

/**
 * Whether a choice may become a goal for this student, from their own record: the skill must have recent
 * tries, have a level (hasLevel) and not be Mastered (any such skill, not only the exact ones suggested, so an
 * answer that lands between the suggestion and the choice never refuses a fair pick), and "Mastered" only where
 * reachable.
 * null when it may.
 */
export const goalChoiceProblem = ({ choice, profiles = {}, facts = [] }) => {
  const tried = facts.some((fact) => fact.codes.includes(choice.standard));
  const status = skillStatus(profiles[choice.standard]);
  if (!tried || !profiles[choice.standard]) return 'Choose a skill you have worked on recently.';
  if (!hasLevel(status)) return 'Answer a few more questions on that skill first, or choose another.';
  if (status === MASTERY_STATUS.MASTERED) return 'You have already mastered that skill: choose another.';
  if (choice.target === GOAL_TARGET.MASTERED && !masteredReachable(profiles[choice.standard])) {
    return 'Mastered needs a harder question you have not met yet on this skill: aim for one level up.';
  }
  return null;
};

/**
 * The first instant of a week (its Monday's midnight in the weeks' time zone, as weekKeyFor counts weeks): found from
 * weekKeyFor itself, so it can never disagree with how the mastery history keys its weeks.
 */
export const weekStartInstant = (weekKey) => {
  const utcMidnight = Date.parse(`${weekKey}T00:00:00Z`);
  for (let hour = -14; hour <= 14; hour += 1) {
    const at = utcMidnight + hour * 60 * 60 * 1000;
    if (weekKeyFor(at) === weekKey) {
      // The first minute of the hour that is in the week.
      let first = at;
      while (weekKeyFor(first - 60 * 1000) === weekKey) first -= 60 * 1000;
      return first;
    }
  }
  throw new Error(`No instant falls in the week ${weekKey}.`);
};

/**
 * A goal's end: the first start of a week at or after `cycleDays` from its start (from 21 days up to 28). The mastery history
 * keeps one entry per week, holding that week's last update, so a goal that ended mid-week would be judged by a week
 * still changing; ending where a week starts, its verdict is read from the last whole week, which no later work moves.
 * The student is told the day before (the Sunday) as the goal's last day.
 */
export const goalEndsAt = (startsAt) => {
  const target = startsAt + GOAL_RULES.cycleDays * DAY;
  const week = weekKeyFor(target);
  const start = weekStartInstant(week);
  return start >= target ? start : weekStartInstant(shiftWeekKey(week, 1));
};

/** The record of a new goal. Its own words, if any, are never on it (they are a record of their own). */
export const buildGoalRecord = ({ studentId, classId, choice, profiles, now, teacherEmails = [] }) => {
  const entry = profiles[choice.standard];
  return {
    schemaVersion: STUDENT_GOAL_SCHEMA_VERSION,
    studentId,
    classId: classId || null,
    authorizedTeacherEmails: [...new Set(teacherEmails.filter(Boolean).map((email) => String(email).toLowerCase()))].sort(),
    standard: choice.standard,
    kind: choice.kind,
    start: { status: skillStatus(entry), estimate: Math.round(Number(entry?.mastery?.estimate) || 0) },
    target: choice.target,
    plan: { ...choice.plan },
    hasOwnWords: Boolean(choice.ownWords),
    suggestedBy: 'student',
    startsAt: now,
    endsAt: goalEndsAt(now),
    status: GOAL_STATUS.ACTIVE,
    verdictWeek: null,
    createdAt: now,
    updatedAt: now,
  };
};

/** The record of a student's own words on a goal: deleted when the goal ends (expireAt, a time-to-live field). */
export const buildGoalWordsRecord = ({ goalId, goal, text }) => ({
  schemaVersion: STUDENT_GOAL_SCHEMA_VERSION,
  goalId,
  studentId: goal.studentId,
  classId: goal.classId,
  authorizedTeacherEmails: [...goal.authorizedTeacherEmails],
  text,
  hidden: null,
  // The caller turns this into a Firestore Timestamp: a time-to-live field must be a date.
  expireAt: goal.endsAt,
});

export const goalHasEnded = (goal, now) => goal.status !== GOAL_STATUS.ACTIVE || now >= Number(goal.endsAt);

/** The week an instant is in, as the mastery history keys it. */
export const currentWeekKey = (now) => weekKeyFor(now);

/** The last whole week of a goal: the week before the one its end starts. */
export const goalLastWeek = (goal) => shiftWeekKey(weekKeyFor(Number(goal.endsAt)), -1);

/** The weekly history's latest week on or before a week (a week with no work has no entry): its key, or null. */
export const historyWeekThrough = (history, weekKey) => {
  const keys = Object.keys(history?.weeks || {}).filter((key) => key <= weekKey).sort();
  return keys.length ? keys[keys.length - 1] : null;
};

/**
 * The verdict of an ended goal, from the mastery history's latest week on or before the goal's LAST WHOLE WEEK (the
 * week before its end starts; the audit's defect B): work after the end, in the week the end starts or later, never
 * moves it, whatever day it is read. REACHED at or past the target (one level above where it started, or Mastered),
 * MOVED_UP above where it started, NOT_YET otherwise, including with no week of work at all.
 *
 * A goal with no level at its start (none can be set: goalChoiceProblem) has nothing to have moved from: only Mastered,
 * when that was its aim, is REACHED, and anything else is NOT_YET.
 */
export const goalVerdict = ({ goal, history }) => {
  const week = historyWeekThrough(history, goalLastWeek(goal));
  const code = week ? history.weeks[week]?.skills?.[goal.standard]?.[1] : undefined;
  const endStatus = code === undefined ? MASTERY_STATUS.NOT_ENOUGH_EVIDENCE : masteryStatusFromCode(code);
  const start = Math.max(0, masteryStatusRank(goal.start?.status));
  const end = Math.max(0, masteryStatusRank(endStatus));
  const target = goal.target === GOAL_TARGET.MASTERED ? masteryStatusRank(MASTERY_STATUS.MASTERED) : start + 1;
  const judged = hasLevel(goal.start?.status);
  const reached = end >= target && (judged || goal.target === GOAL_TARGET.MASTERED);
  const status = reached ? GOAL_STATUS.REACHED : judged && end > start ? GOAL_STATUS.MOVED_UP : GOAL_STATUS.NOT_YET;
  return { status, endStatus, verdictWeek: week };
};

/** This week's facts on the goal's skill: tries and right answers, on their own and with help. */
export const goalWeekFacts = ({ facts = [], standard, since }) => {
  const on = facts.filter((fact) => fact.codes.includes(standard) && fact.occurredAt >= since);
  const right = on.filter((fact) => fact.correct);
  return { tries: on.length, right: right.length, onOwn: right.filter((fact) => fact.onOwn).length, withHelp: right.filter((fact) => !fact.onOwn).length };
};

/** What the student is shown of one goal: never the access list. */
export const publicGoal = ({ id, goal, current = null, week = null, ownWords = null }) => ({
  id,
  standard: goal.standard,
  kind: goal.kind,
  start: { ...goal.start },
  target: goal.target,
  plan: { ...goal.plan },
  startsAt: goal.startsAt,
  endsAt: goal.endsAt,
  status: goal.status,
  ...(current ? { now: current } : {}),
  ...(week ? { week } : {}),
  ...(ownWords !== null ? { ownWords } : {}),
});
