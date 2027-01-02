/*
 * THE KINDS OF GOAL A CYCLE OFFERS, AND THE FIGURE OF EACH. Pure: no Firestore, no clock of its own.
 *
 * A student in a class goal cycle (goalCycles.mjs) picks ONE goal, of a kind the class's teacher left on:
 *
 *   skill      one skill, one level up or to Mastered: the goal studentGoals.mjs already defines, read from the
 *              mastery record the same way;
 *   onTime     work turned in on time: of the class's work due while the goal runs, how much was finished by its
 *              due time;
 *   pathWeeks  weekly Path: of the weeks while the goal runs that had a Path to do, how many were finished;
 *   testScore  a score on the next Test: the first Test turned in after the goal was set, once the teacher has
 *              given it back.
 *
 * Practice minutes are NOT a kind: the only minutes kept are written by the student's own browser for assignments,
 * and My Math Path keeps none, so no figure could be stood behind.
 *
 * EVERY FIGURE is counted from records that exist, handed in by functions/lib/goalFigureStore.js, and carries its
 * `source`: one sentence saying which records. A figure is never stored while a goal runs; it is worked out when
 * shown, and kept once (finalFigure) when the goal ends, so a record printed later says what was true at the end.
 *
 * NO FIGURE AND NO SENTENCE HERE SAYS WHY anything changed. A goal is a student's aim and the figure is what the
 * records show: progress, not cause.
 */

import { GOAL_STATUS, GOAL_TARGET, PLAN_WHEN, PLAN_WILL, STUDENT_GOAL_SCHEMA_VERSION } from './studentGoals.mjs';

export const CYCLE_GOAL_KIND = Object.freeze({ SKILL: 'skill', ON_TIME: 'onTime', PATH_WEEKS: 'pathWeeks', TEST_SCORE: 'testScore' });

/** The aims a student can pick for each kind but a skill (whose aim is its target: one level up, or Mastered). */
export const GOAL_AIMS = Object.freeze({
  onTime: Object.freeze(['all', 'allButOne']),
  pathWeeks: Object.freeze(['all', 'allButOne']),
  testScore: Object.freeze([60, 70, 80, 90, 100]),
});

/** Where each figure comes from, said beside it wherever it is shown or printed. */
export const FIGURE_SOURCE = Object.freeze({
  skill: 'From the mastery record of this skill: every answer on it that counts toward mastery.',
  onTime: 'From the class\'s assignments that were due in these days, and when each question was finished.',
  pathWeeks: 'From the weekly Path record: the sessions set for each week and the sessions finished in it.',
  testScore: 'From the first Test turned in after the goal was set, once the teacher gave it back.',
});

/** How a goal that is not a skill ends (a skill ends with studentGoals.mjs goalVerdict's words). */
export const CYCLE_GOAL_RESULT = Object.freeze({ REACHED: GOAL_STATUS.REACHED, NOT_YET: GOAL_STATUS.NOT_YET, NOTHING_TO_COUNT: 'nothingToCount' });
/** Ended before its cycle did, by the student with their teacher (or alone where the teacher allows it). */
export const CYCLE_GOAL_ENDED = 'ended';

const STANDARD = /^[A-Za-z0-9.()_-]{1,24}$/;

/** A student's choice, checked against the kinds the cycle offers: { ok, choice } or { ok: false, message }. */
export const validateCycleGoalChoice = (data, { kinds = [] } = {}) => {
  const refuse = (message) => ({ ok: false, message });
  if (!data || typeof data !== 'object') return refuse('Choose a goal.');
  const kind = data.kind;
  if (typeof kind !== 'string' || !Object.values(CYCLE_GOAL_KIND).includes(kind)) return refuse('Choose a kind of goal.');
  if (!kinds.includes(kind)) return refuse('Your teacher has not turned that kind of goal on for this class.');
  if (!PLAN_WHEN.includes(data.plan?.when) || !PLAN_WILL.includes(data.plan?.will)) return refuse('Choose your plan.');
  const plan = { when: data.plan.when, will: data.plan.will };
  if (kind === CYCLE_GOAL_KIND.SKILL) {
    const standard = typeof data.standard === 'string' ? data.standard.trim() : '';
    if (!STANDARD.test(standard)) return refuse('Choose a skill.');
    if (!Object.values(GOAL_TARGET).includes(data.target)) return refuse('Choose how far to go.');
    return { ok: true, choice: { kind, standard, target: data.target, plan } };
  }
  if (!GOAL_AIMS[kind].includes(data.aim)) return refuse('Choose what you are aiming for.');
  return { ok: true, choice: { kind, aim: data.aim, plan } };
};

const inside = (at, from, to) => Number.isFinite(at) && at >= from && at < to;

/**
 * WORK TURNED IN ON TIME. `work`: the class's assignments as they stand for this student, each
 * { assignmentId, dueAtMs (the student's own due time, extra time included), excused, complete (every question that
 * counts for this student is finished), finishedAtMs (when the last of them was finished) }. Counted: work whose due
 * time falls in [from, to), not excused. On time: complete, and finished at or before the due time.
 */
export const onTimeFigure = ({ work = [], from, to }) => {
  const due = work.filter((entry) => entry && entry.excused !== true && inside(Number(entry.dueAtMs), from, to));
  const finished = due.filter((entry) => entry.complete === true && Number.isFinite(Number(entry.finishedAtMs)));
  const onTime = finished.filter((entry) => Number(entry.finishedAtMs) <= Number(entry.dueAtMs)).length;
  return { kind: CYCLE_GOAL_KIND.ON_TIME, due: due.length, onTime, late: finished.length - onTime, notFinished: due.length - finished.length, source: FIGURE_SOURCE.onTime };
};

/**
 * WEEKLY PATH. `weeks`: the student's weeks as the weekly Path history gives them, each { weekKey, required (sessions
 * set for the week; 0 when none was), hit (the week's sessions were finished) }. Counted: weeks from `fromWeek` to
 * `toWeek`, both included, that had a Path to do.
 */
export const pathWeeksFigure = ({ weeks = [], fromWeek, toWeek }) => {
  const counted = weeks.filter((entry) => entry && entry.weekKey >= fromWeek && entry.weekKey <= toWeek && Number(entry.required) > 0);
  return { kind: CYCLE_GOAL_KIND.PATH_WEEKS, weeks: counted.length, hit: counted.filter((entry) => entry.hit === true).length, source: FIGURE_SOURCE.pathWeeks };
};

/**
 * A SCORE ON THE NEXT TEST. `tests`: the student's Tests, each { assignmentId, score (0 to 100), submittedAt,
 * releasedAt (null until the teacher gives it back) }. The next Test is the first turned in at or after `from`. Its
 * score is shown only once it has been given back, and only if that was before `to`: a score a teacher still holds
 * is never sent, and a later Test never stands in for the next one.
 */
export const testScoreFigure = ({ tests = [], from, to }) => {
  const [next] = tests.filter((entry) => entry && Number.isFinite(Number(entry.submittedAt)) && Number(entry.submittedAt) >= from)
    .sort((a, b) => Number(a.submittedAt) - Number(b.submittedAt));
  const given = next && inside(Number(next.releasedAt), from, to) && Number.isFinite(Number(next.score));
  return { kind: CYCLE_GOAL_KIND.TEST_SCORE, score: given ? Math.round(Number(next.score)) : null, source: FIGURE_SOURCE.testScore };
};

const allOrAllButOne = (aim, total, done) => {
  if (!total) return CYCLE_GOAL_RESULT.NOTHING_TO_COUNT;
  // "All but one" allows one miss, but never counts nothing done as reached.
  const enough = aim === 'allButOne' ? Math.max(1, total - 1) : total;
  return done >= enough ? CYCLE_GOAL_RESULT.REACHED : CYCLE_GOAL_RESULT.NOT_YET;
};

/** How a goal that is not a skill stands against its aim, from its figure: reached, not yet, or nothing to count. */
export const cycleGoalResult = ({ kind, aim, figure }) => {
  if (kind === CYCLE_GOAL_KIND.ON_TIME) return allOrAllButOne(aim, Number(figure?.due) || 0, Number(figure?.onTime) || 0);
  if (kind === CYCLE_GOAL_KIND.PATH_WEEKS) return allOrAllButOne(aim, Number(figure?.weeks) || 0, Number(figure?.hit) || 0);
  if (kind === CYCLE_GOAL_KIND.TEST_SCORE) {
    if (figure?.score == null) return CYCLE_GOAL_RESULT.NOTHING_TO_COUNT;
    return Number(figure.score) >= Number(aim) ? CYCLE_GOAL_RESULT.REACHED : CYCLE_GOAL_RESULT.NOT_YET;
  }
  throw new Error(`cycleGoalResult is not for a ${kind} goal.`);
};

/**
 * The record of a goal set in a cycle: a studentGoals record (so combining accounts, permanent deletion and the reset
 * handle it as they handle every goal) that carries its `cycleId`. `start` is a skill goal's level when set. Nothing a
 * student typed is ever on it: a cycle goal is built from choices only.
 */
export const buildCycleGoalRecord = ({ studentId, classId, cycleId, choice, start = null, now, endsAt, teacherEmails = [] }) => ({
  schemaVersion: STUDENT_GOAL_SCHEMA_VERSION,
  studentId,
  classId,
  cycleId,
  authorizedTeacherEmails: [...new Set(teacherEmails.filter(Boolean).map((email) => String(email).toLowerCase()))].sort(),
  kind: choice.kind,
  standard: choice.kind === CYCLE_GOAL_KIND.SKILL ? choice.standard : null,
  start: choice.kind === CYCLE_GOAL_KIND.SKILL ? start : null,
  target: choice.kind === CYCLE_GOAL_KIND.SKILL ? choice.target : null,
  aim: choice.kind === CYCLE_GOAL_KIND.SKILL ? null : choice.aim,
  plan: { ...choice.plan },
  hasOwnWords: false,
  suggestedBy: 'student',
  startsAt: now,
  endsAt,
  status: GOAL_STATUS.ACTIVE,
  verdictWeek: null,
  finalFigure: null,
  endedBy: null,
  createdAt: now,
  updatedAt: now,
});

/** What a student (or the class's teacher) is sent of one cycle goal: never the access list. */
export const publicCycleGoal = ({ id, goal, figure = null }) => ({
  id,
  cycleId: goal.cycleId,
  kind: goal.kind,
  ...(goal.kind === CYCLE_GOAL_KIND.SKILL ? { standard: goal.standard, start: goal.start ? { ...goal.start } : null, target: goal.target } : { aim: goal.aim }),
  plan: { ...goal.plan },
  startsAt: goal.startsAt,
  endsAt: goal.endsAt,
  status: goal.status,
  ...(figure ? { figure } : {}),
});
